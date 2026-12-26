/* =====================================================================
   TRIGONOMETRY C — STUDENT QUIZZES (2026-12-18)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/trig-c-quiz/parts/*.js + pics.js + two teaching tools'
   engines (tools/tool-shell/src/inside-the-box.html and
   any-triangle.html), each wrapped in a factory of its own by
   tools/trig-c-quiz/build.py. Fix an engine in its tool, then re-run
   build.py.

   Four pages, one engine (window.TCQ.scope): Trigonometry in 3D · Sine
   and Cosine Rules · Area Rule and Which Rule? · Mixed (the three in
   turn). Each runs Sweet to Spicy, ten questions, MA5-TRG-P-01 (Path).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: a teaching tool's own board for that question (the
   solid, the right triangle lifted out and laid flat; the triangle, the
   dropped height, the swing to a right angle), with Show me ▸ / ◀. Before
   checking it stops short of the answer and its answer figures read "?";
   after checking it unlocks, and a wrong first answer plays it to the
   end. Questions that name or choose something show ANOTHER example, so
   the model never answers them. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: none.

   In 3D at Sweet and Mild a question starts with FINDING THE TRIANGLE:
   click its three corners on the solid (a right triangle that isn't the
   one we want is named and refused with the reason); then the answer.

   Answers: a choice (words or pictures), a number, an angle in degrees
   and minutes (two boxes). Only the FIRST check of the answer scores; an
   empty or unfinished check, or a nudge (calculator in radians, rounded
   too early), is free; Next on an unanswered question counts as wrong.
   Obtuse angles in the cosine and area rules start at Medium; the sine
   rule only ever finds an acute angle (the ambiguous case is
   Trigonometry D). Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"trig-c-mixed-student-quiz", title:"Trigonometry C: Mixed", short:"Mixed", mastery:"trig-c-mixed" }, window.TCQ || {});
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
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.itb = (function(HOOK){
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

  /* ---------------- bearings ---------------- */
  const n360 = b => ((b % 360) + 360) % 360;
  /* a true bearing written with three digits; dp = decimal places (for a value still on the calculator) */
  function tb(b, dp){
    let v = n360(b);
    if(dp){ const s = v.toFixed(dp); return (v < 10 ? "00" : v < 100 ? "0" : "") + s + "°"; }
    v = Math.round(v); if(v === 360) v = 0;
    return String(v).padStart(3, "0") + "°";
  }
  /* the compass form of a bearing: from north or south, whichever is nearer, towards east or west */
  function compOf(b){
    b = n360(b);
    const near = x => Math.abs(b - x) < 1e-9;
    if(near(0) || near(360)) return { f:"N", a:0, t:"", axis:true };
    if(near(90)) return { f:"E", a:0, t:"", axis:true };
    if(near(180)) return { f:"S", a:0, t:"", axis:true };
    if(near(270)) return { f:"W", a:0, t:"", axis:true };
    if(b < 90) return { f:"N", a:b, t:"E" };
    if(b < 180) return { f:"S", a:180 - b, t:"E" };
    if(b < 270) return { f:"S", a:b - 180, t:"W" };
    return { f:"N", a:360 - b, t:"W" };
  }
  const AXW = { N:"due north", E:"due east", S:"due south", W:"due west" };
  function compS(b, dp){
    const c = compOf(b);
    if(c.axis) return AXW[c.f];
    return `${c.f}${dp ? c.a.toFixed(dp) : Math.round(c.a)}°${c.t}`;
  }
  function fromComp(f, a, t){ if(f === "N") return t === "E" ? a : 360 - a; return t === "E" ? 180 - a : 180 + a; }
  const backB = b => n360(b + 180);
  const vecOf = (b, d) => [d * sinD(b), d * cosD(b)];
  const addV = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const bearTo = (p, q) => n360(Math.atan2(q[0] - p[0], q[1] - p[1]) / D2R);
  /* which quarter a bearing is in, and the rule that turns it into a compass bearing and back */
  const QUART = b => { b = n360(b); return b < 90 ? "NE" : b < 180 ? "SE" : b < 270 ? "SW" : "NW"; };
  function ruleT2C(b){
    const c = compOf(b), q = QUART(b), B = Math.round(n360(b));
    if(c.axis) return `${tb(b)} is ${AXW[c.f]}`;
    if(q === "NE") return `between north and east, the angle from north is the bearing: ${B}°`;
    if(q === "SE") return `between east and south, the angle from south is 180° − ${B}° = ${Math.round(c.a)}°`;
    if(q === "SW") return `between south and west, the angle from south is ${B}° − 180° = ${Math.round(c.a)}°`;
    return `between west and north, the angle from north is 360° − ${B}° = ${Math.round(c.a)}°`;
  }
  function eqT2C(b){
    const c = compOf(b), q = QUART(b), B = Math.round(n360(b)), A = Math.round(c.a);
    if(c.axis) return null;
    return q === "NE" ? `${B}°` : q === "SE" ? `180° − ${B}° = ${A}°` : q === "SW" ? `${B}° − 180° = ${A}°` : `360° − ${B}° = ${A}°`;
  }
  function eqC2T(b){
    const c = compOf(b), A = Math.round(c.a), B = Math.round(n360(b));
    if(c.axis) return null;
    return c.f === "N" && c.t === "E" ? `${tb(B)}` : c.f === "S" && c.t === "E" ? `180° − ${A}° = ${tb(B)}` : c.f === "S" ? `180° + ${A}° = ${tb(B)}` : `360° − ${A}° = ${tb(B)}`;
  }
  /* a whole-degree bearing that is not close to north, east, south or west */
  function offAxis(gap){ for(;;){ const b = rnd(1, 359), m = b % 90; if(m >= gap && m <= 90 - gap) return b; } }
  const PEOPLE = [["Mia", "she", "her"], ["Leo", "he", "his"], ["Aisha", "she", "her"], ["Tom", "he", "his"], ["Priya", "she", "her"], ["Jack", "he", "his"],
    ["Ruby", "she", "her"], ["Kai", "he", "his"], ["Ava", "she", "her"], ["Noah", "he", "his"], ["Zara", "she", "her"], ["Eli", "he", "his"]];


  /* =====================================================================
     3D (DOM-free): solids are named points (x east, y north, z up) and faces. Every problem is solved the
     same way: find the right triangle inside the solid, lift it out and lay it flat, solve it, and carry
     what it gives into the next triangle. Lengths squared are kept exact between the two steps (no rounding
     until the end); the calculator carries values in Ans.
     ===================================================================== */
  const V3 = {
    sub:(a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add:(a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    mul:(a, s) => [a[0] * s, a[1] * s, a[2] * s], dot:(a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross:(a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len:a => Math.hypot(a[0], a[1], a[2])
  };
  const nrm3 = a => { const l = V3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  /* the three fixed views (Jeff, 17 Dec 2026): no free rotation; the solid turns smoothly between them */
  const VIEWS = { fr:{ az:-34, el:22 }, fl:{ az:34, el:22 }, up:{ az:0, el:90 } };
  const VNAME = { fr:"from the front right", fl:"from the front left", up:"from above" };
  const VORDER = ["fr", "fl", "up"];
  function camOf(v){
    const az = v.az * D2R, el = v.el * D2R;
    const c = [-Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)], r = [Math.cos(az), -Math.sin(az), 0];
    return { c, r, up:V3.cross(c, r), az:v.az, el:v.el };
  }
  const lerpView = (a, b, t) => ({ az:lerp(a.az, b.az, t), el:lerp(a.el, b.el, t) });
  function faceNormal(P, f, ctr){
    const a = P[f[0]], b = P[f[1]], c = P[f[2]];
    let n = nrm3(V3.cross(V3.sub(b, a), V3.sub(c, a)));
    const fc = f.reduce((s, k) => V3.add(s, P[k]), [0, 0, 0]).map(v => v / f.length);
    if(V3.dot(n, V3.sub(fc, ctr)) < 0) n = V3.mul(n, -1);
    return n;
  }
  function mkSolid(kind, P, faces, corners, picks, extra){
    const cs = (extra || corners).map(k => P[k]);
    const ctr = cs.reduce((s, p) => V3.add(s, p), [0, 0, 0]).map(v => v / cs.length);
    const rad = Math.max(...cs.map(p => V3.len(V3.sub(p, ctr))));
    const fn = faces.map(f => faceNormal(P, f, ctr));
    const edges = [], seen = {};
    faces.forEach((f, fi) => f.forEach((a, i) => {
      const b = f[(i + 1) % f.length], key = [a, b].sort().join("");
      if(seen[key] == null){ seen[key] = edges.length; edges.push({ a, b, key, f:[fi] }); } else edges[seen[key]].f.push(fi);
    }));
    /* the faces each corner is on (a corner is hidden when all of them face away) */
    const vf = {}; faces.forEach((f, fi) => f.forEach(k => { (vf[k] = vf[k] || []).push(fi); }));
    return { kind, P, faces, fn, edges, corners, picks, ctr, rad, vf };
  }
  /* box: ABCD the floor (A front left), EFGH the top (E above A). faces: 0 floor, 1 top, 2 front, 3 right, 4 back, 5 left */
  function boxSolid(l, w, h){
    const P = { A:[0, 0, 0], B:[l, 0, 0], C:[l, w, 0], D:[0, w, 0], E:[0, 0, h], F:[l, 0, h], G:[l, w, h], H:[0, w, h] };
    return mkSolid("box", P, [["A", "B", "C", "D"], ["E", "F", "G", "H"], ["A", "B", "F", "E"], ["B", "C", "G", "F"], ["C", "D", "H", "G"], ["D", "A", "E", "H"]],
      "ABCDEFGH".split(""), "ABCDEFGH".split(""));
  }
  /* square pyramid: base ABCD, top V straight above O (the centre); M the middle of BC. faces: 0 base, 1 front, 2 right, 3 back, 4 left */
  function pyrSolid(s, h){
    const P = { A:[0, 0, 0], B:[s, 0, 0], C:[s, s, 0], D:[0, s, 0], V:[s / 2, s / 2, h], O:[s / 2, s / 2, 0], M:[s, s / 2, 0] };
    return mkSolid("pyr", P, [["A", "B", "C", "D"], ["A", "B", "V"], ["B", "C", "V"], ["C", "D", "V"], ["D", "A", "V"]], ["A", "B", "C", "D", "V"], ["A", "B", "C", "D", "V", "O", "M"]);
  }
  /* tent (triangular prism): front ABC (C the top), back DEF, ridge CF; M, N the middles of AB and DE.
     faces: 0 front, 1 back, 2 floor, 3 left roof, 4 right roof */
  function tentSolid(w, h, L){
    const P = { A:[0, 0, 0], B:[w, 0, 0], C:[w / 2, 0, h], D:[0, L, 0], E:[w, L, 0], F:[w / 2, L, h], M:[w / 2, 0, 0], N:[w / 2, L, 0] };
    return mkSolid("tent", P, [["A", "B", "C"], ["D", "E", "F"], ["A", "B", "E", "D"], ["A", "C", "F", "D"], ["B", "E", "F", "C"]], ["A", "B", "C", "D", "E", "F"], ["A", "B", "C", "D", "E", "F", "M", "N"]);
  }
  /* a tower FT on flat ground, observers A and B; the ground is a patch round them */
  function towerSolid(P){
    const g = ["A", "B", "F"].map(k => P[k]), xs = g.map(p => p[0]), ys = g.map(p => p[1]);
    const sp = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), m = sp * .12;
    const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m;
    Object.assign(P, { g1:[x0, y0, 0], g2:[x1, y0, 0], g3:[x1, y1, 0], g4:[x0, y1, 0] });
    return mkSolid("tower", P, [], ["A", "B", "F", "T"], [], ["A", "B", "F", "T", "g1", "g2", "g3", "g4"]);
  }
  const ex = v => { let r = Math.round(v * 1e4) / 1e4; if(Math.abs(r) < 1e-9) r = 0; return String(r).replace("-", MINUS); };
  const sqS = v => `${vs(v)}²`;
  const rndStep = (lo, hi, st) => lo + st * rnd(0, Math.floor((hi - lo) / st + 1e-9));
  const ROUNDA = () => S.set.ar === "min" ? "min" : "deg";

  /* ---------------- the contexts (all made up) ---------------- */
  const CTXBOX = [
    { id:"shoe", nm:"a shoebox", the:"the shoebox", look:"carton", u:"cm", l:[26, 36], w:[16, 22], h:[10, 15], st:1 },
    { id:"tank", nm:"a fish tank", the:"the fish tank", look:"tank", u:"cm", l:[60, 100], w:[30, 45], h:[35, 55], st:5 },
    { id:"crate", nm:"a wooden storage crate", the:"the crate", look:"crate", u:"cm", l:[60, 90], w:[40, 60], h:[40, 60], st:5 }
  ];
  const CTXPYR = [
    { id:"glass", nm:"a glass pyramid in a park", the:"the pyramid", look:"glass", u:"m", s:[6, 14], h:[4, 10], ss:2, hs:1 },
    { id:"ptent", nm:"a pyramid tent", the:"the tent", look:"fabric", u:"cm", s:[180, 260], h:[150, 210], ss:20, hs:10 }
  ];
  const CTXTENT = [
    { id:"ridge", nm:"a ridge tent", the:"the tent", look:"tent", u:"cm", w:[120, 180], h:[90, 130], L:[200, 260], ws:20, hs:5, ls:10 },
    { id:"cabin", nm:"an A-frame cabin", the:"the cabin", look:"cabin", u:"m", w:[6, 10], h:[4, 7], L:[8, 14], ws:2, hs:1, ls:1 }
  ];
  const CTXTWR = [
    { id:"light", nm:"a lighthouse", the:"the lighthouse", look:"light" },
    { id:"mast", nm:"a radio mast", the:"the mast", look:"mast" },
    { id:"fire", nm:"a fire lookout tower", the:"the tower", look:"mast" }
  ];
  const OWNC = { box:{ id:"own", nm:"a box", the:"the box", look:"carton", own:true }, pyr:{ id:"own", nm:"a square pyramid", the:"the pyramid", look:"glass", own:true },
    tent:{ id:"own", nm:"a tent", the:"the tent", look:"tent", own:true }, tower:{ id:"own", nm:"a tower", the:"the tower", look:"mast", own:true } };
  const SOLOF = { find:null, boxD:"box", boxA:"box", pyrH:"pyr", pyrE:"pyr", pyrA:"pyr", pyrF:"pyr", tentD:"tent", tentA:"tent", se:"tower", walk:"tower" };
  const solOf = q => q.kind === "find" ? q.sol : SOLOF[q.kind];
  const CTXS = { box:CTXBOX, pyr:CTXPYR, tent:CTXTENT, tower:CTXTWR };
  const ctxOf = q => q.c === "own" ? OWNC[solOf(q)] : CTXS[solOf(q)][q.c];
  /* whole-number corner-to-corner boxes: l² + w² + h² is a square */
  const QUADS = [[2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [3, 4, 12], [2, 5, 14], [2, 10, 11], [8, 9, 12], [6, 10, 15], [4, 13, 16], [8, 11, 16], [12, 15, 16], [9, 12, 20]];
  function dimsFor(sol, c, nice){
    if(sol === "box"){
      if(nice) for(let t = 0; t < 60; t++){
        const Q = pick(QUADS).slice(), m = rnd(1, 12), o = shuffle([0, 1, 2]);
        const v = o.map(i => Q[i] * m), l = Math.max(v[0], v[1]), w = Math.min(v[0], v[1]), h = v[2];
        if(l >= c.l[0] && l <= c.l[1] && w >= c.w[0] && w <= c.w[1] && h >= c.h[0] && h <= c.h[1] && l > w) return { l, w, h };
      }
      for(;;){ const l = rndStep(c.l[0], c.l[1], c.st), w = rndStep(c.w[0], c.w[1], c.st), h = rndStep(c.h[0], c.h[1], c.st); if(l > w) return { l, w, h }; }
    }
    if(sol === "pyr") return { s:rndStep(c.s[0], c.s[1], c.ss), h:rndStep(c.h[0], c.h[1], c.hs) };
    return { w:rndStep(c.w[0], c.w[1], c.ws), h:rndStep(c.h[0], c.h[1], c.hs), L:rndStep(c.L[0], c.L[1], c.ls) };
  }
  function makeQ1(set){
    const sol = set.sol === "mix" ? pick(["box", "pyr", "tent"]) : set.sol, cs = CTXS[sol], ci = rnd(0, cs.length - 1);
    return { tab:1, kind:"find", sol, c:ci, d:dimsFor(sol, cs[ci]) };
  }
  function makeQ23(tab, set){
    const list = tab === 2 ? ["boxD", "pyrH", "pyrE", "tentD"] : ["boxA", "pyrA", "pyrF", "tentA"], want = tab === 2 ? set.p2 : set.p3;
    const kind = want === "mix" ? pick(list) : want, sol = SOLOF[kind], cs = CTXS[sol];
    for(let t = 0; t < 300; t++){
      const ci = rnd(0, cs.length - 1), c = cs[ci], d = dimsFor(sol, c, kind === "boxD" && Math.random() < .45);
      if(kind === "pyrH"){
        /* the slant edge is given (a whole number), so the height is found */
        const e = Math.round(Math.sqrt(d.h * d.h + d.s * d.s / 2));
        if(e * e - d.s * d.s / 2 < (d.s * .35) * (d.s * .35)) continue;
        d.e = e; delete d.h;
      }
      const q = { tab, kind, c:ci, d };
      if(okQ(q).ok) return q;
    }
    return DEFQ[tab]();
  }
  function makeQ4(set){
    const kind = set.p4 === "mix" ? pick(["se", "walk"]) : set.p4;
    for(let t = 0; t < 400; t++){
      const ci = rnd(0, CTXTWR.length - 1), pp = shuffle(PEOPLE.slice());
      const d = { d1:rndStep(40, 150, 5), a1:rnd(20, 55) };
      if(kind === "se"){ d.a2 = rnd(15, 60); d.dir = pick([1, -1]); }
      else d.d2 = rndStep(30, 150, 5);
      const q = { tab:4, kind, c:ci, d, P1:pp[0], P2:pp[1] };
      if(okQ(q).ok) return q;
    }
    return DEFQ[4]();
  }
  function makeQ(tab, set){ return tab === 1 ? makeQ1(set) : tab === 4 ? makeQ4(set) : makeQ23(tab, set); }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, kind:"find", sol:"box", c:0, d:{ l:30, w:20, h:12 } }),
    2:() => ({ tab:2, kind:"boxD", c:1, d:{ l:80, w:60, h:75 } }),
    3:() => ({ tab:3, kind:"boxA", c:0, d:{ l:30, w:20, h:12 } }),
    4:() => ({ tab:4, kind:"se", c:0, d:{ d1:80, a1:35, a2:42, dir:1 }, P1:["Mia", "she", "her"], P2:["Leo", "he", "his"] })
  };
  /* an answer that sits on a rounding edge could fairly go either way: those questions are made again */
  const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
  const angEdgy = (x, how) => how === "min" ? edgy(x * 60, 0) : edgy(x, 0);
  /* a length typed to 2 decimal places (for a step that can't use Ans) */
  const t2 = x => Math.round(x * 100) / 100;
  function derive(q){
    const R = { tab:q.tab, kind:q.kind, own:!!q.own, q }, c = ctxOf(q), d = Object.assign({}, q.d || {}), dp = DP();
    R.c = c; R.u = q.u || c.u || "m"; R.solK = solOf(q); R.d = d;
    const U = s => `${s} ${R.u}`;
    R.U = U;
    if(R.solK === "box"){
      const { l, w, h } = d;
      R.sol = boxSolid(l, w, h);
      R.AC2 = l * l + w * w; R.AC = Math.sqrt(R.AC2); R.AG2 = R.AC2 + h * h; R.AG = Math.sqrt(R.AG2); R.th = atanD(h / R.AC);
      R.kAC = ["sqrt", ...numKeys(ex(R.AC2)), "eq"];
      R.kAG = ["sqrt", ...numKeys(ex(R.AC2)), "add", ...numKeys(h), "sq", "eq"];
      R.kTh = ["shift", "tan", ...numKeys(h), "div", "ansk", "eq"];
    } else if(R.solK === "pyr"){
      const s = d.s, OA2 = s * s / 2;
      if(q.kind === "pyrH"){ d.h = Math.sqrt(d.e * d.e - OA2); }
      const hgt = d.h;
      R.sol = pyrSolid(s, hgt);
      Object.assign(R, { OA2, OA:Math.sqrt(OA2), AC2:2 * s * s, OM:s / 2, hgt });
      R.VO2 = q.kind === "pyrH" ? d.e * d.e - OA2 : hgt * hgt; R.VO = Math.sqrt(R.VO2);
      R.VM2 = hgt * hgt + s * s / 4; R.VM = Math.sqrt(R.VM2); R.VB2 = R.VM2 + s * s / 4; R.VB = Math.sqrt(R.VB2);
      R.thE = atanD(hgt / R.OA); R.thF = atanD(hgt / (s / 2));
      R.kOA = ["sqrt", ...numKeys(ex(OA2)), "eq"];
      R.kVO = q.kind === "pyrH" ? ["sqrt", ...numKeys(d.e), "sq", "sub", ...numKeys(ex(OA2)), "eq"] : null;
      R.kVB = ["sqrt", ...numKeys(ex(R.VM2)), "add", ...numKeys(ex(s / 2)), "sq", "eq"];
      R.kThE = ["shift", "tan", ...numKeys(ex(hgt)), "div", "ansk", "eq"];
      R.kThF = ["shift", "tan", ...numKeys(ex(hgt)), "div", ...numKeys(ex(s / 2)), "eq"];
    } else if(R.solK === "tent"){
      const { w, h, L } = d;
      R.sol = tentSolid(w, h, L);
      R.AM = w / 2; R.AC2 = w * w / 4 + h * h; R.AC = Math.sqrt(R.AC2); R.AF2 = R.AC2 + L * L; R.AF = Math.sqrt(R.AF2); R.thR = atanD(h / (w / 2));
      R.kAF = ["sqrt", ...numKeys(ex(R.AC2)), "add", ...numKeys(L), "sq", "eq"];
      R.kThR = ["shift", "tan", ...numKeys(h), "div", ...numKeys(ex(w / 2)), "eq"];
    } else {
      const { d1, a1 } = d, h = d1 * tanD(a1), P = { F:[0, 0, 0], T:[0, 0, h], A:[0, -d1, 0] };
      R.h = h; R.P1 = q.P1 || PEOPLE[0]; R.P2 = q.P2 || PEOPLE[1];
      R.kH = [...numKeys(d1), "mul", "tan", ...numKeys(a1), "eq"];
      if(q.kind === "se"){
        const BF = h / tanD(d.a2); P.B = [d.dir * BF, 0, 0];
        R.BF = BF; R.AB = Math.hypot(d1, BF); R.phi = atanD(BF / d1); R.bear = d.dir > 0 ? R.phi : 360 - R.phi;
        R.phi2 = atanD(t2(BF) / d1);
        R.kBF = ["ansk", "div", "tan", ...numKeys(d.a2), "eq"];
        R.kAB = ["sqrt", ...numKeys(d1), "sq", "add", "ansk", "sq", "eq"];
        R.kPhi = ["shift", "tan", ...numKeys(fx(t2(BF), 2)), "div", ...numKeys(d1), "eq"];
      } else {
        P.B = [d.d2, -d1, 0];
        R.BF2 = d1 * d1 + d.d2 * d.d2; R.BF = Math.sqrt(R.BF2); R.beta = atanD(h / R.BF); R.beta2 = atanD(t2(h) / R.BF);
        R.psi = atanD(d.d2 / d1); R.bear = 360 - R.psi;
        R.kBF = ["sqrt", ...numKeys(d1), "sq", "add", ...numKeys(d.d2), "sq", "eq"];
        R.kBeta = ["shift", "tan", ...numKeys(fx(t2(h), 2)), "div", "ansk", "eq"];
        R.kPsi = ["shift", "tan", ...numKeys(d.d2), "div", ...numKeys(d1), "eq"];
      }
      R.sol = towerSolid(P);
    }
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    const d = q.d || {}, sol = solOf(q), dp = DP(), how = ROUNDA();
    const pos = v => typeof v === "number" && v > 0;
    if(sol === "box" && !(pos(d.l) && pos(d.w) && pos(d.h))) return { ok:false, msg:"All three lengths must be more than 0." };
    if(sol === "pyr" && !(pos(d.s) && (q.kind === "pyrH" ? pos(d.e) : pos(d.h)))) return { ok:false, msg:"The lengths must be more than 0." };
    if(sol === "tent" && !(pos(d.w) && pos(d.h) && pos(d.L))) return { ok:false, msg:"All three lengths must be more than 0." };
    if(q.kind === "pyrH" && d.e * d.e <= d.s * d.s / 2) return { ok:false, msg:`A slant edge of ${vs(d.e)} can't reach from a corner to the top: it must be longer than half the base's diagonal (${fx(Math.sqrt(d.s * d.s / 2), 2)}).` };
    if(sol === "tower"){
      if(!(pos(d.d1) && pos(d.a1) && d.a1 < 90)) return { ok:false, msg:"The distance must be more than 0 and the angle between 0° and 90°." };
      if(q.kind === "se" && !(pos(d.a2) && d.a2 < 90)) return { ok:false, msg:"The angles must be between 0° and 90°." };
      if(q.kind === "walk" && !pos(d.d2)) return { ok:false, msg:"The walk must be more than 0." };
    }
    const R = derive(q);
    if(q.own || q.tab === 1) return { ok:true };
    if(sol === "box"){ if(edgy(R.AG, dp) || edgy(R.AC, dp) || angEdgy(R.th, how) || R.th < 10 || R.th > 70) return { ok:false, msg:"edge" }; }
    if(sol === "pyr"){
      if(q.kind === "pyrH" && (R.VO < R.OM * .7 || edgy(R.VO, dp))) return { ok:false, msg:"edge" };
      if(edgy(R.VB, dp) || angEdgy(R.thE, how) || angEdgy(R.thF, how) || edgy(R.OA, dp)) return { ok:false, msg:"edge" };
    }
    if(sol === "tent"){ if(edgy(R.AF, dp) || edgy(R.AC, dp) || angEdgy(R.thR, how) || R.thR < 25 || R.thR > 72) return { ok:false, msg:"edge" }; }
    if(sol === "tower"){
      if(R.h < 15 || R.h > 140 || edgy(R.h, dp)) return { ok:false, msg:"h" };
      if(q.kind === "se"){
        if(Math.abs(d.a2 - d.a1) < 6 || R.BF < 30 || R.BF > 180 || edgy(R.BF, dp) || edgy(R.AB, dp)) return { ok:false, msg:"se" };
        if(Math.round(R.phi) !== Math.round(R.phi2) || angEdgy(R.phi, "deg") || R.phi < 12 || R.phi > 78) return { ok:false, msg:"phi" };
      } else {
        if(edgy(R.BF, dp) || angEdgy(R.beta, how) || angEdgy(R.psi, "deg") || R.psi < 12 || R.psi > 78) return { ok:false, msg:"walk" };
        if(roundAng(R.beta, how).s !== roundAng(R.beta2, how).s) return { ok:false, msg:"walk2" };
      }
    }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.kind, q.sol, q.c, q.d]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, sol:"mix", p2:"mix", p3:"mix", p4:"mix", dp:1, ar:"deg", pred:true, find:true, obj:true, hid:true, soh:false },
    q:null, R:null, step:0, pr:1, tw:null, vtw:null, vOver:null, vote:null, live:null, drag:null, calc:false };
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

  const TB = s => `<span class="cTru">${s}</span>`, CB = s => `<span class="cCmp">${s}</span>`;


  /* =====================================================================
     THE STEPS. Each step carries the view it is seen from and a description of the board (sc):
     obj (the real object), lines, tris (triangles in the solid), marks (right angles), arcs (angles),
     dims, pts (extra points), lift (the triangle lifted out and laid flat), north/figs (towers).
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const sk = (a, b) => [a, b].sort().join("");
  const TRI = (key, p, ra, o) => Object.assign({ key, p, ra }, o || {});
  const LN = (key, a, b, c, o) => Object.assign({ key, a, b, c }, o || {});
  const MK = (v, a, b) => ({ key:"m" + v + a + b, v, a, b });
  const ARC = (key, v, a, b, lab, o) => Object.assign({ key, v, a, b, lab }, o || {});
  const LAB = (t, c, cls) => [t, c, cls || "mt"];
  const MATTER = { carton:"the cardboard", tank:"the glass and the water", crate:"the timber", glass:"the glass", fabric:"the fabric", tent:"the fabric", cabin:"the timber and the windows", light:"the paint", mast:"the steel" };
  function objTip(R){
    const c = R.c, d = R.d, U = R.U, m = MATTER[c.look] || "the details";
    if(R.solK === "box") return `Here is ${c.nm}: ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall. In maths we look past ${m}, at the shape underneath.`;
    if(R.solK === "pyr") return `Here is ${c.nm}, on a square base ${U(vs(d.s))} wide. In maths we look past ${m}, at the shape underneath.`;
    if(R.solK === "tent") return `Here is ${c.nm}: ${U(vs(d.w))} wide across the front, ${U(vs(d.h))} tall and ${U(vs(d.L))} long. In maths we look past ${m}, at the shape underneath.`;
    return `${cap(c.nm)} stands on flat ground. ${R.P1[0]} stands due south of its foot${R.kind === "se" ? `, and ${R.P2[0]} stands due ${R.d.dir > 0 ? "east" : "west"} of it` : `, then walks due east`}. In maths the tower becomes a line and the people become points.`;
  }
  function objStep(add, R, set){ if(set.obj) add("obj", "The object", objTip(R), { dur:1000, view:"fr", sc:{ obj:1, wire:0, letters:0 } }); }
  /* the lengths written on the solid (a candidate list picks the edge we can see best) */
  function dimsOf(R, which){
    const d = R.d, U = R.U, o = [];
    if(R.solK === "box"){
      if(which.includes("l")) o.push({ key:"dL", cand:[["A", "B"], ["E", "F"], ["H", "G"], ["D", "C"]], h:U(vs(d.l)) });
      if(which.includes("w")) o.push({ key:"dW", cand:[["B", "C"], ["A", "D"], ["F", "G"], ["E", "H"]], h:U(vs(d.w)) });
      if(which.includes("h")) o.push({ key:"dH", cand:[["A", "E"], ["B", "F"], ["C", "G"], ["D", "H"]], h:U(vs(d.h)) });
    } else if(R.solK === "pyr"){
      if(which.includes("s")) o.push({ key:"dS", cand:[["A", "B"], ["B", "C"], ["D", "A"], ["C", "D"]], h:U(vs(d.s)) });
      if(which.includes("e")) o.push({ key:"dE", cand:[["A", "V"], ["B", "V"], ["D", "V"], ["C", "V"]], h:U(vs(d.e)) });
      if(which.includes("h")) o.push({ key:"dV", a:"O", b:"V", h:U(vs(d.h)), up:true });
    } else if(R.solK === "tent"){
      if(which.includes("w")) o.push({ key:"dW", cand:[["A", "B"], ["D", "E"]], h:U(vs(d.w)) });
      if(which.includes("h")) o.push({ key:"dH", a:"M", b:"C", h:U(vs(d.h)), up:true });
      if(which.includes("L")) o.push({ key:"dL", cand:[["B", "E"], ["A", "D"], ["C", "F"]], h:U(vs(d.L)) });
    }
    return o;
  }
  const lenS = (R, v, dp) => AB(v, dp)[0] === "=" ? `${vs(v)} ${R.u}` : `≈ ${fx(v, dp)} ${R.u}`;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "", { sc:null });
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(q.tab === 3) steps3(add, R, set);
    else steps4(add, R, set);
    /* the card shows the first scene behind it */
    st[0].sc = st[1] ? st[1].sc : {}; st[0].view = "fr";
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  /* the view a step is seen from: its own, or the last one named before it */
  function viewOf(k){ let v = "fr"; for(let i = 0; i <= k && i < ST.length; i++) if(ST[i].view) v = ST[i].view; return v; }

  /* ---------------- tab 1: find the triangle ---------------- */
  function steps1(add, R, set){
    const k = R.solK, c = R.c, U = R.U, d = R.d;
    const dims = k === "box" ? dimsOf(R, "lwh") : k === "pyr" ? dimsOf(R, "sh") : dimsOf(R, "whL");
    const inner = k === "pyr" ? [LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 })] : k === "tent" ? [LN("CM", "C", "M", COL.ink, { dash:"7 6", sw:2 })] : [];
    const pts = k === "pyr" ? ["O", "M"] : k === "tent" ? ["M", "N"] : [];
    const B0 = o => Object.assign({ dims, lines:inner.slice(), pts }, o || {});
    const T = k === "box" ? { t1:["A", "B", "C"], r1:"B", t2:["A", "C", "G"], r2:"C" } : k === "pyr" ? { t1:["V", "M", "B"], r1:"M", t2:["V", "O", "M"], r2:"O" } : { t1:["C", "M", "B"], r1:"M", t2:["A", "N", "F"], r2:"N" };
    const others = (t, r) => t.filter(n => n !== r);
    const mk = (t, r) => { const [a, b] = others(t, r); return MK(r, a, b); };
    objStep(add, R, set);
    if(k === "box"){
      add("solid", "The box underneath", `Underneath ${c.the} is a rectangular prism: a box. Eight corners, A to H, and twelve edges. We see through it: the edges at the back are dashed.`,
        { dur:1300, view:"fr", sc:B0(), w:["a box: 8 corners, 12 edges, 6 rectangular faces"] });
      add("corner", "Right angles at every corner", "Three edges meet at every corner of a box, each at right angles to the other two. At C: CB and CD run along the floor and CG goes straight up.",
        { dur:1200, sc:B0({ lines:[LN("CB", "C", "B", COL.adj, { sw:3.4 }), LN("CD", "C", "D", COL.opp, { sw:3.4 }), LN("CG", "C", "G", COL.tan, { sw:3.4 })], marks:[MK("C", "B", "D"), MK("C", "B", "G"), MK("C", "D", "G")] }),
          w:["at C: three right angles, CB ⊥ CD, CB ⊥ CG, CD ⊥ CG"] });
      add("floor", "A triangle on the floor", "A, B and C are all on the floor. AB and BC are edges of the rectangular floor, so the angle at B is 90°. In this drawing it doesn't look like 90°.",
        { dur:1200, sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }), w:["triangle ABC: right angle at B, on the floor"] });
      add("above", "Turn it: from above", "From above, the floor is a true rectangle and the right angle at B looks like one. Turning changes how the angles look in the drawing; the box itself doesn't change.",
        { dur:1600, view:"up", sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }) });
      if(set.pred) add("guess", "Predict first", "Now the triangle A, C, G: from a bottom corner to the top corner furthest away. Where is its right angle? Choose one.",
        { live:true, view:"fr", sc:B0({ tris:[TRI("t2", T.t2, null)] }) });
      add("upright", "Upright meets the floor", "CG stands straight up and AC lies flat on the floor. A line standing straight up is at right angles to every line on the floor through its foot, so the angle at C is 90°.",
        { dur:1500, view:"fr", dyn:"guess", sc:B0({ tris:[TRI("t2", T.t2, T.r2)], marks:[mk(T.t2, T.r2)] }), w:["triangle ACG: right angle at C <span class=\"wt\">(CG upright, AC on the floor)</span>"] });
    } else if(k === "pyr"){
      add("solid", "The pyramid underneath", `Underneath ${c.the} is a square pyramid: a square base ABCD and a top V. V is straight above O, the centre of the base. M is the middle of BC.`,
        { dur:1300, view:"fr", sc:B0(), w:["square base ABCD, top V straight above the centre O"] });
      add("corner", "Right angles in the base", "The base is a square, so the angle at every corner is 90°. Its diagonals AC and BD cross at O, at right angles too.",
        { dur:1200, sc:B0({ lines:inner.concat([LN("AC", "A", "C", COL.flr, { dash:"6 5", sw:2 }), LN("BD", "B", "D", COL.flr, { dash:"6 5", sw:2 })]), marks:[MK("B", "A", "C"), MK("O", "A", "B")] }),
          w:["the base: four right angles; the diagonals cross at O at 90°"] });
      add("floor", "A triangle on a face", "Each sloping face is an isosceles triangle: VB = VC. The line from V to M, the middle of BC, is its line of symmetry, so it meets BC at 90°. VM is called the slant height.",
        { dur:1200, sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }), w:["triangle VMB: right angle at M, on a face"] });
      add("above", "Turn it: from above", "From above, V sits exactly over O, the centre of the square, and the slant height VM lies over OM.",
        { dur:1600, view:"up", sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }) });
      if(set.pred) add("guess", "Predict first", "Now the triangle V, O, M, standing inside the pyramid. Where is its right angle? Choose one.",
        { live:true, view:"fr", sc:B0({ tris:[TRI("t2", T.t2, null)] }) });
      add("upright", "Upright meets the floor", "VO stands straight up from the centre of the base and OM lies flat on the base, so the angle at O is 90°.",
        { dur:1500, view:"fr", dyn:"guess", sc:B0({ tris:[TRI("t2", T.t2, T.r2)], marks:[mk(T.t2, T.r2)] }), w:["triangle VOM: right angle at O <span class=\"wt\">(VO upright, OM on the base)</span>"] });
    } else {
      add("solid", "The prism underneath", `Underneath ${c.the} is a triangular prism: the front ABC, the back DEF and the ridge CF along the top. M and N are the middles of AB and DE.`,
        { dur:1300, view:"fr", sc:B0(), w:["triangular prism: ends ABC and DEF, ridge CF"] });
      add("corner", "Right angles in the prism", "The floor ABED is a rectangle: four right angles. The ridge CF runs straight back, at right angles to the whole front, so the angle MCF is 90° too.",
        { dur:1200, sc:B0({ marks:[MK("B", "A", "E"), MK("C", "M", "F")], lines:inner.concat([LN("CF", "C", "F", COL.tan, { sw:3.4 })]) }), w:["the floor: four right angles; the ridge is square to the front"] });
      add("floor", "A triangle on the front", "The front ABC is an isosceles triangle: AC = BC. CM, from the top to the middle of AB, is its line of symmetry, so it meets AB at 90°: the height of the front.",
        { dur:1200, sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }), w:["triangle CMB: right angle at M, on the front"] });
      add("above", "Turn it: from above", "From above, the floor is a true rectangle and the ridge CF runs straight over its middle, from M to N.",
        { dur:1600, view:"up", sc:B0({ tris:[TRI("t1", T.t1, T.r1)], marks:[mk(T.t1, T.r1)] }) });
      if(set.pred) add("guess", "Predict first", "Now the triangle A, N, F: from a front corner to the far end of the ridge. Where is its right angle? Choose one.",
        { live:true, view:"fr", sc:B0({ tris:[TRI("t2", T.t2, null)] }) });
      add("upright", "Upright meets the floor", "NF is the height of the back: it stands straight up from N. AN lies flat on the floor. So the angle at N is 90°.",
        { dur:1500, view:"fr", dyn:"guess", sc:B0({ lines:inner.concat([LN("FN", "F", "N", COL.ink, { dash:"7 6", sw:2 })]), tris:[TRI("t2", T.t2, T.r2)], marks:[mk(T.t2, T.r2)] }), w:["triangle ANF: right angle at N <span class=\"wt\">(NF upright, AN on the floor)</span>"] });
    }
    const last = B0({ tris:[TRI("t2", T.t2, T.r2)], marks:[mk(T.t2, T.r2)] });
    if(k === "tent") last.lines = inner.concat([LN("FN", "F", "N", COL.ink, { dash:"7 6", sw:2 })]);
    add("turn", "Turn it again", `From the front left the angle at ${T.r2} looks different again. It is still 90°: the right angle is in the solid, not in the picture.`,
      { dur:1600, view:"fl", sc:last });
    const nm3 = T.t2.join("");
    const flatLabs = k === "box" ? { [sk("C", "G")]:LAB(U(vs(d.h)), COL.ink), [sk("A", "C")]:LAB("on the floor", COL.flr, "ui"), [sk("A", "G")]:LAB("space diagonal", COL.unk, "ui") }
      : k === "pyr" ? { [sk("V", "O")]:LAB(U(vs(d.h)), COL.ink), [sk("O", "M")]:LAB(U(vs(d.s / 2)), COL.ink), [sk("V", "M")]:LAB("slant height", COL.unk, "ui") }
      : { [sk("N", "F")]:LAB(U(vs(d.h)), COL.ink), [sk("A", "N")]:LAB("on the floor", COL.flr, "ui"), [sk("A", "F")]:LAB("across the roof", COL.unk, "ui") };
    add("lift", "Lift it out", `The move every 3D problem needs: lift the right triangle out and lay it flat. Now the right angle at ${T.r2} looks like one, and the triangle can be solved with Pythagoras or a ratio.`,
      { dur:1500, view:"fr", sc:Object.assign({}, last, { tris:[TRI("t2", T.t2, T.r2, { ghost:true })], marks:[], lift:{ key:"L2", p:T.t2, ra:T.r2, labs:flatLabs } }),
        w:[`triangle ${nm3}, laid flat: the right angle at ${T.r2} is a true 90°`] });
    add("drag", "Your turn", "Click any three corners (and turn the solid with the view buttons). If they make a right triangle, it lifts out.",
      { live:true, dur:900, view:"fr", sc:B0(), w:[{ live:1 }] });
  }

  /* your turn before it is shown (tabs 2 and 3): click the three corners of the right triangle we need */
  function findStep(add, set, sc, tri, ra, what, hint){
    if(!set.find) return;
    add("find", "Your turn: find the triangle", `Before we look: which right triangle ${what}? Click its three corners on the solid (turn it with the view buttons if that helps), or press Next to see it.`,
      { dur:900, view:"fr", sc, pick:{ tri, ra, hint }, w:[{ live:1 }] });
  }
  /* ---------------- tab 2: two steps ---------------- */
  function steps2(add, R, set){
    const k = R.kind, c = R.c, U = R.U, d = R.d, dp = DP();
    objStep(add, R, set);
    if(k === "boxD"){
      const dims = dimsOf(R, "lwh"), B0 = o => Object.assign({ dims }, o || {}), AC2 = ex(R.AC2), AG = lenS(R, R.AG, dp);
      add("solid", "The box underneath", `${cap(c.the)} is a box ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall.`, { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.l))}, &nbsp;BC = ${U(vs(d.w))}, &nbsp;CG = ${U(vs(d.h))}`] });
      if(set.pred) add("guess", "Predict first", "Which is the longest straight line you can fit inside the box? Choose one.", { live:true, sc:B0({ lines:[LN("pAC", "A", "C", COL.soft, { dash:"5 5", sw:1.8 }), LN("pAH", "A", "H", COL.soft, { dash:"5 5", sw:1.8 }), LN("pAG", "A", "G", COL.soft, { dash:"5 5", sw:1.8 })] }) });
      const tAG = B0({ tris:[TRI("t2", ["A", "C", "G"], "C", { cols:{ [sk("A", "G")]:COL.unk } })], marks:[MK("C", "A", "G")] });
      findStep(add, set, B0({ lines:[LN("need", "A", "G", COL.unk, { sw:3.2 })] }), ["A", "C", "G"], "C", "has AG (pink) as its hypotenuse", "it needs AG as its hypotenuse");
      add("target", "The line we want", `AG goes from a bottom corner to the opposite top corner, through the middle of the box. It is the hypotenuse of triangle ACG, whose right angle is at C (CG upright, AC on the floor). We know CG = ${U(vs(d.h))}, but not AC.`,
        { dur:1400, dyn:"guess", sc:tAG, w:["AG is the hypotenuse of triangle ACG <span class=\"wt\">(right angle at C)</span>"] });
      add("floor", "First, AC across the floor", `AC is also the hypotenuse of triangle ABC on the floor, with its right angle at B. Lift it out: AC² = AB² + BC² = ${sqS(d.l)} + ${sqS(d.w)} = ${AC2}. Keep AC² exactly as it is: no square root and no rounding yet.`,
        { dur:1500, sc:B0({ tris:[TRI("t1", ["A", "B", "C"], "B"), TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[MK("B", "A", "C")],
          lift:{ key:"L1", p:["A", "B", "C"], ra:"B", labs:{ [sk("A", "B")]:LAB(U(vs(d.l)), COL.ink), [sk("B", "C")]:LAB(U(vs(d.w)), COL.ink), [sk("A", "C")]:LAB(`AC² = ${AC2}`, COL.ans) } } }),
          w:[`AC² = AB² + BC² = ${sqS(d.l)} + ${sqS(d.w)}`, `AC² = ${AC2} <span class="wt">keep it exact</span>`] });
      const L2 = { key:"L2", p:["A", "C", "G"], ra:"C", labs:{ [sk("A", "C")]:LAB(`AC² = ${AC2}`, COL.ink), [sk("C", "G")]:LAB(U(vs(d.h)), COL.ink), [sk("A", "G")]:LAB("?", COL.unk) }, cols:{ [sk("A", "G")]:COL.unk } };
      add("up", "Then AG, through the box", `Back to triangle ACG and lift it out: the right angle is at C, AC² = ${AC2} and CG = ${U(vs(d.h))}. AG² = AC² + CG² = ${AC2} + ${sqS(d.h)} = ${ex(R.AG2)}.`,
        { dur:1500, sc:Object.assign({}, tAG, { tris:[TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[], lift:L2 }), w:[`AG² = AC² + CG² = ${AC2} + ${sqS(d.h)}`, `AG² = ${ex(R.AG2)}`] });
      const L2b = Object.assign({}, L2, { labs:Object.assign({}, L2.labs, { [sk("A", "G")]:LAB(HIDE("v:ans", AG), COL.ans) }), cols:{ [sk("A", "G")]:COL.ans } });
      add("calc", "The square root", `AG = √${ex(R.AG2)}. Press ${keysText(R.kAG)} to get AG ${AB(R.AG, dp)[0]} ${HIDE("v:ans", AB(R.AG, dp)[1])} ${R.u}.`,
        { live:true, keys:R.kAG, dur:1100, sc:Object.assign({}, tAG, { tris:[TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[], lift:L2b }),
          w:[{ keys:R.kAG, res:HIDE("v:c", calcShow(R.AG)) }, `AG ${AB(R.AG, dp)[0]} ${NUM(HIDE("v:ans", AB(R.AG, dp)[1]))}<span class="un">${R.u}</span>`] });
      add("ans", "The answer", `The longest straight line inside ${c.the}, from corner to corner, is about ${HIDE("v:ans", fx(R.AG, dp))} ${R.u}. Check: AG is longer than AC (${isInt(R.AC) ? "AC = " + vs(R.AC) : "√" + AC2 + " ≈ " + fx(R.AC, 1)}), which is longer than AB.`,
        { dur:1100, sc:Object.assign({}, tAG, { tris:[TRI("t2", ["A", "C", "G"], "C", { cols:{ [sk("A", "G")]:COL.ans } })], lift:L2b }), w:[`AG ${AB(R.AG, dp)[0]} ${NUM(HIDE("v:ans", AB(R.AG, dp)[1]))}<span class="un">${R.u}</span>`] });
      add("pattern", "All in one", `The two steps together: AG² = AB² + BC² + CG² = ${sqS(d.l)} + ${sqS(d.w)} + ${sqS(d.h)}. In any box, the space diagonal squared is the three edges squared, added.`,
        { dur:1000, sc:Object.assign({}, tAG, { tris:[TRI("t2", ["A", "C", "G"], "C", { cols:{ [sk("A", "G")]:COL.ans } })], lift:L2b }), w:[{ note:`AG² = AB² + BC² + CG² <span class="wt">(any box)</span>` }] });
      return;
    }
    if(k === "pyrH"){
      const dims = dimsOf(R, "se"), B0 = o => Object.assign({ dims, pts:["O"], lines:[LN("VO", "V", "O", COL.unk, { dash:"7 6", sw:2.2 })] }, o || {}), OA2 = ex(R.OA2), VO = lenS(R, R.VO, dp);
      add("solid", "The pyramid underneath", `${cap(c.the)} is a square pyramid: its base is ${U(vs(d.s))} square and each sloping edge is ${U(vs(d.e))} long. The top V is straight above O, the centre of the base. How tall is it?`,
        { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.s))}, &nbsp;VA = ${U(vs(d.e))}, &nbsp;VO = ?`] });
      if(set.pred) add("guess", "Predict first", "Which is longer: the sloping edge VA or the height VO? Choose one.", { live:true, sc:B0() });
      const tV = B0({ tris:[TRI("t2", ["V", "O", "A"], "O", { cols:{ [sk("V", "O")]:COL.unk } })], marks:[MK("O", "V", "A")] });
      findStep(add, set, B0(), ["V", "O", "A"], "O", "has the height VO (pink) as a side and the slant edge VA as its hypotenuse", "it needs the height VO and the slant edge VA");
      add("target", "The height we want", `VO stands straight up from O, so triangle VOA has its right angle at O, and VA = ${U(vs(d.e))} is its hypotenuse. To find VO we need OA first.`,
        { dur:1400, dyn:"guess", sc:tV, w:["VO is a side of triangle VOA <span class=\"wt\">(right angle at O)</span>"] });
      add("floor", "First, OA on the base", `OA is half of the diagonal AC. In triangle ABC on the base (right angle at B): AC² = ${sqS(d.s)} + ${sqS(d.s)} = ${ex(R.AC2)}. Half a length is a quarter of its square, so OA² = ${ex(R.AC2)} ÷ 4 = ${OA2}.`,
        { dur:1500, sc:Object.assign({}, tV, { lines:tV.lines.concat([LN("AC", "A", "C", COL.flr, { sw:2.4 })]), tris:[TRI("t1", ["A", "B", "C"], "B"), TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[MK("B", "A", "C")],
          lift:{ key:"L1", p:["A", "B", "C"], ra:"B", labs:{ [sk("A", "B")]:LAB(U(vs(d.s)), COL.ink), [sk("B", "C")]:LAB(U(vs(d.s)), COL.ink), [sk("A", "C")]:LAB(`AC² = ${ex(R.AC2)}`, COL.ans) } } }),
          w:[`AC² = ${sqS(d.s)} + ${sqS(d.s)} = ${ex(R.AC2)}`, `OA² = AC² ÷ 4 = ${OA2} <span class="wt">half the diagonal</span>`] });
      const L2 = { key:"L2", p:["V", "O", "A"], ra:"O", labs:{ [sk("V", "A")]:LAB(U(vs(d.e)), COL.ink), [sk("O", "A")]:LAB(`OA² = ${OA2}`, COL.ink), [sk("V", "O")]:LAB("?", COL.unk) }, cols:{ [sk("V", "O")]:COL.unk } };
      add("up", "Then VO", `Lift out triangle VOA: VA = ${U(vs(d.e))} is the hypotenuse and OA² = ${OA2}. VO² = VA² − OA² = ${sqS(d.e)} − ${OA2} = ${ex(R.VO2)}.`,
        { dur:1500, sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[], lift:L2 }), w:[`VO² = VA² − OA² = ${sqS(d.e)} − ${OA2}`, `VO² = ${ex(R.VO2)}`] });
      const L2b = Object.assign({}, L2, { labs:Object.assign({}, L2.labs, { [sk("V", "O")]:LAB(HIDE("v:ans", VO), COL.ans) }), cols:{ [sk("V", "O")]:COL.ans } });
      add("calc", "The square root", `VO = √${ex(R.VO2)}. Press ${keysText(R.kVO)} to get VO ${AB(R.VO, dp)[0]} ${HIDE("v:ans", AB(R.VO, dp)[1])} ${R.u}.`,
        { live:true, keys:R.kVO, dur:1100, sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[], lift:L2b }),
          w:[{ keys:R.kVO, res:HIDE("v:c", calcShow(R.VO)) }, `VO ${AB(R.VO, dp)[0]} ${NUM(HIDE("v:ans", AB(R.VO, dp)[1]))}<span class="un">${R.u}</span>`] });
      add("ans", "The answer", `${cap(c.the)} is about ${HIDE("v:ans", fx(R.VO, dp))} ${R.u} tall. Check: the height VO is shorter than the sloping edge VA, the hypotenuse.`,
        { dur:1100, sc:Object.assign({}, tV, { lift:L2b }), w:[`VO ${AB(R.VO, dp)[0]} ${NUM(HIDE("v:ans", AB(R.VO, dp)[1]))}<span class="un">${R.u}</span>`] });
      return;
    }
    if(k === "pyrE"){
      const dims = dimsOf(R, "sh"), B0 = o => Object.assign({ dims, pts:["O", "M"], lines:[LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 })] }, o || {}), VM2 = ex(R.VM2), hS = ex(d.s / 2), VB = lenS(R, R.VB, dp);
      add("solid", "The pyramid underneath", `${cap(c.the)} is a square pyramid on a base ${U(vs(d.s))} square, ${U(vs(d.h))} tall. V is straight above O, the centre of the base; M is the middle of BC. How long is a sloping edge, VB?`,
        { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.s))}, &nbsp;VO = ${U(vs(d.h))}, &nbsp;VB = ?`] });
      if(set.pred) add("guess", "Predict first", "Which is longer: the slant height VM, up the middle of a face, or the sloping edge VB? Choose one.", { live:true, sc:B0({ lines:[LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 }), LN("pVM", "V", "M", COL.soft, { dash:"5 5", sw:1.8 })] }) });
      const tB = B0({ tris:[TRI("t2", ["V", "M", "B"], "M", { cols:{ [sk("V", "B")]:COL.unk } })], marks:[MK("M", "V", "B")] });
      findStep(add, set, B0({ lines:[LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 }), LN("need", "V", "B", COL.unk, { sw:3.2 })] }), ["V", "M", "B"], "M", "has the sloping edge VB (pink) as its hypotenuse", "it needs VB as its hypotenuse, on the face VBC");
      add("target", "The edge we want", `On the face VBC, the slant height VM meets BC at its middle at 90°, so VB is the hypotenuse of triangle VMB. MB is half of BC: ${U(hS)}. We need VM first.`,
        { dur:1400, dyn:"guess", sc:tB, w:["VB is the hypotenuse of triangle VMB <span class=\"wt\">(right angle at M)</span>"] });
      add("first", "First, the slant height VM", `VM is the hypotenuse of triangle VOM inside the pyramid (right angle at O): VO = ${U(vs(d.h))} and OM is half the base, ${U(hS)}. VM² = VO² + OM² = ${sqS(d.h)} + ${hS}² = ${VM2}.`,
        { dur:1500, sc:B0({ lines:[LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 }), LN("OM", "O", "M", COL.flr, { sw:2.4 })], tris:[TRI("t1", ["V", "O", "M"], "O"), TRI("t2", ["V", "M", "B"], "M", { ghost:true })], marks:[MK("O", "V", "M")],
          lift:{ key:"L1", p:["V", "O", "M"], ra:"O", labs:{ [sk("V", "O")]:LAB(U(vs(d.h)), COL.ink), [sk("O", "M")]:LAB(U(hS), COL.ink), [sk("V", "M")]:LAB(`VM² = ${VM2}`, COL.ans) } } }),
          w:[`VM² = VO² + OM² = ${sqS(d.h)} + ${hS}²`, `VM² = ${VM2} <span class="wt">keep it exact</span>`] });
      const L2 = { key:"L2", p:["V", "M", "B"], ra:"M", labs:{ [sk("V", "M")]:LAB(`VM² = ${VM2}`, COL.ink), [sk("M", "B")]:LAB(U(hS), COL.ink), [sk("V", "B")]:LAB("?", COL.unk) }, cols:{ [sk("V", "B")]:COL.unk } };
      add("up", "Then VB, on the face", `Lift out triangle VMB: VM² = ${VM2} and MB = ${U(hS)}. VB² = VM² + MB² = ${VM2} + ${hS}² = ${ex(R.VB2)}.`,
        { dur:1500, sc:Object.assign({}, tB, { tris:[TRI("t2", ["V", "M", "B"], "M", { ghost:true })], marks:[], lift:L2 }), w:[`VB² = VM² + MB² = ${VM2} + ${hS}²`, `VB² = ${ex(R.VB2)}`] });
      const L2b = Object.assign({}, L2, { labs:Object.assign({}, L2.labs, { [sk("V", "B")]:LAB(HIDE("v:ans", VB), COL.ans) }), cols:{ [sk("V", "B")]:COL.ans } });
      add("calc", "The square root", `VB = √${ex(R.VB2)}. Press ${keysText(R.kVB)} to get VB ${AB(R.VB, dp)[0]} ${HIDE("v:ans", AB(R.VB, dp)[1])} ${R.u}.`,
        { live:true, keys:R.kVB, dur:1100, sc:Object.assign({}, tB, { tris:[TRI("t2", ["V", "M", "B"], "M", { ghost:true })], marks:[], lift:L2b }),
          w:[{ keys:R.kVB, res:HIDE("v:c", calcShow(R.VB)) }, `VB ${AB(R.VB, dp)[0]} ${NUM(HIDE("v:ans", AB(R.VB, dp)[1]))}<span class="un">${R.u}</span>`] });
      add("ans", "The answer", `Each sloping edge of ${c.the} is about ${HIDE("v:ans", fx(R.VB, dp))} ${R.u} long. Check: VB is longer than VM, which is longer than the height VO.`,
        { dur:1100, sc:Object.assign({}, tB, { lift:L2b }), w:[`VB ${AB(R.VB, dp)[0]} ${NUM(HIDE("v:ans", AB(R.VB, dp)[1]))}<span class="un">${R.u}</span>`] });
      return;
    }
    /* tentD */
    const dims = dimsOf(R, "whL"), inner = [LN("CM", "C", "M", COL.ink, { dash:"7 6", sw:2 })], B0 = o => Object.assign({ dims, pts:["M"], lines:inner.slice() }, o || {}), AC2 = ex(R.AC2), hW = ex(d.w / 2), AF = lenS(R, R.AF, dp);
    add("solid", "The prism underneath", `${cap(c.the)} is a triangular prism: the front is ${U(vs(d.w))} wide and ${U(vs(d.h))} tall, and it is ${U(vs(d.L))} long. M is the middle of AB. How long is AF, across the sloping roof?`,
      { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.w))}, &nbsp;CM = ${U(vs(d.h))}, &nbsp;CF = ${U(vs(d.L))}`] });
    if(set.pred) add("guess", "Predict first", "Which is longer: AC, up the front edge of the roof, or AF, across the roof? Choose one.", { live:true, sc:B0({ lines:inner.concat([LN("pAF", "A", "F", COL.soft, { dash:"5 5", sw:1.8 })]) }) });
    const tF = B0({ tris:[TRI("t2", ["A", "C", "F"], "C", { cols:{ [sk("A", "F")]:COL.unk } })], marks:[MK("C", "A", "F")] });
    findStep(add, set, B0({ lines:inner.concat([LN("need", "A", "F", COL.unk, { sw:3.2 })]) }), ["A", "C", "F"], "C", "has AF (pink) as its hypotenuse", "it needs AF as its hypotenuse, on the roof");
    add("target", "Across the roof", `The roof ACFD is a rectangle sloping up from the floor. AF crosses it from corner to corner: the hypotenuse of triangle ACF, with its right angle at C (the ridge CF runs straight back from the front). CF = ${U(vs(d.L))}, but we need AC.`,
      { dur:1400, dyn:"guess", sc:tF, w:["AF is the hypotenuse of triangle ACF <span class=\"wt\">(right angle at C)</span>"] });
    add("first", "First, AC up the front", `AC is the hypotenuse of triangle AMC on the front (right angle at M): AM is half of AB, ${U(hW)}, and CM = ${U(vs(d.h))}. AC² = AM² + CM² = ${hW}² + ${sqS(d.h)} = ${AC2}.`,
      { dur:1500, sc:B0({ tris:[TRI("t1", ["A", "M", "C"], "M"), TRI("t2", ["A", "C", "F"], "C", { ghost:true })], marks:[MK("M", "A", "C")],
        lift:{ key:"L1", p:["A", "M", "C"], ra:"M", labs:{ [sk("A", "M")]:LAB(U(hW), COL.ink), [sk("M", "C")]:LAB(U(vs(d.h)), COL.ink), [sk("A", "C")]:LAB(`AC² = ${AC2}`, COL.ans) } } }),
        w:[`AC² = AM² + CM² = ${hW}² + ${sqS(d.h)}`, `AC² = ${AC2} <span class="wt">keep it exact</span>`] });
    const L2 = { key:"L2", p:["A", "C", "F"], ra:"C", labs:{ [sk("A", "C")]:LAB(`AC² = ${AC2}`, COL.ink), [sk("C", "F")]:LAB(U(vs(d.L)), COL.ink), [sk("A", "F")]:LAB("?", COL.unk) }, cols:{ [sk("A", "F")]:COL.unk } };
    add("up", "Then AF", `Lift out triangle ACF: AC² = ${AC2} and CF = ${U(vs(d.L))}. AF² = AC² + CF² = ${AC2} + ${sqS(d.L)} = ${ex(R.AF2)}.`,
      { dur:1500, sc:Object.assign({}, tF, { tris:[TRI("t2", ["A", "C", "F"], "C", { ghost:true })], marks:[], lift:L2 }), w:[`AF² = AC² + CF² = ${AC2} + ${sqS(d.L)}`, `AF² = ${ex(R.AF2)}`] });
    const L2b = Object.assign({}, L2, { labs:Object.assign({}, L2.labs, { [sk("A", "F")]:LAB(HIDE("v:ans", AF), COL.ans) }), cols:{ [sk("A", "F")]:COL.ans } });
    add("calc", "The square root", `AF = √${ex(R.AF2)}. Press ${keysText(R.kAF)} to get AF ${AB(R.AF, dp)[0]} ${HIDE("v:ans", AB(R.AF, dp)[1])} ${R.u}.`,
      { live:true, keys:R.kAF, dur:1100, sc:Object.assign({}, tF, { tris:[TRI("t2", ["A", "C", "F"], "C", { ghost:true })], marks:[], lift:L2b }),
        w:[{ keys:R.kAF, res:HIDE("v:c", calcShow(R.AF)) }, `AF ${AB(R.AF, dp)[0]} ${NUM(HIDE("v:ans", AB(R.AF, dp)[1]))}<span class="un">${R.u}</span>`] });
    add("ans", "The answer", `Across the roof, from corner to corner, is about ${HIDE("v:ans", fx(R.AF, dp))} ${R.u}. Check: AF is longer than both AC and the ridge CF.`,
      { dur:1100, sc:Object.assign({}, tF, { lift:L2b }), w:[`AF ${AB(R.AF, dp)[0]} ${NUM(HIDE("v:ans", AB(R.AF, dp)[1]))}<span class="un">${R.u}</span>`] });
  }

  /* ---------------- tab 3: angles in 3D ---------------- */
  function steps3(add, R, set){
    const k = R.kind, c = R.c, U = R.U, d = R.d, dp = DP(), how = ROUNDA(), soh = set.soh ? " (TOA)" : "";
    const th = k === "boxA" ? R.th : k === "pyrA" ? R.thE : k === "pyrF" ? R.thF : R.thR, ra = roundAng(th, how);
    const ansW = [`${TH} ≈ ${NUM(HIDE("v:ans", ra.s))}`];
    const TA = (key, v, a, b) => ARC(key, v, a, b, "θ", { c:COL.ang, fill:"rgba(124,58,237,.12)" });
    objStep(add, R, set);
    if(k === "boxA"){
      const dims = dimsOf(R, "lwh"), B0 = o => Object.assign({ dims }, o || {}), AC2 = ex(R.AC2);
      add("solid", "The box underneath", `${cap(c.the)} is a box ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall. What angle does the space diagonal AG make with the floor?`,
        { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.l))}, &nbsp;BC = ${U(vs(d.w))}, &nbsp;CG = ${U(vs(d.h))}`] });
      add("shadow", "The angle with the floor", "Look from above: AG lies exactly over AC. With the light straight overhead, AC is AG's shadow on the floor. The angle between a line and the floor is the angle between the line and its shadow: θ, at A.",
        { dur:1700, view:"up", sc:B0({ lines:[LN("AC", "A", "C", COL.flr, { sw:3 }), LN("AG", "A", "G", COL.unk, { sw:3 })], arcs:[TA("th", "A", "C", "G")] }), w:["the angle between AG and the floor: θ, between AG and its shadow AC"] });
      const tG = B0({ tris:[TRI("t2", ["A", "C", "G"], "C", { cols:{ [sk("C", "G")]:COL.opp, [sk("A", "C")]:COL.adj } })], marks:[MK("C", "A", "G")], arcs:[TA("th", "A", "C", "G")] });
      findStep(add, set, B0({ lines:[LN("AC", "A", "C", COL.flr, { sw:3 }), LN("AG", "A", "G", COL.unk, { sw:3 })], arcs:[TA("th", "A", "C", "G")] }), ["A", "C", "G"], "C", "has θ as one of its angles", "θ must be one of its angles: it is at A, between AG and the floor");
      add("target", "Find the triangle", `Back to the front: triangle ACG, with its right angle at C (CG upright, AC on the floor) and θ at A. From θ: CG = ${U(vs(d.h))} is opposite, AC is adjacent and AG is the hypotenuse.`,
        { dur:1600, view:"fr", sc:tG, w:[`from ${TH}: CG = ${RW("opp")}, AC = ${RW("adj")}`] });
      if(set.pred) add("guess", "Predict first", "Roughly how big is θ? Choose one.", { live:true, sc:tG });
      add("floor", "First, AC", `AC is on the floor, the hypotenuse of triangle ABC (right angle at B): AC² = ${sqS(d.l)} + ${sqS(d.w)} = ${AC2}. Press ${keysText(R.kAC)}: AC ≈ ${fx(R.AC, 2)} ${R.u}. Leave it in the calculator (Ans).`,
        { live:true, keys:R.kAC, dur:1500, dyn:"guess", sc:Object.assign({}, tG, { tris:[TRI("t1", ["A", "B", "C"], "B"), TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[MK("B", "A", "C")],
          lift:{ key:"L1", p:["A", "B", "C"], ra:"B", labs:{ [sk("A", "B")]:LAB(U(vs(d.l)), COL.ink), [sk("B", "C")]:LAB(U(vs(d.w)), COL.ink), [sk("A", "C")]:LAB(lenS(R, R.AC, 2), COL.ans) } } }),
          w:[`AC² = ${sqS(d.l)} + ${sqS(d.w)} = ${AC2}`, { keys:R.kAC, res:calcShow(R.AC) }] });
      const L2 = { key:"L2", p:["A", "C", "G"], ra:"C", ang:"A", labs:{ [sk("C", "G")]:LAB(U(vs(d.h)), COL.oppD), [sk("A", "C")]:LAB(lenS(R, R.AC, 2), COL.adjD) }, cols:{ [sk("C", "G")]:COL.opp, [sk("A", "C")]:COL.adj } };
      add("lift", "Lift out ACG", `Lay triangle ACG flat. From θ at A: CG = ${U(vs(d.h))} is opposite and AC = √${AC2} is adjacent, so tan θ = opposite ÷ adjacent${soh} = ${vs(d.h)} ÷ AC.`,
        { dur:1500, sc:Object.assign({}, tG, { tris:[TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[], lift:L2 }), w:[`tan ${TH} = ${FR(vs(d.h), "AC")}`] });
      add("calc", "Undo tan", `θ = tan⁻¹(${vs(d.h)} ÷ AC). AC is still in the calculator as Ans: press ${keysText(R.kTh)} to get θ ≈ ${fx(th, 2)}°, which is ${HIDE("v:ans", ra.s)} ${ra.words}.`,
        { live:true, keys:R.kTh, dur:1200, sc:Object.assign({}, tG, { tris:[TRI("t2", ["A", "C", "G"], "C", { ghost:true })], marks:[], lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }),
          w:[{ keys:R.kTh, res:HIDE("v:c", calcShow(th)) }].concat(ansW) });
      add("ans", "The answer", `The space diagonal AG makes an angle of about ${HIDE("v:ans", ra.s)} with the floor. Check: CG (${U(vs(d.h))}) is ${d.h < R.AC ? "shorter" : "longer"} than AC (≈ ${fx(R.AC, 1)}), so θ is ${d.h < R.AC ? "less" : "more"} than 45°.`,
        { dur:1100, sc:Object.assign({}, tG, { lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }), w:ansW.slice() });
      return;
    }
    if(k === "pyrA" || k === "pyrF"){
      const dims = dimsOf(R, "sh"), inner = [LN("VO", "V", "O", COL.ink, { dash:"7 6", sw:2 })], B0 = o => Object.assign({ dims, pts:k === "pyrF" ? ["O", "M"] : ["O"], lines:inner.slice() }, o || {});
      const what = k === "pyrA" ? "a sloping edge, VA," : "a sloping face, VBC,";
      add("solid", "The pyramid underneath", `${cap(c.the)} is a square pyramid on a base ${U(vs(d.s))} square, ${U(vs(d.h))} tall; V is straight above O, the centre of the base. What angle does ${what} make with the base?`,
        { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.s))}, &nbsp;VO = ${U(vs(d.h))}`] });
      if(k === "pyrA"){
        const OA2 = ex(R.OA2);
        add("shadow", "The angle with the base", "Look from above: the edge VA lies exactly over OA. OA is VA's shadow on the base, so the angle between VA and the base is θ at A, in triangle VOA.",
          { dur:1700, view:"up", sc:B0({ lines:inner.concat([LN("OA", "O", "A", COL.flr, { sw:3 }), LN("VA", "V", "A", COL.unk, { sw:3 })]), arcs:[TA("th", "A", "O", "V")] }), w:["the angle between VA and the base: θ, between VA and its shadow OA"] });
        const tV = B0({ tris:[TRI("t2", ["V", "O", "A"], "O", { cols:{ [sk("V", "O")]:COL.opp, [sk("O", "A")]:COL.adj } })], marks:[MK("O", "V", "A")], arcs:[TA("th", "A", "O", "V")] });
        findStep(add, set, B0({ lines:inner.concat([LN("OA", "O", "A", COL.flr, { sw:3 }), LN("VA", "V", "A", COL.unk, { sw:3 })]), arcs:[TA("th", "A", "O", "V")] }), ["V", "O", "A"], "O", "has θ as one of its angles", "θ must be one of its angles: it is at A, between VA and the base");
        add("target", "Find the triangle", `Triangle VOA: right angle at O (VO straight up), θ at A. From θ: VO = ${U(vs(d.h))} is opposite and OA is adjacent.`,
          { dur:1600, view:"fr", sc:tV, w:[`from ${TH}: VO = ${RW("opp")}, OA = ${RW("adj")}`] });
        if(set.pred) add("guess", "Predict first", "Roughly how big is θ? Choose one.", { live:true, sc:tV });
        add("floor", "First, OA", `OA is half the diagonal AC: AC² = ${sqS(d.s)} + ${sqS(d.s)} = ${ex(R.AC2)}, so OA² = ${ex(R.AC2)} ÷ 4 = ${OA2}. Press ${keysText(R.kOA)}: OA ≈ ${fx(R.OA, 2)} ${R.u}. Leave it in the calculator.`,
          { live:true, keys:R.kOA, dur:1500, dyn:"guess", sc:Object.assign({}, tV, { lines:tV.lines.concat([LN("AC", "A", "C", COL.flr, { sw:2.4 })]), tris:[TRI("t1", ["A", "B", "C"], "B"), TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[MK("B", "A", "C")],
            lift:{ key:"L1", p:["A", "B", "C"], ra:"B", labs:{ [sk("A", "B")]:LAB(U(vs(d.s)), COL.ink), [sk("B", "C")]:LAB(U(vs(d.s)), COL.ink), [sk("A", "C")]:LAB(`AC² = ${ex(R.AC2)}`, COL.ans) } } }),
            w:[`AC² = ${sqS(d.s)} + ${sqS(d.s)} = ${ex(R.AC2)}`, `OA² = AC² ÷ 4 = ${OA2}`, { keys:R.kOA, res:calcShow(R.OA) }] });
        const L2 = { key:"L2", p:["V", "O", "A"], ra:"O", ang:"A", labs:{ [sk("V", "O")]:LAB(U(vs(d.h)), COL.oppD), [sk("O", "A")]:LAB(lenS(R, R.OA, 2), COL.adjD) }, cols:{ [sk("V", "O")]:COL.opp, [sk("O", "A")]:COL.adj } };
        add("lift", "Lift out VOA", `Lay triangle VOA flat. From θ at A: VO = ${U(vs(d.h))} is opposite and OA = √${OA2} is adjacent, so tan θ = ${vs(d.h)} ÷ OA${soh}.`,
          { dur:1500, sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[], lift:L2 }), w:[`tan ${TH} = ${FR(vs(d.h), "OA")}`] });
        add("calc", "Undo tan", `θ = tan⁻¹(${vs(d.h)} ÷ OA), with OA still in the calculator as Ans: press ${keysText(R.kThE)} to get θ ≈ ${fx(th, 2)}°, which is ${HIDE("v:ans", ra.s)} ${ra.words}.`,
          { live:true, keys:R.kThE, dur:1200, sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "A"], "O", { ghost:true })], marks:[], lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }),
            w:[{ keys:R.kThE, res:HIDE("v:c", calcShow(th)) }].concat(ansW) });
        add("ans", "The answer", `Each sloping edge makes an angle of about ${HIDE("v:ans", ra.s)} with the base. Check: VO is ${d.h < R.OA ? "shorter" : "longer"} than OA, so θ is ${d.h < R.OA ? "less" : "more"} than 45°.`,
          { dur:1100, sc:Object.assign({}, tV, { lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }), w:ansW.slice() });
        return;
      }
      const hS = ex(d.s / 2);
      add("edge", "Where the face meets the base", "The face VBC meets the base along BC. The angle between them is measured at right angles to BC, in both: up the face from M to V (VM meets BC at 90°) and across the base from M to O (OM meets BC at 90°).",
        { dur:1700, view:"fr", sc:B0({ lines:inner.concat([LN("VM", "V", "M", COL.unk, { sw:3 }), LN("OM", "O", "M", COL.flr, { sw:3 })]), marks:[MK("M", "V", "C"), MK("M", "O", "C")] }), w:["measure at right angles to BC: VM on the face, OM on the base"] });
      const tV = B0({ tris:[TRI("t2", ["V", "O", "M"], "O", { cols:{ [sk("V", "O")]:COL.opp, [sk("O", "M")]:COL.adj } })], marks:[MK("O", "V", "M")], arcs:[TA("th", "M", "O", "V")] });
      findStep(add, set, B0({ lines:inner.concat([LN("VM", "V", "M", COL.unk, { sw:3 }), LN("OM", "O", "M", COL.flr, { sw:3 })]), arcs:[TA("th", "M", "O", "V")] }), ["V", "O", "M"], "O", "has θ as one of its angles", "θ must be one of its angles: it is at M, between VM and OM");
      add("target", "Find the triangle", `Triangle VOM: right angle at O, θ at M. From θ: VO = ${U(vs(d.h))} is opposite and OM, half the base, is ${U(hS)}: adjacent.`,
        { dur:1500, sc:tV, w:[`from ${TH}: VO = ${RW("opp")}, OM = ${RW("adj")} = ${U(hS)}`] });
      if(set.pred) add("guess", "Predict first", "Roughly how big is θ? Choose one.", { live:true, sc:tV });
      const L2 = { key:"L2", p:["V", "O", "M"], ra:"O", ang:"M", labs:{ [sk("V", "O")]:LAB(U(vs(d.h)), COL.oppD), [sk("O", "M")]:LAB(U(hS), COL.adjD) }, cols:{ [sk("V", "O")]:COL.opp, [sk("O", "M")]:COL.adj } };
      add("lift", "Lift out VOM", `Lay triangle VOM flat. From θ at M: tan θ = opposite ÷ adjacent${soh} = ${vs(d.h)} ÷ ${hS}.`,
        { dur:1500, dyn:"guess", sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "M"], "O", { ghost:true })], marks:[], lift:L2 }), w:[`tan ${TH} = ${FR(vs(d.h), hS)}`] });
      add("calc", "Undo tan", `θ = tan⁻¹(${vs(d.h)} ÷ ${hS}). Press ${keysText(R.kThF)} to get θ ≈ ${fx(th, 2)}°, which is ${HIDE("v:ans", ra.s)} ${ra.words}.`,
        { live:true, keys:R.kThF, dur:1200, sc:Object.assign({}, tV, { tris:[TRI("t2", ["V", "O", "M"], "O", { ghost:true })], marks:[], lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }),
          w:[{ keys:R.kThF, res:HIDE("v:c", calcShow(th)) }].concat(ansW) });
      add("ans", "The answer", `Each face slopes at about ${HIDE("v:ans", ra.s)} to the base. Check: the face is steeper than a sloping edge (VA makes only about ${fx(R.thE, 0)}° with the base), because OM is shorter than OA.`,
        { dur:1100, sc:Object.assign({}, tV, { lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }), w:ansW.slice() });
      return;
    }
    /* tentA */
    const dims = dimsOf(R, "whL"), inner = [LN("CM", "C", "M", COL.ink, { dash:"7 6", sw:2 })], B0 = o => Object.assign({ dims, pts:["M"], lines:inner.slice() }, o || {}), hW = ex(d.w / 2);
    add("solid", "The prism underneath", `${cap(c.the)} is a triangular prism: the front is ${U(vs(d.w))} wide and ${U(vs(d.h))} tall, and it is ${U(vs(d.L))} long. At what angle does the roof slope up from the floor?`,
      { dur:1300, view:"fr", sc:B0(), w:[`AB = ${U(vs(d.w))}, &nbsp;CM = ${U(vs(d.h))}`] });
    add("edge", "Where the roof meets the floor", "The roof ACFD meets the floor along AD. The angle between them is measured at right angles to AD, and the front of the tent does exactly that: AC runs up the roof and AM along the floor, both at 90° to AD.",
      { dur:1700, view:"fr", sc:B0({ lines:inner.concat([LN("AC", "A", "C", COL.unk, { sw:3 }), LN("AM", "A", "M", COL.flr, { sw:3 })]), marks:[MK("A", "D", "C"), MK("A", "D", "M")] }), w:["measure at right angles to AD: the front, with AC and AM"] });
    const tC = B0({ tris:[TRI("t2", ["A", "M", "C"], "M", { cols:{ [sk("M", "C")]:COL.opp, [sk("A", "M")]:COL.adj } })], marks:[MK("M", "A", "C")], arcs:[TA("th", "A", "M", "C")] });
    findStep(add, set, B0({ lines:inner.concat([LN("AC", "A", "C", COL.unk, { sw:3 }), LN("AM", "A", "M", COL.flr, { sw:3 })]), arcs:[TA("th", "A", "M", "C")] }), ["A", "M", "C"], "M", "has θ as one of its angles", "θ must be one of its angles: it is at A, between AC and AM");
    add("target", "Find the triangle", `Triangle AMC on the front: right angle at M, θ at A. From θ: CM = ${U(vs(d.h))} is opposite and AM, half the width, is ${U(hW)}: adjacent.`,
      { dur:1500, sc:tC, w:[`from ${TH}: CM = ${RW("opp")}, AM = ${RW("adj")} = ${U(hW)}`] });
    if(set.pred) add("guess", "Predict first", "Roughly how big is θ? Choose one.", { live:true, sc:tC });
    const L2 = { key:"L2", p:["A", "M", "C"], ra:"M", ang:"A", labs:{ [sk("M", "C")]:LAB(U(vs(d.h)), COL.oppD), [sk("A", "M")]:LAB(U(hW), COL.adjD) }, cols:{ [sk("M", "C")]:COL.opp, [sk("A", "M")]:COL.adj } };
    add("lift", "Lift out AMC", `Lay triangle AMC flat. From θ at A: tan θ = opposite ÷ adjacent${soh} = ${vs(d.h)} ÷ ${hW}.`,
      { dur:1500, dyn:"guess", sc:Object.assign({}, tC, { tris:[TRI("t2", ["A", "M", "C"], "M", { ghost:true })], marks:[], lift:L2 }), w:[`tan ${TH} = ${FR(vs(d.h), hW)}`] });
    add("calc", "Undo tan", `θ = tan⁻¹(${vs(d.h)} ÷ ${hW}). Press ${keysText(R.kThR)} to get θ ≈ ${fx(th, 2)}°, which is ${HIDE("v:ans", ra.s)} ${ra.words}.`,
      { live:true, keys:R.kThR, dur:1200, sc:Object.assign({}, tC, { tris:[TRI("t2", ["A", "M", "C"], "M", { ghost:true })], marks:[], lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }),
        w:[{ keys:R.kThR, res:HIDE("v:c", calcShow(th)) }].concat(ansW) });
    add("ans", "The answer", `The roof slopes up from the floor at about ${HIDE("v:ans", ra.s)}. Check: CM is ${d.h < d.w / 2 ? "shorter" : "longer"} than AM, so θ is ${d.h < d.w / 2 ? "less" : "more"} than 45°.`,
      { dur:1100, sc:Object.assign({}, tC, { lift:Object.assign({}, L2, { angLab:`θ ≈ ${HIDE("v:ans", ra.s)}` }) }), w:ansW.slice() });
  }

  /* ---------------- tab 4: towers and bearings ---------------- */
  function steps4(add, R, set){
    const k = R.kind, c = R.c, d = R.d, dp = DP(), how = ROUNDA(), P1 = R.P1[0], P2 = R.P2[0], soh = set.soh, u = "m";
    const M = s => `${s} m`, hS = fx(R.h, 2);
    const north = ["A", "B", "F"];
    const base = o => Object.assign({ tw:1, north, dims:[{ key:"dAF", a:"A", b:"F", h:M(vs(d.d1)) }], lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 })] }, o || {});
    const al = ARC("al", "A", "F", "T", `${d.a1}°`, { c:COL.ang, fill:"rgba(124,58,237,.12)" });
    objStep(add, R, set);
    if(k === "se"){
      const ew = d.dir > 0 ? "east" : "west", be = ARC("be", "B", "F", "T", `${d.a2}°`, { c:COL.ang, fill:"rgba(124,58,237,.12)" });
      const B1 = o => base(Object.assign({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("BF", "B", "F", COL.ink, { sw:2.4 }), LN("AT", "A", "T", COL.soft, { dash:"6 5", sw:1.8 }), LN("BT", "B", "T", COL.soft, { dash:"6 5", sw:1.8 })], arcs:[al, be] }, o || {}));
      add("model", "The model", `${cap(c.the)} becomes a line FT standing straight up from F on flat ground. A is due south of F and B is due ${ew} of F. Every point gets a north line, all pointing the same way. The angles of elevation are ${d.a1}° from A and ${d.a2}° from B.`,
        { dur:1400, view:"fr", sc:B1(), w:[`A due south of F, &nbsp;B due ${ew} of F, &nbsp;AF = ${M(vs(d.d1))}`, `elevation: ${d.a1}° from A, &nbsp;${d.a2}° from B`] });
      if(set.pred) add("guess", "Predict first", "Who is closer to the foot of the tower? Choose one.", { live:true, sc:B1() });
      const LA = { key:"L1", p:["A", "F", "T"], ra:"F", ang:"A", angLab:`${d.a1}°`, labs:{ [sk("A", "F")]:LAB(M(vs(d.d1)), COL.adjD), [sk("F", "T")]:LAB(`≈ ${M(hS)}`, COL.ans) }, cols:{ [sk("A", "F")]:COL.adj, [sk("F", "T")]:COL.opp } };
      add("triA", "From A: the height", `Triangle AFT stands upright, with its right angle at F. From A, the angle of elevation is ${d.a1}°: FT is opposite and AF = ${M(vs(d.d1))} is adjacent. FT = ${vs(d.d1)} × tan ${d.a1}° ≈ ${HIDE("v:h", hS)} m. Keep it in the calculator.`,
        { live:true, keys:R.kH, dur:1500, dyn:"guess", sc:B1({ tris:[TRI("tA", ["A", "F", "T"], "F", { ghost:true })], lift:LA }),
          w:[`tan ${d.a1}° = ${FR("FT", vs(d.d1))}`, { keys:R.kH, res:HIDE("v:c1", calcShow(R.h)) }, `FT ≈ ${NUM(HIDE("v:h", hS))}<span class="un">m</span>`] });
      const LB = { key:"L2", p:["B", "F", "T"], ra:"F", ang:"B", angLab:`${d.a2}°`, labs:{ [sk("F", "T")]:LAB(`≈ ${M(hS)}`, COL.oppD), [sk("B", "F")]:LAB(`≈ ${M(fx(R.BF, 2))}`, COL.ans) }, cols:{ [sk("B", "F")]:COL.adj, [sk("F", "T")]:COL.opp } };
      add("triB", "From B: how far", `Triangle BFT is upright too, right angle at F. From B: FT (now known) is opposite and BF is adjacent: tan ${d.a2}° = FT ÷ BF, so BF = FT ÷ tan ${d.a2}° ≈ ${HIDE("v:bf", fx(R.BF, 2))} m. FT is still in the calculator as Ans.`,
        { live:true, keys:R.kBF, dur:1500, sc:B1({ tris:[TRI("tB", ["B", "F", "T"], "F", { ghost:true })], lift:LB }),
          w:[`tan ${d.a2}° = ${FR("FT", "BF")}`, { keys:R.kBF, res:HIDE("v:c2", calcShow(R.BF)) }, `BF ≈ ${NUM(HIDE("v:bf", fx(R.BF, 2)))}<span class="un">m</span>`] });
      const G0 = o => base(Object.assign({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("BF", "B", "F", COL.ink, { sw:2.4 }), LN("AB", "A", "B", COL.unk, { dash:"7 6", sw:2.4 })],
        tris:[TRI("tG", ["A", "F", "B"], "F")], marks:[MK("F", "A", "B")], dims:[{ key:"dAF", a:"A", b:"F", h:M(vs(d.d1)) }, { key:"dBF", a:"B", b:"F", h:`≈ ${M(fx(R.BF, 2))}` }] }, o || {}));
      add("above", "Turn it: from above", `From above, the ground is a map with north up the page. A is due south of F and B is due ${ew} of F, so the angle AFB is 90°: a third right triangle, lying flat on the ground.`,
        { dur:1700, view:"up", sc:G0(), w:["from above: angle AFB = 90° <span class=\"wt\">(south and " + ew + ")</span>"] });
      const LG = { key:"L3", p:["A", "F", "B"], ra:"F", labs:{ [sk("A", "F")]:LAB(M(vs(d.d1)), COL.ink), [sk("B", "F")]:LAB(`≈ ${M(fx(R.BF, 2))}`, COL.ink), [sk("A", "B")]:LAB(HIDE("v:ab", lenS(R, R.AB, dp)), COL.ans) }, cols:{ [sk("A", "B")]:COL.ans } };
      add("ground", "Across the ground", `Lift out triangle AFB: AB² = AF² + BF². With BF still in the calculator, AB = √(${sqS(d.d1)} + Ans²) ${AB(R.AB, dp)[0]} ${HIDE("v:ab", AB(R.AB, dp)[1])} m.`,
        { live:true, keys:R.kAB, dur:1500, sc:G0({ tris:[TRI("tG", ["A", "F", "B"], "F", { ghost:true })], marks:[], lift:LG }),
          w:[`AB² = AF² + BF²`, { keys:R.kAB, res:HIDE("v:c3", calcShow(R.AB)) }, `AB ${AB(R.AB, dp)[0]} ${NUM(HIDE("v:ab", AB(R.AB, dp)[1]))}<span class="un">m</span>`] });
      const bR = roundAng(R.phi, "deg"), bear = tb(R.bear);
      const LGb = Object.assign({}, LG, { ang:"A", angLab:`φ ≈ ${bR.s}` });
      add("bear", "The bearing", `At A, face north (towards F) and turn ${d.dir > 0 ? "clockwise" : "anticlockwise"} to B: the angle φ at A. tan φ = BF ÷ AF, so φ = tan⁻¹(BF ÷ ${vs(d.d1)}) ≈ ${fx(R.phi, 1)}° (BF to 2 decimal places is plenty for a bearing). The bearing of B from A is ${d.dir > 0 ? `φ ≈ ${HIDE("v:br", bear)}` : `360° − φ ≈ ${HIDE("v:br", bear)}`}.`,
        { live:true, keys:R.kPhi, dur:1700, view:"up", sc:G0({ tris:[TRI("tG", ["A", "F", "B"], "F", { ghost:true })], marks:[], lift:LGb, arcs:[ARC("phi", "A", [0, 1, 0], "B", "φ", { c:COL.tru, fill:"rgba(124,58,237,.10)", north:true })] }),
          w:[`tan φ = ${FR("BF", vs(d.d1))}`, { keys:R.kPhi, res:HIDE("v:c4", calcShow(R.phi2)) }, `bearing of B from A ≈ ${TB(HIDE("v:br", bear))}`] });
      const closer = d.a2 > d.a1 ? "B" : "A";
      add("ans", "The answer", `${cap(c.the)} is about ${HIDE("v:h", fx(R.h, dp))} m tall, ${P1} and ${P2} are about ${HIDE("v:ab", fx(R.AB, dp))} m apart, and B is on a bearing of ${HIDE("v:br", bear)} from A. Check: the bigger angle of elevation is from ${closer}, the point closer to the tower.`,
        { dur:1200, view:"fr", sc:B1({ tris:[TRI("tG", ["A", "F", "B"], "F", { ghost:true })], lift:LGb }),
          w:[`FT ≈ ${NUM(HIDE("v:h", fx(R.h, dp)))} m, &nbsp;AB ≈ ${NUM(HIDE("v:ab", fx(R.AB, dp)))} m, &nbsp;bearing ≈ ${TB(HIDE("v:br", bear))}`] });
      return;
    }
    /* walk */
    const W1 = o => base(Object.assign({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("AB", "A", "B", COL.ink, { sw:2.4 }), LN("AT", "A", "T", COL.soft, { dash:"6 5", sw:1.8 })], arcs:[al],
      dims:[{ key:"dAF", a:"A", b:"F", h:M(vs(d.d1)) }, { key:"dAB", a:"A", b:"B", h:M(vs(d.d2)) }] }, o || {}));
    add("model", "The model", `${cap(c.the)} becomes a line FT standing straight up from F on flat ground. A is due south of F, ${M(vs(d.d1))} away, and the angle of elevation of the top from A is ${d.a1}°. Then ${P1} walks ${M(vs(d.d2))} due east, from A to B.`,
      { dur:1400, view:"fr", sc:W1(), w:[`A due south of F, &nbsp;AF = ${M(vs(d.d1))}, &nbsp;elevation ${d.a1}°`, `then AB = ${M(vs(d.d2))} due east`] });
    if(set.pred) add("guess", "Predict first", "From B, is the angle of elevation of the top bigger or smaller than from A? Choose one.", { live:true, sc:W1() });
    const LA = { key:"L1", p:["A", "F", "T"], ra:"F", ang:"A", angLab:`${d.a1}°`, labs:{ [sk("A", "F")]:LAB(M(vs(d.d1)), COL.adjD), [sk("F", "T")]:LAB(`≈ ${M(hS)}`, COL.ans) }, cols:{ [sk("A", "F")]:COL.adj, [sk("F", "T")]:COL.opp } };
    add("triA", "From A: the height", `Triangle AFT stands upright, with its right angle at F. From A: FT is opposite and AF = ${M(vs(d.d1))} is adjacent, so FT = ${vs(d.d1)} × tan ${d.a1}° ≈ ${HIDE("v:h", hS)} m.`,
      { live:true, keys:R.kH, dur:1500, dyn:"guess", sc:W1({ tris:[TRI("tA", ["A", "F", "T"], "F", { ghost:true })], lift:LA }),
        w:[`tan ${d.a1}° = ${FR("FT", vs(d.d1))}`, { keys:R.kH, res:HIDE("v:c1", calcShow(R.h)) }, `FT ≈ ${NUM(HIDE("v:h", hS))}<span class="un">m</span>`] });
    const G0 = o => W1(Object.assign({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("AB", "A", "B", COL.ink, { sw:2.4 }), LN("BF", "B", "F", COL.unk, { dash:"7 6", sw:2.4 })], arcs:[], tris:[TRI("tG", ["A", "F", "B"], "A")], marks:[MK("A", "F", "B")] }, o || {}));
    add("above", "Turn it: from above", `From above, the ground is a map with north up the page. A is due south of F and the walk from A to B is due east, so the angle FAB is 90°: a right triangle lying on the ground.`,
      { dur:1700, view:"up", sc:G0(), w:["from above: angle FAB = 90° <span class=\"wt\">(north and east)</span>"] });
    const LG = { key:"L2", p:["A", "F", "B"], ra:"A", labs:{ [sk("A", "F")]:LAB(M(vs(d.d1)), COL.ink), [sk("A", "B")]:LAB(M(vs(d.d2)), COL.ink), [sk("B", "F")]:LAB(`≈ ${M(fx(R.BF, 2))}`, COL.ans) }, cols:{ [sk("B", "F")]:COL.ans } };
    add("ground", "Across the ground to F", `Lift out triangle AFB: BF² = AF² + AB² = ${sqS(d.d1)} + ${sqS(d.d2)} = ${R.BF2}, so BF = √${R.BF2} ≈ ${HIDE("v:bf", fx(R.BF, 2))} m. Leave it in the calculator.`,
      { live:true, keys:R.kBF, dur:1500, sc:G0({ tris:[TRI("tG", ["A", "F", "B"], "A", { ghost:true })], marks:[], lift:LG }),
        w:[`BF² = ${sqS(d.d1)} + ${sqS(d.d2)} = ${R.BF2}`, { keys:R.kBF, res:HIDE("v:c2", calcShow(R.BF)) }, `BF ≈ ${NUM(HIDE("v:bf", fx(R.BF, 2)))}<span class="un">m</span>`] });
    const bR = roundAng(R.beta, how), be = ARC("be", "B", "F", "T", "β", { c:COL.ang, fill:"rgba(124,58,237,.12)" });
    const LB = { key:"L3", p:["B", "F", "T"], ra:"F", ang:"B", angLab:"β", labs:{ [sk("F", "T")]:LAB(`≈ ${M(hS)}`, COL.oppD), [sk("B", "F")]:LAB(`≈ ${M(fx(R.BF, 2))}`, COL.adjD) }, cols:{ [sk("B", "F")]:COL.adj, [sk("F", "T")]:COL.opp } };
    const T1 = o => W1(Object.assign({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("AB", "A", "B", COL.ink, { sw:2.4 }), LN("BF", "B", "F", COL.ink, { sw:2.4 }), LN("BT", "B", "T", COL.soft, { dash:"6 5", sw:1.8 })], arcs:[be], tris:[TRI("tB", ["B", "F", "T"], "F", { ghost:true })] }, o || {}));
    add("triB", "From B: the angle", `Back to the side view. Triangle BFT is upright, right angle at F. From B: FT ≈ ${hS} m is opposite and BF is adjacent, so tan β = FT ÷ BF and β = tan⁻¹(FT ÷ BF). With BF in the calculator, press ${keysText(R.kBeta)}: β ≈ ${fx(R.beta, 2)}°, which is ${HIDE("v:be", bR.s)} ${bR.words}.`,
      { live:true, keys:R.kBeta, dur:1600, view:"fr", sc:T1({ lift:Object.assign({}, LB, { angLab:`β ≈ ${HIDE("v:be", bR.s)}` }) }),
        w:[`tan β = ${FR("FT", "BF")}`, { keys:R.kBeta, res:HIDE("v:c3", calcShow(R.beta2)) }, `β ≈ ${NUM(HIDE("v:be", bR.s))}`] });
    const pR = roundAng(R.psi, "deg"), bear = tb(R.bear);
    add("bear", "The bearing of the tower", `At B, face north. F is north-west of B, so turn anticlockwise from north by ψ. The north line at B is parallel to AF, so ψ equals the angle AFB (alternate angles): tan ψ = AB ÷ AF = ${vs(d.d2)} ÷ ${vs(d.d1)}, ψ ≈ ${fx(R.psi, 1)}°. The bearing of F from B is 360° − ψ ≈ ${HIDE("v:br", bear)}.`,
      { live:true, keys:R.kPsi, dur:1700, view:"up", sc:G0({ lines:[LN("AF", "A", "F", COL.ink, { sw:2.4 }), LN("AB", "A", "B", COL.ink, { sw:2.4 }), LN("BF", "B", "F", COL.ink, { sw:2.4 })], tris:[TRI("tG", ["A", "F", "B"], "A", { ghost:true })], marks:[],
        lift:Object.assign({}, LG, { ang:"F", angLab:`ψ ≈ ${pR.s}` }), arcs:[ARC("psi", "B", [0, 1, 0], "F", "ψ", { c:COL.tru, fill:"rgba(124,58,237,.10)", north:true })] }),
        w:[`tan ψ = ${FR(vs(d.d2), vs(d.d1))}`, { keys:R.kPsi, res:HIDE("v:c4", calcShow(R.psi)) }, `bearing of F from B = 360° − ψ ≈ ${TB(HIDE("v:br", bear))}`] });
    add("ans", "The answer", `${cap(c.the)} is about ${HIDE("v:h", fx(R.h, dp))} m tall. From B, the angle of elevation of the top is about ${HIDE("v:be", bR.s)}, and the tower is on a bearing of ${HIDE("v:br", bear)}. Check: B is further from the tower than A, so the angle of elevation from B is smaller than ${d.a1}°.`,
      { dur:1200, view:"fr", sc:T1({ lift:Object.assign({}, LB, { angLab:`β ≈ ${HIDE("v:be", bR.s)}` }) }),
        w:[`FT ≈ ${NUM(HIDE("v:h", fx(R.h, dp)))} m, &nbsp;β ≈ ${NUM(HIDE("v:be", bR.s))}, &nbsp;bearing ≈ ${TB(HIDE("v:br", bear))}`] });
  }

  /* ---------------- predicting ---------------- */
  function predOpts(){
    const q = S.q, R = S.R, k = R.kind;
    if(q.tab === 1){ const T = R.solK === "box" ? ["A", "C", "G", "C"] : R.solK === "pyr" ? ["V", "O", "M", "O"] : ["A", "N", "F", "N"]; return T.slice(0, 3).map(v => ({ v, h:`at ${v}`, ok:v === T[3] })); }
    if(q.tab === 2){
      if(k === "boxD") return uniqOpts(["AG (corner to corner)", "AC (across the floor)", "AB (the length)", "AH (across the side)"], 4, "AG (corner to corner)");
      if(k === "pyrH") return [{ v:"VA", h:"the sloping edge VA", ok:true }, { v:"VO", h:"the height VO", ok:false }, { v:"same", h:"they are the same", ok:false }];
      if(k === "pyrE") return [{ v:"VM", h:"the slant height VM", ok:false }, { v:"VB", h:"the sloping edge VB", ok:true }, { v:"same", h:"they are the same", ok:false }];
      return [{ v:"AC", h:"AC, up the front", ok:false }, { v:"AF", h:"AF, across the roof", ok:true }, { v:"same", h:"they are the same", ok:false }];
    }
    if(q.tab === 3){
      const th = k === "boxA" ? R.th : k === "pyrA" ? R.thE : k === "pyrF" ? R.thF : R.thR, r = Math.round(th / 10) * 10;
      const cands = [r, r - 20, r + 20, r - 40, r + 40, r + 30, r - 30].filter(v => v >= 10 && v <= 80);
      return uniqOpts(cands.map(v => `${v}°`), 4, `${r}°`, "about ");
    }
    if(k === "se"){ const closer = R.d.a2 > R.d.a1 ? "B" : "A"; return [{ v:"A", h:`${R.P1[0]}, at A`, ok:closer === "A" }, { v:"B", h:`${R.P2[0]}, at B`, ok:closer === "B" }]; }
    return [{ v:"big", h:"bigger", ok:false }, { v:"small", h:"smaller", ok:true }, { v:"same", h:"the same", ok:false }];
  }
  function uniqOpts(list, n, right, pre){
    const seen = new Set(), out = [];
    list.forEach(v => { if(out.length < n && !seen.has(v)){ seen.add(v); out.push(v); } });
    let seed = 0; for(const ch of qSig(S.q)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    for(let i = out.length - 1; i > 0; i--){ seed = (seed * 1103515245 + 12345) >>> 0; const j = seed % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    return out.map(v => ({ v, h:(pre || "") + v, ok:v === right }));
  }
  function tipOf(s){
    const v = S.vote;
    if(!S.set.pred || v == null || !s.dyn || IDX.guess == null || ST.indexOf(s) < IDX.guess) return s.tip;
    const o = predOpts().find(x => x.v === v), right = o && o.ok;
    const say = right ? ` We chose ${o.h}: right.` : o ? ` We chose ${o.h}${wrongWhy(o.v)}.` : "";
    return s.tip + say;
  }

  function wrongWhy(v){
    const q = S.q, R = S.R, k = R.kind;
    if(q.tab === 1) return ", but the right angle is where the upright line meets the floor";
    if(q.tab === 2){
      if(k === "boxD") return ", but AG is the hypotenuse of triangle ACG, so it is longer than AC, and AC is longer than AB";
      if(k === "pyrH") return v === "VO" ? ", but VA is the hypotenuse of triangle VOA, so it is the longest side" : ", but VA is a hypotenuse and VO is not";
      if(k === "pyrE") return ", but VB is the hypotenuse of triangle VMB, so it is longer than VM";
      return ", but AF is the hypotenuse of triangle ACF, so it is longer than AC";
    }
    if(q.tab === 3) return ", but compare the opposite and adjacent sides: tan θ is their ratio";
    if(k === "se") return ", but the bigger angle of elevation belongs to the point closer to the tower";
    return ", but B is further from the tower than A, so the tower looks lower from B";
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l5-4h11v10l-5 4H4z"/><path d="M4 9h11v10M15 9l5-4"/><path d="M4 19l11-10" stroke-width="2.4"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l5-4h11v10l-5 4H4z"/><path d="M4 19l16-14" stroke-width="2.4"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M3 20L19 6" stroke-width="2.4"/><path d="M10 20a7 7 0 0 0-1.6-4.4"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v15"/><path d="M3 21l11-3 7 2"/><path d="M3 21L14 3" stroke-dasharray="2 2"/></svg>`
  };
  const TAG = { 1:"Find the triangle", 2:"Two steps", 3:"Angles in 3D", 4:"Towers and bearings" };
  function cardParts(){
    const q = S.q, R = S.R, c = R.c, d = R.d, U = R.U, dp = DP(), k = R.kind;
    if(q.tab === 1){
      const what = R.solK === "box" ? `${cap(c.nm)} is ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall.` : R.solK === "pyr" ? `${cap(c.nm)} has a square base ${U(vs(d.s))} wide and is ${U(vs(d.h))} tall.`
        : `${cap(c.nm)} is ${U(vs(d.w))} wide across the front, ${U(vs(d.h))} tall and ${U(vs(d.L))} long.`;
      return { t:"Find the triangle", s:R.solK === "box" ? "A box" : R.solK === "pyr" ? "A square pyramid" : "A triangular prism", slot:`${what} Where are the right triangles inside it?`, word:true,
        note:"Look for a line standing straight up meeting a line on the floor." };
    }
    if(q.tab === 2){
      const slot = k === "boxD" ? `${cap(c.nm)} is ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall. How long is the longest straight line that fits inside it, from one corner to the opposite corner?`
        : k === "pyrH" ? `${cap(c.nm)} has a square base ${U(vs(d.s))} wide, and each sloping edge is ${U(vs(d.e))} long. How tall is it?`
        : k === "pyrE" ? `${cap(c.nm)} has a square base ${U(vs(d.s))} wide and is ${U(vs(d.h))} tall. How long is each sloping edge?`
        : `${cap(c.nm)} is ${U(vs(d.w))} wide across the front, ${U(vs(d.h))} tall and ${U(vs(d.L))} long. How long is a line across the sloping roof, from a bottom front corner to the far end of the ridge?`;
      return { t:"Two steps", s:{ boxD:"A box, corner to corner", pyrH:"The height of a pyramid", pyrE:"A pyramid's sloping edge", tentD:"Across a tent's roof" }[k], slot, word:true, note:`Give the length ${dpWords(dp)}.` };
    }
    if(q.tab === 3){
      const slot = k === "boxA" ? `${cap(c.nm)} is ${U(vs(d.l))} long, ${U(vs(d.w))} wide and ${U(vs(d.h))} tall. What angle does the line from a bottom corner to the opposite top corner make with the floor?`
        : k === "pyrA" ? `${cap(c.nm)} has a square base ${U(vs(d.s))} wide and is ${U(vs(d.h))} tall. What angle does a sloping edge make with the base?`
        : k === "pyrF" ? `${cap(c.nm)} has a square base ${U(vs(d.s))} wide and is ${U(vs(d.h))} tall. At what angle does each face slope to the base?`
        : `${cap(c.nm)} is ${U(vs(d.w))} wide across the front and ${U(vs(d.h))} tall. At what angle does the roof slope up from the floor?`;
      return { t:"Angles in 3D", s:{ boxA:"A diagonal and the floor", pyrA:"An edge and the base", pyrF:"A face and the base", tentA:"A roof and the floor" }[k], slot, word:true, note:`Give the angle ${roundAng(1, ROUNDA()).words}.` };
    }
    const P1 = R.P1[0], P2 = R.P2[0];
    const slot = k === "se" ? `${P1} stands ${vs(d.d1)} m due south of the foot of ${c.nm} and sees the top at an angle of elevation of ${d.a1}°. ${P2} stands due ${d.dir > 0 ? "east" : "west"} of its foot and sees the top at ${d.a2}°. How tall is it, how far apart are ${P1} and ${P2}, and what is the bearing of ${P2} from ${P1}?`
      : `${P1} stands ${vs(d.d1)} m due south of the foot of ${c.nm} and sees the top at an angle of elevation of ${d.a1}°. ${cap(R.P1[1])} then walks ${vs(d.d2)} m due east. From there, what is the angle of elevation of the top, and what is the bearing of the tower?`;
    return { t:"Towers and bearings", s:k === "se" ? "South and east of a tower" : "A walk east from due south", slot, word:true, note:`Give lengths ${dpWords(dp)}, angles of elevation ${roundAng(1, ROUNDA()).words} and bearings to the nearest degree.` };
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
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and
     old ones fade out, so Back plays every move in reverse. The solid is drawn with the current camera (one of
     three fixed views, or the smooth turn between two of them), so a turn and a step can play together.
     Colours: the right triangle green, the unknown pink, what lies on the floor teal, angles purple; once named
     from an angle, opposite orange and adjacent blue.
     ===================================================================== */
  const G = { W:800, H:500, u:16, lv:null, picks:[], firstLift:999 };
  const COL = { opp:"#ea580c", oppD:"#c2410c", adj:"#2563eb", adjD:"#1d4ed8", tan:"#16a34a", tanD:"#15803d", hyp:"#0f172a", ang:"#7c3aed", unk:"#db2777",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", line:"#334155", flr:"#0e7490", mis:"#dc2626" };
  const RCOL = { hyp:COL.hyp, opp:COL.opp, adj:COL.adj }, RLAB = { hyp:COL.hyp, opp:COL.oppD, adj:COL.adjD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 50, H / 26), 11, 23) * fz;
    G.wide = W >= 640 && W / H > 1.05;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [o]…[/] orange, [b] blue, [g] green, [p] purple, [e] pink, [m] muted, [k] ink, [a] answer ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { o:COL.oppD, b:COL.adjD, g:COL.tanD, p:COL.ang, e:COL.unk, m:COL.muted, k:COL.ink, a:COL.ans };
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && /^\[[obgpemka]\]/.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const visLen = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).replace(/\[[obgpemka/]\]/g, "").length;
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
      let main = String(s).replace(/\^\{[^}]*\}/g, "").replace(/\[[obgpemka/]\]/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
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
  Object.assign(COL, { nav:"#1e3a8a", tru:"#7c3aed", cmp:"#0e7490", shr:"#16a34a", ax:"#cbd5e1", gridL:"#dbeafe" });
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
  const plainName = s => String(s || "").replace(/^(the|a|an|its)\s+/i, "");

  /* ---------------- where things go: the solid's box, and (once a triangle has been lifted) the flat box ---------------- */
  function boxesFor(k){
    const u = G.u, res = resFor(k), vs0 = $("viewSw"), vh = vs0 && vs0.offsetHeight ? vs0.offsetHeight + 14 : 50;
    const top = u * .7 + res.top, bot = vh, L = u * .7, Rr = u * .7;
    const full = { x:L, y:top, w:Math.max(80, G.W - L - Rr), h:Math.max(80, G.H - top - bot) };
    if(k < G.firstLift) return { sb:full, fb:null };
    if(G.wide){ const w1 = full.w * .56; return { sb:{ x:full.x, y:full.y, w:w1 - u * .4, h:full.h }, fb:{ x:full.x + w1 + u * .4, y:full.y, w:full.w - w1 - u * .4, h:full.h } }; }
    const h1 = full.h * .55; return { sb:{ x:full.x, y:full.y, w:full.w, h:h1 - u * .3 }, fb:{ x:full.x, y:full.y + h1 + u * .3, w:full.w, h:full.h - h1 - u * .3 } };
  }
  /* how far the solid reaches from its centre in any of the views and the turns between them, so its size never changes */
  function extOf(sol){
    if(sol._ext) return sol._ext;
    const pts = Object.keys(sol.P).filter(n => sol.kind !== "tower" || /^(A|B|F|T|g\d)$/.test(n)).map(n => sol.P[n]);
    let hw = 1e-6, hh = 1e-6;
    const pairs = [["fr", "fl"], ["fr", "up"], ["fl", "up"]];
    pairs.forEach(([a, b]) => { for(let i = 0; i <= 12; i++){ const cm = camOf(lerpView(VIEWS[a], VIEWS[b], i / 12));
      pts.forEach(p => { const d = V3.sub(p, sol.ctr); hw = Math.max(hw, Math.abs(V3.dot(d, cm.r))); hh = Math.max(hh, Math.abs(V3.dot(d, cm.up))); }); } });
    return (sol._ext = { hw, hh });
  }
  function extNow(sol, cm){
    let hw = 1e-6, hh = 1e-6;
    ["A", "B", "F", "T", "g1", "g2", "g3", "g4"].forEach(n => { const d = V3.sub(sol.P[n], sol.ctr); hw = Math.max(hw, Math.abs(V3.dot(d, cm.r))); hh = Math.max(hh, Math.abs(V3.dot(d, cm.up))); });
    return { hw, hh };
  }
  function projFor(sol, cv, box){
    const u = G.u, cm = camOf(cv), e = sol.kind === "tower" ? extNow(sol, cm) : extOf(sol), mx = u * 2.3, my = u * 1.7;
    const s = Math.max(.01, Math.min((box.w - 2 * mx) / (2 * e.hw), (box.h - 2 * my) / (2 * e.hh)));
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const P = v => { const d = V3.sub(v, sol.ctr); return [cx + s * V3.dot(d, cm.r), cy - s * V3.dot(d, cm.up)]; };
    return { cm, s, cx, cy, P, c2:[cx, cy] };
  }
  const fvOf = (fn, cm) => clamp((V3.dot(fn, cm.c) + .015) * 9, 0, 1);
  /* the colour of a face lit from the top left */
  const LIGHT = nrm3([-.45, -.6, .75]);
  function shade(hex, fn, a){
    const k = .74 + .26 * Math.max(0, V3.dot(fn, LIGHT)), n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return `rgba(${r},${g},${b},${a == null ? 1 : a})`;
  }
  const ptsStr = a => a.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
  const flat2 = a => a.reduce((o, p) => (o.push(p[0], p[1]), o), []);

  /* ---------------- the real objects (on the first step only) ---------------- */
  function decorSVG(R, pj){
    const sol = R.sol, P = sol.P, look = R.c.look, cm = pj.cm, u = G.u;
    const face = (fi, fill, st) => { const f = sol.faces[fi], fv = fvOf(sol.fn[fi], cm); if(fv < .02) return "";
      return `<polygon points="${ptsStr(f.map(n => pj.P(P[n])))}" fill="${fill}" stroke="${st || "rgba(15,23,42,.55)"}" stroke-width="1.6" stroke-linejoin="round" opacity="${fv.toFixed(3)}"/>`; };
    const line3 = (a, b, c, w, o) => { const p = pj.P(a), q = pj.P(b); return `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c}" stroke-width="${w || 1.4}" stroke-linecap="round" opacity="${o == null ? 1 : o}"/>`; };
    const poly3 = (arr, fill, st, o) => `<polygon points="${ptsStr(arr.map(pj.P))}" fill="${fill}" stroke="${st || "none"}" stroke-width="1.3" stroke-linejoin="round" opacity="${o == null ? 1 : o}"/>`;
    const L3 = (a, b, t) => lerp3(a, b, t);
    const vis = fi => fvOf(sol.fn[fi], cm);
    let h = "";
    if(sol.kind === "box"){
      const { l, w, h:H } = R.d;
      if(look === "carton"){
        [0, 1, 2, 3, 4, 5].forEach(fi => { h += face(fi, shade("#d9b07c", sol.fn[fi])); });
        /* the lid's rim */
        const z = H * .8;
        [[2, [0, 0], [l, 0]], [3, [l, 0], [l, w]], [4, [l, w], [0, w]], [5, [0, w], [0, 0]]].forEach(([fi, a, b]) => { const o = vis(fi); if(o < .05) return;
          h += poly3([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], H], [a[0], a[1], H]], shade("#c4935a", sol.fn[fi]), "rgba(15,23,42,.45)", o); });
        if(vis(1) > .05) h += poly3([[0, 0, H], [l, 0, H], [l, w, H], [0, w, H]], shade("#cf9f66", sol.fn[1]), "rgba(15,23,42,.5)", vis(1));
        if(vis(2) > .05) h += poly3([[l * .34, 0, H * .22], [l * .66, 0, H * .22], [l * .66, 0, H * .56], [l * .34, 0, H * .56]], "rgba(255,255,255,.85)", "rgba(15,23,42,.35)", vis(2));
      } else if(look === "tank"){
        [0, 1, 2, 3, 4, 5].forEach(fi => { h += face(fi, "rgba(186,230,253,.28)", "rgba(14,116,144,.55)"); });
        const z = H * .8, W3 = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0], [0, 0, z], [l, 0, z], [l, w, z], [0, w, z]];
        [[0, 1, 5, 4, 2], [1, 2, 6, 5, 3], [2, 3, 7, 6, 4], [3, 0, 4, 7, 5]].forEach(([a, b, c, d, fi]) => { const o = vis(fi); if(o > .05) h += poly3([W3[a], W3[b], W3[c], W3[d]], "rgba(56,189,248,.30)", "none", o); });
        h += poly3([W3[4], W3[5], W3[6], W3[7]], "rgba(125,211,252,.42)", "rgba(14,116,144,.4)");
        h += poly3([[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]], "rgba(234,179,8,.25)", "none");
        /* a fish and a weed, drawn on the page */
        const c = pj.P([l * .46, w * .45, z * .5]), fs = u * .9;
        h += `<g transform="translate(${f1(c[0])} ${f1(c[1])})"><path d="M${f1(-fs)} 0 Q0 ${f1(-fs * .7)} ${f1(fs)} 0 Q0 ${f1(fs * .7)} ${f1(-fs)} 0Z" fill="#f97316"/><path d="M${f1(-fs)} 0 L${f1(-fs * 1.6)} ${f1(-fs * .5)} L${f1(-fs * 1.6)} ${f1(fs * .5)}Z" fill="#fb923c"/><circle cx="${f1(fs * .5)}" cy="${f1(-fs * .1)}" r="${f1(fs * .12)}" fill="#0f172a"/></g>`;
        const wb = pj.P([l * .8, w * .6, 0]), wt = pj.P([l * .8, w * .6, z * .7]);
        h += `<path d="M${f1(wb[0])} ${f1(wb[1])} Q${f1(wb[0] + u)} ${f1((wb[1] + wt[1]) / 2)} ${f1(wt[0])} ${f1(wt[1])}" stroke="#16a34a" stroke-width="2.4" fill="none"/>`;
      } else {
        [0, 1, 2, 3, 4, 5].forEach(fi => { h += face(fi, shade("#d8a467", sol.fn[fi])); });
        /* slats: two lines across each visible face */
        const F = [[2, P.A, P.E, P.B, P.F], [3, P.B, P.F, P.C, P.G], [4, P.C, P.G, P.D, P.H], [5, P.D, P.H, P.A, P.E], [1, P.E, P.H, P.F, P.G]];
        F.forEach(([fi, a, b, c, d]) => { const o = vis(fi); if(o < .05) return; [1 / 3, 2 / 3].forEach(t => { h += line3(L3(a, b, t), L3(c, d, t), "rgba(120,53,15,.75)", 1.8, o); }); });
      }
    } else if(sol.kind === "pyr"){
      const { s } = R.d, hg = R.hgt;
      if(look === "glass"){
        [1, 2, 3, 4].forEach(fi => { h += face(fi, "rgba(125,211,252,.34)", "rgba(30,58,138,.7)"); });
        [[1, "A", "B"], [2, "B", "C"], [3, "C", "D"], [4, "D", "A"]].forEach(([fi, a, b]) => { const o = vis(fi); if(o < .05) return;
          [1 / 3, 2 / 3].forEach(t => { h += line3(L3(P[a], P.V, t), L3(P[b], P.V, t), "rgba(30,58,138,.6)", 1.4, o); });
          h += line3(L3(P[a], P[b], .5), P.V, "rgba(30,58,138,.6)", 1.4, o); });
        const g = s * .3; h += poly3([[-g, -g, 0], [s + g, -g, 0], [s + g, s + g, 0], [-g, s + g, 0]], "rgba(203,213,225,.35)", "none");
      } else {
        [1, 2, 3, 4].forEach(fi => { h += face(fi, shade("#fb923c", sol.fn[fi])); });
        if(vis(1) > .05) h += poly3([L3(P.A, P.B, .38), L3(P.A, P.B, .62), L3(L3(P.A, P.B, .5), P.V, .5)], "rgba(124,45,18,.75)", "none", vis(1));
        h += line3(P.V, V3.add(P.V, [0, 0, hg * .08]), "#7c2d12", 2.4);
      }
    } else if(sol.kind === "tent"){
      const { w, h:H, L } = R.d;
      if(look === "tent"){
        [0, 1, 3, 4].forEach(fi => { h += face(fi, shade("#4ade80", sol.fn[fi])); });
        if(vis(0) > .05){ h += poly3([L3(P.A, P.B, .3), L3(P.A, P.B, .7), L3(P.M, P.C, .62)], "rgba(20,83,45,.72)", "none", vis(0)); h += line3(P.M, L3(P.M, P.C, .62), "#14532d", 1.6, vis(0)); }
        [[P.A, [-w * .18, -L * .05, 0]], [P.B, [w * .18, -L * .05, 0]], [P.D, [-w * .18, L * .05, 0]], [P.E, [w * .18, L * .05, 0]]].forEach(([p, o]) => { h += line3(L3(p, P.C, .5), V3.add(p, o), "rgba(15,23,42,.45)", 1.1); });
      } else {
        [3, 4].forEach(fi => { h += face(fi, shade("#8a5a3b", sol.fn[fi])); });
        [3, 4].forEach(fi => { const o = vis(fi); if(o < .05) return; const a = fi === 3 ? P.A : P.B, d = fi === 3 ? P.D : P.E;
          [.25, .5, .75].forEach(t => { h += line3(L3(a, P.C, t), L3(d, P.F, t), "rgba(67,20,7,.55)", 1.3, o); }); });
        [0, 1].forEach(fi => { h += face(fi, shade("#e9c89b", sol.fn[fi])); });
        if(vis(0) > .05){
          const o = vis(0), dw = w * .14;
          h += poly3([V3.add(P.M, [-dw, 0, 0]), V3.add(P.M, [dw, 0, 0]), V3.add(P.M, [dw, 0, H * .4]), V3.add(P.M, [-dw, 0, H * .4])], "rgba(120,53,15,.85)", "none", o);
          const wc = V3.add(P.M, [0, 0, H * .62]), wp = pj.P(wc), rr = Math.max(3, pj.s * w * .07);
          h += `<circle cx="${f1(wp[0])}" cy="${f1(wp[1])}" r="${f1(rr)}" fill="rgba(186,230,253,.9)" stroke="rgba(120,53,15,.85)" stroke-width="2" opacity="${o.toFixed(3)}"/>`;
        }
      }
    } else {
      /* a tower: drawn on the page, upright between its foot and its top */
      const F = pj.P(P.F), T = pj.P(P.T), len = dist(F, T);
      const g = sol.P; h += `<polygon points="${ptsStr(["g1", "g2", "g3", "g4"].map(n => pj.P(g[n])))}" fill="rgba(134,239,172,.38)" stroke="none"/>`;
      if(len > 4){
        const ux = (T[0] - F[0]) / len, uy = (T[1] - F[1]) / len, nx = -uy, ny = ux, wb = Math.max(u * .9, len * .085);
        const at = (t, w) => [F[0] + ux * len * t + nx * w, F[1] + uy * len * t + ny * w];
        if(look === "light"){
          const wt = wb * .62;
          for(let i = 0; i < 5; i++){ const t0 = i * .17, t1 = (i + 1) * .17, w0 = lerp(wb, wt, t0 / .85), w1 = lerp(wb, wt, t1 / .85);
            h += `<polygon points="${ptsStr([at(t0, -w0), at(t0, w0), at(t1, w1), at(t1, -w1)])}" fill="${i % 2 ? "#ffffff" : "#dc2626"}" stroke="rgba(15,23,42,.5)" stroke-width="1"/>`; }
          h += `<polygon points="${ptsStr([at(.85, -wt * 1.1), at(.85, wt * 1.1), at(.94, wt * .8), at(.94, -wt * .8)])}" fill="#fde68a" stroke="#0f172a" stroke-width="1.2"/>`;
          h += `<polygon points="${ptsStr([at(.94, -wt * .9), at(.94, wt * .9), at(1, 0)])}" fill="#1e293b"/>`;
        } else {
          const wt = wb * .18, A = t => at(t, -lerp(wb, wt, t)), B = t => at(t, lerp(wb, wt, t));
          let d = `M${ptsStr([A(0)])} L${ptsStr([A(1)])} M${ptsStr([B(0)])} L${ptsStr([B(1)])}`;
          for(let i = 0; i < 8; i++){ const t0 = i / 8, t1 = (i + 1) / 8; d += ` M${ptsStr([A(t0)])} L${ptsStr([B(t1)])} M${ptsStr([B(t0)])} L${ptsStr([A(t1)])}`; }
          h += `<path d="${d.replace(/,/g, " ")}" stroke="#475569" stroke-width="1.5" fill="none"/>`;
          h += `<circle cx="${f1(T[0])}" cy="${f1(T[1])}" r="${f1(u * .32)}" fill="#ef4444"/>`;
        }
      }
    }
    return h;
  }
  /* a person standing on the ground, drawn on the page (seen from above, just a dot) */
  function figSp(key, p, cm, col, op){ return { t:"fig", k:key, x:p[0], y:p[1], hgt:G.u * 2.1 * Math.cos(cm.el * D2R), c:col || "#334155", o:op == null ? 1 : op, z:2 }; }

  /* ---------------- a triangle in the solid, lifted out and laid flat ---------------- */
  function flatGeom(spec, pj, fb, k){
    const R = S.R, P = R.sol.P, [a, b, c] = spec.p, ra = spec.ra, oth = spec.p.filter(n => n !== ra), u = G.u;
    const allFlat = Math.abs(P[a][2] - P[b][2]) < 1e-9 && Math.abs(P[a][2] - P[c][2]) < 1e-9;
    let F2 = {};
    if(allFlat){ spec.p.forEach(n => { F2[n] = [P[n][0], P[n][1]]; }); }
    else {
      const d0 = V3.sub(P[oth[0]], P[ra]), d1 = V3.sub(P[oth[1]], P[ra]);
      const vi = Math.abs(d0[2]) >= Math.abs(d1[2]) ? 0 : 1, vN = oth[vi], hN = oth[1 - vi];
      const Lv = V3.len(vi ? d1 : d0), Lh = V3.len(vi ? d0 : d1);
      /* which way the flat leg runs: the way it runs in the picture (seen from the step's own view, so a turn doesn't flip it) */
      const cm0 = camOf(VIEWS[stepView(k)]), dx = V3.dot(V3.sub(P[hN], P[ra]), cm0.r), sx = dx < -1e-6 ? -1 : 1;
      F2[ra] = [0, 0]; F2[hN] = [sx * Lh, 0]; F2[vN] = [0, Lv];
    }
    /* room for the words round it */
    const fs = u * .95, lw = n => { const t = spec.labs && spec.labs[n]; return t ? txW(t[0], fs, t[2] || "mt") : txW("00 cm", fs, "mt"); };
    const pts = spec.p.map(n => F2[n]), cen = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
    let mL = u * 1.6, mR = u * 1.6;
    [[a, b], [b, c], [a, c]].forEach(([p, q]) => { const m = [(F2[p][0] + F2[q][0]) / 2, (F2[p][1] + F2[q][1]) / 2], w = lw(sk(p, q)) + u * 1.2;
      if(Math.abs(F2[p][0] - F2[q][0]) < 1e-9){ if(m[0] <= cen[0]) mL = Math.max(mL, w); else mR = Math.max(mR, w); }
      else if(Math.abs(F2[p][1] - F2[q][1]) > 1e-9){ if(m[0] <= cen[0]) mL = Math.max(mL, w * .75); else mR = Math.max(mR, w * .75); } });
    const box = { x:fb.x + mL, y:fb.y + u * 3.4, w:Math.max(30, fb.w - mL - mR), h:Math.max(30, fb.h - u * 3.4 - u * 2.6) };
    const ft = fitTo(pts, box), out = {};
    spec.p.forEach(n => { out[n] = ft.P(F2[n]); });
    return out;
  }
  function liftSp(sp, spec, pj, fb, k, pose, op){
    const u = G.u, K = spec.key, R = S.R, P = R.sol.P, cols = spec.cols || {}, p = spec.p;
    const inP = {}; p.forEach(n => { inP[n] = pj.P(P[n]); });
    const flP = fb ? flatGeom(spec, pj, fb, k) : inP, at = {};
    p.forEach(n => { at[n] = [lerp(inP[n][0], flP[n][0], pose), lerp(inP[n][1], flP[n][1], pose)]; });
    const A = at[p[0]], B = at[p[1]], C = at[p[2]], cen = cenOf(A, B, C), lab = op * seg(pose, .55, 1), mk = op * seg(pose, .45, 1);
    sp.push({ t:"poly", k:K + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:"rgba(22,163,74,.14)", o:op, z:1 });
    [[p[0], p[1]], [p[1], p[2]], [p[0], p[2]]].forEach(([m, n]) => {
      sp.push({ t:"ln", k:K + ":" + sk(m, n), x1:at[m][0], y1:at[m][1], x2:at[n][0], y2:at[n][1], c:cols[sk(m, n)] || COL.tan, sw:3.6, o:op, z:1 });
      const L = spec.labs && spec.labs[sk(m, n)];
      if(L){
        const fs = u * .95, l2 = (t) => [lerp(at[m][0], at[n][0], t), lerp(at[m][1], at[n][1], t)];
        const alts = [[.1, .7], [.3, .9], [0, .55], [.45, 1]].map(([a0, b0]) => outPos(l2(a0), l2(b0), cen, u * .62, fs)).concat([outPos(at[m], at[n], cen, u * 1.7, fs)]);
        sp.push(outLab(K + ":l" + sk(m, n), at[m], at[n], cen, L[0], { c:L[1], cls:L[2] || "mt", fs, o:lab, pri:3, alts }));
      }
    });
    const o2 = p.filter(n => n !== spec.ra);
    sp.push(raSp(K + ":ra", at[spec.ra], at[o2[0]], at[o2[1]], mk));
    if(spec.ang){ const q = p.filter(n => n !== spec.ang); arcSp(sp, K + ":an", at[spec.ang], at[q[0]], at[q[1]], { lab:spec.angLab || "θ", c:COL.ang, fill:"rgba(124,58,237,.12)", o:mk, r:u * 1.5 }); }
    p.forEach(n => ptLab(sp, K + ":v" + n, at[n], n, "", sub2(at[n], cen), lab));
    /* the words and marks on a lifted triangle wait until it has landed, and go first when it flies back */
    sp.forEach(s => { if(s.k.startsWith(K + ":") && !/:(f|[A-Z]{2})$/.test(s.k)) s.late = true; });
  }

  /* ---------------- the scene for step k, seen with camera cv ---------------- */
  const stepView = k => { let v = "fr"; for(let i = 0; i <= k && i < ST.length; i++) if(ST[i].view) v = ST[i].view; return v; };
  function viewAt(k){
    let v = "fr";
    for(let i = 0; i <= k && i < ST.length; i++){ if(ST[i].view) v = ST[i].view; if(S.vOver && S.vOver.k === i) v = S.vOver.v; }
    return v;
  }
  function liveLift(){
    const L = S.live; if(!L || !L.res || !L.res.right) return null;
    const R = S.R, P = R.sol.P, [a, b, c] = L.res.tri, ra = L.res.ra, labs = {};
    [[a, b], [b, c], [a, c]].forEach(([m, n]) => { labs[sk(m, n)] = LAB(lenLab(V3.sub(P[m], P[n])), COL.ink); });
    return { key:"LP", p:[a, b, c], ra, labs };
  }
  function lenLab(v){
    const d2 = Math.round(V3.dot(v, v) * 1e6) / 1e6, r = Math.sqrt(d2), u = S.R.u;
    return isInt(r) ? `${Math.round(r)} ${u}` : `≈ ${fx(r, 1)} ${u}`;
  }
  function sceneSp(k, cv){
    const st = ST[k], R = S.R, sol = R.sol, P = sol.P, u = G.u, sp = [];
    if(!st) return sp;
    const sc = st.sc || {}, bx = boxesFor(k), pj = projFor(sol, cv, bx.sb), cm = pj.cm, c2 = pj.c2;
    G.pj = pj; G.boxes = bx;
    const showObj = !!sc.obj, wire = sc.wire !== 0, letters = sc.letters !== 0;
    const hid = S.set.hid ? .6 : 0;
    /* the real object */
    if(R.c.look && !R.own) sp.push({ t:"raw", k:"obj", svg:decorSVG(R, pj), o:showObj ? 1 : 0, z:0 });
    else if(R.own && showObj) sp.push({ t:"raw", k:"obj", svg:decorSVG(R, pj), o:1, z:0 });
    if(sol.kind !== "tower"){
      /* the floor, tinted */
      const fl = sol.kind === "tent" ? 2 : 0;
      sp.push({ t:"pg", k:"floor", pts:flat2(sol.faces[fl].map(n => pj.P(P[n]))), fill:"rgba(14,116,144,.08)", st:"none", o:wire ? 1 : 0, z:0 });
      /* the edges: solid where we can see them, dashed behind */
      sol.edges.forEach(e => {
        const vis = Math.max(...e.f.map(fi => fvOf(sol.fn[fi], cm))), p = pj.P(P[e.a]), q = pj.P(P[e.b]);
        sp.push({ t:"ln", k:"e" + e.key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.line, sw:2.3, o:wire ? vis : 0, z:0 });
        sp.push({ t:"ln", k:"h" + e.key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.soft, sw:1.6, dash:"6 5", o:wire ? (1 - vis) * hid : 0, z:0 });
      });
    } else {
      sp.push({ t:"pg", k:"ground", pts:flat2(["g1", "g2", "g3", "g4"].map(n => pj.P(P[n]))), fill:"rgba(134,239,172,.26)", st:"#86efac", sw:1.4, o:showObj ? 0 : 1, z:0 });
      const F = pj.P(P.F), T = pj.P(P.T);
      sp.push({ t:"ln", k:"FT", x1:F[0], y1:F[1], x2:T[0], y2:T[1], c:COL.ink, sw:4, o:wire && !showObj ? 1 : 0, z:1 });
    }
    /* lines, triangles, marks and angles in the solid */
    const P2 = n => Array.isArray(n) ? pj.P(n) : pj.P(P[n]);
    (sc.lines || []).forEach(l => { const p = P2(l.a), q = P2(l.b); sp.push({ t:"ln", k:"l" + l.key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:l.c || COL.ink, sw:l.sw || 3, dash:l.dash, o:l.o == null ? 1 : l.o, z:1 }); });
    (sc.tris || []).forEach(t => {
      const g = t.ghost ? .32 : 1, cols = t.cols || {}, [a, b, c] = t.p, A = P2(a), B = P2(b), C = P2(c);
      sp.push({ t:"poly", k:"t" + t.key + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:t.fill || "rgba(22,163,74,.15)", o:g, z:1 });
      [[a, b], [b, c], [a, c]].forEach(([m, n]) => { const p = P2(m), q = P2(n); sp.push({ t:"ln", k:"t" + t.key + ":" + sk(m, n), x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:cols[sk(m, n)] || COL.tan, sw:t.ghost ? 2.6 : 3.6, o:g, z:1 }); });
      if(t.ra) { const o2 = t.p.filter(n => n !== t.ra); sp.push(ra3("t" + t.key + ":ra", t.ra, o2[0], o2[1], pj, g)); }
    });
    (sc.marks || []).forEach(m => sp.push(ra3(m.key, m.v, m.a, m.b, pj, 1)));
    (sc.arcs || []).forEach(a => arc3(sp, a, pj));
    /* the towers: north lines, people */
    if(sol.kind === "tower"){
      const gs = Math.max(...["g1", "g2", "g3", "g4"].map(n => V3.len(V3.sub(P[n], P.F)))), nl = gs * .2;
      (sc.north || []).forEach(n => { const p = pj.P(P[n]), q = pj.P(V3.add(P[n], [0, nl, 0]));
        sp.push({ t:"arw", k:"n" + n, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.nav, o:showObj ? 0 : 1, z:1 });
        const d = norm(sub2(q, p)); sp.push(txS("n" + n + "N", q[0] + d[0] * u * .8, q[1] + d[1] * u * .8 + u * .3, "N", { cls:"ui", fs:u * .86, c:COL.nav, o:showObj ? 0 : 1, pri:2, drop:true })); });
      const people = [["A", R.P1[0]], ["B", R.P2[0]]];
      people.forEach(([n, nm]) => { sp.push(figSp("f" + n, pj.P(P[n]), cm, n === "A" ? "#be185d" : "#1d4ed8", 1)); });
      if(showObj) people.forEach(([n, nm]) => { const p = pj.P(P[n]); sp.push(txS("on" + n, p[0], p[1] + u * 1.3, nm, { cls:"ui", fs:u * .86, c:COL.muted, pri:3, alts:[{ x:p[0], y:p[1] - u * 2.9 }] })); });
    }
    /* the lengths we know */
    (sc.dims || []).forEach(d => {
      let a = d.a, b = d.b;
      if(d.cand){
        const cmT = camOf(VIEWS[viewAt(k)]), edge = (p, q) => sol.edges.find(e => e.key === sk(p, q));
        const sil = c => { const e = edge(c[0], c[1]); if(!e || e.f.length < 2) return false; const f = e.f.map(fi => fvOf(sol.fn[fi], cmT) > .5); return f[0] !== f[1]; };
        const good = d.cand.find(sil) || d.cand[0]; a = good[0]; b = good[1];
      }
      const pa = P2(a), pb = P2(b), seen = clamp((dist(pa, pb) - u * 1.1) / (u * 1.4), 0, 1);
      sp.push(sideLab("d" + d.key, pa, pb, c2, d.h, d.c || COL.ink, { upright:true, fs:u * .92, pri:4, o:showObj ? 0 : seen }));
    });
    /* the corners' letters */
    if(sol.kind !== "tower"){
      sol.corners.forEach(n => {
        const p = pj.P(P[n]), hidC = sol.vf[n] && sol.vf[n].every(fi => fvOf(sol.fn[fi], cm) < .5);
        ptLab(sp, "c" + n, p, n, "", awayOf(p, c2, [.6, -1]), letters && wire ? (hidC ? .62 : 1) : 0);
      });
    } else {
      ["F", "T"].forEach(n => { const p = pj.P(P[n]); sp.push(dotS("p" + n, p, { r:u * .22, o:letters && !showObj ? 1 : 0 })); ptLab(sp, "c" + n, p, n, "", n === "T" ? [0, -1] : sub2(p, c2), letters && !showObj ? 1 : 0); });
      [["A", R.P1[0]], ["B", R.P2[0]]].forEach(([n, nm]) => { const p = pj.P(P[n]); ptLab(sp, "c" + n, p, n, nm, sub2(p, c2), letters && !showObj ? 1 : 0); });
    }
    (sc.pts || []).forEach(n => { const p = pj.P(P[n]); sp.push(dotS("p" + n, p, { r:u * .22, o:wire ? 1 : 0 })); ptLab(sp, "c" + n, p, n, "", awayOf(p, c2, [-.6, 1]), wire ? 1 : 0); });
    /* lifted out and laid flat */
    const lifts = [];
    if(sc.lift) lifts.push([sc.lift, 1, 1]);
    (sc.liftIn || []).forEach(l => lifts.push([l, 0, 0]));
    if(isLiftPick(st)){ const ll = liveLift(); if(ll){ const pp = S.liftA ? ease(Math.min(1, S.liftA.t / S.liftA.dur)) : 1; lifts.push([ll, pp, 1]); } }
    lifts.forEach(([l, pose, op]) => liftSp(sp, l, pj, bx.fb, k, pose, op));
    if(bx.fb){
      const any = lifts.some(x => x[2] > 0);
      sp.push(txS("fbCap", bx.fb.x + bx.fb.w / 2, bx.fb.y + u * .7, "LIFTED OUT AND LAID FLAT", { cls:"ui lbl", fs:u * .66, c:COL.muted, o:any ? 1 : 0, pri:1, drop:true, halo:false }));
      if(isLiftPick(st) && !lifts.some(x => x[2] > 0 && x[1] > .2)){
        const f = bx.fb, ww = Math.min(f.w - u, u * 15), hh = Math.min(f.h - u, u * 9), x0 = f.x + (f.w - ww) / 2, y0 = f.y + (f.h - hh) / 2;
        sp.push({ t:"raw", k:"fbPh", svg:`<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(ww)}" height="${f1(hh)}" rx="14" fill="rgba(241,245,249,.6)" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="7 6"/>`, o:1, z:0 });
        sp.push(txS("fbPhT", x0 + ww / 2, y0 + hh / 2 + u * .3, "A right triangle you pick lands here", { cls:"ui", fs:u * .8, c:COL.muted, halo:false, pri:1, drop:true }));
      }
    }
    /* the triangle you found (tabs 2 and 3) */
    if(st.pick && S.live && S.live.res && S.live.res.found){ const t = S.live.res.tri, o2 = t.filter(n => n !== st.pick.ra), A = P2(t[0]), B = P2(t[1]), C = P2(t[2]);
      sp.push({ t:"poly", k:"tPK:f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:"rgba(22,163,74,.18)", o:1, z:1 });
      [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(([m, n]) => { const p = P2(m), q = P2(n); sp.push({ t:"ln", k:"tPK:" + sk(m, n), x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.tan, sw:3.6, o:1, z:1 }); });
      sp.push(ra3("tPK:ra", st.pick.ra, o2[0], o2[1], pj, 1)); }
    /* the corners you can pick */
    G.pk = [];
    if(isPickStep(st)){
      sol.picks.forEach(n => {
        const p = pj.P(P[n]), on = S.live && S.live.picked.includes(n);
        sp.push({ t:"ci", k:"pk" + n, x:p[0], y:p[1], r:u * (on ? .5 : .42), fill:on ? "rgba(219,39,119,.85)" : "rgba(255,255,255,.75)", st:on ? "#9d174d" : COL.soft, sw:1.8, o:1, z:2 });
        G.pk.push({ n, x:p[0], y:p[1] });
      });
      sol.picks.filter(n => !sol.corners.includes(n) && !(sc.pts || []).includes(n)).forEach(n => { const p = pj.P(P[n]); ptLab(sp, "c" + n, p, n, "", awayOf(p, c2, [-.6, 1]), 1); });
    }
    return sp;
  }
  /* which way a letter goes: away from the middle of the picture (straight up and to the right when it is at the middle) */
  const awayOf = (p, c, def) => { const v = sub2(p, c); return Math.hypot(v[0], v[1]) < G.u * .4 ? def : v; };
  const isPickStep = st => !!(st && S.q && ((st.id === "drag" && S.q.tab === 1) || st.pick));
  const isLiftPick = st => !!(st && st.id === "drag" && S.q && S.q.tab === 1);
  /* a right-angle mark in the solid: a little square in the plane of the two sides */
  function ra3(key, v, a, b, pj, op){
    const P = S.R.sol.P, V = P[v], d1 = V3.sub(P[a], V), d2 = V3.sub(P[b], V);
    const s3 = Math.min(G.u * .7 / pj.s, .24 * Math.min(V3.len(d1), V3.len(d2))), u1 = V3.mul(nrm3(d1), s3), u2 = V3.mul(nrm3(d2), s3);
    const pts = [V3.add(V, u1), V3.add(V3.add(V, u1), u2), V3.add(V, u2)].map(pj.P);
    return { t:"pg", k:key, pts:flat2(pts), open:true, fill:"none", st:COL.line, sw:1.8, o:op == null ? 1 : op, z:1 };
  }
  /* an angle in the solid: an arc in the plane of its arms (an arm may be a direction, such as north) */
  function arc3(sp, a, pj){
    const P = S.R.sol.P, V = P[a.v], dA = Array.isArray(a.a) ? a.a.slice() : V3.sub(P[a.a], V), dB = Array.isArray(a.b) ? a.b.slice() : V3.sub(P[a.b], V);
    const lA = Array.isArray(a.a) ? Infinity : V3.len(dA), lB = Array.isArray(a.b) ? Infinity : V3.len(dB);
    const uA = nrm3(dA), uB = nrm3(dB), cosT = clamp(V3.dot(uA, uB), -1, 1), th = Math.acos(cosT);
    let w = V3.sub(uB, V3.mul(uA, cosT)); w = V3.len(w) < 1e-9 ? [0, 0, 1] : nrm3(w);
    const r3 = Math.min(G.u * 1.55 / pj.s, .34 * Math.min(lA, lB) || G.u * 1.55 / pj.s), N = 18, arc = [];
    for(let i = 0; i <= N; i++){ const t = th * i / N; arc.push(V3.add(V, V3.add(V3.mul(uA, r3 * Math.cos(t)), V3.mul(w, r3 * Math.sin(t))))); }
    const ap = arc.map(pj.P), vp = pj.P(V), op = a.o == null ? 1 : a.o;
    if(a.fill !== false) sp.push({ t:"pg", k:"a" + a.key + "f", pts:flat2([vp].concat(ap)), fill:a.fill || "rgba(124,58,237,.12)", st:"none", o:op, z:1 });
    sp.push({ t:"pg", k:"a" + a.key, pts:flat2(ap), open:true, fill:"none", st:a.c || COL.ang, sw:2.4, o:op, z:1 });
    if(a.lab){
      const bis = nrm3(V3.add(uA, uB)), at = f => pj.P(V3.add(V, V3.mul(V3.len(bis) < 1e-9 ? w : bis, r3 * f)));
      const fs = G.u * .98, c0 = at(1.9), alts = [at(2.7), at(3.5)].map(p => ({ x:p[0], y:p[1] + fs * .34 }));
      alts.push({ x:vp[0] - G.u * 1.4, y:vp[1] + fs * .34 }, { x:vp[0] + G.u * 1.4, y:vp[1] + fs * .34 });
      sp.push(Object.assign(txS("a" + a.key + "L", c0[0], c0[1] + fs * .34, a.lab, { fs, c:a.c || COL.ang, o:op, pri:4, alts }), {}));
    }
  }

  /* ---------------- the lifted triangles glide out of the solid and back: each lift is added, flat but unseen, to its neighbours ---------------- */
  function linkLifts(){
    ST.forEach(s => { s.sc = Object.assign({}, s.sc || {}, { liftIn:[] }); });
    for(let k = 1; k < ST.length; k++){
      const prev = ST[k - 1].sc.lift, cur = ST[k].sc.lift;
      if(cur && (!prev || prev.key !== cur.key)) ST[k - 1].sc.liftIn.push(cur);
      if(prev && (!cur || cur.key !== prev.key)) ST[k].sc.liftIn.push(prev);
    }
    G.firstLift = 999;
    ST.forEach((s, i) => { if(i && G.firstLift === 999 && (s.sc.lift || isLiftPick(s))) G.firstLift = i; });
  }
  /* ---------------- keep words apart ---------------- */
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
  const rectQ = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  function declutter(sp){
    const placed = (G.obst || []).slice(), u = G.u;
    sp.forEach(s => { if(s.t === "fig" && (s.o == null || s.o > .3) && s.hgt > 3) placed.push(rectQ(s.x - s.hgt * .24, s.y - s.hgt * 1.02, s.x + s.hgt * .24, s.y + 2)); });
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
  /* the cards on top of the board, and the view switch, are in the way of words on it */
  function obstacles(k){
    const u = G.u, out = [];
    ovFor(k).forEach(o => {
      const el = OVS[o.key], h = el && el.offsetHeight ? el.offsetHeight : 0; if(!h) return;
      const w = Math.min(G.W - 16, 900), x0 = (G.W - w) / 2, y0 = u * .35;
      out.push(rectQ(x0, y0, x0 + w, y0 + h));
    });
    const vs0 = $("viewSw");
    if(vs0 && vs0.offsetWidth) out.push(rectQ(4, G.H - vs0.offsetHeight - 14, vs0.offsetWidth + 18, G.H));
    return out;
  }
  function resFor(k){
    let top = 0;
    ovFor(k).forEach(s => { const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0; top = Math.max(top, h ? h + G.u * .5 : G.u * 2.9); });
    return { top };
  }
  function sceneAt(k, cv){
    if(!S.q || !ST[k]) return [];
    G.obst = obstacles(k);
    return declutter(sceneSp(k, cv || VIEWS[viewAt(k)]));
  }
  /* ---------------- blending: numbers glide, lists of points glide point by point ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "hgt"];
  function blend(A, B, e){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(!a || a.t !== b.t){ out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.late || a.late){ const ao = a.o == null ? 1 : a.o, bo = b.o == null ? 1 : b.o; m.o = bo > ao ? lerp(ao, bo, seg(e, .6, 1)) : lerp(ao, bo, seg(e, 0, .4)); }
      if(Array.isArray(a.pts) && Array.isArray(b.pts)) m.pts = a.pts.length === b.pts.length ? b.pts.map((v, i) => lerp(a.pts[i], v, e)) : (e < .5 ? a.pts : b.pts);
      if(b.t === "raw" && a.svg !== b.svg){ out.push(Object.assign({}, a, { k:a.k + "~", o:(a.o == null ? 1 : a.o) * fout })); m.o = (b.o == null ? 1 : b.o) * fin; }
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function camNow(){
    if(S.vtw) return lerpView(S.vtw.from, S.vtw.to, ease(clamp(S.vtw.t / Math.max(1, S.vtw.dur), 0, 1)));
    const k = S.step;
    if(k === 0 || S.pr >= 1) return VIEWS[viewAt(k)];
    return lerpView(VIEWS[viewAt(k - 1)], VIEWS[viewAt(k)], ease(S.pr));
  }
  function frame(){
    const k = S.step, cv = camNow(); G.cv = cv;
    if(k === 0 || S.pr >= 1) return sceneAt(k, cv);
    return blend(sceneAt(k - 1, cv), sceneAt(k, cv), ease(S.pr));
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot, rx, ry){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(rx)} ${f1(ry)})"` : "";
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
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
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${COL.line}" stroke-width="1.8" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="2.4"/></g>`;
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
      case "pg": { const p = s.pts, pts = []; for(let i = 0; i + 1 < p.length; i += 2) pts.push(f1(p[i]) + "," + f1(p[i + 1]));
        return `<${s.open ? "polyline" : "polygon"} points="${pts.join(" ")}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"` : ""} opacity="${o.toFixed(3)}"/>`; }
      case "ci": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(Math.max(.5, s.r))}" fill="${s.fill || "none"}"${s.st && s.st !== "none" ? ` stroke="${s.st}" stroke-width="${(s.sw || 1).toFixed(2)}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "arw": { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 3) return "";
        const ux = dx / L, uy = dy / L, hs = Math.min(u * .6, L * .45);
        return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2 - ux * hs * .7)}" y2="${f1(s.y2 - uy * hs * .7)}" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" opacity="${o.toFixed(3)}"/>` + arrowHead(s.x2, s.y2, ux, uy, hs, s.c, o); }
      case "fig": { const h = s.hgt, x = s.x, y = s.y;
        const dot = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * .26)}" fill="${s.c}"/>`;
        if(h < 4) return `<g opacity="${o.toFixed(3)}">${dot}</g>`;
        const hr = h * .13;
        return `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M${f1(x - h * .16)} ${f1(y)} L${f1(x)} ${f1(y - h * .4)} L${f1(x + h * .16)} ${f1(y)} M${f1(x)} ${f1(y - h * .4)} L${f1(x)} ${f1(y - h * .74)} M${f1(x - h * .2)} ${f1(y - h * .6)} L${f1(x + h * .2)} ${f1(y - h * .6)}"/><circle cx="${f1(x)}" cy="${f1(y - h * .74 - hr)}" r="${f1(hr)}" fill="${s.c}" stroke="none"/></g>`; }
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
    G.last = sp;
  }

  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top";
  function askText(){
    const q = S.q, R = S.R, k = R.kind;
    if(q.tab === 1) return "The right angle is…";
    if(q.tab === 2) return k === "boxD" ? "The longest is…" : "Longer:";
    if(q.tab === 3) return "θ is…";
    return k === "se" ? "Closer to the tower:" : "From B, the angle is…";
  }
  function pickCard(){
    const L = S.live || { picked:[] }, n = L.picked.length, fz = (G.u * .9).toFixed(1);
    let msg = n === 0 ? "Click three corners of the solid." : n === 1 ? "Two more corners…" : n === 2 ? "One more corner…" : L.res ? L.res.msg : "";
    const cls = L.res ? (L.res.found || (L.res.right && !curStep().pick) ? " good" : " bad") : "";
    return `<div class="ovCard pickCard" style="font-size:${fz}px"><span class="pk">${n ? L.picked.join(" ") : "&nbsp;"}</span><span class="verd${cls}"><span>${msg}</span><span class="ghost" aria-hidden="true">${longestMsg()}</span></span>` +
      `<button type="button" class="ovChip" data-act="clear"${n ? "" : " disabled"}>Clear</button><button type="button" class="ovChip go" data-act="show">${curStep().pick ? "Show me" : "Show me one"}</button></div>`;
  }
  /* the card is always as tall as its longest message, so the solid never moves while corners are being picked */
  let LMK = "", LMS = "";
  function longestMsg(){
    const key = qKey + "|" + G.W + "|" + S.step;
    if(LMK === key) return LMS;
    LMK = key; LMS = "";
    const pk = S.R.sol.picks;
    for(let i = 0; i < pk.length; i++) for(let j = i + 1; j < pk.length; j++) for(let m = j + 1; m < pk.length; m++){ const r = msgFor([pk[i], pk[j], pk[m]]); if(r.msg.length > LMS.length) LMS = r.msg; }
    return LMS;
  }
  function ovFor(k){
    const q = S.q, st = ST[k], out = [];
    if(!q || !st) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    if(st.id === "guess"){
      const v = S.vote, c = o => `<button type="button" class="ovChip${v === o.v ? " pick" : ""}" data-act="vote" data-v="${o.v}">${o.h}</button>`;
      top("vote", `<div class="ovRow"><span class="ovAsk">${askText()}</span>${predOpts().map(c).join("")}</div>`);
    }
    if(isPickStep(st)) top("pick", pickCard());
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    ovFor(k).forEach(o => want.push([o, seg(prog, .35, 1)]));
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      el.style.cssText = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }

  /* ---------------- picking a triangle (tab 1, your turn) ---------------- */
  function evalTri(tri){
    const P = S.R.sol.P, [a, b, c] = tri, ln = (m, n) => V3.len(V3.sub(P[m], P[n]));
    const area = V3.len(V3.cross(V3.sub(P[b], P[a]), V3.sub(P[c], P[a])));
    if(area < 1e-6 * Math.max(1, ln(a, b) * ln(a, c))) return { tri, right:false, msg:`${a}, ${b} and ${c} are in a straight line: that's not a triangle.` };
    const angAt = (v, p, q) => { const d1 = V3.sub(P[p], P[v]), d2 = V3.sub(P[q], P[v]); return Math.acos(clamp(V3.dot(d1, d2) / (V3.len(d1) * V3.len(d2)), -1, 1)) / D2R; };
    const angs = [[a, angAt(a, b, c)], [b, angAt(b, a, c)], [c, angAt(c, a, b)]];
    const rr = angs.find(x => Math.abs(x[1] - 90) < 1e-6);
    if(!rr){ const s = angs.map(x => Math.round(x[1])); return { tri, right:false, msg:`No right angle: the angles of triangle ${a}${b}${c} are about ${s[0]}°, ${s[1]}° and ${s[2]}°.` }; }
    const v = rr[0], [p, q] = tri.filter(n => n !== v), d1 = V3.sub(P[p], P[v]), d2 = V3.sub(P[q], P[v]);
    const upr = d => Math.abs(d[0]) < 1e-9 && Math.abs(d[1]) < 1e-9, flat = d => Math.abs(d[2]) < 1e-9;
    const axis = d => [0, 1, 2].filter(i => Math.abs(d[i]) > 1e-9).length === 1;
    let why;
    const onFloor = n => Math.abs(P[n][2]) < 1e-9;
    if(upr(d1) && flat(d2)) why = `${v}${p} stands straight up and ${v}${q} lies flat.`;
    else if(upr(d2) && flat(d1)) why = `${v}${q} stands straight up and ${v}${p} lies flat.`;
    else if(flat(d1) && flat(d2)) why = `both sides lie flat${tri.every(onFloor) ? " on the floor" : ""}, square to each other.`;
    else if(axis(d1)) why = `${v}${p} is square to the whole face that ${v}${q} lies in.`;
    else if(axis(d2)) why = `${v}${q} is square to the whole face that ${v}${p} lies in.`;
    else why = `the two sides are square to each other.`;
    const L1 = V3.dot(d1, d1), L2 = V3.dot(d2, d2), L3 = L1 + L2, nice = x => vs(Math.round(x * 100) / 100);
    return { tri, right:true, ra:v, msg:`Right angle at ${v}: ${why} Check: ${v}${p}² + ${v}${q}² = ${p}${q}² (${nice(L1)} + ${nice(L2)} = ${nice(L3)}).` };
  }
  function allRight(){
    const pk = S.R.sol.picks, out = [];
    for(let i = 0; i < pk.length; i++) for(let j = i + 1; j < pk.length; j++) for(let m = j + 1; m < pk.length; m++){ const r = evalTri([pk[i], pk[j], pk[m]]); if(r.right) out.push(r.tri); }
    return out;
  }
  /* a find step: is it the triangle we want? */
  function evalFind(tri, pk){
    const r = evalTri(tri), same = tri.slice().sort().join("") === pk.tri.slice().sort().join("");
    if(same) return Object.assign({}, r, { found:true, msg:`Yes, that's the one. ${r.msg}` });
    if(r.right) return Object.assign({}, r, { msg:`${r.msg.split(" Check:")[0]} But it isn't the one we want: ${pk.hint}.`, right:false, other:true });
    return r;
  }
  const msgFor = tri => { const st = curStep(); return st.pick ? evalFind(tri, st.pick) : evalTri(tri); };
  function setPicked(list){
    S.live = { picked:list.slice(), res:null };
    const st = curStep();
    if(list.length === 3){ S.live.res = msgFor(list); if(S.live.res.right && !st.pick) S.liftA = { t:0, dur:reduceMotion ? 1 : 900 }; }
    else S.liftA = null;
    wake(); draw();
  }
  function togglePick(n){
    const L = S.live || { picked:[] }, cur = L.picked.slice();
    if(cur.length >= 3){ cur.length = 0; cur.push(n); }
    else if(cur.includes(n)) cur.splice(cur.indexOf(n), 1);
    else cur.push(n);
    setPicked(cur);
  }
  function showOne(){
    const st = curStep(); if(st.pick){ setPicked(st.pick.tri); return; }
    const all = allRight(), cur = S.live && S.live.picked.length === 3 ? S.live.picked.slice().sort().join("") : "";
    const pool = all.filter(t => t.slice().sort().join("") !== cur);
    if(pool.length) setPicked(pick(pool));
  }
  let qKey = 0;
  const curStep = () => ST[S.step] || {};
  const wake = () => {};
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get AB(){ return AB; },
      get ARC(){ return ARC; },
      get AXW(){ return AXW; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get COL(){ return COL; },
      get CTXBOX(){ return CTXBOX; },
      get CTXPYR(){ return CTXPYR; },
      get CTXS(){ return CTXS; },
      get CTXTENT(){ return CTXTENT; },
      get CTXTWR(){ return CTXTWR; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get INV(){ return INV; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_TOP(){ return KIND_TOP; },
      get LAB(){ return LAB; },
      get LIGHT(){ return LIGHT; },
      get LMK(){ return LMK; },
      get LMS(){ return LMS; },
      get LN(){ return LN; },
      get MATTER(){ return MATTER; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get NAME(){ return NAME; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get OWNC(){ return OWNC; },
      get PEOPLE(){ return PEOPLE; },
      get QUADS(){ return QUADS; },
      get QUART(){ return QUART; },
      get RAT(){ return RAT; },
      get RC(){ return RC; },
      get RCOL(){ return RCOL; },
      get RLAB(){ return RLAB; },
      get ROLES(){ return ROLES; },
      get ROUNDA(){ return ROUNDA; },
      get RW(){ return RW; },
      get S(){ return S; },
      get SOLOF(){ return SOLOF; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TH(){ return TH; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get UNIT(){ return UNIT; },
      get V3(){ return V3; },
      get VIEWS(){ return VIEWS; },
      get VNAME(){ return VNAME; },
      get VORDER(){ return VORDER; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get addV(){ return addV; },
      get allRight(){ return allRight; },
      get angEdgy(){ return angEdgy; },
      get angKeys(){ return angKeys; },
      get angS(){ return angS; },
      get angV(){ return angV; },
      get ap4(){ return ap4; },
      get arc3(){ return arc3; },
      get arcSp(){ return arcSp; },
      get arrowHead(){ return arrowHead; },
      get asinD(){ return asinD; },
      get askText(){ return askText; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get awayOf(){ return awayOf; },
      get backB(){ return backB; },
      get bearTo(){ return bearTo; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get boxSolid(){ return boxSolid; },
      get boxesFor(){ return boxesFor; },
      get buildSteps(){ return buildSteps; },
      get calcShow(){ return calcShow; },
      get camNow(){ return camNow; },
      get camOf(){ return camOf; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cenOf(){ return cenOf; },
      get clamp(){ return clamp; },
      get compOf(){ return compOf; },
      get compS(){ return compS; },
      get cosD(){ return cosD; },
      get ctxOf(){ return ctxOf; },
      get declutter(){ return declutter; },
      get decorSVG(){ return decorSVG; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dimsFor(){ return dimsFor; },
      get dimsOf(){ return dimsOf; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get edgy(){ return edgy; },
      get eqC2T(){ return eqC2T; },
      get eqT2C(){ return eqT2C; },
      get esc(){ return esc; },
      get evalFind(){ return evalFind; },
      get evalTri(){ return evalTri; },
      get ex(){ return ex; },
      get extNow(){ return extNow; },
      get extOf(){ return extOf; },
      get f1(){ return f1; },
      get faceNormal(){ return faceNormal; },
      get figSp(){ return figSp; },
      get findStep(){ return findStep; },
      get fitTo(){ return fitTo; },
      get flat2(){ return flat2; },
      get flatGeom(){ return flatGeom; },
      get frame(){ return frame; },
      get fromAngle(){ return fromAngle; },
      get fromComp(){ return fromComp; },
      get fromSides(){ return fromSides; },
      get fvOf(){ return fvOf; },
      get fx(){ return fx; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get isInt(){ return isInt; },
      get isLiftPick(){ return isLiftPick; },
      get isPickStep(){ return isPickStep; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenLab(){ return lenLab; },
      get lenS(){ return lenS; },
      get lerp(){ return lerp; },
      get lerp3(){ return lerp3; },
      get lerpView(){ return lerpView; },
      get liftSp(){ return liftSp; },
      get linkLifts(){ return linkLifts; },
      get liveLift(){ return liveLift; },
      get longestMsg(){ return longestMsg; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ23(){ return makeQ23; },
      get makeQ4(){ return makeQ4; },
      get mid(){ return mid; },
      get mkSolid(){ return mkSolid; },
      get msgFor(){ return msgFor; },
      get n360(){ return n360; },
      get nearestMin(){ return nearestMin; },
      get niceIn(){ return niceIn; },
      get norm(){ return norm; },
      get nrm3(){ return nrm3; },
      get numKeys(){ return numKeys; },
      get objStep(){ return objStep; },
      get objTip(){ return objTip; },
      get obstacles(){ return obstacles; },
      get offAxis(){ return offAxis; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get oneTri(){ return oneTri; },
      get orientInv(){ return orientInv; },
      get otherRole(){ return otherRole; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get pick(){ return pick; },
      get pickCard(){ return pickCard; },
      get plainName(){ return plainName; },
      get predOpts(){ return predOpts; },
      get projFor(){ return projFor; },
      get ptLab(){ return ptLab; },
      get ptsStr(){ return ptsStr; },
      get pyrSolid(){ return pyrSolid; },
      get qSig(){ return qSig; },
      get r2(){ return r2; },
      get ra3(){ return ra3; },
      get raSp(){ return raSp; },
      get ratioFor(){ return ratioFor; },
      get rectQ(){ return rectQ; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rndStep(){ return rndStep; },
      get roundAng(){ return roundAng; },
      get rulSp(){ return rulSp; },
      get ruleT2C(){ return ruleT2C; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get sceneSp(){ return sceneSp; },
      get seg(){ return seg; },
      get setPicked(){ return setPicked; },
      get setTab(){ return setTab; },
      get shade(){ return shade; },
      get showOne(){ return showOne; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get sinD(){ return sinD; },
      get sk(){ return sk; },
      get solOf(){ return solOf; },
      get sqS(){ return sqS; },
      get stepView(){ return stepView; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get sub2(){ return sub2; },
      get t2(){ return t2; },
      get tanD(){ return tanD; },
      get tb(){ return tb; },
      get tentSolid(){ return tentSolid; },
      get tipOf(){ return tipOf; },
      get toDMS(){ return toDMS; },
      get togglePick(){ return togglePick; },
      get towerSolid(){ return towerSolid; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uniqOpts(){ return uniqOpts; },
      get vecOf(){ return vecOf; },
      get viewAt(){ return viewAt; },
      get viewOf(){ return viewOf; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wrongWhy(){ return wrongWhy; }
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
   PICTURES (tools/trig-c-quiz/pics.js), shared by the quizzes and the
   worksheets. Drawn in px from the teaching tools' own geometry:
   PC.solid  a box, square pyramid or triangular prism (Inside the Box's
             solids, seen from the front right with the tool's camera),
             hidden edges dashed, lengths on the edges, a line to find in
             pink, an angle θ, and corners to click (the quiz's "find the
             triangle"), with the triangle shaded once it is found.
   PC.tri    a triangle (Any Triangle's solved triangle), its corners
             lettered, the sides and angles it gives, the one to find.
   ===================================================================== */
const PC = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", hid:"#94a3b8", unk:"#db2777", ang:"#7c3aed", flr:"#0e7490", tri:"#16a34a", triF:"rgba(22,163,74,.16)",
    pick:"#7c3aed", pickF:"#ede9fe", face:"rgba(148,163,184,.10)", hyp:"#0f172a" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
  const len = a => Math.hypot(a[0], a[1]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  /* a label: italic letters in ‹…› (as the tools' board), a halo so lines don't cut it */
  const txt = (x, y, s, o) => {
    o = o || {};
    const fs = o.fs || 16, c = o.c || COL.ink, w = o.w || 600, it = o.it ? ` font-style="italic"` : "", fam = o.math ? ` font-family="var(--mathFont, 'Cambria Math', Cambria, 'STIX Two Math', serif)"` : "";
    const body = esc(s).replace(/‹([^›]*)›/g, `<tspan font-style="italic">$1</tspan>`);
    return `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${fs}" font-weight="${w}" text-anchor="${o.a || "middle"}" fill="${c}"${it}${fam} stroke="#fff" stroke-width="${o.halo === false ? 0 : 4}" stroke-linejoin="round" paint-order="stroke">${body}</text>`;
  };
  /* ---------------- the solid ---------------- */
  /* o: { R (Inside the Box's derive), view ("fr" | "fl"), W, H, fs, lab:[{ a, b, t, c }] (lengths on lines), lines:[{ a, b, c, w, dash }] (extra lines),
          arc:{ v, p, q, t, c } (an angle at v between vp and vq), pick:{ on, picked:[] } (corners to click), tri:{ pts:[a, b, c], ra } (a triangle shaded),
          aria } */
  function solid(o){
    const R = o.R, sol = R.sol, E = ENG.itb, cam = E.camOf(E.VIEWS[o.view || "fr"]), P = sol.P, ctr = sol.ctr;
    const W = o.W || 360, H = o.H || 250, fs = o.fs || 15, pad = o.pad != null ? o.pad : 30;
    const raw = {};
    Object.keys(P).forEach(k => { const d = E.V3.sub(P[k], ctr); raw[k] = [E.V3.dot(d, cam.r), -E.V3.dot(d, cam.up)]; });
    const keys = (sol.corners || []).concat(sol.picks || []).filter((k, i, a) => a.indexOf(k) === i && raw[k]);
    const xs = keys.map(k => raw[k][0]), ys = keys.map(k => raw[k][1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 - y0 * s;
    const p = {}; Object.keys(raw).forEach(k => { p[k] = [ox + raw[k][0] * s, oy + raw[k][1] * s]; });
    const cen = keys.reduce((a, k) => add(a, p[k]), [0, 0]).map(v => v / keys.length);
    const seen = sol.fn.map(n => E.V3.dot(n, cam.c) > 1e-6);
    let h = `<svg class="pcPic pcSolid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A solid")}">`;
    /* faces we can see: a faint fill so the solid reads as solid */
    sol.faces.forEach((f, i) => { if(seen[i]) h += `<polygon points="${f.map(k => p[k].map(f1).join(",")).join(" ")}" fill="${COL.face}" stroke="none"/>`; });
    /* a triangle found: shaded under the edges */
    if(o.tri) h += `<polygon points="${o.tri.pts.map(k => p[k].map(f1).join(",")).join(" ")}" fill="${COL.triF}" stroke="${COL.tri}" stroke-width="3" stroke-linejoin="round"/>`;
    /* edges: hidden ones dashed */
    sol.edges.forEach(e => {
      const vis = e.f.some(i => seen[i]), a = p[e.a], b = p[e.b];
      h += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${vis ? COL.ink : COL.hid}" stroke-width="${vis ? 2.2 : 1.6}"${vis ? "" : ` stroke-dasharray="6 5"`} stroke-linecap="round"/>`;
    });
    (o.lines || []).forEach(L => {
      const a = p[L.a], b = p[L.b];
      h += `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${L.c || COL.unk}" stroke-width="${L.w || 3.2}"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""} stroke-linecap="round"/>`;
    });
    /* the right angle of the triangle: a little square drawn along its two sides, so it looks right in the picture */
    if(o.tri && o.tri.ra){
      const v = o.tri.ra, [m, n] = o.tri.pts.filter(k => k !== v), u1 = nrm(sub(p[m], p[v])), u2 = nrm(sub(p[n], p[v])), k = 11;
      const q1 = add(p[v], mul(u1, k)), q2 = add(add(p[v], mul(u1, k)), mul(u2, k)), q3 = add(p[v], mul(u2, k));
      h += `<polyline points="${[q1, q2, q3].map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.tri}" stroke-width="2"/>`;
    }
    if(o.arc){
      const A = o.arc, v = p[A.v], u1 = nrm(sub(p[A.p], v)), u2 = nrm(sub(p[A.q], v)), r = A.r || 26;
      const a1 = Math.atan2(u1[1], u1[0]), a2 = Math.atan2(u2[1], u2[0]);
      let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
      const st = add(v, mul(u1, r)), en = add(v, mul(u2, r)), sw = d > 0 ? 1 : 0;
      h += `<path d="M${f1(st[0])} ${f1(st[1])} A${r} ${r} 0 0 ${sw} ${f1(en[0])} ${f1(en[1])}" fill="none" stroke="${A.c || COL.ang}" stroke-width="2.2"/>`;
      const bi = nrm(add(u1, u2)), lp = add(v, mul(bi[0] || bi[1] ? bi : [1, 0], r + fs * .9));
      h += txt(lp[0], lp[1], A.t || "θ", { fs:fs + 1, c:A.c || COL.ang, it:true, math:true });
    }
    (o.lab || []).forEach(L => {
      const a = p[L.a], b = p[L.b], m = add(a, mul(sub(b, a), L.at == null ? .5 : L.at)), d = nrm(sub(b, a)); let nn = [-d[1], d[0]];
      if((m[0] - cen[0]) * nn[0] + (m[1] - cen[1]) * nn[1] < 0) nn = mul(nn, -1);
      if(L.in) nn = mul(nn, -1);
      /* clear of the line: a label beside an upright edge needs half its own width, one above a level edge only its height */
      const tw = String(L.t).length * fs * .5, gap = fs * .62 + Math.abs(nn[0]) * tw / 2 + Math.abs(nn[1]) * fs * .42;
      const q = add(m, mul(nn, L.off ? fs * L.off : gap));
      h += txt(q[0], q[1], L.t, { fs, c:L.c || COL.ink, w:L.c ? 800 : 600 });
    });
    /* the corners: lettered; clickable when picking */
    const picked = o.pick ? (o.pick.picked || []) : [];
    keys.forEach(k => {
      const q = p[k], dd = sub(q, cen), far = len(dd) > 12;
      let off = far ? mul(nrm(dd), fs * 1.15) : [fs * .9, fs * 1.0];
      /* the tent's M sits on AB, where the width is written: its letter goes along the edge towards B */
      if(k === "M" && R.solK === "tent"){ const e = nrm(sub(p.B, p.A)); let nn = [-e[1], e[0]]; if(nn[1] < 0) nn = mul(nn, -1); off = add(mul(e, fs * .85), mul(nn, fs * .8)); }
      if(o.pick && o.pick.on){
        const on = picked.includes(k);
        h += `<g class="pkC${on ? " on" : ""}" data-c="${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="Corner ${k}"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="15" fill="${on ? COL.pickF : "rgba(255,255,255,.01)"}" stroke="${on ? COL.pick : "transparent"}" stroke-width="2.4"/>`
          + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${on ? 5 : 3.6}" fill="${on ? COL.pick : COL.ink}"/></g>`;
      } else h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${COL.ink}"/>`;
      const lc = picked.includes(k) ? COL.pick : (o.tri && o.tri.pts.includes(k)) ? COL.tri : COL.ink;
      h += txt(q[0] + off[0], q[1] + off[1], k, { fs:fs + 1, c:lc, w:800, it:true, math:true });
    });
    return h + `</svg>`;
  }
  /* which lengths the question gives, on which lines, for each kind of question (Inside the Box's kinds) */
  function solidLabels(R, o){
    o = o || {};
    const d = R.d, u = R.u, k = R.kind, U = v => `${ENG.itb.vs(v)} ${u}`, L = [], lines = [];
    let arc = null;
    const tgt = (a, b) => lines.push({ a, b }), flr = (a, b) => lines.push({ a, b, c:COL.flr, w:2.4, dash:"6 4" }), up = (a, b) => lines.push({ a, b, c:COL.ink, w:1.8, dash:"7 5" });
    if(R.solK === "box"){
      L.push({ a:"A", b:"B", t:U(d.l) }, { a:"B", b:"C", t:U(d.w) }, { a:"C", b:"G", t:U(d.h) });
      if(o.first) tgt("A", "C");
      else if(k === "boxD") tgt("A", "G");
      else if(k === "boxA"){ lines.push({ a:"A", b:"G", c:COL.ink, w:2.6 }); flr("A", "C"); arc = { v:"A", p:"C", q:"G" }; }
    } else if(R.solK === "pyr"){
      L.push({ a:"A", b:"B", t:U(d.s) });
      /* the sloping edge is written outside the pyramid, on the face VBC side; the height low on VO, clear of V's edges */
      if(k === "pyrH"){ L.push({ a:"V", b:"B", t:U(d.e), at:.42 }); if(!o.first) lines.push({ a:"V", b:"O", dash:"7 5" }); }
      else { L.push({ a:"V", b:"O", t:U(d.h), in:true, at:.58 }); up("V", "O"); }
      if(o.first) tgt("A", "C");
      else if(k === "pyrE") tgt("V", "B");
      else if(k === "pyrA"){ lines.push({ a:"V", b:"A", c:COL.ink, w:2.6 }); flr("O", "A"); arc = { v:"A", p:"O", q:"V" }; }
      else if(k === "pyrF"){ lines.push({ a:"V", b:"M", c:COL.ink, w:2.6 }); flr("O", "M"); arc = { v:"M", p:"O", q:"V" }; }
    } else if(R.solK === "tent"){
      /* M, the middle of AB, has its own letter: the width goes between A and M, the height low on MC, clear of the line over the roof */
      L.push({ a:"A", b:"B", t:U(d.w), at:.24 }, { a:"M", b:"C", t:U(d.h), in:true, at:.3 });
      if(k !== "tentA" || o.first) L.push({ a:"B", b:"E", t:U(d.L) });
      up("M", "C");
      if(o.first) tgt("A", "C");
      else if(k === "tentD") tgt("A", "F");
      else if(k === "tentA"){ flr("A", "M"); arc = { v:"A", p:"M", q:"C" }; }
    }
    if(o.noLengths) L.length = 0;
    return { lab:L, lines, arc };
  }
  /* ---------------- the triangle ---------------- */
  /* o: { R (Any Triangle's derive, with R.t), base:[P, Q] (the corners along the bottom), below, W, H, fs, show:"given" (the pieces the question
          gives) | "names" (the sides by their small letters), unk:"x" | "θ" | "?" (the piece to find), mark:{ s:[roles], a:[roles] } (picked out in colour),
          noVals (letters only), aria } */
  function tri(o){
    const A = ENG.any, R = o.R, t = R.t, g = R.g || {}, ROLES = ["L", "R", "T"];
    /* the longest side lies along the bottom, as a textbook draws it: the triangle is as wide as it can be, and both angles on the base are acute */
    const longest = ROLES.reduce((m, r) => t.s[r] > t.s[m] ? r : m, "T");
    const base = o.base || ROLES.filter(r => r !== longest), M = A.placeTri(t, base[0], base[1], !!o.below);
    const xs = ROLES.map(r => M[r][0]), ys = ROLES.map(r => M[r][1]);
    const W = o.W || 380, H = o.H || 200, fs = o.fs || 15, pad = o.pad || 36;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H + (y1 - y0) * s) / 2 + y0 * s, PT = q => [ox + q[0] * s, oy - q[1] * s];
    const p = { L:PT(M.L), R:PT(M.R), T:PT(M.T) }, cen = [(p.L[0] + p.R[0] + p.T[0]) / 3, (p.L[1] + p.R[1] + p.T[1]) / 3];
    const OPP = { L:["R", "T"], R:["L", "T"], T:["L", "R"] }, mark = o.mark || {}, u = R.u || "";
    let h = `<svg class="pcPic pcTri" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A triangle")}">`;
    h += `<polygon points="${ROLES.map(r => p[r].map(f1).join(",")).join(" ")}" fill="rgba(148,163,184,.12)" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const unk = o.unk || "?", f = R.f || "";
    /* the sides: a value, the side's small letter, or the one to find */
    if(!o.bare) ROLES.forEach(r => {
      const [a, b] = OPP[r], m = mul(add(p[a], p[b]), .5), d = nrm(sub(p[b], p[a]));
      let nn = [-d[1], d[0]]; if((m[0] - cen[0]) * nn[0] + (m[1] - cen[1]) * nn[1] < 0) nn = mul(nn, -1);
      const isF = f === "s" + r, known = g["s" + r] != null;
      if(mark.s && mark.s.includes(r)) h += `<line x1="${f1(p[a][0])}" y1="${f1(p[a][1])}" x2="${f1(p[b][0])}" y2="${f1(p[b][1])}" stroke="${COL.unk}" stroke-width="4.2" stroke-linecap="round"/>`;
      let lab = "", c = COL.ink, it = false;
      if(o.show === "names") { lab = `‹${R.n(r)}›`; c = mark.s && mark.s.includes(r) ? COL.unk : COL.ink; }
      else if(isF){ lab = o.keyVal != null ? o.keyVal : unk === "x" ? "‹x›" : unk; c = o.keyVal != null ? "#15803d" : COL.unk; it = false; }
      else if(known && !o.noVals) lab = `${ENG.any.vs(g["s" + r])} ${u}`;
      if(lab){ const q = add(m, mul(nn, fs * 1.1)); h += txt(q[0], q[1], lab, { fs, c, it }); }
    });
    /* the angles: an arc and a value inside, or θ for the one to find */
    ROLES.forEach(r => {
      const v = p[r], [a, b] = OPP[r], u1 = nrm(sub(p[a], v)), u2 = nrm(sub(p[b], v));
      const isF = f === "a" + r, known = g["a" + r] != null, mk = mark.a && mark.a.includes(r);
      const ang = t.a[r];
      if(!o.bare && (known || isF || mk)){
        const rr = Math.max(16, Math.min(30, 26 * (ang < 35 ? 1.25 : 1)));
        if(Math.abs(ang - 90) < 1e-6 && known){
          const k = 12, q1 = add(v, mul(u1, k)), q2 = add(q1, mul(u2, k)), q3 = add(v, mul(u2, k));
          h += `<polyline points="${[q1, q2, q3].map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.8"/>`;
        } else {
          const st = add(v, mul(u1, rr)), en = add(v, mul(u2, rr));
          const cr = u1[0] * u2[1] - u1[1] * u2[0];
          h += `<path d="M${f1(st[0])} ${f1(st[1])} A${rr} ${rr} 0 0 ${cr > 0 ? 1 : 0} ${f1(en[0])} ${f1(en[1])}" fill="none" stroke="${isF || mk ? COL.unk : COL.ang}" stroke-width="2"/>`;
          const bi = nrm(add(u1, u2)), dist = rr + fs * (ang < 40 ? 1.45 : 1.05), q = add(v, mul(bi, dist));
          const lab = isF ? (o.keyVal != null ? o.keyVal : unk === "x" || unk === "?" ? "‹θ›" : unk) : known && !o.noVals ? `${ENG.any.vs(g["a" + r])}°` : "";
          if(lab) h += txt(q[0], q[1], lab, { fs:fs - 1, c:isF && o.keyVal != null ? "#15803d" : isF || mk ? COL.unk : COL.ang });
        }
      }
      /* the corner's letter, outside */
      const dd = nrm(sub(v, cen)), q = add(v, mul(dd, fs * 1.05));
      h += txt(q[0], q[1], `‹${R.N(r)}›`, { fs:fs + 2, w:700, math:true });
    });
    if(o.areaLab) h += txt(cen[0], cen[1], o.areaLab, { fs, c:/≈/.test(o.areaLab) && o.keyVal != null ? "#15803d" : COL.unk, w:700 });
    return h + `</svg>`;
  }
  /* ---------------- a tower on flat ground ---------------- */
  /* o: { R (Inside the Box's tower: F foot, T top, A and B on the ground, y north, z up), ask ("h" | "ab" | "beta" | "bear" | "bearW"),
          key (the answer shown), plan (the right angle on the ground marked), W, H, fs,
          and for the quiz's "which sketch?" (Spicy): mirror (east and west swapped), top (the angles drawn at the top, from the vertical),
          swap (the two angles, or the two distances, given to the wrong places), east (an E arrow beside N), view (a camera, so a mirrored
          sketch is seen from the same side as the right one) } */
  function towerView(R){
    const E = ENG.itb, P = R.sol.P;
    const segD = (q, a, b) => { const ab = sub(b, a), t2 = Math.max(0, Math.min(1, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / ((ab[0] * ab[0] + ab[1] * ab[1]) || 1))); return len(sub(q, add(a, mul(ab, t2)))); };
    const clear = v => { const c = E.camOf(E.VIEWS[v]), pr = k => [E.V3.dot(P[k], c.r), -E.V3.dot(P[k], c.up)], A2 = pr("A"), B2 = pr("B"), T2 = pr("T"), F2 = pr("F");
      const sc = Math.max(...["A", "B", "T", "F"].map(k => len(sub(pr(k), F2)))) || 1;
      return Math.min(segD(B2, A2, T2), segD(A2, B2, T2), segD(B2, A2, F2) * 1.5, segD(F2, A2, B2)) / sc; };
    return clear("fl") > clear("fr") * 1.15 ? "fl" : "fr";
  }
  function tower(o){
    let R = o.R;
    if(o.mirror){ const P0 = R.sol.P, P2 = {}; Object.keys(P0).forEach(k => { P2[k] = [-P0[k][0], P0[k][1], P0[k][2]]; }); R = Object.assign({}, R, { sol:Object.assign({}, R.sol, { P:P2 }) }); }
    const d = R.d, E = ENG.itb, P = R.sol.P, walk = R.kind === "walk", ask = o.ask || "h";
    /* seen from the front right or the front left: whichever keeps the people clear of each other's lines of sight */
    const cam = E.camOf(E.VIEWS[o.view || towerView(R)]);
    const W = o.W || 380, H = o.H || 250, fs = o.fs || 14, pad = 22;
    const keys = ["F", "T", "A", "B", "g1", "g2", "g3", "g4"], raw = {};
    keys.forEach(k => { raw[k] = [E.V3.dot(P[k], cam.r), -E.V3.dot(P[k], cam.up)]; });
    const xs = keys.map(k => raw[k][0]), ys = keys.map(k => raw[k][1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad - fs) / (y1 - y0 || 1));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 - y0 * s + fs * .3;
    const p = {}; keys.forEach(k => { p[k] = [ox + raw[k][0] * s, oy + raw[k][1] * s]; });
    const at3 = v => [ox + E.V3.dot(v, cam.r) * s, oy - E.V3.dot(v, cam.up) * s];
    const ln = (a, b, c, w, dash) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`;
    const lab = (a, b, tx, c, side) => { const m = mul(add(a, b), .5), dd = nrm(sub(b, a)); let nn = [-dd[1], dd[0]]; if(nn[1] < 0) nn = mul(nn, -1); if(side) nn = mul(nn, -1);
      const tw = String(tx).length * fs * .5, q = add(m, mul(nn, fs * .62 + Math.abs(nn[0]) * tw / 2 + Math.abs(nn[1]) * fs * .42)); return txt(q[0], q[1], tx, { fs, c:c || COL.ink, w:c ? 800 : 600 }); };
    /* an angle drawn in the plane of its two lines: points along each, joined by a curve through the 3D arc */
    const arc3 = (V, Pa, Pb, r, c, tx) => {
      const u1 = E.V3.sub(P[Pa], P[V]), u2 = E.V3.sub(P[Pb], P[V]), n1 = E.V3.mul(u1, 1 / E.V3.len(u1)), n2 = E.V3.mul(u2, 1 / E.V3.len(u2));
      const pts = []; for(let i = 0; i <= 16; i++){ const t2 = i / 16, v = E.V3.add(E.V3.mul(n1, 1 - t2), E.V3.mul(n2, t2)), L2 = E.V3.len(v); pts.push(at3(E.V3.add(P[V], E.V3.mul(v, r / L2)))); }
      const mid = pts[8], dir = nrm(sub(mid, p[V]));
      return `<polyline points="${pts.map(q => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="2.2"/>` + txt(mid[0] + dir[0] * fs * 1.1, mid[1] + dir[1] * fs * 1.1, tx, { fs, c, w:800 });
    };
    const ra3 = (V, Pa, Pb, r) => { const u1 = E.V3.sub(P[Pa], P[V]), u2 = E.V3.sub(P[Pb], P[V]), a1 = E.V3.mul(u1, r / E.V3.len(u1)), a2 = E.V3.mul(u2, r / E.V3.len(u2));
      const q = [E.V3.add(P[V], a1), E.V3.add(E.V3.add(P[V], a1), a2), E.V3.add(P[V], a2)].map(at3); return `<polyline points="${q.map(z => z.map(f1).join(",")).join(" ")}" fill="none" stroke="${COL.ink}" stroke-width="1.6"/>`; };
    const big = Math.max(d.d1, walk ? d.d2 : R.BF, R.h), rA = big * .16, rR = big * .07;
    let h = `<svg class="pcPic pcTower" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A tower on flat ground")}">`;
    h += `<polygon points="${["g1", "g2", "g3", "g4"].map(k => p[k].map(f1).join(",")).join(" ")}" fill="rgba(34,197,94,.08)" stroke="rgba(22,163,74,.35)" stroke-width="1.2"/>`;
    /* the ground lines (dashed teal), the walk, the lines of sight */
    h += ln(p.A, p.F, COL.flr, 2.2, "6 4");
    if(!walk) h += ln(p.B, p.F, COL.flr, 2.2, "6 4");
    else { h += ln(p.A, p.B, COL.ink, 2.2); h += ln(p.B, p.F, ask === "beta" || ask === "bearW" ? COL.unk : COL.flr, 2.2, "6 4"); }
    if(!walk && (ask === "ab" || ask === "bear")) h += ln(p.A, p.B, COL.unk, 2.4, "3 4");
    h += ln(p.A, p.T, COL.ink, 1.8);
    if(!walk || ask === "beta") h += ln(p.B, p.T, COL.ink, 1.8);
    /* the tower */
    h += ln(p.F, p.T, COL.ink, 5) + ln(p.F, p.T, "#cbd5e1", 2);
    h += ra3("F", "A", "T", rR);
    if(o.plan) h += ra3("F", "A", walk ? "B" : "B", rR * .9);
    if(walk && o.plan) h += ra3("A", "F", "B", rR * .9);
    /* the angles of elevation (a wrong sketch may draw them at the top, from the vertical, or give them to the wrong people) */
    const aA = o.swap && !walk ? d.a2 : d.a1, aB = o.swap && !walk ? d.a1 : d.a2;
    if(o.top){
      h += arc3("T", "F", "A", R.h * .22, COL.ang, `${aA}°`);
      if(!walk) h += arc3("T", "F", "B", R.h * .3, COL.ang, `${aB}°`);
    } else {
      h += arc3("A", "F", "T", d.d1 * .3, COL.ang, `${aA}°`);
      if(!walk) h += arc3("B", "F", "T", R.BF * .26, COL.ang, `${aB}°`);
    }
    if(walk && ask === "beta") h += arc3("B", "F", "T", R.BF * .26, COL.unk, o.key || "β");
    /* lengths */
    const dA = o.swap && walk ? d.d2 : d.d1, dB = o.swap && walk ? d.d1 : d.d2;
    h += lab(p.A, p.F, `${E.vs(dA)} m`);
    if(walk) h += lab(p.A, p.B, `${E.vs(dB)} m`);
    if(ask === "h") { const m = mul(add(p.F, p.T), .5); h += txt(m[0] + fs * 1.4, m[1], o.key || "h", { fs:fs + 1, c:COL.unk, w:800, it:!o.key, math:!o.key }); }
    if(!walk && (ask === "ab" || ask === "bear")) h += lab(p.A, p.B, o.key || "?", COL.unk);
    /* north, along the line from A to the foot */
    /* north points the way A looks at the foot; the arrow sits in the top corner, clear of every line */
    const nN = nrm(sub(p.F, p.A)), left = p.T[0] > W / 2;
    const nb = left ? [fs * 2.2 + Math.max(0, -nN[0]) * fs * 2.2, fs * 4.2] : [W - fs * 3.2 - Math.max(0, nN[0]) * fs * 2.2, fs * 4.2], ne = add(nb, mul(nN, fs * 2.2));
    h += `<line x1="${f1(nb[0])}" y1="${f1(nb[1])}" x2="${f1(ne[0])}" y2="${f1(ne[1])}" stroke="${COL.ink}" stroke-width="1.8" marker-end="url(#pcNa)"/>` + txt(ne[0] + nN[0] * fs * .7, ne[1] + nN[1] * fs * .7, "N", { fs, w:800 });
    /* east: the way x points in the picture (a sketch to choose needs it: which side of the foot is east?) */
    if(o.east){ const eE = nrm(sub(at3([1, 0, 0]), at3([0, 0, 0]))), ee = add(nb, mul(eE, fs * 1.8));
      h += `<line x1="${f1(nb[0])}" y1="${f1(nb[1])}" x2="${f1(ee[0])}" y2="${f1(ee[1])}" stroke="${COL.muted}" stroke-width="1.5" marker-end="url(#pcNa)"/>` + txt(ee[0] + eE[0] * fs * .7, ee[1] + eE[1] * fs * .7, "E", { fs:fs - 2, w:800, c:COL.muted }); }
    h += `<defs><marker id="pcNa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${COL.ink}"/></marker></defs>`;
    /* the points: letters, and who stands there */
    const nmA = R.P1[0], nmB = R.P2[0];
    [["A", nmA], ["B", walk ? "" : nmB], ["F", "foot"], ["T", "top"]].forEach(([k, nm]) => {
      const q = p[k], away = k === "T" ? [0, -1] : k === "F" ? [1, .3] : nrm(sub(q, mul(add(p.F, p.T), .5)));
      h += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="3" fill="${COL.ink}"/>`;
      const L = add(q, mul(away, fs * 1.2));
      h += txt(L[0], L[1], k, { fs:fs + 1, w:800, it:true, math:true });
      if(nm) h += txt(L[0], L[1] + fs * 1.05, nm, { fs:fs - 2, c:COL.muted, w:600 });
    });
    if(walk){ const q = p.B, away = nrm(sub(q, mul(add(p.F, p.T), .5))), L = add(q, mul(away, fs * 1.2)); h += txt(L[0], L[1] + fs * 1.05, `${nmA}, after the walk`, { fs:fs - 2, c:COL.muted, w:600 }); }
    return h + `</svg>`;
  }
  return { COL, solid, solidLabels, tri, txt, tower, towerView };
})();

/* @@ENGINE-NAMES@@ */
const IB = ENG.itb, AT = ENG.any;
const { toDMS, nearestMin, angS, angV, vs, fx, ap4, calcShow, numKeys, angKeys, RAT, NAME, FN, INV, sinD, cosD, tanD, asinD, acosD, atanD, isInt, roundAng } = AT;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x and θ in italics, a fraction */
const XV = `<i class="mv cUnk">x</i>`, TH = `<i class="mv">θ</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const FNW = { sin:"sine", cos:"cosine", tan:"tangent" };
const ratioWords = fn => `${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}`;
const tb = IB.tb;
const dpWords = dp => dp === 0 ? "to the nearest whole number" : dp === 1 ? "to 1 decimal place" : "to 2 decimal places";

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
/* an angle typed into the degrees box all at once: 38°41′, 38° 41, 38 41 */
function splitDMS(raw){
  const m = String(raw || "").replace(/[\s ]+/g, " ").trim().match(/^(\d{1,2})\s*(?:°|\s)\s*(\d{1,2}(?:\.\d+)?)\s*[′'’]?$/);
  return m ? { d:+m[1], m:+m[2] } : null;
}

/* =====================================================================
   QUESTIONS — the solids, the towers and the triangles come from the
   teaching tools' own makeQ and derive (the same contexts, lengths,
   angles and calculator keys), so the answer and the model agree. An
   item: { cat, eng ("itb", "any" or null), mq (the tool's question, or null),
   R (the tool's derive of it), stop (the step the model stops at before
   checking), start (the step it opens on), set (the tool's settings for
   the model), maskV (values hidden until the question is checked), q (the
   question), pic (a picture on the card), lines (the answer line, with
   @F0@ boxes), steps:[one] }.
   ===================================================================== */
const LVI_ = { sweet:0, mild:1, medium:2, spicy:3 };
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? (o.eng || "any") : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.solidO ? PC.solid(o.solidO) : (o.pic || ""), lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "",
    solidO:o.solidO || null, pickStop:o.pickStop || null };
}
/* the slips and nudges that would equal the answer at the places asked aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, post } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int, exact:o.exact };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why, pick:o.pick || null, sk:o.sk || null }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:o.dp == null ? null : (Array.isArray(o.dp) ? o.dp[i] : o.dp), tol:null,
    slips:keepOff((o.slips || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), nudges:keepOff((o.nudges || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), int:!!o.int }));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
  it.plines = lines;
  return it;
}
/* an angle in degrees and minutes: two boxes. o.v = the exact angle (degrees), o.slips / o.nudges in decimal degrees */
function DMS(o){
  const a = nearestMin(o.v);
  const fs = [{ t:"int", base:0, ans:a.d, dp:null, int:true, slips:[], nudges:[] }, { t:"int", base:1, ans:a.m, dp:null, int:true, slips:[], nudges:[] }];
  const line = `${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}<span class="dmsIn">@F0@<span class="dU">°</span>@F1@<span class="dU">′</span></span>`;
  const near = x => { const n = nearestMin(x); return n.d === a.d && n.m === a.m; };
  const it = itemOf(o, [line], stepOf(o.cat, "fields", { fields:fs, why:o.why, pick:o.pick || null, sk:o.sk || null,
    dms:{ v:o.v, d:a.d, m:a.m, slips:(o.slips || []).filter(s => isFinite(s.x) && !near(s.x)), nudges:(o.nudges || []).filter(s => isFinite(s.x) && !near(s.x)) } }));
  it.plines = [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@<span class="dU">°</span> @F1@<span class="dU">′</span>`];
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given); pics: the choices are pictures */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* ---------- the tools' settings for the model: no class votes, estimates or drags (they need the class) ---------- */
const ibSet = (tab, o) => Object.assign({ tab, sol:"mix", p2:"mix", p3:"mix", p4:"mix", dp:1, ar:"deg", pred:false, find:false, obj:true, hid:true, soh:false }, o || {});
const atSet = (tab, o) => Object.assign({ tab, k1:"mix", k2:"mix", k4:"all", k5:"mix", n5:"mix", obt:false, letters:"mix", dp:1, ar:"deg", pred:false, why:true, soh:false }, o || {});
/* the tools read their rounding from their own settings while making a question: set them first */
const useSet = (E, set) => { Object.assign(E.S.set, set); return set; };
/* an answer that sits on a rounding edge (x.x5) could fairly go either way on a calculator: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
const edgyMin = x => { const t = (x * 60) % 1; return Math.abs(t - .5) < .04; };
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
const EARLYMSG = w => `Very close, but you rounded ${w} before you finished. Keep the calculator's full value (or use Ans) and round only at the end.`;
const radV = { sin:Math.sin, cos:Math.cos, tan:Math.tan };
const radInv = { sin:Math.asin, cos:Math.acos, tan:Math.atan };
const R2D = 180 / Math.PI;
/* =====================================================================
   TRIGONOMETRY IN 3D — "solve 3-dimensional problems involving
   right-angled triangles". The solids and the towers are the Inside the
   Box tool's own (its contexts, its lengths, its keys). The model: the
   tool's tab 2 (two steps), tab 3 (angles in 3D) or tab 4 (towers and
   bearings) for THIS question, stopping before the answer, whose figures
   read "?". At Sweet and Mild a question starts with finding the
   triangle: click its three corners (s.pick), with the model held at the
   solid until the triangle is found.
   ===================================================================== */
const KVAL = { boxD:R => R.AG, pyrH:R => R.VO, pyrE:R => R.VB, tentD:R => R.AF, boxA:R => R.th, pyrA:R => R.thE, pyrF:R => R.thF, tentA:R => R.thR };
const SOLW = { box:"box", pyr:"pyramid", tent:"tent" };
/* a solid question from the tool: o = { kind, dp, ar, nice (whole-number corner to corner), not:[ctx ids] } */
function genT(o){
  const tab = /A$|F$/.test(o.kind) ? 3 : 2, set = useSet(IB, ibSet(tab, { dp:o.dp || 1, ar:o.ar || "deg", p2:tab === 2 ? o.kind : "mix", p3:tab === 3 ? o.kind : "mix" }));
  for(let t = 0; t < 300; t++){
    let q;
    if(o.nice && o.kind === "boxD"){ const ci = rnd(0, IB.CTXBOX.length - 1); q = { tab:2, kind:"boxD", c:ci, d:IB.dimsFor("box", IB.CTXBOX[ci], true) }; }
    else q = IB.makeQ(tab, set);
    if(!q || q.kind !== o.kind || !IB.okQ(q).ok) continue;
    const R = IB.derive(q), v = KVAL[o.kind](R);
    if(o.nice && !isInt(R.AG)) continue;
    if(o.not && o.not.includes(R.c.id + q.kind)) continue;
    if(tab === 3 ? (o.ar === "min" ? edgyMin(v) : edgy(v, 0)) : edgy(v, o.dp || 1)) continue;
    return { q, R, set };
  }
  return null;
}
const evalTri3 = (R, tri) => { const keep = IB.S.R; IB.S.R = R; try{ return IB.evalTri(tri); } finally { IB.S.R = keep; } };
const triKey = tri => tri.slice().sort().join("");
/* the triangle to find, for each kind: the one the tool lifts out (tri, ra), what makes another right triangle fine (hyp) or not, and the words */
const PICKS = {
  boxD:{ tri:["A", "C", "G"], ra:"C", hyp:["A", "G"], what:"has AG as its hypotenuse", hint:"AG must be its hypotenuse" },
  boxA:{ tri:["A", "C", "G"], ra:"C", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between AG and the floor" },
  pyrH:{ tri:["V", "O", "B"], ra:"O", only:true, what:"has the height VO as a side and the sloping edge VB as its hypotenuse", hint:"it needs the height VO and the sloping edge VB" },
  pyrE:{ tri:["V", "M", "B"], ra:"M", hyp:["V", "B"], what:"has the sloping edge VB as its hypotenuse", hint:"VB must be its hypotenuse" },
  pyrA:{ tri:["V", "O", "A"], ra:"O", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between VA and the base" },
  pyrF:{ tri:["V", "O", "M"], ra:"O", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at M, between VM and OM" },
  tentD:{ tri:["A", "C", "F"], ra:"C", hyp:["A", "F"], what:"has AF as its hypotenuse", hint:"AF must be its hypotenuse" },
  tentA:{ tri:["A", "M", "C"], ra:"M", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between AC and the floor" },
  first:{ box:{ tri:["A", "B", "C"], ra:"B", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" },
          pyr:{ tri:["A", "B", "C"], ra:"B", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" },
          tent:{ tri:["A", "M", "C"], ra:"M", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" } }
};
/* is this the triangle? { ok, ra, msg } (a right triangle that isn't the one we need is named and refused with the reason) */
function judgePick(R, spec, tri){
  const r = evalTri3(R, tri), first = String(r.msg).split(" Check:")[0];
  if(!r.right) return { ok:false, msg:r.msg };
  const ok = spec.only ? triKey(tri) === triKey(spec.tri) : spec.hyp.every(p => tri.includes(p)) && !spec.hyp.includes(r.ra);
  if(ok) return { ok:true, ra:r.ra, msg:`Yes. ${first}` };
  return { ok:false, msg:`${first} But it isn't the one we need here: ${spec.hint}.` };
}
const pickOf = (R, spec) => ({ spec, R, picked:[], done:false, first:null, tries:0, msg:"", tri:null, ra:null,
  ask:`First, find the triangle: click the three corners of the right triangle that ${spec.what}.` });
/* the words of the question */
function solidWords(R, kind, o){
  o = o || {};
  const d = R.d, U = v => `${vs(v)} ${R.u}`, c = R.c, nm = cap(c.nm);
  if(R.solK === "box"){
    const s = `${nm} is ${U(d.l)} long, ${U(d.w)} wide and ${U(d.h)} tall.`;
    if(o.first) return `${s} Find AC², the square of the diagonal across the floor. Keep it exact: no rounding.`;
    return kind === "boxD" ? `${s} How long is the line AG, from corner A to the opposite corner G?` : `${s} What angle θ does the line AG make with the floor ABCD?`;
  }
  if(R.solK === "pyr"){
    if(kind === "pyrH") return `${nm} has a square base ABCD ${U(d.s)} wide, and each sloping edge, such as VB, is ${U(d.e)} long. V is straight above O, the centre of the base. How tall is it: how long is VO?`;
    const s = `${nm} has a square base ABCD ${U(d.s)} wide and is ${U(d.h)} tall: V is straight above O, the centre of the base.`;
    if(o.first) return `${s} Find AC², the square of the diagonal of the base. Keep it exact.`;
    return kind === "pyrE" ? `${s} How long is each sloping edge, such as VB?` : kind === "pyrA" ? `${s} What angle θ does a sloping edge, VA, make with the base?`
      : `${s} M is the middle of BC. At what angle θ does the face VBC slope up from the base?`;
  }
  const s = kind === "tentA" && !o.first ? `${nm} is ${U(d.w)} wide across the front (AB) and ${U(d.h)} tall (MC, where M is the middle of AB).`
    : `${nm} is ${U(d.w)} wide across the front (AB), ${U(d.h)} tall (MC, where M is the middle of AB) and ${U(d.L)} long (BE).`;
  if(o.first) return `${s} Find AC², the square of the sloping edge at the front. Keep it exact.`;
  return kind === "tentD" ? `${s} How long is the line AF across the sloping roof, from corner A to the far end of the ridge, F?` : `${s} At what angle θ does the roof slope up from the floor?`;
}
/* the working, in words */
const sq = v => `${vs(v)}²`, ex = v => vs(Math.round(v * 1e4) / 1e4);
function tdWhy(R, kind, dp, ar){
  const d = R.d, u = R.u ? " " + R.u : "", A = x => ar === "min" ? `${angS(nearestMin(x))}` : `${Math.round(x)}°`;
  const fin = (x, w) => w === "ang" ? `${fx(x, 2)}°, which is ${A(x)} ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}` : `${fx(x, dp)}${u}`;
  if(kind === "boxD") return `On the floor, triangle ABC has its right angle at B: AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)} (keep it exact). Triangle ACG stands up on AC with its right angle at C, because CG stands straight up: AG² = AC² + CG² = ${ex(R.AC2)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG = √${ex(R.AG2)} ≈ ${fin(R.AG)}.`;
  if(kind === "boxA") return `First AC, across the floor: AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)}. In triangle ACG the right angle is at C, and θ is at A: CG (${vs(d.h)}${u}) is opposite and AC is adjacent, so tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} and θ ≈ ${fin(R.th, "ang")}.`;
  if(kind === "pyrH") return `O is the middle of the base, so OB is half the diagonal: OB² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Triangle VOB has its right angle at O (VO stands straight up): VO² = VB² − OB² = ${sq(d.e)} − ${ex(R.OA2)} = ${ex(R.VO2)}, so VO ≈ ${fin(R.VO)}.`;
  if(kind === "pyrE") return `On the face VBC, M is the middle of BC. Triangle VOM (right angle at O): VM² = ${sq(d.h)} + ${sq(d.s / 2)} = ${ex(R.VM2)}. Triangle VMB (right angle at M): VB² = VM² + MB² = ${ex(R.VM2)} + ${sq(d.s / 2)} = ${ex(R.VB2)}, so VB ≈ ${fin(R.VB)}. (Or straight down the middle: VB² = VO² + OB² = ${sq(d.h)} + ${ex(R.OA2)}, the same.)`;
  if(kind === "pyrA") return `OA is half the diagonal of the base: OA² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Triangle VOA has its right angle at O: tan θ = VO ÷ OA = ${vs(d.h)} ÷ √${ex(R.OA2)}, so θ ≈ ${fin(R.thE, "ang")}.`;
  if(kind === "pyrF") return `A face is measured at right angles to the edge it meets: from M, the middle of BC. OM is half the side, ${vs(d.s / 2)}${u}. Triangle VOM has its right angle at O: tan θ = ${vs(d.h)} ÷ ${vs(d.s / 2)}, so θ ≈ ${fin(R.thF, "ang")}.`;
  if(kind === "tentD") return `At the front, triangle AMC has its right angle at M: AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(R.AC2)} (keep it exact). The ridge CF runs straight back, at right angles to the front, so triangle ACF has its right angle at C: AF² = AC² + CF² = ${ex(R.AC2)} + ${sq(d.L)} = ${ex(R.AF2)}, so AF ≈ ${fin(R.AF)}.`;
  return `The roof is measured at right angles to the floor's edge, at the front: triangle AMC has its right angle at M, with AM half the width, ${vs(d.w / 2)}${u}. tan θ = MC ÷ AM = ${vs(d.h)} ÷ ${vs(d.w / 2)}, so θ ≈ ${fin(R.thR, "ang")}.`;
}
function tdSlips(R, kind, dp){
  const d = R.d, S = [], N = [];
  const early = (x, w) => N.push({ x, msg:EARLYMSG(w) });
  if(kind === "boxD"){
    S.push({ x:R.AC, msg:"That's AC, the diagonal of the floor: the first triangle. AG is the hypotenuse of the triangle that stands up on AC." });
    S.push({ x:Math.sqrt(d.l * d.l + d.h * d.h), msg:"That's the diagonal of the front face. AG goes through the middle of the box: it needs all three lengths." });
    S.push({ x:d.l + d.w + d.h, msg:"Lengths don't add like that: Pythagoras adds the SQUARES." });
    S.push({ x:Math.sqrt(d.l + d.w + d.h), msg:"Square each length before you add them." });
    early(Math.sqrt(Math.pow(rd(R.AC, 1), 2) + d.h * d.h), "AC");
  } else if(kind === "pyrH"){
    S.push({ x:Math.sqrt(d.e * d.e - d.s * d.s / 4), msg:"That uses half the side. From O the edge VB reaches B, a corner: OB is half the DIAGONAL of the base, not half the side." });
    S.push({ x:Math.sqrt(d.e * d.e + R.OA2), msg:"VB is the hypotenuse, the longest side: take OB² away from VB², don't add it." });
    S.push({ x:Math.sqrt(d.e * d.e - d.s * d.s), msg:"That takes away the whole side. OB is half the diagonal of the base." });
    early(Math.sqrt(d.e * d.e - Math.pow(rd(Math.sqrt(R.OA2), 1), 2)), "OB");
  } else if(kind === "pyrE"){
    S.push({ x:R.VM, msg:"That's VM, the height of the face (the slant height), from the middle of BC. The edge VB goes on to the corner B: one more triangle." });
    S.push({ x:Math.sqrt(d.h * d.h + d.s * d.s), msg:"From O to a corner is half the diagonal of the base, not the whole side." });
    S.push({ x:d.h + d.s / 2, msg:"Lengths don't add like that: Pythagoras adds the SQUARES." });
    early(Math.sqrt(Math.pow(rd(R.VM, 1), 2) + d.s * d.s / 4), "VM");
  } else if(kind === "tentD"){
    S.push({ x:R.AC, msg:"That's AC, the sloping edge at the front: the first triangle. AF is the hypotenuse of the triangle on the roof, ACF." });
    S.push({ x:Math.sqrt(d.w * d.w + d.L * d.L), msg:"That's the diagonal of the floor. AF climbs the roof: use AC (up the front) and CF (along the ridge)." });
    S.push({ x:Math.sqrt(d.h * d.h + d.L * d.L), msg:"That uses the height MC, but AF starts at the corner A: the front edge AC is the side to use." });
    early(Math.sqrt(Math.pow(rd(R.AC, 1), 2) + d.L * d.L), "AC");
  } else {
    const th = KVAL[kind](R), opp = { boxA:d.h, pyrA:d.h, pyrF:d.h, tentA:d.h }[kind];
    const adj = { boxA:Math.sqrt(R.AC2 || 0), pyrA:Math.sqrt(R.OA2 || 0), pyrF:d.s / 2, tentA:d.w / 2 }[kind];
    S.push({ x:90 - th, msg:"That's the angle with the vertical (90° − θ). An angle with the floor is measured from the floor." });
    if(kind === "boxA") S.push({ x:atanD(d.h / d.l), msg:"That uses the edge AB. The floor under AG is the diagonal AC: AG's shadow on the floor." }, { x:atanD(d.h / d.w), msg:"That uses an edge of the floor. The floor under AG is the diagonal AC: its shadow." });
    if(kind === "pyrA") S.push({ x:atanD(d.h / (d.s / 2)), msg:"That uses half the side (OM): that's the angle of a face. An edge VA meets the base at A, so use OA, half the diagonal." });
    if(kind === "pyrF") S.push({ x:atanD(d.h / Math.sqrt(R.OA2)), msg:"That uses OA, half the diagonal: that's the angle of an edge. A face is measured at right angles to its edge, from M." });
    if(kind === "tentA") S.push({ x:atanD(d.h / d.w), msg:"That uses the whole width. The top of the roof is above M, the middle: AM is half the width." });
    S.push({ x:atanD(adj / opp), msg:"That's tan⁻¹ upside down: from θ the height is opposite and the floor line is adjacent." });
    N.push({ x:Math.atan(opp / adj), msg:RADMSG });
  }
  return { slips:S, nudges:N };
}
/* the model: the tool's board for THIS question; held at the solid until the triangle is found */
const modelTD = (g, level, stop) => ({ eng:"itb", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, find:false, obj:true }), stop,
  maskV:["ans", "c", "c1", "c2", "c3", "c4"], view:/A$|F$/.test(g.q.kind) ? "Angles in 3D: find the triangle, lift it out" : "Two steps: find the triangle, lift it out", ctx:g.R.c.id + g.q.kind });
/* ---------- a length in two steps, or an angle with the floor ---------- */
function tdSolid(level, o){
  const L = LVI_[level], kind = o.kind, ang = /A$|F$/.test(kind), dp = o.dp || 1, ar = o.ar || "deg";
  const g = genT({ kind, dp, ar, nice:o.nice, not:o.not }); if(!g) return null;
  const R = g.R, sl = tdSlips(R, kind, dp), picking = L <= 1;
  const spec = PICKS[kind], lab = PC.solidLabels(R, {});
  const solidO = { R, view:"fr", lab:lab.lab, lines:lab.lines, arc:lab.arc, aria:`A ${SOLW[R.solK]} with its corners lettered` };
  const q = solidWords(R, kind) + (ang ? ` Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.` : ` Give your answer ${dpWords(dp)}.`);
  /* the calculator step would show the answer's decimals: Sweet stops just before it, Mild after the first triangle */
  const stop = L === 0 ? (ang ? "lift" : "up") : L === 1 ? ["floor", "first", "target"] : "target";
  const base = Object.assign({ cat:ang ? "td-ang" : "td-two", q, solidO, slips:sl.slips, nudges:sl.nudges, why:() => tdWhy(R, kind, dp, ar),
    pick:picking ? pickOf(R, spec) : null, pickStop:picking ? "solid" : null, sk:L === 3 ? sketchOf(solidSkOpts(R, kind)) : null }, L === 3 ? {} : modelTD(g, level, stop));
  if(ang && ar === "min") return DMS(Object.assign(base, { v:KVAL[kind](R), pre:"θ ≈" }));
  if(ang) return ONE(Object.assign(base, { ans:Math.round(KVAL[kind](R)), dp:0, unit:"°", pre:"θ ≈" }));
  return ONE(Object.assign(base, { ans:rd(KVAL[kind](R), dp), dp, unit:R.u, pre:{ boxD:"AG ≈", pyrH:"VO ≈", pyrE:"VB ≈", tentD:"AF ≈" }[kind] }));
}
/* ---------- the first length squared, kept exact ---------- */
function tdFirst(level, o){
  const L = LVI_[level], kind = o.kind;
  const g = genT({ kind, dp:1 }); if(!g) return null;
  const R = g.R, d = R.d, sol = R.solK, v = sol === "pyr" ? 2 * d.s * d.s : R.AC2;
  const lab = PC.solidLabels(R, { first:true });
  const solidO = { R, view:"fr", lab:lab.lab, lines:lab.lines, aria:`A ${SOLW[sol]} with its corners lettered` };
  const parts = sol === "box" ? [d.l, d.w] : sol === "pyr" ? [d.s, d.s] : [d.w / 2, d.h];
  const slips = [{ x:parts[0] + parts[1], msg:"Pythagoras adds the SQUARES of the two shorter sides." }, { x:Math.sqrt(v), msg:`That's AC. The question asks for AC²: ${ex(v)}, kept exact.` }];
  if(sol === "tent") slips.push({ x:d.w * d.w + d.h * d.h, msg:"From A to M is half the width, not the whole width." });
  const why = () => sol === "tent" ? `Triangle AMC at the front has its right angle at M (MC stands straight up), with AM half the width: AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(v)}. Leave it as AC² = ${ex(v)}: the next triangle needs AC², so there is nothing to round.`
    : `Triangle ABC on the ${sol === "box" ? "floor" : "base"} has its right angle at B: AC² = ${sq(parts[0])} + ${sq(parts[1])} = ${ex(v)}. Leave it as AC² = ${ex(v)}: the next triangle needs AC², so there is nothing to round.`;
  return ONE(Object.assign({ cat:"td-first", q:solidWords(R, kind, { first:true }), solidO, ans:v, dp:null, int:isInt(v), unit:R.u ? R.u + "²" : "", pre:"AC² =", slips, nudges:[], why,
    pick:L <= 1 ? pickOf(R, PICKS.first[sol]) : null, pickStop:L <= 1 ? "solid" : null }, modelTD(g, level, "target")));
}
/* ---------- Spicy: sketch it first (Jeff, 18 Dec 2026: "pick the matching sketch from four, as in Trig B"). The words come first; four
   sketches of the same solid (or tower) are offered, one matching the words and three with a real slip each (a length on the wrong
   edge, the line to find drawn to the wrong corner, an angle measured from the vertical or from an edge, east and west swapped).
   Choosing the right one puts it on the card and opens the answer box; a wrong one is named with the reason. Recorded (td-sketch);
   the question's mark is the answer's. ---------- */
const SKFL = { c:PC.COL.flr, w:2.4, dash:"6 4" }, SKUP = { c:PC.COL.ink, w:1.8, dash:"7 5" }, SKIN = { c:PC.COL.ink, w:2.6 };
function solidSketches(R, kind){
  const d = R.d, U = v => `${vs(v)} ${R.u}`, Un = v => `${vs(v)}\u00a0${R.u}`, nm = R.c.nm;
  const L = (a, b, t, o) => Object.assign({ a, b, t }, o || {}), ln = (a, b, o) => Object.assign({ a, b }, o || {});
  const right = PC.solidLabels(R, {});
  const sk = (lab, lines, arc, msg) => ({ o:{ lab, lines, arc:arc || null }, msg });
  let bad = [];
  if(R.solK === "box"){
    const labs = [L("A", "B", U(d.l)), L("B", "C", U(d.w)), L("C", "G", U(d.h))];
    const swapWH = d.w !== d.h ? [L("A", "B", U(d.l)), L("B", "C", U(d.h)), L("C", "G", U(d.w))] : null;
    const swapLH = d.l !== d.h ? [L("A", "B", U(d.h)), L("B", "C", U(d.w)), L("C", "G", U(d.l))] : null;
    const swapMsg = `That writes the lengths on the wrong edges: ${nm} is ${Un(d.h)} TALL, so ${Un(d.h)} goes on an upright edge (CG).`;
    if(kind === "boxD"){
      bad = [sk(labs, [ln("A", "F")], null, "That line is AF, across the front face. AG goes from A to the opposite corner G, through the middle of the box."),
        sk(labs, [ln("A", "C")], null, "That line is AC, across the floor. G is at the top, above C: AG climbs through the box."),
        sk(labs, [ln("A", "H")], null, "That line is AH, across the side face. AG goes from A to the opposite corner G, through the middle of the box.")];
      if(swapWH) bad[2] = sk(swapWH, [ln("A", "G")], null, swapMsg);
    } else {
      const lines = [ln("A", "G", SKIN), ln("A", "C", SKFL)];
      bad = [sk(labs, lines, { v:"G", p:"C", q:"A" }, "That angle is at G, between AG and the upright edge GC: measured from the vertical. The angle with the floor is at A, between AG and the floor line AC."),
        sk(labs, [ln("A", "G", SKIN)], { v:"A", p:"B", q:"G" }, "That's the angle between AG and the edge AB. The floor under AG is the diagonal AC (AG's shadow): the angle with the floor is between AG and AC.")];
      const sw = swapLH || swapWH; if(sw) bad.push(sk(sw, lines, { v:"A", p:"C", q:"G" }, swapMsg));
      else bad.push(sk(labs, [ln("A", "G", SKIN), ln("A", "D", SKFL)], { v:"A", p:"D", q:"G" }, "That's the angle between AG and the edge AD. The floor under AG is the diagonal AC: the angle with the floor is between AG and AC."));
    }
  } else if(R.solK === "pyr"){
    const sLab = L("A", "B", U(d.s)), diag = [L("A", "C", U(d.s), { at:.62 })], diagMsg = `That writes the width on the diagonal AC. The base is a square ${Un(d.s)} wide: that's its SIDE, AB.`;
    if(kind === "pyrH"){
      const tg = ln("V", "O", { dash:"7 5" });
      bad = [sk([sLab, L("V", "M", U(d.e), { at:.55 })], [tg, ln("V", "M", SKIN)], null, "That writes the sloping edge on VM, the slant height of the face (from the middle of BC). The EDGE VB runs to the corner B."),
        sk([L("V", "B", U(d.e), { at:.42 })].concat(diag), [tg, ln("A", "C", SKFL)], null, diagMsg),
        sk([sLab, L("V", "O", U(d.e), { in:true, at:.58 })], [ln("V", "O", SKUP), ln("V", "B")], null, "That gives the height and asks for the edge. The words give the sloping edge VB and ask for the height VO.")];
    } else {
      const hLab = L("V", "O", U(d.h), { in:true, at:.58 });
      if(kind === "pyrE") bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M")], null, "That line is VM, the slant height of the face. The sloping EDGE VB goes on to the corner B."),
        sk([hLab].concat(diag), [ln("V", "O", SKUP), ln("V", "B"), ln("A", "C", SKFL)], null, diagMsg),
        sk([sLab, L("V", "B", U(d.h), { at:.42 })], [ln("V", "O", { dash:"7 5" })], null, "That gives the edge and asks for the height. The words give the height VO and ask for the edge VB.")];
      else if(kind === "pyrA") bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN), ln("O", "A", SKFL)], { v:"V", p:"O", q:"A" }, "That angle is at the top, between VA and the upright VO: measured from the vertical. The angle with the base is at A, between VA and OA (VA's shadow)."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN), ln("O", "M", SKFL)], { v:"M", p:"O", q:"V" }, "That's the angle of the FACE VBC, at M. The words ask for the angle of the sloping edge VA, at A."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN)], { v:"A", p:"B", q:"V" }, "That's the angle between VA and the edge AB. The base under VA is OA (its shadow): the angle with the base is between VA and OA.")];
      else bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN), ln("O", "M", SKFL)], { v:"V", p:"O", q:"M" }, "That angle is at the top, from the upright VO: measured from the vertical. The face slopes up from the base at M, between OM and VM."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN), ln("O", "A", SKFL)], { v:"A", p:"O", q:"V" }, "That's the angle of the sloping EDGE VA. A face is measured at right angles to its bottom edge BC: at M, between OM and VM."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN)], { v:"M", p:"B", q:"V" }, "That's the angle between VM and MB, along the bottom edge of the face. The slope is measured at right angles to BC: between OM and VM.")];
    }
  } else {
    const wLab = L("A", "B", U(d.w), { at:.24 }), hLab = L("M", "C", U(d.h), { in:true, at:.3 });
    if(kind === "tentD"){
      const labs = [wLab, hLab, L("B", "E", U(d.L))];
      bad = [sk(labs, [ln("M", "C", SKUP), ln("A", "E")], null, "That line is AE, across the floor. F is the far end of the ridge, at the top: AF climbs across the roof."),
        sk(labs, [ln("M", "C", SKUP), ln("A", "C")], null, "That line is AC, the sloping edge at the front. AF goes on along the roof to the far end of the ridge, F."),
        d.h !== d.L ? sk([wLab, L("M", "C", U(d.L), { in:true, at:.3 }), L("B", "E", U(d.h))], [ln("M", "C", SKUP), ln("A", "F")], null, `That swaps the height and the length: ${nm} is ${Un(d.h)} tall (MC) and ${Un(d.L)} long (BE).`)
          : sk(labs, [ln("M", "C", SKUP), ln("A", "D")], null, "That line is AD, along the floor's edge. F is the far end of the ridge, at the top: AF climbs across the roof.")];
    } else {
      bad = [sk([wLab, hLab], [ln("M", "C", SKUP), ln("A", "M", SKFL)], { v:"C", p:"M", q:"A" }, "That angle is at the top, between the roof and the upright MC: measured from the vertical. The roof slopes up from the floor at A, between AM and AC."),
        sk([wLab, hLab], [ln("M", "C", SKUP)], { v:"A", p:"D", q:"C" }, "That's the angle between AC and AD, the floor's edge running back. The slope is measured straight across the front: between AM and AC."),
        sk([L("A", "M", U(d.w), { at:.5 }), hLab], [ln("M", "C", SKUP), ln("A", "M", SKFL)], { v:"A", p:"M", q:"C" }, `That writes the whole width on AM. ${cap(nm)} is ${Un(d.w)} wide across AB, so AM is only half of it.`)];
    }
  }
  const rightO = { lab:right.lab, lines:right.lines, arc:right.arc };
  return [{ o:rightO, ok:true }].concat(bad.slice(0, 3).map(b => Object.assign(b, { ok:false })));
}
/* the four as pictures: the right one first (they are shuffled when the item is made) */
function solidSkOpts(R, kind){
  return solidSketches(R, kind).map(x => ({ ok:x.ok, msg:x.msg || "", h:PC.solid({ R, view:"fr", lab:x.o.lab, lines:x.o.lines, arc:x.o.arc, W:300, H:205, fs:14, pad:26, aria:"A sketch" }) }));
}
function towerSkOpts(R, ask){
  const d = R.d, walk = R.kind === "walk", view = PC.towerView(R), P1 = R.P1[0], P2 = R.P2[0];
  const pic = o => PC.tower(Object.assign({ R, ask, W:300, H:205, fs:13, east:true, view }, o));
  const out = [{ ok:true, h:pic({}) }];
  out.push({ ok:false, h:pic({ mirror:true }), msg:walk ? "That walk goes west: the words say due east. Use the arrows N and E." : `That puts ${P2} on the ${d.dir > 0 ? "west" : "east"} side of the foot: the words say due ${d.dir > 0 ? "east" : "west"}. Use the arrows N and E.` });
  out.push({ ok:false, h:pic({ top:true }), msg:"Those angles are drawn at the top of the tower, from the vertical. An angle of elevation is at the person, up from the flat ground." });
  if(walk) out.push({ ok:false, h:pic({ swap:true }), msg:`That swaps the distances: ${P1} starts ${vs(d.d1)} m from the foot and then walks ${vs(d.d2)} m.` });
  else out.push({ ok:false, h:pic({ swap:true }), msg:`That gives each person the other's angle: ${P1} sees the top at ${d.a1}° and ${P2} at ${d.a2}°.` });
  return out;
}
const sketchOf = opts => ({ opts:shuffle(opts), first:null, done:false, tries:0, bad:[], msg:"",
  ask:"First, sketch it: which sketch matches the words? Click it." });
/* ---------- towers on flat ground: two observers, or a walk ---------- */
function genTower(o){
  const set = useSet(IB, ibSet(4, { dp:o.dp || 1, ar:o.ar || "deg", p4:o.kind }));
  for(let t = 0; t < 300; t++){ const q = IB.makeQ(4, set); if(q && q.kind === o.kind && IB.okQ(q).ok){ const R = IB.derive(q); if(o.test && !o.test(R)) continue; return { q, R, set }; } }
  return null;
}
function tdTower(level, o){
  const L = LVI_[level], dp = o.dp || 1, ar = o.ar || "deg", ask = o.ask;
  const kind = ask === "beta" || ask === "bearW" ? "walk" : ask === "h" ? pick(["se", "walk"]) : "se";
  const g = genTower({ kind, dp, ar, test:R => ask === "beta" ? !(ar === "min" ? edgyMin(R.beta) : edgy(R.beta, 0)) : ask === "h" ? !edgy(R.h, dp) : true }); if(!g) return null;
  const R = g.R, d = R.d, c = R.c, P1 = R.P1[0], P2 = R.P2[0], he = R.P1[1];
  const head = `${P1} stands ${vs(d.d1)} m due south of the foot of ${c.nm} and sees the top at an angle of elevation of ${d.a1}°.`;
  const sees2 = kind === "se" ? ` ${P2} stands due ${d.dir > 0 ? "east" : "west"} of the foot and sees the top at an angle of elevation of ${d.a2}°.` : "";
  const walk = kind === "walk" ? ` ${cap(he)} then walks ${vs(d.d2)} m due east.` : "";
  const hW = `h = ${vs(d.d1)} × tan ${d.a1}° ≈ ${fx(R.h, 2)} m`;
  const mod = stop => L >= 2 && L <= 2 ? { eng:"itb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop, maskV:["ans", "c", "c1", "c2", "c3", "c4", "h", "bf", "ab", "be", "br"], view:"Towers: two right triangles and a plan", ctx:c.id + kind }
    : L <= 1 ? { eng:"itb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop, maskV:["ans", "c", "c1", "h"], view:"Towers: the first right triangle", ctx:c.id + kind }
    : { ctx:c.id + kind, sk:sketchOf(towerSkOpts(R, ask)), pic:PC.tower({ R, ask, east:true }) };
  if(ask === "h") return ONE(Object.assign({ cat:"td-tower", q:`${head} How tall is ${c.the}? Give your answer ${dpWords(dp)}.`, ans:rd(R.h, dp), dp, unit:"m", pre:"height ≈",
    slips:[{ x:d.d1 / tanD(d.a1), msg:`You divided. The height is opposite the ${d.a1}° angle and ${vs(d.d1)} m is adjacent: tan ${d.a1}° = h ÷ ${vs(d.d1)}, so multiply.` },
      { x:d.d1 * tanD(90 - d.a1), msg:"That uses the angle from the vertical. The angle of elevation is measured from the ground." }],
    nudges:[{ x:d.d1 * Math.tan(d.a1 / R2D), msg:RADMSG }], why:() => `The tower stands straight up, so the right angle is at its foot: ${hW}.` }, mod("model")));
  if(ask === "ab") return ONE(Object.assign({ cat:"td-tower", q:`${head}${sees2} How far apart are ${P1} and ${P2}? Give your answer ${dpWords(dp)}.`, ans:rd(R.AB, dp), dp, unit:"m", pre:"distance ≈",
    slips:[{ x:d.d1 + R.BF, msg:`${P1} is south of the foot and ${P2} is ${d.dir > 0 ? "east" : "west"}: the right angle is at the foot, so use Pythagoras, not the sum.` },
      { x:R.BF, msg:`That's how far ${P2} is from the foot. Now the triangle on the ground: its right angle is at the foot.` }, { x:R.h, msg:"That's the height of the tower: the first triangle. Keep going." }],
    nudges:[{ x:Math.hypot(d.d1, rd(R.h, 1) / tanD(d.a2)), msg:EARLYMSG("the height") }],
    why:() => `First the height, from ${P1}: ${hW}. From ${P2}: the distance to the foot is h ÷ tan ${d.a2}° ≈ ${fx(R.BF, 2)} m. On the ground, south and ${d.dir > 0 ? "east" : "west"} meet at a right angle at the foot: AB = √(${vs(d.d1)}² + ${fx(R.BF, 2)}²) ≈ ${fx(R.AB, dp)} m.` }, mod("ground")));
  if(ask === "beta"){
    const base = { cat:"td-tower", q:`${head}${walk} From there, what is the angle of elevation of the top? Give it ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.`,
      slips:[{ x:atanD(R.h / d.d2), msg:`That uses the walk (${vs(d.d2)} m). The new distance to the foot is the hypotenuse of the triangle on the ground: √(${vs(d.d1)}² + ${vs(d.d2)}²).` },
        { x:atanD(R.h / (d.d1 + d.d2)), msg:"South and then east meet at a right angle: the new distance is found with Pythagoras, not by adding." }, { x:90 - R.beta, msg:"That's the angle from the vertical. An angle of elevation is measured from the ground." }],
      nudges:[{ x:Math.atan(R.h / R.BF), msg:RADMSG }],
      why:() => `The height: ${hW}. On the ground the walk east is at right angles to the line south, so the new distance to the foot is √(${vs(d.d1)}² + ${vs(d.d2)}²) ≈ ${fx(R.BF, 2)} m. Then tan β = h ÷ ${fx(R.BF, 2)}, so β ≈ ${ar === "min" ? angS(nearestMin(R.beta)) : Math.round(R.beta) + "°"}.` };
    Object.assign(base, mod("triB"));
    if(ar === "min") return DMS(Object.assign(base, { v:R.beta, pre:"angle ≈" }));
    return ONE(Object.assign(base, { ans:Math.round(R.beta), dp:0, unit:"°", pre:"angle ≈" }));
  }
  /* the bearing: of P2 from P1, or of the tower from where P1 walked to */
  const bear = Math.round(R.bear), phi = kind === "se" ? R.phi : R.psi;
  const q = kind === "se" ? `${head}${sees2} What is the bearing of ${P2} from ${P1}, to the nearest degree?` : `${head}${walk} What is the bearing of the tower from where ${he} is now, to the nearest degree?`;
  const why = kind === "se" ? `First the height (${hW}), then ${P2}'s distance from the foot, h ÷ tan ${d.a2}° ≈ ${fx(R.BF, 2)} m. From ${P1}, north points at the foot, and ${P2} is ${d.dir > 0 ? "east" : "west"} of it: tan φ = ${fx(R.BF, 2)} ÷ ${vs(d.d1)}, φ ≈ ${fx(R.phi, 1)}°, so the bearing is ${d.dir > 0 ? `${tb(bear)} (φ clockwise from north)` : `360° − φ ≈ ${tb(bear)}`}.`
    : `${cap(he)} is ${vs(d.d1)} m south and ${vs(d.d2)} m east of the foot, so the tower is north and west of ${R.P1[2]}: tan φ = ${vs(d.d2)} ÷ ${vs(d.d1)}, φ ≈ ${fx(R.psi, 1)}° west of north. The bearing is 360° − φ ≈ ${tb(bear)}.`;
  const slips = [{ x:90 - phi, msg:"That's the angle from east or west. A true bearing is measured clockwise from north." }];
  if(kind === "se" && d.dir > 0) slips.push({ x:360 - phi, msg:`${P2} is east of the foot: turn clockwise from north, φ, not 360° − φ.` });
  if(kind === "se" && d.dir < 0) slips.push({ x:phi, msg:`${P2} is west of the foot: turning clockwise from north to the west takes 360° − φ.` });
  if(kind === "walk") slips.push({ x:phi, msg:"The tower is to the north-west: clockwise from north that's 360° − φ." }, { x:180 - phi, msg:"Stand where you are and face north: the tower is ahead and to the left." });
  return ONE(Object.assign({ cat:"td-tower", q, ans:bear, dp:0, unit:"°", pre:"bearing ≈", slips, nudges:[], why:() => why }, mod("bear")));
}
/* ---------- spot the mistake ---------- */
function tdMis(level){
  const kind = pick(["boxD", "boxA", "pyrE", "pyrH", "tentD", "pyrA"]), g = genT({ kind, dp:1 }); if(!g) return null;
  const R = g.R, d = R.d, who = pick(NAMESP), u = R.u ? "\u00a0" + R.u : "", ang = /A$/.test(kind);
  let work, right, wrong;
  const W = { short:"Stopped after the first triangle", add:"Added the lengths, not their squares", half:"Used half the side, not half the diagonal", edge:"Used an edge, not the line on the floor",
    vert:"Measured θ from the vertical, not the floor", early:"Rounded the first length too early", face:"Used a face's slant height, not the edge", whole:"Used the whole width, not half of it" };
  if(kind === "boxD"){ right = pick(["short", "add"]); work = right === "short" ? `AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)}, so AG = √${ex(R.AC2)} ≈ ${fx(R.AC, 1)}${u}` : `AG = ${vs(d.l)} + ${vs(d.w)} + ${vs(d.h)} = ${vs(d.l + d.w + d.h)}${u}`; wrong = ["edge", "vert", "half"]; }
  else if(kind === "boxA"){ right = pick(["edge", "vert"]); const v = right === "edge" ? atanD(d.h / d.l) : 90 - R.th; work = right === "edge" ? `tan θ = ${vs(d.h)} ÷ ${vs(d.l)}, so θ ≈ ${fx(v, 1)}°` : `AC² = ${ex(R.AC2)}; tan θ = √${ex(R.AC2)} ÷ ${vs(d.h)}, so θ ≈ ${fx(v, 1)}°`; wrong = ["short", "add", "half"]; }
  else if(kind === "pyrE"){ right = "face"; work = `VM² = ${sq(d.h)} + ${sq(d.s / 2)} = ${ex(R.VM2)}, so the edge VB = √${ex(R.VM2)} ≈ ${fx(R.VM, 1)}${u}`; wrong = ["half", "add", "edge"]; }
  else if(kind === "pyrH"){ right = "half"; work = `VO² = ${sq(d.e)} − ${sq(d.s / 2)} = ${ex(d.e * d.e - d.s * d.s / 4)}, so VO ≈ ${fx(Math.sqrt(d.e * d.e - d.s * d.s / 4), 1)}${u}`; wrong = ["face", "short", "vert"]; }
  else if(kind === "tentD"){ right = "short"; work = `AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(R.AC2)}, so AF = √${ex(R.AC2)} ≈ ${fx(R.AC, 1)}${u}`; wrong = ["whole", "add", "edge"]; }
  else { right = "edge"; work = `tan θ = ${vs(d.h)} ÷ ${vs(d.s / 2)}, so θ ≈ ${fx(atanD(d.h / (d.s / 2)), 1)}°`; wrong = ["vert", "face", "short"]; }
  const opts = [W[right]].concat(wrong.map(k => W[k]));
  const lab = PC.solidLabels(R);
  /* the explanation names what went wrong, then gives the one line that puts it right (the full working is in the model) */
  const deg = x => `${fx(x, 1)}°, so θ ≈ ${Math.round(x)}°`;
  const FIX = {
    boxD:() => right === "short" ? `AC is only the diagonal of the floor. AG is the hypotenuse of triangle ACG, standing up on AC: AG² = AC² + CG² = ${ex(R.AC2)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG ≈ ${fx(R.AG, 1)}${u}.`
      : `Pythagoras adds the squares: AG² = ${sq(d.l)} + ${sq(d.w)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG ≈ ${fx(R.AG, 1)}${u}.`,
    boxA:() => right === "edge" ? `θ is measured to the line on the floor under AG, which is AC, not the edge AB: tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} ≈ ${deg(R.th)}.`
      : `√${ex(R.AC2)} ÷ ${vs(d.h)} is the tangent of the angle at G, with the vertical. At A: tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} ≈ ${deg(R.th)}.`,
    pyrE:() => `VM goes up the middle of a face: it is the slant height. The edge VB is the hypotenuse of triangle VMB: VB² = VM² + MB² = ${ex(R.VM2)} + ${sq(d.s / 2)} = ${ex(R.VB2)}, so VB ≈ ${fx(R.VB, 1)}${u}.`,
    pyrH:() => `B is a corner, so OB is half the DIAGONAL: OB² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Then VO² = ${sq(d.e)} − ${ex(R.OA2)} = ${ex(R.VO2)}, so VO ≈ ${fx(R.VO, 1)}${u}.`,
    tentD:() => `AC only gets up the front of the tent. AF is the hypotenuse of triangle ACF, along the roof: AF² = AC² + CF² = ${ex(R.AC2)} + ${sq(d.L)} = ${ex(R.AF2)}, so AF ≈ ${fx(R.AF, 1)}${u}.`,
    pyrA:() => `VA meets the base at A, so θ is in triangle VOA, with OA, half the diagonal (OA² = ${ex(R.OA2)}), not OM: tan θ = ${vs(d.h)} ÷ √${ex(R.OA2)} ≈ ${deg(R.thE)}.`
  };
  const why = () => FIX[kind]();
  const what = { boxD:"the length AG, corner to corner", boxA:"the angle θ that AG makes with the floor", pyrE:"the sloping edge VB", pyrH:"the height VO", tentD:"the length AF across the roof", pyrA:"the angle θ that the edge VA makes with the base" }[kind];
  return MC(Object.assign({ cat:"td-mis", q:`${who} found ${what} of ${R.c.the} in the picture. ${who}'s working:<span class="wk">${work}</span>What went wrong?`,
    solidO:{ R, view:"fr", lab:lab.lab, lines:lab.lines, arc:lab.arc }, opts, two:true, why }, level === "medium" ? modelTD(g, level, ang ? "lift" : "up") : { ctx:R.c.id + kind }));
}
/* =====================================================================
   THE SINE AND COSINE RULES — "apply the sine, cosine and area rules to
   any triangle". The triangles are the Any Triangle tool's own (its
   generators, its solved triangle, its keys). The model: the tool's tab 1
   (drop a height, h two ways, the full pair) or tab 2 (no full pair: swing
   to a right angle, the correction) for THIS question, stopping before
   the answer; naming and choosing questions show ANOTHER triangle.
   Conventions: the sine rule only ever finds an acute angle (NESA leaves
   the ambiguous case to Trigonometry D); obtuse angles in the cosine rule
   from Medium.
   ===================================================================== */
const ROLES3 = ["L", "R", "T"], OTH = { L:["R", "T"], R:["L", "T"], T:["L", "R"] };
/* names in the words: a side by its small letter (a) or as a segment (BC); an angle by its letter (A) or ∠A */
const IL = s => `<i class="mv">${s}</i>`;
const segOf = (R, r) => OTH[r].map(x => R.N(x)).sort().join("");
const sNm = (R, r, seg) => seg ? IL(segOf(R, r)) : IL(R.n(r));
const aNm = (R, r, seg) => seg ? `∠${IL(R.N(r))}` : IL(R.N(r));
const sNmT = (R, r, seg) => seg ? segOf(R, r) : R.n(r);
const aNmT = (R, r, seg) => seg ? `∠${R.N(r)}` : R.N(r);
const triName = R => ROLES3.map(r => R.N(r)).join("");
const AU = (R, v) => `${vs(v)} ${R.u}`;
/* the pieces a question gives, in words: the angles, then the sides */
function givenWords(R, seg){
  const g = R.g, out = [];
  ROLES3.forEach(r => { if(g["a" + r] != null) out.push(`${aNm(R, r, seg)} = ${vs(g["a" + r])}°`); });
  ROLES3.forEach(r => { if(g["s" + r] != null) out.push(`${sNm(R, r, seg)} = ${AU(R, g["s" + r])}`); });
  return out.length > 1 ? out.slice(0, -1).join(", ") + " and " + out[out.length - 1] : out[0];
}
const angWords = ar => ar === "min" ? "to the nearest minute" : "to the nearest degree";
/* a triangle question from the tool: tab 1 (sine rule) or 2 (cosine rule) or 3 (area rule); test(q, R) more conditions */
function genA(tab, o){
  const set = useSet(AT, atSet(tab, Object.assign({ dp:o.dp || 1, ar:o.ar || "deg", letters:o.letters || "mix", obt:!!o.obt }, o.set || {})));
  for(let t = 0; t < 400; t++){
    const q = AT.makeQ(tab, set);
    if(!q || q.tab !== tab || !AT.okQ(q).ok) continue;
    const R = AT.derive(q); if(!R.t || R.ans == null && tab !== 3) continue;
    if(o.test && !o.test(q, R)) continue;
    const isAng = q.f[0] === "a";
    if(isAng ? (o.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) : edgy(R.ans, o.dp || 1)) continue;
    /* never an answer that is already a number in the question */
    const ansS = isAng ? String(Math.round(R.ans)) : fx(R.ans, o.dp || 1);
    if(Object.keys(q.g).some(k => vs(q.g[k]) === ansS || vs(q.g[k]) === vs(rd(R.ans, o.dp || 1)))) continue;
    return { q, R, set };
  }
  return null;
}
/* ---------- the working, by rule (shared with the area questions and the problems in words) ---------- */
function ruleWork(R, dp, ar, seg){
  const t = R.t, g = R.g, X = R.f[1], u = R.u ? " " + R.u : "";
  const A = x => ar === "min" ? angS(nearestMin(x)) : `${Math.round(x)}°`;
  const fin = x => R.f[0] === "a" ? `${fx(x, 2)}°, which is ${A(x)} ${angWords(ar)}` : R.f === "area" ? `${fx(x, dp)}${u}²` : `${fx(x, dp)}${u}`;
  if(R.rule === "sine" || R.rule === "sineA"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P];
    let s = "";
    if(R.third) s += `First the third angle: ∠${R.N(R.third)} = 180° − ${OTH[R.third].map(r => vs(g["a" + r]) + "°").join(" − ")} = ${vs(R.thirdV)}°. `;
    s += `Side ${sNmT(R, P, seg)} = ${vs(sP)}${u} faces ∠${R.N(P)} = ${vs(aP)}°: a full pair. `;
    if(R.rule === "sine"){
      const aX = AT.roundA(t.a[X]);
      return s + `Side ${sNmT(R, X, seg)} faces ∠${R.N(X)} = ${vs(aX)}°, so ${sNmT(R, X, seg)} ÷ sin ${vs(aX)}° = ${vs(sP)} ÷ sin ${vs(aP)}° and ${sNmT(R, X, seg)} = ${vs(sP)} × sin ${vs(aX)}° ÷ sin ${vs(aP)}° ≈ ${fin(R.ans)}.`;
    }
    const sX = g["s" + X], sv = sX * sinD(aP) / sP;
    return s + `∠${R.N(X)} faces side ${sNmT(R, X, seg)} = ${vs(sX)}${u}, so sin ${R.N(X)} ÷ ${vs(sX)} = sin ${vs(aP)}° ÷ ${vs(sP)} and sin ${R.N(X)} = ${vs(sX)} × sin ${vs(aP)}° ÷ ${vs(sP)} ≈ ${fx(sv, 4)}. ${R.N(X)} = sin⁻¹(${fx(sv, 4)}) ≈ ${fin(R.ans)}. It faces the shorter side of the pair, so it is acute: the only answer.`;
  }
  if(R.rule === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    return `No full pair: two sides and the angle between them, so the cosine rule. ${sNmT(R, A0, seg)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}° ≈ ${fx(c2, 2)}, so ${sNmT(R, A0, seg)} ≈ ${fin(R.ans)}.`
      + (a > 90 ? ` cos ${vs(a)}° is negative, so the correction is added: the side is longer than Pythagoras would give.` : "");
  }
  if(R.rule === "cosA"){
    const [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], sx = g["s" + X];
    return `Three sides: the cosine rule for an angle. cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}) = ${fx(sp * sp + sw * sw - sx * sx, 2)} ÷ ${fx(2 * sp * sw, 2)} ≈ ${fx(R.cosV, 4)}, so ${R.N(X)} = cos⁻¹(${fx(R.cosV, 4)}) ≈ ${fin(R.ans)}.`
      + (R.cosV < 0 ? " The cosine is negative, so the angle is obtuse (and cos⁻¹ gives it straight away)." : "");
  }
  if(R.rule === "area"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0];
    return `The angle between the two sides is ∠${R.N(A0)} = ${vs(a)}°. Area = ½ × ${vs(sp)} × ${vs(sw)} × sin ${vs(a)}° ≈ ${fin(R.ans)}.`
      + (a > 90 ? ` The height falls outside the triangle when the angle is obtuse, but sin ${vs(a)}° = sin ${vs(180 - a)}° and the rule still works.` : "");
  }
  /* right-angle trigonometry */
  const ra = R.ra;
  if(R.f[0] === "a") return `There's a right angle at ${R.N(ra)}, so right-angle trigonometry is enough: ${R.fn} ${R.N(X)} = ${vs(g["s" + R.top])} ÷ ${vs(g["s" + R.bot])}, so ∠${R.N(X)} ≈ ${fin(R.ans)}.`;
  const A0 = R.ang;
  return `There's a right angle at ${R.N(ra)}, so right-angle trigonometry is enough: from ${vs(g["a" + A0])}°, the side we want is ${R.fn === "sin" ? "opposite" : "adjacent"} and ${vs(g["s" + ra])}${u} is the hypotenuse, so the answer is ${vs(g["s" + ra])} × ${R.fn} ${vs(g["a" + A0])}° ≈ ${fin(R.ans)}.`;
}
function ruleSlips(R, dp){
  const t = R.t, g = R.g, X = R.f[1], S = [], N = [];
  if(R.rule === "sine"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P], aX = AT.roundA(t.a[X]);
    const O = ROLES3.find(r => r !== X && r !== P), aO = t.a[O];
    S.push({ x:sP * sinD(aP) / sinD(aX), msg:"The fraction is upside down. The side you want goes on top with ITS angle: x ÷ sin(its angle) = the full pair." });
    S.push({ x:sP * sinD(aO) / sinD(aP), msg:`That pairs the side with an angle that doesn't face it. Each side goes with the angle opposite it.` });
    if(R.third) S.push({ x:sP * sinD(g["a" + OTH[R.third].find(r => r !== X)] || 1) / sinD(aP), msg:"Find the third angle first: every side needs the angle facing it." });
    N.push({ x:sP * Math.sin(aX) / Math.sin(aP), msg:RADMSG }, { x:sP * rd(sinD(aX), 2) / rd(sinD(aP), 2), msg:EARLYMSG("the sines") });
  } else if(R.rule === "sineA"){
    const P = R.pair, aP = g["a" + P] != null ? g["a" + P] : AT.roundA(t.a[P]), sP = g["s" + P], sX = g["s" + X], sv = sX * sinD(aP) / sP;
    S.push({ x:sv, msg:`That's sin ${R.N(X)}, not ${R.N(X)}: press SHIFT sin (sin⁻¹) to get the angle.` });
    S.push({ x:180 - R.ans, msg:"That's 180° minus the angle. This angle faces the shorter side, so it is acute." });
    const iv = sP * sinD(aP) / sX; if(iv <= 1) S.push({ x:asinD(iv), msg:"The fraction is upside down: sin(the angle) ÷ its side = sin(the pair's angle) ÷ the pair's side." });
    const rv = sX * Math.sin(aP) / sP; if(Math.abs(rv) <= 1) N.push({ x:Math.asin(rv), msg:RADMSG });
  } else if(R.rule === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    S.push({ x:c2, msg:`That's ${R.n(A0)}²: take the square root.` });
    S.push({ x:Math.sqrt(sp * sp + sw * sw + 2 * sp * sw * cosD(a)), msg:"The rule takes 2ab cos C AWAY. (When the angle is obtuse, cos C is negative, and taking it away makes the side longer.)" });
    const bad = (sp * sp + sw * sw - 2 * sp * sw) * cosD(a); if(bad > 0) S.push({ x:Math.sqrt(bad), msg:"Multiply 2ab by cos C first, then take it away: the calculator does × before −, so type it all in one go." });
    if(Math.abs(a - 90) > 6) S.push({ x:Math.sqrt(sp * sp + sw * sw), msg:`That's Pythagoras: it only works when the angle is 90°. This angle is ${vs(a)}°, so the cosine rule corrects it.` });
    N.push({ x:Math.sqrt(Math.max(0, sp * sp + sw * sw - 2 * sp * sw * Math.cos(a))), msg:RADMSG });
  } else if(R.rule === "cosA"){
    const [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], sx = g["s" + X];
    S.push({ x:R.cosV, msg:`That's cos ${R.N(X)}. Press SHIFT cos (cos⁻¹) to get the angle.` });
    const o1 = (sx * sx + sw * sw - sp * sp) / (2 * sx * sw), o2 = (sx * sx + sp * sp - sw * sw) / (2 * sx * sp);
    if(Math.abs(o1) <= 1) S.push({ x:acosD(o1), msg:`That's the angle at another corner. The side facing ${R.N(X)} is the one taken away: (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²).` });
    if(Math.abs(o2) <= 1) S.push({ x:acosD(o2), msg:`That's the angle at another corner. The side facing ${R.N(X)} is the one taken away: (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²).` });
    if(R.cosV < 0) S.push({ x:acosD(-R.cosV), msg:"The cosine is negative, so the angle is obtuse: keep the minus sign." });
    N.push({ x:Math.acos(R.cosV), msg:RADMSG });
  } else if(R.rule === "area"){
    const A0 = R.inc, [p, w] = R.sp, sp = g["s" + p], sw = g["s" + w], a = g["a" + A0];
    S.push({ x:sp * sw * sinD(a), msg:"Don't forget the ½: a triangle is half of a parallelogram." });
    S.push({ x:.5 * sp * sw, msg:`That's ½ab: the rule needs × sin ${R.N(A0)} as well (the height is ${vs(sw)} × sin ${vs(a)}°, not ${vs(sw)}).` });
    if(cosD(a) > 0) S.push({ x:.5 * sp * sw * cosD(a), msg:"The area rule uses sin, not cos: the height is b sin C." });
    N.push({ x:.5 * sp * sw * Math.sin(a), msg:RADMSG });
  } else if(R.rule === "right" && R.fn){
    if(R.f[0] === "a"){ const v = g["s" + R.top] / g["s" + R.bot]; N.push({ x:R.fn === "tan" ? Math.atan(v) : R.fn === "sin" ? Math.asin(v) : Math.acos(v), msg:RADMSG }); S.push({ x:90 - R.ans, msg:"That's the other acute angle." }); }
    else { const A0 = R.ang, h = g["s" + R.ra]; S.push({ x:h * (R.fn === "sin" ? cosD(g["a" + A0]) : sinD(g["a" + A0])), msg:"That's the other side: from the angle, opposite goes with sin and adjacent with cos." }); N.push({ x:h * (R.fn === "sin" ? Math.sin(g["a" + A0]) : Math.cos(g["a" + A0])), msg:RADMSG }); }
  }
  return { slips:S, nudges:N };
}
const atMask = ["ans", "ansS", "ansA", "ansT", "cRes", "a1", "a2", "cRes2"];
/* the model: the tool's tab for THIS question */
const modelAT = (g, view, stop) => ({ eng:"any", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, why:true }), stop, maskV:atMask, view, ctx:"" });
/* the model on ANOTHER triangle (for naming and choosing questions): tab, the tool's settings, where it stops */
function modelOther(tab, set, stop, view){
  const s = useSet(AT, atSet(tab, set || {}));
  for(let t = 0; t < 100; t++){ const q = AT.makeQ(tab, s); if(q && AT.okQ(q).ok) return { eng:"any", mq:q, R:AT.derive(q), set:Object.assign({}, s), stop:stop || "last", view }; }
  return {};
}
/* the answer: a side (dp), an angle (nearest degree, or minutes), an area (units²) */
function ansItem(base, R, dp, ar){
  const X = R.f[1], seg = base.seg;
  if(R.f === "area") return ONE(Object.assign(base, { ans:rd(R.ans, dp), dp, unit:R.u ? R.u + "²" : "", pre:"area ≈" }));
  if(R.f[0] === "a"){
    if(ar === "min") return DMS(Object.assign(base, { v:R.ans, pre:`${aNmT(R, X, seg)} ≈` }));
    return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:`${aNmT(R, X, seg)} ≈` }));
  }
  return ONE(Object.assign(base, { ans:rd(R.ans, dp), dp, unit:R.u, pre:`${sNmT(R, X, seg)} ≈` }));
}
const triPic = (R, o) => PC.tri(Object.assign({ R, unk:"x", aria:`Triangle ${triName(R)}` }, o || {}));
/* the question about a triangle, in words, with or without the picture */
function triQ(R, seg, dp, ar){
  const X = R.f[1], find = R.f[0] === "a" ? `Find ${seg ? aNm(R, X, true) : "angle " + aNm(R, X)}, ${angWords(ar)}.` : `Find ${sNm(R, X, seg)}, ${dpWords(dp)}.`;
  return `In triangle ${IL(triName(R))}, ${givenWords(R, seg)}. ${find}`;
}
/* ---------- the sine rule: a side, or an acute angle ---------- */
function scSine(level, o){
  const L = LVI_[level], kind = o.kind, dp = o.dp || 1, ar = o.ar || "deg", seg = !!o.seg;
  const g = genA(1, { dp, ar, set:{ k1:kind }, letters:L === 0 ? "abc" : "mix",
    test:(q, R) => q.kind === kind && (!o.v || q.v === o.v || (o.v === "third" && !!R.third)) && (o.v !== "direct" || !R.third) }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const stop = L === 0 ? "solve" : "rule";
  return ansItem(Object.assign({ cat:kind === "side" ? "sc-sine" : "sc-sineA", seg, q:triQ(R, seg, dp, ar) + (pic ? "" : " Sketch it first."), pic:pic ? triPic(R) : "",
    slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, seg) }, L === 3 ? {} : modelAT(g, "The sine rule: drop a height", stop)), R, dp, ar);
}
/* ---------- the cosine rule: a side from two sides and the angle between, or an angle from three sides ---------- */
function scCos(level, o){
  const L = LVI_[level], kind = o.kind, dp = o.dp || 1, ar = o.ar || "deg", seg = !!o.seg, obt = o.obt;
  const g = genA(2, { dp, ar, obt:!!obt, set:{ k2:kind }, letters:L === 0 ? "abc" : "mix",
    test:(q, R) => q.kind === kind && (obt !== "must" || (kind === "side" ? q.g.aL > 90 : R.ans > 90)) }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const stop = L === 0 ? "solve" : "rule";
  return ansItem(Object.assign({ cat:kind === "side" ? "sc-cos" : "sc-cosA", seg, q:triQ(R, seg, dp, ar) + (pic ? "" : " Sketch it first."), pic:pic ? triPic(R) : "",
    slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, seg) }, L === 3 ? {} : modelAT(g, kind === "side" ? "The cosine rule: Pythagoras, corrected" : "The cosine rule for an angle", stop)), R, dp, ar);
}
/* ---------- which side faces which angle? ---------- */
function scName(level){
  const g = genA(1, { dp:1, letters:level === "sweet" ? "abc" : "mix" }); if(!g) return null;
  const R = g.R, r = pick(ROLES3), segs = ROLES3.map(x => segOf(R, x));
  if(Math.random() < .5){
    return MC(Object.assign({ cat:"sc-name", q:`In triangle ${IL(triName(R))}, which side is ${IL(R.n(r))}?`, pic:triPic(R, { bare:true }),
      opts:segs.map(s => IL(s)), right:ROLES3.indexOf(r), keep:true, row:true,
      why:() => `Side ${R.n(r)} faces angle ${R.N(r)}: it is the side that doesn't touch ${R.N(r)}, ${segOf(R, r)}.` }, modelOther(1, { k1:"side" }, "pairs", "Pair each side with the angle facing it (another triangle)")));
  }
  return MC(Object.assign({ cat:"sc-name", q:`In triangle ${IL(triName(R))}, which angle faces the side ${IL(segOf(R, r))}?`, pic:triPic(R, { bare:true, mark:{ s:[r] } }),
    opts:ROLES3.map(x => "∠" + IL(R.N(x))), right:ROLES3.indexOf(r), keep:true, row:true,
    why:() => `${segOf(R, r)} joins ${OTH[r].map(x => R.N(x)).join(" and ")}, so the angle facing it is at the third corner, ${R.N(r)}. That's why it is called ${R.n(r)}.` },
    modelOther(1, { k1:"side" }, "pairs", "Pair each side with the angle facing it (another triangle)")));
}
/* ---------- acute, right or obtuse? (three sides: compare the squares first) ---------- */
function scKind(level){
  const want = pick(["acute", "obtuse", "obtuse", "acute", "right"]);
  let a, b, c;
  for(let t = 0; t < 200; t++){
    if(want === "right"){ const T = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]]), m = pick([1, 1, 2]); [a, b, c] = T.map(x => x * m); break; }
    a = rnd(4, 15); b = rnd(4, 15); c = rnd(Math.max(a, b) + 1, a + b - 1);
    const d = a * a + b * b - c * c;
    if(want === "acute" && d > 6 && d < a * b * .9) break;
    if(want === "obtuse" && d < -6) break;
  }
  const N3 = shuffle(pick(AT.LETTERS)), u = pick(["cm", "m"]), top = N3[2];
  const sides = shuffle([[N3[0] + N3[1], c], [N3[1] + N3[2], a], [N3[0] + N3[2], b]]);
  const words = sides.map(([s, v]) => `${IL(s.split("").sort().join(""))} = ${v} ${u}`);
  const big = `${N3[0]}${N3[1]}`.split("").sort().join(""), sum = a * a + b * b, cc = c * c;
  const why = `The largest angle faces the longest side, ${big} = ${c}. Compare its square with the other two squares added: ${c}² = ${cc} and ${a}² + ${b}² = ${sum}. ${cc < sum ? `${cc} is less, so ∠${top} is acute: the cosine rule takes something away` : cc > sum ? `${cc} is more, so ∠${top} is obtuse: the cosine rule adds something on` : "They are equal, so ∠" + top + " is a right angle: Pythagoras"}.`;
  return MC(Object.assign({ cat:"sc-kind", q:`A triangle has sides ${words.slice(0, 2).join(", ")} and ${words[2]}. Is its largest angle, ∠${IL(top)}, acute, a right angle or obtuse?`,
    opts:["Acute", "A right angle", "Obtuse"], right:want === "acute" ? 0 : want === "right" ? 1 : 2, keep:true, row:true, why:() => why },
    level === "spicy" ? {} : modelOther(2, { k2:"ang", obt:true }, "compare", "Three sides: compare the squares (another triangle)")));
}
/* ---------- which equation finds x? ---------- */
function scEq(level, o){
  const sine = o.rule === "sine", L = LVI_[level];
  const g = sine ? genA(1, { dp:1, set:{ k1:"side" }, letters:L === 0 ? "abc" : "mix", test:(q, R) => !R.third }) : genA(2, { dp:1, set:{ k2:"side" }, letters:"mix" }); if(!g) return null;
  const R = g.R, t = R.t, G = R.g, X = R.f[1];
  let opts;
  if(sine){
    const P = R.pair, aP = vs(G["a" + P]), sP = vs(G["s" + P]), aX = vs(AT.roundA(t.a[X])), O = ROLES3.find(r => r !== X && r !== P), aO = vs(AT.roundA(t.a[O]));
    const E = (n1, d1, n2, d2) => M(`${FRH(n1, d1)} = ${FRH(n2, d2)}`);
    opts = [E(XV, `sin ${aX}°`, sP, `sin ${aP}°`), E(XV, `sin ${aP}°`, sP, `sin ${aX}°`), E(XV, `sin ${aO}°`, sP, `sin ${aP}°`), E(XV, `sin ${aX}°`, `sin ${aP}°`, sP)];
  } else {
    const A0 = R.inc, [p, w] = R.sp, sp = vs(G["s" + p]), sw = vs(G["s" + w]), a = vs(G["a" + A0]);
    opts = [M(`${XV}² = ${sp}² + ${sw}² − 2 × ${sp} × ${sw} × cos ${a}°`), M(`${XV}² = ${sp}² + ${sw}² + 2 × ${sp} × ${sw} × cos ${a}°`),
      M(`${XV}² = ${sp}² + ${sw}²`), M(`${XV}² = ${sp}² + ${sw}² − ${sp} × ${sw} × cos ${a}°`)];
  }
  return MC(Object.assign({ cat:"sc-eq", q:`${triQ(R, false, 1, "deg").replace(/ Find [^.]*\./, "")} Which equation finds ${XV}, the side ${IL(R.n(X))}?`, pic:triPic(R), opts:distinct(opts), two:true,
    why:() => ruleWork(R, 1, "deg", false) }, L === 3 ? {} : modelAT(g, sine ? "The sine rule: drop a height" : "The cosine rule: Pythagoras, corrected", "rule")));
}
/* ---------- spot the mistake ---------- */
function scMis(level){
  const kind = pick(["sine", "sineA", "cosS", "cosA"]);
  const g = kind === "sine" ? genA(1, { dp:1, set:{ k1:"side" } }) : kind === "sineA" ? genA(1, { dp:1, set:{ k1:"ang" } }) : genA(2, { dp:1, obt:true, set:{ k2:kind === "cosS" ? "side" : "ang" } });
  if(!g) return null;
  const R = g.R, t = R.t, G = R.g, X = R.f[1], who = pick(NAMESP), u = R.u ? " " + R.u : "";
  const W = { pair:"Paired a side with an angle it doesn't face", upside:"The fraction is upside down", root:"Forgot to take the square root", order:"Took 2ab away before multiplying by cos C",
    inv:"Used cos (or sin) instead of cos⁻¹ (or sin⁻¹)", rad:"The calculator was in radians", sign:"Lost the minus sign of the cosine", other:"Took away the wrong side's square" };
  let right, work, pool;
  if(kind === "sine"){
    const P = R.pair, aP = G["a" + P] != null ? G["a" + P] : AT.roundA(t.a[P]), sP = G["s" + P], aX = AT.roundA(t.a[X]), O = ROLES3.find(r => r !== X && r !== P), aO = AT.roundA(t.a[O]);
    /* the radian slip only when it gives a believable length (a negative or tiny side would give itself away) */
    right = pick(sP * Math.sin(aX) / Math.sin(aP) > .3 * sP ? ["pair", "upside", "rad"] : ["pair", "upside"]);
    work = right === "pair" ? `${R.n(X)} = ${vs(sP)} × sin ${vs(aO)}° ÷ sin ${vs(aP)}° ≈ ${fx(sP * sinD(aO) / sinD(aP), 1)}${u}` : right === "upside" ? `${R.n(X)} = ${vs(sP)} × sin ${vs(aP)}° ÷ sin ${vs(aX)}° ≈ ${fx(sP * sinD(aP) / sinD(aX), 1)}${u}`
      : `${R.n(X)} = ${vs(sP)} × sin ${vs(aX)}° ÷ sin ${vs(aP)}° ≈ ${fx(sP * Math.sin(aX) / Math.sin(aP), 1)}${u}`;
    pool = ["root", "order", "inv", "sign"];
  } else if(kind === "sineA"){
    const P = R.pair, aP = G["a" + P], sP = G["s" + P], sX = G["s" + X], sv = sX * sinD(aP) / sP;
    right = pick(["inv", "upside"]);
    work = right === "inv" ? `sin ${R.N(X)} = ${vs(sX)} × sin ${vs(aP)}° ÷ ${vs(sP)}, so ${R.N(X)} ≈ ${fx(sv, 4)}` : `sin ${R.N(X)} = ${vs(sP)} × sin ${vs(aP)}° ÷ ${vs(sX)}, so ${R.N(X)} = sin⁻¹(…) ≈ ${(sP * sinD(aP) / sX) <= 1 ? fx(asinD(sP * sinD(aP) / sX), 1) + "°" : "Math ERROR"}`;
    pool = ["pair", "root", "order", "sign"];
  } else if(kind === "cosS"){
    const A0 = R.inc, [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], a = G["a" + A0], c2 = sp * sp + sw * sw - 2 * sp * sw * cosD(a);
    const can = (sp * sp + sw * sw - 2 * sp * sw) * cosD(a) > 0;
    const radOk = sp * sp + sw * sw - 2 * sp * sw * Math.cos(a) > Math.pow(.3 * Math.max(sp, sw), 2);
    right = pick((can ? ["root", "order"] : ["root"]).concat(radOk ? ["rad"] : []));
    work = right === "root" ? `${R.n(A0)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(c2, 1)}${u}`
      : right === "order" ? `${R.n(A0)}² = (${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)}) × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(Math.sqrt((sp * sp + sw * sw - 2 * sp * sw) * cosD(a)), 1)}${u}`
      : `${R.n(A0)}² = ${vs(sp)}² + ${vs(sw)}² − 2 × ${vs(sp)} × ${vs(sw)} × cos ${vs(a)}°, so ${R.n(A0)} ≈ ${fx(Math.sqrt(Math.max(0, sp * sp + sw * sw - 2 * sp * sw * Math.cos(a))), 1)}${u}`;
    pool = ["pair", "upside", "inv", "other"];
  } else {
    const [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], sx = G["s" + X];
    const o1 = (sx * sx + sw * sw - sp * sp) / (2 * sx * sw);
    right = R.cosV < 0 ? pick(["sign", "inv"]) : pick(["inv", "other"]);
    work = right === "inv" ? `cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}), so ${R.N(X)} ≈ ${fx(R.cosV, 4)}`
      : right === "sign" ? `cos ${R.N(X)} = (${vs(sp)}² + ${vs(sw)}² − ${vs(sx)}²) ÷ (2 × ${vs(sp)} × ${vs(sw)}) ≈ ${fx(-R.cosV, 4)}, so ${R.N(X)} ≈ ${fx(acosD(-R.cosV), 1)}°`
      : `cos ${R.N(X)} = (${vs(sx)}² + ${vs(sw)}² − ${vs(sp)}²) ÷ (2 × ${vs(sx)} × ${vs(sw)}), so ${R.N(X)} ≈ ${fx(acosD(o1), 1)}°`;
    pool = ["pair", "upside", "root"];
  }
  const opts = [W[right]].concat(shuffle(pool).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"sc-mis", q:`${who} answered this: <span class="qCtx">“${triQ(R, false, 1, "deg")}”</span> ${who}'s working: <span class="wk">${work}</span>What went wrong?`, pic:triPic(R), opts, two:true,
    why:() => ruleWork(R, 1, "deg", false) }, level === "medium" ? modelAT(g, kind[0] === "s" ? "The sine rule" : "The cosine rule", "rule") : {}));
}
/* ---------- a problem in words (sine or cosine rule) ---------- */
function genCtx(o){
  const set = useSet(AT, atSet(4, { k4:"all", dp:o.dp || 1, ar:o.ar || "deg" }));
  for(let t = 0; t < 400; t++){
    const q = AT.makeQ(4, set); if(!q || !AT.okQ(q).ok) continue;
    if(o.rules && !o.rules.includes(q.kind)) continue;
    const R = AT.derive(q); if(R.ans == null) continue;
    const ang = q.f[0] === "a";
    if(ang ? (o.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) : edgy(R.ans, o.dp || 1)) continue;
    return { q, R, set };
  }
  return null;
}
function ctxItem(level, o, cat){
  const L = LVI_[level], dp = o.dp || 1, ar = o.ar || "deg";
  const g = genCtx({ dp, ar, rules:o.rules }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), ang = R.f[0] === "a";
  const tail = R.f === "area" ? ` Give the area ${dpWords(dp)}.` : ang ? ` Give the angle ${angWords(ar)}.` : ` Give your answer ${dpWords(dp)}.`;
  return ansItem(Object.assign({ cat, seg:true, q:`${R.words}${tail} Sketch it first.`, pic:"", slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, ar, true) },
    L >= 3 ? { ctx:"c" + g.q.c } : Object.assign(modelAT(g, "Which rule? Sketch it, then choose", "rule"), { ctx:"c" + g.q.c })), R, dp, ar);
}
const scCtx = (level, o) => ctxItem(level, Object.assign({ rules:["sine", "sineA", "cosS", "cosA"] }, o || {}), "sc-ctx");
/* =====================================================================
   THE AREA RULE AND WHICH RULE? — "use the area rule to find the area of
   a triangle" and "choose the appropriate rule for problems involving
   non-right-angled triangles". The model: the Any Triangle tool's tab 3
   (half of base × height, the height is b sin C) for THIS question, or
   its tab 4 (sketch it, say what you know, why that rule) for ANOTHER
   problem when the question is which rule to use. Obtuse angles from
   Medium. The four choices always include right-angle trigonometry.
   ===================================================================== */
/* ---------- the area of a triangle from two sides and the angle between them ---------- */
function arArea(level, o){
  o = o || {};
  const L = LVI_[level], dp = o.dp || 1, seg = !!o.seg, obt = o.obt;
  const g = genA(3, { dp, obt:!!obt, letters:L === 0 ? "abc" : "mix", test:q => obt !== "must" || q.g.aL > 90 }); if(!g) return null;
  const R = g.R, sl = ruleSlips(R, dp), pic = o.pic !== false && L <= 2;
  const q = `In triangle ${IL(triName(R))}, ${givenWords(R, seg)}. Find the area of the triangle, ${dpWords(dp)}.${pic ? "" : " Sketch it first."}`;
  return ansItem(Object.assign({ cat:"ar-area", seg, q, pic:pic ? triPic(R, { areaLab:"Area = ?" }) : "", slips:sl.slips, nudges:sl.nudges, why:() => ruleWork(R, dp, "deg", seg) },
    L === 3 ? {} : modelAT(g, "The area rule: half of base × height", L === 0 ? "solve" : "rule")), R, dp, "deg");
}
/* ---------- which angle goes in ½ab sin C? ---------- */
function arIncl(level){
  const L = LVI_[level], g = genA(3, { dp:1, letters:L === 0 ? "abc" : "mix" }); if(!g) return null;
  const R = g.R, t = R.t, aR = Math.round(t.a.R), aL = R.g.aL, aT = 180 - aL - aR;
  if(aT < 15) return null;
  const R2 = Object.assign({}, R, { g:{ aL, aR, aT, sT:R.g.sT, sR:R.g.sR }, f:"" });
  const [p, w] = R.sp;
  return MC(Object.assign({ cat:"ar-incl", q:`To find the area of triangle ${IL(triName(R))} with Area = ½ × ${IL(R.n(p))} × ${IL(R.n(w))} × sin ( ? ), which angle goes in the brackets?`, pic:triPic(R2),
    opts:ROLES3.map(r => `∠${IL(R.N(r))} = ${vs(R2.g["a" + r])}°`).concat(["Any of them"]), right:0, keep:true, two:true,
    why:() => `The area rule uses two sides and the angle BETWEEN them: ${R.n(p)} and ${R.n(w)} meet at ${R.N("L")}, so Area = ½ × ${vs(R.g["s" + p])} × ${vs(R.g["s" + w])} × sin ${vs(aL)}° ≈ ${fx(R.area, 1)} ${R.u}².` },
    modelOther(3, {}, "rule", "The area rule: half of base × height (another triangle)")));
}
/* ---------- which rule? ---------- */
const RULEOPTS = ["Right-angle trigonometry", "The sine rule", "The cosine rule", "The area rule"];
const RULEI = { right:0, sine:1, sineA:1, cosS:2, cosA:2, area:3 };
function ruleWhy(R, seg){
  const k = R.rule, X = R.f[1];
  const head = { right:`There is a right angle, so right-angle trigonometry is enough: no need for the sine or cosine rule.`,
    sine:`A side and the angle facing it are both known (a full pair${R.third ? ", once the third angle is found" : ""}), and the side we want faces a known angle: the sine rule.`,
    sineA:`A full pair is known, and the angle we want faces a known side: the sine rule (the angle is acute, so there is only one).`,
    cosS:`No full pair: two sides and the angle between them, and the side we want faces that angle: the cosine rule.`,
    cosA:`Three sides and no angles: the cosine rule for an angle.`,
    area:`Two sides and the angle between them, and it asks for the area: the area rule, ½ab sin C.` }[k];
  return head + " Ask in this order: is there a right angle? Is there a full pair? Two sides and the angle between them, or three sides? Is it an area?";
}
function rightQ(level){
  const nm = AT.lettersFor({ letters:LVI_[level] === 0 ? "abc" : "mix" }), u = pick(["cm", "m"]);
  for(let t = 0; t < 100; t++){
    const aL = rnd(25, 65), kind = pick(["side", "side", "ang"]);
    const q = kind === "side" ? { tab:4, kind:"right", g:{ aR:90, aL, sR:AT.nice(6, 18) }, f:pick(["sL", "sT"]), nm, u }
      : { tab:4, kind:"right", g:{ aR:90, sL:AT.nice(3, 10), sR:AT.nice(11, 20) }, f:"aL", nm, u };
    const R = AT.derive(q); if(!R.t || !R.fn) continue;
    if(ROLES3.some(r => R.t.a[r] < 15)) continue;
    return { q, R };
  }
  return null;
}
function arRule(level){
  const L = LVI_[level];
  if(L >= 2){
    const g = genCtx({ dp:1 }); if(!g) return null;
    const R = g.R;
    return MC(Object.assign({ cat:"ar-rule", q:`<span class="qCtx">“${R.words}”</span> Which would you use to answer it?`, opts:RULEOPTS.slice(), right:RULEI[R.rule], keep:true, two:true,
      why:() => ruleWhy(R, true), ctx:"c" + g.q.c }, L === 2 ? Object.assign(modelOther(4, { k4:"all" }, "why", "Which rule? Ask in order (another problem)"), { ctx:"c" + g.q.c }) : { ctx:"c" + g.q.c }));
  }
  const want = pick(["right", "sine", "sine", "cosS", "cosA", "area", "right", "cosS"]);
  let R;
  if(want === "right"){ const r = rightQ(level); if(!r) return null; R = r.R; }
  else { const g = want === "area" ? genA(3, { dp:1 }) : want === "sine" ? genA(1, { dp:1, set:{ k1:pick(["side", "ang"]) } }) : genA(2, { dp:1, set:{ k2:want === "cosS" ? "side" : "ang" } }); if(!g) return null; R = g.R; }
  const X = R.f[1], what = R.f === "area" ? "the area" : R.f[0] === "a" ? `the angle θ at ${IL(R.N(X))}` : `the side ${XV}`;
  const pic = triPic(R, R.f === "area" ? { areaLab:"Area = ?" } : {});
  return MC(Object.assign({ cat:"ar-rule", q:`Which would you use to find ${what}?`, pic, opts:RULEOPTS.slice(), right:RULEI[R.rule], keep:true, two:true, why:() => ruleWhy(R, false) },
    modelOther(4, { k4:"all" }, "why", "Which rule? Ask in order (another problem)")));
}
/* ---------- a problem in words, any rule ---------- */
const arCtx = (level, o) => ctxItem(level, Object.assign({ rules:["sine", "sineA", "cosS", "cosA", "area", "right"] }, o || {}), "ar-ctx");
/* ---------- the area is known: a side ---------- */
function arBack(level, o){
  o = o || {};
  const L = LVI_[level], dp = o.dp || 1, g = genA(3, { dp, obt:L >= 2, letters:"mix" }); if(!g) return null;
  const R = g.R, G = R.g, a = G.aL, base = G.sT, area = rd(R.area, R.area > 60 ? 0 : 1), x = 2 * area / (base * sinD(a));
  if(edgy(x, dp) || Math.abs(x - G.sR) > 1.5) return null;
  const seg = true, X = "R", u = R.u;
  const q = `Triangle ${IL(triName(R))} has an area of ${vs(area)} ${u}². ${sNm(R, "T", seg)} = ${AU(R, base)} and ∠${IL(R.N("L"))} = ${vs(a)}°. Find ${sNm(R, X, seg)}, ${dpWords(dp)}.`;
  const why = () => `∠${R.N("L")} is between ${segOf(R, "T")} and ${segOf(R, "R")}, so Area = ½ × ${segOf(R, "T")} × ${segOf(R, "R")} × sin ${vs(a)}°: ${vs(area)} = ½ × ${vs(base)} × ${segOf(R, "R")} × sin ${vs(a)}°. Divide both sides by ½ × ${vs(base)} × sin ${vs(a)}°: ${segOf(R, "R")} = 2 × ${vs(area)} ÷ (${vs(base)} × sin ${vs(a)}°) ≈ ${fx(x, dp)} ${u}.`;
  return ONE(Object.assign({ cat:"ar-back", q, pic:L <= 2 ? triPic(Object.assign({}, R, { g:{ aL:a, sT:base }, f:"sR" }), { areaLab:`Area = ${vs(area)} ${u}²` }) : "",
    ans:rd(x, dp), dp, unit:u, pre:`${segOf(R, X)} ≈`,
    slips:[{ x:area / (base * sinD(a)), msg:"Don't lose the ½: multiply the area by 2 before you divide." }, { x:2 * area / base, msg:"Divide by sin of the angle as well: the area rule has × sin C in it." },
      { x:2 * area / (base * cosD(a)), msg:"The area rule uses sin, not cos." }, { x:2 * area * sinD(a) / base, msg:"sin C is multiplied in the rule, so divide by it to undo it." }],
    nudges:[{ x:2 * area / (base * Math.sin(a)), msg:RADMSG }], why }, L === 3 ? {} : modelOther(3, { obt:false }, "rule", "The area rule: half of base × height (another triangle)")));
}
/* ---------- spot the mistake ---------- */
function arMis(level){
  const g = genA(3, { dp:1, obt:true }); if(!g) return null;
  const R = g.R, G = R.g, [p, w] = R.sp, sp = G["s" + p], sw = G["s" + w], a = G.aL, who = pick(NAMESP), u = R.u;
  const aR = Math.round(R.t.a.R), R2 = Object.assign({}, R, { g:{ aL:a, aR, sT:G.sT, sR:G.sR }, f:"" });
  const W = { half:"Forgot the ½", other:"Used an angle that isn't between the two sides", cos:"Used cos instead of sin", rad:"The calculator was in radians", nosin:"Left out the sin of the angle" };
  /* the radian slip only when it gives a believable area (a negative one would give itself away) */
  const right = pick((cosD(a) > .05 ? ["half", "other", "cos"] : ["half", "other"]).concat(Math.sin(a) > .25 ? ["rad"] : []));
  const val = { half:sp * sw * sinD(a), other:.5 * sp * sw * sinD(aR), cos:.5 * sp * sw * cosD(a), rad:.5 * sp * sw * Math.sin(a) }[right];
  const ang = right === "other" ? aR : a, f = right === "cos" ? "cos" : "sin", hf = right === "half" ? "" : "½ × ";
  const work = `Area = ${hf}${vs(sp)} × ${vs(sw)} × ${f} ${vs(ang)}° ≈ ${fx(val, 1)} ${u}²`;
  const opts = [W[right]].concat(shuffle(Object.keys(W).filter(k => k !== right)).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"ar-mis", q:`${who} found the area of this triangle. ${who}'s working: <span class="wk">${work}</span>What went wrong?`, pic:triPic(R2), opts, two:true,
    why:() => ruleWork(R, 1, "deg", false) }, level === "medium" ? modelAT(g, "The area rule: half of base × height", "rule") : {}));
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Trigonometry in 3D: boxes and tents with the triangle to find first
   (Sweet); pyramids, two decimal places and a tower's height (Mild); no
   triangle given, minutes, towers seen from two places (Medium); bearings
   from a tower, the lengths in words only, mistakes (Spicy).
   Sine and cosine rules: names, a full pair given, acute only (Sweet); the
   third angle first, which equation (Mild); obtuse angles in the cosine
   rule, minutes, problems in words (Medium); words only, mistakes (Spicy).
   Area rule and which rule: which angle, the area, which rule from a
   picture (Sweet, Mild); obtuse angles, which rule from the words, the
   side from the area (Medium, Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  td:{
    sweet:[() => tdFirst("sweet", { kind:"boxD" }), () => tdSolid("sweet", { kind:"boxD", nice:true }), () => tdSolid("sweet", { kind:"boxA" }), () => tdSolid("sweet", { kind:"tentD" }), () => tdFirst("sweet", { kind:"tentD" }),
      () => tdSolid("sweet", { kind:"tentA" }), () => tdSolid("sweet", { kind:"boxD" }), () => tdSolid("sweet", { kind:"boxA" }), () => tdSolid("sweet", { kind:"tentD" }), () => tdSolid("sweet", { kind:"tentA" })],
    mild:[() => tdFirst("mild", { kind:"pyrE" }), () => tdSolid("mild", { kind:"pyrE" }), () => tdSolid("mild", { kind:"pyrA" }), () => tdSolid("mild", { kind:"boxD", dp:2 }), () => tdSolid("mild", { kind:"pyrF" }),
      () => tdSolid("mild", { kind:"pyrH" }), () => tdSolid("mild", { kind:"tentA" }), () => tdTower("mild", { ask:"h" }), () => tdSolid("mild", { kind:"tentD", dp:2 }), () => tdSolid("mild", { kind:"boxA" })],
    medium:[() => tdSolid("medium", { kind:"boxD", dp:2 }), () => tdSolid("medium", { kind:"boxA", ar:"min" }), () => tdSolid("medium", { kind:"pyrE", dp:2 }), () => tdTower("medium", { ask:"ab" }), () => tdSolid("medium", { kind:"pyrF", ar:"min" }),
      () => tdSolid("medium", { kind:"pyrH", dp:2 }), () => tdTower("medium", { ask:"beta" }), () => tdSolid("medium", { kind:"tentA", ar:"min" }), () => tdMis("medium"), () => tdSolid("medium", { kind:"tentD", dp:2 })],
    spicy:[() => tdTower("spicy", { ask:"bear" }), () => tdMis("spicy"), () => tdSolid("spicy", { kind:"pyrH", dp:2 }), () => tdSolid("spicy", { kind:"pyrA", ar:"min" }), () => tdTower("spicy", { ask:"beta", ar:"min" }),
      () => tdSolid("spicy", { kind:"boxD", dp:2 }), () => tdTower("spicy", { ask:"bearW" }), () => tdMis("spicy"), () => tdSolid("spicy", { kind:"boxA", ar:"min" }), () => tdTower("spicy", { ask:"ab", dp:2 })]
  },
  sc:{
    sweet:[() => scName("sweet"), () => scSine("sweet", { kind:"side", v:"direct" }), () => scKind("sweet"), () => scCos("sweet", { kind:"side" }), () => scSine("sweet", { kind:"ang" }),
      () => scEq("sweet", { rule:"sine" }), () => scCos("sweet", { kind:"ang" }), () => scSine("sweet", { kind:"side", v:"direct" }), () => scName("sweet"), () => scCos("sweet", { kind:"side" })],
    mild:[() => scName("mild"), () => scSine("mild", { kind:"side", v:"third" }), () => scSine("mild", { kind:"ang" }), () => scCos("mild", { kind:"side", dp:2 }), () => scKind("mild"),
      () => scCos("mild", { kind:"ang" }), () => scEq("mild", { rule:"cos" }), () => scSine("mild", { kind:"side", v:"third", dp:2 }), () => scCos("mild", { kind:"side" }), () => scSine("mild", { kind:"ang" })],
    medium:[() => scCos("medium", { kind:"side", obt:"must", dp:2 }), () => scSine("medium", { kind:"ang", ar:"min" }), () => scCos("medium", { kind:"ang", obt:"must", ar:"min" }), () => scKind("medium"), () => scSine("medium", { kind:"side", v:"third", dp:2, seg:true }),
      () => scCtx("medium"), () => scCos("medium", { kind:"side", obt:true, dp:2, seg:true }), () => scMis("medium"), () => scSine("medium", { kind:"side", dp:2 }), () => scCos("medium", { kind:"ang", obt:true, ar:"min" })],
    spicy:[() => scCtx("spicy", { dp:2 }), () => scCos("spicy", { kind:"ang", obt:"must", ar:"min", seg:true, pic:false }), () => scMis("spicy"), () => scSine("spicy", { kind:"ang", ar:"min", seg:true, pic:false }), () => scCos("spicy", { kind:"side", obt:"must", dp:2, seg:true, pic:false }),
      () => scCtx("spicy", { ar:"min" }), () => scSine("spicy", { kind:"side", v:"third", dp:2, seg:true, pic:false }), () => scMis("spicy"), () => scCos("spicy", { kind:"ang", obt:true, ar:"min", seg:true, pic:false }), () => scCtx("spicy", { dp:2 })]
  },
  ar:{
    sweet:[() => arIncl("sweet"), () => arArea("sweet"), () => arRule("sweet"), () => arArea("sweet"), () => arRule("sweet"),
      () => arIncl("sweet"), () => arArea("sweet"), () => arRule("sweet"), () => arArea("sweet"), () => arRule("sweet")],
    mild:[() => arArea("mild", { dp:2 }), () => arRule("mild"), () => arIncl("mild"), () => arArea("mild"), () => arRule("mild"),
      () => arArea("mild", { dp:2, seg:true }), () => arRule("mild"), () => arArea("mild"), () => arRule("mild"), () => arArea("mild", { seg:true })],
    medium:[() => arArea("medium", { obt:"must" }), () => arRule("medium"), () => arCtx("medium"), () => arArea("medium", { obt:true, dp:2, seg:true }), () => arRule("medium"),
      () => arBack("medium"), () => arCtx("medium", { dp:2 }), () => arMis("medium"), () => arArea("medium", { obt:"must", seg:true }), () => arRule("medium")],
    spicy:[() => arRule("spicy"), () => arCtx("spicy", { dp:2 }), () => arBack("spicy", { dp:2 }), () => arMis("spicy"), () => arCtx("spicy", { ar:"min" }),
      () => arArea("spicy", { obt:"must", dp:2, seg:true, pic:false }), () => arRule("spicy"), () => arBack("spicy"), () => arCtx("spicy", { dp:2 }), () => arMis("spicy")]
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
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].ans != null ? it.steps[0].ans : "") + "|" + String(it.pic).length;
/* never an answer that is already a number in the question: it reads as an echo */
function echoes(it){
  const s = it.steps[0]; if(s.t !== "fields" || s.dms) return false;
  const as = String(+(+s.fields[0].ans).toFixed(4)); if(as.length < 2) return false;
  const words = String(it.q).replace(/<[^>]+>/g, " ");
  return new RegExp("(^|[^\\d.])" + as.replace(".", "\\.") + "(?![.]?\\d)").test(words);
}
const MIXPAT = ["td", "sc", "ar", "td", "sc", "ar", "td", "sc", "ar", "sc"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["td", "sc", "ar"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(Math.min(take[k].length - 1, rnd(0, 2)), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !echoes(it) && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__TCQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = CFG.scope === "mix" ? items : spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: a tool's engine (Inside the Box or Any
   Triangle), its steps, its board, and the cards it puts on top of the
   board (the working, the calculator's keys). The steps that need the
   class (a vote, corners to click, a corner or a gate to drag) aren't
   part of the model. While a 3D question's triangle hasn't been found,
   the model waits at the solid (it.pickStop).
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled) return lastStepM();
  const s0 = MQ.steps[0];
  if(s0.pick && !s0.pick.done && MQ.pickStop && E.IDX[MQ.pickStop] != null) return Math.max(1, E.IDX[MQ.pickStop]);
  if(MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* steps that need the class (a vote, sorting, filling the gaps) aren't part of the model */
const DROP = { itb:new Set(["guess", "drag", "pick", "find"]), any:new Set(["guess", "drag"]) };
function dropSteps(eng){
  const st = E.ST, keep = st.filter(s => !DROP[eng].has(s.id));
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  /* the 3D tool remembers which step lifts the first triangle out, by number: count again now the steps have moved up */
  if(eng === "itb" && E.linkLifts) E.linkLifts();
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
  Object.assign(S, { vote:null, live:null, est:null, drag:null, tw:null, vtw:null, vOver:null, liftA:null, calc:false });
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
  try{ E.renderOverlay(); } catch(e){ if(window.__TCQ_DEBUG__) console.error(e); }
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
   places asked. A nudge and an unreadable or unfinished answer are free
   (the calculator in radians, a value rounded too early, decimal degrees
   where minutes were asked, minutes not rounded); a slip that matches a
   known mistake (the first triangle only, half the side for half the
   diagonal, the angle with the vertical, a side paired with the wrong
   angle, the square root forgotten, the ½ forgotten) says so.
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
  /* a slip or a nudge matches at the places the student typed, or at the places asked */
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  if(x < 0 && Math.abs(-x - f.ans) <= t2 + 1e-9) return { ok:false, why:"Check the sign." };
  return { ok:false };
}
const LBL_FIX = (tags, right) => {
  const g = Object.keys(right), hypG = g.find(k => right[k] === "hyp");
  if(tags[hypG] !== "hyp") return "The hypotenuse faces the right angle: it's the longest side. ";
  return "The opposite side is across from the angle (it doesn't touch it); the adjacent side touches the angle and isn't the hypotenuse. ";
};
function markFrac(s){
  const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
  if(a.err === "empty" || b.err === "empty") return { invalid:"Fill in both boxes: the top and the bottom of the fraction." };
  if(a.err || b.err) return { invalid:"Type a number in each box." };
  if(b.x === 0) return { invalid:"The bottom of a fraction can't be 0." };
  const v = a.x / b.x, F = s.frac;
  if(eqv(v, F.n / F.d)) return { ok:true, marks:[true, true] };
  const sl = (F.slips || []).find(o => eqv(v, o.n / o.d));
  return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
}
function markDms(s){
  const D0 = s.dms;
  let rawD = s.vals[0], rawM = s.vals[1];
  const sp = splitDMS(rawD); if(sp && empty(rawM)){ rawD = String(sp.d); rawM = String(sp.m); }
  const D = readNum(rawD), Mi = readNum(rawM);
  if(D.err === "empty" && Mi.err === "empty") return { invalid:"Type the degrees and the minutes." };
  if(D.err) return { invalid:D.err === "empty" ? "Type the degrees too." : "Type a number of degrees, like 38." };
  if(!Number.isInteger(D.x)){
    if(Mi.err === "empty" || Mi.x === 0){
      if(Math.abs(D.x - D0.v) < Math.max(.006, Math.pow(10, -D.dpW) * .6)) return { nudge:`That's the angle in decimal degrees. Write it in degrees and minutes: ${Math.floor(D0.v)}° and ${V(rd(D0.v - Math.floor(D0.v), 4))} of a degree, and a degree has 60 minutes.` };
      const nd = (D0.nudges || []).find(o => Math.abs(D.x - o.x) < .006); if(nd) return { nudge:nd.msg };
      const sl = (D0.slips || []).find(o => Math.abs(D.x - o.x) < .006);
      return { ok:false, marks:[false, false], fix:(sl ? sl.msg + " " : "") + s.why() };
    }
    return { invalid:"Type a whole number of degrees, then the minutes in the second box." };
  }
  if(Mi.err === "empty") return { invalid:"Type the minutes too (0 if there are none)." };
  if(Mi.err) return { invalid:"Type a number of minutes, like 41." };
  if(Mi.x < 0 || Mi.x >= 60) return { invalid:"The minutes must be from 0 to 59: a degree has 60 minutes." };
  const sv = D.x + Mi.x / 60, near = nearestMin(sv);
  if(!Number.isInteger(Mi.x)){
    if(near.d === D0.d && near.m === D0.m) return { nudge:"Nearly: round the minutes to a whole number." };
  }
  if(D.x === D0.d && Mi.x === D0.m) return { ok:true, marks:[true, true] };
  const same = o => { const n = nearestMin(o.x); return n.d === near.d && n.m === near.m; };
  const nd = (D0.nudges || []).find(same); if(nd) return { nudge:nd.msg };
  const sl = (D0.slips || []).find(same);
  const trunc = D.x === D0.d && Number.isInteger(Mi.x) && Mi.x === Math.floor((D0.v - D0.d) * 60 + 1e-9) && Mi.x !== D0.m;
  const msg = sl ? sl.msg : trunc ? `Round the minutes, don't just cut them off: ${V(rd((D0.v - D0.d) * 60, 2))}′ rounds to ${D0.m}′.` : "";
  return { ok:false, marks:[D.x === D0.d, Mi.x === D0.m], fix:(msg ? msg + " " : "") + s.why() };
}
function markStep(it, s){
  if(s.t === "label"){
    const t = s.tags, gs = Object.keys(s.right);
    if(gs.some(g => !t[g])) return { invalid:"Name all three sides first: click a side to change its name." };
    if(new Set(gs.map(g => t[g])).size < 3) return { nudge:"Each side has a different name: one hypotenuse, one opposite and one adjacent." };
    const marks = {}; gs.forEach(g => { marks[g] = t[g] === s.right[g]; });
    const ok = gs.every(g => marks[g]);
    return { ok, marks, fix:ok ? null : LBL_FIX(t, s.right) + s.why() };
  }
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a side first." };
    const ok = s.sel === s.ans;
    return { ok, marks:null, fix:ok ? null : s.why() };
  }
  if(s.frac) return markFrac(s);
  if(s.dms) return markDms(s);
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
function gapsHTML(s){
  const locked = s.last || s.skipped;
  return `<div class="gapS">` + s.tpl.split(/@G(\d+)@/).map((part, k) => {
    if(k % 2 === 0) return part;
    const j = +part, g = s.gaps[j], v = s.vals[j], m = markCls(s, j);
    return `<select class="gapSel${m}${v == null || v === "" ? " empty" : ""}" data-g="${j}" aria-label="gap ${j + 1}"${locked ? " disabled" : ""}><option value="">choose…</option>${g.opts.map((o, i) => `<option value="${i}"${String(v) === String(i) ? " selected" : ""}>${o}</option>`).join("")}</select>`;
  }).join("") + `</div>`;
}
/* 3D, Sweet and Mild: find the triangle first. The solid on the card has corners to click; three corners are judged at once (a
   right triangle that isn't the one we need is named and refused with the reason). Once found, the triangle stays shaded and
   the answer box appears. Recorded (td-find), but the question's mark is the answer's. */
const picking = s => !!(s.pick && !s.pick.done && !(s.last || s.skipped));
function pickHTML(s){
  const pk = s.pick, n = pk.picked.length;
  const msg = pk.msg ? `<div class="pickMsg bad">${pk.msg}</div>` : `<div class="typeHint">${n === 0 ? "Click a corner of the solid." : n === 1 ? "Two more corners…" : "One more corner…"} Click a corner again to take it back.</div>`;
  return `<div class="pickRow"><span class="pickSel" aria-live="polite">${n ? pk.picked.join(" ") : "&nbsp;"}</span>`
    + `<button class="pickBtn" type="button" data-pk="clear"${n ? "" : " disabled"}>Clear</button>`
    + (pk.tries ? `<button class="pickBtn go" type="button" data-pk="show">Show me the triangle</button>` : "") + `</div>` + msg;
}
function togglePick(s, c){
  const pk = s.pick; if(!pk || pk.done) return;
  if(pk.picked.length >= 3) pk.picked = [c];
  else if(pk.picked.includes(c)) pk.picked.splice(pk.picked.indexOf(c), 1);
  else pk.picked.push(c);
  pk.msg = "";
  if(pk.picked.length === 3){
    const r = judgePick(pk.R, pk.spec, pk.picked);
    if(r.ok){ pk.done = true; pk.tri = pk.picked.slice(); pk.ra = r.ra; pk.okMsg = r.msg; if(pk.first === null) pk.first = true; }
    else { pk.tries++; pk.msg = r.msg; if(pk.first === null) pk.first = false; }
  }
  paint();
  if(pk.done) focusAnswer();
  else { const el = $("qCard").querySelector(`.pkC[data-c="${c}"]`); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
}
function showPick(s){
  const pk = s.pick; if(!pk || pk.done) return;
  const r = judgePick(pk.R, pk.spec, pk.spec.tri);
  pk.picked = pk.spec.tri.slice(); pk.done = true; pk.tri = pk.picked.slice(); pk.ra = r.ra; pk.okMsg = "Here it is. " + r.msg.replace(/^Yes\. /, ""); pk.shown = true;
  if(pk.first === null) pk.first = false;
  paint(); focusAnswer();
}
/* 3D, Spicy: sketch it first. Four sketches; the right one goes on the card, a wrong one is named with the reason (td-sketch) */
const sketching = s => !!(s.sk && !s.sk.done && !(s.last || s.skipped));
function skHTML(s){
  const sk = s.sk;
  return `<div class="mcList pics skList">` + sk.opts.map((o, i) => {
    const bad = sk.bad.includes(i);
    return `<button class="mcOpt skOpt${bad ? " wrong" : ""}" type="button" data-sk="${i}"${bad ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
  }).join("") + `</div>` + (sk.msg ? `<div class="pickMsg bad">${sk.msg}</div>` : "")
    + (sk.tries ? `<div class="pickRow"><button class="pickBtn go" type="button" data-skshow>Show me the sketch</button></div>` : "");
}
function chooseSketch(s, i){
  const sk = s.sk; if(!sk || sk.done || sk.bad.includes(i)) return;
  const o = sk.opts[i];
  if(o.ok){ sk.done = true; sk.okMsg = sk.tries ? "That's the one. Now answer the question." : "Yes, that sketch matches the words. Now answer the question."; if(sk.first === null) sk.first = true; }
  else { sk.tries++; sk.bad.push(i); sk.msg = o.msg; if(sk.first === null) sk.first = false; }
  paint();
  if(sk.done) focusAnswer();
}
function showSketch(s){
  const sk = s.sk; if(!sk || sk.done) return;
  sk.done = true; sk.okMsg = "Here is the sketch that matches the words. Now answer the question."; if(sk.first === null) sk.first = false;
  paint(); focusAnswer();
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(picking(s)) return pickHTML(s);
  if(sketching(s)) return skHTML(s);
  let h = (s.pick && s.pick.done && !(s.last || s.skipped) ? `<div class="pickDone">✓ ${s.pick.okMsg}</div>` : "")
    + (s.sk && s.sk.done && !(s.last || s.skipped) ? `<div class="pickDone">✓ ${s.sk.okMsg}</div>` : "") + it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return h;
  const f0 = s.fields[0];
  if(s.frac) h += `<div class="typeHint">Type the top and the bottom of the fraction.</div>`;
  else if(s.dms) h += `<div class="typeHint">Degrees in the first box, minutes in the second. On the calculator, °′″ turns a decimal angle into degrees, minutes and seconds.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `: ${dpWord(f0.dp)} where it says ≈` : ""}.</div>`;
  else if(f0.dp === 0 && /°/.test(it.lines[0])) h += `<div class="typeHint">Give the angle to the nearest degree.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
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
  const pk = s.pick, pkOn = picking(s);
  if(it.solidO) it.pic = PC.solid(Object.assign({}, it.solidO, pkOn ? { pick:{ on:true, picked:pk.picked } } : {}, pk && pk.done && pk.tri ? { tri:{ pts:pk.tri, ra:pk.ra } } : {}));
  const skOn = sketching(s), showPic = it.pic && !skOn;
  let h = `<div class="qBody${s.t === "mc" || skOn ? " isMC" : ""}${qLen > 130 ? " long" : ""}${showPic ? " withPic" : ""}${pkOn ? " picking" : ""}${skOn ? " sketching" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(pkOn) h += `<div class="pickAsk">${pk.ask}</div>`;
  if(skOn) h += `<div class="pickAsk">${s.sk.ask}</div>`;
  if(showPic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped || pkOn || skOn ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped) && !pkOn && !skOn && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  card.querySelectorAll(".pkC").forEach(g => {
    g.addEventListener("click", () => togglePick(s, g.dataset.c));
    g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); togglePick(s, g.dataset.c); } });
  });
  card.querySelectorAll("[data-pk]").forEach(b => b.addEventListener("click", () => {
    if(b.dataset.pk === "show") showPick(s);
    else { s.pick.picked = []; s.pick.msg = ""; paint(); }
  }));
  card.querySelectorAll("[data-sk]").forEach(b => b.addEventListener("click", () => chooseSketch(s, +b.dataset.sk)));
  card.querySelectorAll("[data-skshow]").forEach(b => b.addEventListener("click", () => showSketch(s)));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), select[data-g]:not([disabled]), .pkC, .skOpt:not([disabled])");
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
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } if(s.pick && s.pick.first === null) s.pick.first = false; if(s.sk && s.sk.first === null) s.sk.first = false; });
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
   (an angle in degrees, minutes and seconds goes into the two boxes).
   ===================================================================== */
const CALC_KEY = "mmt.trigCQuiz.calc";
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
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, deg:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    const pair = lastInput.closest(".dmsIn");
    if(pair && s.dms){
      const ins = pair.querySelectorAll("input[data-v]"), a = Math.abs(v), d = Math.floor(a + 1e-12), m = Math.round((a - d) * 60 * 100) / 100;
      set(ins[0], String(d)); set(ins[1], String(m));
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
  "td-find":"Find the triangle in the solid", "td-sketch":"Sketch it first (3D)", "td-first":"The first length squared, kept exact", "td-two":"Two steps: a length in 3D", "td-ang":"An angle with the floor",
  "td-tower":"Towers: elevation and bearings", "td-mis":"Spot the mistake (3D)",
  "sc-name":"Which side faces which angle", "sc-sine":"The sine rule: a side", "sc-sineA":"The sine rule: an angle", "sc-cos":"The cosine rule: a side", "sc-cosA":"The cosine rule: an angle",
  "sc-kind":"Acute, right or obtuse?", "sc-eq":"Which equation finds x?", "sc-ctx":"Sine and cosine rules in words", "sc-mis":"Spot the mistake (sine and cosine rules)",
  "ar-incl":"Which angle goes in ½ab sin C", "ar-area":"The area rule", "ar-rule":"Which rule?", "ar-ctx":"Problems in words", "ar-back":"A side from the area", "ar-mis":"Spot the mistake (area rule)"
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
    /* finding the triangle (3D, Sweet and Mild) is recorded on its own: found first time, or not */
    if(s.pick){ cats["td-find"] = cats["td-find"] || [0, 0]; cats["td-find"][1]++; if(s.pick.first === true) cats["td-find"][0]++; }
    if(s.sk){ cats["td-sketch"] = cats["td-sketch"] || [0, 0]; cats["td-sketch"][1]++; if(s.sk.first === true) cats["td-sketch"][0]++; }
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
  td:{ sweet:`Boxes and tents. Each question starts with finding the right triangle inside the solid: click its three corners. Then the first length squared (kept exact), corner to corner, across a tent's roof, the angle with the floor. The model beside.`,
    mild:`Square pyramids too: the height, a sloping edge, the angle of an edge or a face; two decimal places; a tower's height. Find the triangle first. The model beside.`,
    medium:`Find the triangle yourself. Angles to the nearest minute, towers seen from two places (the distance between them, a new angle of elevation), spot the mistake. The model on request.`,
    spicy:`Words first: choose the sketch that matches them, then solve it. Bearings from a tower, the nearest minute, mistakes. No model.` },
  sc:{ sweet:`Which side faces which angle, the sine rule with a full pair given, the cosine rule for a side or an angle, acute, right or obtuse from three sides. Every angle acute. The model beside.`,
    mild:`The third angle first, the sine rule for an acute angle, which equation finds x, answers to 2 decimal places. The model beside.`,
    medium:`Obtuse angles in the cosine rule, angles to the nearest minute, sides named by their corners, problems in words, spot the mistake. The model on request.`,
    spicy:`Words only (sketch it yourself), obtuse angles, minutes, mistakes. No model.` },
  ar:{ sweet:`Which angle goes in ½ab sin C, the area of a triangle, and which rule finds x: right-angle trigonometry, the sine rule, the cosine rule or the area rule. Every angle acute. The model beside.`,
    mild:`The area to 2 decimal places, which rule from a picture, sides named by their corners. The model beside.`,
    medium:`Obtuse angles, which rule from the words, problems in words, a side from the area, spot the mistake. The model on request.`,
    spicy:`Choose the rule and solve it from the words, the side from the area, mistakes. No model.` },
  mix:{ sweet:`Trigonometry in 3D, the sine and cosine rules and the area rule, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, with minutes, obtuse angles and problems in words. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { td:"Ten questions on trigonometry in 3D: find the right triangle inside a solid, lift it out, lay it flat; two steps with Pythagoras, angles with the floor, and towers seen from two places.",
  sc:"Ten questions on the sine rule and the cosine rule: side a faces angle A; a full pair is the sine rule, two sides and the angle between them is the cosine rule.",
  ar:"Ten questions on the area rule and choosing the rule: ½ab sin C, and which of right-angle trigonometry, the sine rule, the cosine rule and the area rule to use.",
  mix:"Ten questions: trigonometry in 3D, the sine and cosine rules and the area rule, in turn." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar (in degrees).`;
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
window.__TCQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, PC, rd, startIdx, nearestMin, judgePick, togglePick, showPick,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
