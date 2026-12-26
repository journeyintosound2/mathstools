/* =====================================================================
   PYTHAGORAS' THEOREM — STUDENT QUIZZES (2026-12-18)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/pythagoras-quiz/parts/*.js + pics.js + the teaching
   tool's engine (tools/tool-shell/src/squares-on-the-sides.html), wrapped
   in a factory of its own by tools/pythagoras-quiz/build.py. Fix the
   engine in the tool, then re-run build.py.

   Four pages, one engine (window.PYQ.scope): The Hypotenuse and the
   Theorem · Find a Side · Right-Angled? (the converse and triads) ·
   Mixed (all three in turn). Each runs Sweet to Spicy, ten questions,
   Stage 4, MA4-PYT-C-01. Word problems run through all four at Medium
   and Spicy.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question
   (the hypotenuse, the squares on the sides, cut and move, find a side,
   is it right-angled?, a problem drawn), with Show me ▸ / ◀. Before
   checking it stops short of the answer and its answer figures read "?";
   after checking it unlocks, and a wrong first answer plays it to the
   end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model at all.

   At Sweet and Mild the proof is a PUZZLE on the card: drag the four
   pieces of one small square, and the other small square, into the
   square on the hypotenuse (or press "Do it for me"); then the question.

   Answers: a choice, a number (whole, or to 1 or 2 decimal places), an
   exact square root (√41, from Medium, with a √ key), or the side of a
   triangle picked by clicking it. Only the FIRST check scores; an empty
   or unreadable check, or a nudge (not rounded yet, a square root where a
   decimal was asked, a decimal where the exact value was asked), is free;
   Next on an unanswered question counts as wrong. Nothing typed is ever
   saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"pythagoras-mixed-student-quiz", title:"Pythagoras' Theorem: Mixed", short:"Mixed", mastery:"pythagoras-mixed" }, window.PYQ || {});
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
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.sq = (function(HOOK){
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
     MATHS (DOM-free): right triangles, the squares on their sides, the cut-and-move
     dissection, and the questions. A later quiz or worksheet build can cut this section.
     Conventions: the right angle is at C = (0, 0); the shorter side a runs up the y-axis to
     B = (0, a), the shorter side b along the x-axis to A = (b, 0); the hypotenuse c is AB.
     Sides have at most one decimal place, so every square is exact to two decimal places.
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
  const sqv = x => rx(x * x);
  /* the root of n if it is a number with at most one decimal place */
  function rootOf(n){ const r = Math.round(Math.sqrt(Math.max(0, n)) * 10) / 10; return Math.abs(r * r - n) < 1e-7 ? r : null; }
  /* the two square numbers a whole number lies between: 36 < 41 < 49 */
  function between(n){ const lo = Math.floor(Math.sqrt(n) + 1e-9); return { lo, hi:lo + 1, lo2:lo * lo, hi2:(lo + 1) * (lo + 1) }; }
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  const numKeys = v => String(v).split("").map(c => c === "." ? "dot" : c);
  const KEYCAP = { sqrt:["√"], sq:["x²"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"] };
  const dpWords = dp => dp === 1 ? "to 1 decimal place" : "to 2 decimal places";
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };

  /* ---------------- right triangles ---------------- */
  const PRIM = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
  /* every triad (a multiple of a primitive one) whose longest side is at most maxC; ks may include 0.1, 0.2, 0.5 */
  function triads(maxC, ks){
    const out = [];
    PRIM.forEach(t => (ks || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).forEach(k => { const s = t.map(v => r1(v * k)); if(s[2] <= maxC + 1e-9 && s.every(v => isInt(v * 10))) out.push(s); }));
    return out;
  }
  const hypOf = (a, b) => Math.hypot(a, b);
  function triPts(a, b){ return { C:[0, 0], A:[b, 0], B:[0, a] }; }
  /* turning and flipping: o = { r: degrees, m: mirror first } */
  function orient(p, o){
    if(!o) return p;
    let x = p[0], y = p[1]; if(o.m) x = -x;
    const a = (o.r || 0) * D2R, c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  /* the square built outwards on the side PQ, away from the point I */
  function sqOn(P, Q, I){
    const d = sub2(Q, P); let n = [-d[1], d[0]];
    if(dot2(n, sub2(mid(P, Q), I)) < 0) n = [-n[0], -n[1]];
    return [P, Q, add2(Q, n), add2(P, n)];
  }
  /* a square collapsed onto its own side (the start of growing it) */
  const flatSq = s => [s[0], s[1], s[1], s[0]];
  function areaOf(poly){ let s = 0; for(let i = 0; i < poly.length; i++){ const p = poly[i], q = poly[(i + 1) % poly.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; }
  /* keep the part of a polygon where f(point) >= 0 (f is linear) */
  function clipHalf(poly, f){
    const out = [];
    for(let i = 0; i < poly.length; i++){
      const P = poly[i], Q = poly[(i + 1) % poly.length], fp = f(P), fq = f(Q);
      if(fp >= -1e-12) out.push(P);
      if((fp > 1e-12 && fq < -1e-12) || (fp < -1e-12 && fq > 1e-12)){ const t = fp / (fp - fq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); }
    }
    return out;
  }
  /* the dissection (after Henry Perigal, 1873): the square on the LONGER shorter side is cut through its
     centre, parallel and at right angles to the hypotenuse, into four equal pieces. Each piece SLIDES (no
     turning) so the centre goes to a corner of the square on the hypotenuse; the square on the other side
     slides into the gap left in the middle. */
  function perigal(a, b){
    const T = triPts(a, b), c = hypOf(a, b);
    const sqA = sqOn(T.C, T.B, T.A), sqB = sqOn(T.C, T.A, T.B), sqC = sqOn(T.A, T.B, T.C);
    const big = b >= a ? "b" : "a", BS = big === "b" ? sqB : sqA, SS = big === "b" ? sqA : sqB;
    const O = mid(BS[0], BS[2]);
    const u = [(T.A[0] - T.B[0]) / c, (T.A[1] - T.B[1]) / c], v = [-u[1], u[0]];
    const pieces = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([su, sv], i) => {
      let poly = clipHalf(BS, p => su * dot2(sub2(p, O), u));
      poly = clipHalf(poly, p => sv * dot2(sub2(p, O), v));
      let K = sqC[0], best = 1e18;
      sqC.forEach(q => { const sc = su * dot2(q, u) + sv * dot2(q, v); if(sc < best - 1e-9){ best = sc; K = q; } });
      pieces.push({ i, su, sv, pts:poly, T:sub2(K, O), out:mul2(norm(add2(mul2(u, su), mul2(v, sv))), c * .1) });
    });
    const Mc = mid(sqC[0], sqC[2]), Sc = mid(SS[0], SS[2]);
    return { T, a, b, c, sqA, sqB, sqC, big, BS, SS, O, u, v, pieces, small:{ pts:SS, T:sub2(Mc, Sc) }, Mc };
  }
  /* the second proof: four copies of the triangle in an (a + b) square, around c²; then moved so they
     leave a² and b². Pure translations. */
  function fourTri(a, b){
    const s = a + b;
    const T1 = [[0, 0], [b, 0], [0, a]], T2 = [[b, 0], [s, 0], [s, b]], T3 = [[s, b], [s, s], [a, s]], T4 = [[a, s], [0, s], [0, a]];
    const mv = [[0, 0], [0, a], [-a, -b], [b, 0]];
    return { s, tris:[T1, T2, T3, T4], mv, cSq:[[b, 0], [s, b], [a, s], [0, a]], aSq:[[b, 0], [s, 0], [s, a], [b, a]], bSq:[[0, a], [b, a], [b, s], [0, s]] };
  }

  /* ---------------- contexts (all made up) for Find a side: h along the ground, v up, c the sloping side ---------------- */
  const CTX4 = [
    { id:"ladder", u:"m", rng:{ h:[0.6, 2.6], v:[2, 7.8], c:[2.2, 8] }, intro:"A ladder leans against a wall.",
      fact:{ c:x => `The ladder is ${x} m long.`, h:x => `Its foot is ${x} m from the wall.`, v:x => `It reaches ${x} m up the wall.` },
      ask:{ c:"How long is the ladder?", h:"How far is its foot from the wall?", v:"How high up the wall does it reach?" } },
    { id:"ramp", u:"m", rng:{ h:[2, 9], v:[0.5, 1.6], c:[2, 9.2] }, intro:"A ramp runs from the ground up to a deck.",
      fact:{ c:x => `The ramp is ${x} m long.`, h:x => `It covers ${x} m along the ground.`, v:x => `It rises ${x} m.` },
      ask:{ c:"How long is the ramp?", h:"How far along the ground does it go?", v:"How high does it rise?" } },
    { id:"kite", u:"m", rng:{ h:[8, 40], v:[10, 50], c:[14, 60] }, intro:"A kite flies on a string tied to a peg in the ground.",
      fact:{ c:x => `The string is ${x} m long.`, h:x => `The kite is directly above a point ${x} m from the peg.`, v:x => `The kite is ${x} m above the ground.` },
      ask:{ c:"How long is the string?", h:"How far is the point under the kite from the peg?", v:"How high is the kite?" } },
    { id:"tv", u:"cm", rng:{ h:[50, 160], v:[30, 95], c:[60, 185] }, intro:"A TV screen is a rectangle. TVs are sold by the length of the screen's diagonal.",
      fact:{ c:x => `The diagonal is ${x} cm.`, h:x => `The screen is ${x} cm wide.`, v:x => `The screen is ${x} cm tall.` },
      ask:{ c:"How long is the diagonal?", h:"How wide is the screen?", v:"How tall is the screen?" } },
    { id:"gate", u:"m", rng:{ h:[1, 3.6], v:[0.9, 1.8], c:[1.4, 4] }, intro:"A gate is a rectangle with a brace along its diagonal.",
      fact:{ c:x => `The brace is ${x} m long.`, h:x => `The gate is ${x} m wide.`, v:x => `The gate is ${x} m tall.` },
      ask:{ c:"How long is the brace?", h:"How wide is the gate?", v:"How tall is the gate?" } }
  ];
  const CTXI = {}; CTX4.forEach(c => { CTXI[c.id] = c; });
  const inR = (x, r, k) => x >= r[0] * (k ? 1 / k : 1) - 1e-9 && x <= r[1] * (k || 1) + 1e-9;
  const dec1 = (lo, hi) => r1(lo + Math.random() * (hi - lo));
  /* contexts for Is it right-angled? */
  const CTX5 = [
    { id:"corner", u:"cm", txt:(p, q, r) => `A builder checks that the corner of a room is square. She marks a point ${p} cm along one wall and ${q} cm along the other wall, measured from the corner. The two marks are ${r} cm apart.`, ask:"Is the corner a right angle?" },
    { id:"frame", u:"m", txt:(p, q, r) => `A garden bed frame is meant to be a rectangle. Two of its sides are ${p} m and ${q} m, and the diagonal between their ends is ${r} m.`, ask:"Is the corner between those two sides a right angle?" },
    { id:"sail", u:"m", txt:(p, q, r) => `The three edges of a triangular shade sail are ${p} m, ${q} m and ${r} m long.`, ask:"Does the sail have a right angle?" }
  ];

  /* ---------------- the questions ---------------- */
  const ORIG = { r:0, m:false };
  function randOri(){ return { r:pick([0, 90, 180, 270]) + rnd(-30, 30), m:Math.random() < .5 }; }
  /* tab 4: two shorter sides h, v (and the hypotenuse c) to the numbers asked for */
  function legsFor(kind, rng){
    const ks = [0.1, 0.2, 0.3, 0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
    for(let t = 0; t < 300; t++){
      if(kind === "triad"){
        const s = pick(triads(rng.c[1], ks)), sw = Math.random() < .5;
        const h = sw ? s[1] : s[0], v = sw ? s[0] : s[1];
        if(inR(h, rng.h) && inR(v, rng.v) && inR(s[2], rng.c)) return { h, v };
      } else if(kind === "whole"){
        if(rng.h[1] - rng.h[0] < 1 && Math.ceil(rng.h[0]) > rng.h[1]) return null;
        const h = rnd(Math.ceil(rng.h[0]), Math.floor(rng.h[1])), v = rnd(Math.ceil(rng.v[0]), Math.floor(rng.v[1]));
        if(h > 0 && v > 0 && inR(hypOf(h, v), rng.c)) return { h, v };
      } else {
        const h = dec1(rng.h[0], rng.h[1]), v = dec1(rng.v[0], rng.v[1]);
        if(!isInt(h) && inR(hypOf(h, v), rng.c)) return { h, v };
      }
    }
    return null;
  }
  const PLAIN = { h:[2, 30], v:[2, 30], c:[3, 45] };
  const PLAIN_D = { h:[1.5, 20], v:[1.5, 20], c:[2, 28] };
  /* tab 6: boxes whose space diagonal is a whole number (l, w, h, diagonal) */
  const BOXES = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [8, 9, 12, 17], [6, 10, 15, 19], [4, 5, 20, 21], [4, 8, 19, 21]];
  function numKind(set){ return set.num === "mix" ? pick(["triad", "triad", "whole", "dec"]) : set.num; }
  function makeQ(tab, set){
    if(tab === 1){ const s = pick(triads(40, [1, 2, 3])); const sw = Math.random() < .5; return { tab, a:sw ? s[1] : s[0], b:sw ? s[0] : s[1], u:"cm" }; }
    if(tab === 2){
      if(set.fam === "whole"){ let a, b; do { a = rnd(2, 7); b = rnd(2, 8); } while(rootOf(a * a + b * b) != null || a === b); return { tab, a, b }; }
      const s = pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]]); return { tab, a:s[0], b:s[1] };
    }
    if(tab === 3){ const s = pick([[3, 4], [2, 5], [5, 7], [3, 6], [4, 7], [1.5, 4], [4, 3], [6, 3]]); return { tab, a:s[0], b:s[1] }; }
    if(tab === 4){
      for(let t = 0; t < 200; t++){
        const want = set.side === "mix" ? pick(["hyp", "short"]) : set.side;
        const useCtx = set.ctx === "ctx" || (set.ctx === "mix" && Math.random() < .5);
        const c = useCtx ? pick(CTX4) : null;
        let kind = numKind(set);
        if(kind === "whole" && c && c.id === "ramp") kind = "dec";
        const rng = c ? c.rng : kind === "dec" ? PLAIN_D : PLAIN;
        const L = legsFor(kind, rng); if(!L) continue;
        if(Math.max(L.h, L.v) > 9 * Math.min(L.h, L.v)) continue;
        const H = hypOf(L.h, L.v);
        let q;
        if(want === "hyp") q = { tab, want, h:L.h, v:L.v, ctx:c ? c.id : null };
        else {
          /* a shorter side: the hypotenuse and one side are given, with the numbers asked for */
          const leg = Math.random() < .5 ? "h" : "v", other = leg === "h" ? "v" : "h";
          let cv = H;
          if(kind === "triad"){ if(!isInt(H * 10) || Math.abs(H - r1(H)) > 1e-9) continue; cv = r1(H); }
          else if(kind === "whole"){ cv = Math.ceil(H); if(cv - L[other] < 1) continue; }
          else { cv = r1(H + Math.random() * .6); }
          const kv = L[other], miss = Math.sqrt(sqv(cv) - sqv(kv));
          if(!(miss > .2)) continue;
          q = { tab, want, c:cv, known:other, kv, ctx:c ? c.id : null };
          const R0 = derive(Object.assign({ u:"cm", ori:ORIG }, q));
          if(c && !inR(R0.T[leg], c.rng[leg], 1.6)) continue;
        }
        q.u = c ? c.u : "cm"; q.ori = !c && set.turn && Math.random() < .6 ? randOri() : ORIG;
        if(c && want === "hyp" && !inR(H, c.rng.c, 1.2)) continue;
        return q;
      }
      return DEFQ[4]();
    }
    if(tab === 5){
      for(let t = 0; t < 200; t++){
        const right = set.ans === "right" ? true : set.ans === "not" ? false : Math.random() < .55;
        const kind = set.num === "mix" ? pick(["whole", "whole", "dec"]) : set.num === "triad" ? "whole" : set.num;
        const useCtx = set.ctx === "ctx" || (set.ctx === "mix" && Math.random() < .45);
        const c = useCtx ? pick(CTX5) : null;
        const ks = kind === "dec" ? [0.1, 0.2, 0.3, 0.5] : [1, 2, 3, 4, 5, 10, 20];
        let s = pick(triads(kind === "dec" ? 6 : c && c.u === "cm" ? 200 : 60, ks)).slice();
        if(kind === "dec" && s.every(v => isInt(v))) continue;
        if(c && c.u === "cm" && s[2] < 40) continue;
        if(c && c.u === "m" && (s[2] > 12 || s[0] < .5)) continue;
        if(!right){
          const st = kind === "dec" ? pick([0.1, 0.2, 0.3]) : (s[2] > 40 ? pick([1, 2, 3, 5]) : pick([1, 2]));
          const which = Math.random() < .6 ? 2 : pick([0, 1]);
          s[which] = r1(s[which] + (Math.random() < .5 ? st : -st));
          const so = s.slice().sort((x, y) => x - y);
          if(so[0] + so[1] <= so[2] + .05 || so[0] <= 0) continue;
          if(Math.abs(sqv(so[0]) + sqv(so[1]) - sqv(so[2])) < 1e-6) continue;
        }
        /* a corner or a frame: the third measurement is the diagonal across the corner, so it is the one to test (the longest);
           only the sail's three edges may come in any order */
        const so = s.slice().sort((x, y) => x - y);
        return { tab, s:c && c.id !== "sail" ? shuffle([so[0], so[1]]).concat([so[2]]) : shuffle(s), ctx:c ? c.id : null, u:c ? c.u : "cm" };
      }
      return DEFQ[5]();
    }
    if(tab === 6){
      const pool = set.prob === "3d" ? ["box"] : set.prob === "2d" ? ["park", "tent", "grid", "fit", "fence"] : ["park", "tent", "grid", "fit", "fence", "box"];
      for(let t = 0; t < 200; t++){
        const p = pick(pool), kind = numKind(set);
        if(p === "park"){
          const L = kind === "triad" ? pick(triads(300, [5, 10, 20, 30, 40, 50]).filter(s => s[0] >= 40)) : null;
          const l = L ? L[1] : rnd(6, 30) * 10, w = L ? L[0] : rnd(3, 15) * 10;
          if(w >= l) continue;
          return { tab, p, l, w, u:"m" };
        }
        if(p === "tent"){
          let half, ht;
          if(kind === "triad" || kind === "mix"){ const s = pick(triads(6, [0.1, 0.2, 0.3, 0.5, 1])); const sw = Math.random() < .5; half = sw ? s[1] : s[0]; ht = sw ? s[0] : s[1]; if(half > 3 || ht > 3.5 || ht < 1) continue; return { tab, p, s:s[2], w:r1(2 * half), u:"m" }; }
          const sl = dec1(1.8, 3.4), w = r1(2 * dec1(0.8, 2.2)); half = w / 2;
          if(sl <= half + .3) continue;
          return { tab, p, s:sl, w, u:"m" };
        }
        if(p === "grid"){
          let dx, dy;
          if(kind === "triad"){ const s = pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]]); dx = s[0]; dy = s[1]; } else { dx = rnd(2, 9); dy = rnd(2, 9); if(rootOf(dx * dx + dy * dy) != null && Math.random() < .7) continue; }
          const x1 = rnd(0, 12 - dx), y1 = rnd(0, 12 - dy);
          const flip = Math.random() < .5;
          return { tab, p, P1:[x1, flip ? y1 + dy : y1], P2:[x1 + dx, flip ? y1 : y1 + dy], u:"km", names:pick([["the school", "the pool"], ["the library", "the park"], ["the station", "the beach"], ["the shops", "the oval"]]) };
        }
        if(p === "fit"){
          let l, w; if(kind === "triad"){ const s = pick(triads(80, [2, 3, 4, 5, 6, 8, 10]).filter(s => s[0] >= 12)); l = s[1]; w = s[0]; } else { l = rnd(20, 60); w = rnd(12, l - 4); }
          const d = hypOf(l, w), yes = Math.random() < .5, L = yes ? Math.floor(d - rnd(1, 4)) : Math.ceil(d + rnd(1, 4));
          if(L <= l + 1) continue;
          return { tab, p, l, w, L, u:"cm", thing:pick(["an umbrella", "a ruler", "a rolled-up poster", "a wooden spoon"]) };
        }
        if(p === "fence"){
          let a, b; if(kind === "triad"){ const s = pick(triads(30, [1, 2, 3, 4])); a = s[0]; b = s[1]; } else if(kind === "dec"){ a = dec1(2, 9); b = dec1(2, 9); } else { a = rnd(2, 12); b = rnd(2, 12); }
          if(Math.abs(a - b) < .5) continue;
          return { tab, p, a, b, u:"m" };
        }
        if(p === "box"){
          if(kind === "whole" || kind === "dec"){ const l = rnd(10, 40), w = rnd(5, 25), h = rnd(4, 20); if(w >= l) continue; return { tab, p, l, w, h, u:"cm" }; }
          const B = pick(BOXES), k = pick([1, 1, 2, 3, 4].filter(k => B[2] * k <= 60)) || 1;
          const s = shuffle([B[0], B[1], B[2]].map(v => v * k)).sort((x, y) => y - x);
          return { tab, p, l:s[0], w:s[1], h:s[2], u:"cm" };
        }
      }
      return DEFQ[6]();
    }
    return DEFQ[tab]();
  }
  /* the first question of each tab: chosen so the story is clear */
  const DEFQ = {
    1:() => ({ tab:1, a:6, b:8, u:"cm" }),
    2:() => ({ tab:2, a:3, b:4 }),
    3:() => ({ tab:3, a:3, b:4 }),
    4:() => ({ tab:4, want:"hyp", h:12, v:5, ctx:null, u:"cm", ori:ORIG }),
    5:() => ({ tab:5, s:[8, 10, 6], ctx:null, u:"cm" }),
    6:() => ({ tab:6, p:"park", l:120, w:50, u:"m" })
  };
  const BOXQ = () => ({ tab:6, p:"box", l:12, w:4, h:3, u:"cm" });

  /* ---------------- everything worked out from a question ---------------- */
  const ROLE_COL = { h:"b", v:"a", c:"c" };
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1 || q.tab === 2 || q.tab === 3){
      const a = q.a, b = q.b, c = hypOf(a, b);
      Object.assign(R, { a, b, c, a2:sqv(a), b2:sqv(b), c2:rx(a * a + b * b), angA:atanD(a / b), angB:atanD(b / a), u:q.u || "" });
      R.cExact = rootOf(R.c2);
      if(q.tab === 3) R.P = perigal(a, b);
      return R;
    }
    if(q.tab === 4){
      const c = q.ctx ? CTXI[q.ctx] : null;
      Object.assign(R, { want:q.want, ctx:c, u:q.u || (c ? c.u : "cm"), ori:q.ori || ORIG });
      if(q.want === "hyp"){
        R.T = { h:q.h, v:q.v, c:hypOf(q.h, q.v) };
        R.known = ["h", "v"]; R.unk = "c";
        R.n = rx(sqv(q.h) + sqv(q.v));
        R.keys = ["sqrt", ...numKeys(q.h), "sq", "add", ...numKeys(q.v), "sq", "eq"];
      } else {
        const leg = q.known === "h" ? "v" : "h";
        R.n = rx(sqv(q.c) - sqv(q.kv));
        R.T = { c:q.c, [q.known]:q.kv, [leg]:Math.sqrt(R.n) };
        R.known = ["c", q.known]; R.unk = leg;
        R.keys = ["sqrt", ...numKeys(q.c), "sq", "sub", ...numKeys(q.kv), "sq", "eq"];
      }
      R.x = Math.sqrt(R.n); R.ex = rootOf(R.n); R.wholeN = isInt(R.n);
      R.cres = calcShow(R.x);
      return R;
    }
    if(q.tab === 5){
      const s = q.s.slice().sort((x, y) => x - y), [p, qq, r] = s;
      const P2 = sqv(p), Q2 = sqv(qq), R2 = sqv(r), sum = rx(P2 + Q2);
      const cmp = Math.abs(sum - R2) < 1e-6 ? 0 : R2 > sum ? 1 : -1;
      const gam = acosD((p * p + qq * qq - r * r) / (2 * p * qq));
      const whole = s.every(isInt);
      let fam = null;
      if(whole && cmp === 0){ const g = gcd(gcd(p, qq), r); fam = { g, base:[p / g, qq / g, r / g] }; }
      return Object.assign(R, { s, p, q:qq, r, P2, Q2, R2, sum, cmp, gam, whole, triad:whole && cmp === 0, fam, ctx:q.ctx ? CTX5.find(c => c.id === q.ctx) : null, u:q.u || "cm", shown:q.s });
    }
    /* tab 6: the problems, each a list of right triangles to solve */
    const u = q.u;
    Object.assign(R, { p:q.p, u });
    const solve = (want, sides) => {
      /* sides: { h, v, c } with the unknown null; n kept exact */
      const n = want === "c" ? rx(sqv(sides.h) + sqv(sides.v)) : rx(sqv(sides.c) - sqv(want === "h" ? sides.v : sides.h));
      return { want, sides, n, x:Math.sqrt(n), ex:rootOf(n), wholeN:isInt(n) };
    };
    if(q.p === "park"){ const s = solve("c", { h:q.l, v:q.w }); R.tris = [s]; R.fin = q.l + q.w - s.x; }
    if(q.p === "tent"){ R.half = r2(q.w / 2); const s = solve("v", { h:R.half, c:q.s }); R.tris = [s]; }
    if(q.p === "grid"){ R.dx = Math.abs(q.P2[0] - q.P1[0]); R.dy = Math.abs(q.P2[1] - q.P1[1]); const s = solve("c", { h:R.dx, v:R.dy }); R.tris = [s]; }
    if(q.p === "fit"){ const s = solve("c", { h:q.l, v:q.w }); R.tris = [s]; R.fits = q.L <= s.x + 1e-9; }
    if(q.p === "fence"){ const s = solve("c", { h:q.b, v:q.a }); R.tris = [s]; R.fin = q.a + q.b + s.x; }
    if(q.p === "box"){
      const s1 = solve("c", { h:q.l, v:q.w });
      /* the second triangle: the floor's diagonal (kept exact as √n1) and the height */
      const n2 = rx(s1.n + sqv(q.h));
      const s2 = { want:"c", sides:{ h:Math.sqrt(s1.n), v:q.h, c:null }, n:n2, x:Math.sqrt(n2), ex:rootOf(n2), wholeN:isInt(n2), keepN:s1.n };
      R.tris = [s1, s2];
    }
    R.q = q;
    return R;
  }
  /* is the question sensible? (your own questions are checked here too) */
  function okQ(q){
    const pos = v => typeof v === "number" && v > 0 && isFinite(v);
    if(q.tab <= 3){ if(!pos(q.a) || !pos(q.b)) return { ok:false, msg:"Both sides must be more than 0." }; return { ok:true }; }
    if(q.tab === 4){
      if(q.want === "hyp"){ if(!pos(q.h) || !pos(q.v)) return { ok:false, msg:"Both sides must be more than 0." }; return { ok:true }; }
      if(!pos(q.c) || !pos(q.kv)) return { ok:false, msg:"Both sides must be more than 0." };
      if(q.kv >= q.c) return { ok:false, msg:"The hypotenuse is the longest side: make it longer than the other side." };
      return { ok:true };
    }
    if(q.tab === 5){
      if(!q.s.every(pos)) return { ok:false, msg:"All three sides must be more than 0." };
      const s = q.s.slice().sort((x, y) => x - y);
      if(s[0] + s[1] <= s[2] + 1e-9) return { ok:false, msg:`Those three can't make a triangle: ${vs(s[0])} + ${vs(s[1])} isn't more than ${vs(s[2])}.` };
      return { ok:true };
    }
    return { ok:true };
  }
  const qSig = q => JSON.stringify([q.tab, q.a, q.b, q.h, q.v, q.c, q.kv, q.want, q.s, q.p, q.l, q.w, q.P1, q.ctx]);

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const S = { set:{ tab:1, fam:"triad", side:"mix", ans:"mix", prob:"mix", num:"mix", ctx:"mix", ex:"both", dp:1, turn:true, noRight:true, pred:true, est:true, mis:false, two:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, est:null, tags:null, drag:null, calc:false, sweepA:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const CLS = { a:"cA", b:"cB", c:"cC", x:"cUnk" };
  const C_ = (k, s) => `<span class="${CLS[k]}">${s}</span>`;
  const SQ = (x, k) => `<span class="nw${k ? " " + CLS[k] : ""}">${x}<span class="sp">2</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const LV = (t, k) => `<i class="lv${k ? " " + CLS[k] : ""}">${t}</i>`;
  const XV = LV("x", "x"), YV = `<i class="lv" style="color:#0f766e">y</i>`;
  const SENT = t => ({ sent:t });
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  const keysText = keys => keys.map(k => /^\d$/.test(k) ? k : KEYCAP[k] ? KEYCAP[k][0] : k).join(" ").replace(/(\d) (?=\d)/g, "$1").replace(/(\d) · (\d)/g, "$1.$2").replace(/· (\d)/g, ".$1").replace(/(\d)\.(\d) (?=\d)/g, "$1.$2");
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* an answer as it is written: exact where it can be, and a decimal */
  function ansParts(n, ex, wholeN){
    const dp = DP();
    if(ex != null) return { exact:vs(ex), dec:null, rt:RAD(vs(n)), s:vs(ex), exactS:vs(ex), word:vs(ex) };
    const dec = fx(Math.sqrt(n), dp);
    if(wholeN && S.set.ex === "both") return { exact:RAD(vs(n)), dec, rt:RAD(vs(n)), s:`√${vs(n)} ≈ ${dec}`, exactS:`√${vs(n)}`, word:dec };
    return { exact:null, dec, rt:RAD(vs(n)), s:`≈ ${dec}`, exactS:null, word:dec };
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const round90 = a => { const A1 = Math.round(a); return [A1, 90 - A1]; };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1){
      const u = R.u, [A1, B1] = round90(R.angA);
      add("tri", "A right-angled triangle", "One of its angles is a right angle, 90°, marked with a small square. Every other angle in the triangle is smaller than that.");
      add("opp", "Opposite the right angle", "The side opposite the right angle is called the hypotenuse. It is the only side that doesn't touch the right angle.",
        { dur:1300, w:[SENT(`the hypotenuse: the side <b class="cC">opposite the right angle</b>`)] });
      add("long", "The longest side", `Measure the three sides: ${vs(R.a)} ${u}, ${vs(R.b)} ${u} and ${vs(R.c)} ${u}. The hypotenuse is the longest.`,
        { dur:1200, w:[SENT(`the hypotenuse: the <b class="cC">longest side</b> (${vs(R.c)} ${u})`)] });
      add("why", "Why it is always the longest", `The angles add to 180°. The right angle takes 90°, so the other two share the other 90° (here ${A1}° and ${B1}°): each is smaller than the right angle. The biggest angle always faces the longest side.`,
        { dur:1200, w:[`90° + ${A1}° + ${B1}° = 180°`] });
      add("drag", "Change the triangle", "Drag a corner, or use ↑ and ↓. The right angle is always the biggest angle, so the hypotenuse is always the longest side.", { live:true, dur:900, w:[{ live:1 }] });
      add("turn", "Your turn", "The triangle is turned round. Click the hypotenuse, then check. If there's no right angle there's no hypotenuse: choose No hypotenuse.", { live:true, dur:900 });
    } else if(q.tab === 2){
      const a = R.a, b = R.b, s = a + b, t = a * b / 2, A2 = R.a2, B2 = R.b2, C2 = R.c2, ce = R.cExact;
      add("tri", "On a grid", `A right-angled triangle on a grid of unit squares. Its shorter sides are ${a} and ${b}. The hypotenuse is ${ce != null ? vs(ce) : "about " + fx(R.c, 2)}.`, { dur:1200 });
      add("squares", "A square on each side", "Build a square outwards on each side. Each square's side is a side of the triangle.", { dur:1700 });
      add("count", "Count the two smaller squares", `The square on the side of ${a} is ${a} rows of ${a}: ${A2} small squares. The square on the side of ${b} holds ${b} × ${b} = ${B2}.`,
        { dur:1300, w:[`${SQ(a, "a")} = ${A2}`, `${SQ(b, "b")} = ${B2}`] });
      add("tilt", "The tilted square", `Its sides don't follow the grid, so count it another way: the ${s} by ${s} square around it, less the four corner triangles. ${s} × ${s} = ${s * s} and each triangle is ½ × ${a} × ${b} = ${vs(t)}, so the tilted square is ${s * s} − 4 × ${vs(t)} = ${C2}.`,
        { dur:1700, w:[`${SQ(s)} − 4 × ${vs(t)} = ${s * s} − ${vs(4 * t)} = ${C(C2)}`] });
      add("add", "Compare the three squares", `${A2} + ${B2} = ${C2}: the two smaller squares together make the square on the hypotenuse.`,
        { dur:1000, w:[`${SQ(a, "a")} + ${SQ(b, "b")} = ${A2} + ${B2} = ${C(C2)}` + (ce != null ? ` = ${SQ(vs(ce), "c")}` : "")] });
      if(set.pred) add("pred", "Does it always work?", "Will the two smaller squares always add up to the square on the hypotenuse, for every right-angled triangle? Choose one.", { live:true });
      add("drag", "Try other right triangles", "Drag a corner, or use ↑ and ↓. Whatever the sides, the two smaller squares add up to the square on the hypotenuse.", { live:true, dyn:"pred", dur:900, w:[{ live:2 }] });
      add("angle", "Not a right angle", "Drag the top corner round, or use ↑ and ↓, to open or close the angle. More than 90°: the square on the longest side is more than the other two. Less: it's less. Only a right angle makes them equal.",
        { live:true, dur:1100, w:[{ live:3 }] });
      add("rule", "What we noticed", "In a right-angled triangle, the square on the hypotenuse equals the two other squares added together: a² + b² = c², where c is the hypotenuse. Tab 3 shows why it is always true.",
        { dur:900, w:[`${SQ(LV("a"), "a")} + ${SQ(LV("b"), "b")} = ${SQ(LV("c"), "c")}<span class="wt">c is the hypotenuse</span>`] });
    } else if(q.tab === 3){
      const P = R.P, BL = P.big === "b" ? R.b : R.a, SL = P.big === "b" ? R.a : R.b, eqA = R.a === R.b;
      add("sq", "Three squares", `Squares on the three sides of a right-angled triangle with shorter sides ${vs(R.a)} and ${vs(R.b)}.`, { dur:1500 });
      add("centre", eqA ? "The middle of one small square" : "The middle of the bigger small square", `Join the opposite corners of the square on the side of ${vs(BL)}: the diagonals cross at its centre.`, { dur:1100 });
      add("cut1", "Cut parallel to the hypotenuse", "Cut straight through the centre, parallel to the hypotenuse (the arrows mark parallel lines).", { dur:1300 });
      add("cut2", "Cut at right angles to it", "Cut through the centre again, at right angles to the first cut. That makes four pieces, all the same shape and size.", { dur:1200 });
      add("apart", "Four equal pieces", "Pull the four pieces apart a little.", { dur:1000 });
      add("slide", "Slide them into the big square", "Each piece slides, without turning, into a corner of the square on the hypotenuse.", { dur:2600 });
      add("small", "The other square fills the gap", `The gap left in the middle is a square, ${vs(SL)} by ${vs(SL)}: the square on the other shorter side slides straight in.`, { dur:1800 });
      add("fill", "Nothing left over", "The pieces fill the square on the hypotenuse exactly, with no gaps and no overlaps. So c² = a² + b².",
        { dur:900, w:[`${SQ(LV("c"), "c")} = ${SQ(LV("a"), "a")} + ${SQ(LV("b"), "b")}`, `${SQ(LV("c"), "c")} = ${SQ(vs(R.a), "a")} + ${SQ(vs(R.b), "b")} = ${vs(R.a2)} + ${vs(R.b2)} = ${C(vs(R.c2))}`] });
      add("any", "Any right triangle", "Drag a corner, or use ↑ and ↓, to change the triangle. Move the slider to slide the pieces back and forth: they always fit.", { live:true, dur:1000 });
      if(set.two){
        add("four1", "Another way: four triangles", "Four copies of the triangle fit inside a square whose side is a + b, leaving the square on the hypotenuse in the middle.", { dur:1700 });
        add("four2", "Move the four triangles", "Slide the four triangles, without turning them, into two rectangles. The space left is now the two smaller squares.", { dur:2400 });
        add("four3", "Take the triangles away", "Both big squares are the same size and both hold the same four triangles, so the space left is the same: c² = a² + b².",
          { dur:900, w:[`(${LV("a")} + ${LV("b")})${`<span class="sp">2</span>`} − 4 triangles: &nbsp;${SQ(LV("c"), "c")} = ${SQ(LV("a"), "a")} + ${SQ(LV("b"), "b")}`] });
      }
      add("words", "Pythagoras' theorem", "In any right-angled triangle, the square on the hypotenuse equals the sum of the squares on the other two sides: c² = a² + b², where c is the hypotenuse.",
        { dur:900, w:[SENT("<b>In words:</b> the square on the hypotenuse equals the sum of the squares on the other two sides."), `${SQ(LV("c"), "c")} = ${SQ(LV("a"), "a")} + ${SQ(LV("b"), "b")}<span class="wt">c is the hypotenuse</span>`] });
    } else if(q.tab === 4){
      const T = R.T, u = R.u, hyp = R.want === "hyp", kn = R.known, A = ansParts(R.n, R.ex, R.wholeN);
      const sv = r => vs(T[r]), K = r => C_(ROLE_COL[r], sv(r));
      const nS = vs(R.n);
      add("sketch", R.ctx ? "The triangle in the picture" : "The triangle", R.ctx ? `The right-angled triangle in the picture: the right angle, the two sides we know and the side we want, x.` : `Two sides are known. The side we want is x.`, { dur:1300 });
      if(set.pred) add("pick", "Hypotenuse or shorter side?", "Is x the hypotenuse, or one of the shorter sides? Look for the right angle. Choose one.", { live:true });
      add("which", hyp ? "x is the hypotenuse" : "x is a shorter side", hyp ? `The hypotenuse is opposite the right angle: here it is x. So x is the longest side: we will add the squares of the other two.`
        : `The hypotenuse is opposite the right angle: here it is ${sv("c")} ${u}. So x is one of the shorter sides: we will take a square away.`, { dur:1100, dyn:"pick" });
      if(set.est) add("est", "Estimate first", "The triangle is drawn to scale. Drag the pink bar, or use ↑ and ↓, to estimate x.", { live:true, dur:800 });
      const k1 = kn[0], k2 = kn[1];
      if(hyp){
        add("squares", "Square the sides we know", `The squares on the two shorter sides: ${sv(k1)}² = ${vs(sqv(T[k1]))} and ${sv(k2)}² = ${vs(sqv(T[k2]))}. The square on x is x².`,
          { dur:1600, w:[`${SQ(XV)} = ${SQ(sv(k1), ROLE_COL[k1])} + ${SQ(sv(k2), ROLE_COL[k2])}`] });
        add("addtake", "Add them", `x² = ${vs(sqv(T[k1]))} + ${vs(sqv(T[k2]))} = ${nS}: the two smaller squares together make the square on x.`,
          { dur:1300, w:[`${SQ(XV)} = ${vs(sqv(T[k1]))} + ${vs(sqv(T[k2]))}`, `${SQ(XV)} = ${nS}`] });
      } else {
        add("squares", "Start from Pythagoras' theorem", `The hypotenuse is ${sv("c")}, so ${sv("c")}² = x² + ${sv(k2)}²: the square on the hypotenuse is the other two added together.`,
          { dur:1600, w:[`${SQ(sv("c"), "c")} = ${SQ(XV)} + ${SQ(sv(k2), ROLE_COL[k2])}`] });
        add("addtake", "Take one away", `So x² is the big square take away the other one: x² = ${vs(sqv(T.c))} − ${vs(sqv(T[k2]))} = ${nS}.`,
          { dur:1300, w:[`${SQ(XV)} = ${SQ(sv("c"), "c")} − ${SQ(sv(k2), ROLE_COL[k2])}`, `${SQ(XV)} = ${vs(sqv(T.c))} − ${vs(sqv(T[k2]))}`, `${SQ(XV)} = ${nS}`] });
      }
      let rootTip, rootW = [`${XV} = ${RAD(nS)}`];
      if(R.ex != null){ rootTip = `x² = ${nS}, so x is the number whose square is ${nS}: x = √${nS} = ${vs(R.ex)}.`; rootW = [`${XV} = ${RAD(nS)} = ${NUM(HIDE("v:x", vs(R.ex)))}`]; }
      else if(R.wholeN){ const bw = between(R.n); rootTip = `x² = ${nS}. ${nS} is between the square numbers ${bw.lo2} = ${bw.lo}² and ${bw.hi2} = ${bw.hi}², so x is between ${bw.lo} and ${bw.hi}. Exactly, x = √${nS}.`; rootW.push({ btw:1 }); }
      else rootTip = `x² = ${nS}, so x = √${nS}: the number whose square is ${nS}. The calculator works it out.`;
      add("root", "Undo the square", rootTip, { dur:1200, w:rootW });
      if(R.ex == null) add("calc", "On the calculator", `Press ${keysText(R.keys)}: it squares, ${hyp ? "adds" : "takes away"} and finds the square root in one go.`, { live:true, keys:R.keys, w:[{ keys:R.keys, res:HIDE("v:cres", R.cres) }] });
      const ansW = A.exact && A.dec ? `${XV} = ${A.exact} ≈ ${NUM(HIDE("v:x", A.dec))}` : A.dec ? `${XV} ≈ ${NUM(HIDE("v:x", A.dec))}` : `${XV} = ${NUM(HIDE("v:x", A.exact))}`;
      add("ans", "The answer", `x ${A.exact && !A.dec ? "= " + A.exact : A.exactS ? "= " + A.exactS + " ≈ " + A.dec : "≈ " + A.dec} ${u}${A.dec ? ` (${dpWords(DP())})` : ""}. ` + checkSide(R),
        { dur:1100, dyn:"ans4", w:[ansW + `<span class="un">${u}</span>`] });
      if(set.mis){
        const wrongN = hyp ? rx(Math.abs(sqv(T[k1]) - sqv(T[k2]))) : rx(sqv(T.c) + sqv(T[k2]));
        const wx = fx(Math.sqrt(wrongN), DP());
        add("mis", "A tempting mistake", hyp ? `Taking away instead of adding gives x² = ${vs(Math.max(sqv(T[k1]), sqv(T[k2])))} − ${vs(Math.min(sqv(T[k1]), sqv(T[k2])))} = ${vs(wrongN)}, so x ≈ ${wx}. But x is the hypotenuse, the longest side, and ${wx} is shorter than ${vs(Math.max(T[k1], T[k2]))}.`
          : `Adding instead of taking away gives x² = ${vs(sqv(T.c))} + ${vs(sqv(T[k2]))} = ${vs(wrongN)}, so x ≈ ${wx}. But a shorter side can't be longer than the hypotenuse (${sv("c")}).`,
          { dur:1000, wrong:wx, w:[{ h:`<span class="cM">${SQ(XV)} = ${hyp ? `${vs(Math.max(sqv(T[k1]), sqv(T[k2])))} − ${vs(Math.min(sqv(T[k1]), sqv(T[k2])))}` : `${vs(sqv(T.c))} + ${vs(sqv(T[k2]))}`} ✗</span>`, mis:1 }] });
      }
    } else if(q.tab === 5){
      const p = vs(R.p), qq = vs(R.q), r = vs(R.r), P2 = vs(R.P2), Q2 = vs(R.Q2), R2 = vs(R.R2), sum = vs(R.sum);
      const gS = R.cmp === 0 ? "90°" : fx(R.gam, 1) + "°";
      add("build", "Build the triangle", `Put the longest side, ${r}, along the bottom. Draw an arc of radius ${qq} from one end and an arc of radius ${p} from the other. They cross at the third corner.`, { dur:1900 });
      add("join", "Join it up", "Join the corners. Three lengths make only one triangle (turned or flipped, it's the same shape).", { dur:1100 });
      add("long", "The longest side", `If the triangle has a right angle, the hypotenuse is opposite it, and the hypotenuse is the longest side: ${r}. So the angle to check is the one opposite ${r}.`, { dur:1000 });
      if(set.pred) add("pick", "Predict", `Is the angle opposite ${r} a right angle, less than 90° or more than 90°? Choose one.`, { live:true });
      add("square", "Square each side", `${p}² = ${P2}, ${qq}² = ${Q2} and ${r}² = ${R2}.`, { dur:1600, w:[`${SQ(p, "a")} + ${SQ(qq, "b")} = ${P2} + ${Q2} = ${sum}`, `${SQ(r, "c")} = ${R2}`] });
      const cmpTip = R.cmp === 0 ? `${P2} + ${Q2} = ${sum}, exactly ${r}² = ${R2}. The two smaller squares add up to the square on the longest side.`
        : R.cmp > 0 ? `${P2} + ${Q2} = ${sum}, but ${r}² = ${R2} is more. The square on the longest side is too big.` : `${P2} + ${Q2} = ${sum}, but ${r}² = ${R2} is less. The square on the longest side is too small.`;
      add("compare", "Compare", cmpTip, { dur:1100, dyn:"pick", w:[R.cmp === 0 ? `${sum} = ${R2} ✓` : `${sum} ${R.cmp > 0 ? "&lt;" : "&gt;"} ${R2}`] });
      add("angle", "Measure the angle", `The angle opposite ${r} measures ${HIDE("v:g", gS)}${R.cmp === 0 ? ": a right angle." : "."}`, { dur:1200 });
      add("verdict", R.cmp === 0 ? "So it is right-angled" : "So it isn't right-angled", R.cmp === 0
        ? "If the two smaller squares add up to the square on the longest side, the triangle has a right angle, opposite the longest side. This is the converse of Pythagoras' theorem: the theorem run backwards."
        : `The squares don't add up, so there's no right angle. ${R.cmp > 0 ? "The square on the longest side is more, so the angle opposite it is more than 90°: an obtuse-angled triangle." : "The square on the longest side is less, so the angle opposite it is less than 90°: every angle is acute."}`,
        { dur:900, w:[SENT(R.cmp === 0 ? `${SQ(p, "a")} + ${SQ(qq, "b")} = ${SQ(r, "c")}, so <b>right-angled</b> (the converse)` : `${SQ(p, "a")} + ${SQ(qq, "b")} ≠ ${SQ(r, "c")}, so <b>not right-angled</b> (${R.cmp > 0 ? "obtuse" : "acute"})`)] });
      let tt;
      if(R.triad){ const f = R.fam; tt = `A Pythagorean triad is a set of three whole numbers with a² + b² = c². ${p}, ${qq} and ${r} are whole numbers and they fit, so they are a Pythagorean triad${f.g > 1 ? `: ${f.base.join(", ")} made ${f.g} times as big` : ""}.`; }
      else if(R.whole) tt = `A Pythagorean triad is three whole numbers with a² + b² = c². ${p}, ${qq} and ${r} are whole numbers, but ${sum} isn't ${R2}, so they aren't a triad.`;
      else tt = R.cmp === 0 ? `They make a right-angled triangle, but ${p}, ${qq} and ${r} aren't all whole numbers, so they aren't a Pythagorean triad (${R.s.map(x => vs(x * 10)).join(", ")} would be).` : `They aren't all whole numbers, and they don't fit a² + b² = c², so they aren't a Pythagorean triad.`;
      add("triad", "A Pythagorean triad?", tt, { dur:900, w:[SENT(R.triad ? `${p}, ${qq}, ${r}: <b>a Pythagorean triad</b>` : `${p}, ${qq}, ${r}: <b>not a triad</b>`)] });
    } else {
      buildSteps6(add, R, set);
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = [];
    ST.forEach((s, i) => s.w.forEach(h => WL.push(typeof h === "string" ? { h, s:i } : Object.assign({ s:i }, h))));
  }
  const C = s => `<span class="cC">${s}</span>`;
  /* the problems: each step names the triangle it uses */
  function buildSteps6(add, R, set){
    const q = R.q, u = R.u, t1 = R.tris[0];
    const solveSteps = (t, i, letter, LT) => {
      const s = t.sides, nS = vs(t.n), A = ansParts(t.n, t.ex, t.wholeN), ii = i + 1;
      if(t.want === "c"){
        const hS = t.keepN != null ? vs(t.keepN) : vs(sqv(s.h));
        add("py" + ii, i === 1 ? "Pythagoras again" : "Pythagoras", `${letter} is the hypotenuse (opposite the right angle), so ${letter}² = ${t.keepN != null ? "y²" : vs(s.h) + "²"} + ${vs(s.v)}² = ${hS} + ${vs(sqv(s.v))} = ${nS}.`,
          { dur:1200, w:[`${SQ(LT)} = ${t.keepN != null ? SQ(YV) : SQ(vs(s.h), "b")} + ${SQ(vs(s.v), "a")}`, `${SQ(LT)} = ${hS} + ${vs(sqv(s.v))} = ${nS}`] });
      } else {
        const leg = t.want === "h" ? "v" : "h";
        add("py" + ii, "Pythagoras", `The hypotenuse is ${vs(s.c)} (opposite the right angle) and ${letter} is a shorter side, so ${letter}² = ${vs(s.c)}² − ${vs(s[leg])}² = ${vs(sqv(s.c))} − ${vs(sqv(s[leg]))} = ${nS}.`,
          { dur:1200, w:[`${SQ(vs(s.c), "c")} = ${SQ(LT)} + ${SQ(vs(s[leg]), "a")}`, `${SQ(LT)} = ${vs(sqv(s.c))} − ${vs(sqv(s[leg]))} = ${nS}`] });
      }
      if(i === 0 && R.tris.length > 1){
        add("rt" + ii, "Keep it exact", `${letter} = √${nS}. Don't round it: the next triangle only needs ${letter}², which is exactly ${nS}.`, { dur:1000, w:[`${LT} = ${RAD(nS)}`] });
        return;
      }
      const tip = A.dec == null ? `${letter} = √${nS} = ${A.exact} ${u}.` : A.exactS ? `${letter} = √${nS} ≈ ${A.dec} ${u} (${dpWords(DP())}).` : `${letter} = √${nS} ≈ ${A.dec} ${u} (${dpWords(DP())}).`;
      add("rt" + ii, "Undo the square", tip + (A.dec != null ? ` On the calculator: ${keysText(["sqrt", ...numKeys(nS.replace(/\u202F/g, "")), "eq"])}.` : ""),
        { dur:1100, keys:A.dec != null ? ["sqrt", ...numKeys(String(t.n)), "eq"] : null, w:[A.dec == null ? `${LT} = ${RAD(nS)} = ${NUM(HIDE("v:t" + ii, A.exact))}<span class="un">${u}</span>` : `${LT} = ${RAD(nS)} ≈ ${NUM(HIDE("v:t" + ii, A.dec))}<span class="un">${u}</span>`] });
    };
    const xw = t => { const A = ansParts(t.n, t.ex, t.wholeN); return A.dec == null ? A.exact : A.dec; };
    const xv = t => t.ex != null ? t.ex : +fx(t.x, DP()).replace(/\u202F/g, "");
    if(q.p === "park"){
      add("draw", "Draw a diagram", `Draw the park as a rectangle, ${q.l} m by ${q.w} m. The walk straight across is its diagonal: the hypotenuse of a right-angled triangle with the two edges as its shorter sides.`, { dur:1600 });
      solveSteps(t1, 0, "x", XV);
      const d = xv(t1), fin = r2(q.l + q.w - d);
      add("fin", "How much shorter?", `Along the two edges: ${q.l} + ${q.w} = ${q.l + q.w} m. Straight across: ${t1.ex != null ? "" : "about "}${xw(t1)} m. The difference: ${q.l + q.w} − ${xw(t1)} = ${HIDE("v:fin", vs(fin))} m.`,
        { dur:1100, w:[`${q.l} + ${q.w} − ${xw(t1)} = ${NUM(HIDE("v:fin", vs(fin)))}<span class="un">m</span>`] });
      add("ans", "Answer the question", `The walk straight across is ${t1.ex != null ? "" : "about "}${HIDE("v:fin", vs(fin))} m shorter.`, { dur:900, w:[SENT(`The walk straight across is ${t1.ex != null ? "" : "about "}<b>${vs(fin)} m shorter</b>.`)] });
    } else if(q.p === "tent"){
      add("draw", "Draw a diagram", `The front is an isosceles triangle with sloping sides of ${vs(q.s)} m and a base of ${vs(q.w)} m. Its height goes straight down the middle, meets the base at a right angle and cuts it in half.`, { dur:1600 });
      add("half", "Half the base", `The height splits the front into two right-angled triangles. Each one's bottom side is half the base: ${vs(q.w)} ÷ 2 = ${vs(R.half)} m.`, { dur:1100, w:[`${vs(q.w)} ÷ 2 = ${vs(R.half)}<span class="un">m</span>`] });
      solveSteps(t1, 0, "x", XV);
      add("ans", "Answer the question", `The tent is ${t1.ex != null ? "" : "about "}${HIDE("v:t1", xw(t1))} m tall.`, { dur:900, w:[SENT(`The tent is ${t1.ex != null ? "" : "about "}<b>${xw(t1)} m tall</b>.`)] });
    } else if(q.p === "grid"){
      const [a, b] = q.names;
      add("draw", "Draw a diagram", `Plot ${a} at (${q.P1.join(", ")}) and ${b} at (${q.P2.join(", ")}). Go across from one and up (or down) to the other: a right-angled triangle, with the straight line between them as its hypotenuse.`, { dur:1600 });
      add("count", "Across and up", `Across: ${Math.max(q.P1[0], q.P2[0])} − ${Math.min(q.P1[0], q.P2[0])} = ${R.dx} km. Up: ${Math.max(q.P1[1], q.P2[1])} − ${Math.min(q.P1[1], q.P2[1])} = ${R.dy} km.`, { dur:1100, w:[`across ${R.dx} km, &nbsp;up ${R.dy} km`] });
      solveSteps(t1, 0, "x", XV);
      add("ans", "Answer the question", `In a straight line, ${a} and ${b} are ${t1.ex != null ? "" : "about "}${HIDE("v:t1", xw(t1))} km apart.`, { dur:900, w:[SENT(`They are ${t1.ex != null ? "" : "about "}<b>${xw(t1)} km apart</b>.`)] });
    } else if(q.p === "fit"){
      add("draw", "Draw a diagram", `The bottom of the box is a rectangle, ${q.l} cm by ${q.w} cm. The longest straight line on it is the diagonal: the hypotenuse of a right-angled triangle with sides ${q.l} and ${q.w}.`, { dur:1600 });
      solveSteps(t1, 0, "x", XV);
      add("fin", "Compare", `The diagonal is ${t1.ex != null ? "" : "about "}${xw(t1)} cm and ${q.thing} is ${q.L} cm. ${R.fits ? `${q.L} is less than ${xw(t1)}, so it fits, lying along the diagonal.` : `${q.L} is more than ${xw(t1)}, so it won't fit, even along the diagonal.`}`,
        { dur:1000, w:[`${q.L} ${R.fits ? "&lt;" : "&gt;"} ${xw(t1)}`] });
      add("ans", "Answer the question", R.fits ? `Yes: ${q.thing} fits, lying along the diagonal of the bottom.` : `No: ${q.thing} won't lie flat on the bottom of the box.`, { dur:900, w:[SENT(R.fits ? "<b>Yes</b>, along the diagonal." : "<b>No</b>, it is too long.")] });
    } else if(q.p === "fence"){
      add("draw", "Draw a diagram", `Draw a right-angled triangle with shorter sides ${vs(q.a)} m and ${vs(q.b)} m. The edging goes round all three sides, so the third side, the hypotenuse, is needed first.`, { dur:1600 });
      solveSteps(t1, 0, "x", XV);
      const per = r2(q.a + q.b + xv(t1));
      add("fin", "All the way round", `Add the three sides: ${vs(q.a)} + ${vs(q.b)} + ${xw(t1)} = ${HIDE("v:fin", vs(per))} m.`, { dur:1000, w:[`${vs(q.a)} + ${vs(q.b)} + ${xw(t1)} = ${NUM(HIDE("v:fin", vs(per)))}<span class="un">m</span>`] });
      add("ans", "Answer the question", `${t1.ex != null ? "" : "About "}${HIDE("v:fin", vs(per))} m of edging is needed.`, { dur:900, w:[SENT(`${t1.ex != null ? "" : "About "}<b>${vs(per)} m of edging</b>.`)] });
    } else if(q.p === "box"){
      const t2 = R.tris[1];
      add("draw", "Draw a diagram", `The longest rod goes from a bottom corner to the opposite top corner: the box's space diagonal, x. It is the hypotenuse of a right-angled triangle standing up inside the box.`, { dur:1600 });
      add("flat1", "The floor first", `The floor is a rectangle, ${q.l} cm by ${q.w} cm. Its diagonal, y, is the hypotenuse of a right-angled triangle on the floor.`, { dur:1600 });
      solveSteps(t1, 0, "y", YV);
      add("flat2", "Then stand it up", `x, the floor's diagonal y and the height ${q.h} cm make a right-angled triangle standing up in the box. The right angle is where y meets the upright edge.`, { dur:1700 });
      solveSteps(t2, 1, "x", XV);
      add("ans", "Answer the question", `The longest rod that fits is ${t2.ex != null ? "" : "about "}${HIDE("v:t2", xw(t2))} cm long.`, { dur:900, w:[SENT(`The longest rod is ${t2.ex != null ? "" : "about "}<b>${xw(t2)} cm</b>.`)] });
    }
  }
  function checkSide(R){
    const T = R.T, x = R.x, xs = fx(x, DP());
    if(R.want === "hyp"){ const big = Math.max(T.h, T.v); return `Check: the hypotenuse is the longest side, and ${R.ex != null ? vs(R.ex) : xs} is more than ${vs(big)}. It is also less than ${vs(T.h)} + ${vs(T.v)} = ${vs(T.h + T.v)}.`; }
    return `Check: a shorter side is shorter than the hypotenuse, and ${R.ex != null ? vs(R.ex) : xs} is less than ${vs(T.c)}.`;
  }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "pred" && S.vote) return s.tip + (S.vote === "yes" ? " We predicted it always works: so far, it does." : ` We predicted "${S.vote === "no" ? "not always" : "not sure"}": watch what happens.`);
    if(s.dyn === "pick" && S.set.pred && S.vote){
      if(S.q.tab === 4){ const ok = (S.vote === "hyp") === (R.want === "hyp"); return s.tip + (ok ? " We chose that." : " We chose the other one: look again at where the right angle is."); }
      if(S.q.tab === 5){ const right = R.cmp === 0 ? "right" : R.cmp > 0 ? "more" : "less"; return s.tip + (S.vote === right ? " That's what we predicted." : " That isn't what we predicted."); }
    }
    if(s.dyn === "ans4" && S.set.est && S.est != null){
      const e = S.est, close = Math.abs(e - R.x) <= Math.max(.15 * R.x, .3);
      return s.tip + ` Our estimate was ${vs(e)}: ${close ? "close" : e > R.x ? "too big" : "too small"}.`;
    }
    return s.tip;
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V5"/><path d="M4 20h16"/><path d="M4 5 20 20" stroke-width="3"/><path d="M4 16h4v4"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14v-4h6z"/><path d="M8 10H4v4h4"/><path d="M8 14v6h6v-6"/><path d="M8 10l3-7 7 3-4 4"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M7 3l4 18M3 14l18-4"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V6"/><path d="M4 20h15"/><path d="M4 6l15 14" stroke-dasharray="2.5 2.5"/></svg>`,
    5:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18L9 6z"/><path d="M17 5a2.4 2.4 0 1 1 2.6 2.4c-.6.2-.9.6-.9 1.3"/></svg>`,
    6:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l5-4h13v11l-5 4H3z"/><path d="M3 9h13v11M16 9l5-4"/></svg>`
  };
  const TAG = { 1:"The hypotenuse", 2:"Squares on the sides", 3:"Cut and move", 4:"Find a side", 5:"Right-angled?", 6:"Problems" };
  /* a small drawing for the card: the triangle, with the sides labelled (and its squares, for tab 3) */
  function figSVG(o){
    const W = 380, H = o.h || 200, pts = o.pts.slice(), all = pts.concat(...(o.sq || []));
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 110) / Math.max(1e-6, x1 - x0), (H - 56) / Math.max(1e-6, y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 + y1 * s;
    const Tp = p => [ox + p[0] * s, oy - p[1] * s], f = v => v.toFixed(1);
    const P = pts.map(Tp), cen = cenOf(P);
    let h = `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    (o.sq || []).forEach((q, i) => { h += `<polygon points="${q.map(Tp).map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${o.sqF[i]}" stroke="${o.sqS[i]}" stroke-width="1.6"/>`; });
    h += `<polygon points="${P.map(p => f(p[0]) + "," + f(p[1])).join(" ")}" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>`;
    if(o.ra != null){
      const Cc = P[o.ra], A = P[(o.ra + 1) % 3], B = P[(o.ra + 2) % 3], u1 = norm(sub2(A, Cc)), v1 = norm(sub2(B, Cc)), qq = 13;
      h += `<path d="M${f(Cc[0] + u1[0] * qq)} ${f(Cc[1] + u1[1] * qq)} L${f(Cc[0] + u1[0] * qq + v1[0] * qq)} ${f(Cc[1] + u1[1] * qq + v1[1] * qq)} L${f(Cc[0] + v1[0] * qq)} ${f(Cc[1] + v1[1] * qq)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
    }
    (o.labels || []).forEach(([i, txt, col]) => {
      const p1 = P[i], p2 = P[(i + 1) % 3], m = mid(p1, p2);
      const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]]; if(dot2(n, sub2(m, cen)) < 0) n = [-n[0], -n[1]];
      const a = Math.abs(n[0]) > .45 ? (n[0] > 0 ? "start" : "end") : "middle";
      const y = m[1] + n[1] * 16 + (a === "middle" ? (n[1] > 0 ? 14 : -4) : 6);
      h += `<text x="${f(m[0] + n[0] * 13)}" y="${f(y)}" text-anchor="${a}" font-size="19" fill="${col || "#0f172a"}">${txt}</text>`;
    });
    return h + `</svg>`;
  }
  /* the triangle of a tab-4 question in the model: C the right angle, h along, v up */
  function tri4(R){ return { C:[0, 0], A:[-R.T.h, 0], B:[0, R.T.v] }; }
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1){ const T = triPts(R.a, R.b); return { t:"Which side is the hypotenuse?", s:"Right-angled triangles", word:true,
      slot:`Every right-angled triangle has one special side, with a name of its own.` + figSVG({ pts:[T.C, T.A, T.B], ra:0 }), note:"Which side is it, and what makes it special?" }; }
    if(q.tab === 2){ const T = triPts(R.a, R.b); return { t:"Squares on the sides", s:"Measure the three squares", word:true,
      slot:`A right-angled triangle has shorter sides ${NUM(R.a)} and ${NUM(R.b)}. Draw a square on each of its three sides.` + figSVG({ pts:[T.C, T.A, T.B], ra:0, labels:[[0, R.b, "#c2410c"], [2, R.a, "#1d4ed8"]] }),
      note:"What do you notice about the areas of the three squares?" }; }
    if(q.tab === 3){ const P = R.P, T = P.T; return { t:"Cut and move", s:"Why the squares add up", word:true,
      slot:`Cut the two smaller squares into pieces. Can the pieces fill the square on the hypotenuse exactly?` + figSVG({ pts:[T.C, T.A, T.B], ra:0, h:230, sq:[P.sqA, P.sqB, P.sqC], sqF:["rgba(37,99,235,.22)", "rgba(234,88,12,.22)", "rgba(124,58,237,.1)"], sqS:["#2563eb", "#ea580c", "#7c3aed"] }),
      note:"No gaps, no overlaps, and no turning the pieces." }; }
    if(q.tab === 4){
      const T = R.T, u = R.u, t = tri4(R), P = [t.C, t.A, t.B].map(p => orient(p, R.ori));
      const ex = S.set.ex === "both" ? "exactly and " : "";
      const note = `If it isn't a whole number, give it ${ex}${dpWords(DP())}.`;
      if(R.ctx){ const c = R.ctx; return { t:"Find the side", s:"Pythagoras' theorem", word:true, slot:`${c.intro} ${R.known.map(r => c.fact[r](vs(T[r]))).join(" ")} ${c.ask[R.unk]}`, note }; }
      const lab = r => r === R.unk ? ["x", "#db2777"] : [`${vs(T[r])} ${u}`, "#0f172a"];
      /* sides in figSVG order: 0 = C→A (h), 1 = A→B (c), 2 = B→C (v) */
      return { t:"Find the side", s:"Pythagoras' theorem", word:true, slot:`Find ${NUM("<i>x</i>")}.` + figSVG({ pts:P, ra:0, labels:[[0, ...lab("h")], [1, ...lab("c")], [2, ...lab("v")]] }), note };
    }
    if(q.tab === 5){
      const u = R.u, sh = R.shown.map(vs);
      if(R.ctx) return { t:"Is it right-angled?", s:"The converse of Pythagoras' theorem", word:true, slot:`${R.ctx.txt(...sh)} ${R.ctx.ask}`, note:R.whole ? "And are the three numbers a Pythagorean triad?" : "" };
      return { t:"Is it right-angled?", s:"The converse of Pythagoras' theorem", word:true, slot:`A triangle has sides of ${NUM(sh[0])} ${u}, ${NUM(sh[1])} ${u} and ${NUM(sh[2])} ${u}. Does it have a right angle?`, note:R.whole ? "And are the three numbers a Pythagorean triad?" : "" };
    }
    return { t:"Draw it first", s:"Problems with Pythagoras", word:true, slot:prob6Text(R), note:"Draw a diagram first: find the right-angled triangle." };
  }
  function prob6Text(R){
    const q = R.q;
    if(q.p === "park") return `A rectangular park is ${q.l} m long and ${q.w} m wide. Ella goes from one corner to the opposite corner. She can walk along two edges, or straight across the grass. How much shorter is the walk straight across?`;
    if(q.p === "tent") return `The front of a tent is an isosceles triangle. Its two sloping sides are ${vs(q.s)} m long and its base is ${vs(q.w)} m wide. How tall is the tent?`;
    if(q.p === "grid") return `On a map with grid squares 1 km wide, ${q.names[0]} is at (${q.P1.join(", ")}) and ${q.names[1]} is at (${q.P2.join(", ")}). How far apart are they in a straight line?`;
    if(q.p === "fit") return `The bottom of a box is a rectangle ${q.l} cm by ${q.w} cm. Will ${q.thing} ${q.L} cm long lie flat on the bottom of the box?`;
    if(q.p === "fence") return `A garden bed is a right-angled triangle. Its two shorter sides are ${vs(q.a)} m and ${vs(q.b)} m. How much edging is needed to go all the way round it?`;
    return `A box is ${q.l} cm long, ${q.w} cm wide and ${q.h} cm tall. What is the longest straight rod that fits inside it?`;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     Colours by role: one shorter side (a) blue, the other (b) orange, the hypotenuse (c) purple,
     the unknown pink, the answer green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null };
  const COL = { a:"#2563eb", aD:"#1d4ed8", aF:"rgba(37,99,235,.2)", b:"#ea580c", bD:"#c2410c", bF:"rgba(234,88,12,.2)", c:"#7c3aed", cD:"#6d28d9", cF:"rgba(124,58,237,.12)",
    unk:"#db2777", unkF:"rgba(219,39,119,.08)", ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", ans:"#15803d", ansF:"rgba(34,197,94,.14)", line:"#334155", teal:"#0f766e", red:"#dc2626" };
  const RC = { a:COL.a, b:COL.b, c:COL.c }, RD = { a:COL.aD, b:COL.bD, c:COL.cD }, RF = { a:COL.aF, b:COL.bF, c:COL.cF };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { b:COL.aD, o:COL.bD, p:COL.cD, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.teal, r:COL.red };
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

  /* ---------------- tab 1: the hypotenuse ---------------- */
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id;
    if(atS(k, "turn")) return sc1turn(k, res);
    const drag = atS(k, "drag");
    if(drag && (!S.live || S.live.tab !== 1)) S.live = { tab:1, a:R.a, b:R.b };
    const a = drag ? S.live.a : R.a, b = drag ? S.live.b : R.b, c = hypOf(a, b), T = triPts(a, b);
    const box = boxFor(Object.assign({ l:4.2, r:4.2, t:3, b:3.6 }, res));
    const F = drag ? liveFit([T.C, T.A, T.B, [-.15 * Math.max(a, b), -.15 * Math.max(a, b)]], box) : fitTo([T.C, T.A, T.B], box);
    const A = F.P(T.A), B = F.P(T.B), Cp = F.P(T.C), cen = cenOf([A, B, Cp]);
    const hypOn = atS(k, "opp");
    triSp(sp, "t", A, B, Cp, { fill:hypOn ? "rgba(124,58,237,.05)" : "rgba(148,163,184,.08)", col:{ AB:hypOn ? COL.c : COL.ink, BC:COL.ink, AC:COL.ink }, sw:{ AB:hypOn ? 4.4 : 2.6, BC:2.6, AC:2.6 },
      raF:isS(k, "tri") ? "rgba(124,58,237,.25)" : null, raC:isS(k, "tri") ? COL.c : null });
    if(isS(k, "tri")) sp.push(txS("ra90", Cp[0] + u * 1.4, Cp[1] - u * 1.1, "90°", { fs:u * .95, c:COL.c, a:"start" }));
    if(hypOn){
      const s = inLab("hn", A, B, cen, "hypotenuse", COL.cD, { fs:u * .8 }); if(s) sp.push(s);
      if(isS(k, "opp")){ const M = mid(A, B), d = norm(sub2(M, Cp)); sp.push({ t:"arw", k:"oppArw", x1:Cp[0] + d[0] * u * 1.6, y1:Cp[1] + d[1] * u * 1.6, x2:M[0] - d[0] * u * .7, y2:M[1] - d[1] * u * .7, c:COL.c, o:.8, z:2, dash:"6 6" }); }
    }
    if(atS(k, "long")){
      const L1 = drag ? fx(a, 1) : vs(a), L2 = drag ? fx(b, 1) : vs(b), L3 = drag ? fx(c, 1) : vs(c), U = R.u ? " " + R.u : "";
      sp.push(dimSp("dB", Cp, B, cen, u * 1.1, L1 + U, COL.ink));
      sp.push(dimSp("dA", Cp, A, cen, u * 1.1, L2 + U, COL.ink));
      sp.push(dimSp("dC", A, B, cen, u * 1.3, L3 + U, COL.cD));
    }
    if(atS(k, "why")){
      const aA = atanD(a / b), A1 = drag ? fx(aA, 0) : String(round90(aA)[0]), B1 = drag ? fx(90 - aA, 0) : String(round90(aA)[1]);
      arcSp(sp, "angA", A, Cp, B, { r:u * 1.7, lab:`${A1}°`, c:COL.muted, lc:COL.ink });
      arcSp(sp, "angB", B, A, Cp, { r:u * 1.7, lab:`${B1}°`, c:COL.muted, lc:COL.ink });
      const L90 = txS("ra90", Cp[0] + u * 1.4, Cp[1] - u * 1.1, "90°", { fs:u * .95, c:COL.c, a:"start", pri:5 }); L90.alts = [{ x:Cp[0] - u * .5, y:Cp[1] + u * 1.45, a:"end" }, { x:Cp[0] - u * .6, y:Cp[1] - u * .4, a:"end" }]; sp.push(L90);
    }
    if(drag){ sp.push(hdlS("hA", A, COL.b)); sp.push(hdlS("hB", B, COL.a)); G.lv = { F, kind:"t1" }; }
    return sp;
  }
  function newTags(){
    const s = pick(triads(30, [1, 2, 3])), sw = Math.random() < .5, noR = S.set.noRight && Math.random() < .22;
    const ori = Math.random() < .3 ? { r:pick([0, 180]) + rnd(-12, 12) + (Math.random() < .5 ? 135 : -45), m:Math.random() < .5 } : randOri();
    const T = S.tags;
    S.tags = { a:sw ? s[1] : s[0], b:sw ? s[0] : s[1], gam:noR ? pick([rnd(64, 80), rnd(100, 118)]) : 90, ori, pick:null, done:false, ok:false, tries:T ? T.tries : 0, score:T ? T.score : 0 };
  }
  function sc1turn(k, res){
    const u = G.u, sp = [];
    if(!S.tags) newTags();
    const T = S.tags, g = T.gam, P0 = { C:[0, 0], A:[T.b, 0], B:[T.a * cosD(g), T.a * sinD(g)] };
    const P = {}; Object.keys(P0).forEach(n => { P[n] = orient(P0[n], T.ori); });
    const F = fitTo([P.A, P.B, P.C], boxFor(Object.assign({ l:4.4, r:4.4, t:3.6, b:3.6 }, res)));
    const A = F.P(P.A), B = F.P(P.B), Cp = F.P(P.C), cen = cenOf([A, B, Cp]);
    const geo = { AB:[A, B], BC:[B, Cp], AC:[A, Cp] }, right = g === 90;
    const col = {}, sw = {};
    Object.keys(geo).forEach(s => {
      const isH = right && s === "AB";
      if(T.done){ col[s] = isH ? COL.ans : T.pick === s ? COL.red : COL.ink; sw[s] = isH || T.pick === s ? 4.2 : 2.4; }
      else { col[s] = T.pick === s ? COL.c : COL.ink; sw[s] = T.pick === s ? 4.4 : 2.6; }
    });
    triSp(sp, "tt", A, B, Cp, { fill:"rgba(124,58,237,.05)", col, sw, ra:right });
    if(T.done){
      if(right){ const s = inLab("hnT", A, B, cen, "hypotenuse ✓", COL.ans, { fs:u * .8 }); sp.push(s || outLab("hnT", A, B, cen, "hypotenuse", { cls:"ui", fs:u * .74, c:COL.ans })); }
      if(T.pick && T.pick !== "none" && !(right && T.pick === "AB")) sp.push(outLab("pkT", geo[T.pick][0], geo[T.pick][1], cen, "✗", { fs:u * 1.2, c:COL.red }));
      if(!right) arcSp(sp, "gT", Cp, A, B, { r:u * 1.6, lab:`${g}°`, c:COL.muted, lc:COL.ink });
    }
    G.sides = T.done ? [] : Object.keys(geo).map(s => ({ g:s, p:geo[s][0], q:geo[s][1] }));
    return sp;
  }

  /* ---------------- tab 2: squares on the sides, on a grid ---------------- */
  function sq2Model(a, b, gam){
    const C = [0, 0], A = [b, 0], B = [a * cosD(gam), a * sinD(gam)];
    return { C, A, B, sqA:sqOn(C, B, A), sqB:sqOn(C, A, B), sqC:sqOn(A, B, C) };
  }
  function gridS(k, F, b, o){
    o = o || {};
    return { t:"gr", k, ox:F.ox, oy:F.oy, s:F.s, i0:Math.floor(b.x0 - (o.pad || 0)), i1:Math.ceil(b.x1 + (o.pad || 0)), j0:Math.floor(b.y0 - (o.pad || 0)), j1:Math.ceil(b.y1 + (o.pad || 0)), c:COL.grid, o:o.o == null ? 1 : o.o, z:0 };
  }
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id;
    const liveOn = atS(k, "drag");
    if(liveOn && (!S.live || S.live.tab !== 2)) S.live = { tab:2, a:R.a, b:R.b, gam:90 };
    if(liveOn && !atS(k, "angle")) S.live.gam = 90;
    const a = liveOn ? S.live.a : R.a, b = liveOn ? S.live.b : R.b, gam = atS(k, "angle") ? S.live.gam : 90, s = a + b;
    const M = sq2Model(a, b, gam), right = Math.abs(gam - 90) < 1e-9;
    const allPts = M.sqA.concat(M.sqB, M.sqC, [[0, 0], [s, s]]);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.2, b:2.4 }, res));
    const F = liveOn ? liveFit(allPts, box) : fitTo(allPts, box);
    const P = p => F.P(p), A = P(M.A), B = P(M.B), Cp = P(M.C), cen = cenOf([A, B, Cp]);
    const bb = bbox(liveOn ? [[S.live.cam.x0, S.live.cam.y0], [S.live.cam.x1, S.live.cam.y1]] : allPts);
    sp.push(gridS("grid", F, bb, { pad:1 }));
    const grown = atS(k, "squares"), countOn = atS(k, "count"), tiltOn = atS(k, "tilt");
    const sqs = [["sqA", M.sqA, "a", a], ["sqB", M.sqB, "b", b], ["sqC", M.sqC, "c", null]];
    sqs.forEach(([key, q, r, n]) => {
      const pts = (grown ? q : flatSq(q)).map(P);
      const cells = r !== "c" && countOn && right && isInt(n) && n <= 14 ? n : 0;
      const cellsC = r === "c" && tiltOn && right ? 0 : 0;
      sp.push(pgS(key, pts, { fill:RF[r], c:RC[r], sw:2.2, o:grown ? 1 : 0, z:0, cells:cells || cellsC, cellC:r === "a" ? "rgba(37,99,235,.35)" : "rgba(234,88,12,.35)" }));
    });
    /* the enclosing square and its four corner triangles */
    if(tiltOn && right && !liveOn){
      const E = [[0, 0], [s, 0], [s, s], [0, s]].map(P);
      sp.push(pgS("encl", E, { c:COL.muted, sw:2, dash:"7 6", z:1 }));
      const corners = [[[0, 0], [b, 0], [0, a]], [[b, 0], [s, 0], [s, b]], [[s, b], [s, s], [a, s]], [[a, s], [0, s], [0, a]]];
      corners.forEach((t, i) => {
        sp.push(pgS("ct" + i, t.map(P), { fill:"rgba(100,116,139,.2)", c:"rgba(100,116,139,.5)", sw:1.2, z:0 }));
        if(isS(k, "tilt")){ const L0 = ptxS("ctL" + i, P(cenOf(t)), vs(a * b / 2), { fs:u * .85, c:COL.line, pri:i ? 2 : 1 }); if(!i){ const Cc = P([0, 0]), G0 = P(cenOf(t)); L0.alts = [.55, .75].map(f => ({ x:Cc[0] + (G0[0] - Cc[0]) * f, y:Cc[1] + (G0[1] - Cc[1]) * f + u * .3 })); L0.drop = true; } sp.push(L0); }
      });
      if(isS(k, "tilt")){ sp.push(dimSp("eW", E[3], E[2], cenOf(E), u * .9, String(s), COL.muted)); sp.push(dimSp("eH", E[1], E[2], cenOf(E), u * .9, String(s), COL.muted)); }
    }
    triSp(sp, "t", A, B, Cp, { fill:"rgba(255,255,255,.82)", col:{ AB:COL.c, BC:COL.a, AC:COL.b }, sw:{ AB:3.2, BC:3.2, AC:3.2 }, ra:right });
    /* the side labels */
    const cS = rootOf(r2(a * a + b * b - 2 * a * b * cosD(gam)));
    const cv = Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * cosD(gam)));
    const lab = (key, p1, p2, h) => sp.push(grown ? inSideLab(key, p1, p2, cen, h, { fs:u * .92, pri:4 }) : outLab(key, p1, p2, cen, h, { fs:u }));
    if(!isS(k, "tilt")){ lab("la", Cp, B, `[b]${HIDE("v:a", vs(a))}[/]`); lab("lb", Cp, A, `[o]${HIDE("v:b", vs(b))}[/]`); lab("lc", A, B, `[p]${HIDE("v:c", cS != null ? vs(cS) : "≈ " + fx(cv, 2))}[/]`); }
    if(!right) arcSp(sp, "gam", Cp, A, B, { r:u * 1.5, lab:`${fx(gam, 0)}°`, c:COL.muted, lc:COL.ink });
    /* the areas */
    if(countOn){
      sp.push(sqLab("aA", M.sqA.map(P), `[b]${HIDE("v:a2", vs(sqv(a)))}[/]`, COL.aD));
      sp.push(sqLab("aB", M.sqB.map(P), `[o]${HIDE("v:b2", vs(sqv(b)))}[/]`, COL.bD));
    }
    if(tiltOn){
      const c2 = r2(a * a + b * b - 2 * a * b * cosD(gam));
      sp.push(sqLab("aC", M.sqC.map(P), `[p]${HIDE("v:c2", right ? vs(c2) : "≈ " + fx(c2, 1))}[/]`, COL.cD));
    }
    if(isS(k, "drag") || isS(k, "angle")){
      if(isS(k, "drag")) sp.push(hdlS("hA", A, COL.b));
      sp.push(hdlS("hB", B, COL.a));
      G.lv = { F, kind:isS(k, "angle") ? "t2a" : "t2" };
    }
    return sp;
  }

  /* ---------------- tab 3: cut and move ---------------- */
  const PIECE_F = ["rgba(234,88,12,.34)", "rgba(234,88,12,.2)", "rgba(234,88,12,.42)", "rgba(234,88,12,.26)"];
  const PIECE_FA = ["rgba(37,99,235,.34)", "rgba(37,99,235,.2)", "rgba(37,99,235,.42)", "rgba(37,99,235,.26)"];
  /* where a chord through O along d meets the square */
  function chord(sq, O, d){
    let t0 = -1e9, t1 = 1e9;
    for(let i = 0; i < 4; i++){
      const P = sq[i], Q = sq[(i + 1) % 4], e = sub2(Q, P), n = [-e[1], e[0]], inside = mid(sq[0], sq[2]);
      const nn = dot2(n, sub2(inside, P)) > 0 ? n : [-n[0], -n[1]];
      const den = dot2(nn, d), num = dot2(nn, sub2(O, P));
      if(Math.abs(den) < 1e-12) continue;
      const t = -num / den;
      if(den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    return [add2(O, mul2(d, t0)), add2(O, mul2(d, t1))];
  }
  /* the dissection at progress t: 0 = cut, .1–.2 pulled apart, .2–.72 pieces slide, .72–1 small square slides */
  function dissect(P, t, cutOn){
    const pos = P.pieces.map(pc => {
      const ap = ease(seg(t, 0, .12)) * (1 - ease(seg(t, .2, .72))), sl = ease(seg(t, .2, .72));
      const off = add2(mul2(pc.out, ap), mul2(pc.T, sl));
      return pc.pts.map(p => add2(p, off));
    });
    const sm = ease(seg(t, .74, 1)), small = P.small.pts.map(p => add2(p, mul2(P.small.T, sm)));
    return { pos, small };
  }
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id;
    if(atS(k, "four1") && !(IDX.words != null && k >= IDX.words)) return sc3four(k, res);
    const liveOn = atS(k, "any");
    if(liveOn && (!S.live || S.live.tab !== 3)) S.live = { tab:3, a:R.a, b:R.b, t:1 };
    const P = liveOn ? perigal(S.live.a, S.live.b) : R.P;
    const pts = P.sqA.concat(P.sqB, P.sqC);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.4, b:2.4 }, res));
    const F = liveOn ? liveFit(pts, box) : fitTo(pts, box);
    const Pp = p => F.P(p), T = P.T, A = Pp(T.A), B = Pp(T.B), Cp = Pp(T.C), cen = cenOf([A, B, Cp]);
    const bigA = P.big === "a";
    const cut2 = atS(k, "cut2"), apart = atS(k, "apart"), slid = atS(k, "slide"), smallIn = atS(k, "small"), fin = atS(k, "fill");
    const tt = liveOn ? S.live.t : smallIn ? 1 : slid ? .72 : apart ? .15 : 0;
    const D = dissect(P, tt);
    /* the square on the hypotenuse, then the squares */
    sp.push(pgS("sqC", P.sqC.map(Pp), { fill:fin && !liveOn ? "rgba(124,58,237,.06)" : COL.cF, c:COL.c, sw:fin ? 3 : 2.2, dash:fin || liveOn ? null : "8 6", z:0 }));
    const bigF = bigA ? COL.aF : COL.bF, bigC = bigA ? COL.a : COL.b, smallF = bigA ? COL.bF : COL.aF, smallC = bigA ? COL.b : COL.a;
    if(!cut2) sp.push(pgS("bs", P.BS.map(Pp), { fill:bigF, c:bigC, sw:2.2, z:0 }));
    else {
      if(slid || liveOn) sp.push(pgS("bsGhost", P.BS.map(Pp), { c:bigC, sw:1.4, dash:"5 6", o:.6, z:0 }));
      D.pos.forEach((poly, i) => {
        sp.push(pgS("pc" + i, poly.map(Pp), { fill:(bigA ? PIECE_FA : PIECE_F)[i], c:bigC, sw:2, z:1 }));
        if(!fin || liveOn) sp.push(ptxS("pcL" + i, Pp(cenOf(poly)), `${i + 1}`, { fs:u * .82, c:bigA ? COL.aD : COL.bD, pri:1, cls:"ui" }));
      });
    }
    if(smallIn || liveOn) sp.push(pgS("ssGhost", P.SS.map(Pp), { c:smallC, sw:1.4, dash:"5 6", o:.6, z:0 }));
    sp.push(pgS("ss", D.small.map(Pp), { fill:smallF, c:smallC, sw:2.2, z:1 }));
    /* the triangle */
    triSp(sp, "t", A, B, Cp, { fill:"rgba(255,255,255,.9)", col:{ AB:COL.c, BC:COL.a, AC:COL.b }, sw:{ AB:3, BC:3, AC:3 } });
    { const L = outLab("la", Cp, B, cen, "[b]a[/]", { fs:u, cls:"mt it", off:u * .55, pri:2 }); L.drop = true; sp.push(L); }
    { const L = outLab("lb", Cp, A, cen, "[o]b[/]", { fs:u, cls:"mt it", off:u * .55, pri:2 }); L.drop = true; sp.push(L); }
    sp.push(inSideLab("lc", A, B, cen, "[p]c[/]", { fs:u, cls:"mt it", off:u * .7 }));
    /* the centre and the cuts */
    const O = Pp(P.O);
    if(atS(k, "centre") && !slid && !liveOn){
      sp.push(lnS("dg1", Pp(P.BS[0]), Pp(P.BS[2]), COL.muted, { sw:1.4, dash:"4 5", z:2, o:isS(k, "centre") ? 1 : .35 }));
      sp.push(lnS("dg2", Pp(P.BS[1]), Pp(P.BS[3]), COL.muted, { sw:1.4, dash:"4 5", z:2, o:isS(k, "centre") ? 1 : .35 }));
      sp.push(dotS("O", O, COL.ink, u * .26));
    }
    if(atS(k, "cut1") && !slid && !liveOn){
      const c1 = chord(P.BS, P.O, P.u).map(Pp), on = !apart;
      sp.push(lnS("cut1", c1[0], c1[1], COL.ink, { sw:2.4, z:2, o:on ? 1 : 0 }));
      if(isS(k, "cut1") || isS(k, "cut2")){ chevS(sp, "pv1", add2(A, mul2(sub2(B, A), .3)), sub2(A, B), COL.c, 1); chevS(sp, "pv2", add2(O, mul2(norm(sub2(c1[1], c1[0])), dist(c1[0], c1[1]) * .3)), sub2(A, B), COL.c, 1); }
    }
    if(cut2 && !apart && !liveOn){
      const c1 = chord(P.BS, P.O, P.u).map(Pp), c2 = chord(P.BS, P.O, P.v).map(Pp);
      sp.push(lnS("cut2", c2[0], c2[1], COL.ink, { sw:2.4, z:2 }));
      sp.push(raSp("raO", O, c1[1], c2[1], { c:COL.ink }));
    }
    /* the areas: the small square's label travels with it */
    const smallLab = bigA ? "[o]b^{2}[/]" : "[b]a^{2}[/]", bigLab = bigA ? "[b]a^{2}[/]" : "[o]b^{2}[/]";
    sp.push(sqLab("aS", D.small.map(Pp), smallLab, bigA ? COL.bD : COL.aD, { fs:u * 1.05 }));
    if(!atS(k, "centre") && !liveOn) sp.push(sqLab("aBig", P.BS.map(Pp), bigLab, bigA ? COL.aD : COL.bD, { fs:u * 1.1 }));
    if(!slid && !liveOn) sp.push(sqLab("aC", P.sqC.map(Pp), "[p]c^{2}[/]", COL.cD, { fs:u * 1.2 }));
    if(isS(k, "any")){ sp.push(hdlS("hA", A, COL.b)); sp.push(hdlS("hB", B, COL.a)); G.lv = { F, kind:"t3" }; }
    return sp;
  }
  /* the second proof: four triangles in an (a + b) square, moved into two rectangles */
  function sc3four(k, res){
    const R = S.R, u = G.u, sp = [], Fm = fourTri(R.a, R.b), s = Fm.s, gap = s * .35;
    const two = atS(k, "four2");
    const pts = two ? [[0, 0], [2 * s + gap, s]] : [[0, 0], [s, s]];
    const F = fitTo(pts, boxFor(Object.assign({ l:2.2, r:2.2, t:2.6, b:2.4 }, res)));
    const Pp = p => F.P(p), X = [s + gap, 0];
    const sqL = [[0, 0], [s, 0], [s, s], [0, s]], sqR = sqL.map(p => add2(p, X));
    sp.push(pgS("fq", sqL.map(Pp), { c:COL.ink, sw:2.4, z:0 }));
    sp.push(pgS("fcs", Fm.cSq.map(Pp), { fill:COL.cF, c:COL.c, sw:2, z:0 }));
    sp.push(sqLab("fcL", Fm.cSq.map(Pp), "[p]c^{2}[/]", COL.cD, { fs:u * 1.15 }));
    if(two){
      sp.push(pgS("fq2", sqR.map(Pp), { c:COL.ink, sw:2.4, z:0 }));
      const aS = Fm.aSq.map(p => add2(p, X)), bS = Fm.bSq.map(p => add2(p, X));
      sp.push(pgS("fa", aS.map(Pp), { fill:COL.aF, c:COL.a, sw:2, z:0 }));
      sp.push(pgS("fb", bS.map(Pp), { fill:COL.bF, c:COL.b, sw:2, z:0 }));
      sp.push(sqLab("faL", aS.map(Pp), "[b]a^{2}[/]", COL.aD, { fs:u * 1.05 }));
      sp.push(sqLab("fbL", bS.map(Pp), "[o]b^{2}[/]", COL.bD, { fs:u * 1.05 }));
    }
    Fm.tris.forEach((t, i) => {
      if(two) sp.push(pgS("fg" + i, t.map(Pp), { fill:"rgba(148,163,184,.25)", c:COL.soft, sw:1.4, z:1 }));
      const at = two ? t.map(p => add2(add2(p, Fm.mv[i]), X)) : t;
      sp.push(pgS("ft" + i, at.map(Pp), { fill:"rgba(148,163,184,.45)", c:COL.line, sw:1.8, z:1 }));
    });
    const top = Pp([0, s]), topR = Pp([s + gap, s]);
    sp.push(txS("fs1", (Pp([0, s])[0] + Pp([s, s])[0]) / 2, top[1] - u * .8, `side [b]a[/] + [o]b[/]`, { fs:u * .85, cls:"mt" }));
    if(two) sp.push(txS("fs2", (topR[0] + Pp([2 * s + gap, s])[0]) / 2, topR[1] - u * .8, `side [b]a[/] + [o]b[/]`, { fs:u * .85, cls:"mt" }));
    return sp;
  }

  /* ---------------- tab 4: find a side ---------------- */
  const ROLE_TC = { h:"o", v:"b", c:"p" };
  function sides4(R){
    const t = tri4(R), Po = {}; ["C", "A", "B"].forEach(n => { Po[n] = orient(t[n], R.ori); });
    return { Po, ends:{ h:[Po.C, Po.A], v:[Po.C, Po.B], c:[Po.A, Po.B] }, sqs:{ h:sqOn(Po.C, Po.A, Po.B), v:sqOn(Po.C, Po.B, Po.A), c:sqOn(Po.A, Po.B, Po.C) } };
  }
  function estInit(){ const R = S.R; if(S.est == null) S.est = R.want === "hyp" ? Math.max(R.T.h, R.T.v) : r1(R.T.c * .5); }
  function picSVG(id, A, B, Cp, F){
    /* A: on the ground, away from the right angle; Cp: the right angle; B: up from Cp */
    const u = G.u, f = v => v.toFixed(1), gy = Cp[1], x0 = Math.min(A[0], Cp[0]), x1 = Math.max(A[0], Cp[0]);
    const ground = (l, r) => `<rect x="${f(l)}" y="${f(gy)}" width="${f(r - l)}" height="${f(u * 1.1)}" fill="#ecfccb" opacity=".85"/><line x1="${f(l)}" y1="${f(gy)}" x2="${f(r)}" y2="${f(gy)}" stroke="#84cc16" stroke-width="3"/>`;
    let h = "";
    if(id === "ladder"){
      const wx = Cp[0];
      h += ground(x0 - u * 2, wx + u * 2.4);
      h += `<rect x="${f(wx)}" y="${f(B[1] - u * 2)}" width="${f(u * 2)}" height="${f(gy - B[1] + u * 2)}" fill="#e7e5e4" stroke="#a8a29e" stroke-width="2"/>`;
      for(let y = gy - u * .9; y > B[1] - u * 1.8; y -= u * .9) h += `<line x1="${f(wx)}" y1="${f(y)}" x2="${f(wx + u * 2)}" y2="${f(y)}" stroke="#d6d3d1" stroke-width="1.3"/>`;
      const d = norm(sub2(B, A)), n = [-d[1] * u * .3, d[0] * u * .3];
      h += `<line x1="${f(A[0] + n[0])}" y1="${f(A[1] + n[1])}" x2="${f(B[0] + n[0])}" y2="${f(B[1] + n[1])}" stroke="#b45309" stroke-width="3" stroke-linecap="round"/><line x1="${f(A[0] - n[0])}" y1="${f(A[1] - n[1])}" x2="${f(B[0] - n[0])}" y2="${f(B[1] - n[1])}" stroke="#b45309" stroke-width="3" stroke-linecap="round"/>`;
      const L = dist(A, B), nR = Math.max(3, Math.floor(L / (u * 1.1)));
      for(let i = 1; i < nR; i++){ const p = add2(A, mul2(sub2(B, A), i / nR)); h += `<line x1="${f(p[0] + n[0])}" y1="${f(p[1] + n[1])}" x2="${f(p[0] - n[0])}" y2="${f(p[1] - n[1])}" stroke="#d97706" stroke-width="2"/>`; }
    } else if(id === "ramp"){
      h += ground(x0 - u * 2, x1 + u * 5);
      h += `<polygon points="${f(A[0])},${f(A[1])} ${f(B[0])},${f(B[1])} ${f(Cp[0])},${f(Cp[1])}" fill="#d6d3d1" opacity=".7"/>`;
      h += `<rect x="${f(B[0])}" y="${f(B[1] - u * .35)}" width="${f(u * 4.4)}" height="${f(u * .7)}" fill="#a16207" opacity=".85" rx="2"/><rect x="${f(B[0] + u * 3.8)}" y="${f(B[1] + u * .35)}" width="${f(u * .45)}" height="${f(gy - B[1] - u * .35)}" fill="#a16207" opacity=".7"/>`;
    } else if(id === "kite"){
      h += ground(x0 - u * 2, x1 + u * 2);
      const s = u * 1.3, kx = B[0], ky = B[1];
      h += `<path d="M${f(kx)} ${f(ky - s)} L${f(kx + s * .75)} ${f(ky)} L${f(kx)} ${f(ky + s * 1.3)} L${f(kx - s * .75)} ${f(ky)} Z" fill="#f472b6" stroke="#be185d" stroke-width="1.6"/><path d="M${f(kx - s * .75)} ${f(ky)} L${f(kx + s * .75)} ${f(ky)} M${f(kx)} ${f(ky - s)} L${f(kx)} ${f(ky + s * 1.3)}" stroke="#be185d" stroke-width="1"/>`;
      h += `<path d="M${f(A[0] - u * .35)} ${f(A[1] + u * .5)} L${f(A[0])} ${f(A[1] - u * .25)} L${f(A[0] + u * .35)} ${f(A[1] + u * .5)} Z" fill="#78716c"/>`;
    } else if(id === "tv"){
      const l = Math.min(A[0], Cp[0]), r = Math.max(A[0], Cp[0]), t = B[1], bt = Cp[1], fr = u * .45;
      h += `<rect x="${f(l - fr)}" y="${f(t - fr)}" width="${f(r - l + 2 * fr)}" height="${f(bt - t + 2 * fr)}" rx="${f(fr * .8)}" fill="#1e293b"/><rect x="${f(l)}" y="${f(t)}" width="${f(r - l)}" height="${f(bt - t)}" fill="#e0f2fe"/>`;
      h += `<rect x="${f((l + r) / 2 - u * .3)}" y="${f(bt + fr)}" width="${f(u * .6)}" height="${f(u * 1.3)}" fill="#334155"/><rect x="${f((l + r) / 2 - u * 2.6)}" y="${f(bt + fr + u * 1.3)}" width="${f(u * 5.2)}" height="${f(u * .35)}" rx="3" fill="#334155"/>`;
    } else if(id === "gate"){
      const l = Math.min(A[0], Cp[0]), r = Math.max(A[0], Cp[0]), t = B[1], bt = Cp[1];
      h += ground(l - u * 3, r + u * 3);
      h += `<rect x="${f(l - u * .9)}" y="${f(t - u * 1.2)}" width="${f(u * .8)}" height="${f(bt - t + u * 1.2)}" fill="#92400e" opacity=".8"/><rect x="${f(r + u * .1)}" y="${f(t - u * 1.2)}" width="${f(u * .8)}" height="${f(bt - t + u * 1.2)}" fill="#92400e" opacity=".8"/>`;
      h += `<rect x="${f(l)}" y="${f(t)}" width="${f(r - l)}" height="${f(bt - t)}" fill="none" stroke="#b45309" stroke-width="${f(u * .45)}"/>`;
      for(let i = 1; i < 6; i++){ const x = l + (r - l) * i / 6; h += `<line x1="${f(x)}" y1="${f(t)}" x2="${f(x)}" y2="${f(bt)}" stroke="#d97706" stroke-width="2"/>`; }
    }
    return h;
  }
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), id = ST[k].id, T = R.T;
    const M = sides4(R), sqNow = atS(k, "squares"), estNow = isS(k, "est");
    estInit();
    let fitPts = sqNow ? [...M.sqs.h, ...M.sqs.v, ...M.sqs.c] : [M.Po.C, M.Po.A, M.Po.B];
    const unkE = M.ends[R.unk];
    if(estNow){ const d = norm(sub2(unkE[1], unkE[0])); fitPts = fitPts.concat([add2(unkE[0], mul2(d, R.x * 1.75))]); }
    const pad = R.ctx && !sqNow ? { l:5, r:5.5, t:3.6, b:3.6 } : sqNow ? { l:2.4, r:2.4, t:2.4, b:2.4 } : { l:4.4, r:4.4, t:3, b:3.4 };
    const F = fitTo(fitPts, boxFor(Object.assign(pad, res)));
    const P = p => F.P(p), A = P(M.Po.A), B = P(M.Po.B), Cp = P(M.Po.C), cen = cenOf([A, B, Cp]);
    if(R.ctx) sp.push({ t:"raw", k:"pic", svg:picSVG(R.ctx.id, A, B, Cp, F), o:sqNow ? .12 : 1, z:0 });
    /* the squares, grown out of their sides */
    ["h", "v", "c"].forEach(r => {
      const q = M.sqs[r].map(P), unk = r === R.unk, col = ROLE_COL[r];
      const done = atS(k, "ans");
      sp.push(pgS("sq" + r, sqNow ? q : flatSq(q), { fill:unk ? (atS(k, "addtake") ? (done ? COL.ansF : "rgba(219,39,119,.14)") : COL.unkF) : RF[col], c:unk ? (done ? COL.ans : COL.unk) : RC[col], sw:2, dash:unk && !atS(k, "addtake") ? "7 6" : null, o:sqNow ? (isS(k, "mis") ? .5 : 1) : 0, z:0 }));
      if(sqNow){
        if(!unk) sp.push(sqLabFit("sl" + r, q, [`[${ROLE_TC[r]}]${vs(T[r])}^{2} = ${vs(sqv(T[r]))}[/]`, `[${ROLE_TC[r]}]${vs(sqv(T[r]))}[/]`], COL.ink));
        else { const L = sqLab("sl" + r, q, atS(k, "addtake") ? `[${done ? "g" : "e"}]x^{2} = ${vs(R.n)}[/]` : "[e]x^{2}[/]", COL.ink); L.pri = 7; sp.push(L); }
      }
    });
    const hypOn = atS(k, "which");
    const col = {}, sw = {}, dash = {};
    const SK = { h:"AC", v:"BC", c:"AB" };
    ["h", "v", "c"].forEach(r => { col[SK[r]] = r === R.unk ? (atS(k, "ans") && !isS(k, "mis") ? COL.ans : COL.unk) : RC[ROLE_COL[r]]; sw[SK[r]] = r === "c" && hypOn ? 4.2 : 3; if(r === R.unk && !atS(k, "ans")) dash[SK[r]] = "8 6"; });
    triSp(sp, "t", A, B, Cp, { fill:R.ctx && !sqNow ? "rgba(255,255,255,.35)" : "rgba(255,255,255,.88)", col, sw, dash });
    if(hypOn && !sqNow){ const s = inLab("hn", A, B, cen, "hypotenuse", COL.cD, { fs:u * .78 }); if(s) sp.push(s); }
    /* the side labels */
    const U = R.u ? " " + R.u : "";
    ["h", "v", "c"].forEach(r => {
      const [p1, p2] = M.ends[r].map(P);
      let h;
      if(r !== R.unk) h = `[${ROLE_TC[r]}]${vs(T[r])}${U}[/]`;
      else if(isS(k, "mis")) h = `[r]x ≈ ${ST[k].wrong}?[/]`;
      else if(atS(k, "ans")) h = `[g]x ${R.ex != null ? "= " + HIDE("v:x", vs(R.ex)) : "≈ " + HIDE("v:x", fx(R.x, DP()))}${U}[/]`;
      else if(atS(k, "root")) h = R.ex != null ? `[e]x = ${HIDE("v:x", vs(R.ex))}[/]` : R.wholeN ? `[e]x = √${vs(R.n)}[/]` : "[e]x[/]";
      else h = "[e]x[/]";
      if(sqNow && r !== R.unk) return;
      if(!sqNow){ sp.push(outLab("l" + r, p1, p2, cen, h, { fs:u * (r === R.unk ? 1.08 : .98), pri:r === R.unk ? 6 : 4 })); return; }
      /* with the squares drawn: just inside its own square if there is room, else inside the triangle */
      const fs = u * 1.02, len = dist(p1, p2), tw = txW(h, fs, "mt"), IN = inSideLab("l" + r, p1, p2, cen, h, { fs, pri:6 });
      const cands = [];
      if(len > tw * 1.5){ const o = outLab("l" + r, p1, p2, cen, h, { fs, off:u * .5 }); cands.push({ x:o.x, y:o.y, a:o.a }); }
      if(tw < len * .85) cands.push({ x:IN.x, y:IN.y, a:"middle" }, ...IN.alts.map(a => Object.assign({ a:"middle" }, a)));
      const far = outPos(p1, p2, cen, len + u * .55, fs); cands.push({ x:far.x, y:far.y, a:far.a });
      sp.push(Object.assign(IN, cands[0], { alts:cands.slice(1) }));
    });
    if(estNow){
      const [p1, p2] = unkE.map(P), d = norm(sub2(p2, p1)), n = outN(p1, p2, cen), off = mul2(n, -u * .62);
      const E = add2(p1, mul2(d, S.est * F.s));
      sp.push(lnS("estB", add2(p1, off), add2(E, off), COL.unk, { sw:u * .42, o:.75, z:2 }));
      sp.push(hdlS("hE", add2(E, off), COL.unk));
      G.lv = { F, kind:"est4", p1:add2(p1, off), d, s:F.s, maxE:R.x * 1.75 };
    }
    return sp;
  }

  /* ---------------- tab 5: is it right-angled? ---------------- */
  function tri5(R){
    const p = R.p, q = R.q, r = R.r, zx = (q * q - p * p + r * r) / (2 * r), zy = Math.sqrt(Math.max(0, q * q - zx * zx));
    const X = [0, 0], Y = [r, 0], Z = [zx, zy];
    return { X, Y, Z, sq:{ r:sqOn(X, Y, Z), q:sqOn(X, Z, Y), p:sqOn(Y, Z, X) } };
  }
  function sc5(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    const M = tri5(R), sqNow = atS(k, "square");
    const fitPts = sqNow ? [...M.sq.r, ...M.sq.q, ...M.sq.p] : [M.X, M.Y, M.Z, [M.Z[0], M.Z[1] + R.p * .25], [0, -R.r * .08]];
    const F = fitTo(fitPts, boxFor(Object.assign(sqNow ? { l:2.4, r:2.4, t:2.4, b:2.4 } : { l:4, r:4, t:3, b:3.4 }, res)));
    const P = p => F.P(p), X = P(M.X), Y = P(M.Y), Z = P(M.Z), cen = cenOf([X, Y, Z]);
    const built = atS(k, "build"), joined = atS(k, "join");
    /* the arcs, like a pair of compasses */
    const aX = Math.atan2(Z[1] - X[1], Z[0] - X[0]), aY = Math.atan2(Z[1] - Y[1], Z[0] - Y[0]), sw = .32;
    sp.push({ t:"arc", k:"arcX", x:X[0], y:X[1], r:dist(X, Z), a1:aX - sw, a2:built ? aX + sw : aX - sw, c:COL.b, o:joined ? .3 : .9, z:1, dash:"5 5" });
    sp.push({ t:"arc", k:"arcY", x:Y[0], y:Y[1], r:dist(Y, Z), a1:aY + sw, a2:built ? aY - sw : aY + sw, c:COL.a, o:joined ? .3 : .9, z:1, dash:"5 5" });
    if(built && !joined){
      sp.push(lnS("rX", X, Z, COL.b, { sw:1.4, dash:"3 5", o:.7 })); sp.push(lnS("rY", Y, Z, COL.a, { sw:1.4, dash:"3 5", o:.7 }));
      sp.push(outLab("rXL", X, Z, cen, `[o]${vs(R.q)}[/]`, { fs:u * .9, off:u * .3 }));
      sp.push(outLab("rYL", Y, Z, cen, `[b]${vs(R.p)}[/]`, { fs:u * .9, off:u * .3 }));
    }
    if(built) sp.push(dotS("Z", Z, COL.ink, u * .26));
    /* the squares */
    [["r", "c", R.R2], ["q", "b", R.Q2], ["p", "a", R.P2]].forEach(([s, c, v]) => {
      const q = M.sq[s].map(P);
      sp.push(pgS("sq" + s, sqNow ? q : flatSq(q), { fill:RF[c], c:RC[c], sw:2, o:sqNow ? 1 : 0, z:0 }));
      const tc = c === "a" ? "b" : c === "b" ? "o" : "p";
      if(sqNow) sp.push(sqLabFit("sl" + s, q, [`[${tc}]${vs(R[s])}^{2} = ${vs(v)}[/]`, `[${tc}]${vs(v)}[/]`], COL.ink));
    });
    /* the sides */
    const longOn = atS(k, "long");
    sp.push(lnS("sXY", X, Y, COL.c, { sw:longOn ? 4.2 : 3, z:2 }));
    sp.push(lnS("sXZ", X, joined ? Z : X, COL.b, { sw:3, o:joined ? 1 : 0, z:2 }));
    sp.push(lnS("sYZ", Y, joined ? Z : Y, COL.a, { sw:3, o:joined ? 1 : 0, z:2 }));
    if(joined) sp.push({ t:"poly", k:"t5f", ax:X[0], ay:X[1], bx:Y[0], by:Y[1], cx:Z[0], cy:Z[1], fill:"rgba(255,255,255,.75)", o:1, z:1 });
    const U = R.u ? " " + R.u : "";
    if(!sqNow){
      sp.push(outLab("lr", X, Y, cen, `[p]${vs(R.r)}${U}[/]`, { fs:u }));
      if(joined){ sp.push(outLab("lq", X, Z, cen, `[o]${vs(R.q)}${U}[/]`, { fs:u })); sp.push(outLab("lp", Y, Z, cen, `[b]${vs(R.p)}${U}[/]`, { fs:u })); }
    }
    if(longOn && !sqNow){ const s = inLab("ln", X, Y, cen, "longest side", COL.cD, { fs:u * .74 }); if(s) sp.push(s); }
    if(atS(k, "angle")){
      if(R.cmp === 0) sp.push(raSp("raZ", Z, X, Y, { c:COL.ans, f:"rgba(34,197,94,.25)" }));
      else arcSp(sp, "gZ", Z, X, Y, { r:u * 1.6, lab:`${fx(R.gam, 1)}°`, c:R.cmp > 0 ? COL.red : COL.teal, lc:R.cmp > 0 ? COL.red : COL.teal, fill:R.cmp > 0 ? "rgba(220,38,38,.12)" : "rgba(15,118,110,.12)" });
      if(R.cmp === 0){ const d = norm(sub2(cen, Z)); sp.push(txS("g90", Z[0] + d[0] * u * 2.4, Z[1] + d[1] * u * 2.4 + u * .34, "[g]90°[/]", { fs:u * .95, pri:4 })); }
    }
    return sp;
  }

  /* ---------------- tab 6: problems ---------------- */
  const BOXK = .5, BOXA = 33 * D2R;
  const proj = (x, y, z) => [x + z * BOXK * Math.cos(BOXA), y + z * BOXK * Math.sin(BOXA)];
  function sc6(k){
    const R = S.R, q = R.q, u = G.u, sp = [], res = resFor(k), id = ST[k].id, U = " " + R.u;
    const t1 = R.tris[0], sol1 = atS(k, "rt1"), ans1 = t1.ex != null ? vs(t1.ex) : fx(t1.x, DP());
    const xLab = (done, w) => done ? `[g]${w}${U}[/]` : "[e]x[/]";
    const xHyp = done => done ? `[g]${t1.ex != null ? "" : "≈ "}${ans1}${U}[/]` : "[e]x[/]";
    if(q.p === "park" || q.p === "fit" || q.p === "fence"){
      const L = q.p === "fence" ? q.b : q.l, W = q.p === "fence" ? q.a : q.w;
      const pts = q.p === "fence" ? [[0, 0], [L, 0], [0, W]] : [[0, 0], [L, 0], [L, W], [0, W]];
      const F = fitTo(pts, boxFor(Object.assign({ l:4.4, r:4.6, t:3, b:3.4 }, res)));
      const P = p => F.P(p);
      if(q.p === "park"){
        const R0 = pts.map(P);
        sp.push(pgS("park", R0, { fill:"#dcfce7", c:"#16a34a", sw:2.4, z:0 }));
        [[.12, .72], [.3, .88], [.6, .16], [.84, .34], [.36, .74], [.74, .1]].forEach(([fx_, fy], i) => { const c = P([L * fx_, W * fy]); sp.push({ t:"raw", k:"tree" + i, svg:`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(u * .55).toFixed(1)}" fill="#86efac" stroke="#16a34a" stroke-width="1.4"/>`, o:1, z:0 }); });
        const A = P([0, 0]), K = P([L, 0]), B = P([L, W]);
        const finOn = atS(k, "fin");
        sp.push(lnS("e1", A, K, "#a16207", { sw:finOn ? 5 : 3, dash:"10 6", z:1 })); sp.push(lnS("e2", K, B, "#a16207", { sw:finOn ? 5 : 3, dash:"10 6", z:1 }));
        sp.push(lnS("dg", A, B, sol1 ? COL.ans : COL.unk, { sw:finOn ? 5 : 3.4, dash:sol1 ? null : "8 6", z:2 }));
        sp.push(raSp("ra", K, A, B));
        sp.push(dotS("st", A, COL.ink)); sp.push(dotS("en", B, COL.ink));
        const cen = cenOf([A, K, B]);
        sp.push(outLab("ll", A, K, cen, `[o]${q.l}${U}[/]`, { fs:u })); sp.push(outLab("lw", K, B, cen, `[b]${q.w}${U}[/]`, { fs:u }));
        sp.push(outLab("lx", A, B, cen, xHyp(sol1), { fs:u * 1.05, pri:6 }));
        sp.push(txS("lst", A[0] - u * .4, A[1] + u * 1.4, "start", { fs:u * .72, cls:"ui", c:COL.muted, a:"end" }));
      } else if(q.p === "fit"){
        const R0 = pts.map(P);
        sp.push(pgS("bx", R0, { fill:"#fef3c7", c:"#b45309", sw:3, z:0 }));
        const A = P([0, 0]), K = P([L, 0]), B = P([L, W]), cen = cenOf([A, K, B]);
        sp.push(lnS("dg", A, B, sol1 ? COL.ans : COL.unk, { sw:3, dash:sol1 ? null : "8 6", z:2 }));
        sp.push(raSp("ra", K, A, B));
        sp.push(outLab("ll", A, K, cen, `[o]${q.l}${U}[/]`, { fs:u })); sp.push(outLab("lw", K, B, cen, `[b]${q.w}${U}[/]`, { fs:u }));
        sp.push(outLab("lx", A, B, cen, xHyp(sol1), { fs:u * 1.05, pri:6 }));
        if(atS(k, "fin")){
          const d = norm(sub2(B, A)), E = add2(A, mul2(d, q.L * F.s)), n = [-d[1], d[0]];
          sp.push(lnS("item", add2(A, mul2(n, u * .55)), add2(E, mul2(n, u * .55)), R.fits ? COL.ans : COL.red, { sw:u * .5, o:.75, z:3 }));
          sp.push(txS("itemL", (A[0] + E[0]) / 2 + n[0] * u * 1.7, (A[1] + E[1]) / 2 + n[1] * u * 1.7 + u * .3, `${R.fits ? "[g]" : "[r]"}${q.L}${U}[/]`, { fs:u * .9, pri:5 }));
        }
      } else {
        const R0 = pts.map(P), A = R0[1], B = R0[2], Cp = R0[0], cen = cenOf(R0), finOn = atS(k, "fin");
        sp.push({ t:"poly", k:"bed", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:Cp[0], cy:Cp[1], fill:"#d9f99d", o:1, z:0 });
        [[.2, .2], [.45, .15], [.15, .45], [.3, .35]].forEach(([a_, b_], i) => { const c = P([L * a_, W * b_]); sp.push({ t:"raw", k:"pl" + i, svg:`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(u * .42).toFixed(1)}" fill="#fb7185" opacity=".8"/>`, o:1, z:0 }); });
        const ec = finOn ? COL.ans : "#a16207";
        sp.push(lnS("e1", Cp, A, ec, { sw:finOn ? 5 : 3.4, z:1 })); sp.push(lnS("e2", Cp, B, ec, { sw:finOn ? 5 : 3.4, z:1 }));
        sp.push(lnS("dg", A, B, sol1 ? (finOn ? COL.ans : COL.c) : COL.unk, { sw:finOn ? 5 : 3.4, dash:sol1 ? null : "8 6", z:1 }));
        sp.push(raSp("ra", Cp, A, B));
        sp.push(outLab("lb", Cp, A, cen, `[o]${vs(q.b)}${U}[/]`, { fs:u })); sp.push(outLab("la", Cp, B, cen, `[b]${vs(q.a)}${U}[/]`, { fs:u }));
        sp.push(outLab("lx", A, B, cen, xHyp(sol1), { fs:u * 1.05, pri:6 }));
      }
      return sp;
    }
    if(q.p === "tent"){
      const half = R.half, H = t1.x;
      const pts = [[-half, 0], [half, 0], [0, H]];
      const F = fitTo(pts.concat([[-half * 1.3, -H * .05], [half * 1.3, H * 1.05]]), boxFor(Object.assign({ l:4.6, r:4.6, t:2.6, b:3 }, res)));
      const P = p => F.P(p), L = P([-half, 0]), Rr = P([half, 0]), Tp = P([0, H]), O = P([0, 0]), cen = cenOf([L, Rr, Tp]);
      sp.push({ t:"raw", k:"gnd", svg:`<line x1="${(L[0] - u * 3).toFixed(1)}" y1="${O[1].toFixed(1)}" x2="${(Rr[0] + u * 3).toFixed(1)}" y2="${O[1].toFixed(1)}" stroke="#84cc16" stroke-width="3"/>`, o:1, z:0 });
      sp.push({ t:"poly", k:"tent", ax:L[0], ay:L[1], bx:Rr[0], by:Rr[1], cx:Tp[0], cy:Tp[1], fill:"#fde68a", o:1, z:0 });
      const halfOn = atS(k, "half");
      if(halfOn) sp.push({ t:"poly", k:"halfT", ax:O[0], ay:O[1], bx:Rr[0], by:Rr[1], cx:Tp[0], cy:Tp[1], fill:"rgba(124,58,237,.16)", o:1, z:0 });
      sp.push(lnS("sl1", L, Tp, "#b45309", { sw:3.2 })); sp.push(lnS("sl2", Rr, Tp, halfOn ? COL.c : "#b45309", { sw:3.2 })); sp.push(lnS("bs", L, Rr, "#b45309", { sw:3.2 }));
      sp.push(lnS("ht", O, Tp, sol1 ? COL.ans : COL.unk, { sw:3, dash:sol1 ? null : "8 6", z:2 }));
      sp.push(raSp("ra", O, Rr, Tp));
      { const L1 = outLab("ls1", L, Tp, cen, `${vs(q.s)}${U}`, { fs:u * .95, pri:2 }); L1.drop = true; sp.push(L1); }
      sp.push(outLab("ls2", Rr, Tp, cen, `[p]${vs(q.s)}${U}[/]`, { fs:u * .95 }));
      if(!halfOn) sp.push(outLab("lw", L, Rr, cen, `${vs(q.w)}${U}`, { fs:u * .95 }));
      else { sp.push(dimSp("dw", L, Rr, cen, u * 1.2, `${vs(q.w)}${U}`, COL.muted)); const ch = cenOf([O, Rr, Tp]), IH = inSideLab("lh", O, Rr, ch, `[o]${vs(half)}${U}[/]`, { fs:u * .95 }); sp.push(IH); }
      sp.push(txS("lx", Tp[0] - u * .5, (O[1] + Tp[1]) / 2 + u * .34, xHyp(sol1), { fs:u * 1.05, a:"end", pri:6 }));
      return sp;
    }
    if(q.p === "grid"){
      const N = 12, F = fitTo([[0, 0], [N, N]], boxFor(Object.assign({ l:3, r:3, t:1.8, b:2.6 }, res))), P = p => F.P(p);
      sp.push({ t:"gr", k:"grid", ox:F.ox, oy:F.oy, s:F.s, i0:0, i1:N, j0:0, j1:N, c:COL.grid, o:1, z:0 });
      const O = P([0, 0]);
      sp.push(lnS("ax", O, P([N, 0]), COL.line, { sw:1.8, z:0 })); sp.push(lnS("ay", O, P([0, N]), COL.line, { sw:1.8, z:0 }));
      const nearPt = p => [q.P1, q.P2].some(Q => dist(p, P(Q)) < u * 1.6);
      for(let i = 0; i <= N; i += 2){ const a = P([i, 0]), b = P([0, i]); if(nearPt(a) || nearPt(b)) continue; sp.push(txS("tx" + i, a[0], a[1] + u * 1.1, String(i), { fs:u * .66, c:COL.muted, cls:"ui", halo:false, pri:0, drop:true })); if(i) sp.push(txS("ty" + i, b[0] - u * .5, b[1] + u * .25, String(i), { fs:u * .66, c:COL.muted, cls:"ui", a:"end", halo:false, pri:0, drop:true })); }
      const A = P(q.P1), B = P(q.P2), K = P([q.P2[0], q.P1[1]]), cen = cenOf([A, K, B]), cnt = atS(k, "count");
      if(cnt){
        sp.push(lnS("gx", A, K, COL.b, { sw:3.2, z:1 })); sp.push(lnS("gy", K, B, COL.a, { sw:3.2, z:1 })); sp.push(raSp("ra", K, A, B));
        sp.push(outLab("ldx", A, K, cen, `[o]${R.dx} km[/]`, { fs:u * .92 })); sp.push(outLab("ldy", K, B, cen, `[b]${R.dy} km[/]`, { fs:u * .92 }));
      }
      sp.push(lnS("dg", A, B, sol1 ? COL.ans : COL.unk, { sw:3.2, dash:sol1 ? null : "8 6", z:2 }));
      sp.push(dotS("p1", A, COL.ink, u * .34)); sp.push(dotS("p2", B, COL.ink, u * .34));
      const dl = norm(sub2(A, B));
      const round = (Pt, d) => [[d[0], d[1]], [0, -1], [0, 1.1], [-1.6, 0], [1.6, 0]].map(v => ({ x:Pt[0] + v[0] * u * 1.2, y:Pt[1] + v[1] * u * 1.2 + u * .3 }));
      { const c1 = round(A, dl), c2 = round(B, [-dl[0], -dl[1]]);
        sp.push(txS("n1", c1[0].x, c1[0].y, cap(q.names[0].replace(/^the /, "")), { fs:u * .78, cls:"ui", pri:2, alts:c1.slice(1) }));
        sp.push(txS("n2", c2[0].x, c2[0].y, cap(q.names[1].replace(/^the /, "")), { fs:u * .78, cls:"ui", pri:2, alts:c2.slice(1) })); }
      sp.push(outLab("lx", A, B, cnt ? cen : add2(mid(A, B), [u, u]), xHyp(sol1), { fs:u * 1.05, pri:6 }));
      return sp;
    }
    /* the box: Pythagoras twice */
    const l = q.l, w = q.w, h = q.h, t2 = R.tris[1], d1 = Math.sqrt(t1.n);
    const bw = l + w * BOXK * Math.cos(BOXA), gap = Math.max(l, w) * .45, x0 = bw + gap;
    const f1On = atS(k, "flat1"), f2On = atS(k, "flat2"), sol2 = atS(k, "rt2");
    const flatW = f2On ? d1 : l, flatH = f2On ? h : w;
    const pts = [[0, 0], [bw, h + w * BOXK * Math.sin(BOXA)]].concat(f1On ? [[x0, 0], [x0 + Math.max(l, d1), Math.max(w, h)]] : []);
    const F = fitTo(pts, boxFor(Object.assign({ l:2.6, r:3.4, t:2.6, b:3 }, res))), P = p => F.P(p);
    const V = (x, y, z) => P(proj(x, y, z));
    const v000 = V(0, 0, 0), vl00 = V(l, 0, 0), vl0w = V(l, 0, w), v00w = V(0, 0, w), v0h0 = V(0, h, 0), vlh0 = V(l, h, 0), vlhw = V(l, h, w), v0hw = V(0, h, w);
    const face = (k2, pp, fill) => sp.push(pgS(k2, pp, { fill, c:"none", z:0 }));
    face("fF", [v000, vl00, vlh0, v0h0], "rgba(253,230,138,.45)"); face("fT", [v0h0, vlh0, vlhw, v0hw], "rgba(253,230,138,.7)"); face("fR", [vl00, vl0w, vlhw, vlh0], "rgba(251,191,36,.4)");
    const E = (k2, p, q2, hid) => sp.push(lnS(k2, p, q2, "#92400e", { sw:hid ? 1.4 : 2.2, dash:hid ? "5 5" : null, o:hid ? .6 : 1, z:1 }));
    E("e1", v000, vl00); E("e2", vl00, vlh0); E("e3", vlh0, v0h0); E("e4", v0h0, v000); E("e5", vl00, vl0w); E("e6", vl0w, vlhw); E("e7", vlhw, v0hw); E("e8", v0hw, v0h0); E("e9", vlh0, vlhw);
    E("h1", v000, v00w, true); E("h2", v00w, vl0w, true); E("h3", v00w, v0hw, true);
    const floorOn = f1On, standOn = f2On;
    sp.push(lnS("fd", v000, vl0w, floorOn ? COL.teal : COL.faint, { sw:floorOn ? 3 : 1.4, dash:"7 5", o:floorOn ? 1 : 0, z:2 }));
    sp.push(lnS("sd", v000, vlhw, sol2 ? COL.ans : COL.unk, { sw:3, dash:sol2 ? null : "8 6", z:2 }));
    if(floorOn && !standOn){ sp.push({ t:"poly", k:"tf1", ax:v000[0], ay:v000[1], bx:vl00[0], by:vl00[1], cx:vl0w[0], cy:vl0w[1], fill:"rgba(15,118,110,.2)", o:1, z:1 }); }
    if(standOn){ sp.push({ t:"poly", k:"tf2", ax:v000[0], ay:v000[1], bx:vl0w[0], by:vl0w[1], cx:vlhw[0], cy:vlhw[1], fill:"rgba(219,39,119,.16)", o:1, z:1 }); }
    const bc = cenOf([v000, vl00, vlh0, v0h0]);
    sp.push(outLab("bl", v000, vl00, bc, `[o]${l}${U}[/]`, { fs:u * .9 }));
    sp.push(txS("bw", (vl00[0] + vl0w[0]) / 2 + u * .5, (vl00[1] + vl0w[1]) / 2 + u * .6, `[b]${w}${U}[/]`, { fs:u * .9, a:"start" }));
    sp.push(txS("bh", (vl0w[0] + vlhw[0]) / 2 + u * .5, (vl0w[1] + vlhw[1]) / 2 + u * .3, `${h}${U}`, { fs:u * .9, a:"start" }));
    sp.push(txS("bx", (v000[0] + vlhw[0]) / 2 - u * .6, (v000[1] + vlhw[1]) / 2 - u * .2, sol2 ? `[g]${t2.ex != null ? vs(t2.ex) : "≈ " + fx(t2.x, DP())}[/]` : "[e]x[/]", { fs:u, a:"end", pri:5 }));
    /* the flat triangles, lifted out of the box (they start where they are in the box, see-through) */
    const triF = (key, Tf, cols, fill, o) => {
      sp.push({ t:"poly", k:key, ax:Tf[0][0], ay:Tf[0][1], bx:Tf[1][0], by:Tf[1][1], cx:Tf[2][0], cy:Tf[2][1], fill, o, z:2 });
      sp.push(lnS(key + "a", Tf[0], Tf[1], cols[0], { sw:3, z:3, o })); sp.push(lnS(key + "b", Tf[1], Tf[2], cols[1], { sw:3, z:3, o })); sp.push(lnS(key + "c", Tf[0], Tf[2], cols[2], { sw:3, z:3, o }));
    };
    const f1Box = [v000, vl00, vl0w], f1Flat = [P([x0, 0]), P([x0 + l, 0]), P([x0 + l, w])];
    const f1Lift = f1On && !standOn;
    triF("f1", f1On ? f1Flat : f1Box, [COL.b, COL.a, COL.teal], "rgba(15,118,110,.12)", f1Lift ? 1 : 0);
    if(f1Lift){
      const Tf = f1Flat, cn = cenOf(Tf);
      sp.push(raSp("f1r", Tf[1], Tf[0], Tf[2]));
      sp.push(outLab("f1l", Tf[0], Tf[1], cn, `[o]${l}[/]`, { fs:u * .9 })); sp.push(outLab("f1w", Tf[1], Tf[2], cn, `[b]${w}[/]`, { fs:u * .9 }));
      { const yh = atS(k, "rt1") ? `[t]y = √${vs(t1.n)}[/]` : "[t]y[/]", IN = inSideLab("f1yi", Tf[0], Tf[2], cn, yh, { fs:u }), L = outLab("f1y", Tf[0], Tf[2], cn, yh, { fs:u, pri:6 });
        const far = outPos(Tf[0], Tf[2], cn, u * 1.9, u);
        L.alts = [{ x:IN.x, y:IN.y, a:"middle" }].concat(IN.alts.map(a => Object.assign({ a:"middle" }, a)), [{ x:far.x, y:far.y, a:far.a }]); sp.push(L); }
    }
    const f2Box = [v000, vl0w, vlhw], f2Flat = [P([x0, 0]), P([x0 + d1, 0]), P([x0 + d1, h])];
    triF("f2", standOn ? f2Flat : f2Box, [COL.teal, COL.a, sol2 ? COL.ans : COL.unk], "rgba(219,39,119,.1)", standOn ? 1 : 0);
    if(standOn){
      const Tf = f2Flat, cn = cenOf(Tf);
      sp.push(raSp("f2r", Tf[1], Tf[0], Tf[2]));
      sp.push(outLab("f2y", Tf[0], Tf[1], cn, `[t]y = √${vs(t1.n)}[/]`, { fs:u * .9 })); sp.push(outLab("f2h", Tf[1], Tf[2], cn, `[b]${h}[/]`, { fs:u * .9 }));
      sp.push(outLab("f2x", Tf[0], Tf[2], cn, sol2 ? `[g]x ${t2.ex != null ? "= " + vs(t2.ex) : "≈ " + fx(t2.x, DP())}[/]` : "[e]x[/]", { fs:u, pri:6 }));
    }
    return sp;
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
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.sides = [];
    const f = [null, sc1, sc2, sc3, sc4, sc5, sc6][q.tab];
    return declutter(f(k));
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
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    return blend(sceneAt(k - 1), sceneAt(k), ease(S.pr), false);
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
  function bars(rows, max){
    return rows.map(([lab, parts, val]) => `<div class="cmpRow"><span class="cmpLab">${lab}</span><span class="cmpBar">${parts.map(([cls, v, off]) => `<i class="${cls}" style="left:${(100 * off / max).toFixed(2)}%;width:${(100 * v / max).toFixed(2)}%"></i>`).join("")}</span><span class="cmpVal">${val}</span></div>`).join("");
  }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    if(q.tab === 1){
      if(id === "drag"){
        const L = S.live || { a:R.a, b:R.b }, c = hypOf(L.a, L.b), aA = atanD(L.a / L.b);
        side("live1", cardWrap(`<div class="ovNote">The three sides</div>` +
          `<div class="ovBig" style="font-size:1.12em">${fx(L.a, 1)}, &nbsp;${fx(L.b, 1)}, &nbsp;<span class="cC">${fx(c, 1)}</span></div>` +
          `<div class="ovNote good" style="margin-top:.2em">The hypotenuse, ${fx(c, 1)}, is the longest ✓</div>` +
          `<div class="ovNote" style="margin-top:.6em">The three angles</div><div class="ovBig" style="font-size:1.05em"><span class="cC">90°</span>, &nbsp;${fx(aA, 0)}°, &nbsp;${fx(90 - aA, 0)}°</div>` +
          `<div class="ovNote" style="margin-top:.2em">90° is always the biggest</div>`), G.u * 9);
      }
      if(id === "turn"){
        if(!S.tags) newTags();
        const T = S.tags;
        let h = `<div class="ovRow">`;
        if(!T.done) h += `<span class="ovAsk">Click the hypotenuse</span>${chip("none", "none", "No hypotenuse", T.pick === "none" ? " pick" : "")}<button type="button" class="ovChip go" data-act="chk"${T.pick ? "" : " disabled"}>Check</button>`;
        else h += `<span class="ovNote ${T.ok ? "good" : "bad"}">${T.ok ? (T.gam === 90 ? "Right: it's opposite the right angle." : "Right: there's no right angle, so no hypotenuse.") : (T.gam === 90 ? "Not that one: the hypotenuse is opposite the right angle (in green)." : `No right angle here (that angle is ${T.gam}°), so there's no hypotenuse.`)}</span><button type="button" class="ovChip go" data-act="another">Another one &#9656;</button>`;
        if(T.tries) h += `<span class="ovNote">Score: ${T.score} of ${T.tries}</span>`;
        top("tags", h + `</div>`);
      }
    }
    if(q.tab === 2){
      if(id === "add") top("add", `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * 1.6).toFixed(0)}px"><span class="cA">${HIDE("v:a2", vs(R.a2))}</span><span class="op">+</span><span class="cB">${HIDE("v:b2", vs(R.b2))}</span><span class="op">=</span><span class="cC">${HIDE("v:c2", vs(R.c2))}</span></span></div>`);
      if(id === "pred"){ const v = S.vote; top("pred", `<div class="ovRow"><span class="ovAsk">Every right-angled triangle?</span>${chip("vote", "yes", "Yes, every time", v === "yes" ? " pick" : "")}${chip("vote", "no", "Not always", v === "no" ? " pick" : "")}${chip("vote", "unsure", "Not sure", v === "unsure" ? " pick" : "")}</div>`); }
      if(id === "drag"){
        const L = S.live || { a:R.a, b:R.b }, A2 = sqv(L.a), B2 = sqv(L.b), s = L.a + L.b, C2 = s * s - 2 * L.a * L.b, ce = rootOf(C2);
        side("live2", cardWrap(`<div class="ovBig" style="font-size:1.1em"><span class="cA">${vs(A2)}</span> + <span class="cB">${vs(B2)}</span> = ${vs(A2 + B2)}</div>` +
          `<div class="ovNote" style="margin-top:.5em">The tilted square: ${s} × ${s} − 4 × ${vs(L.a * L.b / 2)}</div><div class="ovBig" style="font-size:1.1em"><span class="cC">${vs(C2)}</span></div>` +
          `<div class="ovNote good" style="margin-top:.4em">The same ✓ &nbsp;The hypotenuse is ${ce != null ? vs(ce) : "√" + vs(C2) + " ≈ " + fx(Math.sqrt(C2), 2)}.</div>`), G.u * 9);
      }
      if(id === "angle"){
        const L = S.live || { a:R.a, b:R.b, gam:90 }, A2 = sqv(L.a), B2 = sqv(L.b), C2 = L.a * L.a + L.b * L.b - 2 * L.a * L.b * cosD(L.gam), max = Math.max(A2 + B2, C2) * 1.05;
        const right = Math.abs(L.gam - 90) < .01, cmp = right ? 0 : C2 > A2 + B2 ? 1 : -1;
        side("live3", cardWrap(`<div class="ovNote">The angle at the corner: <b style="color:var(--ink)">${fx(L.gam, 0)}°</b></div>` +
          bars([[`a² + b²`, [["ia", A2, 0], ["ib", B2, A2]], vs(A2 + B2)], [`c²`, [["ic", C2, 0]], (right ? "" : "≈ ") + fx(C2, right ? 0 : 1)]], max) +
          `<div class="verdict ${cmp === 0 ? "eq" : "ne"}">${cmp === 0 ? "Equal: a right angle" : cmp > 0 ? "c² is more: the angle is more than 90°" : "c² is less: the angle is less than 90°"}</div>`), G.u * 9);
      }
      if(id === "rule") side("rule", cardWrap(`<div class="ovNote">For a right-angled triangle</div><div class="ovBig" style="font-size:1.45em;margin:.15em 0"><span class="cA">a²</span> + <span class="cB">b²</span> = <span class="cC">c²</span></div><div class="ovNote">c is the hypotenuse, the longest side. Tab 3 shows why.</div>`), G.u * 7);
    }
    if(q.tab === 3){
      if(id === "any"){
        const L = S.live || { a:R.a, b:R.b, t:1 }, A2 = sqv(L.a), B2 = sqv(L.b);
        side("any", cardWrap(`<div class="ovNote">Slide the pieces</div><input class="ovRange" type="range" min="0" max="1000" value="${Math.round(L.t * 1000)}" data-act="t" aria-label="Slide the pieces back and forth"><div class="ovLabs"><span>cut</span><span>moved</span></div>` +
          `<div style="margin-top:.5em"><button type="button" class="ovChip go" data-act="replay">&#9654; Watch it again</button></div>` +
          `<div class="ovBig" style="font-size:1em;margin-top:.6em"><span class="cA">${vs(A2)}</span> + <span class="cB">${vs(B2)}</span> = <span class="cC">${vs(A2 + B2)}</span></div><div class="ovNote">a = ${vs(L.a)}, b = ${vs(L.b)}</div>`), G.u * 11);
      }
      if(id === "four3") top("four3", `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * 1.15).toFixed(0)}px">(a + b)² − 4 triangles: &nbsp;<span class="cC">c²</span> = <span class="cA">a²</span> + <span class="cB">b²</span></span></div>`);
      if(id === "words") side("words", cardWrap(`<div class="ovNote">Pythagoras' theorem</div><div class="ovBig" style="font-size:1.45em;margin:.1em 0 .2em"><span class="cC">c²</span> = <span class="cA">a²</span> + <span class="cB">b²</span></div><div class="ovNote">c is the hypotenuse</div>` +
        `<div class="ovNote" style="margin-top:.7em;line-height:1.4">Named after Pythagoras, a Greek mathematician of about 500 BCE. A Babylonian clay tablet from about 1800 BCE (Plimpton 322) already lists the sides of right-angled triangles that fit it. This cut-and-move proof was published by Henry Perigal in 1873.</div>`), G.u * 12);
      if(id === "fill") top("fill", `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * 1.3).toFixed(0)}px"><span class="cC">c²</span> = <span class="cA">a²</span> + <span class="cB">b²</span></span><span class="ovNote" style="margin-left:.6em">${HIDE("v:c2", vs(R.c2))} = ${HIDE("v:a2", vs(R.a2))} + ${HIDE("v:b2", vs(R.b2))}</span></div>`);
    }
    if(q.tab === 4){
      if(id === "pick"){
        const v = S.vote, ok = R.want === "hyp" ? "hyp" : "short";
        const st = key => v == null ? "" : key === v ? (key === ok ? " ok" : " no") : key === ok ? " ok" : "";
        top("pick", `<div class="ovRow"><span class="ovAsk">x is…</span>${chip("vote", "hyp", "the hypotenuse", st("hyp"))}${chip("vote", "short", "a shorter side", st("short"))}</div>`);
      }
      if(id === "est"){ estInit(); top("est", `<div class="ovRow"><span class="ovAsk">Our estimate:</span><b class="num" style="color:var(--unk);font-size:1.25em">x ≈ ${vs(S.est)}${R.u ? " " + R.u : ""}</b><span class="ovNote">Drag the pink bar, or press ↑ and ↓</span></div>`); }
      if(id === "root" && R.ex == null && R.wholeN){
        const bw = between(R.n);
        side("btw", cardWrap(`<div class="ovNote">Between two square numbers</div><div class="btw" style="margin-top:.2em">${bw.lo2}<span class="lt">&lt;</span>${vs(R.n)}<span class="lt">&lt;</span>${bw.hi2}</div><div class="btw">${bw.lo}²<span class="lt">&lt;</span>x²<span class="lt">&lt;</span>${bw.hi}²</div><div class="btw" style="color:var(--unk)">${bw.lo}<span class="lt">&lt;</span>x<span class="lt">&lt;</span>${bw.hi}</div>`), G.u * 7);
      }
      if(id === "calc") side("calc", calcCard(R.keys, HIDE("v:cres", R.cres)), G.u * 8);
    }
    if(q.tab === 5){
      if(id === "pick"){
        const v = S.vote, ok = R.cmp === 0 ? "right" : R.cmp > 0 ? "more" : "less";
        const st = key => v == null ? "" : key === v ? (key === ok ? " ok" : " no") : "";
        top("pick", `<div class="ovRow"><span class="ovAsk">The angle opposite ${vs(R.r)}:</span>${chip("vote", "right", "a right angle", st("right"))}${chip("vote", "less", "less than 90°", st("less"))}${chip("vote", "more", "more than 90°", st("more"))}</div>`);
      }
      if(atS(k, "compare")){
        const max = Math.max(R.sum, R.R2) * 1.05;
        let h = bars([[`${vs(R.p)}² + ${vs(R.q)}²`, [["ia", R.P2, 0], ["ib", R.Q2, R.P2]], vs(R.sum)], [`${vs(R.r)}²`, [["ic", R.R2, 0]], vs(R.R2)]], max);
        h += `<div class="verdict ${R.cmp === 0 ? "eq" : "ne"}">${R.cmp === 0 ? "Equal: a right angle" : R.cmp > 0 ? "The longest side's square is more: obtuse" : "The longest side's square is less: acute"}</div>`;
        if(atS(k, "triad") && R.triad){
          const f = R.fam, b = f.base;
          h += `<div class="ovNote" style="margin-top:.6em">The family of ${b.join(", ")}</div><table class="rt" style="font-size:.95em">${[1, 2, 3, 4].map(m => `<tr><td class="rh">× ${m}</td><td>${b.map(v => v * m).join(", ")}</td>${m === f.g ? `<td class="hl">✓</td>` : "<td></td>"}</tr>`).join("")}</table>`;
        }
        side("cmp", cardWrap(h), G.u * (atS(k, "triad") && R.triad ? 13 : 7));
      }
    }
    if(q.tab === 6){
      const st = ST[k];
      if(st && st.keys) side("calc6", calcCard(st.keys, HIDE("v:cres", calcShow(Math.sqrt(R.tris[id === "rt2" ? 1 : 0].n)))), G.u * 8);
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
        if(rng && document.activeElement === rng && S.drag == null){ /* keep the slider being used: only its value changes */ }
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
      get BOXA(){ return BOXA; },
      get BOXES(){ return BOXES; },
      get BOXK(){ return BOXK; },
      get BOXQ(){ return BOXQ; },
      get C(){ return C; },
      get CC(){ return CC; },
      get CLS(){ return CLS; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX4(){ return CTX4; },
      get CTX5(){ return CTX5; },
      get CTXI(){ return CTXI; },
      get C_(){ return C_; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get ORIG(){ return ORIG; },
      get OVS(){ return OVS; },
      get PIECE_F(){ return PIECE_F; },
      get PIECE_FA(){ return PIECE_FA; },
      get PLAIN(){ return PLAIN; },
      get PLAIN_D(){ return PLAIN_D; },
      get PRIM(){ return PRIM; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get RD(){ return RD; },
      get RF(){ return RF; },
      get ROLE_COL(){ return ROLE_COL; },
      get ROLE_TC(){ return ROLE_TC; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get WL(){ return WL; },
      get XV(){ return XV; },
      get YV(){ return YV; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get ansParts(){ return ansParts; },
      get arcSp(){ return arcSp; },
      get areaOf(){ return areaOf; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bars(){ return bars; },
      get bbox(){ return bbox; },
      get between(){ return between; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get buildSteps6(){ return buildSteps6; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get checkSide(){ return checkSide; },
      get chevS(){ return chevS; },
      get chord(){ return chord; },
      get clamp(){ return clamp; },
      get clipHalf(){ return clipHalf; },
      get cosD(){ return cosD; },
      get dec1(){ return dec1; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dissect(){ return dissect; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get estInit(){ return estInit; },
      get f1(){ return f1; },
      get figSVG(){ return figSVG; },
      get fitTo(){ return fitTo; },
      get flatSq(){ return flatSq; },
      get fourTri(){ return fourTri; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get gridS(){ return gridS; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get hypOf(){ return hypOf; },
      get inLab(){ return inLab; },
      get inR(){ return inR; },
      get inSideLab(){ return inSideLab; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get keysText(){ return keysText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get legsFor(){ return legsFor; },
      get lerp(){ return lerp; },
      get liveFit(){ return liveFit; },
      get lnS(){ return lnS; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get newTags(){ return newTags; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get numKind(){ return numKind; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get orient(){ return orient; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get perigal(){ return perigal; },
      get pgS(){ return pgS; },
      get picSVG(){ return picSVG; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get prob6Text(){ return prob6Text; },
      get proj(){ return proj; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get randOri(){ return randOri; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rootOf(){ return rootOf; },
      get round90(){ return round90; },
      get rx(){ return rx; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc1turn(){ return sc1turn; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc3four(){ return sc3four; },
      get sc4(){ return sc4; },
      get sc5(){ return sc5; },
      get sc6(){ return sc6; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sides4(){ return sides4; },
      get sinD(){ return sinD; },
      get sq2Model(){ return sq2Model; },
      get sqLab(){ return sqLab; },
      get sqLabFit(){ return sqLabFit; },
      get sqOn(){ return sqOn; },
      get sqv(){ return sqv; },
      get sub2(){ return sub2; },
      get tipOf(){ return tipOf; },
      get tri4(){ return tri4; },
      get tri5(){ return tri5; },
      get triPts(){ return triPts; },
      get triSp(){ return triSp; },
      get triads(){ return triads; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);

/* =====================================================================
   PICTURES ON THE CARD (tools/pythagoras-quiz/pics.js; shared with the
   worksheet). Every picture is drawn to scale, the same way the teaching
   tool draws it: one shorter side blue, the other orange, the hypotenuse
   purple, the unknown pink, the answer green.
     PY.tri   a triangle (right-angled, from its two shorter sides and an
              orientation, or any triangle from its three sides), with
              labels on its sides, the corners' letters, the right-angle
              mark, angle labels, and sides to click (pick the hypotenuse).
     PY.sqs   the same triangle with a square on each side, an area (or ?)
              inside each square, the side lengths inside the triangle.
     PY.grid  the tilted square on a grid inside its (a + b) square, with
              the four corner triangles to take away.
     PY.puzGeo / PY.puzSVG  the cut-and-move puzzle (Perigal's pieces, from
              the tool's own perigal()): four pieces and a small square to
              drag into the square on the hypotenuse.
   Labels are boxes placed by the side's outward (or inward) normal, so
   the words never touch the lines; the picture is laid out at a trial
   size, labels and all, and the size is searched for so the whole
   picture fills the frame.
   ===================================================================== */
const PY = (() => {
  const COL = { a:"#1d4ed8", b:"#c2410c", c:"#6d28d9", aS:"#2563eb", bS:"#ea580c", cS:"#7c3aed",
    aF:"rgba(37,99,235,.16)", bF:"rgba(234,88,12,.16)", cF:"rgba(124,58,237,.10)", unk:"#db2777", unkF:"rgba(219,39,119,.08)",
    ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", ans:"#15803d", bad:"#dc2626", pick:"#7c3aed", grid:"#e2e8f0", line:"#334155" };
  const KC = { a:COL.a, b:COL.b, c:COL.c, u:COL.unk, k:COL.ink, m:COL.muted, g:COL.ans };
  const KS = { a:COL.aS, b:COL.bS, c:COL.cS, u:COL.unk, k:COL.line, m:COL.soft, g:COL.ans };
  const KF = { a:COL.aF, b:COL.bF, c:COL.cF, u:COL.unkF, k:"rgba(148,163,184,.12)", m:"rgba(148,163,184,.1)", g:"rgba(34,197,94,.14)" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const len = v => Math.hypot(v[0], v[1]);
  const midp = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const cenOf = ps => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pts = ps => ps.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
  /* rough width of a label at size fs */
  const tw = (s, fs, ui) => { const t = String(s); const sm = (t.match(/[²′″°√]/g) || []).length, nar = (t.match(/[ .,1il]/g) || []).length; return (t.length - sm - nar) * fs * (ui ? .58 : .56) + sm * fs * .34 + nar * fs * .3; };
  const EDGE = { AB:["A", "B", "C"], BC:["B", "C", "A"], CA:["C", "A", "B"] };
  function outN(p1, p2, cen){
    const d = nrm(sub(p2, p1)); let n = [-d[1], d[0]];
    const m = midp(p1, p2);
    if((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* where a w × h box goes so its nearest edge is gap outside (or, with -1, inside) the side */
  function boxBy(p1, p2, cen, w, h, gap, sgn){
    const m = midp(p1, p2), n = mul(outN(p1, p2, cen), sgn || 1);
    const d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + gap;
    return [m[0] + n[0] * d, m[1] + n[1] * d];
  }
  const tx = (x, y, s, fs, col, o) => {
    o = o || {};
    const it = /^[a-zA-Z]$/.test(s) || o.it;
    return `<text x="${f1(x)}" y="${f1(y + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}"${it ? ' font-style="italic"' : ""} fill="${col}"${o.w ? ` font-weight="${o.w}"` : ""}${o.cls ? ` class="${o.cls}"` : ""}>${escT(s)}</text>`;
  };
  /* turned and flipped as the tool does it: o = { r:degrees, m:mirror first } */
  function orientP(p, o){
    if(!o) return p;
    let x = p[0], y = p[1]; if(o.m) x = -x;
    const a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c];
  }
  /* a right-angled triangle: C the right angle, CA along (h), CB up (v) */
  function rt(h, v, ori){ const P = { C:[0, 0], A:[h, 0], B:[0, v] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P; }
  /* any triangle from its three sides: AB along the bottom */
  function bySides(ab, bc, ca, ori){
    const x = (ab * ab + ca * ca - bc * bc) / (2 * ab), y = Math.sqrt(Math.max(0, ca * ca - x * x));
    const P = { A:[0, 0], B:[ab, 0], C:[x, y] }; Object.keys(P).forEach(k => { P[k] = orientP(P[k], ori); }); return P;
  }
  /* the square on the side PQ, outwards (away from R) */
  function sqOut(P, Q, R){
    const d = sub(Q, P); let n = [-d[1], d[0]];
    if((midp(P, Q)[0] - R[0]) * n[0] + (midp(P, Q)[1] - R[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return [P, Q, add(Q, n), add(P, n)];
  }
  /* search the scale: the largest that keeps the whole picture, labels and all, inside the frame */
  function fit(W, H, pad, ext, layout){
    let lo = 1e-3, hi = Math.max(W, H) * 2 / Math.max(1e-6, ext), Lb = null;
    for(let k = 0; k < 28; k++){
      const s = (lo + hi) / 2, L = layout(s), w = L.bb[2] - L.bb[0], h = L.bb[3] - L.bb[1];
      if(w <= W - 2 * pad && h <= H - 2 * pad){ lo = s; Lb = L; } else hi = s;
    }
    const L = Lb || layout(lo);
    L.dx = (W - (L.bb[2] - L.bb[0])) / 2 - L.bb[0]; L.dy = (H - (L.bb[3] - L.bb[1])) / 2 - L.bb[1];
    return L;
  }
  const bbOf = (points, boxes) => {
    const xs = points.map(p => p[0]).concat(boxes.map(b => b[0]), boxes.map(b => b[2])), ys = points.map(p => p[1]).concat(boxes.map(b => b[1]), boxes.map(b => b[3]));
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const extOf = P => { const v = Object.values(P); return Math.max(...v.map(p => p[0])) - Math.min(...v.map(p => p[0])) + Math.max(...v.map(p => p[1])) - Math.min(...v.map(p => p[1])); };
  /* the small square at the right angle */
  function raMark(C, A, B, q){
    const u1 = nrm(sub(A, C)), v1 = nrm(sub(B, C));
    q = Math.min(q, len(sub(A, C)) * .2, len(sub(B, C)) * .2);
    return `<path d="M${f1(C[0] + u1[0] * q)} ${f1(C[1] + u1[1] * q)} L${f1(C[0] + u1[0] * q + v1[0] * q)} ${f1(C[1] + u1[1] * q + v1[1] * q)} L${f1(C[0] + v1[0] * q)} ${f1(C[1] + v1[1] * q)}" fill="none" stroke="#475569" stroke-width="1.8"/>`;
  }

  /* ---------------- the triangle ----------------
     o: { P:{ A, B, C } (maths: y up), ra:"C" (the right angle, or null), labs:{ AB:{ t, c:"a"|"b"|"c"|"u"|"g"|"k", in } },
          L:{ A:"P", … } letters, angs:{ A:{ t, c } }, pick, sel, bad, right (the side to show green once settled),
          W, H, fs, fill, aria, cls } */
  function tri(o){
    o = o || {};
    const W = o.W || 440, H = o.H || 270, P0 = o.P, fs = o.fs || 17, lab = o.labs || {};
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const A = T(P0.A), B = T(P0.B), C = T(P0.C), V = { A, B, C }, cen = cenOf([A, B, C]);
      const boxes = [], items = [];
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(EDGE).forEach(g => {
        const v = lab[g]; if(!v || v.t == null || v.t === "") return;
        const [p, q] = [V[EDGE[g][0]], V[EDGE[g][1]]], w = tw(v.t, fs);
        const c = boxBy(p, q, cen, w, fs, 6, v.in ? -1 : 1);
        items.push({ t:"lab", at:c, s:v.t, c:KC[v.c || "k"], w:v.w }); box(c, w, fs);
      });
      if(o.L) Object.keys(o.L).forEach(k => { const p = V[k], d = nrm(sub(p, cen)), c = [p[0] + d[0] * fs * 1.05, p[1] + d[1] * fs * 1.05]; items.push({ t:"let", at:c, s:o.L[k] }); box(c, fs * 1.1, fs); });
      if(o.angs) Object.keys(o.angs).forEach(k => {
        const p = V[k], others = Object.keys(V).filter(x => x !== k).map(x => V[x]);
        const b = nrm(add(nrm(sub(others[0], p)), nrm(sub(others[1], p)))), short = Math.min(len(sub(others[0], p)), len(sub(others[1], p)));
        const r = Math.min(24, short * .26), t = o.angs[k].t, w = tw(t, fs * .92), dd = Math.max(r + fs * .85, w * .75 + 6);
        const c = dd < short * .62 ? add(p, mul(b, dd)) : add(p, mul(b, -(fs * .9 + w * .3)));
        items.push({ t:"ang", V:p, P1:others[0], P2:others[1], r, at:c, s:t, col:o.angs[k].c ? KC[o.angs[k].c] : COL.muted }); box(c, w, fs);
      });
      return { A, B, C, V, cen, items, bb:bbOf([A, B, C], boxes) };
    };
    const L = fit(W, H, 6, extOf(P0), layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    let h = `<svg class="pcPic pyTri${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A triangle")}">`;
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="${o.fill || "#f8fafc"}" stroke="none"/>`;
    const sideCol = g => {
      if(o.pick){ if(o.right) return g === o.right ? COL.ans : g === o.sel ? COL.bad : COL.soft; if(o.bad && g === o.sel && g === o.bad) return COL.bad; return g === o.sel ? COL.pick : COL.ink; }
      return lab[g] && lab[g].line ? KS[lab[g].line] : COL.ink;
    };
    const sideW = g => o.pick && (g === o.sel || g === o.right) ? 4.6 : lab[g] && lab[g].bold ? 3.6 : 2.6;
    Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]], dash = lab[g] && lab[g].dash ? ' stroke-dasharray="9 6"' : "";
      h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${sideCol(g)}" stroke-width="${sideW(g)}" stroke-linecap="round"${dash}/>`;
    });
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 15); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "lab") h += tx(at[0], at[1], it.s, fs, it.c, { w:it.w });
      else if(it.t === "let") h += tx(at[0], at[1], it.s, fs * 1.02, COL.muted, { it:true });
      else if(it.t === "ang"){
        const Vp = m(it.V), a1 = Math.atan2(m(it.P1)[1] - Vp[1], m(it.P1)[0] - Vp[0]), a2 = Math.atan2(m(it.P2)[1] - Vp[1], m(it.P2)[0] - Vp[0]);
        let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
        const e1 = [Vp[0] + it.r * Math.cos(a1), Vp[1] + it.r * Math.sin(a1)], e2 = [Vp[0] + it.r * Math.cos(a2), Vp[1] + it.r * Math.sin(a2)];
        h += `<path d="M${f1(e1[0])} ${f1(e1[1])} A${f1(it.r)} ${f1(it.r)} 0 0 ${d > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${it.col}" stroke-width="2"/>`;
        h += tx(at[0], at[1], it.s, fs * .92, it.col);
      }
    });
    /* sides to click: a wide invisible line */
    if(o.pick) Object.keys(EDGE).forEach(g => {
      const p = V[EDGE[g][0]], q = V[EDGE[g][1]];
      const lockAttr = o.right ? "" : ` tabindex="0" role="button" aria-label="Side ${o.L ? o.L[EDGE[g][0]] + o.L[EDGE[g][1]] : g}"`;
      h += `<g class="tSide${o.right ? " done" : ""}" data-g="${g}"${lockAttr}><line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="transparent" stroke-width="30" stroke-linecap="round"/></g>`;
    });
    return h + `</svg>`;
  }

  /* ---------------- the squares on the sides ----------------
     o: { P, ra, sq:{ AB:{ t, k:"a"|"b"|"c"|"u" } }, side:{ AB:{ t, c } } (inside the triangle), W, H, fs, aria } */
  function sqs(o){
    const W = o.W || 440, H = o.H || 300, P0 = o.P, fs0 = o.fs || 17, side = o.side || {};
    const SQ0 = {}; Object.keys(EDGE).forEach(g => { if(o.sq[g]) SQ0[g] = sqOut(P0[EDGE[g][0]], P0[EDGE[g][1]], P0[EDGE[g][2]]); });
    const all = Object.values(P0).concat(...Object.values(SQ0));
    const ext = Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[1])) - Math.min(...all.map(p => p[1]));
    const layout = s => {
      const T = p => [p[0] * s, -p[1] * s];
      const V = { A:T(P0.A), B:T(P0.B), C:T(P0.C) }, cen = cenOf([V.A, V.B, V.C]), boxes = [], items = [], sqs = {};
      const box = (c, w, h) => boxes.push([c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]);
      Object.keys(SQ0).forEach(g => {
        const q = SQ0[g].map(T), L0 = len(sub(q[1], q[0])), cq = cenOf(q), t = o.sq[g].t;
        sqs[g] = q;
        if(t == null || t === "") return;
        let fs = Math.min(fs0 * 1.1, L0 * .5), w = tw(t, fs);
        if(w > L0 * .84){ fs = fs * L0 * .84 / w; w = tw(t, fs); }
        if(fs >= 11){ items.push({ t:"sql", at:cq, s:t, fs, k:o.sq[g].k }); return; }
        /* too small to write in: just past the square's outer edge */
        fs = Math.min(fs0, 15); w = tw(t, fs);
        const n = nrm(sub(cq, midp(q[0], q[1]))), om = midp(q[2], q[3]), d = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs / 2 + 5;
        const c = add(om, mul(n, d)); items.push({ t:"sql", at:c, s:t, fs, k:o.sq[g].k, out:true }); box(c, w, fs);
      });
      Object.keys(side).forEach(g => {
        const v = side[g]; if(!v || v.t == null) return;
        const p = V[EDGE[g][0]], q = V[EDGE[g][1]], fs = fs0 * .92, w = tw(v.t, fs);
        /* a side with its square drawn on it: the length goes just inside the square, against the side (inside a thin triangle two lengths would collide) */
        const inSq = !!SQ0[g] && len(sub(p, q)) > w + 10;
        const c = boxBy(p, q, cen, w, fs, inSq ? 5 : 4, inSq ? 1 : -1);
        items.push({ t:"lab", at:c, s:v.t, fs, c:KC[v.c || "k"] });
      });
      return { V, sqs, items, bb:bbOf([V.A, V.B, V.C].concat(...Object.values(sqs)), boxes) };
    };
    const L = fit(W, H, 6, ext, layout);
    const m = p => [p[0] + L.dx, p[1] + L.dy];
    const V = { A:m(L.V.A), B:m(L.V.B), C:m(L.V.C) };
    let h = `<svg class="pcPic pySqs" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || "A right-angled triangle with a square on each side")}">`;
    Object.keys(L.sqs).forEach(g => { const k = o.sq[g].k; h += `<polygon points="${pts(L.sqs[g].map(m))}" fill="${KF[k]}" stroke="${KS[k]}" stroke-width="2"${k === "u" ? ' stroke-dasharray="7 5"' : ""}/>`; });
    h += `<polygon points="${pts([V.A, V.B, V.C])}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if(o.ra){ const k = o.ra, oth = Object.keys(V).filter(x => x !== k); h += raMark(V[k], V[oth[0]], V[oth[1]], 13); }
    L.items.forEach(it => {
      const at = m(it.at);
      if(it.t === "sql") h += tx(at[0], at[1], it.s, it.fs, KC[it.k], { w:800 });
      else h += tx(at[0], at[1], it.s, it.fs, it.c);
    });
    return h + `</svg>`;
  }

  /* ---------------- the tilted square on a grid ----------------
     o: { a, b, t (the tilted square's label), dims, W } — the (a + b) square, its four corner triangles, the tilted square */
  function grid(o){
    const a = o.a, b = o.b, s = a + b, W = o.W || 320, pad = 34, cell = (W - pad * 2) / s, H = W;
    const P = p => [pad + p[0] * cell, H - pad - p[1] * cell];
    let h = `<svg class="pcPic pyGrid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escT(o.aria || `A tilted square on a grid, inside a ${s} by ${s} square`)}">`;
    for(let i = 0; i <= s; i++){
      const x = pad + i * cell, y = pad + i * cell;
      h += `<line x1="${f1(x)}" y1="${pad}" x2="${f1(x)}" y2="${f1(H - pad)}" stroke="${COL.grid}" stroke-width="1"/><line x1="${pad}" y1="${f1(y)}" x2="${f1(W - pad)}" y2="${f1(y)}" stroke="${COL.grid}" stroke-width="1"/>`;
    }
    const corners = [[[0, 0], [b, 0], [0, a]], [[b, 0], [s, 0], [s, b]], [[s, b], [s, s], [a, s]], [[a, s], [0, s], [0, a]]];
    corners.forEach(t => { h += `<polygon points="${pts(t.map(P))}" fill="rgba(100,116,139,.18)" stroke="rgba(100,116,139,.55)" stroke-width="1.2"/>`; });
    const tilt = [[b, 0], [s, b], [a, s], [0, a]].map(P);
    h += `<polygon points="${pts(tilt)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.4"/>`;
    h += `<rect x="${pad}" y="${pad}" width="${f1(s * cell)}" height="${f1(s * cell)}" fill="none" stroke="${COL.line}" stroke-width="2"/>`;
    if(o.t != null){ const c = cenOf(tilt), fs = Math.min(26, cell * 1.6); h += tx(c[0], c[1], o.t, fs, o.t === "?" ? COL.unk : COL.c, { w:800 }); }
    if(o.dims !== false){
      const fs = 15, tk = (x, y, w, hh) => `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + w)}" y2="${f1(y + hh)}" stroke="${COL.muted}" stroke-width="1.4"/>`;
      const yb = H - pad + 6, xl = pad - 6;
      h += tk(pad, yb, 0, 8) + tk(pad + b * cell, yb, 0, 8) + tk(pad + s * cell, yb, 0, 8);
      h += tx(pad + b * cell / 2, yb + 14, String(b), fs, COL.b) + tx(pad + (b + a / 2) * cell, yb + 14, String(a), fs, COL.a);
      h += tk(xl, H - pad, -8, 0) + tk(xl, H - pad - a * cell, -8, 0) + tk(xl, pad, -8, 0);
      h += tx(xl - 14, H - pad - a * cell / 2, String(a), fs, COL.a) + tx(xl - 14, H - pad - (a + b / 2) * cell, String(b), fs, COL.b);
    }
    return h + `</svg>`;
  }

  /* ---------------- the cut-and-move puzzle ----------------
     The tool's perigal(a, b): the square on the longer shorter side cut through its centre into four equal pieces,
     each of which SLIDES (no turning) into a corner of the square on the hypotenuse; the other square fills the middle.
     puzGeo lays it out in px (y down); puzSVG draws it with each piece moved by off[i] (in px). */
  function puzGeo(a, b, W, H){
    W = W || 460; H = H || 340;
    const Pg = ENG.sq.perigal(a, b), T = Pg.T;
    const all = [T.A, T.B, T.C].concat(Pg.sqA, Pg.sqB, Pg.sqC);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]), pad = 10;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - (y1 - y0) * s) / 2 + y1 * s;
    const P = p => [ox + p[0] * s, oy - p[1] * s], V = v => [v[0] * s, -v[1] * s];
    const pieces = Pg.pieces.map(pc => ({ pts:pc.pts.map(P), T:V(pc.T) })).concat([{ pts:Pg.small.pts.map(P), T:V(Pg.small.T), small:true }]);
    return { W, H, s, a, b, big:Pg.big, tri:[T.A, T.B, T.C].map(P), sqA:Pg.sqA.map(P), sqB:Pg.sqB.map(P), sqC:Pg.sqC.map(P), pieces,
      tol:Math.max(14, s * Math.min(a, b) * .22) };
  }
  /* st: { off:[[dx, dy] × 5] (px), placed:[bool × 5], sel }; o: { key (all placed, the answer), labels (the areas), numbers (paper: piece numbers), cut (paper: dashed cut lines) } */
  function puzSVG(G, st, o){
    o = o || {};
    const bigK = G.big, smallK = bigK === "a" ? "b" : "a";
    const pcF = ["rgba(234,88,12,.34)", "rgba(234,88,12,.22)", "rgba(234,88,12,.44)", "rgba(234,88,12,.28)"], pcFA = ["rgba(37,99,235,.34)", "rgba(37,99,235,.22)", "rgba(37,99,235,.44)", "rgba(37,99,235,.28)"];
    const fills = bigK === "b" ? pcF : pcFA;
    let h = `<svg class="pcPic pyPuz${o.paper ? " paper" : ""}" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="${escT(o.aria || "The squares on the sides of a right-angled triangle, cut into pieces")}">`;
    h += `<polygon points="${pts(G.sqC)}" fill="${COL.cF}" stroke="${COL.cS}" stroke-width="2.2" stroke-dasharray="${o.paper ? "none" : "8 5"}"/>`;
    const SA = { a:G.sqA, b:G.sqB };
    ["a", "b"].forEach(k => { h += `<polygon points="${pts(SA[k])}" fill="${o.paper ? KF[k] : "rgba(241,245,249,.7)"}" stroke="${o.cut ? "none" : o.paper ? KS[k] : COL.faint}" stroke-width="${o.paper ? 2 : 1.6}"${o.paper ? "" : ' stroke-dasharray="5 4"'}/>`; });
    h += `<polygon points="${pts(G.tri)}" fill="#fff" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    { const C = G.tri[2]; h += raMark(C, G.tri[0], G.tri[1], 12); }
    if(o.cut){
      /* the two cuts through the centre of the square being cut, drawn for paper */
      /* every edge of the five pieces once (an edge two pieces share would be drawn twice and its dashes would fill in) */
      const seen = new Set(), K = p => `${Math.round(p[0] * 2)},${Math.round(p[1] * 2)}`;
      G.pieces.forEach(pc => pc.pts.forEach((p, j) => {
        const q = pc.pts[(j + 1) % pc.pts.length], k = [K(p), K(q)].sort().join("|");
        if(seen.has(k)) return; seen.add(k);
        h += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${COL.ink}" stroke-width="1.5" stroke-dasharray="6 4" stroke-linecap="round"/>`;
      }));
    }
    G.pieces.forEach((pc, i) => {
      const off = o.key ? pc.T : (st && st.off[i]) || [0, 0], done = o.key || (st && st.placed[i]);
      const fill = pc.small ? KF[smallK].replace(".16", ".34") : fills[i % 4], stroke = pc.small ? KS[smallK] : KS[bigK];
      if(o.paper && !o.key){
        if(o.numbers){ const c = cenOf(pc.pts); h += `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; }
        return;
      }
      const tr = `translate(${f1(off[0])} ${f1(off[1])})`;
      const lab = o.numbers ? (() => { const c = cenOf(pc.pts); return `<text x="${f1(c[0])}" y="${f1(c[1] + 5)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL.ink}">${pc.small ? "5" : i + 1}</text>`; })() : "";
      h += `<g class="pzP${done ? " placed" : ""}${st && st.sel === i ? " sel" : ""}" data-i="${i}" transform="${tr}"${o.key || o.paper ? "" : ` tabindex="0" role="button" aria-label="${pc.small ? "The small square" : "Piece " + (i + 1)}${done ? ", in place" : ""}"`}>`
        + `<polygon points="${pts(pc.pts)}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>${lab}</g>`;
    });
    if(o.labels && !o.key){
      const L = o.labels, fsl = 16;
      [["a", G.sqA], ["b", G.sqB], ["c", G.sqC]].forEach(([k, q]) => { if(L[k] == null) return; const c = cenOf(q); h += `<text x="${f1(c[0])}" y="${f1(c[1] + fsl * .34)}" text-anchor="middle" font-size="${fsl}" font-weight="800" fill="${KC[k === "c" && L.cU ? "u" : k]}" class="pzL" paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round">${escT(L[k])}</text>`; });
    }
    return h + `</svg>`;
  }
  return { tri, sqs, grid, puzGeo, puzSVG, rt, bySides, orientP, COL, KC, tw };
})();

const SQ = ENG.sq;
const { makeQ, derive, okQ, CTX4, CTXI, CTX5, triads, PRIM, hypOf, triPts, orient, perigal, rootOf, between, calcShow, numKeys, vs, fx, sqv, rx, r1, r2,
  isInt, gcd, dec1, inR, prob6Text, keysHTML, keysText, ORIG, qSig } = SQ;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x in italics, a square, a square root drawn with a bar */
const XV = `<i class="mv cUnk">x</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const SQH = (v, cls) => `<span class="${cls || ""}">${v}²</span>`;
const RT = n => `<span class="rt"><span class="rtS">√</span><span class="rtN">${n}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
/* the side colours of the tool: a blue, b orange, c purple */
const CA = s => `<span class="cA">${s}</span>`, CB = s => `<span class="cB">${s}</span>`, CC = s => `<span class="cC">${s}</span>`;
const ULAB = (v, u) => `${vs(v)}${u ? " " + u : ""}`;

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
  const unit = (s.match(/(?:cm²|m²|mm²|km²|cm|mm|km|m|units?|squares?|°)$/i) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/√|sqrt|root/i.test(s)) return { err:"surd" };
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
/* an exact square root as typed: √41, sqrt(41), sqrt 41, root 41, 2√10, 2 sqrt(10), or a plain number.
   Returns { x (its value), n (the number under the root, after any whole number in front is squared in), k, m, plain } */
function readSurd(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^[x=]+=?/i, "").replace(/^≈/, "").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/(?:cm|mm|km|m|units?)$/, "");
  s = s.replace(/squareroot|sqrt|root|rt/g, "√").replace(/×|\*/g, "");
  let m = s.match(/^(\d+(?:\.\d+)?)?√\(?(\d+(?:\.\d+)?)\)?$/);
  if(m){ const k = m[1] == null ? 1 : parseFloat(m[1]), r = parseFloat(m[2]); return { x:k * Math.sqrt(r), n:k * k * r, k, m:r, plain:false }; }
  const r = readNum(raw);
  if(r.err) return { err:r.err === "surd" ? "num" : r.err };
  return { x:r.x, n:r.x * r.x, plain:true, dpW:r.dpW };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes.", surd:"Give a decimal here: the calculator's √ key works it out." };

/* =====================================================================
   QUESTIONS — the triangles come from the teaching tool's own makeQ and
   derive (the same contexts, numbers and calculator keys), so the answer
   and the model agree. An item: { cat, eng ("sq" or null), mq (the tool's
   question, or null), R (the tool's derive of it), stop (the step the
   model stops at before checking), start (the step it opens on), set (the
   tool's settings for the model), maskV (values hidden until the question
   is checked), hideNums (numbers hidden in the step words), q (the
   question), pic (a picture on the card), lines (the answer line, with
   @F0@ boxes), steps:[one], puz (the cut-and-move puzzle, done first) }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "sq" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vs(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", puz:o.puz || null, key:o.key || "" };
}
/* the slips and nudges that would equal the answer at the places asked aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, exact (the exact value, √n, for a nudge) } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int, rootN:o.rootN == null ? null : o.rootN };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* an exact square root: o.n (the number under the root); √n, k√m with k²m = n, or sqrt(n) are all right */
function SURD(o){
  const f = { t:"surd", base:0, ans:Math.sqrt(o.n), n:o.n, dp:null, slips:(o.slips || []).filter(x => isFinite(x.x) && Math.abs(x.x - Math.sqrt(o.n)) > 1e-6), nudges:[] };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why, surd:true }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const dpOf = i => o.dp == null ? null : (Array.isArray(o.dp) ? o.dp[i] : o.dp);
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:dpOf(i), tol:null,
    slips:keepOff((o.slips || [])[i], a, dpOf(i)), nudges:keepOff((o.nudges || [])[i], a, dpOf(i)), int:!!o.int }));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
  it.plines = lines;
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
/* click one side: o.ans = the side (AB, BC or CA); o.tri = the picture's options */
function PICK(o){
  return itemOf(o, [], stepOf(o.cat, "pick", { tri:o.tri, ans:o.ans, why:o.why }));
}
/* the cut-and-move puzzle goes first: drag the pieces into the square on the hypotenuse */
function withPuz(it, a, b){
  it.puz = { a, b, off:[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]], placed:[false, false, false, false, false], done:false, helped:false, sel:null };
  return it;
}

/* ---------- the tool's questions, made to order ---------- */
/* the tool's settings for the model: no class votes, predictions or estimates (they need the class) */
const sqSet = (tab, o) => Object.assign({ tab, fam:"triad", side:"mix", ans:"mix", prob:"2d", num:"mix", ctx:"no", ex:"dec", dp:1, turn:false, noRight:false, pred:false, est:false, mis:false, two:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
const trunc = (x, dp) => { const f = Math.pow(10, dp); return Math.floor(x * f + 1e-9) / f; };
const allInt = a => a.every(v => v == null || isInt(v));
/* a side to find (tab 4). o: { side:"hyp"|"short"|"mix", num:"triad"|"whole"|"dec", ctx:"no"|"ctx", turn, dp, exact (n whole, not a square), max, test(q, R) } */
function gen4(o){
  o = o || {};
  const num = o.num || "triad";
  const set = sqSet(4, { side:o.side || "mix", num:num === "triad" ? "triad" : num, ctx:o.ctx || "no", turn:!!o.turn, dp:o.dp || 1, ex:o.exact ? "both" : "dec" });
  for(let t = 0; t < 400; t++){
    const q = makeQ(4, set);
    if(!q || !okQ(q).ok) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    if(o.side && o.side !== "mix" && (q.want === "hyp") !== (o.side === "hyp")) continue;
    if(o.ctx === "no" && !o.turn && q.ori && (q.ori.r || q.ori.m)) q.ori = ORIG;
    const R = derive(q), sides = [R.T.h, R.T.v, R.T.c];
    if(num === "triad" && !(R.ex != null && (q.ctx ? true : allInt(sides)))) continue;
    if(num === "whole" && !(allInt([q.h, q.v, q.c, q.kv]) && R.ex == null)) continue;
    if(num === "dec" && (R.ex != null || allInt([q.h, q.v, q.c, q.kv]))) continue;
    if(o.exact && !(R.wholeN && R.ex == null)) continue;
    if(o.max && Math.max(...sides) > o.max) continue;
    if(o.min && Math.min(R.T.h, R.T.v) < o.min) continue;
    if(R.ex == null && edgy(R.x, set.dp)) continue;
    if(R.ex == null && edgy(R.x, 1)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* the triangle of a tab-4 question, as the tool's model draws it: C the right angle, CA along (h), CB up (v) */
const pts4 = R => { const P = { C:[0, 0], A:[-R.T.h, 0], B:[0, R.T.v] }; Object.keys(P).forEach(k => { P[k] = orient(P[k], R.ori); }); return P; };
const EDGE4 = { h:"CA", v:"BC", c:"AB" };
/* its picture: the two sides we know and x */
function pic4(R, o){
  o = o || {};
  const labs = {};
  ["h", "v", "c"].forEach(r => { labs[EDGE4[r]] = r === R.unk ? { t:"x", c:"u" } : R.known.includes(r) ? { t:ULAB(R.T[r], R.u) } : null; });
  return PY.tri(Object.assign({ P:pts4(R), ra:"C", labs, aria:"A right-angled triangle with two sides given and the side x to find" }, o));
}
/* the usual slips when finding a side */
function sideSlips(R){
  const T = R.T, slips = [];
  if(R.unk === "c"){
    const p = T.h, q = T.v;
    slips.push({ x:p + q, msg:`You added the two sides. Pythagoras adds their <b>squares</b>: ${XV}² = ${vs(p)}² + ${vs(q)}², then take the square root.` });
    slips.push({ x:Math.sqrt(Math.abs(sqv(p) - sqv(q))), msg:`You took one square away from the other. ${XV} is the hypotenuse (opposite the right angle), the longest side: <b>add</b> the squares.` });
    slips.push({ x:R.n, msg:`That's ${XV}², the area of the square on ${XV}. Now undo the square: ${XV} = √${vs(R.n)}.` });
    slips.push({ x:Math.sqrt(2 * p + 2 * q), msg:`${vs(p)}² means ${vs(p)} × ${vs(p)}, not ${vs(p)} × 2.` });
  } else {
    const c = T.c, k = T[R.known[1]];
    slips.push({ x:Math.sqrt(sqv(c) + sqv(k)), msg:`You added the squares, and got a side longer than the hypotenuse (${vs(c)}). ${XV} is a shorter side: <b>take</b> one square away: ${XV}² = ${vs(c)}² − ${vs(k)}².` });
    slips.push({ x:c - k, msg:`You took the sides away. Pythagoras works with their <b>squares</b>: ${XV}² = ${vs(c)}² − ${vs(k)}², then take the square root.` });
    slips.push({ x:R.n, msg:`That's ${XV}², the area of the square on ${XV}. Now undo the square: ${XV} = √${vs(R.n)}.` });
    slips.push({ x:Math.sqrt(Math.max(0, 2 * c - 2 * k)), msg:`${vs(c)}² means ${vs(c)} × ${vs(c)}, not ${vs(c)} × 2.` });
  }
  return slips;
}
const cutMsg = (x, dp) => ({ x:trunc(x, dp), msg:`Round, don't just cut the digits off: ${fx(x, dp + 2)}… rounds to ${fx(x, dp)}.` });
/* the working, in words */
function sideWhy(R, dp){
  const T = R.T, u = R.u ? " " + R.u : "", n = vs(R.n);
  const xs = R.ex != null ? `${XV} = √${n} = ${vs(R.ex)}${u}` : `${XV} = √${n} ≈ ${fx(R.x, dp)}${u}`;
  if(R.unk === "c") return `${XV} is the hypotenuse (opposite the right angle), so add the squares: ${XV}² = ${vs(T.h)}² + ${vs(T.v)}² = ${vs(sqv(T.h))} + ${vs(sqv(T.v))} = ${n}, and ${xs}.`;
  const k = T[R.known[1]];
  return `The hypotenuse is ${vs(T.c)} (opposite the right angle), so ${XV} is a shorter side: take a square away. ${XV}² = ${vs(T.c)}² − ${vs(k)}² = ${vs(sqv(T.c))} − ${vs(sqv(k))} = ${n}, and ${xs}.`;
}
const dpWords = dp => dp === 1 ? "to 1 decimal place" : dp === 2 ? "to 2 decimal places" : "to the nearest whole number";
/* the model for a side: the tool's tab 4 for THIS triangle */
const triKey = R => "t:" + [R.T.h, R.T.v, R.T.c].map(v => Math.round(v * 1000) / 1000).sort((a, b) => a - b).join(",");
const model4 = (g4, stop, o) => Object.assign({ key:triKey(g4.R), mq:g4.q, R:g4.R, set:g4.set, stop:stop || "squares", maskV:["x", "cres"], hideNums:[g4.R.ex, g4.R.ex == null ? fx(g4.R.x, g4.set.dp) : null, g4.R.cres],
  view:g4.R.ctx ? "The triangle in the picture, then Pythagoras" : "Find a side" }, o || {});

/* ---------- other triangles for the hypotenuse, the squares and the converse ---------- */
const SMALLT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]];
const NONSTD = [{ r:90, m:false }, { r:180, m:false }, { r:270, m:false }, { r:0, m:true }, { r:90, m:true }, { r:180, m:true }, { r:270, m:true }];
const oriFor = level => level === "sweet" ? pick([ORIG, { r:0, m:true }]) : pick(NONSTD.concat([{ r:rnd(15, 40), m:false }, { r:rnd(200, 240), m:true }, { r:rnd(110, 150), m:false }]));
const LETTERS = ["PQR", "ABC", "XYZ", "KLM", "DEF", "STU", "LMN"];
/* corners named by a word triple: { A, B, C } */
const lettersOf = () => { const L = pick(LETTERS).split(""), sh = shuffle([0, 1, 2]); return { A:L[sh[0]], B:L[sh[1]], C:L[sh[2]] }; };
const sideNm = (L, g) => L[g[0]] + L[g[1]];
/* the model for "which side is the hypotenuse": the tool's tab 1 on ANOTHER triangle (a worked example) */
function hypModel(avoid){
  const t = pick(SMALLT.filter(s => !avoid || s[2] / s[0] !== avoid[2] / avoid[0]));
  const mq = { tab:1, a:t[0], b:t[1], u:"cm" };
  return { mq, R:derive(mq), set:sqSet(1), stop:"last", view:"The hypotenuse (another triangle)" };
}
/* the model for the squares: the tool's tab 2 on THIS triangle (whole-number sides a, b) */
function sqModel(a, b, mask, stop){
  const mq = { tab:2, a, b };
  return { mq, R:derive(mq), set:sqSet(2), stop:stop || "count", maskV:mask || ["c", "c2"], view:"Squares on the sides" };
}
/* the model for the theorem itself: the tool's tab 3 (cut and move) */
function cutModel(a, b, stop, other){
  const mq = { tab:3, a, b };
  return { mq, R:derive(mq), set:sqSet(3), stop:stop || "last", maskV:["c2"], view:other ? "Cut and move (another triangle)" : "Cut and move" };
}
/* the model for is it right-angled: the tool's tab 5 */
function convModel(s, stop){
  const mq = { tab:5, s:s.slice(), ctx:null, u:"cm" };
  return { mq, R:derive(mq), set:sqSet(5), stop:stop || "long", maskV:["g"], view:"Is it right-angled?" };
}
/* =====================================================================
   THE HYPOTENUSE AND THE THEOREM — "identify and define Pythagoras'
   theorem": the hypotenuse is opposite the right angle and the longest
   side; the squares on the sides; the theorem in symbols (for any
   letters) and in words. The models: the tool's tab 1 on another
   triangle, tab 2 (the squares, counted) and tab 3 (cut and move) on
   this one. At Sweet and Mild the proof is a puzzle on the card.
   ===================================================================== */
const HYPWHY = `The <b class="cC">hypotenuse</b> is the side opposite the right angle (it doesn't touch the little square). It is always the longest side.`;
/* the triangle of a squares question: a (blue) up, b (orange) along, as the tool's tab 2 draws it */
const tri2 = (a, b, ori) => PY.rt(b, a, ori);
/* ---------- click the hypotenuse, or name it ---------- */
function hHyp(level){
  const t = pick(level === "sweet" ? SMALLT.slice(0, 4) : SMALLT), sw = Math.random() < .5, a = sw ? t[1] : t[0], b = sw ? t[0] : t[1];
  if(level === "sweet" || level === "mild"){
    const ori = oriFor(level), P = tri2(a, b, ori);
    const labs = level === "sweet" ? { AB:{ t:t[2] + " cm" }, BC:{ t:a + " cm" }, CA:{ t:b + " cm" } } : {};
    const tri = { P, ra:"C", labs, aria:"A right-angled triangle: click a side" };
    return PICK(Object.assign({ cat:"py-hyp", q:level === "sweet" ? "Click the hypotenuse." : "The triangle is turned round. Click the hypotenuse.", tri, ans:"AB", why:() => HYPWHY }, hypModel(t)));
  }
  if(level === "medium"){
    const L = lettersOf(), P = tri2(a, b, oriFor("mild"));
    const opts = [sideNm(L, "AB"), sideNm(L, "BC"), sideNm(L, "CA"), "It has no hypotenuse"];
    return MC(Object.assign({ cat:"py-hyp", q:`Which side of triangle ${L.A}${L.B}${L.C} is the hypotenuse?`, pic:PY.tri({ P, ra:"C", L, aria:`Triangle ${L.A}${L.B}${L.C} with a right angle at ${L.C}` }),
      opts, row:true, keep:false, why:() => `The right angle is at ${L.C}. The hypotenuse is the side opposite it, the side that doesn't touch ${L.C}: <b>${opts[0]}</b>.` }, hypModel(t)));
  }
  /* Spicy: words only */
  const L = pick(LETTERS).split(""), [X, Y, Z] = L, kind = pick(["right", "angles", "none"]);
  const nm = (p, q) => [p, q].sort().join("");
  if(kind === "right"){
    const r = pick([X, Y, Z]), o2 = L.filter(c => c !== r);
    const opts = [nm(o2[0], o2[1]), nm(r, o2[0]), nm(r, o2[1]), "It has no hypotenuse"];
    return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${r} = 90°. Which side is the hypotenuse?`, opts, row:true,
      why:() => `The hypotenuse is opposite the right angle at ${r}: the side that doesn't touch ${r}, which is <b>${opts[0]}</b>.` });
  }
  if(kind === "angles"){
    const p = rnd(22, 68), q = 90 - p;
    const opts = [nm(X, Y), nm(Y, Z), nm(X, Z), "It has no hypotenuse"];
    return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${X} = ${p}° and ∠${Y} = ${q}°. Which side is the hypotenuse?`, opts, row:true,
      why:() => `The angles add to 180°, so ∠${Z} = 180° − ${p}° − ${q}° = 90°. The hypotenuse is opposite ∠${Z}: <b>${opts[0]}</b>.` });
  }
  let p, q; do { p = rnd(35, 75); q = rnd(35, 75); } while(p + q === 90 || 180 - p - q < 20 || 180 - p - q === 90);
  const opts = ["It has no hypotenuse", nm(X, Y), nm(Y, Z), nm(X, Z)];
  return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${X} = ${p}° and ∠${Y} = ${q}°. Which side is the hypotenuse?`, opts, row:true,
    why:() => `∠${Z} = 180° − ${p}° − ${q}° = ${180 - p - q}°. No angle is 90°, so the triangle isn't right-angled and has <b>no hypotenuse</b>.` });
}
/* ---------- the longest side ---------- */
function hLong(level){
  if(level === "sweet") return MC(Object.assign({ cat:"py-long", q:"Which side of a right-angled triangle is always the longest?",
    opts:["The hypotenuse, opposite the right angle", "The side along the bottom", "A side that touches the right angle", "The side that goes straight up"], two:true, why:() => HYPWHY }, hypModel()));
  if(level === "mild") return MC(Object.assign({ cat:"py-long", q:"Why is the hypotenuse always the longest side of a right-angled triangle?",
    opts:["It is opposite the biggest angle, the right angle", "It is always the sloping side", "It touches the right angle", "It is always at the bottom"], two:true,
    why:() => "The angles of a triangle add to 180°. The right angle takes 90°, so each other angle is less than 90°. The biggest angle faces the longest side, so the side facing the right angle (the hypotenuse) is the longest." }, hypModel()));
  if(level === "medium"){
    const t = pick(SMALLT.slice(1)), s = shuffle(t.slice()), u = pick(["cm", "m", "mm"]);
    return MC(Object.assign({ cat:"py-long", q:`A right-angled triangle has sides of ${s.map(v => v + " " + u).join(", ").replace(/, ([^,]*)$/, " and $1")}. Which side is the hypotenuse?`,
      opts:[`${t[2]} ${u}`, `${t[0]} ${u}`, `${t[1]} ${u}`, "You can't tell without a picture"], row:true, keep:false,
      why:() => `The hypotenuse is the longest side: <b>${t[2]} ${u}</b>. (It's opposite the right angle.)` }, hypModel(t)));
  }
  const k = pick([8, 10, 12, 15]);
  return MC({ cat:"py-long", q:`The hypotenuse of a right-angled triangle is ${XV} cm long, and another side is ${k} cm. Which must be true?`,
    opts:[`${XV} &gt; ${k}`, `${XV} &lt; ${k}`, `${XV} = ${k}`, `${XV} could be more or less than ${k}`], row:true,
    why:() => `The hypotenuse is the longest side, so it's longer than any other side: ${XV} &gt; ${k}. (Its square is ${k}² plus another square, so it is more than ${k}².)` });
}
/* ---------- the squares on the sides: areas ---------- */
const SQT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
function hSq(level){
  /* at Medium the side lengths are written beside the sides: no needle-thin triangles (7, 24, 25), or the numbers have no room */
  const t = pick(level === "sweet" ? SQT.slice(0, 4) : level === "medium" ? SQT.filter(u => u[0] / u[1] >= .35) : SQT), sw = Math.random() < .5;
  let a = sw ? t[1] : t[0], b = sw ? t[0] : t[1], c = t[2];
  const ori = level === "sweet" ? ORIG : oriFor("mild");
  /* which square is unknown: the hypotenuse's at Sweet, either at Mild and above */
  const unk = level === "sweet" ? "c" : pick(["c", "c", "a", "b"]);
  if(level === "medium" && Math.random() < .5){
    /* whole sides that aren't a triad: the hypotenuse's square is still a whole number */
    do { a = rnd(3, 9); b = rnd(3, 11); } while(a === b || rootOf(a * a + b * b) != null || Math.min(a, b) / Math.max(a, b) < .35);
    c = Math.sqrt(a * a + b * b);
  }
  const A2 = a * a, B2 = b * b, C2 = rx(a * a + b * b), area = { a:A2, b:B2, c:C2 }[unk];
  const K = { a:"BC", b:"CA", c:"AB" };
  const slipsArea = unk === "c" ? [{ x:Math.abs(A2 - B2), msg:"You took one square from the other. The square on the hypotenuse is the biggest of the three: it's the other two <b>added</b>." }]
    : [{ x:C2 + (unk === "a" ? B2 : A2), msg:"You added. The square on the hypotenuse is the biggest: the square you want is the hypotenuse's square <b>take away</b> the other one." }];
  const why = () => unk === "c" ? `The two smaller squares together make the square on the hypotenuse: ${A2} + ${B2} = <b>${vs(C2)}</b>.`
    : `The square on the hypotenuse is the other two added together, so the missing square is ${vs(C2)} − ${unk === "a" ? B2 : A2} = <b>${area}</b>.`;
  const mdl = sqModel(a, b, unk === "c" ? ["c", "c2"] : [unk, unk + "2"], unk === "c" ? "count" : "squares");
  mdl.hideNums = [area, unk === "c" ? (isInt(c) ? c : null) : (unk === "a" ? a : b)]; mdl.key = "sq:" + [a, b].sort((x, y) => x - y).join(",");
  if(level === "sweet" || level === "mild"){
    const sq = { BC:{ t:unk === "a" ? "?" : String(A2), k:unk === "a" ? "u" : "a" }, CA:{ t:unk === "b" ? "?" : String(B2), k:unk === "b" ? "u" : "b" }, AB:{ t:unk === "c" ? "?" : vs(C2), k:unk === "c" ? "u" : "c" } };
    const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, aria:"A right-angled triangle with a square on each side and two of the areas written in them" });
    return ONE(Object.assign({ cat:"py-sq", q:`A square is drawn on each side of a right-angled triangle. Two of the areas are shown, in square units. What is the area of the square marked with a ?`,
      pic, ans:area, int:true, slips:slipsArea, pre:"Area =", post:"square units", why }, mdl));
  }
  if(level === "medium"){
    /* the sides are given: square them first */
    const side = { BC:unk === "a" ? null : { t:vs(a), c:"a" }, CA:unk === "b" ? null : { t:vs(b), c:"b" }, AB:unk === "c" ? null : { t:vs(c), c:"c" } };
    const sq = { BC:{ t:unk === "a" ? "?" : "", k:unk === "a" ? "u" : "a" }, CA:{ t:unk === "b" ? "?" : "", k:unk === "b" ? "u" : "b" }, AB:{ t:unk === "c" ? "?" : "", k:unk === "c" ? "u" : "c" } };
    if(unk !== "c" && !isInt(c)) return hSq(level);
    const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, side, aria:"A right-angled triangle with a square on each side; two side lengths are given" });
    const sl = slipsArea.concat(unk === "c" ? [{ x:(a + b) * (a + b), msg:`Square each side first, then add: ${a}² + ${b}², not (${a} + ${b})².` }, { x:2 * a + 2 * b, msg:`${a}² means ${a} × ${a}, not ${a} × 2.` }] : [{ x:(c - (unk === "a" ? b : a)) ** 2, msg:"Square each side first, then take away." }]);
    return ONE(Object.assign({ cat:"py-sq", q:`The side lengths are in cm. What is the area of the square marked with a ?`, pic, ans:area, int:true, slips:sl, pre:"Area =", post:"cm²",
      why:() => `Square each side: ${unk !== "a" ? `${a}² = ${A2}` : ""}${unk === "c" ? ", " : ""}${unk !== "b" ? `${b}² = ${B2}` : ""}${unk !== "c" ? `, ${vs(c)}² = ${vs(C2)}` : ""}. ` + why() }, mdl));
  }
  /* Spicy: the areas are given; how long is a side? */
  const sq = { BC:{ t:unk === "a" ? "" : String(A2), k:"a" }, CA:{ t:unk === "b" ? "" : String(B2), k:"b" }, AB:{ t:unk === "c" ? "" : vs(C2), k:"c" } };
  const side = { BC:unk === "a" ? { t:"x", c:"u" } : null, CA:unk === "b" ? { t:"x", c:"u" } : null, AB:unk === "c" ? { t:"x", c:"u" } : null };
  const len = { a, b, c }[unk];
  if(!isInt(len)) return hSq(level);
  const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, side, aria:"A right-angled triangle with a square on each side; two areas are given and a side x is marked" });
  return ONE({ cat:"py-sq", q:`Two of the squares' areas are shown, in cm². How long is the side marked ${XV}?`, pic, ans:len, int:true, pre:`${XV} =`, post:"cm",
    slips:[{ x:area, msg:`That's the area of the square on ${XV}. Its side is the square root: ${XV} = √${area}.` }, { x:Math.sqrt(unk === "c" ? Math.abs(A2 - B2) : C2 + (unk === "a" ? B2 : A2)), msg:unk === "c" ? "Add the two smaller squares: the hypotenuse's square is the biggest." : "Take the square away from the hypotenuse's square, don't add." }],
    why:() => why() + ` Its side is the square root: ${XV} = √${area} = <b>${len}</b> cm.` });
}
/* ---------- the tilted square on a grid ---------- */
function hGrid(level){
  /* Sweet: every corner triangle a whole number (a × b even) */
  const pairs = level === "sweet" ? [[1, 2], [2, 1], [2, 3], [3, 2], [1, 4], [4, 1]] : level === "mild" ? [[1, 4], [4, 1], [2, 4], [3, 4], [4, 3], [2, 5]] : [[3, 5], [5, 3], [4, 5], [2, 6], [5, 4], [3, 6], [1, 6]];
  const [a, b] = pick(pairs), s = a + b, C2 = a * a + b * b, tri = a * b / 2;
  const pic = PY.grid({ a, b, t:"?", aria:`A tilted square on a grid inside a ${s} by ${s} square` });
  const why = () => `The big square is ${s} × ${s} = ${s * s}. Each corner triangle is half of a ${a} by ${b} rectangle: ½ × ${a} × ${b} = ${vs(tri)}. So the tilted square is ${s * s} − 4 × ${vs(tri)} = <b>${C2}</b>. (And ${a}² + ${b}² = ${a * a} + ${b * b} = ${C2}: it's the square on the hypotenuse of each corner triangle.)`;
  const mdl = sqModel(a, b, ["c", "c2"], "count"); mdl.hideNums = [C2, rootOf(C2)]; mdl.key = "g:" + [a, b].sort().join(",");
  const slips = [{ x:s * s - tri, msg:"There are <b>four</b> corner triangles to take away, not one." }, { x:s * s - 4 * a * b, msg:`Each corner triangle is <b>half</b> of a ${a} by ${b} rectangle: ½ × ${a} × ${b}.` }, { x:s * s, msg:"That's the big square. Take the four corner triangles away." }];
  if(level === "sweet" || level === "mild")
    return MULTI(Object.assign({ cat:"py-grid", q:`A square is drawn tilted on a grid of unit squares, inside a ${s} by ${s} square. Find its area: the big square, take away the four corner triangles.`, pic,
      ans:[s * s, tri, C2], labs:["The big square:", "Each corner triangle:", "The tilted square:"], units:["square units", "square units", "square units"],
      slips:[[{ x:2 * s, msg:`The big square is ${s} rows of ${s}: ${s} × ${s}.` }], [{ x:a * b, msg:"A triangle is half of the rectangle around it." }], slips], why }, mdl));
  return ONE(Object.assign({ cat:"py-grid", q:`A square is drawn tilted on a grid of unit squares. What is its area?`, pic, ans:C2, int:true, slips, pre:"Area =", post:"square units", why }, mdl));
}
/* ---------- cut and move: the puzzle (Sweet and Mild) ---------- */
const PUZT = [[3, 4], [4, 3], [2, 5], [5, 2], [3, 6], [6, 3], [4, 7], [2, 3], [3, 5], [4, 6], [5, 7]];
function hPuz(level, kind){
  const [a, b] = pick(PUZT), A2 = a * a, B2 = b * b;
  kind = kind || (Math.random() < .6 ? "num" : "mc");
  const mdl = cutModel(a, b, "apart"); mdl.hideNums = [A2 + B2];
  const qPuz = `Drag the pieces into the purple square, the square on the hypotenuse. Each piece slides without turning.`;
  let it;
  if(kind === "num") it = ONE(Object.assign({ cat:"py-puz", q:`The pieces fill the square on the hypotenuse exactly. The two smaller squares have areas ${A2} and ${B2}. What is the area of the square on the hypotenuse?`,
    ans:A2 + B2, int:true, pre:"Area =", post:"square units", slips:[{ x:Math.abs(A2 - B2), msg:"The pieces of BOTH smaller squares fill it: add the two areas." }, { x:a + b, msg:"Add the areas of the two squares, not the sides." }],
    why:() => `The pieces of the two smaller squares fill the square on the hypotenuse with no gaps and no overlaps, so its area is ${A2} + ${B2} = <b>${A2 + B2}</b>.` }, mdl));
  else it = MC(Object.assign({ cat:"py-puz", q:`The pieces fill the square on the hypotenuse exactly, with no gaps and no overlaps. What does that show?`,
    opts:["The two smaller squares together make the square on the hypotenuse", "The square on the hypotenuse is bigger than the other two together", "The hypotenuse is as long as the other two sides together", "The three squares have the same area"], two:true,
    why:() => "The pieces of the two smaller squares fill the square on the hypotenuse exactly, so its area is the other two areas added: c² = a² + b². That is Pythagoras' theorem." }, mdl));
  it.qPuz = qPuz; it.puzLabels = { a:String(A2), b:String(B2), c:"?", cU:true };
  return withPuz(it, a, b);
}
/* ---------- the theorem in symbols ---------- */
const VARS = [["a", "b", "c"], ["p", "q", "r"], ["x", "y", "z"], ["d", "e", "f"], ["m", "n", "k"], ["s", "t", "u"]];
function hRule(level){
  const t = pick(SMALLT), a = t[0], b = t[1];
  const other = { mq:{ tab:2, a:3, b:4 }, R:derive({ tab:2, a:3, b:4 }), set:sqSet(2), stop:"last", view:"Squares on the sides (another triangle)" };
  if(level === "sweet" || level === "mild"){
    const vs3 = level === "sweet" ? ["a", "b", "c"] : shuffle(pick(VARS.slice(1)));
    const [la, lb, lc] = vs3, P = tri2(a, b, level === "sweet" ? ORIG : oriFor("mild"));
    const labs = { BC:{ t:la, c:"a" }, CA:{ t:lb, c:"b" }, AB:{ t:lc, c:"c" } };
    const I = l => LT(l);
    const opts = [`${I(lc)}² = ${I(la)}² + ${I(lb)}²`, `${I(la)}² = ${I(lb)}² + ${I(lc)}²`, `${I(lc)} = ${I(la)} + ${I(lb)}`, `${I(lc)}² = ${I(la)}² − ${I(lb)}²`].map(M);
    return MC(Object.assign({ cat:"py-rule", q:"Which equation is Pythagoras' theorem for this triangle?", pic:PY.tri({ P, ra:"C", labs, aria:"A right-angled triangle with its sides named by letters" }), opts, two:true,
      why:() => `${I(lc)} is the hypotenuse (opposite the right angle), so its square is the other two squares added: ${M(`${I(lc)}² = ${I(la)}² + ${I(lb)}²`)}.` }, other));
  }
  const L = lettersOf();
  const H = sideNm(L, "AB"), S1 = sideNm(L, "BC"), S2 = sideNm(L, "CA");
  if(level === "medium"){
    const P = tri2(a, b, oriFor("mild"));
    const opts = [`${H}² = ${S1}² + ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${S2}² = ${S1}² + ${H}²`, `${H} = ${S1} + ${S2}`].map(M);
    return MC(Object.assign({ cat:"py-rule", q:`Which equation is true for triangle ${L.A}${L.B}${L.C}?`, pic:PY.tri({ P, ra:"C", L, aria:`Triangle ${L.A}${L.B}${L.C} with a right angle at ${L.C}` }), opts, two:true,
      why:() => `The right angle is at ${L.C}, so the hypotenuse is ${H}, the side opposite it: ${M(`${H}² = ${S1}² + ${S2}²`)}.` }, other));
  }
  /* Spicy: words only, and the true one may be the theorem rearranged */
  const re = Math.random() < .6;
  const opts = (re ? [`${S1}² = ${H}² − ${S2}²`, `${H}² = ${S1}² − ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${H} = ${S1} + ${S2}`] : [`${H}² = ${S1}² + ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${H}² = ${S1}² − ${S2}²`, `${S2} = ${H} − ${S1}`]).map(M);
  return MC({ cat:"py-rule", q:`In triangle ${L.A}${L.B}${L.C}, ∠${L.C} = 90°. Which equation is true?`, opts, two:true,
    why:() => `The hypotenuse is ${H}, opposite the right angle at ${L.C}, so ${M(`${H}² = ${S1}² + ${S2}²`)}.` + (re ? ` Take ${S2}² from both sides: ${M(`${S1}² = ${H}² − ${S2}²`)}.` : "") });
}
/* ---------- the theorem in words ---------- */
function hWords(level){
  const other = cutModel(3, 4, "last", true);
  if(level === "sweet") return MC(Object.assign({ cat:"py-words", q:"Pythagoras' theorem: in a right-angled triangle, the square on the ______ equals the sum of the squares on the other two sides. Which word goes in the gap?",
    opts:["hypotenuse", "shortest side", "side at the bottom", "side next to the right angle"], two:true, why:() => "The square on the <b>hypotenuse</b> (the longest side, opposite the right angle) equals the sum of the squares on the other two sides." }, other));
  if(level === "mild") return MC(Object.assign({ cat:"py-words", q:"Which sentence is Pythagoras' theorem?",
    opts:["In a right-angled triangle, the square on the hypotenuse equals the sum of the squares on the other two sides.", "In a right-angled triangle, the hypotenuse equals the sum of the other two sides.",
      "In a right-angled triangle, the square on the hypotenuse equals the difference of the squares on the other two sides.", "In any triangle, the square on the longest side equals the sum of the squares on the other two sides."], two:false,
    why:() => "It is about the <b>squares</b> on the sides, it only works for a <b>right-angled</b> triangle, and the hypotenuse's square is the other two <b>added</b>." }, other));
  return MC(Object.assign({ cat:"py-words", q:"Which of these is true for every right-angled triangle?",
    opts:["The square on the longest side has the same area as the other two squares together", "The longest side is as long as the other two sides together", "The two shorter sides are the same length", "The square on the hypotenuse is twice the square on a shorter side"], two:false,
    why:() => "The longest side is the hypotenuse; the square on it has the same area as the two smaller squares together. That's Pythagoras' theorem in words." }, other));
}
/* ---------- spot the mistake ---------- */
function hMis(level){
  const n = pick(NAMESP), other = cutModel(3, 4, "last", true);
  const kinds = level === "sweet" || level === "mild" ? ["add", "hyp", "sq", "root"] : ["add", "hyp", "sq", "root", "nora"];
  const k = pick(kinds), t = pick(SMALLT.slice(0, 5)), [a, b, c] = t;
  if(k === "add") return MC(Object.assign({ cat:"py-tmis", q:`${n} says: “The two shorter sides are ${a} cm and ${b} cm, so the hypotenuse is ${a} + ${b} = ${a + b} cm.” What went wrong?`,
    opts:[`${n} added the sides. Add their squares: ${a}² + ${b}² = ${c * c}, so the hypotenuse is √${c * c} = ${c} cm.`, `${n} should have taken ${a} from ${b}.`, `Nothing: the hypotenuse is ${a + b} cm.`, `${n} should have multiplied: ${a} × ${b}.`], two:false,
    why:() => `Pythagoras adds the <b>squares</b> of the sides, not the sides: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, and √${c * c} = ${c}.` }, other));
  if(k === "hyp") return MC(Object.assign({ cat:"py-tmis", q:`A right-angled triangle has sides ${a}, ${b} and ${c}. ${n} writes ${M(`${b}² = ${a}² + ${c}²`)}. What went wrong?`,
    opts:[`${b} isn't the hypotenuse: ${c} is the longest side, so ${M(`${c}² = ${a}² + ${b}²`)}.`, `${n} should have used ${M(`${a}² = ${b}² + ${c}²`)}.`, `Nothing: any side can go on its own.`, `${n} should have added the sides, not their squares.`], two:false,
    why:() => `The hypotenuse goes on its own: it's the longest side, ${c}, so ${M(`${c}² = ${a}² + ${b}²`)} (${c * c} = ${a * a} + ${b * b}).` }, other));
  if(k === "sq") return MC(Object.assign({ cat:"py-tmis", q:`${n} works out the square on a side of ${a} cm as ${a}² = ${2 * a}. What went wrong?`,
    opts:[`${a}² means ${a} × ${a} = ${a * a}, not ${a} × 2.`, `${a}² means ${a} + ${a} = ${2 * a}: nothing is wrong.`, `${a}² means ${a} × 10.`, `${n} should have halved ${a}.`], two:false,
    why:() => `Squaring means multiplying a number by itself: ${a}² = ${a} × ${a} = ${a * a}. It's the area of a square with side ${a}.` }, other));
  if(k === "root") return MC(Object.assign({ cat:"py-tmis", q:`${n} finds the hypotenuse of a triangle with shorter sides ${a} and ${b}: “${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so the hypotenuse is ${c * c}.” What went wrong?`,
    opts:[`${c * c} is the area of the square on the hypotenuse. Its side is √${c * c} = ${c}.`, `${n} should have taken ${a * a} from ${b * b}.`, `Nothing: the hypotenuse is ${c * c}.`, `${n} should have halved ${c * c}.`], two:false,
    why:() => `${c * c} is the hypotenuse <b>squared</b>. Undo the square: the hypotenuse is √${c * c} = ${c}.` }, other));
  const s = pick([[5, 6, 7], [4, 6, 8], [6, 7, 9], [3, 5, 6]]);
  return MC({ cat:"py-tmis", q:`A triangle has sides ${s[0]} cm, ${s[1]} cm and ${s[2]} cm, and no right angle. ${n} uses Pythagoras: ${s[2]}² = ${s[0]}² + ${s[1]}², so ${s[2] * s[2]} = ${s[0] * s[0] + s[1] * s[1]}. What went wrong?`,
    opts:["Pythagoras' theorem only works for a right-angled triangle.", `${n} should have used ${s[0]}² = ${s[1]}² + ${s[2]}².`, `${n} squared the sides instead of doubling them.`, "Nothing: it works for every triangle."], two:false,
    why:() => `The theorem is about right-angled triangles. Here ${s[2] * s[2]} isn't ${s[0] * s[0] + s[1] * s[1]}, which shows the triangle has no right angle.` });
}
/* ---------- in context: which length is the hypotenuse, which equation (Medium and Spicy) ---------- */
function hCtx(level){
  const g4 = gen4({ side:"mix", num:"triad", ctx:"ctx", dp:1 }), R = g4.R, c = R.ctx, T = R.T;
  const nm = { c:{ ladder:"the ladder", ramp:"the ramp", kite:"the string", tv:"the diagonal", gate:"the brace" }[c.id], h:{ ladder:"the distance from the wall to the foot", ramp:"the distance along the ground", kite:"the distance along the ground", tv:"the width", gate:"the width" }[c.id], v:{ ladder:"the height up the wall", ramp:"the height it rises", kite:"the height of the kite", tv:"the height", gate:"the height" }[c.id] };
  const text = `${c.intro} ${R.known.map(r => c.fact[r](vs(T[r]))).join(" ")}`;
  if(level === "medium" && Math.random() < .5){
    return MC(Object.assign({ cat:"py-cthm", q:`${text} Which length is the hypotenuse of the right-angled triangle?`, opts:[cap(nm.c), cap(nm.h), cap(nm.v), "There isn't one"], two:true, ctx:"c:" + c.id,
      why:() => `The right angle is between ${nm.h} and ${nm.v}, so the hypotenuse, opposite it, is <b>${nm.c}</b>.` }, model4(g4, "sketch")));
  }
  const u = R.u, K = r => r === R.unk ? XV : vs(T[r]);
  const right = R.unk === "c" ? `${K("c")}² = ${K("h")}² + ${K("v")}²` : `${K("c")}² = ${K("h")}² + ${K("v")}²`;
  const k2 = R.unk === "c" ? null : R.known[1];
  const opts = [M(right), M(R.unk === "c" ? `${K("h")}² = ${XV}² + ${K("v")}²` : `${XV}² = ${vs(T.c)}² + ${vs(T[k2])}²`), M(R.unk === "c" ? `${XV} = ${K("h")} + ${K("v")}` : `${XV} = ${vs(T.c)} − ${vs(T[k2])}`),
    M(R.unk === "c" ? `${XV}² = ${K("h")}² − ${K("v")}²` : `${vs(T[k2])}² = ${XV}² + ${vs(T.c)}²`)];
  return MC(Object.assign({ cat:"py-cthm", q:`${text} ${XV} ${u} is ${nm[R.unk]}. Which equation is true?`, opts, two:true, ctx:"c:" + c.id,
    why:() => `The hypotenuse is ${nm.c} (opposite the right angle), so its square is the other two squares added: ${M(right)}.` }, model4(g4, "sketch")));
}
/* =====================================================================
   FIND A SIDE — "find the length of an unknown side, exactly or as a
   decimal approximation" and practical problems. The model: the tool's
   tab 4 for THIS triangle (which side is the hypotenuse, the squares,
   add or take away, undo the square, the calculator), stopping before
   the answer, whose figures read "?" until the question is checked; for
   problems, its tab 6 (the problem drawn).
   Jeff (18 Dec 2026): non-whole answers are decimals at Sweet and Mild
   (Year 8); exact answers (√41) are asked for, and accepted, from Medium.
   ===================================================================== */
/* the question words: the triangle (or the context) and how to give the answer */
function sideQ(R, dp, exact){
  const how = R.ex != null ? "" : exact ? " Give the exact value." : ` Give your answer ${dpWords(dp)}.`;
  if(R.ctx){ const c = R.ctx; return `${c.intro} ${R.known.map(r => c.fact[r](vs(R.T[r]))).join(" ")} ${c.ask[R.unk]}${how}`; }
  return `Find ${XV}.${how}`;
}
/* one side to find: o = { side, num, ctx, turn, dp, exact, cat, frame, max } */
function sideItem(level, o){
  const dp = o.dp || 1;
  const g4 = gen4({ side:o.side, num:o.num, ctx:o.ctx || "no", turn:o.turn, dp, exact:o.exact, max:o.max, min:o.min, test:o.test });
  if(!g4) return null;
  const R = g4.R, u = R.u, hyp = R.unk === "c";
  const cat = o.cat || (R.ctx ? "py-fctx" : o.exact ? "py-exact" : hyp ? "py-fhyp" : "py-fshort");
  const pic = R.ctx && o.ctxPic !== true ? "" : pic4(R);
  const stop = o.stop || (level === "sweet" ? "squares" : level === "mild" ? (R.ex == null ? "calc" : "addtake") : "squares");
  const mdl = model4(g4, stop, { ctx:R.ctx ? "c:" + R.ctx.id : "" });
  const why = () => sideWhy(R, dp) + (R.ex == null && o.exact ? ` The exact value is √${vs(R.n)}.` : "");
  if(o.exact){
    return SURD(Object.assign({ cat, q:sideQ(R, dp, true), pic, n:R.n, unit:u, pre:R.ctx ? "" : `${XV} =`,
      slips:[{ x:R.n, msg:`That's ${XV}². Undo the square: ${XV} = √${vs(R.n)}.` }].concat(sideSlips(R).filter(s => Math.abs(s.x - R.n) > 1e-9)), why }, mdl));
  }
  if(o.frame && R.ex != null){
    /* Sweet: the frame — x² first, then x */
    const k = R.known, sq = hyp ? `${vs(R.T.h)}² + ${vs(R.T.v)}²` : `${vs(R.T.c)}² − ${vs(R.T[k[1]])}²`;
    return MULTI(Object.assign({ cat, q:`Find ${XV}. Fill in ${XV}² first, then ${XV}.`, pic, ans:[R.n, R.ex], dp:[null, null],
      labs:[`${XV}² = ${sq} =`, `${XV} =`], units:["", u],
      slips:[[{ x:hyp ? Math.abs(sqv(R.T.h) - sqv(R.T.v)) : sqv(R.T.c) + sqv(R.T[k[1]]), msg:hyp ? "Add the two squares." : "Take the smaller square away from the bigger one." }], sideSlips(R)], why }, mdl));
  }
  const ans = R.ex != null ? R.ex : rd(R.x, dp);
  const slips = sideSlips(R).concat(R.ex == null ? [cutMsg(R.x, dp)] : []);
  const nudges = R.ex == null ? [] : [];
  return ONE(Object.assign({ cat, q:sideQ(R, dp, false), pic, ans, dp:R.ex != null ? null : dp, unit:u, pre:R.ctx ? "" : (R.ex != null ? `${XV} =` : `${XV} ≈`), slips, nudges, rootN:R.n, why }, mdl));
}
function fHyp(level, o){ return sideItem(level, Object.assign({ side:"hyp", num:{ sweet:"triad", mild:"whole", medium:"dec", spicy:"dec" }[level], turn:level !== "sweet", dp:level === "medium" || level === "spicy" ? pick([1, 2]) : 1, max:level === "sweet" ? 30 : null }, o || {})); }
function fShort(level, o){ return sideItem(level, Object.assign({ side:"short", num:{ sweet:"triad", mild:"whole", medium:"dec", spicy:"dec" }[level], turn:level !== "sweet", dp:level === "medium" || level === "spicy" ? pick([1, 2]) : 1, max:level === "sweet" ? 30 : null }, o || {})); }
function fExact(level, o){ return sideItem(level, Object.assign({ side:pick(["hyp", "short"]), num:"whole", turn:true, exact:true, max:30, cat:"py-exact" }, o || {})); }
function fCtx(level, o){ return sideItem(level, Object.assign({ side:"mix", num:level === "mild" ? pick(["triad", "whole"]) : pick(["triad", "dec", "dec"]), ctx:"ctx", dp:level === "spicy" ? 2 : 1 }, o || {})); }
/* ---------- between which whole numbers? ---------- */
function fBetween(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:"whole", turn:level !== "mild", dp:1, max:20, test:(q, R) => R.n < 400 && R.n > 10 });
  const R = g4.R, bw = between(R.n), hyp = R.unk === "c";
  const sq = hyp ? `${vs(R.T.h)}² + ${vs(R.T.v)}²` : `${vs(R.T.c)}² − ${vs(R.T[R.known[1]])}²`;
  const mdl = model4(g4, "addtake"); mdl.hideNums = [bw.lo, bw.hi];
  const fs = [{ t:"int", base:0, ans:bw.lo, dp:null, int:true, slips:[{ x:R.n, msg:`${vs(R.n)} is ${XV}². Which square numbers is it between?` }], nudges:[] }, { t:"int", base:1, ans:bw.hi, dp:null, int:true, slips:[], nudges:[] }];
  const line = `<span class="ansW">${XV} is between</span> @F0@ <span class="ansW">and</span> @F1@`;
  const it = itemOf(Object.assign({ cat:"py-btw", q:`Without a calculator: ${XV}² = ${sq} = ${vs(R.n)}. Between which two whole numbers is ${XV}?`, pic:pic4(R) }, mdl), [line],
    stepOf("py-btw", "fields", { fields:fs, noSwap:true, why:() => `${vs(R.n)} is between the square numbers ${bw.lo2} = ${bw.lo}² and ${bw.hi2} = ${bw.hi}², so ${XV} = √${vs(R.n)} is between <b>${bw.lo}</b> and <b>${bw.hi}</b> (√${vs(R.n)} ≈ ${fx(R.x, 2)}).` }));
  it.plines = [line];
  return it;
}
/* ---------- which equation finds x? ---------- */
function fWhich(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:level === "sweet" ? "triad" : pick(["triad", "whole"]), turn:level !== "sweet", dp:1, max:30 });
  const R = g4.R, T = R.T, hyp = R.unk === "c";
  let opts;
  if(hyp) opts = [`${XV}² = ${vs(T.h)}² + ${vs(T.v)}²`, `${XV}² = ${vs(Math.max(T.h, T.v))}² − ${vs(Math.min(T.h, T.v))}²`, `${XV} = ${vs(T.h)} + ${vs(T.v)}`, `${vs(Math.max(T.h, T.v))}² = ${XV}² + ${vs(Math.min(T.h, T.v))}²`];
  else { const k = T[R.known[1]]; opts = [`${XV}² = ${vs(T.c)}² − ${vs(k)}²`, `${XV}² = ${vs(T.c)}² + ${vs(k)}²`, `${XV} = ${vs(T.c)} − ${vs(k)}`, `${vs(T.c)}² = ${XV}² − ${vs(k)}²`]; }
  return MC(Object.assign({ cat:"py-which", q:`Which equation finds ${XV}?`, pic:pic4(R), opts:opts.map(M), two:true,
    why:() => sideWhy(R, 1) }, model4(g4, "which")));
}
/* ---------- problems: draw the right-angled triangle first (tab 6, two dimensions) ---------- */
function fProb(level){
  const set = sqSet(6, { prob:"2d", num:level === "spicy" ? pick(["whole", "dec", "triad"]) : pick(["triad", "whole"]), dp:level === "spicy" ? 2 : 1 });
  for(let t = 0; t < 200; t++){
    const q = makeQ(6, set);
    if(!q || q.p === "box") continue;
    if(q.p === "grid" && level === "medium" && Math.random() < .5) continue;
    const R = derive(q), t1 = R.tris[0], dp = set.dp;
    const x = t1.ex != null ? t1.ex : rd(t1.x, dp);
    if(t1.ex == null && (edgy(t1.x, dp) || edgy(t1.x, 1))) continue;
    const mdl = { mq:q, R, set, stop:"py1", maskV:["cres", "t1", "fin"], hideNums:[t1.ex, t1.ex == null ? fx(t1.x, dp) : null], view:"The problem, drawn" };
    const howA = t1.ex != null ? "" : ` Give your answer ${dpWords(dp)}.`, text = prob6Text(R).replace(/<[^>]+>/g, "");
    const base = { cat:"py-prob", q:text + howA, ctx:"p:" + q.p };
    if(q.p === "park"){
      const fin = rd(q.l + q.w - x, dp), d = x;
      return ONE(Object.assign(base, { ans:fin, dp:t1.ex != null ? null : dp, unit:"m", pre:"It is about", post:"m shorter",
        slips:[{ x:d, msg:`That's the walk straight across. How much <b>shorter</b> is it than ${q.l} + ${q.w} = ${q.l + q.w} m?` }, { x:q.l + q.w, msg:"That's the walk along the two edges." }],
        why:() => `The walk across is the hypotenuse: √(${q.l}² + ${q.w}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${vs(d)} m. Along the edges: ${q.l + q.w} m. So it is ${q.l + q.w} − ${vs(d)} = <b>${vs(fin)} m</b> shorter.` }, mdl));
    }
    if(q.p === "tent"){
      return ONE(Object.assign(base, { ans:x, dp:t1.ex != null ? null : dp, unit:"m", pre:t1.ex != null ? "Height =" : "Height ≈",
        slips:[{ x:Math.sqrt(sqv(q.s) - sqv(q.w)), msg:`The height splits the base in half: use ${vs(q.w)} ÷ 2 = ${vs(R.half)} m, not the whole base.` }, { x:Math.sqrt(sqv(q.s) + sqv(R.half)), msg:"The sloping side is the hypotenuse: take the square away." }, { x:t1.n, msg:"That's the height squared. Take the square root." }],
        why:() => `The height cuts the front into two right-angled triangles, each with base ${vs(q.w)} ÷ 2 = ${vs(R.half)} m and hypotenuse ${vs(q.s)} m. Height² = ${vs(q.s)}² − ${vs(R.half)}² = ${vs(t1.n)}, so the height ${t1.ex != null ? "=" : "≈"} <b>${vs(x)} m</b>.` }, mdl));
    }
    if(q.p === "grid"){
      return ONE(Object.assign(base, { ans:x, dp:t1.ex != null ? null : dp, unit:"km", pre:t1.ex != null ? "Distance =" : "Distance ≈",
        slips:[{ x:R.dx + R.dy, msg:"That's going across and then up. In a straight line, it's the hypotenuse." }, { x:t1.n, msg:"That's the distance squared. Take the square root." }],
        why:() => `Across ${R.dx} km and up ${R.dy} km make a right-angled triangle; the straight line is its hypotenuse: √(${R.dx}² + ${R.dy}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} <b>${vs(x)} km</b>.` }, mdl));
    }
    if(q.p === "fence"){
      const per = rd(q.a + q.b + x, dp);
      return ONE(Object.assign(base, { ans:per, dp:t1.ex != null ? null : dp, unit:"m", pre:"Edging ≈", post:"m",
        slips:[{ x, msg:"That's the third side. The edging goes all the way round: add the three sides." }, { x:q.a + q.b, msg:"Add the third side, the hypotenuse, too." }],
        why:() => `The third side is the hypotenuse: √(${vs(q.a)}² + ${vs(q.b)}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${vs(x)} m. All the way round: ${vs(q.a)} + ${vs(q.b)} + ${vs(x)} = <b>${vs(per)} m</b>.` }, mdl));
    }
    if(q.p === "fit"){
      const dg = t1.ex != null ? vs(t1.ex) : fx(t1.x, 1);
      return MC(Object.assign(base, { q:text, opts:R.fits ? [`Yes: the diagonal is ${t1.ex != null ? "" : "about "}${dg} cm, longer than ${q.L} cm`, `No: ${q.L} cm is longer than ${q.l} cm`, `No: the diagonal is ${q.l + q.w} cm`, `Yes: ${q.L} cm is less than ${q.l + q.w} cm`]
        : [`No: the diagonal is ${t1.ex != null ? "only " : "only about "}${dg} cm`, `Yes: ${q.L} cm is less than ${q.l + q.w} cm`, `Yes: it fits along the longer side`, `Yes: the diagonal is ${q.l + q.w} cm`], two:true,
        why:() => `The longest straight line on the bottom is its diagonal: √(${q.l}² + ${q.w}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${dg} cm. ${q.L} cm is ${R.fits ? "less, so it fits (along the diagonal)" : "more, so it won't fit"}.` }, mdl, { stop:"py1" }));
    }
  }
  return fCtx(level);
}
/* ---------- spot the mistake ---------- */
function fMis(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:pick(["triad", "whole"]), turn:true, dp:1, max:30 }), R = g4.R, T = R.T, hyp = R.unk === "c", n = pick(NAMESP);
  const k2 = hyp ? null : T[R.known[1]];
  const kind = pick(["op", "root", "sides", "dbl"]);
  const good = R.ex != null ? vs(R.ex) : fx(R.x, 1);
  let work, right, opts;
  if(kind === "op"){
    const wn = hyp ? Math.abs(sqv(T.h) - sqv(T.v)) : sqv(T.c) + sqv(k2);
    work = hyp ? `${XV}² = ${vs(Math.max(T.h, T.v))}² − ${vs(Math.min(T.h, T.v))}² = ${vs(wn)}, so ${XV} ≈ ${fx(Math.sqrt(wn), 1)}` : `${XV}² = ${vs(T.c)}² + ${vs(k2)}² = ${vs(wn)}, so ${XV} ≈ ${fx(Math.sqrt(wn), 1)}`;
    right = hyp ? `${XV} is the hypotenuse: the squares should be added.` : `${XV} is a shorter side: one square should be taken away.`;
  } else if(kind === "root"){
    work = hyp ? `${XV}² = ${vs(T.h)}² + ${vs(T.v)}² = ${vs(R.n)}, so ${XV} = ${vs(R.n)}` : `${XV}² = ${vs(T.c)}² − ${vs(k2)}² = ${vs(R.n)}, so ${XV} = ${vs(R.n)}`;
    right = `${vs(R.n)} is ${XV}², not ${XV}: the square root is missing.`;
  } else if(kind === "sides"){
    work = hyp ? `${XV} = ${vs(T.h)} + ${vs(T.v)} = ${vs(T.h + T.v)}` : `${XV} = ${vs(T.c)} − ${vs(k2)} = ${vs(rx(T.c - k2))}`;
    right = `The sides were ${hyp ? "added" : "taken away"}, not their squares.`;
  } else {
    const p = hyp ? T.h : T.c, q = hyp ? T.v : k2;
    work = hyp ? `${XV}² = ${vs(p)}² + ${vs(q)}² = ${vs(2 * p)} + ${vs(2 * q)} = ${vs(2 * p + 2 * q)}` : `${XV}² = ${vs(p)}² − ${vs(q)}² = ${vs(2 * p)} − ${vs(2 * q)} = ${vs(2 * p - 2 * q)}`;
    right = `Squaring isn't doubling: ${vs(p)}² = ${vs(sqv(p))}, not ${vs(2 * p)}.`;
  }
  const PO = { op:hyp ? `${XV} is the hypotenuse: the squares should be added.` : `${XV} is a shorter side: one square should be taken away.`, root:"The square root is missing.",
    sides:"The sides were used, not their squares.", dbl:"Squaring was done as doubling.", round:"It should be rounded to a whole number.",
    wrongop:hyp ? `${XV} is a shorter side: one square should be taken away.` : `${XV} is the hypotenuse: the squares should be added.` };
  opts = [right].concat(shuffle(["root", "sides", "dbl", "round", "wrongop"].filter(k => k !== kind && !(kind === "op" && k === "wrongop")).map(k => PO[k])).slice(0, 3));
  return MC(Object.assign({ cat:"py-fmis", q:`${n} found ${XV} like this: <span class="wk">${work}</span> What went wrong?`, pic:pic4(R), opts, two:false,
    why:() => right + " " + sideWhy(R, 1) }, model4(g4, "which")));
}
/* =====================================================================
   RIGHT-ANGLED? — the converse of Pythagoras' theorem ("is it a right-
   angled triangle?") and Pythagorean triads ("justify whether three
   whole numbers are a triad"). The model: the tool's tab 5 for THIS
   triangle (built from compass arcs, the longest side, the squares,
   compare, the angle measured, triad or not), stopping before the
   comparison until the question is checked.
   ===================================================================== */
/* three sides from the tool's own maker: o = { ans:"right"|"not"|"mix", num:"whole"|"dec"|"mix", ctx:"no"|"ctx", max } */
function gen5(o){
  const set = sqSet(5, { ans:o.ans || "mix", num:o.num || "whole", ctx:o.ctx || "no" });
  for(let t = 0; t < 400; t++){
    const q = makeQ(5, set);
    if(!q || !okQ(q).ok) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx !== "ctx" && q.ctx) continue;
    const R = derive(q);
    if(new Set(R.s.map(v => vs(v))).size < 3) continue;
    if(o.max && R.r > o.max) continue;
    if(o.min && R.r < o.min) continue;
    if(o.kind && !o.kind(R)) continue;
    /* an acute triangle needs its angle well clear of 90° to be easy to see on the model */
    return { q, R, set };
  }
  return null;
}
const L3 = s => s.map(v => vs(v));
const andJ = a => a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQS3 = R => `${vs(R.p)}² + ${vs(R.q)}² = ${vs(R.P2)} + ${vs(R.Q2)} = ${vs(R.sum)} and ${vs(R.r)}² = ${vs(R.R2)}`;
const verdictWhy = R => R.cmp === 0 ? `The longest side is ${vs(R.r)}. ${SQS3(R)}: equal, so the triangle <b>is right-angled</b> (the converse of Pythagoras' theorem), with the right angle opposite ${vs(R.r)}.`
  : `The longest side is ${vs(R.r)}. ${SQS3(R)}: not equal, so the triangle <b>isn't right-angled</b>. ${R.cmp > 0 ? "The longest side's square is more, so the angle opposite it is more than 90° (obtuse)." : "The longest side's square is less, so every angle is less than 90° (acute)."}`;
const tMod = (g5, stop) => Object.assign(convModel(g5.R.shown, stop), { key:"t:" + g5.R.s.join(","), mq:g5.q, R:g5.R, hideNums:[vs(g5.R.sum), vs(g5.R.R2)] });
/* ---------- which side to test ---------- */
function cLong(level){
  const g5 = gen5({ num:level === "medium" ? "dec" : "whole", ans:"mix", max:level === "sweet" ? 30 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MC(Object.assign({ cat:"py-clong", q:`To test whether a triangle with sides ${andJ(sh.map(v => v + " " + u))} is right-angled, which side do you square and compare with the other two squares added?`,
    opts:[`${vs(R.r)} ${u}`, `${vs(R.p)} ${u}`, `${vs(R.q)} ${u}`, "Any of them"], row:true,
    why:() => `If there is a right angle, the hypotenuse is opposite it, and the hypotenuse is the longest side. So compare the square on the <b>longest side</b>, ${vs(R.r)}, with the other two squares added.` }, tMod(g5, "join")));
}
/* ---------- square the sides (Sweet and Mild) ---------- */
function cSq(level){
  const g5 = gen5({ num:"whole", ans:"mix", max:level === "sweet" ? 26 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MULTI(Object.assign({ cat:"py-csq", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Square the two shorter sides and add them, then square the longest side.`,
    ans:[R.sum, R.R2], int:true, labs:[`${vs(R.p)}² + ${vs(R.q)}² =`, `${vs(R.r)}² =`], units:["", ""],
    slips:[[{ x:(R.p + R.q) * (R.p + R.q), msg:`Square each side first, then add: ${vs(R.p)}² + ${vs(R.q)}², not (${vs(R.p)} + ${vs(R.q)})².` }, { x:2 * R.p + 2 * R.q, msg:`${vs(R.p)}² means ${vs(R.p)} × ${vs(R.p)}, not ${vs(R.p)} × 2.` }], [{ x:2 * R.r, msg:`${vs(R.r)}² means ${vs(R.r)} × ${vs(R.r)}.` }]],
    why:() => `${SQS3(R)}. ${R.cmp === 0 ? "They're equal, so the triangle is right-angled." : "They aren't equal, so it isn't right-angled."}` }, tMod(g5, level === "sweet" ? "long" : "long")));
}
/* ---------- is it right-angled? ---------- */
function testOpts(R){
  const p = vs(R.p), q = vs(R.q), r = vs(R.r);
  if(R.cmp === 0) return [`Yes: ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `Yes: ${p} + ${q} is more than ${r}`, `No: ${r} isn't ${p} + ${q}`];
  return [`No: ${p}² + ${q}² = ${vs(R.sum)}, but ${r}² = ${vs(R.R2)}`, `Yes: ${p}² + ${q}² = ${r}²`, `Yes: ${p} + ${q} is more than ${r}`, `Yes: ${r} is the longest side`];
}
function cTest(level){
  const num = level === "sweet" ? "whole" : level === "mild" ? "whole" : pick(["dec", "whole"]);
  const g5 = gen5({ num, ans:"mix", max:level === "sweet" ? 30 : 60 }), R = g5.R, sh = L3(R.shown), u = R.u;
  return MC(Object.assign({ cat:"py-ctest", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Is it right-angled?`, opts:testOpts(R), two:true, why:() => verdictWhy(R) },
    tMod(g5, level === "sweet" ? "square" : "long")));
}
/* ---------- right, acute or obtuse (Medium and Spicy) ---------- */
function cKind(level){
  const want = pick(["right", "more", "less"]);
  const g5 = gen5({ num:level === "spicy" ? pick(["whole", "dec"]) : "whole", ans:want === "right" ? "right" : "not", max:60, kind:R => want === "right" ? R.cmp === 0 : want === "more" ? R.cmp > 0 : R.cmp < 0 }), R = g5.R, sh = L3(R.shown), u = R.u;
  const opts = ["Right-angled", "Acute-angled (every angle less than 90°)", "Obtuse-angled (one angle more than 90°)"];
  return MC(Object.assign({ cat:"py-ckind", q:`A triangle has sides of ${andJ(sh.map(v => v + " " + u))}. Is it right-angled, acute-angled or obtuse-angled?`, opts, keep:true,
    right:R.cmp === 0 ? 0 : R.cmp < 0 ? 1 : 2, two:false, why:() => verdictWhy(R) }, tMod(g5, "long")));
}
/* ---------- which angle is the right angle? ---------- */
function cAngle(level){
  const g5 = gen5({ num:"whole", ans:level === "spicy" ? "mix" : "right", max:60 }), R = g5.R, u = R.u;
  const Ls = pick(LETTERS).split(""), [X, Y, Z] = shuffle(Ls);
  /* the longest side is XZ, so the angle opposite it is at Y */
  const nm = (a, b) => [a, b].sort().join("");
  const sides = shuffle([[nm(X, Z), R.r], [nm(X, Y), R.p], [nm(Y, Z), R.q]]);
  const opts = [`∠${Y}`, `∠${X}`, `∠${Z}`, "None of them"];
  return MC(Object.assign({ cat:"py-cang", q:`In triangle ${Ls.join("")}, ${sides.map(([n, v]) => `${n} = ${vs(v)} ${u}`).join(", ").replace(/, ([^,]*)$/, " and $1")}. Which angle is a right angle?`,
    opts, keep:true, right:R.cmp === 0 ? 0 : 3, row:true,
    why:() => R.cmp === 0 ? `The longest side is ${nm(X, Z)}. ${SQS3(R)}, so there is a right angle, and it's opposite the longest side: <b>∠${Y}</b>.` : `${SQS3(R)}: not equal, so <b>none</b> of the angles is a right angle.` }, tMod(g5, "long")));
}
/* ---------- a Pythagorean triad? ---------- */
function cTriad(level){
  const kind = level === "sweet" ? pick(["yes", "no", "yes"]) : level === "mild" ? pick(["yes", "no", "mult"]) : pick(["yes", "no", "dec", "mult"]);
  let g5;
  if(kind === "dec") g5 = gen5({ num:"dec", ans:"right", max:12 });
  else g5 = gen5({ num:"whole", ans:kind === "no" ? "not" : "right", max:level === "sweet" ? 30 : 100, kind:R => kind === "mult" ? (R.fam && R.fam.g > 1) : kind === "yes" ? true : true });
  const R = g5.R, sh = L3(R.shown), p = vs(R.p), q = vs(R.q), r = vs(R.r);
  let opts;
  if(R.triad) opts = [`Yes: they are whole numbers and ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `No: ${r} isn't ${p} + ${q}`, `No: a triad has to be 3, 4 and 5`];
  else if(R.cmp === 0) opts = [`No: ${p}² + ${q}² = ${r}², but they aren't all whole numbers`, `Yes: ${p}² + ${q}² = ${r}²`, `No: ${p}² + ${q}² isn't ${r}²`, `Yes: they make a right-angled triangle`];
  else opts = [`No: ${p}² + ${q}² = ${vs(R.sum)}, not ${r}² = ${vs(R.R2)}`, `Yes: they are three whole numbers`, `Yes: ${p}² + ${q}² = ${r}²`, `No: ${r} isn't ${p} + ${q}`];
  const famW = R.triad && R.fam && R.fam.g > 1 ? ` (They are ${R.fam.base.join(", ")} made ${R.fam.g} times as big.)` : "";
  return MC(Object.assign({ cat:"py-triad", q:`Are ${andJ(sh)} a Pythagorean triad?`, opts, two:true,
    why:() => `A Pythagorean triad is three <b>whole numbers</b> that fit a² + b² = c². ${SQS3(R)}${R.cmp === 0 ? ": they fit." : ": they don't fit."}${R.cmp === 0 && !R.whole ? " But they aren't all whole numbers, so they aren't a triad." : ""}${famW}` }, tMod(g5, "long")));
}
/* ---------- complete a triad ---------- */
const BIGT = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]];
function cComplete(level){
  if(level === "mild" && Math.random() < .5){
    const t = pick(BIGT.slice(0, 3)), k = rnd(2, level === "mild" ? 6 : 12), s = t.map(v => v * k), hide = pick([0, 1, 2]);
    const shown = s.map((v, i) => i === hide ? "?" : String(v));
    return ONE({ cat:"py-tcomp", q:`${t.join(", ")} is a Pythagorean triad. Each number is multiplied by ${k}: ${shown.join(", ")}. What is the missing number?`, ans:s[hide], int:true, pre:"? =",
      slips:[{ x:t[hide] + k, msg:`Multiply by ${k}, don't add.` }],
      why:() => `Multiplying every side by ${k} makes a triangle the same shape, still right-angled: ${t[hide]} × ${k} = <b>${s[hide]}</b>. (${s[0]}² + ${s[1]}² = ${s[0] * s[0]} + ${s[1] * s[1]} = ${s[2] * s[2]} = ${s[2]}².)` });
  }
  const pool = level === "mild" ? BIGT.slice(0, 4) : level === "medium" ? BIGT.slice(0, 6) : BIGT;
  const t = pick(pool), k = level === "spicy" && Math.random() < .3 ? 2 : 1, s = t.map(v => v * k), hide = level === "mild" ? 2 : pick([0, 1, 2]);
  const shown = s.map((v, i) => i === hide ? "?" : String(v));
  const [a, b, c] = s;
  const sq = hide === 2 ? `${a}² + ${b}² = ${a * a + b * b}` : `${c}² − ${s[1 - hide]}² = ${c * c - s[1 - hide] ** 2}`;
  return ONE({ cat:"py-tcomp", q:`Find the missing whole number so that ${shown.join(", ")} is a Pythagorean triad${hide === 2 ? " (the missing number is the biggest)" : ""}.`, ans:s[hide], int:true, pre:"? =",
    slips:[{ x:hide === 2 ? a + b : c - s[1 - hide], msg:"A triad fits a² + b² = c²: use the squares, not the numbers." }, { x:hide === 2 ? a * a + b * b : c * c - s[1 - hide] ** 2, msg:"That's the square of the missing number. Take the square root." }],
    why:() => `${sq}, and √${hide === 2 ? a * a + b * b : c * c - s[1 - hide] ** 2} = <b>${s[hide]}</b>. So ${s.join(", ")} is a triad: ${a}² + ${b}² = ${c}².` });
}
/* ---------- in context (Medium and Spicy) ---------- */
function cCtx(level){
  const g5 = gen5({ num:pick(["whole", "dec"]), ans:"mix", ctx:"ctx" }), R = g5.R, sh = L3(R.shown);
  return MC(Object.assign({ cat:"py-cctx", q:`${R.ctx.txt(...sh)} ${R.ctx.ask}`, opts:testOpts(R), two:true, ctx:"c5:" + R.ctx.id, why:() => verdictWhy(R) }, tMod(g5, "long")));
}
/* ---------- spot the mistake ---------- */
function cMis(level){
  const n = pick(NAMESP), kind = pick(level === "mild" ? ["longest", "nosq", "dbl"] : ["longest", "nosq", "triad", "obtuse"]);
  if(kind === "longest"){
    const t = pick(SMALLT), [a, b, c] = t;
    return MC({ cat:"py-cmis", q:`${n} tests a triangle with sides ${a}, ${c} and ${b}: “${a}² + ${c}² = ${a * a + c * c} and ${b}² = ${b * b}. They aren't equal, so it isn't right-angled.” What went wrong?`,
      opts:[`The longest side, ${c}, is the one to square on its own: ${a}² + ${b}² = ${c * c} = ${c}², so it is right-angled.`, `${n} should have added the sides.`, `Nothing: it isn't right-angled.`, `${n} should have squared ${a} on its own.`], two:false,
      why:() => `Compare the square on the <b>longest</b> side with the other two: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}². So it is right-angled.` });
  }
  if(kind === "nosq" || kind === "dbl"){
    const t = pick(SMALLT), [a, b, c] = t;
    if(kind === "dbl") return MC({ cat:"py-cmis", q:`${n} tests sides ${a}, ${b} and ${c}: “${a}² + ${b}² = ${2 * a} + ${2 * b} = ${2 * a + 2 * b} and ${c}² = ${2 * c}. Not equal, so no right angle.” What went wrong?`,
      opts:[`Squaring isn't doubling: ${a}² = ${a * a}, ${b}² = ${b * b} and ${c}² = ${c * c}, and ${a * a} + ${b * b} = ${c * c}.`, `${n} should have used the shortest side on its own.`, "Nothing: it has no right angle.", `${n} should have halved the sides.`], two:false,
      why:() => `${a}² means ${a} × ${a}. ${a * a} + ${b * b} = ${c * c} = ${c}², so it <b>is</b> right-angled.` });
    return MC({ cat:"py-cmis", q:`${n} tests sides ${a}, ${b} and ${c}: “${a} + ${b} = ${a + b}, which isn't ${c}, so it isn't right-angled.” What went wrong?`,
      opts:[`${n} added the sides, not their squares: ${a}² + ${b}² = ${c * c} = ${c}², so it is right-angled.`, `${n} should have taken ${a} from ${b}.`, "Nothing: it isn't right-angled.", `${n} should have used ${a} as the longest side.`], two:false,
      why:() => `The converse uses the <b>squares</b>: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}². So it is right-angled.` });
  }
  if(kind === "triad"){
    const t = pick([[1.5, 2, 2.5], [0.6, 0.8, 1], [0.5, 1.2, 1.3], [2.5, 6, 6.5]]);
    return MC({ cat:"py-cmis", q:`${n} says ${t.map(vs).join(", ")} is a Pythagorean triad, because ${vs(t[0])}² + ${vs(t[1])}² = ${vs(t[2])}². What went wrong?`,
      opts:["A Pythagorean triad has to be three whole numbers. (These do make a right-angled triangle.)", `${vs(t[0])}² + ${vs(t[1])}² isn't ${vs(t[2])}².`, "Nothing: it is a triad.", `${vs(t[2])} isn't the longest side.`], two:false,
      why:() => `${vs(t[0] * t[0])} + ${vs(t[1] * t[1])} = ${vs(t[2] * t[2])}, so they do make a right-angled triangle. But a triad is three <b>whole numbers</b>; ${t.map(v => vs(v * (t.every(x => isInt(x * 2)) && !t.every(isInt) ? 2 : 10))).join(", ")} would be one.` });
  }
  const s = pick([[5, 6, 9], [4, 5, 8], [6, 7, 11], [3, 4, 6]]);
  return MC({ cat:"py-cmis", q:`${n} says a triangle with sides ${s.join(", ")} has a right angle, because ${s[2]} is the longest side. What went wrong?`,
    opts:[`The longest side only says which angle to check: ${s[0]}² + ${s[1]}² = ${s[0] * s[0] + s[1] * s[1]}, less than ${s[2]}² = ${s[2] * s[2]}, so it's obtuse.`, `${n} should have checked the shortest side.`, "Nothing: it has a right angle.", `${n} should have added the sides.`], two:false,
    why:() => `Every triangle has a longest side. Compare the squares: ${s[0] * s[0]} + ${s[1] * s[1]} = ${s[0] * s[0] + s[1] * s[1]}, but ${s[2]}² = ${s[2] * s[2]}: more, so the angle opposite ${s[2]} is more than 90° (obtuse).` });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question (and the
   proof as a puzzle on the card); Medium the model on request; Spicy has
   no model. Word problems run through all four pages at Medium and Spicy.
   The theorem: click the hypotenuse, the squares' areas, the puzzle, the
   theorem in symbols and words (Sweet) → turned triangles, a shorter
   square, the tilted square (Mild) → letters, side lengths to square,
   contexts (Medium) → words only, sides from areas, rearranged (Spicy).
   Find a side: triads with a frame (Sweet) → whole sides, 1 decimal
   place, a shorter side, between which whole numbers (Mild) → decimals,
   exact square roots, contexts, problems (Medium) → two steps, problems,
   mistakes (Spicy).
   Right-angled?: which side, square and compare, triads (Sweet) →
   unordered, multiples, complete a triad (Mild) → decimals, acute and
   obtuse, which angle, contexts (Medium) → all of these (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  thm:{
    sweet:[() => hHyp("sweet"), () => hSq("sweet"), () => hPuz("sweet", "num"), () => hLong("sweet"), () => hHyp("sweet"),
      () => hSq("sweet"), () => hRule("sweet"), () => hGrid("sweet"), () => hWords("sweet"), () => hPuz("sweet", "mc")],
    mild:[() => hHyp("mild"), () => hSq("mild"), () => hPuz("mild", "num"), () => hRule("mild"), () => hGrid("mild"),
      () => hLong("mild"), () => hSq("mild"), () => hWords("mild"), () => hHyp("mild"), () => hMis("mild")],
    medium:[() => hHyp("medium"), () => hSq("medium"), () => hRule("medium"), () => hGrid("medium"), () => hCtx("medium"),
      () => hSq("medium"), () => hLong("medium"), () => hMis("medium"), () => hRule("medium"), () => hCtx("medium")],
    spicy:[() => hHyp("spicy"), () => hSq("spicy"), () => hRule("spicy"), () => hCtx("spicy"), () => hLong("spicy"),
      () => hMis("spicy"), () => hSq("spicy"), () => hCtx("spicy"), () => hHyp("spicy"), () => hRule("spicy")]
  },
  side:{
    sweet:[() => fWhich("sweet"), () => fHyp("sweet", { frame:true }), () => fShort("sweet", { frame:true }), () => fHyp("sweet"), () => fShort("sweet"),
      () => fWhich("sweet"), () => fHyp("sweet"), () => fShort("sweet", { frame:true }), () => fHyp("sweet", { frame:true }), () => fShort("sweet")],
    mild:[() => fHyp("mild"), () => fShort("mild"), () => fBetween("mild"), () => fWhich("mild"), () => fHyp("mild", { num:"triad" }),
      () => fCtx("mild"), () => fShort("mild"), () => fHyp("mild"), () => fMis("mild"), () => fShort("mild", { num:"triad" })],
    medium:[() => fHyp("medium"), () => fShort("medium"), () => fExact("medium"), () => fCtx("medium"), () => fBetween("medium"),
      () => fProb("medium"), () => fExact("medium"), () => fWhich("medium"), () => fMis("medium"), () => fCtx("medium")],
    spicy:[() => fShort("spicy"), () => fExact("spicy"), () => fCtx("spicy"), () => fProb("spicy"), () => fHyp("spicy"),
      () => fMis("spicy"), () => fProb("spicy"), () => fExact("spicy"), () => fCtx("spicy"), () => fProb("spicy")]
  },
  conv:{
    sweet:[() => cLong("sweet"), () => cSq("sweet"), () => cTest("sweet"), () => cTriad("sweet"), () => cSq("sweet"),
      () => cTest("sweet"), () => cLong("sweet"), () => cTriad("sweet"), () => cTest("sweet"), () => cSq("sweet")],
    mild:[() => cSq("mild"), () => cTest("mild"), () => cTriad("mild"), () => cComplete("mild"), () => cLong("mild"),
      () => cTest("mild"), () => cTriad("mild"), () => cMis("mild"), () => cComplete("mild"), () => cTest("mild")],
    medium:[() => cTest("medium"), () => cKind("medium"), () => cAngle("medium"), () => cTriad("medium"), () => cCtx("medium"),
      () => cComplete("medium"), () => cKind("medium"), () => cMis("medium"), () => cCtx("medium"), () => cTest("medium")],
    spicy:[() => cKind("spicy"), () => cAngle("spicy"), () => cCtx("spicy"), () => cTriad("spicy"), () => cComplete("spicy"),
      () => cMis("spicy"), () => cCtx("spicy"), () => cKind("spicy"), () => cTest("spicy"), () => cAngle("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    /* the commonest kind still to place that isn't the one just placed, so no kind is left over at the end */
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    let i = -1;
    left.forEach((x, j) => { if(x.cat !== prev && (i < 0 || cnt[x.cat] > cnt[left[i].cat])) i = j; });
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].tri ? JSON.stringify(it.steps[0].tri.P) : "") + "|" + String(it.pic).length + "|" + (it.puz ? it.puz.a + "," + it.puz.b : "");
const MIXPAT = ["thm", "side", "conv", "side", "thm", "conv", "side", "thm", "side", "conv"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["thm", "side", "conv"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(rnd(0, take[k].length - 1), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), keys = new Set(), items = [];
  /* the same triangle (or the same numbers) is used once a paper if it can be */
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); if(it.key) keys.add(it.key); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}

/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine, its steps, its board, and
   the cards it puts on top of the board (the squares compared, between
   two square numbers, the calculator's keys). The steps that need the
   class (a vote, a prediction, an estimate to drag, a triangle to drag
   or turn) aren't part of the model.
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
/* steps that need the class (a vote, sorting, filling the gaps) aren't part of the model */
const DROP = new Set(["guess", "drag", "turn", "pick", "est", "pred", "any"]);
function dropSteps(){
  const tab = E.S.q.tab, st = E.ST, keep = st.filter(s => !DROP.has(s.id) && !(tab === 2 && s.id === "angle"));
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
  Object.assign(S, { vote:null, live:null, est:null, tags:null, drag:null, sweepA:null, tw:null, calc:false });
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
  try{ E.renderOverlay(); } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); }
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
   (not rounded yet, a square root where a decimal was asked, a decimal
   where the exact value was asked); a slip that matches a known mistake
   (added the sides, took away instead of adding, forgot the square root,
   doubled instead of squared, cut the digits off) says so. An exact
   answer is right as √n, √(n), sqrt(n) or k√m with the same value.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err === "surd"){
    const sr = readSurd(raw);
    if(!sr.err && f.rootN != null && eqv(sr.n, f.rootN)) return { nudge:`That's the exact value. Now give it as a decimal, ${f.dp != null ? dpWord(f.dp) : "as the question asks"}: press √ on the calculator.` };
    return { invalid:PARSE_MSG.surd };
  }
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
    /* more places than asked, and close: round it (6.325 for 6.32) */
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  /* a slip or a nudge matches at the places the student typed, or at the places asked */
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW, 9)) + 1e-9 || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const t2 = tol != null ? tol : 1e-9;
  const sl = (f.slips || []).find(o => Math.abs(x - o.x) <= t2 + 1e-9 || near(o));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* an exact square root */
function markSurd(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readSurd(raw);
  if(r.err) return { invalid:"Type the exact value with a square root, like √41 (the √ key is beside the box)." };
  if(!r.plain){
    if(eqv(r.n, f.n)) return { ok:true };
    const sl = (f.slips || []).find(o => eqv(r.x, o.x));
    return sl ? { ok:false, why:sl.msg } : { ok:false };
  }
  /* a plain number: right if √n is a whole number; a decimal that rounds √n is a nudge */
  if(eqv(r.x, f.ans)) return { ok:true };
  if(Math.abs(r.x - f.ans) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) + 1e-9 && (r.dpW || 0) >= 1) return { nudge:"That's a decimal, rounded. The question asks for the exact value: write it with the √ sign (the √ key is beside the box)." };
  const sl = (f.slips || []).find(o => Math.abs(r.x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) + 1e-9);
  return sl ? { ok:false, why:sl.msg } : { ok:false };
}
function markStep(it, s){
  if(s.t === "pick"){
    if(s.sel == null) return { invalid:"Click a side first." };
    const ok = s.sel === s.ans;
    return { ok, marks:null, fix:ok ? null : s.why() };
  }
  if(s.t === "fields"){
    const res = s.fields.map(f2 => f2.t === "surd" ? markSurd(f2, s.vals[f2.base]) : markNum(f2, s.vals[f2.base]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    if(s.fields.length === 2 && !res.every(r => r.ok) && !s.noSwap){
      const a = readNum(s.vals[0]), b = readNum(s.vals[1]);
      if(!a.err && !b.err && eqv(a.x, s.fields[1].ans) && eqv(b.x, s.fields[0].ans) && !eqv(a.x, b.x)) return { nudge:"Right numbers, the wrong way round." };
    }
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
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
  if(f.t === "surd") return `<input class="cell ans surd${m}" data-v="${f.base}" data-ty="surd" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer, exactly">`
    + (locked ? "" : `<button class="rtKey" type="button" data-rt="${f.base}" title="Type a square root sign" aria-label="Square root sign">√</button>`);
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));
/* the triangle that IS the answer: pick a side */
function triHTML(s){
  const locked = s.last || s.skipped;
  return PY.tri(Object.assign({}, s.tri, { pick:true, sel:s.sel, bad:s.badSel, right:locked ? s.ans : null, aria:"A right-angled triangle: click a side" }));
}
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "pick"){
    const locked = s.last || s.skipped;
    return `<div class="triIn${locked ? " locked" : ""}">${triHTML(s)}</div>` + (locked ? "" : `<div class="typeHint">Click the side (or tab to it and press Enter).</div>`);
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(s.surd) h += `<div class="typeHint">Give the exact value with a square root sign: press the √ key (or type sqrt), then the number.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `: ${dpWord(f0.dp)} where it says ≈` : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  h = `<div class="ansBlock">${h}</div>`;
  return h;
}
/* the puzzle: drawn from the tool's own pieces, each moved by its offset (px of the drawing) */
const puzOpts = it => ({ labels:it.puzLabels, aria:"The squares on the sides of a right-angled triangle. Drag the pieces into the purple square." });
function puzHTML(it){
  const P = it.puz, G = it.puzG || (it.puzG = PY.puzGeo(P.a, P.b, 460, 340));
  const n = P.placed.filter(Boolean).length;
  if(P.done) return `<div class="qPic puzDone">${PY.puzSVG(G, null, Object.assign(puzOpts(it), { key:true }))}</div>`;
  return `<div class="puzIn">${PY.puzSVG(G, P, puzOpts(it))}</div>`
    + `<div class="puzBar"><span class="puzCount"><b>${n}</b> of 5 in place</span><button class="puzHelp" type="button" data-puzhelp>Do it for me</button></div>`
    + `<div class="typeHint">Each piece slides without turning: its square corner goes into a corner of the purple square, and the small square fills the middle. Keyboard: Tab to a piece, then Enter.</div>`;
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const puzOn = !!(it.puz && !it.puz.done);
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  const triA = s.t === "pick";
  let h = `<div class="qBody${s.t === "mc" && !puzOn ? " isMC" : ""}${qLen > 130 ? " long" : ""}${triA ? " triAns" : ""}${it.pic || triA || it.puz ? " withPic" : ""}${puzOn ? " puzzle" : ""}">`;
  if(puzOn){
    h += `<div class="qText">${it.qPuz}</div>` + puzHTML(it) + `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  } else {
    if(it.q) h += `<div class="qText">${it.q}</div>`;
    if(it.puz) h += puzHTML(it);
    else if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
    h += answerHTML(it, s);
    h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
      + (s.t === "fields" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
    h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  }
  $("qCard").innerHTML = h;
  if(puzOn) setPrompt(it.puz.msg || "", it.puz.msg ? "hint" : ""); else feedback(it);
  bindCard();
  if(puzOn) bindPuz();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* ---------- the puzzle: drag (or Tab and Enter) each piece into the square on the hypotenuse ---------- */
function puzRedraw(){
  const it = cur(), box = $("qCard").querySelector(".puzIn"); if(!box) return;
  box.innerHTML = PY.puzSVG(it.puzG, it.puz, puzOpts(it));
  const c = $("qCard").querySelector(".puzCount"); if(c) c.innerHTML = `<b>${it.puz.placed.filter(Boolean).length}</b> of 5 in place`;
  bindPuz();
}
function puzFinish(it){
  const P = it.puz;
  P.done = true; P.msg = null;
  if(!P.helped && !P.keyed) confetti(.45);
  paint();
  setPrompt(P.helped ? "The pieces fill the square on the hypotenuse. Now the question." : "<b>It fits!</b> No gaps, no overlaps. Now the question.", P.helped ? "hint" : "good");
  focusAnswer();
}
function puzPlace(i, force){
  const it = cur(), P = it.puz, G = it.puzG, T = G.pieces[i].T, o = P.off[i];
  const d = Math.hypot(o[0] - T[0], o[1] - T[1]);
  if(force || d <= G.tol){
    P.off[i] = T.slice(); P.placed[i] = true; if(force) P.keyed = true;
    P.msg = null;
  } else {
    /* near another corner of the purple square? it isn't the right one for this piece */
    const near = G.pieces.some((pc, j) => j !== i && Math.hypot(o[0] - (pc.T[0] + pc.pts[0][0] - G.pieces[i].pts[0][0]), o[1] - (pc.T[1] + pc.pts[0][1] - G.pieces[i].pts[0][1])) < G.tol * 2);
    P.msg = near ? "That corner is shaped for a different piece. Try another corner: the pieces never turn." : null;
  }
  if(P.placed.every(Boolean)){ puzFinish(it); return; }
  puzRedraw();
  setPrompt(P.msg || "", P.msg ? "hint" : "");
}
function bindPuz(){
  const it = cur(), P = it && it.puz, box = $("qCard").querySelector(".puzIn"); if(!box || !P || P.done) return;
  const svg = box.querySelector("svg"), G = it.puzG;
  const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x:0, y:0 }; };
  const clampOff = (i, o) => {
    const c = G.pieces[i].pts.reduce((a, p) => [a[0] + p[0] / G.pieces[i].pts.length, a[1] + p[1] / G.pieces[i].pts.length], [0, 0]);
    return [clamp(c[0] + o[0], 4, G.W - 4) - c[0], clamp(c[1] + o[1], 4, G.H - 4) - c[1]];
  };
  let drag = null;
  svg.querySelectorAll(".pzP:not(.placed)").forEach(g => {
    const i = +g.dataset.i;
    g.addEventListener("pointerdown", e => {
      e.preventDefault();
      const p = toSvg(e); drag = { i, x0:p.x, y0:p.y, o0:P.off[i].slice() };
      try{ g.setPointerCapture(e.pointerId); } catch(err){}
      g.classList.add("drag"); svg.appendChild(g);
    });
    g.addEventListener("pointermove", e => {
      if(!drag || drag.i !== i) return;
      const p = toSvg(e); P.off[i] = clampOff(i, [drag.o0[0] + p.x - drag.x0, drag.o0[1] + p.y - drag.y0]);
      g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`);
    });
    const up = () => { if(!drag || drag.i !== i) return; drag = null; g.classList.remove("drag"); puzPlace(i); };
    g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
    g.addEventListener("keydown", e => {
      const st = 6, mv = { ArrowLeft:[-st, 0], ArrowRight:[st, 0], ArrowUp:[0, -st], ArrowDown:[0, st] }[e.key];
      if(mv){ e.preventDefault(); P.off[i] = clampOff(i, [P.off[i][0] + mv[0], P.off[i][1] + mv[1]]); g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`); return; }
      if(e.key === "Enter" || e.key === " "){
        e.preventDefault(); puzPlace(i, true);
        const nx = $("qCard").querySelector(".pzP:not(.placed)"); if(nx) nx.focus({ preventScroll:true });
      }
    });
  });
  const hb = $("qCard").querySelector("[data-puzhelp]");
  if(hb) hb.addEventListener("click", () => puzAuto(it));
}
/* "Do it for me": every piece left slides home */
function puzAuto(it){
  const P = it.puz, G = it.puzG; if(P.done || P.anim) return;
  P.helped = true; P.anim = true;
  const from = P.off.map(o => o.slice()), t0 = performance.now(), dur = reduceMotion ? 0 : 1100;
  const box = $("qCard").querySelector(".puzIn");
  (function step(now){
    const k = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    G.pieces.forEach((pc, i) => { if(!P.placed[i]) P.off[i] = [from[i][0] + (pc.T[0] - from[i][0]) * e, from[i][1] + (pc.T[1] - from[i][1]) * e]; });
    if(box && document.contains(box)) box.querySelectorAll(".pzP").forEach(g => { const i = +g.dataset.i; g.setAttribute("transform", `translate(${P.off[i][0].toFixed(1)} ${P.off[i][1].toFixed(1)})`); });
    if(k < 1 && cur() === it){ requestAnimationFrame(step); return; }
    P.anim = false; P.placed = P.placed.map(() => true); P.off = G.pieces.map(pc => pc.T.slice());
    if(cur() === it) puzFinish(it); else P.done = true;
  })(t0);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its graph gives up the room (never below 200px) */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
  /* the size goes on the card, not the svg: an input redraws its svg on every move and would lose it */
  const svg = [...card.querySelectorAll(".qPic > svg, .qPic .pcFit, .triIn > svg, .puzIn > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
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
      const h = svg.getBoundingClientRect().height, want = Math.max(120, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall (a short screen, a graph and four long choices): the choices go beside the graph */
  const pic = svg || rep;
  if(!side && body0 && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && pic && pic.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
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
  card.querySelectorAll("[data-rt]").forEach(btn => {
    btn.addEventListener("mousedown", e => e.preventDefault());
    btn.addEventListener("click", () => {
      const inp = card.querySelector(`input[data-v="${btn.dataset.rt}"]`); if(!inp || inp.readOnly) return;
      const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a;
      inp.value = inp.value.slice(0, a) + "√" + inp.value.slice(b); s.vals[+inp.dataset.v] = inp.value;
      inp.focus(); try{ inp.setSelectionRange(a + 1, a + 1); } catch(e){}
      inp.classList.remove("right", "wrong");
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  bindTri();
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function bindTri(focusG){
  const it = cur(), s = it.steps[0], box = $("qCard").querySelector(".triIn");
  if(!box || s.last || s.skipped) return;
  const redraw = g => { box.innerHTML = triHTML(s); bindTri(g); };
  box.querySelectorAll(".tSide").forEach(el => {
    const g = el.dataset.g;
    const act = () => { s.sel = g; s.badSel = null; s.nudgeText = null; redraw(g); setPrompt("", ""); };
    el.addEventListener("click", act);
    el.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); act(); } });
  });
  if(focusG){ const el = box.querySelector(`.tSide[data-g="${focusG}"]`); if(el) el.focus({ preventScroll:true }); }
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .triIn .tSide");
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
  if(s.last || s.skipped || (it.puz && !it.puz.done)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "pick" && !res.ok) s.badSel = s.sel;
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
  if(it.puz && !it.puz.done){ it.puz.done = true; it.puz.helped = true; it.puz.placed = it.puz.placed.map(() => true); if(it.puzG) it.puz.off = it.puzG.pieces.map(pc => pc.T.slice()); }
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
   (√ ( 5 x² + 1 2 x² ) =) are the keys on screen. "Put in answer" copies
   the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.pythagorasQuiz.calc";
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
  "py-hyp":"Which side is the hypotenuse?", "py-long":"The longest side", "py-sq":"The squares on the sides", "py-grid":"The tilted square on a grid",
  "py-puz":"Cut and move: the proof", "py-rule":"The theorem in symbols", "py-words":"The theorem in words", "py-tmis":"Spot the mistake (the theorem)", "py-cthm":"The theorem in context",
  "py-fhyp":"Find the hypotenuse", "py-fshort":"Find a shorter side", "py-exact":"Exact answers (square roots)", "py-btw":"Between which whole numbers?", "py-which":"Which equation finds x?",
  "py-fctx":"Find a side in context", "py-prob":"Problems: draw it first", "py-fmis":"Spot the mistake (finding a side)",
  "py-clong":"Which side to test", "py-csq":"Square the sides and compare", "py-ctest":"Is it right-angled?", "py-ckind":"Right, acute or obtuse?", "py-cang":"Which angle is the right angle?",
  "py-triad":"Pythagorean triads", "py-tcomp":"Complete a triad", "py-cctx":"Right-angled? In context", "py-cmis":"Spot the mistake (the converse)"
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
function puzzleTag(){
  const P = Q.items.filter(it => it.puz);
  return P.length ? "puzzle:" + P.filter(it => it.puz.done && !it.puz.helped).length + "/" + P.length : null;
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), puzzleTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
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
  thm:{ sweet:`Click the hypotenuse, the areas of the squares on the sides, the proof as a puzzle (drag the pieces into the square on the hypotenuse), the theorem in symbols and in words. The model beside.`,
    mild:`Turned triangles, a shorter side's square, the tilted square on a grid, the puzzle, the theorem for other letters, spot the mistake. The model beside.`,
    medium:`The triangle's letters (PR² = PQ² + QR²), side lengths to square, the tilted square, ladders, ramps and screens, mistakes. The model on request.`,
    spicy:`Words only (∠Q = 90°, which side?), a side from two areas, the theorem rearranged, contexts, mistakes. No model.` },
  side:{ sweet:`Pythagorean triads: the hypotenuse (add the squares) and a shorter side (take one away), with a frame for x² and then x, and which equation finds x. The model beside, with the calculator's keys.`,
    mild:`Any whole-number sides: answers to 1 decimal place, between which whole numbers, turned triangles, a ladder or a ramp, spot the mistake. The model beside.`,
    medium:`Decimal sides, 1 or 2 decimal places, exact answers as square roots (√41), contexts and problems in words. The model on request.`,
    spicy:`Exact and decimal answers, problems to draw first (a park, a tent, a map, a garden bed, a box), contexts, mistakes. No model.` },
  conv:{ sweet:`Which side to test, square the sides and compare, is it right-angled? (with the reason), is it a Pythagorean triad? The model beside.`,
    mild:`The sides in any order, multiples of triads, complete a triad, spot the mistake. The model beside.`,
    medium:`Decimal sides, right, acute or obtuse, which angle is the right angle (PQ, QR, PR), builders and shade sails, triads and mistakes. The model on request.`,
    spicy:`All of these, harder: bigger triads to complete, contexts, mistakes. No model.` },
  mix:{ sweet:`The hypotenuse and the theorem, finding a side and the converse, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, with decimals, exact answers and problems in words. The models on request.`, spicy:`The hardest of all three. No model.` }
};
const SUB = { thm:"Ten questions on the hypotenuse, the squares on the sides and Pythagoras' theorem in symbols and words.",
  side:"Ten questions finding a side of a right-angled triangle with Pythagoras' theorem.", conv:"Ten questions on the converse (is it right-angled?) and Pythagorean triads.",
  mix:"Ten questions: the hypotenuse and the theorem, finding a side, and the converse." };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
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
window.__PYQ__ = { Q, CFG, MS, ENG, PLANS, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, markSurd, readNum, readSurd, bindTri,
  modelNext, modelBack, limitStep, paintModel, modelTag, puzzleTag, loadModel, Calc, PY, rd, startIdx, puzPlace, puzAuto,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
