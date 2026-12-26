/* =====================================================================
   PROPERTIES OF GEOMETRICAL FIGURES B — STUDENT QUIZZES (2026-12-20)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/geo-b-quiz/parts/*.js + pics.js + the teaching tools'
   engines (Enough to Be Sure, Same Shape, Any Size's Areas and volumes
   tab, All the Way Round), each wrapped in a factory of its own by
   tools/geo-b-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. Each page loads only the engines it needs.

   Five pages, one engine (window.GBQ.scope): Congruent Triangles ·
   Similar Triangles · Areas and Volumes of Similar Figures · Angles in
   Polygons · Mixed (all four in turn). Each runs Sweet to Spicy, ten
   questions, Stage 5 Path, MA5-GEO-P-01 (Properties of geometrical
   figures B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking it stops short of the answer;
   after checking it unlocks, and a wrong first answer plays it to the
   end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model at all.

   Answers: a choice, a number (a length, an angle, a scale factor as a
   fraction), the corners of a congruence or similarity statement in
   order (△ABC ≡ △QRP), and for a chain of reasoning one angle and one
   reason (chosen from the tool's bank of NSW reasons) for every step.
   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"geo-b-mixed-student-quiz", title:"Geometrical Figures B: Mixed", short:"Mixed", mastery:"geo-b-mixed" }, window.GBQ || {});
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
   HIDING THE ANSWER — the tools pass their values (v:…) and their step
   words (tip:…) through HIDE. The model stops before the step that gives
   the answer; a value it would show early is masked (it.mask, it.maskV),
   and any step words that would say it have it replaced by "?"
   (it.hideNums). The steps a quiz keeps but doesn't hand to the student
   (drag the pencils round) lose those words here.
   ===================================================================== */
