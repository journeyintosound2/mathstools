/* =====================================================================
   TRIGONOMETRY D — STUDENT QUIZZES (2026-12-18)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/trig-d-quiz/parts/*.js + pics.js + two teaching tools'
   engines (tools/tool-shell/src/one-ratio-two-angles.html and
   any-triangle.html), each wrapped in a factory of its own by
   tools/trig-d-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. (Unit Circle Applications is not read: its code is left as
   it was.)

   Four pages, one engine (window.TDQ.scope): The Unit Circle and Graphs ·
   Exact Values · Trigonometric Equations · Mixed (the three in turn).
   Each runs Sweet to Spicy, ten questions, MA5-TRG-P-02 (Path).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: One Ratio, Two Angles' board for that question
   (the special triangle, the stick and its quadrant, the reflection, the
   line cutting the circle and the graph) or Any Triangle's gate for the
   ambiguous case, with Show me ▸ / ◀. Before checking it stops short of
   the answer and its answer values read "?"; after checking it unlocks,
   and a wrong first answer plays it to the end. Sweet and Mild: beside
   the question. Medium: on request (recorded). Spicy: none.

   Answers (Jeff, 18 Dec 2026): exact values are CHOSEN FROM CARDS at
   Sweet and Mild (0, ½, 1/√2, √3/2, 1, 1/√3, √3, undefined; at Mild the
   sign as well) and TYPED at Medium and Spicy (the Surds family's maths
   box with the √ key); an equation's solutions are CLICKED on the unit
   circle at Sweet and Mild (every multiple of 30° and 45° is a point) and
   TYPED as a list from Medium. Exact Values at Sweet keeps to 0°, 30°,
   45°, 60° and 90°. Also a choice, a number, an angle.
   Only the FIRST check scores; an empty or unfinished check, or a nudge
   (a decimal for an exact value, the calculator in radians, an angle
   outside 0° to 360°, not simplest form), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"trig-d-mixed-student-quiz", title:"Trigonometry D: Mixed", short:"Mixed", mastery:"trig-d-mixed", calc:true }, window.TDQ || {});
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
    it.hideNums.filter(n => String(n).length > 1 && !["0°", "360°"].includes(String(n))).forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.ort = (function(HOOK){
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
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";
  /* =====================================================================
     MATHS (DOM-free): exact values, partner angles, related angles and the solutions of sin θ = k, cos θ = k and
     tan θ = k. Conventions (claude/trigonometry-series-plan.md): degrees only; round at the end only; exact values
     come from the two special triangles (half a square: 45°; half an equilateral triangle: 30° and 60°) and the
     axes (0°, 90°); 1/√2 and √2/2 are the same number, shown as the setting says (1/√2 by default, as the flip
     cards). Equations are solved for 0° ≤ θ ≤ 360°.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R), tanD = a => Math.tan(a * D2R);
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R, acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
  const FN = { sin:sinD, cos:cosD, tan:tanD }, INV = { sin:asinD, cos:acosD, tan:atanD };
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  function vs(x){
    const r = Math.round(x * 100) / 100;
    const t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  const fx = (x, dp) => x.toFixed(dp).replace("-", MINUS);
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  const angV = a => a.d + (a.m || 0) / 60;
  function nearestMin(x){ const t = Math.round(x * 60); return { d:Math.floor(t / 60), m:t % 60 }; }
  const angS = a => a.m ? `${a.d}°${a.m}′` : `${a.d}°`;
  function roundAng(x, how){
    if(how === "min"){ const n = nearestMin(x); return { s:angS(n), v:angV(n), words:"to the nearest minute" }; }
    if(how === "tenth"){ const v = Math.round(x * 10) / 10; return { s:`${fx(v, 1)}°`, v, words:"to 1 decimal place" }; }
    const v = Math.round(x); return { s:`${v}°`, v, words:"to the nearest degree" };
  }
  /* angles: 360 is kept as 360 (an answer in 0° ≤ θ ≤ 360°), and an angle is written with a real minus */
  const deg = a => `${vs(a)}°`;
  const mod360 = a => ((a % 360) + 360) % 360;
  /* ---------------- the calculator's keys (the MMT-100AU's data-k names) ---------------- */
  const numKeys = v => String(v).replace("−", "-").split("").map(c => c === "." ? "dot" : c === "-" ? "neg" : c);
  const KEYCAP = { shift:["SHIFT", "sh"], sin:["sin"], cos:["cos"], tan:["tan"], mul:["×"], div:["÷"], add:["+"], sub:["−"], neg:["(−)"], eq:["=", "eq"], dot:["·", "d"], dms:["°′″"], po:["("], pc:[")"], ansk:["Ans"], sqrt:["√"], sq:["x²"] };

  /* ---------------- exact values ----------------
     a value is { k, sg }: k names its size, sg its sign (+1 or −1; 0 for zero). und: tan 90° and tan 270° */
  const EXV = { "0":0, h:.5, r2:Math.SQRT1_2, r3h:Math.sqrt(3) / 2, "1":1, ir3:1 / Math.sqrt(3), r3:Math.sqrt(3), und:NaN };
  const EXB = { sin:{ 0:"0", 30:"h", 45:"r2", 60:"r3h", 90:"1" }, cos:{ 0:"1", 30:"r3h", 45:"r2", 60:"h", 90:"0" }, tan:{ 0:"0", 30:"ir3", 45:"1", 60:"r3", 90:"und" } };
  const isSpecial = a => isInt(a) && (Math.round(a) % 30 === 0 || Math.round(a) % 45 === 0);
  /* the related angle: the acute angle (or 0° or 90°) between the stick and the x-axis */
  function related(a){ const q = mod360(a); return q <= 90 ? q : q <= 180 ? 180 - q : q <= 270 ? q - 180 : 360 - q; }
  /* the quadrant: 1–4, or 0 on an axis */
  function quadrant(a){ const q = mod360(a); if(q % 90 === 0) return 0; return q < 90 ? 1 : q < 180 ? 2 : q < 270 ? 3 : 4; }
  const sgnOf = v => Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1;
  function exact(f, a){
    if(!isSpecial(a)) return null;
    const r = Math.round(related(a)), k = EXB[f][r];
    if(k == null) return null;
    if(k === "und") return { k, sg:1 };
    if(k === "0") return { k, sg:0 };
    return { k, sg:sgnOf(FN[f](a)) };
  }
  const exVal = e => e.k === "und" ? NaN : e.sg * EXV[e.k];
  const exSame = (a, b) => a.k === b.k && a.sg === b.sg;
  /* the exact value from a number (for typed values): null if it is none of them */
  function exOf(v){
    if(Math.abs(v) < 1e-9) return { k:"0", sg:0 };
    for(const k of ["h", "r2", "r3h", "1", "ir3", "r3"]) if(Math.abs(Math.abs(v) - EXV[k]) < 1e-7) return { k, sg:v > 0 ? 1 : -1 };
    return null;
  }

  /* ---------------- the solutions of f θ = k for 0° ≤ θ ≤ 360° ----------------
     { sols:[angles], rel (the related angle, from the positive value), quads:[the quadrants], n } */
  function solveT(f, k){
    const out = { sols:[], rel:null, quads:[], k };
    if(f !== "tan" && Math.abs(k) > 1 + 1e-12){ out.none = true; return out; }
    const ak = Math.abs(k);
    if(f === "sin"){
      if(ak < 1e-12){ out.sols = [0, 180, 360]; out.rel = 0; out.axis = true; }
      else if(Math.abs(k - 1) < 1e-12){ out.sols = [90]; out.rel = 90; out.axis = true; }
      else if(Math.abs(k + 1) < 1e-12){ out.sols = [270]; out.rel = 90; out.axis = true; }
      else { const r = asinD(ak); out.rel = r; if(k > 0){ out.sols = [r, 180 - r]; out.quads = [1, 2]; } else { out.sols = [180 + r, 360 - r]; out.quads = [3, 4]; } }
    } else if(f === "cos"){
      if(ak < 1e-12){ out.sols = [90, 270]; out.rel = 90; out.axis = true; }
      else if(Math.abs(k - 1) < 1e-12){ out.sols = [0, 360]; out.rel = 0; out.axis = true; }
      else if(Math.abs(k + 1) < 1e-12){ out.sols = [180]; out.rel = 0; out.axis = true; }
      else { const r = acosD(ak); out.rel = r; if(k > 0){ out.sols = [r, 360 - r]; out.quads = [1, 4]; } else { out.sols = [180 - r, 180 + r]; out.quads = [2, 3]; } }
    } else {
      if(ak < 1e-12){ out.sols = [0, 180, 360]; out.rel = 0; out.axis = true; }
      else { const r = atanD(ak); out.rel = r; if(k > 0){ out.sols = [r, 180 + r]; out.quads = [1, 3]; } else { out.sols = [180 - r, 360 - r]; out.quads = [2, 4]; } }
    }
    return out;
  }
  /* which quadrants a sign puts the angle in */
  const QUADS = { sin:{ 1:[1, 2], "-1":[3, 4] }, cos:{ 1:[1, 4], "-1":[2, 3] }, tan:{ 1:[1, 3], "-1":[2, 4] } };
  /* the angle in quadrant q with related angle r */
  const inQuad = (q, r) => q === 1 ? r : q === 2 ? 180 - r : q === 3 ? 180 + r : 360 - r;
  const quadWord = q => ["on an axis", "the first quadrant", "the second quadrant", "the third quadrant", "the fourth quadrant"][q];
  const QW = ["", "first", "second", "third", "fourth"];

  /* =====================================================================
     THE QUESTIONS
     tab 1 { tab, tri:"45"|"30", a (30, 45 or 60), f }      the special triangles
     tab 2 { tab, kind:"comp"|"supp", f, A (acute), ask:"write"|"find" }   partner angles
     tab 3 { tab, f, a }                                      exact values anywhere
     tab 4 { tab, f, kind:"exact"|"calc"|"step", k, e (exact value or null), st (one step first: { a, b, h }) }
     ===================================================================== */
  const FNS = ["sin", "cos", "tan"];
  function makeQ1(set){
    const tri = set.t1 === "mix" ? pick(["45", "30"]) : set.t1;
    const a = tri === "45" ? 45 : pick([30, 60]);
    return { tab:1, tri, a, f:pick(FNS) };
  }
  function makeQ2(set){
    const kind = set.t2 === "mix" ? pick(["comp", "supp"]) : set.t2;
    if(kind === "comp"){
      let A; do { A = rnd(2, 16) * 5; } while(A === 45);
      return { tab:2, kind, f:pick(["sin", "cos"]), A, ask:Math.random() < .55 ? "write" : "find" };
    }
    const A = rnd(2, 17) * 5, f = pick(FNS);
    return { tab:2, kind, f, A, ask:f === "sin" && Math.random() < .45 ? "find" : "write" };
  }
  function anglePool(set){
    const out = [];
    const lo = set.rng === "neg" ? -360 : 0;
    for(let a = lo; a <= 360; a += 15){
      if(!isSpecial(a)) continue;
      if(a === 0 && set.rng !== "neg") continue;
      const ax = mod360(a) % 90 === 0;
      if(ax && set.rng === "std") continue;
      if(set.rng === "std" && a > 0 && a < 90) continue;
      out.push(a);
    }
    return out;
  }
  function makeQ3(set){
    const fs = set.r3 === "sc" ? ["sin", "cos"] : FNS;
    for(let t = 0; t < 50; t++){
      const a = pick(anglePool(set)), f = pick(fs);
      if(set.rng === "neg" && a > 0 && Math.random() < .45) continue;
      return { tab:3, f, a };
    }
    return { tab:3, f:"cos", a:210 };
  }
  /* exact values for tab 4: sin and cos ½, 1/√2, √3/2; tan 1/√3, 1, √3 (and the special cases 0 and ±1) */
  const T4EX = { sin:["h", "r2", "r3h"], cos:["h", "r2", "r3h"], tan:["ir3", "1", "r3"] };
  /* one step first: a·f θ + b = 0, written the usual ways */
  const STEPS4 = [
    { f:"sin", e:{ k:"h", sg:1 }, h:"2 sin θ = 1", a:"2", b:"1", how:"Divide both sides by 2" },
    { f:"sin", e:{ k:"h", sg:-1 }, h:"2 sin θ + 1 = 0", a:"2", b:"−1", how:"Take 1 from both sides, then divide by 2" },
    { f:"sin", e:{ k:"r2", sg:1 }, h:"√{2} sin θ − 1 = 0", a:"√{2}", b:"1", how:"Add 1 to both sides, then divide by √2" },
    { f:"sin", e:{ k:"r3h", sg:-1 }, h:"2 sin θ + √{3} = 0", a:"2", b:"−√{3}", how:"Take √3 from both sides, then divide by 2" },
    { f:"cos", e:{ k:"h", sg:-1 }, h:"2 cos θ + 1 = 0", a:"2", b:"−1", how:"Take 1 from both sides, then divide by 2" },
    { f:"cos", e:{ k:"r3h", sg:1 }, h:"2 cos θ = √{3}", a:"2", b:"√{3}", how:"Divide both sides by 2" },
    { f:"cos", e:{ k:"r2", sg:-1 }, h:"√{2} cos θ + 1 = 0", a:"√{2}", b:"−1", how:"Take 1 from both sides, then divide by √2" },
    { f:"cos", e:{ k:"h", sg:1 }, h:"4 cos θ − 2 = 0", a:"4", b:"2", how:"Add 2 to both sides, then divide by 4 (2 ÷ 4 = ½)" },
    { f:"tan", e:{ k:"ir3", sg:1 }, h:"√{3} tan θ = 1", a:"√{3}", b:"1", how:"Divide both sides by √3" },
    { f:"tan", e:{ k:"1", sg:-1 }, h:"tan θ + 1 = 0", a:"1", b:"−1", how:"Take 1 from both sides" },
    { f:"tan", e:{ k:"r3", sg:-1 }, h:"tan θ + √{3} = 0", a:"1", b:"−√{3}", how:"Take √3 from both sides" },
    { f:"sin", e:{ k:"r3h", sg:1 }, h:"2 sin θ − √{3} = 0", a:"2", b:"√{3}", how:"Add √3 to both sides, then divide by 2" }
  ];
  function makeQ4(set){
    const kinds = set.k4 === "mix" ? ["exact", "exact", "calc", "step"] : [set.k4];
    const kind = pick(kinds), f = set.f4 === "mix" ? pick(FNS) : set.f4;
    if(kind === "step"){
      const pool = STEPS4.filter(s => set.f4 === "mix" || s.f === set.f4), st = pick(pool.length ? pool : STEPS4);
      return { tab:4, f:st.f, kind, e:st.e, k:exVal(st.e), st };
    }
    if(kind === "calc"){
      let k;
      for(let t = 0; t < 40; t++){
        k = f === "tan" ? Math.round((0.2 + Math.random() * 3.6) * 10) / 10 : Math.round((0.12 + Math.random() * .8) * 100) / 100;
        if(Math.random() < .5) k = -k;
        if(!exOf(k)) break;
      }
      return { tab:4, f, kind, k, e:null };
    }
    let e;
    if(set.sp4 && Math.random() < .25) e = f === "tan" ? { k:"0", sg:0 } : pick([{ k:"0", sg:0 }, { k:"1", sg:1 }, { k:"1", sg:-1 }]);
    else e = { k:pick(T4EX[f]), sg:Math.random() < .5 ? 1 : -1 };
    return { tab:4, f, kind:"exact", e, k:exVal(e) };
  }
  const makeQ = (t, set) => [null, makeQ1, makeQ2, makeQ3, makeQ4][t](set);
  const DEFQ = {
    1:() => ({ tab:1, tri:"30", a:60, f:"sin" }),
    2:() => ({ tab:2, kind:"comp", f:"sin", A:70, ask:"write" }),
    3:() => ({ tab:3, f:"cos", a:210 }),
    4:() => ({ tab:4, f:"sin", kind:"exact", e:{ k:"h", sg:1 }, k:.5 })
  };
  function okQ(q){
    if(!q) return { ok:false };
    if(q.tab === 1) return { ok:[30, 45, 60].includes(q.a) && FNS.includes(q.f) };
    if(q.tab === 2) return { ok:q.A > 0 && q.A < 90 && FNS.includes(q.f) && !(q.kind === "comp" && q.f === "tan") };
    if(q.tab === 3) return { ok:isSpecial(q.a) && q.a >= -360 && q.a <= 360 && FNS.includes(q.f) };
    return { ok:FNS.includes(q.f) && isFinite(q.k) };
  }
  const qSig = q => JSON.stringify([q.tab, q.tri, q.a, q.f, q.kind, q.A, q.ask, q.k, q.st && q.st.h]);
  /* everything a question needs, worked out once */
  function derive(q){
    const R = { q };
    if(q.tab === 1){
      R.e = exact(q.f, q.a);
      R.sides = q.tri === "45" ? { opp:{ k:"1" }, adj:{ k:"1" }, hyp:{ k:"r2" } } : null;
    }
    if(q.tab === 2){
      const A = q.A;
      if(q.kind === "comp"){
        R.g = q.f === "sin" ? "cos" : "sin"; R.B = 90 - A;
        R.val = FN[q.f](A);
      } else {
        R.O = 180 - A; R.sg = q.f === "sin" ? 1 : -1;
        R.val = FN[q.f](R.O);
      }
    }
    if(q.tab === 3){
      R.q = quadrant(q.a); R.r = related(q.a); R.e = exact(q.f, q.a); R.v = FN[q.f](q.a);
      R.sx = sgnOf(cosD(q.a)); R.sy = sgnOf(sinD(q.a));
      R.und = q.f === "tan" && Math.abs(cosD(q.a)) < 1e-9;
    }
    if(q.tab === 4){
      R.sol = solveT(q.f, q.k);
      R.e = q.e || exOf(q.k);
      if(R.sol.rel != null && q.kind === "calc"){
        R.relKeys = ["shift", q.f, ...numKeys(Math.abs(q.k)), "eq"];
        R.relRes = calcShow(R.sol.rel);
      }
    }
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, t1:"mix", t2:"mix", rng:"std", r3:"all", k4:"mix", f4:"mix", sp4:false, ex:"inv", ar:"deg", pred:true, graph:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, drag:null, calc:false, card:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const IV = s => `<i class="lv">${s}</i>`;
  const TH = IV("θ");
  const FC = { sin:"cOpp", cos:"cAdj", tan:"cTan" };
  const FW = f => `<span class="${FC[f]}">${f}</span>`;
  const rat = () => S.set.ex === "rat";
  /* an exact value: as HTML (the working, the cards) and as board markup ({top|bottom} a fraction, √{…} a root) */
  function exH(e){
    if(!e) return "?";
    if(e.k === "und") return `<span class="und">undefined</span>`;
    const b = { "0":"0", h:FR("1", "2"), r2:rat() ? FR(RAD("2"), "2") : FR("1", RAD("2")), r3h:FR(RAD("3"), "2"), "1":"1", ir3:rat() ? FR(RAD("3"), "3") : FR("1", RAD("3")), r3:RAD("3") }[e.k];
    return (e.sg < 0 ? MINUS : "") + b;
  }
  function exM(e){
    if(!e) return "?";
    if(e.k === "und") return "undefined";
    const b = { "0":"0", h:"{1|2}", r2:rat() ? "{√{2}|2}" : "{1|√{2}}", r3h:"{√{3}|2}", "1":"1", ir3:rat() ? "{√{3}|3}" : "{1|√{3}}", r3:"√{3}" }[e.k];
    return (e.sg < 0 ? MINUS : "") + b;
  }
  /* the other way of writing 1/√2 and 1/√3 (a note, when it helps) */
  const altH = e => e && (e.k === "r2" || e.k === "ir3") ? (rat() ? (e.sg < 0 ? MINUS : "") + FR("1", RAD(e.k === "r2" ? "2" : "3")) : (e.sg < 0 ? MINUS : "") + FR(RAD(e.k === "r2" ? "2" : "3"), e.k === "r2" ? "2" : "3")) : "";
  const decS = v => isFinite(v) ? fx(v, 4) : "undefined";
  /* board markup for an HTML string with √: "√{2} sin θ" → as HTML */
  const mHTML = s => s.replace(/√\{([^}]*)\}/g, (m, x) => RAD(x));
  const keysHTML = keys => `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  const keysText = keys => keys.map(k => /^\d$/.test(k) ? k : KEYCAP[k] ? KEYCAP[k][0] : k).join(" ").replace(/(\d) (?=\d)/g, "$1").replace(/(\d) · (\d)/g, "$1.$2").replace(/· (\d)/g, ".$1");
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  const angAns = x => roundAng(x, S.set.ar);
  const listOr = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1];
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  /* the sides of the special triangle, as markup, before and after scaling to hypotenuse 1 */
  const SIDES = { "45":{ legA:"1", legB:"1", hyp:"√{2}" }, "30":{ legA:"1", legB:"√{3}", hyp:"2" } };
  const SIDES1 = () => ({ "45":{ legA:rat() ? "{√{2}|2}" : "{1|√{2}}", legB:rat() ? "{√{2}|2}" : "{1|√{2}}", hyp:"1" }, "30":{ legA:"{1|2}", legB:"{√{3}|2}", hyp:"1" } });
  const SIDESH = { "45":{ legA:"1", legB:"1", hyp:RAD("2") }, "30":{ legA:"1", legB:RAD("3"), hyp:"2" } };
  /* which side is opposite the angle a in the kept half (legA along the bottom, legB up the right side) */
  const oppIsB = q => q.tri === "45" || q.a === 60;      /* 45° and 60° at the bottom left: legB (up) is opposite */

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
    [null, steps1, steps2, steps3, steps4][q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  const ratioOf = (f, opp, adj, hyp) => f === "sin" ? [opp, hyp] : f === "cos" ? [adj, hyp] : [opp, adj];
  const RW = { sin:["opposite", "hypotenuse"], cos:["adjacent", "hypotenuse"], tan:["opposite", "adjacent"] };
  /* ---------------- tab 1: the special triangles ---------------- */
  function steps1(add, R, set){
    const q = S.q, a = q.a, f = q.f, H = SIDESH[q.tri];
    const opp = oppIsB(q) ? H.legB : H.legA, adj = oppIsB(q) ? H.legA : H.legB;
    const ratioLine = g => { const [t, b] = ratioOf(g, opp, adj, H.hyp), e = exact(g, a);
      const simp = g === "tan" && q.tri === "45" ? ` = ${FR("1", "1")}` : "";
      return { h:`${FW(g)} ${a}° = ${FR(RW[g][0].slice(0, 3), RW[g][1].slice(0, 3))} = ${FR(t, b)}${simp} = ${NUM(HIDE(g === f ? "v:ans" : "v:x", exH(e)))}`, hi:g === f }; };
    if(q.tri === "45"){
      add("half", "Half a square", "Start with a square with sides of 1. Cut it along a diagonal: each half is a right triangle with two sides of 1.", { dur:1500, w:[{ note:"half a square: two sides of 1, a right angle between them" }] });
      add("angles", "Its angles", "The diagonal cuts the square's right angle exactly in half, so the two corners on the diagonal are 45° each. The third corner is the square's own corner, 90°.", { dur:1100, w:["45° + 45° + 90° = 180°"] });
      add("pyth", "Pythagoras", `The diagonal is the hypotenuse: ${IV("h")}² = 1² + 1² = 2, so ${IV("h")} = ${RAD("2")}.`, { dur:1100, w:[`${IV("h")}² = 1² + 1² = 2`, `${IV("h")} = ${RAD("2")}`] });
      add("read", "Read the ratios", `From a 45° corner, one side of 1 is opposite and the other is adjacent, and ${RAD("2")} is the hypotenuse.`, { dur:1100, w:FNS.map(ratioLine) });
    } else {
      add("equi", "Half an equilateral triangle", "Start with an equilateral triangle with sides of 2. All three angles are 60°.", { dur:1200, w:[{ note:"equilateral: every side 2, every angle 60°" }] });
      add("drop", "Cut it in half", "A line from the top straight down to the middle of the base cuts it into two right triangles. Each has a base of 1 (half of 2), a hypotenuse of 2, and angles of 60°, 30° (half of 60°) and 90°.", { dur:1500, w:["60° + 30° + 90° = 180°"] });
      add("pyth", "Pythagoras", `The height: ${IV("h")}² + 1² = 2², so ${IV("h")}² = 4 − 1 = 3 and ${IV("h")} = ${RAD("3")}.`, { dur:1100, w:[`${IV("h")}² = 2² − 1² = 3`, `${IV("h")} = ${RAD("3")}`] });
      add("read", "Read the ratios", a === 60 ? `From the 60° corner, ${RAD("3")} is opposite, 1 is adjacent and 2 is the hypotenuse.` : `From the 30° corner (at the top), 1 is opposite, ${RAD("3")} is adjacent and 2 is the hypotenuse.`,
        { dur:1100, w:FNS.map(ratioLine) });
      const b = 90 - a;
      add("other", "The other corner", `The same triangle from its ${b}° corner: opposite and adjacent swap, so sin ${b}° = cos ${a}° and cos ${b}° = sin ${a}°. One triangle gives both angles.`,
        { dur:1000, w:[`sin ${b}° = ${exH(exact("sin", b))}, cos ${b}° = ${exH(exact("cos", b))}, tan ${b}° = ${exH(exact("tan", b))}`] });
    }
    const k = q.tri === "45" ? RAD("2") : "2";
    add("scale", "Hypotenuse 1", `Divide every side by ${k}. The shape stays the same, so the ratios stay the same, and now the hypotenuse is 1.${q.tri === "45" ? ` ${FR("1", RAD("2"))} and ${FR(RAD("2"), "2")} are the same number: multiply the top and bottom by ${RAD("2")}.` : ""}`,
      { dur:1300, w:[`÷ ${k}: ${q.tri === "45" ? `${exH({ k:"r2", sg:1 })}, ${exH({ k:"r2", sg:1 })}` : `${FR("1", "2")}, ${FR(RAD("3"), "2")}`} and 1`] });
    const P = `(${exH(exact("cos", a))}, ${exH(exact("sin", a))})`;
    add("circle", "Into the unit circle", `With a hypotenuse of 1 it fits the unit circle: the ${a}° corner at the centre, the top corner on the circle at ${P}. Across is cos ${a}° and up is sin ${a}°.`,
      { dur:1500, w:[`(cos ${a}°, sin ${a}°) = ${P}`] });
    add("axes", "0° and 90°", "The axes give two more: at 0° the point is (1, 0), so cos 0° = 1 and sin 0° = 0; at 90° it is (0, 1), so cos 90° = 0 and sin 90° = 1. tan 90° is undefined: it would divide by 0.",
      { dur:1100, w:[{ tbl:true }] });
    const e = R.e, v = exVal(e);
    const keys = [f, ...numKeys(a), "eq"];
    add("ans", "The answer", `${f} ${a}° = ${HIDE("v:ansT", exH(e))}${isFinite(v) && !Number.isInteger(v) ? ` ≈ ${HIDE("v:ansD", fx(v, 4))}` : ""}. The calculator gives a decimal; the triangle gives the exact value.`,
      { dur:1000, keys, res:HIDE("v:cRes", calcShow(FN[f](a))), w:[{ h:`${FW(f)} ${a}° = ${NUM(HIDE("v:ans", exH(e)))}`, ans:true }, { keys, res:HIDE("v:cRes", calcShow(FN[f](a))) }] });
    add("cards", "Your turn", "Choose the card for each value: use the triangles, not the calculator. Another gives a new one.", { live:true, dur:700 });
  }
  /* ---------------- tab 2: partner angles ---------------- */
  function steps2(add, R, set){
    const q = S.q, A = q.A, f = q.f;
    if(q.kind === "comp"){
      const g = R.g, B = R.B;
      if(set.pred) add("guess", "Predict first", `Which is bigger: ${f} ${A}° or ${g} ${B}°?`, { live:true });
      add("stick", "On the unit circle", `The stick at ${A}° ends at (cos ${A}°, sin ${A}°): across (blue) is cos ${A}° and up (orange) is sin ${A}°.`,
        { dur:1200, w:[`(cos ${A}°, sin ${A}°) ≈ (${fx(cosD(A), 3)}, ${fx(sinD(A), 3)})`] });
      add("mirror", "Reflect it in y = x", `Reflect the stick in the line ${IV("y")} = ${IV("x")}. It now makes ${B}° with the x-axis, because ${A}° and ${B}° add to 90°. A reflection in ${IV("y")} = ${IV("x")} swaps across and up.`,
        { dur:1600, w:[`${A}° + ${B}° = 90°`, `(cos ${B}°, sin ${B}°) ≈ (${fx(cosD(B), 3)}, ${fx(sinD(B), 3)})`] });
      add("swap", "Across and up swap", `So the up of one is the across of the other: sin ${A}° = cos ${B}° and cos ${A}° = sin ${B}°. In general, sin ${IV("A")} = cos(90° − ${IV("A")}) and cos ${IV("A")} = sin(90° − ${IV("A")}).`,
        { dur:1100, w:[`sin ${A}° = cos ${B}° ≈ ${fx(sinD(A), 4)}`, `cos ${A}° = sin ${B}° ≈ ${fx(cosD(A), 4)}`, { h:`sin ${IV("A")} = cos(90° − ${IV("A")}), &nbsp;cos ${IV("A")} = sin(90° − ${IV("A")})`, rule:true }] });
      add("tri", "One triangle, two corners", `In a right triangle the other two angles add to 90°. The side opposite the ${A}° corner is adjacent to the ${B}° corner, so its sine at one corner is its cosine at the other.`,
        { dur:1300, w:[{ note:`opposite ${A}° = adjacent to ${B}°` }] });
      if(set.graph) add("graph", "On the graphs", `${IV("y")} = sin ${IV("x")} and ${IV("y")} = cos ${IV("x")} are mirror images in ${IV("x")} = 45°: the height of sin at ${A}° is the height of cos at ${B}°.`, { dur:1300 });
      const ansT = q.ask === "write" ? `${f} ${A}° = ${g} ${B}°` : `${IV("x")} = ${A}°`;
      const why = q.ask === "write" ? `${f} ${A}° = ${g}(90° − ${A}°) = ${g} ${B}°.` : `${f} ${IV("x")} = ${g} ${B}° = ${f}(90° − ${B}°) = ${f} ${A}°, and ${IV("x")} is acute, so ${IV("x")} = ${A}°.`;
      add("ans", "The answer", `${why}`, { dur:1000, w:[{ h:HIDE("v:ansT", ansT), ans:true }] });
      add("drag", "Your turn", `Drag the stick. Its reflection follows, and sin of one angle stays equal to cos of the other.`, { live:true, dur:800, w:[{ live:2 }] });
    } else {
      const O = R.O;
      if(set.pred) add("guess", "Predict first", `Compared with ${f} ${A}°, ${f} ${O}° is…`, { live:true });
      add("stick", "The acute angle first", `The stick at ${A}° ends at (cos ${A}°, sin ${A}°): across is cos ${A}°, up is sin ${A}°.`, { dur:1200, w:[`(cos ${A}°, sin ${A}°) ≈ (${fx(cosD(A), 3)}, ${fx(sinD(A), 3)})`] });
      add("mirror", "Reflect it in the y-axis", `The stick at ${O}° is the stick at ${A}° reflected in the y-axis (${A}° + ${O}° = 180°). Its height stays the same; across has the same size but points left, so it is negative.`,
        { dur:1600, w:[`(cos ${O}°, sin ${O}°) ≈ (${fx(cosD(O), 3)}, ${fx(sinD(O), 3)})`] });
      add("rules", "The three rules", `So sin(180° − ${IV("A")}) = sin ${IV("A")}, cos(180° − ${IV("A")}) = −cos ${IV("A")}, and tan(180° − ${IV("A")}) = −tan ${IV("A")} (up ÷ across, and across changed sign).`,
        { dur:1100, w:[{ h:`sin(180° − ${IV("A")}) = sin ${IV("A")}`, rule:true }, { h:`cos(180° − ${IV("A")}) = −cos ${IV("A")}`, rule:true }, { h:`tan(180° − ${IV("A")}) = −tan ${IV("A")}`, rule:true }] });
      if(set.graph) add("graph", "On the graph", f === "sin" ? `${IV("y")} = sin ${IV("x")} is symmetric about ${IV("x")} = 90°: it is as high at ${O}° as at ${A}°.`
        : `${IV("y")} = ${f} ${IV("x")} at ${O}° is the negative of its value at ${A}°: the graph turns about the point on ${IV("x")} = 90°.`, { dur:1300 });
      const sgnW = f === "sin" ? "" : MINUS;
      const ansT = q.ask === "find" ? `${IV("x")} = ${O}°` : `${f} ${O}° = ${sgnW}${f} ${A}°`;
      const why = q.ask === "find" ? `sin ${IV("x")} = sin ${A}°: the obtuse angle with the same sine is 180° − ${A}° = ${O}°.` : `${f} ${O}° = ${f}(180° − ${A}°) = ${sgnW}${f} ${A}° ≈ ${fx(FN[f](O), 4)}.`;
      add("ans", "The answer", why, { dur:1000, w:[{ h:HIDE("v:ansT", ansT), ans:true }] });
      add("drag", "Your turn", "Drag the stick. Its reflection in the y-axis follows: the same sine, the opposite cosine.", { live:true, dur:800, w:[{ live:2 }] });
    }
  }
  /* ---------------- tab 3: exact values anywhere ---------------- */
  function relWork(a){
    const m = mod360(a), qd = quadrant(a), pre = a < 0 || a > 360 ? `${deg(a)} is the same as ${deg(m)}. ` : "";
    if(qd === 2) return { h:`180° − ${deg(m)} = ${deg(180 - m)}`, pre };
    if(qd === 3) return { h:`${deg(m)} − 180° = ${deg(m - 180)}`, pre };
    if(qd === 4) return { h:`360° − ${deg(m)} = ${deg(360 - m)}`, pre };
    return { h:`${deg(m)}`, pre };
  }
  function steps3(add, R, set){
    const q = S.q, a = q.a, f = q.f, r = R.r, e = R.e, qd = R.q;
    const sx = R.sx < 0 ? "negative" : R.sx > 0 ? "positive" : "zero", sy = R.sy < 0 ? "negative" : R.sy > 0 ? "positive" : "zero";
    if(set.pred) add("guess", "Predict first", `Is ${f} ${deg(a)} positive, negative${f === "tan" ? ", zero or undefined" : " or zero"}?`, { live:true });
    add("turn", "Turn the stick", a < 0 ? `Start at 0° (pointing right) and turn clockwise ${deg(-a)}: a negative angle turns the other way.` : `Start at 0° (pointing right) and turn anticlockwise ${deg(a)}.`, { dur:1600, swing:true });
    if(qd){
      add("quad", "Which quadrant?", `The end of the stick is in the ${QW[qd]} quadrant: ${R.sx < 0 ? "left of" : "right of"} the y-axis, so across (cos) is ${sx}; ${R.sy < 0 ? "below" : "above"} the x-axis, so up (sin) is ${sy}.`,
        { dur:1000, w:[{ note:`${QW[qd]} quadrant: cos ${sx}, sin ${sy}${f === "tan" ? `, tan ${R.sx * R.sy > 0 ? "positive" : "negative"}` : ""}` }] });
      const rw = relWork(a);
      add("rel", "The related angle", `${rw.pre}The related angle is the acute angle between the stick and the x-axis: ${rw.h}.`, { dur:1100, w:[`related angle: ${rw.h}`] });
      const P = `(${exH(exact("cos", a))}, ${exH(exact("sin", a))})`;
      add("tri", "The same triangle", `Drop a line to the x-axis: it makes the ${r}° triangle from the special triangles, the same shape as in the first quadrant, so across is ${exH(exact("cos", r))} and up is ${exH(exact("sin", r))} in size. With the signs: ${P}.`,
        { dur:1300, w:[`(cos ${deg(a)}, sin ${deg(a)}) = ${P}`] });
    } else {
      const P = `(${exH(exact("cos", a))}, ${exH(exact("sin", a))})`;
      add("quad", "On an axis", `The stick lies along an axis: its end is at ${P}.`, { dur:1000, w:[`(cos ${deg(a)}, sin ${deg(a)}) = ${P}`] });
    }
    const readTip = f === "cos" ? `cos ${deg(a)} is the across: ${exH(e)}.` : f === "sin" ? `sin ${deg(a)} is the up: ${exH(e)}.`
      : R.und ? `tan ${deg(a)} is up ÷ across, and across is 0: it is undefined.` : `tan ${deg(a)} is up ÷ across: ${exH(exact("sin", a))} ÷ ${exH(exact("cos", a))} = ${exH(e)}.`;
    add("read", "Read it off", readTip, { dur:1000, w:[`${FW(f)} ${deg(a)} = ${NUM(HIDE("v:ans", exH(e)))}`] });
    if(set.graph && !R.und) add("graph", "On the graph", `On ${IV("y")} = ${f} ${IV("x")}, the point at ${deg(a)} is at ${exH(e)}${!Number.isInteger(exVal(e)) ? ` ≈ ${fx(exVal(e), 2)}` : ""}: ${exVal(e) < 0 ? "below" : exVal(e) > 0 ? "above" : "on"} the axis, as the sign said.`, { dur:1300 });
    const keys = [f, ...numKeys(a), "eq"];
    add("ans", "The answer", `${f} ${deg(a)} = ${HIDE("v:ansT", exH(e))}${qd ? `: the ${r}° value, ${exVal(e) < 0 ? "negative" : "positive"} in the ${QW[qd]} quadrant` : ""}.${R.und ? "" : " The calculator gives the same as a decimal."}`,
      { dur:1000, keys:R.und ? null : keys, res:R.und ? "" : HIDE("v:cRes", calcShow(FN[f](a))), w:[{ h:`${FW(f)} ${deg(a)} = ${NUM(HIDE("v:ans", exH(e)))}`, ans:true }].concat(R.und ? [] : [{ keys, res:HIDE("v:cRes", calcShow(FN[f](a))) }]) });
    add("drag", "Your turn", "Drag the stick round to any angle (it moves in steps of 15°). The card reads its quadrant, related angle and exact values.", { live:true, dur:800, w:[{ live:3 }] });
  }
  /* ---------------- tab 4: one ratio, two angles ---------------- */
  function solsText(R, ex){
    const s = R.sol.sols;
    if(!s.length) return "no solutions";
    return listOr(s.map(x => ex ? deg(x) : angAns(x).s));
  }
  function steps4(add, R, set){
    const q = S.q, f = q.f, k = q.k, sol = R.sol, ex = !!R.e, kH = ex ? exH(R.e) : vs(k);
    if(q.kind === "step"){
      add("first", "Get the ratio on its own", `${q.st.how}: ${f} ${TH} = ${kH}.`, { dur:1000, w:[mHTML(q.st.h), `${FW(f)} ${TH} = ${kH}`] });
    }
    if(set.pred) add("guess", "Predict first", `Between 0° and 360°, how many angles have ${f} ${TH} = ${kH}?`, { live:true });
    const lineW = f === "sin" ? `sin ${TH} is the height of the point, so draw the level line ${IV("y")} = ${kH} across the circle (and across the graph).`
      : f === "cos" ? `cos ${TH} is how far across the point is, so draw the upright line ${IV("x")} = ${kH} through the circle. On the graph of cos, it is the level line ${IV("y")} = ${kH}.`
      : `tan ${TH} is the slope of the stick, so draw a line through the centre with slope ${kH}. On the graph of tan, it is the level line ${IV("y")} = ${kH}.`;
    add("line", "Draw the line", lineW, { dur:1300 });
    const n = sol.sols.length;
    add("count", "Where it cuts", sol.none ? `The line misses the circle: ${f} ${TH} is never more than 1 or less than −1. There are no solutions.`
      : n === 1 ? `The line just touches the circle at one point: one angle.` : n === 3 ? `It cuts the circle where the stick is at 0°, 180° and 360° (0° and 360° are the same point): three angles from 0° to 360°.`
      : f === "tan" ? `The line through the centre cuts the circle twice, at opposite ends: two angles, 180° apart.` : `The line cuts the circle twice: two angles.`,
      { dur:1000, w:[{ note:sol.none ? "the line misses: no solutions" : `${n} ${n === 1 ? "angle" : "angles"} from 0° to 360°` }] });
    if(!sol.none && !sol.axis){
      const r = sol.rel, rS = ex ? deg(Math.round(r)) : `${fx(r, 2)}°`;
      if(ex) add("rel", "The related angle", `Use the size of ${kH}, ignoring its sign: ${f} ${deg(Math.round(r))} = ${exH({ k:R.e.k, sg:1 })}, from the special triangles. So the related angle is ${deg(Math.round(r))}.`,
        { dur:1100, w:[`related angle: ${f} ${deg(Math.round(r))} = ${exH({ k:R.e.k, sg:1 })}`] });
      else add("rel", "The related angle", `Use the size of ${kH}, ignoring its sign: ${f}⁻¹(${vs(Math.abs(k))}) on the calculator gives ${rS}, the related angle. (The calculator gives one angle; there is another.)`,
        { dur:1100, keys:R.relKeys, res:HIDE("v:relRes", R.relRes), w:[`related angle = ${f}⁻¹(${vs(Math.abs(k))}) ≈ ${rS}`, { keys:R.relKeys, res:HIDE("v:relRes", R.relRes) }] });
      const sg = k > 0 ? 1 : -1, qs = QUADS[f][sg];
      const why = f === "sin" ? (sg > 0 ? "sin is up, positive above the x-axis" : "sin is up, negative below the x-axis")
        : f === "cos" ? (sg > 0 ? "cos is across, positive right of the y-axis" : "cos is across, negative left of the y-axis")
        : (sg > 0 ? "tan is up ÷ across, positive when both have the same sign" : "tan is up ÷ across, negative when they have different signs");
      add("quads", "Which quadrants?", `${f} ${TH} is ${sg > 0 ? "positive" : "negative"}: ${why}. So ${TH} is in the ${QW[qs[0]]} and ${QW[qs[1]]} quadrants.`,
        { dur:1000, w:[{ note:`${sg > 0 ? "positive" : "negative"}: quadrants ${qs[0]} and ${qs[1]}` }] });
      const rr = ex ? Math.round(r) : r, rv = ex ? deg(rr) : `${fx(rr, 2)}°`;
      const ln = qs.map(qq => qq === 1 ? `${rv}` : qq === 2 ? `180° − ${rv} = ${ex ? deg(180 - rr) : fx(180 - rr, 2) + "°"}` : qq === 3 ? `180° + ${rv} = ${ex ? deg(180 + rr) : fx(180 + rr, 2) + "°"}` : `360° − ${rv} = ${ex ? deg(360 - rr) : fx(360 - rr, 2) + "°"}`);
      add("both", "The two angles", `${QW[qs[0]] === "first" ? "First quadrant" : cap(QW[qs[0]]) + " quadrant"}: ${ln[0]}. ${cap(QW[qs[1]])} quadrant: ${ln[1]}.`, { dur:1400, w:ln.map(x => `${TH} = ${x}`) });
    } else if(sol.axis){
      add("both", "The angles", `The line meets the circle on an axis: ${TH} = ${solsText(R, true)}.`, { dur:1300, w:[`${TH} = ${solsText(R, true)}`] });
    }
    if(set.graph && !sol.none) add("graph", "On the graph", `The level line ${IV("y")} = ${kH} cuts ${IV("y")} = ${f} ${TH} at the same ${n === 1 ? "angle" : "angles"}${n === 2 ? ": one ratio, two angles" : ""}.`, { dur:1300 });
    if(!sol.none){
      const s2 = sol.sols[sol.sols.length > 2 ? 1 : sol.sols.length - 1], keys = [f, ...numKeys(ex ? vs(s2) : fx(s2, 2)), "eq"];
      add("check", "Check one", `Put the ${n > 1 ? "other" : ""} angle back in: ${f} ${ex ? deg(s2) : fx(s2, 2) + "°"} on the calculator gives ${calcShow(FN[f](s2))}${ex ? `, which is ${kH}` : ` ≈ ${vs(k)}`}.`, { dur:900, keys, res:calcShow(FN[f](s2)), w:[{ keys, res:calcShow(FN[f](s2)) }] });
    }
    add("ans", "The answer", sol.none ? `There are no solutions.` : `${TH} = ${HIDE("v:ansT", solsText(R, ex))}${ex ? "" : ` (${angAns(1).words})`}.`, { dur:1000, w:[{ h:`${TH} = ${NUM(HIDE("v:ans", solsText(R, ex)))}`, ans:true }] });
    add("drag", "Your turn", f === "tan" ? "Drag the line round the centre (or up and down on the graph): the two angles follow, always 180° apart." : "Drag the line: the angles follow. Past 1 or −1 it misses the circle: no solutions.", { live:true, dur:800, w:[{ live:4 }] });
  }
  /* ---------------- predictions ---------------- */
  function predOpts(){
    const q = S.q, R = S.R;
    if(q.tab === 2 && q.kind === "comp") return [{ v:"a", h:`${q.f} ${q.A}°` }, { v:"b", h:`${R.g} ${R.B}°` }, { v:"=", h:"They're the same" }];
    if(q.tab === 2) return [{ v:"=", h:"the same" }, { v:"-", h:`the same size, negative` }, { v:"b", h:"bigger" }, { v:"s", h:"smaller" }];
    if(q.tab === 3) return [{ v:"+", h:"positive" }, { v:"-", h:"negative" }, { v:"0", h:"zero" }].concat(q.f === "tan" ? [{ v:"u", h:"undefined" }] : []);
    return ["0", "1", "2", "3"].map(v => ({ v, h:v }));
  }
  function predRight(){
    const q = S.q, R = S.R;
    if(q.tab === 2) return q.kind === "comp" ? "=" : q.f === "sin" ? "=" : "-";
    if(q.tab === 3) return R.und ? "u" : R.e.sg > 0 ? "+" : R.e.sg < 0 ? "-" : "0";
    return String(R.sol.sols.length);
  }
  const askText = () => { const q = S.q; return q.tab === 2 && q.kind === "comp" ? "Bigger:" : q.tab === 2 ? `${q.f} ${S.R.O}° is…` : q.tab === 3 ? `${q.f} ${deg(q.a)} is…` : "How many angles?"; };

  /* ---------------- the question card ---------------- */
  const TAG = { 1:"Special triangles", 2:"Partner angles", 3:"Exact values anywhere", 4:"Solve it" };
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1) return { t:"Special triangles", s:q.tri === "45" ? "Half a square" : "Half an equilateral triangle", slot:`Find the exact value of ${q.f} ${q.a}°.`, note:"Exact: no decimals, no calculator. Where does the value come from?" };
    if(q.tab === 2){
      if(q.kind === "comp") return { t:"Partner angles", s:"Complementary: 90° − A", slot:q.ask === "write" ? `Write ${q.f} ${q.A}° as the ${R.g} of an acute angle.` : `Find the acute angle ${IV("x")} if ${q.f} ${IV("x")} = ${R.g} ${R.B}°.`, note:"No calculator needed." };
      return { t:"Partner angles", s:"Supplementary: 180° − A", slot:q.ask === "find" ? `Find the obtuse angle ${IV("x")} with sin ${IV("x")} = sin ${q.A}°.` : `Write ${q.f} ${R.O}° using the acute angle ${q.A}°.`, note:"No calculator needed." };
    }
    if(q.tab === 3) return { t:"Exact values anywhere", s:"The related angle and the sign", slot:`Find the exact value of ${q.f} ${deg(q.a)}.`, note:"Exact: no decimals. Which quadrant, and which special triangle?" };
    const eq = q.kind === "step" ? mHTML(q.st.h) : `${q.f} ${TH} = ${R.e ? exH(R.e) : vs(q.k)}`;
    return { t:"Solve it", s:q.kind === "calc" ? "With the calculator" : q.kind === "step" ? "One step first" : "Exact values", slot:`Solve ${eq} for 0° ≤ ${TH} ≤ 360°.`, note:q.kind === "calc" ? `Give the angles ${angAns(1).words}.` : "Exact angles: no calculator needed." };
  }
  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old
     ones fade out, so Back plays every move in reverse. A step that turns the stick (swing:true) is drawn at its own
     in-between angle, so the stick keeps its length as it turns; a reflection moves each point straight across the
     mirror. Colours (the series' own): across, cos and x blue; up, sin and y orange; tan green; the angle θ purple;
     the related angle teal; what we want pink until it is found (then green).
     ===================================================================== */
  const G = { W:800, H:500, u:16, lay:null };
  const COL = { opp:"#ea580c", oppD:"#c2410c", adj:"#2563eb", adjD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", ang:"#7c3aed", unk:"#db2777", rel:"#0e7490",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", line:"#334155", gridL:"#e6eefb", axis:"#475569" };
  const FCOL = { sin:COL.opp, cos:COL.adj, tan:COL.tan }, FCOLD = { sin:COL.oppD, cos:COL.adjD, tan:COL.tanD };
  const FILL = { tri:"rgba(148,163,184,.12)", q:"rgba(124,58,237,.07)", ans:"rgba(22,163,74,.12)", rel:"rgba(14,116,144,.10)", ang:"rgba(124,58,237,.08)" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 50, H / 25), 11, 23) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .28, 220, 320);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 1.2 : o.l), Rr = u * (o.r == null ? 1.2 : o.r) + (o.right || 0), T = u * (o.t == null ? 1.2 : o.t) + (o.top || 0), B = u * (o.b == null ? 1.4 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  function resFor(k){
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .5 : s.hh || G.u * 3);
      if(s.place === "side"){ if(G.wide) r.right = Math.max(r.right, G.cw + G.u * .5); else r.bot = Math.max(r.bot, h ? h + G.u * .5 : s.hh || G.u * 6); }
    });
    return r;
  }
  const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerpP = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
  /* a point on a circle of radius r about C at the angle a (degrees, anticlockwise from the right) */
  const PA = (C, r, a) => [C[0] + r * cosD(a), C[1] - r * sinD(a)];

  /* ---------------- text: ^{…} index, ‹…› italic, [o] orange, [b] blue, [g] green, [p] purple, [e] pink, [t] teal, [m] muted, [k] ink, [a] answer ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.oppD, b:COL.adjD, g:COL.tanD, p:COL.ang, e:COL.unk, t:COL.rel, m:COL.muted, k:COL.ink, a:COL.ans };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "‹" || c === "›"){ emit(buf, false); buf = ""; it = c === "‹"; i++; continue; }
      if(c === "[" && /^\[[obgpetmka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[obgpetmka/]\]/g, "").replace(/[‹›]/g, "").length;
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls;
    let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), lbl = /lbl/.test(cls);
      let main = String(s).replace(/\^\{[^}]*\}/g, "").replace(/\[[obgpetmka/]\]/g, "").replace(/[‹›]/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      if(lbl) main = main.toUpperCase();
      MC.font = `${ui ? (lbl ? 900 : 850) : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100 + (lbl ? main.length * .06 : 0);
      if(!(w1 > 0)) w1 = visLen(s) * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }
  /* ---------------- a small typesetter for exact values on the board: {top|bottom} a fraction, √{…} a square root ----------------
     The root is drawn (a tick and a bar over everything under it), never a typed √, so it sits right in any font. */
  const hasM = h => /√\{|\{[^{}]*\|/.test(String(h || ""));
  function mBrace(s, i){ let d = 0; for(let j = i; j < s.length; j++){ if(s[j] === "{") d++; else if(s[j] === "}"){ d--; if(!d) return j; } } return s.length - 1; }
  function mBar(s){ let d = 0; for(let j = 0; j < s.length; j++){ const c = s[j]; if(c === "{") d++; else if(c === "}") d--; else if(c === "|" && !d) return j; } return -1; }
  function mParse(s){
    const out = []; let buf = "", i = 0;
    const flush = () => { if(buf){ out.push({ t:"tx", s:buf }); buf = ""; } };
    while(i < s.length){
      const c = s[i];
      if(c === "√" && s[i + 1] === "{"){ flush(); const j = mBrace(s, i + 1); out.push({ t:"rad", c:mParse(s.slice(i + 2, j)) }); i = j + 1; continue; }
      if(c === "{"){ const j = mBrace(s, i), inner = s.slice(i + 1, j), b = mBar(inner); if(b >= 0){ flush(); out.push({ t:"fr", n:mParse(inner.slice(0, b)), d:mParse(inner.slice(b + 1)) }); i = j + 1; continue; } }
      buf += c; i++;
    }
    flush(); return out;
  }
  function mSize(nodes, fs, cls){
    let w = 0, a = fs * .72, d = fs * .2;
    nodes.forEach(n => {
      if(n.t === "tx"){ n.w = txW(n.s, fs, cls); }
      else if(n.t === "rad"){ const m = mSize(n.c, fs, cls); n.m = m; n.w = m.w + fs * .62; n.top = m.a + fs * .12; a = Math.max(a, n.top + fs * .08); d = Math.max(d, m.d, fs * .22); }
      else {
        const f2 = fs * .86, mn = mSize(n.n, f2, cls), md = mSize(n.d, f2, cls);
        n.mn = mn; n.md = md; n.f2 = f2; n.w = Math.max(mn.w, md.w) + fs * .3; n.ax = fs * .3;
        a = Math.max(a, n.ax + fs * .1 + mn.d + mn.a); d = Math.max(d, fs * .1 + md.a + md.d - n.ax);
      }
      w += n.w;
    });
    return { w, a, d, nodes };
  }
  const MCACHE = new Map();
  function mGet(h, fs, cls){ const key = h + "|" + fs.toFixed(1) + "|" + cls; let m = MCACHE.get(key); if(!m){ m = mSize(mParse(h), fs, cls); if(MCACHE.size > 900) MCACHE.clear(); MCACHE.set(key, m); } return m; }
  function mDraw(m, x, y, c, op, halo, cls, fs){
    let h = "", cx = x;
    const O = op.toFixed(3);
    m.nodes.forEach(n => {
      if(n.t === "tx") h += `<text x="${f1(cx)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="start" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${O}">${tsp(n.s)}</text>`;
      else if(n.t === "rad"){
        const top = y - n.top, bot = y + fs * .2, sw = Math.max(1.1, fs * .066);
        const d = `M${f1(cx + fs * .05)} ${f1(y - fs * .3)} L${f1(cx + fs * .16)} ${f1(y - fs * .37)} L${f1(cx + fs * .31)} ${f1(bot)} L${f1(cx + fs * .5)} ${f1(top)} L${f1(cx + n.w)} ${f1(top)}`;
        if(halo) h += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${(sw + 3.4).toFixed(2)}" stroke-linejoin="round" opacity="${O}"/>`;
        h += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round" opacity="${O}"/>`;
        h += mDraw(n.m, cx + fs * .56, y, c, op, halo, cls, fs);
      } else {
        const by = y - n.ax, sw = Math.max(1.1, fs * .062), xa = cx + fs * .08, xb = cx + n.w - fs * .08;
        if(halo) h += `<line x1="${f1(xa)}" y1="${f1(by)}" x2="${f1(xb)}" y2="${f1(by)}" stroke="#fff" stroke-width="${(sw + 3.4).toFixed(2)}" opacity="${O}"/>`;
        h += `<line x1="${f1(xa)}" y1="${f1(by)}" x2="${f1(xb)}" y2="${f1(by)}" stroke="${c}" stroke-width="${sw.toFixed(2)}" opacity="${O}"/>`;
        h += mDraw(n.mn, cx + (n.w - n.mn.w) / 2, by - fs * .12 - n.mn.d, c, op, halo, cls, n.f2);
        h += mDraw(n.md, cx + (n.w - n.md.w) / 2, by + fs * .14 + n.md.a, c, op, halo, cls, n.f2);
      }
      cx += n.w;
    });
    return h;
  }
  /* width, and how far above and below the baseline, of any label */
  const tW = (h, fs, cls) => hasM(h) ? mGet(String(h), fs, cls || "mt").w : txW(h, fs, cls);
  const tAD = (h, fs, cls) => hasM(h) ? (m => [m.a, m.d])(mGet(String(h), fs, cls || "mt")) : [fs * .74, fs * .12];

  /* ---------------- sprite makers ---------------- */
  const f1 = v => v.toFixed(1);
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:2, halo:true }, o || {});
  const dotS = (key, P, o) => Object.assign({ t:"ci", k:key, x:P[0], y:P[1], r:G.u * .3, fill:COL.ink, st:"#fff", sw:1.6, o:1, z:2 }, o || {});
  const lnS = (key, p, q, o) => Object.assign({ t:"ln", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.ink, sw:2.4, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, op, c){
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .62, .3 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:op == null ? 1 : op, z:1, c };
  }
  /* an arc at C of radius rr from the angle a0 to a1 (degrees, anticlockwise), with a label just outside it */
  function arcD(sp, key, C, rr, a0, a1, c, lab, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o;
    if(Math.abs(a1 - a0) < .3 && !o.keep) return;
    sp.push({ t:"arc", k:key, x:C[0], y:C[1], r:rr, a1:-a0 * D2R, a2:-a1 * D2R, c, o:op, z:1, fillA:o.fill, sw:o.sw });
    if(lab){
      const fs = o.fs || G.u * .92, bi = (a0 + a1) / 2, w = tW(lab, fs, "mt");
      const span = Math.abs(a1 - a0), dd = rr + fs * .55 + w * .5 * Math.abs(cosD(bi)) + fs * .3 * Math.abs(sinD(bi)) + (span < 25 ? fs * .7 : 0);
      const P = PA(C, dd, bi);
      sp.push({ t:"tx", k:key + "L", x:P[0], y:P[1] + fs * .34, h:lab, fs, a:"middle", cls:"mt", c:o.lc || c, o:op, z:2, halo:true, pri:o.pri || 4,
        alts:[PA(C, dd + fs * 1.2, bi), PA(C, dd, bi + 14), PA(C, dd, bi - 14), PA(C, dd + fs * 2.2, bi), PA(C, dd + fs * 1.2, bi + 12), PA(C, dd + fs * 1.2, bi - 12)].map(p => ({ x:p[0], y:p[1] + fs * .34 })) });
    }
  }
  /* a label beside a segment, on the side away from cen (or the side given) */
  function segLab(key, p, q, h, c, o){
    o = o || {};
    const fs = o.fs || G.u * .95, m = [lerp(p[0], q[0], o.at == null ? .5 : o.at), lerp(p[1], q[1], o.at == null ? .5 : o.at)], d = norm(sub2(q, p));
    let n = [-d[1], d[0]];
    if(o.side) n = (n[0] * o.side[0] + n[1] * o.side[1]) < 0 ? [-n[0], -n[1]] : n;
    else if(o.cen && (m[0] - o.cen[0]) * n[0] + (m[1] - o.cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    const [asc, des] = tAD(h, fs, o.cls || "mt"), w = tW(h, fs, o.cls || "mt");
    const off = fs * .45 + Math.abs(n[0]) * w / 2 + (n[1] < 0 ? des + fs * .15 : asc * .9) * Math.abs(n[1]);
    const x = m[0] + n[0] * off, y = m[1] + n[1] * off + (n[1] < 0 ? -des * .2 : 0) + fs * .3 * (1 - Math.abs(n[1]));
    const alt = t => { const mm = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; return { x:mm[0] + n[0] * off, y:mm[1] + n[1] * off + fs * .3 * (1 - Math.abs(n[1])) }; };
    return { t:"tx", k:key, x, y:y + (n[1] > 0 ? asc * .55 : 0), h, fs, a:"middle", cls:o.cls || "mt", c, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 3, drop:!!o.drop,
      alts:o.noAlt ? null : [alt(.3), alt(.7), { x:m[0] - n[0] * off, y:m[1] - n[1] * off + fs * .3 }] };
  }
  /* ---------------- keep words apart ---------------- */
  function boxOf(s){
    const fs = s.fs || G.u, cls = s.cls || "mt", w = tW(s.h || "", fs, cls), a = s.a || "middle", [asc, des] = tAD(s.h || "", fs, cls);
    let x = s.x, y = s.y;
    if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3);
    y = clamp(y, asc + 2, G.H - des - 2);
    const x0 = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
    return { q:[[x0, y - asc], [x0 + w, y - asc], [x0 + w, y + des], [x0, y + des]], x, y };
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
    const placed = (G.obst || []).slice();
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3));
    T.sort((a, b) => (b.pri || 3) - (a.pri || 3));
    T.forEach(s => {
      const cands = [null].concat(s.alts || []);
      for(const c of cands){
        const t = c ? Object.assign({}, s, c) : s, b = boxOf(t);
        if(!placed.some(p => hitQ(p, b.q))){ if(c) Object.assign(s, c); s.x = b.x; s.y = b.y; placed.push(b.q); return; }
      }
      if(s.drop){ s.o = 0; return; }
      const b = boxOf(s); s.x = b.x; s.y = b.y; placed.push(b.q);
    });
    return sp;
  }
  function obstacles(k){
    const u = G.u, out = [];
    ovFor(k).forEach(o => {
      const el = OVS[o.key], h = el && el.offsetHeight ? el.offsetHeight : 0; if(!h) return;
      let x0, y0, w;
      if(o.place === "top"){ w = Math.min(G.W - 16, 900); x0 = (G.W - w) / 2; y0 = u * .35; }
      else if(G.wide){ w = G.cw; x0 = G.W - u * .4 - w; y0 = u * .5; }
      else { x0 = 8; w = G.W - 16; y0 = G.H - u * .3 - h; }
      out.push([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]);
    });
    return out;
  }

  /* ---------------- the unit circle and the graph ---------------- */
  /* the layout: the circle on the left and the graph beside it on a wide board, or the circle above the graph on a
     tall one; the circle alone when the graph is off. view: "full" (the whole circle), "q1" (the first quadrant: tab 2's
     90° − A), "top" (the top half: tab 2's 180° − A). gy = the graph's [lowest, highest] value. When the graph's values
     fit beside the circle at the circle's own scale, its x-axis is the circle's x-axis, so a height on one is the same
     height on the other (sin). */
  const VIEWE = { full:[-1.3, 1.3, 1.34, -1.34], q1:[-.2, 1.3, 1.34, -.22], top:[-1.3, 1.3, 1.34, -.22] };
  function layoutCG(k, graph, view, gy){
    const res = resFor(k), u = G.u, E = VIEWE[view || "full"], [xL, xR, yT, yB] = E, cw = xR - xL, ch = yT - yB;
    gy = gy || [-1.25, 1.25];
    /* a side card on any step of this question keeps its room for the whole question, so the picture never jumps */
    const sideAny = ST.some(s => s.keys || s.id === "drag");
    const right = G.wide && sideAny ? G.cw + u * .5 : res.right;
    const B = boxFor({ l:1.2, r:.8, t:1.1, b:1.3, top:res.top, right, bot:res.bot });
    const sideBy = (G.W - (G.wide && sideAny ? G.cw : 0)) / G.H > 1.22;
    let C, r, Gb = null;
    const gap = u * 2.6;
    if(!graph){ r = Math.min(B.w / cw, B.h / ch); C = [B.x + (B.w - cw * r) / 2 - xL * r, B.y + (B.h - ch * r) / 2 + yT * r]; }
    else if(sideBy){
      r = Math.min(B.h / ch, (B.w - gap) * (view === "q1" ? .4 : .47) / cw);
      C = [B.x - xL * r, B.y + (B.h - ch * r) / 2 + yT * r];
      const x0 = C[0] + xR * r + gap, x1 = B.x + B.w - u * .4;
      if(gy[0] >= yB - 1e-9 && gy[1] <= yT + 1e-9) Gb = { x0, x1, y:C[1], u:r, side:true, top:C[1] - yT * r, bot:C[1] - yB * r };
      else { const gu = B.h * .96 / (gy[1] - gy[0]); Gb = { x0, x1, y:B.y + (B.h - (gy[1] - gy[0]) * gu) / 2 + gy[1] * gu, u:gu, side:true, top:B.y, bot:B.y + B.h }; }
    } else {
      r = Math.min(B.w / cw, B.h * .5 / ch);
      C = [B.x + (B.w - cw * r) / 2 - xL * r, B.y + yT * r];
      const top = C[1] - yB * r + u * .6, gh = B.y + B.h - top, gu = Math.min(r, gh / (gy[1] - gy[0]));
      Gb = { x0:B.x + u * 2.4, x1:B.x + B.w - u * .4, y:top + (gh - (gy[1] - gy[0]) * gu) / 2 + gy[1] * gu, u:gu, side:false, top, bot:B.y + B.h };
    }
    if(Gb){ Gb.lo = gy[0]; Gb.hi = gy[1]; }
    G.lay = { C, r, Gb, view:view || "full" };
    return G.lay;
  }
  function circleSp(sp, C, r, o){
    o = o || {};
    const u = G.u, op = o.o == null ? 1 : o.o, ext = 1.22, view = o.view || "full";
    const a0 = 0, a1 = view === "q1" ? 90 : view === "top" ? 180 : 360;
    if(o.quad != null){
      [1, 2, 3, 4].forEach(q => {
        const on = Array.isArray(o.quad) ? o.quad.includes(q) : o.quad === q;
        const b0 = (q - 1) * 90, pts = [C[0], C[1]];
        for(let t = 0; t <= 12; t++){ const P = PA(C, r, b0 + t * 7.5); pts.push(P[0], P[1]); }
        sp.push({ t:"pg", k:"qd" + q, pts, fill:o.qfill || FILL.q, st:"none", o:on ? op : 0, z:0 });
      });
    }
    const pts = [];
    for(let t = 0; t <= 72; t++){ const P = PA(C, r, a0 + (a1 - a0) * t / 72); pts.push(P[0], P[1]); }
    sp.push({ t:"pg", k:"circ", pts, open:true, fill:"none", st:COL.soft, sw:2, o:op, z:0 });
    const xl = view === "q1" ? -.14 : -ext, yb = view === "full" ? -ext : -.14;
    sp.push(Object.assign(lnS("ax", [C[0] + xl * r, C[1]], [C[0] + r * ext, C[1]], { c:COL.axis, sw:1.5, o:op, z:0, arrow:true })));
    sp.push(Object.assign(lnS("ay", [C[0], C[1] - yb * r], [C[0], C[1] - r * ext], { c:COL.axis, sw:1.5, o:op, z:0, arrow:true })));
    const fs = u * .8;
    sp.push(txS("axL", C[0] + r * ext + u * .3, C[1] + fs * .34, "‹x›", { fs:u * .92, a:"start", o:op, pri:9, c:COL.muted }));
    sp.push(txS("ayL", C[0] + u * .45, C[1] - r * ext + fs * .2, "‹y›", { fs:u * .92, a:"start", o:op, pri:9, c:COL.muted }));
    [[1, 0, "1"], [-1, 0, MINUS + "1"], [0, 1, "1"], [0, -1, MINUS + "1"]].forEach(([x, y, t], i) => {
      if(x < 0 && view === "q1") return;
      if(y < 0 && view !== "full") return;
      const P = [C[0] + x * r, C[1] - y * r];
      sp.push({ t:"ln", k:"tk" + i, x1:P[0] - (y ? u * .22 : 0), y1:P[1] - (x ? u * .22 : 0), x2:P[0] + (y ? u * .22 : 0), y2:P[1] + (x ? u * .22 : 0), c:COL.axis, sw:1.3, o:op, z:0 });
      if(!o.noTicks) sp.push(txS("tkL" + i, P[0] + (x ? (x > 0 ? fs * .45 : -fs * .45) : -fs * .55), P[1] + (y ? fs * .34 : fs * 1.1), t, { fs, a:x ? (x > 0 ? "start" : "end") : "end", c:COL.muted, o:op * .9, pri:1, drop:true }));
    });
    if(o.qnum) [1, 2, 3, 4].forEach(q => { const P = PA(C, r * .78, (q - 1) * 90 + 45); sp.push(txS("qn" + q, P[0], P[1] + u * .3, ["", "1st", "2nd", "3rd", "4th"][q], { fs:u * .72, cls:"ui", c:COL.soft, o:op * o.qnum, pri:0, drop:true })); });
  }
  /* the stick at the angle a, its end P, and (tri) the right triangle under it: across (cos) blue, up (sin) orange */
  function stickSp(sp, key, C, r, a, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, P = o.P || PA(C, r, a), F = [P[0], C[1]], u = G.u;
    if(o.tri){
      const to = o.triO == null ? op : o.triO;
      sp.push({ t:"pg", k:key + "f", pts:[C[0], C[1], F[0], F[1], P[0], P[1]], fill:o.fill || FILL.tri, st:"none", o:to, z:0 });
      sp.push(lnS(key + "x", C, F, { c:o.cx || COL.adj, sw:o.swx || 4, o:to, dash:o.dash, z:1 }));
      sp.push(lnS(key + "y", F, P, { c:o.cy || COL.opp, sw:o.swy || 4, o:to, dash:o.dash, z:1 }));
      if(Math.abs(P[0] - C[0]) > u * .9 && Math.abs(P[1] - C[1]) > u * .9) sp.push(raSp(key + "ra", F, C, P, to * .9));
      const below = P[1] < C[1];
      if(o.lx) sp.push(segLab(key + "xL", C, F, o.lx, o.lxc || COL.adjD, { side:[0, below ? 1 : -1], o:to, pri:5, fs:o.fs }));
      if(o.ly) sp.push(segLab(key + "yL", F, P, o.ly, o.lyc || COL.oppD, { side:[P[0] >= C[0] ? 1 : -1, 0], o:to, pri:5, fs:o.fs }));
    }
    sp.push(lnS(key + "s", C, P, { c:o.c || COL.ink, sw:o.sw || 3.2, o:op, dash:o.sdash, z:1 }));
    sp.push(dotS(key + "p", P, { r:u * .3, fill:o.c || COL.ink, o:op }));
    if(o.lp){ const d = norm(sub2(P, C)), fs = o.fs || u * .92, w = tW(o.lp, fs, "mt"), Q = [P[0] + d[0] * (u * .75 + w * .5 * Math.abs(d[0])), P[1] + d[1] * (u * 1.1)];
      sp.push(txS(key + "pL", Q[0], Q[1] + fs * .34, o.lp, { fs, c:o.lpc || COL.ink, o:op, pri:6, alts:[{ x:Q[0] + d[0] * u, y:Q[1] + d[1] * u + fs * .34 }, { x:P[0] + d[0] * u * .4, y:P[1] - u * 1.15 }, { x:P[0] + d[0] * u * .4, y:P[1] + u * 1.9 }, { x:P[0] + u * .5 + w / 2, y:P[1] - u * .9 }, { x:P[0] - u * .5 - w / 2, y:P[1] - u * .9 }] })); }
    return P;
  }
  /* the graph of y = f(x) from d0 to d1 degrees: axes, the grid every 90°, and the curve drawn up to upTo */
  const GN = 181;
  function gMap(Gb, f, d0, d1){
    const gu = Gb.u, W = Gb.x1 - Gb.x0;
    return { X:d => Gb.x0 + (d - d0) / (d1 - d0) * W, Y:v => Gb.y - v * gu, gu, d0, d1, lo:Gb.lo, hi:Gb.hi };
  }
  function graphSp(sp, Gb, f, o){
    o = o || {};
    const u = G.u, d0 = o.d0 == null ? 0 : o.d0, d1 = o.d1 == null ? 360 : o.d1, M = gMap(Gb, f, d0, d1), op = o.o == null ? 1 : o.o, fs = u * .74;
    const key = o.key || "g";
    const yLo = Gb.lo, yHi = Gb.hi;
    /* the grid */
    const rg = d1 - d0, gs = rg <= 90 ? 15 : rg <= 180 ? 30 : 90;
    for(let d = Math.ceil(d0 / gs) * gs; d <= d1; d += gs){
      if(d === 0) continue;
      sp.push(lnS(key + "gv" + d, [M.X(d), M.Y(yHi)], [M.X(d), M.Y(yLo)], { c:COL.gridL, sw:1, o:op, z:0 }));
      sp.push(txS(key + "gvL" + d, M.X(d), M.Y(0) + fs * 1.25, `${d < 0 ? MINUS : ""}${Math.abs(d)}°`, { fs, c:COL.muted, o:op, pri:1, drop:true, cls:"ui" }));
    }
    const ys = (yHi > 2 ? [1, 2, 3, -1, -2, -3] : [1, -1]).filter(v => v <= yHi + 1e-9 && v >= yLo - 1e-9);
    ys.forEach(v => { sp.push(lnS(key + "gh" + v, [M.X(d0), M.Y(v)], [M.X(d1), M.Y(v)], { c:COL.gridL, sw:1, o:op, z:0, dash:v % 1 ? "4 4" : null }));
      if(Math.abs(v) !== 3) sp.push(txS(key + "ghL" + v, M.X(Math.max(d0, 0)) - fs * .5, M.Y(v) + fs * .34, `${v < 0 ? MINUS : ""}${Math.abs(v)}`, { fs, a:"end", c:COL.muted, o:op, pri:1, drop:true, cls:"ui" })); });
    sp.push(lnS(key + "x", [M.X(d0), M.Y(0)], [M.X(d1) + u * .5, M.Y(0)], { c:COL.axis, sw:1.5, o:op, z:0, arrow:true }));
    if(d0 <= 0 && d1 >= 0) sp.push(lnS(key + "y", [M.X(0), M.Y(yLo)], [M.X(0), M.Y(yHi) - u * .2], { c:COL.axis, sw:1.5, o:op, z:0, arrow:true }));
    sp.push(txS(key + "xL", M.X(d1) + u * .55, M.Y(0) - fs * .55, "‹x›", { fs:u * .9, a:"start", c:COL.muted, o:op, pri:1, drop:true }));
    /* the curves */
    (o.curves || [{ f, c:FCOL[f], upTo:o.upTo }]).forEach((cv, ci) => {
      const segs = cv.f === "tan" ? tanSegs(d0, d1, yLo, yHi) : [[d0, d1]], co = cv.o == null ? op : cv.o * op;
      segs.forEach((sg, si) => {
        const pts = [], lim = cv.upTo == null ? sg[1] : clamp(cv.upTo, sg[0] - 1e-9, sg[1]);
        for(let i = 0; i < GN; i++){
          let d = sg[0] + (sg[1] - sg[0]) * i / (GN - 1); if(d > lim) d = lim;
          let v = FN[cv.f](d); if(!isFinite(v)) v = 0; v = clamp(v, yLo, yHi);
          pts.push(M.X(d), M.Y(v));
        }
        sp.push({ t:"pg", k:key + "cv" + ci + "_" + si, pts, open:true, fill:"none", st:cv.c, sw:cv.sw || 3, o:(lim > sg[0] + .5 ? co : 0), z:1, dash:cv.dash });
      });
      if(cv.lab){
        const at = d => { const v = FN[cv.f](d); if(!isFinite(v) || v > yHi * .9 || v < yLo * .9 + (yLo > -.2 ? .1 : 0)) return null; return { x:M.X(d), y:M.Y(v) + (v > 0 ? -u * .65 : u * 1.15) }; };
        const d = cv.labAt == null ? d1 - (d1 - d0) * .08 : cv.labAt, p0 = at(d) || { x:M.X(d), y:M.Y(0) - u * .65 };
        const alts = [.12, .3, .5, .7, .88, .2, .4, .6, .8].map(t => at(d0 + (d1 - d0) * t)).filter(Boolean);
        sp.push(txS(key + "cvL" + ci, p0.x, p0.y, cv.lab, { fs:u * .84, c:FCOLD[cv.f] || cv.c, o:co, pri:2, alts })); }
    });
    if((o.curves || [{ f }]).some(cv => cv.f === "tan")) for(let d = Math.ceil((d0 - 90) / 180) * 180 + 90; d <= d1; d += 180) if(d > d0) sp.push(lnS(key + "as" + d, [M.X(d), M.Y(yHi)], [M.X(d), M.Y(yLo)], { c:COL.soft, sw:1.2, dash:"5 5", o:op, z:0 }));
    return M;
  }
  /* the branches of tan that are on the graph: each is cut where it leaves the graph's range, so it never runs flat */
  function tanSegs(d0, d1, lo, hi){
    const out = [], aLo = atanD(lo == null ? -3.1 : lo), aHi = atanD(hi == null ? 3.1 : hi);
    for(let c = Math.floor((d0 - 90) / 180) * 180; c <= d1 + 90; c += 180){
      const x0 = Math.max(d0, c + aLo), x1 = Math.min(d1, c + aHi);
      if(x1 > x0 + .2) out.push([x0, x1]);
    }
    return out;
  }
  /* a point on the graph, with a dashed drop to the x-axis and labels */
  function gPoint(sp, key, M, d, v, o){
    o = o || {};
    const u = G.u, P = [M.X(d), M.Y(v)], op = o.o == null ? 1 : o.o, c = o.c || COL.unk;
    if(o.drop !== false) sp.push(lnS(key + "dr", P, [P[0], M.Y(0)], { c, sw:1.6, dash:"5 4", o:op, z:1 }));
    sp.push(dotS(key, P, { r:u * .32, fill:c, o:op }));
    if(o.lx) sp.push(txS(key + "lx", P[0], M.Y(0) + (v >= 0 ? u * 2.2 : -u * .9), o.lx, { fs:u * .82, c, o:op, pri:5 }));
    if(o.lv) sp.push(txS(key + "lv", P[0] + u * .55, P[1] + (v >= 0 ? -u * .55 : u * 1.25), o.lv, { fs:u * .86, a:"start", c, o:op, pri:5,
      alts:[{ x:P[0] - u * .55, a:"end" }, { x:P[0], a:"middle", y:P[1] - u * 1.5 }, { x:P[0], a:"middle", y:P[1] + u * 2.1 }, { x:P[0] - u * .55, a:"end", y:P[1] + (v >= 0 ? u * 1.4 : -u * .7) }] }));
    return P;
  }

  /* ---------------- tab 1: the special triangles ---------------- */
  function sc1(k){
    const q = S.q, u = G.u, sp = [], res = resFor(k), tri = q.tri, a = q.a, f = q.f;
    const B = boxFor({ l:1.6, r:1.2, t:1.4, b:1.6, top:res.top, right:res.right, bot:res.bot });
    const wide = B.w / B.h > 1.05;
    const Lb = wide ? { x:B.x, y:B.y, w:B.w * .5, h:B.h } : { x:B.x, y:B.y, w:B.w, h:B.h * .52 };
    const Qb = wide ? { x:B.x + B.w * .56, y:B.y, w:B.w * .44, h:B.h } : { x:B.x, y:B.y + B.h * .56, w:B.w, h:B.h * .44 };
    /* the construction, in units: half a square (side 1) or half an equilateral triangle (side 2) */
    const W0 = tri === "45" ? 1 : 2, H0 = tri === "45" ? 1 : Math.sqrt(3);
    const s = Math.min((Lb.w - u * 6) / W0, (Lb.h - u * 4.4) / H0);
    const ox = Lb.x + (Lb.w - W0 * s) / 2, oy = Lb.y + (Lb.h + H0 * s) / 2;
    const Pm = p => [ox + p[0] * s, oy - p[1] * s];
    const sc = 1;
    const A = Pm([0, 0]), F = Pm([sc * 1, 0]), T = Pm([sc * 1, sc * H0]);
    const cA = cenOf3(A, F, T);
    const past = atS(k, "circle") ? .3 : 1;
    if(tri === "45"){
      const Q4 = Pm([0, 1]), R4 = Pm([1, 0]), T4 = Pm([1, 1]);
      const sqO = atS(k, "angles") ? 0 : 1;
      sp.push({ t:"pg", k:"sq", pts:[A[0], A[1], R4[0], R4[1], T4[0], T4[1], Q4[0], Q4[1]], fill:FILL.tri, st:COL.ink, sw:2.6, o:sqO * past, z:0 });
      sp.push(lnS("dg", Pm([0, 0]), Pm([1, 1]), { c:COL.ink, sw:2.6, o:(atS(k, "half") && !atS(k, "scale") ? 1 : 0) * past, dash:atS(k, "angles") ? null : "7 5" }));
      if(!atS(k, "half")){
        sp.push(segLab("sqB", A, R4, "1", COL.ink, { side:[0, 1], o:past }));
        sp.push(segLab("sqR", R4, T4, "1", COL.ink, { side:[1, 0], o:past }));
      }
    } else {
      const R3 = Pm([2, 0]), T3 = Pm([1, Math.sqrt(3)]);
      const eqO = atS(k, "drop") ? 0 : 1;
      sp.push({ t:"pg", k:"eqt", pts:[A[0], A[1], R3[0], R3[1], T3[0], T3[1]], fill:FILL.tri, st:COL.ink, sw:2.6, o:eqO * past, z:0 });
      if(!atS(k, "drop")){
        const c3 = cenOf3(A, R3, T3);
        sp.push(segLab("eqB", A, R3, "2", COL.ink, { cen:c3 })); sp.push(segLab("eqL", A, T3, "2", COL.ink, { cen:c3 })); sp.push(segLab("eqR", R3, T3, "2", COL.ink, { cen:c3 }));
        [[A, R3, T3], [R3, T3, A], [T3, A, R3]].forEach(([V, P1, P2], i) => arcV(sp, "eqa" + i, V, P1, P2, "60°", COL.ang, { r:u * 1.6 }));
      }
      /* the height drops from the top to the middle of the base */
      sp.push(lnS("hd", T3, Pm([1, 0]), { c:COL.ink, sw:2.6, dash:atS(k, "pyth") ? null : "7 5", o:(isS(k, "equi") ? 0 : isS(k, "drop") ? 1 : 0) * past }));
    }
    /* the kept half: from the step that makes it */
    const kept = atS(k, tri === "45" ? "half" : "drop");
    if(kept){
      const role = atS(k, "read"), cur = isS(k, "other") ? 90 - a : a;
      /* which corner the ratios are read from (45°/60° at A, 30° at the top) */
      const atA = tri === "45" || cur === 60;
      const oppSide = atA ? "R" : "B", sideCol = sd => !role ? COL.ink : sd === "H" ? COL.ink : sd === oppSide ? COL.opp : COL.adj;
      sp.push({ t:"pg", k:"kt", pts:[A[0], A[1], F[0], F[1], T[0], T[1]], fill:FILL.tri, st:"none", o:past, z:0 });
      sp.push(lnS("ktB", A, F, { c:sideCol("B"), sw:role ? 4 : 2.8, o:past }));
      sp.push(lnS("ktR", F, T, { c:sideCol("R"), sw:role ? 4 : 2.8, o:past }));
      sp.push(lnS("ktH", A, T, { c:COL.ink, sw:role ? 3.4 : 2.8, o:past }));
      sp.push(raSp("ktra", F, A, T, past));
      const SD = atS(k, "scale") ? SIDES1()[tri] : SIDES[tri];
      const hypL = atS(k, "pyth") ? SD.hyp : "?";
      sp.push(segLab("ktBL", A, F, SD.legA, sideCol("B") === COL.adj ? COL.adjD : sideCol("B") === COL.opp ? COL.oppD : COL.ink, { side:[0, 1], o:past, pri:5 }));
      sp.push(segLab("ktRL", F, T, tri === "45" || atS(k, "pyth") ? SD.legB : "?", sideCol("R") === COL.adj ? COL.adjD : sideCol("R") === COL.opp ? COL.oppD : COL.ink, { side:[1, 0], o:past, pri:5 }));
      sp.push(segLab("ktHL", A, T, hypL, COL.ink, { cen:cA, o:past, pri:5 }));
      if(role){
        const fs = u * .64, opp = sd => sd === oppSide;
        sp.push(segLab("ktBw", A, F, opp("B") ? "opposite" : "adjacent", opp("B") ? COL.oppD : COL.adjD, { side:[0, -1], at:.55, o:past * (atS(k, "circle") ? 0 : 1), cls:"ui lbl", fs, pri:1, drop:true, noAlt:true }));
        sp.push(segLab("ktRw", F, T, opp("R") ? "opposite" : "adjacent", opp("R") ? COL.oppD : COL.adjD, { side:[-1, 0], o:past * (atS(k, "circle") ? 0 : 1), cls:"ui lbl", fs, pri:1, drop:true }));
      }
      /* the angles of the kept half */
      if(tri === "45" ? atS(k, "angles") : atS(k, "drop")){
        const hiA = role && atA, hiT = role && !atA;
        arcV(sp, "kaA", A, F, T, tri === "45" ? "45°" : "60°", hiA ? COL.ang : COL.soft, { r:u * 1.7, o:past, w:hiA ? 3 : 2 });
        arcV(sp, "kaT", T, A, F, tri === "45" ? "45°" : "30°", hiT ? COL.ang : COL.soft, { r:u * 1.5, o:past, w:hiT ? 3 : 2 });
      }
    }
    if(isS(k, "scale")){ const cA2 = cenOf3(A, F, T); sp.push(txS("scl", cA2[0] - u * .2, cA2[1] + u * .3, `÷ ${tri === "45" ? "√{2}" : "2"}`, { fs:u * 1.3, c:COL.ang, pri:8 })); }
    /* the quarter of the unit circle on the right */
    const pad = u * 2.2, rq = Math.max(40, Math.min(Qb.w - pad * 2.4, Qb.h - pad * 2.2));
    const O = [Qb.x + (Qb.w - rq) / 2 - pad * .2, Qb.y + Qb.h - (Qb.h - rq) / 2 + pad * .1];
    const inC = atS(k, "circle"), qo = inC ? 1 : .3;
    const arcPts = []; for(let t = 0; t <= 30; t++){ const P = PA(O, rq, t * 3); arcPts.push(P[0], P[1]); }
    sp.push({ t:"pg", k:"qarc", pts:arcPts, open:true, fill:"none", st:COL.soft, sw:2, o:qo, z:0 });
    sp.push(lnS("qax", O, [O[0] + rq * 1.16, O[1]], { c:COL.axis, sw:1.5, o:qo, z:0, arrow:true }));
    sp.push(lnS("qay", O, [O[0], O[1] - rq * 1.16], { c:COL.axis, sw:1.5, o:qo, z:0, arrow:true }));
    sp.push(txS("qx1", O[0] + rq, O[1] + u * 1.15, "1", { fs:u * .8, c:COL.muted, o:qo, pri:1 }));
    sp.push(txS("qy1", O[0] - u * .55, O[1] - rq + u * .28, "1", { fs:u * .8, a:"end", c:COL.muted, o:qo, pri:1 }));
    sp.push(txS("qtl", Qb.x + Qb.w / 2, Qb.y + u * .2, "THE UNIT CIRCLE", { fs:u * .62, cls:"ui lbl", c:COL.soft, o:inC ? 0 : .9, pri:0, drop:true }));
    if(inC){
      const ex = (g, x) => exM(exact(g, x));
      stickSp(sp, "qs", O, rq, a, { tri:true, lx:`cos ${a}° = ${ex("cos", a)}`, ly:`sin ${a}° = ${ex("sin", a)}`, fs:u * 1.0, lp:`(${ex("cos", a)}, ${ex("sin", a)})`, lpc:COL.ink });
      sp.push(segLab("qsH", O, PA(O, rq, a), "1", COL.ink, { side:[-sinD(a), -cosD(a)], pri:4, fs:u * .9 }));
      arcD(sp, "qa", O, u * 1.7, 0, a, COL.ang, `${a}°`, { fill:FILL.ang });
    }
    if(atS(k, "axes")){
      const P0 = PA(O, rq, 0), P9 = PA(O, rq, 90);
      sp.push(dotS("q0", P0, { fill:COL.rel })); sp.push(dotS("q9", P9, { fill:COL.rel }));
      sp.push(txS("q0L", P0[0] + u * .3, P0[1] - u * .55, "(1, 0)", { fs:u * .82, a:"start", c:COL.rel, pri:4 }));
      sp.push(txS("q9L", P9[0] + u * .45, P9[1] - u * .3, "(0, 1)", { fs:u * .82, a:"start", c:COL.rel, pri:4 }));
    }
    if(atS(k, "ans")){
      const e = S.R.e;
      sp.push(txS("ansB", Qb.x + Qb.w / 2, Qb.y + u * 1.1, `${f} ${a}° = ${HIDE("v:ansM", exM(e))}`, { fs:u * 1.25, c:COL.ans, pri:7 }));
    }
    G.lay = null;
    return sp;
  }
  const cenOf3 = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  /* an angle at the corner V between the sides to P1 and P2 */
  function arcV(sp, key, V, P1, P2, lab, c, o){
    o = o || {};
    const a1 = Math.atan2(-(P1[1] - V[1]), P1[0] - V[0]) / D2R, a2r = Math.atan2(-(P2[1] - V[1]), P2[0] - V[0]) / D2R;
    let d = a2r - a1; while(d > 180) d -= 360; while(d < -180) d += 360;
    arcD(sp, key, V, o.r || G.u * 1.5, a1, a1 + d, c, lab, { o:o.o, fill:o.fill || "rgba(124,58,237,.07)", sw:o.w });
  }

  /* ---------------- tab 2: partner angles ---------------- */
  function sc2(k, e){
    const q = S.q, R = S.R, u = G.u, sp = [], A = q.A, comp = q.kind === "comp";
    const live = atS(k, "drag"), gOn = S.set.graph;
    const f = q.f, view = comp ? "q1" : "top";
    const L = layoutCG(k, gOn, view, comp || f === "sin" ? [-.12, 1.22] : f === "cos" ? [-1.22, 1.22] : [-3.1, 3.1]), C = L.C, r = L.r;
    circleSp(sp, C, r, { view });
    const a = live ? (S.live ? S.live.a : A) : A, b = comp ? 90 - a : 180 - a;
    const st = atS(k, "stick"), mir = atS(k, "mirror"), sw = isS(k, "mirror") && e != null ? e : mir ? 1 : 0;
    const Pa = PA(C, r, a), Pb = PA(C, r, b);
    /* the mirror line */
    const mo = mir || live ? 1 : 0;
    if(comp) sp.push(lnS("mir", PA(C, r * .1, 225), PA(C, r * 1.2, 45), { c:COL.ang, sw:1.8, dash:"8 6", o:mo, z:0 }));
    else sp.push(lnS("mir", [C[0], C[1] + r * .12], [C[0], C[1] - r * 1.2], { c:COL.ang, sw:3, dash:"8 6", o:mo, z:0 }));
    if(mo) sp.push(txS("mirL", comp ? PA(C, r * 1.12, 45)[0] + u * .4 : C[0] - u * .45, comp ? PA(C, r * 1.12, 45)[1] : C[1] - r * 1.1, comp ? "‹y› = ‹x›" : "mirror", { fs:u * .82, a:comp ? "start" : "end", c:COL.ang, pri:2, cls:comp ? "mt" : "ui" }));
    const val = x => fx(x, 3);
    const lab = (g, x, n) => live ? `${g} ${Math.round(x)}°` : `${g} ${n}°`;
    stickSp(sp, "s1", C, r, a, { tri:st || live, lx:st || live ? lab("cos", a, a) : null, ly:st || live ? lab("sin", a, a) : null, fs:u * .95 });
    /* one triangle, two corners: the angle at the top of the triangle is the partner */
    if(comp && atS(k, "tri") && !live){ const Pa1 = PA(C, r, a); arcV(sp, "tc", Pa1, C, [Pa1[0], C[1]], `${b}°`, COL.rel, { r:u * 1.6, fill:FILL.rel, w:3 }); }
    arcD(sp, "a1", C, u * 1.5, 0, a, COL.ang, `${Math.round(a)}°`, { fill:FILL.ang, o:1 });
    /* the reflection: the end moves straight across the mirror */
    if(mir || live){
      const Pm = lerpP(Pa, Pb, sw), am = Math.atan2(-(Pm[1] - C[1]), Pm[0] - C[0]) / D2R;
      if(sw < 1) sp.push(lnS("path", Pa, Pb, { c:COL.ang, sw:1.4, dash:"3 4", o:1 - sw * .4, z:0 }));
      const done = sw >= 1;
      stickSp(sp, "s2", C, r, am, { P:Pm, c:COL.ink, tri:done, triO:done ? 1 : 0, cx:comp ? COL.opp : COL.adj, cy:comp ? COL.adj : COL.opp, dash:"6 4",
        lx:done ? (comp ? lab("cos", b, R.B) : live ? lab("cos", b, b) : `cos ${R.O}° = ${MINUS}cos ${A}°`) : null, lxc:comp ? COL.oppD : COL.adjD,
        ly:done ? (comp ? lab("sin", b, R.B) : live ? lab("sin", b, b) : `sin ${R.O}° = sin ${A}°`) : null, lyc:comp ? COL.adjD : COL.oppD, fs:u * .95 });
      if(done) arcD(sp, "a2", C, u * 2.4, 0, b, COL.soft, `${Math.round(b)}°`, { o:.9, lc:COL.line });
    }
    /* the graphs */
    if(gOn && L.Gb){
      const go = atS(k, "graph") || live ? 1 : .25;
      const curves = comp ? [{ f:"sin", c:COL.opp, lab:"‹y› = sin ‹x›", labAt:78 }, { f:"cos", c:COL.adj, lab:"‹y› = cos ‹x›", labAt:12 }] : [{ f, c:FCOL[f], lab:`‹y› = ${f} ‹x›`, labAt:f === "tan" ? 60 : 150 }];
      const M = graphSp(sp, L.Gb, comp ? "sin" : f, { d0:0, d1:comp ? 90 : 180, curves, o:go });
      if(atS(k, "graph") || live){
        if(comp){
          sp.push(lnS("gm", [M.X(45), M.Y(1.15)], [M.X(45), M.Y(-.15)], { c:COL.ang, sw:1.6, dash:"6 5" }));
          const p1 = gPoint(sp, "gp1", M, a, sinD(a), { c:COL.oppD, lx:`${Math.round(a)}°` }), p2 = gPoint(sp, "gp2", M, b, cosD(b), { c:COL.adjD, lx:`${Math.round(b)}°` });
          sp.push(lnS("geq", p1, p2, { c:COL.muted, sw:1.4, dash:"3 4" }));
        } else {
          const fv = x => clamp(FN[f](x), L.Gb.lo, L.Gb.hi);
          sp.push(lnS("gm", [M.X(90), M.Y(f === "tan" ? 3 : 1.15)], [M.X(90), M.Y(f === "tan" ? -3 : -1.15)], { c:COL.ang, sw:1.6, dash:"6 5", o:f === "sin" ? 1 : .5 }));
          gPoint(sp, "gp1", M, a, fv(a), { c:FCOLD[f], lx:`${Math.round(a)}°` }); gPoint(sp, "gp2", M, b, fv(b), { c:FCOLD[f], lx:`${Math.round(b)}°` });
        }
      }
    }
    return sp;
  }

  /* ---------------- tab 3: exact values anywhere ---------------- */
  function sc3(k, e){
    const q = S.q, R = S.R, u = G.u, sp = [], f = q.f, live = atS(k, "drag"), gOn = S.set.graph && !R.und;
    const L = layoutCG(k, gOn, "full", f === "tan" ? [-3.1, 3.1] : [-1.22, 1.22]), C = L.C, r = L.r;
    const a = live ? S.live.a : isS(k, "turn") && e != null ? lerp(0, q.a, e) : atS(k, "turn") ? q.a : 0;
    const qd = live ? quadrant(a) : R.q, rr = related(a);
    const qOn = (atS(k, "quad") || live) && qd ? qd : null;
    circleSp(sp, C, r, { quad:qOn, qnum:atS(k, "quad") && !live ? 1 : 0 });
    /* the angle, anticlockwise (or clockwise for a negative one) */
    arcD(sp, "aT", C, u * 1.35, 0, a, COL.ang, `${deg(Math.round(a))}`, { fill:FILL.ang, keep:true, o:Math.abs(a) > .5 ? 1 : 0 });
    const triOn = atS(k, "tri") || live || (atS(k, "quad") && !qd && !live);
    const ex = g => live && !isSpecial(Math.round(a)) ? fx(FN[g](a), 2) : exM(exact(g, Math.round(a)));
    const rd = isS(k, "read") || atS(k, "graph");
    const hiX = rd && f === "cos", hiY = rd && f === "sin";
    stickSp(sp, "st", C, r, a, { tri:triOn && !!qd, lx:triOn ? (hiX ? `cos ${deg(q.a)} = ${ex("cos")}` : ex("cos")) : null, ly:triOn ? (hiY ? `sin ${deg(q.a)} = ${ex("sin")}` : ex("sin")) : null,
      swx:hiX ? 6 : 4, swy:hiY ? 6 : 4, fs:u * 1.0, lp:triOn ? `(${ex("cos")}, ${ex("sin")})` : null });
    /* the related angle, between the stick and the x-axis */
    if((atS(k, "rel") || live) && qd){
      const m = mod360(a), base = qd === 1 ? 0 : qd === 4 ? 360 : 180, aa = a - m + base;
      arcD(sp, "rel", C, r * .42, aa, a, COL.rel, `${Math.round(rr)}°`, { fill:FILL.rel, sw:3, pri:6 });
    }
    /* the same triangle in the first quadrant, faint */
    if(atS(k, "tri") && !live && qd && qd !== 1){
      stickSp(sp, "gh", C, r, rr, { tri:true, o:.35, sdash:"5 4", dash:"5 4", cx:COL.adj, cy:COL.opp, swx:2, swy:2, sw:2 });
      arcD(sp, "ghA", C, r * .3, 0, rr, COL.rel, `${Math.round(rr)}°`, { o:.6, fs:u * .78 });
    }
    if(rd && f === "tan" && !R.und){ const P = PA(C, r, a); sp.push(txS("tanW", P[0] + (P[0] > C[0] ? u * .6 : -u * .6), P[1] + (P[1] < C[1] ? -u * 1.6 : u * 2.4), "tan = up ÷ across", { fs:u * .78, a:P[0] > C[0] ? "start" : "end", c:COL.tanD, cls:"ui", pri:3 })); }
    if(gOn && L.Gb){
      const neg = S.set.rng === "neg" || q.a < 0;
      const M = graphSp(sp, L.Gb, f, { d0:neg ? -360 : 0, d1:360, curves:[{ f, c:FCOL[f], lab:`‹y› = ${f} ‹x›`, labAt:neg ? -300 : 330 }], o:atS(k, "graph") || live ? 1 : .25 });
      if(atS(k, "graph") || live){
        const v = FN[f](a);
        if(isFinite(v) && Math.abs(v) < 3.2){
          const P = gPoint(sp, "gp", M, a, v, { c:FCOLD[f], lx:deg(Math.round(a)), lv:live ? fx(v, 2) : `${ex(f)}${Number.isInteger(v) ? "" : ` ≈ ${fx(v, 2)}`}` });
          if(f === "sin" && L.Gb.side) sp.push(lnS("link", PA(C, r, a), P, { c:COL.oppD, sw:1.3, dash:"3 5", o:.8 }));
        }
      }
    }
    if(atS(k, "ans") && !live){
      const P = gOn && L.Gb ? [(L.Gb.x0 + L.Gb.x1) / 2, L.Gb.side ? L.Gb.top + u * .9 : L.Gb.top + u * .4] : [C[0], C[1] - r * 1.3 - u * .6];
      sp.push(txS("ansB", P[0], P[1] + u * .6, `${f} ${deg(q.a)} = ${HIDE("v:ansM", exM(R.e))}`, { fs:u * 1.2, c:COL.ans, pri:7 }));
    }
    return sp;
  }

  /* ---------------- tab 4: one ratio, two angles ---------------- */
  function sc4(k, e){
    const q = S.q, u = G.u, sp = [], f = q.f, live = atS(k, "drag"), gOn = S.set.graph;
    const L = layoutCG(k, gOn, "full", f === "tan" ? [-3.1, 3.1] : [-1.22, 1.22]), C = L.C, r = L.r;
    const kv = live ? S.live.k : q.k, sol = live ? solveT(f, kv) : S.R.sol, ex = live ? !!exOf(kv) : !!S.R.e;
    const eK = live ? exOf(kv) : S.R.e, kM = eK ? exM(eK) : vs(kv);
    const lineOn = atS(k, "line"), cnt = atS(k, "count"), both = atS(k, "both") || live, fin = atS(k, "ans") && !live;
    const qs = sol.quads.length ? sol.quads : [];
    circleSp(sp, C, r, { quad:(atS(k, "quads") || live) && qs.length ? qs : null, qnum:isS(k, "quads") ? 1 : 0 });
    /* the line on the circle */
    const ext = 1.24, lo = lineOn || live ? 1 : 0, lc = COL.unk;
    if(f === "sin"){ const y = C[1] - kv * r; sp.push(lnS("ln", [C[0] - r * ext, y], [C[0] + r * ext, y], { c:lc, sw:2.4, o:lo, z:1 })); if(lo) sp.push(txS("lnL", C[0] - r * ext - u * .2, y + u * .3, `‹y› = ${kM}`, { fs:u * .82, a:"end", c:lc, pri:5, alts:[{ y:y - u * .6 }] })); }
    else if(f === "cos"){ const x = C[0] + kv * r; sp.push(lnS("ln", [x, C[1] + r * ext], [x, C[1] - r * ext], { c:lc, sw:2.4, o:lo, z:1 })); if(lo) sp.push(txS("lnL", x + u * .3, C[1] + r * ext - u * .1, `‹x› = ${kM}`, { fs:u * .82, a:"start", c:lc, pri:5, alts:[{ x:x - u * .3, a:"end" }, { y:C[1] - r * ext + u * .5 }] })); }
    else { const t = Math.atan(kv) / D2R, p1 = PA(C, r * ext, t), p2 = PA(C, r * ext, t + 180); sp.push(lnS("ln", p2, p1, { c:lc, sw:2.4, o:lo, z:1 })); if(lo) sp.push(txS("lnL", p1[0] + u * .3, p1[1] + (kv > 0 ? -u * .2 : u * .9), `slope ${kM}`, { fs:u * .82, a:"start", c:lc, pri:5 })); }
    /* where it cuts the circle; then the sticks to each angle */
    const S0 = sol.sols.filter((x, i, arr) => !(x === 360 && arr.includes(0)));
    S0.forEach((x, i) => {
      const P = PA(C, r, x);
      if(both){ stickSp(sp, "sl" + i, C, r, x, { c:fin ? COL.ans : COL.ink, sw:3 }); arcD(sp, "sa" + i, C, u * (1.3 + i * .75), 0, x, fin ? COL.ans : COL.ang, `${live || !ex ? fx(x, live ? 0 : 1) + "°" : deg(x)}${x === 0 && sol.sols.includes(360) ? " (and 360°)" : ""}`, { o:1, fill:i === 0 ? FILL.ang : null, pri:5 }); }
      sp.push(dotS("cp" + i, P, { r:u * .4, fill:fin ? COL.ans : COL.unk, o:cnt || live ? 1 : 0 }));
    });
    /* the related angle: in the first quadrant (dashed), from the positive value */
    if(atS(k, "rel") && !live && sol.rel != null && !sol.axis){
      const rr = sol.rel;
      stickSp(sp, "rs", C, r, rr, { c:COL.rel, sdash:"6 5", sw:2.2, o:atS(k, "both") ? .45 : 1 });
      arcD(sp, "ra", C, r * .5, 0, rr, COL.rel, `${ex ? deg(Math.round(rr)) : fx(rr, 2) + "°"}`, { fill:FILL.rel, o:atS(k, "both") ? .45 : 1, sw:3 });
    }
    /* the graph and the level line */
    if(gOn && L.Gb){
      const M = graphSp(sp, L.Gb, f, { d0:0, d1:360, curves:[{ f, c:FCOL[f], lab:`‹y› = ${f} ‹x›`, labAt:f === "cos" ? 180 : f === "tan" ? 230 : 90 }], o:1 });
      const yk = clamp(kv, L.Gb.lo + .03, L.Gb.hi - .03);
      sp.push(lnS("gln", [M.X(0), M.Y(yk)], [M.X(360), M.Y(yk)], { c:lc, sw:2.2, o:lo, z:1 }));
      if(lo){ const dy = yk >= 0 ? -u * .45 : u * 1.1; sp.push(txS("glnL", M.X(360) + u * .2, M.Y(yk) + dy, `‹y› = ${kM}`, { fs:u * .82, a:"end", c:lc, pri:4,
        alts:[{ x:M.X(0) + u * .5, a:"start" }, { x:M.X(360) + u * .2, y:M.Y(yk) - dy * (yk >= 0 ? -2.2 : .45) }, { x:M.X(180), a:"middle" }] })); }
      const gOn2 = atS(k, "graph") || both;
      sol.sols.forEach((x, i) => gPoint(sp, "gp" + i, M, x, clamp(FN[f](x), L.Gb.lo, L.Gb.hi), { c:fin ? COL.ans : COL.unk, o:cnt || live ? 1 : 0, drop:gOn2, lx:gOn2 ? (ex && !live ? deg(x) : fx(x, live ? 0 : 1) + "°") : null }));
    }
    if(fin){
      const tx = `‹θ› = ${HIDE("v:ansB", sol.none ? "no solutions" : S0.map(x => ex ? deg(x) : angAns(x).s).concat(sol.sols.includes(360) && sol.sols.includes(0) ? ["360°"] : []).join(", "))}`;
      const P = gOn && L.Gb ? [(L.Gb.x0 + L.Gb.x1) / 2, L.Gb.side ? L.Gb.top + u * .9 : L.Gb.top + u * .4] : [C[0], C[1] - r * 1.3 - u * .6];
      sp.push(txS("ansB", P[0], P[1] + u * .6, tx, { fs:u * 1.15, c:COL.ans, pri:7 }));
    }
    return sp;
  }

  /* ---------------- the frame ---------------- */
  function sceneAt(k, e){
    const q = S.q;
    if(!q) return [];
    G.obst = obstacles(k);
    return declutter([null, sc1, sc2, sc3, sc4][q.tab](k, e));
  }
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy"];
  function blend(A, B, e, keep){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      const m = Object.assign({}, b);
      if(keep){ m.o = lerp(a.o == null ? 1 : a.o, b.o == null ? 1 : b.o, e); if(a.h !== b.h && typeof b.h === "string" && b.t === "tx"){ m.h2 = a.h; m.mix = e; } out.push(m); return; }
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(Array.isArray(a.pts) && Array.isArray(b.pts)){ if(a.pts.length === b.pts.length) m.pts = b.pts.map((v, i) => lerp(a.pts[i], v, e)); else m.pts = e < .5 ? a.pts : b.pts; }
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k, 1);
    const st = ST[k] || {}, e = ease(S.pr);
    if(st.swing || (st.id === "mirror" && S.q.tab === 2)) return blend(sceneAt(k - 1, 1), sceneAt(k, e), e, true);
    return blend(sceneAt(k - 1, 1), sceneAt(k, 1), e);
  }
  function oneText(x, y, h, fs, a, cls, c, op, halo){
    if(hasM(h)){
      const m = mGet(String(h), fs, cls), x0 = a === "middle" ? x - m.w / 2 : a === "end" ? x - m.w : x;
      return mDraw(m, x0, y, c, op, halo, cls, fs);
    }
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}">${tsp(h)}</text>`;
  }
  function arrowHead(x, y, ux, uy, s, c, op){
    const px = -uy, py = ux, b = [x - ux * s, y - uy * s];
    return `<path d="M${f1(x)} ${f1(y)} L${f1(b[0] + px * s * .55)} ${f1(b[1] + py * s * .55)} L${f1(b[0] - px * s * .55)} ${f1(b[1] - py * s * .55)} Z" fill="${c}" opacity="${op.toFixed(3)}"/>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "ln": {
        let h = `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
        if(s.arrow){ const d = norm([s.x2 - s.x1, s.y2 - s.y1]); h += arrowHead(s.x2 + d[0] * u * .25, s.y2 + d[1] * u * .25, d[0], d[1], u * .5, s.c, o); }
        return h;
      }
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${s.c || COL.line}" stroke-width="1.7" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        if(Math.abs(d) > 2 * Math.PI - .01){ return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fillA || "none"}" stroke="${s.c}" stroke-width="${(s.sw || 2.2).toFixed(2)}"/></g>`; }
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="${(s.sw || 2.2).toFixed(2)}"/></g>`;
      }
      case "tx": {
        const fs = s.fs || u, a = s.a || "middle", cls = s.cls || "mt";
        if(!s.h && !s.h2) return "";
        const w = tW(s.h || "", fs, cls), [asc, des] = tAD(s.h || "", fs, cls);
        let x = s.x;
        if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3);
        const y = clamp(s.y, asc + 2, G.H - des - 2);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h)
          return oneText(x, y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.halo) + oneText(x, y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.halo);
        return oneText(x, y, s.h, fs, a, cls, s.c || COL.ink, o, s.halo);
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "pg": { const p = s.pts, pts = []; for(let i = 0; i + 1 < p.length; i += 2) pts.push(f1(p[i]) + "," + f1(p[i + 1]));
        return `<${s.open ? "polyline" : "polygon"} points="${pts.join(" ")}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`; }
      case "ci": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(.5, s.r))}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    let back = "", midl = "", front = "";
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; const z = s.z == null ? 1 : s.z; if(z === 0) back += h; else if(z === 1) midl += h; else front += h; });
    const out = back + midl + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
  }
  /* =====================================================================
     ON TOP OF THE BOARD: the prediction, the cards, the calculator, the live card
     ===================================================================== */
  const fz = () => (G.u * .9).toFixed(1);
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator, in degrees (DEG)"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  /* the exact value cards (tab 1's Your turn) */
  const CARDS = [{ k:"0", sg:0 }, { k:"h", sg:1 }, { k:"r2", sg:1 }, { k:"r3h", sg:1 }, { k:"1", sg:1 }, { k:"ir3", sg:1 }, { k:"r3", sg:1 }, { k:"und", sg:1 }];
  function newCard(){
    const q = S.q, prev = S.card;
    for(let t = 0; t < 40; t++){
      const a = pick(q.tri === "45" ? [45, 45, 0, 90] : [30, 60, 30, 60, 0, 90]), f = pick(FNS);
      if(prev && prev.a === a && prev.f === f) continue;
      if(a === q.a && f === q.f && t < 30) continue;
      S.card = { a, f, sel:null, n:prev ? prev.n : 0, right:prev ? prev.right : 0 };
      return;
    }
  }
  function cardsCard(){
    const c = S.card, e = exact(c.f, c.a), done = c.sel != null, ok = done && exSame(CARDS[c.sel], e);
    const btn = (x, i) => `<button type="button" class="ovChip exCard${c.sel === i ? (ok ? " ok" : " no") : ""}${done && !ok && exSame(x, e) ? " ok" : ""}" data-act="card" data-i="${i}"${done ? " disabled" : ""}>${exH(x)}</button>`;
    const msg = !done ? "" : ok ? `Yes: ${c.f} ${c.a}° = ${exH(e)}.` : `Not quite: ${c.f} ${c.a}° = ${exH(e)}. ${cardWhy(c.f, c.a)}`;
    return `<div class="ovCard cardsCard" style="font-size:${fz()}px"><div class="ovRow"><span class="ovAsk">Which card is <span class="lvB">${c.f} ${c.a}°</span>?</span>${CARDS.map(btn).join("")}</div>` +
      `<div class="ovRow" style="margin-top:.45em;min-height:1.6em"><span class="ovNote ${done ? (ok ? "good" : "bad") : ""}">${msg}</span>${done ? `<button type="button" class="ovChip go" data-act="another">Another ▸</button>` : ""}<span class="ovNote" style="margin-left:auto">${c.n ? `${c.right} of ${c.n} right` : ""}</span></div></div>`;
  }
  function cardWhy(f, a){
    if(a === 0 || a === 90) return `At ${a}° the point is ${a ? "(0, 1)" : "(1, 0)"}: cos is across, sin is up${f === "tan" ? ", tan is up ÷ across" : ""}.`;
    const t = a === 45 ? "half a square (1, 1, √2)" : "half an equilateral triangle (1, √3, 2)";
    return `From ${t}: ${f} is ${RW[f][0]} ÷ ${RW[f][1]}.`;
  }
  function liveCard(){
    const q = S.q, L = S.live; if(!L) return "";
    const row = (h, v) => `<div class="lvRow"><span>${h}</span><span class="num">${v}</span></div>`;
    let h = "";
    if(q.tab === 2){
      const a = Math.round(L.a), comp = q.kind === "comp", b = comp ? 90 - a : 180 - a;
      if(comp) h = row(`sin ${a}°`, fx(sinD(a), 4)) + row(`cos ${b}°`, fx(cosD(b), 4)) + `<div class="ovNote" style="margin:.3em 0">the same</div>` + row(`cos ${a}°`, fx(cosD(a), 4)) + row(`sin ${b}°`, fx(sinD(b), 4));
      else h = row(`sin ${a}°`, fx(sinD(a), 4)) + row(`sin ${b}°`, fx(sinD(b), 4)) + `<div class="ovNote" style="margin:.3em 0">the same; cos changes sign</div>` + row(`cos ${a}°`, fx(cosD(a), 4)) + row(`cos ${b}°`, fx(cosD(b), 4));
      return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.2em">Now: ${a}° and ${b}°</div>${h}</div>`;
    }
    if(q.tab === 3){
      const a = Math.round(L.a), qd = quadrant(a), sp = isSpecial(a);
      const v = g => sp ? exH(exact(g, a)) : (g === "tan" && Math.abs(cosD(a)) < 1e-9 ? "undefined" : fx(FN[g](a), 4));
      h = row("angle", deg(a)) + row("quadrant", qd ? QW[qd] : "on an axis") + row("related angle", deg(Math.round(related(a)))) + `<div style="border-top:1.5px solid #e2e8f0;margin:.3em 0"></div>` + FNS.map(g => row(`${g} ${deg(a)}`, v(g))).join("");
      return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.2em">${sp ? "Exact values" : "Not a special angle: decimals"}</div>${h}</div>`;
    }
    const f = q.f, s = solveT(f, L.k), e = exOf(L.k), kH = e ? exH(e) : fx(L.k, 2);
    h = row(`${f} ${TH} =`, kH) + `<div class="ovNote" style="margin:.35em 0 .15em">${s.none ? "The line misses the circle: no solutions." : `${s.sols.length} ${s.sols.length === 1 ? "angle" : "angles"} from 0° to 360°`}</div>` +
      (s.none ? "" : `<div class="lvRow"><span class="num" style="font-size:1.05em">${TH} = ${listOr(s.sols.map(x => e ? deg(Math.round(x * 1e6) / 1e6) : fx(x, 1) + "°"))}</span></div>`);
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.2em">Drag the line${f === "tan" ? " round" : ""}</div>${h}</div>`;
  }
  const OVS = {};
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", out = [];
    if(!q || !id) return out;
    const top = (key, html, hh) => out.push({ key, place:"top", html, on:true, hh });
    const side = (key, html, hh) => out.push({ key, place:"side", html, hh, on:true });
    if(id === "guess"){
      const v = S.vote, c = o => `<button type="button" class="ovChip${v === o.v ? " pick" : ""}" data-act="vote" data-v="${o.v}">${o.h}</button>`;
      top("vote", `<div class="ovRow"><span class="ovAsk">${askText()}</span>${predOpts().map(c).join("")}</div>`, G.u * 3);
      return out;
    }
    if(id === "cards"){ if(!S.card) newCard(); top("cards", cardsCard(), G.u * 6); return out; }
    if(id === "drag"){ liveInit(); side("live", liveCard(), G.u * 9); return out; }
    const st = ST[k];
    if(st.keys) side("calc", calcCard(st.keys, st.res, st.id === "rel" ? "The related angle: SHIFT gives the inverse" : "On the calculator, in degrees (DEG)"), G.u * 8);
    return out;
  }
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    ovFor(k).forEach(o => want.push([o, seg(prog, .35, 1)]));
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      let style;
      if(o.place === "top") style = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  function liveInit(){
    if(S.live) return;
    const q = S.q;
    if(q.tab === 2) S.live = { a:q.A };
    else if(q.tab === 3) S.live = { a:mod360(q.a) };
    else if(q.tab === 4) S.live = { k:q.k };
    else S.live = {};
  }
  let qKey = 0;
  const curStep = () => ST[S.step] || {};
  const wake = () => {};
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get CARDS(){ return CARDS; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get EXB(){ return EXB; },
      get EXV(){ return EXV; },
      get FC(){ return FC; },
      get FCOL(){ return FCOL; },
      get FCOLD(){ return FCOLD; },
      get FILL(){ return FILL; },
      get FN(){ return FN; },
      get FNS(){ return FNS; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FW(){ return FW; },
      get G(){ return G; },
      get GN(){ return GN; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get IV(){ return IV; },
      get KEYCAP(){ return KEYCAP; },
      get MC(){ return MC; },
      get MCACHE(){ return MCACHE; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PA(){ return PA; },
      get QUADS(){ return QUADS; },
      get QW(){ return QW; },
      get RAD(){ return RAD; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SIDES(){ return SIDES; },
      get SIDES1(){ return SIDES1; },
      get SIDESH(){ return SIDESH; },
      get ST(){ return ST; },
      get STEPS4(){ return STEPS4; },
      get T4EX(){ return T4EX; },
      get TAG(){ return TAG; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get VIEWE(){ return VIEWE; },
      get WL(){ return WL; },
      get acosD(){ return acosD; },
      get altH(){ return altH; },
      get angAns(){ return angAns; },
      get angS(){ return angS; },
      get angV(){ return angV; },
      get anglePool(){ return anglePool; },
      get arcD(){ return arcD; },
      get arcV(){ return arcV; },
      get arrowHead(){ return arrowHead; },
      get asinD(){ return asinD; },
      get askText(){ return askText; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWhy(){ return cardWhy; },
      get cardsCard(){ return cardsCard; },
      get cenOf3(){ return cenOf3; },
      get circleSp(){ return circleSp; },
      get clamp(){ return clamp; },
      get cosD(){ return cosD; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get deg(){ return deg; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get exH(){ return exH; },
      get exM(){ return exM; },
      get exOf(){ return exOf; },
      get exSame(){ return exSame; },
      get exVal(){ return exVal; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get fz(){ return fz; },
      get gMap(){ return gMap; },
      get gPoint(){ return gPoint; },
      get graphSp(){ return graphSp; },
      get hasM(){ return hasM; },
      get hitQ(){ return hitQ; },
      get inQuad(){ return inQuad; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isSpecial(){ return isSpecial; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get layoutCG(){ return layoutCG; },
      get lerp(){ return lerp; },
      get lerpP(){ return lerpP; },
      get listAnd(){ return listAnd; },
      get listOr(){ return listOr; },
      get liveCard(){ return liveCard; },
      get liveInit(){ return liveInit; },
      get lnS(){ return lnS; },
      get mBar(){ return mBar; },
      get mBrace(){ return mBrace; },
      get mDraw(){ return mDraw; },
      get mGet(){ return mGet; },
      get mHTML(){ return mHTML; },
      get mParse(){ return mParse; },
      get mSize(){ return mSize; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ3(){ return makeQ3; },
      get makeQ4(){ return makeQ4; },
      get mid(){ return mid; },
      get mod360(){ return mod360; },
      get nearestMin(){ return nearestMin; },
      get newCard(){ return newCard; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get obstacles(){ return obstacles; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get oppIsB(){ return oppIsB; },
      get ovFor(){ return ovFor; },
      get pick(){ return pick; },
      get predOpts(){ return predOpts; },
      get predRight(){ return predRight; },
      get qSig(){ return qSig; },
      get quadWord(){ return quadWord; },
      get quadrant(){ return quadrant; },
      get raSp(){ return raSp; },
      get rat(){ return rat; },
      get ratioOf(){ return ratioOf; },
      get reduceMotion(){ return reduceMotion; },
      get relWork(){ return relWork; },
      get related(){ return related; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get roundAng(){ return roundAng; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get segLab(){ return segLab; },
      get setTab(){ return setTab; },
      get sgnOf(){ return sgnOf; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get solsText(){ return solsText; },
      get solveT(){ return solveT; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stickSp(){ return stickSp; },
      get sub2(){ return sub2; },
      get tAD(){ return tAD; },
      get tW(){ return tW; },
      get tanD(){ return tanD; },
      get tanSegs(){ return tanSegs; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);
ENG.any = (function(HOOK){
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
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";
  /* =====================================================================
     MATHS (DOM-free): the right-triangle engine (copied from Same Angle, Same Shape), bearings, the contexts and
     the questions. Conventions (claude/trigonometry-series-plan.md): degrees only; round at the end only; a true
     bearing is the angle clockwise from north, written with three digits (060°); a compass bearing starts from north
     or south, whichever is nearer, and turns towards east or west (N60°E, S50°E). The map is a plane: x east, y north.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R), tanD = a => Math.tan(a * D2R);
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R, acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
  const FN = { sin:sinD, cos:cosD, tan:tanD }, INV = { sin:asinD, cos:acosD, tan:atanD };
  const RAT = { sin:["opp", "hyp"], cos:["adj", "hyp"], tan:["opp", "adj"] };      /* top ÷ bottom */
  const NAME = { hyp:"hypotenuse", opp:"opposite", adj:"adjacent" };
  const ROLES = ["hyp", "opp", "adj"];
  const otherRole = (a, b) => ROLES.find(r => r !== a && r !== b);
  function ratioFor(a, b){ const s = [a, b].sort().join(); return s === "hyp,opp" ? "sin" : s === "adj,hyp" ? "cos" : "tan"; }
  /* the whole triangle from the angle (degrees) and one side */
  function fromAngle(ang, role, v){
    const s = sinD(ang), c = cosD(ang);
    const hyp = role === "hyp" ? v : role === "opp" ? v / s : v / c;
    return { ang, hyp, opp:hyp * s, adj:hyp * c };
  }
  /* the whole triangle from two sides */
  function fromSides(r1, v1, r2, v2){
    const o = { hyp:null, opp:null, adj:null }; o[r1] = v1; o[r2] = v2;
    if(o.hyp == null) o.hyp = Math.hypot(o.opp, o.adj);
    else if(o.opp == null) o.opp = Math.sqrt(Math.max(0, o.hyp * o.hyp - o.adj * o.adj));
    else if(o.adj == null) o.adj = Math.sqrt(Math.max(0, o.hyp * o.hyp - o.opp * o.opp));
    o.ang = atanD(o.opp / o.adj);
    return o;
  }
  /* the 1-triangle for a ratio: hypotenuse 1 for sin and cos, adjacent side 1 for tan */
  function oneTri(fn, ang){ return fn === "tan" ? { hyp:1 / cosD(ang), opp:tanD(ang), adj:1 } : { hyp:1, opp:sinD(ang), adj:cosD(ang) }; }
  /* angles are { d, m }: whole degrees and minutes */
  const angV = a => a.d + (a.m || 0) / 60;
  function toDMS(x){
    let d = Math.floor(x + 1e-12), mf = (x - d) * 60, m = Math.floor(mf + 1e-9), s = Math.round((mf - m) * 60 * 100) / 100;
    if(s >= 60){ s -= 60; m++; } if(m >= 60){ m -= 60; d++; }
    return { d, m, s };
  }
  function nearestMin(x){ const t = Math.round(x * 60); return { d:Math.floor(t / 60), m:t % 60 }; }
  const angS = a => a.m ? `${a.d}°${a.m}′` : `${a.d}°`;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  /* a value as it is written: whole numbers as they are, otherwise one or two decimal places, with a real minus */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    const t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    return t.replace("-", MINUS);
  }
  const fx = (x, dp) => x.toFixed(dp).replace("-", MINUS);
  const ap4 = x => fx(x, 4);
  /* the calculator's display: 10 significant figures */
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  /* an angle rounded the way the question asks */
  function roundAng(x, how){
    if(how === "min"){ const n = nearestMin(x); return { s:angS(n), v:angV(n), words:"to the nearest minute" }; }
    if(how === "tenth"){ const v = Math.round(x * 10) / 10; return { s:`${fx(v, 1)}°`, v, words:"to 1 decimal place" }; }
    const v = Math.round(x); return { s:`${v}°`, v, words:"to the nearest degree" };
  }
  const dpWords = dp => dp === 1 ? "to 1 decimal place" : "to 2 decimal places";

  /* ---------------- the calculator's keys (the MMT-100AU's data-k names) ---------------- */
  const numKeys = v => String(v).split("").map(c => c === "." ? "dot" : c);
  const angKeys = a => a.m ? [...numKeys(a.d), "dms", ...numKeys(a.m), "dms"] : numKeys(a.d);
  const KEYCAP = { shift:["SHIFT", "sh"], sin:["sin"], cos:["cos"], tan:["tan"], mul:["×"], div:["÷"], add:["+"], sub:["−"], eq:["=", "eq"], dot:["·", "d"], dms:["°′″"], po:["("], pc:[")"], ansk:["Ans"], sqrt:["√"], sq:["x²"] };
  function niceIn(lo, hi){ const w = hi - lo, f = w > 8 ? 1 : 10; return Math.round((lo + Math.random() * w) * f) / f; }
  const r2 = x => Math.round(x * 100) / 100;
  /* a length written to dp places: = when it is exact (a Pythagorean triple), ≈ when it has been rounded */
  const AB = (v, dp) => Math.abs(v * Math.pow(10, dp) - Math.round(v * Math.pow(10, dp))) < 1e-7 ? ["=", vs(v), ""] : ["≈", fx(v, dp), "about "];


  /* =====================================================================
     THE ANY-TRIANGLE ENGINE (DOM-free). A triangle has three corners by ROLE: L (the left end of the base), R (the
     right end) and T (the top). a[X] is the angle at X, s[X] the side facing X (the standard labelling: side a faces
     angle A). The base LR is s.T, LT is s.R and RT is s.L. Each question gives its corners letters (A, B, C or P, Q, R…)
     and decides which three pieces are known. Conventions (claude/trigonometry-series-plan.md): degrees only; round at
     the end only; the sine rule finds acute angles only in tabs 1 and 4 (NESA leaves the ambiguous case to
     Trigonometry D: tab 5); the cosine and area rules may use obtuse angles.
     ===================================================================== */
  const ROLES3 = ["L", "R", "T"];
  const lo = s => s.toLowerCase();
  const LETTERS = [["A", "B", "C"], ["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"], ["L", "M", "N"], ["J", "K", "L"]];
  /* the angle at X from the three sides */
  const angOf = (s, X) => { const [p, q] = ROLES3.filter(r => r !== X); return acosD((s[p] * s[p] + s[q] * s[q] - s[X] * s[X]) / (2 * s[p] * s[q])); };
  /* solve a triangle from any three pieces: k = { aL, aR, aT, sL, sR, sT } (missing ones undefined).
     Returns { ok, cse, tris:[{ a, s }] } (two triangles for the ambiguous case), or { ok:false, msg }. */
  function solveTri(k){
    const a = {}, s = {}, A = ROLES3.filter(r => k["a" + r] != null), Sd = ROLES3.filter(r => k["s" + r] != null);
    A.forEach(r => { a[r] = +k["a" + r]; }); Sd.forEach(r => { s[r] = +k["s" + r]; });
    if(A.length + Sd.length !== 3) return { ok:false, msg:"Give exactly three of the six measurements." };
    if(!Sd.length) return { ok:false, msg:"Three angles fix the shape but not the size: give at least one side." };
    if(A.some(r => !(a[r] > 0 && a[r] < 180)) || Sd.some(r => !(s[r] > 0))) return { ok:false, msg:"Angles are between 0° and 180°, and sides are more than 0." };
    const done = (cse, list) => {
      const tris = list.filter(t => ROLES3.every(r => t.a[r] > 1e-9 && t.s[r] > 1e-9 && isFinite(t.s[r])));
      return tris.length ? { ok:true, cse, tris } : { ok:false, msg:"No triangle has those measurements." };
    };
    if(Sd.length === 3){
      const [x, y, z] = [s.L, s.R, s.T].sort((p, q) => p - q);
      if(x + y <= z + 1e-9) return { ok:false, msg:"No triangle has those sides: the two shorter sides must add to more than the longest." };
      const t = { a:{}, s:Object.assign({}, s) }; ROLES3.forEach(r => { t.a[r] = angOf(s, r); });
      return done("SSS", [t]);
    }
    if(A.length >= 2){
      if(A.length === 2){ const m = ROLES3.find(r => a[r] == null); a[m] = 180 - A.reduce((t, r) => t + a[r], 0); if(a[m] <= 0) return { ok:false, msg:"The two angles add to 180° or more, so there is no room for the third." }; }
      const r0 = Sd[0], f = s[r0] / sinD(a[r0]), t = { a:Object.assign({}, a), s:{} };
      ROLES3.forEach(r => { t.s[r] = f * sinD(a[r]); });
      return done(Sd.length === 1 && A.length === 2 && ROLES3.find(r => k["a" + r] == null) === r0 ? "ASA" : "AAS", [t]);
    }
    /* two sides and one angle */
    const g = A[0];
    if(s[g] == null){
      /* the angle between the two sides: the cosine rule */
      const [p, q] = Sd, t = { a:{}, s:Object.assign({}, s) };
      t.s[g] = Math.sqrt(s[p] * s[p] + s[q] * s[q] - 2 * s[p] * s[q] * cosD(a[g]));
      ROLES3.forEach(r => { t.a[r] = angOf(t.s, r); });
      return done("SAS", [t]);
    }
    /* the angle faces one of the sides: the ambiguous case */
    const o = Sd.find(r => r !== g), sv = s[o] * sinD(a[g]) / s[g];
    if(sv > 1 + 1e-12) return { ok:false, msg:"No triangle has those measurements: the side facing the angle is too short to reach.", none:true, sinv:sv };
    const B1 = asinD(Math.min(1, sv)), out = [];
    [B1, 180 - B1].forEach((B, i) => {
      if(i === 1 && Math.abs(B - B1) < 1e-9) return;
      const C = 180 - a[g] - B; if(C <= 1e-9) return;
      const t = { a:{}, s:Object.assign({}, s) }, m = ROLES3.find(r => r !== g && r !== o);
      t.a[g] = a[g]; t.a[o] = B; t.a[m] = C; t.s[m] = s[g] * sinD(C) / sinD(a[g]);
      out.push(t);
    });
    return done("SSA", out);
  }
  /* corners for drawing (y up): the base from P to Q, the third corner above it (or below) */
  function placeTri(t, P, Q, below){
    const W = ROLES3.find(r => r !== P && r !== Q), base = t.s[W], pw = t.s[Q], ang = t.a[P] * (below ? -1 : 1);
    const pts = {}; pts[P] = [0, 0]; pts[Q] = [base, 0]; pts[W] = [pw * cosD(ang), pw * sinD(ang)];
    return pts;
  }
  /* nice numbers: whole numbers or one decimal place */
  function nice(lo2, hi, whole){ const w = hi - lo2; return whole || Math.random() < .45 ? Math.round(lo2 + Math.random() * w) : Math.round((lo2 + Math.random() * w) * 10) / 10; }
  const r1v = x => Math.round(x * 10) / 10;
  const UNITS = ["cm", "cm", "m", "m", "mm"];

  /* ---------------- the questions ----------------
     q = { tab, kind, g:{ given pieces by role }, f:"sL" | "aR" | "area" | …, nm:{ L, R, T letters }, u, … } */
  function lettersFor(set, fixed){
    if(fixed || set.letters === "abc") return { L:"A", R:"B", T:"C" };
    const L3 = shuffle(pick(LETTERS));
    return { L:L3[0], R:L3[1], T:L3[2] };
  }
  /* the letters for a role-labelled question that reads like the textbook: A, B, C with C on top */
  function okAngles(a, min){ return ROLES3.every(r => a[r] >= (min || 20)); }
  function makeQ1(set){
    const kind = set.k1 === "mix" ? (Math.random() < .55 ? "side" : "ang") : set.k1;
    for(let t = 0; t < 600; t++){
      const nm = lettersFor(set), u = pick(UNITS);
      if(kind === "side"){
        const aL = rnd(32, 80), aR = rnd(32, 80), aT = 180 - aL - aR;
        if(aT < 28 || aT > 118) continue;
        const v = Math.random() < .6 ? "direct" : "third";
        let g, f;
        if(v === "direct"){ const kn = pick(["L", "R"]), fd = kn === "L" ? "R" : "L"; g = { aL, aR }; g["s" + kn] = nice(4, 18); f = "s" + fd; }
        else if(Math.random() < .5){ g = { aL, aR, sT:nice(5, 18) }; f = "s" + pick(["L", "R"]); }
        else { const kn = pick(["L", "R"]), om = kn === "L" ? "R" : "L"; g = { aT }; g["a" + om] = om === "L" ? aL : aR; g["s" + kn] = nice(4, 18); f = "s" + om; }
        const q = { tab:1, kind, v, g, f, nm, u };
        if(okQ(q).ok) return q;
      } else {
        /* two sides and the angle facing the LONGER one: the angle we find faces the shorter side, so it is acute and the only answer */
        const aK = rnd(40, 82), aF = rnd(22, aK - 8), aT = 180 - aK - aF;
        if(aT < 25) continue;
        const kn = pick(["L", "R"]), fd = kn === "L" ? "R" : "L";
        const sK = nice(6, 18), sF = r1v(sK * sinD(aF) / sinD(aK));
        if(sF < 2.5 || sK - sF < .6) continue;
        const g = {}; g["a" + kn] = aK; g["s" + kn] = sK; g["s" + fd] = sF;
        const q = { tab:1, kind, g, f:"a" + fd, nm, u };
        if(okQ(q).ok) return q;
      }
    }
    return DEFQ[1]();
  }
  const noObtuse = q => { const s = solveTri(q.g); return s.ok && ROLES3.every(r => s.tris[0].a[r] < 89.5); };
  function makeQ2(set){
    const kind = set.k2 === "mix" ? (Math.random() < .55 ? "side" : "ang") : set.k2;
    const hi = set.obt ? 140 : 84;
    for(let t = 0; t < 600; t++){
      const nm = lettersFor(set), u = pick(UNITS);
      let aL = rnd(32, hi); if(set.obt && Math.random() < .4) aL = rnd(96, 140);
      if(Math.abs(aL - 90) < 4) continue;
      if(kind === "side"){
        const g = { aL, sT:nice(4, 18), sR:nice(4, 18) };
        const q = { tab:2, kind, g, f:"sL", nm, u };
        if(okQ(q).ok && (set.obt || noObtuse(q))) return q;
      } else {
        const sT = nice(5, 16, Math.random() < .7), sR = nice(5, 16, Math.random() < .7), sLx = Math.sqrt(sT * sT + sR * sR - 2 * sT * sR * cosD(aL));
        const sL = Math.random() < .6 ? Math.round(sLx) : r1v(sLx);
        const g = { sL, sR, sT };
        const q = { tab:2, kind, g, f:"aL", nm, u };
        if(okQ(q).ok && (set.obt || noObtuse(q))) return q;
      }
    }
    return DEFQ[2]();
  }
  function makeQ3(set){
    const hi = set.obt ? 150 : 84;
    for(let t = 0; t < 600; t++){
      const nm = lettersFor(set), u = pick(UNITS.slice(0, 4));
      let aL = rnd(25, hi); if(set.obt && Math.random() < .35) aL = rnd(96, 150);
      if(Math.abs(aL - 90) < 4) continue;
      const g = { aL, sT:nice(4, 16), sR:nice(4, 16) };
      const q = { tab:3, kind:"area", g, f:"area", nm, u };
      if(okQ(q).ok && (set.obt || noObtuse(q))) return q;
    }
    return DEFQ[3]();
  }
  /* tab 5: the sine rule's ambiguous case (two, one or no triangles) and an angle from the area (always two) */
  function makeQ5(set){
    const kind = set.k5 === "mix" ? (Math.random() < .6 ? "sine" : "area") : set.k5;
    for(let t = 0; t < 600; t++){
      const nm = lettersFor(set), u = pick(UNITS.slice(0, 4));
      if(kind === "sine"){
        const A = rnd(24, 56), b = nice(7, 16), h = b * sinD(A);
        const cse = set.n5 === "two" ? "two" : (r => r < .6 ? "two" : r < .82 ? "one" : "none")(Math.random());
        const a = cse === "two" ? r1v(h * 1.1 + Math.random() * (b * .93 - h * 1.1)) : cse === "one" ? r1v(b * (1.08 + Math.random() * .45)) : r1v(h * (.5 + Math.random() * .38));
        if(cse === "two" && !(a > h * 1.06 && a < b * .95)) continue;
        if(cse === "none" && !(a < h * .92 && a > 1.5)) continue;
        if(cse === "one" && !(a > b * 1.04)) continue;
        const q = { tab:5, kind, cse, g:{ aL:A, sR:b, sL:a }, f:"aR", nm, u };
        if(okQ(q).ok) return q;
      } else {
        const C = rnd(24, 72), a = nice(5, 15), b = nice(5, 15), area = Math.round(.5 * a * b * sinD(C));
        const sv = 2 * area / (a * b); if(sv >= .97 || sv < .3) continue;
        const q = { tab:5, kind, g:{ sT:a, sR:b, area }, f:"aL", nm, u };
        if(okQ(q).ok) return q;
      }
    }
    return DEFQ[5]();
  }

  /* ---------------- tab 4: which rule? Problems in words (all made up) ----------------
     each context makes the triangle from its own pieces; base: the corners along the bottom of the sketch (or
     plan:true for a map with north lines). rule: right · sine · cosS · cosA · area. */
  const CTX4 = [
    { id:"lookout", rule:"sine", mk(){ const d = nice(8, 22), aL = rnd(38, 74), aR = rnd(38, 74); if(180 - aL - aR < 30) return null;
      return { nm:{ L:"L", R:"M", T:"F" }, u:"km", g:{ aL, aR, sT:d }, f:"sR", base:["L", "R"],
        words:`Two fire lookouts, L and M, are ${vs(d)} km apart. A fire F is seen from L at an angle of ${aL}° to the line LM, and from M at an angle of ${aR}° to the line ML. How far is the fire from lookout L?`,
        names:{ L:"lookout", R:"lookout", T:"fire" } }; } },
    { id:"river", rule:"sine", mk(){ const d = nice(40, 120, true), aL = rnd(40, 75), aT = rnd(35, 80); if(180 - aL - aT < 30) return null;
      return { nm:{ L:"A", R:"B", T:"T" }, u:"m", g:{ aL, aT, sL:d }, f:"sR", base:["L", "R"],
        words:`A tree T stands on the far bank of a river. From point A on the near bank, the angle between the bank and the tree is ${aL}°. Point B is further along the bank, ${vs(d)} m from the tree, and the angle ATB at the tree is ${aT}°. How far is the tree from A?`,
        names:{ L:"", R:"", T:"tree" } }; } },
    { id:"truss", rule:"cosS", mk(){ const p = nice(3.5, 7.5), q = r1v(p * (.75 + Math.random() * .45)), aT = rnd(96, 128);
      return { nm:{ L:"P", R:"Q", T:"R" }, u:"m", g:{ aT, sR:p, sL:q }, f:"sT", base:["L", "R"],
        words:`Two rafters of a roof, ${vs(p)} m and ${vs(q)} m long, meet at the ridge R at an angle of ${aT}°. Their feet rest at P and Q. How far apart are P and Q?`,
        names:{ L:"", R:"", T:"ridge" } }; } },
    { id:"lake", rule:"cosS", mk(){ const p = nice(60, 160, true), q = nice(60, 160, true), aT = rnd(40, 110);
      return { nm:{ L:"P", R:"Q", T:"S" }, u:"m", g:{ aT, sR:p, sL:q }, f:"sT", base:["L", "R"], below:true,
        words:`A surveyor at S measures the distances to two trees on opposite sides of a lake: ${vs(p)} m to tree P and ${vs(q)} m to tree Q. The angle PSQ is ${aT}°. How far apart are the trees?`,
        names:{ L:"tree", R:"tree", T:"surveyor" } }; } },
    { id:"yacht", rule:"cosS", plan:true, mk(){ const d1 = nice(4, 12), d2 = nice(3, 10), b1 = rnd(20, 70), turn = rnd(40, 75), b2 = b1 + turn;
      const M = [0, 0], B = [d1 * sinD(b1), d1 * cosD(b1)], I = [B[0] + d2 * sinD(b2), B[1] + d2 * cosD(b2)];
      return { nm:{ L:"M", R:"I", T:"B" }, u:"km", g:{ aT:180 - turn, sR:d1, sL:d2 }, f:"sT", b1, b2, pts:{ L:M, R:I, T:B },
        words:`A yacht sails ${vs(d1)} km from the marina M on a bearing of ${tbS(b1)} to a buoy B, then ${vs(d2)} km on a bearing of ${tbS(b2)} to an island I. How far is the island from the marina?`,
        names:{ L:"marina", R:"island", T:"buoy" } }; } },
    { id:"towns", rule:"cosA", mk(){ const t = solveTri({ aR:rnd(48, 118), sL:nice(20, 60, true), sT:nice(20, 60, true) }); if(!t.ok) return null; const x = t.tris[0];
      const g = { sL:x.s.L, sR:Math.round(x.s.R), sT:x.s.T };
      return { nm:{ L:"A", R:"B", T:"C" }, u:"km", g, f:"aR", base:["L", "R"],
        words:`Three towns are joined by straight roads. Town A is ${vs(g.sT)} km from town B, B is ${vs(g.sL)} km from town C, and A is ${vs(g.sR)} km from C. What is the angle between the two roads that meet at B?`,
        names:{ L:"town", R:"town", T:"town" } }; } },
    { id:"paddock", rule:"area", mk(){ const p = nice(60, 160, true), q = nice(60, 160, true), aL = rnd(40, 125);
      return { nm:{ L:"F", R:"G", T:"H" }, u:"m", g:{ aL, sT:p, sR:q }, f:"area", base:["L", "R"],
        words:`A farmer fences a triangular paddock. Two of its fences, ${vs(p)} m and ${vs(q)} m long, meet at the corner F at an angle of ${aL}°. What is the area of the paddock?`,
        names:{ L:"", R:"", T:"" } }; } },
    { id:"sail", rule:"area", mk(){ const p = nice(2.5, 6), q = nice(2.5, 6), aL = rnd(30, 75);
      return { nm:{ L:"T", R:"F", T:"H" }, u:"m", g:{ aL, sT:p, sR:q }, f:"area", base:["L", "R"],
        words:`A triangular sail has a foot ${vs(p)} m long and a front edge ${vs(q)} m long, meeting at the tack T at ${aL}°. How much sailcloth is in the sail?`,
        names:{ L:"tack", R:"", T:"head" } }; } },
    { id:"light", rule:"sineA", mk(){ const aT = rnd(95, 122), aL = rnd(20, 40); if(180 - aT - aL < 18) return null; const pr = nice(12, 24), lr = r1v(pr * sinD(aL) / sinD(aT));
      return { nm:{ L:"P", R:"R", T:"L" }, u:"km", g:{ aT, sT:pr, sL:lr }, f:"aL", base:["L", "R"],
        words:`A ferry runs from port P to a reef R, ${vs(pr)} km away. A lighthouse L is ${vs(lr)} km from the reef. From the lighthouse, the angle between the lines to the port and to the reef is ${aT}°. What is the angle at the port, between the lines to the reef and to the lighthouse?`,
        names:{ L:"port", R:"reef", T:"lighthouse" } }; } },
    { id:"ramp", rule:"right", mk(){ const run = nice(4, 12), rise = r1v(run * (.08 + Math.random() * .1));
      if(rise < .4) return null;
      return { nm:{ L:"A", R:"B", T:"C" }, u:"m", g:{ aR:90, sT:run, sL:rise }, f:"aL", base:["L", "R"],
        words:`A ramp rises ${vs(rise)} m over a horizontal run of ${vs(run)} m. At what angle does the ramp rise from the ground?`,
        names:{ L:"", R:"", T:"" } }; } },
    { id:"kite", rule:"right", mk(){ const str = nice(30, 80, true), ang = rnd(30, 65);
      return { nm:{ L:"P", R:"G", T:"K" }, u:"m", g:{ aL:ang, aR:90, sR:str }, f:"sL", base:["L", "R"],
        words:`A kite K flies on a straight string ${vs(str)} m long, held at P on the ground. The string makes an angle of ${ang}° with the flat ground, and G is the point on the ground straight below the kite. How high is the kite?`,
        names:{ L:"", R:"", T:"kite" } }; } }
  ];
  const tbS = b => String(Math.round(((b % 360) + 360) % 360)).padStart(3, "0") + "°";
  function makeQ4(set){
    const pool = CTX4.filter(c => set.k4 === "all" || c.rule !== "right");
    for(let t = 0; t < 600; t++){
      const ci = CTX4.indexOf(pick(pool)), m = CTX4[ci].mk(); if(!m) continue;
      const q = Object.assign({ tab:4, kind:CTX4[ci].rule, c:ci }, m);
      if(okQ(q).ok) return q;
    }
    return DEFQ[4]();
  }
  function makeQ(tab, set){ return tab === 1 ? makeQ1(set) : tab === 2 ? makeQ2(set) : tab === 3 ? makeQ3(set) : tab === 4 ? makeQ4(set) : makeQ5(set); }
  /* the first question of each tab: chosen so the story is clear */
  const ABC = { L:"A", R:"B", T:"C" };
  const DEFQ = {
    1:() => ({ tab:1, kind:"side", v:"direct", g:{ aL:42, aR:71, sL:9.5 }, f:"sR", nm:ABC, u:"cm" }),
    2:() => ({ tab:2, kind:"side", g:{ aL:52, sT:9, sR:7 }, f:"sL", nm:{ L:"C", R:"B", T:"A" }, u:"cm" }),
    3:() => ({ tab:3, kind:"area", g:{ aL:40, sT:8, sR:6 }, f:"area", nm:{ L:"C", R:"B", T:"A" }, u:"m" }),
    4:() => Object.assign({ tab:4, kind:"cosS", c:2 }, { nm:{ L:"P", R:"Q", T:"R" }, u:"m", g:{ aT:110, sR:5.6, sL:4.8 }, f:"sT", base:["L", "R"],
      words:"Two rafters of a roof, 5.6 m and 4.8 m long, meet at the ridge R at an angle of 110°. Their feet rest at P and Q. How far apart are P and Q?", names:{ L:"", R:"", T:"ridge" } }),
    5:() => ({ tab:5, kind:"sine", cse:"two", g:{ aL:35, sR:10, sL:7 }, f:"aR", nm:ABC, u:"cm" })
  };
  const isS_ = f => f[0] === "s", isA_ = f => f[0] === "a";
  function derive(q){
    const R = { tab:q.tab, kind:q.kind, nm:q.nm, u:q.u, g:q.g, f:q.f, own:!!q.own, words:q.words, names:q.names || {} };
    const N = r => q.nm[r], n = r => lo(q.nm[r]);
    R.N = N; R.n = n;
    const k = {}; ["aL", "aR", "aT", "sL", "sR", "sT"].forEach(p => { if(q.g[p] != null) k[p] = q.g[p]; });
    if(q.tab === 5 && q.kind === "area"){
      R.area = q.g.area; R.sv = 2 * q.g.area / (q.g.sT * q.g.sR);
      R.ang1 = asinD(R.sv); R.ang2 = 180 - R.ang1;
      R.tris = [R.ang1, R.ang2].map(A => solveTri({ aL:A, sT:q.g.sT, sR:q.g.sR }).tris[0]);
      R.t = R.tris[0];
      R.keys = ["shift", "sin", "2", "mul", ...numKeys(q.g.area), "div", "po", ...numKeys(q.g.sT), "mul", ...numKeys(q.g.sR), "pc", "eq"];
      R.cRes = calcShow(R.ang1); R.keys2 = ["1", "8", "0", "sub", "ansk", "eq"]; R.cRes2 = calcShow(R.ang2);
      return R;
    }
    if(q.tab === 5){
      const A = q.g.aL, b = q.g.sR, a = q.g.sL;
      R.h = b * sinD(A); R.sv = b * sinD(A) / a;
      const sol = solveTri(k);
      R.tris = sol.ok ? sol.tris : [];
      R.count = R.tris.length; R.cse = R.count === 2 ? "two" : R.count === 1 ? (Math.abs(R.sv - 1) < 1e-9 ? "right" : "one") : "none";
      R.ang1 = R.sv <= 1 ? asinD(R.sv) : null; R.ang2 = R.ang1 != null ? 180 - R.ang1 : null;
      R.t = R.tris[0] || { a:{ L:A, R:90, T:90 - A }, s:{ L:a, R:b, T:b * cosD(A) } };
      R.keys = ["shift", "sin", ...numKeys(b), "mul", "sin", ...numKeys(A), "pc", "div", ...numKeys(a), "eq"];
      R.cRes = R.sv <= 1 ? calcShow(R.ang1) : "Math ERROR"; R.keys2 = ["1", "8", "0", "sub", "ansk", "eq"]; R.cRes2 = R.ang2 != null ? calcShow(R.ang2) : "";
      return R;
    }
    const sol = solveTri(k);
    R.t = sol.ok ? sol.tris[0] : null;
    R.cse = sol.cse;
    if(!R.t) return R;
    const t = R.t;
    R.area = .5 * t.s.T * t.s.R * sinD(t.a.L);
    if(q.f === "area") R.ans = q.tab === 4 ? areaFrom(q, t) : R.area;
    else R.ans = q.f[0] === "s" ? t.s[q.f[1]] : t.a[q.f[1]];
    /* which rule, and the pieces it uses */
    const rule = q.tab === 1 ? (q.kind === "side" ? "sine" : "sineA") : q.tab === 2 ? (q.kind === "side" ? "cosS" : "cosA") : q.tab === 3 ? "area" : q.kind;
    R.rule = rule;
    planSolve(R, q);
    return R;
  }
  /* the area from the two known sides and the angle between them */
  function areaFrom(q, t){ const g = q.g, A = ROLES3.find(r => g["a" + r] != null), [p, w] = ROLES3.filter(r => r !== A); return .5 * t.s[p] * t.s[w] * sinD(t.a[A]); }
  /* the working of the rule: the pair to use, the third angle first, the keys */
  const byLetter = (R, rs) => rs.slice().sort((x, y) => R.n(x) < R.n(y) ? -1 : 1);
  function planSolve(R, q){
    const g = q.g, t = R.t, f = q.f, X = f[1];
    R.kSide = ROLES3.find(r => g["s" + r] != null);
    if(R.rule === "sine" || R.rule === "sineA"){
      /* a full pair: a side with its opposite angle, both known (the third angle may be needed first) */
      const angKnown = r => g["a" + r] != null, nA = ROLES3.filter(angKnown).length;
      const full = ROLES3.find(r => r !== X && g["s" + r] != null && angKnown(r));
      /* no side comes with its angle: the angle facing the known side is the third angle, found first */
      if(nA === 2){ const miss = ROLES3.find(r => !angKnown(r)); if(!full || (R.rule === "sine" && miss === X)) R.third = miss; }
      R.pair = full || ROLES3.find(r => r !== X && g["s" + r] != null && r === R.third);
      /* a given side or angle is keyed as it was given (a recomputed 14 can be 14.000000000000002) */
      const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : roundA(t.a[P]), sP = g["s" + P] != null ? g["s" + P] : t.s[P];
      if(R.rule === "sine"){
        R.keys = [...numKeys(sP), "mul", "sin", ...numKeys(roundA(t.a[X])), "pc", "div", "sin", ...numKeys(roundA(aP)), "eq"];
        R.cRes = calcShow(sP * sinD(roundA(t.a[X])) / sinD(roundA(aP)));
      } else {
        const sX = g["s" + X] != null ? g["s" + X] : t.s[X];
        R.keys = ["shift", "sin", ...numKeys(sX), "mul", "sin", ...numKeys(aP), "pc", "div", ...numKeys(sP), "eq"];
        R.cRes = calcShow(asinD(sX * sinD(aP) / sP));
      }
      if(R.third){ const others = ROLES3.filter(r => r !== R.third); R.thirdV = 180 - g["a" + others[0]] - g["a" + others[1]]; }
    } else if(R.rule === "cosS"){
      const A = ROLES3.find(r => g["a" + r] != null), [p, w] = byLetter(R, ROLES3.filter(r => r !== A));
      R.inc = A; R.sp = [p, w];
      R.keys = ["sqrt", ...numKeys(g["s" + p]), "sq", "add", ...numKeys(g["s" + w]), "sq", "sub", "2", "mul", ...numKeys(g["s" + p]), "mul", ...numKeys(g["s" + w]), "mul", "cos", ...numKeys(g["a" + A]), "eq"];
      R.cRes = calcShow(t.s[A]);
      R.pyth = Math.sqrt(g["s" + p] * g["s" + p] + g["s" + w] * g["s" + w]);
      R.corr = 2 * g["s" + p] * g["s" + w] * cosD(g["a" + A]);
    } else if(R.rule === "cosA"){
      const [p, w] = byLetter(R, ROLES3.filter(r => r !== X));
      R.inc = X; R.sp = [p, w];
      const sp = g["s" + p], sw = g["s" + w], sx = g["s" + X];
      R.cosV = (sp * sp + sw * sw - sx * sx) / (2 * sp * sw);
      R.keys = ["shift", "cos", "po", ...numKeys(sp), "sq", "add", ...numKeys(sw), "sq", "sub", ...numKeys(sx), "sq", "pc", "div", "po", "2", "mul", ...numKeys(sp), "mul", ...numKeys(sw), "pc", "eq"];
      R.cRes = calcShow(acosD(R.cosV));
      R.sq = { x:sx * sx, sum:sp * sp + sw * sw };
    } else if(R.rule === "area"){
      const A = ROLES3.find(r => g["a" + r] != null), [p, w] = byLetter(R, ROLES3.filter(r => r !== A));
      R.inc = A; R.sp = [p, w];
      R.keys = ["0", "dot", "5", "mul", ...numKeys(g["s" + p]), "mul", ...numKeys(g["s" + w]), "mul", "sin", ...numKeys(g["a" + A]), "eq"];
      R.cRes = calcShow(R.ans);
    } else if(R.rule === "right"){
      /* the right angle is at R in every right-angle context */
      const ra = ROLES3.find(r => g["a" + r] === 90);
      R.ra = ra;
      if(f[0] === "a"){
        /* two legs known: tan; or a leg and the hypotenuse: sin or cos */
        const oppS = X === "L" ? "L" : "R";
        const opp = g["s" + X], hyp = g["s" + ra], adjR = ROLES3.find(r => r !== X && r !== ra), adj = g["s" + adjR];
        if(hyp == null){ R.fn = "tan"; R.keys = ["shift", "tan", ...numKeys(opp), "div", ...numKeys(adj), "eq"]; R.cRes = calcShow(atanD(opp / adj)); R.top = X; R.bot = adjR; }
        else if(opp != null){ R.fn = "sin"; R.keys = ["shift", "sin", ...numKeys(opp), "div", ...numKeys(hyp), "eq"]; R.cRes = calcShow(asinD(opp / hyp)); R.top = X; R.bot = ra; }
        else { R.fn = "cos"; R.keys = ["shift", "cos", ...numKeys(adj), "div", ...numKeys(hyp), "eq"]; R.cRes = calcShow(acosD(adj / hyp)); R.top = adjR; R.bot = ra; }
        void oppS;
      } else {
        const A = ROLES3.find(r => g["a" + r] != null && r !== ra), hyp = g["s" + ra];
        R.ang = A;
        if(hyp != null){ const fn = X === A ? "sin" : "cos"; R.fn = fn; R.keys = [...numKeys(hyp), "mul", fn, ...numKeys(g["a" + A]), "eq"]; R.cRes = calcShow(t.s[X]); R.top = X; R.bot = ra; }
      }
    }
  }
  /* angles in the working are written to the nearest degree unless they were given */
  const roundA = x => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : Math.round(x * 100) / 100;
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    if(q.tab === 5 && q.kind === "area"){
      const g = q.g; if(!(g.sT > 0 && g.sR > 0 && g.area > 0)) return { ok:false, msg:"Sides and the area must be more than 0." };
      const sv = 2 * g.area / (g.sT * g.sR);
      if(sv > 1 + 1e-12) return { ok:false, msg:`The biggest area those two sides can make is ½ × ${vs(g.sT)} × ${vs(g.sR)} = ${vs(.5 * g.sT * g.sR)} (with a right angle between them).` };
      return { ok:true };
    }
    const k = {}; ["aL", "aR", "aT", "sL", "sR", "sT"].forEach(p => { if(q.g[p] != null) k[p] = q.g[p]; });
    const sol = solveTri(k);
    if(q.tab === 5){
      if(!(q.g.aL > 0 && q.g.aL < 90)) return { ok:false, msg:"Use an acute angle: an obtuse angle can only be in one triangle." };
      if(!q.own && sol.ok){ const t = sol.tris; if(t.some(x => ROLES3.some(r => x.a[r] < 8))) return { ok:false, msg:"thin" }; }
      return { ok:true };
    }
    if(!sol.ok) return { ok:false, msg:sol.msg };
    if(sol.tris.length > 1) return { ok:false, msg:"Two triangles fit those measurements (the ambiguous case). Try tab 5, Two answers?", amb:true };
    const t = sol.tris[0];
    if(q.own) return { ok:true };
    if(q.tab === 4 && q.kind === "right") return t.s.L > 0 ? { ok:true } : { ok:false, msg:"bad" };
    if(ROLES3.some(r => t.a[r] < 15)) return { ok:false, msg:"thin" };
    if(ROLES3.some(r => t.s[r] < 1.5)) return { ok:false, msg:"short" };
    const mx = Math.max(t.s.L, t.s.R, t.s.T), mn = Math.min(t.s.L, t.s.R, t.s.T); if(mx / mn > 5) return { ok:false, msg:"long" };
    if(q.tab === 1 && (t.a.L >= 89 || t.a.R >= 89)) return { ok:false, msg:"height" };
    if(q.tab === 1 && q.kind === "ang" && t.a[q.f[1]] >= 89) return { ok:false, msg:"obtuse" };
    if(q.tab === 1 && q.kind === "side"){ const K = ROLES3.find(r => q.g["s" + r] != null); if(Math.abs(t.a[q.f[1]] - t.a[K]) < 5) return { ok:false, msg:"close" }; }
    if(q.tab === 4 && q.kind === "sineA" && t.a[q.f[1]] >= 89) return { ok:false, msg:"obtuse" };
    if(q.tab === 2 && q.kind === "ang" && Math.abs(t.a.L - 90) < 3) return { ok:false, msg:"right" };
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.kind, q.g, q.f, q.c, q.nm]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, k1:"mix", k2:"mix", k4:"all", k5:"mix", n5:"mix", obt:true, letters:"mix", dp:1, ar:"deg", pred:true, why:true, soh:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;
  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RC = { hyp:"cHyp", opp:"cOpp", adj:"cAdj" };
  const RW = (r, t) => `<span class="${RC[r]}">${t == null ? NAME[r] : t}</span>`;
  const TH = `<i class="lv">θ</i>`, XV = `<i class="lv cUnk">x</i>`;
  const UNIT = (R, s) => R.u ? `${s} ${R.u}` : s;
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  const keysText = keys => keys.map(k => /^\d$/.test(k) ? k : KEYCAP[k] ? KEYCAP[k][0] : k).join(" ").replace(/(\d) (?=\d)/g, "$1").replace(/(\d) · (\d)/g, "$1.$2").replace(/· (\d)/g, ".$1");
  function keysLine(keys, res, play){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${(play || keys).join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }


  /* ---------------- maths in the words and the working ---------------- */
  const IV = s => `<i class="lv">${s}</i>`;
  const SV = (R, r) => IV(R.n(r)), AV = (R, r) => IV(R.N(r));
  const SIN = (R, r) => `sin ${AV(R, r)}`, COS = (R, r) => `cos ${AV(R, r)}`;
  const deg = v => `${vs(v)}°`;
  const sideS = (R, r) => `${vs(R.g["s" + r] != null ? R.g["s" + r] : R.t.s[r])} ${R.u}`;
  /* an answer rounded the way the settings say */
  const angAns = x => roundAng(x, S.set.ar);
  const lenAns = x => AB(x, DP());
  const U2 = R => `${R.u}²`;
  const ansText = R => R.f === "area" ? `${lenAns(R.ans)[0]} ${lenAns(R.ans)[1]} ${U2(R)}` : R.f[0] === "s" ? `${lenAns(R.ans)[0]} ${lenAns(R.ans)[1]} ${R.u}` : `≈ ${angAns(R.ans).s}`;
  const ansBare = R => R.f === "area" ? `${lenAns(R.ans)[1]} ${U2(R)}` : R.f[0] === "s" ? `${lenAns(R.ans)[1]} ${R.u}` : angAns(R.ans).s;
  /* the known pieces, in words */
  function knownWords(R){
    const g = R.g, out = [];
    ROLES3.forEach(r => { if(g["a" + r] != null) out.push(`${AV(R, r)} = ${deg(g["a" + r])}`); });
    ROLES3.forEach(r => { if(g["s" + r] != null) out.push(`${SV(R, r)} = ${sideS(R, r)}`); });
    if(g.area != null) out.push(`the area ${vs(g.area)} ${U2(R)}`);
    return listAnd(out);
  }
  const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const wantWords = R => R.f === "area" ? "the area" : R.f[0] === "s" ? `the side ${SV(R, R.f[1])}` : `the angle ${AV(R, R.f[1])}`;
  /* which kind of known pieces, in words (tab 4 and the rule cards) */
  function caseWords(R){
    const g = R.g, nA = ROLES3.filter(r => g["a" + r] != null).length, nS = ROLES3.filter(r => g["s" + r] != null).length;
    if(ROLES3.some(r => g["a" + r] === 90)) return "a right angle";
    if(nS === 3) return "three sides";
    if(nA === 2) return "two angles and a side";
    const A = ROLES3.find(r => g["a" + r] != null);
    return g["s" + A] != null ? "two sides and the angle facing one of them" : "two sides and the angle between them";
  }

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
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(q.tab === 3) steps3(add, R, set);
    else if(q.tab === 4) steps4(add, R, set);
    else if(R.kind === "area") steps5a(add, R, set);
    else steps5(add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  const HR = R => `${FR(SV(R, "L"), SIN(R, "L"))} = ${FR(SV(R, "R"), SIN(R, "R"))} = ${FR(SV(R, "T"), SIN(R, "T"))}`;
  /* the sine rule: find a side, or an acute angle */
  function solveSine(add, R, set, o){
    o = o || {};
    const X = R.f[1], P = R.pair, t = R.t, dp = DP(), sP = vs(t.s[P]), aP = deg(roundA(t.a[P]));
    if(R.rule === "sine"){
      const aX = deg(roundA(t.a[X])), A = lenAns(R.ans);
      add("solve", o.title || "Solve it", `${SV(R, X)} goes with ${AV(R, X)} = ${aX}, and ${SV(R, P)} = ${sP} goes with ${AV(R, P)} = ${aP}: ${SV(R, X)} ÷ sin ${aX} = ${sP} ÷ sin ${aP}. Multiply both sides by sin ${aX}: ${SV(R, X)} = ${sP} × sin ${aX} ÷ sin ${aP}. Press ${keysText(R.keys)} to get ${A[2]}${HIDE("v:ans", A[1])} ${R.u}.`,
        { live:true, keys:R.keys, dur:1100, w:[`${FR(SV(R, X), "sin " + aX)} = ${FR(sP, "sin " + aP)}`, `${SV(R, X)} = ${FR(sP + " × sin " + aX, "sin " + aP)} ${A[0]} ${NUM(HIDE("v:ans", A[1]))}<span class="un">${R.u}</span>`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    } else {
      const sX = vs(t.s[X]), A = angAns(R.ans);
      add("solve", o.title || "Solve it", `With an angle to find, write the rule upside down: ${SIN(R, X)} ÷ ${SV(R, X)} = ${SIN(R, P)} ÷ ${SV(R, P)}. So sin ${AV(R, X)} = ${sX} × sin ${aP} ÷ ${sP}, and ${AV(R, X)} = sin⁻¹(${sX} × sin ${aP} ÷ ${sP}). Press ${keysText(R.keys)} to get ${AV(R, X)} ≈ ${HIDE("v:ans", A.s)} (${A.words}).`,
        { live:true, keys:R.keys, dur:1100, w:[`${FR(SIN(R, X), sX)} = ${FR("sin " + aP, sP)}`, `sin ${AV(R, X)} = ${FR(sX + " × sin " + aP, sP)}`, `${AV(R, X)} ≈ ${NUM(HIDE("v:ans", A.s))}`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    }
  }
  function steps1(add, R, set){
    const X = R.f[1], P = R.pair, t = R.t, side = R.rule === "sine", L = "L", Rr = "R", T = "T";
    add("tri", "The triangle", `No right angle, so right-angle trig (sin, cos and tan of a right triangle) can't be used straight away. We know ${knownWords(R)}, and we want ${wantWords(R)}.`,
      { dur:900, w:[{ note:`no right angle · want ${wantWords(R)}` }] });
    if(set.pred) add("guess", "Predict first", side ? `Is ${SV(R, X)} longer or shorter than ${SV(R, R.kSide)}? Choose one.` : `Roughly how big is ${AV(R, X)}? Choose one.`, { live:true });
    if(set.why){
      add("h", "Drop a height", `Drop a height ${IV("h")} from ${AV(R, T)} to the base ${AV(R, L)}${AV(R, Rr)}, meeting it at right angles. It cuts the triangle into two right triangles.`,
        { dur:1400, dyn:"h", w:[{ note:`the height ${IV("h")} makes two right triangles` }] });
      add("h2", `${IV("h")} two ways`, `On the left, ${SV(R, Rr)} is the hypotenuse and ${IV("h")} is opposite ${AV(R, L)}: ${IV("h")} = ${SV(R, Rr)} ${SIN(R, L)}. On the right, ${SV(R, L)} is the hypotenuse and ${IV("h")} is opposite ${AV(R, Rr)}: ${IV("h")} = ${SV(R, L)} ${SIN(R, Rr)}.`,
        { dur:1600, w:[`${IV("h")} = ${SV(R, Rr)} ${SIN(R, L)}`, `${IV("h")} = ${SV(R, L)} ${SIN(R, Rr)}`] });
      add("rule", "The sine rule", `Both are ${IV("h")}, so ${SV(R, Rr)} ${SIN(R, L)} = ${SV(R, L)} ${SIN(R, Rr)}. Divide both sides by ${SIN(R, L)} × ${SIN(R, Rr)}: each side over the sine of the angle facing it. A height from another corner gives the third pair too.`,
        { dur:1100, w:[`${SV(R, Rr)} ${SIN(R, L)} = ${SV(R, L)} ${SIN(R, Rr)}`, HR(R)] });
    } else add("rule", "The sine rule", `In any triangle, each side divided by the sine of the angle facing it gives the same number.`, { dur:900, w:[HR(R)] });
    add("pairs", "Find a full pair", `Pair each side with the angle facing it. ${R.third === P ? `${SV(R, P)} is known but ${AV(R, P)} is not: find it first.` : `${SV(R, P)} and ${AV(R, P)} are both known: a full pair.`} The pair with the unknown is ${SV(R, X)} and ${AV(R, X)}${R.third === X ? `, and ${AV(R, X)} has to be found first` : ""}.`,
      { dur:1000, w:[{ note:`full pair: ${SV(R, P)} and ${AV(R, P)} · with the unknown: ${SV(R, X)} and ${AV(R, X)}` }] });
    if(R.third){
      const o = ROLES3.filter(r => r !== R.third);
      add("third", "The third angle", `The angles add to 180°: ${AV(R, R.third)} = 180° − ${deg(R.g["a" + o[0]])} − ${deg(R.g["a" + o[1]])} = ${deg(R.thirdV)}. ${R.third === P ? `Now ${SV(R, P)} and ${AV(R, P)} make a full pair.` : `Now we know the angle facing ${SV(R, X)} too.`}`,
        { dur:1100, w:[`${AV(R, R.third)} = 180° − ${deg(R.g["a" + o[0]])} − ${deg(R.g["a" + o[1]])} = ${deg(R.thirdV)}`] });
    }
    solveSine(add, R, set);
    if(side){
      const K = R.kSide, bigger = t.a[X] > t.a[K];
      add("ans", "The answer", `${SV(R, X)} ${HIDE("v:ansT", ansText(R))}. Check: ${AV(R, X)} (${deg(roundA(t.a[X]))}) is ${bigger ? "bigger" : "smaller"} than ${AV(R, K)} (${deg(roundA(t.a[K]))}), so ${SV(R, X)} is ${bigger ? "longer" : "shorter"} than ${SV(R, K)}: the bigger angle faces the longer side.`,
        { dur:1100, dyn:"ans", w:[`${SV(R, X)} ${lenAns(R.ans)[0]} ${NUM(HIDE("v:ans", lenAns(R.ans)[1]))}<span class="un">${R.u}</span>`] });
    } else {
      add("ans", "The answer", `${AV(R, X)} ${HIDE("v:ansT", ansText(R))}. Check: ${SV(R, X)} is shorter than ${SV(R, P)}, so ${AV(R, X)} is smaller than ${AV(R, P)}, which makes it acute: the angle sin⁻¹ gives is the only one. (When the angle could be obtuse too, see tab 5, Two answers?)`,
        { dur:1100, dyn:"ans", w:[`${AV(R, X)} ≈ ${NUM(HIDE("v:ans", angAns(R.ans).s))}`] });
    }
    add("drag", "Your turn", "Drag any corner. Every side divided by the sine of the angle facing it stays the same as the other two, whatever the triangle.",
      { live:true, dur:900, w:[{ live:1 }] });
  }
  /* the cosine rule: find a side (two sides and the angle between) or an angle (three sides) */
  const COSR = (R, A, p, w) => `${SV(R, A)}² = ${SV(R, p)}² + ${SV(R, w)}² − 2${SV(R, p)}${SV(R, w)} ${COS(R, A)}`;
  function solveCos(add, R, set, o){
    o = o || {};
    const A = R.inc, [p, w] = R.sp, g = R.g, sp = vs(g["s" + p]), sw = vs(g["s" + w]);
    if(R.rule === "cosS"){
      const aA = deg(g["a" + A]), Ans = lenAns(R.ans);
      add("solve", o.title || "Calculate", `${SV(R, A)}² = ${sp}² + ${sw}² − 2 × ${sp} × ${sw} × cos ${aA}. Take the square root: press ${keysText(R.keys)} (√ opens a box: type everything inside it) to get ${Ans[2]}${HIDE("v:ans", Ans[1])} ${R.u}.`,
        { live:true, keys:R.keys, dur:1100, w:[`${SV(R, A)}² = ${sp}² + ${sw}² − 2 × ${sp} × ${sw} × cos ${aA}`, `${SV(R, A)} ${Ans[0]} ${NUM(HIDE("v:ans", Ans[1]))}<span class="un">${R.u}</span>`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    } else {
      const sx = vs(g["s" + A]), Aa = angAns(R.ans);
      add("solve", o.title || "Calculate", `${COS(R, A)} = (${sp}² + ${sw}² − ${sx}²) ÷ (2 × ${sp} × ${sw}) ≈ ${fx(R.cosV, 4)}. ${R.cosV < 0 ? "A negative cosine means an obtuse angle, and cos⁻¹ gives it straight away." : "A positive cosine means an acute angle."} Press ${keysText(R.keys)} to get ${AV(R, A)} ≈ ${HIDE("v:ans", Aa.s)} (${Aa.words}).`,
        { live:true, keys:R.keys, dur:1100, w:[`${COS(R, A)} = ${FR(`${sp}² + ${sw}² − ${sx}²`, `2 × ${sp} × ${sw}`)} ≈ ${fx(R.cosV, 4)}`, `${AV(R, A)} ≈ ${NUM(HIDE("v:ans", Aa.s))}`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    }
  }
  function steps2(add, R, set){
    const A = R.inc, [p, w] = R.sp, g = R.g, t = R.t;
    if(R.rule === "cosS"){
      const ob = g["a" + A] > 90, sp = vs(g["s" + p]), sw = vs(g["s" + w]);
      add("tri", "The triangle", `We know two sides, ${SV(R, p)} and ${SV(R, w)}, and the angle ${AV(R, A)} between them. We want ${SV(R, A)}, the side facing ${AV(R, A)}.`, { dur:900, w:[{ note:`two sides and the angle between them · want ${SV(R, A)}` }] });
      add("nopair", "No full pair", `We know ${AV(R, A)} but not ${SV(R, A)}; ${SV(R, p)} but not ${AV(R, p)}; ${SV(R, w)} but not ${AV(R, w)}. No side comes with its angle, so the sine rule can't start. Two sides and the angle between them: the cosine rule.`,
        { dur:900 });
      if(set.pred) add("guess", "Predict first", `If ${AV(R, A)} were a right angle, Pythagoras would give ${SV(R, A)}. With ${AV(R, A)} = ${deg(g["a" + A])}, is ${SV(R, A)} shorter, the same, or longer? Choose one.`, { live:true });
      add("right", `If ${AV(R, A)} were 90°`, `Swing ${SV(R, "R")} round to a right angle: then Pythagoras, ${SV(R, A)}² = ${sp}² + ${sw}², so ${SV(R, A)} would be √(${sp}² + ${sw}²) ≈ ${fx(R.pyth, 2)} ${R.u}.`,
        { dur:1500, swing:true, w:[`if ${AV(R, A)} = 90°: ${SV(R, A)}² = ${sp}² + ${sw}², &nbsp;${SV(R, A)} ≈ ${fx(R.pyth, 2)}`] });
      add("swing", ob ? "Open the angle" : "Close the angle", ob ? `${AV(R, A)} is ${deg(g["a" + A])}, more than 90°: opening the angle pushes the corners apart, so ${SV(R, A)} is longer than Pythagoras gives. The correction 2${SV(R, p)}${SV(R, w)} ${COS(R, A)} is negative, so taking it away adds on.`
        : `${AV(R, A)} is ${deg(g["a" + A])}, less than 90°: closing the angle brings the corners together, so ${SV(R, A)} is shorter than Pythagoras gives. The correction 2${SV(R, p)}${SV(R, w)} ${COS(R, A)} is taken away.`,
        { dur:1800, swing:true, dyn:"swing", w:[`correction: 2 × ${sp} × ${sw} × cos ${deg(g["a" + A])} ≈ ${fx(R.corr, 2)}`] });
      const ba = "T", hy = "R";
      if(set.why && !ob){
        add("proof", `Why 2${SV(R, p)}${SV(R, w)} ${COS(R, A)}?`, `Drop a height from ${AV(R, "T")} to ${SV(R, ba)}. In the right triangle at ${AV(R, A)}, ${SV(R, hy)} is the hypotenuse: the bottom part is ${SV(R, hy)} ${COS(R, A)} and the height is ${SV(R, hy)} ${sinW(R, A)}. The rest of the base is ${SV(R, ba)} − ${SV(R, hy)} ${COS(R, A)}, and Pythagoras in the other right triangle does the rest (sin² + cos² = 1: the 1-triangle's sides).`,
          { dur:1600, w:[`${SV(R, A)}² = (${SV(R, ba)} − ${SV(R, hy)} ${COS(R, A)})² + (${SV(R, hy)} ${sinW(R, A)})²`, `= ${SV(R, ba)}² − 2${SV(R, ba)}${SV(R, hy)} ${COS(R, A)} + ${SV(R, hy)}²(cos² ${AV(R, A)} + sin² ${AV(R, A)})`] });
      } else if(set.why) add("proof", "An obtuse angle", `The cosine of an obtuse angle is negative (try cos ${deg(g["a" + A])} on the calculator: about ${fx(cosD(g["a" + A]), 3)}). So −2${SV(R, p)}${SV(R, w)} ${COS(R, A)} adds on, and the same rule works.`,
        { dur:1000, w:[`cos ${deg(g["a" + A])} ≈ ${fx(cosD(g["a" + A]), 4)} <span class="wt">negative</span>`] });
      add("rule", "The cosine rule", `Pythagoras with a correction for the angle: ${SV(R, A)}² = ${SV(R, p)}² + ${SV(R, w)}² − 2${SV(R, p)}${SV(R, w)} ${COS(R, A)}. At 90° the correction is 0 (cos 90° = 0).`,
        { dur:900, w:[COSR(R, A, p, w)] });
      solveCos(add, R, set);
      add("ans", "The answer", `${SV(R, A)} ${HIDE("v:ansT", ansText(R))}. Check: ${ob ? "longer" : "shorter"} than √(${sp}² + ${sw}²) ≈ ${fx(R.pyth, 1)}, because ${AV(R, A)} is ${ob ? "more" : "less"} than 90°.`,
        { dur:1000, dyn:"ans", w:[`${SV(R, A)} ${lenAns(R.ans)[0]} ${NUM(HIDE("v:ans", lenAns(R.ans)[1]))}<span class="un">${R.u}</span>`] });
      add("drag", "Your turn", `Drag ${AV(R, "T")} round ${AV(R, A)}. ${cap(SV(R, A))} shrinks as ${AV(R, A)} closes and grows as it opens; at 90° the correction is 0 and the rule is Pythagoras.`,
        { live:true, dur:900, w:[{ live:2 }] });
      return;
    }
    const sp = vs(g["s" + p]), sw = vs(g["s" + w]), sx = vs(g["s" + A]), ob = R.cosV < 0;
    add("tri", "The triangle", `We know all three sides. We want ${AV(R, A)}, the angle facing ${SV(R, A)} = ${sx} ${R.u}.`, { dur:900, w:[{ note:`three sides · want ${AV(R, A)}` }] });
    if(set.pred) add("guess", "Predict first", `Is ${AV(R, A)} acute, a right angle, or obtuse? Choose one.`, { live:true });
    add("compare", "Compare with Pythagoras", `${SV(R, A)}² = ${vs(R.sq.x)} and ${SV(R, p)}² + ${SV(R, w)}² = ${vs(R.sq.sum)}. ${ob ? `${SV(R, A)} is longer than a right angle would give, so ${AV(R, A)} is obtuse.` : `${SV(R, A)} is shorter than a right angle would give, so ${AV(R, A)} is acute.`}`,
      { dur:1100, dyn:"cmp", w:[`${SV(R, A)}² = ${vs(R.sq.x)}, &nbsp;${SV(R, p)}² + ${SV(R, w)}² = ${vs(R.sq.sum)} <span class="wt">${ob ? "obtuse" : "acute"}</span>`] });
    add("rule", set.why ? "Make cos the subject" : "The cosine rule for an angle", set.why ? `Start from ${SV(R, A)}² = ${SV(R, p)}² + ${SV(R, w)}² − 2${SV(R, p)}${SV(R, w)} ${COS(R, A)}. Move the correction across and the square over: 2${SV(R, p)}${SV(R, w)} ${COS(R, A)} = ${SV(R, p)}² + ${SV(R, w)}² − ${SV(R, A)}², then divide by 2${SV(R, p)}${SV(R, w)}.`
      : `${COS(R, A)} = (${SV(R, p)}² + ${SV(R, w)}² − ${SV(R, A)}²) ÷ 2${SV(R, p)}${SV(R, w)}.`,
      { dur:1100, w:(set.why ? [COSR(R, A, p, w), `2${SV(R, p)}${SV(R, w)} ${COS(R, A)} = ${SV(R, p)}² + ${SV(R, w)}² − ${SV(R, A)}²`] : []).concat([`${COS(R, A)} = ${FR(`${SV(R, p)}² + ${SV(R, w)}² − ${SV(R, A)}²`, `2${SV(R, p)}${SV(R, w)}`)}`]) });
    solveCos(add, R, set);
    add("ans", "The answer", `${AV(R, A)} ${HIDE("v:ansT", ansText(R))}. Check: ${AV(R, A)} faces ${SV(R, A)}, ${t.s[A] >= Math.max(t.s[p], t.s[w]) ? "the longest side, so it is the largest angle" : "a side that is not the longest, so it is not the largest angle"}; and it is ${ob ? "obtuse" : "acute"}, as the squares said.`,
      { dur:1000, dyn:"ans", w:[`${AV(R, A)} ≈ ${NUM(HIDE("v:ans", angAns(R.ans).s))}`] });
    add("drag", "Your turn", `Drag ${AV(R, "T")} round ${AV(R, A)}. Watch ${SV(R, A)}² against ${SV(R, p)}² + ${SV(R, w)}²: smaller when ${AV(R, A)} is acute, equal at 90°, bigger when obtuse.`,
      { live:true, dur:900, w:[{ live:2 }] });
  }
  const sinW = (R, A) => `sin ${AV(R, A)}`;
  /* the area rule */
  function solveArea(add, R, set, o){
    o = o || {};
    const A = R.inc, [p, w] = R.sp, g = R.g, sp = vs(g["s" + p]), sw = vs(g["s" + w]), aA = deg(g["a" + A]), Ans = lenAns(R.ans);
    add("solve", o.title || "Calculate", `Area = ½ × ${sp} × ${sw} × sin ${aA}. Press ${keysText(R.keys)} to get ${Ans[2]}${HIDE("v:ans", Ans[1])} ${U2(R)}.`,
      { live:true, keys:R.keys, dur:1100, w:[`Area = ½ × ${sp} × ${sw} × sin ${aA}`, `Area ${Ans[0]} ${NUM(HIDE("v:ans", Ans[1]))}<span class="un">${U2(R)}</span>`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
  }
  function steps3(add, R, set){
    const A = R.inc, [p, w] = R.sp, g = R.g, sp = vs(g["s" + p]), sw = vs(g["s" + w]), aA = g["a" + A], ob = aA > 90, half = .5 * g["s" + p] * g["s" + w];
    add("tri", "The triangle", `We know two sides, ${SV(R, p)} and ${SV(R, w)}, and the angle ${AV(R, A)} between them. Any triangle's area is ½ × base × height, but we don't know the height.`,
      { dur:900, w:[{ note:"Area = ½ × base × height" }] });
    if(set.pred) add("guess", "Predict first", `Roughly what is the area? Choose one.`, { live:true });
    const ba = "T", hy = "R";
    add("height", "Drop the height", `Take ${SV(R, ba)} as the base and drop the height ${IV("h")} from ${AV(R, "T")}${ob ? `. ${AV(R, A)} is obtuse, so the height lands outside: extend the base past ${AV(R, A)}` : ""}.`,
      { dur:1400, dyn:"guessA", w:[`Area = ½ × ${SV(R, ba)} × ${IV("h")}`] });
    add("hsin", `${IV("h")} from the angle`, ob ? `The right triangle outside has hypotenuse ${SV(R, hy)} and angle 180° − ${deg(aA)} = ${deg(180 - aA)}, so ${IV("h")} = ${SV(R, hy)} sin ${deg(180 - aA)}. The calculator gives the same number for sin ${deg(aA)} (try both), so ${IV("h")} = ${SV(R, hy)} ${sinW(R, A)} still works.`
      : `In the right triangle at ${AV(R, A)}, ${SV(R, hy)} is the hypotenuse and ${IV("h")} is opposite ${AV(R, A)}: ${IV("h")} = ${SV(R, hy)} ${sinW(R, A)}.`,
      { dur:1200, w:[`${IV("h")} = ${SV(R, hy)} ${sinW(R, A)}` + (ob ? ` <span class="wt">sin ${deg(aA)} = sin ${deg(180 - aA)}</span>` : "")] });
    add("rule", "The area rule", `Put the height into ½ × base × height: Area = ½${SV(R, p)}${SV(R, w)} ${sinW(R, A)}. Two sides and the angle between them.`,
      { dur:900, w:[`Area = ½${SV(R, p)}${SV(R, w)} ${sinW(R, A)}`] });
    solveArea(add, R, set);
    add("ans", "The answer", `The area ${HIDE("v:ansT", ansText(R))}. Check: less than ½ × ${sp} × ${sw} = ${vs(half)} ${U2(R)}, the area when ${AV(R, A)} is 90° (the height is then the whole of ${SV(R, w)}).`,
      { dur:1000, dyn:"ans", w:[`Area ${lenAns(R.ans)[0]} ${NUM(HIDE("v:ans", lenAns(R.ans)[1]))}<span class="un">${U2(R)}</span>`] });
    add("drag", "Your turn", `Drag ${AV(R, "T")} round ${AV(R, A)}. The area is greatest at 90°, and ${AV(R, A)} and 180° − ${AV(R, A)} give the same area.`,
      { live:true, dur:900, w:[{ live:3 }] });
  }
  /* tab 4: choose the rule, then use it */
  const RULE_NAMES = { right:"right-angle trig", sine:"the sine rule", sineA:"the sine rule", cosS:"the cosine rule", cosA:"the cosine rule", area:"the area rule" };
  const ruleKey = r => r === "sineA" ? "sine" : r === "cosA" || r === "cosS" ? "cos" : r;
  function ruleWhy(R){
    const r = R.rule, X = R.f[1];
    if(r === "right") return `There is a right angle, so this is a right triangle: right-angle trig (or Pythagoras) is all it needs.`;
    if(r === "sine" || r === "sineA") return `A full pair is there (${SV(R, R.pair)} with ${AV(R, R.pair)}${R.third ? ", once the third angle is found" : ""}), and the unknown is in a pair too: the sine rule.`;
    if(r === "cosS") return `No full pair, but two sides and the angle between them, and we want the third side: the cosine rule.`;
    if(r === "cosA") return `Three sides and no angles: the cosine rule, made into a rule for the angle.`;
    return `Two sides and the angle between them, and we want the area: the area rule.`;
  }
  function steps4(add, R, set){
    const q = S.q, X = R.f[1];
    add("sketch", "Sketch it first", `Sketch it first: the triangle with what we know marked on it, and what we want in pink.`, { dur:1600, w:[{ note:`want ${wantWords(R)}` }] });
    if(q.c != null && CTX4[q.c].id === "yacht"){
      const bk = q.b1 + 180;
      add("turn", "The angle at the turn", `At ${AV(R, "T")}, draw a north line. The bearing back to ${AV(R, "L")} is ${tbS(q.b1)} + 180° = ${tbS(bk)}, and the new leg is on ${tbS(q.b2)}: the angle at ${AV(R, "T")} is ${bk}° − ${q.b2}° = ${180 - (q.b2 - q.b1)}°.`,
        { dur:1600, w:[`angle at ${AV(R, "T")} = ${bk}° − ${q.b2}° = ${180 - (q.b2 - q.b1)}°`] });
    }
    add("known", "What do we know?", `We know ${knownWords(R)}: ${caseWords(R)}. We want ${wantWords(R)}.`, { dur:900, w:[{ note:caseWords(R) }] });
    add("guess", "Choose the rule", "Which rule fits? Choose one.", { live:true });
    add("why", "Why that rule", ruleWhy(R), { dur:900, dyn:"rule", w:[`use ${RULE_NAMES[R.rule]}`] });
    if(R.rule === "sine" || R.rule === "sineA"){
      if(R.third){ const o = ROLES3.filter(r => r !== R.third);
        add("third", "The third angle", `The angles add to 180°: ${AV(R, R.third)} = 180° − ${deg(R.g["a" + o[0]])} − ${deg(R.g["a" + o[1]])} = ${deg(R.thirdV)}.`, { dur:1000, w:[`${AV(R, R.third)} = 180° − ${deg(R.g["a" + o[0]])} − ${deg(R.g["a" + o[1]])} = ${deg(R.thirdV)}`] }); }
      solveSine(add, R, set);
    } else if(R.rule === "cosS" || R.rule === "cosA"){
      add("rule", "The cosine rule", R.rule === "cosS" ? COSR(R, R.inc, R.sp[0], R.sp[1]) + "." : `${COS(R, R.inc)} = (${SV(R, R.sp[0])}² + ${SV(R, R.sp[1])}² − ${SV(R, R.inc)}²) ÷ 2${SV(R, R.sp[0])}${SV(R, R.sp[1])}.`,
        { dur:900, w:[R.rule === "cosS" ? COSR(R, R.inc, R.sp[0], R.sp[1]) : `${COS(R, R.inc)} = ${FR(`${SV(R, R.sp[0])}² + ${SV(R, R.sp[1])}² − ${SV(R, R.inc)}²`, `2${SV(R, R.sp[0])}${SV(R, R.sp[1])}`)}`] });
      solveCos(add, R, set);
    } else if(R.rule === "area"){
      add("rule", "The area rule", `Area = ½${SV(R, R.sp[0])}${SV(R, R.sp[1])} ${sinW(R, R.inc)}.`, { dur:900, w:[`Area = ½${SV(R, R.sp[0])}${SV(R, R.sp[1])} ${sinW(R, R.inc)}`] });
      solveArea(add, R, set);
    } else {
      /* right-angle trig */
      const fn = R.fn, top = R.top, bot = R.bot, g = R.g;
      if(R.f[0] === "a"){
        const a = vs(g["s" + top]), b = vs(g["s" + bot]), A = angAns(R.ans), nmS = { sin:["opposite", "hypotenuse"], cos:["adjacent", "hypotenuse"], tan:["opposite", "adjacent"] }[fn];
        add("solve", "Solve it", `From ${AV(R, X)}: ${a} ${R.u} is ${nmS[0]} and ${b} ${R.u} is ${nmS[1]}, so ${fn} ${AV(R, X)} = ${a} ÷ ${b}${set.soh ? ` (${fn === "sin" ? "SOH" : fn === "cos" ? "CAH" : "TOA"})` : ""} and ${AV(R, X)} = ${fn}⁻¹(${a} ÷ ${b}). Press ${keysText(R.keys)} to get ${AV(R, X)} ≈ ${HIDE("v:ans", A.s)} (${A.words}).`,
          { live:true, keys:R.keys, dur:1100, w:[`${fn} ${AV(R, X)} = ${FR(a, b)}`, `${AV(R, X)} ≈ ${NUM(HIDE("v:ans", A.s))}`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
      } else {
        const hyp = vs(g["s" + R.ra]), an = deg(g["a" + R.ang]), Ans = lenAns(R.ans);
        add("solve", "Solve it", `From ${AV(R, R.ang)}: the ${vs(g["s" + R.ra])} ${R.u} side is the hypotenuse and ${SV(R, X)} is ${fn === "sin" ? "opposite" : "adjacent"}, so ${SV(R, X)} = ${hyp} × ${fn} ${an}${set.soh ? ` (${fn === "sin" ? "SOH" : "CAH"})` : ""}. Press ${keysText(R.keys)} to get ${Ans[2]}${HIDE("v:ans", Ans[1])} ${R.u}.`,
          { live:true, keys:R.keys, dur:1100, w:[`${SV(R, X)} = ${hyp} × ${fn} ${an}`, `${SV(R, X)} ${Ans[0]} ${NUM(HIDE("v:ans", Ans[1]))}<span class="un">${R.u}</span>`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
      }
    }
    add("ans", "The answer", `${ctxAnswer(R)} Check: ${ctxCheck(R)}`, { dur:1100, w:[`${R.f === "area" ? "Area" : R.f[0] === "s" ? SV(R, X) : AV(R, X)} ${R.f[0] === "a" ? "≈" : lenAns(R.ans)[0]} ${NUM(HIDE("v:ans", R.f[0] === "a" ? angAns(R.ans).s : lenAns(R.ans)[1]))}${R.f[0] === "a" ? "" : `<span class="un">${R.f === "area" ? U2(R) : R.u}</span>`}`] });
  }
  function ctxAnswer(R){
    const q = S.q, id = q.c != null ? CTX4[q.c].id : "own", v = HIDE("v:ansT", ansBare(R)), ap = R.f[0] === "a" ? "about " : lenAns(R.ans)[0] === "=" ? "" : "about ";
    const M = { lookout:`The fire is ${ap}${v} from lookout L.`, river:`The tree is ${ap}${v} from A.`, truss:`P and Q are ${ap}${v} apart.`, lake:`The trees are ${ap}${v} apart.`,
      yacht:`The island is ${ap}${v} from the marina.`, towns:`The roads meet at B at ${ap}${v}.`, paddock:`The paddock's area is ${ap}${v}.`, sail:`The sail has ${ap}${v} of cloth.`,
      light:`The angle at the port is ${ap}${v}.`, ramp:`The ramp rises at ${ap}${v}.`, kite:`The kite is ${ap}${v} high.` };
    return M[id] || `${cap(wantWords(R).replace(/<[^>]+>/g, ""))} is ${ap}${v}.`;
  }
  function ctxCheck(R){
    const t = R.t, X = R.f[1];
    if(R.f === "area") return `less than ½ × the two sides multiplied, the area with a right angle between them.`;
    if(R.rule === "right") return R.f[0] === "a" ? `the angle fits the picture, and the angles add to 180°.` : `the height is shorter than the string, the hypotenuse.`;
    if(R.f[0] === "s"){ const big = ROLES3.reduce((m, r) => t.a[r] > t.a[m] ? r : m, "L"); return X === big ? `it faces the largest angle, so it is the longest side.` : `it does not face the largest angle, so it is not the longest side.`; }
    return `the three angles add to 180°: ${ROLES3.map(r => deg(Math.round(t.a[r]))).join(" + ")} ≈ 180°.`;
  }
  /* tab 5: the ambiguous case */
  const CASE5 = { two:"two triangles", one:"one triangle", none:"no triangle", right:"one (right-angled) triangle" };
  function steps5(add, R, set){
    const g = R.g, A = deg(g.aL), b = vs(g.sR), a = vs(g.sL), h = R.h, L = "L", T = "T", B = "R";
    add("setup", "Draw what we know", `We know ${AV(R, L)} = ${A}, ${SV(R, B)} = ${b} ${R.u} and ${SV(R, L)} = ${a} ${R.u}. Draw ${AV(R, L)}, the base line from it, and ${AV(R, L)}${AV(R, T)} = ${b} ${R.u} at ${A}. ${AV(R, B)} is somewhere on the base line, ${a} ${R.u} from ${AV(R, T)}.`,
      { dur:1500, w:[{ note:`${AV(R, B)} is on the base line, ${a} ${R.u} from ${AV(R, T)}` }] });
    if(set.pred) add("guess", "Predict first", `How many triangles fit these measurements? Choose one.`, { live:true });
    add("gate", "Swing the gate", `Swing a ${a} ${R.u} gate from ${AV(R, T)}. ${R.cse === "two" ? `It meets the base line twice: at ${AV(R, B)}₁ and ${AV(R, B)}₂. Both make a triangle.` : R.cse === "one" ? `It meets the base line once on this side of ${AV(R, L)}; its other meeting point is behind ${AV(R, L)}, which is no use.` : `It doesn't reach the base line at all.`}`,
      { dur:2400, swing:true, dyn:"gate", w:[{ note:CASE5[R.cse] }] });
    add("height", "Why?", `The shortest distance from ${AV(R, T)} to the base line is the height ${IV("h")} = ${SV(R, B)} ${SIN(R, L)} = ${b} × sin ${A} ≈ ${fx(h, 2)}. ${R.cse === "none" ? `The gate (${a}) is shorter than ${IV("h")}, so it can't reach.` : R.cse === "two" ? `The gate (${a}) is longer than ${IV("h")}, so it reaches the line, and shorter than ${SV(R, B)} (${b}), so it meets it twice on this side of ${AV(R, L)}.` : `The gate (${a}) is at least as long as ${SV(R, B)} (${b}), so its second meeting point is behind ${AV(R, L)}.`}`,
      { dur:1300, w:[`${IV("h")} = ${b} × sin ${A} ≈ ${fx(h, 2)}`, { note:`${SV(R, L)} < ${IV("h")}: none · ${IV("h")} < ${SV(R, L)} < ${SV(R, B)}: two · ${SV(R, L)} ≥ ${SV(R, B)}: one` }] });
    add("sinB", "The sine rule", `${SIN(R, B)} ÷ ${SV(R, B)} = ${SIN(R, L)} ÷ ${SV(R, L)}, so sin ${AV(R, B)} = ${b} × sin ${A} ÷ ${a} ≈ ${fx(R.sv, 4)}.${R.cse === "none" ? ` That is more than 1, and no angle has a sine more than 1: the calculator says Math ERROR. No triangle fits.` : ""}`,
      { live:true, keys:R.keys, dur:1100, w:[`sin ${AV(R, B)} = ${FR(`${b} × sin ${A}`, a)} ≈ ${fx(R.sv, 4)}`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    if(R.cse !== "none"){
      const A1 = angAns(R.ang1), A2 = angAns(R.ang2);
      add("acute", "The acute angle", `sin⁻¹ gives one angle: ${AV(R, B)} ≈ ${HIDE("v:a1", A1.s)}. The calculator never gives the obtuse one.`,
        { dur:1000, w:[`${AV(R, B)} = sin⁻¹ ${fx(R.sv, 4)} ≈ ${NUM(HIDE("v:a1", A1.s))}`] });
      add("other", "The other angle", `The two meeting points and ${AV(R, T)} make an isosceles triangle (two sides are ${a}), so its base angles are equal. The obtuse angle sits on a straight line with one of them: 180° − ${A1.s} = ${HIDE("v:a2", A2.s)}. Check on the calculator: sin ${A2.s} = sin ${A1.s}.`,
        { live:true, keys:R.keys2, dur:1500, w:[`${AV(R, B)} ≈ 180° − ${A1.s} = ${NUM(HIDE("v:a2", A2.s))}`, { keys:R.keys2, res:HIDE("v:cRes2", R.cRes2), chain:R.keys.concat(R.keys2) }] });
      const sum = g.aL + R.ang2, fits = sum < 180 - 1e-9;
      add("fit", "Does it fit?", fits ? `${AV(R, L)} + ${AV(R, B)} = ${A} + ${A2.s} ≈ ${deg(Math.round(sum))}, less than 180°, so the obtuse angle fits too: ${AV(R, T)} ≈ ${deg(Math.round(180 - sum))}. Two triangles.`
        : `${AV(R, L)} + ${AV(R, B)} = ${A} + ${A2.s} ≈ ${deg(Math.round(sum))}, more than 180°: no room for ${AV(R, T)}, so the obtuse angle doesn't fit. One triangle.`,
        { dur:1100, w:[`${A} + ${A2.s} ≈ ${deg(Math.round(sum))} ${fits ? "&lt;" : "&gt;"} 180° <span class="wt">${fits ? "both fit" : "only the acute angle"}</span>`] });
      add("ans", "The answer", R.cse === "two" ? `${AV(R, B)} ≈ ${HIDE("v:a1", A1.s)} or ${AV(R, B)} ≈ ${HIDE("v:a2", A2.s)}: two triangles fit the same measurements.` : `${AV(R, B)} ≈ ${HIDE("v:a1", A1.s)}: only one triangle fits.`,
        { dur:1000, w:[R.cse === "two" ? `${AV(R, B)} ≈ ${NUM(HIDE("v:a1", A1.s))} or ${NUM(HIDE("v:a2", A2.s))}` : `${AV(R, B)} ≈ ${NUM(HIDE("v:a1", A1.s))}`] });
    } else add("ans", "The answer", `No triangle has these measurements: the ${a} ${R.u} side is shorter than the height ${fx(h, 2)}, so it can't reach the base line.`, { dur:1000, w:[{ note:"no triangle" }] });
    add("drag", "Your turn", `Drag the end of the gate to change ${SV(R, L)}. Shorter than ${IV("h")}: none; exactly ${IV("h")}: one right triangle; between ${IV("h")} and ${SV(R, B)}: two; ${SV(R, B)} or longer: one.`,
      { live:true, dur:900, w:[{ live:5 }] });
  }
  function steps5a(add, R, set){
    const g = R.g, a = vs(g.sT), b = vs(g.sR), ar = vs(g.area), L = "L", T = "T", B = "R", hh = 2 * g.area / g.sT;
    const A1 = angAns(R.ang1), A2 = angAns(R.ang2);
    add("setup", "Draw what we know", `We know ${SV(R, T)} = ${a} ${R.u}, ${SV(R, B)} = ${b} ${R.u} and the area, ${ar} ${U2(R)}. We want ${AV(R, L)}, the angle between ${SV(R, T)} and ${SV(R, B)}.`,
      { dur:1200, w:[{ note:`want ${AV(R, L)}` }] });
    if(set.pred) add("guess", "Predict first", `How many angles give this area? Choose one.`, { live:true });
    add("height", "The area fixes the height", `Area = ½ × base × height, so with ${SV(R, T)} as the base, ${IV("h")} = 2 × ${ar} ÷ ${a} ≈ ${fx(hh, 2)}. ${AV(R, T)} must be on the dashed line ${fx(hh, 2)} above the base.`,
      { dur:1300, w:[`${IV("h")} = ${FR("2 × " + ar, a)} ≈ ${fx(hh, 2)}`] });
    add("swing", "Two places", `${SV(R, B)} swings round ${AV(R, L)} and meets that line twice: once with ${AV(R, L)} acute and once with it obtuse. They are mirror images, so the two angles add to 180°.`,
      { dur:2000, swing:true, dyn:"swing2", w:[{ note:"two places, mirror images" }] });
    add("sinC", "The area rule", `Area = ½${SV(R, T)}${SV(R, B)} ${SIN(R, L)}, so ${SIN(R, L)} = 2 × ${ar} ÷ (${a} × ${b}) ≈ ${fx(R.sv, 4)}.`,
      { live:true, keys:R.keys, dur:1100, w:[`${SIN(R, L)} = ${FR(`2 × ${ar}`, `${a} × ${b}`)} ≈ ${fx(R.sv, 4)}`, { keys:R.keys, res:HIDE("v:cRes", R.cRes) }] });
    add("acute", "The acute angle", `sin⁻¹ gives ${AV(R, L)} ≈ ${HIDE("v:a1", A1.s)}.`, { dur:900, w:[`${AV(R, L)} ≈ ${NUM(HIDE("v:a1", A1.s))}`] });
    add("other", "The other angle", `The obtuse one is 180° − ${A1.s} = ${HIDE("v:a2", A2.s)}, and both fit: two sides and an angle between them always make a triangle.`,
      { live:true, keys:R.keys2, dur:1100, w:[`${AV(R, L)} ≈ 180° − ${A1.s} = ${NUM(HIDE("v:a2", A2.s))}`, { keys:R.keys2, res:HIDE("v:cRes2", R.cRes2), chain:R.keys.concat(R.keys2) }] });
    add("ans", "The answer", `${AV(R, L)} ≈ ${HIDE("v:a1", A1.s)} or ${AV(R, L)} ≈ ${HIDE("v:a2", A2.s)}. Both triangles have area ${ar} ${U2(R)}, because sin ${A1.s} = sin ${A2.s}.`,
      { dur:1000, w:[`${AV(R, L)} ≈ ${NUM(HIDE("v:a1", A1.s))} or ${NUM(HIDE("v:a2", A2.s))}`] });
    add("drag", "Your turn", `Drag ${AV(R, T)} round ${AV(R, L)}. Every area below the greatest is made twice: by an acute angle and by 180° minus it.`,
      { live:true, dur:900, w:[{ live:3 }] });
  }

  /* the choices offered when predicting, and the reactions */
  function predOpts(){
    const q = S.q, R = S.R, t = R.t;
    if(q.tab === 1){
      const X = R.f[1];
      if(R.rule === "sine"){ const K = R.kSide, longer = t.a[X] > t.a[K]; return [{ v:"longer", h:"longer", ok:longer }, { v:"shorter", h:"shorter", ok:!longer }]; }
      const r10 = x => `${Math.round(x / 10) * 10}°`, a = R.ans;
      return uniqOpts([r10(a), r10(a + 20), r10(Math.max(10, a - 20)), r10(180 - a), r10(a + 40)], 4, r10(a), "about ");
    }
    if(q.tab === 2){
      if(R.rule === "cosS"){ const ob = R.g["a" + R.inc] > 90; return [{ v:"shorter", h:"shorter", ok:!ob }, { v:"same", h:"the same", ok:false }, { v:"longer", h:"longer", ok:ob }]; }
      const ob = R.cosV < 0; return [{ v:"acute", h:"acute", ok:!ob }, { v:"right", h:"a right angle", ok:false }, { v:"obtuse", h:"obtuse", ok:ob }];
    }
    if(q.tab === 3){
      const g = R.g, p = g["s" + R.sp[0]], w = g["s" + R.sp[1]], A = g["a" + R.inc];
      const o = [[R.ans, "ok"], [.5 * p * w, "half"], [p * w * sinD(A), "nohalf"], [.5 * p * w * Math.abs(cosD(A)), "cos"]];
      const seen = new Set(), out = [];
      o.forEach(([v, k]) => { const s = String(Math.round(v)); if(!seen.has(s) && v > .5){ seen.add(s); out.push({ v:k, h:`about ${s} ${U2(R)}`, ok:k === "ok" }); } });
      return out;
    }
    if(q.tab === 4){
      const r = ruleKey(R.rule);
      return [["right", S.set.soh ? "SOH CAH TOA" : "Right-angle trig"], ["sine", "Sine rule"], ["cos", "Cosine rule"], ["area", "Area rule"]].map(([v, h]) => ({ v, h, ok:v === r }));
    }
    if(R.kind === "area") return [{ v:"1", h:"one", ok:false }, { v:"2", h:"two", ok:true }];
    return [{ v:"0", h:"none", ok:R.count === 0 }, { v:"1", h:"one", ok:R.count === 1 }, { v:"2", h:"two", ok:R.count === 2 }];
  }
  function tipOf(s){
    const v = S.vote;
    if(v == null || !s.dyn || IDX.guess == null || ST.indexOf(s) < IDX.guess) return s.tip;
    const o = predOpts().find(x => x.v === v), right = o && o.ok;
    const say = right ? ` We chose ${o.h}: right.` : o ? ` We chose ${o.h}${wrongWhy(o.v)}.` : "";
    return s.tip + say;
  }
  function wrongWhy(v){
    const q = S.q, R = S.R;
    if(q.tab === 1) return R.rule === "sine" ? ", but compare the angles they face" : v === `${Math.round((180 - R.ans) / 10) * 10}°` ? ", but that is the obtuse angle: this one faces the shorter side, so it is acute" : ", but compare the side it faces with the others";
    if(q.tab === 2) return v === "same" || v === "right" ? ", but only an angle of exactly 90° gives Pythagoras" : ", but check whether the angle is more or less than 90°";
    if(q.tab === 3) return ({ half:", but that is ½ab, the area with a right angle", nohalf:", but that forgets the ½", cos:", but the height uses sin, not cos" })[v] || "";
    if(q.tab === 4) return ({ right:", but there is no right angle", sine:", but the sine rule needs a full pair: a side with the angle facing it", cos:", but the cosine rule needs two sides and the angle between them (or three sides)", area:", but the area rule finds an area" })[v] || "";
    if(R.kind === "area") return ", but an angle and 180° minus it have the same sine";
    return ", but compare the gate with the height and with the other side";
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18L9 5z"/><path d="M9 5v14" stroke-dasharray="2 2.5"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h17L8 6z"/><path d="M7 19a4 4 0 0 1-1.6-3.2"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18L14 6z" fill="currentColor" fill-opacity=".18"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v5M12 8l-6 5M12 8l6 5M6 13v6M18 13v6"/></svg>`,
    5:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 19h20M4 19l7-12"/><path d="M11 7l-3 12M11 7l5 12" stroke-dasharray="2.4 2"/></svg>`
  };
  const TAG = { 1:"Sine rule", 2:"Cosine rule", 3:"Area rule", 4:"Which rule?", 5:"Two answers?" };
  function cardParts(){
    const q = S.q, R = S.R, dp = DP();
    const nmT = `${R.N("L")}${R.N("R")}${R.N("T")}`.split("").sort().join("");
    const intro = `In triangle ${IV(nmT)}, ${knownWords(R)}.`;
    if(q.tab === 4) return { t:"Which rule?", s:"Choose, then use it", slot:q.words, word:true, note:`Sketch it first. Give lengths ${dpWords(dp)} and angles ${angAns(1).words}.` };
    if(q.tab === 5){
      if(R.kind === "area") return { t:"Two answers?", s:"An angle from the area", slot:`${intro} Find ${AV(R, "L")}, the angle between ${SV(R, "T")} and ${SV(R, "R")}.`, word:true, note:"How many angles could it be?" };
      return { t:"Two answers?", s:"The ambiguous case", slot:`${intro} Find ${AV(R, "R")}.`, word:true, note:"How many triangles fit?" };
    }
    const want = q.f === "area" ? "Find the area of the triangle." : `Find ${q.f[0] === "s" ? SV(R, q.f[1]) : AV(R, q.f[1])}.`;
    const sub = { 1:R.rule === "sine" ? "Find a side" : "Find an angle", 2:R.rule === "cosS" ? "Find a side" : "Find an angle", 3:"The area of a triangle" }[q.tab];
    return { t:TAG[q.tab], s:sub, slot:`${intro} ${want}`, word:true, fig:true,
      note:q.f === "area" ? `Give the area ${dpWords(dp)}.` : q.f[0] === "s" ? `Give the length ${dpWords(dp)}.` : `Give the angle ${angAns(1).words}.` };
  }
  function uniqOpts(list, n, right, pre){
    const seen = new Set(), out = [];
    list.forEach(v => { if(out.length < n && !seen.has(v)){ seen.add(v); out.push(v); } });
    let seed = 0; for(const ch of qSig(S.q)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    for(let i = out.length - 1; i > 0; i--){ seed = (seed * 1103515245 + 12345) >>> 0; const j = seed % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    return out.map(v => ({ v, h:(pre || "") + v, ok:v === right }));
  }
  const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old
     ones fade out, so Back plays every move in reverse. A step that swings a side round a corner (swing:true) is
     drawn at its own in-between angle instead, so the side keeps its length as it turns. Colours: given pieces ink,
     angles purple, what we want pink until it is found (then green); a full pair teal; the height orange; the part
     of a side along the base blue.
     ===================================================================== */
  const G = { W:800, H:500, u:16, lv:null };
  const COL = { opp:"#ea580c", oppD:"#c2410c", adj:"#2563eb", adjD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", hyp:"#0f172a", ang:"#7c3aed", unk:"#db2777",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", line:"#334155", pair:"#0e7490", nav:"#1e3a8a", gridL:"#e6eefb" };
  const FILL = { tri:"rgba(148,163,184,.10)", unk:"rgba(219,39,119,.09)", ans:"rgba(22,163,74,.13)", adj:"rgba(37,99,235,.10)", opp:"rgba(234,88,12,.10)", pair:"rgba(14,116,144,.10)", tan:"rgba(22,163,74,.12)", ang:"rgba(124,58,237,.10)" };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* the reservations a card on top of the board needs */
  function resFor(k){
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .7 : G.u * 2.9);
      if(s.place === "side"){ if(G.wide) r.right = Math.max(r.right, G.cw + G.u * .6); else r.bot = Math.max(r.bot, h ? h + G.u * .6 : s.hh || G.u * 6.5); }
    });
    return r;
  }
  function resAt(k, e){
    const st = ST[k];
    if(!(st && st.swing && e != null && e < 1 && k > 0)) return resFor(k);
    const a = resFor(k - 1), b = resFor(k);
    return { top:lerp(a.top, b.top, e), right:lerp(a.right, b.right, e), bot:lerp(a.bot, b.bot, e) };
  }
  const foot = (P, A, B) => { const d = sub2(B, A), L2 = d[0] * d[0] + d[1] * d[1] || 1, t = ((P[0] - A[0]) * d[0] + (P[1] - A[1]) * d[1]) / L2; return [A[0] + d[0] * t, A[1] + d[1] * t]; };
  const lerpP = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
  /* a side's label: upright, outside the triangle */
  const SL = (key, p, q, cen, h, c, o) => sideLab(key, p, q, cen, h, c, Object.assign({ upright:true, fs:G.u * .98, pri:4 }, o || {}));
  /* the triangle itself: fill, sides, corners and letters */
  function triBody(sp, key, P, o){
    o = o || {};
    const cen = cenOf(P.L, P.R, P.T), op = o.o == null ? 1 : o.o;
    sp.push({ t:"poly", k:key + ":f", ax:P.L[0], ay:P.L[1], bx:P.R[0], by:P.R[1], cx:P.T[0], cy:P.T[1], fill:o.fill || FILL.tri, o:op, z:0 });
    const SC = o.sc || {}, SW = o.sw || {}, DA = o.dash || {};
    [["T", "L", "R"], ["R", "L", "T"], ["L", "R", "T"]].forEach(([r, a, b]) => {
      sp.push({ t:"ln", k:key + ":s" + r, x1:P[a][0], y1:P[a][1], x2:P[b][0], y2:P[b][1], c:SC[r] || COL.ink, sw:SW[r] || 2.8, dash:DA[r], o:op * (o.so && o.so[r] != null ? o.so[r] : 1), z:1 });
    });
    if(o.dots !== false) ROLES3.forEach(r => sp.push(dotS(key + ":d" + r, P[r], { r:G.u * .24, o:op })));
    if(o.letters !== false){ const R = S.R; ROLES3.forEach(r => ptLab(sp, key + ":p" + r, P[r], (o.nm || R.nm)[r], o.names ? o.names[r] : "", o.away && o.away[r] ? o.away[r] : sub2(P[r], cen), op)); }
    return cen;
  }
  /* the label for a side: given (ink), wanted (pink ? then green), or just its letter (muted) */
  function sideText(R, r, k, o){
    o = o || {};
    const g = R.g, n = `‹${R.n(r)}›`;
    if(g["s" + r] != null) return { h:`${n} = ${vs(g["s" + r])} ${R.u}`, c:o.c || COL.ink };
    if(R.f === "s" + r){ const fin = IDX.ans != null && k >= IDX.ans; return fin ? { h:`${n} ${HIDE("v:ansS", lenAns(R.ans)[0] + " " + lenAns(R.ans)[1])} ${R.u}`, c:COL.ans } : { h:`${n} = ?`, c:COL.unk }; }
    return { h:n, c:COL.muted };
  }
  /* the label for an angle */
  function angText(R, r, k, o){
    o = o || {};
    const g = R.g;
    if(g["a" + r] != null) return { h:deg(g["a" + r]), c:o.c || COL.ang, on:true };
    if(R.f === "a" + r){ const fin = IDX.ans != null && k >= IDX.ans; return fin ? { h:HIDE("v:ansA", "≈ " + angAns(R.ans).s), c:COL.ans, on:true } : { h:"?", c:COL.unk, on:true }; }
    if(R.third === r && atS(k, "third")) return { h:deg(R.thirdV), c:COL.pair, on:true };
    return { h:"", c:COL.muted, on:false };
  }
  /* the labels and arcs that every flat triangle shows */
  function triLabels(sp, key, P, cen, k, o){
    o = o || {};
    const R = S.R, u = G.u, rA = clamp(Math.min(dist(P.L, P.R), dist(P.L, P.T), dist(P.R, P.T)) * .2, u * 1.3, u * 2.3);
    const OTH = { L:["R", "T"], R:["L", "T"], T:["L", "R"] }, SIDE = { L:["R", "T"], R:["L", "T"], T:["L", "R"] };
    ROLES3.forEach(r => {
      const st = o.side && o.side[r] ? o.side[r] : sideText(R, r, k);
      if(st && st.h && !(o.hideS && o.hideS[r])){ const [a, b] = SIDE[r]; sp.push(SL(key + ":l" + r, P[a], P[b], cen, st.h, st.c, { o:st.o == null ? 1 : st.o, pri:st.pri || 4 })); }
      const at = o.ang && o.ang[r] ? o.ang[r] : angText(R, r, k);
      if(at && at.on && !(o.hideA && o.hideA[r])){ const [a, b] = OTH[r]; arcSp(sp, key + ":a" + r, P[r], P[a], P[b], { r:rA * (at.r || 1), c:at.c, lab:at.h, lc:at.c, fill:at.fill || "rgba(124,58,237,.07)", o:at.o == null ? 1 : at.o }); }
    });
  }
  /* the model points of the triangle for each tab (y up), and a box to fit them in */
  function modelPts(R){
    const q = S.q;
    if(q.tab === 4 && q.pts) return { L:q.pts.L, R:q.pts.R, T:q.pts.T };
    if(q.tab === 4 && q.base) return placeTri(R.t, q.base[0], q.base[1], !!q.below);
    return placeTri(R.t, "L", "R", false);
  }
  /* a height from the top corner to the base line, with its right angle */
  function heightSp(sp, key, Tp, D, Ap, lab, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o;
    sp.push({ t:"ln", k:key, x1:Tp[0], y1:Tp[1], x2:D[0], y2:D[1], c:o.c || COL.opp, sw:o.sw || 2.6, dash:o.dash === false ? null : "7 5", o:op, z:1 });
    sp.push(Object.assign(raSp(key + "ra", D, Tp, Ap, op), { o:op }));
    if(lab) sp.push(sideLab(key + "L", Tp, D, Ap, lab, o.lc || COL.oppD, { upright:true, fs:G.u * .95, o:op, pri:5, flip:!!o.flip }));
  }

  /* ---------------- tab 1: the sine rule ---------------- */
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    let M, F;
    if(live){ liveInit(); M = S.live.pts; F = fitTo(S.live.frame, boxFor({ l:2.4, r:2.4, t:1.6, b:1.6, top:res.top, right:res.right, bot:res.bot })); }
    else { M = modelPts(R); F = fitTo([M.L, M.R, M.T, [M.T[0], M.T[1] * 1.05]], boxFor({ l:4.2, r:4.2, t:2.6, b:2.6, top:res.top, right:res.right, bot:res.bot })); }
    const P = { L:F.P(M.L), R:F.P(M.R), T:F.P(M.T) };
    G.lv = { kind:"corners", F };
    const X = R.f[1], Pp = R.pair, pairs = atS(k, "pairs") && !live, hOn = (atS(k, "h") && !atS(k, "pairs")) || false, h2 = isS(k, "h2");
    const sc = {}, sw = {};
    if(pairs){ sc[Pp] = COL.pair; sw[Pp] = 3.6; sc[X] = R.f[0] === "s" ? (atS(k, "ans") ? COL.ans : COL.unk) : COL.ink; if(R.f[0] === "s") sw[X] = 3.6; }
    if(h2){ sc.R = COL.ink; sw.R = 3.8; sc.L = COL.ink; sw.L = 3.8; }
    const cen = triBody(sp, "t", P, { sc, sw, fill:atS(k, "ans") && !live ? FILL.ans : FILL.tri });
    /* the height and the two right triangles */
    const D = foot(P.T, P.L, P.R);
    if(hOn || h2){
      sp.push({ t:"poly", k:"hl", ax:P.L[0], ay:P.L[1], bx:D[0], by:D[1], cx:P.T[0], cy:P.T[1], fill:FILL.adj, o:h2 ? 1 : 0, z:0 });
      sp.push({ t:"poly", k:"hr", ax:P.R[0], ay:P.R[1], bx:D[0], by:D[1], cx:P.T[0], cy:P.T[1], fill:FILL.opp, o:h2 ? 1 : 0, z:0 });
      heightSp(sp, "h", P.T, D, P.L, "‹h›", { flip:true });
    }
    if(live){
      const t = S.live.t;
      ROLES3.forEach(r => { const [a, b] = { L:["R", "T"], R:["L", "T"], T:["L", "R"] }[r]; sp.push(SL("t:l" + r, P[a], P[b], cen, `‹${R.n(r)}› = ${fx(t.s[r], 1)}`, COL.ink)); });
      const rA = clamp(Math.min(dist(P.L, P.R), dist(P.L, P.T), dist(P.R, P.T)) * .2, u * 1.3, u * 2.3);
      ROLES3.forEach(r => { const [a, b] = { L:["R", "T"], R:["L", "T"], T:["L", "R"] }[r]; arcSp(sp, "t:a" + r, P[r], P[a], P[b], { r:rA, c:COL.ang, lab:`${fx(t.a[r], 1)}°`, fill:"rgba(124,58,237,.07)" }); });
      ROLES3.forEach(r => sp.push({ t:"hdl", k:"hd" + r, x:P[r][0], y:P[r][1], r:u * .55, c:COL.ang, o:1, z:3 }));
      return sp;
    }
    const ang = {};
    if(pairs){ ang[Pp] = Object.assign({}, angText(R, Pp, k), { c:COL.pair, fill:FILL.pair }); if(Pp === R.third && !atS(k, "third")) ang[Pp] = { h:"?", c:COL.pair, on:true, fill:FILL.pair }; }
    if(h2){ ang.L = Object.assign({}, angText(R, "L", k), { on:true, h:angText(R, "L", k).h || `‹${R.N("L")}›`, c:COL.ang }); ang.R = Object.assign({}, angText(R, "R", k), { on:true, h:angText(R, "R", k).h || `‹${R.N("R")}›`, c:COL.ang }); }
    triLabels(sp, "t", P, cen, k, { ang });
    return sp;
  }

  /* ---------------- tabs 2 and 3: two sides and the angle at L between them ---------------- */
  /* where the top corner is at step k (progress e): it swings round L at a fixed distance */
  function angAt(k, e){
    const R = S.R, a0 = R.t.a.L, st = ST[k] || {};
    if(S.q.tab === 2 && R.rule === "cosS"){
      if(st.id === "right") return lerp(a0, 90, e);
      if(st.id === "swing") return lerp(90, a0, e);
      if(st.id === "right" || (IDX.right != null && k === IDX.right)) return 90;
    }
    return a0;
  }
  function frame23(R){
    /* every corner the story can reach: the real one, the right-angled one, the foot of an outside height */
    const b = R.t.s.R, a = R.t.s.T, a0 = R.t.a.L;
    const pts = [[0, 0], [a, 0], [b * cosD(a0), b * sinD(a0)], [0, b], [Math.min(0, b * cosD(a0)), 0]];
    return pts;
  }
  function sc23(k, e){
    const R = S.R, u = G.u, sp = [], res = resAt(k, e), live = atS(k, "drag"), tab = S.q.tab;
    const b = R.t.s.R, a = R.t.s.T;
    let ang = live ? (liveInit(), S.live.ang) : angAt(k, e == null ? 1 : e);
    const ptsM = live ? [[-b, 0], [a, 0], [0, b], [b, 0]] : frame23(R);
    const F = fitTo(ptsM, boxFor({ l:4.4, r:4.4, t:2.6, b:2.8, top:res.top, right:res.right, bot:res.bot }));
    const M = { L:[0, 0], R:[a, 0], T:[b * cosD(ang), b * sinD(ang)] };
    const P = { L:F.P(M.L), R:F.P(M.R), T:F.P(M.T) };
    G.lv = { kind:"swing", F, C:P.L, len:b * F.s };
    const t = { a:{}, s:{ R:b, T:a } }; t.s.L = Math.sqrt(a * a + b * b - 2 * a * b * cosD(ang));
    if(live){ S.live.t = t; }
    const fin = IDX.ans != null && k >= IDX.ans && !live;
    if(tab === 2) return sc2(sp, k, e, P, t, ang, live, fin, F);
    return sc3(sp, k, e, P, t, ang, live, fin, F);
  }
  function sc2(sp, k, e, P, t, ang, live, fin, F){
    const R = S.R, u = G.u, side = R.rule === "cosS", g = R.g;
    /* the ghost: the same two sides with a right angle between them */
    const T90 = F.P([0, t.s.R]), ghostOn = side ? (atS(k, "swing") && !atS(k, "drag")) : (atS(k, "compare") && !atS(k, "drag"));
    if(!live){
      sp.push({ t:"ln", k:"g90T", x1:T90[0], y1:T90[1], x2:P.R[0], y2:P.R[1], c:COL.soft, sw:2.2, dash:"6 6", o:ghostOn ? 1 : 0, z:0 });
      sp.push({ t:"ln", k:"g90L", x1:P.L[0], y1:P.L[1], x2:T90[0], y2:T90[1], c:COL.soft, sw:2, dash:"6 6", o:ghostOn ? 1 : 0, z:0 });
      if(ghostOn) sp.push(Object.assign(raSp("g90ra", P.L, P.R, T90, .7), { o:.7 }));
      sp.push(sideLab("g90lab", T90, P.R, P.L, `if 90°: ${fx(R.pyth || Math.hypot(t.s.R, t.s.T), 1)}`, COL.muted, { upright:true, fs:u * .82, o:ghostOn ? 1 : 0, pri:2, drop:true, at:.35 }));
    }
    const right = side && isS(k, "right") && (e == null || e > .98);
    const fill = fin ? FILL.ans : side ? FILL.tri : FILL.tri;
    const cen = triBody(sp, "t", P, { fill, sc:{ L:side ? (fin ? COL.ans : COL.unk) : COL.ink }, sw:{ L:3.2 } });
    if(right) sp.push(raSp("raL", P.L, P.R, P.T, 1));
    /* the proof: the height from T, the part along the base */
    if(side && isS(k, "proof") && g["a" + R.inc] < 90){
      const D = foot(P.T, P.L, P.R);
      sp.push({ t:"ln", k:"pLD", x1:P.L[0], y1:P.L[1], x2:D[0], y2:D[1], c:COL.adj, sw:4.2, o:1, z:1 });
      heightSp(sp, "ph", P.T, D, P.R, `‹${R.n("R")}› sin ‹${R.N("L")}›`, { c:COL.opp, lc:COL.oppD });
      sp.push(sideLab("pLDl", P.L, D, P.T, `‹${R.n("R")}› cos ‹${R.N("L")}›`, COL.adjD, { fs:u * .86, pri:5, flip:false, off:1.25 }));
      sp.push(sideLab("pDRl", D, P.R, P.T, `‹${R.n("T")}› − ‹${R.n("R")}› cos ‹${R.N("L")}›`, COL.muted, { fs:u * .8, pri:4, off:1.25 }));
    }
    if(live){
      const n = `‹${R.n("L")}›`;
      const lab = { L:{ h:`${n} = ${fx(t.s.L, 1)}`, c:COL.unk }, R:{ h:`‹${R.n("R")}› = ${vs(t.s.R)}`, c:COL.ink }, T:{ h:`‹${R.n("T")}› = ${vs(t.s.T)}`, c:COL.ink } };
      triLabels(sp, "t", P, cen, k, { side:lab, ang:{ L:{ h:`${Math.round(ang)}°`, c:COL.ang, on:true }, R:{ on:false }, T:{ on:false } } });
      if(Math.abs(ang - 90) < .5) sp.push(raSp("raL", P.L, P.R, P.T, 1));
      sp.push({ t:"hdl", k:"hdT", x:P.T[0], y:P.T[1], r:u * .55, c:COL.ang, o:1, z:3 });
      return sp;
    }
    const angs = {};
    if(side && (isS(k, "right") || isS(k, "swing"))) angs.L = { h:`${Math.round(ang)}°`, c:COL.ang, on:true };
    triLabels(sp, "t", P, cen, k, { ang:angs, hideS:side && isS(k, "proof") && g["a" + R.inc] < 90 ? { T:true } : null });
    return sp;
  }
  function sc3(sp, k, e, P, t, ang, live, fin, F){
    const R = S.R, u = G.u, ob = ang > 90;
    const D = foot(P.T, P.L, P.R), hOn = atS(k, "height") || live || (S.q.tab === 5);
    const areaV = .5 * t.s.T * t.s.R * sinD(ang);
    const cen = triBody(sp, "t", P, { fill:fin ? FILL.ans : FILL.unk });
    if(hOn){
      if(ob) sp.push({ t:"ln", k:"ext", x1:P.L[0], y1:P.L[1], x2:D[0] - (ob ? u * .6 : 0), y2:D[1], c:COL.soft, sw:2, dash:"6 5", o:1, z:0 });
      if(isS(k, "hsin")) sp.push({ t:"poly", k:"hrt", ax:P.L[0], ay:P.L[1], bx:D[0], by:D[1], cx:P.T[0], cy:P.T[1], fill:FILL.opp, o:1, z:0 });
      heightSp(sp, "h", P.T, D, P.R, "‹h›", { o:hOn ? 1 : 0 });
      if(isS(k, "hsin") && ob) arcSp(sp, "aOut", P.L, D, P.T, { r:u * 1.6, c:COL.opp, lab:`${Math.round(180 - ang)}°`, lc:COL.oppD, fill:FILL.opp });
    }
    /* the area in the middle */
    const ah = live ? `Area ≈ ${fx(areaV, 1)}` : fin ? `Area ${HIDE("v:ansS", lenAns(R.ans)[0] + " " + lenAns(R.ans)[1])} ${U2(R)}` : "Area = ?";
    /* the area's words sit in the wider part, clear of the height */
    let ic = cenOf(P.L, P.R, P.T);
    if(hOn && D[0] > P.L[0] && D[0] < P.R[0]){ const wL = D[0] - P.L[0], wR = P.R[0] - D[0]; ic = wL > wR ? cenOf(P.L, D, P.T) : cenOf(D, P.R, P.T); ic = [ic[0], lerp(ic[1], P.L[1], .3)]; }
    else if(hOn) ic = [ic[0], lerp(ic[1], P.L[1], .3)];
    sp.push(txS("areaL", ic[0], ic[1] + u * .34, ah, { c:fin ? COL.ans : live ? COL.tanD : COL.unk, fs:u * (live ? .9 : 1), pri:6, alts:[{ x:ic[0], y:ic[1] + u * 1.6, a:"middle", rot:0 }, { x:ic[0], y:ic[1] - u * 1.1, a:"middle", rot:0 }] }));
    if(live){
      const lab = { L:{ h:"", c:COL.muted }, R:{ h:`‹${R.n("R")}› = ${vs(t.s.R)}`, c:COL.ink }, T:{ h:`‹${R.n("T")}› = ${vs(t.s.T)}`, c:COL.ink } };
      triLabels(sp, "t", P, cen, k, { side:lab, ang:{ L:{ h:`${Math.round(ang)}°`, c:COL.ang, on:true }, R:{ on:false }, T:{ on:false } } });
      if(Math.abs(ang - 90) < .5) sp.push(raSp("raL", P.L, P.R, P.T, 1));
      sp.push({ t:"hdl", k:"hdT", x:P.T[0], y:P.T[1], r:u * .55, c:COL.ang, o:1, z:3 });
      return sp;
    }
    triLabels(sp, "t", P, cen, k, { side:{ L:{ h:`‹${R.n("L")}›`, c:COL.muted } } });
    return sp;
  }

  /* ---------------- tab 4: a problem in words ---------------- */
  function sc4(k){
    const R = S.R, q = S.q, u = G.u, sp = [], res = resFor(k);
    const M = modelPts(R), plan = !!q.pts;
    const extra = plan ? [[M.L[0], M.L[1] + R.t.s.R * .25], [M.T[0], M.T[1] + R.t.s.R * .35]] : [];
    const F = fitTo([M.L, M.R, M.T].concat(extra), boxFor({ l:4.6, r:4.6, t:plan ? 3.6 : 2.8, b:2.8, top:res.top, right:res.right, bot:res.bot }));
    const P = { L:F.P(M.L), R:F.P(M.R), T:F.P(M.T) };
    const drawn = atS(k, "sketch"), known = atS(k, "known") && !atS(k, "solve"), fin = atS(k, "ans");
    if(plan){
      const nl = u * 3;
      [["L", 1], ["T", atS(k, "turn") ? 1 : .35]].forEach(([r, op]) => {
        sp.push({ t:"ln", k:"nl" + r, x1:P[r][0], y1:P[r][1], x2:P[r][0], y2:P[r][1] - nl, c:COL.nav, sw:2.2, o:drawn ? op : 0, z:1 });
        sp.push(txS("nlN" + r, P[r][0], P[r][1] - nl - u * .4, "N", { cls:"ui", fs:u * .85, c:COL.nav, o:drawn ? op : 0, pri:6 }));
      });
    }
    const fill = fin ? FILL.ans : FILL.tri, X = R.f.length > 1 ? R.f[1] : null;
    const sc = {}; if(X && R.f[0] === "s") sc[X] = fin ? COL.ans : COL.unk;
    const c0 = cenOf(P.L, P.R, P.T), away = plan ? { T:[P.T[0] >= c0[0] ? 1 : -1, -.12], L:[P.L[0] >= c0[0] ? 1 : -1, .35] } : null;
    const cen = triBody(sp, "t", P, { fill, sc, sw:X && R.f[0] === "s" ? { [X]:3.3 } : {}, o:drawn ? 1 : 0, names:R.names, away });
    if(R.rule === "right" && R.ra) sp.push(raSp("raR", P[R.ra], P[{ L:"R", R:"L", T:"L" }[R.ra]], P[{ L:"T", R:"T", T:"R" }[R.ra]], drawn ? 1 : 0));
    const side = {}, ang = {};
    if(known) ROLES3.forEach(r => { if(R.g["s" + r] != null) side[r] = Object.assign(sideText(R, r, k), { c:COL.pair }); if(R.g["a" + r] != null && R.g["a" + r] !== 90) ang[r] = Object.assign(angText(R, r, k), { c:COL.pair, fill:FILL.pair }); });
    if(R.rule === "right") ROLES3.forEach(r => { if(R.g["a" + r] === 90) ang[r] = { on:false }; });
    if(R.f === "area"){
      const ic = cenOf(P.L, P.R, P.T);
      sp.push(txS("areaL", ic[0], ic[1] + u * .34, fin ? `Area ${HIDE("v:ansS", lenAns(R.ans)[0] + " " + lenAns(R.ans)[1])} ${U2(R)}` : "Area = ?", { c:fin ? COL.ans : COL.unk, o:drawn ? 1 : 0, pri:6 }));
    }
    if(plan && q.c != null && !atS(k, "known") && !isS(k, "turn")) ang.T = { on:false };
    if(drawn) triLabels(sp, "t", P, cen, k, { side, ang });
    return sp;
  }

  /* ---------------- tab 5: two answers? ---------------- */
  function sc5(k, e){
    const R = S.R, q = S.q;
    return R.kind === "area" ? sc5a(k, e) : sc5s(k, e);
  }
  function sc5s(k, e){
    const R = S.R, u = G.u, sp = [], res = resAt(k, e), live = atS(k, "drag"), g = R.g;
    const A = g.aL, b = g.sR, a = live ? (liveInit(), S.live.a) : g.sL, h = b * sinD(A), cx = b * cosD(A);
    const ext = live ? [[-b * .3, 0], [cx + b * 1.12, 0], [cx, h * 1.12], [cx, -b * .22]] : [[0, 0], [cx + Math.max(a, b * .6) * 1.15, 0], [cx, h * 1.08], [Math.min(0, cx - a) - b * .08, 0], [cx, h - a < 0 ? Math.max(h - a, -b * .4) : 0]];
    const F = fitTo(ext, boxFor({ l:3.6, r:3.6, t:2.6, b:2.6, top:res.top, right:res.right, bot:res.bot }));
    G.lv = { kind:"gate", F };
    const Lp = F.P([0, 0]), Cp = F.P([cx, h]), xmax = ext.reduce((m, p) => Math.max(m, p[0]), 0);
    const disc = a * a - h * h, x1 = disc >= 0 ? cx - Math.sqrt(disc) : null, x2 = disc >= 0 ? cx + Math.sqrt(disc) : null;
    const B1 = x1 != null ? F.P([x1, 0]) : null, B2 = x2 != null ? F.P([x2, 0]) : null, Fo = F.P([cx, 0]);
    const xmin = ext.reduce((m, p) => Math.min(m, p[0]), 0);
    /* the base line, A, AC */
    sp.push({ t:"ln", k:"base", x1:F.P([xmin, 0])[0], y1:Lp[1], x2:F.P([xmax, 0])[0], y2:Lp[1], c:COL.soft, sw:2, dash:"7 6", o:1, z:0 });
    sp.push({ t:"ln", k:"base2", x1:Lp[0], y1:Lp[1], x2:F.P([xmax, 0])[0], y2:Lp[1], c:COL.line, sw:2.4, o:1, z:0 });
    sp.push({ t:"ln", k:"AC", x1:Lp[0], y1:Lp[1], x2:Cp[0], y2:Cp[1], c:COL.ink, sw:3, o:1, z:1 });
    sp.push(dotS("dA", Lp)); sp.push(dotS("dC", Cp));
    ptLab(sp, "pA", Lp, R.N("L"), "", [-1, .4], 1); ptLab(sp, "pC", Cp, R.N("T"), "", [0, -1], 1);
    sp.push(sideLab("lAC", Lp, Cp, Fo, `‹${R.n("R")}› = ${vs(b)} ${live ? "" : R.u}`, COL.ink, { upright:true, fs:u * .98, pri:5 }));
    arcSp(sp, "aA", Lp, F.P([1, 0]), Cp, { r:u * 1.6, c:COL.ang, lab:deg(A), fill:"rgba(124,58,237,.07)" });
    /* the gate: an arc swept from C */
    const gateOn = atS(k, "gate") || live, rr = a * F.s;
    const sweep = live ? 1 : isS(k, "gate") ? (e == null ? 1 : e) : 1;
    const a1 = Math.PI * .97, a2 = lerp(a1, Math.PI * .03, sweep);
    sp.push({ t:"arc", k:"gate", x:Cp[0], y:Cp[1], r:rr, a1, a2, c:COL.unk, dash:"6 5", o:gateOn ? 1 : 0, z:1 });
    const angOf2 = P => { let v = Math.atan2(P[1] - Cp[1], P[0] - Cp[0]); if(v < 0) v += 2 * Math.PI; return v; };
    const reached = P => P && angOf2(P) <= a1 + 1e-6 && angOf2(P) >= a2 - 1e-6;
    const gLine = [Cp[0] + rr * Math.cos(a2), Cp[1] + rr * Math.sin(a2)];
    if(isS(k, "gate") && sweep < .999) sp.push({ t:"ln", k:"gateL", x1:Cp[0], y1:Cp[1], x2:gLine[0], y2:gLine[1], c:COL.unk, sw:2.6, o:1, z:2 });
    const behind = x1 != null && x1 < 0, hasB1 = x1 != null && x1 > 1e-9 && Math.abs(disc) > 1e-9, hasB2 = x2 != null && x2 > 1e-9;
    const showB = P => gateOn && (live || !isS(k, "gate") || reached(P));
    const fin = IDX.ans != null && k >= IDX.ans && !live;
    /* the two triangles */
    if(hasB2){ const o = showB(B2) ? 1 : 0;
      sp.push({ t:"poly", k:"tri2", ax:Lp[0], ay:Lp[1], bx:B2[0], by:B2[1], cx:Cp[0], cy:Cp[1], fill:FILL.adj, o, z:0 });
      sp.push({ t:"ln", k:"CB2", x1:Cp[0], y1:Cp[1], x2:B2[0], y2:B2[1], c:COL.adj, sw:3, o, z:1 });
      sp.push(dotS("dB2", B2, { o })); ptLab(sp, "pB2", B2, hasB1 ? `${R.N("R")}₂` : R.N("R"), "", [.6, 1], o); }
    if(hasB1){ const o = showB(B1) ? 1 : 0;
      sp.push({ t:"poly", k:"tri1", ax:Lp[0], ay:Lp[1], bx:B1[0], by:B1[1], cx:Cp[0], cy:Cp[1], fill:FILL.opp, o, z:0 });
      sp.push({ t:"ln", k:"CB1", x1:Cp[0], y1:Cp[1], x2:B1[0], y2:B1[1], c:COL.opp, sw:3, o, z:1 });
      sp.push(dotS("dB1", B1, { o })); ptLab(sp, "pB1", B1, `${R.N("R")}₁`, "", [-.3, 1], o); }
    if(behind && x1 < -1e-9){ const o = showB(B1) ? .55 : 0, Bb = B1;
      sp.push({ t:"ln", k:"CBb", x1:Cp[0], y1:Cp[1], x2:Bb[0], y2:Bb[1], c:COL.soft, sw:2, dash:"5 5", o, z:0 });
      sp.push(txS("bbX", Bb[0], Bb[1] + u * 1.4, "behind", { cls:"ui", fs:u * .72, c:COL.muted, o, pri:2, drop:true })); }
    if(hasB2 || hasB1) sp.push(sideLab("lCB", Cp, hasB2 ? B2 : B1, Lp, `‹${R.n("L")}› = ${live ? fx(a, 1) : vs(a) + " " + R.u}`, COL.unk, { upright:true, fs:u * .98, o:gateOn ? 1 : 0, pri:5 }));
    else if(gateOn){ const tip = F.P([cx, h - a]); sp.push(txS("lCBn", tip[0], tip[1] + u * 1.2, `‹${R.n("L")}› = ${live ? fx(a, 1) : vs(a)}`, { c:COL.unk, fs:u * .95, pri:5 })); }
    /* the height */
    const hShow = (atS(k, "height") && !atS(k, "sinB")) || live;
    heightSp(sp, "h", Cp, Fo, F.P([xmax, 0]), `‹h› ≈ ${fx(h, live ? 1 : 2)}`, { o:hShow ? 1 : 0 });
    /* the angles at B */
    const A1on = atS(k, "acute") && !live, A2on = atS(k, "other") && !live;
    if(hasB2) arcSp(sp, "aB2", B2, Cp, Lp, { r:u * 1.5, c:fin ? COL.ans : COL.adjD, lab:A1on ? HIDE("v:a1", angAns(R.ang1).s) : "", o:A1on ? 1 : 0, fill:FILL.adj });
    if(hasB1){
      const iso = isS(k, "other");
      sp.push({ t:"poly", k:"iso", ax:Cp[0], ay:Cp[1], bx:B1[0], by:B1[1], cx:B2 ? B2[0] : B1[0], cy:B2 ? B2[1] : B1[1], fill:FILL.tan, o:iso ? 1 : 0, z:0 });
      if(B2) arcSp(sp, "aIso", B1, B2, Cp, { r:u * 1.2, c:COL.tanD, lab:iso ? angAns(R.ang1).s : "", o:iso ? 1 : 0 });
      arcSp(sp, "aB1", B1, Cp, Lp, { r:u * 1.3, c:fin ? COL.ans : COL.oppD, lab:A2on ? HIDE("v:a2", angAns(R.ang2).s) : "", o:A2on ? 1 : 0, fill:FILL.opp });
    }
    if(live && hasB2) arcSp(sp, "aB2", B2, Cp, Lp, { r:u * 1.5, c:COL.adjD, lab:`${fx(asinD(Math.min(1, b * sinD(A) / a)), 1)}°`, fill:FILL.adj });
    if(live){ const hp = F.P([cx, h - a]); sp.push({ t:"hdl", k:"hdG", x:hp[0], y:hp[1], r:u * .55, c:COL.unk, o:1, z:3 }); S.live.hp = hp; }
    return sp;
  }
  function sc5a(k, e){
    const R = S.R, u = G.u, sp = [], res = resAt(k, e), live = atS(k, "drag"), g = R.g;
    if(live) return sc23(k, e);
    const a = g.sT, b = g.sR, hh = 2 * g.area / a, w = Math.sqrt(Math.max(0, b * b - hh * hh));
    const F = fitTo([[-b, 0], [a, 0], [0, b], [b, 0]], boxFor({ l:3.6, r:3.6, t:2.6, b:2.6, top:res.top, right:res.right, bot:res.bot }));
    const Lp = F.P([0, 0]), Rp = F.P([a, 0]), T1 = F.P([w, hh]), T2 = F.P([-w, hh]);
    sp.push({ t:"ln", k:"base", x1:F.P([-b, 0])[0], y1:Lp[1], x2:Rp[0], y2:Rp[1], c:COL.soft, sw:2, dash:"7 6", o:1, z:0 });
    sp.push({ t:"ln", k:"LR", x1:Lp[0], y1:Lp[1], x2:Rp[0], y2:Rp[1], c:COL.ink, sw:3, o:1, z:1 });
    sp.push(dotS("dL", Lp)); sp.push(dotS("dR", Rp));
    ptLab(sp, "pL", Lp, R.N("L"), "", [-.2, 1], 1); ptLab(sp, "pR", Rp, R.N("R"), "", [.6, .8], 1);
    sp.push(sideLab("lLR", Lp, Rp, [Lp[0], Lp[1] - 10], `‹${R.n("T")}› = ${vs(a)} ${R.u}`, COL.ink, { upright:true, fs:u * .98, pri:5 }));
    /* where the top corner can be: a dashed half circle round L, b away */
    sp.push({ t:"arc", k:"circ", x:Lp[0], y:Lp[1], r:b * F.s, a1:-.0001, a2:-Math.PI * .999, c:COL.ang, dash:"6 5", o:.55, z:0 });
    const swept = atS(k, "swing") ? (isS(k, "swing") ? (e == null ? 1 : e) : 1) : 0;
    if(!atS(k, "swing")){ const tp = F.P([b * .74, b * .74]); sp.push(txS("bLab", tp[0], tp[1], `‹${R.n("R")}› = ${vs(b)} ${R.u}: ${R.N("T")} is somewhere on this`, { c:COL.ang, fs:u * .88, pri:5 })); }
    if(isS(k, "swing") && swept < .999){ const ca = lerp(.0001, Math.PI * .999, swept), tp = [Lp[0] + b * F.s * Math.cos(-ca), Lp[1] + b * F.s * Math.sin(-ca)];
      sp.push({ t:"ln", k:"rad", x1:Lp[0], y1:Lp[1], x2:tp[0], y2:tp[1], c:COL.ang, sw:2.6, o:1, z:2 }); }
    /* the height line */
    const hOn = atS(k, "height");
    sp.push({ t:"ln", k:"hline", x1:F.P([-b, hh])[0], y1:T1[1], x2:F.P([a, hh])[0], y2:T1[1], c:COL.opp, sw:2, dash:"7 5", o:hOn ? 1 : 0, z:0 });
    const hf = F.P([a * .82, 0]), ht = F.P([a * .82, hh]);
    heightSp(sp, "hh", ht, hf, Lp, `‹h› ≈ ${fx(hh, 2)}`, { o:hOn && !atS(k, "sinC") ? 1 : 0, flip:true });
    /* the two places, as the arc passes them */
    const ang1 = Math.atan2(T1[1] - Lp[1], T1[0] - Lp[0]), ang2 = Math.atan2(T2[1] - Lp[1], T2[0] - Lp[0]), cur = -lerp(.0001, Math.PI * .999, swept);
    const s1 = swept > 0 && cur <= ang1 + 1e-6, s2 = swept > 0 && cur <= ang2 + 1e-6;
    const on1 = atS(k, "swing") && s1, on2 = atS(k, "swing") && s2, fin = atS(k, "ans");
    [[T1, on1, "1", FILL.adj, COL.adj], [T2, on2, "2", FILL.opp, COL.opp]].forEach(([Tp, on, i, fl, c]) => {
      const o = on ? 1 : 0;
      sp.push({ t:"poly", k:"tr" + i, ax:Lp[0], ay:Lp[1], bx:Rp[0], by:Rp[1], cx:Tp[0], cy:Tp[1], fill:fl, o, z:0 });
      sp.push({ t:"ln", k:"LT" + i, x1:Lp[0], y1:Lp[1], x2:Tp[0], y2:Tp[1], c, sw:3, o, z:1 });
      sp.push({ t:"ln", k:"RT" + i, x1:Rp[0], y1:Rp[1], x2:Tp[0], y2:Tp[1], c, sw:2.2, o:o * .8, z:1 });
      sp.push(dotS("dT" + i, Tp, { o })); ptLab(sp, "pT" + i, Tp, `${R.N("T")}${i === "1" ? "₁" : "₂"}`, "", [0, -1], o);
    });
    const a1on = atS(k, "acute"), a2on = atS(k, "other");
    arcSp(sp, "aL1", Lp, Rp, T1, { r:u * 1.4, c:fin ? COL.ans : COL.adjD, lab:a1on ? HIDE("v:a1", angAns(R.ang1).s) : "", o:on1 && a1on ? 1 : 0, fill:FILL.adj });
    arcSp(sp, "aL2", Lp, Rp, T2, { r:u * 2.1, c:fin ? COL.ans : COL.oppD, lab:a2on ? HIDE("v:a2", angAns(R.ang2).s) : "", o:on2 && a2on ? 1 : 0, fill:FILL.opp });
    const ic = F.P([a * .4, hh * .35]);
    sp.push(txS("arL", ic[0], ic[1], `Area = ${vs(g.area)} ${U2(R)}`, { c:COL.tanD, fs:u * .9, pri:3, drop:true, o:atS(k, "height") ? 1 : 0 }));
    return sp;
  }

  /* ---------------- keep words apart, then the frame ---------------- */
  function sceneAt(k, e){
    const q = S.q;
    if(!q) return [];
    G.obst = obstacles(k);
    const sp = declutter(q.tab === 1 ? sc1(k) : q.tab === 4 ? sc4(k) : q.tab === 5 ? sc5(k, e) : sc23(k, e));
    sp.forEach(s => { if(s.pa != null){ const y = s.y - (s.fs || G.u) * .34; s.pr = Math.hypot(s.x - s.px, y - s.py); s.pa = Math.atan2(y - s.py, s.x - s.px); } });
    return sp;
  }
  /* blending: numbers glide; a swinging step keeps the new geometry and only fades */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "len", "ang", "px", "py", "pr", "pa", "cnt"];
  function blend(A, B, e, keep){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      const m = Object.assign({}, b);
      if(keep){ m.o = lerp(a.o == null ? 1 : a.o, b.o == null ? 1 : b.o, e); if(a.h !== b.h && typeof b.h === "string" && b.t === "tx"){ m.h2 = a.h; m.mix = e; } out.push(m); return; }
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      ["pts", "rects"].forEach(p => { if(Array.isArray(a[p]) && Array.isArray(b[p])){ if(a[p].length === b[p].length) m[p] = b[p].map((v, i) => lerp(a[p][i], v, e)); else m[p] = e < .5 ? a[p] : b[p]; } });
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(b.pa != null && a.pa != null){ m.x = m.px + m.pr * Math.cos(m.pa); m.y = m.py + m.pr * Math.sin(m.pa) + (m.fs || G.u) * .34; }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k, 1);
    const st = ST[k] || {}, e = ease(S.pr);
    if(st.swing) return blend(sceneAt(k - 1, 1), sceneAt(k, e), e, true);
    return blend(sceneAt(k - 1, 1), sceneAt(k, 1), e);
  }
  /* ---------------- text: ^{…} index, [o]…[/] orange, [b] blue, [g] green, [p] purple, [e] pink, [m] muted, [k] ink, [a] answer ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.oppD, b:COL.adjD, g:COL.tanD, p:COL.ang, e:COL.unk, m:COL.muted, k:COL.ink, a:COL.ans };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "‹" || c === "›"){ emit(buf, false); buf = ""; it = c === "‹"; i++; continue; }
      if(c === "[" && /^\[[obgpemka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[obgpemka/]\]/g, "").replace(/[‹›]/g, "").length;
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
      let main = String(s).replace(/\^\{[^}]*\}/g, "").replace(/\[[obgpemka/]\]/g, "").replace(/[‹›]/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      if(lbl) main = main.toUpperCase();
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
  const cenOf = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  function orientInv(p, o){ let [x, y] = p; if(o.m) x = -x; for(let i = 0; i < (o.r || 0); i++) [x, y] = [y, -x]; return [x, y]; }

  /* ---------------- sprite makers ---------------- */
  function triSp(sp, key, A, B, C, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, col = o.col || {}, sw = o.sw || {}, so = o.so || {};
    sp.push({ t:"poly", k:key + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:o.fill || "rgba(148,163,184,.08)", o:op, z:0 });
    [["AB", A, B], ["BC", B, C], ["AC", A, C]].forEach(([n, p, q]) => {
      sp.push({ t:"ln", k:key + ":" + n, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:col[n] || COL.ink, sw:sw[n] || 2.8, dash:o.dash && o.dash[n], o:op * (so[n] == null ? 1 : so[n]), z:1 });
    });
    if(o.ra !== false) sp.push(raSp(key + ":ra", C, A, B, op));
  }
  function raSp(key, C, A, B, op){
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .22 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:op, z:1 };
  }
  /* a label outside a side, away from the triangle */
  function outLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * 1.0, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off == null ? u * .62 : o.off;
    const a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    const x = m[0] + n[0] * off, y = m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34);
    return { t:"tx", k:key, x, y, h, fs, a, cls:o.cls || "mt", c:o.c || COL.ink, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 3, alts:o.alts };
  }
  /* where an upright label goes outside a side, at a distance */
  function outPos(p1, p2, cen, off, fs){
    const m = mid(p1, p2), n = outN(p1, p2, cen), a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    return { x:m[0] + n[0] * off, y:m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34), a, rot:0 };
  }
  /* a name written along the inside of a side, kept upright */
  function inLab(key, p1, p2, cen, h, c, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * .74, m = mid(p1, p2), n = outN(p1, p2, cen), len = dist(p1, p2);
    if(txW(h, fs, "ui") > len - u * 1.6) return null;
    let rot = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
    if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const x = m[0] - n[0] * fs * .95, y = m[1] - n[1] * fs * .95;
    const alts = [Object.assign(outPos(p1, p2, cen, G.u * 2.1, fs), { rx:0, ry:0 }), Object.assign(outPos(p1, p2, cen, G.u * 3.1, fs), { rx:0, ry:0 })];
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:"ui lbl", c, o:o.o == null ? 1 : o.o, z:2, pri:1, alts, drop:true };
  }
  /* an angle's arc at V between the sides to P and to Q, and its label */
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.ang, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill });
    if(o.lab){
      const fs = o.fs || u * .98, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + fs * .85, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.abs(d) / 2)));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = d1[0] * d2[0] + d1[1] * d2[1];
      /* outside an arm, just beyond the arc */
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34, a:"middle", rot:0 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34, a:"middle", rot:0 };
      const inside = dd <= near * .8 ? { x:V[0] + Math.cos(bi) * dd, y:V[1] + Math.sin(bi) * dd + fs * .34, a:"middle", rot:0 } : null;
      const cands = [inside, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      sp.push(Object.assign({ t:"tx", k:key + "L", h:o.lab, fs, cls:"mt", c:o.lc || c, o:op, z:2, halo:true, pri:4, alts:cands.slice(1) }, cands[0]));
    }
  }
  /* a dimension line beside a side: |<--- 12 --->| */
  function dimSp(key, p1, p2, cen, off, h, c, o){
    o = o || {};
    const n = outN(p1, p2, cen);
    return { t:"dim", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], h, c:c || COL.ink, fs:o.fs || G.u * .9, o:o.o == null ? 1 : o.o, z:2 };
  }
  /* a ruler beside a side, marked in tenths of a unit */
  function rulSp(key, p1, p2, cen, len, c, o){
    o = o || {};
    const n = outN(p1, p2, cen), off = o.off == null ? G.u * .45 : o.off;
    return { t:"rul", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], len, c:c || COL.soft, o:o.o == null ? 1 : o.o, z:1 };
  }
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:2, halo:true }, o || {});
  const dotS = (key, P, o) => Object.assign({ t:"ci", k:key, x:P[0], y:P[1], r:G.u * .3, fill:COL.ink, st:"#fff", sw:1.6, o:1, z:2 }, o || {});
  /* a point's letter (and a small name under it), placed away from dir */
  function ptLab(sp, key, P, letter, name, away, op){
    const u = G.u, n = norm(away), fs = u * 1.08, d = u * 1.05;
    const pos = (nx, ny) => {
      const x = P[0] + nx * d, y = P[1] + ny * d, a = Math.abs(nx) > .45 ? (nx > 0 ? "start" : "end") : "middle";
      return { x, y:y + (a === "middle" ? (ny > 0 ? fs * .8 : -fs * .05) : fs * .34), a, rot:0 };
    };
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const tries = [0, .7, -.7, 1.4, -1.4, 2.2, -2.2, Math.PI].map(a => rot(n, a)).map(v => pos(v[0], v[1]));
    sp.push(Object.assign({ t:"tx", k:key + "L", h:letter, fs, cls:"mt it", c:COL.ink, o:op, z:2, halo:true, pri:5, alts:tries.slice(1) }, tries[0]));
    if(name){
      const nm = tries.map(t => Object.assign({}, t, { y:t.y + fs * .78, a:t.a }));
      sp.push(Object.assign({ t:"tx", k:key + "M", h:name, fs:u * .64, cls:"ui lbl", c:COL.muted, o:op, z:2, halo:true, pri:1, drop:true, alts:nm.slice(1) }, nm[0]));
    }
  }
  /* words along a line, kept upright, on the side away from cen (or above it) */
  function sideLab(key, p, q, cen, h, c, o){
    o = o || {};
    const fs = o.fs || G.u * .86, t = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let rot = o.upright ? 0 : Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const d = norm(sub2(q, p)); let n = [-d[1], d[0]];
    if(cen){ if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]]; } else if(n[1] > 0) n = [-n[0], -n[1]];
    if(o.flip) n = [-n[0], -n[1]];
    const off = fs * (o.off || (o.upright ? 1.05 : .92)), x = m[0] + n[0] * off, y = m[1] + n[1] * off;
    const place = (tt, sg) => { const mm = [p[0] + (q[0] - p[0]) * tt, p[1] + (q[1] - p[1]) * tt], xx = mm[0] + n[0] * off * sg, yy = mm[1] + n[1] * off * sg; return { x:xx, y:yy + fs * .34, rx:xx, ry:yy, rot }; };
    const alts = [place(t, -1), place(.3, 1), place(.7, 1), place(.3, -1), place(.7, -1), place(t, 2), place(t, -2), place(.3, 2), place(.7, 2)];
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:o.cls || "mt", c, o:o.o == null ? 1 : o.o, z:2, halo:true, pri:o.pri || 3, alts:o.noAlt ? null : alts };
  }
  /* ---------------- keep words apart: each label tries its places in turn; the least needed give way ---------------- */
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
    (G.obst || []).forEach(q => placed.push(q));
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3));
    T.sort((a, b) => (b.pri || 3) - (a.pri || 3));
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
  /* the cards on top of the board are in the way of words on it */
  function obstacles(k){
    const u = G.u, out = [];
    ovFor(k).forEach(o => {
      const el = OVS[o.key], h = el && el.offsetHeight ? el.offsetHeight : 0; if(!h) return;
      let x0, y0, w;
      if(o.place === KIND_TOP){ w = Math.min(G.W - 16, 900); x0 = (G.W - w) / 2; y0 = u * .35; }
      else if(G.wide){ w = G.cw; x0 = G.W - u * .4 - w; y0 = u * .5; }
      else { x0 = 8; w = G.W - 16; y0 = G.H - u * .3 - h; }
      out.push([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]);
    });
    return out;
  }
  const f1 = v => v.toFixed(1);
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot, rx, ry){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(rx)} ${f1(ry)})"` : "";
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${COL.line}" stroke-width="1.8" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="2.4"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/></g>`;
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
      case "rul": {
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 6 || !s.len) return "";
        const px = L / s.len;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" fill="none" stroke-linecap="round"><line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke-width="1.6"/>`;
        for(let i = 0; i * .1 <= s.len + 1e-9; i++){
          const d = i * .1 * px, x = s.x1 + dx / L * d, y = s.y1 + dy / L * d, t = i % 5 === 0 ? u * .42 : u * .22;
          h += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + s.nx * t)}" y2="${f1(y + s.ny * t)}" stroke-width="${i % 5 === 0 ? 1.6 : 1.1}"/>`;
        }
        return h + `</g>`;
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "pg": { const p = s.pts, pts = []; for(let i = 0; i + 1 < p.length; i += 2) pts.push(f1(p[i]) + "," + f1(p[i + 1]));
        return `<${s.open ? "polyline" : "polygon"} points="${pts.join(" ")}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""} opacity="${o.toFixed(3)}"/>`; }
      case "ci": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(.5, s.r))}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}"` : ""}${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "rs": { const r = s.rects || []; let h = `<g fill="${s.fill}" opacity="${o.toFixed(3)}">`; for(let i = 0; i + 3 < r.length; i += 4) if(r[i + 2] > .6 && r[i + 3] > .6) h += `<rect x="${f1(r[i])}" y="${f1(r[i + 1])}" width="${f1(r[i + 2])}" height="${f1(r[i + 3])}"/>`; return h + `</g>`; }
      case "eye": { const e = s.s; return `<g opacity="${o.toFixed(3)}" transform="translate(${f1(s.x)} ${f1(s.y)})"><path d="M${f1(-e)} 0 Q0 ${f1(-e * .78)} ${f1(e)} 0 Q0 ${f1(e * .78)} ${f1(-e)} 0Z" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><circle r="${f1(e * .34)}" fill="#0f172a"/></g>`; }
      case "nl": case "leg": case "ray": case "ring": case "pm": case "grid": return renderMore(s);
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    let back = "", midl = "", front = "";
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; const z = s.z == null ? 1 : s.z; if(z === 0) back += h; else if(z === 1) midl += h; else front += h; });
    const out = back + midl + front;
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }
  /* the extra sprites this board draws */
  function arrowHead(x, y, ux, uy, s, c, op){
    const px = -uy, py = ux, b = [x - ux * s, y - uy * s];
    return `<path d="M${f1(x)} ${f1(y)} L${f1(b[0] + px * s * .55)} ${f1(b[1] + py * s * .55)} L${f1(b[0] - px * s * .55)} ${f1(b[1] - py * s * .55)} Z" fill="${c}" opacity="${op.toFixed(3)}"/>`;
  }
  function renderMore(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "nl": { const top = s.y - s.len; return `<line x1="${f1(s.x)}" y1="${f1(s.y)}" x2="${f1(s.x)}" y2="${f1(top + u * .2)}" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" opacity="${o.toFixed(3)}"/>` + arrowHead(s.x, top - u * .1, 0, -1, u * .62, s.c, o); }
      case "leg": {
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 1) return "";
        let h = `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 3).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
        if(L > u * 3) h += arrowHead(s.x1 + dx * .64 + dx / L * u * .3, s.y1 + dy * .64 + dy / L * u * .3, dx / L, dy / L, u * .62, s.c, o);
        return h;
      }
      case "ray": {
        const ex = s.x + s.len * sinD(s.ang), ey = s.y - s.len * cosD(s.ang), ux = sinD(s.ang), uy = -cosD(s.ang);
        return `<line x1="${f1(s.x)}" y1="${f1(s.y)}" x2="${f1(ex - ux * u * .5)}" y2="${f1(ey - uy * u * .5)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="round" opacity="${o.toFixed(3)}"/>` + arrowHead(ex, ey, ux, uy, u * .85, s.c, o);
      }
      case "ring": {
        let h = `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" fill-opacity=".55" stroke="#94a3b8" stroke-width="1.6"/><path d="`;
        for(let b = 0; b < 360; b += 10){ const t = b % 90 === 0 ? u * .9 : b % 30 === 0 ? u * .55 : u * .3, p = pAt([s.x, s.y], b, s.r), q = pAt([s.x, s.y], b, s.r - t); h += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }
        return h + `" stroke="#94a3b8" stroke-width="1.3" fill="none"/></g>`;
      }
      case "pm": { const a = s.s; return `<path d="M${f1(s.x - a)} ${f1(s.y + a * .7)} L${f1(s.x)} ${f1(s.y - a * .3)} L${f1(s.x + a)} ${f1(s.y + a * .7)}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`; }
      case "grid": {
        const g = u * 2.4; let d = "";
        for(let x = g; x < G.W; x += g) d += `M${f1(x)} 0V${f1(G.H)}`;
        for(let y = g; y < G.H; y += g) d += `M0 ${f1(y)}H${f1(G.W)}`;
        return `<path d="${d}" stroke="${COL.gridL}" stroke-width="1" fill="none" opacity="${o.toFixed(3)}"/>`;
      }
    }
    return "";
  }

  function calcCard(keys, res, title, play){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator, in degrees (DEG)"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${(play || keys).join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    ovFor(k).forEach(o => want.push([o, seg(prog, .35, 1)]));
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      let style;
      if(o.place === KIND_TOP) style = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }


  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  function askText(){
    const q = S.q, R = S.R;
    if(q.tab === 1) return R.rule === "sine" ? `Compared with ${SV(R, R.kSide)}, ${SV(R, R.f[1])} is…` : `${AV(R, R.f[1])} is…`;
    if(q.tab === 2) return R.rule === "cosS" ? `Compared with a right angle, ${SV(R, "L")} is…` : `${AV(R, "L")} is…`;
    if(q.tab === 3) return "The area is…";
    if(q.tab === 4) return "Use…";
    return R.kind === "area" ? "Angles that fit:" : "Triangles that fit:";
  }
  const fz = () => (G.u * .9).toFixed(1);
  /* the three pairs: each side with the angle facing it, and side ÷ sin(angle) */
  function pairsCard(k){
    const R = S.R, t = R.t, g = R.g, X = R.f[1], fin = atS(k, "ans");
    const sideKnown = r => g["s" + r] != null || (fin && R.f === "s" + r);
    const angKnown = r => g["a" + r] != null || (R.third === r && atS(k, "third")) || (fin && R.f === "a" + r);
    const row = r => {
      const sk = sideKnown(r), ak = angKnown(r), cls = r === R.pair && sk && ak && !fin ? "full" : r === X && !fin ? "unk" : fin && r === X ? "got" : "";
      const sv = sk ? vs(t.s[r]) : `<span class="q">?</span>`, av = ak ? `${vs(roundA(t.a[r]))}°` : `<span class="q">?</span>`;
      const ratio = sk && ak ? fx(t.s[r] / sinD(t.a[r]), 2) : (fin ? fx(t.s[r] / sinD(t.a[r]), 2) : "");
      return `<tr class="${cls}"><td>${SV(R, r)} = ${sv}</td><td>${AV(R, r)} = ${av}</td><td>${ratio}</td></tr>`;
    };
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.3em">Each side with the angle facing it</div>` +
      `<table class="prT"><tr><th>side</th><th>angle</th><th>side ÷ sin</th></tr>${ROLES3.map(row).join("")}</table>` +
      `<div class="ovNote" style="margin-top:.4em">${fin ? "All three are the same: that is the sine rule." : R.third && !atS(k, "third") ? `Find ${AV(R, R.third)} first: the angles add to 180°.` : "One full pair is enough."}</div></div>`;
  }
  function meterCard(){
    const R = S.R, g = R.g, [p, w] = R.sp, A = R.inc, sp = g["s" + p], sw = g["s" + w], sum = sp * sp + sw * sw, corr = R.corr, c2 = sum - corr;
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.3em">Pythagoras, then the correction</div><div class="meter">` +
      `<div class="mr"><span>${SV(R, p)}² + ${SV(R, w)}²</span><span>${vs(sum)}</span></div>` +
      `<div class="mr ${corr > 0 ? "neg" : "pos"}"><span>− 2${SV(R, p)}${SV(R, w)} ${COS(R, A)}</span><span>${corr > 0 ? MINUS : "+"} ${fx(Math.abs(corr), 2)}</span></div>` +
      `<div class="mr tot"><span>${SV(R, A)}²</span><span>≈ ${fx(c2, 2)}</span></div></div>` +
      `<div class="ovNote" style="margin-top:.4em">${corr > 0 ? `${AV(R, A)} is acute: cos is positive, so the correction makes ${SV(R, A)} shorter.` : `${AV(R, A)} is obtuse: cos is negative, so the correction makes ${SV(R, A)} longer.`}</div></div>`;
  }
  function squaresCard(){
    const R = S.R, [p, w] = R.sp, A = R.inc, x = R.sq.x, sum = R.sq.sum, ob = x > sum;
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="meter">` +
      `<div class="mr"><span>${SV(R, A)}²</span><span>${vs(x)}</span></div><div class="mr"><span>${SV(R, p)}² + ${SV(R, w)}²</span><span>${vs(sum)}</span></div></div>` +
      `<div class="ovNote ${ob ? "bad" : "good"}" style="margin-top:.4em">${SV(R, A)}² ${ob ? "&gt;" : "&lt;"} ${SV(R, p)}² + ${SV(R, w)}²: ${AV(R, A)} is ${ob ? "obtuse" : "acute"}.</div>` +
      `<div class="ovNote" style="margin-top:.2em">Equal would mean a right angle (Pythagoras).</div></div>`;
  }
  function rulesCard(){
    const R = S.R, key = ruleKey(R.rule), sub = R.rule === "cosA" ? "angle" : R.rule === "cosS" ? "side" : "";
    const rows = [["right", "A right angle?", S.set.soh ? "SOH CAH TOA" : "Right-angle trig"], ["sine", "A full pair (a side and its angle)?", "Sine rule"],
      ["cosS", "Two sides and the angle between: the third side?", "Cosine rule"], ["area", "Two sides and the angle between: the area?", "Area rule"], ["cosA", "Three sides: an angle?", "Cosine rule"]];
    const hit = rw => rw[0] === key || (key === "cos" && rw[0] === "cos" + (sub === "angle" ? "A" : "S"));
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.35em">Ask in this order</div><div class="rulesL">` +
      rows.map(rw => `<span class="rq${hit(rw) ? " hit" : ""}">${rw[1]}</span><span class="ra${hit(rw) ? " hit" : ""}">${hit(rw) ? "&#10003; " : ""}${rw[2]}</span>`).join("") + `</div></div>`;
  }
  function casesCard(){
    const R = S.R, a = R.g.sL, b = R.g.sR, h = R.h, c = R.cse;
    const rows = [["none", `${SV(R, "L")} &lt; ${IV("h")}`, "none"], ["right", `${SV(R, "L")} = ${IV("h")}`, "one (right angle)"], ["two", `${IV("h")} &lt; ${SV(R, "L")} &lt; ${SV(R, "R")}`, "two"], ["one", `${SV(R, "L")} ≥ ${SV(R, "R")}`, "one"]];
    return `<div class="ovCard caseL" style="font-size:${fz()}px"><div class="ovNote" style="margin-bottom:.3em">${SV(R, "L")} = ${vs(a)}, ${IV("h")} ≈ ${fx(h, 2)}, ${SV(R, "R")} = ${vs(b)}</div>` +
      rows.map(r => `<div class="cr${r[0] === c ? " hit" : ""}"><span>${r[1]}</span><span>${r[2]}</span></div>`).join("") + `</div>`;
  }
  /* the cards while dragging */
  function liveCard1(){
    const R = S.R, t = S.live.t;
    const rows = ROLES3.map(r => `<div class="lvRow"><span>${FR(SV(R, r), SIN(R, r))} <span class="ovNote">= ${fx(t.s[r], 1)} ÷ sin ${fx(t.a[r], 1)}°</span></span><span class="num cPair">${fx(t.s[r] / sinD(t.a[r]), 2)}</span></div>`).join("");
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="ovNote">Each side ÷ the sine of the angle facing it</div>${rows}<div class="ovNote good" style="margin-top:.45em">Always the same three numbers.</div></div>`;
  }
  function liveCard2(){
    const R = S.R, t = S.live.t, ang = S.live.ang, a = t.s.T, b = t.s.R, sum = a * a + b * b, corr = 2 * a * b * cosD(ang), c2 = sum - corr, c = Math.sqrt(Math.max(0, c2));
    const word = Math.abs(ang - 90) < .5 ? "a right angle: Pythagoras" : ang < 90 ? "acute: shorter than Pythagoras" : "obtuse: longer than Pythagoras";
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="lvRow"><span class="ovNote">${AV(R, "L")}</span><span class="num cAng">${Math.round(ang)}°</span></div><div class="meter" style="margin-top:.3em">` +
      `<div class="mr"><span>${SV(R, "T")}² + ${SV(R, "R")}²</span><span>${fx(sum, 1)}</span></div>` +
      `<div class="mr ${corr > 0 ? "neg" : "pos"}"><span>− 2${SV(R, "T")}${SV(R, "R")} ${COS(R, "L")}</span><span>${corr >= 0 ? MINUS : "+"} ${fx(Math.abs(corr), 1)}</span></div>` +
      `<div class="mr tot"><span>${SV(R, "L")}</span><span>≈ ${fx(c, 2)}</span></div></div><div class="ovNote" style="margin-top:.4em">${AV(R, "L")} is ${word}.</div></div>`;
  }
  /* the area against the angle, 0° to 180° */
  function areaGraph(a, b, ang, given){
    const W = 260, H = 120, px = x => 22 + x / 180 * (W - 34), mx = .5 * a * b, py = y => H - 18 - y / mx * (H - 32);
    let d = ""; for(let x = 0; x <= 180; x += 3) d += (x ? "L" : "M") + px(x).toFixed(1) + " " + py(.5 * a * b * sinD(x)).toFixed(1);
    let h = `<svg class="aGraph" viewBox="0 0 ${W} ${H}"><path d="M22 ${H - 18}H${W - 12}" stroke="#94a3b8" stroke-width="1.4"/><path d="M22 ${H - 18}V8" stroke="#94a3b8" stroke-width="1.4"/>` +
      `<path d="M${px(90).toFixed(1)} ${H - 18}V${py(mx).toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="4 4"/>` +
      `<path d="${d}" fill="none" stroke="#16a34a" stroke-width="2.6"/>`;
    if(given != null){ h += `<path d="M22 ${py(given).toFixed(1)}H${W - 12}" stroke="#ea580c" stroke-dasharray="5 4" stroke-width="1.6"/>`; const a1 = asinD(Math.min(1, given / mx)); [a1, 180 - a1].forEach(x => { h += `<circle cx="${px(x).toFixed(1)}" cy="${py(given).toFixed(1)}" r="4.2" fill="#fff" stroke="#ea580c" stroke-width="2"/>`; }); }
    h += `<circle cx="${px(ang).toFixed(1)}" cy="${py(.5 * a * b * sinD(ang)).toFixed(1)}" r="5.5" fill="#7c3aed"/>`;
    h += `<text x="${px(0)}" y="${H - 4}" font-size="10" fill="#64748b" text-anchor="middle">0°</text><text x="${px(90)}" y="${H - 4}" font-size="10" fill="#64748b" text-anchor="middle">90°</text><text x="${px(180)}" y="${H - 4}" font-size="10" fill="#64748b" text-anchor="middle">180°</text>`;
    return h + `</svg>`;
  }
  function liveCard3(){
    const R = S.R, t = S.live.t, ang = S.live.ang, a = t.s.T, b = t.s.R, ar = .5 * a * b * sinD(ang), given = S.q.tab === 5 ? R.g.area : null;
    return `<div class="ovCard" style="font-size:${fz()}px"><div class="lvRow"><span class="ovNote">${AV(R, "L")}</span><span class="num cAng">${Math.round(ang)}°</span></div>` +
      `<div class="lvRow"><span class="ovNote">Area = ½${SV(R, "T")}${SV(R, "R")} ${SIN(R, "L")}</span><span class="num cTan">${fx(ar, 1)}</span></div>` + areaGraph(a, b, ang, given) +
      `<div class="ovNote" style="margin-top:.2em">${given != null ? `The orange line is ${vs(given)}: it meets the curve twice.` : "Greatest at 90°; the same for an angle and 180° minus it."}</div></div>`;
  }
  function liveCard5(){
    const R = S.R, a = S.live.a, b = R.g.sR, h = R.h, n = a < h - 1e-9 ? 0 : Math.abs(a - h) < .05 ? 1 : a < b ? 2 : 1, A = R.g.aL;
    const s = b * sinD(A) / a, B1 = s <= 1 ? asinD(s) : null;
    const angs = n === 0 ? "" : n === 2 ? `${AV(R, "R")} ≈ ${fx(B1, 1)}° or ${fx(180 - B1, 1)}°` : `${AV(R, "R")} ≈ ${fx(B1, 1)}°`;
    return `<div class="ovCard caseL" style="font-size:${fz()}px"><div class="lvRow"><span class="ovNote">gate ${SV(R, "L")}</span><span class="num cUnk">${fx(a, 1)}</span></div>` +
      `<div class="lvRow"><span class="ovNote">height ${IV("h")}</span><span class="num cOpp">${fx(h, 2)}</span></div><div class="lvRow"><span class="ovNote">${SV(R, "R")}</span><span class="num">${vs(b)}</span></div>` +
      `<div class="lvRow"><span class="ovNote">triangles</span><span class="num">${["none", "one", "two"][n]}</span></div>${angs ? `<div class="ovNote" style="margin-top:.35em">${angs}</div>` : ""}</div>`;
  }
  /* the live values while dragging */
  function liveInit(){
    const q = S.q, R = S.R;
    if(S.live && S.live.qk === qKey) return;
    if(q.tab === 1){
      const pts = modelPts(R), xs = [pts.L[0], pts.R[0], pts.T[0]], ys = [pts.L[1], pts.R[1], pts.T[1]];
      const w = Math.max(...xs) - Math.min(...xs), hgt = Math.max(...ys) - Math.min(...ys), m = Math.max(w, hgt) * .3;
      const frame = [[Math.min(...xs) - m, Math.min(...ys) - m * .5], [Math.max(...xs) + m, Math.max(...ys) + m * .6]];
      S.live = { qk:qKey, pts:{ L:pts.L.slice(), R:pts.R.slice(), T:pts.T.slice() }, frame, t:triOfPts(pts) };
    } else if(q.tab === 5 && R.kind === "sine") S.live = { qk:qKey, a:R.g.sL };
    else S.live = { qk:qKey, ang:q.tab === 5 ? R.ang1 : R.t.a.L, t:{ a:{}, s:{ R:R.t.s.R, T:R.t.s.T, L:R.t.s.L } } };
  }
  function triOfPts(p){
    const s = { L:dist(p.R, p.T), R:dist(p.L, p.T), T:dist(p.L, p.R) }, a = {};
    ROLES3.forEach(r => { a[r] = angOf(s, r); });
    return { s, a };
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh, on) => out.push({ key, place:KIND_SIDE, html, hh, on:on !== false });
    if(id === "guess"){
      const v = S.vote, c = o => `<button type="button" class="ovChip${v === o.v ? " pick" : ""}" data-act="vote" data-v="${o.v}">${o.h}</button>`;
      top("vote", `<div class="ovRow"><span class="ovAsk">${askText()}</span>${predOpts().map(c).join("")}</div>`);
      return out;
    }
    const st = ST[k];
    if(st.keys){ const pr = id === "other" ? R.keys.concat(R.keys2) : null; side("calc", calcCard(st.keys, HIDE("v:cRes" + (id === "other" ? "2" : ""), id === "other" ? R.cRes2 : R.cRes), id === "other" ? "Straight after the first angle, so Ans holds it" : R.rule === "cosS" ? "On the calculator (√ opens a box: type everything inside it)" : "On the calculator, in degrees (DEG)", pr), G.u * 8); return out; }
    if(id === "drag"){
      liveInit();
      if(q.tab === 1) side("live1", liveCard1(), G.u * 9);
      else if(q.tab === 2) side("live2", liveCard2(), G.u * 8);
      else if(q.tab === 5 && R.kind === "sine") side("live5", liveCard5(), G.u * 8);
      else side("live3", liveCard3(), G.u * 10);
      return out;
    }
    if(q.tab === 1 && (id === "pairs" || id === "third" || id === "ans")) side("pairs", pairsCard(k), G.u * 8);
    if(q.tab === 2 && R.rule === "cosS" && (id === "swing" || id === "proof" || id === "rule")) side("meter", meterCard(), G.u * 7);
    if(q.tab === 2 && R.rule === "cosA" && id === "compare") side("squares", squaresCard(), G.u * 6);
    if(q.tab === 4 && id === "why") side("rules", rulesCard(), G.u * 9);
    if(q.tab === 5 && R.kind === "sine" && id === "height") side("cases", casesCard(), G.u * 8);
    return out;
  }
  /* ---------------- the working's live line ---------------- */
  let qKey = 0;
  const curStep = () => ST[S.step] || {};
  const wake = () => {};
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get AB(){ return AB; },
      get ABC(){ return ABC; },
      get AV(){ return AV; },
      get CASE5(){ return CASE5; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get COS(){ return COS; },
      get COSR(){ return COSR; },
      get CTX4(){ return CTX4; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get FILL(){ return FILL; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get HR(){ return HR; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get IV(){ return IV; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LETTERS(){ return LETTERS; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAME(){ return NAME; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get ROLES(){ return ROLES; },
      get ROLES3(){ return ROLES3; },
      get RULE_NAMES(){ return RULE_NAMES; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SIN(){ return SIN; },
      get SL(){ return SL; },
      get ST(){ return ST; },
      get SV(){ return SV; },
      get TAG(){ return TAG; },
      get TH(){ return TH; },
      get TW(){ return TW; },
      get U2(){ return U2; },
      get UNIT(){ return UNIT; },
      get UNITS(){ return UNITS; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get angAns(){ return angAns; },
      get angAt(){ return angAt; },
      get angKeys(){ return angKeys; },
      get angOf(){ return angOf; },
      get angS(){ return angS; },
      get angText(){ return angText; },
      get angV(){ return angV; },
      get ansBare(){ return ansBare; },
      get ansText(){ return ansText; },
      get ap4(){ return ap4; },
      get arcSp(){ return arcSp; },
      get areaFrom(){ return areaFrom; },
      get areaGraph(){ return areaGraph; },
      get arrowHead(){ return arrowHead; },
      get asinD(){ return asinD; },
      get askText(){ return askText; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byLetter(){ return byLetter; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get caseWords(){ return caseWords; },
      get casesCard(){ return casesCard; },
      get cenOf(){ return cenOf; },
      get clamp(){ return clamp; },
      get cosD(){ return cosD; },
      get ctxAnswer(){ return ctxAnswer; },
      get ctxCheck(){ return ctxCheck; },
      get declutter(){ return declutter; },
      get deg(){ return deg; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get fitTo(){ return fitTo; },
      get foot(){ return foot; },
      get frame(){ return frame; },
      get frame23(){ return frame23; },
      get fromAngle(){ return fromAngle; },
      get fromSides(){ return fromSides; },
      get fx(){ return fx; },
      get fz(){ return fz; },
      get heightSp(){ return heightSp; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get isA_(){ return isA_; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isS_(){ return isS_; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get knownWords(){ return knownWords; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenAns(){ return lenAns; },
      get lerp(){ return lerp; },
      get lerpP(){ return lerpP; },
      get lettersFor(){ return lettersFor; },
      get listAnd(){ return listAnd; },
      get liveCard1(){ return liveCard1; },
      get liveCard2(){ return liveCard2; },
      get liveCard3(){ return liveCard3; },
      get liveCard5(){ return liveCard5; },
      get liveInit(){ return liveInit; },
      get lo(){ return lo; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ3(){ return makeQ3; },
      get makeQ4(){ return makeQ4; },
      get makeQ5(){ return makeQ5; },
      get meterCard(){ return meterCard; },
      get mid(){ return mid; },
      get modelPts(){ return modelPts; },
      get nearestMin(){ return nearestMin; },
      get nice(){ return nice; },
      get niceIn(){ return niceIn; },
      get noObtuse(){ return noObtuse; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get obstacles(){ return obstacles; },
      get okAngles(){ return okAngles; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get oneTri(){ return oneTri; },
      get orientInv(){ return orientInv; },
      get otherRole(){ return otherRole; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get pairsCard(){ return pairsCard; },
      get pick(){ return pick; },
      get placeTri(){ return placeTri; },
      get planSolve(){ return planSolve; },
      get predOpts(){ return predOpts; },
      get ptLab(){ return ptLab; },
      get qSig(){ return qSig; },
      get r1v(){ return r1v; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get ratioFor(){ return ratioFor; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderMore(){ return renderMore; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resAt(){ return resAt; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get roundA(){ return roundA; },
      get roundAng(){ return roundAng; },
      get rulSp(){ return rulSp; },
      get ruleKey(){ return ruleKey; },
      get ruleWhy(){ return ruleWhy; },
      get rulesCard(){ return rulesCard; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc23(){ return sc23; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sc5(){ return sc5; },
      get sc5a(){ return sc5a; },
      get sc5s(){ return sc5s; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get sideS(){ return sideS; },
      get sideText(){ return sideText; },
      get sinD(){ return sinD; },
      get sinW(){ return sinW; },
      get solveArea(){ return solveArea; },
      get solveCos(){ return solveCos; },
      get solveSine(){ return solveSine; },
      get solveTri(){ return solveTri; },
      get squaresCard(){ return squaresCard; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get steps5a(){ return steps5a; },
      get sub2(){ return sub2; },
      get tanD(){ return tanD; },
      get tbS(){ return tbS; },
      get tipOf(){ return tipOf; },
      get toDMS(){ return toDMS; },
      get triBody(){ return triBody; },
      get triLabels(){ return triLabels; },
      get triOfPts(){ return triOfPts; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uniqOpts(){ return uniqOpts; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wantWords(){ return wantWords; },
      get wrongWhy(){ return wrongWhy; }
  };
})(HOOK);

/* =====================================================================
   PICTURES (tools/trig-d-quiz/pics.js), drawn in px for the card, in the
   series' colours (across, cos and x blue; up, sin and y orange; tan
   green; the angle purple; what we want pink; the related angle teal):
   PD.circle  the unit circle with the stick at θ and the point P, its
              coordinates printed (or one of them asked for)
   PD.graph   y = sin x, cos x or tan x from 0° to 360° on a grid, with
              points marked and a level line
   PD.incl    a line through the origin at θ to the x-axis (m = tan θ)
   PD.half    the special triangles: half a square, half an equilateral
              triangle, with the sides as the question gives them
   PD.pick    the unit circle with a point at every multiple of 30° and
              45°: click every solution (the equations at Sweet and Mild)
   ===================================================================== */
const PD = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e6eefb", axis:"#475569", sin:"#ea580c", sinD:"#c2410c",
    cos:"#2563eb", cosD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", ang:"#7c3aed", unk:"#db2777", rel:"#0e7490", ok:"#16a34a", bad:"#dc2626" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const R2 = Math.PI / 180, cs = a => Math.cos(a * R2), sn = a => Math.sin(a * R2);
  const MF = `var(--mathFont, 'Cambria Math', Cambria, 'STIX Two Math', serif)`;
  /* a label: italic letters in ‹…›, a halo so lines don't cut it */
  /* a label with a square root in it (√3, −√3/2, 1/√2): the font's √ sits high and has no bar,
     so the root is drawn: a tick and a bar over the number, the rest of the label set around it */
  const cw = (t, fs) => [...t.replace(/[‹›]/g, "")].reduce((n, ch) => n + fs * (/[0-9]/.test(ch) ? .56 : /[\/]/.test(ch) ? .42 : ch === " " ? .3 : /[−=+]/.test(ch) ? .72 : .55), 0);
  function radTxt(x, y, s, o){
    const fs = o.fs || 15, c = o.c || COL.ink, w = o.w || 650, parts = [], re = /√(\d+)/g;
    let m, last = 0;
    while((m = re.exec(s))){ if(m.index > last) parts.push({ t:s.slice(last, m.index) }); parts.push({ r:m[1] }); last = re.lastIndex; }
    if(last < s.length) parts.push({ t:s.slice(last) });
    const tick = fs * .5, wid = parts.map(p => p.r ? tick + cw(p.r, fs) + fs * .06 : cw(p.t, fs)), total = wid.reduce((a, b) => a + b, 0);
    let x0 = o.a === "start" ? x : o.a === "end" ? x - total : x - total / 2;
    const yb = y + fs * .35, yt = yb - fs * .86;
    let h = "";
    parts.forEach((p, i) => {
      if(p.r){
        const xs = x0, xe = x0 + wid[i];
        const d = `M${f1(xs)} ${f1(yb - fs * .36)} L${f1(xs + fs * .11)} ${f1(yb - fs * .43)} L${f1(xs + fs * .26)} ${f1(yb + fs * .04)} L${f1(xs + tick - fs * .04)} ${f1(yt)} L${f1(xe)} ${f1(yt)}`;
        h += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(fs * .32)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<text x="${f1(xs + tick)}" y="${f1(yb)}" font-size="${fs}" font-weight="${w}" text-anchor="start" fill="${c}" font-family="${MF}" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${esc(p.r)}</text>`;
      } else if(p.t.trim()) h += `<text x="${f1(x0)}" y="${f1(yb)}" font-size="${fs}" font-weight="${w}" text-anchor="start" fill="${c}" font-family="${MF}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke" xml:space="preserve">${esc(p.t).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`)}</text>`;
      x0 += wid[i];
    });
    return h;
  }
  function txt(x, y, s, o){
    o = o || {};
    if(/√\d/.test(String(s)) && !o.ui) return radTxt(x, y, String(s), o);
    const fs = o.fs || 15, c = o.c || COL.ink, w = o.w || 650, fam = o.ui ? "" : ` font-family="${MF}"`;
    const body = esc(s).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`).replace(/\^\{([^}]*)\}/g, `<tspan dy="-.45em" font-size=".7em">$1</tspan><tspan dy=".45em"> </tspan>`);
    return `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${fs}" font-weight="${w}" text-anchor="${o.a || "middle"}" fill="${c}"${fam} stroke="#fff" stroke-width="${o.halo === false ? 0 : 4}" stroke-linejoin="round" paint-order="stroke">${body}</text>`;
  }
  const ln = (a, b, c, w, dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w || 2}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`;
  const PA = (C, r, a) => [C[0] + r * cs(a), C[1] - r * sn(a)];
  function arcPath(C, r, a0, a1){
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 4)), pts = [];
    for(let i = 0; i <= n; i++){ const p = PA(C, r, a0 + (a1 - a0) * i / n); pts.push(f1(p[0]) + "," + f1(p[1])); }
    return pts.join(" ");
  }
  /* the axes and the circle: W×W, the circle's radius r */
  function frame(W, o){
    o = o || {};
    const C = [W / 2, W / 2], r = W * (o.rf || .34);
    let h = ln([C[0] - r * 1.32, C[1]], [C[0] + r * 1.32, C[1]], COL.axis, 1.6) + ln([C[0], C[1] + r * 1.32], [C[0], C[1] - r * 1.32], COL.axis, 1.6);
    h += txt(C[0] + r * 1.38, C[1], "‹x›", { fs:15, c:COL.axis, a:"start" }) + txt(C[0] + 6, C[1] - r * 1.38, "‹y›", { fs:15, c:COL.axis, a:"start" });
    h += `<circle cx="${f1(C[0])}" cy="${f1(C[1])}" r="${f1(r)}" fill="none" stroke="${COL.ink}" stroke-width="2"/>`;
    if(o.ticks !== false){
      h += txt(C[0] + r + 4, C[1] + 11, "1", { fs:12, c:COL.muted, a:"start", ui:true }) + txt(C[0] - r - 4, C[1] + 11, "−1", { fs:12, c:COL.muted, a:"end", ui:true })
        + txt(C[0] + 5, C[1] - r - 9, "1", { fs:12, c:COL.muted, a:"start", ui:true }) + txt(C[0] + 5, C[1] + r + 11, "−1", { fs:12, c:COL.muted, a:"start", ui:true });
    }
    if(o.quads) [[1, 45], [2, 135], [3, 225], [4, 315]].forEach(([q, a]) => { const p = PA(C, r * .72, a); h += txt(p[0], p[1], ["", "1st", "2nd", "3rd", "4th"][q], { fs:12, c:COL.soft, ui:true, w:800 }); });
    return { C, r, h };
  }
  /* ---------------- the unit circle with P ----------------
     o: { th (degrees, any; drawn from 0 with its turns), W, px, py (the coordinates as printed: strings, "?" for asked),
          arc (true: the angle's arc, with its label lab), lab, drop (a dashed line down to the x-axis), quads, aria } */
  function circle(o){
    const W = o.W || 300, F = frame(W, o), C = F.C, r = F.r, th = o.th;
    let h = `<svg class="pdPic pdCircle" viewBox="0 0 ${W} ${W}" role="img" aria-label="${esc(o.aria || "The unit circle")}">` + F.h;
    const P = PA(C, r, th);
    if(o.arc !== false){
      const turns = Math.abs(th) > 360, n = Math.max(12, Math.ceil(Math.abs(th) / 5)), pts = [], r0 = r * .2;
      for(let i = 0; i <= n; i++){ const t = th * i / n, rr = r0 + (turns ? r * .1 * Math.abs(t) / 360 : 0); const p = PA(C, rr, t); pts.push(f1(p[0]) + "," + f1(p[1])); }
      h += `<polyline points="${pts.join(" ")}" fill="none" stroke="${COL.ang}" stroke-width="2.2"/>`;
      const last = PA(C, r0 + (turns ? r * .1 * Math.abs(th) / 360 : 0), th), prev = PA(C, r0 + (turns ? r * .1 * Math.abs(th * .97) / 360 : 0), th * .97);
      const d = [last[0] - prev[0], last[1] - prev[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L], nn = [-u[1], u[0]];
      h += `<path d="M${f1(last[0])} ${f1(last[1])} L${f1(last[0] - u[0] * 8 + nn[0] * 4)} ${f1(last[1] - u[1] * 8 + nn[1] * 4)} L${f1(last[0] - u[0] * 8 - nn[0] * 4)} ${f1(last[1] - u[1] * 8 - nn[1] * 4)} Z" fill="${COL.ang}"/>`;
      if(o.lab){ const mid = th / 2, lp = PA(C, r * .2 + 22, Math.abs(th) > 300 ? th * .25 : mid); h += txt(lp[0], lp[1], o.lab, { fs:14, c:COL.ang }); }
    }
    if(o.drop){ h += ln(P, [P[0], C[1]], COL.sin, 2.2, "5 4") + ln(C, [P[0], C[1]], COL.cos, 3); }
    h += ln(C, P, COL.ink, 3) + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="5" fill="${COL.ink}"/>`;
    /* P's label: outside the circle, along the stick */
    const lp = PA(C, r + 26, th), right = cs(th) > .25, left = cs(th) < -.25;
    const lab = o.px != null ? `P(${o.px}, ${o.py})` : "P";
    h += txt(lp[0] + (right ? -6 : left ? 6 : 0), lp[1] + (sn(th) < -.5 ? 6 : sn(th) > .5 ? -6 : 0), lab, { fs:15, a:right ? "start" : left ? "end" : "middle", c:COL.ink });
    return h + `</svg>`;
  }
  /* ---------------- a graph: y = f(x), 0° to 360° ----------------
     o: { f, W, H, pts:[{ a, v?, lab, c, drop }], k (a level line), kLab, aria, both (sin and cos together) } */
  function graph(o){
    const W = o.W || 440, H = o.H || 250, f = o.f, tan = f === "tan";
    const lo = tan ? -3.2 : -1.2, hi = tan ? 3.2 : 1.2, L = 40, Rm = 18, T = 16, B = 26;
    const X = a => L + (W - L - Rm) * a / 360, Y = v => T + (H - T - B) * (hi - v) / (hi - lo);
    let h = `<svg class="pdPic pdGraph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A graph")}">`;
    for(let a = 0; a <= 360; a += 30) h += ln([X(a), Y(hi)], [X(a), Y(lo)], a % 90 ? "#eef2f7" : COL.grid, a % 90 ? 1 : 1.4);
    const ys = tan ? [-3, -2, -1, 1, 2, 3] : [-1, -.5, .5, 1];
    ys.forEach(v => { h += ln([X(0), Y(v)], [X(360), Y(v)], COL.grid, 1.1); });
    h += ln([X(0), Y(0)], [X(360) + 8, Y(0)], COL.axis, 1.6) + ln([X(0), Y(hi)], [X(0), Y(lo)], COL.axis, 1.6);
    /* the axis numbers go on after the curves, on a white halo, so a curve never runs through one */
    let labs = "";
    for(let a = 90; a <= 360; a += 90) labs += txt(X(a) + (a === 360 ? -4 : 0), Y(0) + 13, a + "°", { fs:11.5, c:COL.muted, ui:true, w:700 });
    if(o.fine) for(let a = 30; a < 360; a += 30) if(a % 90) labs += txt(X(a), Y(0) + 13, a + "°", { fs:10, c:COL.soft, ui:true, w:600 });
    ys.forEach(v => { h += txt(X(0) - 5, Y(v), (v < 0 ? "−" : "") + Math.abs(v), { fs:11, c:COL.muted, a:"end", ui:true, w:700 }); });
    h += txt(X(360) + 10, Y(0) - 10, "‹x›", { fs:14, c:COL.axis, a:"start" });
    const curve = (g, c) => {
      if(g === "tan"){
        let out = "";
        [[0, 90], [90, 270], [270, 360]].forEach(([a0, a1]) => {
          const pts = [];
          for(let a = a0; a <= a1; a += 1){ if(Math.abs(cs(a)) < .02) continue; const v = sn(a) / cs(a); if(v < lo - .5 || v > hi + .5) continue; pts.push(f1(X(a)) + "," + f1(Y(Math.max(lo, Math.min(hi, v))))); }
          if(pts.length > 1) out += `<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`;
        });
        [90, 270].forEach(a => { out += ln([X(a), Y(hi)], [X(a), Y(lo)], COL.soft, 1.4, "5 5"); });
        return out;
      }
      const pts = []; for(let a = 0; a <= 360; a += 2) pts.push(f1(X(a)) + "," + f1(Y(g === "sin" ? sn(a) : cs(a))));
      return `<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>`;
    };
    if(o.both){ h += curve("sin", COL.sin) + curve("cos", COL.cos); h += txt(X(95), Y(1) - 10, "‹y› = sin ‹x›", { fs:13, c:COL.sinD, a:"start" }) + txt(X(8), Y(1) - 10, "‹y› = cos ‹x›", { fs:13, c:COL.cosD, a:"start" }); }
    else { h += curve(f, COL[f]); const la = f === "sin" ? 100 : f === "cos" ? 200 : 20, lv = f === "tan" ? 2.4 : f === "sin" ? 1.05 : -1.05;
      h += txt(X(la), Y(lv) - (f === "cos" ? -14 : 8), `‹y› = ${f} ‹x›`, { fs:13, c:COL[f + "D"], a:"start" }); }
    h += labs;
    if(o.k != null){ const yk = Math.max(lo, Math.min(hi, o.k)); h += ln([X(0), Y(yk)], [X(360), Y(yk)], COL.unk, 2, "7 5"); if(o.kLab !== false) h += txt(X(360), Y(yk) + (yk >= 0 ? -10 : 14), o.kLab || `‹y› = ${o.k}`, { fs:13, c:COL.unk, a:"end" }); }
    (o.pts || []).forEach(p => {
      const v = p.v != null ? p.v : f === "sin" ? sn(p.a) : f === "cos" ? cs(p.a) : sn(p.a) / cs(p.a), c = p.c || COL.ang;
      if(p.drop !== false) h += ln([X(p.a), Y(v)], [X(p.a), Y(0)], c, 1.6, "4 4");
      h += `<circle cx="${f1(X(p.a))}" cy="${f1(Y(v))}" r="5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
      if(p.lab) h += txt(X(p.a) + (p.dx || 0), Y(v) + (v >= 0 ? -14 : 16) + (p.dy || 0), p.lab, { fs:13, c });
    });
    return h + `</svg>`;
  }
  /* ---------------- a line through the origin at θ to the x-axis ----------------
     o: { th (0–180, not 90), W, H, lab (θ's label), mLab (the line's label), aria } */
  function incl(o){
    const W = o.W || 340, H = o.H || 240, C = [W / 2, H * .62], s = Math.min(W, H) * .2, th = o.th;
    let h = `<svg class="pdPic pdIncl" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A line")}">`;
    for(let i = -6; i <= 6; i++){ const x = C[0] + i * s * .5; if(x > 4 && x < W - 4) h += ln([x, 6], [x, H - 6], "#eef2f7", 1); }
    for(let i = -6; i <= 6; i++){ const y = C[1] + i * s * .5; if(y > 4 && y < H - 4) h += ln([6, y], [W - 6, y], "#eef2f7", 1); }
    h += ln([10, C[1]], [W - 10, C[1]], COL.axis, 1.6) + ln([C[0], H - 8], [C[0], 8], COL.axis, 1.6);
    h += txt(W - 12, C[1] - 12, "‹x›", { fs:14, c:COL.axis, a:"end" }) + txt(C[0] + 8, 14, "‹y›", { fs:14, c:COL.axis, a:"start" });
    /* the line, long enough to leave the picture */
    const L = Math.hypot(W, H), p1 = [C[0] + L * cs(th), C[1] - L * sn(th)], p2 = [C[0] - L * cs(th), C[1] + L * sn(th)];
    h += `<clipPath id="pdIc"><rect x="6" y="6" width="${W - 12}" height="${H - 12}"/></clipPath><g clip-path="url(#pdIc)">` + ln(p2, p1, COL.tan, 3) + `</g>`;
    /* the angle from the positive x-axis, anticlockwise */
    const r = s * .55;
    h += `<polyline points="${arcPath(C, r, 0, th)}" fill="none" stroke="${COL.ang}" stroke-width="2.2"/>`;
    const lp = PA(C, r + 16, th / 2);
    h += txt(lp[0], lp[1], o.lab || "θ", { fs:15, c:COL.ang });
    if(o.mLab){ const mp = PA(C, Math.min(W, H) * .42, th); h += txt(mp[0] + (cs(th) >= 0 ? 10 : -10), mp[1] - 8, o.mLab, { fs:14, c:COL.tanD, a:cs(th) >= 0 ? "start" : "end" }); }
    return h + `</svg>`;
  }
  /* ---------------- the special triangles ----------------
     o: { tri:"45" | "30", W, H, sides:{ a (bottom), b (upright), h (hypotenuse) } as printed ("?" for asked, "" for none),
          ang:{ bl, top } (angle labels at the bottom left and the top), aria } */
  function half(o){
    const s = o.sides || {}, an = o.ang || {};
    const base = 1, up = o.tri === "45" ? 1 : Math.sqrt(3), wide = o.whole && o.tri !== "45" ? 2 : 1;
    /* the picture is as big as the triangle (and its whole, when drawn) needs, plus room for the labels */
    const k = o.tri === "45" ? 150 : 110, H = up * k + 58 + (o.whole && o.tri === "45" ? 0 : 0), W = wide * base * k + 120;
    const x0 = 66, y0 = H - 30;
    const A = [x0, y0], Bp = [x0 + base * k, y0], T = [x0 + base * k, y0 - up * k];
    let h = `<svg class="pdPic pdHalf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A right triangle")}">`;
    if(o.whole){
      /* the whole square or equilateral triangle, faint, behind the half */
      const other = o.tri === "45" ? [x0, y0 - up * k] : [x0 + 2 * base * k, y0];
      h += `<polygon points="${[A, other, T].map(p => p.map(f1).join(",")).join(" ")}" fill="#f8fafc" stroke="${COL.faint}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      if(o.tri === "45") h += `<polygon points="${[A, Bp, T, other].map(p => p.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.faint}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    }
    h += `<polygon points="${[A, Bp, T].map(p => p.map(f1).join(",")).join(" ")}" fill="rgba(148,163,184,.12)" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    h += `<polyline points="${[[Bp[0] - 13, Bp[1]], [Bp[0] - 13, Bp[1] - 13], [Bp[0], Bp[1] - 13]].map(p => p.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.6"/>`;
    const sl = (p, q, t, nx, ny, c) => { if(!t) return ""; const m = [(p[0] + q[0]) / 2 + nx, (p[1] + q[1]) / 2 + ny]; return txt(m[0], m[1], t, { fs:16, c:t === "?" ? COL.unk : (c || COL.ink), a:nx > 3 ? "start" : nx < -3 ? "end" : "middle" }); };
    h += sl(A, Bp, s.a, 0, 18) + sl(Bp, T, s.b, 10, 0) + sl(A, T, s.h, -12, -10);
    if(an.bl){ h += `<polyline points="${arcPath(A, 30, 0, o.tri === "45" ? 45 : 60)}" fill="none" stroke="${COL.ang}" stroke-width="2"/>`; const lp = PA(A, 46, o.tri === "45" ? 22 : 30); h += txt(lp[0], lp[1], an.bl, { fs:14, c:COL.ang }); }
    if(an.top){ const a0 = 270, a1 = o.tri === "45" ? 225 : 240; h += `<polyline points="${arcPath(T, 26, a1, a0)}" fill="none" stroke="${COL.ang}" stroke-width="2"/>`; const lp = PA(T, 42, (a0 + a1) / 2); h += txt(lp[0], lp[1], an.top, { fs:14, c:COL.ang }); }
    return h + `</svg>`;
  }
  /* ---------------- click every solution ----------------
     o: { W, f, k (the value; drawn as a line when line is true), kLab, line, sel:[angles] (chosen), marks:{ angle:"ok"|"bad"|"miss" }, labels ("all" | "sel"),
          locked } */
  const PICK = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  function pick(o){
    const W = o.W || 340, F = frame(W, { rf:.35, ticks:true }), C = F.C, r = F.r, sel = new Set(o.sel || []), marks = o.marks || {};
    let h = `<svg class="pdPic pdPick" viewBox="0 0 ${W} ${W}" role="group" aria-label="${esc(o.aria || "The unit circle: click every solution")}">` + F.h;
    if(o.line){
      const ext = 1.3, c = COL.unk;
      if(o.f === "sin"){ const y = C[1] - o.k * r; h += ln([C[0] - r * ext, y], [C[0] + r * ext, y], c, 2.2, "8 5") + txt(C[0] + r * ext, y + (o.k > .8 ? 14 : -11), o.kLab || `‹y› = ${o.k}`, { fs:13, c, a:"end" }); }
      else if(o.f === "cos"){ const x = C[0] + o.k * r; h += ln([x, C[1] + r * ext], [x, C[1] - r * ext], c, 2.2, "8 5") + txt(x + 6, C[1] - r * ext + 4, o.kLab || `‹x› = ${o.k}`, { fs:13, c, a:"start" }); }
      else { const t = Math.atan(o.k) / R2, p1 = PA(C, r * ext, t), p2 = PA(C, r * ext, t + 180); h += ln(p2, p1, c, 2.2, "8 5") + txt(p1[0] - 6, p1[1] + (t > 0 ? -8 : 14), o.kLab || `slope ${o.k}`, { fs:13, c, a:"end" }); }
    }
    PICK.forEach(a => {
      const P = PA(C, r, a), on = sel.has(a), m = marks[a];
      const fill = m === "ok" ? COL.ok : m === "bad" ? COL.bad : on ? COL.ang : "#fff", stroke = m === "miss" ? COL.ok : m === "bad" ? COL.bad : on ? COL.ang : COL.soft;
      const showLab = o.labels === "all" || on || m;
      const lp = PA(C, r + 20, a);
      h += `<g class="pkA${o.locked ? " locked" : ""}" data-a="${a}" role="button" tabindex="${o.locked ? -1 : 0}" aria-pressed="${on}" aria-label="${a} degrees">`
        + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="16" fill="transparent"/>`
        + `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${on || m ? 7.5 : 6}" fill="${fill}" stroke="${stroke}" stroke-width="${m === "miss" ? 2.6 : 2}"${m === "miss" ? ` stroke-dasharray="3 2.4"` : ""}/>`
        + (showLab ? txt(lp[0], lp[1], a + "°", { fs:12.5, c:m === "bad" ? COL.bad : m === "ok" || m === "miss" ? COL.tanD : on ? COL.ang : COL.muted, ui:true, w:on || m ? 850 : 700 }) : "")
        + `</g>`;
    });
    return h + `</svg>`;
  }
  return { circle, graph, incl, half, pick, PICK, COL };
})();

const O = ENG.ort, AT = ENG.any;
const { exact, exVal, exSame, exOf, solveT, related, quadrant, isSpecial, inQuad, QUADS, QW, mod360, deg, vs, fx, calcShow, numKeys, sinD, cosD, tanD, asinD, acosD, atanD, FN, isInt, EXV, STEPS4, T4EX, CARDS } = O;
const FNS = ["sin", "cos", "tan"];
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const D = a => `${a < 0 ? MINUS + Math.abs(a) : a}°`;
/* maths as HTML: θ and x in italics, a fraction, a root (drawn: a tick and a bar) */
const IL = s => `<i class="mv">${s}</i>`;
const TH = IL("θ");
const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const RT = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const FC = { sin:"cOpp", cos:"cAdj", tan:"cTan" };
const FW = f => `<span class="${FC[f]}">${f}</span>`;
/* f θ written out: sin 150°, cos(−30°) */
const FA = (f, a) => `${FW(f)} ${a < 0 ? `(${D(a)})` : D(a)}`;
/* the quiz shows 1/√2 and 1/√3 (as the flip cards and the tool by default); √2/2 and √3/3 are accepted as the same number */
function exHQ(e){
  if(!e) return "?";
  if(e.k === "und") return `<span class="und">undefined</span>`;
  const b = { "0":"0", h:FR("1", "2"), r2:FR("1", RT("2")), r3h:FR(RT("3"), "2"), "1":"1", ir3:FR("1", RT("3")), r3:RT("3") }[e.k];
  return (e.sg < 0 ? MINUS : "") + b;
}
/* the same as plain words, for the model's step words (hideNums) and the screen reader */
const exTxt = e => !e ? "?" : e.k === "und" ? "undefined" : (e.sg < 0 ? "−" : "") + { "0":"0", h:"1/2", r2:"1/√2", r3h:"√3/2", "1":"1", ir3:"1/√3", r3:"√3" }[e.k];
const QWORD = q => ["on an axis", "the first quadrant", "the second quadrant", "the third quadrant", "the fourth quadrant"][q];
const listAnd = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "");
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
/* a list of angles: "30, 150", "30° and 150°", "θ = 30°, 150°", "30 150" */
function readAngles(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/θ|x\s*=|=|°|deg(rees)?/gi, " ").replace(/\b(and|or)\b/gi, ",").replace(/[;]/g, ",");
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1").trim();
  if(!s) return { err:"empty" };
  const parts = s.split(/[,\s]+/).filter(Boolean), list = [];
  let dpMax = 0;
  for(const p of parts){
    if(!/^-?(\d+\.?\d*|\.\d+)$/.test(p)) return { err:"angs" };
    list.push(parseFloat(p.startsWith(".") ? "0" + p : p)); dpMax = Math.max(dpMax, dpOfStr(p));
  }
  return { list, dpMax };
}

/* =====================================================================
   READING A TYPED EXACT VALUE (the Surds family's way). The maths box
   gives text like "√(3)" (a root is √ then its digits in brackets); √3
   and r3 are read too. A term is a product of whole numbers and roots.
   The value is worked out exactly enough to compare (to 1e-9), and the
   way it is written is kept for the nudges: a decimal, a root that
   simplifies (√12), a fraction that simplifies (2/4), a whole number
   under a root (√4).
   ===================================================================== */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const isSquare = n => n >= 0 && Number.isInteger(Math.sqrt(n));
function sqPart(n){ let k = 1, m = n; for(let p = 2; p * p <= m; p++){ while(m % (p * p) === 0){ m /= p * p; k *= p; } } return { k, m }; }
const EX_MSG = { read:"Use numbers, √ and a minus sign, like √3 or 1 over √2.", sign:"There's a sign with nothing after it.", root:"A √ needs a number under it.", zero:"The bottom can't be 0.", bot:"Write the bottom as one number (or one root), like 2 or √3." };
function tokens(text){
  const s = String(text == null ? "" : text).replace(CLEAN_MINUS, "-").replace(/[*·x]/gi, "×").replace(/sqrt/gi, "√").replace(/\s+/g, "");
  const out = []; let i = 0;
  while(i < s.length){
    const ch = s[i];
    if(/[0-9]/.test(ch)){ let n = ""; while(i < s.length && /[0-9]/.test(s[i])) n += s[i++]; out.push({ k:"n", v:+n }); continue; }
    if(ch === "√" || ch === "r" || ch === "R"){
      i++; let n = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); n = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; if(!/^[0-9]*$/.test(n)) return { err:"read" }; }
      else while(i < s.length && /[0-9]/.test(s[i])) n += s[i++];
      if(n === "") return { err:"root" };
      out.push({ k:"r", v:+n }); continue;
    }
    if(ch === "+" || ch === "-" || ch === "×"){ out.push({ k:ch }); i++; continue; }
    return { err:"read" };
  }
  return { toks:out };
}
/* a sum of terms: [{ s, c, r, nn (numbers multiplied), nr (roots multiplied) }] */
function readSum(text){
  const T = tokens(text); if(T.err) return T;
  const toks = T.toks; if(!toks.length) return { err:"empty" };
  const terms = []; let i = 0, sign = 1, first = true;
  while(i < toks.length){
    if(toks[i].k === "+" || toks[i].k === "-"){
      sign = toks[i].k === "-" ? -1 : 1; i++;
      if(i >= toks.length || toks[i].k === "+" || toks[i].k === "-") return { err:"sign" };
    } else if(!first) return { err:"read" };
    let c = 1, r = 1, nn = 0, nr = 0, any = false;
    while(i < toks.length && (toks[i].k === "n" || toks[i].k === "r" || toks[i].k === "×")){
      const tk = toks[i];
      if(tk.k === "×"){ if(!any || i + 1 >= toks.length || (toks[i + 1].k !== "n" && toks[i + 1].k !== "r")) return { err:"read" }; i++; continue; }
      if(tk.k === "n"){ if(nn && toks[i - 1] && toks[i - 1].k === "n") return { err:"read" }; c *= tk.v; nn++; }
      else { r *= tk.v; nr++; }
      any = true; i++;
    }
    if(!any) return { err:"read" };
    terms.push({ s:sign, c, r, nn, nr });
    sign = 1; first = false;
  }
  return { terms };
}
const termX = t => t.s * t.c * Math.sqrt(t.r);
/* the whole answer: the top and (maybe) the bottom; und: the "undefined" key */
function readExact(top, bot, und){
  if(und) return { und:true };
  let T = String(top == null ? "" : top), B = String(bot == null ? "" : bot);
  if(empty(B) && T.includes("/")){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"empty" };
  /* a decimal: worked out so the nudge can say so */
  if(/\d?\.\d/.test(T + B)){
    const t = readNum(T.replace(/√\(?(\d+)\)?/g, (m, n) => String(Math.sqrt(+n)))), b = empty(B) ? { x:1 } : readNum(B.replace(/√\(?(\d+)\)?/g, (m, n) => String(Math.sqrt(+n))));
    if(t.err || b.err || !b.x) return { err:"read" };
    return { dec:true, x:t.x / b.x };
  }
  const A = readSum(T); if(A.err) return A;
  let x = A.terms.reduce((s, t) => s + termX(t), 0), bt = null;
  if(!empty(B)){
    const Bs = readSum(B); if(Bs.err) return Bs.err === "empty" ? { err:"read" } : Bs;
    if(Bs.terms.length !== 1) return { err:"bot" };
    bt = Bs.terms[0];
    if(bt.c === 0 || bt.r === 0) return { err:"zero" };
    x /= termX(bt);
  }
  const ts = A.terms.concat(bt ? [bt] : []);
  const info = {
    unsimp:ts.filter(t => t.r > 1 && !isSquare(t.r) && sqPart(t.r).k > 1).map(t => t.r),
    wholeRoot:ts.filter(t => t.r > 1 && isSquare(t.r)).map(t => t.r),
    prod:ts.some(t => t.nn > 1 || t.nr > 1),
    terms:A.terms.length
  };
  /* a fraction that simplifies: a whole number divides every coefficient, top and bottom */
  if(bt && A.terms.length === 1 && !info.unsimp.length && !info.prod){
    const g = gcd(A.terms[0].c, bt.c); info.fracSimp = g > 1 ? g : 0;
    /* √3/√3, 2√2/√2 … the same root top and bottom */
    if(A.terms[0].r > 1 && A.terms[0].r === bt.r) info.sameRoot = true;
  }
  return { x, info };
}

/* =====================================================================
   THE MATHS BOX — an equation editor for a root, like the one in Google
   Docs (copied from the Surds quizzes): √ (or r) starts a square root,
   the digits go under it, → (or any sign) comes back out. s.vals holds
   it as text ("√(3)"), which readExact reads. A transparent <input> on
   top of the box takes the keys (and the phone's keyboard); the box
   draws the maths.
   ===================================================================== */
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0, gid = 0;
  while(i < s.length){
    const ch = s[i];
    if(ch === "√"){
      i++; gid++; let run = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; }
      else while(i < s.length && /[0-9]/.test(s[i])) run += s[i++];
      [...run].forEach(c => out.push({ c, g:gid }));
      continue;
    }
    if(/\s/.test(ch)){ i++; continue; }
    out.push({ c:ch === "−" ? "-" : ch, g:0 }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].g){ const g = seq[i].g; let run = ""; while(i < seq.length && seq[i].g === g) run += seq[i++].c; t += "√(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
function meChar(ch, i){
  const c = ch.c;
  if(c === "-") return `<span class="mc op" data-i="${i}">−</span>`;
  if(c === "+") return `<span class="mc op" data-i="${i}">+</span>`;
  if(c === "×" || c === "*") return `<span class="mc op" data-i="${i}">×</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
function meView(seq, pos, g, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyRoot = caret && g && !seq.some(ch => ch.g === g);
  const radOpen = `<span class="rad meR">${RSV}<span class="rx">`, radEnd = `</span></span>`;
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && emptyRoot) h += `<span class="rad meR emp">${RSV}<span class="rx">${C}</span></span>`;
    else if(i === pos && !g) h += C;
    if(i === seq.length) break;
    if(seq[i].g){
      const rg = seq[i].g; let run = radOpen;
      while(i < seq.length && seq[i].g === rg){ if(i === pos && g === rg) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && g === rg) run += C;
      h += run + radEnd;
      if(i === seq.length){ if(i === pos && !g) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, g:0, all:false };
  st.pos = st.seq.length;
  let gMax = st.seq.reduce((a, c) => Math.max(a, c.g), 0);
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.g, focused());
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length && !(focused() && st.g));
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    if(s.und){ s.und = false; const u = $("qCard").querySelector("[data-und]"); if(u) u.classList.remove("on"); $("qCard").querySelectorAll(".exsIn").forEach(x => x.classList.remove("isUnd")); }
    box.classList.remove("right", "wrong");
    draw();
  }
  const inRun = i => !!(st.g && st.seq[i] && st.seq[i].g === st.g);
  const toRunEnd = () => { while(inRun(st.pos)) st.pos++; };
  function clearAll(){ st.seq = []; st.pos = 0; st.g = 0; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "√" || c === "r" || c === "R" || c === "s" || c === "S" || c === "\\"){
      if(st.g) toRunEnd();
      st.g = ++gMax; return;
    }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "*" || c === "·" || c === "x" || c === "X") c = "×";
    if(!/[0-9+\-×\/.]/.test(c)) return;
    if(st.g && !/[0-9]/.test(c)){ toRunEnd(); st.g = 0; }
    st.seq.splice(st.pos, 0, { c, g:st.g }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.g && !(st.seq[st.pos - 1] && st.seq[st.pos - 1].g === st.g)){ st.g = 0; return; }
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
  }
  function del(){
    if(st.all){ clearAll(); return; }
    if(st.pos >= st.seq.length) return;
    st.seq.splice(st.pos, 1);
  }
  function move(d){
    st.all = false;
    if(d > 0){
      if(st.pos >= st.seq.length){ st.g = 0; return; }
      const nx = st.seq[st.pos];
      if(nx.g === st.g){ st.pos++; return; }
      if(st.g){ st.g = 0; return; }
      st.g = nx.g; return;
    }
    if(st.pos <= 0){ st.g = 0; return; }
    const pv = st.seq[st.pos - 1];
    if(pv.g === st.g){ st.pos--; return; }
    if(st.g){ st.g = 0; return; }
    st.g = pv.g;
  }
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); }, clear:() => { clearAll(); s.vals[v] = ""; draw(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, 0, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowDown:() => { if(st.g){ toRunEnd(); st.g = 0; } }, ArrowUp:() => {},
      Home:() => { st.pos = 0; st.g = 0; st.all = false; }, End:() => { st.pos = st.seq.length; st.g = 0; st.all = false; } }[k];
    if(nav){ e.preventDefault(); nav(); draw(); return; }
    if(k === "Backspace"){ e.preventDefault(); back(); commit(); return; }
    if(k === "Delete"){ e.preventDefault(); del(); commit(); return; }
  });
  inp.addEventListener("beforeinput", e => {
    const t = e.inputType || "";
    if(t === "insertCompositionText") return;
    if(t.startsWith("delete")){ if(e.cancelable) e.preventDefault(); if(t.includes("Forward")) del(); else back(); commit(); return; }
    if(t.startsWith("insert") && e.data != null){ if(e.cancelable){ e.preventDefault(); insert(e.data); } }
  });
  inp.addEventListener("input", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("compositionend", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; if(st.g && !st.seq.some(ch => ch.g === st.g)) st.g = 0; draw(); });
  inp.addEventListener("click", e => {
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.g = 0; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    const ch = st.seq[best.i];
    st.pos = best.i + (best.after ? 1 : 0); st.g = ch.g;
    draw();
  });
  draw();
  return api;
}
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ROOT_KEY = `<span class="rad kbR">${RSV}<span class="rx"><span class="kbBox"></span></span></span>`;

/* =====================================================================
   QUESTIONS — the angles, the exact values, the equations and the
   triangles come from the teaching tools' own makers and solvers
   (exact, solveT, makeQ, derive), so the answer and the model agree. An
   item: { cat, eng ("ort", "any" or null), mq (the tool's question, or
   null), R (the tool's derive of it), stop (the step the model stops at
   before checking), start, set (the tool's settings for the model),
   maskV (values hidden until checked), hideNums (numbers to hide in the
   step words), q (the question), pic, lines (with @F0@ boxes), steps:[one],
   noCalc (an exact question: the calculator isn't offered on the card) }.
   ===================================================================== */
const LVI_ = { sweet:0, mild:1, medium:2, spicy:3 };
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? (o.eng || "ort") : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:o.hideNums || [], q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, view:o.view || "", noCalc:!!o.noCalc, sig:o.sig || "" };
}
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
/* one number: { ans, dp (null = exactly), tol, slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int };
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.unit || "")}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, msg:(o.msgs || [])[i] || "" }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* an exact value from the cards (Sweet and Mild): o.e the value, o.sign (Mild: choose + or − as well), o.pre the left side */
function EXC(o){
  const it = itemOf(o, [], stepOf(o.cat, "exc", { e:o.e, sign:!!o.sign, sg:null, pre:o.pre, why:o.why, slips:o.slips || [], chk:o.chk || null }));
  it.noCalc = true;
  return it;
}
/* an exact value typed (Medium and Spicy): the maths box, top and bottom, and an "undefined" key */
function EXS(o){
  const it = itemOf(o, [], stepOf(o.cat, "exs", { e:o.e, x:o.x != null ? o.x : exVal(o.e), pre:o.pre, und:false, why:o.why, slips:o.slips || [], vals:["", ""], chk:o.chk || null }));
  it.noCalc = true;
  return it;
}
/* click every solution on the circle (Sweet and Mild): o.f, o.k, o.sols (0° to 360°), o.line (draw it), o.labels ("all" | "sel") */
function PTS(o){
  const pts = [...new Set(o.sols.map(a => mod360(Math.round(a))))].sort((a, b) => a - b);
  const it = itemOf(o, [], stepOf(o.cat, "pts", { f:o.f, k:o.k, kLab:o.kLab, sols:o.sols, pts, line:!!o.line, labels:o.labels || "sel", sel:[], why:o.why }));
  it.noCalc = true;
  return it;
}
/* every angle, typed as a list (Medium and Spicy): o.sols, o.dp (null: exact; 0: the nearest degree), o.none (the right answer is "no solutions"),
   o.slips:[{ list:[…], msg }], o.pre (θ =) */
function ANGS(o){
  return itemOf(o, [], stepOf(o.cat, "angs", { sols:o.sols.slice().sort((a, b) => a - b), dp:o.dp == null ? null : o.dp, none:!o.sols.length, noneOn:false, slips:o.slips || [],
    pre:o.pre || `${TH} =`, range:o.range || [0, 360], why:o.why, vals:[""], rad:o.rad || null, chk:o.chk || null }));
}
/* ---------- the tools' settings for the model: no class votes, cards or drags (they need the class) ---------- */
const ortSet = (tab, o) => Object.assign({ tab, t1:"mix", t2:"mix", rng:"std", r3:"all", k4:"mix", f4:"mix", sp4:false, ex:"inv", ar:"deg", pred:false, graph:true }, o || {});
const atSet = (tab, o) => Object.assign({ tab, k1:"mix", k2:"mix", k4:"all", k5:"mix", n5:"mix", obt:true, letters:"mix", dp:1, ar:"deg", pred:false, why:true, soh:false }, o || {});
const ortMask = ["ans", "ansT", "ansM", "ansB", "ansD", "cRes", "x"];
/* the model on THIS question (or another one, for naming questions): the tool's question, its tab's settings, where it stops */
function modelO(q, stop, view, extra){
  if(!O.okQ(q).ok) return {};
  return Object.assign({ eng:"ort", mq:q, R:O.derive(q), set:ortSet(q.tab, q.tab === 3 && (q.a < 0 || q.a > 360) ? { rng:"neg" } : {}), stop, maskV:ortMask.slice(), view }, extra || {});
}
/* the exact value of f at a, from the tool */
const EX = (f, a) => exact(f, a);
const exList = (f, a) => [f, a];

/* =====================================================================
   THE UNIT CIRCLE AND GRAPHS — "use the unit circle to define the
   trigonometric functions and represent them graphically". The point P
   at θ is (cos θ, sin θ); the sign of a ratio is the sign of a
   coordinate; the related angle is the acute angle to the x-axis; the
   graphs repeat and reflect; sin(180° − A) = sin A, cos(180° − A) =
   −cos A, tan(180° − A) = −tan A; a line's gradient is m = tan θ. The
   model is One Ratio, Two Angles: tab 3 (turn the stick, its quadrant,
   its related angle), tab 2 (the reflection in the y-axis) or tab 4 (the
   line y = k across the circle and the graph).
   ===================================================================== */
const SPEC = [30, 45, 60];
/* an angle in quadrant q (1–4) with a special related angle */
const angIn = (q, rel) => inQuad(q, rel != null ? rel : pick(SPEC));
const sgnOf = (f, a) => { const v = FN[f](a); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; };
const posW = s => s > 0 ? "positive" : s < 0 ? "negative" : "zero";
/* the reason a ratio has its sign, in words */
function signWhy(f, a){
  const qd = quadrant(a), sx = sgnOf("cos", a), sy = sgnOf("sin", a);
  const where = `${D(mod360(a))} is in ${QWORD(qd)}: P is ${sx < 0 ? "left of" : "right of"} the y-axis and ${sy < 0 ? "below" : "above"} the x-axis`;
  if(f === "sin") return `${where}, so the up (sin) is ${posW(sy)}.`;
  if(f === "cos") return `${where}, so the across (cos) is ${posW(sx)}.`;
  return `${where}, so tan = up ÷ across is ${posW(sx * sy)}.`;
}
/* the related angle, worked: 180° − 150° = 30° */
function relCalc(a){
  const m = mod360(a), q = quadrant(m), r = related(m);
  return q === 2 ? `180° − ${D(m)} = ${D(r)}` : q === 3 ? `${D(m)} − 180° = ${D(r)}` : q === 4 ? `360° − ${D(m)} = ${D(r)}` : D(r);
}
/* ---------- read the point P: sin θ, cos θ or tan θ from its coordinates ---------- */
function ucPoint(level, o){
  const L = LVI_[level], f = o.f || (L === 0 ? pick(["sin", "cos"]) : "tan");
  const a = angIn(L === 0 ? pick([1, 2]) : pick([2, 3, 4]));
  const x = rd(cosD(a), 2), y = rd(sinD(a), 2), ans = f === "sin" ? y : f === "cos" ? x : rd(y / x, 2);
  const tanTrue = rd(tanD(a), 2);
  const pic = PD.circle({ th:a, px:V(x), py:V(y), lab:D(a), aria:`The unit circle: P at ${a}°, (${x}, ${y})` });
  const q = `P is the point on the unit circle at ${D(a)}: P(${V(x)}, ${V(y)}). What is ${FA(f, a)}?`;
  const slips = f === "sin" ? [{ x, msg:"That's the x-coordinate: cos θ is across, sin θ is up (the y-coordinate)." }]
    : f === "cos" ? [{ x:y, msg:"That's the y-coordinate: sin θ is up, cos θ is across (the x-coordinate)." }]
    : [{ x:rd(x / y, 2), msg:"tan θ is up ÷ across: the y-coordinate ÷ the x-coordinate." }, { x:Math.abs(ans), msg:"Check the sign: tan θ = y ÷ x, and here one of them is negative." }];
  return ONE(Object.assign({ cat:"uc-point", q, pic, ans, dp:2, tol:f === "tan" && Math.abs(tanTrue - ans) > 1e-9 ? Math.abs(tanTrue - ans) + .001 : null, slips, pre:`${FA(f, a)} =`,
    why:() => f === "sin" ? `sin θ is the y-coordinate of P: sin ${D(a)} = ${V(y)}.` : f === "cos" ? `cos θ is the x-coordinate of P: cos ${D(a)} = ${V(x)}.` : `tan θ = y ÷ x = ${V(y)} ÷ ${V(x)} ≈ ${V(ans)}.` },
    modelO({ tab:3, f, a }, "quad", "The stick and its quadrant")));
}
/* ---------- one coordinate given (Spicy): Pythagoras on the unit circle, x² + y² = 1 ---------- */
function ucPyth(level){
  const T = pick([[.6, .8], [.8, .6], [.28, .96], [.96, .28]]), qd = pick([2, 3, 4]);
  const x = (qd === 2 || qd === 3 ? -1 : 1) * T[0], y = (qd >= 3 ? -1 : 1) * T[1], giveX = Math.random() < .5;
  const want = giveX ? "y" : "x", ans = giveX ? y : x, other = giveX ? x : y;
  const q = `P is on the unit circle in ${QWORD(qd)}, and its ${giveX ? "x" : "y"}-coordinate is ${V(other)}. Find its ${want}-coordinate${giveX ? ", sin θ" : ", cos θ"}.`;
  return ONE({ cat:"uc-point", q, ans, dp:null, tol:.0005, pre:`${IL(want)} =`,
    slips:[{ x:-ans, msg:`Check the sign: in ${QWORD(qd)}, ${want === "x" ? (ans < 0 ? "P is left of the y-axis" : "P is right of the y-axis") : (ans < 0 ? "P is below the x-axis" : "P is above the x-axis")}.` }, { x:1 - Math.abs(other), msg:"x² + y² = 1: square the coordinate, take it from 1, then take the square root." }],
    why:() => `The radius is 1, so x² + y² = 1: ${want}² = 1 − ${V(other)}² = ${V(rd(1 - other * other, 4))}, so ${want} = ±${V(Math.abs(ans))}. In ${QWORD(qd)} it is ${posW(Math.sign(ans))}: ${want} = ${V(ans)}.` });
}
/* ---------- positive or negative? ---------- */
function ucSign(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS), qd = L === 0 ? pick([2, 2, 1]) : pick([2, 3, 4]);
  const a = angIn(qd), s = sgnOf(f, a);
  return MC(Object.assign({ cat:"uc-sign", q:`Is ${FA(f, a)} positive or negative?`, opts:["positive", "negative"], right:s > 0 ? 0 : 1, keep:true, row:true,
    why:() => signWhy(f, a) }, modelO({ tab:3, f, a }, "turn", "Turn the stick")));
}
/* ---------- which quadrant, from two signs ---------- */
function ucWhichQ(level){
  const qd = pick([2, 3, 4, 1]), a = angIn(qd), [f1, f2] = shuffle(FNS).slice(0, 2), s1 = sgnOf(f1, a), s2 = sgnOf(f2, a);
  const w = s => s > 0 ? "&gt; 0" : "&lt; 0";
  return MC({ cat:"uc-sign", q:`${FW(f1)} ${TH} ${w(s1)} and ${FW(f2)} ${TH} ${w(s2)}. Which quadrant is ${TH} in?`, opts:["1st (top right)", "2nd (top left)", "3rd (bottom left)", "4th (bottom right)"], right:qd - 1, keep:true, two:true,
    why:() => `${f1} is ${posW(s1)} in quadrants ${QUADS[f1][s1].join(" and ")}; ${f2} is ${posW(s2)} in quadrants ${QUADS[f2][s2].join(" and ")}. Both: ${QWORD(qd)}.` });
}
/* ---------- the related angle: sin 210° = −sin 30° ---------- */
function ucRel(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS);
  const qd = L === 0 ? 2 : L === 1 ? pick([3, 4]) : pick([2, 3, 4]);
  const r = L <= 1 ? pick([30, 60]) : pick([10, 20, 25, 35, 40, 50, 55, 65, 70, 80, 30, 60]), a = inQuad(qd, r), s = sgnOf(f, a);
  const st = (sg, g, ang) => `${sg < 0 ? MINUS : ""}${FW(g)} ${D(ang)}`;
  const right = st(s, f, r), wrongs = [st(-s, f, r), st(s, f, 90 - r), st(-s, f, 90 - r)];
  const opts = [right].concat(wrongs.filter((x, i, arr) => x !== right && arr.indexOf(x) === i)).slice(0, 4);
  const msgs = [""].concat(opts.slice(1).map(h => h.replace(/<[^>]+>/g, "").includes(`${90 - r}°`) ? "The related angle is measured to the x-axis, not the y-axis." : "Check the sign."));
  return MC(Object.assign({ cat:"uc-rel", q:`Write ${FA(f, a)} as ${f === "tan" ? "the tangent" : f === "sin" ? "the sine" : "the cosine"} of an acute angle, with its sign.`, opts, msgs, two:true,
    why:() => `The related angle is the acute angle to the x-axis: ${relCalc(a)}. ${cap(signWhy(f, a))} So ${FA(f, a)} = ${right}.` },
    isSpecial(a) ? modelO({ tab:3, f, a }, "quad", "The stick, its quadrant and the x-axis") : {}));
}
/* ---------- the same place: angles past 360° and negative angles ---------- */
function ucSame(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 2 ? "neg" : pick(["neg", "past"]));
  const base = angIn(pick([1, 2, 3, 4]));
  const a = kind === "neg" ? base - 360 : base + 360 * (L === 3 && Math.random() < .4 ? 2 : 1);
  const slips = kind === "neg" ? [{ x:-a, msg:`A negative angle turns clockwise: ${D(a)} ends where ${D(a)} + 360° does, not where ${D(-a)} does.` }, { x:a + 180, msg:"Add 360°, not 180°: one full turn is 360°." }]
    : [{ x:a - 180, msg:"Take away 360° (one full turn), not 180°." }];
  return ONE(Object.assign({ cat:"uc-same", q:`Which angle from 0° to 360° ends in the same place on the unit circle as ${D(a)}?`, ans:base, dp:null, int:true, unit:"°", slips,
    pre:`${TH} =`, why:() => kind === "neg" ? `${D(a)} turns ${D(-a)} clockwise; adding one full turn: ${D(a)} + 360° = ${D(base)}.` : `${D(a)} is ${a >= 720 ? "two full turns" : "one full turn"} and a bit more: ${D(a)} − ${a >= 720 ? "720°" : "360°"} = ${D(base)}.` },
    kind === "neg" && a >= -360 ? modelO({ tab:3, f:"sin", a }, "turn", "Turn the stick (clockwise for a negative angle)") : {}));
}
/* ---------- sin(−θ), cos(−θ) (Spicy) ---------- */
function ucNegF(level){
  const f = pick(FNS), A = pick([20, 30, 40, 50, 70]);
  const right = f === "cos" ? `${FW("cos")} ${D(A)}` : `${MINUS}${FW(f)} ${D(A)}`, other = f === "cos" ? `${MINUS}${FW("cos")} ${D(A)}` : `${FW(f)} ${D(A)}`;
  const g = f === "sin" ? "cos" : "sin";
  return MC({ cat:"uc-same", q:`Which is equal to ${FW(f)}(${D(-A)})?`, opts:[right, other, `${FW(g)} ${D(A)}`, `${MINUS}${FW(g)} ${D(A)}`], two:true,
    why:() => `${D(-A)} is ${D(A)} reflected in the x-axis: the across stays the same and the up changes sign. So cos(${D(-A)}) = cos ${D(A)}, sin(${D(-A)}) = −sin ${D(A)} and tan(${D(-A)}) = −tan ${D(A)}.` });
}
/* ---------- the graphs ---------- */
function ucGraph(level, o){
  const L = LVI_[level], kind = o && o.kind || ["read", "other", "count", "undef"][L];
  if(kind === "read"){
    const f = pick(["sin", "cos"]), a = f === "sin" ? pick([30, 150, 210, 330, 90, 270]) : pick([60, 120, 240, 300, 180, 0, 360]), v = rd(FN[f](a), 2);
    const pic = PD.graph({ f, pts:[{ a, lab:`(${a}°, ?)` }], fine:true, aria:`The graph of y = ${f} x with a point at ${a}°` });
    return ONE(Object.assign({ cat:"uc-graph", q:`Use the graph of ${IL("y")} = ${f} ${IL("x")}: what is ${FA(f, a)}?`, pic, ans:v, dp:null, tol:.04, pre:`${FA(f, a)} =`,
      slips:[{ x:-v, msg:`Read the height of the point: it is ${v < 0 ? "below" : "above"} the x-axis.` }],
      why:() => `The point at ${a}° on ${f === "sin" ? "the sine" : "the cosine"} graph is at height ${V(v)}${Math.abs(v) === .5 ? " (halfway to 1)" : ""}.` },
      modelO({ tab:3, f, a: a === 360 ? 360 : a }, "turn", "Turn the stick: the same angle on the circle")));
  }
  if(kind === "other"){
    const f = pick(["sin", "cos"]), a = pick([20, 35, 40, 50, 65, 70, 110, 130, 140, 160].filter(x => f === "cos" || x < 90)), k = rd(FN[f](a), 2);
    const ans = f === "sin" ? 180 - a : 360 - a;
    const pic = PD.graph({ f, k, kLab:`‹y› = ${V(k)}`, pts:[{ a, v:k, lab:`${a}°` }], aria:`The graph of y = ${f} x and the line y = ${k}` });
    const mq = { tab:4, f, kind:"calc", k, e:null };
    return ONE(Object.assign({ cat:"uc-graph", q:`${FA(f, a)} ≈ ${V(k)}. Use the graph: which other angle from 0° to 360° has ${FW(f)} ${TH} = ${V(k)}?`, pic, ans, dp:null, int:true, unit:"°", pre:`${TH} =`,
      slips:[{ x:f === "sin" ? 360 - a : 180 - a, msg:f === "sin" ? "The sine graph is symmetric about 90°: the other angle is 180° minus this one." : "The cosine graph is symmetric about 180°: the other angle is 360° minus this one." }, { x:a + 180, msg:"Adding 180° gives the opposite value. Look along the line for where it crosses the curve again." }],
      why:() => f === "sin" ? `The sine graph is symmetric about 90°: the line ${IL("y")} = ${V(k)} crosses it at ${a}° and at 180° − ${a}° = ${ans}°.` : `The cosine graph is symmetric about 180°: the line crosses it at ${a}° and at 360° − ${a}° = ${ans}°.`, hideNums:[ans + "°"] },
      modelO(mq, "count", "The line across the circle and the graph")));
  }
  if(kind === "count"){
    const f = pick(["sin", "cos", "tan"]), k = f === "tan" ? pick([-2.4, -1.3, 1.6, 2.7]) : pick([-.4, -.7, .3, .8, 1.3, -1.2]), n = solveT(f, k).sols.length;
    /* the line isn't drawn on the card: picture it from the axis (the model draws it on request) */
    const pic = PD.graph({ f, aria:`The graph of y = ${f} x` });
    return MC(Object.assign({ cat:"uc-graph", q:`How many times does the line ${IL("y")} = ${V(k)} cross ${IL("y")} = ${f} ${IL("x")} from 0° to 360°?`, pic, opts:["0", "1", "2", "3"], right:n, keep:true, row:true,
      why:() => Math.abs(k) > 1 && f !== "tan" ? `${f} ${IL("x")} is never ${k > 0 ? "more than 1" : "less than −1"}: the line misses the curve.` : `The line crosses the curve twice: one ratio, two angles.${f === "tan" ? " The tangent graph repeats every 180°." : ""}` },
      Math.abs(k) <= 1 || f === "tan" ? modelO({ tab:4, f, kind:"calc", k, e:null }, "line", "The line across the circle and the graph") : {}));
  }
  if(kind === "undef"){
    return MC({ cat:"uc-graph", q:`From 0° to 360°, where is tan ${IL("x")} undefined?`, pic:PD.graph({ f:"tan", aria:"The graph of y = tan x" }), opts:["90° and 270°", "0° and 180°", "45° and 225°", "180° and 360°"], two:true,
      why:() => `tan ${IL("x")} = sin ${IL("x")} ÷ cos ${IL("x")}, and cos ${IL("x")} = 0 at 90° and 270°: dividing by 0 has no answer. The graph has a dashed line (an asymptote) there.` });
  }
  /* both: where sin x = cos x */
  return MC({ cat:"uc-graph", q:`The graphs of ${IL("y")} = sin ${IL("x")} and ${IL("y")} = cos ${IL("x")}: from 0° to 360°, where is sin ${IL("x")} = cos ${IL("x")}?`, pic:PD.graph({ both:true, fine:true, aria:"The graphs of y = sin x and y = cos x" }),
    opts:["45° and 225°", "45° and 135°", "135° and 315°", "90° and 270°"], two:true,
    why:() => `The curves cross where the point on the unit circle has across = up: at 45° (both ${exTxt({ k:"r2", sg:1 })}) and 225° (both −${exTxt({ k:"r2", sg:1 })}).` });
}
/* ---------- partner angles: 180° − A ---------- */
function ucSupp(level){
  const L = LVI_[level], A = pick([20, 25, 35, 40, 50, 55, 65, 70, 75]), O2 = 180 - A;
  if(L === 0 || (L === 1 && Math.random() < .5)){
    /* from the acute angle to its obtuse partner: the model starts at the acute stick, so it never shows the answer early */
    const f = L === 0 ? "sin" : pick(["sin", "cos"]);
    const sg = f === "sin" ? "" : MINUS;
    return ONE(Object.assign({ cat:"uc-supp", q:`Complete with an obtuse angle: ${FA(f, A)} = ${sg}${FW(f)} __°.`, ans:O2, dp:null, int:true, unit:"°", pre:`${FA(f, A)} = ${sg}${FW(f)}`,
      slips:[{ x:90 + A, msg:"The partner angle is 180° − the angle, not 90° + the angle." }, { x:360 - A, msg:`${D(360 - A)} is the stick reflected in the x-axis (the fourth quadrant). The y-axis reflection is 180° − ${D(A)}.` }, { x:90 - A, msg:"Complementary angles (adding to 90°) swap sin and cos. Here the angles add to 180°." }],
      why:() => `Reflect the stick at ${D(A)} in the y-axis: it lands at 180° − ${D(A)} = ${D(O2)}. ${f === "sin" ? `The up stays the same: sin ${D(O2)} = sin ${D(A)}.` : `The across changes sign: cos ${D(O2)} = −cos ${D(A)}, so cos ${D(A)} = −cos ${D(O2)}.`}` },
      modelO({ tab:2, kind:"supp", f, A, ask:"write" }, "stick", "Reflect the stick in the y-axis")));
  }
  if(L === 1){
    const right = `${MINUS}${FW("tan")} ${D(A)}`;
    return MC(Object.assign({ cat:"uc-supp", q:`Which is equal to ${FA("tan", O2)}?`, opts:[right, `${FW("tan")} ${D(A)}`, `${MINUS}${FW("tan")} ${D(90 - A)}`, `${FW("tan")} ${D(90 - A)}`], two:true,
      msgs:["", "Check the sign: tan is negative in the second quadrant.", "The partner angle is 180° − the angle.", "The partner angle is 180° − the angle."],
      why:() => `tan = up ÷ across. Reflecting the stick in the y-axis keeps the up and changes the sign of the across, so tan(180° − A) = −tan A: ${FA("tan", O2)} = −tan ${D(A)}.` },
      modelO({ tab:2, kind:"supp", f:"tan", A, ask:"write" }, "stick", "Reflect the stick in the y-axis")));
  }
  /* find the obtuse angle */
  return ONE(Object.assign({ cat:"uc-supp", q:`${TH} is obtuse and ${FW("sin")} ${TH} = ${FA("sin", A)}. Find ${TH}.`, ans:O2, dp:null, int:true, unit:"°", pre:`${TH} =`,
    slips:[{ x:180 + A, msg:"An obtuse angle is between 90° and 180°: the same sine is at 180° − the angle." }, { x:90 + A, msg:"The same sine is at 180° − the angle, not 90° + the angle." }],
    why:() => `sin(180° − A) = sin A, so sin ${D(O2)} = sin ${D(A)}, and ${D(O2)} is obtuse.` },
    L <= 2 ? modelO({ tab:2, kind:"supp", f:"sin", A, ask:"find" }, "stick", "Reflect the stick in the y-axis") : {}));
}
/* ---------- the gradient of a line: m = tan θ ---------- */
function ucGrad(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 1 ? "m" : L === 2 ? "ang" : "neg");
  if(kind === "m"){
    const th = pick([25, 35, 40, 50, 55, 65, 70, 110, 130, 145].filter(x => L >= 2 || x < 90)), m = rd(tanD(th), 2);
    return ONE({ cat:"uc-grad", q:`A line makes an angle of ${D(th)} with the positive direction of the x-axis. Find its gradient, to 2 decimal places.`, pic:PD.incl({ th, aria:`A line at ${th}° to the x-axis` }),
      ans:m, dp:2, pre:`${IL("m")} =`, slips:[{ x:rd(tanD(90 - th), 2), msg:"Use the angle with the x-axis: m = tan θ." }, { x:rd(sinD(th), 2), msg:"The gradient is rise ÷ run, which is tan θ, not sin θ." }],
      nudges:[{ x:rd(Math.tan(th), 2), msg:RADMSG }],
      why:() => `The gradient is rise ÷ run, and on the unit circle that is up ÷ across = tan θ: m = tan ${D(th)} ≈ ${V(m)}.${th > 90 ? " The angle is obtuse, so the line slopes down: the gradient is negative." : ""}` });
  }
  const neg = kind === "neg", m = neg ? -pick([.4, .6, .8, 1.2, 1.5, 2.5, 3]) : pick([.3, .5, .7, 1.2, 1.5, 2, 2.4, 3]);
  const at = atanD(Math.abs(m)), ans = Math.round(neg ? 180 - at : at), th = neg ? 180 - at : at;
  if(Math.abs((neg ? 180 - at : at) % 1 - .5) < .06) return ucGrad(level, o);
  return ONE({ cat:"uc-grad", q:`A line has gradient ${V(m)}. Find the angle it makes with the positive direction of the x-axis, to the nearest degree.`, pic:PD.incl({ th, mLab:`‹m› = ${V(m)}`, lab:"θ", aria:`A line with gradient ${m}` }),
    ans, dp:0, unit:"°", pre:`${TH} ≈`,
    slips:neg ? [{ x:Math.round(-at), msg:"The calculator gives an angle below the x-axis. The angle of a line is measured anticlockwise from the positive x-axis, so it is from 0° to 180°: add 180°." }, { x:Math.round(at), msg:"A negative gradient slopes down: the angle is obtuse, 180° − the acute angle." }] : [{ x:Math.round(90 - at), msg:"tan θ = m gives the angle with the x-axis directly: θ = tan⁻¹ m." }],
    nudges:[{ x:Math.round(Math.atan(Math.abs(m)) * (neg ? -1 : 1)), msg:RADMSG }],
    why:() => neg ? `tan θ = ${V(m)}. The related angle is tan⁻¹ ${V(-m)} ≈ ${fx(at, 1)}°; a negative gradient means the line slopes down, so θ is obtuse: 180° − ${fx(at, 1)}° ≈ ${ans}°.` : `tan θ = m = ${V(m)}, so θ = tan⁻¹ ${V(m)} ≈ ${ans}°.` });
}
/* ---------- spot the mistake ---------- */
function ucMis(level){
  const nm = pick(NAMESP), kind = pick(["sign", "rel", "supp"]);
  if(kind === "sign"){
    const f = pick(["sin", "cos", "tan"]), qd = pick(QUADS[f]["-1"]), r = pick(SPEC), a = inQuad(qd, r);
    return MC(Object.assign({ cat:"uc-mis", q:`${nm} wrote ${FA(f, a)} = ${FW(f)} ${D(r)}. What went wrong?`, opts:[`The sign: ${f} is negative in ${QWORD(qd)}, so ${FA(f, a)} = ${MINUS}${FW(f)} ${D(r)}`,
      `The angle: the related angle is measured to the y-axis, so it is ${FW(f)} ${D(90 - r)}`, `The ratio: in ${QWORD(qd)} ${f} turns into ${f === "sin" ? "cos" : "sin"}, so it is ${FW(f === "sin" ? "cos" : "sin")} ${D(r)}`, `Nothing: both angles have the related angle ${D(r)}, so they are equal`],
      why:() => `The related angle, ${relCalc(a)}, is right, but ${signWhy(f, a).charAt(0).toLowerCase() + signWhy(f, a).slice(1)}` }, modelO({ tab:3, f, a }, "quad", "The stick and its quadrant")));
  }
  if(kind === "rel"){
    const f = pick(["sin", "cos"]), qd = pick([3, 4]), r = pick([20, 30, 40, 50, 60, 70].filter(x => x !== 45)), a = inQuad(qd, r), s = sgnOf(f, a);
    const bad = 90 - r;
    return MC(Object.assign({ cat:"uc-mis", q:`${nm} wrote ${FA(f, a)} = ${s < 0 ? MINUS : ""}${FW(f)} ${D(bad)}. What went wrong?`,
      opts:[`The angle: the related angle is measured to the x-axis: ${relCalc(a)}`, `The sign: ${f} is ${posW(-s)} in ${QWORD(qd)}, so the sign should change`, `The ratio: in ${QWORD(qd)} it should be ${FW(f === "sin" ? "cos" : "sin")} ${D(bad)}`, `Nothing: ${D(bad)} is the angle between the stick and the axis`],
      why:() => `The related angle is the acute angle between the stick and the x-axis: ${relCalc(a)}. So ${FA(f, a)} = ${s < 0 ? MINUS : ""}${FW(f)} ${D(r)}.` }, isSpecial(a) ? modelO({ tab:3, f, a }, "rel", "The stick and the x-axis") : {}));
  }
  const A = pick([25, 35, 40, 55, 70]), O2 = 180 - A;
  return MC({ cat:"uc-mis", q:`${nm} wrote ${FA("cos", O2)} = ${FW("cos")} ${D(A)}. What went wrong?`,
    opts:[`The sign: ${FW("cos")}(180° − A) = ${MINUS}${FW("cos")} A, so ${FA("cos", O2)} = ${MINUS}${FW("cos")} ${D(A)}`, `The angle: the partner is ${D(O2)} − 90°, so it should be ${FW("cos")} ${D(90 - A)}`, `The ratio: the y-axis reflection swaps ${FW("cos")} for ${FW("sin")}, so it is ${FW("sin")} ${D(A)}`, `Nothing: ${D(O2)} and ${D(A)} add to 180°, so their cosines are equal`],
    why:() => `Reflecting the stick in the y-axis keeps the up (sin) and changes the sign of the across (cos): cos ${D(O2)} = −cos ${D(A)}.` });
}

/* =====================================================================
   EXACT VALUES — "derive and apply the exact ratios for 30°, 45° and
   60°" and "verify and use sin A = cos(90° − A) and cos A = sin(90° − A)".
   Half a square (1, 1, √2) gives 45°; half an equilateral triangle of
   side 2 (1, √3, 2) gives 30° and 60°; the axes give 0° and 90°; every
   other multiple of 30° or 45° is the related angle's value with the
   quadrant's sign. Sweet keeps to 0° to 90° (Jeff, 18 Dec 2026); the
   cards at Sweet and Mild, the maths box from Medium. The model is One
   Ratio, Two Angles: tab 1 (the special triangles), tab 2 (the
   reflection in y = x) or tab 3 (the stick, its quadrant and its
   related angle).
   ===================================================================== */
const COMP = { sin:"cos", cos:"sin", tan:"tan" };
/* the usual wrong values for f at a, each with its reason: the sign, the other ratio, the other special angle */
function exSlips(f, a){
  const e = exact(f, a), out = [], r = Math.round(related(a));
  if(!e) return out;
  if(e.sg) out.push({ e:{ k:e.k, sg:-e.sg }, msg:`Check the sign: ${signWhy(f, a).charAt(0).toLowerCase() + signWhy(f, a).slice(1)}` });
  if(f !== "tan"){ const g = COMP[f], e2 = exact(g, a); if(e2 && !exSame(e2, e)) out.push({ e:e2, msg:f === "sin" ? `That's cos ${D(mod360(a))}: sin is the up (the opposite side ÷ the hypotenuse).` : `That's sin ${D(mod360(a))}: cos is the across (the adjacent side ÷ the hypotenuse).` }); }
  else if(e.k !== "und" && e.k !== "0"){ const inv = { ir3:"r3", r3:"ir3", "1":"1" }[e.k]; if(inv && inv !== e.k) out.push({ e:{ k:inv, sg:e.sg }, msg:"That's the fraction upside down: tan is the opposite side ÷ the adjacent side (up ÷ across)." }); }
  if(r === 30 || r === 60){ const e3 = exact(f, inQuad(quadrant(a) || 1, 90 - r)); if(e3 && !exSame(e3, e)) out.push({ e:e3, msg:`That's the value for ${90 - r}°. The related angle here is ${r}°: ${quadrant(a) > 1 ? relCalc(a) + "." : "in half an equilateral triangle, 30° is at the top and 60° at the bottom."}` }); }
  if(e.k === "und") out.push({ e:{ k:"0", sg:0 }, msg:"At this angle across (cos) is 0, so tan = up ÷ across divides by 0: it is undefined, not 0." });
  return out;
}
/* the reason, for the feedback */
function exWhy(f, a){
  const m = mod360(a), qd = quadrant(m), r = Math.round(related(m)), e = exact(f, a);
  const pre = a < 0 || a > 360 ? `${D(a)} ends where ${D(m)} does. ` : "";
  if(!qd){
    const P = `(${exTxt(exact("cos", m))}, ${exTxt(exact("sin", m))})`;
    return `${pre}At ${D(m)} the point on the unit circle is ${P}: cos is across, sin is up${f === "tan" ? `, tan is up ÷ across${e.k === "und" ? ", and dividing by 0 is undefined" : ""}` : ""}. So ${f} ${D(a)} = ${exHQ(e)}.`;
  }
  if(qd === 1){
    const t = r === 45 ? "half a square (sides 1, 1 and √2)" : "half an equilateral triangle (sides 1, √3 and 2)";
    const RWd = { sin:"opposite ÷ hypotenuse", cos:"adjacent ÷ hypotenuse", tan:"opposite ÷ adjacent" };
    return `${pre}From ${t}: ${f} ${D(r)} = ${RWd[f]} = ${exHQ(e)}.`;
  }
  return `${pre}The related angle is ${relCalc(m)}, and ${f} ${D(r)} = ${exHQ(exact(f, r))}. ${cap(signWhy(f, m).replace(/\.$/, ""))}: ${f} ${D(a)} = ${exHQ(e)}.`;
}
/* the model for f at a: the special triangle (tab 1) at 30°, 45°, 60°; the stick (tab 3) elsewhere */
function exModel(f, a, stop3){
  if(a === 30 || a === 45 || a === 60) return modelO({ tab:1, tri:a === 45 ? "45" : "30", a, f }, "pyth", a === 45 ? "Half a square" : "Half an equilateral triangle");
  if(a < -360 || a > 360) return {};
  const ax = mod360(a) % 90 === 0;
  return modelO({ tab:3, f, a }, ax ? "turn" : stop3 || "rel", ax ? "The stick on an axis" : "The stick, its quadrant and its related angle");
}
/* ---------- the exact value of f at a ---------- */
function exVal1(level, o){
  const L = LVI_[level];
  let a, f = pick(FNS);
  if(L === 0) a = pick([30, 45, 60, 30, 45, 60, 0, 90]);
  else if(L === 1) a = o && o.axis ? pick([180, 270, 360, 90]) : inQuad(o && o.q || pick([2, 3, 4]), pick(SPEC));
  else if(L === 2) a = o && o.neg ? pick([-30, -45, -60, -120, -135, -150, -210, -225, -240, -300, -315, -330]) : o && o.axis ? pick([90, 180, 270]) : inQuad(o && o.q || pick([2, 3, 4]), pick(SPEC));
  else a = o && o.past ? pick([390, 405, 420, 480, 495, 510, 570, 600, 675, 690, 750]) : o && o.neg ? pick([-60, -120, -135, -150, -210, -240, -300, -315, -330, -405]) : inQuad(pick([2, 3, 4]), pick(SPEC));
  if(o && o.f) f = o.f;
  const e = exact(f, a);
  if(!e) return null;
  const base = { cat:"ex-val", q:`Find the exact value of ${FA(f, a)}.`, pre:`${FA(f, a)} =`, e, slips:exSlips(f, a), why:() => exWhy(f, a), hideNums:[exTxt(e)].filter(t => t.length > 1), chk:{ f, a } };
  if(L <= 1) return EXC(Object.assign(base, { sign:L === 1 }, exModel(f, a, "rel")));
  return EXS(Object.assign(base, L === 2 ? exModel(f, a, "rel") : {}));
}
/* ---------- read it off the special triangle ---------- */
function exTri(level, o){
  const L = LVI_[level], kind = o && o.kind || (L === 0 ? "diag" : "height");
  if(kind === "diag" || kind === "height"){
    const d = kind === "diag";
    const pic = PD.half({ tri:d ? "45" : "30", whole:true, sides:d ? { a:"1", b:"1", h:"?" } : { a:"1", b:"?", h:"2" }, ang:d ? { bl:"45°" } : { bl:"60°", top:"30°" }, aria:d ? "Half a square with sides of 1" : "Half an equilateral triangle with sides of 2" });
    const right = d ? RT("2") : RT("3");
    const opts = d ? [right, "2", "1", RT("3")] : [right, RT("5"), "1", "3"];
    return MC(Object.assign({ cat:"ex-tri", q:d ? "A square with sides of 1 is cut along its diagonal. How long is the diagonal?" : "An equilateral triangle with sides of 2 is cut in half from the top. How tall is it?",
      pic, opts, row:true, msgs:d ? ["", "1 + 1 = 2 is the diagonal squared: take the square root.", "", "That's the height of half an equilateral triangle."] : ["", "2² + 1² = 5: the hypotenuse is 2, so take 1² away from 2², not add it.", "", "3 is the height squared: take the square root."],
      why:() => d ? `Pythagoras: diagonal² = 1² + 1² = 2, so the diagonal is √2.` : `Half of the base is 1 and the hypotenuse is 2: height² = 2² − 1² = 3, so the height is √3.` },
      modelO({ tab:1, tri:d ? "45" : "30", a:d ? 45 : 60, f:"sin" }, "angles", d ? "Half a square" : "Half an equilateral triangle")));
  }
  /* read a ratio off the triangle */
  const tri = pick(["45", "30", "30"]), a = tri === "45" ? 45 : pick([30, 60]), f = pick(FNS), e = exact(f, a);
  const pic = PD.half({ tri, sides:tri === "45" ? { a:"1", b:"1", h:"√2" } : { a:"1", b:"√3", h:"2" }, ang:tri === "45" ? { bl:"45°" } : a === 60 ? { bl:"60°" } : { top:"30°" }, aria:`A special triangle with the ${a}° angle marked` });
  return EXC(Object.assign({ cat:"ex-tri", q:`Use the triangle to find the exact value of ${FA(f, a)}.`, pic, pre:`${FA(f, a)} =`, e, sign:false, slips:exSlips(f, a), why:() => exWhy(f, a), hideNums:[exTxt(e)].filter(t => t.length > 1), chk:{ f, a } },
    modelO({ tab:1, tri, a, f }, "pyth", tri === "45" ? "Half a square" : "Half an equilateral triangle")));
}
/* ---------- the angle from its exact value ---------- */
function exAng(level){
  const L = LVI_[level], f = pick(FNS), a = pick(SPEC), e = exact(f, a);
  const other = f === "tan" ? 90 - a : 90 - a;
  /* no model before the answer: every special triangle shows its own angles, and this question asks for one of them */
  return ONE(Object.assign({ cat:"ex-ang", q:`${TH} is acute and ${FW(f)} ${TH} = ${exHQ(e)}. Find ${TH}.`, ans:a, dp:null, int:true, unit:"°", pre:`${TH} =`,
    slips:a === 45 ? [] : [{ x:other, msg:f === "tan" ? `That's the angle where tan is ${exTxt(exact("tan", other))}: tan grows as the angle grows, so tan 30° is the smaller one.` : `That's the angle where ${COMP[f]} ${TH} = ${exTxt(e)}: in the 30°-60° triangle, ${f === "sin" ? "the side opposite 30° is the short one (1)" : "the side next to 60° is the short one (1)"}.` }],
    why:() => `${f} ${D(a)} = ${exHQ(e)}, from ${a === 45 ? "half a square" : "half an equilateral triangle"}.`, noCalc:true }));
}
/* ---------- complementary angles: sin A = cos(90° − A) ---------- */
function exComp(level){
  const L = LVI_[level], A = pick([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80].filter(x => L > 0 || x % 10 === 0)), B = 90 - A;
  if(L === 0){
    const f = pick(["sin", "cos"]), a = pick([30, 60]), g = COMP[f];
    return ONE(Object.assign({ cat:"ex-comp", q:`Complete: ${FA(f, a)} = ${FW(g)} __°.`, ans:90 - a, dp:null, int:true, unit:"°", pre:`${FA(f, a)} = ${FW(g)}`,
      slips:[{ x:a, msg:`${FW(f)} ${D(a)} and ${FW(g)} ${D(a)} are different: the partner angle is 90° − ${D(a)}.` }, { x:180 - a, msg:"Complementary angles add to 90°, not 180°." }],
      why:() => `In a right triangle the other two angles add to 90°. The side opposite ${D(a)} is next to ${D(90 - a)}, so ${f} ${D(a)} = ${g} ${D(90 - a)}.`, noCalc:true },
      modelO({ tab:2, kind:"comp", f, A:a, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  if(L === 1){
    const f = pick(["sin", "cos"]), g = COMP[f];
    return ONE(Object.assign({ cat:"ex-comp", q:`${IL("x")} is acute and ${FW(g)} ${IL("x")} = ${FA(f, A)}. Find ${IL("x")}.`, ans:B, dp:null, int:true, unit:"°", pre:`${IL("x")} =`,
      slips:[{ x:A, msg:`${g} ${D(A)} isn't ${f} ${D(A)}: the angle with the same value is the complement, 90° − ${D(A)}.` }, { x:180 - A, msg:"Complementary angles add to 90°, not 180°." }],
      why:() => `${f} ${D(A)} = ${g}(90° − ${D(A)}) = ${g} ${D(B)}, so ${IL("x")} = ${D(B)}.`, noCalc:true },
      modelO({ tab:2, kind:"comp", f, A, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  if(L === 2){
    const f = pick(["sin", "cos"]), g = COMP[f];
    return MC(Object.assign({ cat:"ex-comp", q:`Write ${FA(f, A)} as ${g === "sin" ? "the sine" : "the cosine"} of an acute angle.`, opts:[`${FW(g)} ${D(B)}`, `${FW(g)} ${D(A)}`, `${MINUS}${FW(g)} ${D(B)}`, `${FW(g)} ${D(180 - A)}`], two:true,
      msgs:["", "Different ratios of the same angle aren't equal (except at 45°).", "Both are positive: an acute angle is in the first quadrant.", "Complementary angles add to 90°, not 180°."],
      why:() => `${f} A = ${g}(90° − A): ${f} ${D(A)} = ${g} ${D(B)}.`, noCalc:true }, modelO({ tab:2, kind:"comp", f, A, ask:"write" }, "stick", "Reflect the stick in y = x")));
  }
  /* Spicy: reasoning with a value */
  const v = pick([.6, .8, .28, .96, .35, .45]), f = pick(["sin", "cos"]), g = COMP[f];
  return ONE({ cat:"ex-comp", q:`${TH} is acute and ${FW(f)} ${TH} = ${V(v)}. What is ${FW(g)}(90° − ${TH})?`, ans:v, dp:null, tol:.0005, pre:`${FW(g)}(90° − ${TH}) =`,
    slips:[{ x:rd(Math.sqrt(1 - v * v), 4), msg:`That's ${g} ${TH}. The partner angle 90° − ${TH} swaps sin and cos back: ${g}(90° − ${TH}) = ${f} ${TH}.` }],
    why:() => `${g}(90° − ${TH}) = ${f} ${TH}: the side opposite one acute angle of a right triangle is next to the other. So it is ${V(v)}, with no calculator.`, noCalc:true });
}
/* ---------- an expression of exact values (Spicy) ---------- */
const EXPRS = [
  { h:`${FW("sin")} 30° + ${FW("cos")} 60°`, x:1, w:"½ + ½ = 1" },
  { h:`${FW("sin")}<sup>2</sup> 45° + ${FW("cos")}<sup>2</sup> 45°`, x:1, w:"(1/√2)² + (1/√2)² = ½ + ½ = 1" },
  { h:`2 ${FW("sin")} 30° ${FW("cos")} 30°`, x:Math.sqrt(3) / 2, w:"2 × ½ × √3/2 = √3/2" },
  { h:`${FW("tan")} 60° × ${FW("tan")} 30°`, x:1, w:"√3 × 1/√3 = 1" },
  { h:`${FW("cos")}<sup>2</sup> 30° − ${FW("sin")}<sup>2</sup> 30°`, x:.5, w:"¾ − ¼ = ½" },
  { h:`${FW("sin")} 60° ÷ ${FW("cos")} 60°`, x:Math.sqrt(3), w:"(√3/2) ÷ ½ = √3 (it is tan 60°)" },
  { h:`2 ${FW("sin")} 45° ${FW("cos")} 45°`, x:1, w:"2 × 1/√2 × 1/√2 = 2 × ½ = 1" },
  { h:`${FW("sin")} 150° + ${FW("cos")} 240°`, x:0, w:"½ + (−½) = 0" },
  { h:`${FW("tan")} 225° − ${FW("sin")} 270°`, x:2, w:"1 − (−1) = 2" },
  { h:`${FW("cos")} 300° × ${FW("sin")} 330°`, x:-.25, w:"½ × (−½) = −¼" },
  { h:`${FW("cos")} 180° + ${FW("sin")} 210°`, x:-1.5, w:"−1 + (−½) = −3/2" },
  { h:`${FW("tan")} 135° × ${FW("tan")} 315°`, x:1, w:"(−1) × (−1) = 1" }
];
function exExpr(level){
  const E = pick(EXPRS);
  return EXS({ cat:"ex-expr", q:`Find the exact value of ${E.h}.`, pre:`${E.h} =`, e:null, x:E.x, why:() => `${E.w}.`, chk:{ expr:E.h } });
}
/* ---------- spot the mistake ---------- */
function exMis(level){
  const nm = pick(NAMESP), kind = pick(["sign", "rel", "tan"]);
  if(kind === "sign"){
    const f = pick(["sin", "cos"]), qd = pick(QUADS[f]["-1"]), r = pick(SPEC), a = inQuad(qd, r), e = exact(f, a);
    return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA(f, a)} = ${exHQ({ k:e.k, sg:1 })}. What went wrong?`,
      opts:[`The sign: ${f} is negative in ${QWORD(qd)}, so it is ${exHQ(e)}`, `The value: ${f} ${D(r)} is ${exHQ({ k:exact(f, r === 45 ? 60 : 90 - r).k, sg:1 })}, from the other special angle`, `The ratio: in ${QWORD(qd)} it becomes ${COMP[f]}, so it is ${COMP[f]} ${D(r)}`, `Nothing: the related angle is ${D(r)}, so the value is ${exHQ({ k:e.k, sg:1 })}`],
      why:() => exWhy(f, a), noCalc:true }, exModel(f, a, "turn")));
  }
  if(kind === "rel"){
    const f = pick(["sin", "cos"]), qd = pick([2, 3, 4]), r = pick([30, 60]), a = inQuad(qd, r), e = exact(f, a), bad = exact(f, inQuad(qd, 90 - r));
    return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA(f, a)} = ${exHQ(bad)}. What went wrong?`,
      opts:[`The angle: the related angle is ${relCalc(a)}, so the value is ${exHQ(e)}`, `The sign: in ${QWORD(qd)} ${f} has the other sign, so it is ${exHQ({ k:bad.k, sg:-bad.sg })}`, `The ratio: it should be ${FW(COMP[f])} ${D(r)}, the partner ratio`, `Nothing: the related angle is ${D(90 - r)}, so the value is right`],
      why:() => exWhy(f, a), noCalc:true }, exModel(f, a, "quad")));
  }
  const a = pick([135, 315, 120, 300]), e = exact("tan", a);
  return MC(Object.assign({ cat:"ex-mis", q:`${nm} wrote ${FA("tan", a)} = ${exHQ({ k:e.k, sg:1 })}. What went wrong?`,
    opts:[`The sign: tan is negative in ${QWORD(quadrant(a))}, so it is ${exHQ(e)}`, `The value: tan ${D(related(a))} is ${exHQ({ k:e.k === "1" ? "r2" : "h", sg:1 })}, not ${exHQ({ k:e.k, sg:1 })}`, `The angle: tan is undefined at ${D(a)}, so it has no value`, `Nothing: the related angle is ${D(related(a))}, so it is ${exHQ({ k:e.k, sg:1 })}`],
    why:() => exWhy("tan", a), noCalc:true }, exModel("tan", a, "quad")));
}

/* =====================================================================
   TRIGONOMETRIC EQUATIONS — "find the possible angles for a given ratio"
   and "use the sine rule and the area rule to find angles, including
   the ambiguous case". One ratio, two angles: the line y = k (sin), x = k
   (cos) or through the origin with slope k (tan) cuts the unit circle
   twice, at the related angle in the two quadrants with the right sign.
   Sweet and Mild click every solution on the circle (Sweet with the line
   drawn); Medium and Spicy type the list. The model is One Ratio, Two
   Angles' tab 4 (the line across the circle and the graph) or Any
   Triangle's Two answers? tab (the gate).
   ===================================================================== */
const DOM = `0° ≤ ${TH} ≤ 360°`;
const eqH = (f, e, k) => `${FW(f)} ${TH} = ${e ? exHQ(e) : V(k)}`;
/* the tool's tab 4 question for f θ = k */
function eqQ(f, k, st){
  const e = exOf(k);
  if(st) return { tab:4, f:st.f, kind:"step", e:st.e, k:exVal(st.e), st };
  return { tab:4, f, kind:e ? "exact" : "calc", k, e:e || null };
}
const solsTxt = (sols, dp) => listAnd(sols.map(x => (dp == null ? V(Math.round(x * 1e6) / 1e6) : String(Math.round(x))) + "°"));
/* the working, in words */
function eqWhy(f, k, dp){
  const s = solveT(f, k), e = exOf(k);
  if(s.none) return `${f} ${TH} is never ${k > 0 ? "more than 1" : "less than −1"}: the line misses the unit circle, so there are no solutions.`;
  if(s.axis) return `The line meets the unit circle on an axis: ${TH} = ${solsTxt(s.sols, null)}${s.sols.includes(0) && s.sols.includes(360) ? " (0° and 360° are the same point)" : ""}.`;
  const r = e ? Math.round(s.rel) : s.rel, rS = e ? `${r}°` : `${fx(r, 2)}°`, qs = s.quads;
  const ln = qs.map(q => q === 1 ? rS : q === 2 ? `180° − ${rS}` : q === 3 ? `180° + ${rS}` : `360° − ${rS}`);
  return `The related angle: ${e ? `${f} ${rS} = ${exTxt({ k:e.k, sg:1 })}` : `${f}⁻¹ ${V(Math.abs(k))} ≈ ${rS}`}. ${f} ${TH} is ${k > 0 ? "positive" : "negative"} in quadrants ${qs[0]} and ${qs[1]}, so ${TH} = ${ln[0]} or ${ln[1]}: ${TH} = ${solsTxt(s.sols, dp)}.`;
}
/* ---------- click every solution (Sweet: the line is drawn; Mild: it isn't) ---------- */
function eqClick(level, o){
  const L = LVI_[level];
  let f, e;
  if(o && o.axis){ [f, e] = pick([["sin", { k:"1", sg:1 }], ["sin", { k:"0", sg:0 }], ["cos", { k:"1", sg:-1 }], ["cos", { k:"0", sg:0 }], ["sin", { k:"1", sg:-1 }]].filter((x, i) => L > 0 || i === 0)); }
  else if(L === 0){ f = o && o.f || pick(["sin", "cos"]); e = { k:pick(["h", "r2", "r3h"]), sg:1 }; }
  else { f = o && o.f || pick(FNS); e = { k:pick(T4EX[f]), sg:o && o.sg || (Math.random() < .6 ? -1 : 1) }; }
  const k = exVal(e), s = solveT(f, k), kM = exTxt(e);
  const q = `Solve ${eqH(f, e)} for ${DOM}.`;
  return PTS(Object.assign({ cat:"eq-click", q, f, k, kLab:f === "sin" ? `‹y› = ${kM}` : f === "cos" ? `‹x› = ${kM}` : `slope ${kM}`, sols:s.sols, line:L === 0, labels:"sel",
    why:() => eqWhy(f, k, null), hideNums:s.sols.map(x => x + "°") }, modelO(eqQ(f, k), L === 0 ? "count" : "line", "The line across the circle and the graph")));
}
/* ---------- how many solutions? ---------- */
function eqCount(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS);
  const k = f === "tan" ? pick([-3.2, -.6, .4, 2.5]) : pick(L === 0 ? [.3, .6, -.4, 1.4, 1, .8] : [.35, -.65, -1.3, 1.2, -1, .9, -.2]);
  const kk = f === "cos" && k === 1 ? .7 : k, n = solveT(f, kk).sols.length;
  return MC(Object.assign({ cat:"eq-count", q:`How many solutions does ${eqH(f, exOf(kk), kk)} have for ${DOM}?`, opts:["0", "1", "2", "3"], right:n, keep:true, row:true,
    why:() => Math.abs(kk) > 1 && f !== "tan" ? `${f} ${TH} is never ${kk > 0 ? "more than 1" : "less than −1"}: the line misses the unit circle.` : n === 1 ? `The line just touches the unit circle at one point: ${TH} = ${solveT(f, kk).sols[0]}°.` : `The line cuts the unit circle twice: one ratio, two angles.` },
    modelO(eqQ(f, kk), "line", "The line across the circle and the graph")));
}
/* ---------- which two quadrants? ---------- */
function eqQuads(level){
  const L = LVI_[level], f = L === 0 ? pick(["sin", "cos"]) : pick(FNS), sg = Math.random() < .55 ? -1 : 1, qs = QUADS[f][sg];
  const all = [[1, 2], [2, 3], [3, 4], [1, 4], [2, 4], [1, 3]], nm = p => `${QW[p[0]]} and ${QW[p[1]]}`;
  const opts = [nm(qs)].concat(shuffle(all.filter(p => !(p[0] === qs[0] && p[1] === qs[1]))).slice(0, 3).map(nm));
  const e = { k:pick(T4EX[f]), sg };
  /* no model: any line across the circle shows the two quadrants, which is the question */
  return MC(Object.assign({ cat:"eq-quads", q:`${FW(f)} ${TH} is ${sg > 0 ? "positive" : "negative"}. Which two quadrants can ${TH} be in?`, opts, two:true,
    why:() => `${f === "sin" ? "sin is up: " + (sg > 0 ? "above" : "below") + " the x-axis" : f === "cos" ? "cos is across: " + (sg > 0 ? "right of" : "left of") + " the y-axis" : "tan is up ÷ across: " + (sg > 0 ? "the same signs" : "different signs")}, so the ${nm(qs)} quadrants.` }));
}
/* ---------- the related angle first ---------- */
function eqRel(level){
  const f = pick(FNS), e = { k:pick(T4EX[f]), sg:-1 }, k = exVal(e), s = solveT(f, k), r = Math.round(s.rel);
  return ONE(Object.assign({ cat:"eq-rel", q:`To solve ${eqH(f, e)} for ${DOM}, what is the related angle?`, ans:r, dp:null, int:true, unit:"°", pre:"related angle =",
    slips:[{ x:s.sols[0], msg:"That's one of the solutions. The related angle is the acute angle with the same size of value: ignore the sign." }, { x:90 - r, msg:`${f} ${D(90 - r)} = ${exTxt(exact(f, 90 - r))}: check the special triangle.` }],
    why:() => `Ignore the sign: ${f} ${D(r)} = ${exTxt({ k:e.k, sg:1 })}, so the related angle is ${D(r)}. (Then the sign picks the quadrants: ${QUADS[f]["-1"].join(" and ")}.)`, noCalc:true },
    modelO(eqQ(f, k), "count", "The line across the circle and the graph")));
}
/* ---------- solve it: the list typed (Medium and Spicy) ---------- */
function eqSlips(f, k, dp){
  const s = solveT(f, k), out = [];
  if(s.none || s.axis) return out;
  const r = s.rel, R0 = x => dp == null ? Math.round(x * 1e6) / 1e6 : Math.round(x);
  /* the related angle in the other pairs of quadrants */
  [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]].forEach(p => {
    if(p[0] === s.quads[0] && p[1] === s.quads[1]) return;
    out.push({ list:p.map(q => R0(inQuad(q, r))), msg:`Check the quadrants: ${f} is ${k > 0 ? "positive" : "negative"} in quadrants ${s.quads.join(" and ")}, not ${p.join(" and ")}.` });
  });
  return out;
}
function eqExact(level, o){
  const L = LVI_[level];
  let f, e;
  if(o && o.axis){ [f, e] = pick([["tan", { k:"0", sg:0 }], ["sin", { k:"1", sg:-1 }], ["cos", { k:"0", sg:0 }], ["sin", { k:"0", sg:0 }], ["cos", { k:"1", sg:-1 }]]); }
  else { f = o && o.f || pick(FNS); e = { k:pick(T4EX[f]), sg:o && o.sg || (Math.random() < .65 ? -1 : 1) }; }
  const k = exVal(e), s = solveT(f, k);
  return ANGS(Object.assign({ cat:"eq-exact", q:`Solve ${eqH(f, e)} for ${DOM}.`, sols:s.sols, dp:null, slips:eqSlips(f, k, null), why:() => eqWhy(f, k, null), noCalc:true, chk:{ f, k },
    hideNums:s.sols.map(x => x + "°") }, L === 2 ? modelO(eqQ(f, k), "rel", "The line across the circle and the graph", k > 0 ? { maskV:ortMask.concat(["relRes"]) } : null) : {}));
}
function eqCalc(level, o){
  const L = LVI_[level], f = o && o.f || pick(FNS);
  let k, s;
  for(let t = 0; t < 60; t++){
    k = f === "tan" ? rd(.3 + Math.random() * 3.2, 1) : rd(.12 + Math.random() * .82, 2);
    if(Math.random() < .6) k = -k;
    if(exOf(k)) continue;
    s = solveT(f, k);
    if(s.sols.some(x => Math.abs(x % 1 - .5) < .08)) continue;
    break;
  }
  const radR = Math.abs(f === "sin" ? Math.asin(Math.abs(k)) : f === "cos" ? Math.acos(Math.abs(k)) : Math.atan(Math.abs(k)));
  return ANGS(Object.assign({ cat:"eq-calc", q:`Solve ${eqH(f, null, k)} for ${DOM}. Give the angles to the nearest degree.`, sols:s.sols, dp:0, slips:eqSlips(f, k, 0), rad:radR, chk:{ f, k },
    why:() => eqWhy(f, k, 0), hideNums:s.sols.map(x => Math.round(x) + "°") }, L === 2 ? modelO(eqQ(f, k), "count", "The line across the circle and the graph", { maskV:ortMask.concat(["relRes"]) }) : {}));
}
function eqStep(level){
  const st = pick(STEPS4), k = exVal(st.e), s = solveT(st.f, k), L = LVI_[level];
  const h = st.h.replace(/√\{([^}]*)\}/g, (m, x) => RT(x)).replace(/sin θ|cos θ|tan θ/g, m => `${FW(m.slice(0, 3))} ${TH}`);
  return ANGS(Object.assign({ cat:"eq-step", q:`Solve ${h} for ${DOM}.`, sols:s.sols, dp:null, slips:eqSlips(st.f, k, null).concat([{ list:solveT(st.f, -k).sols, msg:"Check the sign when you move the number across: the ratio on its own is " + exTxt(st.e) + "." }]),
    why:() => `${st.how}: ${st.f} ${TH} = ${exTxt(st.e)}. ${eqWhy(st.f, k, null)}`, noCalc:true, hideNums:s.sols.map(x => x + "°"), chk:{ f:st.f, k, st:st.h } },
    L === 2 ? modelO(eqQ(st.f, k, st), "first", "Get the ratio on its own") : {}));
}
/* ---------- the ambiguous case: the sine rule for an angle ---------- */
const atMask = ["ans", "ansS", "ansA", "ansT", "cRes", "a1", "a2", "cRes2"];
function eqAmb(level, o){
  const L = LVI_[level], want = o && o.cse || (L === 2 ? pick(["two", "two", "one"]) : pick(["two", "two", "one", "none"]));
  const set = atSet(5, { k5:"sine", n5:want === "two" ? "two" : "mix" });
  Object.assign(AT.S.set, set);
  for(let t = 0; t < 300; t++){
    const q = AT.makeQ(5, set);
    if(!q || q.kind !== "sine" || q.cse !== want || !AT.okQ(q).ok) continue;
    const R = AT.derive(q);
    if(R.cse !== want) continue;
    if(R.ang1 != null && (Math.abs(R.ang1 % 1 - .5) < .08)) continue;
    const sols = R.cse === "none" ? [] : R.cse === "two" ? [R.ang1, R.ang2] : [R.ang1];
    const N = r => R.N(r), n = r => R.n(r), u = R.u;
    const tri = ["L", "R", "T"].map(N).sort().join("");
    const qT = `In triangle ${IL(tri)}, ∠${IL(N("L"))} = ${vs(q.g.aL)}°, ${IL(n("R"))} = ${vs(q.g.sR)} ${u} and ${IL(n("L"))} = ${vs(q.g.sL)} ${u}. Find every possible size of ∠${IL(N("R"))}, to the nearest degree.`;
    const slips = R.cse === "two" ? [{ list:[Math.round(R.ang1)], msg:`That's one triangle. The obtuse angle 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}° has the same sine, and ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is less than 180°, so it fits too: two triangles.` }]
      : R.cse === "one" ? [{ list:[Math.round(R.ang1), Math.round(R.ang2)], msg:`The obtuse angle doesn't fit: ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is more than 180°. Only one triangle.` }, { list:[Math.round(R.ang2)], msg:`The obtuse angle doesn't fit: ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° is more than 180°. The angle is ${Math.round(R.ang1)}°.` }] : [];
    const why = () => R.cse === "none" ? `sin ${N("R")} = ${vs(q.g.sR)} × sin ${vs(q.g.aL)}° ÷ ${vs(q.g.sL)} ≈ ${fx(R.sv, 4)}, which is more than 1: no angle has a sine more than 1, so no triangle fits (the ${vs(q.g.sL)} ${u} side is shorter than the height ${fx(R.h, 2)}).`
      : `sin ${N("R")} = ${vs(q.g.sR)} × sin ${vs(q.g.aL)}° ÷ ${vs(q.g.sL)} ≈ ${fx(R.sv, 4)}, so ${N("R")} ≈ ${Math.round(R.ang1)}° or 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}°. ${R.cse === "two" ? `${vs(q.g.aL)}° + ${Math.round(R.ang2)}° < 180°, so both fit: two triangles.` : `But ${vs(q.g.aL)}° + ${Math.round(R.ang2)}° > 180°: only ${Math.round(R.ang1)}° fits.`}`;
    return ANGS(Object.assign({ cat:"eq-amb", q:qT, sols, dp:0, range:[0, 180], slips, pre:`∠${IL(N("R"))} ≈`, why, rad:R.sv <= 1 ? Math.asin(R.sv) : null, chk:{ amb:{ A:q.g.aL, b:q.g.sR, a:q.g.sL } } },
      L === 2 ? { eng:"any", mq:q, R, set:Object.assign({}, set), stop:"sinB", maskV:atMask, view:"Two answers? The gate" } : {}));
  }
  return null;
}
/* ---------- an angle from the area (Spicy): sin C = 2 × area ÷ (ab), both angles fit ---------- */
function eqArea(level){
  const set = atSet(5, { k5:"area" }); Object.assign(AT.S.set, set);
  for(let t = 0; t < 300; t++){
    const q = AT.makeQ(5, set);
    if(!q || q.kind !== "area" || !AT.okQ(q).ok) continue;
    const R = AT.derive(q);
    if(Math.abs(R.ang1 % 1 - .5) < .08) continue;
    const N = r => R.N(r), n = r => R.n(r), u = R.u;
    const tri = ["L", "R", "T"].map(N).sort().join("");
    return ANGS({ cat:"eq-amb", q:`Triangle ${IL(tri)} has ${IL(n("T"))} = ${vs(q.g.sT)} ${u}, ${IL(n("R"))} = ${vs(q.g.sR)} ${u} and an area of ${vs(q.g.area)} ${u}². Find every possible size of ∠${IL(N("L"))}, the angle between those two sides, to the nearest degree.`,
      sols:[R.ang1, R.ang2], dp:0, range:[0, 180], pre:`∠${IL(N("L"))} ≈`, rad:Math.asin(R.sv), chk:{ area:{ a:q.g.sT, b:q.g.sR, S:q.g.area } },
      slips:[{ list:[Math.round(R.ang1)], msg:`That's one. sin ${N("L")} = ${fx(R.sv, 4)} is also the sine of 180° − ${Math.round(R.ang1)}° = ${Math.round(R.ang2)}°, and two sides with any angle between them make a triangle: both fit.` }],
      why:() => `Area = ½ab sin C, so sin ${N("L")} = 2 × ${vs(q.g.area)} ÷ (${vs(q.g.sT)} × ${vs(q.g.sR)}) ≈ ${fx(R.sv, 4)}: ${N("L")} ≈ ${Math.round(R.ang1)}° or ${Math.round(R.ang2)}°. Both fit.` });
  }
  return null;
}
/* ---------- spot the mistake ---------- */
function eqMis(level){
  const nm = pick(NAMESP), kind = pick(["one", "calc", "quads"]);
  if(kind === "one"){
    const f = pick(["sin", "cos"]), e = { k:pick(["h", "r2", "r3h"]), sg:pick([1, -1]) }, s = solveT(f, exVal(e));
    return MC(Object.assign({ cat:"eq-mis", q:`${nm} solved ${eqH(f, e)} for ${DOM} and wrote ${TH} = ${s.sols[0]}°. What went wrong?`,
      opts:[`There's another angle, ${s.sols[1]}°: ${f} is ${e.sg > 0 ? "positive" : "negative"} in two quadrants`, `Nothing: ${s.sols[0]}° is the only angle from 0° to 360° with this ${f}`, `${s.sols[0]}° is wrong: the angle is ${(s.sols[0] + 180) % 360}°, half a turn on`, `There's another angle, ${f === "sin" ? 360 - s.sols[0] : 180 - s.sols[0]}°: the reflection of the stick`],
      why:() => eqWhy(f, exVal(e), null), noCalc:true }, modelO(eqQ(f, exVal(e)), "count", "The line across the circle and the graph")));
  }
  if(kind === "calc"){
    const k = -pick([.3, .4, .6, .7, .2]), s = solveT("sin", k), c = Math.round(asinD(k));
    return MC({ cat:"eq-mis", q:`${nm} solved ${eqH("sin", null, k)} for ${DOM} on the calculator and wrote ${TH} = ${D(c)}. What went wrong?`,
      opts:[`${D(c)} isn't from 0° to 360°: the angles are ${solsTxt(s.sols, 0)}`, `Nothing: ${D(c)} is what sin⁻¹ gives, so it is the answer`, `The calculator should be in radians, not degrees`, `It should be ${D(-c)}: the sign was dropped`], two:true,
      why:() => `sin⁻¹ gives an angle from −90° to 90°. Use the related angle, ${Math.round(s.rel)}°, in the quadrants where sin is negative (3 and 4): ${solsTxt(s.sols, 0)}.` });
  }
  const f = "tan", r = pick([30, 45, 60]), e = { k:{ 30:"ir3", 45:"1", 60:"r3" }[r], sg:-1 }, s = solveT(f, exVal(e));
  return MC(Object.assign({ cat:"eq-mis", q:`${nm} solved ${eqH(f, e)} for ${DOM} and wrote ${TH} = ${180 - r}° and ${180 + r}°. What went wrong?`,
    opts:[`${180 + r}° is in the third quadrant, where tan is positive: the angles are ${s.sols[0]}° and ${s.sols[1]}°`, `Nothing: tan is negative in the second and third quadrants`, `There's a third angle too: tan repeats every 90°`, `The related angle should be ${90 - r}°, measured to the y-axis`], two:true,
    why:() => eqWhy(f, exVal(e), null), noCalc:true }, modelO(eqQ(f, exVal(e)), "count", "The line across the circle and the graph")));
}

/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   The unit circle and graphs: read P, the signs, related angles in the
   second quadrant, read a graph, sin(180° − A) (Sweet); tan from P, all
   four quadrants, the graphs' symmetry, cos and tan of 180° − A, m = tan θ
   (Mild); which quadrant, any related angle, negative angles, how many
   crossings, an angle from a gradient, mistakes (Medium); one coordinate
   and Pythagoras, past 360°, sin(−θ), a negative gradient (Spicy).
   Exact values: 0° to 90° from the cards and the special triangles
   (Sweet); any multiple of 30° or 45° with its sign, from the cards
   (Mild); typed, negative angles, complementary angles, mistakes
   (Medium); typed, past 360°, expressions (Spicy).
   Equations: click the solutions with the line drawn (Sweet); without
   it, negative values and tan (Mild); typed exactly and with the
   calculator, one step first, the ambiguous case (Medium); the axes, the
   area rule, no triangle (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  uc:{
    sweet:[() => ucPoint("sweet", { f:"sin" }), () => ucSign("sweet"), () => ucRel("sweet"), () => ucGraph("sweet", { kind:"read" }), () => ucSupp("sweet"),
      () => ucPoint("sweet", { f:"cos" }), () => ucSign("sweet"), () => ucRel("sweet"), () => ucGraph("sweet", { kind:"read" }), () => ucSupp("sweet")],
    mild:[() => ucPoint("mild", { f:"tan" }), () => ucSign("mild"), () => ucRel("mild"), () => ucGraph("mild", { kind:"other" }), () => ucSupp("mild"),
      () => ucGrad("mild", { kind:"m" }), () => ucSign("mild"), () => ucRel("mild"), () => ucGraph("mild", { kind:"count" }), () => ucSupp("mild")],
    medium:[() => ucWhichQ("medium"), () => ucRel("medium"), () => ucSame("medium", { kind:"neg" }), () => ucGraph("medium", { kind:"count" }), () => ucSupp("medium"),
      () => ucGrad("medium", { kind:"ang" }), () => ucMis("medium"), () => ucGraph("medium", { kind:"undef" }), () => ucRel("medium"), () => ucSame("medium", { kind:"neg" })],
    spicy:[() => ucPyth("spicy"), () => ucSame("spicy", { kind:"past" }), () => ucGrad("spicy", { kind:"neg" }), () => ucMis("spicy"), () => ucGraph("spicy", { kind:"both" }),
      () => ucRel("spicy"), () => ucNegF("spicy"), () => ucWhichQ("spicy"), () => ucSame("spicy", { kind:"neg" }), () => ucGrad("spicy", { kind:"m" })]
  },
  ex:{
    sweet:[() => exVal1("sweet"), () => exTri("sweet", { kind:"diag" }), () => exVal1("sweet"), () => exAng("sweet"), () => exComp("sweet"),
      () => exTri("sweet", { kind:"read" }), () => exVal1("sweet"), () => exTri("sweet", { kind:"height" }), () => exVal1("sweet"), () => exComp("sweet")],
    mild:[() => exVal1("mild", { q:2 }), () => exVal1("mild", { q:3 }), () => exComp("mild"), () => exVal1("mild", { axis:true }), () => exAng("mild"),
      () => exVal1("mild", { q:4 }), () => exTri("mild", { kind:"read" }), () => exVal1("mild", { q:2 }), () => exComp("mild"), () => exVal1("mild", { q:pick([3, 4]) })],
    medium:[() => exVal1("medium", { q:2 }), () => exVal1("medium", { q:3 }), () => exVal1("medium", { neg:true }), () => exMis("medium"), () => exComp("medium"),
      () => exVal1("medium", { q:4 }), () => exVal1("medium", { axis:true, f:"tan" }), () => exVal1("medium", { neg:true }), () => exMis("medium"), () => exVal1("medium", { q:pick([2, 3, 4]) })],
    spicy:[() => exVal1("spicy", { past:true }), () => exExpr("spicy"), () => exVal1("spicy", { neg:true }), () => exExpr("spicy"), () => exMis("spicy"),
      () => exVal1("spicy"), () => exExpr("spicy"), () => exComp("spicy"), () => exVal1("spicy", { past:true }), () => exExpr("spicy")]
  },
  eq:{
    sweet:[() => eqClick("sweet", { f:"sin" }), () => eqCount("sweet"), () => eqClick("sweet", { f:"cos" }), () => eqQuads("sweet"), () => eqClick("sweet", { f:"sin" }),
      () => eqCount("sweet"), () => eqClick("sweet", { f:"cos" }), () => eqQuads("sweet"), () => eqClick("sweet", { axis:true }), () => eqClick("sweet")],
    mild:[() => eqClick("mild", { f:"sin", sg:-1 }), () => eqRel("mild"), () => eqClick("mild", { f:"cos", sg:-1 }), () => eqCount("mild"), () => eqClick("mild", { f:"tan", sg:1 }),
      () => eqQuads("mild"), () => eqClick("mild", { f:"tan", sg:-1 }), () => eqRel("mild"), () => eqClick("mild", { axis:true }), () => eqClick("mild", { f:"cos" })],
    medium:[() => eqExact("medium", { f:"sin" }), () => eqCalc("medium", { f:"cos" }), () => eqStep("medium"), () => eqAmb("medium", { cse:"two" }), () => eqMis("medium"),
      () => eqExact("medium", { f:"tan" }), () => eqCalc("medium", { f:"sin" }), () => eqCount("medium"), () => eqExact("medium", { f:"cos", sg:-1 }), () => eqAmb("medium")],
    spicy:[() => eqStep("spicy"), () => eqCalc("spicy", { f:"tan" }), () => eqAmb("spicy"), () => eqExact("spicy", { axis:true }), () => eqArea("spicy"),
      () => eqMis("spicy"), () => eqCalc("spicy", { f:"cos" }), () => eqStep("spicy"), () => eqAmb("spicy", { cse:pick(["one", "none"]) }), () => eqExact("spicy", { f:"sin", sg:-1 })]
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
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 200) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 140) : "") + "|" + String(it.pic).length;
const MIXPAT = ["uc", "ex", "eq", "uc", "ex", "eq", "uc", "ex", "eq", "eq"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["uc", "ex", "eq"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(Math.min(take[k].length - 1, rnd(0, 2)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), items = [];
  const tryMake = f => { for(let t = 0; t < 14; t++){ try{ const it = f(); if(it && !seen.has(sigOf(it))) return it; } catch(e){ if(window.__TDQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]);
    if(!it) return;
    seen.add(sigOf(it)); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: a tool's engine (One Ratio, Two Angles or Any
   Triangle), its steps, its board, and the cards it puts on top of the
   board (the calculator's keys). The steps that need the class (a vote,
   the exact value cards, a stick, a line or a gate to drag) aren't part
   of the model.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled) return lastStepM();
  if(MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* steps that need the class (a vote, sorting, filling the gaps) aren't part of the model */
const DROP = { ort:new Set(["guess", "drag", "cards"]), any:new Set(["guess", "drag"]) };
function dropSteps(eng){
  const st = E.ST, keep = st.filter(s => !DROP[eng].has(s.id));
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
  Object.assign(S, { vote:null, live:null, drag:null, tw:null, calc:false, card:null });
  E.buildSteps(); dropSteps(it.eng); if(E.reset) E.reset();
  $("boardCard").dataset.eng = it.eng;
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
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
  E.layoutBoard(); E.renderBoard();
  try{ E.renderOverlay(); } catch(e){ if(window.__TDQ_DEBUG__) console.error(e); }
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
/* the model's "Press them on the calculator" (shown once the question is checked) plays the keys on the docked calculator */
$("bOv").addEventListener("click", e => {
  const b = e.target.closest('[data-act="keys"]'); if(!b || !MQ || !MQ.settled) return;
  Calc.play(b.dataset.keys.split(","));
});

/* =====================================================================
   MARKING — a number is right when it equals the answer at the decimal
   places asked; an exact value when it is the same number (1/√2 and √2/2
   both), written simply; a set of angles when it is exactly the set
   (0° and 360° are both in 0° ≤ θ ≤ 360°). A nudge and an unreadable or
   unfinished answer are free: a decimal for an exact value, √12 or 2/4
   not simplified, the calculator in radians, an angle outside 0° to
   360°, an angle not rounded to the nearest degree. A slip that matches a
   known mistake (the sign, sin for cos, the other special angle, one
   angle of two, the wrong quadrants) says so.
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
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
/* ---------- an exact value from the cards ---------- */
const cardVal = (s, i) => { const c = CARDS[i]; if(!c) return null; return c.k === "0" ? { k:"0", sg:0 } : c.k === "und" ? { k:"und", sg:1 } : { k:c.k, sg:s.sign ? s.sg : 1 }; };
function markExc(s){
  if(s.sel == null) return { invalid:"Choose a card." };
  const c = CARDS[s.sel];
  if(s.sign && c.k !== "0" && c.k !== "und" && s.sg == null) return { invalid:"Choose the sign too: is it positive or negative?" };
  const v = cardVal(s, s.sel), ok = exSame(v, s.e);
  if(ok) return { ok:true, marks:{ ok:true } };
  const sl = (s.slips || []).find(o => exSame(o.e, v));
  return { ok:false, marks:{ ok:false }, fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* ---------- an exact value typed ---------- */
function markExs(s){
  const r = readExact(s.vals[0], s.vals[1], s.und), x = s.x, und = s.e && s.e.k === "und";
  if(r.err) return { invalid:r.err === "empty" ? "Type your answer first (or press undefined)." : EX_MSG[r.err] || EX_MSG.read };
  if(r.und) return und ? { ok:true, marks:{ ok:true } } : { ok:false, marks:{ ok:false }, fix:"It has a value: the point isn't on the y-axis, so nothing is divided by 0. " + s.why() };
  if(und){ return { ok:false, marks:{ ok:false }, fix:"At this angle the point is on the y-axis: across (cos) is 0, and tan = up ÷ across divides by 0. Press undefined. " + s.why() }; }
  if(r.dec){
    if(Math.abs(r.x - x) < .006) return { nudge:"That's the decimal from the calculator. Give the EXACT value: a fraction, and the √ key for a root (like √3 over 2)." };
    if(Math.abs(r.x + x) < .006) return { ok:false, marks:{ ok:false }, fix:"Check the sign. And give the exact value, not a decimal. " + s.why() };
    return { ok:false, marks:{ ok:false }, fix:s.why() };
  }
  if(Math.abs(r.x - x) < 1e-9){
    const I = r.info;
    if(I.terms > 1) return { nudge:"Right value: now write it as one number, worked out." };
    if(I.prod) return { nudge:"Right value: now multiply it out (√2 × √2 = 2)." };
    if(I.wholeRoot.length) return { nudge:`Right value: √${I.wholeRoot[0]} is a whole number, so write it without the root.` };
    if(I.unsimp.length){ const p = sqPart(I.unsimp[0]); return { nudge:`Right value: simplify √${I.unsimp[0]} = ${p.k}√${p.m} first.` }; }
    if(I.sameRoot) return { nudge:"Right value: the same root is on the top and the bottom, so it cancels. Simplify it." };
    if(I.fracSimp) return { nudge:`Right value: simplify the fraction (divide the top and the bottom by ${I.fracSimp}).` };
    return { ok:true, marks:{ ok:true } };
  }
  const sl = (s.slips || []).find(o => o.e && Math.abs(exVal(o.e) - r.x) < 1e-9);
  if(Math.abs(r.x + x) < 1e-9 && !sl) return { ok:false, marks:{ ok:false }, fix:"Check the sign. " + s.why() };
  return { ok:false, marks:{ ok:false }, fix:(sl ? sl.msg + " " : "") + s.why() };
}
/* ---------- click every solution ---------- */
function markPts(s){
  const sel = new Set(s.sel);
  if(!sel.size) return { invalid:"Click the points on the circle where it is true (every one)." };
  const right = new Set(s.pts), miss = s.pts.filter(a => !sel.has(a)), extra = [...sel].filter(a => !right.has(a));
  const marks = {};
  sel.forEach(a => { marks[a] = right.has(a) ? "ok" : "bad"; });
  if(!miss.length && !extra.length) return { ok:true, marks:{ ok:true, pts:marks } };
  miss.forEach(a => { marks[a] = "miss"; });
  let msg = "";
  if(extra.length){ const a = extra[0], e = exact(s.f, a); msg = `${a}° isn't a solution: ${s.f} ${a}° = ${e ? exTxt(e) : V(rd(FN[s.f](a), 3))}. `; }
  else if(miss.length) msg = s.pts.length === 2 ? `That's one of them. One ratio, two angles: ${s.f} is ${s.k > 0 ? "positive" : s.k < 0 ? "negative" : "0"} at two points on the circle. ` : `There's more than one: look for every point. `;
  return { ok:false, marks:{ ok:false, pts:marks }, fix:msg + s.why() };
}
/* ---------- a list of angles typed ---------- */
function markAngs(s){
  const T = s.sols.map(x => s.dp === 0 ? Math.round(x) : Math.round(x * 1e6) / 1e6);
  if(s.noneOn){
    if(!T.length) return { ok:true, marks:[true] };
    return { ok:false, marks:[false], fix:`There are solutions. ${s.why()}` };
  }
  if(empty(s.vals[0])) return { invalid:"Type every angle, with commas between them (or press No solutions)." };
  const r = readAngles(s.vals[0]);
  if(r.err) return { invalid:"Type the angles as numbers with commas between them, like 30, 150." };
  const list = [...new Set(r.list)];
  const [lo, hi] = s.range;
  const out = list.find(v => v < lo - 1e-9 || v > hi + 1e-9);
  if(out != null){
    if(hi === 180) return { nudge:`An angle in a triangle is between 0° and 180°: ${V(out)}° can't be one.` };
    const m = ((out % 360) + 360) % 360;
    return { nudge:`Every angle must be from 0° to 360°: ${V(out)}° ends in the same place as ${V(rd(m, 2))}°.` };
  }
  if(s.rad != null && list.some(v => Math.abs(v - s.rad) < .02 || Math.abs(v - rd(s.rad, 1)) < .051)) return { nudge:RADMSG };
  if(s.dp === 0 && r.dpMax > 0){
    const rr = list.map(v => Math.round(v));
    if(rr.every(v => T.some(t => Math.abs(t - v) < 1e-9)) || list.some(v => !Number.isInteger(v) && T.some(t => Math.abs(Math.round(v) - t) < 1e-9))) return { nudge:"Give the angles to the nearest degree." };
  }
  if(!T.length) return { ok:false, marks:[false], fix:s.why() };
  const has = v => list.some(x => Math.abs(x - v) < 1e-6), inT = v => T.some(t => Math.abs(t - v) < 1e-6);
  const miss = T.filter(t => !has(t)), extra = list.filter(v => !inT(v));
  if(!miss.length && !extra.length) return { ok:true, marks:[true] };
  const same = L => L.length === list.length && L.every(v => has(v));
  const sl = s.slips.find(o => same(o.list.map(v => s.dp === 0 ? Math.round(v) : Math.round(v * 1e6) / 1e6)));
  if(sl) return { ok:false, marks:[false], fix:sl.msg + " " + s.why() };
  let msg = "";
  if(!extra.length && miss.length){
    if(miss.length === 1 && Math.abs(miss[0] - 360) < 1e-9 && has(0)) msg = "0° and 360° are the same point on the circle, but both are from 0° to 360°: include both. ";
    else if(miss.length === 1 && Math.abs(miss[0]) < 1e-9 && has(360)) msg = "0° and 360° are the same point on the circle, but both are from 0° to 360°: include both. ";
    else msg = `That's ${list.length === 1 ? "one of them" : "some of them"}: there ${miss.length === 1 ? "is one more" : "are more"}. `;
  } else if(extra.length) msg = `${V(extra[0])}° isn't one. `;
  return { ok:false, marks:[false], fix:msg + s.why() };
}
function markStep(it, s){
  if(s.t === "exc") return markExc(s);
  if(s.t === "exs") return markExs(s);
  if(s.t === "pts") return markPts(s);
  if(s.t === "angs") return markAngs(s);
  if(s.t === "fields"){
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok, msg = s.opts[s.sel].msg;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : (msg ? msg + " " : "") + s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
/* a typed √ hangs below the line in most maths fonts: every one on the card is drawn as a tick and a bar over what it covers */
const RAD_RE = /√(\d[\d,]*(?:\.\d+)?|\([^()]*\)|[A-Za-z][A-Za-z0-9²]*)/g;
function radify(root){
  if(!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode:n => n.nodeValue.includes("√") && !n.parentNode.closest("svg, .rt") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const nodes = []; while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; if(!RAD_RE.test(s)) return; RAD_RE.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while((m = RAD_RE.exec(s))){
      if(m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const r = document.createElement("span"); r.className = "rt";
      r.innerHTML = `<svg class="rtT" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.4 L3 10.6 L6.2 19 L10 0.9" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span class="rtV"></span>`;
      r.lastChild.textContent = m[1].replace(/^\((.*)\)$/, "$1");
      r.setAttribute("aria-label", "square root of " + m[1]);
      frag.appendChild(r); last = m.index + m[0].length;
    }
    if(last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    n.parentNode.replaceChild(frag, n);
  });
}
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; radify(f); }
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
/* ---------- an exact value from the cards (Sweet and Mild): the eight cards of One Ratio, Two Angles, and the sign at Mild ---------- */
function excHTML(it, s){
  const locked = s.last || s.skipped, chosen = s.sel != null ? cardVal(s, s.sel) : null;
  const slot = chosen ? exHQ(chosen.k === "0" || chosen.k === "und" || !s.sign ? chosen : (s.sg == null ? { k:chosen.k, sg:1 } : chosen)) : `<span class="exQ">?</span>`;
  const signPend = s.sign && chosen && chosen.k !== "0" && chosen.k !== "und" && s.sg == null;
  let h = `<div class="eqLine exLine"><span class="ansW">${s.pre}</span> <span class="exSlot${s.marks ? (s.marks.ok ? " right" : " wrong") : ""}${signPend ? " pend" : ""}">${signPend ? `<span class="exQ">±</span>` : ""}${slot}</span></div>`;
  if(s.sign){
    const sb = (v, t) => `<button type="button" class="sgnBtn${s.sg === v ? " on" : ""}" data-sg="${v}"${locked || (chosen && (chosen.k === "0" || chosen.k === "und")) ? " disabled" : ""}>${t}</button>`;
    h += `<div class="sgnRow"><span class="sgnLab">Sign</span>${sb(1, "+ positive")}${sb(-1, `${MINUS} negative`)}</div>`;
  }
  h += `<div class="exCards" role="group" aria-label="Exact value cards">` + CARDS.map((c, i) => {
    const on = s.sel === i, done = s.first !== null, isRight = exSame({ k:c.k, sg:c.k === "0" ? 0 : 1 }, { k:s.e.k, sg:s.e.k === "0" ? 0 : 1 });
    const cls = (on ? " on" : "") + (done && on ? (s.marks && s.marks.ok ? " ok" : " no") : "") + (done && !(s.marks && s.marks.ok) && isRight && (s.last || it.settled) ? " right" : "");
    return `<button type="button" class="exCard${cls}" data-card="${i}"${locked ? " disabled" : ""} aria-pressed="${on}">${exHQ({ k:c.k, sg:c.k === "0" ? 0 : 1 })}</button>`;
  }).join("") + `</div>`;
  if(!locked) h += `<div class="typeHint">${s.sign ? "Choose the card for the size of the value, and its sign." : "Choose the card."} No calculator: use the special triangles.</div>`;
  return h;
}
/* ---------- an exact value typed (Medium and Spicy): the Surds family's maths box, top over bottom ---------- */
function exsHTML(it, s){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks.ok ? " right" : " wrong") : "";
  const box = (j, ty, label) => `<span class="cell me ${ty === "top" ? "num" : "den"}${m}${locked ? " ro" : ""}"><span class="meV" aria-hidden="true"></span><input class="meIn" data-v="${j}" data-ty="${ty}" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${locked ? ' readonly tabindex="-1"' : ""} aria-label="${label}"></span>`;
  let h = `<div class="eqLine exLine"><span class="ansW">${s.pre}</span> <span class="fIn exsIn${s.und ? " isUnd" : ""}">${box(0, "top", "The top of your answer. Type r for a square root")}<span class="bar"></span>${box(1, "bot", "The bottom of your answer, empty if it isn't a fraction")}</span>`
    + `<span class="undWord${s.und ? " on" : ""}${m}">undefined</span></div>`;
  if(locked) return h;
  h += `<div class="keys">`
    + `<button type="button" class="kb rt" data-ins="√" title="A square root (r)" aria-label="Square root">${ROOT_KEY}</button>`
    + `<button type="button" class="kb" data-ins="−" title="Minus">−</button>`
    + `<span class="kbGap"></span><button type="button" class="kb mv" data-mv="-1" title="Left" aria-label="Move left">${ARROW_L}</button><button type="button" class="kb mv" data-mv="1" title="Right (back out of the root)" aria-label="Move right">${ARROW_R}</button>`
    + `<span class="kbGap"></span><button type="button" class="kb undK${s.und ? " on" : ""}" data-und aria-pressed="${!!s.und}" title="The value doesn't exist">undefined</button></div>`;
  h += `<div class="typeHint"><kbd class="ui">r</kbd> starts a square root, <kbd class="ui">→</kbd> comes back out. Leave the bottom empty if it isn't a fraction. No calculator: the exact value, not a decimal.</div>`;
  return h;
}
/* ---------- click every solution on the unit circle (Sweet and Mild) ---------- */
function ptsHTML(it, s){
  const locked = s.last || s.skipped || it.settled && s.first === false && false;
  const marks = s.marks && s.marks.pts ? s.marks.pts : null;
  const pic = PD.pick({ f:s.f, k:s.k, kLab:s.kLab, line:s.line, sel:s.sel, marks, labels:s.labels, locked:s.last || s.skipped, aria:"The unit circle: click every solution" });
  const listed = s.sel.slice().sort((a, b) => a - b).map(a => a + "°");
  let h = `<div class="qPic pickPic">${pic}</div>`;
  h += `<div class="pickRow"><span class="pickSel" aria-live="polite">${TH} = ${listed.length ? listed.join(", ") : "…"}</span>`
    + (s.last || s.skipped ? "" : `<button class="pickBtn" type="button" data-pc="clear"${s.sel.length ? "" : " disabled"}>Clear</button>`) + `</div>`;
  if(!(s.last || s.skipped)) h += `<div class="typeHint">Click every solution on the circle (click one again to take it back)${s.pts.includes(0) ? ". The point at 0° is also 360°" : ""}.</div>`;
  return h;
}
/* ---------- every angle, typed as a list (Medium and Spicy) ---------- */
function angsHTML(it, s){
  const locked = s.last || s.skipped, m = s.marks ? (s.marks[0] ? " right" : " wrong") : "", ro = locked ? " readonly" : "";
  let h = `<div class="eqLine angLine"><span class="ansW">${s.pre}</span> <input class="cell ans angs${m}${s.noneOn ? " off" : ""}" data-v="0" data-ty="angs" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${ro} aria-label="Every angle, with commas between them"> <span class="unitS">°</span></div>`;
  h += `<div class="pickRow"><button class="pickBtn noneBtn${s.noneOn ? " on" : ""}" type="button" data-none aria-pressed="${s.noneOn}"${locked ? " disabled" : ""}>${s.range[1] === 180 ? "No triangle" : "No solutions"}</button></div>`;
  if(!locked) h += `<div class="typeHint">Type every angle${s.range[1] === 180 ? "" : ` from 0° to 360°`}, with commas between them${s.dp === 0 ? ", each to the nearest degree" : ""}.${it.noCalc ? " Exact angles: no calculator needed." : ""}</div>`;
  return h;
}

function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "exc") return excHTML(it, s);
  if(s.t === "exs") return exsHTML(it, s);
  if(s.t === "pts") return ptsHTML(it, s);
  if(s.t === "angs") return angsHTML(it, s);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(f0.dp === 0 && /°/.test(it.lines[0])) h += `<div class="typeHint">Give the angle to the nearest degree.</div>`;
  else if(f0.int) h += `<div class="typeHint">Type a whole number${/°/.test(it.lines[0]) ? " of degrees" : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number.</div>`;
  return h;
}

function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const showPic = !!it.pic;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "exc" ? " isCards" : ""}${s.t === "pts" ? " isPts" : ""}${qLen > 130 ? " long" : ""}${showPic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(showPic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  const calcHere = (s.t === "fields" || s.t === "angs") && !(s.last || s.skipped) && Calc.allowed && !it.noCalc;
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (calcHere ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  radify($("qCard"));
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
  if(!side) $("qCard").classList.remove("fbTight");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin"); card.style.removeProperty("--pcH");
  const rep = [...card.querySelectorAll(".qPic .pcRep, .qPic .pcTab")].find(e => e.getClientRects().length);
  if(rep) rep.style.removeProperty("--rf");
  if(window.innerWidth <= 980) return;
  /* a report or a table shrinks its type first (down to 11px): the graph inside a report shrinks with it */
  if(rep) for(let f = 14; f >= 11 && document.documentElement.scrollHeight - window.innerHeight > 0; f--) rep.style.setProperty("--rf", f + "px");
  /* the cards stretch to the same row height, so what counts is what is inside them: both must end where the page allows */
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      /* once a question is settled the explanation matters more than the picture (the model shows the same thing larger) */
      const cur = Q.items[Q.i], floorH = cur && cur.settled ? 92 : 120;
      const h = svg.getBoundingClientRect().height, want = Math.max(floorH, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* sketches to choose from: they shrink together, never below 90px (the labels must still read) */
  /* (if shrinking them stops helping, something else is too tall: they go back to the size that helped last) */
  if(card.querySelector(".mcList.pics")){
    let prev = document.documentElement.scrollHeight - window.innerHeight, keep = null;
    for(let h = card.querySelector(".qBody.sketching") ? 240 : 160; h >= 90 && prev > 0; h -= 10){
      card.style.setProperty("--pcH", h + "px");
      const now = document.documentElement.scrollHeight - window.innerHeight;
      if(now >= prev){ if(keep) card.style.setProperty("--pcH", keep); else card.style.removeProperty("--pcH"); break; }
      prev = now; keep = h + "px";
    }
  }
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && body0.classList.contains("isMC") && pic && pic.getClientRects().length
     && ![...body0.querySelectorAll(".mcOpt")].some(o => o.textContent.trim().length > 44)
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  /* still a few pixels over (long choices on a plain card): tighter type, then tighter again */
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  /* last: a long explanation after checking is set a little smaller */
  if(document.documentElement.scrollHeight - window.innerHeight > 2) card.classList.add("fbTight");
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
    const isBox = inp.classList.contains("meIn");
    if(isBox) makeBox(inp, s);
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); if(s.t === "angs" && s.noneOn){ s.noneOn = false; inp.classList.remove("off"); const nb = card.querySelector("[data-none]"); if(nb){ nb.classList.remove("on"); nb.setAttribute("aria-pressed", "false"); } } });
    if(!isBox) inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty && nextEmpty.dataset.ty !== "bot"){ nextEmpty.focus(); return; }
      check();
    });
  });
  /* the maths box's keys */
  const boxNow = () => { const inp = lastInput && !lastInput.readOnly && lastInput.classList.contains("meIn") ? lastInput : card.querySelector("input.meIn:not([readonly])"); return inp ? ME.get(inp) : null; };
  card.querySelectorAll("[data-ins], [data-mv]").forEach(b => {
    b.addEventListener("mousedown", e => e.preventDefault());
    b.addEventListener("click", () => {
      const bx = boxNow(); if(!bx) return;
      if(b.dataset.mv) bx.move(+b.dataset.mv); else bx.insert(b.dataset.ins);
      bx.focus(); bx.draw();
    });
  });
  card.querySelectorAll("[data-und]").forEach(b => b.addEventListener("click", () => {
    s.und = !s.und;
    if(s.und) card.querySelectorAll("input.meIn").forEach(inp => { const bx = ME.get(inp); if(bx) bx.clear(); });
    s.marks = null;
    paint();
  }));
  /* the cards and the sign */
  card.querySelectorAll("[data-card]").forEach(b => b.addEventListener("click", () => { s.sel = +b.dataset.card; s.marks = null; const c = CARDS[s.sel]; if(c.k === "0" || c.k === "und") s.sg = null; paint(); const nb = $("qCard").querySelector(`[data-card="${s.sel}"]`); if(nb && !("ontouchstart" in window)) nb.focus({ preventScroll:true }); }));
  card.querySelectorAll("[data-sg]").forEach(b => b.addEventListener("click", () => { s.sg = +b.dataset.sg; s.marks = null; paint(); }));
  /* the points on the circle */
  card.querySelectorAll(".pkA").forEach(g => {
    const tog = () => { if(s.last || s.skipped) return; const a = +g.dataset.a, i = s.sel.indexOf(a); if(i < 0) s.sel.push(a); else s.sel.splice(i, 1); s.marks = null; paint(); const ng = $("qCard").querySelector(`.pkA[data-a="${a}"]`); if(ng && !("ontouchstart" in window)) ng.focus({ preventScroll:true }); };
    g.addEventListener("click", tog);
    g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); tog(); } });
  });
  card.querySelectorAll("[data-pc]").forEach(b => b.addEventListener("click", () => { s.sel = []; s.marks = null; paint(); }));
  /* no solutions */
  card.querySelectorAll("[data-none]").forEach(b => b.addEventListener("click", () => { s.noneOn = !s.noneOn; if(s.noneOn){ s.vals[0] = ""; } s.marks = null; paint(); }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}

function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .exCard:not([disabled]), .pkA:not(.locked)");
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
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). It is the
   same calculator as the teaching tool's, so the keys the model shows
   are the keys on screen. "Put in answer" copies the result into the box
   (an angle goes on the end of a list of angles).
   ===================================================================== */
const CALC_KEY = "mmt.trigDQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = CFG.calc !== false && !/[?&]calc=(0|off|no)\b/i.test(location.search);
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
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, deg:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    if(lastInput.dataset.ty === "angs"){
      const vv = String(+v.toPrecision(10)), was = String(lastInput.value || "").trim();
      set(lastInput, was ? was.replace(/[,\s]+$/, "") + ", " + vv : vv);
    } else set(lastInput, String(+v.toPrecision(10)));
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
const CAT_NAMES = {
  "uc-point":"Read the unit circle", "uc-sign":"Positive or negative", "uc-rel":"Related angles", "uc-same":"Past 360° and negative angles", "uc-graph":"The graphs",
  "uc-supp":"180° − A", "uc-grad":"The gradient: m = tan θ", "uc-mis":"Spot the mistake (unit circle)",
  "ex-val":"Exact values", "ex-tri":"The special triangles", "ex-ang":"The angle from an exact value", "ex-comp":"Complementary angles", "ex-expr":"Exact values together",
  "ex-mis":"Spot the mistake (exact values)",
  "eq-click":"Click every solution", "eq-count":"How many solutions?", "eq-quads":"Which quadrants?", "eq-rel":"The related angle", "eq-exact":"Solve it exactly",
  "eq-calc":"Solve it with the calculator", "eq-step":"One step first", "eq-amb":"Two answers in a triangle", "eq-mis":"Spot the mistake (equations)"
};
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => {
    const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++;
  }));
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
    tool:CFG.tool, topic:"measurement-space",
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
  uc:{ sweet:`Read sin θ and cos θ off the point P(cos θ, sin θ), positive or negative in the first and second quadrants, related angles in the second quadrant, read a graph, sin(180° − A) = sin A. The model beside.`,
    mild:`tan θ = y ÷ x, all four quadrants, the graphs' symmetry, cos and tan of 180° − A, the gradient m = tan θ. The model beside.`,
    medium:`Which quadrant from two signs, any related angle, negative angles, how many times a line crosses a graph, an angle from a gradient, spot the mistake. The model on request.`,
    spicy:`One coordinate and x² + y² = 1, angles past 360°, sin(−θ), a negative gradient, where sin x = cos x. No model.` },
  ex:{ sweet:`The special triangles (half a square, half an equilateral triangle) and the exact values at 0°, 30°, 45°, 60° and 90°: choose the card. sin 30° = cos 60°. The model beside.`,
    mild:`Any multiple of 30° or 45° to 360°: the related angle, then the card and its sign. The model beside.`,
    medium:`Type the exact value (the √ key), negative angles, complementary angles, spot the mistake. The model on request.`,
    spicy:`Typed, angles past 360°, expressions like sin² 45° + cos² 45°. No model.` },
  eq:{ sweet:`Solve sin θ = k and cos θ = k: click every solution on the unit circle, with the line drawn. How many solutions? Which quadrants? The model beside.`,
    mild:`Click every solution without the line: negative values, tan, the axes. The related angle first. The model beside.`,
    medium:`Type every angle: exact values, the calculator (to the nearest degree), one step first, and the sine rule's two answers. The model on request.`,
    spicy:`The hardest of all: the axes, an angle from the area, no triangle at all, mistakes. No model.` },
  mix:{ sweet:`The unit circle and graphs, exact values and equations, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, typed, with negative angles and the ambiguous case. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { uc:"Ten questions on the unit circle and the graphs of sin, cos and tan: the point P(cos θ, sin θ), the sign in each quadrant, related angles, angles past 360° and negative, the graphs, 180° − A, and m = tan θ.",
  ex:"Ten questions on exact values: half a square gives 45°, half an equilateral triangle gives 30° and 60°, the axes give 0° and 90°; every other multiple of 30° or 45° is the related angle's value with the quadrant's sign.",
  eq:"Ten questions on trigonometric equations: one ratio, two angles. The line y = k cuts the unit circle twice, at the related angle in the two quadrants with the right sign. And the sine rule's ambiguous case.",
  mix:"Ten questions: the unit circle and graphs, exact values and trigonometric equations, in turn." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. ${Calc.allowed ? `Turn on the <b>calculator</b> in the top bar (in degrees) when a question needs it; exact values need none.` : `<b>No calculator</b>: exact values come from the special triangles.`}`;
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
window.__TDQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, readAngles, readExact,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PD, rd, startIdx, exact, exVal, solveT, CARDS,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
