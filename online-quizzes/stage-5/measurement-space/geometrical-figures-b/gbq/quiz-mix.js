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

  /* ---------------- tab 1: the photo and its picture ---------------- */
  const ellipsePts = (c, rx_, ry, n) => [...Array(n || 28)].map((_, i) => { const a = i / (n || 28) * 2 * Math.PI; return [c[0] + rx_ * Math.cos(a), c[1] + ry * Math.sin(a)]; });
  /* the picture inside a w by h photo, in the photo's own units: hills, a house, a tree and the sun */
  function picture(w, h){
    const m = Math.min(w, h), out = [];
    const hill = [[0, 0], [w, 0], [w, h * .26], [w * .82, h * .33], [w * .62, h * .3], [w * .42, h * .36], [w * .22, h * .31], [0, h * .35]];
    out.push({ k:"hill", pts:hill, fill:"#d5e8cf", c:"#94b38a" });
    const hx = w * .14, hw = m * .42, hy = h * .28, hh = m * .3;
    out.push({ k:"wall", pts:[[hx, hy], [hx + hw, hy], [hx + hw, hy + hh], [hx, hy + hh]], fill:"#f6e7c8", c:"#a18a64" });
    out.push({ k:"roof", pts:[[hx - m * .04, hy + hh], [hx + hw + m * .04, hy + hh], [hx + hw / 2, hy + hh + m * .24]], fill:"#c98a5b", c:"#8a5a3a" });
    out.push({ k:"door", pts:[[hx + hw * .4, hy], [hx + hw * .6, hy], [hx + hw * .6, hy + hh * .55], [hx + hw * .4, hy + hh * .55]], fill:"#8b7b6b", c:"#6b5b4b" });
    const tx = w * .72, ty = h * .32;
    out.push({ k:"trunk", pts:[[tx - m * .025, ty - m * .02], [tx + m * .025, ty - m * .02], [tx + m * .025, ty + m * .12], [tx - m * .025, ty + m * .12]], fill:"#9a7b5b", c:"#7a5b3b" });
    out.push({ k:"tree", pts:ellipsePts([tx, ty + m * .2], m * .11, m * .11, 24), fill:"#a7c99a", c:"#6f9a62" });
    out.push({ k:"sun", pts:ellipsePts([w * .74, h * .8], m * .1, m * .1, 28), fill:"#fcd774", c:"#d6a531" });
    return out;
  }
  /* the families for "Always similar?" */
  const FAMS = [
    { id:"sq", name:"squares", always:true },
    { id:"rect", name:"rectangles", always:false },
    { id:"circ", name:"circles", always:true },
    { id:"eq", name:"equilateral triangles", always:true },
    { id:"rhom", name:"rhombuses", always:false },
    { id:"iso", name:"isosceles triangles", always:false },
    { id:"hex", name:"regular hexagons", always:true },
    { id:"rti", name:"right-angled isosceles triangles", always:true },
    { id:"rt", name:"right-angled triangles", always:false }
  ];
  const FAMI = {}; FAMS.forEach(f => { FAMI[f.id] = f; });
  const regPoly = (n, r, rot) => [...Array(n)].map((_, i) => rotP([r, 0], (rot || 0) + 360 * i / n));
  /* one member of a family: its corners (with the first side along the bottom), and the numbers that describe it */
  function famShape(id, o){
    if(id === "sq"){ const s = o.s; return { pts:[[0, 0], [s, 0], [s, s], [0, s]], d:{ s }, desc:`side ${vs(s)}` }; }
    if(id === "rect"){ return { pts:[[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], d:o, desc:`${vs(o.w)} by ${vs(o.h)}` }; }
    if(id === "circ"){ return { pts:ellipsePts([o.r, o.r], o.r, o.r, 40), d:o, circ:true, desc:`radius ${vs(o.r)}` }; }
    if(id === "eq"){ const s = o.s; return { pts:[[0, 0], [s, 0], [s / 2, s * Math.sqrt(3) / 2]], d:o, desc:`side ${vs(s)}` }; }
    if(id === "hex"){ const P = regPoly(6, o.s, 0); const mx = Math.min(...P.map(p => p[0])), my = Math.min(...P.map(p => p[1])); return { pts:P.map(p => [p[0] - mx, p[1] - my]), d:o, desc:`side ${vs(o.s)}` }; }
    if(id === "rhom"){ const s = o.s, a = o.a; return { pts:[[0, 0], [s, 0], [s + s * cosD(a), s * sinD(a)], [s * cosD(a), s * sinD(a)]], d:o, desc:`side ${vs(s)}, angle ${o.a}°` }; }
    if(id === "iso"){ const b = o.b, h = o.h; return { pts:[[0, 0], [b, 0], [b / 2, h]], d:o, desc:`base ${vs(b)}, height ${vs(h)}` }; }
    if(id === "rti"){ const s = o.s; return { pts:[[0, 0], [s, 0], [0, s]], d:o, desc:`shorter sides ${vs(s)}` }; }
    return { pts:[[0, 0], [o.b, 0], [0, o.a]], d:o, desc:`shorter sides ${vs(o.b)} and ${vs(o.a)}` };
  }
  /* a pair from a family. An "always" family gives two sizes; any other gives two that are NOT similar. */
  function famPair(id){
    const f = FAMI[id];
    for(let t = 0; t < 60; t++){
      let a, b;
      if(id === "sq"){ a = { s:rnd(2, 4) }; b = { s:rnd(4, 8) }; }
      else if(id === "circ"){ a = { r:rnd(2, 3) }; b = { r:rnd(3, 5) + .5 * rnd(0, 1) }; }
      else if(id === "eq"){ a = { s:rnd(2, 4) }; b = { s:rnd(4, 8) }; }
      else if(id === "hex"){ a = { s:rnd(1, 2) + .5 * rnd(0, 1) }; b = { s:rnd(3, 4) }; }
      else if(id === "rti"){ a = { s:rnd(2, 4) }; b = { s:rnd(4, 7) }; }
      else if(id === "rect"){ a = { w:rnd(2, 5), h:rnd(2, 5) }; b = { w:rnd(3, 8), h:rnd(2, 6) }; if(a.w === a.h || b.w === b.h) continue; if(Math.abs(a.w / a.h - b.w / b.h) < .15 || Math.abs(a.w / a.h - b.h / b.w) < .15) continue; }
      else if(id === "rhom"){ a = { s:rnd(2, 4), a:pick([50, 60, 70]) }; b = { s:rnd(3, 5), a:pick([75, 80, 85]) }; }
      else if(id === "iso"){ a = { b:rnd(2, 4), h:rnd(3, 5) }; b = { b:rnd(4, 7), h:rnd(2, 4) }; if(Math.abs(a.h / a.b - b.h / b.b) < .2) continue; }
      else { a = { a:rnd(2, 4), b:rnd(3, 6) }; b = { a:rnd(3, 6), b:rnd(3, 7) }; if(a.a === a.b || b.a === b.b) continue; if(Math.abs(a.a / a.b - b.a / b.b) < .15 || Math.abs(a.a / a.b - b.b / b.a) < .15) continue; }
      const A = famShape(id, a), B = famShape(id, b);
      if(f.always){
        const k = (A.circ ? b.r / a.r : sidesOf(B.pts)[0] / sidesOf(A.pts)[0]);
        if(Math.abs(k - 1) < .2) continue;
        return { id, A, B, k };
      }
      return { id, A, B, k:null };
    }
    return null;
  }

  /* ---------------- tab 2: shapes on a grid with whole-number sides ---------------- */
  const LAT = [
    { id:"r345", name:"right-angled triangle", pts:[[0, 0], [4, 0], [0, 3]] },
    { id:"i556", name:"isosceles triangle", pts:[[0, 0], [6, 0], [3, 4]] },
    { id:"i558", name:"isosceles triangle", pts:[[0, 0], [8, 0], [4, 3]] },
    { id:"rect", name:"rectangle", pts:[[0, 0], [4, 0], [4, 2], [0, 2]] },
    { id:"rtrap", name:"trapezium", pts:[[0, 0], [7, 0], [4, 4], [0, 4]] },
    { id:"para", name:"parallelogram", pts:[[0, 0], [6, 0], [9, 4], [3, 4]] },
    { id:"lsh", name:"L-shape", pts:[[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]] }
  ];
  const LATI = {}; LAT.forEach(s => { LATI[s.id] = s; });
  /* the eight ways to turn and flip a grid shape (it stays on the grid, its sides stay whole numbers) */
  function dihedral(p, i){ const r = i & 3, m = i >= 4; let x = m ? -p[0] : p[0], y = p[1]; for(let j = 0; j < r; j++){ [x, y] = [-y, x]; } return [x, y]; }
  function latShape(id, ori){
    let P = LATI[id].pts.map(p => dihedral(p, ori));
    if(ori >= 4) P = P.slice().reverse();
    const mx = Math.min(...P.map(p => p[0])), my = Math.min(...P.map(p => p[1]));
    return P.map(p => [p[0] - mx, p[1] - my]);
  }
  const KSETS = { whole:[RAT(2), RAT(3)], half:[RAT(2), RAT(3), RAT(1, 2), RAT(3, 2)], mix:[RAT(2), RAT(3), RAT(1, 2), RAT(3, 2), RAT(5, 2)] };
  /* a centre O and a shape (corners as steps from O) so that every corner of the image is on the grid */
  function placeOnGrid(P, k, o){
    o = o || {};
    const maxW = o.maxW || 22, maxH = o.maxH || 14;
    const W = Math.max(...P.map(p => p[0])), H = Math.max(...P.map(p => p[1]));
    const cands = [];
    for(let ox = -6; ox <= W + 6; ox++) for(let oy = -6; oy <= H + 6; oy++){
      const v = P.map(p => [p[0] - ox, p[1] - oy]);
      if(!v.every(q => isInt(q[0] * k.v) && isInt(q[1] * k.v))) continue;
      const inside = ox >= -0 && ox <= W && oy >= 0 && oy <= H;
      if(!o.inside && inside) continue;
      if(o.inside && !(ox > 0 && ox < W && oy > 0 && oy < H)) continue;
      const img = v.map(q => mul2(q, k.v)), all = v.concat(img, [[0, 0]]);
      const bw = Math.max(...all.map(q => q[0])) - Math.min(...all.map(q => q[0])), bh = Math.max(...all.map(q => q[1])) - Math.min(...all.map(q => q[1]));
      if(bw > maxW || bh > maxH) continue;
      /* O close to the shape, but not touching a ray along a side */
      const dmin = Math.min(...v.map(q => Math.hypot(q[0], q[1])));
      if(!o.inside && (dmin < 2 || dmin > 7)) continue;
      /* the image and the shape should overlap as little as possible, so the image is easy to see */
      const over = img.filter(q => inPoly(q, v)).length + v.filter(q => inPoly(q, img)).length;
      cands.push({ v, score:Math.abs(bw / bh - 1.7) + (o.inside ? 0 : over * 1.4) + Math.random() * .8 });
    }
    if(!cands.length) return null;
    cands.sort((a, b) => a.score - b.score);
    return cands[Math.floor(Math.random() * Math.min(4, cands.length))].v;
  }

  /* ---------------- tab 3: two similar figures, turned or flipped ---------------- */
  /* a triangle from its three angles (A at the origin, AB along the x-axis, AB = 1), or from its three sides */
  function triFromAngles(A, B){ const C = 180 - A - B, b = sinD(B) / sinD(C); return [[0, 0], [1, 0], [b * cosD(A), b * sinD(A)]]; }
  function triFromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* a quadrilateral from its four angles and two sides (AB = 1, BC = r), going round anticlockwise */
  function quadFromAngles(al, be, ga, r){
    const A = [0, 0], B = [1, 0], C = add2(B, mul2([cosD(180 - be), sinD(180 - be)], r));
    const d1 = [cosD(360 - be - ga), sinD(360 - be - ga)], d2 = [cosD(al), sinD(al)];
    /* D = C + s d1 = t d2 */
    const den = cross2(d1, d2); if(Math.abs(den) < 1e-9) return null;
    const s = cross2(sub2(A, C), d2) / den, t = cross2(sub2(A, C), d1) / den;
    if(!(s > .25 && t > .25)) return null;
    return [A, B, C, add2(C, mul2(d1, s))];
  }
  const LETTERS3 = [["P", "Q", "R"], ["X", "Y", "Z"], ["L", "M", "N"], ["D", "E", "F"], ["K", "L", "M"]];
  const LETTERS4 = [["P", "Q", "R", "S"], ["W", "X", "Y", "Z"], ["E", "F", "G", "H"], ["K", "L", "M", "N"]];
  const ABC = ["A", "B", "C", "D"];

  /* ---------------- tab 4: contexts (all made up) ---------------- */
  const CTX4 = ["shadow", "nest", "cross", "photo", "ramp"];
  const CTXN = { shadow:"Shadows", nest:"A triangle inside a triangle", cross:"Crossed lines", photo:"An enlarged photo", ramp:"A ramp and its support" };

  /* ---------------- tab 5: the plans, drawn in centimetres on the page ---------------- */
  const PLANS = {
    yard:{ name:"backyard", title:"Plan of a backyard", w:10, h:6.5, scales:[100, 200, 250], u:"m",
      items:[
        { k:"lot", t:"rect", x:0, y:0, w:10, h:6.5, fill:"#f0f7ec", c:"#4b6a3f", lab:"" },
        { k:"house", t:"rect", x:0, y:4, w:5, h:2.5, fill:"#e7e5e4", c:"#57534e", lab:"house" },
        { k:"pool", t:"rect", x:6, y:3.5, w:3, h:1.5, fill:"#dbeafe", c:"#3b82f6", lab:"pool" },
        { k:"shed", t:"rect", x:8, y:.5, w:1.5, h:1.5, fill:"#fde68a", c:"#a16207", lab:"shed" },
        { k:"deck", t:"rect", x:1, y:2.5, w:3.5, h:1.5, fill:"#f5e1c9", c:"#92400e", lab:"deck" },
        { k:"bed", t:"rect", x:.5, y:.5, w:4, h:1, fill:"#dcfce7", c:"#4d7c0f", lab:"garden bed" }
      ],
      edges:[
        { k:"lotW", name:"the width of the block", a:[0, 0], b:[10, 0], side:-1 },
        { k:"lotH", name:"the depth of the block", a:[10, 0], b:[10, 6.5], side:1 },
        { k:"poolL", name:"the length of the pool", a:[6, 3.5], b:[9, 3.5], side:-1 },
        { k:"poolW", name:"the width of the pool", a:[9, 3.5], b:[9, 5], side:1 },
        { k:"shedS", name:"one side of the shed", a:[8, .5], b:[9.5, .5], side:-1 },
        { k:"deckL", name:"the length of the deck", a:[1, 2.5], b:[4.5, 2.5], side:-1 },
        { k:"bedL", name:"the length of the garden bed", a:[.5, .5], b:[4.5, .5], side:-1 },
        { k:"houseL", name:"the length of the house", a:[0, 6.5], b:[5, 6.5], side:1 }
      ] },
    house:{ name:"floor plan", title:"Floor plan of a unit", w:10, h:7, scales:[50, 100, 125], u:"m",
      items:[
        { k:"out", t:"rect", x:0, y:0, w:10, h:7, fill:"#fafaf9", c:"#292524", lab:"" },
        { k:"living", t:"rect", x:0, y:0, w:6, h:4, fill:"#fef3c7", c:"#78350f", lab:"living" },
        { k:"bed1", t:"rect", x:6, y:0, w:4, h:3.5, fill:"#e0e7ff", c:"#3730a3", lab:"bedroom" },
        { k:"bath", t:"rect", x:6, y:3.5, w:2, h:3.5, fill:"#cffafe", c:"#0e7490", lab:"bath" },
        { k:"kit", t:"rect", x:0, y:4, w:3.5, h:3, fill:"#fce7f3", c:"#9d174d", lab:"kitchen" },
        { k:"bed2", t:"rect", x:8, y:3.5, w:2, h:3.5, fill:"#ede9fe", c:"#5b21b6", lab:"study" },
        { k:"hall", t:"rect", x:3.5, y:4, w:2.5, h:3, fill:"#f5f5f4", c:"#57534e", lab:"hall" }
      ],
      edges:[
        { k:"outW", name:"the width of the unit", a:[0, 0], b:[10, 0], side:-1 },
        { k:"outH", name:"the depth of the unit", a:[0, 0], b:[0, 7], side:-1 },
        { k:"livW", name:"the width of the living room", a:[0, 4], b:[6, 4], side:1 },
        { k:"bedW", name:"the width of the bedroom", a:[6, 0], b:[10, 0], side:-1 },
        { k:"bedD", name:"the depth of the bedroom", a:[10, 0], b:[10, 3.5], side:1 },
        { k:"bathD", name:"the length of the bathroom", a:[6, 3.5], b:[6, 7], side:-1 },
        { k:"kitW", name:"the width of the kitchen", a:[0, 7], b:[3.5, 7], side:1 },
        { k:"hallW", name:"the width of the hall", a:[3.5, 7], b:[6, 7], side:1 }
      ] },
    map:{ name:"map", title:"Map of a national park", w:10, h:7, scales:[25000, 50000, 100000], u:"km",
      items:[
        { k:"land", t:"rect", x:0, y:0, w:10, h:7, fill:"#ecfccb", c:"#65a30d", lab:"" },
        { k:"lake", t:"poly", pts:[[5.5, 4], [7.5, 3.6], [9, 4.6], [8.6, 6.2], [6.4, 6.4], [5.2, 5.4]], fill:"#bfdbfe", c:"#2563eb", lab:"lake" },
        { k:"camp", t:"dot", x:1, y:1, lab:"camp" },
        { k:"hut", t:"dot", x:7, y:1, lab:"hut" },
        { k:"look", t:"dot", x:1, y:5, lab:"lookout" },
        { k:"falls", t:"dot", x:4, y:5, lab:"falls" }
      ],
      edges:[
        { k:"campHut", name:"the track from the camp to the hut", a:[1, 1], b:[7, 1], side:-1, track:true },
        { k:"campLook", name:"the track from the camp to the lookout", a:[1, 1], b:[1, 5], side:-1, track:true },
        { k:"lookFalls", name:"the track from the lookout to the falls", a:[1, 5], b:[4, 5], side:1, track:true },
        { k:"campFalls", name:"the straight line from the camp to the falls", a:[1, 1], b:[4, 5], side:1, track:true, diag:true }
      ] }
  };
  /* a length in real life, in sensible units, from centimetres */
  function realText(cm, unit){
    if(unit === "km") return { v:cm / 100000, u:"km", t:vs(cm / 100000) + " km" };
    if(cm >= 100) return { v:cm / 100, u:"m", t:vs(cm / 100) + " m" };
    return { v:cm, u:"cm", t:vs(cm) + " cm" };
  }
  const ratioText = n => `1 : ${n >= 10000 ? vs(n) : n}`;

  /* ---------------- tab 6: areas and volumes ---------------- */
  /* the L-tromino is a rep-tile: four copies make the same L twice as big */
  const LTRO = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]];
  /* where the k² copies of the unit triangle (0,0),(1,0),(0,1)·side go in the triangle k times as big */
  function triTiles(k){
    const out = [];
    for(let i = 0; i < k; i++) for(let j = 0; j < k - i; j++){
      out.push({ up:true, o:[i, j] });
      if(j < k - i - 1) out.push({ up:false, o:[i, j] });
    }
    return out;
  }
  const LTRO2 = [
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
    [[1, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3]],
    [[2, 0], [4, 0], [4, 2], [3, 2], [3, 1], [2, 1]],
    [[0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [0, 4]]
  ];

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const ORIG = { r:0, m:false };
  function randOri(){ return { r:pick([1, -1]) * rnd(35, 160), m:Math.random() < .5 }; }
  /* tab 1: a photo, and three copies that all share one dimension */
  function makeQ1(set){
    const ks = set.t1k === "dec" ? [1.5, 2, 2.5, 3] : [2, 3];
    for(let t = 0; t < 200; t++){
      const k = pick(ks), w = rnd(2, 6), h = rnd(2, 6);
      if(w === h || Math.max(w, h) / Math.min(w, h) > 2.6) continue;
      if(k * Math.max(w, h) > 18 || !isInt(k * w * 10) || !isInt(k * h * 10)) continue;
      return { tab:1, w, h, k, fix:Math.random() < .5 ? "w" : "h", ord:shuffle(["str", "add", "mul"]) };
    }
    return DEFQ[1]();
  }
  /* tab 2: a grid shape, a centre and a scale factor */
  function makeQ2(set){
    const ids = set.t2sh === "tri" ? ["r345", "i556", "i558"] : set.t2sh === "quad" ? ["rect", "rtrap", "para", "lsh"] : LAT.map(s => s.id);
    const ks = KSETS[set.t2k] || KSETS.whole;
    for(let t = 0; t < 120; t++){
      const sh = pick(ids), ori = rnd(0, 7), k = pick(ks);
      const P = latShape(sh, ori), big = Math.max(...P.map(p => Math.max(p[0], p[1])));
      if(k.v > 1 && big * k.v > 20) continue;
      const v = placeOnGrid(P, k);
      if(v) return { tab:2, sh, ori, k, v };
    }
    return DEFQ[2]();
  }
  /* tab 3: two similar figures, the second turned or flipped, its corners named in another order */
  function makeQ3(set){
    const n = set.t3sh === "quad" ? 4 : set.t3sh === "tri" ? 3 : (Math.random() < .65 ? 3 : 4);
    const clue = n === 4 ? "ang" : set.t3clue === "mix" ? pick(["ang", "side"]) : set.t3clue;
    for(let t = 0; t < 400; t++){
      let base, P;
      if(n === 3 && clue === "ang"){
        const A = rnd(35, 100), B = rnd(35, 100), C = 180 - A - B;
        if(C < 35 || C > 105) continue;
        const s = [A, B, C].sort((x, y) => x - y); if(s[1] - s[0] < 9 || s[2] - s[1] < 9) continue;
        base = [A, B, C]; P = triFromAngles(A, B);
      } else if(n === 3){
        const a = rnd(4, 12), b = rnd(4, 12), c = rnd(4, 12);
        const s = [a, b, c].sort((x, y) => x - y); if(s[1] - s[0] < 2 || s[2] - s[1] < 2 || s[0] + s[1] <= s[2] + 1) continue;
        P = triFromSides(a, b, c);
        if(Math.min(...anglesOf(P)) < 26) continue;
        base = [a, b, c];
      } else {
        const al = rnd(60, 125), be = rnd(60, 125), ga = rnd(60, 125), de = 360 - al - be - ga;
        if(de < 60 || de > 125) continue;
        const s = [al, be, ga, de].sort((x, y) => x - y); if(s.some((v, i) => i && v - s[i - 1] < 8)) continue;
        var qr = .65 + Math.random() * .6;
        P = quadFromAngles(al, be, ga, qr); if(!P) continue;
        const sd = sidesOf(P); if(Math.min(...sd) < .45 * Math.max(...sd)) continue;
        base = [al, be, ga, de];
      }
      const k = clue === "side" ? pick([1.5, 2, 2.5, 3, .5]) : pick([.7, 1.3, 1.5, 1.8]);
      const L = pick(n === 3 ? LETTERS3 : LETTERS4);
      let st, dir; do { st = rnd(0, n - 1); dir = pick([1, -1]); } while(st === 0 && dir === 1);
      return { tab:3, n, clue, base, k, ori:randOri(), L, st, dir, r:n === 4 ? r2(qr) : 1 };
    }
    return DEFQ[3]();
  }
  /* tab 4. An answer must never equal a number already on the page, or it can be guessed */
  const clash = (ans, arr) => arr.some(v => v != null && Math.abs(v - ans) < 1e-9);
  const K4 = { whole:[RAT(2), RAT(3), RAT(4)], dec:[RAT(3, 2), RAT(5, 2), RAT(1, 2), RAT(3, 4), RAT(6, 5)], frac:[RAT(4, 3), RAT(5, 3), RAT(2, 3), RAT(3, 4), RAT(5, 4)] };
  function k4For(set){ const s = set.t4k === "mix" ? pick(["whole", "dec", "dec", "frac"]) : set.t4k; return pick(K4[s] || K4.whole); }
  function makeQ4(set){
    for(let t = 0; t < 300; t++){
      const fig = set.t4fig === "mix" ? pick(["tri", "tri", "quad", "circ"]) : set.t4fig;
      const useCtx = fig !== "circ" && (set.t4ctx === "ctx" || (set.t4ctx === "mix" && Math.random() < .5));
      const k = k4For(set);
      if(useCtx){ const c = pick(CTX4), q = ctxQ(c, k); if(q) return q; continue; }
      if(fig === "circ"){
        const r1_ = rnd(2, 6) * k.d, r2_ = r1_ * k.v; if(!isInt(r2_ * 2) || r2_ > 40 || Math.abs(k.v - 1) < .15) continue;
        const qc = { tab:4, kind:"circ", r1:r1_, r2:r2_, k, ask:pick(["C", "d"]), dir:Math.random() < .5 ? 12 : 21 };
        const Rc = derive4(qc, {}); if(clash(Rc.ans, [Rc.gv, r1_, r2_, k.v])) continue;
        return qc;
      }
      const n = fig === "quad" ? 4 : 3;
      let base;
      if(n === 3){
        const a = rnd(3, 12), b = rnd(3, 12), c = rnd(3, 12);
        const s = [a, b, c].sort((x, y) => x - y); if(s[0] + s[1] <= s[2] + 1 || s[2] - s[0] < 2) continue;
        if(Math.min(...anglesOf(triFromSides(a, b, c))) < 24) continue;
        base = [c, a, b];          /* sides in corner order: AB = c, BC = a, CA = b */
      } else {
        const sh = pick(["rtrap", "rect", "itrap"]);
        var QP = sh === "itrap" ? [[0, 0], [5, 0], [3.5, 2], [1.5, 2]] : sh === "rect" ? [[0, 0], [rnd(3, 7), 0], null, null] : [[0, 0], [7, 0], [4, 4], [0, 4]];
        if(sh === "rect"){ const w = QP[1][0], hh = rnd(2, 6); if(hh === w) continue; QP[2] = [w, hh]; QP[3] = [0, hh]; }
        base = sidesOf(QP).map(v => r1(v));
      }
      const m = k.d, sc = m > 1 ? m * (Math.random() < .5 ? 1 : 2) : (rnd(1, 2));
      const s1 = base.map(v => rx(v * sc));
      if(!s1.every(v => isInt(v * k.v * 10))) continue;
      if(Math.max(...s1) > 40 || Math.max(...s1) * k.v > 60) continue;
      const pair = rnd(0, n - 1); let oth; do { oth = rnd(0, n - 1); } while(oth === pair);
      if(Math.abs(s1[oth] - s1[pair]) < 1e-9) continue;
      const unkIn = set.t4unk === "big" ? (k.v > 1 ? 2 : 1) : set.t4unk === "small" ? (k.v > 1 ? 1 : 2) : pick([1, 2]);
      const ans = unkIn === 2 ? rx(s1[oth] * k.v) : s1[oth], shown = [k.v];
      s1.forEach((v, i) => { if(i !== oth || unkIn === 2) shown.push(v); if(i !== oth || unkIn === 1) shown.push(rx(v * k.v)); });
      if(clash(ans, shown)) continue;
      return { tab:4, kind:"fig", n, s1, k, pair, oth, unkIn, ori:Math.random() < .55 ? randOri() : ORIG, qp:n === 4 ? QP.map(p => mul2(p, sc)) : null };
    }
    return DEFQ[4]();
  }
  /* a context question: two similar triangles, small (1) and big (2) */
  function ctxQ(c, k){
    if(k.v <= 1) k = RAT(k.d, k.n);
    if(c === "shadow"){
      const h1 = pick([1, 1.2, 1.5, 1.6, 2]), s1 = pick([.8, 1, 1.2, 1.5, 2, 2.4, 3]); const s2 = r2(s1 * k.v), H = r2(h1 * k.v);
      if(!isInt(s2 * 10) || !isInt(H * 10) || H > 30) return null;
      const ask = Math.random() < .75 ? "H" : "s2";
      if(clash(ask === "H" ? H : s2, [h1, s1, ask === "H" ? s2 : H, k.v])) return null;
      return { tab:4, kind:"shadow", h1, s1, s2, H, k, ask };
    }
    if(c === "nest"){
      const ad = rnd(2, 8) * k.d / gcd(k.d, 1), ab = ad * k.v, db = ab - ad, de = rnd(2, 7) * (k.d > 1 ? k.d : 1), bc = de * k.v;
      if(!isInt(ab * 10) || !isInt(bc * 10) || db <= 0 || ab > 30 || bc > 40 || ad === de) return null;
      if(clash(bc, [ad, db, ab, de, k.v])) return null;
      return { tab:4, kind:"nest", ad, db, ab, de, bc, k, ask:"bc" };
    }
    if(c === "cross"){
      const ac = rnd(2, 7) * (k.d > 1 ? k.d : 1), ce = ac * k.v, ab = rnd(2, 8) * (k.d > 1 ? k.d : 1), de = ab * k.v;
      if(!isInt(ce * 10) || !isInt(de * 10) || ce > 30 || de > 40) return null;
      if(clash(de, [ac, ce, ab, k.v])) return null;
      return { tab:4, kind:"cross", ac, ce, ab, de, k, ask:"de" };
    }
    if(c === "photo"){
      const w = pick([6, 9, 10, 12, 15]), h = pick([4, 6, 8, 10]); if(w === h) return null;
      const W = w * k.v, H = h * k.v; if(!isInt(W * 10) || !isInt(H * 10) || W > 90) return null;
      if(clash(H, [w, h, W, k.v])) return null;
      return { tab:4, kind:"photo", w, h, W, H, k, ask:"H" };
    }
    /* ramp: the run L along the ground, the height H at the top; a support at distance d from the bottom */
    const ks = pick([RAT(1, 2), RAT(1, 4), RAT(3, 4), RAT(2, 5), RAT(3, 5), RAT(2, 3)]);
    const L = ks.d * pick([1, 2, 3]) * (ks.d <= 3 ? 2 : 1), H = pick([.6, .8, 1, 1.2, 1.5, 1.8, 2, 2.4]);
    const d = rx(L * ks.v), h = rx(H * ks.v);
    if(!isInt(d * 10) || !isInt(h * 100) || L > 14 || L < 3) return null;
    if(clash(h, [L, H, d, ks.v])) return null;
    return { tab:4, kind:"ramp", L, H, d, h, k:ks, ask:"h" };
  }
  /* tab 5 */
  function makeQ5(set){
    for(let t = 0; t < 200; t++){
      const kind = set.t5q === "mix" ? pick(["real", "real", "drawn", "scale", "choose"]) : set.t5q;
      if(kind === "choose"){
        const objs = [{ name:"a basketball court", W:28, H:15 }, { name:"a tennis court", W:24, H:11 }, { name:"a netball court", W:30, H:15 }, { name:"a swimming pool", W:25, H:12.5 }, { name:"a classroom", W:9, H:7.5 }, { name:"a garage", W:6, H:6.5 }];
        const o = pick(objs), page = pick([{ w:18, h:12 }, { w:15, h:10 }, { w:25, h:17 }, { w:12, h:9 }]);
        const scales = [20, 25, 50, 75, 100, 125, 150, 200, 250, 500];
        const fits = n => o.W * 100 / n <= page.w && o.H * 100 / n <= page.h;
        const ans = scales.find(fits); if(!ans) continue;
        const i = scales.indexOf(ans); if(i === 0) continue;
        return { tab:5, kind, obj:o, page, ans, prev:scales[i - 1] };
      }
      const pid = set.t5plan === "mix" ? pick(["yard", "yard", "house", "map"]) : set.t5plan, P = PLANS[pid];
      const n = pick(P.scales), e = pick(P.edges.filter(x => !x.diag || kind === "real"));
      const L = r2(dist(e.a, e.b)); if(!isInt(L * 10)) continue;
      return { tab:5, kind, plan:pid, n, edge:e.k };
    }
    return DEFQ[5]();
  }
  /* tab 6 */
  function makeQ6(set){
    for(let t = 0; t < 200; t++){
      const kind = set.t6q === "mix" ? pick(["areaF", "areaF", "areaB", "volF", "volB"]) : set.t6q === "area" ? pick(["areaF", "areaB"]) : set.t6q === "vol" ? pick(["volF", "volB"]) : set.t6q;
      if(kind === "areaF"){ const k = pick([RAT(2), RAT(3), RAT(3, 2), RAT(5, 2)]), A1 = rnd(2, 12) * (k.d * k.d); const A2 = A1 * k.v * k.v; if(!isInt(A2 * 10) || clash(A2, [A1, k.v, A1 * k.v])) continue; return { tab:6, kind, k, A1, A2, ctx:pick(["tri", "photo", "garden", "flag"]), mia:Math.random() < .6 }; }
      if(kind === "areaB"){ const a = rnd(2, 5), b = rnd(3, 9); if(a >= b || gcd(a, b) !== 1) continue; const m = rnd(1, 4), s1 = a * pick([1, 2, 3]); const A1 = a * a * m, A2 = b * b * m, s2 = s1 * b / a; if(!isInt(s2 * 10) || clash(s2, [s1, A1, A2, 2, 4])) continue; return { tab:6, kind, a, b, A1, A2, s1, s2, k:RAT(b, a), ctx:pick(["tri", "lawn", "sail"]) }; }
      if(kind === "volF"){ const k = pick([RAT(2), RAT(3), RAT(3, 2)]), V1 = rnd(2, 20) * (k.d ** 3); const V2 = V1 * k.v ** 3; if(!isInt(V2 * 10) || clash(V2, [V1, k.v])) continue; return { tab:6, kind, k, V1, V2, ctx:pick(["box", "cup", "tank"]) }; }
      const a = rnd(1, 4), b = rnd(2, 6); if(a >= b || gcd(a, b) !== 1) continue;
      const m = rnd(1, 3), V1 = a ** 3 * m, V2 = b ** 3 * m, h1 = a * pick([2, 3, 4, 5]), h2 = h1 * b / a;
      if(V2 > 2000 || !isInt(h2 * 10) || clash(h2, [h1, V1, V2, 2, 8])) continue;
      return { tab:6, kind:"volB", a, b, V1, V2, h1, h2, k:RAT(b, a), ctx:pick(["jar", "statue", "box"]) };
    }
    return DEFQ[6]();
  }
  function makeQ(tab, set){ return [null, makeQ1, makeQ2, makeQ3, makeQ4, makeQ5, makeQ6][tab](set); }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, w:4, h:6, k:2, fix:"w", ord:["str", "add", "mul"] }),
    2:() => ({ tab:2, sh:"r345", ori:0, k:RAT(2), v:[[4, 1], [8, 1], [4, 4]] }),
    3:() => ({ tab:3, n:3, clue:"ang", base:[72, 46, 62], k:1.4, ori:{ r:-118, m:true }, L:["P", "Q", "R"], st:1, dir:1 }),
    4:() => ({ tab:4, kind:"fig", n:3, s1:[6, 4, 5], k:RAT(3, 2), pair:0, oth:2, unkIn:2, ori:{ r:-28, m:false }, qp:null }),
    5:() => ({ tab:5, kind:"real", plan:"yard", n:200, edge:"poolL" }),
    6:() => ({ tab:6, kind:"areaF", k:RAT(2), A1:6, A2:24, ctx:"tri", mia:true })
  };
  const qSig = q => JSON.stringify(q);

  /* ---------------- everything worked out from a question ---------------- */
  const KIND1 = { str:"stretched", add:"add the same amount", mul:"multiply" };
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1){
      const w = q.w, h = q.h, k = q.k, n = (k - 1) * (q.fix === "w" ? w : h);
      const dims = { str:q.fix === "w" ? [k * w, h] : [w, k * h], add:q.fix === "w" ? [k * w, h + n] : [w + n, k * h], mul:[k * w, k * h] };
      R.copies = q.ord.map((kind, i) => ({ kind, L:"ABC"[i], W:rx(dims[kind][0]), H:rx(dims[kind][1]) }));
      R.right = q.ord.indexOf("mul"); R.addI = q.ord.indexOf("add"); R.strI = q.ord.indexOf("str");
      Object.assign(R, { w, h, k, fix:q.fix, n:rx(n), shared:q.fix === "w" ? rx(k * w) : rx(k * h) });
      R.pic = picture(w, h);
      return R;
    }
    if(q.tab === 2){
      const P = q.v, I = P.map(p => mul2(p, q.k.v)), n = P.length;
      Object.assign(R, { P, I, k:q.k, n, sh:q.sh, name:LATI[q.sh] ? LATI[q.sh].name : "shape", L:"ABCDEF".slice(0, n).split("") });
      R.sides = sidesOf(P).map(rx); R.isides = sidesOf(I).map(rx); R.angs = anglesOf(P);
      R.whole = R.sides.every(isInt);
      return R;
    }
    if(q.tab === 3){
      const n = q.n;
      let P = q.clue === "side" ? triFromSides(q.base[0], q.base[1], q.base[2]) : n === 3 ? triFromAngles(q.base[0], q.base[1]) : quadFromAngles(q.base[0], q.base[1], q.base[2], q.r || 1);
      if(!P) P = triFromAngles(60, 70);
      /* drawn at a common size: the longest side of the first figure is 1 */
      const sm = Math.max(...sidesOf(P)); P = P.map(p => mul2(p, 1 / sm));
      const kd = clamp(q.k, .65, 1.6), Q = P.map(p => orient(mul2(p, kd), q.ori));
      const lab = [...Array(n)].map((_, i) => q.L[((q.st + q.dir * i) % n + n) % n]);
      Object.assign(R, { n, clue:q.clue, P, Q, kd, lab, L:ABC.slice(0, n), angs:anglesOf(P).map(a => Math.round(a)), ori:q.ori, k:q.k, Lset:q.L });
      if(q.clue === "side"){ R.sides = [q.base[2], q.base[0], q.base[1]]; R.isides = R.sides.map(v => rx(v * q.k)); }
      if(n === 3 && q.clue === "ang") R.angs = q.base.slice();
      if(n === 4) R.angs = q.base.slice();
      R.stmt = R.lab.join("");
      return R;
    }
    if(q.tab === 4) return derive4(q, R);
    if(q.tab === 5){
      if(q.kind === "choose"){ Object.assign(R, { kind:"choose", obj:q.obj, page:q.page, ans:q.ans, prev:q.prev }); return R; }
      const P = PLANS[q.plan], e = P.edges.find(x => x.k === q.edge) || P.edges[0];
      const L = r2(dist(e.a, e.b)), cm = rx(L * q.n), rt = realText(cm, P.u);
      Object.assign(R, { kind:q.kind, plan:P, pid:q.plan, n:q.n, e, L, cm, rt });
      return R;
    }
    /* tab 6 */
    Object.assign(R, q);
    return R;
  }
  /* tab 4: two similar figures, F1 and F2 = F1 enlarged by k; side i joins corner i to corner i + 1 */
  function derive4(q, R){
    R.kind = q.kind; R.k = q.k; R.u = "cm";
    const mk = (pts, vals) => ({ pts, vals });
    if(q.kind === "circ"){
      Object.assign(R, { r1:q.r1, r2:q.r2, ask:q.ask, dir:q.dir });
      const C1 = 2 * Math.PI * q.r1, C2 = 2 * Math.PI * q.r2;
      /* the length given (rounded to 1 decimal place) and the one to find */
      const giv = q.dir === 12 ? 1 : 2;
      R.giv = giv;
      if(q.ask === "C"){ R.gv = r1(giv === 1 ? C1 : C2); R.ans = r1(giv === 1 ? R.gv * q.k.v : R.gv / q.k.v); }
      else { R.gv = 2 * (giv === 1 ? q.r1 : q.r2); R.ans = giv === 1 ? 2 * q.r2 : 2 * q.r1; }
      R.ansT = vs(R.ans); R.u = "cm";
      return R;
    }
    let F1, F2, pair, oth, unkIn, extra = null, u = "cm";
    if(q.kind === "fig"){
      const s = q.s1;
      let P;
      if(q.n === 3){ const [c, a, b] = s; P = triFromSides(a, b, c); }
      else P = q.qp ? q.qp.map(p => p.slice()) : [[0, 0], [s[0], 0], [s[0], s[1]], [0, s[1]]];
      F1 = mk(P, s.slice());
      F2 = mk(P.map(p => orient(mul2(p, q.k.v), q.ori)), s.map(v => rx(v * q.k.v)));
      pair = q.pair; oth = q.oth; unkIn = q.unkIn;
      /* a third side shown on one figure only, sometimes */
      if(q.n === 3){ const t = [0, 1, 2].find(i => i !== pair && i !== oth); extra = { i:t, on:(q.s1[0] + q.s1[1]) % 2 ? 1 : 0 }; }
    } else if(q.kind === "shadow"){
      F1 = mk([[0, 0], [q.s1, 0], [0, q.h1]], [q.s1, null, q.h1]); F2 = mk([[0, 0], [q.s2, 0], [0, q.H]], [q.s2, null, q.H]);
      if(q.ask === "H"){ pair = 0; oth = 2; } else { pair = 2; oth = 0; }
      unkIn = 2; u = "m";
    } else if(q.kind === "nest"){
      u = "";
      /* the angle at B is chosen so the triangle looks like a triangle (not a sliver) */
      let A = null, B = [0, 0], C = [q.bc, 0];
      for(const be of [62, 56, 68, 50, 74, 44, 80]){ const P = [q.ab * cosD(be), q.ab * sinD(be)]; const ang = anglesOf([P, B, C]); if(Math.min(...ang) >= 28){ A = P; break; } }
      if(!A) A = [q.ab * cosD(62), q.ab * sinD(62)];
      const t = q.ad / q.ab, D = lerp2(A, B, t), E = lerp2(A, C, t);
      F1 = mk([A, D, E], [q.ad, q.de, null]); F2 = mk([A, B, C], [q.ab, q.bc, null]);
      pair = 0; oth = 1; unkIn = 2;
      R.nestPts = { A, B, C, D, E };
    } else if(q.kind === "cross"){
      u = "";
      /* C at the origin, CA = ac, AB = ab: B is found along a line from C so that AB has its length */
      const Cc = [0, 0];
      let A2 = null, B2 = null;
      for(const [ta, tb] of [[158, 212], [164, 220], [150, 205], [170, 228], [145, 200], [175, 235]]){
        const A = mul2([cosD(ta), sinD(ta)], q.ac), u = [cosD(tb), sinD(tb)], au = dot2(A, u), disc = au * au - dot2(A, A) + q.ab * q.ab;
        if(disc < 0) continue;
        const t = au + Math.sqrt(disc); if(t <= .3) continue;
        const B = mul2(u, t), ang = anglesOf([A, B, Cc]); if(Math.min(...ang) < 22) continue;
        A2 = A; B2 = B; break;
      }
      if(!A2){ A2 = mul2([cosD(160), sinD(160)], q.ac); B2 = add2(A2, mul2([cosD(-80), sinD(-80)], q.ab)); }
      const E = mul2(A2, -q.k.v), D = mul2(B2, -q.k.v);
      F1 = mk([A2, B2, Cc], [q.ab, null, q.ac]); F2 = mk([E, D, Cc], [q.de, null, q.ce]);
      pair = 2; oth = 0; unkIn = 2;
      R.crossPts = { A:A2, B:B2, C:Cc, D, E };
    } else if(q.kind === "photo"){
      F1 = mk([[0, 0], [q.w, 0], [q.w, q.h], [0, q.h]], [q.w, q.h, null, null]); F2 = mk([[0, 0], [q.W, 0], [q.W, q.H], [0, q.H]], [q.W, q.H, null, null]);
      pair = 0; oth = 1; unkIn = 2;
    } else {
      /* ramp: F1 the whole ramp, F2 the support */
      F1 = mk([[0, 0], [q.L, 0], [q.L, q.H]], [q.L, q.H, null]); F2 = mk([[0, 0], [q.d, 0], [q.d, q.h]], [q.d, q.h, null]);
      pair = 0; oth = 1; unkIn = 2; u = "m";
    }
    Object.assign(R, { F1, F2, pair, oth, unkIn, extra, u });
    const known = unkIn === 2 ? F1.vals[oth] : F2.vals[oth], ans = unkIn === 2 ? F2.vals[oth] : F1.vals[oth];
    Object.assign(R, { known, ans, ansT:lenText(ans, q.k.d), p1:F1.vals[pair], p2:F2.vals[pair] });
    /* the tempting mistake: add the difference instead of multiplying */
    if(q.kind === "nest") R.mis = { kind:"part", wrongK:RAT(Math.round(q.db * 10), Math.round(q.ad * 10)), wrong:rx(q.de * q.db / q.ad) };
    else { const d = R.p2 - R.p1; R.mis = { kind:"add", d:rx(d), wrong:rx(unkIn === 2 ? known + d : known - d) }; }
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    const pos = v => typeof v === "number" && v > 0 && isFinite(v);
    if(q.tab === 1){ if(!pos(q.w) || !pos(q.h) || !pos(q.k)) return { ok:false, msg:"Every number must be more than 0." }; if(q.w === q.h) return { ok:false, msg:"Make the photo a rectangle that isn't a square: a square only has one way to grow." }; if(q.k <= 1) return { ok:false, msg:"Make the copies bigger: a scale factor more than 1." }; return { ok:true }; }
    if(q.tab === 2){ if(!q.v || q.v.length < 3) return { ok:false, msg:"Choose a shape." }; return { ok:true }; }
    if(q.tab === 4 && q.kind === "fig"){ if(!q.s1.every(pos)) return { ok:false, msg:"Every side must be more than 0." }; if(q.n === 3){ const s = q.s1.slice().sort((a, b) => a - b); if(s[0] + s[1] <= s[2] + 1e-9) return { ok:false, msg:`Those three can't make a triangle: ${vs(s[0])} + ${vs(s[1])} isn't more than ${vs(s[2])}.` }; } return { ok:true }; }
    return { ok:true };
  }


  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5, 6];
  const S = { set:{ tab:1, t1k:"whole", pic:true, t2sh:"mix", t2k:"whole", rays:true, t3sh:"tri", t3clue:"mix", t4fig:"tri", t4ctx:"mix", t4k:"mix", t4unk:"mix",
      t5q:"mix", t5plan:"mix", t6q:"area", pred:true, mis:false, ang:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, drag:null, calc:false, sweepA:null, fam:null, turn:null, meas:null };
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
  const DIRW = { w:"wide", h:"tall" };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1){
      const C = R.copies, fixW = R.fix === "w", oth = fixW ? "tall" : "wide";
      const dimOf = c => fixW ? c.H : c.W, orig = fixW ? R.h : R.w, base = fixW ? R.w : R.h;
      add("photo", "The photo", `The photo is ${vs(R.w)} cm wide and ${vs(R.h)} cm tall.`, { dur:1000, w:[`photo: ${U(R.w)} by ${U(R.h, "cm")}`] });
      add("copies", "Three copies", `Every copy is ${vs(R.shared)} cm ${DIRW[R.fix]}. ` + cap(C.map(c => `copy ${c.L} is ${vs(dimOf(c))} cm ${oth}`).join(", ")) + ".",
        { dur:1500, w:C.map(c => `${PT(c.L)}: ${U(c.W)} by ${U(c.H, "cm")}`) });
      if(set.pred) add("pick", "Which is the same shape?", "Which copy is the same shape as the photo? Choose one.", { live:true });
      add("look", "Look at the pictures", "Look at the sun and the house. In a copy that isn't the same shape, the round sun turns into an oval and the house is squashed or stretched.", { dur:1100, dyn:"pick1" });
      add("stack", "Line them up", "Put each copy's bottom corner on the photo's. Draw the photo's diagonal, and keep going: only one copy's top corner lands on the line.", { dur:1900, w:[SENT("the same shape: its corner lands on the photo's diagonal")] });
      const r = C[R.right], a = C[R.addI], s = C[R.strI];
      add("mult", "Multiply, don't add", `The photo went from ${vs(base)} cm to ${vs(R.shared)} cm ${DIRW[R.fix]}: ${vs(R.k)} times as ${DIRW[R.fix]}. To keep the shape it must be ${vs(R.k)} times as ${oth} too: ${vs(R.k)} × ${vs(orig)} = ${vs(dimOf(r))} cm. Copy ${a.L} added ${vs(R.n)} cm instead, and copy ${s.L} didn't change its ${fixW ? "height" : "width"}.`,
        { dur:1300, w:C.map(c => `${PT(c.L)}: wide × ${mulText(R.w, c.W)}, tall × ${mulText(R.h, c.H)}` + (c.kind === "mul" ? ` <span class="ok">the same</span>` : ` <span class="no">different</span>`)) });
      add("def", "Similar figures", `Copy ${r.L} is similar to the photo: the same shape, but not the same size. Every length is multiplied by the same number, ${vs(R.k)}, the scale factor k. The angles don't change.`,
        { dur:1400, w:[SENT("<b>Similar figures</b> have the same shape, but not necessarily the same size."), `${KV} = ${KF(R.k)}<span class="wt">every length × ${vs(R.k)}</span>`] });
      add("drag", "Make your own copy", "Drag the copy's top corner, or use ↑ and ↓ (Shift: the width). It is similar to the photo only when its corner is on the diagonal: the same scale factor both ways.", { live:true, dur:900, w:[{ live:1 }] });
      add("fams", "Always similar?", "Are all squares similar? All rectangles? Choose a family of shapes, decide, then check. Another pair draws two more of them.", { live:true, dur:900 });
    } else if(q.tab === 2){
      const k = R.k, kt = KT(k), big = k.v > 1, L = R.L, P = R.P, I = R.I;
      const far = k.v === 2 ? "twice as far" : k.v === .5 ? "half as far" : `${kt} times as far`;
      add("start", "The centre and the shape", `Enlarge the ${R.name} ${L.join("")} by a scale factor of ${HIDE("v:k", kt)}, with O as the centre of enlargement.`, { dur:1000, w:[`${KV} = ${KF(k)}<span class="wt">centre O</span>`] });
      if(set.rays) add("rays", "Rays from the centre", "Draw a ray from O through each corner. Every corner of the image is somewhere on its ray.", { dur:1300 });
      add("first", `${cap(far)} from O`, `${L[0]} is ${stepsText(P[0])} from O. Multiply both by ${kt}: ${L[0]}′ is ${stepsText(I[0])} from O, ${far} along the ray.`,
        { dur:1600, w:[`${PT(L[0])}: ${stepsText(P[0])} → ${PR(L[0])}: ${stepsText(I[0])}`] });
      add("rest", "The other corners", `The same for every corner: ` + L.slice(1).map((l, i) => `${l}′ is ${stepsText(I[i + 1])}`).join(", ") + ".",
        { dur:1800, w:L.slice(1).map((l, i) => `${PT(l)}: ${stepsText(P[i + 1])} → ${PR(l)}: ${stepsText(I[i + 1])}`) });
      add("join", "Join the corners", `Join ${L.map(l => l + "′").join(", ")}. The image is the ${R.name} ${big ? "enlarged" : "reduced"} by a scale factor of ${kt}.`, { dur:1300 });
      if(set.ang) add("angles", "The angles stay the same", `Measure the angles: each angle of the image is the same as the matching angle of the shape.` + (R.n === 3 ? ` ${L.map((l, i) => `∠${l} = ∠${l}′ = ${Math.round(R.angs[i])}°`).join(", ")}.` : ""),
        { dur:1300, w:L.map((l, i) => `${ANG(l)} = ${ANG(l + "′")} = ${NUM(Math.round(R.angs[i]))}°`).slice(0, R.n === 6 ? 2 : R.n) });
      add("sides", `Every side × ${kt}`, `Every side of the image is ${kt} times as long as the matching side: ` + L.slice(0, Math.min(R.n, 3)).map((l, i) => `${l}′${L[(i + 1) % R.n]}′ = ${kt} × ${vs(R.sides[i])} = ${vs(R.isides[i])}`).join(", ") + ".",
        { dur:1300, w:L.map((l, i) => `${PR(l)}${PR(L[(i + 1) % R.n])} ÷ ${PT(l + L[(i + 1) % R.n])} = ${vs(R.isides[i])} ÷ ${vs(R.sides[i])} = ${KF(k)}`) });
      add("kslide", "Change the scale factor", "Drag the slider, or use ↑ and ↓. More than 1 makes the image bigger, less than 1 makes it smaller, and 1 keeps it the same size. The angles never change.", { live:true, dur:900, w:[{ live:2 }] });
      add("moveO", "Move the centre", "Drag O anywhere, even inside the shape. The image moves, but it stays the same shape and size: O decides where the image goes, k decides how big it is.", { live:true, dur:900 });
      add("turn", "Your turn: enlarge it", "Click where each corner of the image goes: count the steps from O to the corner, and multiply them by k. Then check.", { live:true, dur:900 });
    } else if(q.tab === 3){
      const L = R.L, lab = R.lab, n = R.n, F = n === 3 ? "triangle" : "quadrilateral", nm = L.join(""), im = R.Lset.join("");
      const turned = `turned${R.ori.m ? " and flipped over" : ""}`;
      add("two", `Two similar ${F}s`, `${n === 3 ? "△" : ""}${nm} and ${n === 3 ? "△" : ""}${im} are similar. The second is ${turned}, so its corners don't sit in the same places.` + (R.clue === "ang" ? " The angles are marked." : " The sides are marked."), { dur:1200 });
      if(set.pred) add("pick", `Which corner matches ${L[0]}?`, `Which corner of ${n === 3 ? "△" : ""}${im} matches ${L[0]}? Choose one.`, { live:true });
      if(R.clue === "ang"){
        add("ang", "Match the equal angles", `Matching angles of similar figures are equal. ∠${L[0]} = ${R.angs[0]}° and ∠${lab[0]} = ${R.angs[0]}°, so ${L[0]} matches ${lab[0]}. In the same way ` + L.slice(1).map((l, i) => `${l} matches ${lab[i + 1]}`).join(" and ") + ".",
          { dur:1600, dyn:"pick3", w:L.map((l, i) => `${PCOL(i, PT(l))} ↔ ${PCOL(i, PT(lab[i]))}<span class="wt">${R.angs[i]}°</span>`) });
      } else {
        const ord = [0, 1, 2].sort((a, b) => R.sides[a] - R.sides[b]), sn = i => L[i] + L[(i + 1) % 3], si = i => lab[i] + lab[(i + 1) % 3];
        add("sides", "Match the sides by size", `In similar figures the shortest side matches the shortest side, and the longest matches the longest: ${ord.map(i => `${sn(i)} = ${vs(R.sides[i])} matches ${si(i)} = ${vs(R.isides[i])}`).join(", ")}. Each pair is in the same ratio.`,
          { dur:1600, w:ord.map(i => `${PT(si(i))} ÷ ${PT(sn(i))} = ${vs(R.isides[i])} ÷ ${vs(R.sides[i])} = ${KF(R.k)}`) });
        add("corners", "The corners follow", `${L[0]} is where ${sn(2)} and ${sn(0)} meet, so it matches the corner where ${si(2)} and ${si(0)} meet: ${lab[0]}. In the same way ` + L.slice(1).map((l, i) => `${l} matches ${lab[i + 1]}`).join(" and ") + ".",
          { dur:1300, dyn:"pick3", w:L.map((l, i) => `${PCOL(i, PT(l))} ↔ ${PCOL(i, PT(lab[i]))}`) });
      }
      add("turn", "Turn it to match", `Turn${R.ori.m ? " and flip" : ""} the second ${F} so the matching corners face the same way. Now the match is easy to see.`, { dur:2200 });
      add("name", "Name them in matching order", `Write the matching corners in the same order: ${n === 3 ? "△" : ""}${nm} ~ ${n === 3 ? "△" : ""}${R.stmt}. The symbol ~ means "is similar to".`,
        { dur:1100, w:[`${n === 3 ? "△" : ""}${L.map((l, i) => PCOL(i, PT(l))).join("")} ~ ${n === 3 ? "△" : ""}${lab.map((l, i) => PCOL(i, PT(l))).join("")}`] });
      if(R.clue === "ang") add("msides", "The matching sides", `Matching sides join matching corners: ` + L.map((l, i) => `${l}${L[(i + 1) % n]} matches ${lab[i]}${lab[(i + 1) % n]}`).join(", ") + ".",
        { dur:1300, w:L.map((l, i) => `${PT(l + L[(i + 1) % n])} ↔ ${PT(lab[i] + lab[(i + 1) % n])}`) });
      else add("mangs", "The matching angles", `Matching corners have equal angles: ` + L.map((l, i) => `∠${l} = ∠${lab[i]}`).join(", ") + ".", { dur:1200, w:L.map((l, i) => `${ANG(l)} = ${ANG(lab[i])}`) });
      add("ratio", "One scale factor", R.clue === "side" ? `Every pair of matching sides is in the same ratio: k = ${vs(R.k)}.`
        : `Every pair of matching sides is in the same ratio, the scale factor k: ` + L.map((l, i) => `${lab[i]}${lab[(i + 1) % n]} ÷ ${l}${L[(i + 1) % n]}`).join(" = ") + " = k.",
        { dur:1000, w:[L.map((l, i) => `${FR(PT(lab[i] + lab[(i + 1) % n]), PT(l + L[(i + 1) % n]))}`).join(" = ") + ` = ${R.clue === "side" ? KF(R.k) : KV}`] });
      add("turnL", "Your turn", "Click the corners of the second figure in the order that matches " + L.join(", ") + ", then check.", { live:true, dur:900 });
    } else if(q.tab === 4){
      buildSteps4(add, R, set);
    } else if(q.tab === 5){
      buildSteps5(add, R, set);
    } else {
      buildSteps6(add, R, set);
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 4: find a side ---------------- */
  const CTX_U = { shadow:"m", ramp:"m" };
  function sideNm(R, f, i){
    const kd = R.kind;
    if(kd === "nest") return f === 1 ? ["AD", "DE", "EA"][i] : ["AB", "BC", "CA"][i];
    if(kd === "cross") return f === 1 ? ["AB", "BC", "CA"][i] : ["ED", "DC", "CE"][i];
    if(kd === "shadow") return ["shadow", "sun's ray", "height"][i];
    if(kd === "photo") return ["width", "height", "width", "height"][i];
    if(kd === "ramp") return f === 1 ? ["run", "height", "ramp"][i] : ["distance", "support", "ramp"][i];
    return "";
  }
  function buildSteps4(add, R, set){
    const q = S.q, k = R.k, kt = KT(k), u = R.u, big2 = k.v > 1;
    if(R.kind === "circ"){
      const c1 = R.giv === 1, a1 = c1 ? "small" : "big";
      add("two", "Two circles", `A small circle with radius ${vs(R.r1)} cm and a big circle with radius ${vs(R.r2)} cm.`, { dur:1100, w:[`radii ${U(R.r1)} and ${U(R.r2, "cm")}`] });
      add("all", "All circles are similar", "Any circle is an enlargement of any other: put O at the first circle's centre and every point moves out along its ray by the same scale factor. So all circles are similar.", { dur:1600 });
      add("k", "Find the scale factor", `k = ${vs(R.r2)} ÷ ${vs(R.r1)} = ${kt}. Every length of the big circle is ${kt} times the matching length of the small one.`, { dur:1100, w:[`${KV} = ${vs(R.r2)} ÷ ${vs(R.r1)} = ${KF(k)}`] });
      const what = R.ask === "C" ? "circumference" : "diameter";
      add("any", `The ${what} × k too`, `Radius, diameter and circumference are all lengths, so they are all × ${kt}.`, { dur:1300 });
      const op = c1 ? "×" : "÷";
      add("x", `The ${R.giv === 1 ? "big" : "small"} circle's ${what}`, `${vs(R.gv)} ${op} ${kt} = ${HIDE("v:ans", R.ansT)} cm` + (R.ask === "C" ? " (to 1 decimal place)." : "."),
        { dur:1100, w:[ANSL(`${XV} = ${vs(R.gv)} ${op} ${KF(k)} ${R.ask === "C" ? "≈" : "="} ${NUM(HIDE("v:ans", R.ansT))}<span class="un">cm</span>`)] });
      add("check", "Check", R.ask === "C" ? `Check with the formula C = 2πr: 2 × π × ${vs(R.giv === 1 ? R.r2 : R.r1)} ≈ ${fx(2 * Math.PI * (R.giv === 1 ? R.r2 : R.r1), 1)} cm.` : `The diameter is twice the radius: 2 × ${vs(R.giv === 1 ? R.r2 : R.r1)} = ${R.ansT} ✓`, { dur:900 });
      return;
    }
    const f1 = R.unkIn === 2 ? "first" : "second", isCtx = R.kind !== "fig";
    const nm1 = sideNm(R, 1, R.pair), nm2 = sideNm(R, 2, R.pair);
    if(isCtx){
      const SK = { shadow:"The stick and the tree stand straight up and the sun's rays are parallel, so the two triangles have the same angles: they are similar.",
        nest:"△ADE and △ABC share the angle at A, and DE is parallel to BC, so their other angles match too: they are similar.",
        cross:"The angles at C are vertically opposite, and AB is parallel to DE, so the two triangles have the same angles: they are similar.",
        photo:"An enlarged photo is the same shape as the original: the two rectangles are similar.",
        ramp:"The support stands straight up, like the high end of the ramp, and both triangles share the angle at the bottom: they are similar." };
      add("sketch", "Sketch it", `Draw the two ${R.kind === "photo" ? "rectangles" : "triangles"} in the picture, and mark what we know. ` + SK[R.kind], { dur:1500 });
      if(R.kind === "nest" || R.kind === "cross" || R.kind === "ramp") add("apart", "Pull them apart", R.kind === "cross" ? "Pull the two triangles apart and turn one round so they face the same way." : "Pull the small triangle out and put it beside the big one.", { dur:2000 });
    } else add("fig", "The two figures", `The two ${R.F1.pts.length === 3 ? "triangles" : "quadrilaterals"} are similar. Matching angles are marked the same way.`, { dur:1100 });
    add("match", "Match the sides", isCtx ? `Match each side of one ${R.kind === "photo" ? "rectangle" : "triangle"} with the side in the same place on the other.` : `Matching sides are between matching angles. The sides we know both of match, and ${R.unkIn === 2 ? `x matches ${vs(R.known)}` : `x matches ${vs(R.known)}`}.`,
      { dur:1200, w:[`${vs(R.p1)} ↔ ${vs(R.p2)}`, R.unkIn === 2 ? `${vs(R.known)} ↔ ${XV}` : `${XV} ↔ ${vs(R.known)}`] });
    if(set.pred) add("pick", "Bigger or smaller?", `Is x more or less than ${vs(R.known)}? Look at which figure it is on. Choose one.`, { live:true });
    if(R.kind === "nest") add("whole", "Use the whole side", `The big triangle's side is AB = AD + DB = ${vs(q.ad)} + ${vs(q.db)} = ${vs(q.ab)}, not just DB.`, { dur:1100, w:[`AB = ${vs(q.ad)} + ${vs(q.db)} = ${vs(q.ab)}`] });
    const fw = R.kind === "photo" ? "rectangle" : isCtx ? "triangle" : "figure";
    add("k", "Find the scale factor", `A pair of matching sides we know both of: ${vs(R.p1)} and ${vs(R.p2)}. k = ${vs(R.p2)} ÷ ${vs(R.p1)} = ${kt}.` + (big2 ? ` The second ${fw} is ${kt} times as big.` : ` The second ${fw} is smaller.`),
      { dur:1200, w:[`${KV} = ${vs(R.p2)} ÷ ${vs(R.p1)} = ${KF(k)}`] });
    add("table", "The ratio table", `The second ${fw}'s sides are the first's × ${kt}. Going back, ÷ ${kt}.`, { dur:1200, w:[{ tbl:1 }] });
    const op = R.unkIn === 2 ? "×" : "÷";
    add("x", "The missing side", `x = ${vs(R.known)} ${op} ${kt} = ${HIDE("v:ans", R.ansT)}${u ? " " + u : ""}.`, { dur:1100, w:[ANSL(`${XV} = ${vs(R.known)} ${op} ${KF(k)} = ${NUM(HIDE("v:ans", R.ansT))}${u ? `<span class="un">${u}</span>` : ""}`)] });
    if(set.mis){
      if(R.mis.kind === "part") add("mis", "The tempting mistake", `Using DB for the big triangle's side: ${vs(q.db)} ÷ ${vs(q.ad)} makes the big triangle smaller than the small one. DB is only part of the side.`,
        { dur:1100, w:[{ h:`${KV} = ${vs(q.db)} ÷ ${vs(q.ad)} <span class="no">wrong</span>`, mis:true }] });
      else {
        const m = R.mis, op = m.wrong > R.known ? "+" : "−", big = Math.max(R.p1, R.p2), sm = Math.min(R.p1, R.p2);
        add("mis", "The tempting mistake", `${op === "+" ? "Adding" : "Taking away"} the difference instead: ${vs(big)} − ${vs(sm)} = ${vs(Math.abs(m.d))}, so x = ${vs(R.known)} ${op} ${vs(Math.abs(m.d))} = ${vs(m.wrong)}?` + (m.wrong <= 0 ? " A length can't be 0 or less." : "") + ` Adding or taking away the same amount changes the shape. Similar figures multiply every side by k.`,
          { dur:1100, w:[{ h:`${XV} = ${vs(R.known)} ${op} ${vs(Math.abs(m.d))} = ${vs(m.wrong)} <span class="no">wrong</span>`, mis:true }] });
      }
    }
    add("check", "Check", `${R.unkIn === 2 ? `${R.ansT} ÷ ${vs(R.known)}` : `${vs(R.known)} ÷ ${R.ansT}`} = ${kt}, the same scale factor ✓`, { dur:900 });
  }

  /* ---------------- tab 5: scale drawings ---------------- */
  function buildSteps5(add, R, set){
    if(R.kind === "choose"){
      const o = R.obj, pg = R.page, n = R.ans, p = R.prev;
      const dW = n2 => rx(o.W * 100 / n2), dH = n2 => rx(o.H * 100 / n2);
      add("page", "The page and the object", `${cap(o.name)} is ${vs(o.W)} m by ${vs(o.H)} m. The page has room for ${vs(pg.w)} cm by ${vs(pg.h)} cm.`, { dur:1000, w:[`${vs(o.W)} m = ${vs(o.W * 100)} cm, &nbsp;${vs(o.H)} m = ${vs(o.H * 100)} cm`] });
      add("try1", `Try ${ratioText(p)}`, `At ${ratioText(p)}, divide by ${p}: ${vs(o.W * 100)} ÷ ${p} = ${vs(dW(p))} cm and ${vs(o.H * 100)} ÷ ${p} = ${vs(dH(p))} cm. Too big for the page.`,
        { dur:1300, w:[`${ratioText(p)}: ${vs(dW(p))} cm by ${vs(dH(p))} cm <span class="no">too big</span>`] });
      add("try2", `Try ${ratioText(n)}`, `At ${ratioText(n)}: ${vs(dW(n))} cm by ${vs(dH(n))} cm. That fits.`, { dur:1300, w:[ANSL(`${ratioText(n)}: ${vs(dW(n))} cm by ${vs(dH(n))} cm ✓`)] });
      add("why", "The bigger the number, the smaller the drawing", `At 1 : ${n} every centimetre on the page stands for ${n} cm. A bigger number after the colon shrinks the drawing more, so ${ratioText(n)} is the biggest of these drawings that fits.`, { dur:900 });
      return;
    }
    const P = R.plan, n = R.n, e = R.e, L = R.L, cm = R.cm, rt = R.rt, one = realText(n, P.u);
    const toU = rt.u === "km" ? `${vs(cm)} cm ÷ 100 = ${vs(cm / 100)} m, ÷ 1000 = ${rt.t}` : rt.u === "m" ? `${vs(cm)} cm ÷ 100 = ${rt.t}` : rt.t;
    if(R.kind === "real"){
      add("plan", "The plan", `${P.title}, drawn to a scale of ${ratioText(n)}.`, { dur:1000 });
      add("scale", `What ${ratioText(n)} means`, `1 cm on the plan stands for ${vs(n)} cm in real life, which is ${one.t}. Everything is ${vs(n)} times as long in real life.`, { dur:1300, w:[`1 cm on the plan → ${vs(n)} cm = ${one.t}`] });
      add("measure", "Measure it", `Measure ${e.name} on the plan: ${vs(L)} cm.`, { dur:1600, w:[`on the plan: ${U(L, "cm")}`] });
      add("times", `Multiply by ${vs(n)}`, `${vs(L)} × ${vs(n)} = ${vs(cm)} cm in real life.`, { dur:1300, w:[`${vs(L)} × ${vs(n)} = ${U(cm, "cm")}`] });
      add("units", "Change the units", `${toU}.`, { dur:1000, w:[ANSL(`${toU}`)] });
      add("check", "Check with the scale bar", `The scale bar shows ${one.t} for each centimetre: ${vs(L)} lots of ${one.t} is ${rt.t} ✓`, { dur:1100 });
      add("any", "Measure anything", "Click any side on the plan: the ruler measures it, and the real length is worked out.", { live:true, dur:800 });
    } else if(R.kind === "drawn"){
      add("plan", "The plan", `${P.title}, drawn to a scale of ${ratioText(n)}. In real life, ${e.name} is ${rt.t}.`, { dur:1000 });
      add("scale", `What ${ratioText(n)} means`, `1 cm on the plan stands for ${vs(n)} cm in real life (${one.t}). Going from real life to the plan, divide by ${vs(n)}.`, { dur:1300, w:[`1 cm on the plan → ${vs(n)} cm`] });
      add("same", "The same units", `The scale is in the same units on both sides, so change ${rt.t} to centimetres: ${rt.t} = ${vs(cm)} cm.`, { dur:1100, w:[`${rt.t} = ${U(cm, "cm")}`] });
      add("divide", `Divide by ${vs(n)}`, `${vs(cm)} ÷ ${vs(n)} = ${vs(L)} cm on the plan.`, { dur:1100, w:[ANSL(`${vs(cm)} ÷ ${vs(n)} = ${U(L, "cm")}`)] });
      add("draw", "Draw it", `Draw a line ${vs(L)} cm long on the plan.`, { dur:1700 });
      add("check", "Check with a ruler", `The ruler measures ${vs(L)} cm, and ${vs(L)} × ${vs(n)} = ${vs(cm)} cm = ${rt.t} ✓`, { dur:1400 });
    } else {
      add("plan", "The plan", `A plan with no scale on it. In real life, ${e.name} is ${rt.t}.`, { dur:1000 });
      add("measure", "Measure it", `On the plan, ${e.name} is ${vs(L)} cm.`, { dur:1600, w:[`on the plan: ${U(L, "cm")}`] });
      add("same", "The same units", `A scale compares lengths in the same units: ${rt.t} = ${vs(cm)} cm.`, { dur:1100, w:[`${rt.t} = ${U(cm, "cm")}`] });
      add("ratio", "Plan : real", `plan : real = ${vs(L)} : ${vs(cm)}.`, { dur:1100, w:[`${vs(L)} : ${vs(cm)}`] });
      add("one", "Make the first number 1", `Divide both by ${vs(L)}: ${vs(L)} ÷ ${vs(L)} = 1 and ${vs(cm)} ÷ ${vs(L)} = ${vs(n)}. The scale is ${ratioText(n)}.`, { dur:1200, w:[ANSL(`1 : ${vs(n)}`)] });
      add("check", "Check", `1 cm on the plan is ${vs(n)} cm, so ${vs(L)} cm is ${vs(L)} × ${vs(n)} = ${vs(cm)} cm = ${rt.t} ✓`, { dur:1000 });
    }
  }

  /* ---------------- tab 6: areas and volumes ---------------- */
  function buildSteps6(add, R, set){
    const k = R.k, kt = KT(k), kk = k.v;
    const sqW = kk === 2 ? "twice" : kk === 3 ? "three times" : `${kt} times`;
    if(R.kind === "areaF" || R.kind === "areaB"){
      add("sq", `Enlarge a square by ${R.kind === "areaB" ? 2 : kt}`, `Make every side of a square ${R.kind === "areaB" ? "twice" : sqW} as long.`, { dur:1300 });
      const k0 = R.kind === "areaB" ? 2 : kk, ki = isInt(k0);
      if(set.pred && ki) add("pick", "How many small squares fit?", `How many copies of the small square fit in the big one? Choose one.`, { live:true });
      add("fill", "Fill it", ki ? `${k0} rows of ${k0}: ${k0 * k0} small squares. The sides are × ${k0}, but the area is × ${k0 * k0} = ${k0}².` : `Count the grid squares: the area is × ${vs(k0 * k0)} = ${vs(k0)}².`,
        { dur:1800, w:[`lengths × ${vs(k0)}, &nbsp;area × ${vs(k0)}² = ${vs(k0 * k0)}`] });
      add("tri", "Any shape", "It works for any shape, not just squares. A triangle twice as big holds 4 copies of itself, and so does an L-shape.", { dur:2200 });
      add("rule", "Areas × k²", "If the lengths are × k, the area is × k². In ratio form: if the lengths are in the ratio a : b, the areas are in the ratio a² : b².", { dur:1100, w:[SENT("lengths × k &nbsp;→&nbsp; areas × k²"), { tbl:"k2" }] });
      if(R.kind === "areaF"){
        add("ans", "The question", `k = ${kt}, so the area is × ${kt}² = ${vs(kk * kk)}: ${vs(R.A1)} × ${vs(kk * kk)} = ${HIDE("v:ans", vs(R.A2))} cm².` + (R.mia ? ` Mia doubled it, but the area is × ${vs(kk * kk)}, not × ${kt}.` : ""),
          { dur:1300, w:[ANSL(`area = ${vs(R.A1)} × ${kt}² = ${vs(R.A1)} × ${vs(kk * kk)} = ${NUM(HIDE("v:ans", vs(R.A2)))}<span class="un">cm²</span>`)] });
      } else {
        add("ratio", "Work backwards", `The areas are ${vs(R.A1)} and ${vs(R.A2)}: area × ${vs(R.A2)} ÷ ${vs(R.A1)} = ${FRT(R.b * R.b, R.a * R.a)}. That is k², so k = √${FRT(R.b * R.b, R.a * R.a)} = ${R.b}/${R.a}.`,
          { dur:1300, w:[`${KV}² = ${vs(R.A2)} ÷ ${vs(R.A1)} = ${FR(R.b * R.b, R.a * R.a)}`, `${KV} = ${FR(R.b, R.a)}`] });
        add("ans", "The matching side", `${vs(R.s1)} × ${R.b}/${R.a} = ${HIDE("v:ans", vs(R.s2))} cm.`, { dur:1100, w:[ANSL(`side = ${vs(R.s1)} × ${FR(R.b, R.a)} = ${NUM(HIDE("v:ans", vs(R.s2)))}<span class="un">cm</span>`)] });
      }
    } else {
      add("cube", `Enlarge a cube by ${R.kind === "volB" ? 2 : kt}`, `Make every edge of a cube ${R.kind === "volB" ? "twice" : sqW} as long.`, { dur:1300 });
      const k0 = R.kind === "volB" ? 2 : kk, ki = isInt(k0);
      if(set.pred && ki) add("pick", "How many small cubes fit?", "How many copies of the small cube fit in the big one? Choose one.", { live:true });
      add("fill", "Fill it", ki ? `${k0} layers of ${k0} rows of ${k0}: ${k0 ** 3} small cubes. The edges are × ${k0}, but the volume is × ${k0 ** 3} = ${k0}³.` : `The volume is × ${vs(k0 ** 3)} = ${vs(k0)}³.`,
        { dur:2400, w:[`lengths × ${vs(k0)}, &nbsp;volume × ${vs(k0)}³ = ${vs(k0 ** 3)}`] });
      add("rule", "Volumes × k³", "If the lengths are × k, every area is × k² and the volume is × k³. In ratio form: lengths a : b, areas a² : b², volumes a³ : b³.", { dur:1100, w:[SENT("lengths × k &nbsp;→&nbsp; areas × k², &nbsp;volumes × k³"), { tbl:"k3" }] });
      if(R.kind === "volF"){
        add("ans", "The question", `k = ${kt}, so the volume is × ${kt}³ = ${vs(kk ** 3)}: ${vs(R.V1)} × ${vs(kk ** 3)} = ${HIDE("v:ans", vs(R.V2))} cm³.`,
          { dur:1300, w:[ANSL(`volume = ${vs(R.V1)} × ${kt}³ = ${vs(R.V1)} × ${vs(kk ** 3)} = ${NUM(HIDE("v:ans", vs(R.V2)))}<span class="un">cm³</span>`)] });
      } else {
        const keys = ["shift", "sqrt", ...numKeys(R.V2), "div", ...numKeys(R.V1), "eq"];
        add("ratio", "Work backwards", `The volumes are ${vs(R.V1)} and ${vs(R.V2)}: k³ = ${vs(R.V2)} ÷ ${vs(R.V1)} = ${FRT(R.b ** 3, R.a ** 3)}, so k = ∛${FRT(R.b ** 3, R.a ** 3)} = ${R.b}/${R.a}. On the calculator, SHIFT √ is the cube root.`,
          { dur:1300, w:[`${KV}³ = ${vs(R.V2)} ÷ ${vs(R.V1)} = ${FR(R.b ** 3, R.a ** 3)}`, { keys, res:HIDE("v:cres", calcShow(R.b / R.a)) }, `${KV} = ${FR(R.b, R.a)}`] });
        add("ans", "The matching length", `${vs(R.h1)} × ${R.b}/${R.a} = ${HIDE("v:ans", vs(R.h2))} cm.`, { dur:1100, w:[ANSL(`height = ${vs(R.h1)} × ${FR(R.b, R.a)} = ${NUM(HIDE("v:ans", vs(R.h2)))}<span class="un">cm</span>`)] });
      }
    }
    add("kslide", "Change k", "Drag the slider, or use ↑ and ↓. The lengths grow by k, the area by k² and the volume by k³: the area and the volume grow much faster.", { live:true, dur:900, w:[{ live:6 }] });
  }
  const FRT = (n, d) => d === 1 ? String(n) : `${n}/${d}`;

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "pick1" && S.set.pred && S.vote){ const ok = S.vote === R.copies[R.right].L; return s.tip + (ok ? ` We chose ${S.vote}: let's check it.` : ` We chose ${S.vote}: watch the next step.`); }
    if(s.dyn === "pick3" && S.set.pred && S.vote){ return s.tip + (S.vote === R.lab[0] ? " That's the corner we chose." : ` We chose ${S.vote}: look again at the angles.`); }
    return s.tip;
  }


  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours by role: the original figure grey, the image teal (the scale factor k is teal); matching
     pairs blue, orange, purple, amber (with 1, 2, 3, 4 marks); the unknown pink; the answer green.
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

  /* ---------------- tab 1: same shape? ---------------- */
  function photoSp(sp, key, R, x0, W, H, F, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, sx = W / R.w, sy = H / R.h;
    const fr = [[x0, 0], [x0 + W, 0], [x0 + W, H], [x0, H]].map(F.P);
    if(o.pic !== false){
      sp.push(pgS(key + ":bg", fr, { fill:"#eef6ff", c:"none", o:op, z:0 }));
      R.pic.forEach(el => sp.push(pgS(key + ":" + el.k, el.pts.map(p => F.P([x0 + p[0] * sx, p[1] * sy])), { fill:el.fill, c:el.c, sw:1.2, o:op * (o.pic === "dim" ? .35 : 1), z:0 })));
    } else sp.push(pgS(key + ":bg", fr, { fill:o.fill || "rgba(238,246,255,.35)", c:"none", o:op, z:0 }));
    sp.push(pgS(key + ":fr", fr, { fill:"none", c:o.c || COL.ink, sw:o.sw || 2.4, o:op, z:1 }));
    return fr;
  }
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "fams")) return sc1fam(k, res);
    const C = R.copies, live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 1)) S.live = { tab:1, W:C[R.right].W, H:C[R.right].H };
    const stack = isS(k, "stack"), def = atS(k, "def"), copiesOn = atS(k, "copies"), mult = isS(k, "mult");
    const box = boxFor(Object.assign({ l:2, r:3.6, t:3.2, b:3.9 }, res));
    const sumW = R.w + C.reduce((s, c) => s + c.W, 0), lw = u * 4.1;
    const g = Math.max(.9, .06 * sumW, lw * sumW / Math.max(80, box.w - 4 * lw));
    const pos = []; let x = R.w + g; C.forEach(c => { pos.push(x); x += c.W + g; });
    const items = [{ key:"o", x0:0, W:R.w, H:R.h, on:true }];
    C.forEach((c, i) => {
      let x0 = pos[i], on = copiesOn, W = c.W, H = c.H;
      if(stack) x0 = 0;
      /* before they are made, the copies sit inside the photo, so they come out of it */
      if(!copiesOn){ x0 = 0; W = R.w; H = R.h; }
      /* in "similar figures" the other copies fold into the one that is similar */
      if(def){ const rc = C[R.right]; x0 = R.w + g * 1.6; if(i === R.right){ if(live){ W = S.live.W; H = S.live.H; } } else { on = false; W = rc.W; H = rc.H; } }
      items.push({ key:"c" + i, x0, W, H, on, i, c });
    });
    const pts = [];
    items.forEach(it => { if(it.on) pts.push([it.x0, 0], [it.x0 + it.W, it.H]); });
    if(live){ const x0 = R.w + g * 1.6, t = Math.max(S.live.W / R.w, S.live.H / R.h) * 1.18; pts.push([x0 + R.w * t, R.h * t], [x0 + S.live.W * 1.12, S.live.H * 1.12]); }
    const F = live ? liveFit(pts, box) : fitTo(pts, box);
    const lab = (key, p1, p2, cen, h, c) => sp.push(sLab(key, p1, p2, cen, h, { fs:u * .9, c:c || COL.ink, pri:3 }));
    /* the photo (drawn last when the copies are stacked on it) */
    const drawItem = it => {
      if(it.key === "o"){
        const fr = photoSp(sp, "o", R, 0, R.w, R.h, F, { pic:S.set.pic ? true : stack ? "dim" : false });
        const cen = cenOf(fr);
        if(!stack){
          lab("oW", fr[0], fr[1], cen, `${vs(R.w)} cm`); lab("oH", fr[1], fr[2], cen, `${vs(R.h)} cm`);
          sp.push(txS("oT", (fr[2][0] + fr[3][0]) / 2, fr[3][1] - u * .75, "photo", { fs:u * .9, cls:"ui lbl", c:COL.muted, pri:4 }));
        } else sp.push(txS("oT", (fr[0][0] + fr[1][0]) / 2, fr[0][1] + u * 1.4, "photo", { fs:u * .8, cls:"ui lbl", c:COL.muted, pri:4 }));
        return;
      }
      const c = it.c, ok = c.kind === "mul";
      let col = COL.ink;
      if(stack || mult) col = ok ? COL.ans : COL.red;
      const fr = photoSp(sp, it.key, R, it.x0, it.W, it.H, F, { o:it.on ? 1 : 0, pic:stack ? false : S.set.pic, c:col, sw:stack ? 2.8 : 2.4, fill:stack ? "none" : undefined });
      const cen = cenOf(fr);
      if(!it.on) return;
      if(!stack){
        lab(it.key + "W", fr[0], fr[1], cen, `${vs(it.W)} cm`, def ? COL.kD : COL.ink);
        lab(it.key + "H", fr[1], fr[2], cen, `${vs(it.H)} cm`, def ? COL.kD : COL.ink);
        const top = (fr[2][1]) - u * .75;
        sp.push(Object.assign(txS(it.key + "T", (fr[2][0] + fr[3][0]) / 2, top, def ? "copy " + c.L : c.L, { fs:u * 1.25, cls:def ? "ui lbl" : "mt", c:COL.ink, pri:4 }), { o:it.on ? 1 : 0 }));
      } else {
        sp.push(dotS(it.key + "D", fr[2], ok ? COL.ans : COL.red, u * .34));
        const tx = fr[2][0], ty = fr[2][1];
        sp.push(Object.assign(txS(it.key + "T", tx + u * .55, ty - u * .35, c.L, { fs:u * 1.05, a:"start", c:ok ? COL.ans : COL.red, pri:5 }),
          { alts:[{ x:tx + u * .55, y:ty + u * .95 }, { x:tx - u * .55, y:ty - u * .35, a:"end" }, { x:tx + u * 1.6, y:ty - u * .35 }, { x:tx - u * .55, y:ty + u * .95, a:"end" }] }));
      }
      if(mult){
        const xm = (fr[0][0] + fr[1][0]) / 2, st = { fs:u * .8, cls:"ui", c:ok ? COL.ans : COL.red, pri:6 };
        sp.push(txS(it.key + "M", xm, fr[0][1] + u * 2.2, `wide × ${mulText(R.w, it.W)}`, st));
        sp.push(txS(it.key + "M2", xm, fr[0][1] + u * 3.15, `tall × ${mulText(R.h, it.H)}${ok ? " ✓" : ""}`, st));
      }
      /* look at the sun: round in the photo, so round in a copy that is the same shape */
      if(isS(k, "look") && S.set.pic){
        const m = Math.min(R.w, R.h), sx = it.W / R.w, sy = it.H / R.h, c0 = F.P([it.x0 + R.w * .74 * sx, R.h * .8 * sy]);
        sp.push(pgS(it.key + "ring", ellipsePts(c0, m * .17 * sx * F.s, m * .17 * sy * F.s, 36), { fill:"none", c:ok ? COL.ans : COL.red, sw:2.4, dash:"6 5", z:2 }));
      }
    };
    items.filter(it => it.key !== "o").forEach(drawItem);
    drawItem(items[0]);
    if(stack){
      const mx = Math.max(...C.map(c => c.W)), my = Math.max(...C.map(c => c.H)), t = Math.min(mx / R.w, my / R.h) * 1.14;
      sp.push(lnS("diag", F.P([0, 0]), F.P([R.w * t, R.h * t]), COL.kD, { sw:2.2, dash:"8 6", z:2 }));
    }
    if(def && !live){
      const ofr = [[0, 0], [R.w, 0], [R.w, R.h], [0, R.h]].map(F.P), cfr = items[R.right + 1], cp = [[cfr.x0, 0], [cfr.x0 + cfr.W, 0], [cfr.x0 + cfr.W, cfr.H], [cfr.x0, cfr.H]].map(F.P);
      const ya = ofr[1][1] + (ofr[2][1] - ofr[1][1]) * .86;
      arwLab(sp, "kArw", [ofr[1][0] + u * .5, ya], [cp[0][0] - u * .5, ya], `× ${vs(R.k)}`, COL.kD, { fs:u * 1.05 });
      [ofr, cp].forEach((Pf, j) => Pf.forEach((p, i) => sp.push(raSp("ra" + j + i, p, Pf[(i + 3) % 4], Pf[(i + 1) % 4], { c:COL.muted }))));
    }
    if(live){
      const L = S.live, x0 = R.w + g * 1.6, cfr = [[x0, 0], [x0 + L.W, 0], [x0 + L.W, L.H], [x0, L.H]].map(F.P);
      const t = Math.max(L.W / R.w, L.H / R.h) * 1.18;
      sp.push(lnS("ldiag", F.P([x0, 0]), F.P([x0 + R.w * t, R.h * t]), COL.kD, { sw:2, dash:"8 6", z:2 }));
      const ok = Math.abs(L.W / R.w - L.H / R.h) < 1e-9;
      sp.push(dotS("lcd", cfr[2], ok ? COL.ans : COL.red, u * .3));
      sp.push(hdlS("hC", cfr[2], ok ? COL.ans : COL.k));
      G.lv = { F, kind:"t1", x0 };
    }
    return sp;
  }
  /* "Always similar?": two members of a family */
  function newFam(id){
    const old = S.fam;
    id = id || (old ? old.id : "sq");
    S.fam = { id, pair:famPair(id), vote:null, done:false, score:old ? old.score : 0, tries:old ? old.tries : 0, seen:old ? old.seen : {} };
  }
  function sc1fam(k, res){
    const sp = [], u = G.u;
    if(!S.fam) newFam("sq");
    const Fm = S.fam, pr = Fm.pair, A = pr.A, B = pr.B;
    const [PA, PB] = rowOf([A.pts, B.pts], Math.max(1.4, .25 * (bbox(A.pts).x1 + bbox(B.pts).x1)));
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:3.4, b:3.2 }, res));
    const F = fitTo(PA.concat(PB), box);
    const a = PA.map(F.P), b = PB.map(F.P);
    const done = Fm.done, fam = FAMI[Fm.id];
    sp.push(pgS("fa", a, { fill:COL.oF, c:COL.ink, sw:2.4, z:1 }));
    sp.push(pgS("fb", b, { fill:COL.kF, c:COL.ink, sw:2.4, z:1 }));
    const ba = bbox(a), bb = bbox(b);
    sp.push(txS("fda", (ba.x0 + ba.x1) / 2, ba.y1 + u * 1.5, A.desc, { fs:u * .85, cls:"ui", c:COL.muted }));
    sp.push(txS("fdb", (bb.x0 + bb.x1) / 2, bb.y1 + u * 1.5, B.desc, { fs:u * .85, cls:"ui", c:COL.muted }));
    if(done && fam.always){
      arwLab(sp, "fk", [ba.x1 + u * .5, (ba.y0 + ba.y1) / 2], [bb.x0 - u * .5, (bb.y0 + bb.y1) / 2], `× ${fx(pr.k, 2).replace(/\.?0+$/, "")}`, COL.kD, { fs:u });
      /* a dashed copy of the small one, enlarged, lands on the big one */
      const sc = pr.k, cA = cenOf(PA), cB = cenOf(PB), ghost = PA.map(p => add2(cB, mul2(sub2(p, cA), sc)));
      sp.push(pgS("fg", ghost.map(F.P), { fill:"none", c:COL.kD, sw:2.2, dash:"7 6", z:2 }));
    }
    if(done && !fam.always) sp.push(txS("fx", (ba.x1 + bb.x0) / 2, (ba.y0 + bb.y1) / 2, "not the same shape", { fs:u * .9, cls:"ui", c:COL.red, pri:6 }));
    return sp;
  }

  /* ---------------- tab 2: enlarge it ---------------- */
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "turn")) return sc2turn(k, res);
    const liveK = atS(k, "kslide"), liveO = atS(k, "moveO"), live = liveK || liveO;
    if(live && (!S.live || S.live.tab !== 2)) S.live = { tab:2, k:R.k.v, O:[0, 0] };
    const kv = live ? S.live.k : R.k.v, O = liveO ? S.live.O : [0, 0];
    const P = R.P, I = P.map(p => enlarge(p, O, kv)), n = R.n, L = R.L;
    const pad = b => [[b.x0 - 1, b.y0 - 1], [b.x1 + 1, b.y1 + 1]];
    const all = P.concat(R.I, [[0, 0]]);
    const box = boxFor(Object.assign({ l:1.4, r:1.4, t:1.6, b:1.6 }, res));
    let F;
    if(live) F = liveFit(pad(bbox(P.concat(I, [O]))), box);
    else F = fitTo(pad(bbox(all)), box);
    sp.push(gridBox("grid", F, box));
    const Pp = P.map(F.P), Ip = I.map(F.P), Op = F.P(O);
    const raysOn = S.set.rays && atS(k, "rays");
    if(raysOn || live) P.forEach((p, i) => {
      const d = sub2(p, O), len = Math.hypot(d[0], d[1]); if(len < 1e-9) return;
      const far = Math.max(len, len * Math.max(kv, 1)) + 1.4;
      sp.push(lnS("ray" + i, Op, F.P(add2(O, mul2(norm(d), far))), COL.ray, { sw:1.5, dash:"6 6", z:1, o:live ? .75 : 1 }));
    });
    /* the shape */
    sp.push(pgS("P", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    L.forEach((l, i) => sp.push(vLab("PL" + i, Pp, i, l, { fs:u })));
    /* the image: corners one at a time, then joined */
    const firstOn = atS(k, "first"), restOn = atS(k, "rest"), joinOn = atS(k, "join") || live;
    if(joinOn) sp.push(pgS("I", Ip, { fill:COL.kF, c:COL.kD, sw:2.6, z:1 }));
    Ip.forEach((p, i) => {
      const on = live || (i === 0 ? firstOn : restOn);
      sp.push(Object.assign(dotS("Id" + i, p, COL.kD, u * .28), { o:on ? 1 : 0 }));
      const s = vLab("IL" + i, Ip, i, L[i] + "′", { fs:u, c:COL.kD }); s.o = on ? 1 : 0; sp.push(s);
    });
    /* the steps from O to the first corner, and to its image */
    if(isS(k, "first") && !live){
      const p0 = P[0], i0 = I[0];
      const leg = (key, a, b, h, c, dash) => {
        sp.push(lnS(key, F.P(a), F.P(b), c, { sw:3, z:2, dash }));
        if(dist(a, b) <= .2) return;
        const m = F.P(mid(a, b)), hz = Math.abs(a[1] - b[1]) < 1e-9, f = u * .9, at = (dx, dy, al) => ({ x:m[0] + dx, y:m[1] + dy + f * .34, a:al });
        const C = hz ? [at(0, -f * .75, "middle"), at(0, f * .85, "middle")] : [at(-f * .45, 0, "end"), at(f * .45, 0, "start")];
        sp.push(Object.assign(txS(key + "L", C[0].x, C[0].y, h, { fs:f, c, pri:6, a:C[0].a, cls:"mt" }), { halo:true, alts:C.slice(1) }));
      };
      /* the shape's corner: up (or down) first, then across; the image's: across first, then up */
      leg("lo1", O, [O[0], p0[1]], vs(Math.abs(p0[1] - O[1])), COL.line, "5 4"); leg("lo2", [O[0], p0[1]], p0, vs(Math.abs(p0[0] - O[0])), COL.line, "5 4");
      leg("li1", O, [i0[0], O[1]], vs(Math.abs(i0[0] - O[0])), COL.kD); leg("li2", [i0[0], O[1]], i0, vs(Math.abs(i0[1] - O[1])), COL.kD);
    }
    sp.push(dotS("O", Op, COL.ink, u * .32));
    sp.push(Object.assign(txS("OL", Op[0] - u * .55, Op[1] + u * 1.2, "O", { fs:u * 1.05, a:"end", pri:4 }), { alts:[{ x:Op[0] + u * .55, y:Op[1] + u * 1.2, a:"start" }, { x:Op[0] - u * .55, y:Op[1] - u * .5, a:"end" }, { x:Op[0] + u * .55, y:Op[1] - u * .5, a:"start" }] }));
    if(liveO) sp.push(hdlS("hO", Op, COL.ink));
    /* the angles */
    if(atS(k, "angles") && !live){
      const marks = n > 4 ? [0, 1] : [...Array(n).keys()];
      marks.forEach(i => {
        const a = Math.round(R.angs[i]);
        angMk(sp, "aP" + i, Pp, i, i + 1, COL.p[i % 4], { lab:`${a}°`, fs:u * .78 });
        angMk(sp, "aI" + i, Ip, i, i + 1, COL.p[i % 4], { lab:`${a}°`, fs:u * .78 });
      });
    }
    /* the sides */
    if(atS(k, "sides") && !live){
      const cP = cenOf(Pp), cI = cenOf(Ip);
      R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("sP" + i, a, b, cP, vs(v), { fs:u * .85, pri:3 })); });
      R.isides.forEach((v, i) => { const [a, b] = sideSeg(Ip, i); sp.push(sLab("sI" + i, a, b, cI, vs(v), { fs:u * .85, c:COL.kD, pri:3 })); });
    }
    G.lv = live ? { F, kind:liveO ? "t2o" : "t2k" } : null;
    return sp;
  }
  /* your turn: a new shape, a centre and a scale factor; click where the image's corners go */
  function newTurn2(){
    const T = S.turn, set = Object.assign({}, S.set);
    const q = makeQ2(set), R = derive(q);
    S.turn = { tab:2, q, P:R.P, I:R.I, k:q.k, L:R.L, picks:[], done:false, ok:[], score:T && T.tab === 2 ? T.score : 0, tries:T && T.tab === 2 ? T.tries : 0 };
  }
  function sc2turn(k, res){
    const sp = [], u = G.u;
    if(!S.turn || S.turn.tab !== 2) newTurn2();
    const T = S.turn, P = T.P, I = T.I, O = [0, 0];
    const b = bbox(P.concat(I, [O]));
    const box = boxFor(Object.assign({ l:1.4, r:1.4, t:1.6, b:1.6 }, res));
    const F = fitTo([[b.x0 - 1.5, b.y0 - 1.5], [b.x1 + 1.5, b.y1 + 1.5]], box);
    sp.push(gridBox("grid", F, box));
    const Pp = P.map(F.P), Op = F.P(O);
    sp.push(pgS("P", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    T.L.forEach((l, i) => sp.push(vLab("PL" + i, Pp, i, l, { fs:u })));
    sp.push(dotS("O", Op, COL.ink, u * .32));
    sp.push(Object.assign(txS("OL", Op[0] - u * .55, Op[1] + u * 1.2, "O", { fs:u * 1.05, a:"end", pri:4 }), { alts:[{ x:Op[0] + u * .55, y:Op[1] + u * 1.2, a:"start" }, { x:Op[0] - u * .55, y:Op[1] - u * .5, a:"end" }, { x:Op[0] + u * .55, y:Op[1] - u * .5, a:"start" }] }));
    if(T.done){
      const Ip = I.map(F.P);
      sp.push(pgS("Iok", Ip, { fill:COL.kF, c:COL.kD, sw:2.2, dash:"8 6", z:1 }));
      P.forEach((p, i) => { if(!T.ok[i]) sp.push(lnS("tr" + i, Op, Ip[i], COL.ray, { sw:1.5, dash:"6 6", z:1 })); });
      Ip.forEach((p, i) => { const s = vLab("ILk" + i, Ip, i, T.L[i] + "′", { fs:u * .95, c:COL.kD }); sp.push(s); });
    }
    T.picks.forEach((p, i) => {
      const q = F.P(p), c = T.done ? (T.ok[i] ? COL.ans : COL.red) : COL.unk;
      sp.push(dotS("pk" + i, q, c, u * .36));
      if(!T.done) sp.push(txS("pkL" + i, q[0] + u * .5, q[1] - u * .4, T.L[i] + "′", { fs:u * .95, a:"start", c, pri:6 }));
    });
    if(T.picks.length > 1 && !T.done){ const pp = T.picks.map(F.P); for(let i = 0; i < pp.length - 1; i++) sp.push(lnS("pj" + i, pp[i], pp[i + 1], COL.unk, { sw:1.8, dash:"4 4", z:1 })); }
    G.lv = { F, kind:"t2turn" };
    return sp;
  }

  /* ---------------- tab 3: match the corners ---------------- */
  /* where the two figures go: the first on the left, the second to its right (its middle fixed, so it can turn in place) */
  function layout3(P, Q){
    const bP = bbox(P), cQ = cenOf(Q), rQ = Math.max(...Q.map(p => dist(p, cQ)));
    const gap = .3 * Math.max(bP.x1 - bP.x0, rQ * 2);
    const cx = bP.x1 + gap + rQ, cy = (bP.y0 + bP.y1) / 2;
    return { at:[cx, cy], rQ, P:P.map(p => [p[0], p[1]]) };
  }
  function figs3(R, e){
    const Q0 = R.P.map(p => mul2(p, R.kd)), cQ = cenOf(Q0);
    const Q = poseOf(Q0.map(p => sub2(p, cQ)), R.ori, e);
    const Lw = layout3(R.P, R.Q);
    return { P:R.P, Q:Q.map(p => add2(p, Lw.at)), Lw };
  }
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(atS(k, "turnL")) return sc3turn(k, res);
    const turning = isS(k, "turn"), e = turning ? G.e : atS(k, "turn") ? 1 : 0;
    const f = figs3(R, e), n = R.n;
    const bP = bbox(f.P), Lw = f.Lw;
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:3, b:3 }, res));
    const F = fitTo([[bP.x0, Math.min(bP.y0, Lw.at[1] - Lw.rQ)], [Lw.at[0] + Lw.rQ, Math.max(bP.y1, Lw.at[1] + Lw.rQ)]], box);
    const Pp = f.P.map(F.P), Qp = f.Q.map(F.P);
    const own = o => Object.assign(o, { own:turning });
    const matchOn = atS(k, R.clue === "ang" ? "ang" : "corners"), sidesOn = R.clue === "side" && atS(k, "sides"), msOn = atS(k, "msides"), maOn = atS(k, "mangs");
    sp.push(pgS("P", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(own(pgS("Q", Qp, { fill:COL.kF, c:COL.ink, sw:2.6, z:1 })));
    for(let i = 0; i < n; i++){
      const pc = matchOn ? COL.pD[i] : COL.ink;
      sp.push(vLab("PL" + i, Pp, i, R.L[i], { fs:u * 1.05, c:pc }));
      sp.push(own(vLab("QL" + i, Qp, i, R.lab[i], { fs:u * 1.05, c:pc })));
    }
    /* the clues */
    if(R.clue === "ang" || maOn){
      for(let i = 0; i < n; i++){
        const col = matchOn ? COL.p[i] : COL.muted, nm = matchOn ? i + 1 : 1, lab = R.clue === "ang" ? `${R.angs[i]}°` : null;
        angMk(sp, "aP" + i, Pp, i, nm, col, { lab, fs:u * .78, lc:matchOn ? COL.pD[i] : COL.ink, ra:false });
        const tmp = []; angMk(tmp, "aQ" + i, Qp, i, nm, col, { lab, fs:u * .78, lc:matchOn ? COL.pD[i] : COL.ink, ra:false }); tmp.forEach(s => sp.push(own(s)));
      }
    }
    if(R.clue === "side"){
      const cP = cenOf(Pp), cQ = cenOf(Qp);
      R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("sP" + i, a, b, cP, vs(v), { fs:u * .88, c:sidesOn ? COL.pD[i] : COL.ink, pri:3 })); });
      R.isides.forEach((v, i) => { const [a, b] = sideSeg(Qp, i); sp.push(own(sLab("sQ" + i, a, b, cQ, vs(v), { fs:u * .88, c:sidesOn ? COL.pD[i] : COL.ink, pri:3 }))); });
    }
    if(sidesOn || msOn){
      for(let i = 0; i < n; i++){
        const col = COL.p[i];
        const [a, b] = sideSeg(Pp, i); sp.push(lnS("cP" + i, a, b, col, { sw:4, z:2 })); tickS(sp, "tP" + i, a, b, i + 1, col);
        const [c, d] = sideSeg(Qp, i); sp.push(own(lnS("cQ" + i, c, d, col, { sw:4, z:2 }))); const tmp = []; tickS(tmp, "tQ" + i, c, d, i + 1, col); tmp.forEach(s => sp.push(own(s)));
      }
    }
    return sp;
  }
  function newTurn3(){
    const T = S.turn;
    const q = makeQ3(S.set), R = derive(q);
    S.turn = { tab:3, q, R, picks:[], done:false, ok:false, score:T && T.tab === 3 ? T.score : 0, tries:T && T.tab === 3 ? T.tries : 0 };
  }
  function sc3turn(k, res){
    const sp = [], u = G.u;
    if(!S.turn || S.turn.tab !== 3) newTurn3();
    const T = S.turn, R = T.R, f = figs3(R, 0), n = R.n, Lw = f.Lw, bP = bbox(f.P);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:3, b:3 }, res));
    const F = fitTo([[bP.x0, Math.min(bP.y0, Lw.at[1] - Lw.rQ)], [Lw.at[0] + Lw.rQ, Math.max(bP.y1, Lw.at[1] + Lw.rQ)]], box);
    const Pp = f.P.map(F.P), Qp = f.Q.map(F.P);
    sp.push(pgS("tP", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1 }));
    sp.push(pgS("tQ", Qp, { fill:COL.kF, c:COL.ink, sw:2.6, z:1 }));
    for(let i = 0; i < n; i++){
      const col = T.done ? COL.pD[i] : COL.ink;
      sp.push(vLab("tPL" + i, Pp, i, R.L[i], { fs:u * 1.05, c:T.done ? col : COL.ink }));
      const picked = T.picks.indexOf(R.lab[i]);
      sp.push(vLab("tQL" + i, Qp, i, R.lab[i], { fs:u * 1.05, c:T.done ? col : picked >= 0 ? COL.unk : COL.ink }));
      if(R.clue === "ang"){
        angMk(sp, "taP" + i, Pp, i, T.done ? i + 1 : 1, T.done ? COL.p[i] : COL.muted, { lab:`${R.angs[i]}°`, fs:u * .78, lc:COL.ink, ra:false });
        angMk(sp, "taQ" + i, Qp, i, T.done ? i + 1 : 1, T.done ? COL.p[i] : COL.muted, { lab:`${R.angs[i]}°`, fs:u * .78, lc:COL.ink, ra:false });
      }
      if(!T.done && picked >= 0) sp.push(Object.assign(dotS("tpk" + i, Qp[i], COL.unk, u * .34)));
    }
    if(R.clue === "side"){
      const cP = cenOf(Pp), cQ = cenOf(Qp);
      R.sides.forEach((v, i) => { const [a, b] = sideSeg(Pp, i); sp.push(sLab("tsP" + i, a, b, cP, vs(v), { fs:u * .88, pri:3, c:T.done ? COL.pD[i] : COL.ink })); });
      R.isides.forEach((v, i) => { const [a, b] = sideSeg(Qp, i); sp.push(sLab("tsQ" + i, a, b, cQ, vs(v), { fs:u * .88, pri:3, c:T.done ? COL.pD[i] : COL.ink })); });
    }
    G.lv = { F, kind:"t3turn", Qp };
    return sp;
  }

  /* ---------------- tab 4: find a side ---------------- */
  function figs4(R, k, e){
    /* the layout of the two figures; contexts start as one picture and are pulled apart */
    const kd = R.kind;
    const apartOn = atS(k, "apart"), apartNow = isS(k, "apart"), t = apartNow ? e : apartOn ? 1 : 0;
    let P1 = R.F1.pts, P2 = R.F2.pts;
    if(kd === "fig" || kd === "shadow" || kd === "photo"){
      const gap = .32 * Math.max(bbox(P1).x1 - bbox(P1).x0, bbox(P2).x1 - bbox(P2).x0);
      const [a, b] = rowOf([P1, P2], gap); return { P1:a, P2:b, t:1 };
    }
    /* the pulled-apart layout: both the same way round, side by side */
    const A2 = kd === "cross" ? R.F1.pts.map(p => mul2(p, R.k.v)) : P2;
    const gap = .3 * (bbox(P2).x1 - bbox(P2).x0);
    const [a1, a2] = kd === "ramp" ? rowOf([P1, A2], gap) : rowOf([P1, A2], gap);
    if(t >= 1) return { P1:a1, P2:a2, t };
    /* together: the original picture */
    const bAll = bbox(P1.concat(P2));
    const tog1 = P1.map(p => [p[0] - bAll.x0, p[1] - bAll.y0]), tog2 = P2.map(p => [p[0] - bAll.x0, p[1] - bAll.y0]);
    if(t <= 0) return { P1:tog1, P2:tog2, t };
    /* moving: slide, and (crossed lines) turn the second triangle half a turn about its middle */
    const c1 = cenOf(tog1), c1e = cenOf(a1), m1 = tog1.map(p => add2(p, mul2(sub2(c1e, c1), t)));
    let m2;
    if(kd === "cross"){ const c2 = cenOf(tog2), c2e = cenOf(a2), cc = lerp2(c2, c2e, t); m2 = tog2.map(p => add2(cc, rotP(sub2(p, c2), 180 * t))); }
    else { const c2 = cenOf(tog2), c2e = cenOf(a2); m2 = tog2.map(p => add2(p, mul2(sub2(c2e, c2), t))); }
    return { P1:m1, P2:m2, t };
  }
  function lab4(R, f, i){
    /* the words on side i of figure f (1 or 2): a number, x, or nothing */
    const kd = R.kind, F_ = f === 1 ? R.F1 : R.F2, v = F_.vals[i], u = R.u ? " " + R.u : "";
    if(i === R.oth && f === R.unkIn) return { h:"x", unk:true };
    if(i === R.pair || i === R.oth) return v == null ? null : { h:vs(v) + u };
    if(kd === "fig" && R.extra && R.extra.i === i && R.extra.on === 1 && f === 1) return { h:vs(v) + u };
    return null;
  }
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(R.kind === "circ") return sc4circ(k, res);
    const kd = R.kind, moving = isS(k, "apart"), e = moving ? G.e : 1;
    const f = figs4(R, k, e), together = (kd === "nest" || kd === "cross" || kd === "ramp") && f.t < 1;
    const own = o => Object.assign(o, { own:moving });
    const box = boxFor(Object.assign({ l:2.6, r:2.8, t:3, b:3 }, res));
    /* the camera holds the whole move */
    const fa = figs4(R, lastStep(), 1), f0 = figs4(R, 0, 0);
    const xtra = kd === "shadow" ? [[-1.4, 0], [bbox(fa.P2).x1 + 1.1, 0], [-1.4, bbox(fa.P2).y1]] : [];
    const F = fitTo(fa.P1.concat(fa.P2, IDX.apart != null ? f0.P1.concat(f0.P2) : [], xtra), box);
    const tl = f.t <= 0 ? 1 : moving ? 1 - seg(e, 0, .35) : 0, sl = f.t >= 1 ? 1 : moving ? seg(e, .62, 1) : 0;
    const A = f.P1.map(F.P), B = f.P2.map(F.P), n = A.length;
    const matchOn = atS(k, "match"), xOn = atS(k, "x"), kOn = atS(k, "k");
    const sketch = isS(k, "sketch");
    /* the context's picture, faint behind the triangles */
    if(atS(k, "sketch") && !atS(k, "match")) ctxPic(sp, R, f, F, together);
    const dropF1 = kd === "nest" && together, dropF2 = false;
    sp.push(own(pgS("F2", B, { fill:together ? "rgba(13,148,136,.06)" : COL.kF, c:COL.ink, sw:2.6, z:1 })));
    sp.push(own(pgS("F1", A, { fill:together ? "rgba(100,116,139,.16)" : COL.oF, c:COL.ink, sw:dropF1 ? 2.2 : 2.6, z:1 })));
    /* the angle marks (matching corners) */
    if(sl > 0 && kd !== "photo"){
      for(let i = 0; i < n; i++){
        const tmp = [];
        angMk(tmp, "m1" + i, A, i, i + 1, COL.muted, { o:sl }); angMk(tmp, "m2" + i, B, i, i + 1, COL.muted, { o:sl });
        tmp.forEach(s => sp.push(own(s)));
      }
    }
    /* the sides */
    const cA = cenOf(A), cB = cenOf(B);
    if(matchOn){
      [[R.pair, 0], [R.oth, 1]].forEach(([si, ci]) => {
        const col = COL.p[ci];
        const [a1, a2] = sideSeg(A, si), [b1, b2] = sideSeg(B, si);
        sp.push(own(lnS("c1" + ci, a1, a2, col, { sw:4.2, z:2 }))); sp.push(own(lnS("c2" + ci, b1, b2, col, { sw:4.2, z:2 })));
        const t1 = [], t2 = []; tickS(t1, "k1" + ci, a1, a2, ci + 1, col); tickS(t2, "k2" + ci, b1, b2, ci + 1, col); t1.concat(t2).forEach(s => sp.push(own(s)));
      });
    }
    const sideLab = (fi, P, cen, i) => {
      const L = lab4(R, fi, i); if(!L) return;
      let h = L.h, c = COL.ink;
      if(L.unk){ if(xOn){ h = `${HIDE("v:ans", R.ansT)}${R.u ? " " + R.u : ""}`; c = COL.ans; } else c = COL.unk; }
      else if(matchOn && (i === R.pair || i === R.oth)) c = COL.pD[i === R.pair ? 0 : 1];
      if(kd === "nest" && sl <= 0) return;
      if(kd === "nest" && fi === 2 && i === 0 && !atS(k, "whole")) h = `${vs(R.F1.vals[0])} + ${vs(S.q.db)}`;
      const [a, b] = sideSeg(P, i);
      if(kd === "ramp" && together && fi === 2 && i === 0){ sp.push(own(dimSp(`s${fi}${i}`, a, b, cenOf(A), u * 2.4, h, c, { fs:u * .9 }))); return; }
      sp.push(own(sLab(`s${fi}${i}`, a, b, cen, h, { fs:u * .95, c, pri:L.unk ? 6 : 4, o:kd === "nest" ? sl : 1 })));
    };
    for(let i = 0; i < n; i++){ sideLab(1, A, cA, i); sideLab(2, B, cB, i); }
    /* the corners' letters, once the triangles are apart */
    if(sl > 0 && (kd === "nest" || kd === "cross")){
      const N1 = kd === "nest" ? ["A", "D", "E"] : ["A", "B", "C"], N2 = kd === "nest" ? ["A", "B", "C"] : ["E", "D", "C"];
      for(let i = 0; i < 3; i++){ const s1 = vLab("v1" + i, A, i, N1[i], { fs:u * .95, o:sl }), s2 = vLab("v2" + i, B, i, N2[i], { fs:u * .95, o:sl }); sp.push(own(s1)); sp.push(own(s2)); }
    }
    if(tl > 0 && (kd === "nest" || kd === "cross")){ const tmp = []; togetherLabs(tmp, R, f, F, A, B); tmp.forEach(s => { s.o = (s.o == null ? 1 : s.o) * tl; sp.push(own(s)); }); }
    /* the scale factor */
    if(kOn){
      const bA = bbox(A), bBx = bbox(B);
      const y = Math.min(bA.y0, bBx.y0) - u * 1.1;
      arwLab(sp, "kArw", [bA.x1 - (bA.x1 - bA.x0) * .25, y], [bBx.x0 + (bBx.x1 - bBx.x0) * .25, y], `× ${KT(R.k)}`, COL.kD, { fs:u * 1.05 });
    }
    return sp;
  }
  /* the words that belong to the picture before it is pulled apart */
  function togetherLabs(sp, R, f, F, A, B){
    const u = G.u, q = S.q, kd = R.kind;
    if(kd === "nest"){
      /* A, D, E on the small one; B, C on the big one; AD and DB as two parts of AB */
      const [a, d, e] = A, [, b, c] = B, cen = cenOf(B);
      [["A", a, B, 0], ["B", b, B, 1], ["C", c, B, 2]].forEach(([l, p, P, i]) => sp.push(vLab("nL" + l, P, i, l, { fs:u * .95 })));
      sp.push(Object.assign(txS("nLD", d[0] - u * .8, d[1] + u * .3, "D", { fs:u * .95, a:"end", pri:6 }), { alts:[{ x:d[0] - u * .8, y:d[1] - u * .5 }, { x:d[0] - u * .8, y:d[1] + u * 1.1 }, { x:d[0] - u * 1.5, y:d[1] + u * .3 }] }));
      sp.push(Object.assign(txS("nLE", e[0] + u * .8, e[1] + u * .3, "E", { fs:u * .95, a:"start", pri:6 }), { alts:[{ x:e[0] + u * .8, y:e[1] - u * .5 }, { x:e[0] + u * .8, y:e[1] + u * 1.1 }, { x:e[0] + u * 1.5, y:e[1] + u * .3 }] }));
      sp.push(sLab("nAD", a, d, cen, vs(q.ad), { fs:u * .9 })); sp.push(sLab("nDB", d, b, cen, vs(q.db), { fs:u * .9 }));
      const m = mid(d, e); sp.push(txS("nDE", m[0], m[1] - u * .45, vs(q.de), { fs:u * .9, pri:5 }));
      sp.push(sLab("nBC", b, c, cen, "x", { fs:u * .95, c:COL.unk, pri:6 }));
      chevS(sp, "nch1", mid(d, e), sub2(e, d), COL.muted, 1); chevS(sp, "nch2", mid(b, c), sub2(c, b), COL.muted, 1);
      /* the angle at A is shared; DE ∥ BC makes the angles at D and B equal (corresponding angles) */
      arcSp(sp, "nkA", a, d, e, { r:u * 1.3, c:COL.p[0], sw:2.2 });
      arcSp(sp, "nkD", d, a, e, { r:u * 1.05, c:COL.p[1], sw:2.2 }); arcSp(sp, "nkD2", d, a, e, { r:u * 1.35, c:COL.p[1], sw:2.2 });
      arcSp(sp, "nkB", b, a, c, { r:u * 1.05, c:COL.p[1], sw:2.2 }); arcSp(sp, "nkB2", b, a, c, { r:u * 1.35, c:COL.p[1], sw:2.2 });
    }
    if(kd === "cross"){
      const [a, b, c] = A, [e, d] = B;
      [["A", a], ["B", b], ["C", c], ["D", d], ["E", e]].forEach(([l, p]) => { const dd = norm(sub2(p, c)); const s = l === "C" ? [0, -1.4] : [dd[0] * 1.1, dd[1] * 1.1]; sp.push(txS("cL" + l, p[0] + s[0] * u, p[1] + s[1] * u + u * .36, l, { fs:u * .95, pri:6 })); });
      chevS(sp, "cch1", mid(a, b), sub2(b, a), COL.muted, 1); chevS(sp, "cch2", mid(e, d), sub2(d, e), COL.muted, 1);
      /* vertically opposite angles at C; AB ∥ DE makes the angles at A and E equal (alternate angles) */
      arcSp(sp, "ckC1", c, a, b, { r:u * 1.2, c:COL.p[0], sw:2.2 }); arcSp(sp, "ckC2", c, e, d, { r:u * 1.2, c:COL.p[0], sw:2.2 });
      arcSp(sp, "ckA", a, b, c, { r:u * 1.05, c:COL.p[1], sw:2.2 }); arcSp(sp, "ckA2", a, b, c, { r:u * 1.35, c:COL.p[1], sw:2.2 });
      arcSp(sp, "ckE", e, d, c, { r:u * 1.05, c:COL.p[1], sw:2.2 }); arcSp(sp, "ckE2", e, d, c, { r:u * 1.35, c:COL.p[1], sw:2.2 });
    }
  }
  /* a context's picture, drawn faintly behind the triangles while they are sketched */
  function ctxPic(sp, R, f, F, together){
    const u = G.u, q = S.q, kd = R.kind;
    if(kd === "shadow"){
      const g0 = F.P([-1.3, 0]), g1 = F.P([bbox(f.P2).x1 + 1, 0]);
      sp.push(lnS("gnd", g0, g1, "#78716c", { sw:3, z:0 }));
      const st = f.P1, tr = f.P2;
      sp.push(lnS("stick", F.P(st[0]), F.P(st[2]), "#92400e", { sw:6, z:1 }));
      sp.push(lnS("trunk", F.P(tr[0]), F.P(lerp2(tr[0], tr[2], .3)), "#78350f", { sw:8, z:0 }));
      const top = tr[2], Ht = q.H, wd = Ht * .2;
      [0, 1, 2].forEach(j => {
        const base = Ht * (.3 + .2 * j), tip = j === 2 ? Ht : Ht * (.62 + .19 * j), w = wd * (1 - .22 * j);
        sp.push(pgS("tier" + j, [[top[0] - w, base], [top[0] + w, base], [top[0], tip]].map(F.P), { fill:"rgba(101,163,13,.28)", c:"rgba(77,124,15,.55)", sw:1.4, z:0 }));
      });
      sp.push(lnS("sh1", F.P(st[0]), F.P(st[1]), "#57534e", { sw:5, z:1, o:.6 })); sp.push(lnS("sh2", F.P(tr[0]), F.P(tr[1]), "#57534e", { sw:5, z:1, o:.6 }));
      const sun = add2(F.P([-1.4, bbox(f.P2).y1]), [u * 1.2, u * 1.2]);
      sp.push(pgS("sun", ellipsePts(sun, u * 1.1, u * 1.1, 20), { fill:"#fcd34d", c:"#f59e0b", sw:1.5, z:0 }));
      sp.push(lnS("ry1", F.P(st[2]), F.P(st[1]), "#f59e0b", { sw:1.6, dash:"6 5", z:1 })); sp.push(lnS("ry2", F.P(tr[2]), F.P(tr[1]), "#f59e0b", { sw:1.6, dash:"6 5", z:1 }));
    }
    if(kd === "photo"){
      const PR_ = { w:q.w, h:q.h, pic:picture(q.w, q.h) };
      [[f.P1, q.w, q.h, "pp1"], [f.P2, q.W, q.H, "pp2"]].forEach(([P, W, H, key]) => { const x0 = P[0][0]; const sx = W / q.w, sy = H / q.h; PR_.pic.forEach(el => sp.push(pgS(key + el.k, el.pts.map(p => F.P([x0 + p[0] * sx, p[1] * sy])), { fill:el.fill, c:el.c, sw:1, z:0, o:.8 }))); });
    }
    if(kd === "ramp" && together){
      const T = f.P1; sp.push(lnS("rmp", F.P(T[0]), F.P(T[2]), "#78716c", { sw:7, z:0, o:.55 }));
      sp.push(lnS("sup", F.P(f.P2[1]), F.P(f.P2[2]), "#92400e", { sw:6, z:0, o:.7 }));
    }
  }
  function sc4circ(k, res){
    const R = S.R, u = G.u, sp = [];
    const rm = Math.max(R.r1, R.r2), gap = Math.abs(R.r2 - R.r1) + rm * .35;
    const c1 = [rm, rm], c2 = [rm + R.r1 + gap + R.r2, rm];
    const box = boxFor(Object.assign({ l:2, r:2, t:2.6, b:3.2 }, res));
    const F = fitTo([[0, 0], [c2[0] + R.r2, 2 * rm]], box);
    const C1 = ellipsePts(c1, R.r1, R.r1, 56).map(F.P), C2 = ellipsePts(c2, R.r2, R.r2, 56).map(F.P);
    const anyOn = atS(k, "any"), xOn = atS(k, "x");
    const isC = R.ask === "C";
    sp.push(pgS("c1", C1, { fill:COL.oF, c:anyOn && isC ? COL.p[1] : COL.ink, sw:anyOn && isC ? 3.6 : 2.4, z:1 }));
    sp.push(pgS("c2", C2, { fill:COL.kF, c:anyOn && isC ? COL.p[1] : COL.ink, sw:anyOn && isC ? 3.6 : 2.4, z:1 }));
    const P1 = F.P(c1), P2 = F.P(c2), e1 = F.P([c1[0] + R.r1, c1[1]]), e2 = F.P([c2[0] + R.r2, c2[1]]);
    sp.push(dotS("o1", P1, COL.ink, u * .22)); sp.push(dotS("o2", P2, COL.ink, u * .22));
    sp.push(lnS("r1", P1, e1, COL.p[0], { sw:2.8, z:2 })); sp.push(lnS("r2", P2, e2, COL.p[0], { sw:2.8, z:2 }));
    sp.push(ptxS("r1L", [mid(P1, e1)[0], mid(P1, e1)[1] - u * .6], `${vs(R.r1)} cm`, { fs:u * .9, c:COL.pD[0] }));
    sp.push(ptxS("r2L", [mid(P2, e2)[0], mid(P2, e2)[1] - u * .6], `${vs(R.r2)} cm`, { fs:u * .9, c:COL.pD[0] }));
    if(atS(k, "all")){
      /* the small circle enlarged from its own centre by k: a dashed copy as big as the other */
      const e = isS(k, "all") ? G.e : 1, rr = lerp(R.r1, R.r2, e);
      sp.push(Object.assign(pgS("grow", ellipsePts(c1, rr, rr, 56).map(F.P), { fill:"none", c:COL.kD, sw:2, dash:"7 6", z:2, o:isS(k, "all") ? 1 : .35 }), { own:isS(k, "all") }));
    }
    /* the given length and the one to find */
    const giv1 = R.giv === 1, cG = giv1 ? 1 : 2, cX = giv1 ? 2 : 1;
    const word = isC ? "circumference" : "diameter";
    const gv = `${word} ${vs(R.gv)} cm`, xv = xOn ? `${word} ${HIDE("v:ans", R.ansT)} cm` : `${word}: x`;
    const under = (P, r, key, h, c) => sp.push(txS(key, P[0], P[1] + rm * F.s + u * 1.6, h, { fs:u * .9, cls:"ui", c, pri:6 }));
    under(cG === 1 ? P1 : P2, cG === 1 ? R.r1 : R.r2, "gv", gv, COL.ink);
    under(cX === 1 ? P1 : P2, cX === 1 ? R.r1 : R.r2, "xv", xv, xOn ? COL.ans : COL.unk);
    if(anyOn && !isC){ const d1a = F.P([0, c1[1]]), d2a = F.P([c2[0] - R.r2, c2[1]]); sp.push(lnS("d1", d1a, e1, COL.p[1], { sw:3.2, z:2 })); sp.push(lnS("d2", d2a, e2, COL.p[1], { sw:3.2, z:2 })); }
    if(atS(k, "k")) arwLab(sp, "kArw", [e1[0] + u * .4, P1[1] - R.r1 * F.s - u * .6], [P2[0] - R.r2 * F.s * .7, P2[1] - R.r2 * F.s - u * .2], `× ${KT(R.k)}`, COL.kD, { fs:u });
    return sp;
  }

  /* ---------------- tab 5: scale drawings ---------------- */
  /* a ruler laid along p→q (model points in cm), on the side "side" (+1 left of p→q), "len" cm long */
  function rulerSp(sp, key, F, p, q, side, len, o){
    o = o || {};
    const u = G.u, op = o.o == null ? 1 : o.o, d = norm(sub2(q, p)), n = mul2([-d[1], d[0]], side), w = o.w || .75, off = o.off == null ? .18 : o.off;
    const a = add2(p, mul2(n, off)), cm = Math.ceil(len + .5);
    const strip = [a, add2(a, mul2(d, cm)), add2(add2(a, mul2(d, cm)), mul2(n, w)), add2(a, mul2(n, w))].map(F.P);
    sp.push({ t:"pg", k:key + "s", pts:strip.map(x => x.slice()), fill:"rgba(253,246,227,.96)", c:"#a8a29e", sw:1.4, o:op, z:3, own:o.own });
    for(let i = 0; i <= cm * 10; i++){
      const t = i / 10, L = i % 10 === 0 ? .32 : i % 5 === 0 ? .22 : .13, p1 = add2(a, mul2(d, t)), p2 = add2(p1, mul2(n, L));
      sp.push({ t:"ln", k:key + "t" + i, x1:F.P(p1)[0], y1:F.P(p1)[1], x2:F.P(p2)[0], y2:F.P(p2)[1], c:"#57534e", sw:i % 10 === 0 ? 1.4 : .9, o:op, z:3, own:o.own });
      if(i % 10 === 0){ const tp = F.P(add2(p1, mul2(n, w * .66))); sp.push({ t:"tx", k:key + "n" + i, x:tp[0], y:tp[1] + u * .26, h:String(i / 10), fs:u * .72, a:"middle", cls:"ui", c:"#44403c", o:op, z:4, own:o.own, pri:2, drop:true }); }
    }
    return a;
  }
  function planSp(sp, R, F, o){
    o = o || {};
    const u = G.u, P = R.plan;
    sp.push(gridS("pgrid", F, { x0:0, x1:P.w, y0:0, y1:P.h }, { c:"#e9eef5" }));
    P.items.forEach(it => {
      if(it.t === "rect"){ const pts = [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]].map(F.P); sp.push(pgS("pi" + it.k, pts, { fill:it.fill, c:it.c, sw:1.8, z:1 })); if(it.lab){ const c = cenOf(pts); sp.push(txS("pl" + it.k, c[0], c[1] + u * .25, it.lab, { fs:u * .72, cls:"ui", c:it.c, pri:1, drop:true })); } }
      if(it.t === "poly"){ const pts = it.pts.map(F.P); sp.push(pgS("pi" + it.k, pts, { fill:it.fill, c:it.c, sw:1.8, z:1 })); const c = cenOf(pts); sp.push(txS("pl" + it.k, c[0], c[1] + u * .25, it.lab, { fs:u * .72, cls:"ui", c:it.c, pri:1 })); }
      if(it.t === "dot"){ const c = F.P([it.x, it.y]); sp.push(dotS("pi" + it.k, c, "#166534", u * .3)); sp.push(Object.assign(txS("pl" + it.k, c[0] + u * .5, c[1] - u * .45, it.lab, { fs:u * .72, cls:"ui", a:"start", c:"#166534", pri:6 }), { alts:[{ x:c[0] - u * .5, y:c[1] - u * .45, a:"end" }, { x:c[0] + u * .5, y:c[1] + u * 1.05, a:"start" }, { x:c[0] - u * .5, y:c[1] + u * 1.05, a:"end" }] })); }
    });
    if(P.items.some(it => it.t === "dot")) P.edges.forEach(e => sp.push(lnS("tk" + e.k, F.P(e.a), F.P(e.b), "#a16207", { sw:1.8, dash:e.diag ? "2 5" : "6 4", z:1, o:e.diag ? .6 : .9 })));
    /* the scale and the scale bar (under the plan, or beside it) */
    if(o.scale !== false){
      const one = realText(R.n, P.u), x0 = o.side ? P.w + 1 : 0, y = o.side ? .3 : -1.25, segs = 3;
      for(let i = 0; i < segs; i++){ const a = F.P([x0 + i, y]), b = F.P([x0 + i + 1, y + .28]); sp.push(pgS("sb" + i, [a, [b[0], a[1]], b, [a[0], b[1]]], { fill:i % 2 ? "#fff" : "#334155", c:"#334155", sw:1.2, z:1 })); }
      const labs = [...Array(segs + 1)].map((_, i) => i ? vs(one.v * i) + (i === segs ? " " + one.u : "") : "0");
      /* the numbers in between only when there is room for them */
      const roomy = F.s > Math.max(...labs.slice(1, segs).map(t => txW(t, u * .66, "ui"))) / 2 + txW(labs[segs], u * .66, "ui") / 2 + u * .6;
      labs.forEach((t, i) => { if(!roomy && i > 0 && i < segs) return; const a = F.P([x0 + i, y - .32]); sp.push(txS("sbn" + i, a[0], a[1] + u * .5, t, { fs:u * .66, cls:"ui", c:COL.line, pri:3 })); });
      const t = o.side ? F.P([x0, y + 1.05]) : F.P([x0 + segs + .5, y + .05]);
      const t2 = o.side ? F.P([x0, y + 1.9]) : F.P([x0, y - 1.15]), t3 = o.side ? F.P([x0, y - .9]) : F.P([x0 + segs + .5, y + 1.0]);
      sp.push(Object.assign(txS("scl", t[0], t[1] + u * .2, `Scale ${ratioText(R.n)}`, { fs:u * .85, cls:"ui", a:"start", c:COL.ink, pri:5 }), { alts:[{ x:t2[0], y:t2[1] + u * .2 }, { x:t3[0], y:t3[1] + u * .2 }] }));
    }
  }
  function sc5(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    if(R.kind === "choose") return sc5choose(k, res);
    const P = R.plan, e = R.e;
    const box = boxFor(Object.assign({ l:1.6, r:1.6, t:1.8, b:1.4 }, res));
    /* the scale bar goes under the plan or beside it, whichever lets the plan be bigger */
    const below = [[-1.5, -2.7], [P.w + 1.5, P.h + 1.4]], beside = [[-1.5, -1.6], [P.w + 6.6, P.h + 1.4]];
    const sOf = b => Math.min(box.w / (b[1][0] - b[0][0]), box.h / (b[1][1] - b[0][1]));
    const side = R.kind !== "scale" && sOf(beside) > sOf(below) * 1.04;
    const F = fitTo(side ? beside : below, box);
    planSp(sp, R, F, { scale:R.kind !== "scale", side });
    const id = ST[k].id;
    const SB = side ? [P.w + 1, .3] : [0, -1.25];
    if(isS(k, "scale")){ const a = F.P(SB), b = F.P([SB[0] + 1, SB[1] + .28]); sp.push(pgS("sbHi", [a, [b[0], a[1]], b, [a[0], b[1]]], { fill:"none", c:COL.kD, sw:3.4, z:3 })); sp.push(txS("sbHiL", side ? a[0] : (a[0] + b[0]) / 2, side ? a[1] + u * 1.95 : b[1] - u * .5, `1 cm → ${realText(R.n, P.u).t}`, { fs:u * .85, cls:"ui", a:side ? "start" : "middle", c:COL.kD, pri:6 })); }
    /* the side being measured */
    /* in "measure anything", every side that can be measured is marked */
    if(atS(k, "any")) P.edges.forEach(e => { if(!S.meas || S.meas !== e.k) sp.push(lnS("can" + e.k, F.P(e.a), F.P(e.b), COL.unk, { sw:2.2, dash:"3 6", z:2, o:.55 })); });
    const meas = atS(k, "any") ? (S.meas ? P.edges.find(x => x.k === S.meas) : null) : e;
    const hiOn = R.kind === "drawn" ? atS(k, "draw") : atS(k, "measure") || R.kind === "scale";
    if(meas && (hiOn || atS(k, "any"))){
      const sd = meas.side || -1, grow = R.kind === "drawn" && isS(k, "draw") ? G.e : 1, b2 = lerp2(meas.a, meas.b, grow);
      sp.push(Object.assign(lnS("hiE", F.P(meas.a), F.P(b2), COL.unk, { sw:4.4, z:3 }), { own:isS(k, "draw") }));
      const L = r2(dist(meas.a, meas.b)), RW = .9, ROFF = .16;
      const rOn = R.kind === "drawn" ? atS(k, "check") : (atS(k, "measure") && !atS(k, "any")) || atS(k, "any");
      if(rOn && R.kind !== "scale"){
        const moving = isS(k, R.kind === "drawn" ? "check" : "measure"), slide = moving ? 1 - G.e : 0;
        rulerSp(sp, "rul", F, meas.a, meas.b, sd, L, { off:ROFF + slide * 2.5, own:moving, w:RW });
      }
      /* the side's normal on the screen, towards the ruler */
      const dm = norm(sub2(meas.b, meas.a)), nm = mul2([-dm[1], dm[0]], sd), lp = mid(F.P(meas.a), F.P(meas.b));
      const ns = norm(sub2(F.P(add2(meas.a, nm)), F.P(meas.a))), far = (ROFF + RW) * F.s + u * .95, near = u * .95;
      const at = (d, h, c, key) => {
        const a = Math.abs(ns[0]) > .5 ? (ns[0] * d > 0 ? "start" : "end") : "middle";
        const pos = t => { const m = lerp2(F.P(meas.a), F.P(meas.b), t); return { x:m[0] + ns[0] * d, y:m[1] + ns[1] * d + u * .34 }; };
        sp.push(Object.assign(txS(key, pos(.5).x, pos(.5).y, h, { fs:u * .95, a, c, pri:7 }), { alts:[pos(.3), pos(.7), pos(.15), pos(.85)] }));
      };
      const showL = R.kind === "drawn" ? atS(k, "draw") : true;
      if(showL) at(-near, `${vs(L)} cm`, COL.unk, "hiL");
      const realOn = R.kind === "real" ? atS(k, "units") : R.kind === "scale" || R.kind === "drawn";
      if(atS(k, "any") && S.meas) at(far, realText(L * R.n, P.u).t, COL.ans, "hiR");
      else if(realOn) at(rOn ? far : near, R.rt.t, R.kind === "real" ? COL.ans : COL.ink, "hiR");
    }
    G.lv = atS(k, "any") ? { F, kind:"t5any" } : null;
    return sp;
  }
  function sc5choose(k, res){
    const R = S.R, u = G.u, sp = [], pg = R.page, o = R.obj;
    const box = boxFor(Object.assign({ l:2.2, r:2.2, t:2.4, b:2.4 }, res));
    const pw = o.W * 100 / R.prev, ph = o.H * 100 / R.prev;
    const F = fitTo([[-.5, -.5], [Math.max(pg.w, pw) + .5, Math.max(pg.h, ph) + .5]], box);
    const page = [[0, 0], [pg.w, 0], [pg.w, pg.h], [0, pg.h]].map(F.P);
    sp.push(gridS("cgrid", F, { x0:0, x1:pg.w, y0:0, y1:pg.h }, { c:"#eef2f7" }));
    sp.push(pgS("page", page, { fill:"none", c:COL.line, sw:2.4, z:1 }));
    sp.push(txS("pageL", page[3][0] + u * .3, page[3][1] - u * .5, `the page: ${vs(pg.w)} cm by ${vs(pg.h)} cm`, { fs:u * .8, cls:"ui", a:"start", c:COL.muted, pri:3 }));
    const rect = (key, n2, c, fill) => { const w = o.W * 100 / n2, h = o.H * 100 / n2; const P = [[0, 0], [w, 0], [w, h], [0, h]].map(F.P); sp.push(pgS(key, P, { fill, c, sw:2.6, z:2 }));
      sp.push(Object.assign(txS(key + "L", P[1][0] - u * .4, P[1][1] - u * .55, `${ratioText(n2)}: ${vs(w)} cm by ${vs(h)} cm`, { fs:u * .8, cls:"ui", a:"end", c, pri:5 }), { alts:[{ x:P[1][0] - u * .4, y:P[1][1] - u * 1.6 }, { x:P[1][0] + u * .4, y:P[1][1] - u * .55, a:"start" }] })); };
    if(atS(k, "try1")) rect("t1", R.prev, COL.red, COL.redF);
    if(atS(k, "try2")) rect("t2", R.ans, COL.ans, COL.ansF);
    return sp;
  }

  /* ---------------- tab 6: areas and volumes ---------------- */
  /* an oblique view of unit cubes: x right, z up, y back */
  const OBL = [.46, .34];
  const obl = p => [p[0] + OBL[0] * p[1], p[2] + OBL[1] * p[1]];
  function cubeFaces(x, y, z){
    const v = (a, b, c) => obl([x + a, y + b, z + c]);
    return { front:[v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)], top:[v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)], right:[v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)] };
  }
  function cubesSp(sp, key, F, off, n, count, o){
    o = o || {};
    const list = [];
    for(let z = 0; z < n; z++) for(let y = n - 1; y >= 0; y--) for(let x = 0; x < n; x++) list.push([x, y, z]);
    /* fill bottom layer first, back to front, so the order of drawing is the order they arrive */
    const order = list.slice().sort((a, b) => a[2] - b[2] || b[1] - a[1] || a[0] - b[0]);
    order.forEach((c, i) => {
      const f = cubeFaces(c[0] + off[0], c[1], c[2]), op = i < count ? 1 : 0, P = p => F.P([p[0], p[1]]);
      sp.push(pgS(`${key}${c.join("")}f`, f.front.map(P), { fill:o.cf || "#99f6e4", c:"#0f766e", sw:1.1, o:op, z:1 }));
      sp.push(pgS(`${key}${c.join("")}t`, f.top.map(P), { fill:o.ct || "#ccfbf1", c:"#0f766e", sw:1.1, o:op, z:1 }));
      sp.push(pgS(`${key}${c.join("")}r`, f.right.map(P), { fill:o.cr || "#5eead4", c:"#0f766e", sw:1.1, o:op, z:1 }));
    });
  }
  /* one cube of edge s, drawn as a solid */
  function bigCube(sp, key, F, off, s, o){
    o = o || {};
    const v = (a, b, c) => F.P(obl([off[0] + a * s, b * s, c * s]));
    const fr = [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)], tp = [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)], rt = [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)];
    sp.push(pgS(key + "f", fr, { fill:o.cf || "#99f6e4", c:"#0f766e", sw:1.4, z:1 })); sp.push(pgS(key + "t", tp, { fill:o.ct || "#ccfbf1", c:"#0f766e", sw:1.4, z:1 })); sp.push(pgS(key + "r", rt, { fill:o.cr || "#5eead4", c:"#0f766e", sw:1.4, z:1 }));
  }
  function sc6(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id;
    if(atS(k, "kslide")) return sc6live(k, res);
    const area = R.kind === "areaF" || R.kind === "areaB";
    const k0 = area ? (R.kind === "areaB" ? 2 : R.k.v) : (R.kind === "volB" ? 2 : R.k.v);
    if(G.card) return sc6card(res);
    if(area){
      const triOn = atS(k, "tri"), ki = isInt(k0);
      const box = boxFor(Object.assign({ l:2.4, r:2.4, t:3, b:3 }, res));
      if(triOn){
        /* a triangle and an L-shape, each with its double of 4 copies */
        const T = [[0, 0], [2, 0], [.7, 1.6]];
        const big = T.map(p => mul2(p, 2));
        const gx = 3, sLx = gx + 5, Lx = sLx + 2;
        const F = fitTo([[0, 0], [Lx + 2, 3.2]], box);
        const placeT = (pts, x) => pts.map(p => F.P([p[0] + x, p[1]]));
        sp.push(pgS("ts", placeT(T, 0), { fill:COL.oF, c:COL.ink, sw:2.2, z:1 }));
        sp.push(pgS("tb", placeT(big, gx - .2), { fill:"none", c:COL.ink, sw:2.4, z:2 }));
        triTiles(2).forEach((t, i) => {
          const A0 = T[0], e1 = sub2(T[1], T[0]), e2 = sub2(T[2], T[0]);
          const pt = (a, b) => add2(A0, add2(mul2(e1, a), mul2(e2, b)));
          const [I, J] = t.o, pts = t.up ? [pt(I, J), pt(I + 1, J), pt(I, J + 1)] : [pt(I + 1, J), pt(I + 1, J + 1), pt(I, J + 1)];
          sp.push(pgS("tt" + i, placeT(pts, gx - .2), { fill:i % 2 ? COL.kF : "rgba(13,148,136,.26)", c:COL.kD, sw:1.2, z:1 }));
        });
        sp.push(pgS("ls", LTRO.map(p => F.P([p[0] * .5 + sLx, p[1] * .5])), { fill:COL.oF, c:COL.ink, sw:2.2, z:1 }));
        LTRO2.forEach((pts, i) => sp.push(pgS("lt" + i, pts.map(p => F.P([p[0] * .5 + Lx, p[1] * .5])), { fill:i % 2 ? COL.kF : "rgba(13,148,136,.26)", c:COL.kD, sw:1.2, z:1 })));
        sp.push(pgS("lb", LTRO.map(p => F.P([p[0] + Lx, p[1]])), { fill:"none", c:COL.ink, sw:2.4, z:2 }));
        sp.push(txS("t4", F.P([gx + 1.8, 0])[0], F.P([0, 0])[1] + u * 1.5, "4 copies", { fs:u * .85, cls:"ui", c:COL.kD }));
        sp.push(txS("l4", F.P([Lx + 1, 0])[0], F.P([0, 0])[1] + u * 1.5, "4 copies", { fs:u * .85, cls:"ui", c:COL.kD }));
        return sp;
      }
      const kk = k0, gap = 1.2;
      const F = fitTo([[0, 0], [1 + gap + kk, kk]], box);
      const sq = (x, y, s) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]].map(F.P);
      sp.push(pgS("s1", sq(0, 0, 1), { fill:COL.oF, c:COL.ink, sw:2.4, z:1 }));
      sp.push(pgS("s2", sq(1 + gap, 0, kk), { fill:"none", c:COL.ink, sw:2.6, z:2 }));
      sp.push(ptxS("s1L", F.P([.5, -.45]), "1", { fs:u * .9 }));
      sp.push(ptxS("s2L", F.P([1 + gap + kk / 2, -.45]), vs(kk), { fs:u * .9, c:COL.kD }));
      if(atS(k, "fill")){
        const e = isS(k, "fill") ? G.e : 1, n = Math.ceil(kk), cnt = ki ? kk * kk : 0;
        if(ki){
          for(let i = 0; i < cnt; i++){
            const x = i % kk, y = Math.floor(i / kk), t = clamp(e * cnt - i, 0, 1), from = [0, 0], to = [1 + gap + x, y], p = lerp2(from, to, ease(t));
            sp.push(Object.assign(pgS("tl" + i, sq(p[0], p[1], 1), { fill:(x + y) % 2 ? COL.kF : "rgba(13,148,136,.28)", c:COL.kD, sw:1.1, z:1, o:t > 0 ? 1 : 0 }), { own:isS(k, "fill") }));
          }
        } else {
          /* not a whole number: count the small grid squares (each a quarter of the unit) */
          const g2 = 2, sub = s => s * g2;
          for(let i = 0; i < sub(kk) * sub(kk); i++){ const x = i % sub(kk), y = Math.floor(i / sub(kk)); sp.push(pgS("hq" + i, sq(1 + gap + x / g2, y / g2, 1 / g2), { fill:"rgba(13,148,136,.18)", c:"rgba(15,118,110,.4)", sw:.8, z:1 })); }
          for(let i = 0; i < g2 * g2; i++){ const x = i % g2, y = Math.floor(i / g2); sp.push(pgS("uq" + i, sq(x / g2, y / g2, 1 / g2), { fill:"rgba(100,116,139,.18)", c:"rgba(51,65,85,.4)", sw:.8, z:1 })); }
        }
        sp.push(txS("cnt", F.P([1 + gap + kk / 2, kk])[0], F.P([0, kk])[1] - u * .8, ki ? `${kk * kk} small squares` : `area × ${vs(kk * kk)}`, { fs:u * .9, cls:"ui", c:COL.kD, pri:6 }));
      }
      return sp;
    }
    /* volumes */
    const kk = k0, gap = 1.4;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:3, b:3 }, res));
    const ext = obl([kk, kk, kk]);
    const F = fitTo([[0, 0], [1 + gap + kk + OBL[0] * kk, ext[1]]], box);
    cubesSp(sp, "u", F, [0, 0], 1, 1, { cf:"#cbd5e1", ct:"#e2e8f0", cr:"#94a3b8" });
    /* the big cube's outline */
    const v = (a, b, c) => F.P(obl([1 + gap + a, b, c]));
    const ed = [[[0, 0, 0], [kk, 0, 0]], [[kk, 0, 0], [kk, 0, kk]], [[kk, 0, kk], [0, 0, kk]], [[0, 0, kk], [0, 0, 0]], [[0, 0, kk], [0, kk, kk]], [[kk, 0, kk], [kk, kk, kk]], [[kk, 0, 0], [kk, kk, 0]], [[0, kk, kk], [kk, kk, kk]], [[kk, kk, kk], [kk, kk, 0]]];
    ed.forEach((sg, i) => { const a = v(...sg[0]), b = v(...sg[1]); sp.push(lnS("be" + i, [a[0], a[1]], [b[0], b[1]], COL.ink, { sw:2.2, z:3, dash:atS(k, "fill") ? null : "6 5" })); });
    if(atS(k, "fill") && isInt(kk)){
      const e = isS(k, "fill") ? G.e : 1, cnt = Math.round(e * kk ** 3);
      cubesSp(sp, "b", F, [1 + gap, 0], kk, cnt, {});
      const tp = F.P(obl([1 + gap + kk / 2, kk, kk]));
      sp.push(txS("cnt", tp[0], tp[1] - u * .8, `${cnt} small cubes`, { fs:u * .9, cls:"ui", c:COL.kD, pri:6 }));
    }
    sp.push(ptxS("u1L", F.P([.5, -.45]), "1", { fs:u * .9 }));
    sp.push(ptxS("u2L", F.P([1 + gap + kk / 2, -.45]), vs(kk), { fs:u * .9, c:COL.kD }));
    return sp;
  }
  /* the question's own figures, for the question card */
  function sc6card(res){
    const R = S.R, u = G.u, sp = [];
    const box = boxFor(Object.assign({ l:1.4, r:1.4, t:1.8, b:2.2 }, res));
    const kv = R.k.v, area = R.kind === "areaF" || R.kind === "areaB";
    if(area){
      const T = [[0, 0], [2, 0], [.8, 1.5]], A2 = T.map(p => mul2(p, kv)), [a, b] = rowOf([T, A2], 1);
      const F = fitTo(a.concat(b), box);
      sp.push(pgS("c1", a.map(F.P), { fill:COL.oF, c:COL.ink, sw:2.2 })); sp.push(pgS("c2", b.map(F.P), { fill:COL.kF, c:COL.ink, sw:2.2 }));
      const l1 = R.kind === "areaF" ? `${vs(R.A1)} cm²` : `${vs(R.A1)} cm²`, l2 = R.kind === "areaF" ? "?" : `${vs(R.A2)} cm²`;
      sp.push(ptxS("c1L", F.P(cenOf(a)), l1, { fs:u * .9 })); sp.push(ptxS("c2L", F.P(cenOf(b)), l2, { fs:u, c:R.kind === "areaF" ? COL.unk : COL.ink }));
      return sp;
    }
    const F = fitTo([[0, 0], [1 + 1.2 + kv + OBL[0] * kv, kv * (1 + OBL[1])]], box);
    bigCube(sp, "q1", F, [0, 0], 1, { cf:"#cbd5e1", ct:"#e2e8f0", cr:"#94a3b8" });
    bigCube(sp, "q2", F, [2.2, 0], kv, {});
    const v1 = R.kind === "volF" ? `${vs(R.V1)} cm³` : `${vs(R.V1)} cm³`, v2 = R.kind === "volF" ? "?" : `${vs(R.V2)} cm³`;
    sp.push(ptxS("v1L", F.P([.5, -.5]), v1, { fs:u * .9 })); sp.push(ptxS("v2L", F.P([2.2 + kv / 2, -.5]), v2, { fs:u, c:R.kind === "volF" ? COL.unk : COL.ink }));
    return sp;
  }
  function sc6live(k, res){
    const u = G.u, sp = [];
    if(!S.live || S.live.tab !== 6) S.live = { tab:6, k:2 };
    const kk = S.live.k, gap = 1.6, KM = 4;
    const box = boxFor(Object.assign({ l:2.2, r:2.2, t:2.6, b:3 }, res));
    const ext = obl([KM, KM, KM]);
    const F = fitTo([[0, 0], [1 + gap + KM + gap + 1 + KM + OBL[0] * KM, Math.max(KM, ext[1])]], box);
    const sq = (x, y, s) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s]].map(F.P);
    sp.push(pgS("s1", sq(0, 0, 1), { fill:COL.oF, c:COL.ink, sw:2.2, z:1 }));
    for(let i = 0; i < kk * kk; i++){ const x = i % kk, y = Math.floor(i / kk); sp.push(pgS("lq" + i, sq(1 + gap + x, y, 1), { fill:(x + y) % 2 ? COL.kF : "rgba(13,148,136,.28)", c:COL.kD, sw:1.1, z:1 })); }
    const cx = 1 + gap + KM + gap;
    cubesSp(sp, "lu", F, [cx, 0], 1, 1, { cf:"#cbd5e1", ct:"#e2e8f0", cr:"#94a3b8" });
    cubesSp(sp, "lc", F, [cx + 1.6, 0], kk, kk ** 3, {});
    sp.push(txS("lA", F.P([1 + gap + kk / 2, 0])[0], F.P([0, 0])[1] + u * 1.5, `${kk * kk} squares`, { fs:u * .9, cls:"ui", c:COL.kD, pri:6 }));
    sp.push(txS("lV", F.P([cx + 1.6 + kk / 2, 0])[0], F.P([0, 0])[1] + u * 1.5, `${kk ** 3} cubes`, { fs:u * .9, cls:"ui", c:COL.kD, pri:6 }));
    return sp;
  }

  /* ---------------- the question card's picture: the first step's board, drawn small ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q;
    const W = 440, H = q.tab === 1 ? 210 : q.tab === 5 ? 250 : 220;
    Object.assign(G, { W, H, u:12.5, wide:false, card:true, e:1 });
    const k = q.tab === 1 ? IDX.copies : 1;
    let out = "";
    try {
      const sp = sceneAt(Math.min(k, lastStep())), L = [[], [], [], [], []];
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
    const f = [null, sc1, sc2, sc3, sc4, sc5, sc6][q.tab];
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
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator"}</div>` +
      `<div style="font-size:1.25em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.15em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press them on the calculator</button></div></div>`;
  }
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${(G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  /* the ratio table of tab 4: the first figure's sides above, the second's below, × k down */
  function ratioTable(R, done){
    const kt = KT(R.k), x = done ? `<b class="cG">${HIDE("v:ans", R.ansT)}</b>` : `<b class="cUnk">x</b>`;
    const c1 = [vs(R.p1), R.unkIn === 1 ? x : vs(R.known)], c2 = [vs(R.p2), R.unkIn === 2 ? x : vs(R.known)];
    return `<table class="rtab"><tr><th></th><th class="c1">pair</th><th class="c2">find</th><th></th></tr>` +
      `<tr><td class="rh">first</td><td>${c1[0]}</td><td>${c1[1]}</td><td class="ar" rowspan="2"><span class="down">× ${kt}</span><span class="up">÷ ${kt}</span></td></tr>` +
      `<tr><td class="rh">second</td><td>${c2[0]}</td><td>${c2[1]}</td></tr></table>`;
  }
  /* a double number line for a scale: the plan above, real life below */
  function dnlSVG(n, L){
    const W = 300, H = 104, x0 = 62, x1 = W - 22, top = 34, bot = 74, maxV = Math.max(L, 1) * 1.12;
    const X = v => x0 + (x1 - x0) * v / maxV, f = v => v.toFixed(1);
    let h = `<svg class="dnl" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    h += `<text x="4" y="${top + 4}" font-size="12" fill="#64748b" class="u">plan</text><text x="4" y="${top + 17}" font-size="10" fill="#94a3b8" class="u">(cm)</text>`;
    h += `<text x="4" y="${bot + 4}" font-size="12" fill="#64748b" class="u">real</text><text x="4" y="${bot + 17}" font-size="10" fill="#94a3b8" class="u">(cm)</text>`;
    h += `<line x1="${x0}" y1="${top}" x2="${x1}" y2="${top}" stroke="#334155" stroke-width="1.6"/><line x1="${x0}" y1="${bot}" x2="${x1}" y2="${bot}" stroke="#334155" stroke-width="1.6"/>`;
    [[0, "0", "0"], [1, "1", vs(n)], [L, vs(L), vs(L * n)]].forEach(([v, a, b], i) => {
      if(i === 2 && Math.abs(L - 1) < 1e-9) return;
      const x = X(v), c = i === 2 ? "#db2777" : "#334155";
      h += `<line x1="${f(x)}" y1="${top - 6}" x2="${f(x)}" y2="${top + 6}" stroke="${c}" stroke-width="1.8"/><line x1="${f(x)}" y1="${bot - 6}" x2="${f(x)}" y2="${bot + 6}" stroke="${c}" stroke-width="1.8"/>`;
      h += `<text x="${f(x)}" y="${top - 11}" text-anchor="middle" font-size="15" fill="${c}">${a}</text><text x="${f(x)}" y="${bot + 24}" text-anchor="middle" font-size="15" fill="${c}">${b}</text>`;
    });
    if(L > 1.6) h += `<path d="M${f(X(1) + 6)} ${(top + bot) / 2}H${f(X(L) - 6)}" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    h += `<text x="${f(X(Math.max(L, 1)) + 10)}" y="${(top + bot) / 2 + 4}" font-size="12" fill="#0f766e" class="u">× ${vs(n)}</text>`;
    return h + `</svg>`;
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id || G.card) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    if(q.tab === 1){
      if(id === "pick") top("pick", `<div class="ovRow"><span class="ovAsk">The same shape as the photo:</span>${R.copies.map(c => chip("vote", c.L, `copy ${c.L}`, S.vote === c.L ? " pick" : "")).join("")}</div>`);
      if(id === "drag"){
        if(!S.live || S.live.tab !== 1) S.live = { tab:1, W:R.copies[R.right].W, H:R.copies[R.right].H };
        const L = S.live, a = L.W / R.w, b = L.H / R.h, ok = Math.abs(a - b) < 1e-9;
        side("drag", cardWrap(`<div class="ovNote">Your copy: ${vs(L.W)} cm by ${vs(L.H)} cm</div>` +
          `<div class="ovBig" style="font-size:1.05em;margin-top:.2em">wide: ${vs(L.W)} ÷ ${vs(R.w)} = ${mulText(R.w, L.W).replace("≈ ", "≈ ")}</div><div class="ovBig" style="font-size:1.05em">tall: ${vs(L.H)} ÷ ${vs(R.h)} = ${mulText(R.h, L.H)}</div>` +
          `<div class="verdict ${ok ? "eq" : "ne"}">${ok ? `Similar: k = ${vs(a)} both ways` : "Not similar: the two multipliers are different"}</div>`), G.u * 8);
      }
      if(id === "fams"){
        if(!S.fam) newFam("sq");
        const Fm = S.fam, f = FAMI[Fm.id];
        let h = `<div class="ovNote">Choose a family of shapes</div><div class="famPick">${FAMS.map(x => chip("fam", x.id, cap(x.name), x.id === Fm.id ? " on" : "")).join("")}</div>`;
        h += `<div class="ovBig" style="font-size:1.08em;margin-top:.55em">Are all ${f.name} similar?</div><div class="ovRow" style="justify-content:flex-start;margin-top:.35em">`;
        if(!Fm.done){
          h += chip("famv", "yes", "Always", Fm.vote === "yes" ? " pick" : "") + chip("famv", "no", "Not always", Fm.vote === "no" ? " pick" : "");
          h += `</div><div style="margin-top:.5em"><button type="button" class="ovChip go" data-act="famchk"${Fm.vote ? "" : " disabled"}>Check</button> <button type="button" class="ovChip" data-act="famnext">Another pair</button></div>`;
        } else {
          const ok = (Fm.vote === "yes") === f.always;
          h += `</div><div class="verdict ${ok ? "eq" : "ne"}">${ok ? "Right: " : "Not quite: "}${f.always ? `all ${f.name} are similar.` : `not all ${f.name} are similar.`}</div>`;
          h += `<div class="ovNote" style="margin-top:.3em;line-height:1.4">${famWhy(Fm)}</div>`;
          h += `<div style="margin-top:.5em"><button type="button" class="ovChip go" data-act="famnext">Another pair &#9656;</button></div>`;
        }
        if(Fm.tries) h += `<div class="ovNote" style="margin-top:.4em">Score: ${Fm.score} of ${Fm.tries}</div>`;
        side("fams", cardWrap(h, G.wide ? .86 : 1.05), G.u * 15);
      }
    }
    if(q.tab === 2){
      if(id === "kslide" || id === "moveO"){
        const L = S.live || { k:R.k.v }, kv = L.k;
        const rows = R.L.slice(0, Math.min(R.n, 4)).map((l, i) => `<tr><td>${l}${R.L[(i + 1) % R.n]} = ${vs(R.sides[i])}</td><td>${l}′${R.L[(i + 1) % R.n]}′ = ${fx(R.sides[i] * kv, isInt(R.sides[i] * kv * 100) ? (isInt(R.sides[i] * kv) ? 0 : isInt(R.sides[i] * kv * 10) ? 1 : 2) : 2)}</td></tr>`).join("");
        const pos = v => (100 * (v * 4 - 1) / 15).toFixed(1) + "%";
        side("ks", cardWrap(`<div class="ovNote">Scale factor</div><div data-dyn><div class="ovBig" style="font-size:1.35em"><span class="cK">k = ${vs(kv)}</span></div></div>` +
          `<input class="ovRange" type="range" min="1" max="16" value="${Math.round(kv * 4)}" data-act="k2" aria-label="The scale factor">` +
          `<div class="ovLabs pos">${[[.25, "¼"], [1, "1"], [2, "2"], [3, "3"], [4, "4"]].map(([v, t]) => `<span style="left:${pos(v)}">${t}</span>`).join("")}</div>` +
          `<div data-dyn><table class="rt" style="margin-top:.4em">${rows}</table>` +
          `<div class="ovNote" style="margin-top:.4em">${kv > 1 ? "Bigger: an enlargement" : kv < 1 ? "Smaller: a reduction" : "k = 1: the same size"}. The angles stay the same.</div></div>` +
          (id === "moveO" ? `<div class="ovNote" style="margin-top:.3em">Drag O anywhere. Shift and ↑ ↓ move it up and down.</div>` : "")), G.u * 11);
      }
      if(id === "turn"){
        if(!S.turn || S.turn.tab !== 2) newTurn2();
        const T = S.turn, nx = T.picks.length;
        let h = `<div class="ovRow"><span class="ovAsk">k = ${KT(T.k)}.</span>`;
        if(!T.done){
          h += nx < T.L.length ? `<span class="ovNote">Click where ${T.L[nx]}′ goes</span>` : `<span class="ovNote">All placed</span>`;
          h += `<button type="button" class="ovChip" data-act="t2clr"${nx ? "" : " disabled"}>Clear</button><button type="button" class="ovChip go" data-act="t2chk"${nx === T.L.length ? "" : " disabled"}>Check</button>`;
        } else {
          const all = T.ok.every(Boolean);
          h += `<span class="ovNote ${all ? "good" : "bad"}">${all ? "Every corner is right." : `${T.ok.filter(Boolean).length} of ${T.L.length} right: the dashed figure shows where they go.`}</span><button type="button" class="ovChip go" data-act="t2new">Another one &#9656;</button>`;
        }
        if(T.tries) h += `<span class="ovNote">Score: ${T.score} of ${T.tries}</span>`;
        top("t2", h + `</div>`);
      }
    }
    if(q.tab === 3){
      if(id === "pick"){ const v = S.vote; top("pick", `<div class="ovRow"><span class="ovAsk">${R.L[0]} matches</span>${R.Lset.map(l => chip("vote", l, l, v === l ? " pick" : "")).join("")}</div>`); }
      if(id === "name" || id === "msides" || id === "mangs"){
        const tri = R.n === 3 ? "△" : "";
        top("name", `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.55).toFixed(0)}px">${tri}${R.L.map((l, i) => PCOL(i, PT(l))).join("")} <span class="op">~</span> ${tri}${R.lab.map((l, i) => PCOL(i, PT(l))).join("")}</span></div>`);
      }
      if(id === "ratio"){
        const n = R.n, fr = R.L.map((l, i) => FR(PT(R.lab[i] + R.lab[(i + 1) % n]), PT(l + R.L[(i + 1) % n]))).join(`<span class="op">=</span>`);
        top("ratio", `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * 1.25).toFixed(0)}px">${fr}<span class="op">=</span>${R.clue === "side" ? KF(R.k) : KV}</span></div>`);
      }
      if(id === "turnL"){
        if(!S.turn || S.turn.tab !== 3) newTurn3();
        const T = S.turn, Rt = T.R, n = Rt.n, tri = n === 3 ? "△" : "";
        const slots = [...Array(n)].map((_, i) => { const l = T.picks[i]; const c = T.done ? (l === Rt.lab[i] ? " okS" : " noS") : ""; return `<span class="slot${c}">${l || "&nbsp;"}</span>`; }).join("");
        let h = `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * 1.3).toFixed(0)}px">${tri}${Rt.L.join("")} <span class="op">~</span> ${tri}${slots}</span>`;
        if(!T.done) h += `<button type="button" class="ovChip" data-act="t3clr"${T.picks.length ? "" : " disabled"}>Clear</button><button type="button" class="ovChip go" data-act="t3chk"${T.picks.length === n ? "" : " disabled"}>Check</button>`;
        else h += `<span class="ovNote ${T.ok ? "good" : "bad"}">${T.ok ? "Right, in matching order." : `Not quite: ${tri}${Rt.L.join("")} ~ ${tri}${Rt.stmt}`}</span><button type="button" class="ovChip go" data-act="t3new">Another one &#9656;</button>`;
        if(T.tries) h += `<span class="ovNote">Score: ${T.score} of ${T.tries}</span>`;
        top("t3", h + `</div>`);
      }
    }
    if(q.tab === 4){
      if(id === "pick"){
        const v = S.vote, ok = (R.unkIn === 2) === (R.k.v > 1) ? "more" : "less";
        const st = key => v == null ? "" : key === v ? (key === ok ? " ok" : " no") : key === ok ? " ok" : "";
        top("pick", `<div class="ovRow"><span class="ovAsk">x is</span>${chip("vote", "more", `more than ${vs(R.known)}`, st("more"))}${chip("vote", "less", `less than ${vs(R.known)}`, st("less"))}</div>`);
      }
      if(R.kind !== "circ" && atS(k, "table")) side("tbl", cardWrap(`<div class="ovNote">The ratio table</div>${ratioTable(R, atS(k, "x"))}`), G.u * 6.5);
      if(id === "mis"){
        const m = R.mis;
        const op = m.wrong > R.known ? "+" : "−";
        side("mis", cardWrap(m.kind === "part" ? `<div class="ovNote bad">Using DB instead of AB</div><div class="ovBig" style="font-size:1.05em;margin:.2em 0">${KV} = ${vs(S.q.db)} ÷ ${vs(S.q.ad)} = ${KT(m.wrongK)} <span class="no">wrong</span></div><div class="ovNote">That says the big triangle is smaller than the small one. The big triangle's side is the whole of AB.</div>`
          : `<div class="ovNote bad">${op === "+" ? "Adding" : "Taking away"} instead of multiplying</div><div class="ovBig" style="font-size:1.05em;margin:.2em 0">${XV} = ${vs(R.known)} ${op} ${vs(Math.abs(m.d))} = ${vs(m.wrong)} <span class="no">wrong</span></div><div class="ovNote">${m.wrong <= 0 ? "A length can't be 0 or less. " : ""}Adding or taking away the same amount changes the shape. In similar figures every side is multiplied by k.</div>`), G.u * 8);
      }
    }
    if(q.tab === 5 && R.kind !== "choose"){
      if((R.kind === "real" && (id === "scale" || id === "times")) || (R.kind === "drawn" && (id === "scale" || id === "divide"))){
        const L = id === "scale" ? 1 : R.L;
        side("dnl", cardWrap(`<div class="ovNote">${id === "scale" ? `${ratioText(R.n)}: 1 cm on the plan is ${vs(R.n)} cm in real life` : R.kind === "real" ? `${vs(R.L)} cm on the plan` : `${vs(R.cm)} cm in real life`}</div>${dnlSVG(R.n, L)}`), G.u * 7.5);
      }
      if(id === "any"){ const e = S.meas ? R.plan.edges.find(x => x.k === S.meas) : null; top("any", `<div class="ovRow"><span class="ovAsk">${e ? cap(e.name) : "Click a side on the plan"}</span>${e ? `<span class="ovNote">${vs(r2(dist(e.a, e.b)))} cm × ${vs(R.n)} = ${realText(r2(dist(e.a, e.b)) * R.n, R.plan.u).t}</span>` : ""}</div>`); }
    }
    if(q.tab === 6){
      const area = R.kind === "areaF" || R.kind === "areaB", k0 = area ? (R.kind === "areaB" ? 2 : R.k.v) : (R.kind === "volB" ? 2 : R.k.v);
      if(id === "pick"){
        const v = S.vote, base = area ? [k0, 2 * k0, k0 * k0] : [k0 * k0, 3 * k0, k0 ** 3], opts = [...new Set(base)];
        if(opts.length < 3) opts.push(area ? k0 ** 3 : k0);
        opts.sort((a, b) => a - b);
        const ok = String(area ? k0 * k0 : k0 ** 3);
        const st = key => v == null ? "" : key === v ? (key === ok ? " ok" : " no") : key === ok ? " ok" : "";
        top("pick", `<div class="ovRow"><span class="ovAsk">${area ? "Small squares" : "Small cubes"}:</span>${[...new Set(opts)].map(o => chip("vote", String(o), String(o), st(String(o)))).join("")}</div>`);
      }
      if(id === "rule") side("rule", cardWrap(`<table class="rt kt"><tr><th>k</th><th>lengths</th><th>areas</th>${area ? "" : "<th>volumes</th>"}</tr>${[1, 2, 3, 4].map(m => `<tr><td>${m}</td><td>× ${m}</td><td>× ${m * m}</td>${area ? "" : `<td>× ${m ** 3}</td>`}</tr>`).join("")}</table>`), G.u * 8);
      if(id === "kslide"){
        const L = S.live || { k:2 }, kk = L.k;
        side("k6", cardWrap(`<div class="ovNote">Scale factor</div><div data-dyn><div class="ovBig" style="font-size:1.35em"><span class="cK">k = ${kk}</span></div></div>` +
          `<input class="ovRange" type="range" min="1" max="4" value="${kk}" data-act="k6" aria-label="The scale factor">` +
          `<div class="ovLabs"><span>1</span><span>2</span><span>3</span><span>4</span></div>` +
          `<div data-dyn><table class="rt" style="margin-top:.4em"><tr><td class="rh">lengths</td><td>× ${kk}</td></tr><tr><td class="rh">area</td><td>× ${kk}² = ${kk * kk}</td></tr><tr><td class="rh">volume</td><td>× ${kk}³ = ${kk ** 3}</td></tr></table></div>`), G.u * 9);
      }
    }
    if(q.tab === 6 && R.kind === "volB" && id === "ratio"){ const keys = ["shift", "sqrt", ...numKeys(R.V2), "div", ...numKeys(R.V1), "eq"]; side("calc6", calcCard(keys, HIDE("v:cres", calcShow(R.b / R.a)), "On the calculator: the cube root"), G.u * 8); }
    return out;
  }
  /* why a family is, or isn't, always similar */
  function famWhy(Fm){
    const pr = Fm.pair, f = FAMI[Fm.id], a = pr.A.d, b = pr.B.d;
    if(Fm.id === "sq") return `Every angle is 90° and the sides are all equal, so only the size can change: k = ${vs(b.s)} ÷ ${vs(a.s)} here.`;
    if(Fm.id === "circ") return `A circle has no corners: an enlargement from its centre turns one circle into any other. k = ${vs(b.r)} ÷ ${vs(a.r)} here.`;
    if(Fm.id === "eq") return `Every angle is 60° and the sides are all equal, so only the size can change: k = ${vs(b.s)} ÷ ${vs(a.s)} here.`;
    if(Fm.id === "hex") return `Every angle is 120° and the sides are all equal, so only the size can change: k = ${vs(b.s)} ÷ ${vs(a.s)} here.`;
    if(Fm.id === "rti") return `The angles are always 90°, 45° and 45°, so only the size can change: k = ${vs(b.s)} ÷ ${vs(a.s)} here.`;
    if(Fm.id === "rect") return `The angles are all 90°, but the sides can change by different amounts: ${vs(b.w)} ÷ ${vs(a.w)} = ${mulText(a.w, b.w)}, but ${vs(b.h)} ÷ ${vs(a.h)} = ${mulText(a.h, b.h)}.`;
    if(Fm.id === "rhom") return `The sides are all equal, but the angles can change: ${a.a}° in one and ${b.a}° in the other.`;
    if(Fm.id === "iso") return `Two sides are equal, but the angles can change: a tall thin one isn't the same shape as a short wide one.`;
    return `There's always a right angle, but the other two angles can change.`;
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
      if(o.place === KIND_TOP) style = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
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
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX4(){ return CTX4; },
      get CTXN(){ return CTXN; },
      get CTX_U(){ return CTX_U; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DIRW(){ return DIRW; },
      get FAMI(){ return FAMI; },
      get FAMS(){ return FAMS; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRT(){ return FRT; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get K4(){ return K4; },
      get KEYCAP(){ return KEYCAP; },
      get KF(){ return KF; },
      get KIND1(){ return KIND1; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KSETS(){ return KSETS; },
      get KT(){ return KT; },
      get KV(){ return KV; },
      get LAT(){ return LAT; },
      get LATI(){ return LATI; },
      get LETTERS3(){ return LETTERS3; },
      get LETTERS4(){ return LETTERS4; },
      get LTRO(){ return LTRO; },
      get LTRO2(){ return LTRO2; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OBL(){ return OBL; },
      get ORIG(){ return ORIG; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PCOL(){ return PCOL; },
      get PLANS(){ return PLANS; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get RAT(){ return RAT; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get U(){ return U; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angMk(){ return angMk; },
      get anglesOf(){ return anglesOf; },
      get arcSp(){ return arcSp; },
      get areaOf(){ return areaOf; },
      get arwLab(){ return arwLab; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bbox(){ return bbox; },
      get bigCube(){ return bigCube; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get buildSteps4(){ return buildSteps4; },
      get buildSteps5(){ return buildSteps5; },
      get buildSteps6(){ return buildSteps6; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get clash(){ return clash; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get ctxPic(){ return ctxPic; },
      get ctxQ(){ return ctxQ; },
      get cubeFaces(){ return cubeFaces; },
      get cubesSp(){ return cubesSp; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get derive4(){ return derive4; },
      get dihedral(){ return dihedral; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get dnlSVG(){ return dnlSVG; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get ellipsePts(){ return ellipsePts; },
      get enlarge(){ return enlarge; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get famPair(){ return famPair; },
      get famShape(){ return famShape; },
      get famWhy(){ return famWhy; },
      get figs3(){ return figs3; },
      get figs4(){ return figs4; },
      get findMatch(){ return findMatch; },
      get fitTo(){ return fitTo; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get gridBox(){ return gridBox; },
      get gridS(){ return gridS; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get inPoly(){ return inPoly; },
      get inSideLab(){ return inSideLab; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get k4For(){ return k4For; },
      get kText(){ return kText; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lab4(){ return lab4; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get latShape(){ return latShape; },
      get layout3(){ return layout3; },
      get layoutBoard(){ return layoutBoard; },
      get lenText(){ return lenText; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liveFit(){ return liveFit; },
      get lnS(){ return lnS; },
      get makeQ(){ return makeQ; },
      get makeQ1(){ return makeQ1; },
      get makeQ2(){ return makeQ2; },
      get makeQ3(){ return makeQ3; },
      get makeQ4(){ return makeQ4; },
      get makeQ5(){ return makeQ5; },
      get makeQ6(){ return makeQ6; },
      get maps(){ return maps; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get mulText(){ return mulText; },
      get newFam(){ return newFam; },
      get newTurn2(){ return newTurn2; },
      get newTurn3(){ return newTurn3; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get obl(){ return obl; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get orient(){ return orient; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get pgS(){ return pgS; },
      get photoSp(){ return photoSp; },
      get pick(){ return pick; },
      get picture(){ return picture; },
      get placeOnGrid(){ return placeOnGrid; },
      get plain(){ return plain; },
      get planSp(){ return planSp; },
      get pointIn(){ return pointIn; },
      get poseOf(){ return poseOf; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get quadFromAngles(){ return quadFromAngles; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get randOri(){ return randOri; },
      get ratioTable(){ return ratioTable; },
      get ratioText(){ return ratioText; },
      get realText(){ return realText; },
      get reduceMotion(){ return reduceMotion; },
      get regPoly(){ return regPoly; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get rowOf(){ return rowOf; },
      get rulerSp(){ return rulerSp; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc1fam(){ return sc1fam; },
      get sc2(){ return sc2; },
      get sc2turn(){ return sc2turn; },
      get sc3(){ return sc3; },
      get sc3turn(){ return sc3turn; },
      get sc4(){ return sc4; },
      get sc4circ(){ return sc4circ; },
      get sc5(){ return sc5; },
      get sc5choose(){ return sc5choose; },
      get sc6(){ return sc6; },
      get sc6card(){ return sc6card; },
      get sc6live(){ return sc6live; },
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
      get stepsText(){ return stepsText; },
      get sub2(){ return sub2; },
      get termin(){ return termin; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get togetherLabs(){ return togetherLabs; },
      get triFromAngles(){ return triFromAngles; },
      get triFromSides(){ return triFromSides; },
      get triSp(){ return triSp; },
      get triTiles(){ return triTiles; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get vLab(){ return vLab; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);
ENG.awr = (function(HOOK){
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
     MATHS FOR THIS TOOL (DOM-free): polygons with whole-number angles, walking round them,
     regular polygons, and the Reason it out figures with their chains of reasoning.
     A quiz or worksheet can cut this section (it uses only the geometry core above).
     ===================================================================== */
  const PNAME = { 3:"triangle", 4:"quadrilateral", 5:"pentagon", 6:"hexagon", 7:"heptagon", 8:"octagon", 9:"nonagon", 10:"decagon", 12:"dodecagon" };
  const polyName = n => PNAME[n] || `${n}-sided polygon`;
  const aPoly = n => (/^[aeiou]/.test(polyName(n)) || n === 11 || n === 18 ? "an " : "a ") + polyName(n);
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const angSum = n => (n - 2) * 180;
  const dirV = a => [cosD(a), sinD(a)];
  const hdg = v => Math.atan2(v[1], v[0]) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const bb2 = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; };
  /* round each value to a whole number so that the whole numbers still add to the total (largest remainders) */
  function roundTo(vals, total){
    const fl = vals.map(v => Math.floor(v + 1e-9));
    let rem = Math.round(total - fl.reduce((s, v) => s + v, 0));
    const ord = vals.map((v, i) => [v - Math.floor(v + 1e-9), i]).sort((a, b) => b[0] - a[0]);
    for(let j = 0; rem > 0 && j < ord.length; j++, rem--) fl[ord[j][1]]++;
    for(let j = ord.length - 1; rem < 0 && j >= 0; j--, rem++) fl[ord[j][1]]--;
    return fl;
  }
  /* the angles of a convex polygon (corners anticlockwise), as shown: whole degrees, the exterior angles
     adding to exactly 360° and each interior angle = 180° − its exterior angle (so they add to (n − 2) × 180°) */
  function shownAngles(P){
    const ext = roundTo(anglesOf(P).map(a => 180 - a), 360);
    return { ext, int:ext.map(e => 180 - e) };
  }
  /* is the polygon (anticlockwise) convex, with no corner too sharp or too flat and no side too short? */
  function convexOK(P, o){
    o = o || {};
    const n = P.length; if(n < 3) return false;
    if(sArea(P) <= 0) return false;
    const minA = o.minA || 14, maxA = o.maxA || 174, minL = o.minL || .12;
    const a = anglesOf(P);
    for(let i = 0; i < n; i++){
      const v1 = sub2(P[(i + 1) % n], P[i]), v2 = sub2(P[(i + 2) % n], P[(i + 1) % n]);
      if(cross2(v1, v2) <= 0) return false;
      if(a[i] < minA || a[i] > maxA) return false;
      if(dist(P[i], P[(i + 1) % n]) < minL) return false;
    }
    let tot = 0; for(let i = 0; i < n; i++){ const v1 = sub2(P[(i + 1) % n], P[i]), v2 = sub2(P[(i + 2) % n], P[(i + 1) % n]); tot += Math.atan2(cross2(v1, v2), dot2(v1, v2)); }
    return Math.abs(tot - 2 * Math.PI) < 1e-6;
  }
  /* a convex polygon with whole-number angles: exterior angles e (adding to 360°) give the directions of the
     sides; the lengths are chosen, the last two solved so the polygon closes. Corner 0 is at the bottom left,
     side 0 runs along the bottom, and the corners go anticlockwise. */
  function angRange(n){
    const bi = 180 - 360 / n;
    if(n === 3) return [34, 104];
    if(n === 4) return [52, 132];
    return [Math.max(60, Math.round(bi - 42)), Math.min(168, Math.round(bi + 32))];
  }
  function polyGen(n, o){
    o = o || {};
    const base = 360 / n, [aLo, aHi] = o.rng || angRange(n), eLo = 180 - aHi, eHi = 180 - aLo;
    for(let t = 0; t < 900; t++){
      const e = Array(n).fill(Math.floor(base)); let r = 360 - e.reduce((s, v) => s + v, 0);
      for(let i = 0; r > 0; i = (i + 1) % n, r--) e[i]++;
      for(let m = 0; m < n * 5; m++){
        const i = rnd(0, n - 1), j = rnd(0, n - 1); if(i === j) continue;
        const d = rnd(1, Math.max(3, Math.round(base * .55)));
        if(e[i] - d >= eLo && e[j] + d <= eHi){ e[i] -= d; e[j] += d; }
      }
      if(e.some(v => v < eLo || v > eHi)) continue;
      if(o.distinct && new Set(e).size < Math.min(n, 4)) continue;
      const s = o.s != null ? o.s : rnd(-9, 9);
      const th = [s]; for(let i = 1; i < n; i++) th.push(th[i - 1] + e[i]);
      const L = th.map(() => .72 + Math.random() * .56);
      let sx = 0, sy = 0; for(let i = 0; i < n - 2; i++){ sx += L[i] * cosD(th[i]); sy += L[i] * sinD(th[i]); }
      const a = dirV(th[n - 2]), b = dirV(th[n - 1]), det = a[0] * b[1] - a[1] * b[0];
      if(Math.abs(det) < 1e-6) continue;
      L[n - 2] = (-sx * b[1] + sy * b[0]) / det; L[n - 1] = (-a[0] * sy + a[1] * sx) / det;
      const mn = Math.min(...L), mx = Math.max(...L);
      if(!(mn > .4) || mx / mn > (n === 3 ? 2.8 : 2.4)) continue;
      const P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(add2(P[i], mul2(dirV(th[i]), L[i])));
      const bb = bb2(P), w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
      if(w / h > (o.wide || 2.1) || h / w > (o.tall || 1.35)) continue;
      /* side 0 must be the bottom of the figure (the walk starts on it) */
      if(P[0][1] > bb.y0 + h * .18 || P[1][1] > bb.y0 + h * .18) continue;
      const sc = 4 / Math.max(w, h), c = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
      const Q = P.map(p => mul2(sub2(p, c), sc));
      return { P:Q, ang:e.map(v => 180 - v), ext:e, th };
    }
    return null;
  }
  /* a regular polygon of side 1, side 0 along the bottom */
  function regPts(n, side){
    side = side || 1;
    const out = [[0, 0]]; let h = 0;
    for(let i = 1; i < n; i++){ out.push(add2(out[i - 1], mul2(dirV(h), side))); h += 360 / n; }
    const c = cenOf(out);
    return out.map(p => sub2(p, c));
  }
  /* an open walk: m sides of length 1, turning e° to the left after each */
  function openPath(e, m){
    const out = [[0, 0]]; let h = 0;
    for(let i = 0; i < m; i++){ out.push(add2(out[i], dirV(h))); h += e; }
    const bb = bb2(out), c = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
    return out.map(p => sub2(p, c));
  }

  /* ---------------- the walk ----------------
     A plan is a list of legs: walk from a to b (heading h), or turn at a corner from h0 to h1.
     Walking takes 55% of the time (shared by length), turning 45% (shared by angle). */
  function walkPlan(pts, ext, o){
    o = o || {};
    const n = pts.length, closed = o.closed !== false, legs = [];
    const start = o.corner ? pts[0] : mid(pts[0], pts[1]);
    let h = hdg(sub2(pts[1], pts[0])), pos = start;
    const sides = closed ? n : n - 1;
    for(let i = 1; i <= sides; i++){
      const to = pts[i % n];
      legs.push({ k:"w", a:pos, b:to, h, len:dist(pos, to), side:i - 1 });
      /* the turn at this corner: to the direction of the next side (worked out from the corners, so it is exact) */
      const nx = closed ? pts[(i + 1) % n] : i < sides ? pts[i + 1] : null;
      const e = nx ? angN(hdg(sub2(nx, to)) - hdg(sub2(to, pts[(i + n - 1) % n]))) : o.lastTurn ? o.lastTurn : null;
      if(e != null){ legs.push({ k:"t", at:to, h0:h, h1:h + e, e, c:closed ? i % n : i }); h += e; }
      pos = to;
    }
    if(closed && !o.corner) legs.push({ k:"w", a:pos, b:start, h, len:dist(pos, start), side:0 });
    const totL = legs.filter(l => l.k === "w").reduce((s, l) => s + l.len, 0), totA = legs.filter(l => l.k === "t").reduce((s, l) => s + Math.abs(l.e), 0) || 1;
    let acc = 0;
    legs.forEach(l => { l.t0 = acc; acc += l.k === "w" ? .55 * l.len / totL : .45 * Math.abs(l.e) / totA; l.t1 = acc; });
    legs.forEach(l => { l.t0 /= acc; l.t1 /= acc; });
    return { legs, start, h0:hdg(sub2(pts[1], pts[0])), totA, closed };
  }
  /* where the walker is at time t (0 to 1): position, heading, how far it has turned, which turns are done */
  function walkAt(W, t){
    t = clamp(t, 0, 1);
    let dist0 = 0, turned = 0, done = 0, cur = null;
    for(const l of W.legs){
      if(t >= l.t1){ if(l.k === "w") dist0 += l.len; else { turned += l.e; done++; } continue; }
      const f = l.t1 > l.t0 ? (t - l.t0) / (l.t1 - l.t0) : 1;
      if(l.k === "w") return { p:lerp2(l.a, l.b, f), h:l.h, turned, done, walked:dist0 + l.len * f, cur:null, side:l.side, f };
      return { p:l.at, h:l.h0 + l.e * f, turned:turned + l.e * f, done, walked:dist0, cur:{ c:l.c, f, e:l.e, h0:l.h0 }, side:-1 };
    }
    const last = W.legs[W.legs.length - 1];
    return { p:last.k === "w" ? last.b : last.at, h:last.k === "w" ? last.h : last.h1, turned, done, walked:dist0, cur:null, side:-1, f:1 };
  }

  /* =====================================================================
     THE REASON BANK: the reasons in NSW wording, in one place (the proof builder in a later tool uses the same).
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working.
     ===================================================================== */
  const RS = {
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co-interior angles", full:"Co-interior angles on parallel lines add to 180°.", w:p => `co-interior angles, ${p.par}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.tri}` },
    quad:{ t:"angle sum of a quadrilateral", full:"The angles of a quadrilateral add to 360°.", w:p => `angle sum of quadrilateral ${p.quad}` },
    poly:{ t:"angle sum of a polygon", full:"The angles of an n-sided polygon add to (n − 2) × 180°.", w:p => `angle sum of ${aPoly(p.n)}` },
    ext:{ t:"exterior angles of a polygon", full:"The exterior angles of a convex polygon add to 360°.", w:() => "exterior angle sum of a convex polygon" },
    triExt:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two interior opposite angles.", w:p => `exterior angle of △${p.tri}` },
    iso:{ t:"base angles of an isosceles triangle", full:"The base angles of an isosceles triangle are equal.", w:p => `base angles of isosceles △${p.tri}, ${p.eq}` },
    isoS:{ t:"sides opposite equal angles", full:"In a triangle, the sides opposite equal angles are equal.", w:p => `sides opposite equal angles in △${p.tri}` },
    reg:{ t:"angles of a regular polygon", full:"The angles of a regular polygon are all equal: each is the angle sum ÷ n.", w:p => `angles of a regular ${polyName(p.n)}` },
    sq:{ t:"angles of a square", full:"Each angle of a square is 90°.", w:p => `angle of square ${p.sq}` },
    equi:{ t:"angles of an equilateral triangle", full:"Each angle of an equilateral triangle is 60°.", w:p => `equilateral △${p.tri}` }
  };
  /* the reasons most often confused with each one: the wrong choices on the chips */
  const CONF = { line:["point", "vert", "tri"], point:["line", "vert", "ext"], vert:["line", "alt", "corr"], alt:["corr", "coint", "vert"],
    corr:["alt", "coint", "vert"], coint:["alt", "corr", "line"], tri:["quad", "triExt", "line"], quad:["tri", "poly", "point"],
    poly:["ext", "quad", "reg"], ext:["poly", "point", "line"], triExt:["tri", "line", "iso"], iso:["isoS", "equi", "tri"],
    isoS:["iso", "reg", "equi"], reg:["poly", "ext", "iso"], sq:["reg", "point", "line"], equi:["iso", "reg", "tri"] };
  const reasonText = (r, p) => RS[r].w(p || {});

  /* =====================================================================
     REASON IT OUT: the figures. Each maker returns
       fig = { pts:{A:[x,y]}, lab:[names shown], segs:[[a,b]], par:[[a,b]], tick:[[a,b,n]], ra:[[v,a,b]],
               ang:{ key:{ v, a, b, val, show:"given"|"x"|"find", name } }, len:{ key:{ a, b, h, unk } } }
       chain = [{ k, name, expr, val, r, p, uses:[keys], pre }]
       ask = the question in words; find = the unknowns' names
     Every value is a whole number, and the drawing is made from the angles, so it is to scale.
     ===================================================================== */
  const triFromBase = (L, b, c) => { const t = L * sinD(c) / sinD(b + c); return [t * cosD(b), t * sinD(b)]; };
  const pick2 = (a, n) => shuffle(a).slice(0, n);
  const FAMS = { poly:["poly", "ext", "reg", "two"], tri:["par", "iso", "isoS", "quad"] };
  const FAM_ALL = FAMS.poly.concat(FAMS.tri);
  const FAM_NAME = { poly:"Polygon angle sum", ext:"Exterior angles", reg:"Regular polygon", two:"Two regular polygons", par:"Parallel lines", iso:"Isosceles triangle", isoS:"An unknown side", quad:"Quadrilateral" };
  function figPoly(q){
    const n = q.n, G0 = q.poly, P = G0.P, j = q.j;
    const pts = {}, lab = [];
    P.forEach((p, i) => { pts["P" + i] = p; });
    const avg = P.reduce((s, p, i) => s + dist(p, P[(i + 1) % n]), 0) / n;
    pts.X = add2(P[j], mul2(dirV(G0.th[(j + n - 1) % n]), avg * .5));
    const segs = P.map((p, i) => ["P" + i, "P" + (i + 1) % n]).concat([["P" + j, "X"]]);
    const ang = {};
    P.forEach((p, i) => { ang["i" + i] = { v:"P" + i, a:"P" + (i + n - 1) % n, b:"P" + (i + 1) % n, val:G0.ang[i], show:i === j ? "x" : "given", name:i === j ? "x" : null }; });
    ang.y = { v:"P" + j, a:"X", b:"P" + (j + 1) % n, val:180 - G0.ang[j], show:"x", name:"y" };
    const S0 = angSum(n), others = G0.ang.filter((v, i) => i !== j);
    const chain = [
      { k:"i" + j, name:"x", expr:`${S0}° − (${others.join("° + ")}°)`, val:G0.ang[j], r:"poly", p:{ n }, uses:Object.keys(ang).filter(k => k !== "i" + j && k !== "y"),
        pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"y", name:"y", expr:`180° − ${G0.ang[j]}°`, val:180 - G0.ang[j], r:"line", uses:["i" + j] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick:[], ra:[], ang, len:{}, fill:[P.map((p, i) => "P" + i)] }, chain, ask:"Find x and y.", words:`The figure is ${aPoly(n)}, with one side extended.`, find:["x", "y"] };
  }
  function figExt(q){
    const n = q.n, G0 = q.poly, P = G0.P, j = q.j;
    const pts = {}, avg = P.reduce((s, p, i) => s + dist(p, P[(i + 1) % n]), 0) / n;
    P.forEach((p, i) => { pts["P" + i] = p; pts["X" + i] = add2(p, mul2(dirV(G0.th[(i + n - 1) % n]), avg * .48)); });
    const segs = P.map((p, i) => ["P" + i, "P" + (i + 1) % n]).concat(P.map((p, i) => ["P" + i, "X" + i]));
    const ang = {};
    P.forEach((p, i) => { ang["e" + i] = { v:"P" + i, a:"X" + i, b:"P" + (i + 1) % n, val:G0.ext[i], show:i === j ? "x" : "given", name:i === j ? "a" : null }; });
    ang.b = { v:"P" + j, a:"P" + (j + n - 1) % n, b:"P" + (j + 1) % n, val:G0.ang[j], show:"x", name:"b" };
    const others = G0.ext.filter((v, i) => i !== j);
    const chain = [
      { k:"e" + j, name:"a", expr:`360° − (${others.join("° + ")}°)`, val:G0.ext[j], r:"ext", uses:Object.keys(ang).filter(k => /^e/.test(k) && k !== "e" + j) },
      { k:"b", name:"b", expr:`180° − ${G0.ext[j]}°`, val:G0.ang[j], r:"line", uses:["e" + j] }
    ];
    return { fig:{ pts, lab:[], segs, par:[], tick:[], ra:[], ang, len:{}, fill:[P.map((p, i) => "P" + i)] }, chain, ask:"Find a and b.", words:`The figure is ${aPoly(n)} with each side extended: the exterior angles are marked.`, find:["a", "b"] };
  }
  /* turn points so that corner i is the lowest (then the corner's angle opens upwards) */
  function lowest(P, i){ const c = cenOf(P), a = hdg(sub2(P[i], c)); return P.map(p => rotP(sub2(p, c), -90 - a)); }
  function figReg(q){
    const n = q.n, P = lowest(regPts(n, 1), 1), pts = {}, lab = [];
    P.forEach((p, i) => { pts[LET[i]] = p; if(n <= 8 || i < 3 || i === n - 1) lab.push(LET[i]); });
    const segs = P.map((p, i) => [LET[i], LET[(i + 1) % n]]).concat([["A", "C"]]);
    const tick = P.map((p, i) => [LET[i], LET[(i + 1) % n], 1]);
    const S0 = angSum(n), x = S0 / n, y = (180 - x) / 2;
    const ang = { x:{ v:"B", a:"A", b:"C", val:x, show:"x", name:"x" }, y:{ v:"A", a:"B", b:"C", val:y, show:"x", name:"y" } };
    const nm = LET.slice(0, n);
    const chain = [
      { k:"x", name:"x", expr:`${S0}° ÷ ${n}`, val:x, r:"reg", p:{ n }, uses:[], pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"y", name:"y", expr:`(180° − ${x}°) ÷ 2`, val:y, r:"iso", p:{ tri:"ABC", eq:"AB = BC" }, uses:["x"] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick, ra:[], ang, len:{}, fill:[LET.slice(0, n).split("")] }, chain, ask:"Find x and y.", words:`${n <= 8 ? nm : nm.slice(0, 3) + "…" + nm[n - 1]} is a regular ${polyName(n)}.`, find:["x", "y"] };
  }
  function figTwo(q){
    const n = q.n, P = regPts(n, 1), o = P[0], pts = {}, lab = [];
    /* turned a quarter-turn clockwise, so the polygon is on the right of AB and the square on the left: the figure is wide */
    const T = p => rotP(p, -90);
    const Q = P.map(p => T(sub2(p, o)));
    Q.forEach((p, i) => { pts[LET[i]] = p; if(n <= 6 || i < 2 || i === n - 1) lab.push(LET[i]); });
    const Z = LET[n - 1];
    pts.R = T([1, -1]); pts.S = T([0, -1]); lab.push("R", "S");
    const segs = Q.map((p, i) => [LET[i], LET[(i + 1) % n]]).concat([["B", "R"], ["R", "S"], ["S", "A"]]);
    const tick = Q.map((p, i) => [LET[i], LET[(i + 1) % n], 1]).concat([["B", "R", 1], ["R", "S", 1], ["S", "A", 1]]);
    const S0 = angSum(n), int = S0 / n, x = 360 - int - 90;
    const ang = {
      aI:{ v:"A", a:Z, b:"B", val:int, show:"find", name:`∠${Z}AB` },
      aS:{ v:"A", a:"B", b:"S", val:90, show:"find", name:"∠BAS" },
      x:{ v:"A", a:"S", b:Z, val:x, show:"x", name:"x" }
    };
    const nm = LET.slice(0, n);
    const chain = [
      { k:"aI", name:`∠${Z}AB`, expr:`${S0}° ÷ ${n}`, val:int, r:"reg", p:{ n }, uses:[], pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"aS", name:"∠BAS", expr:"", val:90, r:"sq", p:{ sq:"ABRS" }, uses:[] },
      { k:"x", name:"x", expr:`360° − ${int}° − 90°`, val:x, r:"point", uses:["aI", "aS"] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick, ra:[["R", "B", "S"], ["S", "R", "A"]], ang, len:{}, fill:[LET.slice(0, n).split(""), ["A", "B", "R", "S"]] }, chain,
      ask:"Find x.", words:`${n <= 6 ? nm : nm.slice(0, 2) + "…" + Z} is a regular ${polyName(n)} and ABRS is a square.`, find:["x"] };
  }
  function figPar(q){
    const a = q.a, g = q.g, c = 180 - g, L = 4;
    const F = [0, 0], G = [L, 0], E = triFromBase(L, a, g);
    const x0 = Math.min(F[0], E[0]) - 1.5, x1 = Math.max(G[0], E[0]) + 1.5;
    const pts = { A:[x0, E[1]], B:[x1, E[1]], C:[x0, 0], D:[x1, 0], E, F, G };
    const segs = [["A", "B"], ["C", "D"], ["E", "F"], ["E", "G"]];
    const ang = {
      gA:{ v:"E", a:"A", b:"F", val:a, show:"given" },
      gC:{ v:"G", a:"E", b:"D", val:c, show:"given" },
      aF:{ v:"F", a:"E", b:"G", val:a, show:"find", name:"∠EFG" },
      aG:{ v:"G", a:"E", b:"F", val:g, show:"find", name:"∠EGF" },
      x:{ v:"E", a:"F", b:"G", val:180 - a - g, show:"x", name:"x" }
    };
    const chain = [
      { k:"aF", name:"∠EFG", expr:"", val:a, r:"alt", p:{ par:"AB ∥ CD" }, uses:["gA"] },
      { k:"aG", name:"∠EGF", expr:`180° − ${c}°`, val:g, r:"line", uses:["gC"] },
      { k:"x", name:"x", expr:`180° − ${a}° − ${g}°`, val:180 - a - g, r:"tri", p:{ tri:"EFG" }, uses:["aF", "aG"] }
    ];
    return { fig:{ pts, lab:Object.keys(pts), segs, par:[["A", "B"], ["C", "D"]], tick:[], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"AB ∥ CD.", find:["x"] };
  }
  function figIso(q){
    const e = q.e, b = 180 - e, L = 4, A = triFromBase(L, b, b);
    const pts = { A, B:[0, 0], C:[L, 0], D:[L + 1.9, 0] };
    const segs = [["A", "B"], ["A", "C"], ["B", "D"]];
    const ang = {
      gE:{ v:"C", a:"A", b:"D", val:e, show:"given" },
      aC:{ v:"C", a:"A", b:"B", val:b, show:"find", name:"∠ACB" },
      aB:{ v:"B", a:"C", b:"A", val:b, show:"find", name:"∠ABC" },
      x:{ v:"A", a:"B", b:"C", val:180 - 2 * b, show:"x", name:"x" }
    };
    const chain = [
      { k:"aC", name:"∠ACB", expr:`180° − ${e}°`, val:b, r:"line", uses:["gE"] },
      { k:"aB", name:"∠ABC", expr:"", val:b, r:"iso", p:{ tri:"ABC", eq:"AB = AC" }, uses:["aC"] },
      { k:"x", name:"x", expr:`180° − ${b}° − ${b}°`, val:180 - 2 * b, r:"tri", p:{ tri:"ABC" }, uses:["aC", "aB"] }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D"], segs, par:[], tick:[["A", "B", 1], ["A", "C", 1]], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"AB = AC, and BC is extended to D.", find:["x"] };
  }
  function figIsoS(q){
    const b = q.b, L = 4, A = triFromBase(L, b, b), s = q.s;
    const pts = { A, B:[0, 0], C:[L, 0], D:[L + 1.9, 0] };
    const segs = [["A", "B"], ["A", "C"], ["B", "D"]];
    const ang = {
      gB:{ v:"B", a:"C", b:"A", val:b, show:"given" },
      gE:{ v:"C", a:"A", b:"D", val:180 - b, show:"given" },
      aC:{ v:"C", a:"A", b:"B", val:b, show:"find", name:"∠ACB" }
    };
    const len = { AC:{ a:"A", b:"C", h:`${vs(s)} cm` }, x:{ a:"A", b:"B", h:"x cm", unk:true, val:s } };
    const chain = [
      { k:"aC", name:"∠ACB", expr:`180° − ${180 - b}°`, val:b, r:"line", uses:["gE"] },
      { k:"x", name:"x", side:true, expr:"", val:s, r:"isoS", p:{ tri:"ABC" }, uses:["aC", "gB"], pre:`∠ABC = ∠ACB = ${b}°, so AB = AC.` }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D"], segs, par:[], tick:[], ra:[], ang, len }, chain, ask:"Find x.", words:"BC is extended to D.", find:["x"] };
  }
  function figQuad(q){
    const G0 = q.poly, P = G0.P, nm = ["A", "B", "C", "D"], pts = {};
    P.forEach((p, i) => { pts[nm[i]] = p; });
    pts.E = add2(P[2], mul2(norm(sub2(P[2], P[1])), dist(P[1], P[2]) * .55));
    const [a, b, c, d] = G0.ang, e = 180 - c;
    const segs = [["A", "B"], ["B", "E"], ["C", "D"], ["D", "A"]];
    const ang = {
      gA:{ v:"A", a:"D", b:"B", val:a, show:"given" },
      gB:{ v:"B", a:"A", b:"C", val:b, show:"given" },
      gE:{ v:"C", a:"D", b:"E", val:e, show:"given" },
      aC:{ v:"C", a:"B", b:"D", val:c, show:"find", name:"∠BCD" },
      x:{ v:"D", a:"C", b:"A", val:d, show:"x", name:"x" }
    };
    const chain = [
      { k:"aC", name:"∠BCD", expr:`180° − ${e}°`, val:c, r:"line", uses:["gE"] },
      { k:"x", name:"x", expr:`360° − (${a}° + ${b}° + ${c}°)`, val:d, r:"quad", p:{ quad:"ABCD" }, uses:["gA", "gB", "aC"] }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E"], segs, par:[], tick:[], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"BC is extended to E.", find:["x"] };
  }
  const FIG = { poly:figPoly, ext:figExt, reg:figReg, two:figTwo, par:figPar, iso:figIso, isoS:figIsoS, quad:figQuad };
  /* a fresh question for a family */
  function makeFam(fam){
    if(fam === "poly"){ const n = pick([5, 6, 6, 7]); const poly = polyGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
    if(fam === "ext"){ const n = pick([4, 5, 5, 6]); const poly = polyGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
    if(fam === "reg") return { tab:4, fam, n:pick([5, 6, 9, 10, 12]) };
    if(fam === "two") return { tab:4, fam, n:pick([5, 6, 8]) };
    if(fam === "par"){ let a, g; do { a = rnd(38, 74); g = rnd(38, 78); } while(a + g > 150 || Math.abs(a - g) < 6); return { tab:4, fam, a, g }; }
    if(fam === "iso") return { tab:4, fam, e:rnd(102, 144) };
    if(fam === "isoS") return { tab:4, fam, b:rnd(42, 74), s:pick([5, 6, 7, 8, 9, 10, 12, 6.5, 7.5]) };
    if(fam === "quad"){ const poly = polyGen(4, { rng:[62, 128] }); return poly ? { tab:4, fam, poly } : null; }
    return null;
  }

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const REG_FWD = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
  const REG_BACK = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24];
  function pickN(tab, set){
    if(tab === 1){
      if(S.st4) return Math.random() < .4 ? 3 : 4;
      const m = set.t1n;
      return m === "34" ? pick([3, 4]) : m === "58" ? rnd(5, 8) : m === "912" ? rnd(9, 12) : pick([4, 5, 5, 6, 6, 7, 8]);
    }
    const m = set.t2n;
    return m === "35" ? rnd(3, 5) : m === "610" ? rnd(6, 10) : pick([3, 4, 5, 5, 6, 6, 7]);
  }
  function canNo(){ let e; do { e = rnd(22, 98); } while(360 % e === 0); return e; }
  function makeQ(tab, set){
    if(tab === 1 || tab === 2){ const n = pickN(tab, set); const poly = polyGen(n); return poly ? { tab, n, poly } : null; }
    if(tab === 3){
      const k = set.t3k === "mix" ? pick(["fwd", "back", "back", "can", "can"]) : set.t3k;
      if(k === "fwd") return { tab, kind:k, n:pick(REG_FWD) };
      if(k === "back"){ const n = pick(REG_BACK); return { tab, kind:k, given:Math.random() < .6 ? "int" : "ext", n }; }
      if(Math.random() < .45){ const n = pick(REG_BACK.concat([4, 36])); return { tab, kind:"can", int:180 - 360 / n }; }
      return { tab, kind:"can", int:180 - canNo() };
    }
    const fams = set.t4fam === "poly" ? FAMS.poly : set.t4fam === "tri" ? FAMS.tri : FAM_ALL;
    return makeFam(pick(fams));
  }
  const DEFQ = {
    1:() => { const n = S.st4 ? 4 : 6; return { tab:1, n, poly:polyGen(n) }; },
    2:() => ({ tab:2, n:5, poly:polyGen(5) }),
    3:() => ({ tab:3, kind:"back", given:"int", n:15 }),
    4:() => makeFam("iso")
  };
  const qSig = q => !q ? "" : q.tab === 3 ? [q.kind, q.n, q.int, q.given].join("/") : q.tab === 4 ? [q.fam, q.n, q.a, q.g, q.e, q.b, q.j, q.poly && q.poly.ang.join(",")].join("/") : q.tab + "/" + q.poly.ang.join(",");
  function okQ(q){
    if(!q) return { ok:false, msg:"No question." };
    if(q.tab === 1 || q.tab === 2){
      if(!(q.n >= 3 && q.n <= 12)) return { ok:false, msg:"Use 3 to 12 sides." };
      if(!q.poly || !convexOK(q.poly.P)) return { ok:false, msg:"That polygon couldn't be drawn." };
      return { ok:true };
    }
    if(q.tab === 3){
      if(q.kind === "fwd") return q.n >= 3 && q.n <= 40 ? { ok:true } : { ok:false, msg:"Use 3 to 40 sides." };
      if(q.kind === "back"){ return q.n >= 3 && q.n <= 40 ? { ok:true } : { ok:false, msg:"That would need more than 40 sides: try a smaller angle." }; }
      return q.int > 0 && q.int < 180 ? { ok:true } : { ok:false, msg:"An interior angle is between 0° and 180°." };
    }
    if(!q.fam || !FIG[q.fam]) return { ok:false, msg:"No figure." };
    if((q.fam === "poly" || q.fam === "ext" || q.fam === "quad") && !q.poly) return { ok:false, msg:"No figure." };
    return { ok:true };
  }
  /* the numbers a question works with */
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1 || q.tab === 2){
      Object.assign(R, { n:q.n, P:q.poly.P.map(p => p.slice()), ang:q.poly.ang.slice(), ext:q.poly.ext.slice(), th:q.poly.th.slice(), S:angSum(q.n) });
      R.L = LET.slice(0, q.n).split("");
      R.tri = []; for(let i = 1; i < q.n - 1; i++) R.tri.push([0, i, i + 1]);
      R.O = cenOf(R.P);
      if(q.tab === 2) R.W = walkPlan(R.P, null);
      const n = q.n, o = n === 3 ? [90, 180, 270, 360] : n === 4 ? [180, 360, 540, 720] : [360, angSum(n), (n - 1) * 180, n * 180];
      R.opts = o.sort((a, b) => a - b);
      R.optsT = ["180°", "360°", "540°", "it depends on the shape"];
      return R;
    }
    if(q.tab === 3){
      R.kind = q.kind;
      if(q.kind === "can"){
        R.int = q.int; R.e = 180 - q.int; R.nf = 360 / R.e; R.ok = isInt(R.nf) && R.nf >= 3; R.n = R.ok ? Math.round(R.nf) : null;
        if(R.ok){ R.P = regPts(R.n); R.W = walkPlan(R.P, null, { corner:true }); }
        else { const m = Math.floor(360 / R.e); R.m = m; R.P = openPath(R.e, m); R.W = walkPlan(R.P, null, { corner:true, closed:false, lastTurn:R.e }); }
        return R;
      }
      R.n = q.n; R.e = 360 / q.n; R.int = 180 - R.e; R.given = q.given; R.ok = true;
      R.P = regPts(R.n); R.W = walkPlan(R.P, null, { corner:true });
      return R;
    }
    const f = FIG[q.fam](q);
    Object.assign(R, f, { fam:q.fam });
    /* the choices for each step's reason, in a fixed order for this question */
    R.chain.forEach((c, i) => { c.opts = shuffle([c.r].concat(CONF[c.r])).slice(0, 4); if(!c.opts.includes(c.r)) c.opts[rnd(0, 3)] = c.r; });
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
  const S = { set:{ tab:1, t1n:"mix", t1other:true, t2n:"mix", t3k:"mix", t4fam:"mix", t4why:true, pred:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, votes:{}, live:null, drag:null, calc:false, sweepA:null, st4:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const DG = v => `${NUM(vs(v))}°`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ h, ans:true });
  /* the colours of the corners (12, none of them the answer's green or the unknown's pink) */
  const PAL = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#b45309", "#4f46e5", "#0891b2", "#4d7c0f", "#9a3412", "#a21caf", "#0369a1", "#475569"];
  const PALF = ["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(13,148,136,.16)", "rgba(180,83,9,.16)", "rgba(79,70,229,.16)", "rgba(8,145,178,.16)", "rgba(77,124,15,.16)", "rgba(154,52,18,.16)", "rgba(162,28,175,.16)", "rgba(3,105,161,.16)", "rgba(71,85,105,.16)"];
  const PC = i => PAL[i % PAL.length], PF = i => PALF[i % PALF.length];
  const CS = (i, s) => `<span style="color:${PC(i)}">${s}</span>`;
  /* a name in the working: x, y (italic, pink) or ∠ABC */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : nm;

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const dg = v => `${vs(v)}°`;
  /* = 24°, or ≈ 51.43° when it isn't whole */
  const eqT = v => isInt(v) ? `= ${vs(v)}°` : `≈ ${vs(v)}°`;
  const eqH = v => isInt(v) ? `= ${DG(v)}` : `≈ ${DG(v)}`;
  const WHY = r => ` <span class="why">(${r})</span>`;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(q.tab === 3) steps3(add, R, set);
    else steps4(add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 1: cut it into triangles ---------------- */
  function steps1(add, R, set){
    const n = R.n, nm = polyName(n), S0 = R.S, pred = set.pred;
    if(pred) add("pred", "Predict", `What do you think the ${n} angles inside ${aPoly(n).replace(/^an? /, "this ")} add to? Choose.`, { live:true });
    add("angles", "Measure them", `Here are the ${n} angles inside the ${nm}, measured to the nearest degree. Add them up.`,
      { dur:1500, dyn:"pred1", w:[`${R.ang.map(a => DG(a)).join(" + ")} = ${DG(S0)}`] });
    if(n === 3){
      add("par", "A line through C", "Draw a line through C, parallel to AB.", { dur:1100, w:[SENT("a line through C, parallel to AB")] });
      add("alt", "Alternate angles", `∠A and ∠B turn up again at C: on the parallel lines they are alternate angles, so they are equal (${R.ang[0]}° and ${R.ang[1]}°).`,
        { dur:1800, w:[`at C: ${DG(R.ang[0])} and ${DG(R.ang[1])}${WHY("alternate angles")}`] });
      add("line", "A straight line", "At C the three angles sit side by side on a straight line, so they add to 180°. That works for every triangle.",
        { dur:1100, w:[ANSL(`${ANG("A")} + ${ANG("B")} + ${ANG("C")} = 180°${WHY("angles on a straight line")}`)] });
    } else {
      add("cut", "Cut it into triangles", `From corner A, draw a diagonal to every corner it isn't already joined to: ${n - 3} diagonal${n - 3 === 1 ? "" : "s"}. They cut the ${nm} into ${n - 2} triangles.`,
        { dur:900 + 450 * (n - 3), w:[`${n - 3} diagonal${n - 3 === 1 ? "" : "s"} from A: ${n - 2} triangles`] });
      add("tri", "Each triangle is 180°", `The angles of each triangle add to 180°. Together the triangles' angles make up the angles of the ${nm} exactly: nothing left over, nothing missing.`,
        { dur:1300, w:[`${n - 2} × 180°`] });
      add("sum", "The angle sum", `So the angles add to (${n} − 2) × 180° = ${S0}°: the same as we measured.`,
        { dur:1000, w:[ANSL(`angle sum = (${n} − 2) × 180° = ${DG(S0)}`)] });
      add("table", S.st4 ? "Triangles and quadrilaterals" : "Any polygon", S.st4 ? "A quadrilateral cuts into 2 triangles: its angles add to 2 × 180° = 360°. A triangle's add to 180°."
        : "Each extra side makes one more triangle, so 180° more. A polygon with n sides cuts into n − 2 triangles: its angle sum is (n − 2) × 180°.",
        { dur:900, w:[S.st4 ? "triangle: 180°; quadrilateral: 2 × 180° = 360°" : `angle sum of an ${LV("n")}-sided polygon = (${LV("n")} − 2) × 180°`] });
      if(set.t1other) add("other", "Another way", `Join a point inside to every corner: ${n} triangles, ${n} × 180° = ${n * 180}°. Take away the 360° around the point: ${n * 180}° − 360° = ${S0}°.`,
        { dur:1400, w:[`${n} × 180° − 360° = ${DG(S0)}`] });
    }
    add("drag", "Your turn: change the shape", "Drag any corner. The angles change but their sum doesn't. Add or take away a corner: the sum changes by 180°.", { live:true, dur:700 });
  }

  /* ---------------- tab 2: exterior angles ---------------- */
  function steps2(add, R, set){
    const n = R.n, nm = polyName(n), S0 = R.S, L = R.L;
    add("def", "The exterior angle", `At ${L[1]}, extend the side ${L[0]}${L[1]} past ${L[1]}. The exterior angle is the angle between that extension and the next side, ${L[1]}${L[2]}. With the interior angle it makes a straight line.`,
      { dur:1300, w:[SENT("exterior angle: between one side extended and the next side")] });
    if(set.pred) add("pred", "Predict", "The walker walks all the way round, turning left at every corner. How far will it turn altogether? Choose.", { live:true });
    add("walk", "Walk all the way round", "At each corner the walker turns through the exterior angle. Back at the start it faces the way it started: it has turned once, all the way round.",
      { dur:1800 + 1150 * n, dyn:"pred2", w:[`turns: ${R.ext.map(e => DG(e)).join(" + ")} = ${DG(360)}`] });
    add("shrink", "Shrink it to a point", `Shrink the ${nm}. Its sides keep their directions, so the exterior angles keep their sizes, and they close up around one point: one full turn.`, { dur:2800 });
    add("add", "They add to 360°", "The exterior angles of any convex polygon add to 360°.", { dur:900, w:[ANSL("exterior angle sum = 360°")] });
    add("pair", "Back to the angle sum", `At each corner, interior + exterior = 180° (a straight line). ${n} corners: ${n} × 180° = ${n * 180}°. Take away the exterior angles: ${n * 180}° − 360° = ${S0}° = (${n} − 2) × 180°.`,
      { dur:1700, w:[`${n} × 180° − 360° = ${DG(S0)}`] });
    if(n === 3){
      const eC = R.ext[2];
      add("opp", "The exterior angle of a triangle", `The exterior angle at C is 180° − ∠C. So is ∠A + ∠B. An exterior angle of a triangle equals the sum of the two interior opposite angles: ${R.ang[0]}° + ${R.ang[1]}° = ${eC}°.`,
        { dur:1300, w:[ANSL(`exterior angle at C = ${ANG("A")} + ${ANG("B")} = ${DG(R.ang[0])} + ${DG(R.ang[1])} = ${DG(eC)}`)] });
    }
    add("drag", "Your turn: change the shape", "Drag any corner. Every exterior angle changes, but they still add to 360°. Walk round again to check.", { live:true, dur:700 });
  }

  /* ---------------- tab 3: regular polygons ---------------- */
  function steps3(add, R, set){
    const k = R.kind;
    if(k === "fwd"){
      const n = R.n, nm = polyName(n);
      add("walk", "Walk round it", `The walker turns at every corner of the regular ${nm}. The ${n} turns are all the same, and together they make one full turn: 360°.`,
        { dur:1500 + 650 * Math.min(n, 14), w:[`${n} equal turns = 360°`] });
      add("ext", "Each exterior angle", `Each turn is 360° ÷ ${n} ${eqT(R.e)}: the exterior angle.`, { dur:1000, w:[`exterior angle = 360° ÷ ${n} ${eqH(R.e)}`] });
      add("int", "Each interior angle", `Interior + exterior = 180°, so each interior angle is 180° − ${dg(R.e)} ${eqT(R.int)}.`, { dur:1000, w:[ANSL(`interior angle = 180° − ${DG(R.e)} ${eqH(R.int)}`)] });
      add("chk", "Check with the angle sum", `The angles add to (${n} − 2) × 180° = ${angSum(n)}°, and ${angSum(n)}° ÷ ${n} ${eqT(R.int)}. The same.`,
        { dur:900, w:[`(${n} − 2) × 180° ÷ ${n} = ${DG(angSum(n))} ÷ ${n} ${eqH(R.int)}`] });
      return;
    }
    if(k === "back"){
      const n = R.n;
      if(R.given === "int"){
        add("ext", "The exterior angle", `At every corner interior + exterior = 180°, so each exterior angle is 180° − ${dg(R.int)} = ${dg(R.e)}.`, { dur:1200, w:[`exterior angle = 180° − ${DG(R.int)} = ${DG(R.e)}`] });
        add("turns", "How many turns?", `The walker turns ${dg(R.e)} at every corner and must turn 360° altogether: 360° ÷ ${dg(R.e)} = ${n} turns, so ${n} corners.`,
          { dur:1000, w:[ANSL(`number of sides = 360° ÷ ${DG(R.e)} = ${NUM(n)}`)] });
      } else {
        add("turns", "How many turns?", `The walker turns ${dg(R.e)} at every corner and must turn 360° altogether: 360° ÷ ${dg(R.e)} = ${n} turns, so ${n} corners.`,
          { dur:1000, w:[ANSL(`number of sides = 360° ÷ ${DG(R.e)} = ${NUM(n)}`)] });
        add("int", "Each interior angle", `Interior + exterior = 180°, so each interior angle is 180° − ${dg(R.e)} = ${dg(R.int)}.`, { dur:1000, w:[ANSL(`interior angle = 180° − ${DG(R.e)} = ${DG(R.int)}`)] });
      }
      add("walk", "Walk it", `Check: ${n} turns of ${dg(R.e)} bring the walker back to the start. It's a regular ${polyName(n)}.`,
        { dur:2200 + 650 * Math.min(n, 14), w:[`${n} × ${DG(R.e)} = 360°`] });
      return;
    }
    /* can a regular polygon have this angle? */
    if(set.pred) add("pick", "Predict", `Can a regular polygon have interior angles of ${dg(R.int)}? Choose.`, { live:true });
    add("ext", "The exterior angle", `Each exterior angle would be 180° − ${dg(R.int)} = ${dg(R.e)}.`, { dur:1100, dyn:"pick3", w:[`exterior angle = 180° − ${DG(R.int)} = ${DG(R.e)}`] });
    if(R.ok) add("turns", "How many turns?", `360° ÷ ${dg(R.e)} = ${R.n}: a whole number of turns.`, { dur:1000, w:[`360° ÷ ${DG(R.e)} = ${NUM(R.n)}`] });
    else {
      const a = Math.floor(R.nf);
      add("turns", "How many turns?", `360° ÷ ${dg(R.e)} = ${vs(R.nf)}: not a whole number. ${a} turns make ${a * R.e}°; ${a + 1} make ${(a + 1) * R.e}°.`,
        { dur:1100, w:[`360° ÷ ${DG(R.e)} ${isInt(R.nf * 100) ? "=" : "≈"} ${NUM(vs(R.nf))}`] });
    }
    add("walk", "Try walking it", R.ok ? `${R.n} turns of ${dg(R.e)} bring the walker back to the start: a regular ${polyName(R.n)}.`
      : `After ${R.m} turns the walker has turned ${R.m * R.e}°: not all the way round, and it isn't back at the start. One more turn would make ${(R.m + 1) * R.e}°: too far. It can never close up.`,
      { dur:2300 + 700 * Math.min(R.ok ? R.n : R.m, 14) });
    add("verdict", R.ok ? "Yes, it can" : "No, it can't", R.ok ? `A regular ${polyName(R.n)} has interior angles of ${dg(R.int)}.` : `The number of sides would be ${isInt(R.nf * 100) ? "" : "about "}${vs(R.nf)}, and a polygon can't have part of a side. No regular polygon has interior angles of ${dg(R.int)}.`,
      { dur:800, w:[ANSL(R.ok ? `Yes: a regular ${polyName(R.n)} (${R.n} sides)` : `No: 360 ÷ ${R.e} isn't a whole number`)] });
  }

  /* ---------------- tab 4: reason it out ---------------- */
  function chainLine(c, R){
    const nm = NAMEH(c.name), why = WHY(reasonText(c.r, c.p));
    if(c.side) return `${nm} = ${NUM(vs(c.val))}<span class="un">cm</span>${why}`;
    return `${nm} = ${c.expr ? c.expr.replace(/(\d+)°/g, (m, d) => DG(+d)) + " = " : ""}${DG(c.val)}${why}`;
  }
  function steps4(add, R, set){
    const m = R.chain.length, last = R.chain.filter(c => R.find.includes(c.name));
    add("given", "What we know", `${R.words} Read what's marked on the figure: the sizes given, ${R.fig.tick.length ? "equal sides, " : ""}${R.fig.par.length ? "parallel lines, " : ""}and what we must find.`,
      { dur:1000, w:[SENT(R.words)] });
    R.chain.forEach((c, i) => {
      const what = c.side ? "the length x" : c.name === "x" || c.name === "y" || c.name === "a" || c.name === "b" ? c.name : c.name;
      if(set.t4why) add("r" + i, `Which reason? (${i + 1} of ${m})`, `Next, find ${what}. Which fact gives it? Choose a reason.`, { live:true, dur:800 });
      const w = []; if(c.pre) w.push(SENT(c.pre)); w.push(R.find.includes(c.name) && i === m - 1 ? { h:chainLine(c, R) } : chainLine(c, R));
      add("s" + i, c.side ? "x" : c.name, `${c.pre ? c.pre + " " : ""}${c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}°`} (${reasonText(c.r, c.p)}).`, { dur:1500, dyn:"why" + i, w });
    });
    add("chain", "The chain of reasoning", `Each answer came from facts we already had, one link at a time. ${last.map(c => c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.val}°`).join(", ")}.`,
      { dur:1200, w:[ANSL(last.map(c => c.side ? `${LV("x", "cUnk")} = ${NUM(vs(c.val))}<span class="un">cm</span>` : `${NAMEH(c.name)} = ${DG(c.val)}`).join(", "))] });
  }

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "pred1" && S.set.pred && S.vote != null) return s.tip + (+S.vote === R.S ? ` We predicted ${S.vote}°: right!` : ` We predicted ${S.vote}°.`);
    if(s.dyn === "pred2" && S.set.pred && S.vote != null) return s.tip + (S.vote === "360°" ? " We predicted 360°: right!" : ` We predicted ${S.vote}.`);
    if(s.dyn === "pick3" && S.set.pred && S.vote != null) return s.tip + ` We said ${S.vote === "yes" ? "it can" : "it can't"}: let's check.`;
    if(s.dyn && s.dyn.startsWith("why") && S.set.t4why){
      const i = +s.dyn.slice(3), v = S.votes[i], c = R.chain[i];
      if(v) return s.tip + (v === c.r ? " We chose that reason: right!" : ` We chose “${RS[v].t}”: not this time.`);
    }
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
  /* a model heading (degrees, anticlockwise, y up) as a direction on the screen (y down) */
  const dirS = a => [cosD(a), -sinD(a)];
  /* a corner letter for a named point, away from a centre (with other places to try) */
  function nLab(key, p, cen, h, o){
    o = o || {};
    let d = sub2(p, cen); if(Math.hypot(d[0], d[1]) < 1e-6) d = [0, -1]; d = norm(d);
    const fs = o.fs || G.u * 1.0, off = o.off || fs * .95;
    const s = txS(key, p[0] + d[0] * off, p[1] + d[1] * off + fs * .36, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, cls:"mt", o:o.o == null ? 1 : o.o });
    s.alts = [1.5, 2].map(f => ({ x:p[0] + d[0] * off * f, y:p[1] + d[1] * off * f + fs * .36 }))
      .concat([60, -60, 110, -110].map(a => { const e = rotP(d, a); return { x:p[0] + e[0] * off * 1.2, y:p[1] + e[1] * off * 1.2 + fs * .36 }; }));
    return s;
  }
  /* the interior angle at corner i of a polygon on the screen (anticlockwise in the model) */
  function intArc(sp, key, Pp, i, o){
    const n = Pp.length, V = Pp[i], A = Pp[(i + 1) % n], B = Pp[(i + n - 1) % n], u = G.u;
    const near = Math.min(dist(V, A), dist(V, B));
    arcSp(sp, key, V, A, B, { r:o.r || Math.min(u * 1.2, near * .3), c:o.c, fill:o.fill, lab:o.lab, fs:o.fs || u * .8, lc:o.lc || o.c, o:o.o, sw:o.sw });
  }
  /* an angle at V from heading a0 turning anticlockwise through t degrees (model headings), drawn with radius r */
  function turnArc(sp, key, V, a0, t, o){
    const P = add2(V, mul2(dirS(a0), o.near)), Q = add2(V, mul2(dirS(a0 + t), o.near));
    arcSp(sp, key, V, P, Q, { r:o.r, c:o.c, fill:o.fill, lab:o.lab, fs:o.fs, lc:o.lc, o:o.o, sw:o.sw });
  }
  const perim = P => P.reduce((s, p, i) => s + dist(p, P[(i + 1) % P.length]), 0);
  /* the ends of the extended sides (model), so the frame holds them */
  function extEnds(P, closed){
    const n = P.length, avg = perim(P) / n, out = [];
    for(let i = closed === false ? 1 : 0; i < n; i++){ const prev = P[(i + n - 1) % n]; out.push(add2(P[i], mul2(norm(sub2(P[i], prev)), avg * .5 + .06))); }
    return out;
  }
  /* the exterior angles of a polygon: the incoming side extended (dashed), and the angle to the next side.
     st[i] = how much of corner i's angle is shown (0 to 1); vals = the values written when a whole angle shows */
  function extMarks(sp, P, F, st, o){
    o = o || {};
    const n = P.length, u = G.u, avg = perim(P) / n * F.s, op = o.o == null ? 1 : o.o;
    for(let i = 0; i < n; i++){
      if(!(st[i] > 0)) continue;
      const V = P[i], prev = P[(i + n - 1) % n], nx = P[(i + 1) % n];
      const hIn = hdg(sub2(V, prev)), hOut = hdg(sub2(nx, V)), e = angN(hOut - hIn);
      const Vs = F.P(V), Ls = o.extL || avg * .5, Xs = add2(Vs, mul2(dirS(hIn), Ls)), sideL = dist(Vs, F.P(nx));
      const col = o.col ? o.col(i) : PC(i);
      sp.push(lnS("xl" + i, Vs, Xs, col, { sw:2, dash:"6 5", z:1, o:op }));
      const r = o.r || Math.min(u * 1.55, Math.min(Ls, sideL) * .42);
      turnArc(sp, "xa" + i, Vs, hIn, e * Math.min(1, st[i]), { near:Math.max(r * 2.2, Math.min(Ls, sideL)), r, c:col, fill:o.nofill ? null : PF(i), o:op,
        lab:st[i] >= 1 && o.vals ? HIDE("v:e" + i, o.vals[i] + "°") : st[i] >= 1 && o.labs ? o.labs[i] : null, fs:o.fs || u * .8, lc:o.lc ? o.lc(i) : col, sw:2.2 });
    }
  }

  /* ---------------- the little walker (seen from above) ---------------- */
  function walkerSvg(p, h, ph, s){
    const sw = Math.sin(ph * Math.PI * 2) * .3 * s, f1v = v => v.toFixed(1);
    return `<g transform="translate(${f1v(p[0])} ${f1v(p[1])}) rotate(${(-h).toFixed(1)})">` +
      `<ellipse cx="${f1v(s * .1 + sw)}" cy="${f1v(-.26 * s)}" rx="${f1v(.3 * s)}" ry="${f1v(.15 * s)}" fill="#334155"/>` +
      `<ellipse cx="${f1v(s * .1 - sw)}" cy="${f1v(.26 * s)}" rx="${f1v(.3 * s)}" ry="${f1v(.15 * s)}" fill="#334155"/>` +
      `<circle cx="${f1v(-sw * .7)}" cy="${f1v(-.64 * s)}" r="${f1v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/>` +
      `<circle cx="${f1v(sw * .7)}" cy="${f1v(.64 * s)}" r="${f1v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/>` +
      `<ellipse cx="0" cy="0" rx="${f1v(.36 * s)}" ry="${f1v(.6 * s)}" fill="#14b8a6" stroke="#0f766e" stroke-width="1.6"/>` +
      `<circle cx="${f1v(.06 * s)}" cy="0" r="${f1v(.34 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1.2"/>` +
      `<path d="M${f1v(.06 * s)} ${f1v(-.34 * s)} A${f1v(.34 * s)} ${f1v(.34 * s)} 0 0 0 ${f1v(.06 * s)} ${f1v(.34 * s)} Q${f1v(-.08 * s)} 0 ${f1v(.06 * s)} ${f1v(-.34 * s)}Z" fill="#7c4a24"/>` +
      `<circle cx="${f1v(.4 * s)}" cy="0" r="${f1v(.07 * s)}" fill="#c48a5c"/>` +
      `<path d="M${f1v(.78 * s)} ${f1v(-.2 * s)} L${f1v(1.02 * s)} 0 L${f1v(.78 * s)} ${f1v(.2 * s)}" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/></g>`;
  }
  function walkerS(sp, W, t, F, o){
    o = o || {};
    const w = walkAt(W, t), p = F.P(w.p), s = G.u * (o.size || 1.4);
    const ph = w.walked * F.s / (G.u * 1.6);
    sp.push({ t:"raw", k:"walker", svg:walkerSvg(p, w.h, ph, s), o:o.o == null ? 1 : o.o, z:4, own:!!o.own });
    return w;
  }

  /* ---------------- the turn dial: how far the walker has turned ---------------- */
  function dialPlan(res){
    const u = G.u, side = G.W > G.H * 1.25, r = clamp(Math.min(G.W, G.H) * .12, u * 2.2, u * 3.6);
    return side ? { side, r, right:r * 2 + u * 2.6 } : { side, r, bot:r * 2 + u * 3.4 };
  }
  function dialCentre(D, res){
    const u = G.u;
    if(D.side){ const top = (res.top || 0) + u * .6, bot = G.H - (res.bot || 0) - u * 1.6; return [G.W - (res.right || 0) - u * 1.3 - D.r, (top + bot) / 2]; }
    return [(G.W - (G.wide ? res.right || 0 : 0)) / 2, G.H - (res.bot || 0) - u * 2.1 - D.r];
  }
  /* secs: [{a0, a1, col}] in degrees turned (0 = the start); turned = how far so far */
  function dialSvg(c, r, h0, secs, turned, o){
    o = o || {};
    const f = v => v.toFixed(1), sa = d => dirS(h0 + d), at = (d, rr) => add2(c, mul2(sa(d), rr));
    let s = `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>`;
    secs.forEach(S0 => {
      const d = S0.a1 - S0.a0; if(d < .05) return;
      const p1 = at(S0.a0, r), p2 = at(S0.a1, r), lg = d > 180 ? 1 : 0;
      if(d >= 359.95) s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="${S0.col}" opacity="${S0.op || .82}"/>`;
      else s += `<path d="M${f(c[0])} ${f(c[1])} L${f(p1[0])} ${f(p1[1])} A${f(r)} ${f(r)} 0 ${lg} 0 ${f(p2[0])} ${f(p2[1])}Z" fill="${S0.col}" opacity="${S0.op || .82}" stroke="#fff" stroke-width="1.2"/>`;
    });
    const st = at(0, r * 1.18), st0 = at(0, r * .2);
    s += `<line x1="${f(st0[0])}" y1="${f(st0[1])}" x2="${f(st[0])}" y2="${f(st[1])}" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    const nd = at(turned, r * .86), hb = add2(c, mul2(sa(turned), r * .62)), nn = dirS(h0 + turned + 90);
    s += `<line x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(nd[0])}" y2="${f(nd[1])}" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${f(nd[0])} ${f(nd[1])} L${f(hb[0] + nn[0] * r * .13)} ${f(hb[1] + nn[1] * r * .13)} L${f(hb[0] - nn[0] * r * .13)} ${f(hb[1] - nn[1] * r * .13)}Z" fill="#0f172a"/>`;
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * .09)}" fill="#0f172a"/>`;
    const fs = G.u * .95, big = o.over ? COL.red : turned >= 359.5 && turned <= 360.5 ? COL.ans : COL.ink;
    s += `<text x="${f(c[0])}" y="${f(c[1] + r + fs * 1.15)}" font-size="${f(fs)}" text-anchor="middle" class="mt halo" fill="${big}">turned ${vs(Math.round(turned * 10) / 10)}°</text>`;
    return s;
  }
  function dialS(sp, c, r, h0, secs, turned, o){ sp.push({ t:"raw", k:"dial", svg:dialSvg(c, r, h0, secs, turned, o), o:o && o.op != null ? o.op : 1, z:2, own:!!(o && o.own) }); }
  /* the sectors of a walk so far, one per turn, coloured by corner */
  function walkSecs(W, w, col){
    const out = []; let acc = 0;
    W.legs.filter(l => l.k === "t").forEach((l, j) => {
      const f = j < w.done ? 1 : w.cur && j === w.done ? w.cur.f : 0;
      if(f > 0){ const c = col(l, j); out.push({ a0:Math.min(acc, 360), a1:Math.min(acc + l.e * f, 360), col:c }); if(acc + l.e * f > 360) out.push({ a0:Math.max(acc, 360) - 360, a1:acc + l.e * f - 360, col:COL.red, op:.55 }); }
      acc += l.e * f;
    });
    return out;
  }

  /* ---------------- tab 1: cut it into triangles ---------------- */
  const T1C = "#2563eb";
  function newLive(tab){ const R = S.R; S.live = { tab, P:R.P.map(p => p.slice()), t:1, n0:R.n }; }
  function parEnds(P){ const d = norm(sub2(P[1], P[0])), L = dist(P[0], P[1]) * .62; return [add2(P[2], mul2(d, -L)), add2(P[2], mul2(d, L))]; }
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 1)) newLive(1);
    const P = live ? S.live.P : R.P, n = P.length;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.2, b:2.2 }, res));
    const fitPts = R.n === 3 ? P.concat(parEnds(R.P)) : P;
    const F = live ? liveFit(P, box) : fitTo(fitPts, box);
    const Pp = P.map(F.P), cen = cenOf(Pp);
    const cutting = !live && R.n > 3 && atS(k, "cut") && !atS(k, "other"), triStep = !live && isS(k, "tri"), other = !live && isS(k, "other");
    sp.push(pgS("poly", Pp, { fill:cutting ? "rgba(255,255,255,0)" : COL.oF, c:COL.ink, sw:2.6, z:1 }));
    const L = LET.slice(0, n).split("");
    L.forEach((l, i) => sp.push(vLab("L" + i, Pp, i, l, { fs:u * .95, pri:3, off:live ? u * 1.75 : null })));
    /* the triangles from corner A */
    if(cutting){
      const m = n - 3, e = isS(k, "cut") ? G.e : 1;
      for(let j = 0; j < m; j++){
        const f = m ? seg(e, j / m, (j + 1) / m) : 1;
        if(f > 0) sp.push(Object.assign(lnS("dg" + j, Pp[0], lerp2(Pp[0], Pp[j + 2], f), PC(j), { sw:2.4, z:1 }), { own:isS(k, "cut") }));
      }
      for(let j = 0; j < n - 2; j++){
        const f = m ? seg(e, Math.min(j, m - 1) / m, (Math.min(j, m - 1) + 1) / m) : 1;
        const T = [Pp[0], Pp[j + 1], Pp[j + 2]];
        sp.push(Object.assign(pgS("tf" + j, T, { fill:PF(j), c:"none", z:0, o:f }), { own:isS(k, "cut") }));
        if(triStep){
          const tc = cenOf(T);
          sp.push(txS("t180" + j, tc[0], tc[1] + u * .3, "180°", { fs:u * .82, c:PC(j), pri:6, cls:"mt" }));
          [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([a, b, c]) => arcSp(sp, `ta${j}_${a}`, T[a], T[b], T[c], { r:Math.min(u * .95, Math.min(dist(T[a], T[b]), dist(T[a], T[c])) * .28), c:PC(j), sw:2.4 }));
        }
      }
    }
    /* a point inside, joined to every corner */
    if(other){
      const O = F.P(R.O);
      Pp.forEach((p, i) => sp.push(lnS("sp" + i, O, p, COL.kD, { sw:1.8, dash:"5 4", z:1 })));
      sp.push(dotS("O", O, COL.kD, u * .28));
      arcSp(sp, "Oc", O, add2(O, [u * 3, 0]), add2(O, [u * 3, -.001]), { r:u * 1.05, c:COL.red, sw:2.4 });
      sp.push({ t:"raw", k:"Ocirc", svg:`<circle cx="${O[0].toFixed(1)}" cy="${O[1].toFixed(1)}" r="${(u * 1.05).toFixed(1)}" fill="${COL.redF}" stroke="${COL.red}" stroke-width="2.2"/>`, z:2 });
      sp.push(txS("O360", O[0], O[1] - u * 1.5, "360°", { fs:u * .86, c:COL.red, pri:7, cls:"mt" }));
    }
    /* the triangle: the line through C, and the angles of A and B carried to C */
    if(R.n === 3 && !live){
      const [A, B, C] = Pp, d = norm(sub2(B, A)), Lp = dist(A, B) * .62 * 1;
      const E1 = F.P(parEnds(R.P)[0]), E2 = F.P(parEnds(R.P)[1]);
      if(atS(k, "par")){
        sp.push(lnS("par", E1, E2, COL.p[2], { sw:2.4, z:1 }));
        chevS(sp, "pv1", lerp2(A, B, .5), d, COL.p[2], 1);
        chevS(sp, "pv2", lerp2(C, E2, .55), d, COL.p[2], 1);
        const at = isS(k, "par") ? 0 : 1;
        const rr = Math.min(u * 1.5, Math.min(dist(A, B), dist(A, C), dist(B, C)) * .3);
        if(at) arcSp(sp, "cA", C, sub2(C, mul2(d, 80)), A, { r:rr, c:PC(0), fill:PF(0), lab:R.ang[0] + "°", fs:u * .84, sw:2.4 });
        else arcSp(sp, "cA", A, B, C, { r:rr, c:PC(0), fill:PF(0), sw:2.4 });
        if(at) arcSp(sp, "cB", C, add2(C, mul2(d, 80)), B, { r:rr, c:PC(1), fill:PF(1), lab:R.ang[1] + "°", fs:u * .84, sw:2.4 });
        else arcSp(sp, "cB", B, C, A, { r:rr, c:PC(1), fill:PF(1), sw:2.4 });
      }
      if(atS(k, "line")){
        const rr = u * 2.3, a0 = Math.atan2(-d[1], -d[0]), f = v => v.toFixed(1);
        const p1 = add2(C, mul2(d, -rr)), p2 = add2(C, mul2(d, rr));
        sp.push({ t:"raw", k:"strA", svg:`<path d="M${f(p2[0])} ${f(p2[1])} A${f(rr)} ${f(rr)} 0 0 1 ${f(p1[0])} ${f(p1[1])}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="5 4"/>`, z:2 });
        const below = add2(C, mul2([-d[1], d[0]], rr + u * .9));
        sp.push(txS("str180", below[0], below[1] + u * .3, "180°", { fs:u * .95, c:COL.ans, pri:8, cls:"mt" }));
      }
    }
    /* the angles of the polygon */
    const showA = live ? shownAngles(P).int : R.ang;
    const labOn = live || atS(k, "angles");
    const arcO = triStep ? 0 : 1;
    const tri3 = R.n === 3 && !live, rr3 = tri3 ? Math.min(u * 1.5, Math.min(dist(Pp[0], Pp[1]), dist(Pp[0], Pp[2]), dist(Pp[1], Pp[2])) * .3) : null;
    for(let i = 0; i < n; i++){
      const nr = Math.min(dist(Pp[i], Pp[(i + 1) % n]), dist(Pp[i], Pp[(i + n - 1) % n]));
      const c3 = tri3 && i < 2 ? PC(i) : T1C;
      intArc(sp, "a" + i, Pp, i, { c:c3, fill:tri3 && i < 2 ? PF(i) : "rgba(37,99,235,.08)", lab:labOn ? (live ? showA[i] + "°" : HIDE("v:a" + i, showA[i] + "°")) : null, o:arcO, sw:2.2, lc:tri3 && i < 2 ? c3 : COL.ink, r:live ? Math.min(u * 1.75, nr * .32) : tri3 ? rr3 : null });
    }
    if(live){
      Pp.forEach((p, i) => sp.push(hdlS("h" + i, p, COL.kD)));
      G.lv = { F, kind:"t1", Pp };
    }
    return sp;
  }

  /* ---------------- tab 2: exterior angles ---------------- */
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 2)) newLive(2);
    const P = live ? S.live.P : R.P, n = P.length;
    const D = dialPlan(res);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.4, b:2.4 }, res, { right:(res.right || 0) + (D.right || 0), bot:(res.bot || 0) + (D.bot || 0) }));
    const shrink = !live && atS(k, "shrink") && !atS(k, "pair"), sh = !live && isS(k, "shrink") ? G.e : shrink ? 1 : 0;
    const fp = P.concat(extEnds(P));
    const F = live ? liveFit(fp, box) : fitTo(fp, box);
    const O = cenOf(P), Ps = P.map(p => lerp2(p, O, sh * .985)), Pp = Ps.map(F.P);
    const vals = live ? shownAngles(P) : { ext:R.ext, int:R.ang };
    const W = live ? walkPlan(P, null) : R.W;
    sp.push(pgS("poly", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1, o:1 - sh * .8 }));
    const L = LET.slice(0, n).split("");
    if(!atS(k, "pair") || live) L.forEach((l, i) => sp.push(vLab("L" + i, Pp, i, l, { fs:u * .95, pri:3, o:1 - sh, off:live ? u * 1.75 : null })));
    const walking = !live && isS(k, "walk"), tw = walking ? S.pr : 1;
    /* how much of each corner's exterior angle is shown */
    const st = Array(n).fill(0);
    if(live) st.fill(1);
    else if(atS(k, "walk")){
      if(walking){ const w = walkAt(W, tw); W.legs.filter(l => l.k === "t").forEach((l, j) => { st[l.c] = j < w.done ? 1 : w.cur && j === w.done ? Math.max(.001, w.cur.f) : 0; }); }
      else st.fill(1);
    } else if(atS(k, "def")) st[1] = 1;
    const own = walking || isS(k, "shrink");
    if(atS(k, "pair") && !live && !isS(k, "opp")){
      for(let i = 0; i < n; i++) intArc(sp, "ia" + i, Pp, i, { c:COL.muted, fill:"rgba(100,116,139,.10)", lab:vals.int[i] + "°", fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    if(st.some(v => v > 0)){
      const rW = lerp(Math.min(u * 1.55, perim(P) / n * F.s * .22), Math.min(u * 3.8, box.h * .26), sh);
      const opts = { vals:(atS(k, "walk") || live) ? vals.ext : null, fs:u * (atS(k, "pair") ? .74 : .82) };
      if(shrink){ opts.r = rW; opts.extL = rW * 1.25; }
      if(isS(k, "def") || (isS(k, "pred"))) opts.labs = { 1:isS(k, "def") ? "exterior angle" : `${vals.ext[1]}°` };
      if(isS(k, "opp")) opts.col = i => i === 2 ? COL.ans : COL.soft;
      const before = sp.length;
      extMarks(sp, Ps, F, st, opts);
      if(own) for(let j = before; j < sp.length; j++) sp[j].own = true;
    }
    if(isS(k, "def") || isS(k, "pred")){
      intArc(sp, "ia1", Pp, 1, { c:COL.muted, fill:"rgba(100,116,139,.10)", lab:isS(k, "def") ? "interior angle" : null, fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    if(isS(k, "opp")){
      [0, 1].forEach(i => intArc(sp, "ia" + i, Pp, i, { c:COL.ans, fill:COL.ansF, lab:vals.int[i] + "°", fs:u * .8, lc:COL.ans, sw:2.2 }));
      intArc(sp, "ia2", Pp, 2, { c:COL.muted, lab:vals.int[2] + "°", fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    /* the walker and the dial */
    const tW = live ? (S.live.t == null ? 1 : S.live.t) : walking ? tw : atS(k, "walk") ? 1 : 0;
    if(live || !atS(k, "shrink")) walkerS(sp, W, tW, F, { own:walking || live });
    if(live || ((atS(k, "pred") || atS(k, "walk")) && !atS(k, "pair"))){
      const w2 = walkAt(W, tW);
      dialS(sp, dialCentre(D, res), D.r, W.h0, tW > 0 ? walkSecs(W, w2, l => PC(l.c)) : [], tW > 0 ? w2.turned : 0, { own:walking || live });
    }
    if(live){
      Pp.forEach((p, i) => sp.push(hdlS("h" + i, p, COL.kD)));
      G.lv = { F, kind:"t2", Pp };
    }
    return sp;
  }

  /* ---------------- tab 3: regular polygons ---------------- */
  const T3C = ["#0d9488", "#5eead4"];
  /* a fit with a largest scale */
  function fitMax(pts, box, sMax){
    const bb = bb2(pts), bw = Math.max(1e-6, bb.x1 - bb.x0), bh = Math.max(1e-6, bb.y1 - bb.y0);
    const s = Math.min(box.w / bw, box.h / bh, sMax), ox = box.x + (box.w - bw * s) / 2 - bb.x0 * s, oy = box.y + (box.h - bh * s) / 2 + bb.y1 * s;
    return { s, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  const blendF = (A, B, z) => ({ s:lerp(A.s, B.s, z), P:p => lerp2(A.P(p), B.P(p), z), M:B.M });
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), P = R.P, closed = R.ok;
    const D = dialPlan(res);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.4, b:2.4 }, res, { right:(res.right || 0) + (D.right || 0), bot:(res.bot || 0) + (D.bot || 0) }));
    const n = P.length, W = R.W, kind = R.kind;
    const Fall = fitTo(P.concat(extEnds(P, closed)), box);
    const walking = isS(k, "walk"), after = atS(k, "walk") && !walking;
    /* before the walk (how many sides? can it?) the board looks at one corner; the walk starts by pulling back to the whole path */
    let F = Fall, z = 1;
    if(kind !== "fwd"){
      z = walking ? ease(seg(S.pr, 0, .16)) : after ? 1 : 0;
      if(z < 1){ const ce = add2(P[1], mul2(norm(sub2(P[1], P[0])), .62)); F = blendF(fitMax([P[0], P[1], P[2], ce, add2(P[0], [0, -.25])], box, Fall.s * 3.2), Fall, z); }
    }
    const tw = walking ? (kind !== "fwd" ? seg(S.pr, .16, 1) : S.pr) : after ? 1 : 0;
    const w = walkAt(W, tw), Pp = P.map(F.P);
    const full = kind === "fwd" || after;
    const sides = closed ? n : n - 1;
    for(let i = 0; i < sides; i++){
      const a = Pp[i], b = Pp[(i + 1) % n];
      let f;
      if(full) f = 1;
      else if(walking) f = w.side >= 0 ? (i < w.side ? 1 : i === w.side ? w.f : 0) : i < w.done + (w.cur ? 1 : 0) ? 1 : 0;
      else f = i < 2 ? 1 : 0;
      if(f > 0) sp.push(Object.assign(lnS("s" + i, a, lerp2(a, b, f), COL.ink, { sw:2.6, z:1 }), { own:walking }));
    }
    if(full && closed) sp.push(pgS("pf", Pp, { fill:COL.oF, c:"none", z:0 }));
    const e = R.e, turns = W.legs.filter(l => l.k === "t");
    const lc = () => COL.kD;
    if(closed){
      const st = Array(n).fill(0);
      if(walking) turns.forEach((l, j) => { st[l.c % n] = j < w.done ? 1 : w.cur && j === w.done ? Math.max(.001, w.cur.f) : 0; });
      else if(after) st.fill(1);
      else if(kind === "fwd"){ if(atS(k, "ext")) st.fill(1); }
      else st[1] = 1;
      const knownE = kind === "fwd" || !(kind === "back" && R.given === "int" && !atS(k, "ext")) && !(kind === "can" && !atS(k, "ext"));
      const labs = {}; for(let i = 0; i < n; i++) labs[i] = (n <= 9 || i === 1) ? (knownE || i !== 1 ? HIDE("v:e", `${vs(e)}°`) : "?") : "";
      if(!knownE) labs[1] = "?";
      const before = sp.length;
      extMarks(sp, P, F, st, { labs, col:i => T3C[i % 2], lc, fs:u * .8 });
      if(walking) for(let j = before; j < sp.length; j++) sp[j].own = true;
    } else {
      /* an open walk: the exterior angle at each corner reached; the last one, past a full turn, in red */
      const before = sp.length;
      for(let i = 1; i < n; i++){
        const j = i - 1, s = walking ? (j < w.done ? 1 : w.cur && j === w.done ? w.cur.f : 0) : after ? 1 : i === 1 ? 1 : 0;
        if(!(s > 0)) continue;
        const last = false, V = Pp[i], hIn = hdg(sub2(P[i], P[i - 1])), Ls = dist(Pp[i], Pp[i - 1]) * .5, Xs = add2(V, mul2(dirS(hIn), Ls)), col = T3C[j % 2];
        sp.push(lnS("xl" + i, V, Xs, col, { sw:2, dash:"6 5", z:1 }));
        const r = Math.min(u * 1.3, Ls * .5);
        const lab = s >= 1 && !last ? (i === 1 && !atS(k, "ext") ? "?" : `${vs(e)}°`) : null;
        turnArc(sp, "xa" + i, V, hIn, e * s, { near:Math.max(r * 2.2, Ls), r, c:col, fill:last ? COL.redF : "rgba(13,148,136,.18)", lab, fs:u * .78, lc:COL.kD });
      }
      if(walking) for(let j = before; j < sp.length; j++) sp[j].own = true;
    }
    /* the interior angle at corner 1 */
    if(!(atS(k, "walk") && kind !== "fwd")){
      const knownI = kind === "fwd" ? atS(k, "int") : kind === "back" ? (R.given === "int" || atS(k, "int")) : true;
      if(kind !== "fwd" || atS(k, "int")) intArc(sp, "ia1", Pp, 1, { c:COL.ans, fill:COL.ansF, lab:knownI ? `${vs(R.int)}°` : "?", fs:u * .84, lc:knownI ? COL.ans : COL.unk, sw:2.2 });
    }
    /* the walker and the dial */
    walkerS(sp, W, tw, F, { own:walking || (kind !== "fwd" && !after) });
    if(atS(k, "walk") || atS(k, "turns") || kind === "fwd"){
      let secs, turned;
      const ghost = () => { if(closed) return; const a0 = R.m * e, a1 = a0 + e; secs.push({ a0:Math.min(a0, 360), a1:Math.min(a1, 360), col:COL.red, op:.3 }); if(a1 > 360) secs.push({ a0:0, a1:a1 - 360, col:COL.red, op:.3 }); };
      if(atS(k, "walk")){ secs = walkSecs(W, w, (l, j) => T3C[j % 2]); turned = w.turned; if(after) ghost(); }
      else if(kind === "fwd"){ secs = []; turned = 0; }
      else { secs = []; let acc = 0; const m = closed ? R.n : R.m; for(let j = 0; j < m; j++){ secs.push({ a0:acc, a1:acc + e, col:T3C[j % 2] }); acc += e; } turned = acc; ghost(); }
      dialS(sp, dialCentre(D, res), D.r, W.h0, secs, turned, { own:walking });
    }
    if(!closed && after){
      const a = Pp[0], b = Pp[n - 1];
      sp.push(lnS("gap", a, b, COL.unk, { sw:2.4, dash:"4 4", z:3 }));
      sp.push(dotS("g0", a, COL.unk, u * .26));
      const c = cenOf(Pp), m = mid(a, b), d = norm(sub2(m, c));
      sp.push(txS("gapL", m[0] + d[0] * u * 2.2, m[1] + d[1] * u * 2.2, "doesn't close", { fs:u * .82, cls:"ui", c:COL.unk, pri:7 }));
    }
    return sp;
  }

  /* ---------------- tab 4: reason it out ---------------- */
  const PUR = "#7c3aed";
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), fig = R.fig, chain = R.chain;
    const names = Object.keys(fig.pts), mp = names.map(nm => fig.pts[nm]);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.2, b:2.2 }, res));
    const F = fitTo(mp, box), Pt = {}; names.forEach(nm => { Pt[nm] = F.P(fig.pts[nm]); });
    const cen = cenOf(names.map(nm => Pt[nm]));
    (fig.fill || []).forEach((nm, i) => sp.push(pgS("fl" + i, nm.map(x => Pt[x]), { fill:i ? "rgba(13,148,136,.08)" : COL.oF, c:"none", z:0 })));
    fig.segs.forEach(([a, b], i) => sp.push(lnS("sg" + i, Pt[a], Pt[b], COL.ink, { sw:2.4, z:1 })));
    fig.par.forEach(([a, b], i) => chevS(sp, "pv" + i, lerp2(Pt[a], Pt[b], .32), sub2(Pt[b], Pt[a]), PUR, 1));
    fig.lab.forEach(nm => sp.push(nLab("n" + nm, Pt[nm], cen, nm, { fs:u * .95, pri:5 })));
    fig.ra.forEach(([v, a, b], i) => sp.push(raSp("ra" + i, Pt[v], Pt[a], Pt[b], { c:COL.line })));
    /* which step we are at: found[i] once its step is reached; cur = the step being worked on */
    const found = chain.map((c, i) => atS(k, "s" + i));
    let cur = -1; chain.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), atChain = atS(k, "chain");
    const idx = {}; chain.forEach((c, i) => { idx[c.k] = i; });
    const uses = cur >= 0 ? new Set(chain[cur].uses) : new Set();
    const ticks = fig.tick.slice();
    if(R.fam === "isoS" && found[1]) ticks.push(["A", "B", 1], ["A", "C", 1]);
    ticks.forEach(([a, b, nn], i) => tickS(sp, "tk" + a + b, Pt[a], Pt[b], nn, COL.ink));
    const arcPos = {};
    Object.keys(fig.ang).forEach(key => {
      const A = fig.ang[key], V = Pt[A.v], pa = Pt[A.a], pb = Pt[A.b];
      const near = Math.min(dist(V, pa), dist(V, pb));
      const ci = idx[key], isFound = ci != null && found[ci], isCur = ci === cur;
      let show = A.show === "given" || A.show === "x" || isFound || isCur;
      if(!show) return;
      if(A.val === 90 && A.show !== "x" && (isFound || A.show === "given")){ sp.push(raSp("rq" + key, V, pa, pb, { c:isFound ? COL.kD : COL.line })); arcPos[key] = add2(V, mul2(norm(add2(norm(sub2(pa, V)), norm(sub2(pb, V)))), u * .9)); if(isCur) sp.push(txS("q" + key, arcPos[key][0], arcPos[key][1], "", {})); }
      let col = COL.p[0], lab = A.val + "°", lc = COL.ink, sw = 2.2;
      if(A.show === "x"){ col = COL.unk; lab = A.name; lc = COL.unk; }
      if(isCur && ask){ col = COL.unk; lab = A.show === "x" ? A.name : "?"; lc = COL.unk; sw = 3; }
      else if(isFound){ col = R.find.includes(A.name) ? COL.ans : COL.kD; lab = A.show === "x" ? `${A.name} = ${A.val}°` : `${A.val}°`; lc = col; }
      if(uses.has(key) && !isCur){ col = PUR; lc = PUR; sw = 3; }
      const r = Math.min(u * (A.show === "x" && R.fam === "two" ? 1.7 : 1.45), near * .3);
      if(!(A.val === 90 && A.show !== "x" && (isFound || A.show === "given"))) arcSp(sp, "g" + key, V, pa, pb, { r, c:col, fill:isCur || isFound ? (col === COL.ans ? COL.ansF : col === COL.unk ? COL.unkF : "rgba(13,148,136,.10)") : null, lab, fs:u * (lab === "?" || /^[a-z]$/.test(lab) ? 1.05 : .92), lc, sw });
      const bis = norm(add2(norm(sub2(pa, V)), norm(sub2(pb, V))));
      arcPos[key] = arcPos[key] || add2(V, mul2(bis, r));
    });
    /* lengths */
    Object.keys(fig.len).forEach(key => {
      const Ln = fig.len[key], a = Pt[Ln.a], b = Pt[Ln.b];
      const ci = chain.findIndex(c => c.side), isFound = Ln.unk && ci >= 0 && found[ci];
      const h = Ln.unk ? (isFound ? `x = ${vs(Ln.val)} cm` : "x cm") : Ln.h;
      sp.push(sLab("ln" + key, a, b, cen, h, { fs:u * .86, pri:6, c:Ln.unk ? (isFound ? COL.ans : COL.unk) : COL.ink }));
      if(Ln.unk) arcPos.x = mid(a, b);
    });
    /* the chain: arrows from the angles used to the one found */
    const arrow = (key, from, to, col, op) => {
      const p = arcPos[from], q = arcPos[to]; if(!p || !q || dist(p, q) < u * 3) return;
      const m = mid(p, q), d = norm(sub2(q, p)), nn = [-d[1], d[0]], bend = Math.min(u * 2.2, dist(p, q) * .22);
      const c = add2(m, mul2(nn, bend)), f = v => v.toFixed(1);
      const end = lerp2(c, q, .88), tip = sub2(q, mul2(norm(sub2(q, c)), u * .5)), dd = norm(sub2(tip, end)), n2 = [-dd[1], dd[0]], hl = u * .5;
      const head = `M${f(tip[0])} ${f(tip[1])}L${f(tip[0] - dd[0] * hl + n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl + n2[1] * hl * .45)}L${f(tip[0] - dd[0] * hl - n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl - n2[1] * hl * .45)}Z`;
      sp.push({ t:"raw", k:key, svg:`<path d="M${f(p[0])} ${f(p[1])} Q${f(c[0])} ${f(c[1])} ${f(tip[0])} ${f(tip[1])}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="6 4" opacity="${op}"/><path d="${head}" fill="${col}" opacity="${op}"/>`, z:3 });
      return [.25 * p[0] + .5 * c[0] + .25 * tip[0], .25 * p[1] + .5 * c[1] + .25 * tip[1]];
    };
    const badge = (key, q, i) => { const f = v => v.toFixed(1), rr = u * .62; sp.push({ t:"raw", k:key, svg:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${PUR}" stroke="#fff" stroke-width="2"/><text x="${f(q[0])}" y="${f(q[1] + rr * .42)}" font-size="${f(rr * 1.2)}" text-anchor="middle" class="ui" fill="#fff" font-weight="900">${i + 1}</text>`, z:4 }); };
    chain.forEach((c, i) => {
      const at = isS(k, "s" + i) || isS(k, "r" + i);
      let mids = [];
      if((at || atChain) && c.uses.length && c.uses.length <= 3) c.uses.forEach(uk => { const m = arrow(`ar${i}_${uk}`, uk, c.side ? "x" : c.k, PUR, at ? .9 : .6); if(m) mids.push(m); });
      if(atChain && found[i]) mids.forEach((q, j) => badge(`bd${i}_${j}`, q, i));
    });
    return sp;
  }

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q, R = S.R;
    if(q.tab === 3 && q.kind !== "fwd") return "";
    const W = 440, H = 230;
    Object.assign(G, { W, H, u:12.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl" || s.k === "walker" || s.k === "dial") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.sides = [];
    const f = [null, sc1, sc2, sc3, sc4][q.tab];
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
  const big = (h, f) => `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * (f || 1.3)).toFixed(0)}px">${h}</span></div>`;
  /* the angle sums, a row for each number of sides */
  function sumTable(n){
    const rows = S.st4 ? [3, 4] : [3, 4, 5, 6, 7, 8].concat(n > 8 ? [n] : []);
    let h = `<table class="tt"><tr><th>Sides</th><th>Triangles</th><th>Angle sum</th></tr>`;
    rows.forEach(r => { h += `<tr class="${r === n ? "on" : ""}"><td class="tn">${r}</td><td class="tn">${r - 2}</td><td class="tn">${(r - 2)} × 180° = ${angSum(r)}°</td></tr>`; });
    if(!S.st4) h += `<tr class="gen"><td class="tn">${LV("n")}</td><td class="tn">${LV("n")} − 2</td><td class="tn">(${LV("n")} − 2) × 180°</td></tr>`;
    return h + `</table>`;
  }
  function liveVals(){ return shownAngles(S.live.P); }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id || G.card) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const voteSt = (key, ok) => S.vote == null ? "" : String(key) === String(S.vote) ? (String(key) === String(ok) ? " ok" : " no") : String(key) === String(ok) ? " ok" : "";
    const cornerBtns = n => `<div class="ovBtns"><button type="button" class="ovChip" data-act="less"${n <= 3 ? " disabled" : ""}>− corner</button><button type="button" class="ovChip" data-act="more"${n >= 12 ? " disabled" : ""}>+ corner</button><button type="button" class="ovChip" data-act="reset">Start again</button></div>`;
    if(q.tab === 1){
      if(id === "pred") top("pred", `<div class="ovRow"><span class="ovAsk">They add to</span>${R.opts.map(v => chip("vote", v, v + "°", voteSt(v, R.S))).join("")}</div>`);
      if(id === "sum") top("sum", big(`(${R.n} − 2) × 180° = ${HIDE("v:S", R.S + "°")}`));
      if(id === "line") top("line", big(`${ANG("A")} + ${ANG("B")} + ${ANG("C")} = 180°`, 1.15));
      if(id === "table") side("table", cardWrap(`<div class="ovNote">${S.st4 ? "Angle sums" : "Every extra side, one more triangle"}</div>${sumTable(R.n)}`, .84), G.u * 10);
      if(id === "other") top("other", big(`${R.n} × 180° − 360° = ${HIDE("v:S", R.S + "°")}`));
      if(id === "drag"){
        const L = S.live || { P:R.P }, n = L.P.length, v = shownAngles(L.P).int;
        let h = `<div class="ovNote">${cap(polyName(n))}: ${n} corners</div><div class="liveBig">(${n} − 2) × 180° = <b>${angSum(n)}°</b></div>`;
        h += `<div class="ovNote" style="margin-top:.35em;line-height:1.4">The angles add to ${v.reduce((s, a) => s + a, 0)}°.</div>` + cornerBtns(n);
        side("drag", cardWrap(h), G.u * 8);
      }
    }
    if(q.tab === 2){
      if(id === "pred") top("pred", `<div class="ovRow"><span class="ovAsk">It turns</span>${R.optsT.map(v => chip("vote", v, v, voteSt(v, "360°"))).join("")}</div>`);
      if(id === "add") top("add", big(R.ext.map((e, i) => CS(i, HIDE("v:e" + i, e + "°"))).join(" + ") + " = 360°", R.n > 6 ? 1.0 : 1.2));
      if(id === "pair") top("pair", big(`${R.n} × 180° − 360° = ${R.S}° = (${R.n} − 2) × 180°`, 1.05));
      if(id === "opp") top("opp", big(`${ANG("A")} + ${ANG("B")} = ${R.ang[0]}° + ${R.ang[1]}° = ${R.ext[2]}°`, 1.1));
      if(id === "drag"){
        const L = S.live || { P:R.P }, n = L.P.length, v = shownAngles(L.P).ext;
        let h = `<div class="ovNote">The exterior angles</div><div class="liveBig">${v.join("° + ")}° = <b>360°</b></div>`;
        h += `<div class="ovBtns"><button type="button" class="ovChip go" data-act="walk">Walk round &#9656;</button></div>` + cornerBtns(n);
        side("drag", cardWrap(h, n > 7 ? .82 : .92), G.u * 9);
      }
    }
    if(q.tab === 3){
      if(id === "pick") top("pick", `<div class="ovRow"><span class="ovAsk">A regular polygon with ${R.int}° angles?</span>${chip("vote", "yes", "it can", voteSt("yes", R.ok ? "yes" : "no"))}${chip("vote", "no", "it can't", voteSt("no", R.ok ? "yes" : "no"))}</div>`);
      if(id === "turns"){
        if(R.kind === "can" && !R.ok) top("turns", big(`360° ÷ ${R.e}° ${isInt(R.nf * 100) ? "=" : "≈"} ${HIDE("v:n", vs(R.nf))}`));
        else top("turns", big(`360° ÷ ${R.e}° = ${HIDE("v:n", String(R.n))}`));
      }
      if(id === "ext" && R.kind === "fwd") top("ext", big(`360° ÷ ${R.n} ${HIDE("v:e", eqT(R.e))}`));
      if(id === "int" && R.kind !== "can") top("int", big(`180° − ${vs(R.e)}° ${HIDE("v:int", eqT(R.int))}`));
      if(id === "verdict") top("verdict", `<div class="ovRow"><span class="verdict ${R.ok ? "eq" : "ne"}">${R.ok ? `Yes: a regular ${polyName(R.n)}` : `No: ${isInt(R.nf * 100) ? "" : "about "}${vs(R.nf)} sides isn't possible`}</span></div>`);
    }
    if(q.tab === 4){
      const ch = R.chain, cur = ch.findIndex((c, i) => id === "r" + i || id === "s" + i);
      if(id === "given" || id === "card") top("task", `<div class="ovRow"><span class="ovAsk">${R.words}</span><span class="ovTask">${R.ask}</span></div>`);
      else if(cur >= 0 && id === "r" + cur){
        const c = ch[cur], v = S.votes[cur], nm = c.side ? "x" : c.name;
        const st = r => v == null ? "" : r === v ? (r === c.r ? " ok" : " no") : r === c.r ? " ok" : "";
        top("why", `<div class="ovRow"><span class="ovAsk">Which reason gives ${NAMEH(nm)}?</span>${c.opts.map(r => `<button type="button" class="ovChip${st(r)}" data-act="why" data-i="${cur}" data-v="${r}">${RS[r].t}</button>`).join("")}</div>`);
      }
      else if(cur >= 0){
        const c = ch[cur];
        top("why", `<div class="ovRow"><span class="rsn">${RS[c.r].full}</span></div>`);
      }
      else if(id === "chain"){
        const last = ch.filter(c => R.find.includes(c.name));
        top("task", `<div class="ovRow"><span class="ovAsk">${R.ask}</span><span class="verdict eq">${last.map(c => c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.val}°`).join(", ")}</span></div>`);
      }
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
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get CS(){ return CS; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get FAMS(){ return FAMS; },
      get FAM_ALL(){ return FAM_ALL; },
      get FAM_NAME(){ return FAM_NAME; },
      get FIG(){ return FIG; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LET(){ return LET; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PAL(){ return PAL; },
      get PALF(){ return PALF; },
      get PC(){ return PC; },
      get PF(){ return PF; },
      get PNAME(){ return PNAME; },
      get PT(){ return PT; },
      get PUR(){ return PUR; },
      get RAT(){ return RAT; },
      get REG_BACK(){ return REG_BACK; },
      get REG_FWD(){ return REG_FWD; },
      get RS(){ return RS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get T1C(){ return T1C; },
      get T3C(){ return T3C; },
      get TABS(){ return TABS; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get aPoly(){ return aPoly; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angMk(){ return angMk; },
      get angN(){ return angN; },
      get angRange(){ return angRange; },
      get angSum(){ return angSum; },
      get anglesOf(){ return anglesOf; },
      get arcSp(){ return arcSp; },
      get areaOf(){ return areaOf; },
      get arwLab(){ return arwLab; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bb2(){ return bb2; },
      get bbox(){ return bbox; },
      get big(){ return big; },
      get blend(){ return blend; },
      get blendF(){ return blendF; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcShow(){ return calcShow; },
      get canNo(){ return canNo; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get chainLine(){ return chainLine; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get convexOK(){ return convexOK; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get dialCentre(){ return dialCentre; },
      get dialPlan(){ return dialPlan; },
      get dialS(){ return dialS; },
      get dialSvg(){ return dialSvg; },
      get dimSp(){ return dimSp; },
      get dirS(){ return dirS; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get enlarge(){ return enlarge; },
      get eqH(){ return eqH; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get extEnds(){ return extEnds; },
      get extMarks(){ return extMarks; },
      get f1(){ return f1; },
      get figExt(){ return figExt; },
      get figIso(){ return figIso; },
      get figIsoS(){ return figIsoS; },
      get figPar(){ return figPar; },
      get figPoly(){ return figPoly; },
      get figQuad(){ return figQuad; },
      get figReg(){ return figReg; },
      get figTwo(){ return figTwo; },
      get findMatch(){ return findMatch; },
      get fitMax(){ return fitMax; },
      get fitTo(){ return fitTo; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get gridBox(){ return gridBox; },
      get gridS(){ return gridS; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get inPoly(){ return inPoly; },
      get inSideLab(){ return inSideLab; },
      get intArc(){ return intArc; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kText(){ return kText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenText(){ return lenText; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liveFit(){ return liveFit; },
      get liveVals(){ return liveVals; },
      get lnS(){ return lnS; },
      get lowest(){ return lowest; },
      get makeFam(){ return makeFam; },
      get makeQ(){ return makeQ; },
      get maps(){ return maps; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get nLab(){ return nLab; },
      get newLive(){ return newLive; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get openPath(){ return openPath; },
      get orient(){ return orient; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get parEnds(){ return parEnds; },
      get perim(){ return perim; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get pickN(){ return pickN; },
      get plain(){ return plain; },
      get pointIn(){ return pointIn; },
      get polyGen(){ return polyGen; },
      get polyName(){ return polyName; },
      get poseOf(){ return poseOf; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get regPts(){ return regPts; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get roundTo(){ return roundTo; },
      get rowOf(){ return rowOf; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shownAngles(){ return shownAngles; },
      get shuffle(){ return shuffle; },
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
      get sub2(){ return sub2; },
      get sumTable(){ return sumTable; },
      get termin(){ return termin; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get triFromBase(){ return triFromBase; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get turnArc(){ return turnArc; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get vLab(){ return vLab; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get walkAt(){ return walkAt; },
      get walkPlan(){ return walkPlan; },
      get walkSecs(){ return walkSecs; },
      get walkerS(){ return walkerS; },
      get walkerSvg(){ return walkerSvg; }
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
   SIMILAR TRIANGLES (scope simt) — tabs 4 (enough for similar?) and 5
   (which test?) of Enough to Be Sure, and two triangles side by side.
   ===================================================================== */
const KSET = { sweet:[eRAT(2), eRAT(3)], mild:[eRAT(2), eRAT(3), eRAT(3, 2), eRAT(1, 2)], medium:[eRAT(3, 2), eRAT(5, 2), eRAT(1, 2), eRAT(2), eRAT(3)], spicy:[eRAT(3, 2), eRAT(5, 2), eRAT(1, 2), eRAT(3)] };
const kOK = (vals, k) => vals.every(v => v == null || Number.isInteger(Math.round(v * k.v * 2 * 1e6) / 1e6));
/* ---------- tab 4: two triangles' facts ---------- */
function gen4s(cs, level){
  for(let t = 0; t < 60; t++){
    const T = eTriFor(cs); if(!T) continue;
    const k = pick(KSET[level]);
    if(!kOK([T.a, T.b, T.c], k)) continue;
    const q = Object.assign({ tab:4, k }, T);
    return { q, R:eDerive(q) };
  }
  return null;
}
const model4s = (g, stop) => modelOf("etb", g.q, g.R, etSet(4), stop, "facts", "Enough for similar?", { same:false, key:"s4:" + JSON.stringify(g.q) });
const STOP4 = ["facts", "first", "ratio", "third", "base", "ray"];
const ksWhy = k => k.v > 1 ? `enlarged with a scale factor of ${kPlain(k)}` : `reduced with a scale factor of ${kPlain(k)}`;
/* the scale factor from three pairs of sides (smallest with smallest) */
function sRatio(level){
  const g = gen4s("SSS", level); if(!g) return null;
  const q = g.q, k = q.k, A = [q.c, q.a, q.b], B = A.map(v => v * k.v);
  const shownB = shuffle(B.map((v, i) => ({ v, i })));
  const pic = GB.tris([{ P:GB.fromSides(q.a, q.b, q.c), names:["A", "B", "C"], sides:{ 0:vsN(q.c), 1:vsN(q.a), 2:vsN(q.b) } },
    { P:GB.pose(GB.fromSides(q.a * k.v, q.b * k.v, q.c * k.v), rnd(40, 150), Math.random() < .5), names:["P", "Q", "R"], sides:{ 0:vsN(q.c * k.v), 1:vsN(q.a * k.v), 2:vsN(q.b * k.v) } }],
    { W:560, H:210, aria:"Two triangles with their sides" });
  const so = A.slice().sort((x, y) => x - y), sb = B.slice().sort((x, y) => x - y);
  return ONE(Object.assign(model4s(g, ["facts", "first"]), { cat:"st-ratio", pic, same:false, frac:true, kf:{ n:k.n, d:k.d },
    q:`△ABC has sides ${andJ(A.map(vsN))} cm. △PQR has sides ${andJ(shownB.map(x => vsN(x.v)))} cm. Match smallest with smallest: the triangles are similar. What is the scale factor from △ABC to △PQR?`,
    pre:`${KV} =`, ans:k.v, dp:null,
    slips:[{ x:1 / k.v, msg:`That's △ABC's sides ÷ △PQR's. The scale factor from △ABC to △PQR is △PQR's side ÷ △ABC's matching side.` }, { x:sb[0] - so[0], msg:"That's how much longer, not how many times as long: divide." }],
    why:() => `Smallest with smallest: ${so.map((v, i) => `${vsN(sb[i])} ÷ ${vsN(v)}`).join(", ")}: all ${kPlain(k)}. The sides are in the same ratio (SSS), so △PQR is △ABC ${ksWhy(k)}.` }));
}
const POOL4 = { sweet:["AAA", "SSS", "AAA", "SSS"], mild:["AAA", "SSS", "SAS", "RHS", "SSA"], medium:["SAS", "RHS", "SSA", "SSS", "AAA"], spicy:["SAS", "RHS", "SSA", "SSS", "AAA"] };
const YES_S = cs => `Yes: ${cs}`, NOT_S = "No: two different shapes could fit";
function sEnough(level, cs0){
  const cs = cs0 || pick(POOL4[level]);
  const g = gen4s(cs, level); if(!g) return null;
  const q = g.q, k = q.k, notes = LVN[level] <= 1;
  const F1 = eFacts(cs, q, ["A", "B", "C"]).map(f => f.t + (f.note && notes ? ` (${f.note})` : "")), F2 = eFacts(cs, q, ["P", "Q", "R"], k.v).map(f => f.t + (f.note && notes ? ` (${f.note})` : ""));
  const test = E_TS.includes(cs), right = test ? YES_S(cs) : NOT_S;
  const pool = [YES_S("AAA"), YES_S("SSS"), YES_S("SAS"), YES_S("RHS"), NOT_S].filter(x => x !== right);
  const ang = s => s.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>");
  return MC(Object.assign(model4s(g, STOP4), { cat:"st-enough",
    q:`△ABC has ${andJ(F1.map(f => `<span class="nw">${ang(f)}</span>`))}. △PQR has ${andJ(F2.map(f => `<span class="nw">${ang(f)}</span>`))}. Is that enough to be sure the triangles are similar?`,
    opts:[right].concat(shuffle(pool).slice(0, 3)), two:true,
    why:() => test ? `${cs}: ${E_CNS[cs]}.` + (cs === "AAA" ? " Any triangle with these angles is the same shape." : ` Every ratio is ${kPlain(k)}.`) + ` So △ABC ~ △PQR.`
      : `The angle is not between the two pairs of sides (SSA): built from these facts, R could be in two places, and only one of the two triangles is the same shape. SSA is not a test.` }));
}
/* two angles each: is the third angle the same? */
function sThird(level){
  for(let t = 0; t < 40; t++){
    const A = 5 * rnd(7, 17), B = 5 * rnd(7, 17), C = 180 - A - B; if(C < 30 || C === 90 || A === B || B === C || A === C) continue;
    const yes = Math.random() < .6, C2 = yes ? C : C + pick([10, -10]), A2 = yes ? A : 180 - B - C2;
    if(A2 < 25) continue;
    const L2 = L3(), P1 = GB.fromSides(Math.sin(A * Math.PI / 180) * 7, Math.sin(B * Math.PI / 180) * 7, Math.sin(C * Math.PI / 180) * 7);
    /* △PQR shows ∠Q (= B) and ∠R; ∠P is to work out */
    const Q2 = GB.fromSides(Math.sin(A2 * Math.PI / 180) * 9, Math.sin(B * Math.PI / 180) * 9, Math.sin(C2 * Math.PI / 180) * 9);
    const pic = GB.tris([{ P:P1, names:["A", "B", "C"], angs:{ 0:{ lab:`${A}°`, n:1 }, 1:{ lab:`${B}°`, n:2 } } },
      { P:GB.pose(Q2, rnd(40, 140), Math.random() < .5), names:L2, angs:{ 1:{ lab:`${B}°`, n:2 }, 2:{ lab:`${C2}°`, n:3 } } }], { W:560, H:210, aria:"Two triangles with two angles each" });
    const right = yes ? `Yes (AAA): all three pairs of angles match` : `No: the third angles don't match`;
    const wr = yes ? [`No: only one pair of angles is marked equal`, `No: △${L2.join("")} is bigger`, `Can't tell without the sides`] : [`Yes (AAA): both have a ${B}° angle`, `Yes: they look the same shape`, `Can't tell without the sides`];
    return MC({ cat:"st-third", pic, q:`Are △ABC and △${L2.join("")} similar? Work out the third angle of each first.`, opts:[right].concat(wr), two:true,
      why:() => `The angles of a triangle add to 180°: ∠C = 180° − ${A}° − ${B}° = ${C}°, and ∠${L2[0]} = 180° − ${B}° − ${C2}° = ${A2}°. ` + (yes ? `All three angles match (equiangular), so the triangles are similar (AAA).` : `The angles don't all match, so the triangles are not similar.`) });
  }
  return null;
}
/* two triangles side by side, every side marked: similar or not? */
function sYN(level){
  for(let t = 0; t < 60; t++){
    const T = eTriFor("SSS"); if(!T) continue;
    const k = pick(KSET[level]); if(!kOK([T.a, T.b, T.c], k)) continue;
    const yes = Math.random() < .55, B = [T.c, T.a, T.b].map(v => v * k.v);
    if(!yes){ const i = rnd(0, 2); B[i] += pick([1, -1]) * (k.v >= 1 ? 1 : .5); }
    const okT = (x, y, z) => x + y > z + .3 && y + z > x + .3 && x + z > y + .3; if(!okT(B[0], B[1], B[2])) continue;
    const L2 = L3();
    const P2 = GB.pose(GB.fromSides(B[1], B[2], B[0]), rnd(40, 150), Math.random() < .5);
    const pic = GB.tris([{ P:GB.fromSides(T.a, T.b, T.c), names:["A", "B", "C"], sides:{ 0:vsN(T.c), 1:vsN(T.a), 2:vsN(T.b) } }, { P:P2, names:L2, sides:{ 0:vsN(B[0]), 1:vsN(B[1]), 2:vsN(B[2]) } }],
      { W:560, H:210, aria:"Two triangles with their sides" });
    const A = [T.c, T.a, T.b], so = A.map((v, i) => [v, B[i]]).sort((x, y) => x[0] - y[0]), rat = so.map(p => p[1] / p[0]);
    const rs = rat.map(r => Math.abs(r - Math.round(r * 100) / 100) < 1e-9 ? vsN(r) : "≈ " + vsN(Math.round(r * 100) / 100));
    const right = yes ? `Yes (SSS): every ratio is ${kPlain(k)}` : `No: the ratios aren't all the same`;
    const wr = yes ? [`No: the ratios aren't all the same`, `No: they are different sizes`, `Yes: they are both triangles`] : [`Yes (SSS): every ratio is ${kPlain(k)}`, `Yes: two of the ratios match`, `No: they are different sizes`];
    return MC({ cat:"st-yn", pic, q:`Are the two triangles similar? Match smallest with smallest and divide.`, opts:[right].concat(wr), two:true,
      why:() => `Smallest with smallest: ${so.map(p => `${vsN(p[1])} ÷ ${vsN(p[0])}`).join(", ")} = ${andJ(rs)}. ` + (yes ? `The same every time: the sides are in the same ratio (SSS), so they are similar.` : `Not all the same: the sides are not in the same ratio, so they are not similar.`) });
  }
  return null;
}
/* ---------- tab 5: which test? (similar) ---------- */
const LAY_S = { sweet:["apart"], mild:["apart", "cross"], medium:["cross", "nested", "apart"], spicy:["nested", "cross", "apart"] };
function gen5s(lay, test, find, level){
  for(let t = 0; t < 80; t++){
    const tests = { apart:["AAA", "SSS", "SAS", "RHS"], cross:["AAA", "SAS"], nested:["AAA", "SAS"] }[lay];
    const q = eGen5(lay, "sim", test || pick(tests)); if(!q) continue;
    if(find) q.find = find;
    if(level === "sweet" && q.k && q.k.d !== 1) continue;
    const R = eDerive(q);
    if(find && (!R.unk || R.unk.t !== find)) continue;
    return { q, R };
  }
  return null;
}
function sTest(level){
  const lay = pick(LAY_S[level]), g = gen5s(lay, level === "sweet" ? pick(["AAA", "SSS"]) : null, null, level); if(!g) return null;
  const R = g.R, right = R.test;
  const opts = [right].concat(shuffle(["AAA", "SSS", "SAS", "RHS"].filter(x => x !== right)).slice(0, 3));
  const imp = impWords(R);
  return MC(Object.assign(model5(g, LVN[level] <= 1 ? "match" : "look"), { cat:"st-test", view:"Which test?",
    q:`△${R.T1.join("")} and △${R.T2.join("")} are similar${lay === "cross" ? " (two lines cross)" : lay === "nested" ? " (one is inside the other)" : ""}. Which test shows it?`,
    pic:pic5(g), opts, row:true,
    why:() => (imp.length ? `What the figure tells us: ${imp.join("; ")}. ` : "") + `${R.test}: ${E_CNS[R.test]}.` + (R.test === "AAA" && R.imp.length + R.facts.filter(f => f.t !== "len" && f.t !== "tick").length < 3 ? " Two pairs of angles are equal, so the third pair is too (angle sum 180°)." : "") }));
}
function sStmt(level){
  const lay = pick(LVN[level] <= 1 ? ["apart", "cross"] : ["cross", "nested", "apart"]), g = scramble5(gen5s(lay, null, null, level)); if(!g) return null;
  const R = g.R, ans = R.T2.slice(), first = R.T1.join(""), letters = [...new Set(R.T2)].sort();
  const fix = `Match them: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}.`;
  const why = () => `Matching corners (equal angles): ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}. So △${first} ~ △${ans.join("")}.`;
  if(level === "sweet"){
    const wrong = distinct([letters.join(""), [ans[0], ans[2], ans[1]].join(""), [ans[1], ans[0], ans[2]].join(""), ans.slice().reverse().join("")].filter(s => s !== ans.join(""))).slice(0, 3);
    return MC(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"st-stmt", view:"Which test?", pic:pic5(g), q:`The triangles are similar (${R.test}). Which statement has the corners in matching order?`,
      opts:[`${TRI(first)} ~ ${TRI(ans.join(""))}`].concat(wrong.map(w => `${TRI(first)} ~ ${TRI(w)}`)), two:true, why }));
  }
  return STMT(Object.assign(model5(g, "apart", false, { tipSwap:swapT2(R) }), { cat:"st-stmt", view:"Which test?", q:`The triangles are similar (${R.test}). Write the similarity statement with the corners in matching order.`,
    pic:pic5(g), first, sym:"~", letters, ans, slips:stmtSlips(ans, letters, fix), why }));
}
function sK(level){
  for(let t = 0; t < 30; t++){
    const lay = pick(LVN[level] <= 1 ? ["apart"] : ["apart", "cross", "nested"]);
    const g = gen5s(lay, lay === "apart" ? pick(["SSS", "SAS"]) : "SAS", null, level); if(!g) continue;
    const R = g.R, f = R.facts.find(x => x.t === "len"); if(!f) continue;
    const v1 = R.len(f.a), v2 = R.len(f.b), k = R.k;
    return ONE(Object.assign(model5(g, "match", false, { hideNums:[vsN(R.kk)] }), { cat:"st-k", view:"Which test?", pic:pic5(g), frac:true, kf:{ n:Math.round(v2 * 2), d:Math.round(v1 * 2) },
      q:`△${R.T1.join("")} ~ △${R.T2.join("")}. What is the scale factor from △${R.T1.join("")} to △${R.T2.join("")}?`, pre:`${KV} =`, ans:v2 / v1, dp:null,
      slips:[{ x:v1 / v2, msg:`That's the wrong way round: from △${R.T1.join("")} to △${R.T2.join("")} is △${R.T2.join("")}'s side ÷ △${R.T1.join("")}'s.` }, { x:v2 - v1, msg:"That's how much longer: divide to find how many times as long." }],
      why:() => `Matching sides: ${eSide(f.b)} ÷ ${eSide(f.a)} = ${vsN(v2)} ÷ ${vsN(v1)} = ${vsN(v2 / v1)}. Every pair of matching sides gives the same scale factor.` }));
  }
  return null;
}
function sFind(level){
  const lay = pick(LVN[level] <= 1 ? ["apart"] : ["nested", "cross", "apart"]);
  const g = gen5s(lay, null, "side", level); if(!g) return null;
  const R = g.R, u = R.unk, kp = R.kpair;
  return ONE(Object.assign(model5(g, "name", true, { hideNums:[vsN(u.v2)] }), { cat:"st-find", view:"Which test?", pic:pic5(g, true), unit:"cm", pre:`${XV} =`, ans:u.v2, dp:null,
    q:`The triangles are similar. Find ${XV}.`,
    slips:[{ x:u.v1 / R.kk, msg:"That divides by k: the side you want is on the triangle that is k times as big, so multiply." }].concat(kp ? [{ x:u.v1 + kp.v2 - kp.v1, msg:"That adds the difference: similar figures multiply, they don't add." }] : []),
    why:() => `${R.test}: △${R.T1.join("")} ~ △${R.T2.join("")}. ` + (kp ? `k = ${eSide(kp.b)} ÷ ${eSide(kp.a)} = ${vsN(kp.v2)} ÷ ${vsN(kp.v1)} = ${vsN(R.kk)}. ` : `k = ${vsN(R.kk)}. `) + `${XV} matches ${eSide(u.a)} = ${vsN(u.v1)} cm, so ${XV} = ${vsN(u.v1)} × ${vsN(R.kk)} = ${vsN(u.v2)} cm.` }));
}
/* congruent or similar? */
function sCS(level){
  const kind = pick(["k", "k", "one", "aaa"]), cs = kind === "aaa" ? "AAA" : pick(["SSS", "SAS"]);
  let T = null; for(let t = 0; t < 20 && !T; t++) T = eTriFor(cs);
  const k = kind === "one" ? eRAT(1) : pick(KSET[level]);
  if(kind !== "aaa" && !kOK([T.a, T.b, T.c], k)) return null;
  const F1 = eFacts(cs, T, ["A", "B", "C"]).map(f => f.t), F2 = eFacts(cs, T, ["P", "Q", "R"], kind === "aaa" ? 1 : k.v).map(f => f.t);
  const ang = s => s.replace(/∠([A-Z])/g, "∠<span class=\"ptN\">$1</span>");
  const C1 = "Congruent (and similar, with k = 1)", C2 = "Similar, but not congruent", C3 = "Neither: not enough to be sure", C4 = "Similar, but the facts don't say whether they are the same size";
  const right = kind === "one" ? C1 : kind === "aaa" ? C4 : C2;
  const opts = kind === "aaa" ? [C4, "Congruent (AAA)", C3, "Similar, but not congruent: AAA never gives the same size"] : [right].concat([C1, C2, C3].filter(x => x !== right)).concat(["Congruent, because they are the same shape"]);
  return MC({ cat:"st-cs", q:`△ABC has ${andJ(F1.map(f => `<span class="nw">${ang(f)}</span>`))}. △PQR has ${andJ(F2.map(f => `<span class="nw">${ang(f)}</span>`))}. The triangles are…`,
    opts, two:true,
    why:() => kind === "one" ? `Every part matches exactly (${cs}): the same shape and the same size, so congruent. Congruent triangles are similar with a scale factor of 1.`
      : kind === "aaa" ? `Three equal angles (AAA) fix the shape, not the size: the triangles are similar, but we can't say they are congruent.`
      : `The sides are in the same ratio, ${kPlain(k)} (${cs}): the same shape but a different size, so similar, not congruent.` });
}
function sMis(level){
  const who = pick(NAMESP), kind = pick(LVN[level] <= 1 ? ["order", "ssa", "cong"] : ["order", "ssa", "cong", "match"]);
  if(kind === "match"){
    for(let t = 0; t < 30; t++){
      const T = eTriFor("SSS"); if(!T) continue; const k = pick(KSET[level]); if(!kOK([T.a, T.b, T.c], k)) continue;
      const A = [T.c, T.a, T.b].sort((x, y) => x - y), B = A.map(v => v * k.v);
      const r1 = B[2] / A[0];
      return MC({ cat:"st-mis", q:`△ABC has sides ${andJ(A.map(vsN))} cm and △PQR has sides ${andJ(B.map(vsN))} cm. ${who} worked out ${vsN(B[2])} ÷ ${vsN(A[0])} = ${vsN(Math.round(r1 * 100) / 100)} and ${vsN(B[0])} ÷ ${vsN(A[2])} = ${vsN(Math.round(B[0] / A[2] * 100) / 100)}, and said they are not similar. What went wrong?`,
        opts:["The sides weren't matched smallest with smallest", "Nothing: the ratios are different, so they aren't similar", "The sides should be added, not divided", "Similar triangles need equal sides"], two:true,
        why:() => `Match smallest with smallest, middle with middle, longest with longest: ${A.map((v, i) => `${vsN(B[i])} ÷ ${vsN(v)}`).join(", ")}, all ${kPlain(k)}. They are similar (SSS).` });
    }
  }
  if(kind === "order"){
    const g = gen5s(pick(["cross", "nested", "apart"]), null, null, level); if(!g) return null;
    const R = g.R, ans = R.T2, bad = [ans[0], ans[2], ans[1]];
    return MC(Object.assign(model5(g, "apart"), { cat:"st-mis", view:"Which test?", pic:pic5(g), q:`The triangles are similar. ${who} wrote △${R.T1.join("")} ~ △${bad.join("")}. What went wrong?`,
      opts:[`The corners aren't in matching order: ${PTN(R.T1[1])} matches ${PTN(ans[1])}`, "Nothing: any order is fine", "It should be ≡, not ~", "The bigger triangle must be named first"], two:true,
      why:() => `Matching corners: ${R.T1.map((n, i) => `${n} with ${ans[i]}`).join(", ")}, so △${R.T1.join("")} ~ △${ans.join("")}.` }));
  }
  if(kind === "ssa") return MC({ cat:"st-mis", q:`${who} says: "Two pairs of sides are in the same ratio and one pair of angles is equal, so the triangles must be similar." When is ${who} wrong?`,
    opts:["When the angle isn't between the two pairs of sides (SSA)", "Never: that is always enough", "When the triangles are different sizes", "When the angle is a right angle"], two:true,
    why:() => `SAS needs the angle between the two pairs of sides. With the angle not between them (SSA), two different shapes can fit, so it isn't a test.` });
  return MC({ cat:"st-mis", q:`${who} says: "The triangles are similar, so their matching sides are equal." What went wrong?`,
    opts:["Matching sides of similar triangles are in the same ratio, not equal", "Nothing: that's right", "Matching angles are in the same ratio, not equal", "Only the longest sides are equal"], two:true,
    why:() => `Similar triangles are the same shape: matching angles are equal, and matching sides are in the same ratio (× k). Equal sides would make them congruent (k = 1).` });
}
/* =====================================================================
   AREAS AND VOLUMES OF SIMILAR FIGURES (scope av) — the Areas and
   volumes tab of Same Shape, Any Size (ENG.ss, tab 6): a square or a
   cube enlarged and filled with copies of itself; lengths × k, areas ×
   k², volumes × k³; and backwards with a square root or a cube root.
   ===================================================================== */
const SV = ENG.ss;
const { derive:sDerive, RAT:sRAT } = SV;
const avSet = q => ({ tab:6, t6q:q.kind === "areaF" || q.kind === "areaB" ? "area" : "vol", pred:false, mis:false, ang:true, pic:true, t1k:"whole", t2sh:"mix", t2k:"whole", rays:true,
  t3sh:"tri", t3clue:"mix", t4fig:"tri", t4ctx:"mix", t4k:"mix", t4unk:"mix", t5q:"mix", t5plan:"mix" });
const avModel = (q, stop, o) => modelOf("ss", q, sDerive(q), avSet(q), stop, q.kind === "areaF" || q.kind === "areaB" ? "sq" : "cube", "Areas and volumes", Object.assign({ same:false, key:"av:" + JSON.stringify(q) }, o || {}));
const kW = k => k.d === 1 ? String(k.n) : FRH(k.n, k.d);
const kT = k => k.d === 1 ? String(k.n) : `${k.n}/${k.d}`;
const KAV = { sweet:[sRAT(2), sRAT(3)], mild:[sRAT(2), sRAT(3), sRAT(4), sRAT(5)], medium:[sRAT(3, 2), sRAT(5, 2), sRAT(1, 2), sRAT(4), sRAT(10)], spicy:[sRAT(3, 2), sRAT(2, 3), sRAT(5, 2), sRAT(1, 3), sRAT(10)] };
const sq = v => v * v, cu = v => v * v * v;
/* ---------- lengths × k: areas × ?, volumes × ? ---------- */
function vKK(level, kind0){
  const kind = kind0 || (level === "sweet" ? "area" : pick(["area", "vol"])), k = pick(KAV[level === "spicy" ? "medium" : level]);
  const area = kind === "area", ans = area ? sq(k.v) : cu(k.v);
  const q = area ? { tab:6, kind:"areaF", k, A1:6 * k.d * k.d, A2:6 * k.d * k.d * sq(k.v), ctx:"tri", mia:false } : { tab:6, kind:"volF", k, V1:4 * cu(k.d), V2:4 * cu(k.d) * cu(k.v), ctx:"box" };
  const what = area ? `a shape` : `a solid`;
  return ONE(Object.assign(avModel(q, area ? "sq" : "cube", { hideNums:[vsN(ans)] }), { cat:"av-kk", frac:true, kf:{ n:area ? k.n * k.n : cu(k.n), d:area ? k.d * k.d : cu(k.d) },
    q:`Every length of ${what} is multiplied by ${kW(k)}. Its ${area ? "area" : "volume"} is multiplied by…`, pre:"×", ans, dp:null,
    slips:[{ x:k.v, msg:`That's what the lengths are multiplied by. ${area ? "An area has two lengths (length × width), so it is × k twice: k²." : "A volume has three lengths, so it is × k three times: k³."}` },
      { x:area ? 2 * k.v : 3 * k.v, msg:`That's ${area ? "2" : "3"} × k. ${area ? "Areas are × k², k times k" : "Volumes are × k³, k times k times k"}.` }].concat(area ? [] : [{ x:sq(k.v), msg:"That's k²: the AREAS are × k². A volume has a third length, so it is × k³." }]),
    why:() => `Lengths × ${kT(k)}, so ${area ? `areas × ${kT(k)}² = ${vsN(ans)}` : `volumes × ${kT(k)}³ = ${vsN(ans)}`}.` + (k.d === 1 && k.n <= 3 ? (area ? ` A square with sides × ${k.n} holds ${k.n} rows of ${k.n}: ${k.n * k.n} small squares.` : ` A cube with edges × ${k.n} holds ${k.n} layers of ${k.n} rows of ${k.n}: ${cu(k.n)} small cubes.`) : "") }));
}
/* ---------- an area or a volume of the enlargement ---------- */
const AREA_CTX = [["photo", "A photo", "cm²"], ["tri", "A triangle", "cm²"], ["garden", "A garden bed on a plan", "cm²"], ["flag", "A flag", "cm²"]];
function vArea(level){
  for(let t = 0; t < 60; t++){
    const k = pick(KAV[level === "spicy" ? "medium" : level]), A1 = rnd(2, 12) * k.d * k.d, A2 = A1 * sq(k.v);
    if(!Number.isInteger(Math.round(A2 * 100) / 100 * 1) && level === "sweet") continue;
    if(Math.abs(A2 * 10 - Math.round(A2 * 10)) > 1e-9) continue;
    const c = pick(AREA_CTX), q = { tab:6, kind:"areaF", k, A1, A2, ctx:c[0], mia:false };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(A2)] }), { cat:"av-area", unit:c[2], post:c[2], pre:"Area =", ans:A2, dp:null,
      q:`${c[1]} has an area of ${vsN(A1)} ${c[2]}. It is ${k.v > 1 ? "enlarged" : "reduced"} with a scale factor of ${kW(k)}. What is the area of the ${k.v > 1 ? "enlargement" : "reduction"}?`,
      slips:[{ x:A1 * k.v, msg:`That multiplies the area by k. The lengths are × ${kT(k)}, so the area is × ${kT(k)}² = ${vsN(sq(k.v))}.` }, { x:A1 * 2 * k.v, msg:"That's × 2k. The area is × k², k times k." }],
      why:() => `Lengths × ${kT(k)}, so the area is × ${kT(k)}² = ${vsN(sq(k.v))}: ${vsN(A1)} × ${vsN(sq(k.v))} = ${vsN(A2)} ${c[2]}.` }));
  }
  return null;
}
/* what holds or fills a volume, with sizes that make sense: the volume must share exactly into d³ parts (k = n/d) */
const VOL_CTX = [["box", "A box", "cm³", [24, 30, 40, 48, 64, 80, 96, 120, 160, 200, 240]], ["cup", "A cup", "mL", [150, 200, 240, 250, 300]],
  ["tank", "A fish tank", "L", [12, 15, 16, 20, 24, 30, 40]], ["block", "A wooden block", "cm³", [8, 12, 16, 24, 32, 40, 48, 64]]];
function vVol(level){
  for(let t = 0; t < 60; t++){
    const k = pick(level === "sweet" ? [sRAT(2), sRAT(3)] : level === "mild" ? [sRAT(2), sRAT(3), sRAT(4)] : [sRAT(3, 2), sRAT(2), sRAT(1, 2), sRAT(5, 2)]);
    const c = pick(VOL_CTX), V1 = pick(c[3].filter(v => v % cu(k.d) === 0)), V2 = V1 * cu(k.v);
    if(V1 == null || Math.abs(V2 * 10 - Math.round(V2 * 10)) > 1e-9) continue;
    const verb = c[2] === "cm³" ? "has a volume of" : "holds", q = { tab:6, kind:"volF", k, V1, V2, ctx:"box" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(V2)] }), { cat:"av-vol", unit:c[2], post:c[2], pre:c[2] === "cm³" ? "Volume =" : "It holds", ans:V2, dp:null,
      q:`${c[1]} ${verb} ${vsN(V1)} ${c[2]}. A similar ${c[1].replace(/^An? /, "").toLowerCase()} has every length ${kW(k)} times as long. ${c[2] === "cm³" ? "What is its volume?" : "How much does it hold?"}`,
      slips:[{ x:V1 * k.v, msg:`That's × k. A volume has three lengths: × ${kT(k)}³ = ${vsN(cu(k.v))}.` }, { x:V1 * sq(k.v), msg:`That's × k², which is for areas. A volume is × k³ = ${vsN(cu(k.v))}.` }],
      why:() => `Lengths × ${kT(k)}, so the volume is × ${kT(k)}³ = ${vsN(cu(k.v))}: ${vsN(V1)} × ${vsN(cu(k.v))} = ${vsN(V2)} ${c[2]}.` }));
  }
  return null;
}
/* ---------- the ratios a : b, a² : b², a³ : b³ ---------- */
function vRatio(level){
  for(let t = 0; t < 40; t++){
    const a = rnd(1, 4), b = rnd(2, 6); if(a >= b || gcdN(a, b) !== 1) continue;
    const kind = level === "sweet" ? "LA" : level === "mild" ? pick(["LA", "LV"]) : level === "medium" ? pick(["LV", "AL", "LA"]) : pick(["VA", "AV", "VL"]);
    const R = { L:[a, b], A:[a * a, b * b], V:[cu(a), cu(b)] }, W = { L:"lengths", A:"surface areas", V:"volumes" };
    const from = kind[0], to = kind[1], g = R[from], ans = R[to];
    if(to === "V" && ans[1] > 343) continue;
    const ctx = pick(["two similar jugs", "two similar statues", "two similar boxes", "two similar cones"]);
    const fw = W[from], tw = W[to];
    return MULTI({ cat:"av-ratio", line:`<span class="eqx">${cap(tw)}:</span> @F0@ <span class="ratC">:</span> @F1@`, ans:ans, labs:["", ""], int:true,
      q:`The ${fw} of ${ctx} are in the ratio ${g[0]} : ${g[1]}. What is the ratio of their ${tw}?`,
      slips:[[{ x:g[0], msg:`That's the ratio of the ${fw}. Change it to ${tw} first.` }], [{ x:g[1], msg:`That's the ratio of the ${fw}.` }]],
      why:() => `Lengths ${a} : ${b}, areas ${a}² : ${b}² = ${a * a} : ${b * b}, volumes ${a}³ : ${b}³ = ${cu(a)} : ${cu(b)}. ` + (from === "L" ? "" : `From the ${fw} back to the lengths: ${from === "A" ? "the square root" : "the cube root"} of each, ${a} : ${b}.`) });
  }
  return null;
}
/* ---------- backwards: k from two areas or two volumes, then a length ---------- */
function vBackA(level){
  for(let t = 0; t < 80; t++){
    const a = rnd(1, 4), b = rnd(2, 7); if(a >= b || gcdN(a, b) !== 1 || (level === "mild" && a !== 1)) continue;
    const m = rnd(1, 4), s1 = a * pick([1, 2, 3]), A1 = a * a * m, A2 = b * b * m, s2 = s1 * b / a;
    if(Math.abs(s2 * 10 - Math.round(s2 * 10)) > 1e-9 || s2 === A1 || s2 === A2) continue;
    const c = pick([["triangles", "cm", "cm²"], ["lawns", "m", "m²"], ["shade sails", "m", "m²"]]);
    const q = { tab:6, kind:"areaB", a, b, A1, A2, s1, s2, k:sRAT(b, a), ctx:"tri" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(s2)] }), { cat:"av-back-area", unit:c[1], post:c[1], pre:"Side =", ans:s2, dp:null,
      q:`Two similar ${c[0]} have areas of ${vsN(A1)} ${c[2]} and ${vsN(A2)} ${c[2]}. A side of the smaller one is ${vsN(s1)} ${c[1]}. How long is the matching side of the larger one?`,
      slips:[{ x:s1 * A2 / A1, msg:`That uses the area ratio as the scale factor. The areas are × k², so k is the square root: √(${vsN(A2)} ÷ ${vsN(A1)}) = ${b}/${a}.` }, { x:s1 + Math.sqrt(A2) - Math.sqrt(A1), msg:"Similar figures multiply: find k, then multiply." }],
      why:() => `k² = ${vsN(A2)} ÷ ${vsN(A1)} = ${b * b}/${a * a}, so k = √(${b * b}/${a * a}) = ${b}/${a}. The side: ${vsN(s1)} × ${b}/${a} = ${vsN(s2)} ${c[1]}.` }));
  }
  return null;
}
function vBackV(level){
  for(let t = 0; t < 80; t++){
    const a = rnd(1, 3), b = rnd(2, 5); if(a >= b || gcdN(a, b) !== 1 || (level !== "spicy" && a !== 1)) continue;
    const m = rnd(1, 3), V1 = cu(a) * m, V2 = cu(b) * m, h1 = a * pick([2, 3, 4, 5]), h2 = h1 * b / a;
    if(V2 > 2000 || Math.abs(h2 * 10 - Math.round(h2 * 10)) > 1e-9 || h2 === V1) continue;
    const c = pick([["jars", "cm³", "tall"], ["statues", "cm³", "tall"], ["boxes", "cm³", "high"]]);
    const q = { tab:6, kind:"volB", a, b, V1, V2, h1, h2, k:sRAT(b, a), ctx:"jar" };
    return ONE(Object.assign(avModel(q, "rule", { hideNums:[vsN(h2)] }), { cat:"av-back-vol", unit:"cm", post:"cm", pre:"Height =", ans:h2, dp:null,
      q:`Two similar ${c[0]} have volumes of ${vsN(V1)} ${c[1]} and ${vsN(V2)} ${c[1]}. The smaller one is ${vsN(h1)} cm ${c[2]}. How ${c[2]} is the larger one?`,
      slips:[{ x:h1 * V2 / V1, msg:`That uses the volume ratio as the scale factor. The volumes are × k³, so k is the cube root of ${vsN(V2)} ÷ ${vsN(V1)}.` }, { x:h1 * Math.sqrt(V2 / V1), msg:"That's a square root. Volumes are × k³: take the CUBE root (∛) to find k." }],
      why:() => `k³ = ${vsN(V2)} ÷ ${vsN(V1)} = ${cu(b)}/${cu(a)}, so k = ∛(${cu(b)}/${cu(a)}) = ${b}/${a}. The height: ${vsN(h1)} × ${b}/${a} = ${vsN(h2)} cm.` }));
  }
  return null;
}
/* ---------- in context: paint (an area), capacity and mass (a volume), pizza ---------- */
function vCtx(level){
  const kind = pick(LVN[level] <= 1 ? ["paint", "jug", "pizza"] : ["paint", "jug", "mass", "pizza", "model"]);
  if(kind === "paint"){
    const k = pick([2, 3, 4]), p = pick([150, 200, 250, 300, 400]), ans = p * k * k;
    return ONE({ cat:"av-ctx", unit:"mL", post:"mL", pre:"Paint =", ans, dp:null,
      q:`A small garden shed needs ${p} mL of paint. A similar shed has every length ${k} times as long. How much paint does it need?`,
      slips:[{ x:p * k, msg:`Paint covers the surface: an area. The lengths are × ${k}, so the area is × ${k}² = ${k * k}.` }, { x:p * k ** 3, msg:`That's × k³, for a volume. Paint covers an area: × k².` }],
      why:() => `Paint covers the surface, which is an area: × ${k}² = ${k * k}. ${p} × ${k * k} = ${ans} mL.` });
  }
  if(kind === "jug"){
    const k = pick([2, 3]), v = pick([125, 150, 200, 250]), ans = v * k ** 3;
    return ONE({ cat:"av-ctx", unit:"mL", post:"mL", pre:"It holds", ans, dp:null,
      q:`A small jug holds ${v} mL. A similar jug is ${k === 2 ? "twice" : "three times"} as tall. How much does it hold?`,
      slips:[{ x:v * k, msg:`What it holds is a volume: × ${k}³ = ${k ** 3}, not × ${k}.` }, { x:v * k * k, msg:`That's × k², for an area. What it holds is a volume: × k³.` }],
      why:() => `What a jug holds (its capacity) is a volume: × ${k}³ = ${k ** 3}. ${v} × ${k ** 3} = ${ans} mL.` });
  }
  if(kind === "mass"){
    const k = pick([2, 3]), m = pick([1.5, 2, 2.5, 3]), ans = m * k ** 3;
    return ONE({ cat:"av-ctx", unit:"kg", post:"kg", pre:"Mass =", ans, dp:null,
      q:`A solid bronze statue 20 cm tall has a mass of ${vsN(m)} kg. A similar statue of the same bronze is ${20 * k} cm tall. What is its mass?`,
      slips:[{ x:m * k, msg:`The mass depends on the volume (the amount of bronze): × ${k}³, not × ${k}.` }, { x:m * k * k, msg:"That's × k², for a surface. The bronze fills a volume: × k³." }],
      why:() => `k = ${20 * k} ÷ 20 = ${k}. The same material, so the mass goes with the volume: × ${k}³ = ${k ** 3}. ${vsN(m)} × ${k ** 3} = ${vsN(ans)} kg.` });
  }
  if(kind === "model"){
    const n = pick([10, 20, 25, 50]), area = pick([12, 15, 20, 30]), ans = area * n * n / 10000;
    return ONE({ cat:"av-ctx", unit:"m²", post:"m²", pre:"Real deck =", ans, dp:null,
      q:`A model of a house is built to a scale of 1 : ${n}. The model's deck has an area of ${area} cm². What is the area of the real deck, in m²? (1 m² = 10 000 cm²)`,
      slips:[{ x:area * n / 10000, msg:`That's × ${n}. Lengths are × ${n}, so areas are × ${n}² = ${n * n}.` }, { x:area * n * n, msg:"That's in cm²: divide by 10 000 for m²." }],
      why:() => `Lengths × ${n}, so areas × ${n}² = ${n * n}: ${area} × ${n * n} = ${area * n * n} cm² = ${vsN(ans)} m².` });
  }
  const d1 = pick([20, 24, 30]), d2 = d1 === 20 ? 30 : d1 === 24 ? 36 : 45, ans = sq(d2 / d1);
  return ONE({ cat:"av-ctx", pre:"×", ans, dp:null, frac:true, kf:{ n:d2 * d2 / gcdN(d1 * d1, d2 * d2), d:d1 * d1 / gcdN(d1 * d1, d2 * d2) }, round2:true,
    q:`Two round pizzas are the same thickness. One is ${d1} cm across and the other ${d2} cm. How many times as much pizza is in the bigger one?`,
    slips:[{ x:d2 / d1, msg:`That's how many times as wide. The amount of pizza goes with the area: × k².` }],
    why:() => `k = ${d2} ÷ ${d1} = ${vsN(d2 / d1)}. The amount of pizza goes with the area: × ${vsN(d2 / d1)}² = ${vsN(ans)}.` });
}
/* ---------- which is true? and spot the mistake ---------- */
function vWhich(level){
  const k = pick(level === "sweet" ? [2, 3] : [2, 3, 4, 5]), sh = pick(["cube", "box", "cone"]);
  return MC({ cat:"av-which", q:`Every length of a ${sh} is multiplied by ${k}. Which is true?`,
    opts:[`Its surface area is × ${k * k} and its volume is × ${k ** 3}`, `Its surface area is × ${k} and its volume is × ${k}`, `Its surface area is × ${2 * k} and its volume is × ${3 * k}`, `Its surface area is × ${k ** 3} and its volume is × ${k * k}`], two:true,
    why:() => `Surface area is an area: × ${k}² = ${k * k}. Volume: × ${k}³ = ${k ** 3}. The volume grows much faster than the surface.` });
}
function vMis(level){
  const who = pick(NAMESP), kind = pick(["area", "vol", "back"]);
  if(kind === "area"){ const k = pick([2, 3]), A = pick([8, 10, 12, 15]);
    return MC({ cat:"av-mis", q:`A rectangle has an area of ${A} cm². ${who} enlarges it with a scale factor of ${k} and says the new area is ${A * k} cm². What went wrong?`,
      opts:[`The area is × ${k}² = ${k * k}, not × ${k}: it is ${A * k * k} cm²`, "Nothing: × k is right", `The area is × ${2 * k}`, "Areas don't change in an enlargement"], two:true,
      why:() => `Both the length and the width are × ${k}, so the area is × ${k} × ${k} = ${k * k}: ${A} × ${k * k} = ${A * k * k} cm².` }); }
  if(kind === "vol"){ const k = pick([2, 3]), V = pick([50, 60, 80, 100]);
    return MC({ cat:"av-mis", q:`A box holds ${V} cm³. ${who} says a similar box with every edge ${k} times as long holds ${V * k * k} cm³. What went wrong?`,
      opts:[`That's × k² (for areas): a volume is × ${k}³ = ${k ** 3}, so ${V * k ** 3} cm³`, "Nothing: × k² is right for a box", `It should be × ${k}, so ${V * k} cm³`, "You can't tell without the box's height"], two:true,
      why:() => `Length, width and height are all × ${k}: the volume is × ${k}³ = ${k ** 3}. ${V} × ${k ** 3} = ${V * k ** 3} cm³.` }); }
  const a = 2, b = 3, A1 = 8, A2 = 18;
  return MC({ cat:"av-mis", q:`Two similar triangles have areas of ${A1} cm² and ${A2} cm². ${who} says the scale factor is ${A2} ÷ ${A1} = ${vsN(A2 / A1)}. What went wrong?`,
    opts:[`${vsN(A2 / A1)} is k², the area scale factor: k = √${vsN(A2 / A1)} = ${vsN(b / a)}`, "Nothing: that's the scale factor", `It should be ${A2} − ${A1} = ${A2 - A1}`, `k = ${vsN(A2 / A1)}² = ${vsN(sq(A2 / A1))}`], two:true,
    why:() => `Areas are × k², so ${A2} ÷ ${A1} = ${vsN(A2 / A1)} is k². The scale factor for lengths is its square root: √${vsN(A2 / A1)} = ${vsN(b / a)}.` });
}
/* =====================================================================
   ANGLES IN POLYGONS (scope poly) — All the Way Round (ENG.awr): cut it
   into triangles (tab 1), walk all the way round (tab 2), regular
   polygons (tab 3), and reason it out (tab 4): a chain of angles, each
   with its reason from the tool's bank of NSW reasons.
   The model: the triangle cut at Sweet, the walker from Mild, on request
   at Medium, none at Spicy. A chain asks for an angle AND a reason at
   every step, at every level.
   ===================================================================== */
const AW = ENG.awr;
const { derive:aDerive, polyGen:aGen, angSum:aSum, polyName:aName, aPoly:aAn, RS:A_RS, CONF:A_CONF, reasonText:aWhy, LET:A_LET,
  canNo:aCanNo, REG_FWD:A_FWD, REG_BACK:A_BACK, makeFam:aFam } = AW;
const awSet = (tab, o) => Object.assign({ tab, t1n:"mix", t1other:false, t2n:"mix", t3k:"mix", t4fam:"mix", t4why:false, pred:false }, o || {});
const A_VIEW = { 1:"Cut it into triangles", 2:"Walk all the way round", 3:"A regular polygon", 4:"Reason it out" };
/* the tool's board at one step, drawn small; the walker and its dial are left off a picture */
const aPic = (q, step, o) => ePic("awr", q, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), step, Object.assign({ W:460, H:250, u:13, skip:s => s.k === "walker" || s.k === "dial" }, o || {}));
const aModel = (q, R, stop, start, o) => modelOf("awr", q, R, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), stop, start, A_VIEW[q.tab], o);
const NMP = n => n <= 12 && n !== 11 ? aName(n) : `${n}-sided polygon`;
const anP = n => (/^[aeiou]/.test(NMP(n)) || n === 11 || n === 18 ? "an " : "a ") + NMP(n);
const sumWhy = n => `A polygon with ${n} sides cuts into ${n} − 2 = ${n - 2} triangles from one corner, and the angles of each triangle add to 180°: (${n} − 2) × 180° = ${aSum(n)}°.`;
function polyQ(tab, n, o){
  for(let t = 0; t < 30; t++){ const poly = aGen(n, o); if(poly) return { tab, n, poly }; }
  return null;
}
/* ---------- cut it into triangles ---------- */
function pTri(level){
  const n = level === "sweet" ? pick([4, 5, 6, 6, 7]) : pick([6, 7, 8, 9, 10]);
  const q = polyQ(1, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  const it = MULTI(Object.assign(aModel(q, R, "tri", "cut", { maskV:["S"] }), { cat:"ap-tri", ans:[n - 2, S0], int:true,
    q:`Here is ${anP(n)}. Diagonals from corner A cut it into triangles. How many triangles are there, and what do the angles of the ${NMP(n)} add to?`,
    pic:aPic(q, "cut", { hide:{ maskV:["S"] } }),
    labs:["Number of triangles =", "Angle sum ="], units:["", "°"],
    slips:[[{ x:n, msg:`Count the triangles again: from one corner there are ${n - 3} diagonals, making ${n - 2} triangles.` }, { x:n - 3, msg:`That's the number of diagonals from A. They make one more triangle than that.` }],
      [{ x:n * 180, msg:`That's ${n} × 180°: there are ${n - 2} triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: there are ${n - 2} triangles.` }, { x:360, msg:"That's a quadrilateral's angle sum." }]],
    why:() => sumWhy(n) }));
  return it;
}
function pSum(level){
  const big = level === "spicy" || (level === "medium" && Math.random() < .6) || (level === "mild" && Math.random() < .45);
  const n = level === "sweet" ? pick([5, 6, 7, 8]) : big ? pick([13, 14, 15, 16, 18, 20, 24, 30]) : pick([7, 8, 9, 10, 12]);
  const S0 = aSum(n), slips = [{ x:n * 180, msg:`That's ${n} × 180°. From one corner the ${NMP(n)} cuts into ${n} − 2 triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: it cuts into ${n} − 2 triangles.` },
    { x:360, msg:"360° is what the EXTERIOR angles add to (or a quadrilateral's angles)." }, { x:(n - 2) * 90, msg:"Each triangle's angles add to 180°, not 90°." }];
  const words = n <= 12 && n !== 11 ? `${anP(n)} (${n} sides)` : `a polygon with ${n} sides`;
  let mdl = {};
  if(n <= 12){ const q = polyQ(1, n); if(q){ const R = aDerive(q); mdl = aModel(q, R, "tri", "cut", { maskV:["S"] }); } }
  return ONE(Object.assign(mdl, { cat:"ap-sum", q:`What do the interior angles of ${words} add to?`, pre:"Angle sum =", post:"°", ans:S0, dp:null, int:true, slips, why:() => sumWhy(n) }));
}
/* a missing interior angle: every angle but one given (Spicy: two of them in terms of x) */
function pMiss(level){
  const n = level === "sweet" ? pick([4, 5, 5]) : level === "mild" ? pick([5, 6]) : level === "medium" ? pick([6, 7, 8]) : pick([5, 6, 7]);
  const q = polyQ(1, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), A = R.ang, S0 = R.S;
  const j = rnd(1, n - 1);
  if(level === "spicy"){
    const ks = A.map((v, k) => k).filter(k => k !== j && A[k] - A[j] >= 6 && A[k] - A[j] <= 60);
    if(!ks.length) return null;
    const k = pick(ks), d = A[k] - A[j], others = A.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["a" + j]:"x", ["a" + k]:`x + ${d}°` } };
    return ONE(Object.assign({ cat:"ap-miss", R, pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
      slips:[{ x:S0 - os - d, msg:"That's 2x. Halve it to find x." }, { x:(S0 - os) / 2, msg:`Take the ${d}° away before halving: 2x + ${d}° = ${S0 - os}°.` }, { x:(n * 180 - os - d) / 2, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }],
      why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. So x + (x + ${d}°) + ${others.join("° + ")}° = ${S0}°: 2x + ${d + os}° = ${S0}°, 2x = ${S0 - d - os}°, x = ${A[j]}°.` }));
  }
  const others = A.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["a" + j]:"x" } };
  return ONE(Object.assign(aModel(q, R, "sum", "angles", { mask }), { cat:"ap-miss", pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
    slips:[{ x:n * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°, not ${n} × 180°.` }, { x:(n - 1) * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }, { x:360 - os, msg:`360° is a quadrilateral's angle sum; ${anP(n)}'s is ${S0}°.` }, { x:180 - A[j], msg:"That's the exterior angle at that corner." }],
    why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. x = ${S0}° − (${others.join("° + ")}°) = ${S0}° − ${os}° = ${A[j]}°.` }));
}
/* ---------- exterior angles ---------- */
function pExt360(level){
  const n = pick([5, 6, 7, 8]), q = polyQ(2, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  return MC(Object.assign(aModel(q, R, "def", "def"), { cat:"ap-ext360", q:`What do the exterior angles of ${anP(n)} add to (one at each corner)?`,
    opts:["360°, for any convex polygon", `${S0}°, the same as the interior angles`, `${n * 180}°`, "It depends on the shape"], two:true,
    why:() => `Walk all the way round: at each corner you turn through the exterior angle, and back at the start you have turned once, all the way round: 360°. Every convex polygon's exterior angles add to 360°.` }));
}
function pExtMiss(level){
  const n = level === "mild" ? pick([4, 5, 5, 6]) : pick([5, 6, 7]), q = polyQ(2, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), E = R.ext, j = rnd(0, n - 1);
  if(level === "spicy"){
    const ks = E.map((v, k) => k).filter(k => k !== j && E[k] - E[j] >= 5 && E[k] - E[j] <= 40);
    if(!ks.length) return null;
    const k = pick(ks), d = E[k] - E[j], others = E.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["e" + j]:"x", ["e" + k]:`x + ${d}°` } };
    return ONE({ cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }), q:`The exterior angles of ${anP(n)} are marked. Find x.`, pre:`${XV} =`, post:"°", ans:E[j], int:true,
      slips:[{ x:360 - os - d, msg:"That's 2x. Halve it." }, { x:(360 - os) / 2, msg:`Take the ${d}° away before halving.` }, { x:(aSum(n) - os - d) / 2, msg:"The EXTERIOR angles add to 360°, not the angle sum." }],
      why:() => `The exterior angles add to 360°: 2x + ${d + os}° = 360°, 2x = ${360 - d - os}°, x = ${E[j]}°.` });
  }
  const others = E.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["e" + j]:"a" } };
  const two = level !== "mild" && Math.random() < .55;
  const o = Object.assign(aModel(q, R, "add", "walk", { mask }), { cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }),
    q:`The exterior angles of ${anP(n)} are marked. Find ${two ? `a, and the interior angle at the same corner` : "a"}.`,
    why:() => `The exterior angles of a convex polygon add to 360°: a = 360° − (${others.join("° + ")}°) = 360° − ${os}° = ${E[j]}°.` + (two ? ` The interior angle and the exterior angle make a straight line: 180° − ${E[j]}° = ${180 - E[j]}°.` : "") });
  const sl = [{ x:aSum(n) - os, msg:`That uses the interior angle sum. The EXTERIOR angles add to 360°.` }, { x:180 - E[j], msg:"That's the interior angle. The exterior angle is the turn." }];
  if(!two) return ONE(Object.assign(o, { pre:`${LT("a", "cUnk")} =`, post:"°", ans:E[j], int:true, slips:sl }));
  return MULTI(Object.assign(o, { ans:[E[j], 180 - E[j]], int:true, labs:[`${LT("a", "cUnk")} =`, "Interior angle ="], units:["°", "°"], slips:[sl, [{ x:E[j], msg:"That's the exterior angle again." }]] }));
}
/* ---------- regular polygons ---------- */
const REGN = { mild:[5, 6, 8, 9, 10, 12], medium:[9, 10, 12, 15, 18, 20], spicy:[15, 18, 20, 24, 30, 36] };
function pRegE(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return MULTI(Object.assign(aModel(q, R, "walk", "walk", { maskV:["e", "int"], hideNums:[vsN(e), vsN(i)] }), { cat:"ap-rege",
    q:`A regular ${NMP(n)} has ${n} equal sides and ${n} equal angles. Find each exterior angle and each interior angle.`,
    ans:[e, i], labs:["Each exterior angle =", "Each interior angle ="], units:["°", "°"], dp:null,
    slips:[[{ x:aSum(n) / n, msg:"That's each INTERIOR angle. Each exterior angle is 360° ÷ the number of sides." }, { x:180 / n, msg:`The exterior angles add to 360°: 360° ÷ ${n}.` }], [{ x:e, msg:"That's the exterior angle." }, { x:360 / n * 2, msg:`Interior + exterior = 180°: 180° − ${vsN(e)}°.` }]],
    why:() => `The ${n} exterior angles are equal and add to 360°: each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. (Check: ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.)` }));
}
function pRegI(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return ONE(Object.assign(aModel(q, R, "ext", "walk", { maskV:["int"], hideNums:[vsN(i)] }), { cat:"ap-regi", q:`What is each interior angle of a regular ${NMP(n)}?`,
    pre:"Each interior angle =", post:"°", ans:i, dp:null,
    slips:[{ x:e, msg:"That's each EXTERIOR angle (360° ÷ n). The interior angle is 180° minus it." }, { x:n * 180 / n, msg:"Use (n − 2) × 180°, then share it between the n angles." }, { x:360 / n, msg:"360° ÷ n is the exterior angle." }],
    why:() => `Each exterior angle is 360° ÷ ${n} = ${vsN(e)}°, so each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. Or: the angles add to (${n} − 2) × 180° = ${aSum(n)}°, and ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.` }));
}
function pSides(level){
  const ext = level === "mild" || (level !== "spicy" && Math.random() < .35);
  const n = pick(level === "mild" ? [5, 6, 8, 9, 10, 12] : level === "medium" ? [8, 9, 10, 12, 15, 18, 20] : [15, 18, 20, 24, 30, 36, 40]);
  const q = { tab:3, kind:"back", given:ext ? "ext" : "int", n }, R = aDerive(q), e = R.e, i = R.int;
  const md = aModel(q, R, ext ? "turns" : "ext", ext ? "turns" : "ext", { maskV:["n", "int"], hideNums:[String(n), vsN(i)] });
  if(level === "spicy" && ext) return MULTI(Object.assign({ cat:"ap-n", q:`Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have, and what is each interior angle?`,
    ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
    slips:[[{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }], [{ x:e, msg:"That's the exterior angle." }]],
    why:() => `The exterior angles add to 360°: ${vsN(360)}° ÷ ${vsN(e)}° = ${n} sides. Each interior angle: 180° − ${vsN(e)}° = ${vsN(i)}°.` }));
  return ONE(Object.assign(level === "spicy" ? {} : md, { cat:"ap-n", pre:"Number of sides =", ans:n, int:true,
    q:ext ? `Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have?` : `Each interior angle of a regular polygon is ${vsN(i)}°. How many sides does it have?`,
    slips:ext ? [{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }] : [{ x:360 / i, msg:`That divides 360° by the INTERIOR angle. First find the exterior angle: 180° − ${vsN(i)}° = ${vsN(e)}°.` }, { x:180 / e, msg:"The exterior angles add to 360°, not 180°." }],
    why:() => (ext ? "" : `Each exterior angle is 180° − ${vsN(i)}° = ${vsN(e)}°. `) + `The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n}, so it has ${n} sides.` }));
}
/* can a regular polygon have this interior angle? */
function pCan(level){
  let int, ok;
  if(Math.random() < .45){ const n = pick(A_BACK.concat([4, 36])); int = 180 - 360 / n; ok = true; }
  else { int = 180 - aCanNo(); ok = false; }
  if(!Number.isInteger(int)) return null;
  const q = { tab:3, kind:"can", int }, R = aDerive(q), e = R.e, nf = 360 / e;
  const nfT = Number.isInteger(nf) ? String(nf) : (Math.abs(nf * 100 - Math.round(nf * 100)) < 1e-9 ? vsN(nf) : "about " + vsN(Math.round(nf * 100) / 100));
  const right = ok ? `Yes: it would have ${R.n} sides` : `No: 360° ÷ ${e}° = ${nfT}, not a whole number of sides`;
  const wr = ok ? [`No: 360° ÷ ${int}° isn't a whole number`, "No: an interior angle must divide 180° exactly", `Yes: it would have ${Math.round(360 / int * 10) / 10} sides`]
    : [`Yes: it would have ${Math.round(nf)} sides`, "Yes: any angle less than 180° works", "No: an interior angle must be a multiple of 10°"];
  return MC(Object.assign(level === "spicy" ? {} : aModel(q, R, "ext", "ext", { maskV:["n"], hideNums:[nfT.replace("about ", ""), String(R.n)] }), { cat:"ap-can",
    q:`Can a regular polygon have interior angles of ${int}°?`, opts:[right].concat(wr), two:true,
    why:() => `Each exterior angle would be 180° − ${int}° = ${e}°, and the exterior angles add to 360°: 360° ÷ ${e}° = ${nfT}. ` + (ok ? `A whole number: a regular ${NMP(R.n)} has interior angles of ${int}°.` : `A polygon can't have part of a side, so no regular polygon has interior angles of ${int}°.`) }));
}
/* interior = k × exterior: how many sides? */
function pMulti(level){
  const k = pick([2, 3, 4, 5, 8]), e = 180 / (k + 1), n = 360 / e, i = k * e;
  return ONE({ cat:"ap-n", q:`In a regular polygon, each interior angle is ${k} times each exterior angle. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:e, msg:"That's the exterior angle: now divide 360° by it." }, { x:i, msg:"That's the interior angle: the number of sides is 360° ÷ the exterior angle." }, { x:360 / (180 / k), msg:`Interior + exterior = 180°: ${k}e + e = 180°, so e = 180° ÷ ${k + 1}.` }],
    why:() => `Call the exterior angle e. Interior + exterior = 180°: ${k}e + e = 180°, so ${k + 1}e = 180° and e = ${vsN(e)}°. The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n} sides.` });
}
/* from the angle sum back to the polygon */
function pBack(level){
  const n = pick(level === "medium" ? [7, 8, 9, 10, 12] : [12, 14, 15, 16, 18, 20]), S0 = aSum(n);
  if(level === "spicy" && Math.random() < .55){
    const i = S0 / n;
    if(Math.abs(i * 100 - Math.round(i * 100)) > 1e-9) return null;
    return MULTI({ cat:"ap-back", q:`The interior angles of a regular polygon add to ${S0}°. How many sides does it have, and what is each interior angle?`,
      ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
      slips:[[{ x:S0 / 180, msg:`${S0}° ÷ 180° is the number of triangles: n − 2. Add 2.` }], [{ x:S0 / (S0 / 180), msg:"Share the angle sum between n angles, not n − 2." }]],
      why:() => `(n − 2) × 180° = ${S0}°: n − 2 = ${S0} ÷ 180 = ${n - 2}, so n = ${n}. Each angle: ${S0}° ÷ ${n} = ${vsN(i)}°.` });
  }
  return ONE({ cat:"ap-back", q:`The interior angles of a polygon add to ${S0}°. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:S0 / 180, msg:`${S0}° ÷ 180° = ${n - 2} is the number of triangles, which is n − 2. Add 2.` }, { x:S0 / 180 + 1, msg:"The number of triangles is n − 2: add 2, not 1." }, { x:S0 / 360, msg:"Each triangle is 180°, so divide by 180°." }],
    why:() => `(n − 2) × 180° = ${S0}°, so n − 2 = ${S0} ÷ 180 = ${n - 2}, and n = ${n}.` });
}
/* ---------- reason it out: an angle and a reason for every step ---------- */
function famQ(fam, level){
  if(fam === "poly"){ const n = pick(level === "sweet" ? [5, 5, 6] : [5, 6, 6, 7]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "ext"){ const n = pick([4, 5, 5, 6]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "reg") return { tab:4, fam, n:pick(level === "mild" ? [5, 6, 9, 10] : [5, 6, 9, 10, 12]) };
  if(fam === "two") return { tab:4, fam, n:pick([5, 6, 8]) };
  return aFam(fam);
}
const CHAINF = { sweet:["poly", "quad"], mild:["poly", "ext", "quad", "reg"], medium:["ext", "reg", "two", "iso", "quad"], spicy:["two", "reg", "iso", "par", "ext"] };
function pChain(level, fam0){
  const fam = fam0 || pick(CHAINF[level]);
  let q = null; for(let t = 0; t < 12 && !q; t++) q = famQ(fam, level);
  if(!q) return null;
  const R = aDerive(q), early = LVN[level] <= 1;
  const rows = R.chain.map(c => ({ name:c.side ? "x" : c.name, unit:c.side ? "cm" : "°", ans:c.val, r:c.r, opts:c.opts.slice(), pre:early && c.pre ? c.pre : "" }));
  const line = c => (c.pre ? c.pre + " " : "") + (c.side ? `x = ${vsN(c.val)} cm` : `${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}°`) + ` (${aWhy(c.r, c.p)}).`;
  const it = CHAIN(Object.assign(aModel(q, R, "given", "given"), { cat:"ap-chain", pic:aPic(q, "given", { W:360, H:230, u:13.5 }),
    q:`${R.words} ${R.ask} Work one step at a time: give each angle${R.chain.some(c => c.side) ? " (or side)" : ""} and the reason for it.`,
    rows, why:() => R.chain.map(line).join(" ") }));
  it.chainR = R;
  return it;
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(NAMESP), kinds = level === "sweet" ? ["nx", "quad"] : level === "mild" ? ["nx", "ext", "regInt", "quad"] : ["nx", "ext", "regInt", "sides", "can"];
  const kind = pick(kinds);
  if(kind === "nx"){ const n = pick([6, 7, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the interior angles of ${anP(n)} add to ${n} × 180° = ${n * 180}°. What went wrong?`,
      opts:[`From one corner it cuts into ${n} − 2 = ${n - 2} triangles, not ${n}: ${aSum(n)}°`, `Nothing: each side makes a triangle`, `It should be ${n} × 360°`, `It should be 360°, like every polygon`], two:true,
      why:() => sumWhy(n) }); }
  if(kind === "quad") return MC({ cat:"ap-mis", q:`${who} says: "A quadrilateral's angles add to 360° only if it is a square or a rectangle." What went wrong?`,
    opts:["Every quadrilateral cuts into 2 triangles: its angles always add to 360°", "Nothing: other quadrilaterals add to less", "Only a square's angles add to 360°", "Quadrilaterals' angles add to 180°"], two:true,
    why:() => "A diagonal cuts any quadrilateral into 2 triangles, so its angles add to 2 × 180° = 360°, whatever its shape." });
  if(kind === "ext"){ const n = pick([5, 6, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the exterior angles of ${anP(n)} add to ${aSum(n)}°, the same as its interior angles. What went wrong?`,
      opts:["The exterior angles of any convex polygon add to 360°", "Nothing: they are the same", `They add to ${n} × 180° = ${n * 180}°`, "Exterior angles add to 180°"], two:true,
      why:() => `Walk all the way round: you turn through every exterior angle and end up facing the way you started, one full turn. They add to 360°. (Interior + exterior at the ${n} corners: ${n * 180}° − 360° = ${aSum(n)}°.)` }); }
  if(kind === "regInt"){ const n = pick([8, 9, 10, 12]), e = 360 / n;
    return MC({ cat:"ap-mis", q:`${who} says each interior angle of a regular ${NMP(n)} is 360° ÷ ${n} = ${vsN(e)}°. What went wrong?`,
      opts:[`360° ÷ ${n} is each EXTERIOR angle: each interior angle is 180° − ${vsN(e)}° = ${vsN(180 - e)}°`, "Nothing: that's right", `It should be 180° ÷ ${n}`, `It should be ${n} × 180° ÷ 360°`], two:true,
      why:() => `The exterior angles add to 360°, so each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: ${vsN(180 - e)}°.` }); }
  if(kind === "sides"){ const n = pick([10, 12, 18, 20]), i = 180 - 360 / n;
    return MC({ cat:"ap-mis", q:`Each interior angle of a regular polygon is ${vsN(i)}°. ${who} works out 360° ÷ ${vsN(i)}° and says it can't be a polygon. What went wrong?`,
      opts:[`Divide 360° by the EXTERIOR angle: 180° − ${vsN(i)}° = ${vsN(360 / n)}°, and 360° ÷ ${vsN(360 / n)}° = ${n} sides`, "Nothing: no polygon has that angle", `Divide 180° by ${vsN(i)}°`, `Divide ${vsN(i)}° by 360°`], two:true,
      why:() => `The exterior angles add to 360°. Each exterior angle is 180° − ${vsN(i)}° = ${vsN(360 / n)}°, so there are 360° ÷ ${vsN(360 / n)}° = ${n} sides.` }); }
  const e = aCanNo(), int = 180 - e, nf = 360 / e;
  return MC({ cat:"ap-mis", q:`${who} says there is a regular polygon with interior angles of ${int}°: "360° ÷ ${e}° ≈ ${vsN(Math.round(nf * 10) / 10)}, so about ${Math.round(nf)} sides." What went wrong?`,
    opts:["The number of sides must be a whole number, so there's no such polygon", "Nothing: round it to the nearest whole number", "Divide 180° by the exterior angle instead", "It should be 360° ÷ the interior angle"], two:true,
    why:() => `${Math.round(nf)} sides would need exterior angles of exactly 360° ÷ ${Math.round(nf)} = ${vsN(360 / Math.round(nf))}°, not ${e}°. A polygon can't have part of a side: there is no regular polygon with interior angles of ${int}°.` });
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