const TIPFIX = { arcs:s => s.replace(/\s*Drag (each|the) pencil round\./g, "") };
function hideFor(k, s){
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  if(kind === "tip" && TIPFIX[id] && typeof s === "string") s = TIPFIX[id](s);
  const it = MQ; if(!it || it.settled) return s;
  const m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "tip" && it.tipSwap && typeof s === "string") it.tipSwap.forEach(([a, b]) => { s = s.split(a).join(b); });
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout|\\bmake|\\bso)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.etb = (function(HOOK){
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
     MATHS (DOM-free): the geometry core (figures, enlargements, turns and flips, matching corners),
     the pictures, the lattice shapes, the plans, and the questions. Later tools in the series
     (Properties of Geometrical Figures) copy the geometry core; a quiz or worksheet can cut this section.
     Model points are [x, y] with y up. A figure is a list of corners in order round the figure.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, rx = x => Math.round(x * 1e6) / 1e6;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places; a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, dp] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg ? MINUS : "") + g + (dp ? "." + dp : "");
  }
  const fx = (x, dp) => {
    const t = Math.abs(x).toFixed(dp), [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (x < 0 && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  };
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  const numKeys = v => String(v).split("").map(c => c === "." ? "dot" : c);
  const KEYCAP = { sqrt:["√"], sq:["x²"], cube:["x³"], shift:["SHIFT", "sh"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], frac:["a/b"] };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* turning and flipping: o = { r: degrees, m: mirror first (in the y-axis) } */
  function orient(p, o){ if(!o) return p; return rotP(o.m ? [-p[0], p[1]] : p, o.r || 0); }

  /* ---------------- figures ---------------- */
  function sArea(P){ let s = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  const areaOf = P => Math.abs(sArea(P));
  /* the sides in order: side i joins corner i to corner i + 1 */
  const sidesOf = P => P.map((p, i) => dist(p, P[(i + 1) % P.length]));
  /* the angle inside the figure at each corner, in degrees */
  function anglesOf(P){
    const n = P.length, s = sArea(P) >= 0 ? 1 : -1;
    return P.map((p, i) => {
      const v1 = sub2(P[(i + n - 1) % n], p), v2 = sub2(P[(i + 1) % n], p);
      let a = Math.atan2(cross2(v2, v1), dot2(v2, v1)) / D2R * s;
      if(a < 0) a += 360;
      return a;
    });
  }
  /* the enlargement from O with scale factor k */
  const enlarge = (p, O, k) => add2(O, mul2(sub2(p, O), k));
  /* is p strictly inside the polygon P? */
  function inPoly(p, P){
    let c = false;
    for(let i = 0, j = P.length - 1; i < P.length; j = i++){
      const a = P[i], b = P[j];
      if(((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])) c = !c;
    }
    if(!c) return false;
    for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; if(Math.abs(cross2(sub2(b, a), sub2(p, a))) < 1e-9 && dot2(sub2(p, a), sub2(p, b)) <= 1e-9) return false; }
    return true;
  }
  /* the matching: corner i of P goes to corner map[i] of Q. Similar if the angles match and every
     side is multiplied by the same number. Returns the scale factor, or null. */
  function simK(P, Q, map){
    const n = P.length, aP = anglesOf(P), aQ = anglesOf(Q);
    let k = null;
    for(let i = 0; i < n; i++){
      if(Math.abs(aP[i] - aQ[map[i]]) > 1e-6) return null;
      const j = (i + 1) % n, lp = dist(P[i], P[j]), lq = dist(Q[map[i]], Q[map[j]]);
      if(lp < 1e-9) return null;
      const kk = lq / lp;
      if(k == null) k = kk; else if(Math.abs(kk - k) > 1e-6 * Math.max(1, k)) return null;
    }
    return k;
  }
  /* every matching that goes round the figures in order (turned, or turned and flipped) */
  function maps(n){
    const out = [];
    for(let s = 0; s < n; s++){ out.push([...Array(n)].map((_, i) => (s + i) % n)); out.push([...Array(n)].map((_, i) => (s - i + n) % n)); }
    return out;
  }
  function findMatch(P, Q){ for(const m of maps(P.length)){ const k = simK(P, Q, m); if(k != null) return { map:m, k }; } return null; }

  /* ---------------- scale factors: a fraction n/d, kept exact ---------------- */
  const RAT = (n, d) => { d = d || 1; const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:n / d }; };
  /* a terminating decimal is shown as a decimal, anything else as a fraction */
  const termin = d => { while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
  const kText = k => k.d === 1 ? String(k.n) : termin(k.d) ? vs(k.v) : `${k.n}/${k.d}`;
  /* a length that may be a fraction of a whole number of units: shown as a number, or (if it recurs) a fraction */
  const lenText = (v, d) => isInt(v * 100) ? vs(v) : (d ? `${Math.round(v * d)}/${d}` : fx(v, 2));

  /* =====================================================================
     MATHS for Enough to Be Sure (DOM-free): moves that put one figure on another, the triangle
     builder (what a set of facts forces), and the questions. The geometry core above is Tool 1's.
     Model points are [x, y] with y up. A figure is a list of corners in order round the figure.
     ===================================================================== */
  const ABC = ["A", "B", "C", "D"];
  const LETTERS3 = [["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"], ["K", "L", "M"]];
  const LETTERS4 = [["P", "Q", "R", "S"], ["W", "X", "Y", "Z"], ["E", "F", "G", "H"], ["K", "L", "M", "N"]];
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const dirD = a => [cosD(a), sinD(a)];
  const angOf = v => Math.atan2(v[1], v[0]) / D2R;
  const circPts = (c, r, n) => [...Array(n || 44)].map((_, i) => { const a = i / (n || 44) * 2 * Math.PI; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  /* a triangle from its sides: A at the origin, B along the x-axis, C above. a = BC, b = CA, c = AB */
  function triFromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* the sides and angles of a triangle P = [A, B, C]: a = BC, b = CA, c = AB */
  function triData(P){ const s = sidesOf(P), an = anglesOf(P); return { c:s[0], a:s[1], b:s[2], A:an[0], B:an[1], C:an[2] }; }
  const okTri = (a, b, c) => a + b > c + .4 && b + c > a + .4 && a + c > b + .4;

  /* ---------------- the moves that put Q on top of P ----------------
     Corner i of Q goes to corner i of P. Slide Q's first corner onto P's, turn about it until the
     next side lies along P's, then, if Q is flipped over, flip it in that side. */
  function movesOf(P, Q){
    const t = sub2(P[0], Q[0]);
    const Q1 = Q.map(p => add2(p, t));
    const rot = angN(angOf(sub2(P[1], P[0])) - angOf(sub2(Q1[1], Q1[0])));
    const flip = Math.sign(sArea(P)) !== Math.sign(sArea(Q));
    return { t, rot, flip, piv:P[0].slice(), dir:norm(sub2(P[1], P[0])) };
  }
  /* Q part way through the moves: s, r, f from 0 to 1 for the slide, the turn and the flip */
  function poseMv(Q, mv, s, r, f){
    let R = Q.map(p => add2(p, mul2(mv.t, s)));
    if(r > 0) R = R.map(p => add2(mv.piv, rotP(sub2(p, mv.piv), mv.rot * r)));
    if(mv.flip && f > 0) R = R.map(p => { const d = sub2(p, mv.piv), al = mul2(mv.dir, dot2(d, mv.dir)), pe = sub2(d, al); return add2(mv.piv, add2(al, mul2(pe, 1 - 2 * f))); });
    return R;
  }
  /* all three moves in one go (e from 0 to 1): the slide, then the turn, then the flip */
  function poseAll(Q, mv, e){
    const hasT = Math.abs(mv.rot) > .5, hasF = mv.flip;
    const cuts = hasT && hasF ? [.38, .72] : hasT ? [.45, 1] : hasF ? [.5, .5] : [1, 1];
    return poseMv(Q, mv, ease(seg(e, 0, cuts[0])), hasT ? ease(seg(e, cuts[0], cuts[1])) : 0, hasF ? ease(seg(e, cuts[1], 1)) : 0);
  }
  const turnWord = r => `${Math.round(Math.abs(r))}° ${r > 0 ? "anticlockwise" : "clockwise"}`;

  /* ---------------- tab 1: shapes to move ---------------- */
  /* irregular quadrilaterals with corners on the grid (their sides are drawn without numbers) */
  const QUADS = [[[0, 0], [6, 0], [7, 3], [1, 4]], [[0, 0], [6, 0], [4, 4], [1, 3]], [[0, 0], [5, 1], [4, 5], [0, 3]], [[0, 0], [7, 0], [5, 3], [2, 4]], [[0, 0], [5, 0], [6, 4], [2, 3]]];
  const ROT15 = [30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
  function makeQ1(set){
    const fig = set.t1fig === "mix" ? pick(["tri", "tri", "quad", "circ"]) : set.t1fig;
    const same = set.t1same === "mix" ? Math.random() < .68 : set.t1same === "same";
    if(fig === "circ"){
      const r1 = rnd(4, 8) / 2; let r2 = r1;
      if(!same){ do { r2 = r1 + pick([-1, -.5, .5, 1]); } while(r2 < 1.5 || r2 > 4.5); }
      return { tab:1, fig, same, r1, r2 };
    }
    const ori = { r:pick(ROT15) * pick([1, -1]), m:Math.random() < .5 };
    if(fig === "quad"){ const qi = rnd(0, QUADS.length - 1); return { tab:1, fig, same, qi, mv:same ? null : pick([[1, 0], [0, 1], [-1, 0]]), ori }; }
    for(let t = 0; t < 300; t++){
      const a = rnd(4, 10), b = rnd(4, 10), c = rnd(5, 10);
      if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue;
      const P = triFromSides(a, b, c); if(Math.min(...anglesOf(P)) < 30) continue;
      let a2 = a;
      if(!same){ a2 = a + pick([1, -1]); if(!okTri(a2, b, c) || a2 === b || a2 === c) continue; if(Math.min(...anglesOf(triFromSides(a2, b, c))) < 22) continue; }
      return { tab:1, fig, same, s:[a, b, c], a2, ori };
    }
    return DEFQ[1]();
  }

  /* ---------------- tab 2: two congruent figures, turned and flipped ---------------- */
  function quadFromAngles(al, be, ga, r){
    const A = [0, 0], B = [1, 0], C = add2(B, mul2([cosD(180 - be), sinD(180 - be)], r));
    const d1 = [cosD(360 - be - ga), sinD(360 - be - ga)], d2 = [cosD(al), sinD(al)];
    const den = cross2(d1, d2); if(Math.abs(den) < 1e-9) return null;
    const s = cross2(sub2(A, C), d2) / den, t = cross2(sub2(A, C), d1) / den;
    if(!(s > .25 && t > .25)) return null;
    return [A, B, C, add2(C, mul2(d1, s))];
  }
  function makeQ2(set){
    const n = set.t2fig === "quad" ? 4 : set.t2fig === "tri" ? 3 : (Math.random() < .7 ? 3 : 4);
    const L = pick(n === 3 ? LETTERS3 : LETTERS4);
    let st, dir; do { st = rnd(0, n - 1); dir = pick([1, -1]); } while(st === 0 && dir === 1);
    const ori = { r:pick([1, -1]) * rnd(40, 165), m:Math.random() < .55 };
    if(n === 4) return { tab:2, n, qi:rnd(0, QUADS.length - 1), ori, L, st, dir };
    for(let t = 0; t < 300; t++){
      const a = rnd(4, 10), b = rnd(4, 10), c = rnd(5, 10);
      if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue;
      if(Math.min(...anglesOf(triFromSides(a, b, c))) < 30) continue;
      return { tab:2, n, s:[a, b, c], ori, L, st, dir };
    }
    return DEFQ[2]();
  }

  /* ---------------- tabs 3 and 4: the facts, and what they force ----------------
     A case is one of SSS, SAS, AAS, RHS (the tests) or SSA, AAA (not enough for congruent).
     For similar figures (tab 4) the second triangle's sides are the first's × k. */
  const TESTS_C = ["SSS", "SAS", "AAS", "RHS"], NOTS_C = ["SSA", "AAA"];
  const TESTS_S = ["AAA", "SSS", "SAS", "RHS"], NOTS_S = ["SSA"];
  const CASE_NAME = { SSS:"three sides", SAS:"two sides and the angle between them", AAS:"two angles and a matching side", RHS:"a right angle, the hypotenuse and one other side", SSA:"two sides and an angle that is not between them", AAA:"three angles" };
  const CASE_NAME_S = { AAA:"three angles equal (equiangular)", SSS:"three pairs of sides in the same ratio", SAS:"two pairs of sides in the same ratio and the angles between them equal", RHS:"right angles, and the hypotenuses and one other pair of sides in the same ratio", SSA:"two pairs of sides in the same ratio and an angle that is not between them" };
  function caseFor(pool){ return pick(pool); }
  function casePool(v, tests, nots){ if(v === "mix") return tests.concat(tests, nots); if(v === "tests") return tests; if(v === "not") return nots; return [v]; }
  /* a triangle for a case, with nice numbers: whole-number sides or whole-degree angles (multiples of 5) */
  function triForCase(cs, o){
    o = o || {};
    for(let t = 0; t < 600; t++){
      if(cs === "SSS"){
        const a = rnd(4, 9), b = rnd(4, 9), c = rnd(5, 10);
        if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue;
        const d = triData(triFromSides(a, b, c)); if(Math.min(d.A, d.B, d.C) < 32) continue;
        return { cs, a, b, c };
      }
      if(cs === "SAS"){
        const A = 5 * rnd(8, 20), b = rnd(4, 9), c = rnd(5, 10); if(b === c) continue;
        const P = [[0, 0], [c, 0], [b * cosD(A), b * sinD(A)]], d = triData(P); if(Math.min(d.B, d.C) < 28) continue;
        return { cs, A, b, c };
      }
      if(cs === "AAS"){
        const A = 5 * rnd(8, 17), B = 5 * rnd(8, 17), C = 180 - A - B; if(C < 35 || C === 90 || A === B || B === C || A === C) continue;
        const a = rnd(5, 10); return { cs, A, B, C, a };
      }
      if(cs === "RHS"){
        const c = rnd(6, 11), a = rnd(3, c - 2), h = Math.sqrt(c * c - a * a); if(h < 2.6 || a < 2.8 || Math.abs(h - a) < .6) continue;
        return { cs, c, a };
      }
      if(cs === "SSA"){
        const A = 5 * rnd(6, 9), c = rnd(7, 11), a = rnd(4, c - 1), lo = c * sinD(A); if(!(a > lo + .7 && a < c - .3)) continue;
        const dt = Math.sqrt(a * a - lo * lo); if(2 * dt < 1.6) continue;
        return { cs, A, c, a };
      }
      if(cs === "AAA"){
        const A = 5 * rnd(8, 17), B = 5 * rnd(8, 17), C = 180 - A - B; if(C < 35 || C === 90 || A === B || B === C || A === C) continue;
        return { cs, A, B, C, c1:rnd(4, 5), c2:rnd(7, 8) };
      }
    }
    return null;
  }
  function makeQ3(set){ const cs = caseFor(casePool(set.t3c, TESTS_C, NOTS_C)), T = triForCase(cs); return T ? Object.assign({ tab:3 }, T) : DEFQ[3](); }
  const K4 = [RAT(3, 2), RAT(2), RAT(5, 2), RAT(3), RAT(1, 2)];
  function makeQ4(set){
    const cs = caseFor(casePool(set.t4c, TESTS_S, NOTS_S));
    for(let t = 0; t < 40; t++){
      const T = triForCase(cs === "AAA" ? "AAA" : cs); if(!T) continue;
      const k = set.t4k === "whole" ? pick([RAT(2), RAT(3)]) : pick(K4);
      /* the second triangle's lengths: whole numbers or halves */
      const vals = [T.a, T.b, T.c].filter(v => v != null);
      if(vals.some(v => !isInt(v * k.v * 2))) continue;
      return Object.assign({ tab:4, k }, T);
    }
    return DEFQ[4]();
  }

  /* the construction for a case: the base, the rays, the arcs, where they meet, and the triangle(s).
     names: the corner letters [first, second, third]; k scales every length (tab 4). */
  function build(q, names, k, o){
    k = k || 1; o = o || {};
    const cs = q.cs, N = names, out = { cs, names:N, rays:[], arcs:[], meets:[], facts:[], pts:{} };
    const put = (n, p) => { out.pts[n] = p; };
    if(cs === "SSS"){
      const a = q.a * k, b = q.b * k, c = q.c * k, x = (b * b - a * a + c * c) / (2 * c), y = Math.sqrt(b * b - x * x);
      put(N[0], [0, 0]); put(N[1], [c, 0]); put(N[2], [x, y]); put(N[2] + "′", [x, -y]);
      out.base = [N[0], N[1], c];
      const tA = angOf([x, y]), tB = angOf([x - c, y]);
      out.arcs.push({ c:N[0], r:b, lab:`${N[2]}${N[0]}`, v:b, rng:[-tA - 20, tA + 20], hits:[tA, -tA] });
      out.arcs.push({ c:N[1], r:a, lab:`${N[1]}${N[2]}`, v:a, rng:[tB - 20, 360 - tB + 20], hits:[tB, 360 - tB] });
      out.meet = [N[2]]; out.flip = N[2] + "′";
    } else if(cs === "SAS"){
      const b = q.b * k, c = q.c * k, A = q.A, C = [b * cosD(A), b * sinD(A)];
      put(N[0], [0, 0]); put(N[1], [c, 0]); put(N[2], C); put(N[2] + "′", [C[0], -C[1]]);
      out.base = [N[0], N[1], c];
      out.rays.push({ from:N[0], ang:A, len:b * 1.45, mark:A, mirror:-A });
      out.arcs.push({ c:N[0], r:b, lab:`${N[0]}${N[2]}`, v:b, rng:[A - 22, A + 22], hits:[A], mrng:[-A - 22, -A + 22] });
      out.meet = [N[2]]; out.flip = N[2] + "′";
    } else if(cs === "AAS"){
      /* the side is opposite the first angle: base = the second and third corners */
      const a = q.a * k, B = q.B, C = q.C, A0 = [a * sinD(C) / sinD(q.A) * cosD(B), a * sinD(C) / sinD(q.A) * sinD(B)];
      put(N[1], [0, 0]); put(N[2], [a, 0]); put(N[0], A0); put(N[0] + "′", [A0[0], -A0[1]]);
      out.base = [N[1], N[2], a];
      const lB = dist([0, 0], A0), lC = dist([a, 0], A0);
      out.rays.push({ from:N[1], ang:B, len:lB * 1.3, mark:B, mirror:-B });
      out.rays.push({ from:N[2], ang:180 - C, len:lC * 1.3, mark:C, mirror:-(180 - C) });
      out.meet = [N[0]]; out.flip = N[0] + "′";
    } else if(cs === "RHS"){
      /* the right angle at the third corner; base = third to second (a leg); hypotenuse = first to second */
      const a = q.a * k, c = q.c * k, h = Math.sqrt(c * c - a * a);
      put(N[2], [0, 0]); put(N[1], [a, 0]); put(N[0], [0, h]); put(N[0] + "′", [0, -h]);
      out.base = [N[2], N[1], a];
      out.rays.push({ from:N[2], ang:90, len:h * 1.35, mark:90, mirror:-90, right:true });
      const t = angOf([-a, h]);
      out.arcs.push({ c:N[1], r:c, lab:`${N[0]}${N[1]}`, v:c, rng:[t - 18, t + 18], hits:[t], mrng:[-t - 18, -t + 18] });
      out.meet = [N[0]]; out.flip = N[0] + "′";
    } else if(cs === "SSA"){
      const A = q.A, c = q.c * k, a = q.a * k, lo = c * sinD(A), dt = Math.sqrt(a * a - lo * lo), t1 = c * cosD(A) + dt, t2 = c * cosD(A) - dt;
      put(N[0], [0, 0]); put(N[1], [c, 0]); put(N[2], mul2(dirD(A), t1)); put(N[2] + "₂", mul2(dirD(A), t2));
      out.base = [N[0], N[1], c];
      out.rays.push({ from:N[0], ang:A, len:t1 * 1.2, mark:A });
      const h1 = angOf(sub2(out.pts[N[2]], [c, 0])), h2 = angOf(sub2(out.pts[N[2] + "₂"], [c, 0]));
      out.arcs.push({ c:N[1], r:a, lab:`${N[1]}${N[2]}`, v:a, rng:[Math.min(h1, h2) - 16, Math.max(h1, h2) + 16], hits:[h1, h2] });
      out.meet = [N[2], N[2] + "₂"]; out.two = true;
    } else if(cs === "AAA"){
      const A = q.A, B = q.B, c1 = q.c1 * (k === 1 ? 1 : k), c2 = q.c2;
      const apex = c => { const s = c * sinD(B) / sinD(q.C); return mul2(dirD(A), s); };
      put(N[0], [0, 0]); put(N[1], [c1, 0]); put(N[2], apex(c1));
      put(N[1] + "₂", [c2, 0]); put(N[2] + "₂", apex(c2));
      out.base = [N[0], N[1], c1];
      out.rays.push({ from:N[0], ang:A, len:dist([0, 0], apex(c2)) * 1.12, mark:A });
      out.rays.push({ from:N[1], ang:180 - B, len:dist([c1, 0], apex(c1)) * 1.3, mark:B });
      out.meet = [N[2]]; out.any = true;
    }
    /* similar triangles (tab 4): only the triangle above the base is needed, so no flipped copy */
    if(o.upper){
      Object.keys(out.pts).forEach(n => { if(/′/.test(n)) delete out.pts[n]; });
      out.rays.forEach(r => { r.mirror = null; });
      out.arcs.forEach(a => { a.mrng = null; });
      out.flip = null;
      if(cs === "SSS"){
        const [aA, aB] = out.arcs;
        aA.rng = [-6, aA.hits[0] + 20]; aA.hits = [aA.hits[0]];
        aB.rng = [aB.hits[0] - 20, 186]; aB.hits = [aB.hits[0]];
      }
    }
    return out;
  }

  /* ---------------- tab 5: which test? ----------------
     Two triangles T1 and T2 (corner names, in matching order), the facts marked on them, the facts that
     come from the figure (a common side, vertically opposite angles, parallel lines, a shared angle),
     and the answer: congruent (≡) or similar (~) by a test, or not enough. */
  const LAYS = ["apart", "common", "cross", "nested"];
  const T5 = {
    apart:["c:SSS", "c:SAS", "c:AAS", "c:RHS", "s:AAA", "s:SSS", "s:SAS", "s:RHS", "n:SSA"],
    common:["c:SSS", "c:SAS", "c:RHS"],
    cross:["c:SAS", "c:AAS", "s:AAA", "s:SAS"],
    nested:["s:AAA", "s:SAS"]
  };
  function makeQ5(set){
    let lay = set.t5lay === "mix" ? pick(["apart", "apart", "common", "cross", "nested"]) : set.t5lay;
    let pool = T5[lay].filter(s => set.t5rel === "mix" || s[0] === set.t5rel[0]);
    if(!pool.length){ lay = "apart"; pool = T5.apart.filter(s => set.t5rel === "mix" || s[0] === set.t5rel[0]); }
    const tk = pick(pool), [rl, test] = tk.split(":"), rel = { c:"cong", s:"sim", n:"none" }[rl];
    for(let t = 0; t < 40; t++){
      const q = gen5(lay, rel, test);
      if(q) return q;
    }
    return DEFQ[5]();
  }
  /* the numbers for a question; the drawing is worked out from them in derive5.
     Every length on the page is a whole number (or a half); angles are whole degrees. */
  function intTri(lo, hi, minA){
    for(let t = 0; t < 400; t++){
      const a = rnd(lo, hi), b = rnd(lo, hi), c = rnd(lo, hi);
      if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue;
      const d = triData(triFromSides(a, b, c)); if(Math.min(d.A, d.B, d.C) < (minA || 30)) continue;
      return { a, b, c };
    }
    return null;
  }
  function gen5(lay, rel, test){
    const q = { tab:5, lay, rel, test, ori:{ r:pick([1, -1]) * rnd(50, 150), m:Math.random() < .5 }, L2:pick(LETTERS3), find:pick(["side", "side", "ang"]) };
    if(rel === "sim") q.k = pick([RAT(3, 2), RAT(2), RAT(5, 2), RAT(1, 2)]);
    if(lay === "apart"){
      const T = triForCase(rel === "none" ? "SSA" : test); if(!T) return null;
      if(rel === "sim" && [T.a, T.b, T.c].some(v => v != null && !isInt(v * q.k.v * 2))) return null;
      return Object.assign(q, { T });
    }
    if(lay === "common"){
      if(test === "RHS"){ const c = rnd(6, 10), a = rnd(3, c - 2); if(Math.sqrt(c * c - a * a) < 3.2) return null; return Object.assign(q, { c, a }); }
      /* a kite from △ABD: AB, AD, BD whole numbers; BD is the diagonal */
      const t = intTri(4, 9, 28); if(!t) return null;
      return Object.assign(q, { ab:Math.min(t.a, t.b), ad:Math.max(t.a, t.b), bd:t.c, find:test === "SSS" ? "ang" : "side" });
    }
    if(lay === "cross"){
      const t = intTri(3, 7, 32); if(!t) return null;
      if(rel === "sim") q.k = pick([RAT(3, 2), RAT(2), RAT(5, 2)]); else q.k = RAT(1);
      return Object.assign(q, { ac:t.a, bc:t.b, ab:t.c, find:"side" });
    }
    /* nested: △ADE inside △ABC, A at the top */
    const t = intTri(3, 6, 34); if(!t) return null;
    q.k = pick([RAT(2), RAT(5, 2), RAT(3), RAT(3, 2)]);
    if([t.a, t.b, t.c].some(v => !isInt(v * q.k.v * 2))) return null;
    return Object.assign(q, { ad:t.a, ae:t.b, de:t.c, find:"side" });
  }

  /* =====================================================================
     DEFAULT QUESTIONS, CHECKS AND DERIVE
     ===================================================================== */
  function makeQ(tab, set){ return [null, makeQ1, makeQ2, makeQ3, makeQ4, makeQ5][tab](set); }
  const DEFQ = {
    1:() => ({ tab:1, fig:"tri", same:true, s:[6, 5, 7], a2:6, ori:{ r:-120, m:true } }),
    2:() => ({ tab:2, n:3, s:[7, 5, 8], ori:{ r:-130, m:true }, L:["P", "Q", "R"], st:1, dir:1 }),
    3:() => ({ tab:3, cs:"SSS", a:5, b:6, c:7 }),
    4:() => ({ tab:4, cs:"SSS", a:4, b:5, c:6, k:RAT(3, 2) }),
    5:() => ({ tab:5, lay:"cross", rel:"cong", test:"SAS", ac:5, bc:4, ab:6, k:RAT(1), ori:{ r:0, m:false }, L2:["E", "D", "C"], find:"side" })
  };
  const qSig = q => JSON.stringify(q);
  function okQ(q){
    try { const R = derive(q); if(!R || R.bad) return { ok:false, msg:R && R.bad || "That doesn't make a triangle." }; } catch(e){ return { ok:false, msg:"That doesn't make a triangle." }; }
    return { ok:true };
  }
  /* letters for the second figure, matching the first's corners i = 0, 1, 2 (3) */
  const labOf = (q, n) => [...Array(n)].map((_, i) => q.L[((q.st + q.dir * i) % n + n) % n]);
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1){
      R.fig = q.fig; R.same = q.same;
      if(q.fig === "circ"){
        Object.assign(R, { r1:q.r1, r2:q.r2, c1:[0, 0], c2:[q.r1 + q.r2 + Math.max(q.r1, q.r2) * 1.6, 0] });
        R.P = circPts(R.c1, q.r1); R.Q = circPts(R.c2, q.r2); R.t = sub2(R.c1, R.c2);
        return R;
      }
      let P, P2;
      if(q.fig === "quad"){ P = QUADS[q.qi].map(p => p.slice()); P2 = P.map(p => p.slice()); if(!q.same){ P2[2] = add2(P2[2], q.mv); } }
      else { P = triFromSides(q.s[0], q.s[1], q.s[2]); P2 = q.same ? P : triFromSides(q.a2, q.s[1], q.s[2]); }
      const n = P.length, cP = cenOf(P), rP = Math.max(...P.concat(P2).map(p => dist(p, cP)));
      const home = add2(cP, [rP * 2.55 + 1.2, 0]), c2 = cenOf(P2);
      const Q = P2.map(p => add2(home, orient(sub2(p, c2), q.ori)));
      Object.assign(R, { P, P2, Q, n, home, rP, ori:q.ori, L:ABC.slice(0, n), mv:movesOf(P, Q) });
      R.sides = sidesOf(P).map(rx); R.qsides = sidesOf(Q).map(rx); R.whole = q.fig === "tri";
      /* where it misses (a look-alike) */
      const end = poseMv(Q, R.mv, 1, 1, 1);
      R.end = end; R.miss = end.map((p, i) => dist(p, P[i]));
      R.gapI = R.miss.indexOf(Math.max(...R.miss));
      return R;
    }
    if(q.tab === 2){
      const n = q.n;
      const P = n === 3 ? triFromSides(q.s[0], q.s[1], q.s[2]) : QUADS[q.qi].map(p => p.slice());
      const cP = cenOf(P), rP = Math.max(...P.map(p => dist(p, cP))), home = add2(cP, [rP * 2.55 + 1.2, 0]);
      const Q = P.map(p => add2(home, orient(sub2(p, cP), q.ori)));
      const lab = labOf(q, n);
      Object.assign(R, { n, P, Q, home, rP, L:ABC.slice(0, n), lab, Lset:q.L, ori:q.ori, mv:movesOf(P, Q), stmt:lab.join("") });
      R.sides = sidesOf(P).map(rx); R.angs = anglesOf(P).map(a => Math.round(a)); R.whole = n === 3;
      R.kE = 1.5;
      return R;
    }
    if(q.tab === 3){
      const B = build(q, ["A", "B", "C"]);
      Object.assign(R, { cs:q.cs, q, B, test:TESTS_C.includes(q.cs), tri:triData([B.pts.A, B.pts.B, B.pts.C]) });
      return R;
    }
    if(q.tab === 4){
      const B1 = build(q, ["A", "B", "C"], 1, { upper:true }), B2 = build(q, ["P", "Q", "R"], q.k.v, { upper:true });
      if(q.cs === "AAA"){ const c = q.c1 * q.k.v; B2.pts.Q = [c, 0]; B2.base[2] = c; B2.pts.R = mul2(dirD(q.A), c * sinD(q.B) / sinD(q.C)); B2.rays[1].len = dist([c, 0], B2.pts.R) * 1.3; B2.rays[0].len = dist([0, 0], B2.pts.R) * 1.25; }
      Object.assign(R, { cs:q.cs, q, B1, B2, k:q.k, test:TESTS_S.includes(q.cs), t1:triData([B1.pts.A, B1.pts.B, B1.pts.C]) });
      return R;
    }
    return derive5(q, R);
  }

  /* ---------------- tab 5: the figure ----------------
     Facts are written with corner names: a side ["A", "B"], an angle ["A", "B", "C"] (at B).
     f.a is on the first triangle and f.b the matching part of the second. */
  const sideNm = s => s[0] + s[1], angNm = a => a[0] + a[1] + a[2];
  function derive5(q, R){
    const P = {}, facts = [], imp = [], k = q.k ? q.k.v : 1;
    let T1, T2, mover = 2;
    Object.assign(R, { lay:q.lay, rel:q.rel, test:q.test, k:q.k || RAT(1), find:q.find });
    const sd = (T, i) => [T[i], T[(i + 1) % 3]], an = (T, i) => [T[(i + 2) % 3], T[i], T[(i + 1) % 3]];
    if(q.lay === "apart"){
      const T = q.T, cs = q.rel === "none" ? "SSA" : q.test, B = build(T, ["A", "B", "C"]);
      const p1 = [B.pts.A, B.pts.B, B.pts.C], base2 = cs === "SSA" ? [B.pts.A, B.pts.B, B.pts["C₂"]] : p1;
      const c1 = cenOf(p1), w1 = bbox(p1), cb = cenOf(base2), sc = q.rel === "sim" ? k : 1;
      const rad = Math.max(...base2.map(p => dist(p, cb))) * sc;
      const c2 = add2(c1, [(w1.x1 - w1.x0) / 2 + rad + 1.6, 0]);
      const p2 = base2.map(p => add2(c2, mul2(orient(sub2(p, cb), q.ori), sc)));
      T1 = ["A", "B", "C"]; T2 = q.L2.slice();
      T1.forEach((n, i) => { P[n] = p1[i]; P[T2[i]] = p2[i]; });
      R.mvBase = base2.map(p => mul2(sub2(p, cb), sc));
      const side = i => facts.push({ t:"len", a:sd(T1, i), b:sd(T2, i) });
      const ang = i => facts.push({ t:"angv", a:an(T1, i), b:an(T2, i) });
      if(cs === "SSS"){ side(0); side(1); side(2); }
      else if(cs === "SAS"){ side(0); side(2); ang(0); }
      else if(cs === "AAS"){ ang(0); ang(1); side(1); }
      else if(cs === "RHS"){ facts.push({ t:"ra", a:an(T1, 2), b:an(T2, 2) }); side(0); side(1); }
      else if(cs === "AAA"){ ang(0); ang(1); }
      else { side(0); side(1); ang(0); }
      R.ori = q.ori; R.sc = sc;
    } else if(q.lay === "common"){
      if(q.test === "RHS"){
        /* an isosceles triangle cut by its height AD: △ABD and △ACD, right angles at D */
        const h = Math.sqrt(q.c * q.c - q.a * q.a);
        Object.assign(P, { A:[0, h], D:[0, 0], B:[-q.a, 0], C:[q.a, 0] });
        T1 = ["A", "B", "D"]; T2 = ["A", "C", "D"];
        facts.push({ t:"tick", a:["A", "B"], b:["A", "C"], n:1 }, { t:"ra", a:["A", "D", "B"], b:["A", "D", "C"] });
        imp.push({ t:"common", s:["A", "D"] });
        R.ori = { r:0, m:true }; R.sc = 1;
      } else {
        /* a kite ABCD with its diagonal BD: △ABD and △CBD */
        const Ap = triFromSides(q.ad, q.ab, q.bd)[2];
        Object.assign(P, { B:[0, 0], D:[q.bd, 0], A:Ap, C:[Ap[0], -Ap[1]] });
        T1 = ["A", "B", "D"]; T2 = ["C", "B", "D"];
        facts.push({ t:"tick", a:["A", "B"], b:["C", "B"], n:1 });
        if(q.test === "SSS") facts.push({ t:"tick", a:["A", "D"], b:["C", "D"], n:2 });
        else facts.push({ t:"arc", a:["A", "B", "D"], b:["C", "B", "D"], n:1 });
        imp.push({ t:"common", s:["B", "D"] });
        R.ori = { r:180, m:true }; R.sc = 1;
      }
    } else if(q.lay === "cross"){
      /* AE and BD cross at C, so △ABC and △EDC have vertically opposite angles at C */
      const g = triData(triFromSides(q.bc, q.ac, q.ab)).C, a1 = 180 + g / 2, a2 = 180 - g / 2;
      P.C = [0, 0]; P.A = mul2(dirD(a1), q.ac); P.B = mul2(dirD(a2), q.bc);
      P.E = mul2(dirD(a1 + 180), q.ac * k); P.D = mul2(dirD(a2 + 180), q.bc * k);
      T1 = ["A", "B", "C"]; T2 = ["E", "D", "C"];
      imp.push({ t:"vert", a:["A", "C", "B"], b:["E", "C", "D"] });
      if(q.test === "SAS"){
        if(q.rel === "cong") facts.push({ t:"tick", a:["A", "C"], b:["E", "C"], n:1 }, { t:"tick", a:["B", "C"], b:["D", "C"], n:2 });
        else facts.push({ t:"len", a:["A", "C"], b:["E", "C"] }, { t:"len", a:["B", "C"], b:["D", "C"] });
      } else {
        imp.push({ t:"par", l1:["A", "B"], l2:["E", "D"], a:["C", "A", "B"], b:["C", "E", "D"], word:"alternate" });
        if(q.test === "AAS") facts.push({ t:"tick", a:["A", "B"], b:["E", "D"], n:1 });
        else imp.push({ t:"par2", a:["C", "B", "A"], b:["C", "D", "E"], word:"alternate" });
      }
      R.ori = { r:180, m:false }; R.sc = k;
    } else {
      /* nested: A at the top, D on AB and E on AC; △ADE inside △ABC */
      const pT = triFromSides(q.de, q.ae, q.ad), ang = triData(pT).A;
      P.A = [0, 0]; P.D = mul2(dirD(-90 - ang / 2 - 6), q.ad); P.E = mul2(dirD(-90 + ang / 2 - 6), q.ae);
      P.B = mul2(P.D, k); P.C = mul2(P.E, k);
      T1 = ["A", "D", "E"]; T2 = ["A", "B", "C"]; mover = 1;
      imp.push({ t:"shared", a:["E", "A", "D"], b:["C", "A", "B"] });
      if(q.test === "SAS") facts.push({ t:"len", a:["A", "D"], b:["A", "B"] }, { t:"len", a:["A", "E"], b:["A", "C"] });
      else imp.push({ t:"par", l1:["D", "E"], l2:["B", "C"], a:["A", "D", "E"], b:["A", "B", "C"], word:"corresponding" });
      R.ori = { r:0, m:false }; R.sc = 1 / k;
    }
    R.P = P; R.T1 = T1; R.T2 = T2; R.facts = facts; R.imp = imp; R.mover = mover;
    R.sym = q.rel === "cong" ? "≡" : q.rel === "sim" ? "~" : "";
    R.len = s => rx(dist(P[s[0]], P[s[1]]));
    R.angv = a => { const v1 = sub2(P[a[0]], P[a[1]]), v2 = sub2(P[a[2]], P[a[1]]); return Math.abs(Math.atan2(cross2(v1, v2), dot2(v1, v2))) / D2R; };
    R.kk = q.rel === "none" ? 1 : rx(R.len(sd(T2, 0)) / R.len(sd(T1, 0)));
    /* the unknown: a side or an angle of the second triangle that no fact uses. A side needs a nice
       length on the first triangle; an angle is given to the nearest degree. */
    if(q.rel !== "none"){
      const usedS = new Set(), usedA = new Set();
      const key = s => s.slice().sort().join("");
      facts.forEach(f => { if(f.a.length === 2) usedS.add(key(f.a)); else usedA.add(f.a[1] + key([f.a[0], f.a[2]])); });
      imp.forEach(f => { if(f.t === "common") usedS.add(key(f.s)); });
      let unk = null;
      const niceS = v => isInt(v * 2) && Math.abs(v - Math.round(v * 2) / 2) < 1e-6;
      const trySide = () => { for(const i of [1, 2, 0]){ const s1 = sd(T1, i), s2 = sd(T2, i); if(usedS.has(key(s1)) || key(s1) === key(s2)) continue; const v1 = R.len(s1), v2 = R.len(s2); if(niceS(v1) && niceS(v2)) return { t:"side", a:s1, b:s2, v1, v2 }; } return null; };
      const tryAng = () => { for(const i of [2, 1, 0]){ const a1 = an(T1, i), a2 = an(T2, i); if(usedA.has(a1[1] + key([a1[0], a1[2]]))) continue; if(a1[1] === a2[1] && key(a1) === key(a2)) continue; const v = Math.round(R.angv(a1)); if(Math.abs(v - 90) < .5) continue; return { t:"ang", a:a1, b:a2, v }; } return null; };
      unk = q.find === "ang" ? (tryAng() || trySide()) : (trySide() || tryAng());
      /* similar figures need a known pair of sides for k: AAA and the parallel-line cases get one */
      if(unk && q.rel === "sim" && unk.t === "side" && !facts.some(f => f.t === "len")){
        for(const i of [0, 2, 1]){
          const s1 = sd(T1, i), s2 = sd(T2, i); if(key(s1) === key(unk.a)) continue;
          const v1 = R.len(s1), v2 = R.len(s2); if(niceS(v1) && niceS(v2)){ R.kpair = { a:s1, b:s2, v1, v2 }; break; }
        }
        if(!R.kpair) unk = tryAng();
      }
      R.unk = unk;
    }
    return R;
  }


  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, t1fig:"mix", t1same:"mix", t1len:true, t2fig:"tri", t2enl:true, t3c:"mix", t4c:"mix", t4k:"mix", t5lay:"mix", t5rel:"mix", t5find:true, pred:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, drag:null, calc:false, sweepA:null, turn:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const XV = LV("x", "cUnk"), KV = LV("k", "cK");
  const PT = s => `<span class="pt">${s}</span>`;
  const PR = s => `<span class="pt">${s}′</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const SYM = { cong:"≡", sim:"~" };
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const PC = ["p1", "p2", "p3", "p4"];
  const PCOL = (i, s) => `<span class="${PC[i % 4]}">${s}</span>`;
  const KF = k => typeof k === "number" ? `<span class="cK">${NUM(vs(k))}</span>` : k.d === 1 || termin(k.d) ? `<span class="cK">${NUM(vs(k.v))}</span>` : `<span class="cK">${FR(k.n, k.d)}</span>`;
  const KT = k => typeof k === "number" ? vs(k) : kText(k);
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ h, ans:true });
  const U = (v, u) => `${NUM(vs(v))}${u ? `<span class="un">${u}</span>` : ""}`;
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  const keysText = keys => keys.map(k => /^\d$/.test(k) ? k : KEYCAP[k] ? KEYCAP[k][0] : k).join(" ").replace(/(\d) (?=\d)/g, "$1").replace(/(\d) · (\d)/g, "$1.$2").replace(/· (\d)/g, ".$1").replace(/(\d)\.(\d) (?=\d)/g, "$1.$2");
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* a ratio of two numbers, as a multiplier: exact if it terminates, else ≈ to 2 decimal places */
  function mulText(a, b){ const v = b / a; return isInt(v * 100) ? vs(v) : "≈ " + fx(v, 2); }
  /* steps on a grid: "4 right and 2 up" */
  function stepsText(v){
    const x = v[0], y = v[1], t = [];
    if(Math.abs(x) > 1e-9) t.push(`${vs(Math.abs(x))} ${x > 0 ? "right" : "left"}`);
    if(Math.abs(y) > 1e-9) t.push(`${vs(Math.abs(y))} ${y > 0 ? "up" : "down"}`);
    return t.length ? t.join(" and ") : "on O";
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const FIGW = { tri:"triangle", quad:"quadrilateral", circ:"circle" };
  const cm = v => `${vs(v)} cm`;
  const dg = v => `${Math.round(v)}°`;
  /* the facts of a case, as words and as HTML (for the card, the working and the facts card) */
  function factsOf(cs, T, N, k){
    k = k || 1;
    const [X, Y, Z] = N, L = v => cm(v * k), F = [];
    const s = (a, b, v, note) => F.push({ t:`${a}${b} = ${L(v)}`, h:`${PT(a + b)} = ${U(rx(v * k), "cm")}`, note });
    const a = (v, at, note) => F.push({ t:`∠${at} = ${dg(v)}`, h:`${ANG(at)} = ${NUM(Math.round(v))}°`, note });
    if(cs === "SSS"){ s(X, Y, T.c); s(Y, Z, T.a); s(Z, X, T.b); }
    else if(cs === "SAS"){ s(X, Y, T.c); s(X, Z, T.b); a(T.A, X); }
    else if(cs === "AAS"){ a(T.A, X); a(T.B, Y); s(Y, Z, T.a, `opposite ∠${X}`); }
    else if(cs === "RHS"){ a(90, Z); s(X, Y, T.c, "the hypotenuse"); s(Y, Z, T.a); }
    else if(cs === "SSA"){ s(X, Y, T.c); s(Y, Z, T.a); a(T.A, X, `not between ${X}${Y} and ${Y}${Z}`); }
    else { a(T.A, X); a(T.B, Y); a(T.C, Z); }
    return F;
  }
  const factLine = F => F.map(f => f.t + (f.note ? ` (${f.note})` : "")).join(", ");
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(q.tab === 3) steps3(add, R, set);
    else if(q.tab === 4) steps4(add, R, set);
    else steps5(add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 1: move it on top ---------------- */
  function steps1(add, R, set){
    const fw = FIGW[R.fig], pred = set.pred;
    if(R.fig === "circ"){
      add("two", "Two circles", `One circle has a radius of ${cm(R.r1)}; the other has a radius of ${cm(R.r2)}.`, { dur:1000, w:[`radii ${U(R.r1)} and ${U(R.r2, "cm")}`] });
      if(pred) add("pick", "Will it fit?", "Can the second circle be moved exactly on top of the first? Choose.", { live:true });
      add("slide", "Slide it", "Slide the second circle until its centre is on the first circle's centre. A slide is a translation.", { dur:1600, dyn:"pick1", w:["slide (translation): centre onto centre"] });
      if(R.same) add("fit", "It fits exactly", `The circles fit exactly: both have a radius of ${cm(R.r1)}. A circle looks the same however it is turned or flipped, so the radius is all that matters.`, { dur:900, w:[SENT("It fits exactly: the radii are equal.")] });
      else add("gap", "It doesn't fit", `The second circle is ${R.r2 > R.r1 ? "bigger" : "smaller"}: its radius is ${cm(R.r2)}, not ${cm(R.r1)}. No slide, turn or flip changes a radius.`, { dur:1000, w:[SENT(`It doesn't fit: ${cm(R.r2)} ≠ ${cm(R.r1)}.`)] });
      add("def", R.same ? "Congruent circles" : "Not congruent", "Two circles are congruent exactly when their radii are equal: then one can be slid exactly on top of the other.",
        { dur:1000, w:[SENT("<b>Congruent circles</b> have equal radii.")] });
      add("drag", "Your turn: move it", "Drag the second circle to slide it. Get it exactly on top, if you can.", { live:true, dur:700 });
      return;
    }
    const mv = R.mv, hasT = Math.abs(mv.rot) > .5, L = R.L;
    add("two", `Two ${fw}s`, `Is the second ${fw} the same shape and the same size as ${fw === "triangle" ? "△" : ""}${L.join("")}? If it is, it can be moved exactly on top.` + (R.whole && set.t1len ? ` The sides are marked.` : ""),
      { dur:1000, w:R.whole && set.t1len ? [R.sides.map((v, i) => `${PT(L[i] + L[(i + 1) % L.length])} = ${NUM(vs(v))}`).join(", "), `the copy: ${R.qsides.map(v => NUM(vs(v))).join(", ")}`] : [] });
    if(pred) add("pick", "Will it fit?", `Can the second ${fw} be moved exactly on top of the first? Choose.`, { live:true });
    add("slide", "Slide it", `Slide the copy so its corner that matches A lands on A. A slide is a <b>translation</b>: every point moves the same distance in the same direction.`, { dur:1500, dyn:"pick1", w:["1. slide (translation) onto A"] });
    if(hasT) add("turn", "Turn it", `Turn it ${turnWord(mv.rot)} about A, until the side that matches ${L[0]}${L[1]} lies along ${L[0]}${L[1]}. A turn is a <b>rotation</b>.`,
      { dur:1800, w:[`2. turn (rotation) ${turnWord(mv.rot)} about ${PT("A")}`] });
    if(mv.flip) add("flip", "Flip it", `It is facing the wrong way: flip it over ${L[0]}${L[1]}, like turning over a page. A flip is a <b>reflection</b>.`,
      { dur:1500, w:[`${hasT ? 3 : 2}. flip (reflection) in ${PT(L[0] + L[1])}`] });
    if(R.same) add("fit", "It fits exactly", `Every corner lands on a corner and every side on a side: matching sides are equal and matching angles are equal.`, { dur:900, w:[SENT("It fits exactly: the same shape and the same size.")] });
    else {
      const gi = R.gapI, wh = L[gi];
      add("gap", "It doesn't fit", R.fig === "tri" ? `Two corners fit, but ${wh} misses. The copy's side opposite A is ${R.qsides[1] > R.sides[1] ? "1 cm longer" : "1 cm shorter"}: no slide, turn or flip changes a length.` : `It nearly fits, but one corner misses: two of the copy's sides are a different length. No slide, turn or flip changes a length.`,
        { dur:1000, w:[SENT("It doesn't fit: a side is a different length.")] });
    }
    add("def", R.same ? "Congruent figures" : "Not congruent", R.same ? `The two ${fw}s are <b>congruent</b>: the same shape and the same size. Slides, turns and flips (translations, rotations and reflections) move one exactly on top of the other. We write ≡ for "is congruent to".`
      : `They look alike, but they are not congruent. Congruent figures are the same shape and the same size, so one fits exactly on top of the other.`,
      { dur:1000, w:R.same ? [SENT("<b>Congruent figures</b> are the same shape and the same size."), `≡ means "is congruent to"`] : [SENT("Not congruent: one side is a different length.")] });
    add("drag", "Your turn: move it", R.same ? "Drag the copy to slide it, drag the round handle to turn it, and press Flip to flip it over. Get it exactly on top." : "Drag the copy to slide it, turn it with the round handle, and flip it. Can you make it fit?",
      { live:true, dur:700 });
  }

  /* ---------------- tab 2: match and name ---------------- */
  function steps2(add, R, set){
    const L = R.L, lab = R.lab, n = R.n, F = n === 3 ? "triangle" : "quadrilateral", tri = n === 3 ? "△" : "", nm = L.join(""), im = R.Lset.join("");
    const mv = R.mv, hasT = Math.abs(mv.rot) > .5;
    add("two", `Two congruent ${F}s`, `${tri}${nm} and ${tri}${im} are congruent. The second is turned${mv.flip ? " and flipped over" : ""}, so its corners are not in the same places.`, { dur:1100 });
    if(set.pred) add("pick", `Which corner matches ${L[0]}?`, `Which corner of ${tri}${im} matches ${L[0]}? Choose one.`, { live:true });
    add("move", "Move it on top", `Slide it${hasT ? ", turn it" : ""}${mv.flip ? " and flip it" : ""}: the second ${F} fits exactly on the first.`, { dur:2600, dyn:"pick2",
      w:[`slide${hasT ? `, turn ${turnWord(mv.rot)}` : ""}${mv.flip ? ", flip" : ""}`] });
    add("glow", "Matching corners", `Each corner lands on its partner: ` + L.map((l, i) => `${l} on ${lab[i]}`).join(", ") + ". Matching corners have equal angles.",
      { dur:1000, w:L.map((l, i) => `${PCOL(i, PT(l))} ↔ ${PCOL(i, PT(lab[i]))}`) });
    add("home", "Back to its place", "Move it back. The colours keep the matching: the same colour is the same corner, wherever it is.", { dur:2200 });
    add("name", "Name them in matching order", `Write the matching corners in the same order: ${tri}${nm} ≡ ${tri}${R.stmt}. Read them in pairs: ` + L.map((l, i) => `${l} with ${lab[i]}`).join(", ") + ".",
      { dur:1000, w:[`${tri}${L.map((l, i) => PCOL(i, PT(l))).join("")} ≡ ${tri}${lab.map((l, i) => PCOL(i, PT(l))).join("")}`] });
    const sdx = i => `${L[i]}${L[(i + 1) % n]} = ${lab[i]}${lab[(i + 1) % n]}`;
    add("parts", "Matching sides and angles", `Matching sides of congruent figures are equal, and so are matching angles: ${L.map((l, i) => sdx(i)).join(", ")}; ${L.map((l, i) => `∠${l} = ∠${lab[i]}`).join(", ")}.`,
      { dur:1100, w:[L.map((l, i) => `${PT(l + L[(i + 1) % n])} = ${PT(lab[i] + lab[(i + 1) % n])}`).join(", "), L.map((l, i) => `${ANG(l)} = ${ANG(lab[i])}`).join(", "), SENT("matching sides (and angles) of congruent figures are equal")] });
    if(set.t2enl) add("enl", "A fourth move: enlarge", `Now enlarge the second ${F} by a scale factor of ${vs(R.kE)}. It is still the same shape, but not the same size: the ${F}s are now similar, not congruent. ${tri}${nm} ~ ${tri}${R.stmt}. Congruent figures are similar with a scale factor of 1.`,
      { dur:1500, w:[`enlarge × ${NUM(vs(R.kE))}: ${tri}${PT(nm)} ~ ${tri}${PT(R.stmt)}`, SENT("congruent = similar with k = 1")] });
    add("turnL", "Your turn", `Click the corners of the second ${F} in the order that matches ${L.join(", ")}, then check.`, { live:true, dur:900 });
  }

  /* ---------------- tab 3: enough to be sure (congruent) ---------------- */
  function steps3(add, R, set){
    const q = R.q, cs = R.cs, B = R.B, F = factsOf(cs, q, ["A", "B", "C"]), t = R.tri, test = R.test;
    add("facts", "Three facts", `Build a triangle ABC with ${factLine(F)}. Is there only one triangle that fits, or could we build a different one?`, { dur:900, w:F.map(f => f.h + (f.note ? `<span class="wt">${f.note}</span>` : "")) });
    if(set.pred) add("pick", "One triangle, or more?", "Can we build only one triangle from these facts, or more than one? Choose.", { live:true });
    stepsBuild(add, R, B, q, cs, "ABC");
    if(test){
      const f = B.flip.replace("′", "");
      add("other", "A different one?", `The only other place for ${f} is ${f}′, below the base: △${B.base[0]}${B.base[1]}${f}′ is the same triangle flipped over. It fits exactly on △ABC: it is congruent. Every triangle built from these facts is congruent to △ABC.`,
        { dur:1500, w:[SENT("one triangle, wherever we build it: it is always congruent")] });
      add("test", `Enough: ${cs}`, `These facts are enough to be sure. ${cs}: if ${CASE_NAME[cs]} of one triangle are equal to the matching parts of another, the triangles are congruent.` + (cs === "AAS" ? " The side must match: opposite the same angle in both." : cs === "SAS" ? " The angle must be the one between the two sides." : cs === "RHS" ? " The hypotenuse is the side opposite the right angle." : ""),
        { dur:900, w:[ANSL(`${cs}: enough to be sure`)] });
    } else if(cs === "SSA"){
      const C1 = Math.round(t.C), C2 = 180 - C1;
      add("two", "Two different triangles", `Both △ABC and △ABC₂ fit the facts, but they are not congruent: ∠C is ${C1}° in one and ${C2}° in the other.`, { dur:1500, w:[`∠${PT("C")} = ${NUM(C1)}° or ${NUM(C2)}°: two triangles`] });
      add("test", "Not enough: SSA", "Two sides and an angle that is not between them can fit two different triangles. SSA is not a test for congruence.", { dur:900, w:[ANSL("SSA: not enough")] });
    } else {
      add("bigger", "Try a longer base", `With AB = ${cm(q.c2)} the lines meet higher up. The angles are the same, but the triangle is bigger: the same shape, not the same size.`, { dur:1700, w:[`AB = ${U(q.c1)} or ${U(q.c2, "cm")}: the same angles`] });
      add("test", "Not enough: AAA", "Three angles fix the shape but not the size. AAA is not a test for congruence (but it is for similar triangles).", { dur:900, w:[ANSL("AAA: not enough to be congruent")] });
    }
    add("all", "The four tests", "Four sets of facts are always enough: SSS, SAS, AAS and RHS. SSA and AAA are not.", { dur:900 });
  }
  /* the building steps, shared by tabs 3 and 4 (B is the construction; nm the triangle's name) */
  function stepsBuild(add, R, B, q, cs, nm){
    const [X, Y, Z] = nm.split(""), base = B.base, bn = base[0] + base[1];
    const k = q.tab === 4 ? q.k.v : 1, L = v => cm(v * k);
    if(cs === "AAS") add("third", "The third angle", `The angles of a triangle add to 180°, so ∠${Z} = 180° − ${q.A}° − ${q.B}° = ${q.C}°. Now we know the angles at both ends of ${Y}${Z}.`,
      { dur:1000, w:[`${ANG(Z)} = 180° − ${q.A}° − ${q.B}° = ${NUM(q.C)}°`] });
    add("base", "Draw the base", `Draw ${bn} = ${cm(base[2])}.`, { dur:1100, w:[`draw the base ${PT(bn)} = ${U(rx(base[2]), "cm")}`] });
    const at = (r, n) => `At ${r.from}, draw a line at ${n}° to ${bn}`;
    if(cs === "SAS" || cs === "SSA") add("ray", "Draw the angle", `${at(B.rays[0], q.A)}.`, { dur:1200 });
    if(cs === "AAS") add("ray", "Draw the angles", `At ${Y}, draw a line at ${q.B}° to ${Y}${Z}; at ${Z}, a line at ${q.C}° to ${Z}${Y}.`, { dur:1400 });
    if(cs === "AAA") add("ray", "Draw the angles", `At ${X}, draw a line at ${q.A}° to ${X}${Y}; at ${Y}, a line at ${q.B}° to ${Y}${X}.`, { dur:1400 });
    if(cs === "RHS") add("ray", "Draw the right angle", `At ${Z}, draw a line at 90° to ${Z}${Y}.`, { dur:1200 });
    if(B.arcs.length){
      const ar = B.arcs, tip = cs === "SSS" ? `Open the compass to ${L(q.b)} and draw an arc from ${X}; then open it to ${L(q.a)} and draw an arc from ${Y}. Drag each pencil round.`
        : cs === "SAS" ? `Open the compass to ${L(q.b)} and draw an arc from ${X} across the line. Drag the pencil round.`
        : cs === "RHS" ? `Open the compass to ${L(q.c)} (the hypotenuse) and draw an arc from ${Y} across the line. Drag the pencil round.`
        : `Open the compass to ${L(q.a)} and draw an arc from ${Y} across the line. Drag the pencil round.`;
      add("arcs", ar.length > 1 ? "Draw the arcs" : "Draw the arc", tip, { live:true, dur:1600, w:ar.map(a => `arc from ${PT(a.c)}: radius ${U(rx(a.r), "cm")}`) });
    }
    const m = B.meet[0];
    const mt = { SSS:`The arcs cross at just one point above ${bn}: that is ${m}.`, SAS:`The arc crosses the line at just one point: that is ${m}.`, AAS:`The two lines meet at just one point: that is ${m}.`,
      RHS:`The arc crosses the line at just one point above ${bn}: that is ${m}.`, SSA:`The arc crosses the line twice! ${m} could be at either point.`, AAA:`The two lines meet at ${m}.` }[cs];
    add("meet", cs === "SSA" ? "It crosses twice" : "Where they meet", mt, { dur:1300, w:[cs === "SSA" ? `two places for ${PT(m)}` : `${PT(m)}: one point, one triangle`] });
  }

  /* ---------------- tab 4: enough to be sure (similar) ---------------- */
  function steps4(add, R, set){
    const q = R.q, cs = R.cs, k = q.k, kt = KT(k), t1 = R.t1, F1 = factsOf(cs, q, ["A", "B", "C"]), F2 = factsOf(cs, q, ["P", "Q", "R"], k.v);
    add("facts", "Two triangles", `△ABC has ${factLine(F1)}. △PQR has ${factLine(F2)}. Is △PQR similar to △ABC?`,
      { dur:900, w:[`${TRI("ABC")}: ${F1.map(f => f.h).join(", ")}`, `${TRI("PQR")}: ${F2.map(f => f.h).join(", ")}`] });
    add("first", "The first triangle", "Here is △ABC. Can we build △PQR from its facts, and is it the same shape?", { dur:1100 });
    const pairs = { SSS:[["PQ", "AB", q.c], ["QR", "BC", q.a], ["RP", "CA", q.b]], SAS:[["PQ", "AB", q.c], ["PR", "AC", q.b]], RHS:[["PQ", "AB", q.c], ["QR", "BC", q.a]], SSA:[["PQ", "AB", q.c], ["QR", "BC", q.a]] }[cs];
    if(pairs) add("ratio", "Compare the sides", `Divide each side of △PQR by the matching side of △ABC: ` + pairs.map(p => `${p[0]} ÷ ${p[1]} = ${vs(p[2] * k.v)} ÷ ${vs(p[2])} = ${kt}`).join(", ") + `. The same number every time: the sides are in the same ratio, k = ${kt}.`,
      { dur:1200, w:pairs.map(p => `${PT(p[0])} ÷ ${PT(p[1])} = ${vs(p[2] * k.v)} ÷ ${vs(p[2])} = ${KF(k)}`) });
    if(cs === "AAA") add("third", "The third angle", `The angles add to 180°: ∠R = 180° − ${q.A}° − ${q.B}° = ${q.C}° = ∠C. All three angles match: the triangles are equiangular.`, { dur:1000, w:[`${ANG("R")} = 180° − ${q.A}° − ${q.B}° = ${NUM(q.C)}° = ${ANG("C")}`] });
    stepsBuild(add, R, R.B2, Object.assign({}, q, { A:q.A, B:q.B, C:q.C }), cs === "AAA" ? "AAA" : cs, "PQR");
    if(cs === "SSA"){
      add("two", "Two shapes", `R could be at either point. One △PQR is the same shape as △ABC; the other is not.`, { dur:1500, w:[SENT("two triangles fit the facts: only one is similar")] });
      add("test", "Not enough: SSA", "Two pairs of sides in the same ratio and an angle that is not between them can fit two different shapes. SSA is not a test for similar triangles.", { dur:900, w:[ANSL("SSA: not enough")] });
    } else {
      if(cs === "AAA") add("any", "Any size", "Drag the slider: the base gets longer or shorter, and the angles stay the same. Every one of these triangles is the same shape.", { live:true, dur:1000, w:[SENT("the same angles: the same shape, any size")] });
      else add("angles", "Compare the angles", `Measure the angles of △PQR: ∠P = ∠A = ${dg(t1.A)}, ∠Q = ∠B = ${dg(t1.B)}, ∠R = ∠C = ${dg(t1.C)}. The same shape: △PQR is △ABC ${R.k.v > 1 ? "enlarged" : "reduced"} with a scale factor of ${kt}.`,
        { dur:1100, w:[`${ANG("P")} = ${ANG("A")}, ${ANG("Q")} = ${ANG("B")}, ${ANG("R")} = ${ANG("C")}`] });
      add("test", `Similar: ${cs}`, `${cs}: ${CASE_NAME_S[cs]}. So △ABC ~ △PQR.`, { dur:900, w:[ANSL(`${TRI("ABC")} ~ ${TRI("PQR")} (${cs})`)] });
    }
    add("both", "Congruent or similar?", "The tests for similar triangles are the tests for congruent triangles with \"equal\" changed to \"in the same ratio\". AAA is a test for similar triangles, but not for congruent ones.", { dur:900 });
  }

  /* ---------------- tab 5: which test? ---------------- */
  const LAYW = { apart:"", common:"They share a side.", cross:"Two lines cross.", nested:"One is inside the other." };
  function factText(R, f){
    const s2 = s => PT(sideNm(s)), a2 = a => ANG(angNm(a));
    if(f.t === "tick") return `${s2(f.a)} = ${s2(f.b)}`;
    if(f.t === "len") return `${s2(f.a)} = ${U(R.len(f.a))}, ${s2(f.b)} = ${U(R.len(f.b))}`;
    if(f.t === "angv") return `${a2(f.a)} = ${a2(f.b)} = ${NUM(Math.round(R.angv(f.a)))}°`;
    if(f.t === "arc") return `${a2(f.a)} = ${a2(f.b)}`;
    if(f.t === "ra") return `${a2(f.a)} = ${a2(f.b)} = 90°`;
    return "";
  }
  function impText(R, f){
    if(f.t === "common") return [`${PT(sideNm(f.s))} is in both triangles`, "common side"];
    if(f.t === "vert") return [`${ANG(angNm(f.a))} = ${ANG(angNm(f.b))}`, "vertically opposite angles"];
    if(f.t === "par") return [`${ANG(angNm(f.a))} = ${ANG(angNm(f.b))}`, `${f.word} angles, ${PT(sideNm(f.l1))} ∥ ${PT(sideNm(f.l2))}`];
    if(f.t === "par2") return [`${ANG(angNm(f.a))} = ${ANG(angNm(f.b))}`, `${f.word} angles`];
    if(f.t === "shared") return [`${ANG(angNm(f.a))} is in both triangles`, "common angle"];
    return ["", ""];
  }
  function testParts(R){
    const t = R.test, rel = R.rel;
    if(rel === "none") return "two sides and an angle that is not between them";
    return (rel === "cong" ? CASE_NAME : CASE_NAME_S)[t];
  }
  function steps5(add, R, set){
    const T1 = R.T1, T2 = R.T2, s1 = T1.join(""), s2 = T2.join(""), rel = R.rel, sym = R.sym;
    add("look", "What is marked?", `Look at the marks on △${s1} and △${s2}. ${LAYW[R.lay]}`.trim(), { dur:1000, w:R.facts.map(f => factText(R, f) + `<span class="wt">given</span>`) });
    if(R.imp.length) add("imp", "What the figure tells us", R.imp.map(f => { const [a, b] = impText(R, f); return `${a.replace(/<[^>]+>/g, "")} (${b})`; }).join(". ") + ".",
      { dur:1200, w:R.imp.map(f => { const [a, b] = impText(R, f); return `${a}<span class="wt">${b}</span>`; }) });
    if(set.pred) add("pick", "Congruent, similar, or not enough?", "What do the facts tell us? Choose.", { live:true });
    add("apart", R.lay === "apart" ? "Turn to match" : "Pull them apart", R.lay === "apart" ? `Turn${R.ori.m ? " and flip" : ""} △${s2} so it faces the same way as △${s1}.` : R.mover === 1 ? `Slide △${s1} out of the big triangle and put it beside it.` : `Lift △${s2} out and turn${R.ori.m ? " and flip" : ""} it so it faces the same way as △${s1}.`,
      { dur:2100, dyn:"pick5" });
    add("match", "Match the corners", `Matching corners: ` + T1.map((n, i) => `${n} with ${T2[i]}`).join(", ") + ".", { dur:1000, w:[T1.map((n, i) => `${PCOL(i, PT(n))} ↔ ${PCOL(i, PT(T2[i]))}`).join(", ")] });
    if(rel === "none"){
      add("test", "Not enough", `These are two sides and an angle that is not between them (SSA). Two different triangles can fit those facts, so we can't be sure: the triangles are not congruent here.`, { dur:1000, w:[ANSL("SSA: not enough to be sure")] });
      return;
    }
    const kk = R.kk;
    const sideR = R.facts.filter(f => f.t === "len").map(f => `${sideNm(f.b)} ÷ ${sideNm(f.a)} = ${vs(R.len(f.b))} ÷ ${vs(R.len(f.a))} = ${vs(R.len(f.b) / R.len(f.a))}`);
    /* AAA from two pairs of angles: the third pair follows from the angle sum */
    const nAng = R.facts.filter(f => ["arc", "angv", "ra"].includes(f.t)).length + R.imp.filter(f => ["vert", "par", "par2", "shared"].includes(f.t)).length;
    const third = R.test === "AAA" && nAng < 3;
    const tip = rel === "cong" ? `${R.test}: ${CASE_NAME[R.test]} match. The triangles are congruent.` : (third ? "Two pairs of angles are equal, so the third pair is too: the angles in a triangle add to 180°. " : "") + `${R.test}: ${CASE_NAME_S[R.test]}.` + (sideR.length ? ` ${sideR.join(", ")}: k = ${vs(kk)}.` : "") + " The triangles are similar.";
    add("test", rel === "cong" ? `Congruent: ${R.test}` : `Similar: ${R.test}`, tip, { dur:1000, w:(third ? [SENT("two angles equal, so the third angles are equal (angle sum 180°)")] : []).concat(sideR.length ? sideR.map(s => s.replace(/([A-Z]{2})/g, m => PT(m))) : []).concat([ANSL(`${R.test}: ${rel === "cong" ? "congruent" : "similar"}`)]) });
    add("name", "Name them in matching order", `△${s1} ${sym} △${s2}, with the corners in matching order.`, { dur:900, w:[`${TRI(T1.map((n, i) => PCOL(i, n)).join(""))} ${sym} ${TRI(T2.map((n, i) => PCOL(i, n)).join(""))}`] });
    const u = R.unk;
    if(set.t5find && u){
      if(u.t === "side"){
        if(rel === "cong") add("then", "What follows", `${sideNm(u.a)} = ${cm(u.v1)}, so ${sideNm(u.b)} = ${cm(u.v1)}: matching sides of congruent triangles are equal.`,
          { dur:1000, w:[ANSL(`${PT(sideNm(u.b))} = ${PT(sideNm(u.a))} = ${NUM(vs(u.v1))} cm<span class="wt">matching sides of congruent triangles</span>`)] });
        else {
          const kp = R.kpair, kl = kp ? `${sideNm(kp.b)} ÷ ${sideNm(kp.a)} = ${vs(kp.v2)} ÷ ${vs(kp.v1)} = ${vs(kk)}` : `k = ${vs(kk)}`;
          add("then", "What follows", `${kp ? `First k: ${kl}. ` : ""}${sideNm(u.a)} = ${cm(u.v1)}, so ${sideNm(u.b)} = ${vs(u.v1)} × ${vs(kk)} = ${cm(u.v2)}: matching sides of similar triangles are in the same ratio.`,
            { dur:1100, w:(kp ? [`${KV} = ${PT(sideNm(kp.b))} ÷ ${PT(sideNm(kp.a))} = ${vs(kp.v2)} ÷ ${vs(kp.v1)} = ${NUM(vs(kk))}`] : []).concat([ANSL(`${PT(sideNm(u.b))} = ${vs(u.v1)} × ${vs(kk)} = ${NUM(vs(u.v2))} cm`)]) });
        }
      } else add("then", "What follows", `∠${angNm(u.a)} = ${u.v}°, so ∠${angNm(u.b)} = ${u.v}°: matching angles of ${rel === "cong" ? "congruent" : "similar"} triangles are equal.`,
        { dur:1000, w:[ANSL(`${ANG(angNm(u.b))} = ${ANG(angNm(u.a))} = ${NUM(u.v)}°<span class="wt">matching angles</span>`)] });
    }
  }
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "pick1" && S.set.pred && S.vote) return s.tip + ` We said ${S.vote === "yes" ? "it would fit" : "it wouldn't fit"}: watch.`;
    if(s.dyn === "pick2" && S.set.pred && S.vote) return s.tip + ` We chose ${S.vote}: watch where A lands.`;
    if(s.dyn === "pick5" && S.set.pred && S.vote) return s.tip;
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours by role: the first figure grey, the second (the one that moves) teal; matching parts and the
     facts blue, orange, purple (with 1, 2, 3 marks); the unknown pink; the answer green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", grid2:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.14)", unk:"#db2777", unkF:"rgba(219,39,119,.08)", red:"#dc2626", redF:"rgba(220,38,38,.08)",
    k:"#0d9488", kD:"#0f766e", kF:"rgba(13,148,136,.14)", oF:"rgba(100,116,139,.13)", ray:"#94a3b8",
    p:["#2563eb", "#ea580c", "#7c3aed", "#a16207"], pD:["#1d4ed8", "#c2410c", "#6d28d9", "#854d0e"], pF:["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(161,98,7,.16)"] };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal (k), [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { b:COL.pD[0], o:COL.pD[1], p:COL.pD[2], e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.kD, r:COL.red };
  const CODE = /^\[[bopegmktr]\]/;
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
  /* a live step's camera: it follows the shape, but holds still while a corner is being dragged */
  function liveFit(pts, box){
    const L = S.live, b = bbox(pts);
    if(!L.cam){ L.cam = Object.assign({}, b); }
    L.camT = b;
    const c = L.cam;
    return fitTo([[c.x0, c.y0], [c.x1, c.y1]], box);
  }
  /* the normal to a side, pointing away from a point inside */
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    if(dot2(n, sub2(mid(p1, p2), cen)) < 0) n = [-n[0], -n[1]];
    return n;
  }

  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .24 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, f:o.f || null };
  }
  function triSp(sp, key, A, B, C, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, col = o.col || {}, sw = o.sw || {};
    sp.push({ t:"poly", k:key + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:o.fill || "rgba(148,163,184,.08)", o:op, z:0 });
    [["AB", A, B], ["BC", B, C], ["AC", A, C]].forEach(([n, p, q]) => {
      sp.push({ t:"ln", k:key + ":" + n, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:col[n] || COL.ink, sw:sw[n] || 2.6, dash:o.dash && o.dash[n], o:op * (o.so && o.so[n] != null ? o.so[n] : 1), z:1 });
    });
    if(o.ra !== false) sp.push(raSp(key + ":ra", C, A, B, { o:op, f:o.raF, c:o.raC }));
  }
  function outLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * 1.0, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off == null ? u * .62 : o.off;
    const a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    const x = m[0] + n[0] * off, y = m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34);
    return { t:"tx", k:key, x, y, h, fs, a, cls:o.cls || "mt", c:o.c || COL.ink, o:o.o == null ? 1 : o.o, z:3, halo:true, pri:o.pri || 3, alts:o.alts };
  }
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
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:"ui lbl", c, o:o.o == null ? 1 : o.o, z:3, pri:1, alts, drop:true };
  }
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.c, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill, sw:o.sw });
    if(o.lab){
      const fs = o.fs || u * .92, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + fs * .85, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.abs(d) / 2)));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = d1[0] * d2[0] + d1[1] * d2[1];
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34, a:"middle", rot:0 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34, a:"middle", rot:0 };
      const inside = dd <= near * .8 ? { x:V[0] + Math.cos(bi) * dd, y:V[1] + Math.sin(bi) * dd + fs * .34, a:"middle", rot:0 } : null;
      const cands = [inside, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      sp.push(Object.assign({ t:"tx", k:key + "L", h:o.lab, fs, cls:"mt", c:o.lc || c, o:op, z:3, halo:true, pri:4, alts:cands.slice(1) }, cands[0]));
    }
  }
  function dimSp(key, p1, p2, cen, off, h, c, o){
    o = o || {};
    const n = outN(p1, p2, cen);
    return { t:"dim", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], h, c:c || COL.ink, fs:o.fs || G.u * .9, o:o.o == null ? 1 : o.o, z:2 };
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
  /* a label inside the triangle, beside a side (used when the squares sit outside the sides) */
  function inSideLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off || u * .78;
    const alts = [.3, .7, .5].map((t, i) => { const q = add2(p1, mul2(sub2(p2, p1), t)), f = i === 2 ? 1.6 : 1; return { x:q[0] - n[0] * off * f, y:q[1] - n[1] * off * f + fs * .34 }; });
    return { t:"tx", k:key, x:m[0] - n[0] * off, y:m[1] - n[1] * off + fs * .34, h, fs, a:"middle", cls:o.cls || "mt", c:COL.ink, o:1, z:3, halo:true, pri:o.pri || 3, alts };
  }
  /* a square's label: the first of the texts that fits (e.g. "12² = 144", else "144") */
  function sqLabFit(key, sq, texts, c){
    const side = dist(sq[0], sq[1]);
    for(const h of texts){
      let fs = clamp(side * .3, G.u * .78, G.u * 1.5); const w = txW(h, fs, "mt");
      if(w > side * .86) fs = fs * side * .86 / w;
      if(fs >= G.u * .82 || h === texts[texts.length - 1]) return sqLab(key, sq, h, c, { fs:Math.max(fs, G.u * .62) });
    }
  }
  /* a square's area label in its middle, as big as fits */
  function sqLab(key, sq, h, c, o){
    o = o || {};
    const m = mid(sq[0], sq[2]), side = dist(sq[0], sq[1]);
    let fs = o.fs || clamp(side * .3, G.u * .78, G.u * 1.6);
    const w = txW(h, fs, "mt"); if(w > side * .88) fs = Math.max(G.u * .62, fs * side * .88 / w);
    return Object.assign(txS(key, m[0], m[1] + fs * .34, h, { fs, c, pri:5 }), o.extra || {});
  }


  /* ---------------- marks and labels for figures ---------------- */
  /* a grid over the whole drawing box (model units) */
  function gridBox(k, F, box){ const a = F.M([box.x, box.y + box.h]), b = F.M([box.x + box.w, box.y]); return gridS(k, F, { x0:a[0], y0:a[1], x1:b[0], y1:b[1] }); }
  function gridS(k, F, b, o){
    o = o || {};
    return { t:"gr", k, ox:F.ox, oy:F.oy, s:F.s, i0:Math.floor(b.x0 - (o.pad || 0)), i1:Math.ceil(b.x1 + (o.pad || 0)), j0:Math.floor(b.y0 - (o.pad || 0)), j1:Math.ceil(b.y1 + (o.pad || 0)), c:o.c || COL.grid, o:o.o == null ? 1 : o.o, z:0 };
  }
  function pointIn(p, P){
    let c = false;
    for(let i = 0, j = P.length - 1; i < P.length; j = i++){
      const a = P[i], b = P[j];
      if(((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])) c = !c;
    }
    return c;
  }
  /* a corner's letter, just outside the figure (screen points) */
  function vLab(key, P, i, h, o){
    o = o || {};
    const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n];
    const v1 = norm(sub2(a, p)), v2 = norm(sub2(b, p));
    let d = add2(v1, v2); if(Math.hypot(d[0], d[1]) < 1e-6) d = [-v1[1], v1[0]];
    d = norm(d);
    const out = pointIn(add2(p, mul2(d, 3)), P) ? mul2(d, -1) : d;
    const fs = o.fs || G.u * 1.05, off = o.off || fs * .95;
    const s = txS(key, p[0] + out[0] * off, p[1] + out[1] * off + fs * .36, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, cls:"mt", o:o.o == null ? 1 : o.o });
    s.alts = [1.45, 1.9].map(f => ({ x:p[0] + out[0] * off * f, y:p[1] + out[1] * off * f + fs * .36 }))
      .concat([55, -55, 100, -100].map(a => { const d = rotP(out, a); return { x:p[0] + d[0] * off * 1.2, y:p[1] + d[1] * off * 1.2 + fs * .36 }; }));
    return s;
  }
  /* a side's number, just outside it, free to slide along the side (or further out) if something is in the way */
  function sLab(key, p1, p2, cen, h, o){
    const s = outLab(key, p1, p2, cen, h, o), m = mid(p1, p2), dx = s.x - m[0], dy = s.y - m[1], n = outN(p1, p2, cen), f = (o && o.fs) || G.u;
    if(!s.alts) s.alts = [.32, .68, .2, .8].map(t => { const q = lerp2(p1, p2, t); return { x:q[0] + dx, y:q[1] + dy }; })
      .concat([{ x:s.x + n[0] * f * .8, y:s.y + n[1] * f * .8 }]);
    return s;
  }
  /* marks on an angle: n arcs (1 to 4), or the right-angle square */
  function angMk(sp, key, P, i, n, col, o){
    o = o || {};
    const m = P.length, V = P[i], A = P[(i + m - 1) % m], B = P[(i + 1) % m];
    const a = Math.abs(Math.atan2(cross2(sub2(A, V), sub2(B, V)), dot2(sub2(A, V), sub2(B, V)))) / D2R;
    const near = Math.min(dist(A, V), dist(B, V));
    if(o.ra !== false && Math.abs(a - 90) < .6){ sp.push(Object.assign(raSp(key, V, A, B, { c:col, o:o.o }), { s:Math.min(G.u * .75, near * .22) })); if(o.lab) sp.push(Object.assign(txS(key + "L", 0, 0, ""), { o:0 })); return; }
    const r0 = Math.min(o.r || G.u * 1.15, near * .34), gap = G.u * .26;
    for(let j = 0; j < n; j++) arcSp(sp, key + "a" + j, V, A, B, { r:r0 + j * gap, c:col, o:o.o, sw:2.1, lab:j === n - 1 ? o.lab : null, lc:o.lc || col, fs:o.fs });
    if(o.fill) arcSp(sp, key + "f", V, A, B, { r:r0 + (n - 1) * gap, c:"none", fill:o.fill, o:o.o });
  }
  /* n small ticks across the middle of a side */
  function tickS(sp, key, p1, p2, n, col, o){
    const m = mid(p1, p2), d = norm(sub2(p2, p1)), nn = [-d[1], d[0]], L = G.u * .4, gap = G.u * .32;
    for(let j = 0; j < n; j++){ const c = add2(m, mul2(d, (j - (n - 1) / 2) * gap)); sp.push(lnS(key + j, add2(c, mul2(nn, -L)), add2(c, mul2(nn, L)), col, { sw:2.3, z:2, o:o && o.o != null ? o.o : 1 })); }
  }
  const sideSeg = (P, i) => [P[i], P[(i + 1) % P.length]];
  /* a straight arrow with a word on it */
  function arwLab(sp, key, p, q, h, c, o){
    o = o || {};
    sp.push({ t:"arw", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c, o:o.o == null ? 1 : o.o, z:2, dash:o.dash });
    if(h){ const m = mid(p, q), n = norm([-(q[1] - p[1]), q[0] - p[0]]), fs = o.fs || G.u * .95; sp.push(txS(key + "L", m[0] + n[0] * fs * (o.side || -.9), m[1] + n[1] * fs * (o.side || -.9) + fs * .34, h, { fs, c, cls:o.cls || "mt", pri:6, o:o.o == null ? 1 : o.o })); }
  }
  /* put model figures side by side: each list of points moved so its lowest point is on y = 0 and they sit left to right */
  function rowOf(figs, gap){
    let x = 0; const out = [];
    figs.forEach(P => { const b = bbox(P); out.push(P.map(p => [p[0] - b.x0 + x, p[1] - b.y0])); x += b.x1 - b.x0 + gap; });
    return out;
  }
  /* the turn from one pose to another: mirror in the y-axis (scale x from -1 to 1) and turn, about the figure's middle */
  function poseOf(P, o, e){
    const s = o.m ? lerp(-1, 1, e) : 1, r = lerp(o.r || 0, 0, e);
    return P.map(p => rotP([p[0] * s, p[1]], r));
  }

  /* ---------------- helpers for this board ---------------- */
  const mirX = v => [-v[0], v[1]];
  /* a corner letter for a named point, away from a centre (with other places to try) */
  function nLab(key, p, cen, h, o){
    o = o || {};
    let d = sub2(p, cen); if(Math.hypot(d[0], d[1]) < 1e-6) d = [0, 1]; d = norm(d);
    const fs = o.fs || G.u * 1.05, off = o.off || fs * .95;
    const s = txS(key, p[0] + d[0] * off, p[1] + d[1] * off + fs * .36, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, cls:"mt", o:o.o == null ? 1 : o.o });
    s.alts = [1.5, 2].map(f => ({ x:p[0] + d[0] * off * f, y:p[1] + d[1] * off * f + fs * .36 }))
      .concat([60, -60, 110, -110].map(a => { const e = rotP(d, a); return { x:p[0] + e[0] * off * 1.2, y:p[1] + e[1] * off * 1.2 + fs * .36 }; }));
    return s;
  }
  /* an angle mark at V between the rays to X and Y (screen points): n arcs, a value, or a right angle */
  function angAt(sp, key, X, V, Y, n, col, o){ angMk(sp, key, [X, V, Y], 1, n, col, o); }
  /* the facts' colours: the first fact blue, the second orange, the third purple */
  const FC = i => COL.p[i % 4], FCD = i => COL.pD[i % 4];
  /* the moving copy's camera: everything it passes through */
  function camPts(list){ const out = []; list.forEach(P => P.forEach(p => out.push(p))); return out; }

  /* ---------------- tab 1: move it on top ---------------- */
  function copyPose1(R, k){
    const mv = R.mv, e = G.e;
    if(atS(k, "drag")) return livePose1(R);
    if(atS(k, "fit") || atS(k, "gap")) return R.end;
    if(isS(k, "flip")) return poseMv(R.Q, mv, 1, 1, 1);
    if(atS(k, "flip")) return poseMv(R.Q, mv, 1, 1, 1);
    if(isS(k, "turn")) return poseMv(R.Q, mv, 1, e, 0);
    if(atS(k, "turn")) return poseMv(R.Q, mv, 1, 1, 0);
    if(atS(k, "slide")) return poseMv(R.Q, mv, 1, 0, 0);
    return R.Q;
  }
  function newLive1(){ const R = S.R; S.live = { tab:1, c:(R.fig === "circ" ? R.c2 : R.home).slice(), rot:0, m:false, fit:false, near:0, n:{ s:0, r:0, f:0 } }; }
  function livePose1(R){
    if(!S.live || S.live.tab !== 1) newLive1();
    const L = S.live;
    if(L.fit) return R.fig === "circ" ? R.P : R.P.map(p => p.slice());
    if(R.fig === "circ") return R.Q.map(p => add2(p, sub2(L.c, R.c2)));
    return R.Q.map(p => add2(L.c, rotP(L.m ? mirX(sub2(p, R.home)) : sub2(p, R.home), L.rot)));
  }
  /* does the live copy fit? (corner i on corner i) */
  function checkFit1(){
    const R = S.R, L = S.live; if(!L || L.tab !== 1) return;
    if(R.fig === "circ"){ const d = dist(L.c, R.c1); if(R.same && d < .45 * R.r1){ L.fit = true; L.c = R.c1.slice(); } L.near = d < .45 * R.r1 && !R.same ? 1 : 0; return; }
    const Qp = livePose1(R), d = Qp.map((p, i) => dist(p, R.P[i])), tol = Math.max(.35, R.rP * .09);
    if(R.same && d.every(x => x < tol)) L.fit = true;
    L.near = R.same ? 0 : d.filter(x => x < tol * 1.3).length;
  }
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    const live = atS(k, "drag");
    if(R.fig === "circ") return sc1circ(k, res);
    const mv = R.mv, samples = [0, .25, .5, .75, 1].map(r => poseMv(R.Q, mv, 1, r, 0));
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.6, b:2.8 }, res));
    const F = fitTo(camPts([R.P, R.Q, R.end].concat(samples, [[R.home.map(v => v), add2(R.home, [0, R.rP * 1.45])]])), box);
    const Pp = R.P.map(F.P), cP = cenOf(Pp);
    const turning = isS(k, "turn");
    const Qm = copyPose1(R, k), Qp = Qm.map(F.P), cQ = cenOf(Qp);
    const own = o => Object.assign(o, { own:turning || live });
    const fitOn = atS(k, "fit") || (live && S.live && S.live.fit);
    sp.push(pgS("P", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(own(pgS("Q", Qp, { fill:fitOn ? COL.ansF : COL.kF, c:fitOn ? COL.ans : COL.kD, sw:2.6, z:1 })));
    R.L.forEach((l, i) => sp.push(vLab("PL" + i, Pp, i, l, { fs:u * 1.05 })));
    const lens = R.whole && S.set.t1len;
    if(lens){
      R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("Ps" + i, a, b, cP, vs(v), { fs:u * .86, pri:3 })); });
      const onTop = (atS(k, "slide") && !live) || (live && S.live && S.live.fit);
      R.qsides.forEach((v, i) => { const [a, b] = sideSeg(Qp, i); sp.push(own(sLab("Qs" + i, a, b, cQ, vs(v), { fs:u * .86, pri:2, c:COL.kD, o:onTop ? 0 : 1 }))); });
    }
    /* the corner that goes to A, and the side that goes along AB */
    if(atS(k, "slide") && !atS(k, "fit") && !atS(k, "gap") && !live){
      sp.push(own(dotS("q0", Qp[0], COL.kD, u * .3)));
      if(atS(k, "turn")) sp.push(own(lnS("q01", Qp[0], Qp[1], COL.kD, { sw:4.2, z:2 })));
    }
    if(isS(k, "slide")){ const a = F.P(R.Q[0]); sp.push({ t:"arw", k:"slArw", x1:a[0], y1:a[1], x2:Pp[0][0], y2:Pp[0][1], c:COL.kD, o:.85, z:2, dash:"6 5" }); }
    if(atS(k, "flip") && !atS(k, "fit") && !atS(k, "gap")){
      const d = norm(sub2(Pp[1], Pp[0])), L0 = dist(Pp[0], Pp[1]);
      sp.push(lnS("mir", add2(Pp[0], mul2(d, -L0 * .35)), add2(Pp[1], mul2(d, L0 * .35)), COL.kD, { sw:1.6, dash:"7 6", z:2, o:isS(k, "flip") ? 1 : .5 }));
    }
    if(atS(k, "gap") && !live){
      const i = R.gapI, a = Qp[i], b = Pp[i];
      sp.push(lnS("gap", a, b, COL.unk, { sw:2.6, dash:"4 4", z:3 }));
      sp.push(dotS("gapA", a, COL.unk, u * .28)); sp.push(dotS("gapB", b, COL.ink, u * .22));
      sp.push(txS("gapL", (a[0] + b[0]) / 2 + u * 1.2, (a[1] + b[1]) / 2 - u * .5, "misses", { fs:u * .82, cls:"ui", c:COL.unk, pri:6 }));
    }
    if(atS(k, "def") && R.same && !live) sp.push(txS("cong", cP[0], Math.max(...Pp.map(p => p[1])) + u * 2.4, "congruent ≡", { fs:u * .95, cls:"ui", c:COL.ans, pri:7 }));
    if(live){
      const L = S.live, Lc = F.P(L.c);
      if(!L.fit){
        const hp = F.P(add2(L.c, rotP([0, R.rP * 1.3], L.rot)));
        sp.push(own(lnS("arm", Lc, hp, COL.kD, { sw:1.6, dash:"4 4", z:2 })));
        sp.push(own(dotS("cen", Lc, COL.kD, u * .22)));
        sp.push(own(hdlS("rot", hp, COL.kD)));
      }
      G.lv = { F, kind:"t1", Qp, Lc };
    }
    return sp;
  }
  function sc1circ(k, res){
    const R = S.R, u = G.u, sp = [], live = atS(k, "drag");
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.6, b:2.8 }, res));
    const F = fitTo(camPts([R.P, R.Q]), box);
    const slid = atS(k, "slide") && !live;
    const Qm = live ? livePose1(R) : slid ? R.Q.map(p => add2(p, R.t)) : R.Q;
    const fitOn = (atS(k, "fit") && !live) || (live && S.live.fit);
    sp.push(pgS("P", R.P.map(F.P), { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(Object.assign(pgS("Q", Qm.map(F.P), { fill:fitOn ? COL.ansF : COL.kF, c:fitOn ? COL.ans : COL.kD, sw:2.6, z:1 }), { own:live }));
    const c1 = F.P(R.c1), c2m = cenOf(Qm), c2 = F.P(c2m);
    sp.push(dotS("c1", c1, COL.ink, u * .2)); sp.push(Object.assign(dotS("c2", c2, COL.kD, u * .2), { own:live }));
    const r1 = F.P([R.c1[0] + R.r1, R.c1[1]]), r2 = F.P(add2(c2m, [0, -R.r2]));
    sp.push(lnS("r1", c1, r1, COL.ink, { sw:2, z:2 })); sp.push(txS("r1L", (c1[0] + r1[0]) / 2, c1[1] - u * .55, cm(R.r1), { fs:u * .86, pri:4 }));
    if(!slid || live){ sp.push(Object.assign(lnS("r2", c2, r2, COL.kD, { sw:2, z:2 }), { own:live })); sp.push(Object.assign(txS("r2L", c2[0] + u * .4, (c2[1] + r2[1]) / 2 + u * .3, cm(R.r2), { fs:u * .86, pri:4, a:"start", c:COL.kD }), { own:live })); }
    if(atS(k, "gap") && !live) sp.push(txS("gapL", c1[0], F.P([0, -Math.max(R.r1, R.r2)])[1] + u * 1.5, R.r2 > R.r1 ? "too big" : "too small", { fs:u * .86, cls:"ui", c:COL.unk, pri:6 }));
    if(isS(k, "slide")) sp.push({ t:"arw", k:"slArw", x1:F.P(R.c2)[0], y1:F.P(R.c2)[1], x2:c1[0], y2:c1[1], c:COL.kD, o:.85, z:2, dash:"6 5" });
    if(live) G.lv = { F, kind:"t1c", Qp:Qm.map(F.P), Lc:c2 };
    return sp;
  }

  /* ---------------- tab 2: match and name ---------------- */
  function pose2(R, k){
    const e = G.e;
    if(isS(k, "move")) return poseAll(R.Q, R.mv, e);
    if(isS(k, "home")) return poseAll(R.Q, R.mv, 1 - e);
    if(atS(k, "move") && !atS(k, "home")) return R.P.map(p => p.slice());
    return R.Q;
  }
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "turnL")) return sc2turn(k, res);
    const n = R.n, enl = atS(k, "enl"), kE = enl ? R.kE : 1;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.8, b:2.8 }, res));
    const mvS = [0, .2, .4, .6, .8].map(e => poseAll(R.Q, R.mv, e));
    const Qe = R.Q.map(p => add2(R.home, mul2(sub2(p, R.home), R.kE)));
    const F = fitTo(camPts([R.P, R.Q].concat(mvS, atS(k, "enl") ? [Qe] : [])), box);
    const moving = isS(k, "move") || isS(k, "home");
    let Qm = pose2(R, k);
    if(enl) Qm = Qm.map(p => add2(R.home, mul2(sub2(p, R.home), kE)));
    const Pp = R.P.map(F.P), Qp = Qm.map(F.P), cP = cenOf(Pp), cQ = cenOf(Qp);
    const own = o => Object.assign(o, { own:moving });
    const onTop = atS(k, "move") && !atS(k, "home");
    const colOn = atS(k, "glow");
    sp.push(pgS("P", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(own(pgS("Q", Qp, { fill:COL.kF, c:COL.kD, sw:2.6, z:1 })));
    for(let i = 0; i < n; i++){
      const c = colOn ? COL.pD[i] : COL.ink;
      sp.push(vLab("PL" + i, Pp, i, R.L[i], { fs:u * 1.05, c }));
      const ql = vLab("QL" + i, Qp, i, R.lab[i], { fs:u * 1.05, c:colOn ? COL.pD[i] : COL.kD, off:onTop ? u * 2.1 : null });
      sp.push(own(ql));
      if(colOn){ sp.push(dotS("Pd" + i, Pp[i], COL.p[i], u * .24)); sp.push(own(dotS("Qd" + i, Qp[i], COL.p[i], u * .24))); }
    }
    if(R.whole && !atS(k, "parts")){
      R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("Ps" + i, a, b, cP, vs(v), { fs:u * .84, pri:3 })); });
      if(!onTop) R.sides.forEach((v, i) => { const [a, b] = sideSeg(Qp, i); sp.push(own(sLab("Qs" + i, a, b, cQ, enl ? vs(rx(v * kE)) : vs(v), { fs:u * .84, pri:2, c:COL.kD }))); });
    }
    if(atS(k, "parts") && !onTop){
      for(let i = 0; i < n; i++){
        const [a, b] = sideSeg(Pp, i), [c, d] = sideSeg(Qp, i);
        tickS(sp, "tP" + i, a, b, i + 1, COL.p[i]); tickS(sp, "tQ" + i, c, d, i + 1, COL.p[i]);
        angMk(sp, "aP" + i, Pp, i, i + 1, COL.p[i], { ra:false });
        angMk(sp, "aQ" + i, Qp, i, i + 1, COL.p[i], { ra:false });
      }
    }
    if(enl) sp.push(txS("kE", cQ[0], Math.max(...Qp.map(p => p[1])) + u * 2, `× ${vs(R.kE)}: similar, not congruent`, { fs:u * .86, cls:"ui", c:COL.kD, pri:7 }));
    return sp;
  }
  function newTurn2(){
    const T = S.turn, q = makeQ2(Object.assign({}, S.set, { t2fig:"tri" })), R = derive(q);
    S.turn = { tab:2, q, R, picks:[], done:false, ok:false, score:T && T.tab === 2 ? T.score : 0, tries:T && T.tab === 2 ? T.tries : 0 };
  }
  function sc2turn(k, res){
    const sp = [], u = G.u;
    if(!S.turn || S.turn.tab !== 2) newTurn2();
    const T = S.turn, R = T.R, n = R.n;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.8, b:2.8 }, res));
    const F = fitTo(camPts([R.P, R.Q]), box);
    const Pp = R.P.map(F.P), Qp = R.Q.map(F.P), cP = cenOf(Pp), cQ = cenOf(Qp);
    sp.push(pgS("tP", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(pgS("tQ", Qp, { fill:COL.kF, c:COL.kD, sw:2.6, z:1 }));
    for(let i = 0; i < n; i++){
      const picked = T.picks.indexOf(R.lab[i]);
      sp.push(vLab("tPL" + i, Pp, i, R.L[i], { fs:u * 1.05, c:T.done ? COL.pD[i] : COL.ink }));
      sp.push(vLab("tQL" + i, Qp, i, R.lab[i], { fs:u * 1.05, c:T.done ? COL.pD[i] : picked >= 0 ? COL.unk : COL.kD }));
      if(!T.done && picked >= 0) sp.push(dotS("tpk" + i, Qp[i], COL.unk, u * .34));
    }
    R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("tPs" + i, a, b, cP, vs(v), { fs:u * .84, pri:3, c:T.done ? COL.pD[i] : COL.ink })); });
    R.sides.forEach((v, i) => { const [a, b] = sideSeg(Qp, i); sp.push(sLab("tQs" + i, a, b, cQ, vs(v), { fs:u * .84, pri:3, c:T.done ? COL.pD[i] : COL.kD })); });
    G.lv = { F, kind:"t2turn", Qp };
    return sp;
  }

  /* ---------------- tabs 3 and 4: the triangle builder ---------------- */
  /* the colour of each part: the facts are blue, orange, purple in the order they are listed */
  function partCols(cs){
    return { SSS:{ base:0, arcs:[2, 1] }, SAS:{ base:0, rays:[2], arcs:[1] }, AAS:{ base:2, rays:[1, -1] }, RHS:{ base:2, rays:[0], arcs:[1] }, SSA:{ base:0, rays:[2], arcs:[1] }, AAA:{ base:-1, rays:[0, 1] } }[cs];
  }
  const colOf = i => i < 0 ? COL.muted : FC(i), colOfD = i => i < 0 ? COL.muted : FCD(i);
  /* every point a construction may draw (for the camera) */
  function consPts(B, extra){
    const out = Object.values(B.pts).map(p => p.slice());
    B.rays.forEach(r => { const p = B.pts[r.from]; out.push(add2(p, mul2(dirD(r.ang), r.len))); if(r.mirror != null) out.push(add2(p, mul2(dirD(r.mirror), r.len))); });
    B.arcs.forEach(a => { const c = B.pts[a.c]; [a.rng, a.mrng].forEach(g => { if(!g) return; for(let t = 0; t <= 6; t++) out.push(add2(c, mul2(dirD(lerp(g[0], g[1], t / 6)), a.r))); }); });
    if(extra) extra.forEach(p => out.push(p));
    return out;
  }
  /* the pieces we are given, before we build: sticks drawn to scale and angle wedges */
  function piecesSp(sp, pre, F, F2, box, o){
    const u = G.u, n = F2.length, rowH = u * 3.1, top = box.y + Math.max(0, (box.h - rowH * n) / 2) + u * 1.2;
    F2.forEach((f, i) => {
      const y = top + i * rowH, c = FC(i), x0 = box.x + box.w * .5;
      if(f.len != null){
        const L = f.len * F.s, a = [x0 - L / 2, y], b = [x0 + L / 2, y];
        sp.push(lnS(pre + "pc" + i, a, b, c, { sw:5, z:2, o:o.o }));
        sp.push(txS(pre + "pcL" + i, x0, y - u * .55, f.t, { fs:u * .9, c:FCD(i), pri:6, o:o.o }));
      } else {
        const V = [x0 - u * 1.6, y + u * .7], r = u * 3.2, A = [V[0] + r, V[1]], Bp = add2(V, mul2([cosD(f.ang), -sinD(f.ang)], r * .9));
        sp.push(lnS(pre + "pw" + i + "a", V, A, c, { sw:3, z:2, o:o.o })); sp.push(lnS(pre + "pw" + i + "b", V, Bp, c, { sw:3, z:2, o:o.o }));
        if(Math.abs(f.ang - 90) < .5) sp.push(Object.assign(raSp(pre + "pwr" + i, V, A, Bp, { c }), { o:o.o }));
        else arcSp(sp, pre + "pwc" + i, V, A, Bp, { r:u * 1.3, c, o:o.o });
        sp.push(txS(pre + "pwL" + i, x0 + u * 3, y + u * .1, f.t, { fs:u * .9, c:FCD(i), pri:6, a:"start", o:o.o }));
      }
    });
  }
  function piecesOf(cs, q, k, names){
    return factsOf(cs, q, names || ["A", "B", "C"], k || 1).map(f => { const lm = f.t.match(/= ([\d.]+) cm/), am = f.t.match(/= (\d+)°/); return lm ? { t:f.t, len:parseFloat(lm[1]) } : { t:f.t, ang:+am[1] }; });
  }
  /* the live arcs (tab 3 and tab 4's arcs step): each arc's drawn range, in degrees */
  function newLiveArcs(tab, B){
    /* each pencil starts where the compass was opened: on the base when the arc crosses it (SSS), else just before the arc is needed */
    S.live = { tab, arcs:B.arcs.map(a => {
      const c = B.pts[a.c], other = B.pts[a.c === B.base[0] ? B.base[1] : B.base[0]];
      let s0 = a.rng[0] - 24;
      if(B.cs === "SSS"){ let t = angOf(sub2(other, c)); while(t < a.rng[0]) t += 360; while(t > a.rng[1]) t -= 360; if(t >= a.rng[0] && t <= a.rng[1]) s0 = t; }
      return { lo:s0, hi:s0, cur:s0 };
    }), t:1, auto:null };
  }
  function arcRange(B, i, k, ov){
    const a = B.arcs[i];
    if(ov && ov.live){
      const L = S.live;
      if(!L || !L.arcs) return a.rng;
      const A = L.arcs[i];
      if(L.auto){ const t = clamp(L.t, 0, 1), f = L.auto[i]; return [lerp(f[0], a.rng[0], t), lerp(f[1], a.rng[1], t)]; }
      return [A.lo, A.hi];
    }
    return a.rng;
  }
  const covers = (g, ang) => { for(const off of [0, 360, -360]){ const x = ang + off; if(x >= g[0] - 1e-6 && x <= g[1] + 1e-6) return true; } return false; };
  /* draws a construction. o: { pre, dx (model shift), k (step), live (the arcs step is live), names } */
  function buildSp(sp, F, B, k, o){
    const u = G.u, pre = o.pre || "", sh = p => F.P(add2(p, [o.dx || 0, 0])), PT_ = n => sh(B.pts[n]);
    const cols = partCols(B.cs), cen = sh(cenOf(Object.values(B.pts)));
    const [b0, b1] = B.base, base0 = PT_(b0), base1 = PT_(b1);
    const meetOn = atS(k, "meet"), otherOn = atS(k, "other"), twoOn = atS(k, "two"), bigOn = atS(k, "bigger");
    /* a quiz that keeps the arcs step but not as a live step draws the arcs whole */
    const liveArcs = o.live && isS(k, "arcs") && !!(ST[k] && ST[k].live);
    if(liveArcs && (!S.live || !S.live.arcs || S.live.B !== B)){ newLiveArcs(S.q.tab, B); S.live.B = B; }
    /* the base */
    sp.push(lnS(pre + "base", base0, base1, colOf(cols.base), { sw:3.6, z:2 }));
    sp.push(outLab(pre + "baseL", base0, base1, [ (base0[0] + base1[0]) / 2, base0[1] - u * 3 ], cm(rx(B.base[2])), { fs:u * .9, c:colOfD(cols.base), pri:6 }));
    sp.push(nLab(pre + "n" + b0, base0, cen, b0)); sp.push(nLab(pre + "n" + b1, base1, cen, b1));
    /* the rays and their angles */
    if(atS(k, "ray")){
      B.rays.forEach((r, i) => {
        const p = PT_(r.from), e = sh(add2(B.pts[r.from], mul2(dirD(r.ang), r.len))), other = r.from === b0 ? base1 : base0;
        const ci = cols.rays ? cols.rays[i] : -1;
        sp.push(lnS(pre + "ray" + i, p, e, colOf(ci), { sw:2.2, z:1 }));
        if(r.right) sp.push(Object.assign(raSp(pre + "rayA" + i, p, other, e, { c:colOfD(ci) }), { z:3 }));
        else arcSp(sp, pre + "rayA" + i, p, other, e, { r:u * 1.5, c:colOf(ci), lab:`${Math.round(r.mark)}°`, lc:colOfD(ci), fs:u * .86 });
        if(otherOn && r.mirror != null){
          const m = sh(add2(B.pts[r.from], mul2(dirD(r.mirror), r.len)));
          sp.push(lnS(pre + "rayM" + i, p, m, colOf(ci), { sw:1.8, z:1, dash:"6 5", o:.75 }));
        }
      });
    }
    /* the arcs */
    if(atS(k, "arcs")){
      B.arcs.forEach((a, i) => {
        const c = PT_(a.c), r = a.r * F.s, g = arcRange(B, i, k, { live:liveArcs }), ci = cols.arcs ? cols.arcs[i] : -1;
        sp.push({ t:"arc", k:pre + "arc" + i, x:c[0], y:c[1], r, a1:-g[0] * D2R, a2:-g[1] * D2R, c:colOf(ci), o:1, z:2, sw:2.4 });
        if(otherOn && a.mrng) sp.push({ t:"arc", k:pre + "arcM" + i, x:c[0], y:c[1], r, a1:-a.mrng[0] * D2R, a2:-a.mrng[1] * D2R, c:colOf(ci), o:.75, z:2, sw:2, dash:"6 5" });
        if(liveArcs){
          const L = S.live, A = L && L.arcs ? L.arcs[i] : null, cur = A ? (L.auto ? arcRange(B, i, k, { live:true })[1] : A.cur) : a.rng[1];
          const pen = add2(c, mul2([cosD(cur), -sinD(cur)], r)), d = norm(sub2(pen, c)), nn = [-d[1], d[0]];
          sp.push(lnS(pre + "leg" + i, c, pen, colOf(ci), { sw:1.6, dash:"4 4", z:2, o:.85 }));
          /* the leg's length: beside its own pencil, on the side away from the base (above it while the leg lies along the base) */
          const at = add2(c, mul2(sub2(pen, c), .92)), sg = dot2(nn, sub2(mid(base0, base1), at));
          const side = Math.abs(sg) < u * .5 ? (nn[1] < 0 ? 1 : -1) : (sg > 0 ? -1 : 1);
          const lp = add2(at, mul2(nn, side * u * 1.75));
          sp.push(Object.assign(txS(pre + "legL" + i, lp[0], lp[1] + u * .3, cm(rx(a.r)), { fs:u * .84, c:colOfD(ci), pri:5 }), { own:true }));
          sp.push(hdlS(pre + "pen" + i, pen, colOfD(ci)));
        }
      });
      if(liveArcs){
        /* a crossing appears as soon as every arc reaches it */
        const hit = B.arcs[0].hits.map((h, j) => B.arcs.every((a, i) => covers(arcRange(B, i, k, { live:true }), a.hits[j])));
        hit.forEach((on, j) => { if(!on) return; const nm = j === 0 ? B.meet[0] : B.meet[1] || B.flip; if(!nm) return; sp.push(dotS(pre + "hit" + j, PT_(nm), COL.unk, u * .3)); });
        G.lv = { F, kind:"arcs", B, dx:o.dx || 0 };
      }
    }
    /* where they meet: the triangle */
    if(meetOn){
      const m = B.meet[0], M = PT_(m);
      const tri = [base0, base1, M];
      sp.push(pgS(pre + "tri", tri, { fill:atS(k, "test") && B.cs !== "SSA" ? COL.ansF : COL.kF, c:"none", z:0 }));
      sp.push(lnS(pre + "s1", base0, M, COL.ink, { sw:2.8, z:2 })); sp.push(lnS(pre + "s2", base1, M, COL.ink, { sw:2.8, z:2 }));
      sp.push(dotS(pre + "m0", M, COL.ink, u * .24)); sp.push(nLab(pre + "n" + m, M, cen, m));
      if(B.two){
        const m2 = B.meet[1], M2 = PT_(m2);
        sp.push(dotS(pre + "m1", M2, COL.ink, u * .24)); sp.push(nLab(pre + "n2" + m, M2, cen, m2, { c:twoOn ? COL.unk : COL.ink }));
        if(twoOn){
          sp.push(pgS(pre + "tri2", [base0, base1, M2], { fill:COL.unkF, c:"none", z:0 }));
          sp.push(lnS(pre + "s3", base1, M2, COL.unk, { sw:2.8, z:2, dash:"7 5" }));
          const t1 = triData([B.pts[b0], B.pts[b1], B.pts[m]]), t2 = triData([B.pts[b0], B.pts[b1], B.pts[m2]]);
          /* the two angles at C while they are the point; on the summary table step the arcs alone */
          const cLab = !atS(k, "all") && !atS(k, "both");
          arcSp(sp, pre + "c1a", M, base0, base1, { r:u * 1.3, c:COL.kD, lab:cLab ? dg(t1.C) : null, lc:COL.kD, fs:u * .84 });
          arcSp(sp, pre + "c2a", M2, base0, base1, { r:u * 1.1, c:COL.unk, lab:cLab ? dg(t2.C) : null, lc:COL.unk, fs:u * .84 });
          sp.forEach(x => { if(x.k === pre + "c1aL" || x.k === pre + "c2aL") x.pri = 2; });
        }
      }
    }
    if(otherOn && B.flip){
      const M = PT_(B.flip);
      sp.push(pgS(pre + "triF", [base0, base1, M], { fill:"rgba(148,163,184,.12)", c:"none", z:0 }));
      sp.push(lnS(pre + "f1", base0, M, COL.muted, { sw:2.2, z:2, dash:"7 5" })); sp.push(lnS(pre + "f2", base1, M, COL.muted, { sw:2.2, z:2, dash:"7 5" }));
      sp.push(dotS(pre + "mF", M, COL.muted, u * .22)); sp.push(nLab(pre + "nF", M, cen, B.flip, { c:COL.muted }));
      const below = M[1] > base0[1];
      sp.push(txS(pre + "flipL", (base0[0] + base1[0]) / 2, below ? M[1] + u * 2.3 : M[1] - u * 1.8, "the same triangle, flipped over", { fs:u * .78, cls:"ui", c:COL.muted, pri:2 }));
    }
    if(bigOn){
      const B2 = PT_(B.names[1] + "₂"), C2 = PT_(B.names[2] + "₂"), A0 = base0;
      sp.push(lnS(pre + "bx", base1, B2, COL.muted, { sw:2.2, z:1, dash:"7 5" }));
      sp.push(lnS(pre + "b1", B2, C2, COL.kD, { sw:2.6, z:2 })); sp.push(lnS(pre + "b2", A0, C2, COL.kD, { sw:2.6, z:2 }));
      sp.push(pgS(pre + "triB", [A0, B2, C2], { fill:"rgba(13,148,136,.07)", c:"none", z:0 }));
      arcSp(sp, pre + "b2a", B2, A0, C2, { r:u * 1.5, c:FC(1), lab:`${B.rays[1].mark}°`, lc:FCD(1), fs:u * .86 });
      sp.push(nLab(pre + "nB2", B2, cen, B.names[1] + "₂")); sp.push(nLab(pre + "nC2", C2, cen, B.names[2] + "₂"));
    }
    return { base0, base1, cen };
  }
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), B = R.B, q = R.q;
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.6, b:2.8 }, res));
    const F = fitTo(consPts(B), box);
    if(!atS(k, "base") && !atS(k, "third")){ piecesSp(sp, "", F, piecesOf(R.cs, q), box, { o:1 }); return sp; }
    if(isS(k, "third")){ piecesSp(sp, "", F, piecesOf(R.cs, q), box, { o:.35 }); return sp; }
    buildSp(sp, F, B, k, { live:true });
    return sp;
  }
  /* tab 4: △ABC as given, and △PQR built from its facts */
  function triSp(sp, pre, Pp, names, o){
    const u = G.u, cen = cenOf(Pp);
    sp.push(pgS(pre + "pg", Pp, { fill:o.fill || COL.oF, c:o.c || COL.ink, sw:2.6, z:1 }));
    names.forEach((nm, i) => sp.push(nLab(pre + "L" + i, Pp[i], cen, nm, { c:o.lc ? o.lc[i] : COL.ink })));
    return cen;
  }
  function liveC4(R){ const L = S.live; return L && L.tab === 4 && L.c ? L.c : R.B2.base[2]; }
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), q = R.q, B1 = R.B1, B2 = R.B2, cs = R.cs;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.6, b:2.8 }, res));
    const p1 = ["A", "B", "C"].map(n => B1.pts[n]), w1 = bbox(p1), c2 = consPts(B2, cs === "AAA" ? [[B2.base[2] * 1.6, 0], mul2(B2.pts.R, 1.6)] : null), w2 = bbox(c2);
    /* the gap between the triangles: at least 3.6 letters' worth on screen, whatever the scale */
    let gap = Math.max(1.6, (w1.x1 - w1.x0) * .3), dx = 0, F = null;
    for(let it = 0; it < 3; it++){
      dx = w1.x1 - w2.x0 + gap;
      F = fitTo(p1.concat(c2.map(p => add2(p, [dx, 0]))), box);
      const need = u * 3.6 / F.s; if(gap >= need - 1e-9) break; gap = need;
    }
    const firstOn = atS(k, "first"), angOn = atS(k, "angles") || atS(k, "third");
    if(firstOn){
      const Pp = p1.map(F.P);
      const cen = triSp(sp, "A", Pp, ["A", "B", "C"], { lc:angOn ? [COL.pD[0], COL.pD[1], COL.pD[2]] : null });
      /* the given facts on △ABC */
      const t1 = R.t1, show = { SSS:["s0", "s1", "s2"], SAS:["s0", "s2", "a0"], RHS:["a2", "s0", "s1"], SSA:["s0", "s1", "a0"], AAA:["a0", "a1"] }[cs];
      show.forEach(x => {
        const i = +x[1];
        if(x[0] === "s"){ const [a, b] = sideSeg(Pp, i); sp.push(sLab("As" + i, a, b, cen, vs(rx([t1.c, t1.a, t1.b][i])), { fs:u * .86, pri:4 })); }
        else if(i === 2 && cs === "RHS") sp.push(raSp("Ara", Pp[2], Pp[0], Pp[1]));
        else angMk(sp, "Aa" + i, Pp, i, angOn ? i + 1 : 1, angOn ? COL.p[i] : COL.muted, { lab:dg([t1.A, t1.B, t1.C][i]), fs:u * .74, ra:false });
      });
      /* the angles measured to compare: on a small △ABC only the matching arcs (the sizes are in the step and the working) */
      const small = Math.min(dist(Pp[0], Pp[1]), dist(Pp[1], Pp[2]), dist(Pp[2], Pp[0])) < u * 5;
      if(angOn && !show.includes("a2") && cs !== "RHS") angMk(sp, "Aa2", Pp, 2, 3, COL.p[2], { lab:small ? null : dg(t1.C), fs:u * .74, ra:false });
      if(angOn) [0, 1].forEach(i => { if(!show.includes("a" + i)) angMk(sp, "Aa" + i, Pp, i, i + 1, COL.p[i], { lab:small ? null : dg([t1.A, t1.B][i]), fs:u * .74, ra:false }); });
    }
    if(!atS(k, "base")){
      const x0 = F.P([w1.x1, 0])[0] + u;
      piecesSp(sp, "B", F, piecesOf(cs, q, q.k.v, ["P", "Q", "R"]), { x:x0, y:box.y, w:box.x + box.w - x0, h:box.h }, { o:atS(k, "third") || atS(k, "ratio") ? .4 : 1 });
      return sp;
    }
    if(cs === "AAA" && atS(k, "any")){
      /* any size: the same angles on a base the slider sets */
      const c = liveC4(R), Rp = mul2(dirD(q.A), c * sinD(q.B) / sinD(q.C)), pts = [[0, 0], [c, 0], Rp].map(p => F.P(add2(p, [dx, 0])));
      const cen = triSp(sp, "Q", pts, ["P", "Q", "R"], { fill:COL.kF, c:COL.kD, lc:[COL.pD[0], COL.pD[1], COL.pD[2]] });
      [0, 1, 2].forEach(i => angMk(sp, "Qa" + i, pts, i, i + 1, COL.p[i], { lab:dg([q.A, q.B, q.C][i]), fs:u * .82, ra:false }));
      const [a, b] = sideSeg(pts, 0); sp.push(sLab("Qs0", a, b, cen, cm(rx(c)), { fs:u * .86, pri:4, c:COL.kD }));
      G.lv = { F, kind:"t4any" };
      return sp;
    }
    const o = buildSp(sp, F, B2, k, { pre:"B", dx, live:true });
    if(angOn && atS(k, "meet")){
      const pts = ["P", "Q", "R"].map(n => F.P(add2(B2.pts[n], [dx, 0])));
      [0, 1, 2].forEach(i => angMk(sp, "Qa" + i, pts, i, i + 1, COL.p[i], { lab:dg([R.t1.A, R.t1.B, R.t1.C][i]), fs:u * .82, ra:false }));
      ["P", "Q", "R"].forEach((n, i) => { const s0 = sp.find(s => s.k === "Bn" + n); if(s0) s0.c = COL.pD[i]; });
    }
    return sp;
  }

  /* ---------------- tab 5: which test? ---------------- */
  /* the marks, as a list: each belongs to the first triangle (side 1) or the second (side 2) */
  function marks5(R){
    const out = [], nm = R.mover;
    let an = 0;
    const both = (f, mk) => { out.push(Object.assign({ side:1, p:f.a }, mk)); out.push(Object.assign({ side:2, p:f.b }, mk)); };
    R.facts.forEach(f => {
      if(f.t === "tick") both(f, { kind:"tick", n:f.n, given:true });
      else if(f.t === "len"){ out.push({ side:1, p:f.a, kind:"len", v:R.len(f.a), given:true }); out.push({ side:2, p:f.b, kind:"len", v:R.len(f.b), given:true }); }
      else if(f.t === "arc"){ an++; both(f, { kind:"ang", n:an, given:true }); }
      else if(f.t === "angv"){ an++; both(f, { kind:"ang", n:an, lab:dg(R.angv(f.a)), given:true }); }
      else if(f.t === "ra") both(f, { kind:"ra", given:true });
    });
    R.imp.forEach(f => {
      if(f.t === "common") out.push({ side:0, p:f.s, kind:"common", imp:true });
      else if(f.t === "vert" || f.t === "par" || f.t === "par2" || f.t === "shared"){ an++; both(f, { kind:"ang", n:an, imp:true }); if(f.t === "par") out.push({ side:0, kind:"par", l1:f.l1, l2:f.l2, imp:true }); }
    });
    void nm;
    return out;
  }
  function drawMarks(sp, pre, Pd, list, triCen, o){
    const u = G.u;
    list.forEach((m, j) => {
      const key = pre + "m" + j, op = o.op == null ? 1 : o.op, col = m.imp ? (o.impCol || COL.muted) : COL.ink;
      if(m.kind === "tick"){ const a = Pd[m.p[0]], b = Pd[m.p[1]]; if(!a || !b) return; tickS(sp, key, a, b, m.n, m.side === 1 ? COL.ink : COL.kD, { o:op }); }
      else if(m.kind === "len"){ const a = Pd[m.p[0]], b = Pd[m.p[1]]; if(!a || !b) return; sp.push(sLab(key, a, b, triCen(m.side), cm(rx(m.v)).replace(" cm", ""), { fs:u * .84, pri:4, c:m.side === 1 ? COL.ink : COL.kD, o:op })); }
      else if(m.kind === "ang"){ const X = Pd[m.p[0]], V = Pd[m.p[1]], Y = Pd[m.p[2]]; if(!X || !V || !Y) return; angAt(sp, key, X, V, Y, m.n, m.imp ? (o.impCol || COL.muted) : COL.p[(m.n - 1) % 4], { lab:m.lab, fs:u * .78, lc:COL.ink, ra:false, o:op }); }
      else if(m.kind === "ra"){ const X = Pd[m.p[0]], V = Pd[m.p[1]], Y = Pd[m.p[2]]; if(!X || !V || !Y) return; sp.push(Object.assign(raSp(key, V, X, Y), { o:op })); }
      else if(m.kind === "common"){ const a = Pd[m.p[0]], b = Pd[m.p[1]]; if(!a || !b) return; sp.push(lnS(key, a, b, col, { sw:4.4, z:2, o:op * .9 }));
        if(o.word){
          const mm = mid(a, b), d = norm(sub2(b, a)), nn = [-d[1], d[0]], at = (t, sd) => { const p = add2(lerp2(a, b, t), mul2(nn, sd * u * 1.4)); return { x:p[0], y:p[1] + u * .3 }; };
          const w = txS(key + "w", mm[0] + nn[0] * u * 1.4, mm[1] + nn[1] * u * 1.4 + u * .3, "common", { fs:u * .76, cls:"ui", c:col, pri:2, o:op });
          w.alts = [at(.5, -1), at(.28, 1), at(.72, 1), at(.28, -1), at(.72, -1)]; sp.push(w);
        } }
      else if(m.kind === "par"){ [m.l1, m.l2].forEach((l, t) => { const a = Pd[l[0]], b = Pd[l[1]]; if(!a || !b) return; chevS(sp, key + "c" + t, mid(a, b), sub2(b, a), col, 1); }); }
      void col;
    });
  }
  /* where the moving triangle goes: beside the figure (or, for two triangles already apart, turned where it is) */
  function mover5(R){
    const P = R.P, M = R.mover === 2 ? R.T2 : R.T1, O = R.mover === 2 ? R.T1 : R.T2;
    const cM = cenOf(M.map(n => P[n])), cO = cenOf(O.map(n => P[n]));
    const Bm = R.lay === "apart" ? R.mvBase : O.map(n => mul2(sub2(P[n], cO), R.sc));
    const all = bbox(Object.values(P)), bw = bbox(Bm);
    const cT = R.lay === "apart" ? cM : [all.x1 + 1.5 - bw.x0, (all.y0 + all.y1) / 2];
    return { M, O, cM, cT, Bm };
  }
  function sc5(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), P = R.P, T1 = R.T1, T2 = R.T2;
    const mvr = mover5(R), apartOn = atS(k, "apart"), moving = isS(k, "apart"), e = moving ? G.e : apartOn ? 1 : 0;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.4, b:2.6 }, res));
    const tgt = mvr.Bm.map(p => add2(mvr.cT, p));
    const F = fitTo(Object.values(P).concat(R.lay === "apart" ? [] : tgt, R.lay === "apart" ? mvr.M.map((n, i) => add2(mvr.cM, rotP(mvr.Bm[i], 0))) : []), box);
    const inPlace = R.lay === "apart";
    /* the points as drawn: in place, the second triangle turns where it is */
    const Pd = {}; Object.keys(P).forEach(n => { Pd[n] = F.P(P[n]); });
    const moved = mvr.M.map((n, i) => add2(lerp2(mvr.cM, mvr.cT, e), poseOf([mvr.Bm[i]], R.ori, e)[0]));
    const Cd = {}; mvr.M.forEach((n, i) => { Cd[n] = F.P(moved[i]); });
    if(inPlace) Object.assign(Pd, Cd);
    const matchOn = atS(k, "match"), allPts = Object.values(Pd), cAll = cenOf(allPts);
    const own = o => Object.assign(o, { own:moving });
    const faint = !inPlace && apartOn ? .5 : 1;
    const t1 = T1.map(n => Pd[n]), t2 = T2.map(n => Pd[n]);
    sp.push(pgS("T1", t1, { fill:COL.oF, c:"none", z:0, o:faint }));
    sp.push((inPlace ? own : x => x)(pgS("T2", t2, { fill:COL.kF, c:"none", z:0, o:faint })));
    const edges = new Map();
    [[T1, 1], [T2, 2]].forEach(([T, w]) => T.forEach((n, i) => { const m = T[(i + 1) % 3], key = [n, m].sort().join(""); if(!edges.has(key)) edges.set(key, { a:n, b:m, w }); }));
    edges.forEach((ed, key) => { const l = lnS("e" + key, Pd[ed.a], Pd[ed.b], COL.ink, { sw:2.6, z:1, o:faint }); sp.push(inPlace && ed.w === 2 ? own(l) : l); });
    const names = [...new Set(T1.concat(T2))];
    names.forEach(n => {
      const i1 = T1.indexOf(n), i2 = T2.indexOf(n), i = i1 >= 0 ? i1 : i2;
      const c = matchOn && (inPlace || !apartOn) ? COL.pD[i] : COL.ink;
      const lab = nLab("n" + n, Pd[n], cAll, n, { c, o:faint });
      sp.push(inPlace && i2 >= 0 && i1 < 0 ? own(lab) : lab);
    });
    /* the marks */
    const triCen = side => cenOf(side === 1 ? T1.map(n => Pd[n]) : T2.map(n => Pd[n]));
    const ml = marks5(R).filter(m => !m.imp || atS(k, "imp"));
    const mk = []; drawMarks(mk, "", Pd, ml, triCen, { op:faint, impCol:atS(k, "imp") ? COL.kD : COL.muted, word:!atS(k, "then") });
    mk.forEach(s => sp.push(inPlace ? own(s) : s));
    /* the side or angle to find */
    const u5 = R.unk, find = S.set.t5find && u5, thenOn = atS(k, "then");
    if(find){
      const lab = (key, p, side, h, c) => {
        if(u5.t === "side"){ const a = Pd[p[0]], b = Pd[p[1]]; sp.push((side === 2 && inPlace ? own : x => x)(sLab(key, a, b, triCen(side), h, { fs:u * .9, pri:7, c, o:faint }))); }
        else { const X = Pd[p[0]], V = Pd[p[1]], Y = Pd[p[2]]; const t = []; angAt(t, key, X, V, Y, 1, c, { lab:h, fs:u * .82, lc:c, ra:false, o:faint }); t.forEach(s => sp.push(side === 2 && inPlace ? own(s) : s)); }
      };
      lab("u1", u5.a, 1, u5.t === "side" ? vs(u5.v1) : `${u5.v}°`, COL.ink);
      lab("u2", u5.b, 2, thenOn ? (u5.t === "side" ? vs(u5.v2) : `${u5.v}°`) : "x", thenOn ? COL.ans : COL.unk);
      if(R.kpair){ const kp = R.kpair; [[kp.a, 1, kp.v1], [kp.b, 2, kp.v2]].forEach(([p, sd, v], j) => { const a = Pd[p[0]], b = Pd[p[1]]; sp.push((sd === 2 && inPlace ? own : x => x)(sLab("kp" + j, a, b, triCen(sd), vs(v), { fs:u * .86, pri:5, o:faint }))); }); }
    }
    /* the copy that is pulled out (two triangles drawn together) */
    if(!inPlace && apartOn){
      const cp = mvr.M.map(n => Cd[n]), cc = cenOf(cp);
      sp.push(own(pgS("cp", cp, { fill:R.mover === 2 ? COL.kF : COL.oF, c:R.mover === 2 ? COL.kD : COL.ink, sw:2.6, z:1 })));
      mvr.M.forEach((n, i) => sp.push(own(nLab("cn" + n, Cd[n], cc, n, { c:matchOn ? COL.pD[i] : COL.ink }))));
      const ml2 = marks5(R).filter(m => (m.side === R.mover) || (m.kind === "common"));
      const t = []; drawMarks(t, "c", Cd, ml2.map(m => m.kind === "common" ? Object.assign({}, m) : m), () => cc, { impCol:COL.kD });
      t.forEach(s => sp.push(own(s)));
      if(matchOn){
        const oth = R.mover === 2 ? T1 : T2;
        oth.forEach((n, i) => { const s0 = sp.find(s => s.k === "n" + n); if(s0){ s0.c = COL.pD[i]; s0.o = 1; } });
      }
    }
    return sp;
  }

  /* ---------------- the question card's picture: the board at the first step, drawn small ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q;
    if(q.tab === 3 || q.tab === 4) return "";
    const W = 440, H = 220;
    Object.assign(G, { W, H, u:12.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(Math.min(1, lastStep())), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.sides = [];
    const f = [null, sc1, sc2, sc3, sc4, sc5][q.tab];
    return declutter(f(k));
  }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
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
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(b.own){ out.push(b); return; }
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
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
    return blend(A, B, ease(S.pr), false);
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
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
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
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${(G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  /* the facts, as a list with their colours */
  const factsList = (F, o) => `<div class="factL">${F.map((f, i) => `<div class="fct"><span class="fdot" style="background:${o && o.plain ? "#94a3b8" : FC(i)}"></span><span class="ft">${f.h}</span>${f.note ? `<span class="fn">${f.note}</span>` : ""}</div>`).join("")}</div>`;
  /* the tests, side by side */
  function testsTable(cur, mode){
    const rowsC = [["SSS", "three sides"], ["SAS", "two sides and the angle between"], ["AAS", "two angles and a matching side"], ["RHS", "right angle, hypotenuse, side"]];
    const rowsS = [["AAA", "three angles equal"], ["SSS", "three sides, same ratio"], ["SAS", "two sides in ratio, angle between"], ["RHS", "right angle, hyp. and side in ratio"]];
    const tr = (r, on) => `<tr class="${on ? "on" : ""}"><td class="tn">${r[0]}</td><td>${r[1]}</td></tr>`;
    if(mode === "both") return `<div class="tt2"><table class="tt"><tr><th colspan="2">Congruent ≡</th></tr>${rowsC.map(r => tr(r, false)).join("")}</table><table class="tt"><tr><th colspan="2">Similar ~</th></tr>${rowsS.map(r => tr(r, r[0] === cur)).join("")}</table></div><div class="ovNote" style="margin-top:.45em">Not tests: SSA, and AAA for congruent.</div>`;
    return `<table class="tt"><tr><th colspan="2">Enough to be sure: congruent</th></tr>${rowsC.map(r => tr(r, r[0] === cur)).join("")}<tr><th colspan="2" class="no2">Not enough</th></tr>${[["SSA", "two sides, angle not between"], ["AAA", "three angles: any size"]].map(r => tr(r, r[0] === cur)).join("")}</table>`;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id || G.card) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const voteSt = (key, ok) => S.vote == null ? "" : key === S.vote ? (key === ok ? " ok" : " no") : key === ok ? " ok" : "";
    if(q.tab === 1){
      if(id === "pick"){ const ok = R.same ? "yes" : "no"; top("pick", `<div class="ovRow"><span class="ovAsk">It will</span>${chip("vote", "yes", "fit exactly", voteSt("yes", ok))}${chip("vote", "no", "not fit", voteSt("no", ok))}</div>`); }
      if(id === "drag"){
        const L = S.live || {}, circ = R.fig === "circ", n = L.n || { s:0, r:0, f:0 };
        let h = `<div class="ovNote">Your moves</div><div class="mvs"><span>slides <b>${n.s}</b></span>${circ ? "" : `<span>turns <b>${n.r}</b></span><span>flips <b>${n.f}</b></span>`}</div>`;
        if(!circ) h += `<div style="margin-top:.5em"><button type="button" class="ovChip go" data-act="flip"${L.fit ? " disabled" : ""}>Flip it over</button></div>`;
        h += L.fit ? `<div class="verdict eq">It fits exactly: congruent!</div>` : !R.same && L.near >= (circ ? 1 : R.n - 1) ? `<div class="verdict ne">So close, but it can't fit: ${circ ? "the radii are different" : "one side is a different length"}.</div>` : `<div class="ovNote" style="margin-top:.45em;line-height:1.4">${circ ? "Drag the circle onto the other one." : "Drag the copy to slide it. Drag the round handle to turn it."}</div>`;
        h += `<div style="margin-top:.5em"><button type="button" class="ovChip" data-act="t1reset">Start again</button>${L.fit || (!R.same) ? `<button type="button" class="ovChip" data-act="t1new">Another one &#9656;</button>` : ""}</div>`;
        side("drag", cardWrap(h), G.u * 9);
      }
    }
    if(q.tab === 2){
      if(id === "pick") top("pick", `<div class="ovRow"><span class="ovAsk">${R.L[0]} matches</span>${R.Lset.map(l => chip("vote", l, l, voteSt(l, R.lab[0]))).join("")}</div>`);
      if(id === "name" || id === "parts"){
        const tri = R.n === 3 ? "△" : "";
        top("name", `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.5).toFixed(0)}px">${tri}${R.L.map((l, i) => PCOL(i, PT(l))).join("")} <span class="op">≡</span> ${tri}${R.lab.map((l, i) => PCOL(i, PT(l))).join("")}</span></div>`);
      }
      if(id === "enl"){ const tri = R.n === 3 ? "△" : ""; top("enl", `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.4).toFixed(0)}px">${tri}${PT(R.L.join(""))} <span class="op">~</span> ${tri}${PT(R.stmt)}</span><span class="ovNote">similar, k = ${vs(R.kE)}</span></div>`); }
      if(id === "turnL"){
        if(!S.turn || S.turn.tab !== 2) newTurn2();
        const T = S.turn, Rt = T.R, n = Rt.n, tri = n === 3 ? "△" : "";
        const slots = [...Array(n)].map((_, i) => { const l = T.picks[i]; const c = T.done ? (l === Rt.lab[i] ? " okS" : " noS") : ""; return `<span class="slot${c}">${l || "&nbsp;"}</span>`; }).join("");
        let h = `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.3).toFixed(0)}px">${tri}${Rt.L.join("")} <span class="op">≡</span> ${tri}${slots}</span>`;
        if(!T.done) h += `<button type="button" class="ovChip" data-act="t2clr"${T.picks.length ? "" : " disabled"}>Clear</button><button type="button" class="ovChip go" data-act="t2chk"${T.picks.length === n ? "" : " disabled"}>Check</button>`;
        else h += `<span class="ovNote ${T.ok ? "good" : "bad"}">${T.ok ? "Right, in matching order." : `Not quite: ${tri}${Rt.L.join("")} ≡ ${tri}${Rt.stmt}`}</span><button type="button" class="ovChip go" data-act="t2new">Another one &#9656;</button>`;
        if(T.tries) h += `<span class="ovNote">Score: ${T.score} of ${T.tries}</span>`;
        top("t2", h + `</div>`);
      }
    }
    if(q.tab === 3){
      const F = factsOf(R.cs, R.q, ["A", "B", "C"]);
      if(id === "all") side("all", cardWrap(testsTable(R.cs, "c"), .86), G.u * 11);
      else side("facts", cardWrap(`<div class="ovNote">The facts</div>${factsList(F)}` + (id === "test" ? `<div class="verdict ${R.test ? "eq" : "ne"}">${R.test ? `${R.cs}: enough to be sure` : `${R.cs}: not enough`}</div>` : "")), G.u * 7);
      if(id === "pick"){ const ok = R.test ? "one" : "more"; top("pick", `<div class="ovRow"><span class="ovAsk">We can build</span>${chip("vote", "one", "only one triangle", voteSt("one", ok))}${chip("vote", "more", "more than one", voteSt("more", ok))}</div>`); }
      if(id === "arcs" && ST[k] && ST[k].live) top("arcs", `<div class="ovRow"><span class="ovNote">Drag ${R.B.arcs.length > 1 ? "each pencil" : "the pencil"} round to draw ${R.B.arcs.length > 1 ? "the arcs" : "the arc"}.</span><button type="button" class="ovChip go" data-act="arcsAuto">Draw ${R.B.arcs.length > 1 ? "them" : "it"} for me</button></div>`);
    }
    if(q.tab === 4){
      const F1 = factsOf(R.cs, R.q, ["A", "B", "C"]), F2 = factsOf(R.cs, R.q, ["P", "Q", "R"], R.k.v);
      /* the facts card while the facts are being read; once building starts the board and the working carry them, and the triangles get the room */
      if(id === "both") side("both", cardWrap(testsTable(R.cs, "both"), .82), G.u * 12);
      else if(["facts", "first", "ratio", "third"].includes(id)) side("facts", cardWrap(`<div class="ovNote">△ABC</div>${factsList(F1, { plain:true })}<div class="ovNote" style="margin-top:.45em">△PQR</div>${factsList(F2)}`), G.u * 9);
      if(id === "arcs" && ST[k] && ST[k].live) top("arcs", `<div class="ovRow"><span class="ovNote">Drag ${R.B2.arcs.length > 1 ? "each pencil" : "the pencil"} round.</span><button type="button" class="ovChip go" data-act="arcsAuto">Draw ${R.B2.arcs.length > 1 ? "them" : "it"} for me</button></div>`);
      if(id === "any"){
        const c = liveC4(R), c0 = R.B2.base[2];
        top("any", `<div class="ovRow"><span class="ovAsk">PQ</span><input class="ovRange" type="range" min="${Math.round(c0 * 5)}" max="${Math.round(c0 * 16)}" value="${Math.round(c * 10)}" data-act="c4" aria-label="The length of PQ" style="width:min(240px,40vw)"><span class="ovNote" data-dyn>${cm(rx(c))}: the same angles</span></div>`);
      }
      if(id === "test") top("stmt", R.test ? `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.4).toFixed(0)}px">△${PCOL(0, PT("A"))}${PCOL(1, PT("B"))}${PCOL(2, PT("C"))} <span class="op">~</span> △${PCOL(0, PT("P"))}${PCOL(1, PT("Q"))}${PCOL(2, PT("R"))}</span><span class="verdict eq">${R.cs}: similar</span></div>`
        : `<div class="ovRow"><span class="verdict ne">${R.cs}: not enough to be sure</span></div>`);
    }
    if(q.tab === 5){
      if(id === "pick"){
        const ok = R.rel === "cong" ? "c" : R.rel === "sim" ? "s" : "n";
        top("pick", `<div class="ovRow"><span class="ovAsk">The triangles are</span>${chip("vote", "c", "congruent ≡", voteSt("c", ok))}${chip("vote", "s", "similar ~", voteSt("s", ok))}${chip("vote", "n", "not enough to tell", voteSt("n", ok))}</div>`);
      }
      if((id === "name" || id === "then") && R.sym) top("stmt", `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.4).toFixed(0)}px">△${R.T1.map((n, i) => PCOL(i, PT(n))).join("")} <span class="op">${R.sym}</span> △${R.T2.map((n, i) => PCOL(i, PT(n))).join("")}</span><span class="ovNote">${R.test}</span></div>`);
      if(id === "test") side("t5", cardWrap(testsTable(R.rel === "cong" ? R.test : R.rel === "sim" ? R.test : "SSA", R.rel === "sim" ? "both" : "c"), .8), G.u * 11);
    }
    return out;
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
      const sideToo = G.wide && want.some(w => w[0].place === KIND_SIDE), lw = G.W - G.cw - u * 1.2;
      if(o.place === KIND_TOP) style = sideToo ? `left:${(lw / 2 + u * .2).toFixed(0)}px;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(lw - 8, 900).toFixed(0)}px;` : `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get ABC(){ return ABC; },
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get CASE_NAME(){ return CASE_NAME; },
      get CASE_NAME_S(){ return CASE_NAME_S; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get FC(){ return FC; },
      get FCD(){ return FCD; },
      get FIGW(){ return FIGW; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get K4(){ return K4; },
      get KEYCAP(){ return KEYCAP; },
      get KF(){ return KF; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KT(){ return KT; },
      get KV(){ return KV; },
      get LAYS(){ return LAYS; },
      get LAYW(){ return LAYW; },
      get LETTERS3(){ return LETTERS3; },
      get LETTERS4(){ return LETTERS4; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NOTS_C(){ return NOTS_C; },
      get NOTS_S(){ return NOTS_S; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PCOL(){ return PCOL; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get QUADS(){ return QUADS; },
      get RAT(){ return RAT; },
      get ROT15(){ return ROT15; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get SYM(){ return SYM; },
      get T5(){ return T5; },
      get TABS(){ return TABS; },
      get TESTS_C(){ return TESTS_C; },
      get TESTS_S(){ return TESTS_S; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get U(){ return U; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angAt(){ return angAt; },
      get angMk(){ return angMk; },
      get angN(){ return angN; },
      get angNm(){ return angNm; },
      get angOf(){ return angOf; },
      get anglesOf(){ return anglesOf; },
      get arcRange(){ return arcRange; },
      get arcSp(){ return arcSp; },
      get areaOf(){ return areaOf; },
      get arwLab(){ return arwLab; },
      get asinD(){ return asinD; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get build(){ return build; },
      get buildSp(){ return buildSp; },
      get buildSteps(){ return buildSteps; },
      get calcShow(){ return calcShow; },
      get camPts(){ return camPts; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get caseFor(){ return caseFor; },
      get casePool(){ return casePool; },
      get cenOf(){ return cenOf; },
      get checkFit1(){ return checkFit1; },
      get chevS(){ return chevS; },
      get circPts(){ return circPts; },
      get clamp(){ return clamp; },
      get cm(){ return cm; },
      get colOf(){ return colOf; },
      get colOfD(){ return colOfD; },
      get consPts(){ return consPts; },
      get copyPose1(){ return copyPose1; },
      get cosD(){ return cosD; },
      get covers(){ return covers; },
      get cross2(){ return cross2; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get derive5(){ return derive5; },
      get dg(){ return dg; },
      get dimSp(){ return dimSp; },
      get dirD(){ return dirD; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get drawMarks(){ return drawMarks; },
      get ease(){ return ease; },
      get enlarge(){ return enlarge; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get factLine(){ return factLine; },
      get factText(){ return factText; },
      get factsList(){ return factsList; },
      get factsOf(){ return factsOf; },
      get findMatch(){ return findMatch; },
      get fitTo(){ return fitTo; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get gen5(){ return gen5; },
      get gridBox(){ return gridBox; },
      get gridS(){ return gridS; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get impText(){ return impText; },
      get inLab(){ return inLab; },
      get inPoly(){ return inPoly; },
      get inSideLab(){ return inSideLab; },
      get intTri(){ return intTri; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kText(){ return kText; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get labOf(){ return labOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenText(){ return lenText; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liveC4(){ return liveC4; },
      get liveFit(){ return liveFit; },
      get livePose1(){ return livePose1; },
      get lnS(){ return lnS; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ3(){ return makeQ3; },
      get makeQ4(){ return makeQ4; },
      get makeQ5(){ return makeQ5; },
      get maps(){ return maps; },
      get marks5(){ return marks5; },
      get mid(){ return mid; },
      get mirX(){ return mirX; },
      get mover5(){ return mover5; },
      get movesOf(){ return movesOf; },
      get mul2(){ return mul2; },
      get mulText(){ return mulText; },
      get nLab(){ return nLab; },
      get newLive1(){ return newLive1; },
      get newLiveArcs(){ return newLiveArcs; },
      get newTurn2(){ return newTurn2; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get okTri(){ return okTri; },
      get oneText(){ return oneText; },
      get orient(){ return orient; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get partCols(){ return partCols; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get piecesOf(){ return piecesOf; },
      get piecesSp(){ return piecesSp; },
      get plain(){ return plain; },
      get pointIn(){ return pointIn; },
      get pose2(){ return pose2; },
      get poseAll(){ return poseAll; },
      get poseMv(){ return poseMv; },
      get poseOf(){ return poseOf; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get quadFromAngles(){ return quadFromAngles; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get rowOf(){ return rowOf; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc1circ(){ return sc1circ; },
      get sc2(){ return sc2; },
      get sc2turn(){ return sc2turn; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sc5(){ return sc5; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideNm(){ return sideNm; },
      get sideSeg(){ return sideSeg; },
      get sidesOf(){ return sidesOf; },
      get simK(){ return simK; },
      get sinD(){ return sinD; },
      get sqLab(){ return sqLab; },
      get sqLabFit(){ return sqLabFit; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsBuild(){ return stepsBuild; },
      get stepsText(){ return stepsText; },
      get sub2(){ return sub2; },
      get termin(){ return termin; },
      get testParts(){ return testParts; },
      get testsTable(){ return testsTable; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get triData(){ return triData; },
      get triForCase(){ return triForCase; },
      get triFromSides(){ return triFromSides; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get turnWord(){ return turnWord; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get vLab(){ return vLab; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);

/* =====================================================================
   PICTURES ON THE CARD (tools/geo-b-quiz/pics.js; shared with the
   worksheets). The figures themselves mostly come from the teaching
   tools' own boards (ePic); these are the pictures the tools don't draw:
     GB.tris  a row of triangles at ONE scale (so congruent triangles look
              congruent): each with its corners named and its marks — side
              lengths, angles with their arcs, right angles, equal-side
              ticks. Used for "pick the congruent pair" and "are these two
              triangles similar?".
   Model points are [x, y] with y up. On paper (o.paper) sizes are mm.
   ===================================================================== */
const GB = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", line:"#334155", fill:"rgba(100,116,139,.10)", fill2:"rgba(13,148,136,.10)", k:"#0f766e",
    arcs:["#1d4ed8", "#c2410c", "#6d28d9"], unk:"#db2777" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const D2R = Math.PI / 180;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
  const len = v => Math.hypot(v[0], v[1]), nrm = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
  const cen = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  /* a triangle from its sides: P0 at the origin, P1 along the x-axis, P2 above. a = P1P2, b = P2P0, c = P0P1 */
  function fromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* turn (degrees) and flip a triangle about its centre */
  function pose(P, r, m){
    const c = cen(P), cs = Math.cos(r * D2R), sn = Math.sin(r * D2R);
    return P.map(p => { let d = sub(p, c); if(m) d = [-d[0], d[1]]; return [d[0] * cs - d[1] * sn, d[0] * sn + d[1] * cs]; });
  }
  const angAt = (P, i) => { const a = sub(P[(i + 2) % 3], P[i]), b = sub(P[(i + 1) % 3], P[i]); return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b))))) / D2R; };
  /* tris: [{ P (3 points), names:["A","B","C"], sides:{ 0:"5", … } (side i = Pi to Pi+1), angs:{ i:{ lab, n } }, ra:i, ticks:{ i:n }, fill, cap }]
     o: { W, H (px, or mm with paper), gap (model units), pad, fs, aria } */
  function tris(list, o){
    o = o || {};
    const paper = !!o.paper, W = o.W || 520, H = o.H || 220;
    /* each triangle in its own frame, laid side by side at one scale */
    const frames = list.map(t => { const xs = t.P.map(p => p[0]), ys = t.P.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; });
    const gap = o.gap == null ? 2.4 : o.gap, room = o.room == null ? 1.4 : o.room;
    const tw = frames.reduce((s, f) => s + (f.x1 - f.x0), 0) + gap * (list.length - 1) + room * 2, th = Math.max(...frames.map(f => f.y1 - f.y0)) + room * 2 + (list.some(t => t.cap) ? 1.4 : 0);
    /* o.scale: model units to mm, fixed (a triangle in cm printed at its true size is scale 10) */
    const s = o.scale || Math.min(W / tw, H / th);
    const ww = tw * s, hh = th * s;
    const fs = o.fs || (paper ? 3.6 : Math.max(12, Math.min(17, s * .62)));
    const sw = paper ? .35 : 2.2, swA = paper ? .3 : 1.8;
    let x = room, h = "";
    const capY = list.some(t => t.cap) ? (th - .5) : null;
    list.forEach((t, j) => {
      const f = frames[j], dx = x - f.x0, oy = room + (Math.max(...frames.map(g => g.y1 - g.y0)) - (f.y1 - f.y0)) / 2;
      const X = p => (p[0] + dx) * s, Y = p => (room + (f.y1 - p[1]) + (oy - room)) * s;
      const PP = t.P.map(p => [X(p), Y(p)]), cc = cen(PP);
      /* a cut-out: a dashed line to cut along, a pair of scissors at one corner */
      h += `<polygon points="${PP.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${t.cut ? "#fff" : t.fill || (j ? COL.fill2 : COL.fill)}" stroke="${COL.line}" stroke-width="${sw}" stroke-linejoin="round"${t.cut ? ` stroke-dasharray="${paper ? "1.6 1.1" : "7 5"}"` : ""}/>`;
      if(t.cut){ const m = mul(add(PP[0], PP[1]), .5); h += `<text x="${f1(m[0])}" y="${f1(m[1] + fs * .38)}" text-anchor="middle" font-size="${f1(fs * 1.15)}" fill="${COL.muted}" class="ui">✂</text>`; }
      /* right angle */
      if(t.ra != null){
        const i = t.ra, a = nrm(sub(PP[(i + 2) % 3], PP[i])), b = nrm(sub(PP[(i + 1) % 3], PP[i])), q = paper ? 2.6 : 11;
        const p1 = add(PP[i], mul(a, q)), p3 = add(PP[i], mul(b, q)), p2 = add(p1, mul(b, q));
        h += `<path d="M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}L${f1(p3[0])} ${f1(p3[1])}" fill="none" stroke="${COL.ink}" stroke-width="${swA}"/>`;
      }
      /* angles: an arc (n arcs for matching) and the size */
      Object.keys(t.angs || {}).forEach(k => {
        const i = +k, A = t.angs[k], a = nrm(sub(PP[(i + 2) % 3], PP[i])), b = nrm(sub(PP[(i + 1) % 3], PP[i]));
        const a0 = Math.atan2(a[1], a[0]), a1 = Math.atan2(b[1], b[0]);
        let da = a1 - a0; while(da <= -Math.PI) da += 2 * Math.PI; while(da > Math.PI) da -= 2 * Math.PI;
        const r0 = paper ? 4.6 : 20, col = A.col || COL.arcs[(A.n || 1) - 1] || COL.ink;
        for(let q = 0; q < (A.n || 1); q++){
          const r = r0 + q * (paper ? .9 : 4), p0 = add(PP[i], [Math.cos(a0) * r, Math.sin(a0) * r]), p1 = add(PP[i], [Math.cos(a0 + da) * r, Math.sin(a0 + da) * r]);
          h += `<path d="M${f1(p0[0])} ${f1(p0[1])}A${f1(r)} ${f1(r)} 0 0 ${da > 0 ? 1 : 0} ${f1(p1[0])} ${f1(p1[1])}" fill="none" stroke="${col}" stroke-width="${swA}"/>`;
        }
        if(A.lab){
          const mid = a0 + da / 2, rl = r0 + (paper ? 4.4 : 17) + (A.n > 1 ? (A.n - 1) * (paper ? .9 : 4) : 0), p = add(PP[i], [Math.cos(mid) * rl, Math.sin(mid) * rl]);
          h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs * .92)}" fill="${A.lc || COL.ink}" stroke="#fff" stroke-width="${paper ? .8 : 3}" paint-order="stroke" stroke-linejoin="round">${escT(A.lab)}</text>`;
        }
      });
      /* sides: the length outside the side, and ticks across it */
      Object.keys(t.sides || {}).forEach(k => {
        const i = +k, a = PP[i], b = PP[(i + 1) % 3], m = mul(add(a, b), .5), d = nrm(sub(b, a));
        let nn = [-d[1], d[0]]; if((m[0] - cc[0]) * nn[0] + (m[1] - cc[1]) * nn[1] < 0) nn = mul(nn, -1);
        const off = fs * (Math.abs(nn[1]) > .7 ? .95 : 1.25), p = add(m, mul(nn, off));
        const S0 = t.sides[k], lab = typeof S0 === "object" ? S0.lab : S0, lc = typeof S0 === "object" && S0.c ? S0.c : COL.ink;
        h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}" fill="${lc}" stroke="#fff" stroke-width="${paper ? .8 : 3}" paint-order="stroke" stroke-linejoin="round">${escT(lab)}</text>`;
      });
      Object.keys(t.ticks || {}).forEach(k => {
        const i = +k, a = PP[i], b = PP[(i + 1) % 3], m = mul(add(a, b), .5), d = nrm(sub(b, a)), nn = [-d[1], d[0]], n = t.ticks[k], tl = paper ? 1.6 : 7, sp = paper ? .9 : 4;
        for(let q = 0; q < n; q++){ const c0 = add(m, mul(d, (q - (n - 1) / 2) * sp)); const e0 = add(c0, mul(nn, tl)), e1 = add(c0, mul(nn, -tl));
          h += `<line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.ink}" stroke-width="${swA}"/>`; }
      });
      /* the corners' names, out from the middle */
      (t.names || []).forEach((n, i) => { const d = nrm(sub(PP[i], cc)), p = add(PP[i], mul(d, fs * .95));
        h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs * 1.02)}" font-weight="800" fill="${COL.ink}" class="ptn">${escT(n)}</text>`; });
      if(t.cap && capY != null) h += `<text x="${f1((x + (f.x1 - f.x0) / 2) * s)}" y="${f1(capY * s)}" text-anchor="middle" font-size="${f1(fs * .92)}" font-weight="800" fill="${COL.muted}" class="ui">${escT(t.cap)}</text>`;
      x += (f.x1 - f.x0) + gap;
    });
    const dim = paper ? ` width="${f1(ww)}mm" height="${f1(hh)}mm"` : "";
    return `<svg class="pcPic gbTris" viewBox="0 0 ${f1(ww)} ${f1(hh)}"${dim} data-vw="${f1(ww)}" data-vh="${f1(hh)}" role="img" aria-label="${escT(o.aria || "Triangles")}">${h}</svg>`;
  }
  return { tris, fromSides, pose, angAt, cen };
})();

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
/* a name in a question: x, y, a, b in italics (pink), ∠ABC upright */
const NAMEQ = nm => /^[a-z]$/.test(nm) ? LT(nm, "cUnk") : nm.startsWith("∠") ? ANGN(nm.slice(1)) : nm;
/* a scale factor as written: a whole number, a terminating decimal (1.5), or a fraction (4/3); a reduction as a fraction (½) */
const terminD = d => { d = Math.round(d); while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
const kHTML = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : FRH(k.n, k.d);
const kPlain = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : `${k.n}/${k.d}`;
const KS = k => `<span class="cK">${kHTML(k)}</span>`;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* =====================================================================
   THE TOOLS' OWN PICTURES, DRAWN SMALL: a tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. Each engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false;
const TRANSIENT = ["vote", "live", "drag", "fam", "turn", "meas", "tw", "sweepA"];
function ePic(key, mq, setO, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, t4why:false }, setO || {});
  S.q = mq; S.R = o.R || E0.derive(mq);
  TRANSIENT.forEach(k => { if(k in S) S[k] = null; });
  if("votes" in S) S.votes = {};
  const W = o.W || 460, H = o.H || 250;
  /* o.hide: the masks this picture is drawn with (a value shown as x, or left off), as if it were the model before checking */
  const keepMQ = MQ; if(o.hide) MQ = Object.assign({ settled:false }, o.hide);
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    Object.assign(G, { W, H, u:o.u || 12.5, wide:false, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = [[], [], [], [], []];
    sp.forEach(s => { if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__GBQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink: the tool lays a figure out for every step of its story, and a card shows one step */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad; vb = [Math.max(0, bb.x - m), Math.max(0, bb.y - m), Math.min(W, bb.x + bb.width + m) - Math.max(0, bb.x - m), Math.min(H, bb.y + bb.height + m) - Math.max(0, bb.y - m)].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figures for this question")}">${out}</svg>`;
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
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|°|degrees?|times)$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, 4.5 or 3/2.", two:"Fill in every box.", stmt:"Fill in every corner of the statement.", chain:"Fill in every angle and choose a reason for every step." };
/* =====================================================================
   QUESTIONS — the figures come from the teaching tools' own question
   makers and derive (the same triangles, constructions, polygons and
   chains of reasoning), so the answer and the model agree. An item:
   { cat, eng ("etb", "ss" or "awr", or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking), start (the step it opens on), set (the tool's settings for
   the model), mask / maskV (values hidden until the question is checked),
   hideNums (numbers hidden in the step words), q (the question), pic (a
   picture on the card), lines (the answer line, with @F0@ boxes),
   steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vsN(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", key:o.key || "",
    same:!!o.same, paper:o.paper || null, tipSwap:o.tipSwap || null };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, frac (a scale factor: a fraction is fine, and one that doesn't end as a decimal must be a fraction),
   slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, post } */
function fieldOf(o, i){
  const g = k => Array.isArray(o[k]) ? o[k][i] : o[k];
  const ans = Array.isArray(o.ans) ? o.ans[i] : o.ans, dp = g("dp") == null ? null : g("dp"), tol = g("tol") || null;
  return { t:g("int") ? "int" : "num", base:i, ans, dp, tol, frac:!!g("frac"), kf:g("kf") || null,
    slips:keepOff(Array.isArray(o.ans) ? (o.slips || [])[i] : o.slips, ans, dp, tol), nudges:keepOff(Array.isArray(o.ans) ? (o.nudges || [])[i] : o.nudges, ans, dp, tol),
    int:!!g("int"), round2:!!g("round2"), chk:Array.isArray(o.chk) ? o.chk[i] : o.chk || null };
}
function ONE(o){
  const f = fieldOf(o, 0);
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …]; o.joins = words between them on one line */
function MULTI(o){
  const fs = o.ans.map((a, i) => fieldOf(o, i));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.line ? [o.line] : o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, noSwap:!!o.noSwap, multiCheck:o.multiCheck || null }));
  it.plines = lines;
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 18; it.mcTwo = !!o.two || (!!o.row && longest > 18);
  return it;
}
/* a statement: △ABC ≡ △[ ][ ][ ] (or ~). o.first = "ABC", o.sym = "≡" or "~", o.letters = the other figure's letters, o.ans = ["Q", "R", "P"] */
function STMT(o){
  return itemOf(o, [], stepOf(o.cat, "stmt", { fname:o.first, sym:o.sym || "≡", letters:o.letters, ans:o.ans, tri:o.tri !== false, sel:[], slips:o.slips || [], why:o.why }));
}
/* a chain of reasoning: one angle (or length) and one reason for every step.
   o.rows = [{ name ("x", "∠ABC"), unit ("°" or "cm"), ans, r (the right reason's key), opts (four reason keys), pre (what the line starts with) }] */
function CHAIN(o){
  const rows = o.rows.map(r => Object.assign({ unit:"°" }, r));
  return itemOf(o, [], stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), why:o.why, rmarks:null }));
}
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, set, stop, start, view, o) => Object.assign({ eng, mq, R, set, stop, start, view, same:true }, o || {});
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* =====================================================================
   CONGRUENT AND SIMILAR TRIANGLES — what the two papers share: the
   teaching tool Enough to Be Sure (ENG.etb): its question makers, its
   facts, its tests, and its board drawn small for the card.
   ===================================================================== */
const ET = ENG.etb;
const { makeQ1:eQ1, makeQ2:eQ2, gen5:eGen5, derive:eDerive, triForCase:eTriFor, TESTS_C:E_TC, TESTS_S:E_TS, CASE_NAME:E_CN, CASE_NAME_S:E_CNS,
  factsOf:eFacts, LETTERS3:E_L3, sideNm:eSide, angNm:eAng, triFromSides:eTriS, triData:eTriD, RAT:eRAT } = ET;
/* the tool's settings for the model: no class votes */
const etSet = (tab, o) => Object.assign({ tab, t1fig:"tri", t1same:"mix", t1len:true, t2fig:"tri", t2enl:false, t3c:"mix", t4c:"mix", t4k:"mix", t5lay:"apart", t5rel:"cong", t5find:false, pred:false }, o || {});
const ePicT = (q, set, step, o) => ePic("etb", q, set, step, Object.assign({ W:470, H:250, u:15 }, o || {}));
const etModel = (q, set, stop, start, view, o) => modelOf("etb", q, eDerive(q), set, stop, start, view, o);
const CS_WORD = { SSS:"SSS", SAS:"SAS", AAS:"AAS", RHS:"RHS", SSA:"SSA", AAA:"AAA" };
/* a set of facts in words: "AB = 6 cm, AC = 4 cm, ∠A = 50°" */
const factsHTML = (cs, T, N, k) => eFacts(cs, T, N, k).map(f => `<span class="nw fct">${f.t.replace(/([A-Z])([A-Z])\s=/g, (m, a, b) => `${PTN(a + b)} =`).replace(/∠([A-Z])/g, (m, a) => ANGN(a))}${f.note ? ` <span class="fnote">(${f.note})</span>` : ""}</span>`).join(", ");
/* a test's options: the right one and three others */
function testOpts(right, pool){
  const others = shuffle(pool.filter(x => x !== right)).slice(0, 3);
  return [right].concat(others);
}
const NOT_ENOUGH = "Not enough to be sure";
/* the facts as marks on a small triangle (for the pictures that the tool doesn't draw) */
function marksFor(cs, T, N){
  /* sides: c = AB (0), a = BC (1), b = CA (2); angles at A (0), B (1), C (2) */
  const o = { sides:{}, angs:{}, ra:null };
  const L = v => vsN(v);
  if(cs === "SSS"){ o.sides = { 0:L(T.c), 1:L(T.a), 2:L(T.b) }; }
  else if(cs === "SAS"){ o.sides = { 0:L(T.c), 2:L(T.b) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 } }; }
  else if(cs === "AAS"){ o.sides = { 1:L(T.a) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 }, 1:{ lab:`${T.B}°`, n:2 } }; }
  else if(cs === "RHS"){ o.sides = { 0:L(T.c), 1:L(T.a) }; o.ra = 2; }
  else if(cs === "SSA"){ o.sides = { 0:L(T.c), 1:L(T.a) }; o.angs = { 0:{ lab:`${T.A}°`, n:1 } }; }
  else { o.angs = { 0:{ lab:`${T.A}°`, n:1 }, 1:{ lab:`${T.B}°`, n:2 }, 2:{ lab:`${T.C}°`, n:3 } }; }
  return o;
}
/* the triangle a set of facts describes (A at the origin, B along the x-axis, C above), as GB wants it */
function triPts(cs, T){
  if(cs === "SSS") return GB.fromSides(T.a, T.b, T.c);
  if(cs === "SAS") return [[0, 0], [T.c, 0], [T.b * Math.cos(T.A * Math.PI / 180), T.b * Math.sin(T.A * Math.PI / 180)]];
  if(cs === "AAS" || cs === "AAA"){ const C = 180 - T.A - T.B, a = T.a || 6, c = a * Math.sin(C * Math.PI / 180) / Math.sin(T.A * Math.PI / 180), b = a * Math.sin(T.B * Math.PI / 180) / Math.sin(T.A * Math.PI / 180); return GB.fromSides(a, b, c); }
  if(cs === "RHS"){ const h = Math.sqrt(T.c * T.c - T.a * T.a); return GB.fromSides(T.a, h, T.c); }
  if(cs === "SSA"){ const lo = T.c * Math.sin(T.A * Math.PI / 180), dt = Math.sqrt(Math.max(0, T.a * T.a - lo * lo)), t1 = T.c * Math.cos(T.A * Math.PI / 180) + dt; return [[0, 0], [T.c, 0], [t1 * Math.cos(T.A * Math.PI / 180), t1 * Math.sin(T.A * Math.PI / 180)]]; }
  return GB.fromSides(T.a, T.b, T.c);
}
const L3 = () => pick([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"], ["K", "L", "M"]]);
/* a statement's slips: the corners in the order they sit round the figure, or as written */
function stmtSlips(ans, letters, wordFix){
  const sl = [];
  const add = (seq, msg) => { if(seq.join("") !== ans.join("")) sl.push({ seq, msg }); };
  add(letters.slice(0, 3), `Those are the corners in the order they are named, not the order that matches. ${wordFix}`);
  add([ans[0], ans[2], ans[1]], `Two corners are swapped. ${wordFix}`);
  return sl;
}
/* tab 5 (which test?): the two triangles' marks, and what the figure tells us */
const set5 = (q, find) => etSet(5, { t5lay:q.lay, t5rel:q.rel, t5find:!!find });
const pic5 = (g, find) => ePicT(g.q, set5(g.q, find), "look", { W:500, H:250, u:16, aria:"Two triangles with their marks" });
const model5 = (g, stop, find, o) => modelOf("etb", g.q, g.R, set5(g.q, find), stop, "look", "Which test?", Object.assign({ key:"c5:" + JSON.stringify(g.q) }, o || {}));
const impWords = R => R.imp.map(f => f.t === "common" ? `${eSide(f.s)} is a common side` : f.t === "vert" ? `∠${eAng(f.a)} = ∠${eAng(f.b)} (vertically opposite angles)`
  : f.t === "par" || f.t === "par2" ? `∠${eAng(f.a)} = ∠${eAng(f.b)} (${f.word} angles${f.l1 ? `, ${eSide(f.l1)} ∥ ${eSide(f.l2)}` : ""})` : f.t === "shared" ? `∠${eAng(f.a)} is in both triangles` : "");
/* a statement question: the second triangle's letters are not already in matching order, and until it is
   checked the tool's step words call it by its letters in alphabetical order (they name it in matching order) */
function scramble5(g){
  if(!g) return g;
  if(g.q.lay === "apart"){
    const L = g.q.L2.slice(), srt = L.slice().sort().join("");
    for(let t = 0; t < 12; t++){ const p = shuffle(L); if(p.join("") !== srt){ g.q.L2 = p; break; } }
    g.R = eDerive(g.q);
  }
  return g;
}
const swapT2 = R => { const a = "△" + R.T2.join(""), b = "△" + R.T2.slice().sort().join(""); return a === b ? [] : [[a, b]]; };
/* =====================================================================
   CONGRUENT TRIANGLES (scope cong) — tabs 1 (move it on top), 2 (match
   and name), 3 (enough for congruent?) and 5 (which test?) of Enough to
   Be Sure, and a pick-the-pair the tool doesn't draw.
   ===================================================================== */
const sideTxt = (L, i, n) => L[i] + L[(i + 1) % (n || L.length)];
/* ---------- tab 1: move it on top ---------- */
function gen1c(o){
  for(let t = 0; t < 60; t++){
    const q = eQ1(etSet(1, { t1fig:o.fig || "tri", t1same:o.same == null ? "mix" : o.same ? "same" : "diff" }));
    if(!q || (q.fig !== "circ" && !q.ori)) continue;
    if(o.flip != null && q.fig !== "circ" && !!eDerive(q).mv.flip !== o.flip) continue;
    return { q, R:eDerive(q) };
  }
  return null;
}
const pic1c = (g, step) => ePicT(g.q, etSet(1, { t1fig:g.q.fig }), step || "two", { W:500, H:240, u:16, aria:g.q.fig === "circ" ? "Two circles" : "A figure and a copy of it, turned" + (g.q.ori && g.q.ori.m ? " and flipped" : "") });
const model1c = (g, stop) => modelOf("etb", g.q, g.R, etSet(1, { t1fig:g.q.fig }), stop, "two", "Move it on top", { key:"c1:" + JSON.stringify(g.q.s || g.q.qi || g.q.r1) + JSON.stringify(g.q.ori || "") });
const lenList = (R, side) => (side ? R.qsides : R.sides).map(v => vsN(v)).join(", ");
function cMoves(level){
  const g = gen1c({ fig:level === "sweet" || level === "mild" ? "tri" : pick(["tri", "quad"]), same:true, flip:Math.random() < .55 });
  const R = g.R, fw = R.n === 3 ? "triangle" : "quadrilateral", flip = !!R.mv.flip;
  const A = "a slide and a turn", B = "a slide, a turn and a flip", C = "a slide only", D = "none: they aren't congruent";
  const why = () => (flip ? `The copy is a mirror image: its corners go round the other way, so after the slide and the turn it must be flipped over as well.`
    : `The copy faces the same way round as the first ${fw}: a slide and a turn put it exactly on top, with no flip.`) + ` Slides, turns and flips (translations, rotations and reflections) don't change any length or angle.`;
  return MC(Object.assign(model1c(g, level === "sweet" ? "slide" : "two"), { cat:"ct-move",
    q:`The two ${fw}s are congruent. Which moves put the copy exactly on top of the first one?` + (R.n === 3 ? " Use the side lengths to see which way round it is." : ""),
    pic:pic1c(g), opts:flip ? [B, A, C, D] : [A, B, C, D], two:true,
    whys:flip ? [null, "A slide and a turn would leave it facing the wrong way round: it is a mirror image.", "It is turned as well.", "Every side matches, so it can be moved on top."]
      : [null, "A flip would turn it into its mirror image: it already faces the right way round.", "It is turned as well.", "Every side matches, so it can be moved on top."], why }));
}
function cFit(level){
  const g = gen1c({ fig:"tri", same:Math.random() < .5 }), R = g.R, yes = R.same;
  const right = yes ? "Yes: every side matches, so it can be moved exactly on top" : "No: one side is a different length, so it never fits";
  const wrongs = yes ? ["No: it is turned, so it is a different shape", "No: it is in a different place", "Yes, but only after it is stretched"]
    : ["Yes: it looks the same shape", "Yes: it can be turned to fit", "No: it is turned, so it is a different shape"];
  return MC(Object.assign(model1c(g, "slide"), { cat:"ct-fit", q:`Is the copy congruent to △ABC?`, pic:pic1c(g), opts:[right].concat(wrongs), two:true,
    why:() => yes ? `△ABC has sides ${lenList(R)}; the copy has sides ${lenList(R, true)}: the same three lengths. It is the same shape and the same size, so slides, turns and flips put it exactly on top: congruent.`
      : `△ABC has sides ${lenList(R)}; the copy has sides ${lenList(R, true)}. One side is different, and no slide, turn or flip changes a length: it is a look-alike, not congruent.` }));
}
function cCirc(level){
  const g = gen1c({ fig:"circ", same:Math.random() < .5 }), R = g.R, yes = R.same, dia = level !== "sweet" && Math.random() < .6;
  const t2 = dia ? `a diameter of ${vsN(R.r2 * 2)} cm` : `a radius of ${vsN(R.r2)} cm`;
  const right = yes ? "Yes: the radii are equal" : "No: the radii are different";
  const wrongs = yes ? ["No: they are in different places", "No: the second one has a bigger number", "Yes: all circles are congruent"] : ["Yes: all circles are congruent", "Yes: they are the same shape", "No: they are in different places"];
  return MC(Object.assign(model1c(g, "two"), { cat:"ct-circ", q:`One circle has a radius of ${vsN(R.r1)} cm. Another has ${t2}. Are the two circles congruent?`,
    pic:dia ? "" : pic1c(g), same:!dia, opts:[right].concat(wrongs), two:true,
    why:() => (dia ? `A diameter of ${vsN(R.r2 * 2)} cm is a radius of ${vsN(R.r2)} cm. ` : "") + (yes ? `Both radii are ${vsN(R.r1)} cm: slide one circle onto the other and it fits exactly. Two circles are congruent when their radii are equal.`
      : `${vsN(R.r1)} cm ≠ ${vsN(R.r2)} cm. All circles are the same shape (similar), but they are congruent only when their radii are equal.`) }));
}
/* ---------- tab 2: match and name ---------- */
function gen2c(n){
  for(let t = 0; t < 40; t++){ const q = eQ2(etSet(2, { t2fig:n === 4 ? "quad" : "tri" })); if(q && q.n === n) return { q, R:eDerive(q) }; }
  return null;
}
const pic2c = g => ePicT(g.q, etSet(2, { t2fig:g.q.n === 4 ? "quad" : "tri" }), "two", { W:500, H:240, u:16, aria:"Two congruent figures, the second turned" + (g.q.ori.m ? " and flipped" : "") });
const model2c = (g, stop) => modelOf("etb", g.q, g.R, etSet(2, { t2fig:g.q.n === 4 ? "quad" : "tri" }), stop, "two", "Match and name", { key:"c2:" + JSON.stringify(g.q.s || g.q.qi) + g.q.L.join("") + g.q.st + g.q.dir });
const fName = R => R.n === 3 ? TRI(R.L.join("")) : PTN(R.L.join(""));
const gName = R => R.n === 3 ? TRI(R.Lset.join("")) : PTN(R.Lset.join(""));
function cMatch(level){
  const g = gen2c(level === "medium" || level === "spicy" ? pick([3, 4]) : 3), R = g.R, i = rnd(0, R.n - 1);
  return MC(Object.assign(model2c(g, level === "sweet" ? "move" : "two"), { cat:"ct-match",
    q:`The two ${R.n === 3 ? "triangles" : "quadrilaterals"} are congruent. The second is turned${R.mv.flip ? " and flipped over" : ""}. Which corner of ${gName(R)} matches ${PTN(R.L[i])}?`,
    pic:pic2c(g), opts:R.lab.slice(), right:i, keep:false, row:true,
    why:() => `Move it on top: ${PTN(R.L[i])} lands on ${PTN(R.lab[i])}. Matching corners have equal angles, and they sit between matching sides.` }));
}
function cStmt(level){
  const n = level === "spicy" || level === "medium" && Math.random() < .4 ? 4 : 3;
  const g = gen2c(n), R = g.R, sym = "≡", ans = R.lab.slice(), first = R.L.join("");
  const fix = `Read the pairs: ${R.L.map((l, i) => `${l} with ${ans[i]}`).join(", ")}.`;
  const why = () => `Moving it on top puts ${R.L.map((l, i) => `${l} on ${ans[i]}`).join(", ")}. Write the corners in that order: ${R.n === 3 ? "△" : ""}${first} ≡ ${R.n === 3 ? "△" : ""}${ans.join("")}.`;
  if(level === "sweet"){
    const pre = R.n === 3 ? "△" : "";
    const wrong = distinct([R.Lset.join(""), [ans[0], ans[2], ans[1]].join(""), ans.slice().reverse().join(""), [ans[1], ans[0], ans[2]].join("")].filter(s => s !== ans.join(""))).slice(0, 3);
    return MC(Object.assign(model2c(g, "move"), { cat:"ct-stmt", q:`The two triangles are congruent. Which statement has the corners in matching order?`, pic:pic2c(g),
      opts:[`${TRI(first)} ≡ ${TRI(ans.join(""))}`].concat(wrong.map(w => `${TRI(first)} ≡ ${TRI(w)}`)), row:false, two:true, why }));
  }
  return STMT(Object.assign(model2c(g, "two"), { cat:"ct-stmt", q:`The two ${R.n === 3 ? "triangles" : "quadrilaterals"} are congruent. Write the congruence statement with the corners in matching order.`,
    pic:pic2c(g), first, sym, tri:R.n === 3, letters:R.Lset.slice().sort(), ans, slips:stmtSlips(ans, R.Lset.slice(), fix), why }));
}
/* matching sides and angles from a statement */
function cParts(level){
  const g = gen2c(3), R = g.R, L = R.L, ans = R.lab, n = 3, S2 = ans.join("");
  const pic = LVN[level] <= 1 ? pic2c(g) : "";
  const mdl = model2c(g, "two");
  if(LVN[level] <= 1 && Math.random() < .5){
    const i = rnd(0, 2), sd = sideTxt(L, i, n), right = sideTxt(ans, i, n);
    const opts = distinct([right, sideTxt(R.Lset, i, n), sideTxt(ans, (i + 1) % 3, n), sideTxt(ans, (i + 2) % 3, n), right.split("").reverse().join("")]).filter((s, j) => j === 0 || s.split("").sort().join("") !== right.split("").sort().join("")).slice(0, 4);
    return MC(Object.assign(mdl, { cat:"ct-parts", pic, same:!!pic, q:`${TRI(L.join(""))} ≡ ${TRI(S2)}. Which side of ${TRI(S2)} matches ${SIDEN(sd)}?`, opts, row:true,
      why:() => `In the statement, ${L[i]} matches ${ans[i]} and ${L[(i + 1) % 3]} matches ${ans[(i + 1) % 3]}, so ${sd} matches ${right}. Matching sides of congruent triangles are equal.` }));
  }
  /* a length from the statement: two sides of △ABC are given; one side of the second is asked */
  const i = rnd(0, 2), j = (i + rnd(1, 2)) % 3, v = R.sides[i], w = R.sides[j];
  const ask = sideTxt(ans, i, n);
  return ONE(Object.assign(mdl, { cat:"ct-parts", pic, same:!!pic, unit:"cm", post:"cm", int:false,
    q:`${TRI(L.join(""))} ≡ ${TRI(S2)}. ${SIDEN(sideTxt(L, i, n))} = ${vsN(v)} cm and ${SIDEN(sideTxt(L, j, n))} = ${vsN(w)} cm. How long is ${SIDEN(ask)}?`,
    pre:`${SIDEN(ask)} =`, ans:v, dp:null, slips:[{ x:w, msg:`${ask} matches ${sideTxt(L, i, n)}, not ${sideTxt(L, j, n)}: read the corners in pairs.` }],
    why:() => `${ask} is made of the ${i + 1}${["st", "nd", "rd"][i]} and ${(i + 1) % 3 + 1}${["st", "nd", "rd"][(i + 1) % 3]} letters of ${TRI(S2)}, so it matches ${sideTxt(L, i, n)}: ${ask} = ${sideTxt(L, i, n)} = ${vsN(v)} cm (matching sides of congruent triangles).` }));
}
/* ---------- tab 3: enough to be sure? ---------- */
const POOL3 = { sweet:["SSS", "SAS", "RHS", "SSS", "SAS"], mild:["SSS", "SAS", "AAS", "RHS", "SSA"], medium:["SAS", "AAS", "RHS", "SSA", "AAA"], spicy:["SSS", "SAS", "AAS", "RHS", "SSA", "AAA"] };
const YES = cs => `Yes: ${cs}`, NOT_SSA = "No: two different triangles could fit", NOT_AAA = "No: the same shape could be any size";
function cEnough(level, cs0){
  const cs = cs0 || pick(POOL3[level]);
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  if(!T) return null;
  const q = Object.assign({ tab:3 }, T), test = E_TC.includes(cs), notes = LVN[level] <= 1;
  const F = eFacts(cs, q, ["A", "B", "C"]).map(f => f.t + (f.note && notes ? ` (${f.note})` : ""));
  const right = test ? YES(cs) : cs === "SSA" ? NOT_SSA : NOT_AAA;
  const pool = [YES("SSS"), YES("SAS"), YES("AAS"), YES("RHS"), NOT_SSA, NOT_AAA].filter(x => x !== right && !(cs === "AAA" && x === NOT_SSA) && !(cs === "SSA" && x === NOT_AAA));
  const opts = [right].concat(shuffle(pool).slice(0, 3));
  const R = eDerive(q);
  return MC(Object.assign(modelOf("etb", q, R, etSet(3), ["facts", "base", "ray", "third"], "facts", "Enough for congruent?", { same:false, key:"c3:" + JSON.stringify(q) }), { cat:"ct-enough",
    q:`Build a triangle ABC with ${andJ(F.map(f => `<span class="nw">${f.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>")}</span>`))}. Is that enough to be sure it is the only triangle (every one built from these facts is congruent to it)?`,
    opts, two:true, why:() => test ? `${cs}: ${E_CN[cs]} of one triangle equal to the matching parts of another make them congruent. Build it and there is only one place for the last corner.`
      + (cs === "AAS" ? " The side is opposite the same angle in both." : cs === "SAS" ? " The angle is between the two sides." : cs === "RHS" ? " The longest side is the hypotenuse, opposite the right angle." : "")
      : cs === "SSA" ? `The angle is not between the two sides (SSA). The compass arc crosses the line twice, so two different triangles fit: SSA is not a test for congruence.`
      : `Three angles fix the shape but not the size (AAA): a longer base gives a bigger triangle with the same angles. AAA is a test for similar triangles, not congruent ones.` }));
}
/* ---------- tab 5: which test? ---------- */
const LAY_C = { sweet:["apart"], mild:["apart", "apart", "common"], medium:["common", "cross", "apart"], spicy:["cross", "common", "apart"] };
function gen5c(lay, rel, test, find){
  for(let t = 0; t < 60; t++){
    const tests = { apart:["SSS", "SAS", "AAS", "RHS"], common:["SSS", "SAS", "RHS"], cross:["SAS", "AAS"] }[lay];
    const ts = test || (rel === "none" ? "SSA" : pick(tests));
    const q = eGen5(lay, rel, ts); if(!q) continue;
    if(find) q.find = find;
    const R = eDerive(q);
    if(find && !R.unk) continue;
    return { q, R };
  }
  return null;
}
function cTest(level){
  const lay = pick(LAY_C[level]), none = level !== "sweet" && lay === "apart" && Math.random() < .25;
  const g = gen5c(lay, none ? "none" : "cong"); if(!g) return null;
  const R = g.R, right = none ? NOT_ENOUGH : R.test;
  const pool = ["SSS", "SAS", "AAS", "RHS"].concat(LVN[level] >= 1 ? [NOT_ENOUGH] : []);
  const opts = [right].concat(shuffle(pool.filter(x => x !== right)).slice(0, 3));
  const imp = impWords(R);
  return MC(Object.assign(model5(g, LVN[level] <= 1 ? "match" : "look"), { cat:"ct-test",
    q:`△${R.T1.join("")} and △${R.T2.join("")}${lay === "common" ? " share a side" : lay === "cross" ? " are made where two lines cross" : ""}. Which test shows they are congruent?` + (LVN[level] >= 1 ? " (Or is there not enough to be sure?)" : ""),
    pic:pic5(g), opts, row:true,
    why:() => (imp.length ? `What the figure tells us: ${imp.join("; ")}. ` : "") + (none ? `The marks are two sides and an angle that is not between them (SSA): two different triangles could fit, so we can't be sure.`
      : `${R.test}: ${E_CN[R.test]} match.` + (R.test === "SAS" ? " The angle is between the two sides." : R.test === "AAS" ? " The sides are opposite matching angles." : "")) }));
}
function cStmt5(level){
  const lay = pick(LVN[level] <= 1 ? ["apart", "common"] : ["common", "cross", "apart"]);
  const g = scramble5(gen5c(lay, "cong")); if(!g) return null;
  const R = g.R, ans = R.T2.slice(), first = R.T1.join(""), letters = [...new Set(R.T2)].sort();
  const fix = `Match them: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}.`;
  return STMT(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"ct-stmt", q:`△${first} and the other triangle are congruent (${R.test}). Write the congruence statement with the corners in matching order.`,
    pic:pic5(g), first, sym:"≡", letters, ans, slips:stmtSlips(ans, letters, fix),
    why:() => `Matching corners: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")} (the equal angles, between the matching sides). So △${first} ≡ △${ans.join("")}.` }));
}
function cFind(level){
  const lay = pick(LVN[level] <= 1 ? ["apart"] : ["common", "cross", "apart"]);
  const g = gen5c(lay, "cong", null, Math.random() < .55 ? "side" : "ang"); if(!g) return null;
  const R = g.R, u = R.unk, side = u.t === "side", ans = side ? u.v1 : u.v;
  return ONE(Object.assign(model5(g, "name", true, { hideNums:[side ? vsN(u.v1) : u.v + "°"] }), { cat:"ct-find",
    q:`Show that the triangles are congruent, then find ${XV}.`, pic:pic5(g, true), unit:side ? "cm" : "°", pre:`${XV} =`, ans, dp:null,
    why:() => `${R.test}: △${R.T1.join("")} ≡ △${R.T2.join("")}. ` + (side ? `${XV} is ${eSide(u.b)}, which matches ${eSide(u.a)} = ${vsN(u.v1)} cm: matching sides of congruent triangles are equal.`
      : `${XV} is ∠${eAng(u.b)}, which matches ∠${eAng(u.a)} = ${u.v}°: matching angles of congruent triangles are equal.`) }));
}
/* ---------- pick the congruent pair (the tool doesn't draw three at once) ---------- */
function cPick(level){
  const cs = pick(["SSS", "SAS", "AAS", "RHS"]);
  let T = null; for(let t = 0; t < 30 && !T; t++){ const c = eTriFor(cs); if(c && (cs !== "SAS" || c.b > c.c * Math.sin(c.A * Math.PI / 180) + 1.2)) T = c; }
  if(!T) return null;
  const mk0 = marksFor(cs, T), P0 = triPts(cs, T);
  /* the congruent one: the same facts, turned (and maybe flipped) */
  const turned = (P, mk) => { const m = Math.random() < .5, r = rnd(40, 150) * pick([1, -1]); return { P:GB.pose(P, r, m), mk }; };
  /* a decoy: one of its facts changed */
  const dec1 = (() => {
    const T2 = Object.assign({}, T);
    if(cs === "SSS") T2.a = T.a + pick([1, -1]);
    else if(cs === "SAS") T2.A = T.A + pick([10, -10]);
    else if(cs === "AAS") T2.a = T.a + pick([1, -1]);
    else T2.a = T.a + (T.a + 1 < T.c - 1.5 ? 1 : -1);
    return { T:T2, why:cs === "SSS" ? "one side is different" : cs === "SAS" ? "the angle is different" : cs === "AAS" ? "the side is a different length" : "the other side is a different length" };
  })();
  /* a decoy: the same numbers in the wrong places */
  const dec2 = (() => {
    if(cs === "SAS"){ /* the angle not between the sides: SSA */
      const lo = T.c * Math.sin(T.A * Math.PI / 180); if(T.b > lo + .8 && T.b < T.c) return { cs2:"SSA", T:{ A:T.A, c:T.c, a:T.b }, why:"the angle is not between the two sides (SSA)" };
      return null;
    }
    if(cs === "AAS"){ /* the side opposite a different angle */ return { cs2:"AAS", T:{ A:T.B, B:T.A, a:T.a, C:T.C }, sw:true, why:"the side is opposite a different angle" }; }
    if(cs === "RHS"){ /* the hypotenuse's length on a shorter side */ const h = T.c, a = T.a; return { cs2:"RHSleg", T:{ a, b:h }, why:"the longer length is not the hypotenuse" }; }
    return null;
  })();
  const ptsOf = (cs2, T2) => cs2 === "RHSleg" ? [[0, 0], [T2.a, 0], [0, T2.b]] : triPts(cs2, T2);
  const L0 = ["A", "B", "C"], nm = [L3(), null, null];
  let names = shuffle([["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"]]).slice(0, 3);
  const cand = [{ P:P0, mk:mk0, ok:true, why:"the same facts, turned" }, { P:triPts(cs, dec1.T), mk:marksFor(cs, dec1.T), ok:false, why:dec1.why }];
  if(dec2){
    let mk2;
    if(dec2.cs2 === "SSA") mk2 = { sides:{ 0:vsN(dec2.T.c), 1:vsN(dec2.T.a) }, angs:{ 0:{ lab:`${dec2.T.A}°`, n:1 } } };
    else if(dec2.cs2 === "RHSleg") mk2 = { sides:{ 0:vsN(dec2.T.a), 2:vsN(dec2.T.b) }, ra:0 };
    else mk2 = { sides:{ 1:vsN(dec2.T.a) }, angs:{ 0:{ lab:`${dec2.T.A}°`, n:1 }, 1:{ lab:`${dec2.T.B}°`, n:2 } } };
    cand.push({ P:ptsOf(dec2.cs2, dec2.T), mk:mk2, ok:false, why:dec2.why });
  } else {
    const T3 = Object.assign({}, T); if(cs === "SSS") T3.b = T.b + pick([1, -1]); else T3.c = T.c + 1;
    cand.push({ P:triPts(cs, T3), mk:marksFor(cs, T3), ok:false, why:cs === "SSS" ? "one side is different" : "a side is different" });
  }
  const order = shuffle([0, 1, 2]);
  const list = [{ P:P0, names:L0, sides:mk0.sides, angs:mk0.angs, ra:mk0.ra, cap:"" }].concat(order.map((ci, j) => {
    const c = cand[ci], tw = turned(c.P, c.mk), nmj = names[j];
    /* the marks move with the corners; the ra index stays with its corner */
    return { P:tw.P, names:nmj, sides:c.mk.sides, angs:c.mk.angs, ra:c.mk.ra, cap:"" };
  }));
  const pic = GB.tris(list, { W:620, H:200, aria:"△ABC and three other triangles with their marks" });
  const opts = order.map((ci, j) => TRI(names[j].join("")));
  const right = order.indexOf(0);
  return MC({ cat:"ct-pick", q:`Which triangle is congruent to △ABC?`, pic, opts, right, keep:true, row:true, wide:true,
    whys:order.map(ci => cand[ci].ok ? null : `Not ${TRI(names[order.indexOf(ci)].join(""))}: ${cand[ci].why}.`),
    why:() => `${TRI(names[right].join(""))} has the same facts as △ABC (${cs}), turned${list[right + 1] ? "" : ""}: ${E_CN[cs]} match, so they are congruent. ` + order.filter(ci => !cand[ci].ok).map(ci => `${TRI(names[order.indexOf(ci)].join(""))}: ${cand[ci].why}.`).join(" ") });
}
/* ---------- spot the mistake ---------- */
function cMis(level){
  const kind = pick(LVN[level] <= 1 ? ["aaa", "order", "ssa"] : ["aaa", "order", "ssa", "rhs"]);
  const who = pick(NAMESP);
  if(kind === "order"){
    const g = gen2c(3), R = g.R, ans = R.lab, bad = [ans[0], ans[2], ans[1]];
    return MC(Object.assign(model2c(g, "two"), { cat:"ct-mis", pic:pic2c(g), q:`The two triangles are congruent. ${who} wrote ${TRI(R.L.join(""))} ≡ ${TRI(bad.join(""))}. What went wrong?`,
      opts:[`The corners aren't in matching order: ${PTN(R.L[1])} matches ${PTN(ans[1])}, not ${PTN(bad[1])}`, "Nothing: any order is fine", "The ≡ should be ~", "The second triangle should be named first"], two:true,
      why:() => `Matching corners: ${R.L.map((l, i) => `${l} with ${ans[i]}`).join(", ")}, so ${TRI(R.L.join(""))} ≡ ${TRI(ans.join(""))}. The order says which parts are equal.` }));
  }
  const cs = kind === "aaa" ? "AAA" : kind === "ssa" ? "SSA" : "RHS";
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  const mk = marksFor(cs, T), P = triPts(cs, T), L2 = L3();
  const pic = GB.tris([{ P, names:["A", "B", "C"], sides:mk.sides, angs:mk.angs, ra:mk.ra }, { P:GB.pose(P, rnd(50, 140), Math.random() < .5), names:L2, sides:mk.sides, angs:mk.angs, ra:mk.ra }],
    { W:520, H:190, aria:"Two triangles with their marks" });
  if(kind === "aaa") return MC({ cat:"ct-mis", pic, q:`${who} says: "All three angles match, so the triangles are congruent (AAA)." What went wrong?`,
    opts:["AAA only shows they are the same shape (similar): they could be different sizes", "Nothing: AAA is a test for congruence", "Only two angles need to match, so it should be AA", "Angles never help: you need three sides"], two:true,
    why:() => `Three angles fix the shape but not the size. AAA is a test for similar triangles, not congruent ones: for congruent triangles we need a side as well (AAS).` });
  if(kind === "ssa") return MC({ cat:"ct-mis", pic, q:`${who} says: "Two sides and an angle match, so the triangles are congruent (SAS)." What went wrong?`,
    opts:["The angle is not between the two sides (SSA), and two different triangles could fit", "Nothing: SAS is a test", "It should be ASS, not SAS", "The sides need to be in the same ratio"], two:true,
    why:() => `For SAS the angle must be between the two sides. Here it isn't: that's SSA, and two different triangles can fit those facts, so it isn't a test.` });
  /* RHS: the hypotenuse is the side opposite the right angle */
  return MC({ cat:"ct-mis", pic, q:`${who} says: "Both have a right angle, the hypotenuses are ${vsN(T.c)} cm and one other side is ${vsN(T.a)} cm, so they are congruent." Is ${who} right?`,
    opts:["Yes: RHS (right angle, hypotenuse, side)", "No: RHS needs the two shorter sides", "No: you need all three sides", "No: right angles don't count"], two:true,
    why:() => `RHS: a right angle, the hypotenuse (the side opposite the right angle) and one other side. All three match, so the triangles are congruent.` });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Congruent Triangles: which moves put it on top, congruent or a
   look-alike, circles, match the corners, the statement (chosen, then
   built), matching parts, enough to be sure? (SSS, SAS, AAS, RHS; SSA and
   AAA not), which test (apart → a common side, crossing lines), pick the
   pair, find a side or an angle, mistakes.
   Similar Triangles: the scale factor from three pairs of sides, the
   third angle, similar or not?, enough to be sure (AAA, SSS, SAS, RHS;
   SSA not), which test (apart → crossing lines, one inside the other),
   the statement, k, find a side, congruent or similar?, mistakes.
   Areas and Volumes: lengths × k → areas × k², volumes × k³; an area or a
   volume of the enlargement; the ratios a : b, a² : b², a³ : b³; k back
   from two areas (√) or two volumes (∛); paint, capacity and mass;
   mistakes.
   Angles in Polygons: cut it into triangles, the angle sum, a missing
   angle (Spicy: in terms of x), the exterior angles add to 360°, a
   missing exterior angle, regular polygons both ways, can it?, interior
   = k × exterior, back from the angle sum, a chain of reasoning with a
   reason for every step, mistakes.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cMoves === "function") PLANS_Q.cong = {
  sweet:[cMoves, cFit, cMatch, cStmt, L_(cEnough, "SSS"), cParts, cTest, cCirc, cEnough, cFind],
  mild:[cMoves, cMatch, cStmt, cEnough, cTest, cParts, cStmt5, L_(cEnough, "SSA"), cFind, cMis],
  medium:[cStmt, cEnough, cTest, cStmt5, cFind, cPick, cParts, cTest, L_(cEnough, "AAA"), cMis],
  spicy:[cTest, cStmt5, cFind, cPick, cEnough, cMis, cTest, cFind, cStmt, cMis]
};
if(typeof sRatio === "function") PLANS_Q.simt = {
  sweet:[sRatio, sThird, sYN, L_(sEnough, "AAA"), sTest, sK, sStmt, sFind, sCS, L_(sEnough, "SSS")],
  mild:[sRatio, sEnough, sThird, sYN, sTest, sStmt, sK, sFind, sCS, sMis],
  medium:[sEnough, sTest, sStmt, sK, sFind, sYN, sThird, sCS, L_(sEnough, "SSA"), sMis],
  spicy:[sTest, sFind, sStmt, sEnough, sK, sYN, sMis, sFind, sCS, sMis]
};
if(typeof vKK === "function") PLANS_Q.av = {
  sweet:[L_(vKK, "area"), vArea, L_(vKK, "vol"), vVol, vWhich, vRatio, vArea, vVol, vCtx, vKK],
  mild:[vKK, vArea, vVol, vRatio, vBackA, vCtx, vWhich, vMis, vArea, vVol],
  medium:[vArea, vVol, vRatio, vBackA, vBackV, vCtx, vMis, vKK, vCtx, vBackA],
  spicy:[vBackA, vBackV, vRatio, vCtx, vMis, vArea, vVol, vCtx, vBackV, vRatio]
};
if(typeof pTri === "function") PLANS_Q.poly = {
  sweet:[pTri, pSum, pMiss, L_(pChain, "poly"), pTri, pSum, pMiss, L_(pChain, "quad"), pMiss, pMis],
  mild:[pSum, pMiss, pExt360, pExtMiss, pRegE, pChain, pSides, pChain, pMis, pTri],
  medium:[pSum, pMiss, pExtMiss, pRegI, pSides, pCan, pChain, pChain, pBack, pMis],
  spicy:[pMiss, pSides, pCan, pMulti, pBack, L_(pChain, "two"), pChain, pExtMiss, pMis, pRegI]
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    let i = -1;
    left.forEach((x, j) => { if(x.cat !== prev && (i < 0 || cnt[x.cat] > cnt[left[i].cat])) i = j; });
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 220) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "")
  + "|" + String(it.pic).length + "|" + (it.key || "");
const MIXPAT = ["cong", "poly", "simt", "av", "cong", "poly", "simt", "av", "poly", "cong"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__GBQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the four papers is made, then the mix takes one from each in turn, a different kind each time where it can */
    const pool = {};
    ["cong", "simt", "av", "poly"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)));
      if(j < 0) j = 0;
      if(pool[k].length) take(pool[k].splice(j, 1)[0]);
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level].slice();
    makers.forEach((f, i) => {
      let it = tryMake(mk(CFG.scope, f), true) || tryMake(mk(CFG.scope, f), false);
      for(let j = 1; !it && j < makers.length; j++) it = tryMake(mk(CFG.scope, makers[(i + j) % makers.length]), false);
      take(it);
    });
  }
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine (Enough to Be Sure, Same
   Shape, Any Size, or All the Way Round), its steps, its board, and the
   cards it puts on top of the board. The steps that need the class (a
   vote, a prediction, a corner to drag, a figure to turn) aren't part of
   the model; a step the tool hands to the class (drag the pencils round
   to draw the arcs) is drawn whole.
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
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* steps that need the class (a vote, sorting, a corner to drag, a figure to turn) aren't part of the model */
const DROPS = { etb:new Set(["pick", "drag", "turnL", "any"]), ss:new Set(["pick", "drag", "fams", "kslide", "moveO", "turnL", "any", "mis"]), awr:new Set(["pred", "pick", "drag"]) };
function dropSteps(){
  const D = DROPS[MQ.eng] || new Set(), st = E.ST, keep = st.filter(s => !D.has(s.id) && !(MQ.eng === "ss" && E.S.q.tab === 2 && s.id === "turn"));
  /* what is left plays by itself: nothing waits for the class */
  keep.forEach(s => { if(s.live) s.live = false; });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, { pred:false, mis:false }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, { vote:null, live:null, drag:null, fam:null, turn:null, meas:null, sweepA:null, tw:null });
  if("votes" in S) S.votes = {};
  $("boardCard").classList.toggle("engAwr", it.eng === "awr");
  E.buildSteps(); dropSteps(); if(E.reset) E.reset();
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
  try{ E.renderOverlay(); } catch(e){ if(window.__GBQ_DEBUG__) console.error(e); }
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
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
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
   MARKING — a number is right when it equals the answer. A scale factor
   (and an area or volume factor) can be a whole number, a decimal or a
   fraction; when it doesn't end as a decimal (9/4 ends, 4/9 doesn't) a
   rounded decimal is a free nudge ("write it as a fraction"). A nudge and
   an unreadable or unfinished answer are free; a slip that matches a
   known mistake (n × 180° for the angle sum, × k for an area, the
   interior angle for the exterior) says so. A statement is right when
   every corner is in matching order; a chain of reasoning when every
   angle AND every reason is right.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
const endsF = kf => !kf || terminD(kf.d / gcdN(Math.round(kf.n), Math.round(kf.d)));
function markNum(f, raw, all){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x) && !eqv(x, Math.round(x))) return { invalid:"Type a whole number." };
  if(f.chk){ const c = f.chk(x, all || []); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; }
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
    /* a scale factor that doesn't end as a decimal, typed rounded */
    if(f.frac && !r.frac && !endsF(f.kf) && (r.dpW || 0) >= 1 && Math.abs(x - f.ans) <= .5 * Math.pow(10, -r.dpW) + 1e-9){
      if(f.round2 && r.dpW >= 2) return { ok:true };
      const n = Math.round(f.kf.n), d = Math.round(f.kf.d), g = gcdN(n, d);
      return { nudge:f.round2 ? `Give it to at least 2 decimal places (or as a fraction, ${n / g}/${d / g}).` : `That's rounded. ${vsN(f.ans)} doesn't end as a decimal: write it as a fraction, ${n / g}/${d / g}, so it's exact.` };
    }
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.frac ? 0 : 1) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(o => near(o) || (tol != null && Math.abs(x - o.x) <= tol / 2 + 1e-9));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "chain"){
    /* every angle and every reason: a row is right when both are */
    if(s.rows.some((r, i) => empty(s.vals[i]) || !s.rsel[i])) return { invalid:PARSE_MSG.chain };
    const res = s.rows.map((r, i) => markNum({ ans:r.ans, dp:null, tol:null, int:false, slips:[], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    const rm = s.rows.map((r, i) => ({ v:!!res[i].ok, r:s.rsel[i] === r.r }));
    const ok = rm.every(m => m.v && m.r);
    const firstBad = rm.findIndex(m => !(m.v && m.r)), row = firstBad >= 0 ? s.rows[firstBad] : null;
    let lead = "";
    if(row){
      const nm = row.name, m = rm[firstBad];
      if(m.v && !m.r) lead = `${nm} = ${vsN(row.ans)}${row.unit === "°" ? "°" : " " + row.unit} is right, but the reason isn't: it is “${A_RS[row.r].t}”. `;
      else if(!m.v && m.r) lead = `The reason for ${nm} is right; check the working. `;
    }
    return { ok, rmarks:rm, marks:null, fix:ok ? null : lead + s.why() };
  }
  if(s.t === "stmt"){
    if(s.sel.length < s.ans.length || s.sel.some(x => !x)) return { invalid:PARSE_MSG.stmt };
    const ok = s.sel.every((l, i) => l === s.ans[i]);
    const sl = ok ? null : s.slips.find(o => o.seq.every((l, i) => l === s.sel[i]));
    return { ok, marks:s.sel.map((l, i) => l === s.ans[i]), fix:ok ? null : (sl ? sl.msg + " " : "") + s.why() };
  }
  if(s.t === "fields"){
    const vals = s.fields.map(f2 => { const r = readNum(s.vals[f2.base]); return r.err ? null : r.x; });
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base], vals));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer: a choice, boxes to type in, a
   congruence or similarity statement to build, or a chain of reasoning
   (an angle and a reason for every step).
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
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.frac ? "text" : f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));

/* ---------- a statement: △ABC ≡ △[ ][ ][ ] (or ~) ---------- */
function stmtHTML(it, s){
  const locked = s.last || s.skipped, sym = s.tri ? "△" : "";
  const slot = i => { const l = s.sel[i], mk = s.marks ? (s.marks[i] ? " right" : " wrong") : "";
    return `<button class="sSlot${l ? " full" : ""}${i === s.sel.findIndex(x => !x) || (!s.sel.some(x => !x) && i === s.sel.length && !l) ? " next" : ""}${mk}" type="button" data-slot="${i}"${locked ? " disabled" : ""} aria-label="Corner ${i + 1} of the second figure${l ? ": " + l : ""}">${l || ""}</button>`; };
  while(s.sel.length < s.ans.length) s.sel.push(null);
  const what = s.sym === "≡" ? "congruence" : "similarity";
  let h = `<div class="stmtRow" tabindex="${locked ? -1 : 0}" aria-label="The ${what} statement: type the letters, or click them">`
    + `<span class="sFirst">${sym}${PTN(s.fname)}</span><span class="sSim${s.sym === "≡" ? " cong" : ""}">${s.sym}</span><span class="sSecond">${sym}${s.ans.map((_, i) => slot(i)).join("")}</span></div>`;
  if(!locked){
    const used = new Set(s.sel.filter(Boolean));
    h += `<div class="sChips">` + s.letters.map(l => `<button class="sChip${used.has(l) ? " used" : ""}" type="button" data-chip="${l}"${used.has(l) ? " disabled" : ""}>${l}</button>`).join("")
      + `<button class="sClear" type="button" data-sclear title="Clear the statement">Clear</button></div>`
      + `<div class="typeHint">Click the letters in order (or type them). Click a corner of the statement to take its letter out.</div>`;
  } else if(!s.first) h += `<div class="sKey">${sym}${PTN(s.fname)} ${s.sym} ${sym}${PTN(s.ans.join(""))}</div>`;
  return h;
}
/* ---------- a chain of reasoning: an angle and a reason for every step ---------- */
function chainHTML(it, s){
  const locked = s.last || s.skipped, mk = s.rmarks;
  let h = `<div class="chain${locked ? " locked" : ""}">`;
  s.rows.forEach((r, i) => {
    const m = mk ? mk[i] : null, vm = m ? (m.v ? " right" : " wrong") : "", rmk = m ? (m.r ? " right" : " wrong") : "";
    const val = s.vals[i] == null ? "" : esc(s.vals[i]);
    if(r.pre) h += `<div class="chPre">${r.pre}</div>`;
    h += `<div class="chRow"><span class="chName">${NAMEQ(r.name)}</span><span class="chEq">=</span>`
      + `<span class="chVal"><input class="cell ans dec${vm}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val}"${locked ? " readonly" : ""} aria-label="${esc(r.name)}: your value"><span class="unitS">${r.unit}</span></span>`
      + `<span class="chBec">because</span>`
      + `<select class="chWhy${rmk}" data-r="${i}"${locked ? " disabled" : ""} aria-label="The reason for ${esc(r.name)}"><option value="">Choose a reason…</option>`
      + r.opts.map(k => `<option value="${k}"${s.rsel[i] === k ? " selected" : ""}>${A_RS[k].t}</option>`).join("") + `</select>`
      + (locked && m && !m.r ? `<span class="chKey">${A_RS[r.r].t}</span>` : "") + `</div>`;
  });
  return h + `</div>`;
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "stmt") return stmtHTML(it, s);
  if(s.t === "chain") return chainHTML(it, s) + (s.last || s.skipped ? "" : `<div class="typeHint">Type each ${s.rows.some(r => r.unit !== "°") ? "value" : "angle"}, then choose the reason that gives it.</div>`);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${s.fields.some(f => f.frac) ? " (a scale factor can be a fraction, like 3/2)" : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else if(f0.frac) h += `<div class="typeHint">A whole number, a decimal or a fraction (like 3/2).</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return `<div class="ansBlock">${h}</div>`;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "chain" ? " isChain" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + ((s.t === "fields" || s.t === "chain") && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  const svg = [...card.querySelectorAll(".qPic > svg")].find(e => e.getClientRects().length);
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
      if(s.t === "chain"){
        /* a value done: its reason next, then the next value */
        const sel = card.querySelector(`select[data-r="${inp.dataset.v}"]`);
        if(sel && !s.rsel[+inp.dataset.v]){ sel.focus(); return; }
      }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("select[data-r]").forEach(sel => {
    sel.addEventListener("change", () => { s.rsel[+sel.dataset.r] = sel.value || null; sel.classList.remove("right", "wrong"); });
    sel.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      const nx = card.querySelector(`input[data-v="${+sel.dataset.r + 1}"]:not([readonly])`);
      if(nx && empty(s.vals[+nx.dataset.v])){ nx.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "stmt") bindStmt();
}
/* ---------- the statement: click (or type) the letters in order ---------- */
function bindStmt(){
  const it = cur(), s = it.steps[0], card = $("qCard");
  if(s.last || s.skipped) return;
  const redraw = () => { const row = card.querySelector(".stmtRow"), had = document.activeElement === row;
    const wrap = document.createElement("div"); wrap.innerHTML = stmtHTML(it, s);
    const old = [...card.querySelectorAll(".stmtRow, .sChips, .typeHint")];
    old[0].insertAdjacentHTML("beforebegin", wrap.innerHTML); old.forEach(el => el.remove());
    bindStmt(); if(had) card.querySelector(".stmtRow").focus({ preventScroll:true }); };
  const put = l => { const i = s.sel.findIndex(x => !x); if(i < 0 || s.sel.includes(l)) return; s.sel[i] = l; s.marks = null; s.nudgeText = null; redraw(); setPrompt("", ""); };
  card.querySelectorAll("[data-chip]").forEach(b => b.addEventListener("click", () => put(b.dataset.chip)));
  card.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => { s.sel[+b.dataset.slot] = null; s.marks = null; redraw(); }));
  const cl = card.querySelector("[data-sclear]"); if(cl) cl.addEventListener("click", () => { s.sel = s.sel.map(() => null); s.marks = null; redraw(); });
  const row = card.querySelector(".stmtRow");
  row.onkeydown = e => {
    const L = e.key.length === 1 ? e.key.toUpperCase() : "";
    if(L && s.letters.includes(L)){ e.preventDefault(); put(L); return; }
    if(e.key === "Backspace"){ e.preventDefault(); let i = s.sel.length - 1; while(i >= 0 && !s.sel[i]) i--; if(i >= 0){ s.sel[i] = null; s.marks = null; redraw(); } return; }
    if(e.key === "Enter"){ e.preventDefault(); check(); }
  };
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .stmtRow[tabindex='0']");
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
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.marked = true;
  if(res.rmarks) s.rmarks = res.rmarks;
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
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.geoBQuiz.calc";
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
const CAT_NAMES = {
  "ct-move":"Which moves put it on top?", "ct-fit":"Congruent, or a look-alike?", "ct-circ":"Congruent circles", "ct-match":"Match the corners",
  "ct-stmt":"The congruence statement", "ct-parts":"Matching sides and angles", "ct-enough":"Enough to be sure? (congruent)", "ct-test":"Which test? (congruent)",
  "ct-find":"Find a side or an angle (congruent)", "ct-pick":"Pick the congruent pair", "ct-mis":"Spot the mistake (congruent)",
  "st-ratio":"The scale factor from three pairs of sides", "st-third":"The third angle", "st-yn":"Similar or not?", "st-enough":"Enough to be sure? (similar)",
  "st-test":"Which test? (similar)", "st-stmt":"The similarity statement", "st-k":"The scale factor", "st-find":"Find a side (similar)",
  "st-cs":"Congruent or similar?", "st-mis":"Spot the mistake (similar)",
  "av-kk":"Lengths × k: areas × k², volumes × k³", "av-area":"The area of an enlargement", "av-vol":"The volume of an enlargement",
  "av-ratio":"Ratios of lengths, areas and volumes", "av-back-area":"k from two areas, then a length", "av-back-vol":"k from two volumes, then a length",
  "av-ctx":"Areas and volumes in context", "av-which":"Surface area and volume", "av-mis":"Spot the mistake (areas and volumes)",
  "ap-tri":"Cut it into triangles", "ap-sum":"The angle sum of a polygon", "ap-miss":"A missing interior angle", "ap-ext360":"The exterior angles add to 360°",
  "ap-extmiss":"A missing exterior angle", "ap-rege":"A regular polygon's angles", "ap-regi":"Each interior angle of a regular polygon",
  "ap-n":"How many sides?", "ap-can":"Can a regular polygon have this angle?", "ap-back":"Back from the angle sum", "ap-chain":"Reason it out (an angle and a reason for every step)",
  "ap-mis":"Spot the mistake (angles in polygons)"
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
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
  cong:{ sweet:`Which moves (slide, turn, flip) put a copy exactly on top, congruent or a look-alike, congruent circles, match the corners, choose the congruence statement, matching sides and angles, are three facts enough to be sure (SSS, SAS, AAS, RHS), which test. The model beside.`,
    mild:`Build the congruence statement in matching order, SSA (not enough), which test or not enough, triangles that share a side, find a side or an angle, mistakes. The model beside.`,
    medium:`Quadrilaterals, crossing lines, AAA (not enough), pick the congruent pair from three, two-step questions, mistakes. The model on request.`,
    spicy:`No help with what the figure tells us (a common side, vertically opposite angles), find a side or an angle, pick the pair, mistakes. No model.` },
  simt:{ sweet:`The scale factor from three pairs of sides, the third angle, similar or not, are the facts enough (AAA, SSS), which test, the scale factor, find a side. The model beside.`,
    mild:`SAS and RHS for similar triangles, the similarity statement, reductions (k = ½), congruent or similar?, mistakes. The model beside.`,
    medium:`Crossing lines with parallel lines, a triangle inside a triangle, SSA (not a test), k as a fraction, mistakes. The model on request.`,
    spicy:`The figure's facts found for yourself, k from the matching sides, find a side, mistakes. No model.` },
  av:{ sweet:`Lengths × 2 or × 3: areas × k², volumes × k³ (squares and cubes fill the enlargement), the area or volume of an enlargement, surface area and volume. The model beside.`,
    mild:`k up to 5, the ratios a : b, a² : b², a³ : b³, k from two areas (a square root), paint and capacity, mistakes. The model beside.`,
    medium:`Fractional and decimal k, k from two volumes (a cube root), mass and capacity, models built to a scale. The model on request.`,
    spicy:`Backwards from areas and volumes, ratios of surface areas and volumes, contexts, mistakes. No model.` },
  poly:{ sweet:`Cut a polygon into triangles from one corner, the angle sum (n − 2) × 180°, a missing interior angle, and two-step chains with a reason for every step. The triangle cut beside.`,
    mild:`The exterior angles add to 360° (walk all the way round), a missing exterior angle, regular polygons, how many sides from the exterior angle, chains with a reason for every step, mistakes. The walker beside.`,
    medium:`Bigger polygons, each interior angle of a regular polygon, how many sides from the interior angle, can it?, back from the angle sum, longer chains, mistakes. The model on request.`,
    spicy:`Missing angles in terms of x, interior = k × exterior, regular polygons from the angle sum, two regular polygons sharing a side, chains, mistakes. No model.` },
  mix:{ sweet:`Congruent triangles, similar triangles, areas and volumes of similar figures, and angles in polygons, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All four, with crossing lines, fractions for k and regular polygons backwards. The models on request.`, spicy:`The hardest of all four. No model.` }
};
const SUB = { cong:"Ten questions on congruent figures and the tests for congruent triangles.", simt:"Ten questions on the tests for similar triangles.",
  av:"Ten questions on the areas and volumes of similar figures.", poly:"Ten questions on the angles of polygons.",
  mix:"Ten questions: congruent triangles, similar triangles, areas and volumes, and angles in polygons." };
const TOOLNM = { cong:"Enough to Be Sure", simt:"Enough to Be Sure", av:"Same Shape, Any Size", poly:"All the Way Round", mix:"Enough to Be Sure, Same Shape, Any Size and All the Way Round" };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLNM[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check.${CFG.scope === "poly" || CFG.scope === "mix" ? " In a chain of reasoning, give every angle <b>and</b> the reason for it." : ""} Turn on the <b>calculator</b> in the top bar when you need it.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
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
window.__GBQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, GB, CAT_NAMES,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
