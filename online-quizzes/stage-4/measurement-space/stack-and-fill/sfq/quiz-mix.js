/* =====================================================================
   STACK AND FILL — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/stack-and-fill-quiz/parts/*.js + the engine of the
   teaching tool Stack and Fill, wrapped in a factory (ENG.saf) by
   tools/stack-and-fill-quiz/build.py. Fix the engine in the tool, then
   re-run build.py.

   Four pages, one engine (window.SFQ.scope): Views and Prisms (vp) ·
   Cylinders and Capacity (cc) · Missing Lengths and Problems (mp) ·
   Mixed (mix). Each runs Sweet to Spicy, ten questions, Stage 4,
   MA4-VOL-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking, every number the model works out reads "?" (so it
   shows how, not how much) and it stops before the answer; after checking
   it all unlocks, and a wrong first answer plays it to the end. Sweet and
   Mild: beside the question. Medium: on request (recorded). Spicy: no
   model until the question is checked.

   VIEWS (Jeff, 23 Dec 2026): at Sweet and Mild students CHOOSE the view
   from pictures; from Medium they DRAW it, by clicking squares on a grid.
   A drawing is right wherever it sits on the grid. From Medium a solid is
   also BUILT on the board from its three views (any building that fits).

   THE CROSS-SECTION FIRST: at Sweet and Mild a question on a prism that
   isn't a box starts on the board. The student clicks the face that is the
   same all the way through, and only then do the answer boxes open. A
   side is refused with its reason; after one wrong try "Show me" gives it.
   It never costs a mark, but how many were right first time is recorded
   (faces:n/m).

   Answers: a number (whole, or to 1 or 2 decimal places; several boxes at
   Sweet and Mild, one for each step), a choice, a drawing, a building, or
   a unit for each thing. Spicy has some exact volumes in terms of π. The
   questions ask students to APPLY what the teaching tool shows. The
   calculator is always there. Only the FIRST check scores; an empty or
   unreadable check, or a nudge (not rounded yet, 3.14 used for π), is
   free; Next on an unanswered question counts as wrong. Nothing typed is
   ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"stack-and-fill-mixed-student-quiz", title:"Volume and Capacity: Mixed", short:"Mixed", mastery:"stack-and-fill-mixed" }, window.SFQ || {});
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
   HIDING THE ANSWER — the tools pass every value they work out (v:…)
   through HIDE. Until the question is checked a value reads "?" (the
   model shows how, with the numbers going in, and the student works them
   out), except the ones a question lets through (it.show) or changes
   (it.mask). The lengths and prices we are given never go through HIDE.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it) return s;
  /* the words of a step, and what the board asks: a question can say them in its own way, before and after it is checked */
  if(k.startsWith("tip:")){ const id = k.slice(4); const z = it.tips && it.tips[id]; return z == null ? s : typeof z === "function" ? z(!!it.settled, s) : z; }
  if(k.startsWith("ask:")){ if(it.asks && it.asks[k.slice(4)] != null) return typeof it.asks[k.slice(4)] === "function" ? it.asks[k.slice(4)]() : it.asks[k.slice(4)]; return s; }
  if(it.settled || !k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && it.mq.giv !== "d" && it.mq.k !== "sh") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find; plain: no unit cubes drawn on the solid. On the step where a face is chosen,
   the face under the pointer and the one chosen are lit */
let SCN = null;
function sceneFor(sp, v, E0, k){
  if(!E0 || !E0.S.q) return sp;
  const o = SCN, S = E0.S, G = E0.G, open = MQ && !MQ.settled; let out = sp;
  if(k >= 0 && E0.ST[k] && E0.ST[k].id === "faceq" && typeof E0.facesNow === "function"){
    G.hit = E0.facesNow();
    [[S.hv, "rgba(219,39,119,.16)", "#db2777", "fcH"], [S.pick, S.pick === "cap" ? "rgba(21,128,61,.2)" : "rgba(220,38,38,.14)", S.pick === "cap" ? "#15803d" : "#dc2626", "fcP"]].forEach(([id, f, c, key]) => { const h = id && G.hit.find(x => x.id === id); if(h) out.push(E0.pgS(key, h.P, { fill:f, c, sw:3.6, z:2 })); });
  }
  /* building from the views: the tool says which view matches; the quiz waits for Check */
  if(open && v.edit) out.forEach(s => { if(/^t(front|right|top)$/.test(s.k || "")) s.c = E0.COL.muted; });
  if(!o) return out;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(z => z === s.k || (z.endsWith("*") && s.k.startsWith(z.slice(0, -1))))));
  if(o.plain) out.forEach(s => { if(s.t === "w" && s.gs && s.k === "so") s.go = 0; });
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && (!MQ || !MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; s.fs = G.u * 1.5; } });
  return out;
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor, scene:(sp, v, e, k) => sceneFor(sp, v, ENG[e], k),
  redraw:() => { if(typeof engineRedraw === "function") engineRedraw(); },
  wake:() => { if(typeof wake === "function") wake(); },
  keys:k => { Calc.play(k); },
  /* a tool's own listeners (cut, drag, click) only hear the board while that tool is on it and its step is live */
  on:(eng, id, type, fn) => { const el = document.getElementById(id); if(el) el.addEventListener(type, e => { if(typeof boardLive === "function" && boardLive(eng, id)) fn(e); }); }
};

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.saf = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const wake = () => HOOK.wake();
  const buildWork = () => {};
  const playOn = keys => HOOK.keys(keys);
  let qKey = 0, storySig = "", hintKey = "", workFit = "";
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
     NUMBERS, EXACT AREAS (a + bπ) AND FLAT SHAPES (DOM-free), from Cut It Up
     ===================================================================== */
  const PI = Math.PI, D2R = PI / 180, EPS = 1e-6;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-7;
  const rx = x => Math.round(x * 1e8) / 1e8;
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
  const group = ip => ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
  /* a number as it is written: up to 3 decimal places, no trailing zeros, a real minus */
  function vs(x){
    let t = (Math.round(Math.abs(x) * 1000) / 1000).toFixed(3).replace(/\.?0+$/, "");
    const [ip, dp] = t.split(".");
    return (x < 0 && +t !== 0 ? MINUS : "") + group(ip) + (dp ? "." + dp : "");
  }
  const fx = (x, dp) => { const t = (Math.round((Math.abs(x) + 1e-10) * 10 ** dp) / 10 ** dp).toFixed(dp), [ip, d] = t.split("."); return (x < 0 && +t !== 0 ? MINUS : "") + group(ip) + (d ? "." + d : ""); };
  const dpOf = x => { for(let d = 0; d < 7; d++) if(isInt(x * 10 ** d)) return d; return 9; };
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ [a, b] = [b, a % b]; } return a || 1; };
  /* money: whole dollars, or dollars and cents */
  const money = x => "$" + (isInt(x * 100) && isInt(x) ? vs(x) : fx(x, 2));

  /* ---------------- exact areas: a + bπ ---------------- */
  const EX = (a, b) => ({ a:rx(a || 0), b:b || 0 });
  const exAdd = (p, q, s) => EX(p.a + (s || 1) * q.a, p.b + (s || 1) * q.b);
  const exMul = (p, k) => EX(p.a * k, p.b * k);
  const exVal = e => e.a + e.b * PI;
  const exSum = L => L.reduce((t, p) => exAdd(t, p.area, p.sg), EX(0, 0));
  /* the number in front of π, as a decimal when it stops within 3 places, else as a fraction n/d */
  function piCo(b){
    const s = b < 0 ? -1 : 1, v = Math.abs(b);
    if(dpOf(rx(v)) <= 3) return { s, dec:rx(v) };
    for(let d = 2; d <= 720; d++) if(isInt(v * d)){ const n = Math.round(v * d), g = gcd(n, d); return { s, n:n / g, d:d / g }; }
    return { s, dec:Math.round(v * 1000) / 1000 };
  }
  /* as text: 24 + 8π, 100 − 25π, 8π/3. o.frac(n, d) lets the page draw a fraction */
  function exTxt(e, frac){
    const f = frac || ((n, d) => `${n}/${d}`);
    if(Math.abs(e.b) < 1e-9) return vs(e.a);
    const c = piCo(e.b), p = c.d ? f((c.n === 1 ? "" : vs(c.n)) + "π", vs(c.d)) : (c.dec === 1 ? "" : vs(c.dec)) + "π";
    if(Math.abs(e.a) < 1e-9) return (c.s < 0 ? MINUS : "") + p;
    if(e.a < 0 && c.s > 0) return `${p} ${MINUS} ${vs(-e.a)}`;
    return `${vs(e.a)} ${c.s < 0 ? MINUS : "+"} ${p}`;
  }
  /* the calculator's keys (the MMT-100AU's data-k names) for a + bπ */
  const numKeys = v => String(rx(v)).split("").map(c => c === "." ? "dot" : c === "-" ? "neg" : c);
  function exKeys(e){
    const c = piCo(e.b), co = c.d ? [...numKeys(c.n), "mul", "pi", "div", ...numKeys(c.d)] : c.dec === 1 ? ["pi"] : [...numKeys(c.dec), "mul", "pi"];
    if(Math.abs(e.b) < 1e-9) return numKeys(e.a);
    if(Math.abs(e.a) < 1e-9) return co;
    if(e.a < 0 && c.s > 0) return [...co, "sub", ...numKeys(-e.a)];
    return [...numKeys(e.a), c.s < 0 ? "sub" : "add", ...co];
  }
  const calcShow = f => { const s = Number(f.toPrecision(10)); return String(s).replace("-", MINUS); };

  /* ---------------- points and polygons ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const same = (p, q) => dist(p, q) < EPS;
  const polyArea = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s / 2; };
  const cenOf = P => { const A = polyArea(P); if(Math.abs(A) < 1e-9) return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
    let x = 0, y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / (6 * A), y / (6 * A)]; };
  const bbox = P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; };
  const ccw = P => polyArea(P) < 0 ? P.slice().reverse() : P.slice();
  const onSeg = (p, a, b) => { const L = dist(a, b); return L > EPS && Math.abs(dist(p, a) + dist(p, b) - L) < 1e-6; };
  /* no repeated corners, no corners in the middle of a straight side; anticlockwise */
  function clean(P){
    let Q = P.filter((p, i) => !same(p, P[(i + 1) % P.length]));
    Q = Q.filter((p, i) => { const a = Q[(i + Q.length - 1) % Q.length], b = Q[(i + 1) % Q.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-7; });
    return ccw(Q);
  }
  function inPoly(P, p){
    let c = false;
    for(let i = 0, j = P.length - 1; i < P.length; j = i++){
      const a = P[i], b = P[j];
      if(onSeg(p, a, b)) return false;
      if((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  const arcPts = (cx, cy, r, a0, a1, n) => { const out = []; n = n || Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9)) * 24; for(let i = 0; i <= n; i++){ const a = (a0 + (a1 - a0) * i / n) * D2R; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; };


  /* =====================================================================
     CUBE WORLD CORE (DOM-free): solids in space, looked at by an eye that turns. Boxes, prisms, cylinders and pieces of solids with flat
     faces are all BODIES: a list of faces, each with its corners in order (anticlockwise from outside). Bodies never pass through each
     other, so the order to draw them in is exact: two bodies are kept apart by a flat plane, and the one on our side of it is in front.
     World: x to the right, y away from us, z up. The Stack and Fill quizzes and worksheet will copy this section.
     ===================================================================== */
  const UNF = { "1/2":"½", "1/4":"¼", "3/4":"¾", "1/3":"⅓", "2/3":"⅔", "1/8":"⅛" };
  const add3 = (a, b, k) => { k = k == null ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }, mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len3 = a => Math.hypot(a[0], a[1], a[2]), nor3 = a => mul3(a, 1 / (len3(a) || 1)), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const lerp3 = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));

  /* ---------------- the eye: rows are to our right, up, and towards us ---------------- */
  const camM = (az, el) => { const ca = Math.cos(az * D2R), sa = Math.sin(az * D2R), ce = Math.cos(el * D2R), se = Math.sin(el * D2R); return [[ca, -sa, 0], [sa * se, ca * se, ce], [-sa * ce, -ca * ce, se]]; };
  const EYE = { home:[-31, 24], front:[0, 0], right:[-90, 0], back:[-180, 0], left:[-270, 0], top:[0, 90], high:[-31, 42], low:[-31, 14] };
  let VW = camM(-31, 24), CAZ = -31, CEL = 24;
  function cam(az, el){ CAZ = az; CEL = el; VW = camM(az, el); }
  const prj = p => [VW[0][0] * p[0] + VW[0][1] * p[1] + VW[0][2] * p[2], VW[1][0] * p[0] + VW[1][1] * p[1] + VW[1][2] * p[2]];

  /* ---------------- flat faces ---------------- */
  /* corners [x, y] and arcs { arc:[cx, cy, r, from, to] }, in order. cv: which side belongs to which curve (0: a straight side) */
  function faceOf(L){
    const out = [], cv = []; let c = 0;
    const put = (p, k) => { const n = out.length; if(n && same(out[n - 1], p)){ cv[n - 1] = k; return; } out.push([p[0], p[1]]); cv.push(k); };
    L.forEach(z => { if(z.arc){ c++; const A = arcPts(...z.arc); A.forEach((p, i) => put(p, i < A.length - 1 ? c : 0)); } else put(z, 0); });
    if(out.length > 1 && same(out[0], out[out.length - 1])){ out.pop(); cv.pop(); }
    if(polyArea(out) < 0){ out.reverse(); const k = cv.slice(); for(let i = 0; i < k.length; i++) cv[i] = k[(2 * k.length - 2 - i) % k.length]; }
    return { out, cv };
  }
  const rectF = (x0, y0, x1, y1) => faceOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const CIRC = (() => { const o = []; for(let i = 0; i < 72; i++) o.push([Math.cos(2 * PI * i / 72), Math.sin(2 * PI * i / 72)]); return o; })();
  const cirF = r => ({ out:CIRC.map(p => [p[0] * r, p[1] * r]), cv:CIRC.map(() => 1) });
  /* a regular polygon inside a circle of radius r, always with 72 corners so that one can grow into the next */
  const regF = (r, n) => { const V = i => { const a = 2 * PI * i / n + PI / n - PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; }, o = []; for(let i = 0; i < 72; i++){ const t = i * n / 72, j = Math.floor(t + 1e-9), f = t - j, a = V(j), b = V(j + 1); o.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); } return { out:o, cv:o.map(() => n > 40 ? 1 : 0), n }; };
  const convexF = f => { const P = f.out, n = P.length; return P.every((a, i) => { const b = P[(i + 1) % n], c = P[(i + 2) % n]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-6; }); };
  /* where the line x = c (ax 0) or y = c (ax 1) is inside a face: [[from, to], …] */
  function spans(P, ax, c){
    const X = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if((a[ax] <= c) !== (b[ax] <= c)) X.push(a[1 - ax] + (b[1 - ax] - a[1 - ax]) * (c - a[ax]) / (b[ax] - a[ax])); });
    X.sort((a, b) => a - b); const out = []; for(let i = 0; i + 1 < X.length; i += 2) if(X[i + 1] - X[i] > 1e-9) out.push([X[i], X[i + 1]]);
    return out;
  }
  /* sides in a face's plane, furthest first when d points towards us. None of them cross */
  function farFirst(L, d){
    const e = norm(d), s = [-e[1], e[0]], n = L.length, R = L.map(x => { const t = x.pts.map(p => dot2(p, s)); return { lo:Math.min(...t), hi:Math.max(...t) }; });
    const at = (x, c) => { const [a, b] = x.pts, u = dot2(a, s), v = dot2(b, s); if(Math.abs(u - v) < 1e-9) return (dot2(a, e) + dot2(b, e)) / 2; return dot2(a, e) + (dot2(b, e) - dot2(a, e)) * (c - u) / (v - u); };
    const pre = L.map(() => new Set());
    for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){
      const lo = Math.max(R[i].lo, R[j].lo), hi = Math.min(R[i].hi, R[j].hi); if(hi - lo < 1e-6) continue;
      const c = (lo + hi) / 2, a = at(L[i], c), b = at(L[j], c); if(Math.abs(a - b) < 1e-9) continue;
      if(a < b) pre[j].add(i); else pre[i].add(j);
    }
    return topo(n, i => pre[i]);
  }
  /* an order in which everything that must be drawn first is drawn first */
  function topo(n, pre, key){
    const left = []; for(let i = 0; i < n; i++) left.push(i); if(key) left.sort((a, b) => key(a) - key(b));
    const done = new Uint8Array(n), out = [];
    while(left.length){ let k = left.findIndex(i => { for(const a of pre(i)) if(!done[a]) return false; return true; }); if(k < 0) k = 0; const i = left.splice(k, 1)[0]; done[i] = 1; out.push(i); }
    return out;
  }

  /* ---------------- bodies ----------------
     bx: a box: at its lowest corner, sz its three lengths.   pr: a face pushed along: f, L, fr (the way it lies), at.   ph: any solid with flat faces: F its faces, at.
     ways of lying: where the face's own x and y go, and which way it is pushed. "front": the face is what we see from the front; "side": from the right */
  const FRM = { up:[[1, 0, 0], [0, 1, 0], [0, 0, 1]], front:[[1, 0, 0], [0, 0, 1], [0, -1, 0]], side:[[0, 1, 0], [0, 0, 1], [1, 0, 0]] };
  const toW = (b, x, y, z) => { const D = FRM[b.fr || "up"]; return [0, 1, 2].map(i => b.at[i] + D[0][i] * x + D[1][i] * y + D[2][i] * z); };
  /* standing on the ground, in the middle */
  function restAt(f, L, fr){ const b = bbox(f.out), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return fr === "front" ? [-cx, L / 2, -b.y0] : fr === "side" ? [-L / 2, -cx, -b.y0] : [-cx, -cy, 0]; }
  const BXF = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  /* a body's faces: P its corners, n which way it faces, sm: part of a curved surface, cap: an end of a prism (its own x, y in uv), sd: which side */
  function bodyF(s){
    if(s.t3 === "bx"){ const [x, y, z] = s.at, [w, d, h] = s.sz, C = [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z], [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], N = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]];
      return BXF.map((I, i) => ({ P:I.map(j => C[j]), n:N[i], bx:i })); }
    if(s.t3 === "ph") return s.F.map(f => ({ P:s.at && (s.at[0] || s.at[1] || s.at[2]) ? f.P.map(p => add3(p, s.at)) : f.P, n:f.n || (f.n = nrmOf(f.P)), sm:f.sm, cut:f.cut }));
    const D = FRM[s.fr || "up"], O = s.f.out, n = O.length, lo = O.map(p => toW(s, p[0], p[1], 0)), hi = O.map(p => toW(s, p[0], p[1], s.L)), out = [], mir = dot3(crs(D[0], D[1]), D[2]) < 0;
    const put = (P, nn, o) => out.push(Object.assign({ P:mir ? P.slice().reverse() : P, n:nn }, o));
    put(lo.slice().reverse(), mul3(D[2], -1), { cap:-1 }); put(hi, D[2], { cap:1 });
    for(let i = 0; i < n; i++){ const j = (i + 1) % n, e = norm(sub2(O[j], O[i])); put([lo[i], lo[j], hi[j], hi[i]], add3(mul3(D[0], e[1]), D[1], -e[0]), { sm:s.f.cv[i] > 0, sd:i }); }
    return out;
  }
  const nrmOf = P => { let n = [0, 0, 0]; for(let i = 1; i + 1 < P.length; i++) n = add3(n, crs(sub3(P[i], P[0]), sub3(P[i + 1], P[0]))); return nor3(n); };
  function boundsOf(s){
    if(s.t3 === "bx") return [s.at.slice(), add3(s.at, s.sz)];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; ptsOfB(s).forEach(p => { for(let i = 0; i < 3; i++){ if(p[i] < lo[i]) lo[i] = p[i]; if(p[i] > hi[i]) hi[i] = p[i]; } }); return [lo, hi];
  }
  function ptsOfB(s){ if(s.t3 === "bx"){ const o = []; for(let i = 0; i < 8; i++) o.push([s.at[0] + (i & 1 ? s.sz[0] : 0), s.at[1] + (i & 2 ? s.sz[1] : 0), s.at[2] + (i & 4 ? s.sz[2] : 0)]); return o; } if(s.t3 === "sh"){ const R = s.w / (2 * PI * Math.max(.002, s.b)), a = Math.min(s.w / 2, R) * (s.b > .5 ? 1 : 1), dp = s.b < .5 ? R * (1 - Math.cos(PI * s.b)) : 2 * R; return [[s.at[0] - a, s.at[1], s.at[2]], [s.at[0] + a, s.at[1] + Math.min(dp, 1e4), s.at[2] + s.h]]; }
    if(s.t3 === "ph") return s.F.flatMap(f => f.P).map(p => s.at ? add3(p, s.at) : p); return s.f.out.flatMap(p => [toW(s, p[0], p[1], 0), toW(s, p[0], p[1], s.L)]); }
  /* 1: b may hide a; −1: a may hide b; 0: neither (T points towards us) */
  function frontOf(a, b, T){
    let ab = true, ba = true, apart = false; const A = a._b, B = b._b;
    for(let i = 0; i < 3; i++){ if(A[1][i] <= B[0][i] + 1e-7){ apart = true; if(T[i] >= -1e-9) ab = false; if(T[i] <= 1e-9) ba = false; } else if(B[1][i] <= A[0][i] + 1e-7){ apart = true; if(T[i] >= -1e-9) ba = false; if(T[i] <= 1e-9) ab = false; } }
    if(!apart){
      const N = [a, b].flatMap(s => s.t3 === "bx" ? [] : bodyF(s).filter(f => !f.sm).map(f => f.n)); let ok = false;
      for(const n of N.slice(0, 40)){ const p = ptsOfB(a).map(q => dot3(q, n)), r = ptsOfB(b).map(q => dot3(q, n)), t = dot3(T, n); if(Math.max(...p) <= Math.min(...r) + 1e-6){ ok = true; if(t >= -1e-9) ab = false; if(t <= 1e-9) ba = false; } else if(Math.max(...r) <= Math.min(...p) + 1e-6){ ok = true; if(t >= -1e-9) ba = false; if(t <= 1e-9) ab = false; } }
      if(!ok) return 0;
    }
    return ab && !ba ? -1 : ba && !ab ? 1 : 0;                       /* ab: a may hide b */
  }
  /* the bodies, furthest first */
  function orderB(L){
    const T = VW[2], n = L.length, pre = L.map(() => []); L.forEach(s => { s._b = boundsOf(s); });
    for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){ const f = frontOf(L[i], L[j], T); if(f > 0) pre[j].push(i); else if(f < 0) pre[i].push(j); }
    return topo(n, i => pre[i], i => { const b = L[i]._b; return (dot3(b[0], T) + dot3(b[1], T)) / 2 + (L[i].dz || 0); }).map(i => L[i]);
  }

  /* ---------------- cutting a solid with flat faces ---------------- */
  /* the part of a convex solid with p·n ≤ c. The new face is marked cut */
  function clipB(F, n, c){
    const out = [], S = []; const put = p => { if(!S.some(q => len3(sub3(p, q)) < 1e-7)) S.push(p); };
    F.forEach(f => { const P = f.P, Q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = dot3(a, n) - c, v = dot3(b, n) - c; if(u <= 1e-9) Q.push(a); if(Math.abs(u) <= 1e-9) put(a); if((u < -1e-9 && v > 1e-9) || (u > 1e-9 && v < -1e-9)){ const x = lerp3(a, b, u / (u - v)); Q.push(x); put(x); } }); if(Q.length > 2 && !(Q.every(p => Math.abs(dot3(p, n) - c) < 1e-8))) out.push({ P:Q, n:f.n || nrmOf(f.P), sm:f.sm }); });
    if(S.length > 2 && out.length){ const m = mul3(S.reduce((a, b) => add3(a, b), [0, 0, 0]), 1 / S.length), X = nor3(sub3(S[0], m)), Y = crs(n, X); S.sort((a, b) => Math.atan2(dot3(sub3(a, m), Y), dot3(sub3(a, m), X)) - Math.atan2(dot3(sub3(b, m), Y), dot3(sub3(b, m), X))); out.push({ P:S, n:n.slice(), cut:true }); }
    return out;
  }
  /* the slice between two levels along n */
  const sliceB = (F, n, a, b) => clipB(clipB(F, n, b), mul3(n, -1), -a);
  const facesOf = s => bodyF(s).map(f => ({ P:f.P, n:f.n, sm:f.sm }));
  /* a solid that gets narrower: a face k0 times its size at the bottom and k1 times at the top */
  function taperF(f, h, k0, k1){ const O = f.out, n = O.length, lo = O.map(p => [p[0] * k0, p[1] * k0, 0]), hi = O.map(p => [p[0] * k1, p[1] * k1, h]), F = [{ P:lo.slice().reverse(), n:[0, 0, -1] }]; if(k1 > 1e-6) F.push({ P:hi, n:[0, 0, 1] });
    for(let i = 0; i < n; i++){ const j = (i + 1) % n, P = k1 > 1e-6 ? [lo[i], lo[j], hi[j], hi[i]] : [lo[i], lo[j], hi[i]]; F.push({ P, n:nrmOf(P), sm:f.cv[i] > 0 }); } return F; }

  /* ---------------- cube buildings: H[r][c] cubes in each stack, row 0 at the front, column 0 on the left ---------------- */
  const sumH = H => H.reduce((t, r) => t + r.reduce((a, b) => a + b, 0), 0);
  const colMax = H => H[0].map((x, c) => Math.max(...H.map(r => r[c]))), rowMax = H => H.map(r => Math.max(...r));
  const footOf = H => H.map(r => r.map(x => x > 0));
  const sameViews = (A, B) => colMax(A).join() === colMax(B).join() && rowMax(A).join() === rowMax(B).join() && footOf(A).join() === footOf(B).join();
  /* how much of a cube can be seen from the corner: how many of 432 points on its front, right and top faces have a clear line of sight */
  function seesOut(H, r, c, z){
    const T = camM(...EYE.home)[2], X = H[0].length, Z = Math.max(...H.flat()), clear = (x, y, w) => { for(let t = .003; ; t += .03){ const a = x + T[0] * t, b = y + T[1] * t, h = w + T[2] * t; if(a >= X || b < 0 || h >= Z) return true; const i = Math.floor(a), j = Math.floor(b); if(j < H.length && h < H[j][i]) return false; } };
    let n = 0; for(let i = 0; i < 12; i++) for(let j = 0; j < 12; j++){ const a = (i + .5) / 12, b = (j + .5) / 12; if(clear(c + a, r - 1e-4, z + b)) n++; if(clear(c + 1 + 1e-4, r + a, z + b)) n++; if(clear(c + a, r + b, z + 1 + 1e-4)) n++; } return n;
  }
  const cubeList = H => H.flatMap((R, r) => R.flatMap((h, c) => Array.from({ length:h }, (x, z) => [r, c, z])));
  /* the cubes that can't be seen from the corner at all */
  const hiddenOf = H => cubeList(H).filter(([r, c, z]) => !seesOut(H, r, c, z));
  /* where to write a number on the top of a stack so that it can be seen from the corner (null: nowhere) */
  function topSpot(H, r, c){
    const T = camM(...EYE.home)[2], h = H[r][c], on = (x, y, w) => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && j < H.length && i < H[0].length && w < H[j][i]; }, L = [];
    for(let a = .1; a < .95; a += .1) for(let b = .1; b < .95; b += .1){ let ok = true; for(let t = 0; t < 7 && ok; t += .05) if(on(c + a + T[0] * t, r + b + T[1] * t, h + .001 + T[2] * t)) ok = false; if(ok) L.push([a, b]); }
    if(L.length < 22) return null; const m = [0, 1].map(i => L.reduce((s, p) => s + p[i], 0) / L.length); return L.reduce((z, p) => dist(p, m) < dist(z, m) ? p : z, L[0]);
  }
  /* the most and the fewest cubes with these views: every stack is at most the smaller of its column's and its row's height */
  function limitsOf(H){
    const C = colMax(H), R = rowMax(H), F = footOf(H), M = H.map((r, i) => r.map((x, j) => F[i][j] ? Math.min(C[j], R[i]) : 0));
    /* fewest: 1 everywhere it stands, then the least extra so that every column and every row reaches its height */
    const cells = []; M.forEach((r, i) => r.forEach((m, j) => { if(m > 1) cells.push([i, j, m]); }));
    let best = null, bv = 1e9; const cur = M.map(r => r.map(m => m ? 1 : 0)), nC = C.map((h, j) => h > 1), nR = R.map(h => h > 1);
    const go = (k, sum) => { if(sum >= bv) return; if(k === cells.length){ if(colMax(cur).join() === C.join() && rowMax(cur).join() === R.join()){ bv = sum; best = cur.map(r => r.slice()); } return; }
      const [i, j, m] = cells[k]; [m, 1].forEach(x => { if(x === 1 && m === 1) return; cur[i][j] = x; go(k + 1, sum + x); cur[i][j] = 1; }); };
    go(0, sumH(cur) - cells.length); if(!best) best = H.map(r => r.slice());
    return { most:M, few:best };
  }

  /* ---------------- the questions (all contexts made up) ---------------- */
  const half = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? v + .5 : v; };
  const decQ = set => set.num === "dec" || (set.num === "mix" && Math.random() < .35);
  const givOf = set => set.giv === "mix" ? pick(["r", "r", "d"]) : set.giv;

  /* ---- tab 1: what we see ---- */
  /* a cube building where no stack is lost behind a taller one, and every view is different */
  function building(){
    for(let n = 0; n < 4000; n++){
      const Y = pick([2, 3, 3]), X = pick([2, 3, 3]), H = []; for(let r = 0; r < Y; r++){ H.push([]); for(let c = 0; c < X; c++) H[r].push(r === Y - 1 ? rnd(0, 3) : rnd(0, 3)); }
      let ok = sumH(H) >= 6 && sumH(H) <= 16 && Math.max(...H.flat()) >= 2; const F = footOf(H);
      for(let r = 1; r < Y && ok; r++) for(let c = 0; c < X; c++) if(H[r][c] < H[r - 1][c]) ok = false;
      if(ok && (F.some(r => !r.some(x => x)) || H[0].some((x, c) => !H.some(r => r[c])))) ok = false;
      if(ok && Y === X){ const a = colMax(H).join(), b = rowMax(H).join(); if(a === b) ok = false; }
      if(ok && rowMax(H).join() === rowMax(H).slice().reverse().join()) ok = false;             /* so that left and right matter */
      if(ok && colMax(H).join() === colMax(H).slice().reverse().join()) ok = false;
      if(ok){ const L = cubeList(H).map(([r, c, z]) => [seesOut(H, r, c, z), z === H[r][c] - 1]); if(!L.some(x => !x[0]) || L.some(([n, top]) => (n > 0 && n < 16) || (!n && top))) ok = false; }           /* some are hidden, all of them under cubes that we can see, and none shows only a sliver */
      if(ok) return H;
    } return [[1, 0, 2], [1, 1, 3], [2, 1, 3]];
  }
  /* views with more than one building that fits them */
  function puzzle(){
    for(let n = 0; n < 4000; n++){
      const Y = pick([2, 3]), X = 3, H = []; for(let r = 0; r < Y; r++){ H.push([]); for(let c = 0; c < X; c++) H[r].push(rnd(0, 3)); }
      const F = footOf(H); if(F.some(r => !r.some(x => x)) || H[0].some((x, c) => !H.some(r => r[c])) || Math.max(...H.flat()) < 2) continue;
      const L = limitsOf(H), a = sumH(L.few), b = sumH(L.most); if(b - a < 2 || b > 16 || a < 5) continue; if(rowMax(H).join() === rowMax(H).slice().reverse().join()) continue;
      return L.most.map(r => r.slice());
    } return [[1, 0, 2], [3, 0, 2]];
  }
  /* solids made of prisms. pc: the pieces, furthest names first */
  const PZ = (k, f, L, fr, at, ci) => ({ k, t3:"pr", f, L, fr:fr || "up", at:at || restAt(f, L, fr || "up"), ci:ci == null ? 1 : ci });
  const BX = (k, at, sz, ci) => ({ k, t3:"bx", at, sz, ci:ci == null ? 1 : ci });
  const COMB = {
    house:{ nm:"a triangular prism on a box", mk:() => ({ w:pick([5, 6]), d:pick([7, 8]), h:pick([3, 4]), t:pick([2, 3]) }), pc:q => [BX("a", [-q.w / 2, -q.d / 2, 0], [q.w, q.d, q.h]), PZ("b", faceOf([[0, 0], [q.w, 0], [q.w / 2, q.t]]), q.d, "front", [-q.w / 2, q.d / 2, q.h], 4)],
      say:{ front:"a triangle on a rectangle", right:"a rectangle on a rectangle: the sloping roof looks like a rectangle", top:"two rectangles that meet at the top of the roof" } },
    podium:{ nm:"a small box on a big box", mk:() => ({ w:pick([7, 8]), d:pick([4, 5]), h:pick([2, 3]), w2:pick([2, 3]), h2:pick([2, 3]) }), pc:q => [BX("a", [-q.w / 2, -q.d / 2, 0], [q.w, q.d, q.h]), BX("b", [-q.w / 2, -q.d / 2, q.h], [q.w2, q.d, q.h2], 4)],
      say:{ front:"a small rectangle on the left end of a long one", right:"a rectangle on a rectangle, just as wide", top:"two rectangles side by side" } },
    ramp:{ nm:"a box with a ramp beside it", mk:() => ({ w:pick([3, 4]), d:pick([4, 5]), h:pick([4, 5]), r:pick([4, 5]) }), pc:q => { const x = -(q.w + q.r) / 2; return [BX("a", [x, -q.d / 2, 0], [q.w, q.d, q.h]), PZ("b", faceOf([[0, 0], [q.r, 0], [0, q.h - 1]]), q.d, "front", [x + q.w, q.d / 2, 0], 4)]; },
      say:{ front:"a rectangle with a right-angled triangle beside it", right:"the ramp hides most of the box, so we see a rectangle with a thin strip of the box above it", top:"two rectangles side by side" } },
    tower:{ nm:"a cylinder on a box", mk:() => ({ w:pick([6, 7]), d:pick([6, 5]), h:pick([2, 3]), r:pick([2]), h2:pick([3, 4]) }), pc:q => [BX("a", [-q.w / 2, -q.d / 2, 0], [q.w, q.d, q.h]), PZ("b", cirF(q.r), q.h2, "up", [q.w / 2 - q.r, 0, q.h], 4)],
      say:{ front:"a rectangle standing on a rectangle: from the side a cylinder looks flat", right:"a rectangle standing in the middle of a rectangle", top:"a circle in a rectangle" } },
    steps:{ nm:"three boxes that make steps", mk:() => ({ w:pick([4, 5]), s:2, h:pick([1.5, 2]) }), pc:q => [0, 1, 2].map(i => BX("abc"[i], [-q.w / 2, -3 * q.s / 2 + i * q.s, 0], [q.w, q.s, q.h * (i + 1)], [1, 4, 3][i])),
      say:{ front:"three rectangles, one above another: the front of each step", right:"the steps, going up to the right", top:"three rectangles: the top of each step" } },
    ell:{ nm:"two boxes, one in front of the other", mk:() => ({ w:pick([7, 8]), d:3, h:pick([4, 5]), w2:3, d2:3, h2:2 }), pc:q => [BX("a", [-q.w / 2, 0, 0], [q.w, q.d, q.h]), BX("b", [-q.w / 2, -q.d2, 0], [q.w2, q.d2, q.h2], 4)],
      say:{ front:"a small rectangle inside the corner of a big one: we can't see that it is closer to us", right:"a low rectangle on the left with a taller one beside it", top:"an L-shape" } }
  };

  /* ---- tab 2: prisms ---- */
  /* a face to push along: its shape, how to find its area, the lengths to mark, and another way to see it */
  const lab = (p, q, v, o) => Object.assign({ p, q, v }, o || {});
  const PF = {
    tri:{ nm:"triangular prism", sh:"triangle", mk:dec => { const x = pick([0, .5, .5, .35]), b = rnd(x ? 5 : 3, 8); return { b, h:half(3, x ? Math.min(6, b - 1) : 6, dec), x }; }, f:p => faceOf([[0, 0], [p.b, 0], [p.b * p.x, p.h]]), A:p => rx(p.b * p.h / 2), aT:p => `½ × ${vs(p.b)} × ${vs(p.h)}`, bad:p => [`${vs(p.b)} × ${vs(p.h)}`, "is the area of a rectangle. A triangle is half of it", "a rectangle"],
      labs:p => [lab([0, 0], [p.b, 0], p.b), p.x ? lab([p.b * p.x, 0], [p.b * p.x, p.h], p.h, { ins:true }) : lab([0, 0], [0, p.h], p.h)] },
    trap:{ nm:"trapezoidal prism", sh:"trapezium", mk:dec => { const a = rnd(5, 9), b = rnd(2, a - 2); return { a, b, h:half(2, 5, dec), x:pick([0, .5]) }; }, f:p => { const e = (p.a - p.b) * p.x; return faceOf([[0, 0], [p.a, 0], [e + p.b, p.h], [e, p.h]]); }, A:p => rx((p.a + p.b) * p.h / 2), aT:p => `½ × (${vs(p.a)} + ${vs(p.b)}) × ${vs(p.h)}`, bad:p => [`${vs(p.a)} × ${vs(p.h)}`, "is the area of a rectangle, as if the two parallel sides were the same length", "a rectangle"],
      labs:p => { const e = (p.a - p.b) * p.x; return [lab([0, 0], [p.a, 0], p.a), lab([e, p.h], [e + p.b, p.h], p.b), e ? lab([e, 0], [e, p.h], p.h, { ins:true }) : lab([0, 0], [0, p.h], p.h)]; } },
    para:{ nm:"parallelogram prism", sh:"parallelogram", mk:() => { const [x, h, s] = pick([[3, 4, 5], [3, 4, 5], [1.5, 2, 2.5]]); return { b:rnd(4, 7), h, x, s }; }, f:p => faceOf([[0, 0], [p.b, 0], [p.b + p.x, p.h], [p.x, p.h]]), A:p => rx(p.b * p.h), aT:p => `${vs(p.b)} × ${vs(p.h)}`, bad:p => [`${vs(p.b)} × ${vs(p.s)}`, "uses the sloping side, not the perpendicular height", "the sloping side"],
      labs:p => [lab([0, 0], [p.b, 0], p.b), lab([p.x, 0], [p.x, p.h], p.h, { ins:true }), lab([0, 0], [p.x, p.h], p.s)] },
    ell:{ nm:"L-shaped prism", sh:"L-shape", mk:() => { const w = rnd(4, 7), h = rnd(4, 6); return { w, h, a:rnd(1, w - 2), b:rnd(1, h - 2) }; }, f:p => faceOf([[0, 0], [p.w, 0], [p.w, p.b], [p.a, p.b], [p.a, p.h], [0, p.h]]), A:p => rx(p.a * p.h + (p.w - p.a) * p.b), aT:p => `${vs(p.a)} × ${vs(p.h)} + ${vs(p.w - p.a)} × ${vs(p.b)}`, bad:p => [`${vs(p.w)} × ${vs(p.h)}`, "is the area of the whole rectangle around the L", "the whole rectangle"],
      labs:p => [lab([0, 0], [p.w, 0], p.w), lab([0, 0], [0, p.h], p.h), lab([0, p.h], [p.a, p.h], p.a), lab([p.w, 0], [p.w, p.b], p.b)] }
  };
  /* tab 2's third kind: can it be cut into slices that are all the same? */
  const hexF = r => { const o = []; for(let i = 0; i < 6; i++) o.push([r * Math.cos(PI / 3 * i), r * Math.sin(PI / 3 * i)]); return faceOf(o); };
  const PR3 = (f, L, fr) => PZ("so", f, L, fr);
  const SL = {
    tri:{ nm:"a triangular prism", yes:true, way:"y", wrong:"x", P:() => [PR3(faceOf([[0, 0], [6, 0], [2.4, 4.4]]), 7, "front")], face:"triangle", bad:"rectangles of different heights" },
    hex:{ nm:"a hexagonal prism", yes:true, way:"z", wrong:"x", P:() => [PR3(hexF(3.2), 5, "up")], face:"hexagon", bad:"rectangles, and some are narrower" },
    cyl:{ nm:"a cylinder", yes:true, way:"x", wrong:"z", P:() => [PR3(cirF(2.6), 7, "side")], face:"circle", bad:"rectangles, wide in the middle and narrow at the top and bottom" },
    wedge:{ nm:"a trapezoidal prism", yes:true, way:"x", wrong:"y", P:() => [PR3(faceOf([[0, 0], [6, 0], [4.2, 3.6], [0, 3.6]]), 7, "side")], face:"trapezium", bad:"rectangles, and some are lower" },
    pyr:{ nm:"a square pyramid", yes:false, way:"z", wrong:"x", P:() => [{ k:"so", t3:"ph", at:[0, 0, 0], ci:1, F:taperF(rectF(-3.2, -3.2, 3.2, 3.2), 6, 1, 0) }], face:"square" },
    cone:{ nm:"a cone", yes:false, way:"z", wrong:"x", P:() => [{ k:"so", t3:"ph", at:[0, 0, 0], ci:1, F:taperF(cirF(3.2), 6.4, 1, 0) }], face:"circle" },
    tub:{ nm:"a tub that is wider at the top", yes:false, way:"z", wrong:"x", P:() => [{ k:"so", t3:"ph", at:[0, 0, 0], ci:1, F:taperF(rectF(-3.6, -2.6, 3.6, 2.6), 4.6, .62, 1) }], face:"rectangle" }
  };
  const WAY = { x:{ n:[1, 0, 0], t:"left to right", i:0 }, y:{ n:[0, 1, 0], t:"front to back", i:1 }, z:{ n:[0, 0, 1], t:"bottom to top", i:2 } };

  /* ---- tab 4: units, each as so many millilitres ---- */
  const ML = { "mm³":.001, "cm³":1, "m³":1e6, mL:1, L:1000, kL:1e6, ML:1e9 };
  /* the cubes: e, the edge in centimetres */
  const CUBE = [{ id:"mm", e:.1, ed:"1 mm", v:"1 mm³", c:"" }, { id:"cm", e:1, ed:"1 cm", v:"1 cm³", c:"1 mL" }, { id:"dm", e:10, ed:"10 cm", v:"1000 cm³", c:"1 L" }, { id:"m", e:100, ed:"1 m", v:"1 m³", c:"1 kL" }, { id:"dam", e:1000, ed:"10 m", v:"1000 m³", c:"1 ML" }];
  const cubeOf = u => ({ "mm³":0, "cm³":1, mL:1, L:2, "m³":3, kL:3, ML:4 })[u];
  const NAMEU = { "mm³":"cubic millimetres", "cm³":"cubic centimetres", "m³":"cubic metres", mL:"millilitres", L:"litres", kL:"kilolitres", ML:"megalitres" };
  const CONV = {
    vol:[["cm³", "mm³", [2, 3.5, 4, .4, 12, .25]], ["mm³", "cm³", [4500, 800, 25000, 6000, 750]], ["m³", "cm³", [2, .5, 1.5, .08, 3]], ["cm³", "m³", [250000, 3000000, 45000, 600000]]],
    cap:[["cm³", "mL", [250, 600, 1200]], ["cm³", "L", [2000, 750, 4500, 36000]], ["L", "cm³", [2, 1.5, .6, 5]], ["m³", "L", [2, .5, 3.2, 1.25]], ["L", "m³", [5000, 750, 2400, 60000]], ["m³", "kL", [4, 2.5, 30]], ["kL", "L", [3, 1.5, .8]], ["mL", "L", [375, 1250, 4000]], ["ML", "kL", [2, .5, 1.5]], ["kL", "m³", [5, 7.5, 22]]]
  };
  const THING = [["A teaspoon", 5, "mL"], ["A can of drink", 375, "mL"], ["A cup", 250, "mL"], ["A kettle", 1.7, "L"], ["A bucket", 9, "L"], ["A bath", 150, "L"], ["A car's fuel tank", 50, "L"], ["A rainwater tank beside a house", 5, "kL"], ["A backyard swimming pool", 45, "kL"], ["An Olympic swimming pool", 2.5, "ML"], ["A dam on a farm", 3, "ML"],
    ["A grain of rice", 20, "mm³"], ["A lunch box", 1500, "cm³"], ["A house brick", 1900, "cm³"], ["A classroom", 200, "m³"], ["The back of a removal truck", 40, "m³"]];
  const UOPT = u => /³/.test(u) ? ["mm³", "cm³", "m³"] : ["mL", "L", "kL", "ML"];

  /* ---- tab 6: in context ---- */
  const CTX = {
    tank:{ mk:() => ({ w:pick([60, 80, 90, 100]), d:pick([30, 35, 40]), h:pick([40, 45, 50]), g:5 }), u:"cm", nm:"A fish tank",
      ask:q => `A fish tank is ${vs(q.w)} cm long, ${vs(q.d)} cm wide and ${vs(q.h)} cm high. The water is ${vs(q.g)} cm below the top. How many litres of water are in the tank?` },
    slab:{ mk:() => ({ w:pick([4, 5, 6, 8]), d:pick([2.5, 3, 3.5, 4]), t:pick([100, 120, 150]), rate:pick([280, 300, 320]) }), u:"m", nm:"A concrete slab",
      ask:q => `A concrete slab for a shed is ${vs(q.w)} m long, ${vs(q.d)} m wide and ${vs(q.t)} mm thick. Concrete costs ${money(q.rate)} for each cubic metre. How much does the concrete cost?` },
    rain:{ mk:() => ({ w:pick([8, 10, 12]), d:pick([5, 6, 7]), mm:pick([10, 15, 20, 25]), r:pick([1, 1.2, 1.5]) }), u:"m", nm:"Rain on a roof",
      ask:q => `${vs(q.mm)} mm of rain falls on a flat roof that is ${vs(q.w)} m long and ${vs(q.d)} m wide. All of the water runs into a rainwater tank. The tank is a cylinder with a radius of ${vs(q.r)} m. How many litres go into the tank, and how much does its water level rise?` },
    rise:{ mk:() => ({ w:pick([20, 25, 30]), d:pick([10, 15, 20]), y:pick([8, 10, 12]), up:pick([2, 3, 4, 1.5, 2.5]) }), u:"cm", nm:"A rock in the water",
      ask:q => `A tank has a base ${vs(q.w)} cm by ${vs(q.d)} cm, and the water in it is ${vs(q.y)} cm deep. A rock is lowered in until it is under the water, and the level rises to ${vs(q.y + q.up)} cm. What is the volume of the rock?` },
    pour:{ mk:() => { const [a, h, w, d] = pick([[10, 18, 30, 20], [10, 20, 25, 20], [8, 25, 20, 16], [10, 24, 30, 20], [12, 20, 24, 20]]); return { a, h, w, d }; }, u:"cm", nm:"From a carton to a tray",
      ask:q => `A full carton has a square base ${vs(q.a)} cm by ${vs(q.a)} cm, and it is ${vs(q.h)} cm high. All of the milk is poured into a tray with a base ${vs(q.w)} cm by ${vs(q.d)} cm. How deep is the milk in the tray?` },
    fill:{ mk:() => ({ w:pick([6, 7, 8]), d:pick([3, 3.5, 4]), h:pick([1.2, 1.4, 1.5]), rate:pick([20, 25, 30]) }), u:"m", nm:"Filling a pool",
      ask:q => `A swimming pool is a rectangular prism ${vs(q.w)} m long, ${vs(q.d)} m wide and ${vs(q.h)} m deep. A hose puts in ${vs(q.rate)} litres each minute. How many hours does it take to fill the pool?` }
  };

  function makeQ(tab, set){
    const dec = decQ(set), u = pick(["cm", "cm", "m"]);
    if(tab === 1){ const k = set.s1 === "mix" ? pick(["cb", "cb", "ps", "bv"]) : set.s1; if(k === "cb") return { tab:1, k, H:building(), u:"cm" }; if(k === "bv") return { tab:1, k, H:puzzle(), u:"cm" }; const c = pick(Object.keys(COMB)); return Object.assign({ tab:1, k, c, u:"cm" }, COMB[c].mk()); }
    if(tab === 2){ const k = set.s2 === "mix" ? pick(["bx", "pr", "pr", "pr", "sl"]) : set.s2; if(k === "bx") return { tab:2, k, w:rnd(3, 6), d:rnd(2, 4), h:rnd(3, 6), u }; if(k === "sl") return { tab:2, k, c:pick(Object.keys(SL)), u:"cm" }; const c = pick(Object.keys(PF)); return { tab:2, k, c, p:PF[c].mk(dec), L:rnd(5, 11), fr:pick(["front", "front", "side"]), u }; }
    if(tab === 3){ const k = set.s3 === "mix" ? pick(["cy", "cy", "cy", "wm", "sh"]) : set.s3;
      if(k === "cy") return { tab:3, k, r:half(2, 6, dec), h:rnd(4, 14), giv:givOf(set), u };
      if(k === "wm"){ const r = rnd(2, 4), m = pick([2, 2, 1.5]), h = rnd(4, 7) * 2; return { tab:3, k, r, h, r2:rx(r * m), h2:pick([h / 2, h / 2, m === 2 ? h / 4 : h / 2]), u:"cm" }; }
      const [a, b] = pick([[29.7, 21], [30, 20], [40, 25], [36, 24]]); return { tab:3, k:"sh", a, b, u:"cm" }; }
    if(tab === 4){ const k = set.s4 === "mix" ? pick(["vol", "cap", "cap", "ch"]) : set.s4; if(k === "ch"){ const i = rnd(0, THING.length - 1); return { tab:4, k, i }; } const [a, b, L] = pick(CONV[k]); return { tab:4, k, a, b, n:pick(L) }; }
    if(tab === 5){ const k = set.s5 === "mix" ? pick(["h", "L", "A", "e", "ch", "cr"]) : set.s5 === "box" ? pick(["h", "e"]) : set.s5 === "pris" ? pick(["L", "A"]) : pick(["ch", "cr"]);
      if(k === "h") return { tab:5, k, w:rnd(3, 9), d:rnd(2, 6), h:half(2, 9, dec), u }; if(k === "e") return { tab:5, k, e:rnd(2, 10), u };
      if(k === "L" || k === "A"){ const c = k === "L" ? pick(["tri", "trap", "ell"]) : pick(["tri", "trap", "para", "ell"]); return { tab:5, k, c, p:PF[c].mk(false), L:rnd(4, 12), fr:"front", u }; }
      return { tab:5, k, r:rnd(2, 8), h:rnd(3, 14), u }; }
    const c = set.s6 === "cap" ? pick(["tank", "rain", "fill"]) : set.s6 === "lev" ? pick(["rise", "pour", "rain"]) : pick(Object.keys(CTX)); return Object.assign({ tab:6, k:c }, CTX[c].mk(), { u:CTX[c].u });
  }
  const DEFQ = {
    1:() => ({ tab:1, k:"cb", H:[[1, 0, 2], [1, 1, 3], [2, 1, 3]], u:"cm" }),
    2:() => ({ tab:2, k:"bx", w:4, d:3, h:5, u:"cm" }),
    3:() => ({ tab:3, k:"cy", r:3, h:5, giv:"r", u:"cm" }),
    4:() => ({ tab:4, k:"vol", a:"cm³", b:"mm³", n:3.5 }),
    5:() => ({ tab:5, k:"h", w:4, d:3, h:5, u:"cm" }),
    6:() => ({ tab:6, k:"tank", w:80, d:30, h:40, g:5, u:"cm" })
  };
  const qSig = q => JSON.stringify(Object.keys(q).filter(k => k !== "own").sort().map(k => [k, q[k]]));

  /* ---------------- everything worked out from a question ---------------- */
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const cubesOf = (H, o) => { const L = [], X = H[0].length, Y = H.length; H.forEach((R, r) => R.forEach((h, c) => { for(let z = 0; z < h; z++) L.push(Object.assign({ k:`c${r}${c}${z}`, t3:"bx", at:[c - X / 2, r - Y / 2, z], sz:[1, 1, 1], ci:1, sw:1.7, rcz:[r, c, z] }, o || {})); })); return L; };
  function derive(q){
    const R = { q, u:q.u || "" }, t = q.tab;
    if(t === 1){
      if(q.k === "ps"){ R.C = COMB[q.c]; R.P = R.C.pc(q); }
      else { const H = q.H; R.n = sumH(H); R.V = R.n; R.val = R.n; R.col = colMax(H); R.row = rowMax(H); R.hid = hiddenOf(H); R.see = R.n - R.hid.length; R.st = H.flat().filter(x => x).length; if(q.k === "bv"){ const L = limitsOf(H); R.most = L.most; R.few = L.few; R.nm = sumH(L.most); R.nf = sumH(L.few); } }
      return R;
    }
    if(t === 2 || (t === 5 && !["ch", "cr"].includes(q.k))){
      if(q.k === "bx" || q.k === "h"){ R.A = rx(q.w * q.d); R.aT = `${vs(q.w)} × ${vs(q.d)}`; R.L = q.h; R.V = rx(R.A * q.h); }
      else if(q.k === "e"){ R.A = q.e * q.e; R.L = q.e; R.V = q.e ** 3; }
      else if(q.k === "sl"){ R.C = SL[q.c]; R.P = R.C.P(); return R; }
      else { R.F = PF[q.c]; R.f = R.F.f(q.p); R.A = R.F.A(q.p); R.aT = R.F.aT(q.p); R.L = q.L; R.V = rx(R.A * q.L); }
      R.val = R.V; return R;
    }
    if(t === 3 || t === 5){
      if(q.k === "sh"){ R.r = q.a / (2 * PI); R.h = q.b; R.r2 = q.b / (2 * PI); R.h2 = q.a; } else { R.r = q.r; R.h = q.h; if(q.k === "wm"){ R.r2 = q.r2; R.h2 = q.h2; } }
      if(q.k === "sh"){ R.val = PI * R.r * R.r * R.h; R.val2 = PI * R.r2 * R.r2 * R.h2; R.pi = true; return R; }
      R.A = EX(0, q.r * q.r); R.V = exMul(R.A, q.h); R.V.b = rx(R.V.b); R.val = exVal(R.V); R.pi = true; if(q.k === "wm"){ R.A2 = EX(0, q.r2 * q.r2); R.V2 = exMul(R.A2, q.h2); R.V2.b = rx(R.V2.b); R.val2 = exVal(R.V2); }
      if(t === 5) R.Vg = q.Vg || Math.round(R.val * 10) / 10;
      R.keys = q.k === "ch" ? [...numKeys(R.Vg), "div", "po", "pi", "mul", ...numKeys(q.r), "sq", "pc", "eq"] : q.k === "cr" ? ["sqrt", ...numKeys(R.Vg), "div", "po", "pi", "mul", ...numKeys(q.h), "pc", "eq"] : ["pi", "mul", ...numKeys(q.r), "sq", "mul", ...numKeys(q.h), "eq"]; if(q.k === "wm") R.keys2 = ["pi", "mul", ...numKeys(q.r2), "sq", "mul", ...numKeys(q.h2), "eq"]; return R;
    }
    if(t === 4){
      if(q.k === "ch"){ [R.t, R.n, R.un] = THING[q.i]; R.opt = UOPT(R.un); return R; }
      R.f = ML[q.a] / ML[q.b]; R.val = rx(q.n * R.f); R.mul = R.f >= 1; R.fac = R.mul ? Math.round(R.f) : Math.round(1 / R.f); return R;
    }
    const c = q.k; R.C = CTX[c];
    if(c === "tank"){ R.y = q.h - q.g; R.A = q.w * q.d; R.V = R.A * R.y; R.lit = R.V / 1000; R.val = R.lit; }
    if(c === "slab"){ R.t = q.t / 1000; R.A = rx(q.w * q.d); R.V = rx(R.A * R.t); R.cost = Math.round(R.V * q.rate * 100) / 100; R.val = R.cost; }
    if(c === "rain"){ R.t = q.mm / 1000; R.A = q.w * q.d; R.V = rx(R.A * R.t); R.lit = Math.round(R.V * 1000); R.up = R.V / (PI * q.r * q.r); R.val = R.lit; R.keys = [...numKeys(R.V), "div", "po", "pi", "mul", ...numKeys(q.r), "sq", "pc", "eq"]; }
    if(c === "rise"){ R.A = q.w * q.d; R.V = rx(R.A * q.up); R.val = R.V; }
    if(c === "pour"){ R.V = q.a * q.a * q.h; R.A = q.w * q.d; R.y = rx(R.V / R.A); R.val = R.y; }
    if(c === "fill"){ R.A = rx(q.w * q.d); R.V = rx(R.A * q.h); R.lit = Math.round(R.V * 1000); R.min = R.lit / q.rate; R.val = R.min / 60; }
    return R;
  }
  function okQ(q){
    const R = derive(q), t = q.tab;
    if(t === 1) return { ok:true };
    if(t === 2 && q.k !== "sl" || t === 5 && ["h", "L", "A"].includes(q.k)){ if(dpOf(R.A) > 2 || dpOf(R.V) > 2) return { ok:false }; if(q.p){ const b = bbox(R.f.out); if(q.L / Math.max(b.x1, b.y1) > 2.6 || q.L / Math.max(b.x1, b.y1) < .5) return { ok:false }; } if(q.k === "bx" && !q.own && q.w * q.d + q.w * q.h + q.d * q.h === R.V) return { ok:false }; if(q.k === "h" && (q.h / Math.max(q.w, q.d) > 2.2 || q.h / Math.max(q.w, q.d) < .35)) return { ok:false }; return { ok:true }; }
    if((q.k === "cy" || q.k === "ch" || q.k === "cr") && (q.h / q.r > 4 || q.h / q.r < .7)) return { ok:false };
    if(q.k === "wm"){ if(q.h / q.r > 5 || q.h2 / q.r2 < .5 || dpOf(q.r2) > 1) return { ok:false }; }
    if(t === 4 && q.k !== "ch" && dpOf(R.val) > 3) return { ok:false };
    if(q.k === "slab" && dpOf(R.V) > 3) return { ok:false };
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5, 6];
  const S = { set:{ tab:1, s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", s6:"mix", giv:"mix", num:"whole", ans:"dec", dp:1, pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, fvs:{}, fvT:null, looks:{}, look:null, lk:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;
  const dpWords = dp => dp === 1 ? "1 decimal place" : "2 decimal places";

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const CUB = x => `<span class="rad"><span class="rix">3</span><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SENT = t => ({ sent:t });
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const CU = x => `<span class="nw">${x}<span class="sp">3</span></span>`;
  const UNB = Object.fromEntries(Object.entries(UNF).map(([k, v]) => [v, k]));
  const toH = t => t.replace(/√([\d.\u202F]+)/g, (m, a) => RAD(a)).replace(/([\d.\u202F]+|r)²/g, (m, a) => SQ(a)).replace(/([\d.\u202F]+|r)³/g, (m, a) => CU(a)).replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => FR(...UNB[c].split("/"))).replace(/(^|[^\d/>])(\d+)\/(\d+)(?![\d/])/g, (m, a, b, c) => a + FR(b, c));
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const U3 = () => S.R.u ? S.R.u + "³" : "cubic units", un3 = () => `<span class="un">${U3()}</span>`;
  const unitW = u => ({ cm:"centimetres", m:"metres", mm:"millimetres" })[u] || "units", unit1 = u => unitW(u).replace(/s$/, "");
  const toT = t => t;
  const KEYCAP = { pi:["π"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], neg:["(−)"], sq:["x²"], sqrt:["√"], right:["▶"] };
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* a sum never breaks in the middle, and a number stays with its unit */
  const NB = t => t.replace(/ ([×−+÷=≈]) (?=[\d(½$π])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m³|cm³|mm³|m²|cm²|mm²|m|cm|mm)(?![a-z²³])/g, "$1\u00a0$2");
  const an = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;


  /* =====================================================================
     THE STEPS
     Every step carries its picture (v): which picture it is (st), what is labelled, lit or worked out. A step's v starts as the last one's.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const NUMW = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const numW = n => NUMW[n] || vs(n);
  const pl = (n, w) => `${vs(n)} ${w}${n === 1 ? "" : "s"}`;
  const LV1 = s => `<i class="lv">${s}</i>`, UN = u => `<span class="un">${u}</span>`;
  const VNM = { front:"Front", right:"Right side", top:"Top", back:"Back", left:"Left side", home:"Corner" };
  /* a wrong answer near the right one, never equal to it */
  const optN = (a, L) => { const o = [a]; L.forEach(x => { if(x > 0 && !o.includes(x) && o.length < 4) o.push(x); }); return o.sort((x, y) => x - y); };
  const seenFaces = q => q.w * q.d + q.w * q.h + q.d * q.h, seenCubes = q => q.w * q.d * q.h - (q.w - 1) * (q.d - 1) * (q.h - 1);
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, u = R.u, U_2 = U2(), U_3 = U3(), both = set.ans === "both";
    let v = { st:"none" };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const mistake = (tip, h, note, vv) => { if(set.mis) add("mis", "A tempting mistake", tip, { dur:600, v:vv || {}, w:[{ h:`${h}<span class="wt">${note}</span>`, mis:true }] }); };
    const V = () => HIDE("v:tot", vs(R.V)), A = () => HIDE("v:A", vs(R.A));
    add("card", "The question", "");
    ({ 1:{ cb:cubeSteps, ps:combSteps, bv:puzzleSteps }, 2:{ bx:boxSteps, pr:prismSteps, sl:sliceSteps }, 3:{ cy:canSteps, wm:twoSteps, sh:sheetSteps }, 4:{ vol:convSteps, cap:convSteps, ch:chooseSteps }, 5:{ h:backSteps, L:backSteps, A:areaSteps, e:edgeSteps, ch:backCan, cr:backRad }, 6:{ tank:tankSteps, slab:slabSteps, rain:rainSteps, rise:riseSteps, pour:pourSteps, fill:fillSteps } })[q.tab][q.k]();

    /* ================= tab 1: what we see ================= */
    function cubeSteps(){
      const cs = L => list(L.map(vs));
      add("solid", "A building of cubes", "Every cube is 1 cm long, 1 cm wide and 1 cm high, so its volume is 1 cm³. We will draw what we see from the front, from the right-hand side and from above.", { dur:900, v:{ st:"vw", eye:"home", dr:[] } });
      add("front", "From the front", `Walk round to the front. We can't see how far back a cube is, so each column looks as high as its highest stack: ${cs(R.col)}.`, { dur:2000, v:{ eye:"front", dr:["front"], hi:"front" }, w:[SENT(`front: ${R.col.join(", ")} high`)] });
      if(set.pred) add("rightq", "Now from the right-hand side", "Keep walking, round to the right-hand side. The front of the building will be on our left. Which drawing will we see? Choose one.", { live:true, dur:1700, v:{ eye:"home", dr:["front"] } });
      add("right", "From the right-hand side", `Each row looks as high as its highest stack. From front to back: ${cs(R.row)}. The front row is on our left.`, { dyn:"right", dur:1900, v:{ eye:"right", dr:["front", "right"], hi:"right" }, w:[SENT(`right side: ${R.row.join(", ")} high`)] });
      add("top", "From above", `From above, every stack looks like one square, however high it is. There ${R.st === 1 ? "is 1 square" : `are ${R.st} squares`}, so there are ${R.st} stacks.`, { dur:2100, v:{ eye:"top", dr:["front", "right", "top"], hi:"top" }, w:[SENT(`top: ${R.st} stacks`)] });
      if(set.pred) add("cntq", "How many cubes are there?", "Back at the corner. How many cubes are in the building? Choose one.", { live:true, dur:1700, v:{ eye:"home" } });
      add("hid", "The cubes we can't see", `From the corner we can see ${R.see} cubes. ${R.hid.length === 1 ? "One more is" : `${cap(numW(R.hid.length))} more are`} hidden. ${R.hid.length === 1 ? "It has" : "They have"} to be there, ${R.hid.some(([a, b, c]) => c === q.H[a][b] - 1) ? "because the view from above shows their stacks" : "to hold up the cubes on top"}.`, { dyn:"cnt", dur:1500, v:{ eye:"home", glass:true }, w:[SENT(`${R.see} we can see + ${R.hid.length} hidden`)] });
      add("ans", "Count the stacks", `Write the height of each stack on the view from above, then add them: ${q.H.slice().reverse().map(r => r.filter(x => x).map(vs).join(" + ")).filter(x => x).join(" + ")} = ${V()}. The volume is ${V()} cm³.`, { dur:1000, v:{ eye:"home", glass:false, nums:true }, w:[`<span class="nw">${LV1("V")} = <span class="cG">${NUM(V())}</span>${un3()}</span>`] });
      mistake(`From the corner we only see ${R.see} of the cubes. The hidden ones are part of the volume too.`, vs(R.see), "only the cubes we can see");
      if(set.alt) add("back", "From behind", "Walk round to the back. It is the front view flipped, left to right. The left-hand side is the right-hand side flipped in the same way, so three views are enough.", { dur:2600, v:{ eye:"back", nums:false, dr:["front", "right", "top"] }, w:[{ alt:true, sent:"back = front, flipped" }] });
      add("last", "Change the building", "Click a square on the mat to add a cube, or choose Take away. Can you change the building so that all three views stay the same?", { live:true, dur:1700, v:{ eye:"home", nums:true, edit:true }, w:[{ live:1 }] });
    }
    function combSteps(){
      const C = R.C, say = C.say, sy = k => cap(say[k]);
      add("solid", cap(C.nm), `The solid is ${C.nm}. Look at it straight on from three places. What shapes will we see?`, { dur:900, v:{ st:"vw", eye:"home", dr:[] } });
      add("front", "From the front", `${sy("front")}.`, { dur:2000, v:{ eye:"front", dr:["front"], hi:"front" }, w:[SENT(`front: ${say.front.split(":")[0]}`)] });
      if(set.pred) add("rightq", "Now from the right-hand side", "Keep walking, round to the right-hand side. The front will be on our left. Which drawing will we see? Choose one.", { live:true, dur:1700, v:{ eye:"home", dr:["front"] } });
      add("right", "From the right-hand side", `${sy("right")}.`, { dyn:"right", dur:1900, v:{ eye:"right", dr:["front", "right"], hi:"right" }, w:[SENT(`right side: ${say.right.split(":")[0].split(", so ").pop()}`)] });
      if(set.pred) add("topq", "And from above?", "Now look straight down. The front will be at the bottom of the drawing. Which drawing will we see? Choose one.", { live:true, dur:1700, v:{ eye:"home", dr:["front", "right"] } });
      add("top", "From above", `${sy("top")}.`, { dyn:"top", dur:2100, v:{ eye:"top", dr:["front", "right", "top"], hi:"top" }, w:[SENT(`top: ${say.top}`)] });
      add("line", "The drawings line up", "The front view and the top view are the same width. The front view and the right-hand view are the same height. The top view and the right-hand view share the third length, from front to back.", { dur:1700, v:{ eye:"home", guide:true }, w:[SENT("each drawing shows two of the three lengths")] });
      if(set.alt) add("back", "From behind", "Walk round to the back. The outline is the front view flipped, left to right. Some of the lines can be different, because we see different faces.", { dur:2600, v:{ eye:"back", guide:false }, w:[{ alt:true, sent:"back = front, flipped" }] });
      add("last", "Look from anywhere", "Choose a place to stand. Which places show the same outline, only flipped? What can't you tell from each one?", { live:true, dur:1500, v:{ eye:"home", guide:false }, w:[] });
    }
    function puzzleSteps(){
      const cs = L => list(L.map(vs));
      add("solid", "The three views", "Here are the views of a building of cubes, and an empty mat. Can we build it?", { dur:900, v:{ st:"vw", eye:"home", dr:["front", "right", "top"], tgt:true, H:"none" } });
      add("foot", "Start with the top view", `It shows where the stacks stand. There are ${R.st} squares, so put one cube on each of those squares.`, { dur:1300, v:{ H:"foot", hi:"top" }, w:[SENT(`top: ${R.st} stacks`)] });
      if(set.pred) add("build", "Your turn: build it", "Click a square on the mat to add a cube to that stack, or choose Take away. Keep going until all three views match.", { live:true, dur:900, v:{ H:"live", edit:true, start:"foot" } });
      add("lim", "How high can each stack be?", `From the front the columns are ${cs(R.col)} high. From the right the rows are ${cs(R.row)} high, from front to back. No stack can be higher than its column or its row, so the smaller number is the limit.`, { dur:1300, v:{ H:"foot", nums:"lim", edit:false }, w:[SENT("limit = the smaller of the two heights")] });
      add("most", "The most cubes", `Build every stack up to its limit: ${pl(R.nm, "cube")}. All three views match.`, { dur:1500, v:{ H:"most", nums:true }, w:[SENT(`most: ${R.nm} cubes`)] });
      add("few", "The fewest cubes", `Each column and each row needs only one stack that reaches its full height. Take the rest down to one cube: ${pl(R.nf, "cube")}. The three views are still the same.`, { dur:1700, v:{ H:"few", nums:true }, w:[SENT(`fewest: ${R.nf} cubes`)] });
      add("ans", "So the views don't tell us the volume", `Any building with these views has from ${R.nf} to ${R.nm} cubes. To be sure of the volume, we also need to know how high each stack is.`, { dur:900, v:{ H:"few", nums:true }, w:[`<span class="nw">${R.nf} ${UN("to")} <span class="cG">${NUM(HIDE("v:tot", vs(R.nm)))}</span>${un3()}</span>`] });
      add("last", "Find another one", `Can you make a building with these views that has exactly ${rnd4(R)} cubes?`, { live:true, dur:1200, v:{ H:"live", edit:true, start:"few", nums:true }, w:[{ live:1 }] });
    }

    /* ================= tab 2: prisms ================= */
    function boxSteps(){
      const n = q.w * q.d;
      add("solid", "A box made of cubes", `The box is ${vs(q.w)} ${u} long, ${vs(q.d)} ${u} wide and ${vs(q.h)} ${u} high. Every cube is 1 ${u} long, so its volume is 1 ${U_3}.`, { dur:900, v:{ st:"box", dims:true } });
      if(set.pred) add("cntq", "How many cubes are in the box?", "Some of them are hidden inside. Choose one.", { live:true, dur:500 });
      add("layer", "One layer", `Look at the bottom layer. It has ${vs(q.d)} rows of ${vs(q.w)} cubes: ${vs(q.w)} × ${vs(q.d)} = ${A()} cubes. That is the same number as the area of the base, ${A()} ${U_2}, because the layer is 1 ${u} high.`, { dur:1500, v:{ st:"stack", one:true }, w:[`one layer = ${vs(q.w)} × ${vs(q.d)} = <span class="cb">${NUM(A())}</span>`] });
      add("stack", "Stack the layers", `Every layer has ${A()} cubes, and there are ${vs(q.h)} layers. Slide to stack them again.`, { live:true, auto:true, dur:700, v:{ st:"stack", one:false, dims:false }, w:[SENT(`${vs(q.h)} layers of ${A()}`)] });
      add("ans", "The volume", `Area of the base × height: ${A()} × ${vs(q.h)} = ${V()} ${U_3}.`, { dyn:"cnt", dur:900, v:{ st:"box", dims:true }, w:[`<span class="nw">${LV1("V")} = ${NUM(A())} × ${vs(q.h)}</span>`, `<span class="nw">= <span class="cG">${NUM(V())}</span>${un3()}</span>`] });
      if(seenFaces(q) !== R.V) mistake(`We can see ${seenFaces(q)} squares on the three faces. That is part of the surface area. It counts the cubes on the edges twice, and it misses the cubes inside.`, vs(seenFaces(q)), "the squares we can see");
      if(set.alt) add("turn", "Slice it another way", `Cut the same box from front to back instead. Each slice has ${vs(q.w)} × ${vs(q.h)} = ${vs(q.w * q.h)} cubes, and there are ${vs(q.d)} slices: ${vs(q.w * q.h)} × ${vs(q.d)} = ${V()}. Any face of a box can be the base.`, { live:true, auto:true, dur:900, v:{ st:"loaf", dims:false }, w:[{ alt:true, h:`<span class="nw">${vs(q.w * q.h)} × ${vs(q.d)} = ${NUM(V())}${un3()}</span>` }] });
      add("form", "Every rectangular prism", "Volume = area of the base × height. The area tells us how many cubes are in one layer, and the height tells us how many layers.", { dur:900, v:{ st:"box", dims:false }, w:[`<b class="nw">${LV1("V")} = ${LV1("A")}${LV1("h")}</b>`] });
      add("last", "Change the box", "Slide to change the lengths. What happens to the volume when one length is doubled? When all three are doubled?", { live:true, dur:900, v:{ st:"boxL" }, w:[{ live:1 }] });
    }
    function prismSteps(){
      const F = R.F, L = vs(q.L), way = q.fr === "front" ? "front to back" : "left to right", part = !isInt(R.A), sh = F.sh;
      add("solid", cap(an(F.nm)), `It is ${L} ${u} long. Which way can we slice it, so that every slice is the same?`, { dur:900, v:{ st:"pris", dims:true } });
      if(set.pred) add("wayq", "Which way do we slice it?", "We want slices that are all exactly the same. Choose one.", { live:true, dur:500 });
      add("slice", `Slice it from ${way}`, `Every slice is the same ${sh}, like the slices of a loaf of bread, and each one is 1 ${u} thick. A solid like this is a prism, and the ${sh} is its uniform cross-section. Slide to push the slices together again.`, { dyn:"way", live:true, auto:true, dur:700, v:{ st:"loaf", dims:false }, w:[SENT(`${layT(q.L, u)}, all the same`)] });
      add("face", "One slice", `Lay one slice flat and find its area: ${R.aT} = ${A()} ${U_2}. Behind every square centimetre there is one cubic centimetre, so this slice has a volume of ${A()} ${U_3}.${part || q.c === "tri" || q.c === "trap" || q.c === "para" ? " The parts of squares count as parts of cubes." : ""}`.replace(/square centimetre/, "square " + unit1(u)).replace(/cubic centimetre/, "cubic " + unit1(u)), { dur:1500, v:{ st:"face" }, w:[`<span class="nw">${LV1("A")} = ${toH(R.aT)}</span>`, `<span class="nw">= <span class="cb">${NUM(A())}</span>${un2()}</span>`] });
      add("ans", "All of the slices", `${layT(q.L, u)}, and each one is ${A()} ${U_3}: ${A()} × ${L} = ${V()} ${U_3}.`, { dur:1300, v:{ st:"pris", dims:true, grid:true, hi:"face" }, w:[`<span class="nw">${LV1("V")} = ${NUM(A())} × ${L}</span>`, `<span class="nw">= <span class="cG">${NUM(V())}</span>${un3()}</span>`] });
      { const [t, why, sh1] = F.bad(q.p); mistake(`${t} ${why}.`, `${t} × ${L}`, sh1); }
      if(set.alt){ const p = q.p, W = { tri:p.x === 0 ? ["Another way: two make a box", `Another prism the same as this one fits on it to make a box: ${vs(p.b)} × ${vs(p.h)} × ${L} = ${vs(rx(2 * R.V))}. Our prism is half of it: ${V()} ${U_3}.`, `½ × ${vs(rx(2 * R.V))} = ${V()}`] : ["Another way: two together", `Turn a copy upside down and join it on. Together the faces make a parallelogram, ${vs(p.b)} ${u} long and ${vs(p.h)} ${u} high, so the two prisms have a volume of ${vs(p.b)} × ${vs(p.h)} × ${L} = ${vs(rx(2 * R.V))}. Ours is half of it: ${V()} ${U_3}.`, `½ × ${vs(rx(2 * R.V))} = ${V()}`],
        trap:["Another way: two together", `Turn a copy upside down and join it on. The two faces make a parallelogram ${vs(p.a)} + ${vs(p.b)} = ${vs(p.a + p.b)} ${u} long, so the two prisms have a volume of ${vs(p.a + p.b)} × ${vs(p.h)} × ${L} = ${vs(rx(2 * R.V))}. Ours is half of it: ${V()} ${U_3}.`, `½ × ${vs(rx(2 * R.V))} = ${V()}`],
        para:["Another way: cut and move", `Cut off the end piece and move it to the other side. Now it is a box ${vs(p.b)} by ${vs(p.h)} by ${L}. Nothing was added or taken away, so the volume is the same: ${V()} ${U_3}.`, `${vs(p.b)} × ${vs(p.h)} × ${L} = ${V()}`],
        ell:["Another way: take away", `Fill in the corner to make a whole box, ${vs(p.w)} × ${vs(p.h)} × ${L} = ${vs(rx(p.w * p.h * q.L))}. Then take the extra piece away: ${vs(rx(p.w * p.h * q.L))} ${MINUS} ${vs(rx((p.w - p.a) * (p.h - p.b) * q.L))} = ${V()} ${U_3}.`, `${vs(rx(p.w * p.h * q.L))} ${MINUS} ${vs(rx((p.w - p.a) * (p.h - p.b) * q.L))} = ${V()}`] }[q.c];
        add("alt", W[0], W[1], { live:true, auto:true, dur:900, v:{ st:"twin", dims:false, grid:false }, w:[{ alt:true, h:`<span class="nw">${toH(W[2])}</span>` }] }); }
      add("form", "Every prism", `Volume = area of the cross-section × length. For a prism that stands up, we call the length the height.`, { dur:900, v:{ st:"pris", dims:false, grid:false, hi:"face" }, w:[`<b class="nw">${LV1("V")} = ${LV1("A")}${LV1("h")}</b>`] });
      add("last", "Change the length", "Slide to make the prism longer or shorter. The face stays the same, so what happens to the volume?", { live:true, dur:900, v:{ st:"prisL" }, w:[{ live:1 }] });
    }
    function sliceSteps(){
      const C = R.C, yes = C.yes, W = WAY[C.way].t, X = WAY[C.wrong].t;
      add("solid", cap(C.nm), "Can we cut it into slices that are all exactly the same?", { dur:900, v:{ st:"sl", way:C.way, cut:false } });
      if(set.pred) add("yesq", "Can every slice be the same?", "Think about cutting it from left to right, from front to back, and from bottom to top. Choose one.", { live:true, dur:500 });
      add("slice", `Slice it from ${W}`, yes ? `Every slice is the same ${C.face}. Slide to push the slices together again.` : `The slices are all ${C.face}s, but they are not the same size. Slide to push them together again.`, { dyn:"yes", live:true, auto:true, dur:900, v:{ cut:true }, w:[SENT(yes ? `the same ${C.face} every time` : `${C.face}s of different sizes`)] });
      add("lay", yes ? "One on top of another" : "Lay them flat", yes ? `Lay the slices on top of each other. They match exactly. This solid has a uniform cross-section, so volume = area of the cross-section × length.` : `Lay the slices on top of each other. They don't match, and no other way of cutting makes them match. This solid has no uniform cross-section, so area × height does not give its volume.`, { dur:1300, v:{ st:"lay" }, w:[yes ? `<b class="nw">${LV1("V")} = ${LV1("A")}${LV1("h")}</b>` : `<span class="nw">${LV1("V")} <span class="cr1">≠</span> ${LV1("A")}${LV1("h")}</span>`] });
      if(yes) add("wrong", "The other way doesn't work", `Cut the same solid from ${X}. Now the slices are ${C.bad}. The way we slice it matters.`, { live:true, auto:true, dur:1100, v:{ st:"sl", way:C.wrong, cut:true }, w:[SENT(`from ${X}: not the same`)] });
      if(yes && q.c === "cyl") add("name", "Is a cylinder a prism?", "The faces of a prism are all flat, so a cylinder is not called a prism. But it has a uniform cross-section, so its volume works in the same way.", { dur:1100, v:{ st:"sl", way:C.way, cut:false }, w:[SENT("not a prism, but the same formula")] });
      add("last", "Move the cut", "Choose a way to cut, then slide the cut along. Does the cross-section stay the same?", { live:true, dur:1100, v:{ st:"cut" }, w:[{ live:1 }] });
    }

    /* ================= tab 3: cylinders ================= */
    function radius(vv){
      if(q.giv !== "d") return; const d = vs(2 * q.r), r = HIDE("v:r", vs(q.r));
      if(set.pred) add("radq", "What is the radius?", "The radius goes from the centre to the edge. Which length is it? Choose one.", { live:true, dur:500, v:vv });
      add("rad", "The radius", `${d} ${u} goes right across the circle, so it is the diameter. The radius is half of it: ${d} ÷ 2 = ${r} ${u}.`, { dyn:"rad", dur:800, v:Object.assign({}, vv, { rad:true }), w:[`${LV1("r")} = ${d} ÷ 2 = <span class="cUnk">${NUM(r)}</span>`] });
    }
    function canSteps(){
      const r = vs(q.r), h = vs(q.h), rr = vs(rx(q.r * q.r)), box = rx(q.r * q.r * q.h), Ap = HIDE("v:A", exTxt(R.A)), Ad = HIDE("v:A", fx(exVal(R.A), DP())), ex = HIDE("v:tot", exTxt(R.V)), dc = HIDE("v:dec", fx(R.val, DP()));
      add("solid", "A cylinder", `It is ${h} ${u} high. Every slice is the same circle, so its volume is the area of the circle × the height. How can we find the area of a circle?`, { dur:900, v:{ st:"can", rad:q.giv !== "d" } });
      radius();
      if(set.pred) add("fillq", "How many boxes fill it?", `This box is as long as the radius, as wide as the radius, and as high as the cylinder. How many of these boxes of water will fill the cylinder? Choose one.`, { live:true, dur:1300, v:{ st:"pour", T:0, rad:true } });
      add("fill", "Fill it and see", `Three boxes are not quite enough. It takes 3 boxes and a bit more: 3.14… of them, and that number is π. Slide to pour them again.`, { dyn:"fill", live:true, auto:true, dur:set.pred ? 500 : 1300, v:{ st:"pour", T:"t", rad:true }, w:[SENT("π boxes fill the cylinder")] });
      add("over", "Look from above", `Each box covers a square with an area of ${r}² = ${rr} ${U_2}. Four of the squares are too many, because the corners stick out. π of them have the same area as the circle: π × ${r}².`, { dur:1900, v:{ st:"over" }, w:[`<span class="nw">${LV1("A")} = π × ${SQ(r)}</span>`] });
      add("base", "The area of the circle", `π × ${r}² = π × ${rr}${both ? ` = ${Ap}` : ""} ≈ ${Ad} ${U_2}. That is how many cubic ${unitW(u)} are in one layer, 1 ${u} high.`, { dur:1500, v:{ st:"can", hi:"layer", rad:true }, w:[`<span class="nw">${both ? `= ${exH(R.A)} ` : ""}≈ <span class="cb">${NUM(Ad)}</span>${un2()}</span>`] });
      add("ans", "The volume", `Area of the circle × height: π × ${r}² × ${h}${both ? ` = ${ex}` : ""} ≈ ${dc} ${U_3}, to ${dpWords(DP())}. Keep π on the calculator until the end.`, { dur:900, v:{ st:"can", hi:"all" }, keys:R.keys, kv:R.val, w:[`<span class="nw">${LV1("V")} = π × ${SQ(r)} × ${h}</span>`].concat(both ? [`<span class="nw">= ${NUM(HIDE("v:tot", exH(R.V)))}${un3()}</span>`] : []).concat([{ keys:R.keys }, `<span class="nw">≈ <span class="cG">${NUM(dc)}</span>${un3()}</span>`]) });
      if(q.giv === "d") mistake(`${vs(2 * q.r)} ${u} is the diameter. Using it for the radius makes the answer 4 times too big.`, `π × ${SQ(vs(2 * q.r))} × ${h}`, "the diameter");
      else if(q.r === 2) mistake(`The formula uses the radius, 2 ${u}, not the diameter, 4 ${u}.`, `π × ${SQ("4")} × ${h}`, "the diameter");
      else mistake(`${r}² means ${r} × ${r} = ${rr}, not ${r} × 2 = ${vs(2 * q.r)}.`, `π × ${vs(2 * q.r)} × ${h}`, "doubled, not squared");
      if(set.alt) add("sides", "Another way: more and more sides", "Start with a prism whose face has 4 equal sides, then 6, 8, 12 and more. The face gets closer and closer to the circle, and the prism gets closer and closer to the cylinder. So V = Ah works for a cylinder too.", { live:true, dur:1100, v:{ st:"sides" }, w:[{ live:3, alt:true }] });
      add("form", "Every cylinder", "Volume = π × radius × radius × height. The radius is squared first.", { dur:900, v:{ st:"can", hi:null }, w:[`<b class="nw">${LV1("V")} = π${LV1("r")}<span class="sp">2</span>${LV1("h")}</b>`] });
      add("last", "Change the cylinder", "Which makes more difference: doubling the height, or doubling the radius? Predict, then try it.", { live:true, dur:900, v:{ st:"canL" }, w:[{ live:1 }] });
    }
    function cmp(){ return Math.abs(R.val - R.val2) < 1e-6 ? "s" : R.val > R.val2 ? "a" : "b"; }
    function twoSteps(){
      const n = x => HIDE("v:dec", fx(x, DP())), w = cmp(), kr = rx(q.r2 / q.r), kh = rx(q.h / q.h2);
      add("solid", "Two cylinders", `A is tall and thin. B has ${kr === 2 ? "twice" : `${vs(kr)} times`} the radius, but only ${kh === 2 ? "half" : "a quarter"} of the height.`, { dur:900, v:{ st:"two" } });
      if(set.pred) add("whichq", "Which one holds more?", "Choose one.", { live:true, dur:500 });
      add("a1", "Cylinder A", `π × ${vs(q.r)}² × ${vs(q.h)} ≈ ${n(R.val)} ${U_3}.`, { dur:900, v:{ hi:"a" }, keys:R.keys, kv:R.val, w:[`<span class="nw">A = π × ${SQ(vs(q.r))} × ${vs(q.h)}</span>`, `<span class="nw">≈ ${NUM(n(R.val))}${un3()}</span>`] });
      add("a2", "Cylinder B", `π × ${vs(q.r2)}² × ${vs(q.h2)} ≈ ${n(R.val2)} ${U_3}.`, { dur:900, v:{ hi:"b" }, keys:R.keys2, kv:R.val2, w:[`<span class="nw">B = π × ${SQ(vs(q.r2))} × ${vs(q.h2)}</span>`, `<span class="nw">≈ ${NUM(n(R.val2))}${un3()}</span>`] });
      add("ans", w === "s" ? "They hold the same" : `${w.toUpperCase()} holds more`, `${w === "s" ? "The two volumes are equal: pour A into B and see." : `Pour ${w === "a" ? "B into A" : "A into B"} and see.`} The radius is used twice in π × r × r × h, so ${kr === 2 ? "twice" : `${vs(kr)} times`} the radius makes the volume ${vs(rx(kr * kr))} times as big. ${kh === 2 ? "Half" : "A quarter"} of the height makes it ${kh === 2 ? "half" : "a quarter"} as big. Together: ${vs(rx(kr * kr))} ÷ ${vs(kh)} = ${vs(rx(kr * kr / kh))}${w === "s" ? ", so nothing changes" : " times"}.`, { dyn:"which", live:true, auto:true, dur:900, v:{ st:"twoP", hi:null }, w:[SENT(w === "s" ? "the same volume" : `B holds ${kr * kr / kh === 2 ? "twice" : vs(rx(kr * kr / kh)) + " times"} as much as A`)] });
      add("last", "Make them hold the same", "Slide to change the height of B. When do the two cylinders hold the same amount?", { live:true, dur:900, v:{ st:"twoL" }, w:[{ live:1 }] });
    }
    function sheetSteps(){
      const a = vs(q.a), b = vs(q.b), n = x => HIDE("v:dec", fx(x, DP())), r1 = fx(R.r, 2), r2 = fx(R.r2, 2);
      add("solid", "Two sheets of paper, the same size", `Each sheet is ${a} cm by ${b} cm. Roll one of them the long way round, and the other one the short way round.`, { dur:900, v:{ st:"sheet", b:0 } });
      if(set.pred) add("whichq", "Which tube holds more?", "They are made from the same paper. Choose one.", { live:true, dur:1500, v:{ b:1 } });
      add("roll", "Roll them up", `The edge that is rolled up becomes the circumference. Tube A is ${a} cm around and ${b} cm high. Tube B is ${b} cm around and ${a} cm high.`, { live:true, auto:true, dur:700, v:{ b:"t" }, w:[SENT(`A: ${a} cm around, ${b} cm high`), SENT(`B: ${b} cm around, ${a} cm high`)] });
      add("rads", "The radius of each tube", `Circumference = 2 × π × radius, so divide by 2π. A: ${a} ÷ (2 × π) ≈ ${HIDE("v:r", r1)} cm. B: ${b} ÷ (2 × π) ≈ ${HIDE("v:r", r2)} cm.`, { dur:900, v:{ b:1, rad:true }, w:[`<span class="nw">A: ${LV1("r")} ≈ ${NUM(HIDE("v:r", r1))}${UN("cm")}</span>`, `<span class="nw">B: ${LV1("r")} ≈ ${NUM(HIDE("v:r", r2))}${UN("cm")}</span>`] });
      add("ans", "A holds more", `A: π × radius² × ${b} ≈ ${n(R.val)} cm³. B: π × radius² × ${a} ≈ ${n(R.val2)} cm³. The radius is used twice in the formula, so the wider tube holds more, even though it is shorter.`, { dyn:"which", dur:900, v:{ hi:"a" }, w:[`<span class="nw">A ≈ <span class="cG">${NUM(n(R.val))}</span>${un3()}</span>`, `<span class="nw">B ≈ ${NUM(n(R.val2))}${un3()}</span>`] });
      add("last", "Change the sheet", "Slide to change the shape of the sheet. When do the two tubes hold the same amount?", { live:true, dur:900, v:{ st:"sheetL", hi:null }, w:[{ live:1 }] });
    }

    /* ================= tab 4: units ================= */
    function convSteps(){
      const amt = `${vs(q.n)} ${q.a}`, ans = HIDE("v:tot", vs(R.val)), same1 = R.fac === 1, op = R.mul ? "×" : "÷", F = vs(R.fac), last = `<span class="nw">${vs(q.n)}${UN(q.a)} = <span class="cG">${NUM(ans)}</span>${UN(q.b)}</span>`;
      if(q.k === "vol"){
        const cm = q.a === "mm³" || q.b === "mm³", B = cm ? "cm" : "m", b = cm ? "mm" : "cm", n = cm ? 10 : 100;
        add("solid", `One cubic ${unit1(B)}`, `A cube that is 1 ${B} long, 1 ${B} wide and 1 ${B} high has a volume of 1 ${B}³. Each of its edges is ${n} ${b} long.`, { dur:900, v:{ st:"fillc", T:0 }, w:[`<span class="nw">1${UN(B)} = ${n}${UN(b)}</span>`] });
        if(set.pred) add("howq", `How many ${b}³ fill 1 ${B}³?`, `How many cubes that are 1 ${b} long will fill it? Choose one.`, { live:true, dur:500 });
        add("fillc", "Fill it", `A row has ${n} cubes. A layer has ${n} rows: ${n} × ${n} = ${vs(n * n)} cubes. The cube has ${n} layers: ${vs(n * n)} × ${n} = ${vs(n ** 3)} cubes. Slide to fill it again.`, { dyn:"how", live:true, auto:true, dur:700, v:{ st:"fillc", T:"t" }, w:[`<span class="nw">1${UN(B + "³")} = ${n} × ${n} × ${n}</span>`, `<span class="nw">= <span class="cb">${NUM(vs(n ** 3))}</span>${UN(b + "³")}</span>`] });
        if(set.pred) add("dirq", `${amt} in ${q.b}`, `A ${unit1(q.b.slice(0, -1)) === "metre" ? "cubic metre" : "cubic " + unit1(q.b.slice(0, -1))} is ${R.mul ? "smaller" : "bigger"} than a cubic ${unit1(q.a.slice(0, -1))}. Will the number get bigger or smaller? Choose one.`, { live:true, dur:900, v:{ T:1 } });
        add("ans", `${amt} in ${q.b}`, `${R.mul ? `Every cubic ${unit1(B)} holds ${F} of the small cubes, so multiply` : `It takes ${F} of the small cubes to make one big one, so divide`}: ${vs(q.n)} ${op} ${F} = ${ans} ${q.b}.`, { dyn:"dir", dur:900, v:{ T:1 }, w:[`<span class="nw">${vs(q.n)} ${op} ${F} = <span class="cG">${NUM(ans)}</span>${UN(q.b)}</span>`] });
        mistake(`${n} is how many ${b} are in 1 ${B}. A cube is filled in three directions, so we need ${n} × ${n} × ${n}.`, `${vs(q.n)} ${op} ${n}`, "one direction only");
        add("tbl", "Length, area and volume", `A length changes by ${n}. An area has two directions, so it changes by ${n} × ${n} = ${vs(n * n)}. A volume has three directions, so it changes by ${n} × ${n} × ${n} = ${vs(n ** 3)}.`, { dur:1100, v:{ st:"three" }, w:[{ tbl:[["1 " + B, `${n} ${b}`], [`1 ${B}²`, `${vs(n * n)} ${b}²`], [`1 ${B}³`, `${vs(n ** 3)} ${b}³`]] }] });
      } else {
        const ia = cubeOf(q.a), ib = cubeOf(q.b), hi = Math.max(ia, ib), C = CUBE;
        add("solid", "One cubic centimetre", "A cube that is 1 cm long holds 1 millilitre of water. So 1 cm³ of space holds 1 mL.", { dur:900, v:{ st:"lad", at:1 }, w:[`<span class="nw">1${UN("cm³")} = 1${UN("mL")}</span>`] });
        if(hi >= 2) add("lit", "One litre", "Ten of those cubes in a row, ten rows in a layer and ten layers make a cube that is 10 cm long. It holds 1000 mL, and that is 1 litre.", { dur:2600, v:{ at:2 }, w:[`<span class="nw">1000${UN("cm³")} = 1${UN("L")}</span>`] });
        if(hi >= 3) add("kil", "One cubic metre", "Ten times as long again: a cube that is 1 m long. It holds 1000 litres, and that is 1 kilolitre.", { dur:2600, v:{ at:3 }, w:[`<span class="nw">1${UN("m³")} = 1000${UN("L")} = 1${UN("kL")}</span>`] });
        if(hi >= 4) add("meg", "One megalitre", "And ten times as long again: a cube that is 10 m long. It holds 1000 kilolitres, and that is 1 megalitre.", { dur:2600, v:{ at:4 }, w:[`<span class="nw">1${UN("ML")} = 1000${UN("kL")}</span>`] });
        if(set.pred) add("opq", `${amt} in ${q.b}`, `What do we do to change ${NAMEU[q.a]} into ${NAMEU[q.b]}? Choose one.`, { live:true, dur:700, v:{ at:Math.max(ia, ib) } });
        const small = R.mul ? q.b : q.a, big = R.mul ? q.a : q.b;
        add("ans", `${amt} in ${q.b}`, same1 ? `1 ${q.a} is the same amount as 1 ${q.b}, so the number doesn't change: ${amt} = ${ans} ${q.b}.` : `1 ${big} is the same as ${F} ${small}, so ${R.mul ? "multiply" : "divide"} by ${F}: ${vs(q.n)} ${op} ${F} = ${ans} ${q.b}.`, { dyn:"op", dur:700, v:{ at:Math.max(ia, ib) }, w:[same1 ? last : `<span class="nw">${vs(q.n)} ${op} ${F} = <span class="cG">${NUM(ans)}</span>${UN(q.b)}</span>`] });
        if(!same1) mistake(R.mul ? `A ${NAMEU[q.b].replace(/s$/, "").replace("metres", "metre")} is smaller, so we need more of them. The number has to get bigger.` : `A ${NAMEU[q.b].replace(/s$/, "")} is bigger, so we need fewer of them. The number has to get smaller.`, `${vs(q.n)} ${R.mul ? "÷" : "×"} ${F}`, "the wrong way");
      }
      add("last", q.k === "vol" ? "Try another amount" : "Every step is 1000 times", q.k === "vol" ? "Slide to change the amount. The two numbers always keep the same ratio." : "Choose a cube. Each one is 10 times as long as the one before it, and holds 10 × 10 × 10 = 1000 times as much.", { live:true, dur:900, v:q.k === "vol" ? { st:"fillc", T:1 } : { st:"ladL" }, w:[{ live:q.k === "vol" ? 1 : 2 }] });
    }
    function chooseSteps(){
      const [t, n, un] = THING[q.i], cu = CUBE[cubeOf(un)], cub = /³/.test(un), lo = t.charAt(0).toLowerCase() + t.slice(1);
      add("solid", "Which unit?", `About how much ${cub ? "space does it take up" : "does it hold"}? The number is ${vs(n)}, but the unit is missing. Think about how big each cube is.`, { dur:900, v:{ st:"four", at:null } });
      if(set.pred) add("unitq", `${t}: ${vs(n)} …`, `${cub ? "Which unit of volume" : "Which unit of capacity"} makes sense? Choose one.`, { live:true, dur:500 });
      add("ans", `${vs(n)} ${un}`, `${cap(an1(NAMEU[un].replace(/s$/, "")))} ${cub ? "is" : "fills"} ${cubeSay(un)}. So ${vs(n)} ${un} makes sense for ${lo}.`, { dyn:"unit", dur:900, v:{ at:un }, w:[`<span class="nw">${vs(n)}<span class="cG">${UN(un)}</span></span>`] });
      { const L = UOPT(un), i = L.indexOf(un), dn = L[i - 1], up = L[i + 1], f = x => cubeSay(x);
        add("why", "Check the others", [dn && `${vs(n)} ${dn} would be far too small: ${an1(NAMEU[dn].replace(/s$/, ""))} ${cub ? "is" : "fills"} ${f(dn)}.`, up && `${vs(n)} ${up} would be far too big: ${an1(NAMEU[up].replace(/s$/, ""))} ${cub ? "is" : "fills"} ${f(up)}.`].filter(x => x).join(" "), { dur:700, v:{ at:un }, w:[] }); }
      add("last", "Every step is 1000 times", "Choose a cube. Each one is 10 times as long as the one before it, and holds 10 × 10 × 10 = 1000 times as much.", { live:true, dur:900, v:{ st:"ladL" }, w:[{ live:2 }] });
    }

    /* ================= tab 5: the missing length ================= */
    function backSteps(){                                                             /* a height or a length, from the volume */
      const L = q.k === "L", nm = L ? "length" : "height", x = L ? "L" : "h", lay = L ? "slice" : "layer", X = HIDE("v:x", vs(R.L)), sm = isInt(R.L);
      add("solid", `The ${nm} is missing`, `We know the volume, ${vs(R.V)} ${U_3}, and ${L ? "the lengths on the front face" : "the length and the width"}. How ${L ? "long" : "high"} is it?`, { dur:900, v:{ st:L ? "pris" : "box", dims:true, ask:x }, w:[`<span class="nw">${LV1("V")} = ${vs(R.V)}${un3()}</span>`] });
      add("base", L ? "The area of the front face" : "The area of the base", `${R.aT} = ${A()} ${U_2}. So one ${lay}, 1 ${u} ${L ? "thick" : "high"}, has a volume of ${A()} ${U_3}.`, { dur:1200, v:{ st:"stack5", one:true }, w:[`<span class="nw">${LV1("A")} = ${toH(R.aT)} = <span class="cb">${NUM(A())}</span></span>`] });
      if(set.pred) add("opq", `How many ${lay}s are there?`, `Each ${lay} is ${A()} ${U_3}, and the whole volume is ${vs(R.V)} ${U_3}. How do we find how many ${lay}s there are? Choose one.`, { live:true, dur:500 });
      add("stack", `Build it up to ${vs(R.V)}`, `Keep adding ${lay}s of ${A()} until the volume is ${vs(R.V)}. ${sm ? `It takes ${X} ${lay}s.` : `It takes ${vs(Math.floor(R.L))} ${lay}s and half of another one.`}`, { dyn:"op", live:true, auto:true, dur:500, v:{ one:false }, w:[`<span class="nw">${vs(R.V)} = ${NUM(A())} × ${LV1(x)}</span>`] });
      add("ans", "Divide", `Multiplying by ${A()} gave the volume, so divide by ${A()} to undo it: ${vs(R.V)} ÷ ${A()} = ${X}. The ${nm} is ${X} ${u}.`, { dur:900, v:{ st:L ? "pris" : "box", ask:null, found:x, dims:true, grid:true }, w:[`<span class="nw">${LV1(x)} = ${vs(R.V)} ÷ ${NUM(A())}</span>`, `<span class="nw">= <span class="cG">${NUM(X)}</span>${UN(u)}</span>`] });
      mistake("Multiplying again gives a number that is much too big, and it is not a length.", `${vs(R.V)} × ${A()}`, "divide, don't multiply");
      add("chk", "Check it", `Put it back into the formula: ${A()} × ${X} = ${vs(R.V)}. ✓`, { dur:700, w:[SENT(`${A()} × ${X} = ${vs(R.V)} ✓`)] });
      add("last", "The same volume in another box", "Slide to change the area of the base. The volume stays the same. What happens to the height?", { live:true, dur:900, v:{ st:"sameV", ask:null, found:null }, w:[{ live:1 }] });
    }
    function areaSteps(){
      const X = HIDE("v:x", vs(R.A)), L = vs(q.L);
      add("solid", "The area of the face is missing", `The prism is ${L} ${u} long, and its volume is ${vs(R.V)} ${U_3}. What is the area of its front face?`, { dur:900, v:{ st:"pris", dims:"L", ask:"A" }, w:[`<span class="nw">${LV1("V")} = ${vs(R.V)}${un3()}</span>`] });
      add("cut", `Cut it into ${L} slices`, `Each slice is 1 ${u} thick, and they are all the same. So the volume is shared equally between ${L} slices.`, { live:true, auto:true, dur:700, v:{ st:"loaf", dims:false }, w:[SENT(`${L} equal slices make ${vs(R.V)}`)] });
      if(set.pred) add("opq", "What is the volume of one slice?", "Choose one.", { live:true, dur:500 });
      add("ans", "Divide", `${vs(R.V)} ÷ ${L} = ${X}. One slice is ${X} ${U_3} and it is 1 ${u} thick, so the area of its face is ${X} ${U_2}.`, { dyn:"op", dur:1100, v:{ st:"face", noL:true, ask:null, found:"A" }, w:[`<span class="nw">${LV1("A")} = ${vs(R.V)} ÷ ${L}</span>`, `<span class="nw">= <span class="cG">${NUM(X)}</span>${un2()}</span>`] });
      mistake("Multiplying again gives a number that is much too big.", `${vs(R.V)} × ${L}`, "divide, don't multiply");
      add("chk", "Check it", `Put it back into the formula: ${X} × ${L} = ${vs(R.V)}. ✓`, { dur:700, v:{ st:"pris", dims:"L", found:"A", noL:false }, w:[SENT(`${X} × ${L} = ${vs(R.V)} ✓`)] });
      add("last", "The same volume in another box", "Slide to change the area of the base. The volume stays the same. What happens to the height?", { live:true, dur:900, v:{ st:"sameV", ask:null, found:null }, w:[{ live:1 }] });
    }
    function edgeSteps(){
      const X = HIDE("v:x", vs(q.e)), e = q.e;
      add("solid", "How long is each edge?", `This is a cube, so its length, width and height are all the same. Its volume is ${vs(R.V)} ${U_3}.`, { dur:900, v:{ st:"box", dims:true, ask:"e" }, w:[`<span class="nw">${LV1("e")} × ${LV1("e")} × ${LV1("e")} = ${vs(R.V)}</span>`] });
      if(set.pred) add("edgeq", "Which number is it?", `The same number three times, multiplied, makes ${vs(R.V)}. Choose one.`, { live:true, dur:500 });
      add("try", "Try some cubes", `Start small and build up. Slide until the volume is ${vs(R.V)}.`, { dyn:"edge", live:true, auto:true, dur:500, v:{ st:"cubes" }, w:[SENT("try 1, 8, 27, 64, …")] });
      add("ans", "The cube root", `${X} × ${X} × ${X} = ${vs(R.V)}, so each edge is ${X} ${u}. We say that the cube root of ${vs(R.V)} is ${X}.`, { dur:900, v:{ st:"box", ask:null, found:"e", grid:true }, w:[`<span class="nw">${LV1("e")} = ${CUB(vs(R.V))} = <span class="cG">${NUM(X)}</span>${UN(u)}</span>`] });
      mistake(`Dividing by 3 shares the volume between three things that are added. Here the three lengths are multiplied.`, `${vs(R.V)} ÷ 3`, "not a cube root");
      add("last", "Cubes and their volumes", "Slide to change the edge. Do the volumes go up in equal steps?", { live:true, dur:900, v:{ st:"cubeL", found:null }, w:[{ live:1 }] });
    }
    function backCan(){
      const r = vs(q.r), rr = vs(q.r * q.r), Vg = fx(R.Vg, 1), X = HIDE("v:x", vs(q.h)), Ad = HIDE("v:A", fx(exVal(R.A), 1));
      add("solid", "The height is missing", `The volume of this cylinder is ${Vg} ${U_3}, and its radius is ${r} ${u}. How high is it?`, { dur:900, v:{ st:"can", rad:true, ask:"h" }, w:[`<span class="nw">${LV1("V")} = ${Vg}${un3()}</span>`] });
      add("base", "The area of the circle", `π × ${r}² ≈ ${Ad} ${U_2}. So one layer, 1 ${u} high, has a volume of about ${Ad} ${U_3}.`, { dur:1200, v:{ st:"stack5", one:true }, w:[`<span class="nw">${LV1("A")} = π × ${SQ(r)} ≈ <span class="cb">${NUM(Ad)}</span></span>`] });
      if(set.pred) add("opq", "How many layers are there?", `Each layer is about ${Ad} ${U_3}, and the whole volume is ${Vg} ${U_3}. How do we find how many layers there are? Choose one.`, { live:true, dur:500 });
      add("stack", `Build it up to ${Vg}`, `Keep adding layers until the volume is ${Vg}. It takes ${X} layers.`, { dyn:"op", live:true, auto:true, dur:500, v:{ one:false }, w:[`<span class="nw">${Vg} = π × ${SQ(r)} × ${LV1("h")}</span>`] });
      add("ans", "Divide", `Divide the volume by the area of the circle: ${Vg} ÷ (π × ${r}²) ≈ ${X}. The height is about ${X} ${u}. Keep π × ${r}² on the calculator, so nothing is rounded early.`, { dur:900, v:{ st:"can", ask:null, found:"h" }, keys:R.keys, kv:R.Vg / exVal(R.A), w:[`<span class="nw">${LV1("h")} = ${Vg} ÷ (π × ${SQ(r)})</span>`, { keys:R.keys }, `<span class="nw">≈ <span class="cG">${NUM(X)}</span>${UN(u)}</span>`] });
      mistake(`Without brackets, the calculator divides by π and then multiplies by ${rr}.`, `${Vg} ÷ π × ${SQ(r)}`, "no brackets");
      add("chk", "Check it", `π × ${r}² × ${X} ≈ ${Vg}. ✓`, { dur:700, w:[SENT(`π × ${r}² × ${X} ≈ ${Vg} ✓`)] });
      add("last", "The same volume in another can", "Slide to change the radius. The volume stays the same. What happens to the height?", { live:true, dur:900, v:{ st:"sameV", found:null }, w:[{ live:1 }] });
    }
    function backRad(){
      const h = vs(q.h), Vg = fx(R.Vg, 1), X = HIDE("v:x", vs(q.r)), A1 = R.Vg / q.h, a1 = HIDE("v:A", fx(A1, 1)), rr = HIDE("v:rr", fx(A1 / PI, 1).replace(/\.0$/, ""));
      add("solid", "The radius is missing", `The volume of this cylinder is ${Vg} ${U_3}, and its height is ${h} ${u}. What is its radius?`, { dur:900, v:{ st:"can", rad:true, ask:"r" }, w:[`<span class="nw">${Vg} = π × ${LV1("r")}<span class="sp">2</span> × ${h}</span>`] });
      add("undo", "Undo the height", `Cut it into ${h} layers. Each layer has a volume of ${Vg} ÷ ${h} ≈ ${a1} ${U_3}, so the area of the circle is about ${a1} ${U_2}.`, { live:true, auto:true, dur:700, v:{ st:"loaf" }, w:[`<span class="nw">π${LV1("r")}<span class="sp">2</span> = ${Vg} ÷ ${h} ≈ ${NUM(a1)}</span>`] });
      add("und2", "Undo π", `The circle is π lots of radius × radius. Divide by π: ${a1} ÷ π ≈ ${rr}. So radius × radius is about ${rr}.`, { dur:1700, v:{ st:"over", ask:"r" }, w:[`<span class="nw">${LV1("r")}<span class="sp">2</span> ≈ ${NUM(rr)}</span>`] });
      if(set.pred) add("sqq", "What is the radius?", `Which number, multiplied by itself, makes ${rr}? Choose one.`, { live:true, dur:500 });
      add("ans", "Undo the square", `The square root of ${rr} is ${X}, so the radius is about ${X} ${u}. On the calculator, do it in one go so nothing is rounded early.`, { dyn:"sq", dur:900, v:{ st:"can", ask:null, found:"r" }, keys:R.keys, kv:Math.sqrt(A1 / PI), w:[`<span class="nw">${LV1("r")} = ${RAD(`${Vg} ÷ (π × ${h})`)}</span>`, { keys:R.keys }, `<span class="nw">≈ <span class="cG">${NUM(X)}</span>${UN(u)}</span>`] });
      mistake(`Halving ${rr} undoes doubling, not squaring.`, `${rr} ÷ 2`, "halved, not square rooted");
      add("chk", "Check it", `π × ${X}² × ${h} ≈ ${Vg}. ✓`, { dur:700, w:[SENT(`π × ${X}² × ${h} ≈ ${Vg} ✓`)] });
      add("last", "The same volume in another can", "Slide to change the radius. The volume stays the same. What happens to the height?", { live:true, dur:900, v:{ st:"sameV", found:null }, w:[{ live:1 }] });
    }

    /* ================= tab 6: in context ================= */
    function tankSteps(){
      add("solid", "Sketch it", `The water is a rectangular prism inside the tank. Its base is the same as the tank's base, but it is not as high.`, { dur:900, v:{ st:"tank" } });
      if(set.pred) add("cfq", "Which height do we use?", "Three lengths could be the height. Choose the one that gives the volume of the water.", { live:true, dur:500 });
      add("h", "The depth of the water", `${vs(q.h)} ${MINUS} ${vs(q.g)} = ${HIDE("v:y", vs(R.y))}. The water is ${HIDE("v:y", vs(R.y))} cm deep.`, { dyn:"ht", dur:700, v:{ y:true }, w:[`${vs(q.h)} ${MINUS} ${vs(q.g)} = <span class="cUnk">${NUM(HIDE("v:y", vs(R.y)))}</span>`] });
      add("vol", "The volume of the water", `${vs(q.w)} × ${vs(q.d)} × ${HIDE("v:y", vs(R.y))} = ${V()} cm³.`, { dur:700, w:[`<span class="nw">${LV1("V")} = ${vs(q.w)} × ${vs(q.d)} × ${HIDE("v:y", vs(R.y))}</span>`, `<span class="nw">= ${NUM(V())}${un3()}</span>`] });
      if(set.pred) add("litq", "How many litres?", `1 cm³ holds 1 mL, and 1000 mL is 1 L. How do we change ${V()} cm³ into litres? Choose one.`, { live:true, dur:500 });
      add("ans", "In litres", `${V()} cm³ is ${V()} mL. Divide by 1000: ${HIDE("v:lit", vs(R.lit))} L.`, { dyn:"lit", dur:700, v:{ blk:true }, w:[`<span class="nw">${NUM(V())} ÷ 1000 = <span class="cG">${NUM(HIDE("v:lit", vs(R.lit)))}</span>${UN("L")}</span>`] });
      mistake("The tank is not full. Using its whole height gives too much water.", `${vs(q.w)} × ${vs(q.d)} × ${vs(q.h)}`, "the tank, not the water");
      add("last", "Change the water level", "Slide to pour water in or out. How many litres is each centimetre of depth?", { live:true, dur:900, v:{ st:"tankL" }, w:[{ live:1 }] });
    }
    function slabSteps(){
      const t = HIDE("v:t", vs(R.t));
      add("solid", "Sketch it", `The slab is a rectangular prism, but it is very thin. Two of the lengths are in metres and one is in millimetres.`, { dur:900, v:{ st:"slab" } });
      if(set.pred) add("firstq", "What do we do first?", "Choose one.", { live:true, dur:500 });
      add("unit", "The same units first", `1 m = 1000 mm, so ${vs(q.t)} mm = ${vs(q.t)} ÷ 1000 = ${t} m.`, { dyn:"first", dur:700, v:{ m:true }, w:[`<span class="nw">${vs(q.t)}${UN("mm")} = <span class="cUnk">${NUM(t)}</span>${UN("m")}</span>`] });
      add("vol", "The volume of concrete", `${vs(q.w)} × ${vs(q.d)} × ${t} = ${V()} m³.`, { dur:700, w:[`<span class="nw">${LV1("V")} = ${vs(q.w)} × ${vs(q.d)} × ${t}</span>`, `<span class="nw">= ${NUM(V())}${un3()}</span>`] });
      add("ans", "The cost", `Each cubic metre costs ${money(q.rate)}: ${V()} × ${money(q.rate)} = ${HIDE("v:cost", money(R.cost))}.`, { dur:700, w:[`<span class="nw">${NUM(V())} × ${money(q.rate)} = <span class="cG">${NUM(HIDE("v:cost", money(R.cost)))}</span></span>`] });
      mistake(`${vs(q.t)} is in millimetres, but the other lengths are in metres. That slab would be ${vs(q.t)} metres high!`, `${vs(q.w)} × ${vs(q.d)} × ${vs(q.t)}`, "mixed units");
      add("last", "Change the thickness", "Slide to make the slab thicker or thinner. How much does every extra 10 mm cost?", { live:true, dur:900, v:{ st:"slabL" }, w:[{ live:1 }] });
    }
    function rainSteps(){
      const t = HIDE("v:t", vs(R.t)), up = fx(R.up * 100, 0);
      add("solid", "Sketch it", `The rain makes a very thin prism of water on the roof. It is ${vs(q.w)} m long, ${vs(q.d)} m wide and only ${vs(q.mm)} mm deep.`, { dur:900, v:{ st:"rain", T:0 } });
      if(set.pred) add("guessq", "Take a guess", `How much water is that? Choose one.`, { live:true, dur:500 });
      add("one", "One square metre first", `1 mm of rain on 1 m² is 1 m × 1 m × 0.001 m = 0.001 m³, and that is exactly 1 litre. So 1 mm of rain on every square metre is 1 litre.`, { dur:900, v:{ one:true }, w:[SENT("1 mm of rain on 1 m² = 1 L")] });
      add("vol", "The volume of rain", `${vs(q.mm)} mm = ${t} m, so the volume is ${vs(q.w)} × ${vs(q.d)} × ${t} = ${V()} m³.`, { dur:700, v:{ one:false }, w:[`<span class="nw">${LV1("V")} = ${vs(q.w)} × ${vs(q.d)} × ${t}</span>`, `<span class="nw">= ${NUM(V())}${un3()}</span>`] });
      add("ans", "In litres", `1 m³ is 1000 L: ${V()} × 1000 = ${HIDE("v:lit", vs(R.lit))} L. That is the same as ${vs(R.A)} m² × ${vs(q.mm)} mm.`, { dyn:"guess", live:true, auto:true, dur:700, v:{ T:"t" }, w:[`<span class="nw">${NUM(V())} × 1000 = <span class="cG">${NUM(HIDE("v:lit", vs(R.lit)))}</span>${UN("L")}</span>`] });
      add("up", "How much does the water rise?", `The same volume is now in a cylinder with a radius of ${vs(q.r)} m. Divide the volume by the area of the circle: ${V()} ÷ (π × ${vs(q.r)}²) ≈ ${HIDE("v:up", fx(R.up, 2))} m, about ${HIDE("v:up", up)} cm.`, { dur:900, v:{ T:1, lev:true }, keys:R.keys, kv:R.up, w:[`<span class="nw">${LV1("h")} = ${NUM(V())} ÷ (π × ${SQ(vs(q.r))})</span>`, { keys:R.keys }, `<span class="nw">≈ <span class="cG">${NUM(HIDE("v:up", fx(R.up, 2)))}</span>${UN("m")}</span>`] });
      mistake(`${vs(q.mm)} is in millimetres, but the other lengths are in metres.`, `${vs(q.w)} × ${vs(q.d)} × ${vs(q.mm)}`, "mixed units: not m³");
      add("last", "Change the rain", "Slide to change how much rain falls. Is the rise in the tank more than the rain, or less? Why?", { live:true, dur:900, v:{ st:"rainL", lev:false }, w:[{ live:1 }] });
    }
    function riseSteps(){
      const y2 = vs(q.y + q.up), U = HIDE("v:up", vs(q.up));
      add("solid", "Sketch it", `The rock isn't a prism, so V = Ah doesn't work for it. But the water that it pushes up makes a prism.`, { dur:900, v:{ st:"rise", T:0 } });
      if(set.pred) add("howq2", "Why does the water rise?", "Choose one.", { live:true, dur:500 });
      add("in", "Lower the rock in", `The rock takes up space, so the same amount of water is pushed up. The level goes from ${vs(q.y)} cm to ${y2} cm. Slide to lower it again.`, { dyn:"rise", live:true, auto:true, dur:700, v:{ T:"t" }, w:[SENT("volume of the rock = volume pushed up")] });
      add("up", "How far did it rise?", `${y2} ${MINUS} ${vs(q.y)} = ${U} cm.`, { dur:700, v:{ T:1, band:true }, w:[`${y2} ${MINUS} ${vs(q.y)} = <span class="cUnk">${NUM(U)}</span>`] });
      add("ans", "The volume of the rock", `The water that was pushed up is a prism ${vs(q.w)} cm by ${vs(q.d)} cm by ${U} cm: ${vs(q.w)} × ${vs(q.d)} × ${U} = ${V()} cm³. The rock has the same volume.`, { dur:700, w:[`<span class="nw">${LV1("V")} = ${vs(q.w)} × ${vs(q.d)} × ${U}</span>`, `<span class="nw">= <span class="cG">${NUM(V())}</span>${un3()}</span>`] });
      mistake(`${vs(q.w)} × ${vs(q.d)} × ${y2} is the water and the rock together.`, `${vs(q.w)} × ${vs(q.d)} × ${y2}`, "the water too");
      add("last", "Try another rock", "Slide to change the size of the rock. If the rock is twice as big, how much does the water rise?", { live:true, dur:900, v:{ st:"riseL", band:false }, w:[{ live:1 }] });
    }
    function pourSteps(){
      const Y = HIDE("v:y", vs(R.y));
      add("solid", "Sketch it", "Two prisms with different bases. The milk changes shape when it is poured, but its volume stays the same.", { dur:900, v:{ st:"pour6", T:0 } });
      add("vol", "The volume of the milk", `${vs(q.a)} × ${vs(q.a)} × ${vs(q.h)} = ${V()} cm³.`, { dur:700, v:{ hi:"a" }, w:[`<span class="nw">${LV1("V")} = ${vs(q.a)} × ${vs(q.a)} × ${vs(q.h)}</span>`, `<span class="nw">= ${NUM(V())}${un3()}</span>`] });
      if(set.pred) add("deepq", "How deep will it be?", `The tray's base is ${vs(rx(R.A / (q.a * q.a)))} times as big as the carton's. Choose the depth of the milk in the tray.`, { live:true, dur:500 });
      add("pour", "Pour it", "The same volume spreads over a bigger base, so it isn't as deep. Slide to pour it again.", { dyn:"deep", live:true, auto:true, dur:500, v:{ T:"t" }, w:[SENT("the volume stays the same")] });
      add("ans", "The depth in the tray", `The base of the tray is ${vs(q.w)} × ${vs(q.d)} = ${A()} cm². Divide the volume by it: ${V()} ÷ ${A()} = ${Y}. The milk is ${Y} cm deep.`, { dur:700, v:{ T:1, dep:true }, w:[`<span class="nw">${LV1("h")} = ${NUM(V())} ÷ ${A()}</span>`, `<span class="nw">= <span class="cG">${NUM(Y)}</span>${UN("cm")}</span>`] });
      add("last", "Change the tray", "Slide to change the length of the tray. What happens to the depth?", { live:true, dur:900, v:{ st:"pour6L", dep:false }, w:[{ live:1 }] });
    }
    function fillSteps(){
      const L = HIDE("v:lit", vs(R.lit)), hrs = fx(R.val, 1).replace(/\.0$/, ""), eqh = isInt(R.val * 10) ? "=" : "≈";
      add("solid", "Sketch it", `The pool is a rectangular prism. We need its volume, then litres, then time.`, { dur:900, v:{ st:"poolF", T:0 } });
      add("vol", "The volume", `${vs(q.w)} × ${vs(q.d)} × ${vs(q.h)} = ${V()} m³.`, { dur:700, w:[`<span class="nw">${LV1("V")} = ${vs(q.w)} × ${vs(q.d)} × ${vs(q.h)}</span>`, `<span class="nw">= ${NUM(V())}${un3()}</span>`] });
      add("lit", "In litres", `1 m³ is 1000 L: ${V()} × 1000 = ${L} L.`, { dur:700, w:[`<span class="nw">${NUM(V())} × 1000 = ${NUM(L)}${UN("L")}</span>`] });
      if(set.pred) add("timeq", "About how long will it take?", `The hose puts in ${vs(q.rate)} L each minute. Take a guess. Choose one.`, { live:true, dur:500 });
      add("min", "How many minutes?", `${L} ÷ ${vs(q.rate)} ${isInt(R.min) ? "=" : "≈"} ${HIDE("v:min", isInt(R.min) ? vs(R.min) : fx(R.min, 0))} minutes. Slide to fill the pool.`, { dyn:"time", live:true, auto:true, dur:700, v:{ T:"t" }, w:[`<span class="nw">${NUM(L)} ÷ ${vs(q.rate)} ${isInt(R.min) ? "=" : "≈"} ${NUM(HIDE("v:min", isInt(R.min) ? vs(R.min) : fx(R.min, 0)))}${UN("min")}</span>`] });
      add("ans", "How many hours?", `There are 60 minutes in an hour: ${HIDE("v:min", isInt(R.min) ? vs(R.min) : fx(R.min, 0))} ÷ 60 ${eqh} ${HIDE("v:tot", hrs)} hours.`, { dur:700, v:{ T:1 }, w:[`<span class="nw">÷ 60 ${eqh} <span class="cG">${NUM(HIDE("v:tot", hrs))}</span>${UN("hours")}</span>`] });
      mistake("A hose is measured in litres, so change the volume to litres before dividing.", `${V()} ÷ ${vs(q.rate)}`, "m³ divided by litres");
      add("last", "Change the hose", "Slide to change how fast the water comes in. If it is twice as fast, how long does it take?", { live:true, dur:900, v:{ st:"poolL" }, w:[{ live:1 }] });
    }

    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i }, typeof x === "string" ? { h:x } : x))));
  }
  const rnd4 = R => R.nm - R.nf > 1 ? R.nf + 1 : R.nm;
  const layT = (L, u) => { const n = Math.floor(L + 1e-9); return isInt(L) ? `${vs(n)} slices` : `${vs(n)} slices and one that is ${vs(rx(L - n))} ${u} thick`; };
  const an1 = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
  const cubeSay = u => ({ "mm³":"a cube only 1 mm long, like a grain of sand", "cm³":"a cube 1 cm long, about as big as the end of a finger", "m³":"a cube 1 m long, big enough to climb into", mL:"a cube 1 cm long, about 20 drops of water", L:"a cube 10 cm long, the same as a one-litre carton of milk", kL:"a cube 1 m long, big enough to climb into", ML:"a cube 10 m long, higher than a two-storey house" })[u];

  /* the tips that depend on what the class chose */
  const RIGHT = { right:() => "r", top:() => "t", cnt:() => String(S.R.V), way:() => S.q.fr === "front" ? "y" : "x", yes:() => S.R.C.yes ? "y" : "n", rad:() => "r", fill:() => "p", which:() => S.q.k === "sh" ? "a" : Math.abs(S.R.val - S.R.val2) < 1e-6 ? "s" : S.R.val > S.R.val2 ? "a" : "b", how:() => String(["mm³"].includes(S.q.a) || S.q.b === "mm³" ? 1000 : 1000000), dir:() => S.R.mul ? "b" : "s", op:() => S.q.tab === 4 ? S.R.fac === 1 ? "s" : S.R.mul ? "m" : "d" : "d", unit:() => THING[S.q.i][2], edge:() => String(S.q.e), sq:() => String(S.q.r), ht:() => "w", lit:() => "d", first:() => "u", guess:() => String(S.R.lit), rise:() => "s", deep:() => String(S.R.y), time:() => "ok" };
  function tipOf(s){
    const V = S.vote; if(!s.dyn || V == null || !S.set.pred) return s.tip;
    return s.tip + " " + (V === RIGHT[s.dyn]() ? "That's what we chose." : "Not what we chose.");
  }

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>`),
    2:icon(`<path d="M3 19l6-11 5 11z"/><path d="M9 8l8-4 4 10-7 5"/>`),
    3:icon(`<ellipse cx="12" cy="5.500" rx="7" ry="2.700"/><path d="M5 5.500v13c0 1.500 3 2.700 7 2.700s7-1.200 7-2.700v-13"/>`),
    4:icon(`<path d="M3 21h18V3H3z"/><path d="M3 15h6v6M9 21"/>`),
    5:icon(`<path d="M4 20h9V9H4z"/><path d="M4 9l5-4h9l-5 4M18 5v10l-5 5"/><path d="M20.500 8.500v7" stroke-dasharray="2 2.500"/>`),
    6:icon(`<path d="M4 6v13h16V6"/><path d="M4 11c2.700-1.800 5.300 1.800 8 0s5.300 1.800 8 0"/>`)
  };
  const TAG = { 1:"Views", 2:"Prisms", 3:"Cylinders", 4:"Units", 5:"Missing length", 6:"In context" };
  function cardParts(){
    const q = S.q, R = S.R, t = q.tab, len = `Lengths are in ${unitW(R.u)}.`, dc = `Give the answer to ${dpWords(DP())}.`;
    if(t === 1) return q.k === "bv" ? { t:"Build it from its views", s:"Cubes", word:true, slot:"These are three views of a building of cubes. Can you build it? How many cubes does it have?" + mini(), note:"" } : { t:"What do we see?", s:q.k === "cb" ? "Cubes" : cap(R.C.nm), word:true, slot:`Draw this solid from the front, from the right-hand side and from above.${q.k === "cb" ? " Then find its volume." : ""}` + mini(), note:q.k === "cb" ? "Every cube is 1 cm long." : "" };
    if(t === 2){ if(q.k === "sl") return { t:"Is every slice the same?", s:cap(R.C.nm), word:true, slot:`Can we cut ${R.C.nm} into slices that are all exactly the same?` + mini(), note:"" }; return { t:q.k === "bx" ? "A box of cubes" : "A prism", s:q.k === "bx" ? "Rectangular prism" : cap(R.F.nm), word:true, slot:`Find the volume of this ${q.k === "bx" ? "rectangular prism" : R.F.nm}.` + mini(), note:len }; }
    if(t === 3) return q.k === "cy" ? { t:"A cylinder", s:q.giv === "d" ? "From the diameter" : "From the radius", word:true, slot:"Find the volume of this cylinder." + mini(), note:len + " " + dc } : q.k === "wm" ? { t:"Which one holds more?", s:"Two cylinders", word:true, slot:"Which cylinder holds more, or do they hold the same?" + mini(), note:len } : { t:"Which one holds more?", s:"Two paper tubes", word:true, slot:`Two sheets of paper are both ${vs(q.a)} cm by ${vs(q.b)} cm. One is rolled up the long way round, and the other the short way round. Which tube holds more?`, note:"The edges just meet, with no overlap." };
    if(t === 4) return q.k === "ch" ? { t:"Which unit?", s:/³/.test(R.un) ? "Volume" : "Capacity", slot:`${R.t}: ${NUM(vs(R.n))} <span class="cUnk">?</span>`, word:true, note:`Choose from ${list(R.opt)}.` } : { t:"Change the unit", s:q.k === "vol" ? "Units of volume" : "Volume and capacity", slot:`${vs(q.n)}${UN(q.a)} = <span class="cUnk">?</span>${UN(q.b)}`, note:"" };
    if(t === 5){ const nm = { h:"height", L:"length", A:"area of the front face", e:"length of each edge", ch:"height", cr:"radius" }[q.k], so = q.k === "e" ? "cube" : q.k === "h" ? "box" : q.k === "L" || q.k === "A" ? "prism" : "cylinder"; return { t:"Work backwards", s:cap(so), word:true, slot:`The volume of this ${so} is ${NUM(R.pi ? fx(R.Vg, 1) : vs(R.V))} ${U3()}. Find the ${nm}.` + mini(), note:len }; }
    return { t:"In context", s:R.C.nm, word:true, slot:NB(R.C.ask(q)), note:"Sketch it first, and mark the lengths." };
  }
  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old ones fade out, so
     Back plays every move in reverse. Bodies (t "w") live in the world and are looked at through the view; everything else is flat.
     Water and solids are blue, a second piece gold, what is hidden or asked about orange and pink; the answer is green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", unk:"#db2777", ans:"#15803d", s:"#ea580c", sD:"#c2410c", sF:"rgba(249,115,22,.24)", h:"#64748b", hD:"#334155",
    aD:"#1d4ed8", bD:"#c2410c", cD:"#6d28d9", teal:"#0f766e", red:"#dc2626" };
  /* the surfaces: circles and ends orange, curved surfaces blue (a second one, or the inside of a hole, purple), flat faces teal, gold and grey */
  const FC = [[[249,115,22], "#9a3412"], [[59,130,246], "#1e40af"], [[139,92,246], "#5b21b6"], [[20,184,166], "#115e59"], [[234,179,8], "#854d0e"], [[132,204,22], "#3f6212"], [[100,116,139], "#334155"]].map(([c, d]) => ({ c, d }));
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 560 && W > H;
    G.cw = clamp(W * .3, 212, 330); G.iw = clamp(W * .27, 165, 290); G.ih = clamp(H * .3, 96, 170);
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




  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});


  /* ---------------- labels on sides ---------------- */
  /* the side of p–q that points out of the shape (screen direction) */
  function outDir(p, q, poly){
    const d = norm(sub2(q, p)), m = mid(p, q), e = Math.max(1e-3, dist(p, q) * .01); let n = [d[1], -d[0]];
    if(inPoly(poly, [m[0] + n[0] * e, m[1] + n[1] * e])) n = [-n[0], -n[1]];
    return [n[0], -n[1]];
  }
  function sideLab(key, a, b, n, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * .98, m = [lerp(a[0], b[0], o.t || .5), lerp(a[1], b[1], o.t || .5)], at = (off, nn) => { const s = Math.abs(nn[0]) > .42 ? (nn[0] > 0 ? "start" : "end") : "middle"; return { x:m[0] + nn[0] * off, y:m[1] + nn[1] * off + (s === "middle" ? (nn[1] > 0 ? fs * .8 : -fs * .18) : fs * .34), a:s }; };
    const off = o.off == null ? u * .5 : o.off, neg = [-n[0], -n[1]];
    return Object.assign({ t:"tx", k:key, h, fs, cls:o.cls || "mt", c:o.c || COL.ink, o:1, z:3, halo:true, pri:o.pri || 4 }, at(off, n), { alts:o.noAlt ? [] : [at(off * .8, neg), at(off + fs * 1.25, n)] });
  }
  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");
  /* a length marked with arrows, outside the shape */
  function dimSp(key, a, b, n, h, c){ const o = G.u * 1.35; return { t:"dim", k:key, x1:a[0] + n[0] * o, y1:a[1] + n[1] * o, x2:b[0] + n[0] * o, y2:b[1] + n[1] * o, nx:n[0], ny:n[1], h, fs:G.u * .98, c:c || COL.ink, o:1, z:3 }; }
  const tick = (sp, key, a, b) => { const m = mid(a, b), v = norm(sub2(b, a)), n = [-v[1], v[0]], t = G.u * .38; sp.push(lnS(key, [m[0] - n[0] * t, m[1] - n[1] * t], [m[0] + n[0] * t, m[1] + n[1] * t], COL.line, { sw:2.2, z:2 })); };


  const mixW = (c, k, sh) => "rgb(" + c.map(x => Math.round(clamp((255 + (x - 255) * k) * sh, 0, 255))).join(",") + ")";
  const LT = (() => { const l = [-.42, .55, .72], d = Math.hypot(...l); return l.map(x => x / d); })();
  const shade = n => clamp(.8 + .25 * Math.abs(n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2]), .76, 1.04);
  const f1 = v => v.toFixed(1);

  /* ---------------- drawing the bodies ----------------
     The view says where the eye is and where the middle of the world goes on the board: { az, el, s, x, y }.
     A body's look: ci its colour, kk how strong, gl how clear it is (glass), gs its grid [[step, strength], …], go how much of the grid shows */
  let VIEW = { az:-31, el:24, s:40, x:0, y:0 };
  const setView = v => { VIEW = v; cam(v.az, v.el); };
  const PT = p => { const a = prj(p); return [VIEW.x + a[0] * VIEW.s, VIEW.y - a[1] * VIEW.s]; };
  const xy = p => { const a = prj(p); return f1(VIEW.x + a[0] * VIEW.s) + " " + f1(VIEW.y - a[1] * VIEW.s); };
  const seeN = n => [dot3(VW[0], n), dot3(VW[1], n), dot3(VW[2], n)];
  const inkOf = s => s.ink || COL.ink;
  const colOf = s => { const c = FC[s.ci == null ? 1 : s.ci].c; return s.mixC ? lerp3(FC[s.mixC[0]].c, c, s.mixC[1]) : c; };
  const tone = (s, n, hi) => s.flat ? s.flat : mixW(colOf(s), hi ? lerp(s.kk || .44, .74, hi) : s.kk || .44, shade(seeN(n)));
  /* grid lines on a flat piece with corner O and edges A, B (vectors), every st along each */
  function gridOn(O, A, B, st){
    const la = len3(A), lb = len3(B), p0 = PT(O), q = v => { const a = prj(v); return [a[0] * VIEW.s, -a[1] * VIEW.s]; }, a = q(mul3(A, 1 / la)), b = q(mul3(B, 1 / lb)), Av = q(A), Bv = q(B); let d = "";
    for(let i = st; i < la - st * .02; i += st){ const x = p0[0] + a[0] * i, y = p0[1] + a[1] * i; d += `M${f1(x)} ${f1(y)}L${f1(x + Bv[0])} ${f1(y + Bv[1])}`; }
    for(let j = st; j < lb - st * .02; j += st){ const x = p0[0] + b[0] * j, y = p0[1] + b[1] * j; d += `M${f1(x)} ${f1(y)}L${f1(x + Av[0])} ${f1(y + Av[1])}`; } return d;
  }
  function gridPath(s, f, st){
    if(s.t3 === "bx"){ const [x, y, z] = s.at, [w, d, h] = s.sz, i = f.bx; if(i === 0 || i === 1) return gridOn([x, y, i ? z + h : z], [w, 0, 0], [0, d, 0], st); if(i === 2 || i === 4) return gridOn([x, i === 2 ? y : y + d, z], [w, 0, 0], [0, 0, h], st); return gridOn([i === 3 ? x + w : x, y, z], [0, d, 0], [0, 0, h], st); }
    if(s.t3 !== "pr") return ""; const O = s.f.out; let d = "";
    if(f.cap){ const b = bbox(O), z = f.cap > 0 ? s.L : 0; for(let x = b.x0 + st; x < b.x1 - st * .02; x += st) spans(O, 0, x).forEach(([p, q]) => { d += `M${xy(toW(s, x, p, z))}L${xy(toW(s, x, q, z))}`; }); for(let y = b.y0 + st; y < b.y1 - st * .02; y += st) spans(O, 1, y).forEach(([p, q]) => { d += `M${xy(toW(s, p, y, z))}L${xy(toW(s, q, y, z))}`; }); return d; }
    const a = O[f.sd], e = O[(f.sd + 1) % O.length], b = bbox(O);
    for(let z = st; z < s.L - st * .02; z += st) d += `M${xy(toW(s, a[0], a[1], z))}L${xy(toW(s, e[0], e[1], z))}`;
    if(!f.sm) [0, 1].forEach(ax => { if(Math.abs(a[ax] - e[ax]) < 1e-6 || (ax === 1 && Math.abs(a[0] - e[0]) > 1e-6)) return; const lo = Math.min(a[ax], e[ax]), hi = Math.max(a[ax], e[ax]), m = ax ? b.y0 : b.x0; for(let c = m + st * Math.ceil((lo - m) / st + 1e-6); c < hi - st * .02; c += st){ const t = (c - a[ax]) / (e[ax] - a[ax]), p = [lerp(a[0], e[0], t), lerp(a[1], e[1], t)]; d += `M${xy(toW(s, p[0], p[1], 0))}L${xy(toW(s, p[0], p[1], s.L))}`; } });
    return d;
  }
  /* which faces share an edge, so that a line is drawn only where a solid really bends or turns away */
  const CREASE = Math.cos(11 * D2R);
  const EDG = new WeakMap();                                                  /* the pairs of a solid's faces that meet, kept while the solid is on the board */
  function edgesOf(s, F){
    if(s.t3 === "bx") return null; const L = [];
    if(s.t3 === "pr"){ const n = s.f.out.length; for(let i = 0; i < n; i++){ const S1 = 2 + i, j = (i + 1) % n, lo = [toW(s, ...s.f.out[i], 0), toW(s, ...s.f.out[j], 0)], hi = [toW(s, ...s.f.out[i], s.L), toW(s, ...s.f.out[j], s.L)]; L.push([lo[0], lo[1], 0, S1], [hi[0], hi[1], 1, S1], [lo[1], hi[1], S1, 2 + j]); } return L; }
    let E = EDG.get(s.F); if(!E){ E = []; const M = new Map(), k = p => Math.round(p[0] * 1e4) + "," + Math.round(p[1] * 1e4) + "," + Math.round(p[2] * 1e4);
      s.F.forEach((f, i) => f.P.forEach((a, j) => { const b = f.P[(j + 1) % f.P.length], x = k(a), y = k(b); if(x === y) return; const e = x < y ? x + "|" + y : y + "|" + x, o = M.get(e); if(o) o[3] = i; else { const z = [a, b, i, -1]; M.set(e, z); E.push(z); } })); EDG.set(s.F, E); }
    const at = s.at && (s.at[0] || s.at[1] || s.at[2]) ? s.at : null; return at ? E.map(e => [add3(e[0], at), add3(e[1], at), e[2], e[3]]) : E;
  }
  /* part: "back" the far side of a clear solid, "front" the near side, or all of it */
  function bodySvg(s, part){
    const F = bodyF(s), T = VW[2], vis = F.map(f => dot3(f.n, T) > 1e-6), gl = s.gl || 0, ink = inkOf(s), sw = s.sw == null ? 1.9 : s.sw, E = edgesOf(s, F), pa = P => "M" + P.map(xy).join("L") + "Z";
    /* the edges of the faces that face us (or don't): only where the solid really bends, or turns away */
    const line = want => { if(!E) return F.map((f, i) => vis[i] === want ? pa(f.P) : "").join(""); let d = ""; for(const [a, b, i, j] of E){ const u = vis[i], v = j < 0 ? u : vis[j]; if(want ? !(u || v) : u || v) continue; if(u === v && j >= 0 && dot3(F[i].n, F[j].n) > CREASE) continue; d += `M${xy(a)}L${xy(b)}`; } return d; };
    let h = "";
    if(part !== "front"){
      if(gl > .01){ F.forEach((f, i) => { if(!vis[i]) h += `<path d="${pa(f.P)}" fill="${tone(s, mul3(f.n, -1))}" fill-opacity="${(.16 * gl).toFixed(3)}" stroke="none"/>`; }); h += `<path d="${line(false)}" fill="none" stroke="${COL.muted}" stroke-width="1.3" stroke-dasharray="5 5" stroke-opacity="${(.6 * gl).toFixed(3)}"/>`; }
      if(part === "back") return h;
    }
    const fo = (s.fo == null ? 1 : s.fo) * (gl > .01 ? lerp(1, .13, gl) : 1), V = []; F.forEach((f, i) => { if(vis[i]) V.push(i); });
    let L = V; if(s.t3 === "pr" && !convexF(s.f)){ const D = FRM[s.fr || "up"], sides = V.filter(i => !F[i].cap), O = s.f.out, o = farFirst(sides.map(i => ({ pts:[O[F[i].sd], O[(F[i].sd + 1) % O.length]] })), [dot3(D[0], T), dot3(D[1], T)]); L = o.map(i => sides[i]).concat(V.filter(i => F[i].cap)); }
    const solid = L !== V, G = s.gs || [], go = (s.go == null ? 1 : s.go), B = {};
    const grid = i => G.map(([st, op]) => { const d = gridPath(s, F[i], st); return d ? `<path d="${d}" fill="none" stroke="${s.gc || ink}" stroke-width="${op > .55 ? 1.5 : 1}" stroke-opacity="${(op * go).toFixed(3)}"/>` : ""; }).join("");
    L.forEach(i => { const f = F[i], c = f.cut && s.cutC ? s.cutC : tone(s, f.n, f.cap ? s.capH : 0); if(!solid && f.sm){ (B[c] = B[c] || []).push(pa(f.P)); return; } h += `<path d="${pa(f.P)}" fill="${c}" fill-opacity="${fo.toFixed(3)}" stroke="${solid ? ink : fo > .9 ? c : "none"}" stroke-width="${solid ? sw : .7}" stroke-linejoin="round"/>`; if(go > .01) h += grid(i); });
    const cu = Object.keys(B).map(c => `<path d="${B[c].join("")}" fill="${c}" stroke="${c}" stroke-width=".7"/>`).join(""); if(cu) h = (fo < .995 ? `<g opacity="${fo.toFixed(3)}">${cu}</g>` : cu) + h;
    if(go > .01) L.forEach(i => { if(!solid && F[i].sm) h += grid(i); });
    if(!solid && sw > 0) h += `<path d="${line(true)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
    return h;
  }
  /* a sheet of paper that rolls up: w across, h high, b how far it is rolled (0 flat, 1 a tube). It never stretches */
  function sheetSvg(s){
    const N = 40, b = clamp(s.b, .002, 1), R = s.w / (2 * PI * b), T = VW[2], Q = []; for(let i = 0; i <= N; i++){ const a = (i / N - .5) * 2 * PI * b; Q.push([s.at[0] + R * Math.sin(a), s.at[1] - R * Math.cos(a) + lerp(0, R, 1), a]); }
    const S1 = []; for(let i = 0; i < N; i++){ const a = (Q[i][2] + Q[i + 1][2]) / 2, n = [Math.sin(a), -Math.cos(a), 0], m = [(Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2]; S1.push({ i, n, d:m[0] * T[0] + m[1] * T[1] }); } [0, N].forEach(i => { S1.push({ e:Q[i], d:Q[i][0] * T[0] + Q[i][1] * T[1] + (b > .5 ? 0 : 1e6) }); }); S1.sort((x, y) => x.d - y.d);
    let h = ""; const W = (q, z) => xy([q[0], q[1], s.at[2] + z]); S1.forEach(({ i, n, e }) => { if(e){ h += `<path d="M${W(e, 0)}L${W(e, s.h)}" stroke="${COL.ink}" stroke-width="1.8" fill="none"/>`; return; } const out = dot3(n, T) > 0, c = mixW(FC[s.ci].c, out ? .42 : .22, shade(seeN(out ? n : mul3(n, -1)))); h += `<path d="M${W(Q[i], 0)}L${W(Q[i + 1], 0)}L${W(Q[i + 1], s.h)}L${W(Q[i], s.h)}Z" fill="${c}" stroke="${c}" stroke-width=".8"/>`; const top = `M${W(Q[i], s.h)}L${W(Q[i + 1], s.h)}`, bot = `M${W(Q[i], 0)}L${W(Q[i + 1], 0)}`; h += `<path d="${top}${out || b < .35 ? bot : ""}" stroke="${COL.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; });
return h;
  }
  /* the world: containers are drawn in two halves, with what is inside them between */
  function worldSvg(L){
    const op = (s, h) => { const o = s.o == null ? 1 : s.o; return !h || o < .004 ? "" : o < .996 ? `<g opacity="${o.toFixed(3)}">${h}</g>` : h; }, one = (s, p) => s.t3 === "sh" ? sheetSvg(s) : bodySvg(s, p), kids = {}, top = [];
    L.forEach(s => { if(s.in && L.some(x => x.k === s.in)) (kids[s.in] = kids[s.in] || []).push(s); else top.push(s); });
    const draw = A => orderB(A).map(s => kids[s.k] ? op(s, one(s, "back")) + draw(kids[s.k]) + op(s, one(s, "front")) : op(s, one(s))).join("");
    return draw(top);
  }
  /* how much room a list of points takes, looked at from an eye */
  const seenBox = (pts, eye) => { const [a, e] = [VIEW.az, VIEW.el]; cam(...eye); const Q = pts.map(prj); cam(a, e); return bbox(Q); };
  /* the view that puts points in the middle of a box. s: a scale to use */
  function fitView(pts, box, eye, maxS, s0){ const b = seenBox(pts, eye), s = s0 || Math.min(box.w / Math.max(1e-9, b.x1 - b.x0), box.h / Math.max(1e-9, b.y1 - b.y0), maxS || 1e9); return { az:eye[0], el:eye[1], s, x:box.x + box.w / 2 - (b.x0 + b.x1) / 2 * s, y:box.y + box.h / 2 + (b.y0 + b.y1) / 2 * s }; }
  const ptsAll = L => L.flatMap(s => s.t3 === "sh" ? [[s.at[0] - s.w / 2, s.at[1], s.at[2]], [s.at[0] + s.w / 2, s.at[1], s.at[2] + s.h]] : ptsOfB(s));
  /* a drawing on paper: the same bodies, looked at straight on, with flat colours. x, y: its bottom left corner */
  function paperSvg(L, eye, x, y, s){
    const v0 = VIEW, b = seenBox(ptsAll(L), eye); setView({ az:eye[0], el:eye[1], s, x:x - b.x0 * s, y:y + b.y0 * s });
    const h = orderB(L).map(z => bodySvg(Object.assign({}, z, { gl:0, sw:1.8, flat:mixW(FC[z.ci].c, z.k3 || .3, 1), go:z.gs ? 1 : 0, gs:z.gs ? [[1, .85]] : null }))).join(""); setView(v0); return h;
  }
  const paperBox = (L, eye) => { const b = seenBox(ptsAll(L), eye); return { w:b.x1 - b.x0, h:b.y1 - b.y0 }; };

  /* ---------------- where the picture goes ---------------- */
  const foldAt = k => { const f = S.fvs[ST[k].id]; return f != null ? f : k < S.step || (S.tw && S.tw.dir < 0) ? 1 : S.tw || S.pr < 1 ? 0 : 1; };
  const Tof = (v, k) => v.T === "t" ? (k < 0 ? 0 : foldAt(k)) : v.T == null ? 1 : v.T;
  function boxAt(k, m){
    if(G.mbox) return Object.assign({}, G.mbox);
    const r = resFor(k), u = G.u, a = Object.assign({ l:3, r:3.4, t:1.2, b:2 }, m || {}), x = u * a.l, y = u * a.t + r.top;
    return { x, y, w:Math.max(60, G.W - x - u * a.r - r.right), h:Math.max(60, G.H - y - u * a.b - r.bot) };
  }
  /* two pictures: side by side, or one above the other on a phone. f: how much the first one gets */
  function twoAt(k, f, m1, m2, fp){
    const r = resFor(k), u = G.u, a = Object.assign({ l:2, r:1.6, t:1.4, b:2 }, m1 || {}), b = Object.assign({ l:2, r:2.4, t:1.4, b:2 }, m2 || {}), W = G.W - r.right, H = G.H - r.top - r.bot, p = fp || .52;
    const mk = (x, y, w, h, c) => ({ x:x + c.l * u, y:y + c.t * u, w:Math.max(50, w - (c.l + c.r) * u), h:Math.max(44, h - (c.t + c.b) * u) });
    return G.wide ? [mk(0, r.top, W * f, H, a), mk(W * f, r.top, W * (1 - f), H, b)] : [mk(0, r.top, W, H * p, a), mk(0, r.top + H * p, W, H * (1 - p), b)];
  }
  const viewS = (sp, V, win) => { sp.push(Object.assign({ t:"view", k:"view", win:win || null }, V)); setView(V); };
  const wB = (sp, b) => { const s = Object.assign({ t:"w", o:1 }, b); sp.push(s); return s; };
  /* a long label beside a sloping edge moves out until its near corner clears the line */
  function clearOf(s, a, b){
    if(Math.abs(b[1] - a[1]) < 2 || Math.abs(b[0] - a[0]) < 2) return s;
    const e = norm(sub2(b, a)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), up = s.y < lerp(a[1], b[1], (s.x - a[0]) / (b[0] - a[0])), B = boxOf(s).q; let m = 0;
    B.forEach(p => { const t = (p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]; if(t < -4 || t > L + 4) return; const y = a[1] + (p[0] - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); m = Math.max(m, up ? p[1] - y : y - p[1]); });
    if(m > 0) s.y += (up ? -1 : 1) * m; return s;
  }
  const both1 = (sp, key, a, b, n, h, o) => sp.push(clearOf(sideLab(key, a, b, n, h, Object.assign({ c:COL.ink, off:G.u * .42, pri:5 }, h === "?" ? { fs:G.u * 1.5 } : {}, o || {})), a, b));      /* a length to find: a question mark that is easy to see */
  const tx = (sp, key, p, h, o) => sp.push(Object.assign({ t:"tx", k:key, x:p[0], y:p[1], h, fs:G.u * 1.1, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:4 }, o || {}));
  const wt = v => vs(v) + (S.R && S.R.u ? " " + S.R.u : "");
  /* a length on an edge in space */
  const edL = (sp, key, a, b, n, h, o) => both1(sp, key, PT(a), PT(b), n, h, o);
  /* a value that is given, asked for, or found */
  const valOf = (id, v, val, key) => v.ask === id ? ["?", COL.unk] : v.found === id ? [HIDE(key || "v:x", wt(val)), COL.ans] : [wt(val), COL.ink];

  /* ---------------- the solid in this question: a face, how far it is pushed, and the way it lies ---------------- */
  function bodyQ(){ const q = S.q, R = S.R; if(R.f) return { f:R.f, L:q.L, fr:q.fr }; if(q.tab === 3 || R.pi) return { f:cirF(q.r), L:q.h, fr:"up" }; if(q.k === "e") return { f:rectF(0, 0, q.e, q.e), L:q.e, fr:"up" }; return { f:rectF(0, 0, q.w, q.d), L:q.h, fr:"up" }; }
  const eyeOf = fr => fr === "side" ? [-57, 24] : EYE.home;
  const prB = (k, B, o) => Object.assign({ k, t3:"pr", f:B.f, L:B.L, fr:B.fr, at:restAt(B.f, B.L, B.fr), ci:1 }, o || {});
  /* the part of a pushed solid from z0 to z0 + th, moved off along the way it is pushed */
  function part(k, B, z0, th, off, o){ const b = prB(k, B), D = FRM[B.fr][2]; b.L = th; b.at = add3(b.at, D, z0 + (off || 0)); return Object.assign(b, o || {}); }
  const slN = L => Math.ceil(L - 1e-9);
  /* the lengths on a box */
  function boxDims(sp, w, d, h, T){ if(T.w) edL(sp, "Dw", [-w / 2, -d / 2, 0], [w / 2, -d / 2, 0], [-.25, 1], T.w[0], { c:T.w[1] || COL.ink }); if(T.d) edL(sp, "Dd", [w / 2, -d / 2, 0], [w / 2, d / 2, 0], [.6, .8], T.d[0], { c:T.d[1] || COL.ink }); if(T.h) edL(sp, "Dh", [w / 2, d / 2, 0], [w / 2, d / 2, h], [1, 0], T.h[0], { c:T.h[1] || COL.ink }); }
  /* the lengths on the face of a prism that lies down, and its length */
  function prisDims(sp, B, F, p, v, L, bd){
    const at = (x, y, z) => toW(b0, x, y, z), b0 = bd || prB("x", B), poly = B.f.out.map(q => PT(at(q[0], q[1], B.L))).map(q => [q[0], -q[1]]), u = G.u, wq = b => [b[0], -b[1]];
    /* a side whose face we can see is marked on its far edge, outside the solid, so the number isn't written across the face */
    const D3 = FRM[b0.fr || "up"], far = B.f.out.map(q => PT(at(q[0], q[1], 0))).map(q => [q[0], -q[1]]), seen = l => { const e = norm(sub2(l.q, l.p)), m = mid(l.p, l.q); let n = [e[1], -e[0]]; if(inPoly(B.f.out, add2(m, mul2(n, .02)))) n = mul2(n, -1); return dot3(add3(mul3(D3[0], n[0]), D3[1], n[1]), VW[2]) > .02; };
    if(v.dims !== "L") F.labs(p).forEach((l, i) => { const fa = !l.ins && seen(l), zz = fa ? 0 : B.L, a = PT(at(l.p[0], l.p[1], zz)), b = PT(at(l.q[0], l.q[1], zz)); if(l.ins){ sp.push(lnS("Lx" + i, a, b, COL.line, { sw:2, dash:"6 5", z:2 })); const s = u * .5, e = norm(sub2(b, a)); sideRa(sp, "Lr" + i, a, e, PT(at(l.p[0] + 1, l.p[1], B.L)), s); const t0 = S.q.c === "para" ? .55 : S.q.c === "tri" ? .25 : .34; for(let f = 1.1; ; f *= .92){ both1(sp, "Lf" + i, a, b, [1, 0], wt(l.v), { pri:5, t:t0, fs:u * f, off:u * .42 * f / 1.1 }); if(f < .84 || boxOf(sp[sp.length - 1]).q.every(c => inPoly(poly, [c[0], -c[1]]))) break; sp.pop(); } return; }      /* the height inside: a little smaller if the face is narrow there */ both1(sp, "Lf" + i, a, b, outDir(wq(a), wq(b), fa ? far : poly), wt(l.v), {}); });
    const T = valOf("L", v, L == null ? B.L : L); if(v.dims) if(B.fr === "front"){ const x = bbox(B.f.out).x1, y = B.f.out.find(q => Math.abs(q[0] - x) < 1e-6 && q[1] < 1e-6) ? 0 : B.f.out.find(q => Math.abs(q[0] - x) < 1e-6)[1], X = y > 0 ? Math.max(...B.f.out.filter(q => q[1] < 1e-6).map(q => q[0])) : x; edL(sp, "LL", at(X, 0, B.L), at(X, 0, 0), [.6, .8], T[0], { c:T[1] }); } else edL(sp, "LL", at(0, 0, 0), at(0, 0, B.L), [-.35, 1], T[0], { c:T[1] });
  }
  function sideRa(sp, key, P, e, Q, m){ const g = norm(sub2(Q, P)), A = add2(P, mul2(e, m)), C = add2(P, mul2(g, m)); sp.push(pathS(key, [A, add2(A, mul2(g, m)), C], COL.line, { sw:1.7 })); }
  const pathS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:2.2, o:1, z:2 }, o || {});
  function fitTo(pts, box, maxS){ const b = bbox(pts), s = Math.min(box.w / Math.max(1e-6, b.x1 - b.x0), box.h / Math.max(1e-6, b.y1 - b.y0), maxS || 1e9), ox = box.x + (box.w - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy = box.y + (box.h - (b.y1 - b.y0) * s) / 2 + b.y1 * s; return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s] }; }
  /* a cylinder's radius or diameter on its top, and its height beside it */
  function canDims(sp, r, h, O, v, o){
    o = o || {}; const X = [VW[0][0], VW[0][1], 0], C = add3(O, [0, 0, h]), dia = !v.rad && S.q.giv === "d", a = PT(dia ? add3(C, X, -r) : C), b = PT(add3(C, X, r)), kt = o.k || "", T = o.r ? [o.r, COL.ink] : v.ask === "r" ? ["?", COL.unk] : v.found === "r" ? [HIDE("v:x", wt(r)), COL.ans] : [dia ? wt(2 * r) : HIDE(S.q.giv === "d" ? "v:r" : "", wt(r)), S.q.giv === "d" && !dia ? COL.unk : COL.ink];
    sp.push(lnS("Cr" + kt, a, b, T[1] === COL.ink ? COL.line : T[1], { sw:2.6, z:2 })); if(!dia) sp.push({ t:"dot", k:"Cc" + kt, x:a[0], y:a[1], r:G.u * .16, c:COL.line, o:1, z:3 }); both1(sp, "Crt" + kt, a, b, [0, -1], T[0], { c:T[1], off:G.u * .22 });
    /* a label that would cross the rim goes above it */
    { const z = sp[sp.length - 1], rs = r * VIEW.s, ry = rs * Math.sin(Math.abs(VIEW.el) * D2R), wd = txW(z.h || "", z.fs, "mt"), up = G.u * .22 + z.fs * .92, half = dia ? 0 : rs / 2, room = up < ry ? rs * Math.sqrt(1 - (up / ry) * (up / ry)) : 0; if(ry > 1 && half + wd / 2 > room - 2){ z.y = a[1] - ry - G.u * .32; z.alts = []; } }
    const H = o.h ? [o.h, COL.ink] : valOf("h", v, h), p = add3(O, X, r); if(!o.noH) edL(sp, "Ch" + kt, p, add3(p, [0, 0, h]), [1, 0], H[0], { c:H[1] });
  }
  /* a place to write in the middle of a face: for an L-shape, in the middle of its bigger arm */
  function inFace(O){ const q = S.q; if(q.c !== "ell" || !q.p) return cenOf(O); const p = q.p; return p.a * p.h >= p.w * p.b ? [p.a / 2, p.h / 2] : [p.w / 2, p.b / 2]; }
  const rectP3 = (x0, y0, x1, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const GLASS = { ci:6, gl:1, gs:null, sw:2 };

  /* ---------------- the pictures ---------------- */
  const SC = {
    none(){},
    /* ================= tab 1 ================= */
    vw(sp, v, k){
      const q = S.q, R = S.R, cub = q.k !== "ps", H = cub ? Hat(v, k) : null, u = G.u, tw = G.mbox ? [G.mbox, G.mbox] : twoAt(k, .54, { l:1.4, r:.6, t:1, b:1.4 }, { l:1.2, r:1, t:.8, b:.9 }, .56), base = cub ? null : R.P, X = cub ? q.H[0].length : 0, Y = cub ? q.H.length : 0, Z = cub ? zMax() : 0;
      const bd = cub ? [[-X / 2, -Y / 2, 0], [X / 2, Y / 2, Z]] : base.reduce((m, b) => { const [lo, hi] = boundsOf(b); return [m[0].map((x, i) => Math.min(x, lo[i])), m[1].map((x, i) => Math.max(x, hi[i]))]; }, [[9, 9, 9], [-9, -9, -9]]), sz = sub3(bd[1], bd[0]), pd = cub ? 0 : .7, ar = Math.max(sz[0], sz[1]) * .3;
      const only = G.mbox && q.k === "bv"; if(!only){
        const cor = []; for(let i = 0; i < 8; i++) cor.push([bd[i & 1 ? 1 : 0][0] + (i & 1 ? pd : -pd), bd[i & 2 ? 1 : 0][1] + (i & 2 ? pd : -pd), bd[i & 4 ? 1 : 0][2]]);
        const hm = cor.concat([[0, bd[0][1] - ar - pd, 0], [bd[1][0] + ar + pd, 0, 0]]), E = v.eye || "home", hb = Object.assign({}, tw[0], { w:tw[0].w - u * 4.2, h:tw[0].h - (G.mbox ? u : 0) }), s = Math.min(...["home", "front", "right", "top"].map(e => fitView(e === "home" ? hm : cor, e === "home" ? hb : tw[0], EYE[e]).s)), look = S.looks[k], ey = look || EYE[E], hm1 = ey[0] === EYE.home[0] && ey[1] === EYE.home[1], V = fitView(hm1 ? hm : cor, hm1 ? hb : tw[0], ey, 0, s); viewS(sp, V, v.hi && v.eye !== "home" ? [0, .64] : null); G.bigS = s;
        wB(sp, { k:"mat", t3:"bx", at:[bd[0][0] - pd, bd[0][1] - pd, -.12 * (cub ? 1 : sz[0] / 5)], sz:[sz[0] + 2 * pd, sz[1] + 2 * pd, .12 * (cub ? 1 : sz[0] / 5)], ci:3, kk:.2, sw:1.2, ink:"#5b8f89", gs:cub ? [[1, .7]] : null });
        const hidK = v.glass ? new Set(R.hid.map(h => h.join(""))) : null;
        if(cub) cubesOf(H).forEach(b => { const hd = hidK && hidK.has(b.rcz.join("")); wB(sp, Object.assign(b, { from:{ at:add3(b.at, [0, 0, 1.4]) } }, hidK ? hd ? { ci:0, kk:.95 } : { gl:1, sw:1.2 } : {})); }); else base.forEach(b => wB(sp, Object.assign({}, b, { sw:2 })));
        if((E === "home" || E === "back") && !look){ const back = E === "back"; if(!back) dirArrow(sp, "aF", [0, bd[0][1] - pd - ar, 0], [0, bd[0][1] - pd - ar * .22, 0], "front", [0, 1]), dirArrow(sp, "aR", [bd[1][0] + pd + ar, 0, 0], [bd[1][0] + pd + ar * .22, 0, 0], "right side", [1, .35]); }
        if(v.nums === true && cub && !look && E === "home") H.forEach((r, i) => r.forEach((h, c) => { const z = h && topSpot(H, i, c); if(z) tx(sp, `n${i}${c}`, add2(PT([c + z[0] - X / 2, i + z[1] - Y / 2, h]), [0, Math.min(u * 1.02, V.s * .4) * .34]), String(h), { fs:Math.min(u * 1.02, V.s * .4), c:COL.unk, pri:6, z:3 }); }));
        if(v.edit && k === S.step) G.hitH = { H, X, Y };
      }
      if(G.mbox && !only) return;
      /* the drawings: the top view above the front view, the right-hand view beside it */
      const W = sz[0], D = sz[1], T = sz[2], g = u * 2.1, bx = tw[1], flat = !G.wide && !v.guide && !G.mbox, mx = Math.max(T, D), c = flat ? Math.min((bx.w - g * 1.6) / (2 * W + D), (bx.h - g) / mx, u * (cub ? 3.2 : 1.6)) : Math.min((bx.w - g * .8) / (W + D), (bx.h - g * 2) / (T + D), u * (cub ? 3.2 : 1.6)), tot = flat ? [(2 * W + D) * c + g * 1.6, mx * c + g] : [(W + D) * c + g * .8, (T + D) * c + g * 2], x0 = bx.x + (bx.w - tot[0]) / 2, y0 = bx.y + (bx.h - tot[1]) / 2;
      /* on a narrow board they stand in a row */
      const P = flat ? { front:[x0, y0 + mx * c, W, T], right:[x0 + W * c + g * .8, y0 + mx * c, D, T], top:[x0 + (W + D) * c + g * 1.6, y0 + mx * c, W, D] } : { top:[x0, y0 + D * c, W, D], front:[x0, y0 + D * c + g + T * c, W, T], right:[x0 + W * c + g * .8, y0 + D * c + g + T * c, D, T] }, orig = cub ? q.H : null, dH = v.tgt ? q.H : H;
      G.pan = { P, c, X, Y };
      ["front", "right", "top"].forEach(n => {
        const [x, y, w, h] = P[n], on = v.dr.includes(n); if(only || cub || on) sp.push({ t:"gp", k:"g" + n, x, y, s:c, nx:w, ny:h, plain:!cub, o:1, z:0 });
        if(on){ const L = cub ? cubesOf(dH, { gs:[[1, 1]], k3:v.tgt ? .34 : .3 }) : base; if(L.length){ let fr = null; if(v.hi === n && !only && v.eye !== "home"){ const p = PT([n === "right" ? 0 : bd[0][0], n === "front" ? 0 : bd[0][1], n === "top" ? 0 : bd[0][2]]); fr = { x:p[0], y:p[1], s:G.bigS }; } sp.push({ t:"vp", k:"d" + n, L, eye:EYE[n], x, y, s:c, o:1, z:1, from:fr, win:fr ? [.64, 1] : null, sig:n + JSON.stringify(cub ? dH : 0) }); } }
        const chk = v.edit && k === S.step, same = chk && { front:() => colMax(H).join() === colMax(orig).join(), right:() => rowMax(H).join() === rowMax(orig).join(), top:() => footOf(H).join() === footOf(orig).join() }[n](), lb = chk ? HIDE("v:ck" + n, VNM[n] + (same ? " ✓" : " ✗")) : VNM[n];
        if(cub || on || only) tx(sp, "t" + n, [x + w * c / 2, y + u * 1.12], lb, { cls:"ui", fs:u * .8, c:chk ? same ? COL.ans : COL.red : v.hi === n ? COL.unk : COL.muted, pri:3, pan:true });
      });
      if(v.nums && cub){ const N = v.nums === "lim" ? R.most : H; N.forEach((r, i) => r.forEach((h, j) => { if(h) tx(sp, `m${i}${j}`, [P.top[0] + (j + .5) * c, P.top[1] - (i + .5) * c + u * .36], String(h), { fs:Math.min(u * 1.1, c * .62), c:COL.unk, pri:6, pan:true }); })); }
      if(v.nums === "lim"){ const cs = Math.min(u, c * .55); R.col.forEach((h, j) => tx(sp, "cl" + j, [P.front[0] + (j + .5) * c, P.front[1] - h * c + cs * 1.05], String(h), { fs:cs, c:COL.aD, pri:6 })); R.row.forEach((h, i) => tx(sp, "rl" + i, [P.right[0] + (i + .5) * c, P.right[1] - h * c + cs * 1.05], String(h), { fs:cs, c:COL.cD, pri:6 })); }
      if(v.guide){ const l = (key, a, b, cc) => sp.push(lnS(key, a, b, cc, { sw:2, dash:"6 6", z:2 })); [0, W].forEach((w, i) => l("gv" + i, [P.front[0] + w * c, P.front[1] - T * c], [P.top[0] + w * c, P.top[1]], COL.aD)); [0, T].forEach((h, i) => l("gh" + i, [P.front[0] + W * c, P.front[1] - h * c], [P.right[0], P.right[1] - h * c], COL.unk)); }
    },

    /* ================= tab 2, and boxes in tab 5 ================= */
    box(sp, v, k){
      const B = bodyQ(), q = S.q, [w, d, h] = q.k === "e" ? [q.e, q.e, q.e] : [q.w, q.d, q.h], box = boxAt(k, { l:3, r:4.4, t:1, b:2.6 }), V = fitView(ptsOfB(prB("x", B)), box, EYE.home, G.u * 9); viewS(sp, V); const askd = v.ask && v.ask !== "e";
      wB(sp, prB("so", B, { gs:[[1, .55]], go:v.ask ? 0 : 1, gl:askd ? .5 : 0 }));
      if(v.dims) boxDims(sp, w, d, h, q.k === "e" ? { w:valOf("e", v, w), d:valOf("e", v, d), h:valOf("e", v, h) } : { w:[wt(w)], d:[wt(d)], h:valOf("h", v, h) });
    },
    boxL(sp, v, k){ const L = LVX(k), box = boxAt(k, { l:3, r:4.4, t:1, b:2.6 }), M = slidesOf(k), V = fitView(ptsOfB({ t3:"bx", at:[-M.w[1] / 2, -M.d[1] / 2, 0], sz:[M.w[1], M.d[1], M.h[1]] }), box, EYE.home); viewS(sp, V); wB(sp, { k:"so", t3:"bx", at:[-L.w / 2, -L.d / 2, 0], sz:[L.w, L.d, L.h], ci:1, gs:[[1, .55]] }); boxDims(sp, L.w, L.d, L.h, { w:[wt(L.w)], d:[wt(L.d)], h:[wt(L.h)] }); hdl(sp, [0, 0, L.h]); },
    /* layers dropped in one at a time */
    stack(sp, v, k){
      const B = bodyQ(), N = B.L, box = boxAt(k, { l:3, r:4.4, t:1.6, b:2.6 }), V = fitView(ptsOfB(prB("x", B)).concat([[0, 0, N * 1.1 + .75]]), box, EYE.home, G.u * 9), T = v.one ? 1 : foldAt(k) * N; viewS(sp, V);
      wB(sp, prB("so", B, GLASS)); lays(sp, B, T, v.one); const q = S.q; if(v.dims) boxDims(sp, q.w, q.d, q.h, { w:[wt(q.w)], d:[wt(q.d)], h:v.one ? null : [wt(q.h)] }); if(v.one) edL(sp, "D1", [q.w / 2, q.d / 2, 0], [q.w / 2, q.d / 2, 1], [1, 0], wt(1), { c:COL.cD });
    },
    stack5(sp, v, k){
      const B = bodyQ(), can = S.R.pi, lie = B.fr !== "up", N = B.L, box = boxAt(k, { l:3, r:4.2, t:1.6, b:2.6 }), V = fitView(ptsOfB(prB("x", B)).concat(lie ? [] : [[0, 0, N * 1.1 + .75]]), box, eyeOf(B.fr), G.u * 9), T = v.one ? 1 : foldAt(k) * N; viewS(sp, V); if(!lie) wB(sp, prB("so", B, GLASS)); lays(sp, B, T, v.one);
      if(lie){ if(v.one) prisDims(sp, Object.assign({}, B, { L:1 }), S.R.F, S.q.p, { dims:true }, 1, part("x", B, 0, 1)); } else if(can){ if(v.one) canDims(sp, S.q.r, 1, [0, 0, 0], { rad:true }, { h:wt(1), r:wt(S.q.r) }); } else { const q = S.q; boxDims(sp, q.w, q.d, 1, { w:[wt(q.w)], d:[wt(q.d)], h:v.one ? [wt(1), COL.cD] : null }); }
    },
    /* slices pushed apart */
    loaf(sp, v, k){
      const q = S.q, B = q.k === "bx" ? { f:rectF(0, 0, q.w, q.h), L:q.d, fr:"front" } : bodyQ(), N = slN(B.L), t = foldAt(k), g = B.fr === "up" ? .55 : Math.min(.8, 5 / N), D = FRM[B.fr][2], mid = (N - 1) * g / 2, box = boxAt(k, { l:2, r:2.4, t:1.2, b:1.6 }), all = [0, N - 1].flatMap(i => ptsOfB(part("x", B, i, Math.min(1, B.L - i), i * g - mid))), V = fitView(all, box, eyeOf(B.fr), G.u * 7); viewS(sp, V);
      for(let i = 0; i < N; i++) wB(sp, part("s" + i, B, i, Math.min(1, B.L - i), (i * g - mid) * t, { gs:S.R.pi ? null : [[1, .5]], kk:i % 2 ? .36 : .5, from:{ o:1 } }));
    },
    pris(sp, v, k){
      const B = bodyQ(), R = S.R, box = boxAt(k, { l:3.4, r:4, t:1.6, b:2.4 }), b = prB("so", B, { gs:[[1, .5]], go:v.grid || v.hi === "face" || v.found ? 1 : 0, capH:v.hi === "face" || v.ask === "A" || v.found === "A" ? 1 : 0, gl:v.ask === "L" ? .45 : 0 }), V = fitView(ptsOfB(b), box, eyeOf(B.fr), G.u * 7); viewS(sp, V); wB(sp, b);
      if(v.dims) prisDims(sp, B, R.F, S.q.p, v); if(v.ask === "A" || v.found === "A"){ const c = inFace(B.f.out), p = PT(toW(b, c[0], c[1], B.L)); tx(sp, "At", add2(p, [0, G.u * .4]), v.ask ? "?" : HIDE("v:x", vs(R.A) + " " + U2()), { c:v.ask ? COL.unk : COL.ans, fs:G.u * (v.ask ? 1.7 : 1.15), pri:7 }); } else if(v.hi === "face"){ const c = inFace(B.f.out), p = PT(toW(b, c[0], c[1], B.L)); if(!v.dims) tx(sp, "At", add2(p, [0, G.u * .5]), "A", { fs:G.u * 1.7, pri:7, cls:"mt it", c:COL.aD }); }
    },
    prisL(sp, v, k){ const B = Object.assign({}, bodyQ()), L = LVX(k), M = slidesOf(k), box = boxAt(k, { l:3.4, r:4, t:1.6, b:2.4 }), V = fitView(ptsOfB(prB("x", Object.assign({}, B, { L:M.L[1] }))), box, eyeOf(B.fr)); viewS(sp, V); B.L = L.L; wB(sp, prB("so", B, { gs:[[1, .5]] })); prisDims(sp, B, S.R.F, S.q.p, { dims:"L" }); },
    /* one slice, and its face laid flat */
    face(sp, v, k){
      const B = bodyQ(), R = S.R, F = R.F, p = S.q.p, u = G.u, two = twoAt(k, .4, { l:1.6, r:1.2, t:1.6, b:1.8 }, { l:3, r:3.2, t:2, b:2.6 }, .4), one = Object.assign({}, B, { L:1 }), b = prB("s0", one, { gs:[[1, .6]], capH:1 }), V = fitView(ptsOfB(b), two[0], eyeOf(B.fr), u * 4); viewS(sp, V); wB(sp, b);
      if(!v.noL) edL(sp, "D1", ...(B.fr === "front" ? [toW(b, Math.max(...B.f.out.filter(q => q[1] < 1e-6).map(q => q[0])), 0, 1), toW(b, Math.max(...B.f.out.filter(q => q[1] < 1e-6).map(q => q[0])), 0, 0), [.6, .8]] : [toW(b, 0, 0, 0), toW(b, 0, 0, 1), [-.35, 1]]), wt(1), { c:COL.cD });
      const f2 = fitTo(B.f.out, two[1], u * 4.4), poly = B.f.out.map(q => [f2.P(q)[0], -f2.P(q)[1]]); sp.push({ t:"ff", k:"flat", f:B.f, x:f2.ox, y:f2.oy, s:f2.s, ci:1, grid:1, o:1, z:0 });
      if(!v.noL) F.labs(p).forEach((l, i) => { const a = f2.P(l.p), e = f2.P(l.q); if(l.ins){ sp.push(lnS("Fx" + i, a, e, COL.line, { sw:2.2, dash:"6 5", z:2 })); both1(sp, "Ff" + i, a, e, [1, 0], wt(l.v)); return; } both1(sp, "Ff" + i, a, e, outDir([a[0], -a[1]], [e[0], -e[1]], poly), wt(l.v)); });
      const c = f2.P(inFace(B.f.out)); if(v.noL) tx(sp, "Fa", add2(c, [0, u * .5]), HIDE("v:x", vs(R.A) + " " + U2()), { fs:u * 1.5, c:COL.ans, pri:7 });
    },
    /* another way to see the volume: two together, cut and move, or take away */
    twin(sp, v, k){
      const B = bodyQ(), q = S.q, p = q.p, c = q.c, t = foldAt(k), FF = P => faceOf(P); let A, C, off = [0, 0], all;
      if(c === "tri" || c === "trap"){ const M = c === "tri" ? mid([p.b, 0], [p.b * p.x, p.h]) : mid([p.a, 0], [(p.a - p.b) * p.x + p.b, p.h]), cp = B.f.out.map(z => [2 * M[0] - z[0], 2 * M[1] - z[1]]), far = Math.max(2, (c === "tri" ? p.b : p.a) * .5); A = B.f; C = FF(cp); off = [far * (1 - t), 0]; all = B.f.out.concat(cp.map(z => [z[0] + far, z[1]])); }
      else if(c === "para"){ A = FF([[0, 0], [p.b, 0], [p.b, p.h], [p.x, p.h]]); C = FF([[p.b, 0], [p.b + p.x, p.h], [p.b, p.h]]); const up = p.h + .4; off = [-p.b * seg(t, .3, .7), up * (t < .5 ? ease(seg(t, 0, .3)) : 1 - ease(seg(t, .7, 1)))]; all = B.f.out.concat([[0, p.h + up * .72], [p.b, p.h + up * .72]]); }
      else { A = B.f; C = rectF(p.a, p.b, p.w, p.h); const f = Math.max(1.5, p.w * .35); off = [f * t, f * .7 * t]; all = B.f.out.concat([[p.w + f, p.h + f * .7]]); }
      const F0 = FF([[bbox(all).x0, bbox(all).y0], [bbox(all).x1, bbox(all).y0], [bbox(all).x1, bbox(all).y1], [bbox(all).x0, bbox(all).y1]]), ref = restAt(F0, B.L, B.fr), box = boxAt(k, { l:1.6, r:1.6, t:1.2, b:1.4 }), V = fitView(ptsOfB({ t3:"pr", f:F0, L:B.L, fr:B.fr, at:ref }), box, eyeOf(B.fr), G.u * 7); viewS(sp, V);
      const D = FRM[B.fr]; wB(sp, { k:"so", t3:"pr", f:A, L:B.L, fr:B.fr, at:ref, ci:1 }); wB(sp, { k:"tw", t3:"pr", f:C, L:B.L, fr:B.fr, at:add3(add3(ref, D[0], off[0]), D[1], off[1]), ci:4, gl:c === "ell" ? .35 : 0 });
    },
    /* solids that can (or can't) be cut into equal slices */
    sl(sp, v, k){
      const t = v.cut ? foldAt(k) : 0, box = boxAt(k, { l:2, r:2, t:1.2, b:1.4 }), L = slicesOf(v.way, 1), V = fitView(L.flatMap(b => b.F.flatMap(f => f.P.map(p => add3(p, b.at)))).concat(ptsAll(S.R.P)), box, slEye(v.way), G.u * 6); viewS(sp, V);
      if(!v.cut) wB(sp, Object.assign({ k:"so" }, { t3:"ph", F:S.R.whF || (S.R.whF = facesOf(S.R.P[0])), at:[0, 0, 0], ci:1 })); else slicesOf(v.way, t).forEach(b => wB(sp, b));
    },
    lay(sp, v, k){
      const C = S.R.C, u = G.u, two = twoAt(k, .5, { l:1.4, r:1, t:1.4, b:1.6 }, { l:2, r:2.4, t:1.6, b:2.4 }), L = slicesOf(C.way, 1), V = fitView(L.flatMap(b => b.F.flatMap(f => f.P.map(p => add3(p, b.at)))), two[0], slEye(C.way)); viewS(sp, V); L.forEach(b => wB(sp, b));
      const S2 = sects(C.way), big = S2.reduce((m, P) => polyArea(ccw(P)) > polyArea(ccw(m)) ? P : m, S2[0]), F = fitTo(big, two[1], u * 4.2); (C.yes ? S2.slice(0, 1) : S2.slice().sort((a, b) => polyArea(ccw(b)) - polyArea(ccw(a)))).forEach((P, i) => sp.push(pgS("ly" + i, P.map(F.P), { fill:mixW(FC[1].c, C.yes ? .44 : .2 + .09 * i, 1), c:COL.ink, sw:2 }))); if(C.yes) for(let i = 1; i < 4; i++) sp.push(pgS("lz" + i, S2[0].map(F.P).map(z => [z[0] + i * 5, z[1] - i * 5]), { fill:"none", c:COL.soft, sw:1.6, z:0 }));
      tx(sp, "lt", [two[1].x + two[1].w / 2, F.P([0, bbox(big).y0])[1] + u * 1.6], C.yes ? `${S2.length} slices, all the same` : `${S2.length} slices, all different sizes`, { cls:"ui", fs:u * .9, c:C.yes ? COL.ans : COL.red });
    },
    cut(sp, v, k){
      const L = LVX(k), u = G.u, two = twoAt(k, .56, { l:1.4, r:.8, t:1.4, b:1.4 }, { l:1.8, r:2, t:2, b:2.6 }), W = WAY[L.way], n = W.n, P0 = S.R.P[0], F = facesOf(P0), bd = boundsOf(P0), gap = (bd[1][W.i] - bd[0][W.i]) * .11, c = lerp(bd[0][W.i], bd[1][W.i], .04 + .92 * L.c), pts = ptsOfB(P0), V = fitView(pts.concat(pts.map(p => add3(p, n, gap)), pts.map(p => add3(p, n, -gap))), two[0], slEye(L.way)); viewS(sp, V);
      const near = L.way === "y", A = clipB(F, n, c), Bb = clipB(F, mul3(n, -1), -c); wB(sp, { k:"p0", t3:"ph", F:A, at:mul3(n, -gap / 2), ci:1, gl:near ? .55 : 0, cutC:mixW(FC[0].c, .5, 1) }); wB(sp, { k:"p1", t3:"ph", F:Bb, at:mul3(n, gap / 2), ci:1, gl:near ? 0 : .55, cutC:mixW(FC[0].c, .5, 1) });
      const sc = secAt(F, L.way, c), all = [.04, .25, .5, .75, .96].map(x => secAt(F, L.way, lerp(bd[0][W.i], bd[1][W.i], x))).filter(z => z), bb = bbox(all.flat()), f2 = fitTo([[bb.x0, bb.y0], [bb.x1, bb.y1]], two[1], u * 4), e0 = secAt(F, L.way, lerp(bd[0][W.i], bd[1][W.i], .5));
      if(sc) sp.push(pgS("sec", sc.map(f2.P), { fill:mixW(FC[0].c, .5, 1), c:COL.ink, sw:2.2 })); if(e0) sp.push(pgS("sec0", e0.map(f2.P), { fill:"none", c:COL.unk, dash:"7 6", sw:2, z:1 })); tx(sp, "st", [two[1].x + two[1].w / 2, f2.P([0, bb.y0])[1] + u * 1.5], "the cut face", { cls:"ui", fs:u * .85, c:COL.muted });
    },

    /* ================= tab 3 ================= */
    can(sp, v, k){
      const q = S.q, B = bodyQ(), box = boxAt(k, { l:2.4, r:4.4, t:1.6, b:1.6 }), V = fitView(ptsOfB(prB("x", B)), box, EYE.home, G.u * 7); viewS(sp, V);
      if(v.hi === "layer"){ wB(sp, prB("so", B, GLASS)); wB(sp, part("l0", B, 0, 1, 0, { in:"so", ci:1, kk:.56 })); edL(sp, "D1", add3([0, 0, 0], [VW[0][0], VW[0][1], 0], q.r), add3([0, 0, 1], [VW[0][0], VW[0][1], 0], q.r), [1, 0], wt(1), { c:COL.cD }); canDims(sp, q.r, q.h, [0, 0, 0], v, { noH:true }); return; }
      wB(sp, prB("so", B, { gl:v.ask ? .5 : 0, kk:v.hi === "all" ? .62 : .44 })); canDims(sp, q.r, q.h, [0, 0, 0], v);
    },
    /* four boxes, as long and as wide as the radius, and the cylinder they are poured into */
    pour(sp, v, k){
      const q = S.q, r = q.r, h = q.h, T = Tof(v, k) * PI, g = r * .28, X = [VW[0][0], VW[0][1], 0], wide = 2 * r + g, sepn = r * 2.45 + g, up = !G.wide && h / r < 2.4 && !G.mbox, O1 = up ? [-r * .5, -r * .3, h * 1.35 + r * .5] : [-sepn * .86, -sepn * .5, 0], O2 = up ? [r * .5, r * .3, 0] : [sepn * .86, sepn * .5, 0], box = boxAt(k, { l:1.6, r:4.2, t:1.4, b:2.6 }), BX4 = [[1, 0], [0, 0], [1, 1], [0, 1]].map(([i, j]) => [O1[0] - wide / 2 + i * (r + g), O1[1] - wide / 2 + j * (r + g), O1[2]]), can = { k:"so", t3:"pr", f:cirF(r), L:h, fr:"up", at:O2 }, V = fitView(BX4.flatMap(a => ptsOfB({ t3:"bx", at:a, sz:[r, r, h] })).concat(ptsOfB(can)), box, EYE.home); viewS(sp, V);
      BX4.forEach((a, i) => { const lv = 1 - clamp(T - i, 0, 1); wB(sp, { k:"b" + i, t3:"bx", at:a, sz:[r, r, h], ci:4, gl:1, sw:1.8 }); if(lv > .002) wB(sp, { k:"w" + i, t3:"bx", at:a, sz:[r, r, h * lv], in:"b" + i, ci:1, sw:1 }); });
      wB(sp, Object.assign(can, GLASS)); if(T > .002) wB(sp, { k:"cw", t3:"pr", f:cirF(r), L:h * T / PI, fr:"up", at:O2, in:"so", ci:1, sw:1 });
      const a = BX4[0], c = v.T === 0 || k < 0; edL(sp, "Pr", [BX4[1][0], BX4[1][1], a[2]], [BX4[1][0] + r, BX4[1][1], a[2]], [-.25, 1], wt(r)); edL(sp, "Pd", [a[0] + r, a[1], a[2]], [a[0] + r, a[1] + r, a[2]], [.6, .8], wt(r)); canDims(sp, r, h, O2, { rad:true }, { r:wt(r), k:"2" });
      BX4.forEach((z, i) => { const p = PT(add3(z, [r / 2, r / 2, h])); tx(sp, "Pn" + i, [p[0], p[1] + G.u * .3], String(i + 1), { cls:"ui", fs:G.u * .85, c:T > i + .98 ? COL.soft : COL.sD, pri:2 }); });
    },
    /* the circle and the squares on its radius, from above */
    over(sp, v, k){
      const q = S.q, r = q.r, u = G.u, box = boxAt(k, { l:2, r:2, t:1.4, b:1.8 }), pts = [[-r, -r, 0], [r, -r, 0], [r, r, 0], [-r, r, 0]], V = fitView(pts, box, EYE.top, u * 7); viewS(sp, V); wB(sp, prB("so", bodyQ(), {}));
      const Q = (x, y) => PT([x, y, 0]); [[-r, -r], [0, -r], [0, 0], [-r, 0]].forEach(([x, y], i) => { sp.push(pgS("sq" + i, [Q(x, y), Q(x + r, y), Q(x + r, y + r), Q(x, y + r)], { fill:"rgba(234,179,8,.13)", c:FC[4].d, sw:2.2, dash:"8 6", z:1 })); });
      const c = Q(0, 0), e = Q(r, 0); sp.push(lnS("Or", c, e, COL.line, { sw:3 }), { t:"dot", k:"Oc", x:c[0], y:c[1], r:u * .18, c:COL.line, o:1, z:3 }); both1(sp, "Ot", c, e, [0, 1], v.ask === "r" ? "r = ?" : wt(r), { c:v.ask === "r" ? COL.unk : COL.ink });
      [[-r / 2, r / 2], [r / 2, r / 2], [-r / 2, -r / 2], [r / 2, -r / 2]].forEach(([x, y], i) => { const p = Q(x, y); tx(sp, "Os" + i, [p[0], p[1] + (y < 0 ? u * .9 : u * .3)], v.ask === "r" ? `${HIDE("v:rr", fx(S.R.Vg / q.h / PI, 1).replace(/\.0$/, ""))}` : vs(rx(r * r)), { c:FC[4].d, fs:u * 1.1, pri:3 }); });
    },
    sides(sp, v, k){
      const q = S.q, n = SIDES[LVX(k).n] || 4, box = boxAt(k, { l:1.6, r:1.6, t:1.4, b:1.2 }), B = bodyQ(), V = fitView(ptsOfB(prB("x", B)), box, EYE.high, G.u * 7); viewS(sp, V); wB(sp, prB("so", B, GLASS)); wB(sp, { k:"rg", t3:"pr", f:regF(q.r, n), L:q.h, fr:"up", at:[0, 0, 0], in:"so", ci:1 });
    },
    canL(sp, v, k){ const L = LVX(k), M = slidesOf(k), box = boxAt(k, { l:2.4, r:4.4, t:1.6, b:1.6 }), V = fitView(ptsOfB(prB("x", { f:cirF(M.r[1]), L:M.h[1], fr:"up" })), box, EYE.home); viewS(sp, V); wB(sp, prB("so", { f:cirF(L.r), L:L.h, fr:"up" })); canDims(sp, L.r, L.h, [0, 0, 0], { rad:true }, { r:wt(L.r), h:wt(L.h) }); hdl(sp, [0, 0, L.h], -1); },
    two(sp, v, k){ duo(sp, v, k, S.q.h2, 0, S.q.h2); },
    twoP(sp, v, k){ duo(sp, v, k, S.q.h2, foldAt(k), S.q.h2); },
    twoL(sp, v, k){ const h = LVX(k).h2; hdl(sp, add3(duo(sp, v, k, h, 0, slidesOf(k).h2[1]), [0, 0, h]), -1); },
    sheet(sp, v, k){ const q = S.q; tubes(sp, v, k, q.a, q.b, v.b === "t" ? foldAt(k) : v.b, q.a); },
    sheetL(sp, v, k){ const q = S.q, a = LVX(k).a; tubes(sp, { b:1, rad:true }, k, a, rx(q.a + q.b - a), 1, slidesOf(k).a[1]); },

    /* ================= tab 4 ================= */
    /* a big cube filled with small ones: a row, a layer, then all of the layers. World: the big cube is 1 */
    fillc(sp, v, k){
      const q = S.q, cm = q.a === "mm³" || q.b === "mm³", n = cm ? 10 : 100, T = Tof(v, k), box = boxAt(k, { l:3, r:5.4, t:1.2, b:2.8 }), V = fitView(rectP3(-.5, -.5, .5, .5, 0).concat(rectP3(-.5, -.5, .5, .5, 1)), box, EYE.home); viewS(sp, V); const m = 1 / n, st = x => Math.max(m, Math.round(clamp(x, 0, 1) * n) / n), w = st(T * 3), d = T > 1 / 3 ? st(T * 3 - 1) : m, h = T > 2 / 3 ? st(T * 3 - 2) : m, gs = n === 10 ? [[.1, .5]] : [[.1, .6], [.01, .16]];
      wB(sp, { k:"big", t3:"bx", at:[-.5, -.5, 0], sz:[1, 1, 1], ci:6, gl:1 }); wB(sp, { k:"sm", t3:"bx", at:[-.5, -.5, 0], sz:[w, d, h], ci:0, in:"big", gs, sw:1.4, kk:.5 });
      const t = `${n} ${cm ? "mm" : "cm"}`; boxDims(sp, 1, 1, 1, { w:[`1 ${cm ? "cm" : "m"} = ${t}`], d:[t], h:[t] });
    },
    three(sp, v, k){
      const q = S.q, cm = q.a === "mm³" || q.b === "mm³", n = cm ? 10 : 100, B = cm ? "cm" : "m", u = G.u, gs = n === 10 ? [[.1, .5]] : [[.1, .6], [.01, .14]], box = boxAt(k, { l:1.4, r:1.4, t:2.2, b:3.6 }), VW0 = camM(...EYE.home)[0], C = G.wide ? [-1, 0, 1].map(i => [VW0[0] * i * 1.62, VW0[1] * i * 1.62, 0]) : [[0, 0, 2.95], [0, 0, 1.85], [0, 0, 0]], th = .012, L = [{ k:"l1", at:[-.5, -.5, 0], sz:[1, th * 2, th * 2] }, { k:"l2", at:[-.5, -.5, 0], sz:[1, 1, th] }, { k:"big", at:[-.5, -.5, 0], sz:[1, 1, 1] }].map((z, i) => Object.assign(z, { t3:"bx", at:add3(z.at, C[i]), ci:[1, 3, 0][i], gs, sw:1.6, kk:.5 }));
      const V = fitView(ptsAll(L), box, EYE.home); viewS(sp, V); L.forEach(z => wB(sp, z)); [[`1 ${B} = ${n} ${cm ? "mm" : "cm"}`, `${n}`], [`${n} × ${n}`, vs(n * n)], [`${n} × ${n} × ${n}`, vs(n ** 3)]].forEach(([a, b], i) => { const z = L[i], p = PT(add3(z.at, [.5, 0, 0])); tx(sp, "h" + i, [p[0], p[1] + u * 1.7], i ? a : a.split(" = ")[1], { fs:u * .95 }); if(i) tx(sp, "j" + i, [p[0], p[1] + u * 2.9], "= " + b, { fs:u * 1.05, c:COL.unk }); });
    },
    /* the ladder of cubes: each one is 10 times as long as the one before, and shares its corner */
    lad(sp, v, k){ ladder(sp, k, v.at); },
    ladL(sp, v, k){ ladder(sp, k, zoomAt()); },
    four(sp, v, k){
      const q = S.q, L = UOPT(S.R.un), N = L.length, u = G.u, box = boxAt(k, { l:1.4, r:1.4, t:1.6, b:3.6 }), wd = G.wide || N < 4, st = 1.62, rt = camM(-16, 20)[0], C = L.map((x, i) => wd ? [(i - (N - 1) / 2) * st * rt[0], (i - (N - 1) / 2) * st * rt[1], 0] : [((i % 2) - .5) * 1.8 * rt[0], ((i % 2) - .5) * 1.8 * rt[1], i < 2 ? 2.15 : 0]), eye = wd ? [-16, 20] : [-16, 20], pts = C.flatMap(c => rectP3(c[0] - .5, c[1] - .5, c[0] + .5, c[1] + .5, c[2]).concat(rectP3(c[0] - .5, c[1] - .5, c[0] + .5, c[1] + .5, c[2] + 1))), V = fitView(pts, box, eye, u * 9); viewS(sp, V);
      L.forEach((x, i) => { const c = C[i], j = cubeOf(x), on = v.at === x || (k === S.step && !v.at && S.vote === x), a = [c[0] - .5, c[1] - .5, c[2]]; wB(sp, { k:"f" + i, t3:"bx", at:a, sz:[1, 1, 1], ci:CUC[j], gl:on ? .25 : v.at ? .9 : .7, gs:j ? [[.1, .4]] : null, sw:on ? 3 : 1.6, ink:on ? v.at ? COL.ans : COL.unk : null }); if(j) wB(sp, { k:"fs" + i, t3:"bx", at:a, sz:[.1, .1, .1], ci:CUC[j - 1], in:"f" + i, sw:1, kk:.8 });
        const p = PT([c[0], c[1] - .5, c[2]]); tx(sp, "u" + i, [p[0], p[1] + u * 1.5], `1 ${x}`, { fs:u * 1.15, c:v.at === x ? COL.ans : COL.ink }); tx(sp, "v" + i, [p[0], p[1] + u * 2.65], `${CUBE[j].ed} long`, { fs:u * .8, cls:"ui", c:COL.muted }); });
    },

    /* ================= tab 5 ================= */
    cubes(sp, v, k){ const e = 1 + Math.floor(foldAt(k) * (S.q.e - 1) + 1e-6); cubeSc(sp, k, e, S.q.e); },
    cubeL(sp, v, k){ cubeSc(sp, k, LVX(k).e, slidesOf(k).e[1]); },
    /* the same volume on a base that can be changed */
    sameV(sp, v, k){
      const R = S.R, L = LVX(k), can = R.pi, V0 = can ? R.Vg : R.V, M = slidesOf(k), box = boxAt(k, { l:2.6, r:4.6, t:1.4, b:2.4 }), mk = x => can ? { f:cirF(x), L:V0 / (PI * x * x), fr:"up" } : (() => { const w = Math.sqrt(x * 1.4); return { f:rectF(0, 0, w, x / w), L:V0 / x, fr:"up" }; })(), lo = mk(M.x[0]), hi = mk(M.x[1]), B = mk(L.x), V = fitView(ptsOfB(prB("x", lo)).concat(ptsOfB(prB("x", hi))), box, EYE.home); viewS(sp, V); const b = prB("so", B, { capH:1 }); wB(sp, b);
      const X = [VW[0][0], VW[0][1], 0]; if(can) canDims(sp, L.x, B.L, [0, 0, 0], { rad:true }, { r:wt(L.x), h:"h" }); else { const w = Math.sqrt(L.x * 1.4), d = L.x / w; edL(sp, "Dh", [w / 2, d / 2, 0], [w / 2, d / 2, B.L], [1, 0], fx(B.L, 1).replace(/\.0$/, "") + " " + R.u, { c:COL.unk }); const p = PT([0, 0, B.L]); tx(sp, "At", [p[0], p[1] + G.u * .35], vs(L.x) + " " + U2(), { c:COL.aD, fs:G.u * .95 }); } if(can) sp.find(z => z.k === "Ch").h = fx(B.L, 1).replace(/\.0$/, "") + " " + R.u;
    },

    /* ================= tab 6 ================= */
    tank(sp, v, k){ const q = S.q, R = S.R; tankS(sp, v, k, R.y, { w:[wt(q.w)], d:[wt(q.d)], h:[wt(q.h)] }, v.y); },
    tankL(sp, v, k){ const q = S.q, y = LVX(k).y; tankS(sp, { blk:true }, k, y, { w:[wt(q.w)], d:[wt(q.d)] }, "live"); hdl(sp, [0, 0, y]); },
    slab(sp, v, k){ const q = S.q; slabS(sp, k, S.R.t, v.m ? [HIDE("v:t", wt(S.R.t)), COL.unk] : [vs(q.t) + " mm"], .15); },
    slabL(sp, v, k){ const t = LVX(k).th; slabS(sp, k, t / 1000, [vs(t) + " mm"], .3); },
    rain(sp, v, k){ rainS(sp, v, k, Tof(v, k), S.q.mm); },
    rainL(sp, v, k){ rainS(sp, {}, k, .5, LVX(k).mm); },
    rise(sp, v, k){ riseS(sp, v, k, Tof(v, k), S.q.up); },
    riseL(sp, v, k){ riseS(sp, { band:true, live:true }, k, 1, LVX(k).up); },
    pour6(sp, v, k){ const q = S.q; pourS(sp, v, k, Tof(v, k), q.w); },
    pour6L(sp, v, k){ pourS(sp, { dep:true, live:true }, k, 1, LVX(k).w); },
    poolF(sp, v, k){ poolS(sp, k, Tof(v, k)); },
    poolL(sp, v, k){ poolS(sp, k, .55); }
  };

  /* ---------------- parts of the pictures ---------------- */
  /* a handle: a little to one side, when a radius is marked on the top */
  function hdl(sp, p, d){ const q = PT(p); sp.push({ t:"hdl", k:"hz", x:q[0] + (d || 0) * G.u * 1.5, y:q[1], r:G.u * .5, c:"#7c3aed", o:1, z:4 }); }
  /* the building at this step */
  function Hat(v, k){ const q = S.q, R = S.R, H = q.H; if(v.edit) return k === S.step ? liveInit().H : liveOf(k).H; return v.H === "none" ? H.map(r => r.map(() => 0)) : v.H === "foot" ? H.map(r => r.map(x => x ? 1 : 0)) : v.H === "most" ? R.most : v.H === "few" ? R.few : H; }
  const zMax = () => Math.max(...S.q.H.flat()) + 1;
  function dirArrow(sp, key, a, b, h, n){ const p = PT(a), q = PT(b); sp.push({ t:"arw", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:COL.teal, o:1, z:2 }); tx(sp, key + "t", [p[0] + n[0] * G.u * .4, p[1] + (n[1] > .9 ? G.u * 1 : G.u * .5)], h, { cls:"ui", fs:G.u * .85, c:COL.teal, a:n[0] > .5 ? "start" : "middle", pri:4 }); }
  /* T layers (or slices) stacked up: the last one is still on its way */
  function lays(sp, B, T, one){
    const N = slN(B.L), lie = B.fr !== "up"; for(let i = 0; i < N; i++){ const th = Math.min(1, B.L - i), f = clamp(T - i, 0, 1) / th, a = clamp(f, 0, 1); if(a <= .001) continue; const dr = 1 - ease(a); wB(sp, part("y" + i, B, i, th, dr * (lie ? 1.5 : B.L * .1 + .8), { in:lie ? null : dr > .02 ? null : "so", o:Math.min(1, a * 2.5), ci:1, kk:i % 2 ? .38 : .52, gs:S.R.pi ? null : [[1, .55]] })); }
  }
  const slEye = w => w === "x" ? [-31, 24] : w === "y" ? [-38, 24] : [-31, 18];
  /* the slices of this solid, pushed apart by t */
  function slicesOf(way, t){ const R = S.R, P0 = R.P[0], W = WAY[way], [a, b] = boundsOf(P0).map(p => p[W.i]), n = Math.round(b - a), m = (b - a) / n, g = m * .42, o = [], C = R.cut || (R.cut = {}), L = C[way] || (C[way] = (F => { const z = []; for(let i = 0; i < n; i++) z.push(sliceB(F, W.n, a + i * m, a + (i + 1) * m)); return z; })(facesOf(P0))); for(let i = 0; i < n; i++) o.push({ k:"s" + way + i, t3:"ph", F:L[i], at:mul3(W.n, (i - (n - 1) / 2) * g * t), ci:1, kk:i % 2 ? .36 : .5 }); return o.filter(z => z.F.length > 3); }
  /* the shape of a cut, flat: seen along the way we cut */
  function secAt(F, way, c){ const W = WAY[way], f = clipB(F, W.n, c).find(z => z.cut); if(!f) return null; const ax = way === "x" ? [1, 2] : way === "y" ? [0, 2] : [0, 1]; return ccw(f.P.map(p => [p[ax[0]], p[ax[1]]])); }
  function sects(way){ const K = S.R.sec || (S.R.sec = {}); if(K[way]) return K[way]; const P0 = S.R.P[0], F = facesOf(P0), W = WAY[way], [a, b] = boundsOf(P0).map(p => p[W.i]), n = Math.round(b - a), o = []; for(let i = 0; i < n; i++){ const z = secAt(F, way, lerp(a, b, (i + .5) / n)); if(z) o.push(z); } K[way] = o; return o; }
  /* two cylinders */
  function duo(sp, v, k, h2, t, hm){
    const q = S.q, R = S.R, r = q.r, r2 = q.r2, sep = r + r2 + Math.max(r, r2) * .75, X0 = [Math.cos(-31 * D2R), -Math.sin(-31 * D2R), 0], O1 = mul3(X0, -sep * r2 / (r + r2)), O2 = mul3(X0, sep * r / (r + r2)), box = boxAt(k, { l:1.8, r:4, t:1.6, b:2.6 }), at = (r, h, O) => ({ t3:"pr", f:cirF(r), L:h, fr:"up", at:O }), V = fitView(ptsOfB(at(r, q.h, O1)).concat(ptsOfB(at(r2, Math.max(h2, hm), O2))), box, EYE.home); viewS(sp, V);
    const big = R.val >= R.val2 - 1e-9 ? "a" : "b", pour = v.st === "twoP", va = R.val, vb = PI * r2 * r2 * h2, glass = pour; [["a", r, q.h, O1, va, 1], ["b", r2, h2, O2, vb, 4]].forEach(([id, rr, h, O, vol, ci]) => { wB(sp, Object.assign({ k:"c" + id }, at(rr, h, O), glass ? GLASS : { ci, kk:v.hi === id ? .66 : v.hi ? .24 : .46 })); if(glass){ const lv = id === big ? (big === "a" ? vb : va) * t / vol : 1 - t; if(lv > .002) wB(sp, Object.assign({ k:"w" + id }, at(rr, h * Math.min(1, lv), O), { in:"c" + id, ci, sw:1 })); }
      canDims(sp, rr, h, O, { rad:true }, { r:wt(rr), h:wt(h), k:id }); const p = PT(add3(O, [0, 0, 0])), b = PT(add3(O, [VW[2][0], VW[2][1], 0], rr / Math.hypot(VW[2][0], VW[2][1]))); tx(sp, "N" + id, [p[0], b[1] + G.u * 1.5], id.toUpperCase(), { cls:"ui", fs:G.u * 1.15, c:v.hi === id ? COL.unk : COL.line, pri:6 }); }); return O2;
  }
  /* two sheets of paper that roll up into tubes. A goes round the long edge, B round the short one */
  function tubes(sp, v, k, a, b, t, m){
    const u = G.u, sm = S.q.a + S.q.b, lo = sm - m, X0 = [Math.cos(-31 * D2R), -Math.sin(-31 * D2R), 0], big = Math.max(m, b), sep = (a + b) / 2 * .62 + 6, flat = Math.max(a, b), box = boxAt(k, { l:1.8, r:4.8, t:1.6, b:3 });
    const O1 = mul3(X0, -sep), O2 = mul3(X0, sep), A = { k:"sa", t3:"sh", w:a, h:b, at:O1, b:Math.max(.002, t), ci:1 }, B = { k:"sb", t3:"sh", w:b, h:a, at:O2, b:Math.max(.002, t), ci:4 }, eye = [lerp(-14, -31, t), lerp(10, 22, t)], pt = z => [-1, 1].flatMap(s => [0, z.h].map(h => add3(z.at, [s * lerp(z.w / 2, z.w / 6.2, t), 0, h]))), V = fitView(pt(A).concat(pt(B)), box, eye); viewS(sp, V); wB(sp, A); wB(sp, B);
    [["a", A, O1, a, b], ["b", B, O2, b, a]].forEach(([id, z, O, w, h]) => { const R0 = w / (2 * PI), X = [VW[0][0], VW[0][1], 0], half = lerp(w / 2, R0, t), p = PT(O); tx(sp, "N" + id, [PT(add3(O, [0, R0 * t, 0]))[0], p[1] + u * 2.3], id.toUpperCase(), { cls:"ui", fs:u * 1.15, c:v.hi === id ? COL.unk : COL.line, pri:6 });
      const e = PT(add3(add3(O, [0, R0 * t, 0]), X, half)), e2 = PT(add3(add3(O, [0, R0 * t, h]), X, half)); if(t < .02){ const s = PT(add3(O, [-w / 2, 0, 0])), f = PT(add3(O, [w / 2, 0, 0])); both1(sp, "W" + id, s, f, [0, 1], wt(w), { off:u * .2 }); } both1(sp, "H" + id, e, e2, [1, 0], wt(h)); if(v.rad && t > .98){ const c = add3(O, [0, R0, h]), q1 = PT(c), q2 = PT(add3(c, X, R0)); sp.push(lnS("R" + id, q1, q2, COL.unk, { sw:2.6, z:2 }), { t:"dot", k:"Rc" + id, x:q1[0], y:q1[1], r:u * .15, c:COL.unk, o:1, z:3 }); both1(sp, "Rt" + id, q1, q2, [0, -1], HIDE("v:r", fx(R0, 2) + " cm"), { c:COL.unk, off:u * 1 }); } });
  }
  const CUC = [6, 0, 1, 3, 2];                                           /* a colour for each cube on the ladder */
  function ladder(sp, k, z){
    const box = boxAt(k, { l:3, r:7, t:1.4, b:2.8 }), i = Math.ceil(z - 1e-6), f = z - (i - 1), V0 = fitView(rectP3(0, 0, 1, 1, 0).concat(rectP3(0, 0, 1, 1, 1)), box, EYE.home), e = .1 * Math.pow(10, z), u = G.u; viewS(sp, Object.assign({}, V0, { s:V0.s / e }));
    for(let j = Math.max(0, i - 2); j <= i; j++){ const E = CUBE[j].e; wB(sp, { k:"q" + j, t3:"bx", at:[0, 0, 0], sz:[E, E, E], ci:CUC[j], gl:j === i ? .82 : j === i - 1 ? lerp(.82, 0, clamp(f, 0, 1)) : 0, gs:j && j >= i - 1 ? [[E / 10, .42]] : null, in:j < i ? "q" + (j + 1) : null, o:j === i ? clamp(f, 0, 1) : 1, sw:j < i - 1 ? 1 : 1.9, kk:j < i ? .6 : .4 }); }
    const n = Math.round(z); if(Math.abs(z - n) > .01) return; const C = CUBE[n], E = C.e, col = FC[CUC[n]].d; edL(sp, "Dw", [0, 0, 0], [E, 0, 0], [-.25, 1], C.ed); edL(sp, "Dd", [E, 0, 0], [E, E, 0], [.6, .8], C.ed); const p = PT([E, E, E * .78]); tx(sp, "Lv", [p[0] + u * .9, p[1]], C.v, { a:"start", fs:u * 1.25, c:col, pri:7 }); if(C.c) tx(sp, "Lc", [p[0] + u * .9, p[1] + u * 1.7], C.c, { a:"start", fs:u * 1.25, c:col, pri:7 });
  }
  function cubeSc(sp, k, e, m){ const box = boxAt(k, { l:3, r:4.4, t:1.2, b:2.6 }), V = fitView(rectP3(-m / 2, -m / 2, m / 2, m / 2, 0).concat(rectP3(-m / 2, -m / 2, m / 2, m / 2, m)), box, EYE.home, G.u * 8); viewS(sp, V); wB(sp, { k:"so", t3:"bx", at:[-e / 2, -e / 2, 0], sz:[e, e, e], ci:1, gs:[[1, .5]] }); boxDims(sp, e, e, e, { w:[wt(e)], d:[wt(e)], h:[wt(e)] }); }
  /* ---- tab 6 ---- */
  function tankS(sp, v, k, y, T, mode){
    const q = S.q, box = boxAt(k, { l:3, r:6, t:1.4, b:2.6 }), at = [-q.w / 2, -q.d / 2, 0], tank = { k:"tk", t3:"bx", at, sz:[q.w, q.d, q.h] }, V = fitView(ptsOfB(tank), box, EYE.home), u = G.u; viewS(sp, V); wB(sp, Object.assign(tank, GLASS)); if(y > .01) wB(sp, { k:"wa", t3:"bx", at, sz:[q.w, q.d, y], in:"tk", ci:1, kk:.4, gs:v.blk ? [[10, .55]] : null, sw:1.4 }); boxDims(sp, q.w, q.d, q.h, T);
    const x = -q.w / 2, yy = -q.d / 2; if(mode === "live") edL(sp, "Dy", [x, yy, 0], [x, yy, y], [-1, 0], wt(y), { c:COL.unk }); else { if(mode){ edL(sp, "Dy", [x, yy, 0], [x, yy, y], [-1, 0], HIDE("v:y", wt(y)), { c:COL.unk }); } edL(sp, "Dg", [x, yy, y], [x, yy, q.h], [-1, 0], wt(q.g), {}); }
  }
  function slabS(sp, k, t, T, mx){ const q = S.q, box = boxAt(k, { l:3, r:5, t:1.6, b:2.6 }), z = q.w * .55 * t / Math.max(.15, mx) * .3 + .02, V = fitView(rectP3(-q.w / 2, -q.d / 2, q.w / 2, q.d / 2, 0).concat([[0, 0, q.w * .24]]), box, EYE.home); viewS(sp, V); wB(sp, { k:"so", t3:"bx", at:[-q.w / 2, -q.d / 2, 0], sz:[q.w, q.d, z], ci:6, kk:.5, gs:[[1, .25]] }); boxDims(sp, q.w, q.d, z, { w:[wt(q.w)], d:[wt(q.d)], h:T }); }
  function rainS(sp, v, k, T, mm){
    const q = S.q, u = G.u, W = q.w, D = q.d, Hs = 2.8, tr = 1.55, th = 3.1, X = [-tr * 1.5, 0, 0], at = add3(X, [-W / 2, -D / 2, 0]), box = boxAt(k, { l:2.6, r:3, t:1.6, b:2.4 }), O = [X[0] + W / 2 + tr + 1.1, -D / 2 + tr, 0], can = { k:"tk", t3:"pr", f:cirF(tr), L:th, fr:"up", at:O }, film = .3 * mm / 25, V = fitView(ptsOfB({ t3:"bx", at, sz:[W, D, Hs + .3] }).concat(ptsOfB(can)), box, [-24, 30]); viewS(sp, V);
    wB(sp, { k:"hs", t3:"bx", at, sz:[W, D, Hs], ci:6, kk:.22, sw:1.8 }); wB(sp, { k:"fm", t3:"bx", at:add3(at, [0, 0, Hs]), sz:[W, D, Math.max(.012, film * (v.live ? 1 : 1 - T))], ci:1, kk:.5, sw:1.2, gs:v.one ? [[1, .45]] : null, o:T > .995 ? 0 : 1 }); if(v.one) wB(sp, { k:"sq", t3:"bx", at:add3(at, [2, 1, Hs + film]), sz:[1, 1, .03], ci:0, kk:.75, sw:1.6 });
    wB(sp, Object.assign(can, GLASS)); const l0 = .75, rise = .62 * mm / 15 * T; wB(sp, { k:"w0", t3:"pr", f:cirF(tr), L:l0, fr:"up", at:O, in:"tk", ci:1, kk:.24, sw:1.2 }); if(rise > .01) wB(sp, { k:"w1", t3:"pr", f:cirF(tr), L:rise, fr:"up", at:add3(O, [0, 0, l0]), in:"tk", ci:1, kk:.72, sw:1.2 });
    const g1 = PT([X[0] + W / 2, -D / 2 + tr, Hs]), g2 = PT([X[0] + W / 2 + .5, -D / 2 + tr, Hs + .1]), g3 = PT([O[0], O[1], th + .25]), g4 = PT([O[0], O[1], T > .01 && T < .99 ? l0 + rise : th - .1]); sp.push(pathS("pp", [g1, g2, g3, PT([O[0], O[1], th])], COL.muted, { sw:Math.max(4, u * .32), z:1 })); if(T > .01 && T < .99) sp.push(lnS("fl", g3, g4, "#3b82f6", { sw:u * .22, z:1 }));
    edL(sp, "Dw", at, add3(at, [W, 0, 0]), [-.2, 1], wt(W)); edL(sp, "Dd", add3(at, [0, 0, Hs]), add3(at, [0, D, Hs]), [-1, -.5], wt(D), { off:u * .9 }); if(!v.lev){ const p = PT(add3(at, [W * .5, D * .5, Hs + .3])); if(!v.one && T < .5) tx(sp, "mm", [p[0], p[1] + u * .3], `${vs(mm)} mm of rain`, { c:COL.aD, fs:u * 1.05 }); }
    if(v.one){ const p = PT(add3(at, [3.2, 1.5, Hs + .3])); tx(sp, "m1", [p[0] + u * .4, p[1]], "1 m²", { a:"start", c:FC[0].d, fs:u * 1.05 }); } const X2 = [VW[0][0], VW[0][1], 0], c = PT(add3(O, [0, 0, th])), e = PT(add3(add3(O, [0, 0, th]), X2, tr)); if(v.lev){ const a = add3(add3(O, X2, tr), [0, 0, l0]); edL(sp, "up", a, add3(a, [0, 0, rise]), [1, 0], HIDE("v:up", fx(S.R.up, 2) + " m"), { c:COL.ans }); } const bt = PT(add3(O, [VW[2][0], VW[2][1], 0], tr / Math.hypot(VW[2][0], VW[2][1]))); tx(sp, "rr", [bt[0], bt[1] + u * 1.3], `radius ${wt(q.r)}`, { fs:u * .9, c:COL.line });
  }
  /* a rock: a box with its corners cut off */
  const ROCK = (() => { let F = facesOf({ t3:"bx", at:[-1, -1, -1], sz:[2, 2, 2] }); [[1, .7, .9, 1.35], [-1, .5, 1.1, 1.3], [.4, -1, 1, 1.32], [-.8, -1, -.3, 1.3], [1, -.8, -.4, 1.35], [.3, 1, -1, 1.3], [-1, .2, -.9, 1.28], [.1, .1, 1, .82], [.2, -.9, -1, 1.25], [1, .1, .2, .9]].forEach(([a, b, c, d]) => { const n = nor3([a, b, c]); F = clipB(F, n, d / Math.hypot(a, b, c) * 1.18); }); return F.map(f => ({ P:f.P, n:f.n })); })();
  const rockF = s => ROCK.map(f => ({ P:f.P.map(p => mul3(p, s)), n:f.n }));
  function riseS(sp, v, k, T, up){
    const q = S.q, u = G.u, h = Math.max(q.y + 8, q.y + 4 + 3), at = [-q.w / 2, -q.d / 2, 0], tank = { k:"tk", t3:"bx", at, sz:[q.w, q.d, h] }, box = boxAt(k, { l:4, r:4, t:.8, b:2.6 }), rs = Math.min(q.d * .36, q.y * .42) * Math.cbrt(up / 3) * .98, top = h + rs * 1.2, z = lerp(top, rs, ease(T)), bot = rs * .93, V = fitView(ptsOfB(tank).concat([[0, 0, h + (v.live ? 0 : rs * 2.35)]]), box, EYE.home); viewS(sp, V);
    const sub = clamp((q.y - (z - bot)) / (2 * bot), 0, 1), lv = q.y + up * (T >= 1 ? 1 : sub * sub * (3 - 2 * sub)); wB(sp, Object.assign(tank, GLASS)); const inW = z - bot < lv; wB(sp, { k:"wa", t3:"bx", at, sz:[q.w, q.d, v.band ? q.y : lv], in:"tk", ci:1, kk:.4, gl:.62, sw:1.4 }); if(v.band) wB(sp, { k:"bn", t3:"bx", at:[at[0], at[1], q.y], sz:[q.w, q.d, up], in:"tk", ci:0, kk:.6, gl:.3, sw:1.8 });
    wB(sp, { k:"rk", t3:"ph", F:rockF(rs), at:[0, 0, z], ci:0, kk:.62, sw:1.5, in:inW ? "wa" : z - bot < h ? "tk" : null }); if(!inW && z < h + bot) sp.push(lnS("rp", PT([0, 0, z + rs * .8]), PT([0, 0, top + rs * 2]), COL.muted, { sw:2, z:1 }));
    boxDims(sp, q.w, q.d, h, { w:[wt(q.w)], d:[wt(q.d)] }); edL(sp, "Dy", [at[0], at[1], 0], [at[0], at[1], q.y], [-1, 0], wt(q.y)); if(v.band || T >= .99) edL(sp, "Du", [q.w / 2, q.d / 2, q.y], [q.w / 2, q.d / 2, q.y + up], [1, 0], v.band ? HIDE("v:up", wt(up)) : "", { c:COL.unk });
  }
  function pourS(sp, v, k, T, w){
    const q = S.q, R = S.R, hy = Math.max(10, R.V / (15 * q.d) + 1), y = R.V / (w * q.d), sep = q.a * .65 + 1, tot = q.a + sep + (v.live ? 45 : q.w), x0 = -tot / 2, A = [x0, -q.d / 2, 0], B = [x0 + q.a + sep, -q.d / 2, 0], box = boxAt(k, { l:3.4, r:4, t:1.4, b:2.8 }), V = fitView(ptsOfB({ t3:"bx", at:A, sz:[q.a, q.a, q.h] }).concat(ptsOfB({ t3:"bx", at:B, sz:[v.live ? 45 : q.w, q.d, 10] })), box, EYE.home), u = G.u; viewS(sp, V);
    wB(sp, Object.assign({ k:"ca", t3:"bx", at:A, sz:[q.a, q.a, q.h] }, GLASS, { ci:4 })); if(T < .998) wB(sp, { k:"ma", t3:"bx", at:A, sz:[q.a, q.a, q.h * (1 - T)], in:"ca", ci:1, kk:v.hi ? .62 : .42, sw:1.3 }); wB(sp, Object.assign({ k:"tr", t3:"bx", at:B, sz:[w, q.d, 10] }, GLASS)); if(T > .002) wB(sp, { k:"mb", t3:"bx", at:B, sz:[w, q.d, Math.min(10, y * T)], in:"tr", ci:1, kk:.42, sw:1.3 });
    if(!v.live){ edL(sp, "Aw", A, add3(A, [q.a, 0, 0]), [-.25, 1], wt(q.a)); edL(sp, "Ah", A, add3(A, [0, 0, q.h]), [-1, 0], wt(q.h)); } edL(sp, "Bw", B, add3(B, [w, 0, 0]), [-.25, 1], wt(w)); edL(sp, "Bd", add3(B, [w, 0, 0]), add3(B, [w, q.d, 0]), [.6, .8], wt(q.d)); if(v.dep){ const p = add3(B, [w, q.d, 0]); edL(sp, "By", p, add3(p, [0, 0, y]), [1, 0], v.live ? fx(y, 1).replace(/\.0$/, "") + " cm" : HIDE("v:y", wt(y)), { c:COL.ans }); }
  }
  function poolS(sp, k, T){
    const q = S.q, z = q.h * 1.35, at = [-q.w / 2, -q.d / 2, 0], pool = { k:"po", t3:"bx", at, sz:[q.w, q.d, z] }, u = G.u, box = boxAt(k, { l:3, r:5, t:2.2, b:2.6 }), V = fitView(ptsOfB(pool), box, EYE.home); viewS(sp, V); wB(sp, Object.assign(pool, GLASS, { ci:3 })); if(T > .004) wB(sp, { k:"wa", t3:"bx", at, sz:[q.w, q.d, z * T], in:"po", ci:1, kk:.42, sw:1.3 }); boxDims(sp, q.w, q.d, z, { w:[wt(q.w)], d:[wt(q.d)], h:[wt(q.h)] });
    const a = PT([-q.w * .3, 0, z + .75]), b = PT([-q.w * .3, 0, z * T]), c = PT([-q.w * .3 - 1.2, .3, z + .5]); sp.push(pathS("ho", [c, [lerp(c[0], a[0], .5), a[1] - u * .3], a], "#15803d", { sw:Math.max(5, u * .42), z:1 })); if(T < .998) sp.push(lnS("st", a, b, "#3b82f6", { sw:u * .24, z:1 }));
  }

  /* ---------------- the scene for step k ---------------- */
  function sceneAt(k){
    if(!S.q || !ST[k] || k === 0) return []; const v = ST[k].v, sp = []; G.pan = null;
    SC[v.st](sp, v, k); return declutter(HOOK.scene(sp, v, "saf", k));
  }
  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(W, H){
    const keep = Object.assign({}, G), q = S.q, sp = [], v0 = VIEW, t = q.tab; W = W || 440; H = H || (t === 1 ? 240 : 230);
    const v = t === 1 ? { st:"vw", eye:"home", dr:q.k === "bv" ? ["front", "right", "top"] : [], tgt:true } : t === 2 ? q.k === "bx" ? { st:"box", dims:true } : q.k === "sl" ? { st:"sl", way:S.R.C.way, cut:false } : { st:"pris", dims:true } : t === 3 ? { st:q.k === "cy" ? "can" : "two", rad:q.giv !== "d" } : { st:{ h:"box", e:"box", L:"pris", A:"pris", ch:"can", cr:"can" }[q.k], dims:q.k === "A" ? "L" : true, rad:true, ask:{ h:"h", e:"e", L:"L", A:"A", ch:"h", cr:"r" }[q.k] };
    Object.assign(G, { W, H, u:16.5, wide:true, mbox:t === 1 ? { x:20, y:12, w:W - 40, h:H - 26 } : { x:64, y:26, w:W - 148, h:H - 66 } }); const sv = S.looks; S.looks = {};
    SC[v.st](sp, v, -1); S.looks = sv; declutter(sp); const h = paint(sp, "m"); setView(v0); Object.keys(G).forEach(x => { if(!(x in keep)) delete G[x]; }); Object.assign(G, keep);
    return `<svg class="qFig mini" viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}</svg>`;
  }
  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    if(G.card) return { top:0, right:0, bot:0 };
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .7 : G.u * 2.9);
      if(s.place === "view") r.bot = Math.max(r.bot, h ? h + G.u * .3 : G.u * 2.2);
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
  /* a flat dimension line shorter than its number */
  const dimUnder = s => Math.abs(s.ny) > .5 && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) <= txW(s.h, s.fs, "mt") + s.fs * .7 + 8;
  function declutter(sp){
    const placed = [];
    sp.forEach(s => {
      if(s.t !== "dim" || (s.o != null && s.o < .3)) return;
      placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * (dimUnder(s) ? 1.12 : .34), h:s.h, fs:s.fs, a:"middle" }).q);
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
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "r", "a1", "a2", "o", "fs", "sw", "s", "rx", "ry", "rot", "nx", "ny", "L", "gl", "kk", "go", "b", "w", "h", "fo", "capH"];
  const ONB = 180 / PI;
  /* the eye between two scenes. To or from above it goes by the corner, so that the picture never spins */
  function viewAt(A, B, e){
    const w = B.win || (A.win && A.win[0] === 0 ? null : null), t = B.win ? seg(e, B.win[0], B.win[1]) : e, m = (a, b, x) => ({ t:"view", az:lerp(a.az, b.az, x), el:lerp(a.el, b.el, x), s:Math.exp(lerp(Math.log(a.s), Math.log(b.s), x)), x:lerp(a.x, b.x, x), y:lerp(a.y, b.y, x) });
    const flat = v => v.el > 80 || v.el < 3, H = v => ({ az:-31, el:24, s:v.s, x:v.x, y:v.y });
    if(flat(A) && flat(B) && (A.el > 80) !== (B.el > 80)) return t < .5 ? m(A, H(A), ease(t * 2)) : m(H(A), B, ease(t * 2 - 1));
    return m(A, B, ease(t));
  }
  function blendW(a, b, e){
    const m = Object.assign({}, b); NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
    ["gl", "go", "capH"].forEach(p => { const x = a[p] == null ? p === "go" ? 1 : 0 : a[p], y = b[p] == null ? p === "go" ? 1 : 0 : b[p]; if(x !== y) m[p] = lerp(x, y, e); });
    if(a.at && b.at) m.at = lerp3(a.at, b.at, e); if(a.sz && b.sz) m.sz = lerp3(a.sz, b.sz, e);
    if(a.f && b.f && a.f !== b.f && a.f.out.length === b.f.out.length) m.f = { out:b.f.out.map((p, i) => [lerp(a.f.out[i][0], p[0], e), lerp(a.f.out[i][1], p[1], e)]), cv:b.f.cv };
    if(a.ci !== b.ci){ m.mixC = [a.ci == null ? 1 : a.ci, e]; } if(!m.in && a.in) m.in = a.in; if(a.gs && !b.gs){ m.gs = a.gs; m.go = lerp(a.go == null ? 1 : a.go, 0, e); } else if(!a.gs && b.gs) m.go = lerp(0, b.go == null ? 1 : b.go, e);
    return m;
  }
  function blend(A, B, p){
    const e = ease(p), out = [], mapA = new Map(), mapB = new Map(), va = A.find(s => s.t === "view"), vb = B.find(s => s.t === "view");
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const turn = va && vb && (Math.abs(va.az - vb.az) + Math.abs(va.el - vb.el) > 3 || Math.abs(Math.log(va.s / vb.s)) > .9), fin = turn ? seg(p, .78, 1) : seg(e, .38, 1), fout = turn ? 1 - seg(p, 0, .16) : 1 - seg(e, 0, .45), op = s => s.o == null ? 1 : s.o, lbl = s => s.t !== "w" && s.t !== "view" && s.t !== "vp" && s.t !== "gp" && !s.stay;
    if(vb) out.push(va ? viewAt(va, vb, p) : vb); else if(va) out.push(va);
    /* what is inside a container moves with it, even when it is on its way in or out */
    const ride = (s, here, t) => { const p = s.in && mapA.get(s.in), q = s.in && mapB.get(s.in); if(!p || !q || !p.at || !q.at || !s.at) return {}; const c = lerp3(p.at, q.at, t); return { at:add3(s.at, sub3(c, (here === "a" ? p : q).at)) }; };
    A.forEach(a => { if(a.t !== "view" && !mapB.has(a.k)) out.push(Object.assign({}, a, a.t === "w" ? ride(a, "a", e) : {}, { o:op(a) * (a.t === "w" ? 1 - seg(e, 0, .5) : fout) })); });
    B.forEach(b => {
      if(b.t === "view") return;
      let a = mapA.get(b.k); const w = b.win;
      if(!a && b.from) a = Object.assign({}, b, b.from, { o:0 });
      if(b.t === "w"){
        if(!a){ out.push(Object.assign({}, b, ride(b, "b", e), { o:op(b) * seg(e, .3, .9) })); return; }
        if(a.t !== "w" || a.t3 !== b.t3 || (a.f && b.f && a.f.out.length !== b.f.out.length)){ out.push(Object.assign({}, a, { k:a.k + "~", in:null, o:op(a) * (1 - seg(e, 0, .5)) }), Object.assign({}, b, { o:op(b) * seg(e, .4, 1) })); return; }
        out.push(blendW(a, b, e)); return;
      }
      if(b.t === "vp"){
        if(!a){ out.push(Object.assign({}, b, { o:op(b) * fin })); return; } if(w){ const t = ease(seg(p, w[0], w[1])); out.push(Object.assign({}, b, { x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), s:lerp(a.s, b.s, t), o:mapA.has(b.k) ? 1 : seg(p, w[0] - .04, w[0] + .02) })); return; }
        if(a.sig !== b.sig) out.push(Object.assign({}, a, { k:a.k + "~", o:op(a) * (1 - seg(e, .3, .8)) })); out.push(Object.assign({}, b, { x:lerp(a.x, b.x, e), y:lerp(a.y, b.y, e), s:lerp(a.s, b.s, e), o:a.sig !== b.sig ? op(b) * seg(e, .2, .7) : op(b) })); return;
      }
      if(!a || a.t !== b.t || (turn && lbl(b) && !b.pan) || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a && a.o !== 0) out.push(Object.assign({}, a, { k:a.k + "~", o:op(a) * fout }));
        out.push(Object.assign({}, b, { o:op(b) * fin })); return;
      }
      const m = Object.assign({}, b); NUMK.forEach(q => { if(typeof a[q] === "number" && typeof b[q] === "number") m[q] = lerp(a[q], b[q], e); });
      if(b.pts) m.pts = b.pts.map((q, i) => [lerp(a.pts[i][0], q[0], e), lerp(a.pts[i][1], q[1], e)]);
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(b.t === "ff" && a.f !== b.f) m.f = b.f;
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    return blend(k === 1 ? [] : sceneAt(k - 1), sceneAt(k), S.pr);
  }
  /* the flat face of a prism, with its square units */
  function ffSvg(s){
    const P = p => f1(s.x + p[0] * s.s) + " " + f1(s.y - p[1] * s.s), O = s.f.out, b = bbox(O); let d = "";
    for(let x = b.x0 + 1; x < b.x1 - .02; x++) spans(O, 0, x).forEach(([p, q]) => { d += `M${P([x, p])}L${P([x, q])}`; }); for(let y = b.y0 + 1; y < b.y1 - .02; y++) spans(O, 1, y).forEach(([p, q]) => { d += `M${P([p, y])}L${P([q, y])}`; });
    return `<path d="M${O.map(P).join("L")}Z" fill="${mixW(FC[s.ci].c, .42, 1)}" stroke="none"/><path d="${d}" fill="none" stroke="${COL.ink}" stroke-width="1" stroke-opacity=".5"/><path d="M${O.map(P).join("L")}Z" fill="none" stroke="${COL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  /* squared paper behind a drawing */
  function gpSvg(s){ const w = s.nx * s.s, h = s.ny * s.s; if(s.plain) return `<rect x="${f1(s.x - 3)}" y="${f1(s.y - h - 3)}" width="${f1(w + 6)}" height="${f1(h + 6)}" rx="4" fill="#f8fafc" stroke="#e2e8f0"/>`; let d = ""; for(let i = 0; i <= s.nx; i++) d += `M${f1(s.x + i * s.s)} ${f1(s.y)}V${f1(s.y - h)}`; for(let j = 0; j <= s.ny; j++) d += `M${f1(s.x)} ${f1(s.y - j * s.s)}H${f1(s.x + w)}`; return `<path d="${d}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`; }

  /* ---------------- drawing ---------------- */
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
      case "vp": return `<g opacity="${o.toFixed(3)}">${paperSvg(s.L, s.eye, s.x, s.y, s.s)}</g>`;
      case "gp": return `<g opacity="${o.toFixed(3)}">${gpSvg(s)}</g>`;
      case "ff": return `<g opacity="${o.toFixed(3)}">${ffSvg(s)}</g>`;
      case "pl": return `<path d="M${s.pts.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${s.c}" stroke-width="${s.sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`;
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
        return h + oneText(mx, my + fs * (dimUnder(s) ? 1.12 : .34), s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  const HATCH = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#cbd5e1" stroke-width="4"/></pattern><pattern id="hatchP" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fdf2f8"/><path d="M0 0V9" stroke="#f472b6" stroke-width="3.4"/></pattern><pattern id="hatchR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fee2e2"/><path d="M0 0V9" stroke="#f87171" stroke-width="4"/></pattern></defs>`;
  /* everything on the board, back to front: the world first, then what is written on it */
  function paint(sp, pre){
    const V = sp.find(s => s.t === "view"), L = [[], [], [], [], []]; if(V) setView(V); const W = sp.filter(s => s.t === "w");
    sp.forEach(s => { if(s.t === "w" || s.t === "view") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    return L[0].join("") + (W.length ? worldSvg(W) : "") + L.slice(1).map(a => a.join("")).join("");
  }
  let lastSvg = "";
  function renderBoard(){
    G.hitH = null; const sp = frame(), out = HATCH + paint(sp);
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- the sizes on the last step of each kind ---------------- */
  const stOf = k => (ST[k == null ? S.step : k] || { v:{} }).v.st, lastK = () => ST.length - 1;
  function liveOf(k){
    const q = S.q, R = S.R, v = (ST[k == null ? S.step : k] || { v:{} }).v, t = v.st;
    if(t === "vw") return !q.H ? {} : { H:v.start === "foot" || v.start === "few" ? (v.start === "few" ? R.few : q.H.map(r => r.map(x => x ? 1 : 0))).map(r => r.slice()) : q.H.map(r => r.slice()), add:true };
    if(t === "boxL") return { w:q.w, d:q.d, h:q.h }; if(t === "prisL") return { L:q.L }; if(t === "cut") return { way:R.C.way, c:.35 }; if(t === "sides") return { n:1 }; if(t === "canL") return { r:q.r, h:q.h };
    if(t === "twoL") return { h2:q.h2 }; if(t === "sheetL") return { a:q.a }; if(t === "sameV") return { x:R.pi ? q.r : R.A }; if(t === "cubeL") return { e:q.e }; if(t === "tankL") return { y:R.y }; if(t === "slabL") return { th:q.t }; if(t === "rainL") return { mm:q.mm }; if(t === "riseL") return { up:q.up }; if(t === "pour6L") return { w:q.w }; if(t === "poolL") return { rate:q.rate };
    if(t === "ladL"){ const at = q.k === "ch" ? cubeOf(R.un) : Math.max(cubeOf(q.a), cubeOf(q.b)); return { at, z:at }; } if(t === "fillc") return { n:q.n }; return {};
  }
  const liveInit = () => S.live || (S.live = liveOf()), LVX = k => k === S.step ? liveInit() : liveOf(k);
  const zoomAt = () => S.live && S.live.z != null ? S.live.z : liveOf().z;
  function slidesOf(k){
    const q = S.q, R = S.R, t = stOf(k), up = v => Math.ceil(v * 2);
    if(t === "boxL") return { w:[1, up(q.w), .5, "Length"], d:[1, up(q.d), .5, "Width"], h:[1, up(q.h), .5, "Height"] }; if(t === "prisL") return { L:[1, up(q.L), .5, "Length"] }; if(t === "cut") return { c:[0, 1, .01, "Move the cut"] }; if(t === "sides") return { n:[0, SIDES.length - 1, 1, "Sides"] };
    if(t === "canL") return { r:[.5, up(q.r), .5, "Radius"], h:[1, up(q.h), .5, "Height"] }; if(t === "twoL") return { h2:[.5, Math.ceil(q.h * 1.1), .5, "Height of B"] }; if(t === "sheetL"){ const s = q.a + q.b; return { a:[rx(s / 2), Math.floor(s * .8), .5, "Long side"] }; }
    if(t === "sameV"){ if(R.pi){ const r = q.r; return { x:[Math.max(1, Math.round(r * .7 * 2) / 2), Math.ceil(r * 2), .5, "Radius"] }; } const A = R.A; return { x:[Math.max(1, Math.round(A * .5)), Math.round(A * 3), A > 30 ? 2 : 1, "Area of the base"] }; }
    if(t === "cubeL") return { e:[1, clamp(2 * q.e, 5, 10), 1, "Edge"] }; if(t === "tankL") return { y:[0, q.h, 1, "Depth of the water"] }; if(t === "slabL") return { th:[50, 300, 10, "Thickness"] }; if(t === "rainL") return { mm:[1, 50, 1, "Rain"] }; if(t === "riseL") return { up:[.5, 6, .5, "Rise in the water"] }; if(t === "pour6L") return { w:[12, 45, 1, "Length of the tray"] }; if(t === "poolL") return { rate:[5, 60, 5, "Litres each minute"] };
    if(t === "fillc"){ const hi = q.n * 2; return { n:[0, hi, hi / 20, "Amount"] }; } return {};
  }
  const SIDES = [3, 4, 5, 6, 8, 10, 12, 16, 24, 36, 72];

  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side", KIND_VIEW = "view";
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator"}</div>` +
      `<div style="font-size:1.2em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.12em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press these keys</button></div></div>`;
  }
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${Math.max(13.4, G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  const slider = (act, v, lo, hi, st, nm) => `<div class="ovNote">${nm}</div><input class="ovRange" type="range" min="${lo}" max="${hi}" step="${st}" value="${v}" data-act="${act}" aria-label="${nm.replace(/<[^>]+>/g, "")}">`;
  const ap = (x, dp) => { const n = dp == null ? 1 : dp; return (isInt(rx(x) * 10 ** n) ? "" : "≈ ") + fx(x, n).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""); };
  /* little drawings to choose from */
  function colsPic(L, n){ const c = 13, w = L.length * c, h = Math.max(...L, n || 0) * c; let r = ""; L.forEach((x, i) => { for(let j = 0; j < x; j++) r += `<rect x="${i * c + 1}" y="${h - (j + 1) * c + 1}" width="${c}" height="${c}" fill="#c4d9fc" stroke="#0f172a" stroke-width="1.4"/>`; }); return `<svg class="vpic" viewBox="0 0 ${w + 2} ${h + 2}" width="${w + 2}" height="${h + 2}" aria-hidden="true">${r}</svg>`; }
  function eyePic(L, eye, flip){ const b = paperBox(L, eye), s = Math.min(62 / b.w, 46 / b.h), w = b.w * s + 4, h = b.h * s + 4; return `<svg class="vpic" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" aria-hidden="true"><g${flip ? ` transform="translate(${w.toFixed(1)} 0) scale(-1 1)"` : ""}>${paperSvg(L, eye, 2, h - 2, s)}</g></svg>`; }
  function viewOpts(which){
    const q = S.q, R = S.R, o = []; if(q.k === "cb"){ const n = Math.max(...R.row, ...R.col), put = (k, L) => { if(!o.some(z => z[2] === L.join())) o.push([k, colsPic(L, n), L.join()]); }; put("r", R.row); put("m", R.row.slice().reverse()); put("f", R.col); if(o.length < 3) put("g", R.row.map((x, i) => i ? x : x === 1 ? 2 : 1)); }
    else { const P = R.P; if(which === "top"){ o.push(["t", eyePic(P, EYE.top)], ["r", eyePic(P, EYE.right)]); if(q.c !== "steps") o.push(["f", eyePic(P, EYE.front)]); } else { o.push(["r", eyePic(P, EYE.right)]); if(["ramp", "steps", "ell"].includes(q.c) || q.c === "house") { if(q.c !== "house" && q.c !== "ramp") o.push(["m", eyePic(P, EYE.right, true)]); } o.push(["f", eyePic(P, EYE.front)]); if(q.c !== "steps") o.push(["t", eyePic(P, EYE.top)]); } }
    const s = sig7(q) % o.length; return o.slice(s).concat(o.slice(0, s)).map(z => [z[0], z[1]]);
  }
  /* the same order every time for the same question */
  const sig7 = q => [...qSig(q)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, out = [];
    if(!q || !id || id === "card") return out;
    const V = S.vote, U_2 = U2(), U_3 = U3(), u = R.u, live = k === S.step, v = st.v, T = v.st, t = q.tab;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true }), side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true }), view = (key, html) => out.push({ key, place:KIND_VIEW, html, on:true });
    const chip = (act, x, tt, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${x}">${tt}</button>`;
    const ask = (q1, opts, c) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([x, tt]) => chip("vote", x, tt, (c || "") + (V === String(x) ? " pick" : ""))).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    const G1 = (tt, c) => `<span class="cG">${tt}</span>${c || un3()}`, tot = () => HIDE("v:tot", vs(R.V));
    const fold = (a, b, x) => { const f = live ? foldAt(k) : 1; return `<div class="ovRow"><div class="ovFold"><span>${a}</span><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round(f * 100)}" data-act="t" aria-label="${a} to ${b}"><span>${b}</span></div>${x ? `<span class="ovAsk" style="min-width:${x[1] || 8}em">${x[0]}</span>` : ""}</div>`; }, f = live ? foldAt(k) : 1;
    const nums = L => L.map(x => [String(x), vs(x)]), row = (a, b, c) => `<div class="ovLine"><span class="${c || ""}">${a}</span><b>${b}</b></div>`, total = (a, b) => `<div class="ovLine tot"><span>${a}</span><b class="cG">${b}</b></div>`, val = (b, w) => `<b class="nw" style="color:var(--unk)">${b}</b>`;
    const bar = (key, w) => { const L = LVX(k), s = slidesOf(k)[key]; return slider(key, L[key], ...s.slice(0, 3), `${s[3]}: ${val(w)}`); }, L = LVX(k), sm = ` sm`, chips = a => `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .4em">${a.join("")}</div>`;

    /* walking round, in tab 1 */
    if(t === 1 && (id === "last" || id === "build")){ const lk = S.look && live ? S.look : "home"; const html = `<div class="ovRow vws">${["home", "front", "right", "top"].concat(q.k === "ps" ? ["back", "left"] : []).map(e => chip("eye", e, VNM[e], lk === e ? " on" : "")).join("")}</div>`; if(q.k === "ps") top("eyes", html); else view("eyes", html); }
    if(v.edit){ const H = L.H, n = sumH(H), ok = q.k === "bv" ? sameViews(H, q.H) : sameViews(H, q.H) && H.join() !== q.H.join(); top("edit", `<div class="ovRow">${chip("mode", "1", "+ Add", L.add ? " on" : "")}${chip("mode", "0", `${MINUS} Take away`, L.add ? "" : " on")}<span class="ovBig" style="font-size:${(G.u * 1.15).toFixed(0)}px"><b class="cUnk">${n}</b> cube${n === 1 ? "" : "s"}</span>${ok && HIDE("v:okb", "1") === "1" ? `<span class="ovAsk good">${q.k === "bv" ? "All three views match ✓" : "A different building, the same views ✓"}</span>` : ""}${chip("reset", "1", "Start again", sm)}</div>`); }
    /* choosing */
    if(id === "faceq") top("faceq", `<div class="ovRow"><span class="ovAsk">${S.pick ? HIDE("ask:next", "") : HIDE("ask:face", "Click a face")}</span></div>`);
    else if(id === "rightq") top(id, ask("From the right:", viewOpts("right"), " picV"));
    else if(id === "topq") top(id, ask("From above:", viewOpts("top"), " picV"));
    else if(id === "cntq") top(id, ask("Cubes:", nums(t === 1 ? optN(R.n, [R.see, R.n + R.hid.length, R.st]) : optN(R.V, [seenCubes(q), seenFaces(q)]))));
    else if(id === "wayq") top(id, ask("From…", ["x", "y", "z"].map(w => [w, WAY[w].t])));
    else if(id === "yesq") top(id, ask("All the same?", [["y", "Yes, if we cut it the right way"], ["n", "No, not in any way"]]));
    else if(id === "radq") top(id, ask("The radius is…", [["r", wU(q.r)], ["d", wU(2 * q.r)], ["dd", wU(4 * q.r)]]));
    else if(id === "fillq") top(id, ask("Boxes:", [["2", "2"], ["p", "3 and a bit"], ["4", "4"], ["6", "6"]]));
    else if(id === "whichq") top(id, ask("Which holds more?", [["a", "A"], ["b", "B"], ["s", "They hold the same"]]));
    else if(id === "howq"){ const n = q.a === "mm³" || q.b === "mm³" ? 10 : 100; top(id, ask("How many?", nums([n, n * n, n ** 3]))); }
    else if(id === "dirq") top(id, ask("The number gets…", [["b", "bigger"], ["s", "smaller"]]));
    else if(id === "opq"){ if(t === 4) top(id, ask(`${vs(q.n)} ${q.a} in ${q.b}:`, [["m", `× ${vs(R.fac === 1 ? 1000 : R.fac)}`], ["d", `÷ ${vs(R.fac === 1 ? 1000 : R.fac)}`], ["s", "the same number"]])); else { const Vv = R.pi ? fx(R.Vg, 1) : vs(R.V), b = q.k === "A" ? vs(q.L) : R.pi ? fx(exVal(R.A), 1) : vs(R.A); top(id, ask(q.k === "A" ? "One slice:" : "How many?", [["m", `${Vv} × ${b}`], ["d", `${Vv} ÷ ${b}`], ["t", `${Vv} ${MINUS} ${b}`]])); } }
    else if(id === "unitq") top(id, ask(`${vs(R.n)}…`, UOPT(R.un).map(x => [x, x])));
    else if(id === "edgeq") top(id, ask("Each edge:", nums(optN(q.e, [q.e + 1, Math.round(R.V / 3), Math.round(R.V / 2), q.e + 3]).slice(0, 4))));
    else if(id === "sqq"){ const rr = R.Vg / q.h / PI; top(id, ask("The radius:", nums(optN(q.r, [rx(Math.round(rr) / 2), q.r + 1, Math.round(rr)])))); }
    else if(id === "cfq") top(id, ask("The height of the water:", [["h", wU(q.h)], ["w", `${vs(q.h)} ${MINUS} ${vs(q.g)}`], ["g", wU(q.g)]]));
    else if(id === "litq") top(id, ask("cm³ to litres:", [["m", "× 1000"], ["d", "÷ 1000"], ["n", "÷ 100"]]));
    else if(id === "firstq") top(id, ask("First:", [["v", "multiply the three numbers"], ["u", "make the units the same"], ["a", "add the three numbers"]]));
    else if(id === "guessq") top(id, ask("About…", optN(R.lit, [R.lit / 10, R.lit / 100, R.lit * 10]).map(x => [String(x), `${vs(x)} L`])));
    else if(id === "howq2") top(id, ask("Because the rock…", [["h", "is heavy"], ["s", "takes up space"], ["w", "soaks up water"]]));
    else if(id === "deepq") top(id, ask("The milk will be…", optN(R.y, [q.h, rx(R.y * 2), rx(R.y / 2)]).map(x => [String(x), wU(x)])));
    else if(id === "timeq"){ const h = Math.round(R.val), g = [[Math.max(1, Math.round(h / 8)), "x"], [h, "ok"], [h * 6, "y"]]; top(id, ask("About…", g.map(([a, b]) => [b, `${vs(a)} hour${a === 1 ? "" : "s"}`]))); }
    /* pictures that play, with a slider */
    else if(T === "stack" && id === "stack"){ const n = R.L, a = Math.min(n, Math.floor(f * n + .02)); top("fold", fold("empty", "full", [`${pl(a, "layer")}: ${HIDE("v:run", vs(rx(a * R.A)))} cubes`, 11])); }
    else if(T === "stack5" && id === "stack"){ const n = R.pi ? q.h : R.L, x = f * n, a = f > .995 ? n : Math.floor(x + .02), lie = q.k === "L", Av = R.pi ? exVal(R.A) : R.A; top("fold", fold("none", "all", [`${pl(a, lie ? "slice" : "layer")}: ${HIDE("v:run", R.pi ? a === n ? fx(R.Vg, 1) : fx(Av * a, 1) : vs(rx(Av * a)))} ${U_3}`, 12])); }
    else if(T === "loaf") top("fold", fold("together", "apart", id === "turn" ? [`${vs(q.d)} slices of ${vs(q.w * q.h)}`, 9] : null));
    else if(T === "sl" && v.cut) top("fold", fold("together", "apart"));
    else if(T === "twin") top("fold", q.c === "para" ? fold("cut", "moved") : q.c === "ell" ? fold("the whole box", "take it away") : fold("apart", "joined"));
    else if(T === "pour" && id === "fill"){ const x = f * PI; top("fold", fold("empty", "full", [f > .995 ? "3.14… boxes" : x >= 2.995 ? `${fx(x, 2)} boxes` : pl(Math.floor(x + .02), "box").replace("boxs", "boxes"), 6.5])); }
    else if(T === "twoP") top("fold", fold("empty", "poured"));
    else if(T === "sheet" && id === "roll") top("fold", fold("flat", "rolled"));
    else if(T === "fillc" && id === "fillc"){ const n = q.a === "mm³" || q.b === "mm³" ? 10 : 100, x = y => Math.max(1, Math.round(clamp(y, 0, 1) * n)), a = f <= 1 / 3 ? x(f * 3) : f <= 2 / 3 ? n * x(f * 3 - 1) : n * n * x(f * 3 - 2); top("fold", fold("one", "full", [`${HIDE("v:run", vs(a))} cube${a === 1 ? "" : "s"}`, 8.5])); }
    else if(T === "cubes"){ const e = 1 + Math.floor(f * (q.e - 1) + 1e-6); top("fold", fold("1", vs(q.e), [`${e} × ${e} × ${e} = ${HIDE("v:run", vs(e ** 3))}`, 9])); }
    else if(T === "rain" && id === "ans") top("fold", fold("on the roof", "in the tank", [f > .995 ? G1(HIDE("v:lit", vs(R.lit)), UN("L")) : "", 5]));
    else if(T === "rise" && id === "in") top("fold", fold("above", "in the water"));
    else if(T === "pour6" && id === "pour") top("fold", fold("carton", "tray"));
    else if(T === "poolF" && id === "min") top("fold", fold("empty", "full", [`${vs(Math.round(f * R.min))} min`, 6]));
    else if(T === "sides"){ const n = SIDES[L.n] || 4, A = n * q.r * q.r * Math.sin(2 * PI / n) / 2, pc = 100 * A / exVal(R.A); side("live", cardWrap(slider("n", L.n, 0, SIDES.length - 1, 1, `Sides: ${val(n >= 72 ? "72" : n)}`) + `<div style="height:.4em"></div>${row("the prism", `≈ ${fx(A * q.h, 0)}${un3()}`)}${row("the cylinder", `≈ ${fx(R.val, 0)}${un3()}`)}<div class="lbar" style="margin-top:.4em"><b style="width:${pc.toFixed(1)}%;background:#3b82f6"></b></div><div class="ovNote">the prism fills ${pc > 99.5 ? fx(pc, 1) : fx(pc, 0)}% of the cylinder</div>`), G.u * 9); }
    /* answers */
    else if(id === "ans"){
      if(t === 1 && q.k === "cb") top(id, big(`${R.see} + ${R.hid.length} = ${G1(tot())}`)); else if(t === 1) top(id, big(`from ${R.nf} to ${G1(HIDE("v:tot", vs(R.nm)), "")} cubes`));
      else if(t === 2) top(id, big(`${HIDE("v:A", vs(R.A))} × ${vs(R.L)} = ${G1(tot())}`)); else if(t === 3 && q.k === "cy") side(id, calcCard(st.keys, HIDE("v:cres", calcShow(st.kv))), G.u * 8); else if(T === "sheet") top(id, big(`${fx(R.val, 0)} <span class="ovNote">is more than</span> ${fx(R.val2, 0)}`));
      else if(t === 4 && q.k !== "ch") top(id, big(`${vs(q.n)}${UN(q.a)} = ${G1(HIDE("v:tot", vs(R.val)), UN(q.b))}`, 1.45));
      else if(t === 5){ if(st.keys) side(id, calcCard(st.keys, HIDE("v:cres", calcShow(st.kv))), G.u * 8); else top(id, big(q.k === "A" ? `${vs(R.V)} ÷ ${vs(q.L)} = ${G1(HIDE("v:x", vs(R.A)), un2())}` : q.k === "e" ? `${CUB(vs(R.V))} = ${G1(HIDE("v:x", vs(q.e)), UN(u))}` : `${vs(R.V)} ÷ ${vs(R.A)} = ${G1(HIDE("v:x", vs(R.L)), UN(u))}`)); }
      else if(t === 6) top(id, big({ tank:() => G1(HIDE("v:lit", vs(R.lit)), UN("litres")), slab:() => G1(HIDE("v:cost", money(R.cost)), " "), rise:() => G1(tot()), pour:() => `${HIDE("v:tot", vs(R.V))} ÷ ${HIDE("v:A", vs(R.A))} = ${G1(HIDE("v:y", vs(R.y)), UN("cm"))}`, fill:() => `${isInt(R.val * 10) ? "" : "about "}${G1(HIDE("v:tot", fx(R.val, 1).replace(/\.0$/, "")), UN("hours"))}` }[q.k](), 1.45));
    }
    else if((id === "a1" || id === "a2")) side("calc", calcCard(st.keys, HIDE("v:cres", calcShow(st.kv)), id === "a1" ? "Cylinder A" : "Cylinder B"), G.u * 8);
    else if(id === "up" && q.k === "rain") side("calc", calcCard(st.keys, HIDE("v:cres", calcShow(st.kv))), G.u * 8);
    else if(id === "layer" && t === 2) top(id, big(`${vs(q.w)} × ${vs(q.d)} = <span class="cb">${HIDE("v:A", vs(R.A))}</span> <span class="ovNote">cubes in one layer</span>`));
    else if(id === "face") top(id, big(`${toH(R.aT)} = <span class="cb">${HIDE("v:A", vs(R.A))}</span>${un2()}`));
    else if(id === "base" && t === 3) top(id, big(`π × ${SQ(vs(q.r))} ≈ <span class="cb">${HIDE("v:A", fx(exVal(R.A), DP()))}</span>${un2()}`));
    else if(id === "base" && t === 5) top(id, big(`${toH(R.pi ? `π × ${vs(q.r)}²` : R.aT)} ${R.pi ? "≈" : "="} <span class="cb">${HIDE("v:A", R.pi ? fx(exVal(R.A), 1) : vs(R.A))}</span>${un2()}`));
    else if(id === "form") top(id, big(t === 3 ? `${LV1("V")} = π${LV1("r")}<span class="sp">2</span>${LV1("h")}` : `${LV1("V")} = ${LV1("A")}${LV1("h")}`, 1.6));
    else if(id === "chk") top(id, big(`<span class="cG">✓</span> ${st.w[0].sent.replace(" ✓", "")}`));
    else if(T === "lad" && ["solid", "lit", "kil", "meg"].includes(id)) top(id, big({ solid:`1${UN("cm³")} holds 1${UN("mL")}`, lit:`10 × 10 × 10 = 1000${UN("mL")} = 1${UN("L")}`, kil:`10 × 10 × 10 = 1000${UN("L")} = 1${UN("kL")}`, meg:`10 × 10 × 10 = 1000${UN("kL")} = 1${UN("ML")}` }[id]));
    else if(id === "vol" && t === 6) top(id, big(q.k === "pour" ? `${vs(q.a)} × ${vs(q.a)} × ${vs(q.h)} = ${HIDE("v:tot", vs(R.V))}${un3()}` : `${vs(q.w)} × ${vs(q.d)} × ${q.k === "tank" ? HIDE("v:y", vs(R.y)) : q.k === "fill" ? vs(q.h) : HIDE("v:t", vs(R.t))} = ${tot()}${un3()}`));
    else if(id === "lit" && t === 6) top(id, big(`${tot()} × 1000 = ${HIDE("v:lit", vs(R.lit))}${UN("L")}`));
    /* the last step */
    if(id === "last" && t > 1){
      if(T === "boxL"){ const Vn = L.w * L.d * L.h, k1 = Vn / R.V; side("live", cardWrap(bar("w", wU(L.w)) + bar("d", wU(L.d)) + bar("h", wU(L.h)) + chips([chip("dbl", "h", "Double the height", sm), chip("dbl", "all", "Double all three", sm), chip("dbl", "0", "Reset", sm)]) + row("one layer", `${vs(rx(L.w * L.d))}${un2()}`, "cb") + total("volume", `${vs(rx(Vn))}${un3()}`) + timesN(k1), .84), G.u * 14); }
      else if(T === "prisL") side("live", cardWrap(bar("L", wU(L.L)) + chips([chip("dbl", "L", "Double the length", sm), chip("dbl", "0", "Reset", sm)]) + row("the face", `${vs(R.A)}${un2()}`, "cb") + total("volume", `${vs(rx(R.A * L.L))}${un3()}`) + timesN(L.L / q.L)), G.u * 10);
      else if(T === "cut"){ const P0 = R.P[0], W = WAY[L.way], bd = boundsOf(P0), a = secAt(facesOf(P0), L.way, lerp(bd[0][W.i], bd[1][W.i], .04 + .92 * L.c)), ok = R.C.yes && L.way === R.C.way, wd = P => { const b = bbox(P); return `${fx(b.x1 - b.x0, 1)} cm by ${fx(b.y1 - b.y0, 1)} cm`; }; top("way", `<div class="ovRow">${["x", "y", "z"].map(w => chip("way", w, `cut ${WAY[w].t}`, L.way === w ? " on" : "")).join("")}<div class="ovFold"><span>Move the cut</span><input class="ovRange" type="range" min="0" max="1" step="0.01" value="${L.c}" data-act="c" aria-label="Move the cut"></div><span class="ovAsk ${ok ? "good" : "bad"}">${ok ? "always the same ✓" : secSame(L.way) ? "always the same ✓" : "it changes ✗"}</span></div>`); }
      else if(T === "canL"){ const Vn = PI * L.r * L.r * L.h; side("live", cardWrap(bar("r", wU(L.r)) + bar("h", wU(L.h)) + chips([chip("dbl", "h", "Double the height", sm), chip("dbl", "r", "Double the radius", sm), chip("dbl", "0", "Reset", sm)]) + total("volume", `≈ ${fx(Vn, DP())}${un3()}`) + timesN(Vn / R.val), .88), G.u * 12); }
      else if(T === "twoL"){ const b = PI * q.r2 * q.r2 * L.h2, d = Math.abs(b - R.val) < 1e-6; side("live", cardWrap(bar("h2", wU(L.h2)) + `<div style="height:.4em"></div>` + row("A holds", `≈ ${fx(R.val, DP())}${un3()}`, "cb") + row("B holds", `≈ ${fx(b, DP())}${un3()}`, "cy") + `<div class="ovNote${d ? " good" : ""}" style="margin-top:.35em">${d ? "The same ✓" : b > R.val ? "B holds more" : "A holds more"}</div>`), G.u * 9); }
      else if(T === "sheetL"){ const a = L.a, b = rx(q.a + q.b - a), va = a * a * b / (4 * PI), vb = b * b * a / (4 * PI), d = Math.abs(a - b) < 1e-6; side("live", cardWrap(slider("a", a, ...slidesOf(k).a.slice(0, 3), `Sheet: ${val(`${vs(a)} cm by ${vs(b)} cm`)}`) + `<div style="height:.4em"></div>` + row("A holds", `≈ ${fx(va, 0)}${un3()}`, "cb") + row("B holds", `≈ ${fx(vb, 0)}${un3()}`, "cy") + `<div class="ovNote${d ? " good" : ""}" style="margin-top:.35em">${d ? "A square sheet: they are the same ✓" : "The wider tube holds more"}</div>`), G.u * 9); }
      else if(T === "fillc"){ side("live", cardWrap(slider("n", L.n, ...slidesOf(k).n.slice(0, 3), "Amount") + `<div class="ovLine tot"><span>${q.a}</span><b>${vs(rx(L.n))}</b></div><div class="ovLine"><span>${q.b}</span><b class="cG">${vs(rx(L.n * R.f))}</b></div><div class="ovNote" style="margin-top:.35em">${R.mul ? `always ${vs(R.fac)} times as many ${q.b}` : `always ${vs(R.fac)} times as many ${q.a}`}</div>`), G.u * 8); }
      else if(T === "ladL"){ const n = L.at, C = CUBE[n], nx = CUBE[n - 1]; top("lad", `<div class="ovRow">${CUBE.map((c, i) => chip("cube", String(i), c.c || c.v, n === i ? " on" : "")).join("")}</div>`); }
      else if(T === "sameV"){ const V0 = R.pi ? R.Vg : R.V, A = R.pi ? PI * L.x * L.x : L.x, h = V0 / A; side("live", cardWrap(bar("x", R.pi ? wU(L.x) : `${vs(L.x)} ${U_2}`) + chips([chip("dbl", "x", R.pi ? "Double the radius" : "Double the area", sm), chip("dbl", "0", "Reset", sm)]) + (R.pi ? row("base", `≈ ${fx(A, 1)}${un2()}`, "cb") : "") + row("height", `${ap(h)}${UN(u)}`, "cUnk") + total("volume", `${R.pi ? fx(R.Vg, 1) : vs(R.V)}${un3()}`) + `<div class="ovNote" style="margin-top:.3em">height = volume ÷ area of the base</div>`), G.u * 11); }
      else if(T === "cubeL"){ const e = L.e; side("live", cardWrap(bar("e", wU(e)) + `<div style="height:.3em"></div>` + total("volume", `${vs(e ** 3)}${un3()}`) + `<div class="ovNote" style="margin-top:.3em">${e} × ${e} × ${e}${e > 1 ? `, ${vs(e ** 3 - (e - 1) ** 3)} more than the last one` : ""}</div>`), G.u * 8); }
      else if(T === "tankL"){ const Vn = R.A * L.y; side("live", cardWrap(bar("y", wU(L.y)) + `<div style="height:.3em"></div>` + row("volume", `${vs(Vn)}${un3()}`) + total("capacity", `${vs(rx(Vn / 1000))}${UN("L")}`) + `<div class="ovNote" style="margin-top:.3em">each block is 10 cm long: 1 litre. Every centimetre of depth is ${vs(rx(R.A / 1000))} L.</div>`), G.u * 9); }
      else if(T === "slabL"){ const Vn = rx(R.A * L.th / 1000); side("live", cardWrap(bar("th", `${vs(L.th)} mm = ${vs(L.th / 1000)} m`) + `<div style="height:.3em"></div>` + row("volume", `${vs(Vn)}${un3()}`) + total("cost", money(Math.round(Vn * q.rate * 100) / 100)) + `<div class="ovNote" style="margin-top:.3em">every 10 mm adds ${vs(rx(R.A / 100))} m³</div>`), G.u * 9); }
      else if(T === "rainL"){ const lit = R.A * L.mm, up = lit / 1000 / (PI * q.r * q.r); side("live", cardWrap(bar("mm", `${vs(L.mm)} mm`) + `<div style="height:.3em"></div>` + row("water", `${vs(lit)}${UN("L")}`) + total("rise in the tank", `≈ ${fx(up * 1000, 0)}${UN("mm")}`) + `<div class="ovNote" style="margin-top:.3em">The roof's area is ${fx(R.A / (PI * q.r * q.r), 1)} times the tank's, so the rise is ${fx(R.A / (PI * q.r * q.r), 1)} times the rain.</div>`), G.u * 10); }
      else if(T === "riseL"){ const Vn = rx(R.A * L.up); side("live", cardWrap(bar("up", wU(L.up)) + `<div style="height:.3em"></div>` + row("base of the tank", `${vs(R.A)}${un2()}`, "cb") + total("the rock", `${vs(Vn)}${un3()}`) + `<div class="ovNote" style="margin-top:.3em">Every ${vs(R.A)} cm³ of rock lifts the water 1 cm.</div>`), G.u * 9); }
      else if(T === "pour6L"){ const A = L.w * q.d, y = R.V / A; side("live", cardWrap(bar("w", wU(L.w)) + `<div style="height:.3em"></div>` + row("base of the tray", `${vs(A)}${un2()}`, "cb") + row("volume", `${vs(R.V)}${un3()}`) + total("depth", `${ap(y)}${UN("cm")}`)), G.u * 9); }
      else if(T === "poolL"){ const m = R.lit / L.rate; side("live", cardWrap(bar("rate", vs(L.rate)) + `<div style="height:.3em"></div>` + row("the pool", `${vs(R.lit)}${UN("L")}`) + row("time", `${ap(m, 0)}${UN("min")}`) + total("in hours", `${ap(m / 60)}${UN("h")}`)), G.u * 9); }
    }
    return out;
  }
  const timesN = x => `<div class="ovNote" style="margin-top:.3em">${Math.abs(x - 1) < 1e-6 ? "The size we started with" : `${fx(x, 2).replace(/\.?0+$/, "")} times the volume we started with`}</div>`;
  const secSame = w => { const L = sects(w).map(P => polyArea(P)); return Math.max(...L) - Math.min(...L) < 1e-6; };
  /* on a phone a card takes most of the board, so the board grows by the card's height instead of the picture shrinking */
  function growForCard(){
    const w = $("boardWrap"), on = window.innerWidth <= 980 && G.W < 560 && S.pr >= 1 && ovFor(S.step).find(o => o.place === KIND_SIDE), el = on && OVS[on.key], extra = el ? el.offsetHeight : 0;
    if(!extra){ if(!w.dataset.base) return; w.style.height = ""; delete w.dataset.base; layoutBoard(); return; }
    if(!w.dataset.base) w.dataset.base = w.clientHeight;
    const want = Math.round(+w.dataset.base + extra); if(Math.abs(w.clientHeight - want) > 2){ w.style.height = want + "px"; layoutBoard(); }
  }

  const OVS = {};
  function morph(el, html){
    const t = document.createElement("div"); t.innerHTML = html;
    (function go(a, b){
      const A = [...a.childNodes], B = [...b.childNodes];
      if(A.length !== B.length){ a.replaceChildren(...B); return; }
      A.forEach((x, i) => { const y = B[i];
        if(x.nodeName === "INPUT" && y.nodeName === "INPUT"){ if(x !== document.activeElement) x.value = y.getAttribute("value"); }
        else if(x.nodeType === 1 && y.nodeType === 1 && x.nodeName === y.nodeName && x.querySelector("input")) go(x, y);
        else if(x.nodeType !== y.nodeType || (x.outerHTML || x.data) !== (y.outerHTML || y.data)) a.replaceChild(y, x);
      });
    })(el, t);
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
      if(el.dataset.sig !== o.html){
        /* a slider being used stays where it is: only the words around it change */
        if(el.querySelector("input[type=range]") && el.contains(document.activeElement)) morph(el, o.html); else el.innerHTML = o.html;
        el.dataset.sig = o.html;
      }
      let style;
      if(o.place === KIND_TOP){ const w = G.wide && want.some(z => z[0].place === KIND_SIDE) ? G.W - G.cw - u : G.W; style = `left:${(w / 2).toFixed(0)}px;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(w - 16, 900).toFixed(0)}px;`; }
      else if(o.place === KIND_VIEW) style = `left:${(u * .5).toFixed(0)}px;bottom:${(u * .4).toFixed(0)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }





  const curId = () => ST[S.step] ? ST[S.step].id : "";
  const atRest = () => !S.tw && S.pr >= 1;
  const boardPt = e => { const r = $("boardWrap").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function liveKind(){
    if(!atRest() || !S.q) return ""; const st = ST[S.step], T = st.v.st;
    if(st.auto) return "fold"; if(T === "vw" && st.v.edit) return "build"; if(T === "ladL") return "ladder"; if(T === "vw" && curId() === "last") return "look";
    return Object.keys(slidesOf()).length && (curId() === "last" || T === "sides") ? "slide" : "";
  }
  /* the length that the handle on the board changes */
  const HKEY = { boxL:"h", canL:"h", twoL:"h2", tankL:"y" };
  const hitHandle = p => (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24));
  /* the square of the mat under the pointer: the nearest stack first, then the mat, then the view from above */
  function hitCell(p){
    const N = G.hitH; if(!N) return null; const { H, X, Y } = N, Q = q => [q[0], -q[1]], pp = [p[0], -p[1]], L = [];
    H.forEach((r, i) => r.forEach((h, c) => { if(h) L.push({ k:`${i}${c}`, t3:"bx", at:[c - X / 2, i - Y / 2, 0], sz:[1, 1, h], i, c }); }));
    const o = orderB(L).reverse(); for(const s of o) if(bodyF(s).some(f => dot3(f.n, VW[2]) > 1e-6 && inPoly(f.P.map(PT).map(Q), pp))) return [s.i, s.c];
    for(let i = 0; i < Y; i++) for(let c = 0; c < X; c++) if(inPoly(rectP3(c - X / 2, i - Y / 2, c + 1 - X / 2, i + 1 - Y / 2, 0).map(PT).map(Q), pp)) return [i, c];
    const P = G.pan && G.pan.P.top; if(P){ const c = Math.floor((p[0] - P[0]) / G.pan.c), i = Math.floor((P[1] - p[1]) / G.pan.c); if(c >= 0 && c < X && i >= 0 && i < Y) return [i, c]; } return null;
  }
  function build(i, c, d){ const L = liveInit(), H = L.H.map(r => r.slice()), n = clamp(H[i][c] + d, 0, zMax()); if(n === H[i][c]) return; H[i][c] = n; L.H = H; draw(); }
  function heightTo(p){ const key = HKEY[stOf()], sl = slidesOf()[key]; if(!sl) return; setLive(key, Math.round((S.drag.v0 + (S.drag.y0 - p[1]) / (VIEW.s * VW[1][2])) / sl[2]) * sl[2]); }
  HOOK.on("saf", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov") || e.target.closest(".calcDock")) return; const kind = liveKind(), p = boardPt(e);
    if(kind === "build"){ const h = hitCell(p); if(h){ build(h[0], h[1], e.button === 2 || e.shiftKey || !liveInit().add ? -1 : 1); e.preventDefault(); } return; }
    if(kind !== "slide") return; const h = hitHandle(p); if(!h) return;
    S.drag = { y0:p[1], v0:liveInit()[HKEY[stOf()]] }; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault();
  });
  HOOK.on("saf", "boardWrap", "contextmenu", e => { if(liveKind() === "build") e.preventDefault(); });
  HOOK.on("saf", "boardWrap", "pointermove", e => {
    const p = boardPt(e); if(S.drag){ heightTo(p); return; } const kind = liveKind(), off = e.target.closest(".ov");
    $("boardWrap").classList.toggle("grab", kind === "slide" && !off && !!hitHandle(p)); $("boardWrap").classList.toggle("pointer", kind === "build" && !off && !!hitCell(p));
  });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  HOOK.on("saf", "boardWrap", "pointerup", endDrag);
  HOOK.on("saf", "boardWrap", "pointercancel", endDrag);
  function setLive(k, v){
    if(k === "t"){ S.fvT = null; S.fvs[curId()] = clamp(v / 100, 0, 1); draw(); return; }
    const L = liveInit(), sl = slidesOf()[k]; if(!sl) return; L[k] = clamp(rx(v), sl[0], sl[1]); draw();
  }
  function look(e){ const k = S.step, cur = S.looks[k] || EYE.home; S.look = e; S.lk = { k, a:cur.slice(), b:EYE[e].slice(), t:reduceMotion ? 1 : 0, home:e === "home" }; if(S.lk.b[1] > 80 || cur[1] > 80){ const o = S.lk.b[1] > 80 ? S.lk.b : S.lk.a, z = S.lk.b[1] > 80 ? cur[0] : S.lk.b[0]; if(Math.abs(o[0] - z) > 40) S.lk.via = true; } wake(); }
  function zoomTo(i){ const L = liveInit(); L.at = clamp(i, 0, CUBE.length - 1); if(reduceMotion) L.z = L.at; wake(); draw(); }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "fold"){ setLive("t", foldAt(S.step) * 100 + dir * 5); return true; } if(kind === "ladder"){ zoomTo(liveInit().at + dir); return true; } if(kind !== "slide") return false;
    const sl = slidesOf(), ks = Object.keys(sl), key = ks[big && ks[1] ? 1 : 0], L = liveInit(); setLive(key, L[key] + dir * sl[key][2] * (key === "c" ? 4 : 1)); return true;
  }
  /* the choices on top of the board */
  HOOK.on("saf", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act, v = b.dataset.v, L = S.step ? liveInit() : null;
    if(act === "vote"){ S.vote = v; draw(); }
    else if(act === "eye") look(v);
    else if(act === "mode"){ L.add = v === "1"; draw(); }
    else if(act === "reset"){ S.live = null; draw(); }
    else if(act === "way"){ L.way = v; draw(); }
    else if(act === "cube") zoomTo(+v);
    else if(act === "keys") playOn(b.dataset.keys.split(","));
    else if(act === "dbl"){ const o = liveOf(), sl = slidesOf(), ks = v === "0" ? [] : v === "all" ? Object.keys(sl) : [v]; Object.assign(L, o); ks.forEach(k => { L[k] = clamp(2 * o[k], sl[k][0], sl[k][1]); }); draw(); }
  });
  HOOK.on("saf", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(r) setLive(r.dataset.act, +r.value); });
  HOOK.on("saf", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("saf", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("saf", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  const AUTO = { stack:4200, slice:1900, turn:1900, cut:1900, wrong:1900, alt:3000, fill:6800, ans:3600, roll:2600, fillc:5200, try:3600, undo:1900, in:3200, pour:3400, min:4200 };
  function handTick(dt){
    let busy = false;
    /* pouring, sliding, pulling apart */
    if(S.fvT != null && ST[S.step] && !S.tw){
      const id = ST[S.step].id, t = S.fvT; S.fu = (S.fu == null ? 0 : S.fu) + dt / (AUTO[ST[S.step].id] || 2600);
      if(S.f0 == null) S.f0 = foldAt(S.step);
      if(S.fu >= 1){ S.fvs[id] = t; S.fvT = S.fu = S.f0 = null; } else S.fvs[id] = lerp(S.f0, t, S.fu);
      busy = true;
    } else S.fu = S.f0 = null;
    /* walking round, and zooming along the ladder of cubes */
    if(S.lk){ const l = S.lk; l.t = Math.min(1, l.t + dt / 900); const e = ease(l.t), H = EYE.home, g = (a, b, x) => [lerp(a[0], b[0], x), lerp(a[1], b[1], x)]; S.looks[l.k] = l.via ? l.t < .5 ? g(l.a, H, ease(l.t * 2)) : g(H, l.b, ease(l.t * 2 - 1)) : g(l.a, l.b, e); if(l.t >= 1){ if(l.home) delete S.looks[l.k]; S.lk = null; } busy = true; }
    if(S.live && S.live.z != null && S.live.z !== S.live.at){ const d = S.live.at - S.live.z, m = dt / 1300; S.live.z = Math.abs(d) <= m ? S.live.at : S.live.z + Math.sign(d) * m; busy = true; }
    return busy;
  }
  function preDraw(){}
  S.pick = null; S.hv = null;
  /* the faces of the prism that we can see: the cross-section first, because it is drawn last */
  function facesNow(){ if(!S.R || !S.R.f) return []; const b = prB("so", bodyQ()), F = bodyF(b).filter(f => dot3(f.n, VW[2]) > 1e-6); return F.filter(f => f.cap).concat(F.filter(f => !f.cap)).map((f, i) => ({ id:f.cap ? "cap" : "s" + f.sd, cap:!!f.cap, P:f.P.map(PT) })); }
  function hitLine(p){ G.hit = facesNow(); const pp = [p[0], -p[1]], h = G.hit.find(f => inPoly(f.P.map(q => [q[0], -q[1]]), pp)); return h ? h.id : null; }
  function pickLine(id){ S.pick = id; S.hv = null; draw(); }
  const lineOn = () => atRest() && curId() === "faceq";
  HOOK.on("saf", "boardWrap", "pointerdown", e => { if(e.target.closest(".ov") || !lineOn()) return; const h = hitLine(boardPt(e)); if(h){ e.preventDefault(); pickLine(h); } });
  HOOK.on("saf", "boardWrap", "pointermove", e => { if(!lineOn()) return; const h = !e.target.closest(".ov") ? hitLine(boardPt(e)) : null; $("boardWrap").classList.toggle("pointer", !!h); if(h !== S.hv && !(h == null && S.hv == null)){ S.hv = h; draw(); } });
  HOOK.on("saf", "boardWrap", "pointerleave", () => { if(S.hv){ S.hv = null; draw(); } });
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get AUTO(){ return AUTO; },
      get BX(){ return BX; },
      get BXF(){ return BXF; },
      get CAZ(){ return CAZ; },
      get CC(){ return CC; },
      get CEL(){ return CEL; },
      get CIRC(){ return CIRC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMB(){ return COMB; },
      get CONV(){ return CONV; },
      get CREASE(){ return CREASE; },
      get CTX(){ return CTX; },
      get CU(){ return CU; },
      get CUB(){ return CUB; },
      get CUBE(){ return CUBE; },
      get CUC(){ return CUC; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get EDG(){ return EDG; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get EYE(){ return EYE; },
      get FC(){ return FC; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRM(){ return FRM; },
      get G(){ return G; },
      get GLASS(){ return GLASS; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get HKEY(){ return HKEY; },
      get Hat(){ return Hat; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KIND_VIEW(){ return KIND_VIEW; },
      get LT(){ return LT; },
      get LV1(){ return LV1; },
      get LVX(){ return LVX; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get ML(){ return ML; },
      get NAMEU(){ return NAMEU; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMW(){ return NUMW; },
      get ONB(){ return ONB; },
      get OVS(){ return OVS; },
      get PF(){ return PF; },
      get PI(){ return PI; },
      get PR3(){ return PR3; },
      get PT(){ return PT; },
      get PZ(){ return PZ; },
      get RAD(){ return RAD; },
      get RIGHT(){ return RIGHT; },
      get ROCK(){ return ROCK; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SIDES(){ return SIDES; },
      get SL(){ return SL; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get THING(){ return THING; },
      get TW(){ return TW; },
      get Tof(){ return Tof; },
      get U2(){ return U2; },
      get U3(){ return U3; },
      get UN(){ return UN; },
      get UNB(){ return UNB; },
      get UNF(){ return UNF; },
      get UOPT(){ return UOPT; },
      get VIEW(){ return VIEW; },
      get VNM(){ return VNM; },
      get VW(){ return VW; },
      get WAY(){ return WAY; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get add3(){ return add3; },
      get an(){ return an; },
      get an1(){ return an1; },
      get ap(){ return ap; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get blendW(){ return blendW; },
      get boardPt(){ return boardPt; },
      get bodyF(){ return bodyF; },
      get bodyQ(){ return bodyQ; },
      get bodySvg(){ return bodySvg; },
      get both1(){ return both1; },
      get boundsOf(){ return boundsOf; },
      get boxAt(){ return boxAt; },
      get boxDims(){ return boxDims; },
      get boxOf(){ return boxOf; },
      get build(){ return build; },
      get buildSteps(){ return buildSteps; },
      get building(){ return building; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cam(){ return cam; },
      get camM(){ return camM; },
      get canDims(){ return canDims; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get cirF(){ return cirF; },
      get clamp(){ return clamp; },
      get clean(){ return clean; },
      get clearOf(){ return clearOf; },
      get clipB(){ return clipB; },
      get colMax(){ return colMax; },
      get colOf(){ return colOf; },
      get colsPic(){ return colsPic; },
      get convexF(){ return convexF; },
      get crs(){ return crs; },
      get cubeList(){ return cubeList; },
      get cubeOf(){ return cubeOf; },
      get cubeSay(){ return cubeSay; },
      get cubeSc(){ return cubeSc; },
      get cubesOf(){ return cubesOf; },
      get curId(){ return curId; },
      get decQ(){ return decQ; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dimUnder(){ return dimUnder; },
      get dirArrow(){ return dirArrow; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dot3(){ return dot3; },
      get dpOf(){ return dpOf; },
      get dpWords(){ return dpWords; },
      get duo(){ return duo; },
      get ease(){ return ease; },
      get edL(){ return edL; },
      get edgesOf(){ return edgesOf; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get exAdd(){ return exAdd; },
      get exH(){ return exH; },
      get exKeys(){ return exKeys; },
      get exMul(){ return exMul; },
      get exSum(){ return exSum; },
      get exTxt(){ return exTxt; },
      get exVal(){ return exVal; },
      get eyeOf(){ return eyeOf; },
      get eyePic(){ return eyePic; },
      get f1(){ return f1; },
      get faceOf(){ return faceOf; },
      get facesNow(){ return facesNow; },
      get facesOf(){ return facesOf; },
      get farFirst(){ return farFirst; },
      get ffSvg(){ return ffSvg; },
      get fitTo(){ return fitTo; },
      get fitView(){ return fitView; },
      get foldAt(){ return foldAt; },
      get footOf(){ return footOf; },
      get frame(){ return frame; },
      get frontOf(){ return frontOf; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get givOf(){ return givOf; },
      get gpSvg(){ return gpSvg; },
      get gridOn(){ return gridOn; },
      get gridPath(){ return gridPath; },
      get group(){ return group; },
      get growForCard(){ return growForCard; },
      get half(){ return half; },
      get handTick(){ return handTick; },
      get hdl(){ return hdl; },
      get heightTo(){ return heightTo; },
      get hexF(){ return hexF; },
      get hiddenOf(){ return hiddenOf; },
      get hintKey(){ return hintKey; },
      get hitCell(){ return hitCell; },
      get hitHandle(){ return hitHandle; },
      get hitLine(){ return hitLine; },
      get hitQ(){ return hitQ; },
      get icon(){ return icon; },
      get inFace(){ return inFace; },
      get inPoly(){ return inPoly; },
      get inkOf(){ return inkOf; },
      get isInt(){ return isInt; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get lab(){ return lab; },
      get ladder(){ return ladder; },
      get lastK(){ return lastK; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lays(){ return lays; },
      get len3(){ return len3; },
      get lerp(){ return lerp; },
      get lerp3(){ return lerp3; },
      get limitsOf(){ return limitsOf; },
      get lineOn(){ return lineOn; },
      get list(){ return list; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveOf(){ return liveOf; },
      get lnS(){ return lnS; },
      get look(){ return look; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get mul3(){ return mul3; },
      get nor3(){ return nor3; },
      get norm(){ return norm; },
      get nrmOf(){ return nrmOf; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get numW(){ return numW; },
      get okQ(){ return okQ; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get optN(){ return optN; },
      get orderB(){ return orderB; },
      get outDir(){ return outDir; },
      get ovFor(){ return ovFor; },
      get paint(){ return paint; },
      get paperBox(){ return paperBox; },
      get paperSvg(){ return paperSvg; },
      get part(){ return part; },
      get pathS(){ return pathS; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get pick(){ return pick; },
      get pickLine(){ return pickLine; },
      get pl(){ return pl; },
      get plain(){ return plain; },
      get polyArea(){ return polyArea; },
      get poolS(){ return poolS; },
      get pourS(){ return pourS; },
      get prB(){ return prB; },
      get preDraw(){ return preDraw; },
      get prisDims(){ return prisDims; },
      get prj(){ return prj; },
      get ptsAll(){ return ptsAll; },
      get ptsOfB(){ return ptsOfB; },
      get puzzle(){ return puzzle; },
      get qKey(){ return qKey; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get radText(){ return radText; },
      get rainS(){ return rainS; },
      get rectF(){ return rectF; },
      get rectP3(){ return rectP3; },
      get reduceMotion(){ return reduceMotion; },
      get regF(){ return regF; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get restAt(){ return restAt; },
      get riseS(){ return riseS; },
      get rnd(){ return rnd; },
      get rnd4(){ return rnd4; },
      get rockF(){ return rockF; },
      get rowMax(){ return rowMax; },
      get rx(){ return rx; },
      get same(){ return same; },
      get sameViews(){ return sameViews; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get secAt(){ return secAt; },
      get secSame(){ return secSame; },
      get sects(){ return sects; },
      get seeN(){ return seeN; },
      get seenBox(){ return seenBox; },
      get seenCubes(){ return seenCubes; },
      get seenFaces(){ return seenFaces; },
      get seesOut(){ return seesOut; },
      get seg(){ return seg; },
      get setLive(){ return setLive; },
      get setTab(){ return setTab; },
      get setView(){ return setView; },
      get shade(){ return shade; },
      get sheetSvg(){ return sheetSvg; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get sideRa(){ return sideRa; },
      get sig7(){ return sig7; },
      get slEye(){ return slEye; },
      get slN(){ return slN; },
      get slabS(){ return slabS; },
      get sliceB(){ return sliceB; },
      get slicesOf(){ return slicesOf; },
      get slider(){ return slider; },
      get slidesOf(){ return slidesOf; },
      get spans(){ return spans; },
      get stOf(){ return stOf; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sub3(){ return sub3; },
      get sumH(){ return sumH; },
      get tankS(){ return tankS; },
      get taperF(){ return taperF; },
      get tick(){ return tick; },
      get timesN(){ return timesN; },
      get tipOf(){ return tipOf; },
      get toH(){ return toH; },
      get toT(){ return toT; },
      get toW(){ return toW; },
      get tone(){ return tone; },
      get topSpot(){ return topSpot; },
      get topo(){ return topo; },
      get tsp(){ return tsp; },
      get tubes(){ return tubes; },
      get twoAt(){ return twoAt; },
      get tx(){ return tx; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get un3(){ return un3; },
      get unit1(){ return unit1; },
      get unitW(){ return unitW; },
      get valOf(){ return valOf; },
      get viewAt(){ return viewAt; },
      get viewOpts(){ return viewOpts; },
      get viewS(){ return viewS; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wB(){ return wB; },
      get wU(){ return wU; },
      get workFit(){ return workFit; },
      get worldSvg(){ return worldSvg; },
      get wt(){ return wt; },
      get xy(){ return xy; },
      get zMax(){ return zMax; },
      get zoomAt(){ return zoomAt; },
      get zoomTo(){ return zoomTo; }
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
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQT = v => `${vsN(v)}²`;
/* ---------------- exact areas, a + bπ ---------------- */
const PIN = Math.PI;
const SF = ENG.saf, SH = SF, XE = SF;           /* a + bπ, as the tool writes it */
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
const exT = e => XE ? XE.exTxt(e) : vsN(e.a);
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷=≈]) (?=[\d(½¼¾π⅓⅔$])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m³|cm³|mm³|m²|cm²|mm²|m|cm|mm|mL|L|kL)(?![a-zA-Z²³])/g, "$1\u00a0$2");
const PIH = `<b class="piS">π</b>`;

/* =====================================================================
   THE TOOL'S OWN PICTURES, DRAWN SMALL: the tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. The engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false, picNo = 0;
/* the engine with nothing done yet: no votes, no slider moved, no face chosen */
const FRESH = { vote:null, live:null, drag:null, tw:null, fvs:() => ({}), fvT:null, fu:null, f0:null, hv:null, pick:null, looks:() => ({}), look:null, lk:null };
function freshen(S){ Object.keys(FRESH).forEach(k => { S[k] = typeof FRESH[k] === "function" ? FRESH[k]() : FRESH[k]; }); }
/* o: v: changes to the step's picture; set: the tool's settings; hide: masks; scn: see sceneFor; W, H, u: the size it is drawn at; fix: labels moved; mbox: the room the solid gets */
function ePic(mq, stepId, o){
  o = o || {};
  const E0 = SF, S = E0.S, G = E0.G, view0 = E0.VIEW;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, alt:false, ans:"dec", dp:1 }, o.set || {});
  S.q = mq; S.R = o.R || E0.derive(mq); freshen(S);
  const W = o.W || 460, H = o.H || (mq.tab === 1 ? 260 : 250), wide = o.wide !== false;
  const keepMQ = MQ, keepSC = SCN; MQ = o.hide ? Object.assign({ settled:false, mq }, o.hide) : null; SCN = o.scn || null;
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    if(o.v) E0.ST[k] = Object.assign({}, E0.ST[k], { v:Object.assign({}, E0.ST[k].v, o.v) });
    if(o.fold != null) S.fvs[E0.ST[k].id] = o.fold;
    Object.assign(G, { W, H, u:o.u || 16, wide, iw:Math.round(W * .3), ih:Math.round(H * .36), cw:150, card:true, e:1 });
    if(o.mbox !== null) G.mbox = o.mbox || (mq.tab === 1 ? { x:20, y:12, w:W - 40, h:H - 26 } : { x:64, y:26, w:W - 148, h:H - 66 }); else delete G.mbox;
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k).filter(s => s.t !== "hdl" && !(o.skip && o.skip(s)));
    if(o.fix) o.fix(sp, E0);
    out = E0.paint(sp);
  } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; SCN = keepSC; E0.setView(view0);
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  if(E0.HATCH && out.includes("url(#hatch")) out = E0.HATCH + out;
  /* a clipping shape or a pattern belongs to its own picture: two pictures on a page never share one */
  if(out.includes("url(#")){ const n = "e" + (++picNo); [...new Set([...out.matchAll(/<(?:clipPath|radialGradient|linearGradient|pattern) id="([^"]+)"/g)].map(m => m[1]))].forEach(id => { out = out.split(`id="${id}"`).join(`id="${id}${n}"`).split(`url(#${id})`).join(`url(#${id}${n})`); }); }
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
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad; vb = [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return svgOf(out, vb, o.aria || "The solid for this question", o.mw || 1.45);
}
const svgOf = (inner, vb, aria, mw, cls) => `<svg class="pcPic ePic esaf${cls ? " " + cls : ""}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" style="--mw:${Math.round(vb[2] * (mw || 1.45))}px" role="img" aria-label="${esc(aria)}">${inner}</svg>`;
/* two pictures in one, side by side: they grow and shrink together. gap: the room between them; k2: how big the second one is */
function besidePic(a, b, gap, k2, aria){
  const rd1 = s => { const m = /viewBox="([^"]+)"/.exec(s); return m ? m[1].split(" ").map(Number) : null; }, A = rd1(a), B = rd1(b); if(!A || !B) return a || b;
  const w2 = B[2] * (k2 || 1), h2 = B[3] * (k2 || 1), H = Math.max(A[3], h2), W = A[2] + (gap || 24) + w2, put = (s, V, x, w, h) => s.replace(/^<svg [^>]*>/, `<svg x="${x.toFixed(1)}" y="${((H - h) / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${V.join(" ")}">`);
  return svgOf(put(a, A, 0, A[2], A[3]) + put(b, B, A[2] + (gap || 24), w2, h2), [0, 0, Math.round(W), Math.round(H)], aria || "The solid and a drawing", 1.35);
}

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma or a narrow space for
   thousands, an ≈ or = or $ in front, a unit after and a real minus are
   all fine. An exact area in terms of π can be typed 36π, 36 pi, 9π/2,
   4.5π, 48 + 33π or 33π + 48, with × or without: any order, and terms
   that aren't collected yet are read too.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|cubes?|glasses|cups|trips?|bottles|doses|hours?|hrs?|h|min|minutes?|ML|°|degrees?|times)$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=|∠?[A-Z]{2,3}\s*=)\s*/i, "").replace(/^\$/, "").replace(/^×\s*/, "");
  if(!s) return { err:"empty" };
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
/* one exact answer as typed: { a, b (a + bπ), pi (π was typed), terms } */
function readPi(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim();
  if(!s) return { err:"empty" };
  s = s.replace(/^(?:≈|=|about|(?:S?A|V|[a-z])\s*=)\s*/i, "").replace(/pi/gi, "π").replace(/\s*(?:cm|mm|km|m)(?:²|³|\^?[23])?\s*$/i, "").replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1").replace(/[\s\u00a0\u2009\u202f]+/g, "").replace(/[*·x×]/gi, "×");
  s = s.replace(/^\((.*)\)$/, (m, t) => /[()]/.test(t) ? m : t);
  Object.keys(VULG).forEach(k => { s = s.replace(new RegExp("(\\d*)" + k, "g"), (m, w) => "(" + ((+w || 0) * VULG[k][1] + VULG[k][0]) + "/" + VULG[k][1] + ")"); });
  if(!s) return { err:"empty" };
  const T = s.match(/[+-]?[^+-]+/g); if(!T || T.join("") !== s) return { err:"num" };
  let a = 0, b = 0, pi = false;
  for(const t0 of T){
    const sg = t0[0] === "-" ? -1 : 1, t = t0.replace(/^[+-]/, ""), hp = (t.match(/π/g) || []).length; if(hp > 1) return { err:"num" };
    /* a product and a quotient of numbers, with π somewhere in it */
    let v = 1, any = false; const F = t.replace(/[()]/g, "").replace(/π/g, "×π×").split(/(×|÷|\/)/).filter(x => x !== ""); let op = "×";
    for(const f of F){ if(f === "×"){ if(op !== "÷") op = "×"; continue; } if(f === "÷" || f === "/"){ op = "÷"; continue; }
      if(f === "π"){ if(op === "÷") return { err:"num" }; any = true; continue; }
      if(!/^(\d+\.?\d*|\.\d+)$/.test(f)) return { err:"num" }; const n = parseFloat(f); if(op === "÷"){ if(!n) return { err:"num" }; v /= n; } else v *= n; op = "×"; any = true; }
    if(!any) return { err:"num" };
    if(hp){ pi = true; b += sg * v; } else a += sg * v;
  }
  return { a:r10(a), b:r10(b), pi, terms:T.length, x:a + b * Math.PI };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in every box.", pi:"Type the exact answer with π in it, like 36π or 48 + 9π. Use the π key, or type pi.",
  grid:"Click the squares to draw the view, then check.", build:"Click the mat to add some cubes, then check.", cf:"Choose for every one, then check." };
/* =====================================================================
   QUESTIONS — the figures and the areas come from the teaching tools'
   own question makers and derive, so the answer, the working and the
   model agree. An item:
   { cat, eng ("saf", or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking: a step id, or "<ans" for the one before the answer), start
   (the step it opens on), only (the only steps it has), set (the tool's
   settings for the model), show / mask (values let through or changed
   until the question is checked), tips / asks (a step's words, or what the
   board asks, said this question's way), scn (changes to the tool's picture: see
   sceneFor), after (the model waits until the question is checked), hf (the face
   to choose first: { want, ask, no:{ face: why not }, ok }),
   keepLive (steps the student works on the board), noGate (the board IS the question's picture: it is there at every level),
   q (the question), pic (a picture on the card), lines (the answer line,
   with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop || "<ans", start:o.start || null, only:o.only || null, set:o.set || null, mask:o.mask || null, show:o.show || null, scn:o.scn || null, tips:o.tips || null, live0:o.live0 || null, asks:o.asks || null, hf:o.hf || null,
    after:!!o.after, work:!!o.work, noGate:!!o.noGate, keepLive:o.keepLive || [], q:NBQ(o.q), pic:o.pic || "", lines, steps:[step], view:o.view || "", key:o.key || "", same:!!o.same, paper:o.paper || null };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp) => (l || []).filter(x => isFinite(x.x) && x.x > 0 && !sameAt(x.x, ans, dp));
/* one box: { ans, dp (null = exactly), e (an exact area, a + bπ), pk (how many πs, when a square root keeps it from being exact), pi (the exact form is asked), slips:[{ x or e, msg }], nudges, unit, pre, post } */
function fieldOf(o, i){
  const g = k => Array.isArray(o[k]) ? o[k][i] : o[k];
  const ans = Array.isArray(o.ans) ? o.ans[i] : o.ans, dp = g("dp") == null ? null : g("dp"), e = g("e") || null, pi = !!g("pi");
  const L = l => (l || []).map(x => x.e ? { x:exV(x.e), e:x.e, msg:x.msg } : x);
  return { t:pi ? "pi" : g("int") ? "int" : "num", base:i, ans:dp == null ? ans : rd(ans, dp), full:e ? exV(e) : ans, dp, tol:null, e, money:!!g("money"), pk:g("pk") || null, hint:g("hint") || null, wide:!!g("wide"),
    slips:keepOff(L(Array.isArray(o.ans) ? (o.slips || [])[i] : o.slips), ans, dp), nudges:keepOff(L(Array.isArray(o.ans) ? (o.nudges || [])[i] : o.nudges), ans, dp), int:!!g("int") };
}
function ONE(o){
  const f = fieldOf(o, 0);
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}${o.money ? `<span class="ansW dol">$</span>` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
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
/* the value of a line of working, like ½ × 6 × 3 + π × 4² */
const VUL1 = { "½":"0.5", "¼":"0.25", "¾":"0.75", "⅓":"(1/3)", "⅔":"(2/3)", "⅙":"(1/6)", "⅚":"(5/6)", "⅛":"0.125", "⅜":"0.375", "⅝":"0.625", "⅞":"0.875", "⅕":"0.2", "⅖":"0.4", "⅗":"0.6", "⅘":"0.8" };
function workVal(h){
  let t = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, "").replace(/(\d+(?:\.\d+)?)²/g, "($1*$1)").replace(/(\d+(?:\.\d+)?)³/g, "($1*$1*$1)").replace(/\)²/g, ")*1^").replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => VUL1[c]).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "(" + Math.PI + ")");
  t = t.replace(/(\([^()]*\))\*1\^/g, "($1*$1)");                    /* a bracket squared */
  if(!/^[\d.+\-*()\/]+$/.test(t)) return NaN;
  let i = 0;
  const num = () => { if(t[i] === "("){ i++; const v = sum(); i++; return v; } const m = /^\d*\.?\d+/.exec(t.slice(i)); i += m[0].length; return +m[0]; };
  const prod = () => { let v = num(); while(t[i] === "*" || t[i] === "/"){ const s = t[i++], w = num(); v = s === "*" ? v * w : v / w; } return v; };
  const sum = () => { let v = prod(); while(t[i] === "+" || t[i] === "-"){ const s = t[i++], w = prod(); v = s === "+" ? v + w : v - w; } return v; };
  return sum();
}
/* a choice: the right one first, shuffled (keep: in the order given). calc: the options are lines of working, so a wrong one
   that happens to come to the same number is no good (vals: what each comes to, when it can't be read from the words) */
function MC(o){
  if(o.calc || o.vals){ const v = o.vals || o.opts.map(workVal); if(v.slice(1).some(x => Math.abs(x - v[0]) < 1e-6)) return null; }
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcPics = !!o.pics; it.mcRow = !it.mcPics && !!o.row && longest <= 18; it.mcTwo = !it.mcPics && (!!o.two || (!!o.row && longest > 18));
  return it;
}
/* a volume, asked for in one of its forms: a plain number, a decimal, or exactly, in terms of π.
   Stage 4: decimals, as in the teaching tool; some exact answers at Spicy */
const formFor = (level, e) => !hasPi(e) ? "num" : level === "sweet" || level === "mild" ? "d1" : level === "medium" ? pick(["d1", "d1", "d2"]) : pick(["pi", "d1", "d2"]);
const FORMQ = { num:"", d1:" Give your answer to 1 decimal place.", d2:" Give your answer to 2 decimal places.", pi:` Give the exact answer, in terms of ${PIH}.` };
function AREA(o){
  const uW = o.unitW || o.unit, e = o.e, form = o.form || formFor(o.level, e), pi = form === "pi", dp = form === "d1" ? 1 : form === "d2" ? 2 : null, v = exV(e);
  const it = ONE(Object.assign({}, o, { e, pi, dp, ans:pi || dp == null ? (hasPi(e) ? v : e.a) : v, q:o.q + FORMQ[form], unit:o.unit, pre:o.pre || "Area =",
    set:Object.assign({}, o.set || {}, { ans:pi ? "pi" : "both", dp:dp || 1 }), stop:o.stop,
    why:() => NBQ(o.why() + (hasPi(e) ? pi ? (o.exact0 ? "" : ` The exact answer is ${exT(e)} ${uW}.`) : ` On the calculator, ${exT(e)} ≈ ${SH.fx(v, dp)} ${uW}.` : "")) }));
  it.form = form; return it;
}
/* a card to sort: a button for every row. labs: two words (the first is "y", the second "n"), or [key, words] for each button; what: what a row is; nudge: what to ask when some are wrong */
function SORTQ(o, rows, labs){ return itemOf(Object.assign({ noGate:true, same:true }, o), [], stepOf(o.cat, "cf", { rows:o.keep ? rows.map(([h, a]) => ({ h, a })) : shuffle(rows).map(([h, a]) => ({ h, a })), labs:(labs || ["Counts", "Leave out"]).map((l, i) => Array.isArray(l) ? l : ["yn"[i], l]), what:o.what || "surface", nudge:o.nudge || "", picks:{}, why:() => NBQ(o.why()) })); }
/* the answer is made on the board: a building made of cubes */
function BOARDQ(o, t, extra){ return itemOf(Object.assign({ work:true, same:true }, o), [], stepOf(o.cat, t, Object.assign({ why:() => NBQ(o.why()) }, extra || {}))); }
/* a drawing on squared paper, made by clicking squares: want: its squares, "x,y" with y up from the bottom; right wherever it sits.
   slips: [{ cells, msg }]: a drawing that is right for something else; ground: the bottom line is the ground */
function GRIDQ(o){ return itemOf(o, [], stepOf(o.cat, "grid", { nx:o.nx || 4, ny:o.ny || 4, want:o.want, slips:(o.slips || []).filter(z => shapeOf(z.cells) !== shapeOf(o.want)), ground:!!o.ground, cells:[], why:() => NBQ(o.why()) })); }
/* a drawing's shape, wherever it sits */
function shapeOf(L){ if(!L || !L.length) return ""; const P = L.map(s => s.split(",").map(Number)), x0 = Math.min(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])); return P.map(p => (p[0] - x0) + "," + (p[1] - y0)).sort().join(" "); }
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, stop, start, view, o) => Object.assign({ eng, mq, R, stop, start, view, same:true }, o || {});
/* a big number, with a narrow space for thousands from five digits */
const vsL = x => SH.vs(x);
/* a square root in a sentence: the root is drawn */
const radify = h => String(h).replace(/√\(([^()<]*)\)/g, (m, a) => SH.RAD(a)).replace(/√([\d.\u202F]+)/g, (m, a) => SH.RAD(a));
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* =====================================================================
   WHAT EVERY PAGE SHARES: a question of the tool's own, its model and its
   picture, and the squared-paper drawings.
   ===================================================================== */
const sSet = { s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", s6:"mix", num:"whole", giv:"r" };
/* a question of the tool's own, of a size that suits a quiz */
function sQ(tab, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const q = SF.makeQ(tab, Object.assign({}, sSet, o.set || {})); if(!q) continue;
    if(o.u) q.u = o.u; if(o.fix) o.fix(q);
    if(!SF.okQ(q).ok || (o.ok && !o.ok(q, SF.derive(q)))) continue;
    return q;
  }
  return null;
}
const n1 = x => SF.vs(x), u2S = R => R.u + "²", u3S = R => R.u + "³";
const sEarly = level => level === "sweet" || level === "mild";
const sModel = (q, R, stop, start, o) => modelOf("saf", q, R, stop, start, "Stack and Fill", o || {});
const sPic = (q, step, o) => ePic(q, step || "solid", o || {});
const IV = s => `<i class="mv">${s}</i>`;
const unitN = u => ({ cm:"centimetre", m:"metre", mm:"millimetre" })[u] || "unit";
const inU = R => `Every length is in ${unitN(R.u)}s.`;
/* ---------- drawings on squared paper ---------- */
const SQ0 = 26;
/* squares "x,y" on a grid nx by ny. o: grid (empty squares drawn), ground (a line under it), nums ({ "x,y": n }), fill, lab (words under it), side (words beside it) */
function gPic(cells, nx, ny, o){
  o = o || {}; const m = 5, c = SQ0, W = nx * c, H = ny * c, X = x => m + x * c, Y = y => m + H - y * c, has = new Set(cells); let h = "";
  if(o.grid) for(let x = 0; x < nx; x++) for(let y = 0; y < ny; y++) h += `<rect x="${X(x)}" y="${Y(y + 1)}" width="${c}" height="${c}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
  cells.forEach(s => { const [x, y] = s.split(",").map(Number); h += `<rect x="${X(x)}" y="${Y(y + 1)}" width="${c}" height="${c}" fill="${o.fill || "#c4d9fc"}" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>`; });
  if(o.nums) Object.keys(o.nums).forEach(s => { const [x, y] = s.split(",").map(Number); h += `<text x="${X(x + .5)}" y="${Y(y + .5) + 6.5}" font-size="18" text-anchor="middle" fill="#0f172a">${o.nums[s]}</text>`; });
  if(o.ground) h += `<path d="M${m - 3} ${Y(0)}H${m + W + 3}" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/>`;
  let bot = H + 2 * m, rt = W + 2 * m, lf = 0;
  if(o.lab){ h += `<text x="${m + W / 2}" y="${Y(0) + 19}" font-size="13.5" text-anchor="middle" fill="#0f766e" class="ui" font-weight="800">${o.lab}</text>`; bot += 18; const w = o.lab.length * 7.4; if(w > W + 10){ lf = -(w - W - 10) / 2; rt = W + 10 - 2 * lf; } }
  if(o.side){ h += `<text x="${m + W + 8}" y="${Y(ny / 2) + 5}" font-size="13.5" fill="#0f766e" class="ui" font-weight="800">${o.side}</text>`; rt += 6 + o.side.length * 7.4; }
  return svgOf(h, [lf, 0, Math.round(rt), Math.round(bot)], o.aria || "A drawing on squared paper", o.mw || 1.6, "gp");
}
/* what each view of a building looks like, as squares: rows of H go from front to back, columns from left to right */
const upTo = L => L.flatMap((h, x) => Array.from({ length:h }, (z, y) => x + "," + y));
const topOf = H => H.flatMap((r, i) => r.flatMap((h, c) => h ? [c + "," + i] : []));
const VWS = {
  front:H => upTo(SF.colMax(H)), right:H => upTo(SF.rowMax(H)), back:H => upTo(SF.colMax(H).slice().reverse()), left:H => upTo(SF.rowMax(H).slice().reverse()), top:H => topOf(H)
};
const VWN = { front:"from the front", right:"from the right-hand side", top:"from above", back:"from behind", left:"from the left-hand side" };
const flipX = L => { const m = Math.max(...L.map(s => +s.split(",")[0])); return L.map(s => { const [x, y] = s.split(",").map(Number); return (m - x) + "," + y; }); };
/* a building with every stack in sight (the tool's own rule) */
function inSight(H){ return !SF.cubeList(H).some(([r, c, z]) => { const n = SF.seesOut(H, r, c, z), top = z === H[r][c] - 1; return n > 0 && n < 16 || !n && top; }); }
const cubQ = H => ({ tab:1, k:"cb", H, u:"cm" });
/* the tool's makers give up to 16 cubes: fewer at Sweet */
function bld(level, ok){
  for(let t = 0; t < 400; t++){ const H = SF.building(), n = SF.sumH(H); if(level === "sweet" && n > 10 || level === "mild" && n > 13) continue; if(ok && !ok(H)) continue; return H; }
  return null;
}
const bPic = (H, o) => ePic(cubQ(H), "solid", Object.assign({ aria:"A building made of cubes, seen from a corner. Arrows show the front and the right-hand side." }, o || {}));
/* =====================================================================
   VIEWS (scope vp) — Stack and Fill, tab 1. Choose the view, draw the
   view (Medium and Spicy), a plan with the heights written on it, where
   are we looking from, count the cubes, the cubes we can't see, which
   building has these views, build it from its views (on the board), the
   most and the fewest cubes, and prisms joined together.
   ===================================================================== */
const list2 = L => andJ(L.map(String));
/* the model of a building: it walks to the views we name, and stops before the one that is asked */
const vModel = (H, stop, only, o) => { const q = cubQ(H), R = SF.derive(q); return sModel(q, R, stop, "solid", Object.assign({ only }, o || {})); };
const vWhy = (H, w) => { const f = list2(SF.colMax(H)), r = list2(SF.rowMax(H)), st = topOf(H).length;
  return { front:`From the front, each column looks as high as its highest stack: ${f}.`, right:`From the right-hand side, the front of the building is on our left. From front to back, each row looks as high as its highest stack: ${r}.`, top:`From above, every stack looks like one square, however high it is. There are ${st} stacks, and the front is at the bottom of the drawing.`,
    back:`From behind, we see the front view flipped, left to right: ${list2(SF.colMax(H).slice().reverse())}.`, left:`From the left-hand side, we see the right-hand view flipped, left to right: ${list2(SF.rowMax(H).slice().reverse())}.` }[w]; };
/* wrong drawings that come from a known mistake */
function vWrong(H, w){
  const A = VWS[w](H), out = [], add = (cells, msg) => { const s = shapeOf(cells); if(s && s !== shapeOf(A) && !out.some(z => shapeOf(z.cells) === s)) out.push({ cells, msg }); };
  if(w === "right" || w === "left") add(VWS[w === "right" ? "left" : "right"](H), "Left and right are swapped.");
  if(w === "front") add(flipX(A), "Left and right are swapped. That is what we see from behind."); if(w === "back") add(VWS.front(H), "That is the front view. From behind, left and right are swapped.");
  if(w === "top"){ add(flipX(A), "Left and right are swapped."); add(A.map(s => { const [x, y] = s.split(",").map(Number); return x + "," + (H.length - 1 - y); }), "That drawing is upside down."); }
  if(w !== "top"){ const L = w === "front" || w === "back" ? SF.colMax(H) : SF.rowMax(H), row0 = w === "front" ? H[0] : w === "right" ? H.map(r => r[r.length - 1]) : null; if(row0 && row0.filter(x => x).length > 1) add(upTo(row0), w === "front" ? "Look past the front row as well. Each column looks as high as its highest stack." : "Look past the nearest stacks as well. Each row looks as high as its highest stack."); add(VWS[w === "front" || w === "back" ? "right" : "front"](H), `That is the view ${VWN[w === "front" || w === "back" ? "right" : "front"]}.`); add(VWS.top(H), "That is the view from above."); }
  else { add(VWS.front(H), "That is the view from the front."); add(VWS.right(H), "That is the view from the right-hand side."); }
  return out;
}
/* ---------- choose the view ---------- */
function vView(level, w0){
  const w = w0 || pick(level === "sweet" ? ["front", "top"] : ["right", "top"]);
  const H = bld(level, H => vWrong(H, w).length >= 3); if(!H) return null;
  const W = vWrong(H, w), O = [{ cells:VWS[w](H), msg:null }].concat(W.slice(0, 1), shuffle(W.slice(1)).slice(0, 2)), nx = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[0] + 1))), ny = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[1] + 1)));
  const only = { front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w];
  return MC(vModel(H, "<" + w, only, { cat:"sv-view", key:"view:" + w, pics:true, q:`This building is made of cubes. Which drawing shows what we see <b>${VWN[w]}</b>?`, pic:bPic(H), opts:O.map(o => gPic(o.cells, nx, ny, { grid:true, ground:w !== "top" })), whys:O.map(o => o.msg), why:() => vWhy(H, w) }));
}
/* ---------- draw the view ---------- */
/* a view that is three squares wide */
const wide3 = w => H => (w === "right" || w === "left" ? H.length : H[0].length) === 3;
function vDraw(level, w0){
  const w = w0 || pick(level === "medium" ? ["front", "right", "top"] : ["back", "left", "right"]), H = bld(level, wide3(w)); if(!H) return null;
  const only = { front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"], back:["solid", "front", "back"], left:["solid", "front", "right"] }[w];
  return GRIDQ(vModel(H, "<" + (w === "left" ? "right" : w), only, { cat:"sv-draw", key:"draw:" + w, set:{ alt:w === "back" }, noGate:false, same:true, q:`Draw what we see <b>${VWN[w]}</b>. Click the squares to fill them in.`, pic:bPic(H), want:VWS[w](H), slips:vWrong(H, w), ground:w !== "top", nx:4, ny:4, why:() => vWhy(H, w) }));
}
/* ---------- a plan: the view from above, with the height of each stack ---------- */
const planPic = (H, o) => { const N = {}; H.forEach((r, i) => r.forEach((h, c) => { if(h) N[c + "," + i] = h; })); return gPic(topOf(H), H[0].length, H.length, Object.assign({ nums:N, fill:"#e8f1ff", lab:"front", side:"right side", aria:"A plan of a building: the view from above, with the height of each stack. " + H.map((r, i) => `Row ${i + 1} from the front: ${r.join(", ")}.`).join(" "), mw:1.9 }, o || {})); };
function vPlan(level, draw){
  const w = pick(level === "mild" ? ["front", "right"] : ["front", "right", "right"]), H = bld(level === "mild" ? "mild" : "spicy", H => vWrong(H, w).length >= 3 && wide3(w)(H)); if(!H) return null;
  const T = "This plan shows a building of cubes from above. Each number is how many cubes are in that stack.", W = vWrong(H, w), c = vModel(H, w === "front" ? "solid" : "front", w === "front" ? ["solid", "front"] : ["solid", "front", "right"], { cat:"sv-plan", key:"plan:" + w, pic:planPic(H), same:false, why:() => vWhy(H, w) });
  if(draw) return GRIDQ(Object.assign(c, { q:`${T} Draw what we see <b>${VWN[w]}</b>. Click the squares to fill them in.`, want:VWS[w](H), slips:W, ground:true }));
  const O = [{ cells:VWS[w](H), msg:null }].concat(W.slice(0, 1), shuffle(W.slice(1)).slice(0, 2)), nx = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[0] + 1))), ny = Math.max(...O.flatMap(o => o.cells.map(s => +s.split(",")[1] + 1)));
  return MC(Object.assign(c, { pics:true, q:`${T} Which drawing shows what we see <b>${VWN[w]}</b>?`, opts:O.map(o => gPic(o.cells, nx, ny, { grid:true, ground:true })), whys:O.map(o => o.msg) }));
}
/* ---------- where are we looking from? ---------- */
function vFrom(level){
  const ws = ["front", "right", "top", "left"], H = bld(level, H => new Set(ws.map(w => shapeOf(VWS[w](H)))).size === 4); if(!H) return null;
  const w = pick(["front", "right", "top", "left"]), N = { front:"The front", right:"The right-hand side", top:"Above", left:"The left-hand side" }, A = VWS[w](H), G = gPic(A, Math.max(...A.map(s => +s.split(",")[0])) + 1, Math.max(...A.map(s => +s.split(",")[1])) + 1, { grid:true, ground:false });
  return MC(vModel(H, "solid", { front:["solid", "front"], right:["solid", "front", "right"], left:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w], { cat:"sv-from", key:"from", after:true, same:false, row:true, keep:true, right:ws.indexOf(w), q:"The drawing shows one view of this building. Where are we looking from?", pic:besidePic(bPic(H), G, 30, 1.15, "A building made of cubes, and a drawing of one of its views"),
    opts:ws.map(x => N[x]), whys:ws.map(x => x === w ? null : x === "left" && w === "right" || x === "right" && w === "left" ? "Check which end of the drawing is the front of the building." : vWhy(H, x)), why:() => vWhy(H, w) }));
}
/* ---------- how many cubes? ---------- */
function vCount(level, k0){
  const k = k0 || pick(level === "sweet" ? ["n"] : ["n", "n", "h"]), H = bld(level); if(!H) return null; const q = cubQ(H), R = SF.derive(q), rows = H.slice().reverse().map(r => r.filter(x => x).join(" + ")).filter(x => x).join(" + ");
  const o = vModel(H, level === "sweet" ? "hid" : "top", ["solid", "top", "hid", "ans"], { cat:"sv-count", key:"count:" + k, int:true, dp:null, pic:bPic(H), tips:{ hid:(done, s) => done ? s : "Some of the cubes are hidden under the others. The building turns to glass, and the hidden cubes are orange." } }), hw = `${R.hid.length === 1 ? "1 cube is" : `${R.hid.length} cubes are`} hidden`;
  if(k === "h") return ONE(Object.assign(o, { unit:"", pre:"We can’t see", post:"cubes", ans:R.hid.length, stop:"top", hint:"Type a whole number.", q:`There are ${R.n} cubes in this building. How many of them <b>can’t</b> we see from here?`, slips:[{ x:R.see, msg:"That is how many cubes we can see." }, { x:R.n - R.st, msg:"We can see some of the cubes under the top ones." }], why:() => `From here we can see ${R.see} cubes: ${R.n} ${MINUS} ${R.see} = ${R.hid.length}.` }));
  const vol = level !== "sweet" && Math.random() < .5;
  return ONE(Object.assign(o, { unit:vol ? "cm³" : "", post:vol ? "cm³" : "cubes", pre:vol ? "Volume =" : "There are", ans:R.n, hint:"Type a whole number.", q:vol ? "Every cube in this building is 1 cm long. What is the volume of the building? Remember the cubes that are hidden." : "How many cubes are in this building? Remember the ones that are hidden under the others.",
    slips:[{ x:R.see, msg:"That is how many cubes we can see. Some are hidden under the others." }, { x:R.st, msg:"That is how many stacks there are. Add their heights." }, { x:SF.colMax(H).reduce((a, b) => a + b, 0), msg:"That is how many squares we see from the front. There are more rows behind." }], why:() => `Add the heights of the stacks: ${rows} = ${R.n}. ${hw} from here.` }));
}
/* ---------- which building has these views? ---------- */
const threePic = (H, o) => ePic({ tab:1, k:"bv", H, u:"cm" }, "solid", Object.assign({ H:230, W:400, aria:`Three views of a building. Front: ${SF.colMax(H).join(", ")} high. Right side, from front to back: ${SF.rowMax(H).join(", ")} high. Top: ${topOf(H).length} squares.` }, o || {}));
function vSolid(level){
  const H = bld(level, H => H.length === 3 && H[0].length === 3) || bld(level); if(!H) return null;
  const X = H[0].length, Y = H.length, alt = [], sig = A => ["front", "right", "top"].map(w => VWS[w](A).join("/")).join("|"), seen = new Set([sig(H)]);
  const add = A => { if(!A || alt.length >= 3 || seen.has(sig(A)) || !inSight(A)) return; seen.add(sig(A)); alt.push(A); };
  add(H.map(r => r.slice().reverse()));                                             /* left and right swapped */
  for(let t = 0; t < 60 && alt.length < 3; t++){ const A = H.map(r => r.slice()), i = rnd(0, Y - 1), c = rnd(0, X - 1), d = pick([-1, 1]); if(A[i][c] + d < 0 || A[i][c] + d > 3) continue; A[i][c] += d; if(A.some(r => !r.some(x => x)) || A[0].some((x, j) => !A.some(r => r[j]))) continue; add(A); }
  if(alt.length < 3) return null;
  const O = [H].concat(alt), why = A => { const n = ["front", "right", "top"].filter(w => VWS[w](A).join() !== VWS[w](H).join()); return `Its view ${VWN[n[0]]} is different.`; };
  return MC(sModel(cubQ(H), SF.derive(cubQ(H)), "solid", "solid", { cat:"sv-match", key:"match", after:true, pics:true, only:["solid", "front", "right", "top"], q:"These are the three views of a building of cubes. Which building is it?", pic:threePic(H), opts:O.map(A => bPic(A, { W:340, H:220, u:13 })), whys:O.map((A, i) => i ? why(A) : null), why:() => `The front is ${list2(SF.colMax(H))} high, the right-hand side is ${list2(SF.rowMax(H))} high from front to back, and there are ${topOf(H).length} stacks.` }));
}
/* ---------- build it from its views (on the board) ---------- */
function vBuild(level){
  let H = null; for(let t = 0; t < 40 && !H; t++){ const A = SF.puzzle(); if(level === "medium" ? SF.sumH(A) <= 12 : SF.sumH(A) >= 9) H = A; } if(!H) return null;
  const q = { tab:1, k:"bv", H, u:"cm" }, R = SF.derive(q), nm = { ckfront:"Front", ckright:"Right side", cktop:"Top", okb:"" };
  return BOARDQ(sModel(q, R, "build", "build", { cat:"sv-build", key:"build", noGate:true, keepLive:["build"], set:{ pred:true }, mask:nm, only:["solid", "foot", "build", "lim", "most", "few", "ans"], view:"Build it here", tips:{ build:(done, s) => done ? s : "The first layer is there already, from the top view. Click a square on the mat, or on the top view, to add a cube to that stack. Take away removes one." },
    q:"Build a solid that has these three views. Click the mat to add cubes, then check. There is more than one answer.", why:() => `No stack can be higher than its column in the front view, or its row in the right-hand view. Building every stack up to that limit always works: ${R.nm} cubes. The fewest is ${R.nf}.` }), "build", { H });
}
/* ---------- the most and the fewest cubes ---------- */
function vLim(level, k0){
  const k = k0 || pick(["most", "few"]), H = SF.puzzle(), q = { tab:1, k:"bv", H, u:"cm" }, R = SF.derive(q), P = L => L.slice().reverse().map(r => r.filter(x => x).join(" + ")).filter(x => x).join(" + ");
  return ONE(sModel(q, R, "foot", "solid", { cat:"sv-limit", key:"lim:" + k, int:true, dp:null, unit:"", pre:k === "most" ? "Most =" : "Fewest =", post:"cubes", ans:k === "most" ? R.nm : R.nf, hint:"Type a whole number.", only:["solid", "foot", "lim", "most", "few"], pic:threePic(H), q:`These are the three views of a building of cubes. What is the <b>${k === "most" ? "greatest" : "smallest"}</b> number of cubes it could have?`,
    slips:[{ x:R.nm, msg:"That is the greatest number. Take away every cube that the views don’t need." }, { x:R.nf, msg:"That is the smallest number. Stacks can be higher, up to the lower of their column and their row." }, { x:R.st, msg:"That is only the first layer." }, { x:SF.colMax(H).reduce((a, b) => a + b, 0), msg:"That is how many squares are in the front view." }],
    why:() => k === "most" ? `Each stack can be as high as the lower of its column in the front view and its row in the right-hand view: ${P(R.most)} = ${R.nm}.` : `Every square of the top view needs a cube, and each column and each row needs one stack that reaches its full height: ${P(R.few)} = ${R.nf}.` }));
}
/* ---------- prisms joined together ---------- */
const ASYM = { top:["podium", "ramp", "tower", "ell"], right:["steps", "ell"] };
/* the views of a solid at one scale, in frames of the same size */
function solidOpts(P, L){
  const B = L.map(o => SF.paperBox(P, SF.EYE[o.eye])), mw = Math.max(...B.map(b => b.w)), mh = Math.max(...B.map(b => b.h)), s = Math.min(150 / mw, 104 / mh), W = Math.round(mw * s) + 12, Hh = Math.round(mh * s) + 12;
  return L.map((o, i) => { const w = B[i].w * s, h = B[i].h * s, x = (W - w) / 2, y = (Hh + h) / 2, g = SF.paperSvg(P, SF.EYE[o.eye], x, y, s); return svgOf(o.flip ? `<g transform="translate(${W} 0) scale(-1 1)">${g}</g>` : g, [0, 0, W, Hh], "A drawing of the solid", 1.3, "gp"); });
}
function vComb(level){
  for(let t = 0; t < 30; t++){
    const q = sQ(1, { set:{ s1:"ps" } }); if(!q) return null; const R = SF.derive(q), w = pick(["top", "right", "front"]), L = [{ eye:w, msg:null }];
    if((ASYM[w] || []).includes(q.c)) L.push({ eye:w, flip:true, msg:w === "top" ? "Left and right are swapped." : "Left and right are swapped. From the right-hand side, the front of the solid is on our left." });
    ["front", "right", "top"].forEach(e => { if(e !== w && !(q.c === "steps" && L.length > 3)) L.push({ eye:e, msg:`That is the view ${VWN[e]}.` }); });
    if(q.c === "house" && w === "right" || q.c === "steps" && w === "top" || L.length < 3) continue;                /* two of its views look too much alike */
    const say = R.C.say[w];
    return MC(sModel(q, R, "<" + w, "solid", { cat:"sv-comb", key:"comb:" + q.c + w, pics:true, only:{ front:["solid", "front"], right:["solid", "front", "right"], top:["solid", "front", "right", "top"] }[w], q:`This solid is ${R.C.nm}. Which drawing shows what we see <b>${VWN[w]}</b>?`, pic:sPic(q, "solid", { aria:`The solid: ${R.C.nm}` }), opts:solidOpts(R.P, L), whys:L.map(o => o.msg), why:() => `${cap(VWN[w])} we see ${say}.` }));
  }
  return null;
}
/* =====================================================================
   PRISMS (scope vp) — Stack and Fill, tab 2. Layers of cubes, which
   solids slice evenly, the area of the cross-section given, boxes, other
   prisms, which working, spot the mistake, and doubled lengths.
   At Sweet and Mild the student clicks the cross-section first.
   ===================================================================== */
/* the face comes first */
const faceAsk = { face:() => "Click the cross-section", next:() => MQ && MQ.preOK ? `<span class="cG">✓ The cross-section</span>` : "Not that face. Choose again." };
const SHN = q => SF.PF[q.c].sh;
const sideNo = q => `That side is a rectangle. If we sliced the prism that way, the slices would not all be the same ${q.c === "ell" ? "shape" : "size"}.`;
function pFace(q, ask){ const no = {}; for(let i = 0; i < 12; i++) no["s" + i] = q.c === "para" ? "That side is a rectangle. The slices that are all the same parallelogram start at the front." : sideNo(q);
  return { asks:faceAsk, hf:{ want:"cap", ask:ask || "Click the face that is the same all the way through the prism.", ok:`That is the cross-section: ${an2(SHN(q))}. Every slice is the same as it.`, no }, keepLive:["faceq"], start:"faceq" }; }
const an2 = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;
const pLen = q => q.fr === "front" ? "long" : "long";
/* ---------- the working, in words ---------- */
const pWork = (q, R) => `The cross-section is ${an2(SHN(q))}: ${R.aT} = ${n1(R.A)} ${u2S(R)}. Volume: ${n1(R.A)} × ${n1(q.L)} = ${n1(R.V)} ${u3S(R)}.`;
/* wrong volumes that come from a known mistake */
function pSlips(q, R){
  const p = q.p, L = q.L, out = [], add = (x, msg) => { if(x > 0 && isFinite(x)) out.push({ x, msg }); };
  if(q.c === "tri"){ add(p.b * p.h * L, "A triangle is half of a rectangle, so take ½ of the base × height."); add(p.b * p.h * L / 3, "A prism isn’t a pyramid: there is no third."); add(R.V / 2, "The triangle is halved only once."); }
  if(q.c === "trap"){ add((p.a + p.b) * p.h * L, "Don’t forget the ½ in the area of a trapezium."); add(p.a * p.h * L, `That is a rectangle ${n1(p.a)} ${R.u} long. The top side is shorter.`); add(p.b * p.h * L, `That is a rectangle ${n1(p.b)} ${R.u} long. The bottom side is longer.`); add(p.a * p.b * p.h * L, "Add the two parallel sides. Don’t multiply them."); }
  if(q.c === "para"){ add(p.b * p.s * L, `${n1(p.s)} ${R.u} is the sloping side. Use the perpendicular height, ${n1(p.h)} ${R.u}.`); add(p.b * p.h * L / 2, "A parallelogram isn’t halved: base × perpendicular height."); }
  if(q.c === "ell"){ add(p.w * p.h * L, "That is the whole rectangle around the L. A corner is missing."); add((p.a * p.h + p.w * p.b) * L, "The two rectangles overlap, so one part is counted twice."); add((p.w - p.a) * (p.h - p.b) * L, "That is the corner that is missing."); add((p.a * p.h + (p.w - p.a) * p.b) * L * 2, "Each part is counted once."); add((p.a * p.h + (p.w - p.a) * p.h) * L, "That is the whole rectangle around the L."); }
  add(R.A, "That is only the area of the cross-section. Multiply by the length as well."); add(R.A + L, "Multiply the area by the length. Don’t add it."); return out;
}
/* ---------- a box of cubes, one layer at a time ---------- */
function pLayer(level){
  const q = sQ(2, { set:{ s2:"bx" }, u:"cm", ok:x => x.w * x.d * x.h <= 72 }); if(!q) return null; const R = SF.derive(q), A = R.A, V = R.V, o = sModel(q, R, "<ans", "solid", { cat:"sp-layer", key:"layer", dp:null, pic:sPic(q, "solid", { aria:"A box made of cubes" }) });
  return MULTI(Object.assign(o, { ans:[A, V], int:[true, true], labs:["Cubes in one layer =", "Cubes in the box ="], units:["", ""], q:`This box is made of cubes that are 1 cm long. How many cubes are in the bottom layer? How many are in the whole box?`,
    slips:[[{ x:q.w * q.h, msg:"That is the front of the box. A layer is flat, like a floor." }, { x:q.w + q.d, msg:"A layer has rows. Multiply the cubes in a row by the number of rows." }, { x:V, msg:"That is the whole box. One layer is only 1 cube high." }],
      [{ x:q.w * q.d + q.w * q.h + q.d * q.h, msg:"Those are the squares we can see on the faces. Most of the cubes are inside." }, { x:A + q.h, msg:"Each layer has the same number of cubes, so multiply by the number of layers." }, { x:2 * (q.w * q.d + q.w * q.h + q.d * q.h), msg:"That is the surface area: the squares on the outside." }]],
    why:() => `The bottom layer has ${q.d} rows of ${q.w} cubes: ${q.w} × ${q.d} = ${A}. There are ${q.h} layers: ${A} × ${q.h} = ${V}.` }));
}
/* ---------- which solids slice evenly? ---------- */
const SLW = { pyr:"The slices of a pyramid are squares that get smaller towards the top.", cone:"The slices of a cone are circles that get smaller towards the top.", tub:"This tub is wider at the top, so its slices get bigger on the way up." };
const slPic = c => ePic({ tab:2, k:"sl", c, u:"cm" }, "solid", { W:300, H:220, u:12, mbox:{ x:20, y:14, w:260, h:190 }, aria:SF.SL[c].nm });
function pSlice(level){
  const yes = shuffle(["tri", "hex", "cyl", "wedge"]), no = shuffle(["pyr", "cone", "tub"]), odd = level !== "sweet", O = odd ? [no[0]].concat(yes.slice(0, 3)) : [yes[0]].concat(no), a = O[0], q = { tab:2, k:"sl", c:a, u:"cm" }, R = SF.derive(q);
  return MC(sModel(q, R, "solid", "solid", { cat:"sp-slice", key:"slice", after:true, pics:true, same:false, only:["solid", "slice", "lay"], q:odd ? "Which solid does <b>not</b> have a uniform cross-section? That means: however we cut it, the slices are not all the same." : "Which solid can be cut into slices that are <b>all exactly the same</b>?", opts:O.map(slPic),
    whys:O.map((c, i) => !i ? null : odd ? `${cap(SF.SL[c].nm)} can be cut into slices that are all the same ${SF.SL[c].face}.` : SLW[c]), why:() => odd ? `${SLW[a]} The other three can be sliced so that every slice is the same.` : `${cap(SF.SL[a].nm)} can be cut into slices that are all the same ${SF.SL[a].face}. The slices of the others change size.` }));
}
/* ---------- the area of the cross-section is given ---------- */
function pBase(level, c0){
  const q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.L <= 10 && SF.isInt(R.A) && x.c !== "para" && (!c0 || x.c === c0) }); if(!q) return null; const R = SF.derive(q), u = R.u, A = R.A, V = R.V;
  return ONE(sModel(q, R, "slice", "solid", Object.assign({ cat:"sp-base", key:"base:" + q.c, unit:u3S(R), pre:"Volume =", ans:V, dp:null, scn:{ skip:["Lf*", "Lx*", "Lr*"] }, only:["solid", "slice", "ans"], tips:{ slice:(done, s) => done ? s : `Every slice is the same ${SHN(q)}, and each one is 1 ${u} thick. What is the volume of one slice? How many slices are there?` }, q:`This ${SF.PF[q.c].nm} is ${n1(q.L)} ${u} long. Its cross-section has an area of ${n1(A)} ${u}². Find its volume.`, pic:sPic(q, "solid", { scn:{ skip:["Lf*", "Lx*", "Lr*"] } }),
    slips:[{ x:A + q.L, msg:"Multiply the area by the length. Don’t add it." }, { x:A * q.L / 2, msg:"The area is already found, so there is nothing to halve." }, { x:A, msg:"That is only one slice, 1 " + u + " thick." }, { x:A * A * q.L, msg:"The area is used only once." }], why:() => `One slice, 1 ${u} thick, has a volume of ${n1(A)} ${u}³. There are ${n1(q.L)} slices: ${n1(A)} × ${n1(q.L)} = ${n1(V)} ${u}³.` }, sEarly(level) ? pFace(q) : {})));
}
/* ---------- boxes ---------- */
function pBox(level){
  let q = null; for(let t = 0; t < 60 && !q; t++){ const u = pick(["cm", "cm", "m", "mm"]), x = level === "sweet" ? { w:rnd(4, 9), d:rnd(2, 5), h:rnd(2, 6) } : { w:rnd(7, 12), d:rnd(3, 8), h:rnd(3, 9) }; Object.assign(x, { tab:2, k:"bx", u }); if(SF.okQ(x).ok && new Set([x.w, x.d, x.h]).size === 3) q = x; } if(!q) return null;
  const R = SF.derive(q), { w, d, h } = q, V = R.V;
  return ONE(sModel(q, R, "<ans", "solid", { cat:"sp-box", key:"box", unit:u3S(R), pre:"Volume =", ans:V, dp:null, q:"Find the volume of this rectangular prism.", pic:sPic(q, "solid", { scn:{ plain:true } }), same:false,
    slips:[{ x:w * d, msg:"That is only the area of the base. Multiply by the height as well." }, { x:w * h, msg:"That is only the area of the front. Multiply by the third length as well." }, { x:d * h, msg:"That is only the area of one side. Multiply by the third length as well." }, { x:w + d + h, msg:"Multiply the three lengths. Don’t add them." }, { x:2 * (w * d + w * h + d * h), msg:"That is the surface area. The volume is length × width × height." }, { x:V / 2, msg:"There is nothing to halve in a rectangular prism." }],
    why:() => `One layer has a volume of ${w} × ${d} = ${n1(R.A)}, and there are ${h} layers: ${n1(R.A)} × ${h} = ${n1(V)} ${u3S(R)}.` }));
}
/* ---------- other prisms ---------- */
function pPrism(level, c0, o){
  o = o || {}; const c = c0 || pick(level === "sweet" ? ["tri"] : level === "mild" ? ["tri", "trap", "ell"] : ["tri", "trap", "para", "ell"]), big = level === "medium" || level === "spicy";
  const q = sQ(2, { set:{ s2:"pr", num:big ? "dec" : "whole" }, ok:(x, R) => x.c === c && (big || SF.isInt(R.A)) && (level !== "spicy" || !SF.isInt(R.A) || x.c === "ell" || x.c === "para") }); if(!q) return null;
  const R = SF.derive(q), u = R.u, base = { cat:"sp-prism", key:"prism:" + q.c, pic:sPic(q, "solid"), dp:null, why:() => pWork(q, R) }, S = pSlips(q, R);
  if(sEarly(level)) return MULTI(sModel(q, R, "<ans", "solid", Object.assign(base, pFace(q), { ans:[R.A, R.V], labs:["Area of the cross-section =", "Volume ="], units:[u2S(R), u3S(R)], q:`Find the area of the cross-section, then the <b>volume</b> of this ${SF.PF[q.c].nm}.`, slips:[S.filter(z => !/cross-section|length/.test(z.msg)).map(z => ({ x:z.x / q.L, msg:z.msg })), S] })));
  return ONE(sModel(q, R, "<ans", "solid", Object.assign(base, { unit:u3S(R), pre:"Volume =", ans:R.V, q:`Find the volume of this ${SF.PF[q.c].nm}.`, slips:S })));
}
/* ---------- which working? ---------- */
function pWhich(level, c0){
  const c = c0 || pick(level === "mild" ? ["tri", "ell", "trap"] : ["trap", "para", "ell", "tri"]), q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.c === c && SF.isInt(R.A) }); if(!q) return null;
  const R = SF.derive(q), p = q.p, L = n1(q.L), v = n1, O = {
    tri:() => [[`½ × ${v(p.b)} × ${v(p.h)} × ${L}`, null], [`${v(p.b)} × ${v(p.h)} × ${L}`, "A triangle is half of a rectangle."], [`½ × ${v(p.b)} × ${v(p.h)} + ${L}`, "Multiply the area by the length. Don’t add it."], [`½ × (${v(p.b)} + ${v(p.h)}) × ${L}`, "The area of a triangle is ½ × base × height."]],
    trap:() => [[`½ × (${v(p.a)} + ${v(p.b)}) × ${v(p.h)} × ${L}`, null], [`(${v(p.a)} + ${v(p.b)}) × ${v(p.h)} × ${L}`, "The ½ is missing from the area of the trapezium."], [`½ × ${v(p.a)} × ${v(p.b)} × ${v(p.h)} × ${L}`, "Add the parallel sides. Don’t multiply them."], [`${v(p.a)} × ${v(p.h)} × ${L}`, "The two parallel sides aren’t the same length."]],
    para:() => [[`${v(p.b)} × ${v(p.h)} × ${L}`, null], [`${v(p.b)} × ${v(p.s)} × ${L}`, `${v(p.s)} ${R.u} is the sloping side, not the perpendicular height.`], [`½ × ${v(p.b)} × ${v(p.h)} × ${L}`, "A parallelogram isn’t halved."], [`${v(p.b)} × ${v(p.h)} × ${v(p.s)} × ${L}`, "The sloping side isn’t needed."]],
    ell:() => [[`(${v(p.a)} × ${v(p.h)} + ${v(p.w - p.a)} × ${v(p.b)}) × ${L}`, null], [`${v(p.w)} × ${v(p.h)} × ${L}`, "That fills in the missing corner."], [`(${v(p.a)} × ${v(p.h)} + ${v(p.w)} × ${v(p.b)}) × ${L}`, "The two rectangles overlap, so one part is counted twice."], [`(${v(p.a)} + ${v(p.h)} + ${v(p.w)} + ${v(p.b)}) × ${L}`, "Those are only some of the sides, added. Find the area of the L-shape."]]
  }[c]();
  return MC(sModel(q, R, "face", "solid", { cat:"sp-which", key:"which:" + c, calc:true, two:true, q:`Which working gives the volume of this ${SF.PF[c].nm}?`, pic:sPic(q, "solid"), opts:O.map(x => x[0]), whys:O.map(x => x[1]), why:() => pWork(q, R) }));
}
/* ---------- spot the mistake ---------- */
function pMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(level === "sweet" ? ["see", "half"] : level === "mild" ? ["see", "half", "area"] : level === "medium" ? ["slope", "half", "over"] : ["over", "slope", "trap"]);
  if(k === "see"){ const q = sQ(2, { set:{ s2:"bx" }, u:"cm", ok:x => x.w * x.d * x.h <= 90 }); if(!q) return null; const R = SF.derive(q), n = q.w * q.d + q.w * q.h + q.d * q.h;
    return MC(sModel(q, R, "layer", "solid", { cat:"sp-mis", key:"m:see", two:true, q:`${who} says that there are ${n} cubes in this box. What went wrong?`, pic:sPic(q, "solid"), opts:[`${who} counted the squares on the three faces we can see`, "Nothing: that is right", `${who} counted only the bottom layer`, `${who} added the three lengths`], why:() => `${q.w * q.d} + ${q.w * q.h} + ${q.d * q.h} = ${n} counts the squares on the faces. Count one layer and multiply: ${q.w} × ${q.d} × ${q.h} = ${R.V} cubes.` })); }
  const c = { half:"tri", area:"tri", slope:"para", over:"ell", trap:"trap" }[k], q = sQ(2, { set:{ s2:"pr" }, ok:(x, R) => x.c === c && SF.isInt(R.A) }); if(!q) return null; const R = SF.derive(q), p = q.p, L = n1(q.L), v = n1, u3 = u3S(R);
  const W = { half:[`${v(p.b)} × ${v(p.h)} × ${L} = ${v(p.b * p.h * q.L)}`, "The area of the triangle needs a ½", ["Nothing: that is right", "The lengths should be added", "It should be multiplied by ⅓"]],
    area:[`½ × ${v(p.b)} × ${v(p.h)} = ${v(R.A)}`, `That is only the area of the triangle: multiply by ${L}`, ["Nothing: that is right", "The ½ should not be there", `It should be ½ × ${v(p.b)} × ${v(p.h)} + ${L}`]],
    slope:[`${v(p.b)} × ${v(p.s)} × ${L} = ${v(p.b * p.s * q.L)}`, `${v(p.s)} ${R.u} is the sloping side: use ${v(p.h)} ${R.u}`, ["Nothing: that is right", "The area of a parallelogram needs a ½", "The lengths should be added"]],
    over:[`(${v(p.a)} × ${v(p.h)} + ${v(p.w)} × ${v(p.b)}) × ${L} = ${v((p.a * p.h + p.w * p.b) * q.L)}`, "One part of the L-shape is counted twice", ["Nothing: that is right", "A corner that isn’t there is counted", "The two areas should be multiplied"]],
    trap:[`${v(p.a)} × ${v(p.h)} × ${L} = ${v(p.a * p.h * q.L)}`, `That uses only the longer parallel side: use half of ${v(p.a)} + ${v(p.b)}`, ["Nothing: that is right", "The height should be the sloping side", `It should be ${v(p.a)} × ${v(p.b)} × ${L}`]] }[k];
  return MC(sModel(q, R, "face", "solid", { cat:"sp-mis", key:"m:" + k, two:true, q:`For the volume of this ${SF.PF[c].nm}, ${who} writes ${W[0]} ${u3}. What went wrong?`, pic:sPic(q, "solid"), opts:[W[1]].concat(W[2]), why:() => pWork(q, R) }));
}
/* ---------- doubled lengths ---------- */
function pDbl(level){
  const V0 = 4 * rnd(4, 25), T = { L:["The length of a prism is doubled, and its cross-section stays the same.", 2, [[4, "Only one length is doubled."], [8, "Only one length is doubled."]], "There are twice as many slices, so it is 2 times as big."],
    h3:["The height of a rectangular prism is made 3 times as big. Its length and its width stay the same.", 3, [[9, "Only one length changes."], [27, "Only one length changes."], [6, "Only one length changes."]], "There are 3 times as many layers, so it is 3 times as big."],
    two:["The length and the width of a rectangular prism are both doubled. Its height stays the same.", 4, [[2, "Two lengths are doubled."], [8, "The height stays the same."]], "The base is 2 × 2 = 4 times as big, and there are just as many layers."],
    all:["Every length of a rectangular prism is doubled.", 8, [[2, "All three lengths are doubled."], [4, "That is for an area. A volume has three lengths in it."], [6, "2 × 2 × 2 is 8, not 6."]], "All three lengths are doubled: 2 × 2 × 2 = 8 times as big."],
    half:["The length of a rectangular prism is doubled, and its width is halved. Its height stays the same.", 1, [[2, "The width changes as well."], [4, "One length is doubled and the other one is halved."], [.5, "The length changes as well."]], "Twice as long and half as wide: 2 × ½ = 1, so the volume doesn’t change."],
    all3:["Every length of a rectangular prism is made 3 times as long.", 27, [[3, "All three lengths change."], [9, "That is for an area. A volume has three lengths in it."]], "All three lengths change: 3 × 3 × 3 = 27 times as big."] };
  const k = pick(level === "medium" ? ["L", "h3", "two", "all"] : ["all", "half", "all3", "two"]), [t, m, sl, w] = T[k];
  return ONE({ cat:"sp-dbl", key:"dbl:" + k, unit:"cm³", pre:"Volume =", ans:V0 * m, dp:null, q:`${t} Its volume was ${V0} cm³. What is it now?`, slips:sl.map(([x, msg]) => ({ x:V0 * x, msg })).concat(m === 1 ? [] : [{ x:V0, msg:"A length has changed, so the volume changes." }]), why:() => `${w} ${n1(m)} × ${V0} = ${n1(V0 * m)} cm³.` });
}
/* =====================================================================
   CYLINDERS (scope cc) — Stack and Fill, tab 3. How many boxes fill the
   cylinder, the area of the circle given, the volume from the radius or
   the diameter, two cylinders, one sheet of paper rolled two ways,
   doubled lengths, which working, and spot the mistake.
   ===================================================================== */
const cEARLY = "Very close: did you round before the end? Keep the whole number in the calculator, and round only the answer.";
const pi2 = x => x * PIN;
/* a cylinder of the tool's own */
const cQ = (level, giv, o) => sQ(3, Object.assign({ set:{ s3:"cy", giv:giv || "r", num:sEarly(level) ? "whole" : "mix" }, ok:x => x.h <= 14 && x.r >= 2 }, o || {}));
const cPic = (q, o) => sPic(q, "solid", Object.assign({ aria:"A cylinder" }, o || {}));
const cWork = (q, R, dp) => `${q.giv === "d" ? `The radius is ${n1(2 * q.r)} ÷ 2 = ${n1(q.r)} ${R.u}. ` : ""}Circle: π × ${n1(q.r)}². Volume: π × ${n1(q.r)}² × ${n1(q.h)}`;
function cSlips(q, R){
  const r = q.r, h = q.h, out = [], add = (b, msg) => out.push({ x:b * PIN, e:EXq(0, b), msg });
  add(4 * r * r * h, `${n1(2 * r)} ${R.u} is the diameter. Use the radius, ${n1(r)} ${R.u}.`); add(2 * r * h, r === 2 ? "Square the radius. The area of a circle is π × r²." : `${n1(r)}² means ${n1(r)} × ${n1(r)}, not ${n1(r)} × 2.`); add(r * h, "Square the radius: the area of a circle is π × r²."); add(r * r * h / 3, "A cylinder isn’t a cone: there is no third."); add(r * r * h / 2, "There is nothing to halve: the volume is π × r² × h."); add(r * r, "That is only the area of the circle. Multiply by the height as well."); add(r * r + h, "Multiply by the height. Don’t add it."); add(r * h * h, "Square the radius, not the height.");
  out.push({ x:r * r * h, msg:"Don’t forget the π." }); return out;
}
/* ---------- how many boxes fill it? ---------- */
function cFill(level, k0){
  const q = cQ("sweet", "r", { u:"cm" }); if(!q) return null; const R = SF.derive(q), k = k0 || pick(level === "sweet" ? ["how", "ml"] : ["ml", "num"]), T = "Each box is as long and as wide as the radius of the cylinder, and just as high.", pic = sPic(q, "fill", { v:{ T:0 }, scn:k === "how" ? null : { skip:["Pr*", "Pd*", "Crt*", "Ch*"] }, W:520, H:250, u:14, mbox:{ x:26, y:30, w:410, h:176 }, aria:"Four boxes, each as long and as wide as the radius of the cylinder, and the cylinder" });
  const o = sModel(q, R, "solid", "solid", { cat:"sc-fill", key:"fill:" + k, after:true, only:["solid", "fill", "over"], scn:k === "how" ? null : { skip:["Pr*", "Pd*", "Crt*", "Ch*", "D*"] }, pic, row:true, keep:true, dp:null });
  if(k === "how") return MC(Object.assign(o, { q:`${T} How many boxes of water fill the cylinder?`, opts:["exactly 2", "a little more than 3", "exactly 4", "a little more than 6"], right:1, whys:["Two boxes don’t even cover half of the circle’s width both ways. It takes more.", null, "Four boxes make a square around the circle. The corners stick out, so four is too many.", "Even four boxes are too many: their corners stick out."], why:() => "It takes 3.14… boxes, and that number is π." }));
  const b = pick([100, 200, 50, 500, 1000]), v = Math.round(b * PIN);
  if(k === "ml") return MC(Object.assign(o, { q:`${T} Each one holds ${n1(b)} mL of water. About how much does the cylinder hold?`, opts:[`${n1(2 * b)} mL`, `${n1(v)} mL`, `${n1(4 * b)} mL`, `${n1(2 * v)} mL`], right:1, whys:["Two boxes aren’t enough.", null, "Four boxes make a square around the circle, and the corners stick out.", "That is more than four boxes. Four are already too many."], why:() => `It takes π boxes to fill the cylinder: π × ${n1(b)} ≈ ${n1(v)} mL.` }));
  return ONE(Object.assign(o, { unit:"mL", pre:"The cylinder holds", ans:b * PIN, dp:0, pk:b, q:`${T} Each one holds ${n1(b)} mL of water. How much does the cylinder hold? Give your answer to the nearest millilitre.`, slips:[{ x:3 * b, msg:"It takes a little more than 3 boxes. Use π." }, { x:4 * b, msg:"Four boxes are too many: their corners stick out." }], why:() => `It takes π boxes to fill the cylinder: π × ${n1(b)} ≈ ${n1(v)} mL.` }));
}
/* ---------- the area of the circle is given ---------- */
function cBase(level){
  const A = pick([12, 20, 25, 30, 40, 45, 50, 60, 75, 80]), h = rnd(4, 12), u = pick(["cm", "cm", "m"]), r = Math.sqrt(A / PIN); if(h / r > 3.6 || h / r < .8 || A % 10 === 0 && h === 10) return null; const q = { tab:3, k:"cy", r, h, giv:"r", u }, V = A * h, back = level !== "sweet" && Math.random() < .4;
  if(back) return null;
  return ONE({ cat:"sc-base", key:"base", unit:u + "³", pre:"Volume =", ans:V, dp:null, q:`The area of the circle at each end of this cylinder is ${A} ${u}². The cylinder is ${h} ${u} high. Find its volume.`, pic:cPic(q, { scn:{ skip:["Cr*", "Cc*"] } }), slips:[{ x:A + h, msg:"Multiply the area by the height. Don’t add it." }, { x:PIN * A * h, msg:"The area of the circle is given, so π is already in it." }, { x:A * A * h, msg:"The area is already found. Nothing is squared again." }, { x:A * h / 2, msg:"There is nothing to halve." }, { x:A * h / 3, msg:"A cylinder isn’t a cone: there is no third." }, { x:2 * A * h, msg:"There are two circles, but every slice is the same one. Use the area once." }], why:() => `One slice, 1 ${u} high, has a volume of ${A} ${u}³. There are ${h} of them: ${A} × ${h} = ${V} ${u}³.` });
}
/* ---------- the volume of a cylinder ---------- */
function cVol(level, g0){
  const giv = g0 || (level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["d", "d", "r"]));
  if(level === "spicy" && Math.random() < .4) return cPipe();
  const q = cQ(level, giv, level === "spicy" ? { ok:x => x.h <= 14 && x.r >= 2 && !SF.isInt(x.r) } : null); if(!q) return null; const R = SF.derive(q), u = R.u, S = cSlips(q, R), A = exV(R.A), c = { cat:"sc-vol", key:"vol:" + giv, pic:cPic(q) };
  if(level === "sweet") return MULTI(sModel(q, R, "<ans", "solid", Object.assign(c, { ans:[A, R.val], e:[R.A, R.V], dp:1, labs:["Area of the circle =", "Volume ="], units:[u2S(R), u3S(R)], q:"Find the area of the circle, then the <b>volume</b> of this cylinder. Give each answer to 1 decimal place.",
    slips:[[{ x:2 * PIN * q.r, msg:"That is the distance around the circle. Its area is π × r²." }, { x:4 * A, msg:"That uses the diameter. Use the radius." }, { x:q.r * q.r, msg:"Don’t forget the π." }], S], nudges:[[], [{ x:rd(A, 1) * q.h, msg:cEARLY }, { x:rd(A, 0) * q.h, msg:cEARLY }]], why:() => `π × ${n1(q.r)}² ≈ ${SF.fx(A, 1)} ${u2S(R)}. ${cWork(q, R)} ≈ ${SF.fx(R.val, 1)} ${u3S(R)}.` })));
  if(level === "mild" && giv === "d") return MULTI(sModel(q, R, "<ans", "solid", Object.assign(c, { ans:[q.r, R.val], e:[null, R.V], dp:[null, 1], labs:["Radius =", "Volume ="], units:[u, u3S(R)], q:"Find the radius, then the <b>volume</b> of this cylinder. Give the volume to 1 decimal place.", slips:[[{ x:4 * q.r, msg:"The radius is half of the diameter, not double." }, { x:2 * q.r, msg:"That is the diameter. It goes right across." }], S], nudges:[[], [{ x:rd(A, 1) * q.h, msg:cEARLY }, { x:rd(A, 0) * q.h, msg:cEARLY }]], why:() => `${cWork(q, R)} ≈ ${SF.fx(R.val, 1)} ${u3S(R)}.` })));
  return AREA(sModel(q, R, "<ans", "solid", Object.assign(c, { level, unit:u3S(R), pre:"Volume =", e:R.V, q:"Find the volume of this cylinder.", slips:S, nudges:[{ x:rd(A, 1) * q.h, msg:cEARLY }, { x:rd(A, 0) * q.h, msg:cEARLY }], why:() => cWork(q, R) + "." })));
}
/* a long thin cylinder, with lengths in different units */
function cPipe(){
  const [nm, r, L] = pick([["A copper pipe is full of water. Inside, it", 1.5, 4], ["A hose is full of water. Inside, it", 1, 20], ["A drain pipe is full of water. Inside, it", 5, 3], ["A round fence post", 6, 2]]), d = Math.random() < .5, b = r * r * L * 100, wat = /water/.test(nm);
  return ONE({ cat:"sc-vol", key:"pipe", unit:"cm³", pre:"Volume =", ans:b * PIN, pk:b, dp:0, q:`${nm} has a ${d ? "diameter" : "radius"} of ${n1(d ? 2 * r : r)} cm, and it is ${n1(L)} m long. Find the volume of ${wat ? "the water in it" : "wood in it"} in <b>cubic centimetres</b>, to the nearest whole number.`,
    slips:[{ x:r * r * L * PIN, msg:`Make the units the same first: ${n1(L)} m is ${n1(L * 100)} cm.` }, { x:4 * b * PIN, msg:`${n1(2 * r)} cm is the diameter. Use the radius.` }, { x:2 * r * L * 100 * PIN, msg:"Square the radius: the area of a circle is π × r²." }, { x:r * r * L * 1000 * PIN, msg:"There are 100 centimetres in a metre, not 1000." }, { x:r * r * L * 10 * PIN, msg:"There are 100 centimetres in a metre, not 10." }], why:() => `${n1(L)} m = ${n1(L * 100)} cm${d ? `, and the radius is ${n1(r)} cm` : ""}. π × ${n1(r)}² × ${n1(L * 100)} ≈ ${n1(Math.round(b * PIN))} cm³.` });
}
/* ---------- which working? ---------- */
function cWhich(level){
  const giv = level === "sweet" ? "r" : pick(["r", "d", "d"]), q = cQ("mild", giv, { ok:x => x.r > 2 && x.h <= 14 && x.h !== 2 * x.r && x.h !== x.r }); if(!q) return null; const R = SF.derive(q), r = n1(q.r), d = n1(2 * q.r), h = n1(q.h);
  const O = giv === "d" ? [[`π × ${r}² × ${h}`, null], [`π × ${d}² × ${h}`, `${d} ${R.u} is the diameter. Use the radius.`], [`π × ${d} × ${h}`, "That is the curved surface: the distance around × the height."], [`π × ${r} × 2 × ${h} ÷ 2`, "Square the radius: the area of a circle is π × r²."]] : [[`π × ${r}² × ${h}`, null], [`2 × π × ${r} × ${h}`, "2 × π × r is the distance around the circle. Its area is π × r²."], [`π × ${r} × ${h}²`, "Square the radius, not the height."], [`π × ${r}² + ${h}`, "Multiply the area by the height. Don’t add it."]];
  return MC(sModel(q, R, "over", "solid", { cat:"sc-which", key:"which:" + giv, calc:true, two:true, q:"Which working gives the volume of this cylinder?", pic:cPic(q), opts:O.map(x => x[0]), whys:O.map(x => x[1]), why:() => `${cWork(q, R)}.` }));
}
/* ---------- spot the mistake ---------- */
function cMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(level === "mild" ? ["dia", "sq", "area"] : level === "medium" ? ["dia", "around", "sq"] : ["round", "around", "unit"]);
  if(k === "unit"){ const r = pick([3, 4, 5]), L = pick([2, 3]); return MC({ cat:"sc-mis", key:"m:unit", two:true, q:`A pipe has a radius of ${r} cm and is ${L} m long. For its volume, ${who} writes π × ${r}² × ${L} ≈ ${SF.fx(PIN * r * r * L, 1)} cm³. What went wrong?`, opts:["The lengths are in different units", "Nothing: that is right", `${r} cm should be doubled first`, "The area of the circle is 2 × π × r"], why:() => `${L} m is ${100 * L} cm, so the volume is π × ${r}² × ${100 * L} ≈ ${n1(Math.round(PIN * r * r * 100 * L))} cm³.` }); }
  const q = cQ("mild", k === "dia" ? "d" : "r", { ok:x => x.r > 2 && x.h <= 14 }); if(!q) return null; const R = SF.derive(q), r = n1(q.r), h = n1(q.h), u3 = u3S(R), f = x => SF.fx(x, 1);
  if(k === "round"){ const A = PIN * q.r * q.r, A0 = Math.round(A), bad = A0 * q.h; if(Math.abs(bad - R.val) < .6) return null; return MC(sModel(q, R, "solid", "solid", { cat:"sc-mis", key:"m:round", two:true, q:`${who} works out π × ${r}² ≈ ${A0}, then ${A0} × ${h} = ${n1(bad)} ${u3}. To 1 decimal place, the volume is really ${f(R.val)} ${u3}. What went wrong?`, pic:cPic(q), opts:["The area was rounded too early", "The diameter was used", "The radius was doubled, not squared", "The height was used twice"], why:() => `Keep π × ${r}² on the calculator, and round only at the end: π × ${r}² × ${h} ≈ ${f(R.val)} ${u3}.` })); }
  const W = { dia:[`π × ${n1(2 * q.r)}² × ${h} ≈ ${f(4 * R.val)}`, `${n1(2 * q.r)} ${R.u} is the diameter: halve it first`, ["Nothing: that is right", "The height should be squared as well", "It should be multiplied by ½"]],
    sq:[`π × ${n1(2 * q.r)} × ${h} ≈ ${f(PIN * 2 * q.r * q.h)}`, `${r}² is ${r} × ${r}, not ${r} × 2`, ["Nothing: that is right", "The π should not be there", "The height should be halved"]],
    around:[`2 × π × ${r} × ${h} ≈ ${f(2 * PIN * q.r * q.h)}`, "2 × π × r is the distance around the circle, not its area", ["Nothing: that is right", "The π should not be there", "It should be multiplied by ½"]],
    area:[`π × ${r}² ≈ ${f(PIN * q.r * q.r)}`, `That is only the area of the circle: multiply by ${h}`, ["Nothing: that is right", "The radius should be doubled", "The π should not be there"]] }[k];
  return MC(sModel(q, R, "solid", "solid", { cat:"sc-mis", key:"m:" + k, two:true, q:`For the volume of this cylinder, ${who} writes ${W[0]} ${u3}. What went wrong?`, pic:cPic(q), opts:[W[1]].concat(W[2]), why:() => `${cWork(q, R)} ≈ ${f(R.val)} ${u3}.` }));
}
/* ---------- two cylinders ---------- */
function cTwo(level){
  let q = null; for(let t = 0; t < 200 && !q; t++){ const r = rnd(2, 4), m = pick([2, 2, 1.5]), h = pick([8, 12]), x = { tab:3, k:"wm", r, h, r2:r * m, h2:h / pick([2, 4]), u:"cm" }; if(SF.okQ(x).ok) q = x; } if(!q) return null;
  const R = SF.derive(q), a = q.r * q.r * q.h, b = q.r2 * q.r2 * q.h2, w = Math.abs(a - b) < 1e-9 ? 2 : a > b ? 0 : 1, pic = sPic(q, "solid", { W:520, H:260, u:14, mbox:null, aria:"Two cylinders, A and B" }), why = () => `A: π × ${n1(q.r)}² × ${n1(q.h)} = ${n1(a)}π. B: π × ${n1(q.r2)}² × ${n1(q.h2)} = ${n1(b)}π. The radius is used twice, so it matters more.`;
  if(level === "spicy"){ if(w === 2) return null; const big = w ? "B" : "A", sm = w ? "A" : "B", k = rd(Math.max(a, b) / Math.min(a, b), 9); if(SF.dpOf(k) > 3) return null; return ONE(sModel(q, R, "<ans", "solid", { cat:"sc-two", key:"two:n", unit:"", pre:`${big} holds`, post:`times as much as ${sm}`, ans:k, dp:null, q:`How many times as much does cylinder ${big} hold as cylinder ${sm}? Give an exact answer.`, pic, slips:[{ x:1 / k, msg:`That is how much of ${big} the smaller one fills.` }, { x:q.r2 / q.r, msg:"That compares only the radii. The radius is squared, and the heights are different too." }, { x:(q.r2 / q.r) ** 2, msg:"The heights are different as well." }], why:() => `${why()} ${n1(Math.max(a, b))} ÷ ${n1(Math.min(a, b))} = ${n1(k)}.` })); }
  return MC(sModel(q, R, "<ans", "solid", { cat:"sc-two", key:"two", row:true, keep:true, q:"Which cylinder holds more?", pic, opts:["A", "B", "They hold the same"], right:w, whys:["The taller one doesn’t always hold more. Work out both volumes.", "The wider one doesn’t always hold more. Work out both volumes.", "Work out both volumes: the radius is squared, and the height isn’t."], why }));
}
/* ---------- one sheet of paper, rolled two ways ---------- */
function cSheet(level){
  const [a, b] = pick([[30, 20], [40, 25], [36, 24], [29.7, 21], [28, 20], [32, 24]]), q = { tab:3, k:"sh", a, b, u:"cm" }, R = SF.derive(q);
  if(level === "medium") return MC(sModel(q, R, "<ans", "solid", { cat:"sc-sheet", key:"sheet", keep:true, two:true, pic:sPic(q, "roll", { v:{ b:1 }, W:400, H:270, u:17, mbox:null, aria:"Two tubes made from sheets of paper" }), same:false, q:`Two sheets of paper are both ${n1(a)} cm by ${n1(b)} cm. Tube A is ${n1(a)} cm around and ${n1(b)} cm high. Tube B is ${n1(b)} cm around and ${n1(a)} cm high. Which tube holds more?`, opts:["A, the wide one", "B, the tall one", "They hold the same: they are made from the same paper"], right:0, whys:[null, "It is taller, but it is also narrower, and the radius is squared.", "The same paper covers them, but that is about area. Find each volume."], why:() => `The radius of A is about ${SF.fx(R.r, 2)} cm, and the radius of B is about ${SF.fx(R.r2, 2)} cm. A holds about ${SF.fx(R.val, 0)} cm³ and B about ${SF.fx(R.val2, 0)} cm³. The radius is squared, so the wider tube holds more.` }));
  const far = Math.random() < .5, c = far ? a : b, h = far ? b : a, V = c * c * h / (4 * PIN), r = c / (2 * PIN);
  return ONE(sModel(q, R, "roll", "solid", { cat:"sc-sheet", key:"sheet:n", unit:"cm³", pre:"Volume =", ans:V, dp:0, q:`A sheet of paper is ${n1(a)} cm by ${n1(b)} cm. It is rolled into a tube that is ${n1(c)} cm around and ${n1(h)} cm high. The edges just meet. Find the volume of the tube, to the nearest cubic centimetre.`, slips:[{ x:PIN * c * c * h, msg:`${n1(c)} cm is the distance around, not the radius. Divide it by 2π first.` }, { x:PIN * c * c * h / 4, msg:`${n1(c)} cm is the distance around, not the diameter.` }, { x:PIN * (c / PIN) ** 2 * h, msg:"Dividing by π gives the diameter. Halve it for the radius." }, { x:h * h * c / (4 * PIN), msg:`The ${n1(c)} cm edge goes around, and the other edge is the height.` }], nudges:[rd(r, 1), rd(r, 2)].map(z => ({ x:PIN * z * z * h, msg:cEARLY })), why:() => `Radius: ${n1(c)} ÷ (2 × π) ≈ ${SF.fx(r, 3)} cm. Volume: π × radius² × ${n1(h)} ≈ ${n1(Math.round(V))} cm³.` }));
}
/* ---------- doubled lengths ---------- */
function cDbl(level){
  const V0 = 10 * rnd(3, 20), T = { h:["The height of a cylinder is doubled, and its radius stays the same.", 2, [[4, "The height is in π × r² × h only once."], [8, "Only the height is doubled."]], "The height is in the formula once, so the volume is 2 times as big."], r:["The radius of a cylinder is doubled, and its height stays the same.", 4, [[2, "The radius is squared, so doubling it counts twice."], [8, "Only the radius is doubled, not the height."]], "The radius is squared: 2 × 2 = 4 times as big."],
    r3:["The radius of a cylinder is made 3 times as long, and its height stays the same.", 9, [[3, "The radius is squared, so it counts twice."], [27, "Only the radius changes, not the height."], [6, "3 × 3 is 9, not 6."]], "The radius is squared: 3 × 3 = 9 times as big."], all:["The radius and the height of a cylinder are both doubled.", 8, [[4, "The radius counts twice, and the height is doubled as well."], [2, "Both lengths are doubled, and the radius is squared."], [6, "2 × 2 × 2 is 8, not 6."]], "Twice the radius makes 4 times, and twice the height makes 2 times: 4 × 2 = 8 times as big."],
    mix:["The radius of a cylinder is doubled, and its height is halved.", 2, [[1, "The radius is squared, so doubling it counts twice."], [4, "The height is halved as well."]], "Twice the radius makes 4 times, and half of the height makes ½: 4 × ½ = 2 times as big."], mix2:["The radius of a cylinder is halved, and its height is doubled.", .5, [[1, "The radius is squared, so halving it counts twice."], [2, "Half of the radius makes a quarter of the volume."], [.25, "The height is doubled as well."]], "Half of the radius makes ¼, and twice the height makes 2 times: ¼ × 2 = ½ as big."] };
  const k = pick(level === "medium" ? ["h", "r", "r", "r3"] : ["all", "mix", "mix2", "r3"]), [t, m, sl, w] = T[k];
  return ONE({ cat:"sc-dbl", key:"dbl:" + k, unit:"cm³", pre:"Volume =", ans:V0 * m, dp:null, q:`${t} Its volume was ${V0} cm³. What is it now?`, slips:sl.map(([x, msg]) => ({ x:V0 * x, msg })).concat([{ x:V0, msg:"A length has changed. Work out how many times as big the volume is." }]), why:() => `${w} ${n1(m)} × ${V0} = ${n1(V0 * m)} cm³.` });
}
/* =====================================================================
   UNITS OF VOLUME AND CAPACITY (scope cc) — Stack and Fill, tab 4. One
   unit in another, change the unit, choose the unit, which is the most,
   the capacity of a container, and glasses to fill.
   ===================================================================== */
/* a number in full: the tool writes three decimal places, and a change of unit can need more */
const nU = x => { let s = rd(x, 9).toFixed(9).replace(/\.?0+$/, ""); const [w, d] = s.split("."); return (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, "\u202F") : w) + (d ? "." + d : ""); };
const UL = u => ({ "mm³":"cubic millimetres", "cm³":"cubic centimetres", "m³":"cubic metres", mL:"millilitres", L:"litres", kL:"kilolitres", ML:"megalitres" })[u];
const ML1 = { "mm³":.001, "cm³":1, "m³":1e6, mL:1, L:1000, kL:1e6, ML:1e9 };
const uQ = (a, b, n) => ({ tab:4, k:/³/.test(a) && /³/.test(b) ? "vol" : "cap", a, b, n });
const FACT = { "cm³|mm³":"1 cm³ is 10 × 10 × 10 = 1000 mm³", "m³|cm³":"1 m³ is 100 × 100 × 100 = 1 000 000 cm³", "cm³|mL":"1 cm³ holds 1 mL", "L|cm³":"1 L is 1000 cm³", "L|mL":"1 L is 1000 mL", "m³|L":"1 m³ holds 1000 L", "m³|kL":"1 m³ holds 1 kL", "kL|L":"1 kL is 1000 L", "ML|kL":"1 ML is 1000 kL", "ML|m³":"1 ML is 1000 kL, and that is 1000 m³", "ML|L":"1 ML is 1 000 000 L", "mL|mm³":"1 mL fills 1 cm³, and that is 1000 mm³", "m³|mL":"1 m³ holds 1000 L, and each litre is 1000 mL" };
const factOf = (a, b) => (FACT[a + "|" + b] || FACT[b + "|" + a] || "").replace(/(\d) (?=\d{3})/g, "$1\u202F");
/* ---------- one unit in another ---------- */
function uCube(level){
  const [a, b] = pick([["cm³", "mm³"], ["cm³", "mm³"], ["m³", "cm³"], ["L", "mL"], ["m³", "L"], ["L", "cm³"]]), f = ML1[a] / ML1[b], q = uQ(a, b, 1), R = SF.derive(q), vol = q.k === "vol", O = [10, 100, 1000, 1e6];
  return MC(sModel(q, R, "solid", "solid", { cat:"su-cube", key:"cube:" + a + b, after:!vol && f === 1000 && a !== "m³", row:true, keep:true, right:O.indexOf(f), only:vol ? ["solid", "fillc"] : null, q:vol ? `How many ${UL(b)} fit in one ${UL(a).replace(/s$/, "").replace("metres", "metre")}?` : `How many ${UL(b)} ${/³/.test(b) ? "are the same as" : a === "m³" ? "does 1 cubic metre hold" : "are in"}${a === "m³" ? "" : ` 1 ${a === "L" ? "litre" : a}`}?`, opts:O.map(nU),
    whys:O.map(o => o === f ? null : vol ? o === (a === "cm³" ? 10 : 100) ? "That is one row. A cube has rows, and layers of rows." : o === (a === "cm³" ? 100 : 1e4) ? "That is one layer. The cube is just as high as it is long." : a === "m³" ? "There are 100 centimetres in a metre, so it is 100 × 100 × 100." : "There are 10 millimetres in a centimetre, so it is 10 × 10 × 10." : "Each step up in capacity is 1000 times as much."), why:() => factOf(a, b) + "." }));
}
/* ---------- change the unit ---------- */
const UV = { mild:[["cm³", "mm³", [2, 3, 5, 12, 1.5, 2.5]], ["mm³", "cm³", [4000, 7000, 2500, 12000]], ["m³", "cm³", [2, 3, 5]]], medium:[["cm³", "mm³", [.4, .25, 3.6, 1.25, .08]], ["mm³", "cm³", [800, 750, 4500, 60]], ["m³", "cm³", [.5, 1.5, .08, .25]], ["cm³", "m³", [3000000, 500000, 250000, 1200000]]], spicy:[["m³", "cm³", [.045, .0025, 1.05, .006]], ["cm³", "m³", [45000, 6500, 80000, 125000]], ["mm³", "cm³", [35, 6, 125]], ["cm³", "mm³", [.045, .006, 12.75]]] };
const UC = { sweet:[["cm³", "mL", [250, 600, 1200, 45, 375]], ["L", "mL", [2, 3, 5, 8]], ["L", "cm³", [2, 4, 6]], ["m³", "L", [2, 3, 5]], ["m³", "kL", [4, 7, 25]], ["mL", "L", [3000, 5000, 9000]]], mild:[["L", "mL", [1.5, 2.4, .6, .75]], ["mL", "L", [1250, 4500, 750, 375]], ["cm³", "L", [2000, 4500, 36000, 750]], ["L", "cm³", [1.5, .6, 2.25]], ["m³", "L", [2.5, .5, 3.2]], ["kL", "L", [3, 1.5, .8]]],
  medium:[["L", "m³", [5000, 750, 2400, 60000]], ["m³", "L", [.05, 1.25, 3.2, .8]], ["cm³", "L", [850, 12500, 90]], ["ML", "kL", [2, .5, 1.5, 3.2]], ["kL", "m³", [7.5, 22, 45]], ["L", "kL", [450, 6200, 85000]]], spicy:[["m³", "ML", [2500, 450, 12000, 80]], ["mm³", "mL", [2500, 400, 75, 12000]], ["ML", "L", [1.5, .04, .25]], ["m³", "mL", [.002, .05, .0004]], ["mL", "m³", [250000, 40000]], ["kL", "ML", [340, 1250, 75]], ["mL", "mm³", [.5, 2.4, .08]]] };
function uConv(level, T, cat){
  const [a, b, L] = pick(T[level]), n = pick(L), f = ML1[a] / ML1[b], q = uQ(a, b, n), v = rd(n * f, 9), F = Math.round(f >= 1 ? f : 1 / f); if(!SF.isInt(v) && SF.dpOf(v) > 6) return null;
  const okM = SF.okQ(q).ok && SF.dpOf(n) <= 3 && SF.dpOf(v) <= 3 && !(q.k === "vol" && ![["cm³", "mm³"], ["mm³", "cm³"], ["m³", "cm³"], ["cm³", "m³"]].some(x => x[0] === a && x[1] === b)), R = okM ? SF.derive(q) : null, up = f >= 1, S = [];
  const add = (x, msg) => { if(x > 0 && !S.some(z => Math.abs(z.x / x - 1) < 1e-9)) S.push({ x, msg }); }, small = up ? b : a, big = up ? a : b, op = up ? "×" : "÷";
  if(F !== 1) add(up ? n / F : n * F, up ? `A ${sing(b)} is smaller than a ${sing(a)}, so you need more of them: multiply.` : `A ${sing(b)} is bigger than a ${sing(a)}, so you need fewer of them: divide.`);
  if(q.k === "vol"){ const e = F === 1000 ? 10 : 100; add(up ? n * e : n / e, `${e} is for a length. A cube is filled in three directions: ${e} × ${e} × ${e}.`); add(up ? n * e * e : n / e / e, `${nU(e * e)} is for an area. A volume has three directions: ${e} × ${e} × ${e}.`); add(up ? n * 3 * e : n / 3 / e, `Multiply: ${e} × ${e} × ${e}, not 3 × ${e}.`); }
  else { [10, 100, 1000, 10000, 1e6].forEach(k => { if(k !== F){ add(up ? n * k : n / k, `${factOf(a, b)}, so ${up ? "multiply" : "divide"} by ${nU(F)}.`); } }); }
  if(F === 1) add(n * 1000, `${factOf(a, b)}, so the number stays the same.`), add(n / 1000, `${factOf(a, b)}, so the number stays the same.`);
  add(n, "The unit changes, so the number has to change as well.");
  return ONE(Object.assign(okM ? sModel(q, R, "<ans", "solid", { after:F === 1 }) : {}, { cat, key:"conv:" + a + b, pre:`${nU(n)} ${a} =`, post:b, unit:b, ans:v, dp:null, wide:true, hint:"Type a number.", q:`Change ${nU(n)} ${a} to ${UL(b)}.`, slips:S.filter(z => !(F === 1 && z.x === n)), why:() => F === 1 ? `${factOf(a, b)}, so the number stays the same: ${nU(n)} ${a} = ${nU(v)} ${b}.` : `${factOf(a, b)}. A ${sing(b)} is ${up ? "smaller" : "bigger"}, so ${up ? "multiply" : "divide"}: ${nU(n)} ${op} ${nU(F)} = ${nU(v)} ${b}.` }));
}
const sing = u => UL(u).replace(/s$/, "");
const uVol = level => uConv(level === "sweet" ? "mild" : level, UV, "su-vol");
const uCap = level => uConv(level, UC, "su-cap");
/* ---------- choose the unit ---------- */
const THN = [["A teaspoon", 5, "mL"], ["A can of drink", 375, "mL"], ["A cup of tea", 250, "mL"], ["A dose of cough medicine", 10, "mL"], ["A kettle", 1.7, "L"], ["A bucket", 9, "L"], ["A bath", 150, "L"], ["A car’s fuel tank", 50, "L"], ["A rainwater tank at a house", 5, "kL"], ["A backyard swimming pool", 45, "kL"], ["An Olympic swimming pool", 2.5, "ML"], ["A dam on a farm", 3, "ML"], ["A lake", 500, "ML"]];
const THV = [["A grain of rice", 20, "mm³"], ["A pinhead", 2, "mm³"], ["A sugar cube", 4, "cm³"], ["A lunch box", 1500, "cm³"], ["A house brick", 1900, "cm³"], ["A tennis ball", 150, "cm³"], ["A classroom", 200, "m³"], ["The back of a removal truck", 40, "m³"], ["A shipping container", 33, "m³"]];
function uPick(level, k0){
  const cap1 = (k0 || pick(level === "sweet" ? ["v", "c3"] : ["c", "c", "v"])), T = cap1 === "v" ? THV : THN, U = cap1 === "v" ? ["mm³", "cm³", "m³"] : cap1 === "c3" ? ["mL", "L", "kL"] : ["mL", "L", "kL", "ML"], rows = U.map(u => pick(T.filter(x => x[2] === u))); if(U.length === 3 && level !== "sweet") rows.push(pick(T.filter(x => U.includes(x[2]) && !rows.includes(x))));
  const i = SF.THING.findIndex(x => x[2] === U[1]), mq = { tab:4, k:"ch", i };
  return SORTQ(sModel(mq, SF.derive(mq), "solid", "solid", { cat:"su-pick", key:"pick:" + cap1, same:false, noGate:false, only:["solid"], tips:{ solid:() => "This is how big each unit is. Which one makes sense for each thing?" }, q:`The unit is missing from each ${cap1 === "v" ? "volume" : "capacity"}. Choose the one that makes sense.`, what:"thing", nudge:"Think about how big one of each unit is.", why:() => rows.map(r => `${r[0]}: ${nU(r[1])} ${r[2]}`).join(". ") + "." }), rows.map(r => [`${r[0]}: <b>${nU(r[1])}</b>&nbsp;…`, "abcd"[U.indexOf(r[2])]]), U.map((u, j) => ["abcd"[j], u]));
}
/* ---------- which is the most? ---------- */
function uBig(level){
  const US = level === "medium" ? ["mL", "L", "cm³", "m³"] : ["mL", "L", "cm³", "m³", "kL", "mm³"], least = Math.random() < .4;
  for(let t = 0; t < 300; t++){
    const b = pick([400, 1000, 2000, 5000, 20000]) * pick([1, 1.2, 1.5]), us = shuffle(US).slice(0, 4), ks = shuffle([.5, .8, 1, 1.4, 1.9]).slice(0, 4), A = us.map((u, i) => ({ u, n:rd(b * ks[i] / ML1[u], 9), ml:b * ks[i] })); if(A.some(z => z.n > 9e6 || !SF.isInt(z.n) && SF.dpOf(z.n) > 4 || z.n < .0005)) continue;
    const s = A.slice().sort((x, y) => least ? x.ml - y.ml : y.ml - x.ml), a = s[0]; if(!least && Math.max(...A.map(z => z.n)) === a.n && level === "medium") continue;
    return MC({ cat:"su-comp", key:"big:" + least, row:true, vals:null, q:`Which amount is the <b>${least ? "least" : "greatest"}</b>?`, opts:s.map(z => `<span class="nw">${nU(z.n)} ${z.u}</span>`), whys:s.map((z, i) => i ? `In litres, that is ${nU(rd(z.ml / 1000, 6))} L.` : null), why:() => `In litres: ${s.map(z => `${nU(z.n)} ${z.u}${z.u === "L" ? "" : ` = ${nU(rd(z.ml / 1000, 6))} L`}`).join(", ")}.` });
  }
  return null;
}
/* ---------- how much does it hold? ---------- */
function uCan(level){
  if(level === "mild"){ const [w, d, h, nm] = pick([[30, 20, 15, "A lunch cooler"], [40, 25, 20, "A storage tub"], [50, 30, 40, "A fish tank"], [20, 10, 30, "A water container"], [60, 40, 25, "A kitchen sink"], [25, 20, 18, "An ice-cream tub"]]), V = w * d * h, q = uQ("cm³", "L", V), R = SF.derive(q);
    return MULTI(sModel(q, R, "lit", "solid", { cat:"su-can", key:"can:box", only:["solid", "lit"], ans:[V, V / 1000], dp:null, labs:["Volume =", "Capacity ="], units:["cm³", "L"], q:`${nm} is a rectangular prism. Inside, it is ${w} cm long, ${d} cm wide and ${h} cm high. Find its volume, then how many <b>litres</b> it holds.`, slips:[[{ x:w * d, msg:"That is only the area of the base. Multiply by the height as well." }, { x:w + d + h, msg:"Multiply the three lengths. Don’t add them." }], [{ x:V, msg:"That is in millilitres. 1000 mL makes 1 L." }, { x:V / 100, msg:"1 L is 1000 cm³, so divide by 1000." }, { x:V * 1000, msg:"A litre is bigger than a cubic centimetre, so divide." }, { x:V / 10, msg:"1 L is 1000 cm³, so divide by 1000." }]], why:() => `${w} × ${d} × ${h} = ${nU(V)} cm³. 1 L is 1000 cm³: ${nU(V)} ÷ 1000 = ${nU(V / 1000)} L.` })); }
  if(level === "medium"){ const [r, h, nm] = pick([[3.3, 11, "A can of drink"], [4, 12, "A drink bottle"], [3.5, 9, "A mug"], [5, 14, "A tin of beans"], [4.5, 10, "A jar"], [3, 14, "A tall glass"]]), d = Math.random() < .5, q = { tab:3, k:"cy", r, h, giv:d ? "d" : "r", u:"cm" }, R = SF.derive(q);
    return ONE(sModel(q, R, "<ans", "solid", { cat:"su-can", key:"can:cyl", unit:"mL", pre:"Capacity =", e:R.V, ans:R.val, dp:0, pic:cPic(q), q:`${nm} is a cylinder with these measurements inside. How many <b>millilitres</b> does it hold? Give your answer to the nearest millilitre.`, slips:cSlips(q, R).concat([{ x:R.val / 1000, msg:"1 cm³ holds 1 mL, so the number stays the same." }, { x:R.val * 1000, msg:"1 cm³ holds 1 mL, so the number stays the same." }]), nudges:[{ x:rd(exV(R.A), 0) * h, msg:cEARLY }, { x:rd(exV(R.A), 1) * h, msg:cEARLY }], why:() => `${cWork(q, R)} ≈ ${SF.fx(R.val, 1)} cm³. 1 cm³ holds 1 mL, so it holds about ${nU(Math.round(R.val))} mL.` })); }
  const [r, h, nm] = pick([[1.2, 2, "A rainwater tank"], [1.5, 2.2, "A rainwater tank"], [.9, 1.8, "A water tank"], [2.5, 1.2, "A round pool"], [.6, 1.5, "A hot water tank"]]), d = Math.random() < .6, q = { tab:3, k:"cy", r, h, giv:d ? "d" : "r", u:"m" }, R = SF.derive(q);
  return ONE(sModel(q, R, "<ans", "solid", { cat:"su-can", key:"can:tank", unit:"L", pre:"Capacity =", ans:R.val * 1000, pk:R.V.b * 1000, dp:0, pic:cPic(q), q:`${nm} is a cylinder with these measurements inside. How many <b>litres</b> does it hold? Give your answer to the nearest litre.`, slips:cSlips(q, R).map(z => ({ x:z.x * 1000, msg:z.msg })).concat([{ x:R.val, msg:"That is in cubic metres. Each cubic metre holds 1000 L." }, { x:R.val * 100, msg:"1 m³ holds 1000 L, not 100." }, { x:R.val * 1e6, msg:"That is in millilitres. 1 m³ holds 1000 L." }]), nudges:[1, 2].map(k => ({ x:rd(R.val, k) * 1000, msg:cEARLY })), why:() => `${cWork(q, R)} ≈ ${SF.fx(R.val, 4)} m³. 1 m³ holds 1000 L, so it holds about ${nU(Math.round(R.val * 1000))} L.` }));
}
/* ---------- glasses to fill ---------- */
function uShare(level){
  if(level === "mild"){ const [L, c, big, sm] = pick([[2, 250, "jug", "glasses"], [1.5, 250, "bottle", "glasses"], [3, 200, "bowl of punch", "cups"], [5, 200, "container of juice", "cups"], [1.2, 300, "bottle", "glasses"], [4, 500, "container of milk", "bottles"], [.6, 5, "bottle of medicine", "5 mL doses"], [2.4, 150, "teapot", "cups"]]), n = Math.round(L * 1000 / c), q = uQ("L", "mL", L), R = SF.derive(q);
    return ONE(sModel(q, R, "lit", "solid", { cat:"su-share", key:"share:" + c + L, only:["solid", "lit", "ans"], int:true, dp:null, unit:"", pre:"Answer =", post:sm, ans:n, hint:"Type a whole number.", q:sm === "5 mL doses" ? `A ${big} holds ${nU(L)} L. How many ${sm} does it hold?` : `A ${big} holds ${nU(L)} L. How many ${c} mL ${sm} can be filled from it?`, slips:[{ x:L * 100 / c, msg:"1 L is 1000 mL, not 100 mL." }, { x:L * c, msg:"Divide to find how many of them fit." }, { x:n * 10, msg:"1 L is 1000 mL." }], why:() => `${nU(L)} L = ${nU(L * 1000)} mL. ${nU(L * 1000)} ÷ ${c} = ${n}.` })); }
  if(level === "medium"){ for(let t = 0; t < 60; t++){ const r = pick([2.5, 3, 3.5, 4]), h = pick([8, 9, 10, 12]), L = pick([1.5, 2, 2.5, 3, 4]), V = PIN * r * r * h, x = L * 1000 / V, n = Math.floor(x); if(n < 3 || x - n < .12 || x - n > .92) continue; const q = { tab:3, k:"cy", r, h, giv:"r", u:"cm" }, R = SF.derive(q);
    return ONE(sModel(q, R, "<ans", "solid", { cat:"su-share", key:"share:cyl", int:true, dp:null, unit:"", pre:"Answer =", post:"full glasses", ans:n, hint:"Type a whole number.", pic:cPic(q), q:`A jug holds ${nU(L)} L of water. It is poured into glasses like this one. How many glasses can be filled <b>to the top</b>?`, slips:[{ x:n + 1, msg:"The last glass would not be full, so it doesn’t count." }, { x:Math.floor(L * 1000 / (4 * V)), msg:"That uses the diameter. Use the radius." }, { x:Math.round(1000 * L / V * PIN), msg:"Don’t forget the π in the volume of the glass." }], why:() => `Each glass holds π × ${nU(r)}² × ${nU(h)} ≈ ${SF.fx(V, 1)} cm³, and that is ${SF.fx(V, 1)} mL. ${nU(L * 1000)} ÷ ${SF.fx(V, 1)} ≈ ${SF.fx(x, 2)}, so ${n} glasses are full.` })); } return null; }
  for(let t = 0; t < 60; t++){ const w = pick([60, 80, 90, 120]), d = pick([30, 40, 45, 50]), h = pick([35, 40, 50]), b = pick([9, 7, 8, 11]), L = w * d * h / 1000, x = L / b, n = Math.ceil(x); if(x - Math.floor(x) < .1 || n - x < .1 || n > 40) continue;
    return ONE({ cat:"su-share", key:"share:up", int:true, dp:null, unit:"", pre:"Answer =", post:"trips", ans:n, hint:"Type a whole number.", q:`A tank for a frog is a rectangular prism, ${w} cm by ${d} cm by ${h} cm. It is filled to the top with a bucket that holds ${b} L. How many trips with the bucket does it take?`, slips:[{ x:n - 1, msg:"That isn’t quite enough water. One more trip is needed." }, { x:Math.ceil(w * d * h / b), msg:"Change the volume to litres first: 1 L is 1000 cm³." }, { x:Math.ceil(x * 10), msg:"1 L is 1000 cm³, not 100." }], why:() => `${w} × ${d} × ${h} = ${nU(w * d * h)} cm³ = ${nU(L)} L. ${nU(L)} ÷ ${b} ≈ ${SF.fx(x, 1)}, so it takes ${n} trips.` }); }
  return null;
}
/* =====================================================================
   THE MISSING LENGTH (scope mp) — Stack and Fill, tab 5. Back from a
   volume to a height, a length, the area of a face, the edge of a cube,
   the height or the radius of a cylinder, and a length on the face; the
   same volume in another shape; which working; spot the mistake.
   ===================================================================== */
const bQ = (k, o) => { for(let t = 0; t < 60; t++){ const q = sQ(5, Object.assign({ set:{ s5:{ h:"box", e:"box", L:"pris", A:"pris", ch:"cyl", cr:"cyl" }[k] } }, o || {}, { ok:(x, R) => x.k === k && (!o || !o.ok || o.ok(x, R)) })); if(q) return q; } return null; };
const bPic5 = (q, o) => sPic(q, "solid", Object.assign({ aria:"The solid, with a question mark on the part to find" }, o || {}));
/* wrong lengths that come from a known mistake: V ÷ A is right */
const bSlips = (V, A, L, u, more) => (more || []).concat([{ x:V * A, msg:"Multiplying makes the number much bigger. Divide the volume instead." }, { x:V - A, msg:"The volume is the area MULTIPLIED by the length, so divide." }, { x:A / V, msg:"Divide the volume by the area, not the other way round." }, { x:A, msg:"That is the area. Now divide the volume by it." }]);
/* ---------- the area of the base is given ---------- */
function bLayer(level){
  const q = bQ("h", { set:{ s5:"box", num:"whole" }, ok:(x, R) => R.V <= 200 && x.h !== R.A }); if(!q) return null; const R = SF.derive(q), u = R.u, A = R.A, V = R.V;
  return ONE(sModel(q, R, "base", "solid", { cat:"sm-base", key:"base", unit:u, pre:"Height =", ans:q.h, dp:null, scn:{ skip:["Dw*", "Dd*"] }, tips:{ solid:() => `The volume is ${n1(V)} ${u}³, and the area of the base is ${n1(A)} ${u}². How high is it?`, base:(done, s) => `One layer, 1 ${u} high, has a volume of ${n1(A)} ${u}³. How many layers make ${n1(V)} ${u}³?` }, q:`The base of this box has an area of ${n1(A)} ${u}². Its volume is ${n1(V)} ${u}³. How high is it?`, pic:bPic5(q, { scn:{ skip:["Dw*", "Dd*"] } }),
    slips:bSlips(V, A, q.h, u, [{ x:V / 2 / A, msg:"There is nothing to halve." }]), why:() => `Each layer, 1 ${u} high, has a volume of ${n1(A)} ${u}³. ${n1(V)} ÷ ${n1(A)} = ${n1(q.h)} layers, so it is ${n1(q.h)} ${u} high.` }));
}
/* ---------- the height of a box ---------- */
function bBox(level){
  const q = bQ("h", { set:{ s5:"box", num:level === "sweet" ? "whole" : "dec" }, ok:(x, R) => x.h !== x.w && x.h !== x.d && (level === "sweet" ? R.V <= 250 : !SF.isInt(x.h) || x.h >= 5) }); if(!q) return null; const R = SF.derive(q), u = R.u, A = R.A, V = R.V, why = () => `The base is ${R.aT} = ${n1(A)} ${u}². ${n1(V)} ÷ ${n1(A)} = ${n1(q.h)}, so the height is ${n1(q.h)} ${u}.`, S = bSlips(V, A, q.h, u, [{ x:V / q.w, msg:`Divide by ${n1(q.d)} as well: the base is ${R.aT}.` }, { x:V / q.d, msg:`Divide by ${n1(q.w)} as well: the base is ${R.aT}.` }, { x:V / (q.w + q.d), msg:"Multiply the two lengths to find the area of the base. Don’t add them." }]);
  if(level === "sweet") return MULTI(sModel(q, R, "base", "solid", { cat:"sm-height", key:"box", ans:[A, q.h], dp:null, labs:["Area of the base =", "Height ="], units:[u + "²", u], q:`The volume of this box is ${n1(V)} ${u}³. Find the area of its base, then its <b>height</b>.`, pic:bPic5(q), slips:[[{ x:q.w + q.d, msg:"Multiply the length by the width." }, { x:2 * (q.w + q.d), msg:"That is the perimeter of the base." }], S], why }));
  return ONE(sModel(q, R, "base", "solid", { cat:"sm-height", key:"box", unit:u, pre:"Height =", ans:q.h, dp:null, q:`The volume of this box is ${n1(V)} ${u}³. Find its height.`, pic:bPic5(q), slips:S, why }));
}
/* ---------- the length of a prism ---------- */
function bLen(level, c0){
  const q = bQ("L", { ok:(x, R) => SF.isInt(R.A) && (!c0 || x.c === c0) && !Object.values(x.p).includes(x.L) }); if(!q) return null; const R = SF.derive(q), u = R.u, A = R.A, V = R.V, p = q.p, why = () => `The front face is ${an3(SF.PF[q.c].sh)}: ${R.aT} = ${n1(A)} ${u}². ${n1(V)} ÷ ${n1(A)} = ${n1(q.L)}, so it is ${n1(q.L)} ${u} long.`;
  const F = q.c === "tri" ? [{ x:V / (p.b * p.h), msg:"The face is a triangle, so its area needs a ½." }] : q.c === "trap" ? [{ x:V / ((p.a + p.b) * p.h), msg:"The area of a trapezium needs a ½." }, { x:V / (p.a * p.h), msg:"The two parallel sides aren’t the same length." }] : [{ x:V / (p.w * p.h), msg:"That fills in the missing corner of the L-shape." }], S = bSlips(V, A, q.L, u, F);
  if(level === "mild") return MULTI(sModel(q, R, "base", "solid", { cat:"sm-length", key:"len:" + q.c, ans:[A, q.L], dp:null, labs:["Area of the front =", "Length ="], units:[u + "²", u], q:`The volume of this ${SF.PF[q.c].nm} is ${n1(V)} ${u}³. Find the area of its front face, then its <b>length</b>.`, pic:bPic5(q), slips:[F.map(z => ({ x:V / z.x, msg:z.msg })), S], why }));
  return ONE(sModel(q, R, "base", "solid", { cat:"sm-length", key:"len:" + q.c, unit:u, pre:"Length =", ans:q.L, dp:null, q:`The volume of this ${SF.PF[q.c].nm} is ${n1(V)} ${u}³. How long is it?`, pic:bPic5(q), slips:S, why }));
}
const an3 = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;
/* ---------- the area of the face ---------- */
function bArea(level){
  const q = bQ("A", { ok:(x, R) => level !== "sweet" || SF.isInt(R.A) && R.V <= 300 }); if(!q) return null; const R = SF.derive(q), u = R.u, L = q.L, V = R.V;
  return ONE(sModel(q, R, "cut", "solid", { cat:"sm-area", key:"area:" + q.c, unit:u + "²", pre:"Area =", ans:R.A, dp:null, tips:{ cut:(done, s) => s }, q:`This prism is ${n1(L)} ${u} long, and its volume is ${n1(V)} ${u}³. What is the area of its front face?`, pic:bPic5(q), slips:[{ x:V * L, msg:"Multiplying makes the number much bigger. Share the volume between the slices." }, { x:V - L, msg:"The volume is the area MULTIPLIED by the length, so divide." }, { x:2 * R.A, msg:"The area is just the volume divided by the length." }, { x:R.A / 2, msg:"There is nothing to halve: the volume divided by the length is the area." }], why:() => `Each slice is 1 ${u} thick, and there are ${n1(L)} of them: ${n1(V)} ÷ ${n1(L)} = ${n1(R.A)} ${u}².` }));
}
/* ---------- the edge of a cube ---------- */
function bEdge(level){
  if(level === "spicy" || level === "medium" && Math.random() < .5){ const [n, a, e, u, cm] = pick([[1, "L", 10, "cm", 1000], [8, "L", 20, "cm", 8000], [27, "L", 30, "cm", 27000], [64, "L", 40, "cm", 64000], [125, "mL", 5, "cm", 125], [216, "mL", 6, "cm", 216], [343, "mL", 7, "cm", 343], [27, "kL", 3, "m", 27], [8, "kL", 2, "m", 8]]), u3 = u === "m" ? "m³" : "cm³";
    return ONE({ cat:"sm-edge", key:"edge:" + n + a, unit:u, pre:"Edge =", ans:e, dp:null, q:`A container is a cube. It holds ${n1(n)} ${a} when it is full. How long is each edge inside it, in <b>${u === "m" ? "metres" : "centimetres"}</b>?`, slips:[{ x:Math.cbrt(n), msg:`Change ${n1(n)} ${a} to cubic centimetres first.` }, { x:cm / 3, msg:"The three edges are multiplied, not added, so don’t divide by 3." }, { x:Math.sqrt(cm), msg:"A cube has three directions. Find a number that is multiplied by itself, and by itself again." }, { x:n / 3, msg:"The three edges are multiplied, not added, so don’t divide by 3." }].filter(z => Math.abs(z.x - e) > 1e-6), why:() => `${n1(n)} ${a} fills ${n1(cm)} ${u3}. ${e} × ${e} × ${e} = ${n1(cm)}, so each edge is ${e} ${u}.` }); }
  const q = bQ("e", { set:{ s5:"box" }, ok:x => level === "sweet" ? x.e <= 5 && x.e > 2 : x.e >= 5 }); if(!q) return null; const R = SF.derive(q), u = R.u, V = R.V, e = q.e;
  return ONE(sModel(q, R, "solid", "solid", { cat:"sm-edge", key:"edge", unit:u, pre:"Edge =", ans:e, dp:null, q:`This cube has a volume of ${n1(V)} ${u}³. How long is each edge?`, pic:bPic5(q), slips:[{ x:V / 3, msg:"The three edges are multiplied, not added, so don’t divide by 3." }, { x:V / 6, msg:"Six is for the faces. The volume is edge × edge × edge." }, { x:Math.sqrt(V), msg:"A cube has three directions. Find a number that is multiplied by itself, and by itself again." }, { x:V / 2, msg:"Find a number that makes the volume when three of it are multiplied." }, { x:V / 12, msg:"Twelve is how many edges it has. The volume is edge × edge × edge." }], why:() => `${e} × ${e} × ${e} = ${n1(V)}, so each edge is ${e} ${u}. That is the cube root of ${n1(V)}.` }));
}
/* ---------- the height of a cylinder ---------- */
function bCan(level){
  const q = bQ("ch", { ok:x => x.r > 1 && x.h !== x.r }); if(!q) return null; const R = SF.derive(q), u = R.u, Vg = R.Vg, r = q.r, h = q.h, A = PIN * r * r, vt = SF.fx(Vg, 1);
  return ONE(sModel(q, R, "base", "solid", { cat:"sm-can", key:"can", unit:u, pre:"Height =", ans:Vg / A, dp:1, q:`The volume of this cylinder is ${vt} ${u}³. Find its height, to 1 decimal place.`, pic:bPic5(q), slips:[{ x:Vg / PIN * r * r, msg:`Put brackets around π × ${r}², or the calculator divides by π and then multiplies.` }, { x:Vg / (PIN * 2 * r), msg:`${r}² means ${r} × ${r}, not ${r} × 2.` }, { x:Vg / (PIN * r), msg:"Square the radius: the area of a circle is π × r²." }, { x:Vg / (r * r), msg:"Don’t forget the π in the area of the circle." }, { x:Vg / (4 * A), msg:`The radius is ${r} ${u}. Don’t double it.` }, { x:Vg * A, msg:"Multiplying makes the number much bigger. Divide the volume instead." }, { x:A, msg:"That is the area of the circle. Now divide the volume by it." }], why:() => `The area of the circle is π × ${r}² ≈ ${SF.fx(A, 1)} ${u}². ${vt} ÷ (π × ${r}²) ≈ ${n1(rd(Vg / A, 1))}, so the height is about ${n1(rd(Vg / A, 1))} ${u}.` }));
}
/* ---------- the radius of a cylinder ---------- */
function bRad(level){
  const q = bQ("cr", { ok:x => x.r > 2 && x.h !== x.r }); if(!q) return null; const R = SF.derive(q), u = R.u, Vg = R.Vg, h = q.h, rr = Vg / PIN / h, r = Math.sqrt(rr), dia = level === "spicy" && Math.random() < .4, vt = SF.fx(Vg, 1);
  return ONE(sModel(q, R, "<ans", "solid", { cat:"sm-rad", key:"rad" + dia, unit:u, pre:dia ? "Diameter =" : "Radius =", ans:dia ? 2 * r : r, dp:1, q:`The volume of this cylinder is ${vt} ${u}³. Find its <b>${dia ? "diameter" : "radius"}</b>, to 1 decimal place.`, pic:dia ? bPic5(Object.assign({}, q, { giv:"d" }), { v:{ rad:false } }) : bPic5(q), same:!dia, slips:[{ x:rr, msg:"That is the radius squared. Take the square root." }, { x:rr / 2, msg:"Halving undoes doubling, not squaring. Take the square root." }, { x:Math.sqrt(Vg / h), msg:"Divide by π as well, before the square root." }, { x:Vg / h / PIN / PIN, msg:"Divide by the height and by π, then take the square root." }, { x:Vg / h, msg:"That is the area of the circle. Divide by π, then take the square root." }, dia ? { x:r, msg:"That is the radius. The question asks for the diameter." } : { x:2 * r, msg:"That is the diameter. The radius is half of it." }], why:() => `Area of the circle: ${vt} ÷ ${h} ≈ ${SF.fx(Vg / h, 1)} ${u}². Radius²: divide by π, ≈ ${n1(rd(rr, 1))}. The square root is about ${n1(rd(r, 1))} ${u}${dia ? `, so the diameter is about ${n1(rd(2 * r, 1))} ${u}` : ""}.` }));
}
/* ---------- a length on the face ---------- */
function bFace(level){
  for(let t = 0; t < 60; t++){ const q = sQ(2, { set:{ s2:"pr" }, ok:x => x.c === "tri" }); if(!q) return null; const R = SF.derive(q), p = q.p, u = R.u, V = R.V, L = q.L; if(p.h === p.b) continue;
    const mq = { tab:5, k:"A", c:"tri", p, L, fr:"front", u }; q.fr = "front"; const pic = sPic(q, "solid", { scn:{ say:{ Lf1:"?" } }, aria:"A triangular prism, with a question mark on the height of the triangle" });
    return ONE(sModel(mq, SF.derive(mq), "cut", "solid", { cat:"sm-face", key:"face", after:true, unit:u, pre:"Height =", ans:p.h, dp:null, same:false, q:`The volume of this triangular prism is ${n1(V)} ${u}³. Find the perpendicular height of the triangle.`, pic, slips:[{ x:p.h / 2, msg:"The triangle is half of its base × height, so double the area before you divide by the base." }, { x:R.A, msg:"That is the area of the triangle. Now find its height." }, { x:V / p.b, msg:`Divide by the length, ${n1(L)} ${u}, first.` }, { x:p.h * 4, msg:"Undo the ½ by multiplying by 2, not by 4." }, { x:2 * V / p.b, msg:`Divide by the length, ${n1(L)} ${u}, as well.` }], why:() => `Area of the triangle: ${n1(V)} ÷ ${n1(L)} = ${n1(R.A)} ${u}². ½ × ${n1(p.b)} × height = ${n1(R.A)}, so the height is 2 × ${n1(R.A)} ÷ ${n1(p.b)} = ${n1(p.h)} ${u}.` })); }
  return null;
}
/* ---------- the same volume in another shape ---------- */
function bSame(level, k0){
  const k = k0 || pick(level === "medium" ? ["prism", "box"] : ["can", "cubes", "prism"]);
  if(k === "prism"){ const [w, d, h, A, L] = pick([[8, 6, 5, 20, 12], [10, 6, 4, 16, 15], [9, 8, 5, 24, 15], [12, 5, 4, 15, 16], [10, 9, 2, 12, 15], [6, 6, 6, 18, 12]]), V = w * d * h; return ONE({ cat:"sm-same", key:"same:prism", unit:"cm", pre:"Length =", ans:L, dp:null, q:`A block of clay is ${w} cm by ${d} cm by ${h} cm. All of the clay is used to make a prism with a cross-section of ${A} cm². How long is the prism?`, slips:[{ x:V, msg:"That is the volume of the clay. Now divide it by the area of the cross-section." }, { x:V * A, msg:"Divide the volume by the area of the cross-section." }, { x:w * d / A, msg:"Find the volume of the whole block first." }, { x:h, msg:"The cross-section is different, so the length changes." }], why:() => `The volume stays the same: ${w} × ${d} × ${h} = ${V} cm³. ${V} ÷ ${A} = ${L} cm.` }); }
  if(k === "box"){ const [w, d, h, w2, d2] = pick([[10, 8, 6, 12, 5], [12, 10, 6, 16, 9], [9, 8, 10, 12, 12], [15, 10, 6, 20, 9], [10, 10, 9, 15, 12], [8, 6, 10, 12, 10]]), V = w * d * h, y = V / (w2 * d2); return ONE({ cat:"sm-same", key:"same:box", unit:"cm", pre:"Depth =", ans:y, dp:null, q:`A box with a base ${w} cm by ${d} cm is full of sand, and it is ${h} cm high. The sand is poured into another box with a base ${w2} cm by ${d2} cm. How deep is the sand there?`, slips:[{ x:V, msg:"That is the volume of the sand. Now divide it by the area of the new base." }, { x:h, msg:"The base is a different size, so the depth changes." }, { x:V / w2, msg:`Divide by ${d2} as well: the new base is ${w2} × ${d2}.` }, { x:V / d2, msg:`Divide by ${w2} as well: the new base is ${w2} × ${d2}.` }], why:() => `Volume: ${w} × ${d} × ${h} = ${n1(V)} cm³. New base: ${w2} × ${d2} = ${w2 * d2} cm². ${n1(V)} ÷ ${w2 * d2} = ${n1(y)} cm.` }); }
  if(k === "cubes"){ const [e, w, d, h] = pick([[2, 12, 8, 6], [3, 18, 12, 9], [2, 20, 10, 4], [4, 24, 12, 8], [5, 30, 20, 10]]), n = w * d * h / e ** 3; return ONE({ cat:"sm-same", key:"same:cubes", int:true, dp:null, unit:"", pre:"Cubes =", ans:n, hint:"Type a whole number.", q:`A block of cheese is ${w} cm by ${d} cm by ${h} cm. It is cut into cubes with edges of ${e} cm, and none is left over. How many cubes are there?`, slips:[{ x:w * d * h / e, msg:"Each cube is that long in three directions: divide by its volume." }, { x:w * d * h / e / e, msg:"Each cube is that long in three directions, not two." }, { x:w * d * h, msg:"That many cubes would have edges of 1 cm." }, { x:w * d * h / (3 * e), msg:`The volume of each cube is ${e} × ${e} × ${e}, not 3 × ${e}.` }], why:() => `Along the block: ${w} ÷ ${e} = ${w / e}, ${d} ÷ ${e} = ${d / e} and ${h} ÷ ${e} = ${h / e}. ${w / e} × ${d / e} × ${h / e} = ${n} cubes.` }); }
  const [w, d, h, r] = pick([[10, 8, 6, 4], [12, 10, 5, 5], [10, 10, 10, 6], [15, 8, 4, 3], [20, 10, 6, 7]]), V = w * d * h, y = V / (PIN * r * r); return ONE({ cat:"sm-same", key:"same:can", unit:"cm", pre:"Height =", ans:y, dp:1, q:`A block of wax is ${w} cm by ${d} cm by ${h} cm. It is melted and made into one candle, a cylinder with a radius of ${r} cm. How high is the candle, to 1 decimal place?`, slips:[{ x:V / (PIN * 2 * r), msg:`${r}² means ${r} × ${r}, not ${r} × 2.` }, { x:V / PIN * r * r, msg:`Put brackets around π × ${r}², or the calculator divides by π and then multiplies.` }, { x:V / (4 * PIN * r * r), msg:`${r} cm is the radius already.` }, { x:V / (r * r), msg:"Don’t forget the π in the area of the circle." }], why:() => `Volume: ${w} × ${d} × ${h} = ${n1(V)} cm³. ${n1(V)} ÷ (π × ${r}²) ≈ ${SF.fx(y, 1)} cm.` });
}
/* ---------- which working? ---------- */
function bWhich(level){
  if(level === "mild" || Math.random() < .4){ const q = bQ("h", { ok:(x, R) => R.V > 40 }); if(!q) return null; const R = SF.derive(q), V = n1(R.V), w = n1(q.w), d = n1(q.d);
    return MC(sModel(q, R, "base", "solid", { cat:"sm-which", key:"which:h", vals:[q.h, R.V * R.A, R.V / (q.w + q.d), R.V - R.A], two:true, q:`The volume of this box is ${V} ${R.u}³. Which working gives its height?`, pic:bPic5(q), opts:[`${V} ÷ (${w} × ${d})`, `${V} × ${w} × ${d}`, `${V} ÷ (${w} + ${d})`, `${V} − ${w} × ${d}`], whys:[null, "Multiplying again makes the number much bigger.", "Multiply the two lengths to find the area of the base.", "The base is multiplied by the height, so undo it by dividing."], why:() => `The base is ${w} × ${d} = ${n1(R.A)}. Divide the volume by it: ${V} ÷ ${n1(R.A)} = ${n1(q.h)} ${R.u}.` })); }
  const q = bQ("ch", { ok:x => x.r > 2 }); if(!q) return null; const R = SF.derive(q), V = SF.fx(R.Vg, 1), r = q.r, A = PIN * r * r;
  return MC(sModel(q, R, "base", "solid", { cat:"sm-which", key:"which:c", vals:[R.Vg / A, R.Vg / PIN * r * r, R.Vg / (2 * PIN * r), R.Vg * A], two:true, q:`The volume of this cylinder is ${V} ${R.u}³. Which working gives its height?`, pic:bPic5(q), opts:[`${V} ÷ (π × ${r}²)`, `${V} ÷ π × ${r}²`, `${V} ÷ (2 × π × ${r})`, `${V} × π × ${r}²`], whys:[null, "Without brackets, this divides by π and then multiplies by the radius squared.", "2 × π × r is the distance around the circle. Its area is π × r².", "Multiplying again makes the number much bigger."], why:() => `Divide the volume by the area of the circle, all of it: ${V} ÷ (π × ${r}²) ≈ ${n1(q.h)} ${R.u}.` }));
}
/* ---------- spot the mistake ---------- */
function bMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(level === "mild" ? ["third", "one"] : level === "medium" ? ["third", "brac"] : ["half", "brac", "unit"]);
  if(k === "third"){ const e = pick([3, 4, 5, 6, 9]), V = e ** 3; if(V % 3 && e < 4) return null; const q = { tab:5, k:"e", e, u:"cm" }; return MC(sModel(q, SF.derive(q), "solid", "solid", { cat:"sm-mis", key:"m:third", two:true, q:`The volume of this cube is ${V} cm³. ${who} works out ${V} ÷ 3 ${V % 3 ? "≈" : "="} ${n1(rd(V / 3, 1))} and says that each edge is ${n1(rd(V / 3, 1))} cm. What went wrong?`, pic:bPic5(q), opts:["The three edges are multiplied, so find the cube root", "Nothing: that is right", "It should be divided by 6, because a cube has 6 faces", "It should be divided by 2"], why:() => `${e} × ${e} × ${e} = ${V}, so each edge is ${e} cm.` })); }
  if(k === "one"){ const q = bQ("h", { ok:(x, R) => R.V > 40 && x.w !== x.d }); if(!q) return null; const R = SF.derive(q), b = R.V / q.w; return MC(sModel(q, R, "base", "solid", { cat:"sm-mis", key:"m:one", two:true, q:`The volume of this box is ${n1(R.V)} ${R.u}³. ${who} says that its height is ${n1(R.V)} ÷ ${n1(q.w)} = ${n1(rd(b, 2))} ${R.u}. What went wrong?`, pic:bPic5(q), opts:[`Divide by ${n1(q.d)} as well: the base is ${R.aT}`, "Nothing: that is right", "It should be multiplied, not divided", `Take away ${n1(q.d)} as well`], why:() => `The base is ${R.aT} = ${n1(R.A)} ${R.u}². ${n1(R.V)} ÷ ${n1(R.A)} = ${n1(q.h)} ${R.u}.` })); }
  if(k === "brac"){ const q = bQ("ch", { ok:x => x.r > 1 }); if(!q) return null; const R = SF.derive(q), V = SF.fx(R.Vg, 1), r = q.r; return MC(sModel(q, R, "base", "solid", { cat:"sm-mis", key:"m:brac", two:true, q:`The volume of this cylinder is ${V} ${R.u}³. For its height, ${who} types ${V} ÷ π × ${r}² on a calculator and gets ${n1(rd(R.Vg / PIN * r * r, 1))} ${R.u}. What went wrong?`, pic:bPic5(q), opts:[`π × ${r}² needs brackets around it`, "Nothing: that is right", "The radius should be doubled first", "The volume should be halved first"], why:() => `${V} ÷ (π × ${r}²) ≈ ${n1(q.h)} ${R.u}. Without the brackets, the calculator divides by π and then multiplies by ${r * r}.` })); }
  if(k === "half"){ const q = bQ("cr", { ok:x => x.r > 2 }); if(!q) return null; const R = SF.derive(q), V = SF.fx(R.Vg, 1), rr = rd(R.Vg / PIN / q.h, 1); return MC(sModel(q, R, "solid", "solid", { cat:"sm-mis", key:"m:half", two:true, q:`The volume of this cylinder is ${V} ${R.u}³. ${who} works out ${V} ÷ ${q.h} ÷ π ≈ ${n1(rr)}, then says that the radius is ${n1(rr)} ÷ 2 = ${n1(rd(rr / 2, 2))} ${R.u}. What went wrong?`, pic:bPic5(q), opts:["Take the square root: halving doesn’t undo a square", "Nothing: that is right", "It should not be divided by π", `${n1(rr)} is already the radius`], why:() => `Radius² ≈ ${n1(rr)}, so the radius is its square root, about ${n1(q.r)} ${R.u}.` })); }
  const [n, e] = pick([[8, 20], [27, 30], [64, 40]]); return MC({ cat:"sm-mis", key:"m:unit", two:true, q:`A container is a cube, and it holds ${n} L. ${who} says that each edge is ${e / 10} cm, because ${e / 10} × ${e / 10} × ${e / 10} = ${n}. What went wrong?`, opts:["The litres were not changed to cubic centimetres first", "Nothing: that is right", `It should be ${n} ÷ 3`, "The square root should be used, not the cube root"], why:() => `${n} L = ${n1(n * 1000)} cm³, and ${e} × ${e} × ${e} = ${n1(n * 1000)}. Each edge is ${e} cm.` });
}
/* =====================================================================
   IN CONTEXT (scope mp) — Stack and Fill, tab 6. A fish tank, a concrete
   slab, rain on a roof, a rock lowered into water, pouring from a carton
   into a tray, and filling a pool: forwards, with a box for each step at
   Sweet and Mild, and backwards at Spicy. All contexts are made up.
   ===================================================================== */
const kQ = (k, o) => { const C = SF.CTX[k]; for(let t = 0; t < 200; t++){ const q = Object.assign({ tab:6, k }, C.mk(), { u:C.u }); if(o && o.fix) o.fix(q); if(SF.okQ(q).ok && (!o || !o.ok || o.ok(q, SF.derive(q)))) return q; } return null; };
const kPic = (q, o) => sPic(q, "solid", Object.assign({ W:500, H:260, u:14, mbox:null, aria:SF.CTX[q.k].nm }, o || {}));
const kMod = (q, R, stop, o) => sModel(q, R, stop || "<ans", "solid", Object.assign({ dp:null, pic:kPic(q) }, o || {}));
/* ---------- a fish tank ---------- */
function kTank(level){
  const back = level === "spicy", q = kQ("tank", { ok:(x, R) => SF.dpOf(R.lit) <= 1 }); if(!q) return null; const R = SF.derive(q), { w, d, h, g } = q, y = R.y, V = R.V, L = R.lit;
  const T = `A fish tank is ${w} cm long, ${d} cm wide and ${h} cm high. The water is ${g} cm below the top.`, why = () => `The water is ${h} ${MINUS} ${g} = ${y} cm deep. ${w} × ${d} × ${y} = ${n1(V)} cm³. 1 L is 1000 cm³: ${n1(V)} ÷ 1000 = ${n1(L)} L.`;
  if(level === "sweet") return MULTI(kMod(q, R, "<ans", { cat:"sk-tank", key:"tank", ans:[y, V, L], labs:["Depth of the water =", "Volume of the water =", "Capacity ="], units:["cm", "cm³", "L"], q:`${T} How deep is the water, what is its volume, and how many <b>litres</b> is that?`, slips:[[{ x:h, msg:"That is the height of the tank. The water isn’t that high." }, { x:g, msg:"That is the gap above the water." }], [{ x:w * d * h, msg:"The tank isn’t full. Use the depth of the water." }, { x:w * d * g, msg:"That is the empty part." }], [{ x:V, msg:"That is in millilitres. 1000 mL makes 1 L." }, { x:V / 100, msg:"1 L is 1000 cm³, so divide by 1000." }, { x:V * 1000, msg:"A litre is bigger than a cubic centimetre, so divide." }]], why }));
  if(back){ const L2 = L; return ONE(kMod(q, R, "solid", { cat:"sk-tank", key:"tank:back", after:true, unit:"cm", pre:"Gap =", ans:g, pic:kPic(q, { scn:{ say:{ Dg:"?" } } }), q:`A fish tank is ${w} cm long, ${d} cm wide and ${h} cm high. There are ${n1(L2)} L of water in it. How far below the top is the water?`, slips:[{ x:y, msg:"That is the depth of the water. The question asks for the gap above it." }, { x:L * 100 / (w * d), msg:"1 L is 1000 cm³, not 100." }, { x:L2 / (w * d), msg:"Change the litres to cubic centimetres first." }], why:() => `${n1(L2)} L = ${n1(V)} cm³. The water is ${n1(V)} ÷ (${w} × ${d}) = ${n1(y)} cm deep, so the gap is ${h} ${MINUS} ${n1(y)} = ${g} cm.` })); }
  return ONE(kMod(q, R, "<ans", { cat:"sk-tank", key:"tank", unit:"L", pre:"Water =", ans:L, q:`${T} How many <b>litres</b> of water are in the tank?`, slips:[{ x:w * d * h / 1000, msg:"The tank isn’t full. Use the depth of the water." }, { x:w * d * g / 1000, msg:"That is the empty part." }, { x:V, msg:"That is in millilitres. 1000 mL makes 1 L." }, { x:V / 100, msg:"1 L is 1000 cm³, so divide by 1000." }, { x:V * 1000, msg:"A litre is bigger than a cubic centimetre, so divide." }], why }));
}
/* ---------- a concrete slab ---------- */
function kSlab(level){
  const q = kQ("slab"); if(!q) return null; const R = SF.derive(q), { w, d, t, rate } = q, V = R.V, tm = R.t, T = `A concrete slab for a shed is ${n1(w)} m long, ${n1(d)} m wide and ${t} mm thick.`, V1 = `${n1(w)} × ${n1(d)} × ${n1(tm)} = ${n1(V)} m³`;
  if(level === "mild") return MULTI(kMod(q, R, "vol", { cat:"sk-slab", key:"slab", ans:[tm, V], labs:["Thickness =", "Volume ="], units:["m", "m³"], q:`${T} Change the thickness to metres, then find the volume of concrete.`, slips:[[{ x:t / 100, msg:"There are 1000 millimetres in a metre, not 100." }, { x:t / 10, msg:"That is in centimetres. There are 1000 mm in a metre." }, { x:t * 1000, msg:"A metre is bigger than a millimetre, so divide." }], [{ x:w * d * t, msg:"The thickness is still in millimetres." }, { x:w * d * t / 100, msg:"There are 1000 millimetres in a metre, not 100." }, { x:w * d, msg:"That is the area of the top. Multiply by the thickness too." }]], why:() => `${t} ÷ 1000 = ${n1(tm)} m. ${V1}.` }));
  if(level === "spicy"){ const V2 = pick([1.2, 1.5, 1.8, 2.4, 3]), th = pick([100, 120, 150]), A = rd(V2 * 1000 / th, 6), wd = pick([2, 2.5, 4, 3]); if(SF.dpOf(rd(A / wd, 6)) > 1) return null; return ONE({ cat:"sk-slab", key:"slab:back", unit:"m", pre:"Length =", ans:A / wd, dp:null, q:`A truck brings ${n1(V2)} m³ of concrete for a path. The path will be ${n1(wd)} m wide and ${th} mm thick. How long can the path be?`, slips:[{ x:V2 / (wd * th), msg:`The thickness is in millimetres. Change it to metres first: ${n1(th / 1000)} m.` }, { x:A, msg:"That is the area of the path. Divide by its width as well." }, { x:V2 * 100 / th / wd, msg:"There are 1000 millimetres in a metre, not 100." }, { x:V2 * wd * th / 1000, msg:"Divide the volume by the other two lengths. Don’t multiply." }], why:() => `${th} mm = ${n1(th / 1000)} m. ${n1(V2)} ÷ (${n1(wd)} × ${n1(th / 1000)}) = ${n1(A / wd)} m.` }); }
  return ONE(kMod(q, R, "<ans", { cat:"sk-slab", key:"slab", money:true, unit:"", post:"", pre:"Cost =", ans:R.cost, q:`${T} Concrete costs $${rate} for each cubic metre. How much does the concrete cost?`, slips:[{ x:w * d * t * rate, msg:"The thickness is still in millimetres. Change it to metres first." }, { x:w * d * t / 100 * rate, msg:"There are 1000 millimetres in a metre, not 100." }, { x:w * d * rate, msg:"That uses only the area. Multiply by the thickness too." }, { x:V, msg:"That is the volume. Multiply it by the cost of each cubic metre." }], why:() => `${t} mm = ${n1(tm)} m. ${V1}. ${n1(V)} × $${rate} = ${SF.money(R.cost)}.` }));
}
/* ---------- rain on a roof ---------- */
function kRain(level){
  const q = kQ("rain"); if(!q) return null; const R = SF.derive(q), { w, d, mm, r } = q, V = R.V, L = R.lit, T = `${mm} mm of rain falls on a flat roof that is ${w} m long and ${d} m wide.`;
  if(level === "spicy") return ONE(kMod(q, R, "solid", { cat:"sk-rain", key:"rain:up", after:true, unit:"cm", pre:"Rise =", ans:R.up * 100, pk:null, dp:0, q:`${T} All of the water runs into a tank, a cylinder with a radius of ${n1(r)} m. How far does the water level in the tank rise? Give your answer to the nearest centimetre.`, slips:[{ x:R.up, msg:"That is in metres. Change it to centimetres." }, { x:R.up * 1000, msg:"That is in millimetres. The question asks for centimetres." }, { x:mm / 10, msg:"The tank is much smaller than the roof, so the water rises more than the rain." }, { x:V / (2 * PIN * r) * 100, msg:"Divide by the area of the circle, π × r²." }, { x:V / (4 * PIN * r * r) * 100, msg:`The radius is ${n1(r)} m. Don’t double it.` }], why:() => `Rain: ${w} × ${d} × ${n1(R.t)} = ${n1(V)} m³. In the tank: ${n1(V)} ÷ (π × ${n1(r)}²) ≈ ${SF.fx(R.up, 3)} m, about ${SF.fx(R.up * 100, 0)} cm.` }));
  const S = [{ x:w * d * mm * 1000, msg:"The rain is in millimetres. Change it to metres first." }, { x:V, msg:"That is in cubic metres. Each one holds 1000 L." }, { x:w * d * mm / 100, msg:"There are 1000 millimetres in a metre." }, { x:L / 10, msg:"1 m³ holds 1000 L, not 100." }, { x:L * 10, msg:"There are 1000 millimetres in a metre, not 100." }], why = () => `${mm} mm = ${n1(R.t)} m. ${w} × ${d} × ${n1(R.t)} = ${n1(V)} m³. 1 m³ holds 1000 L, so it is ${n1(L)} L.`;
  if(level === "mild") return MULTI(kMod(q, R, "vol", { cat:"sk-rain", key:"rain", ans:[V, L], labs:["Volume of rain =", "Capacity ="], units:["m³", "L"], q:`${T} All of the water runs into a tank. What is the volume of the water, and how many <b>litres</b> is it?`, only:["solid", "one", "vol", "ans"], scn:{ skip:["rr"] }, pic:kPic(q, { scn:{ skip:["rr"] } }), slips:[[{ x:w * d * mm, msg:`The rain is in millimetres: ${mm} mm is ${n1(R.t)} m.` }, { x:w * d * mm / 100, msg:"There are 1000 millimetres in a metre, not 100." }], S.slice(1)], why }));
  return ONE(kMod(q, R, "vol", { cat:"sk-rain", key:"rain", unit:"L", pre:"Water =", ans:L, only:["solid", "one", "vol", "ans"], scn:{ skip:["rr"] }, pic:kPic(q, { scn:{ skip:["rr"] } }), q:`${T} All of the water runs into a tank. How many <b>litres</b> go into the tank?`, slips:S, why }));
}
/* ---------- a rock in the water ---------- */
function kRise(level){
  const q = kQ("rise", { ok:(x, R) => level !== "sweet" || SF.isInt(x.up) }); if(!q) return null; const R = SF.derive(q), { w, d, y, up } = q, V = R.V, y2 = n1(y + up), T = `A tank has a base ${w} cm by ${d} cm, and the water in it is ${y} cm deep.`, why = () => `The water rises ${y2} ${MINUS} ${y} = ${n1(up)} cm. ${w} × ${d} × ${n1(up)} = ${n1(V)} cm³, and that is the volume of the rock.`;
  if(level === "spicy") return ONE(kMod(q, R, "solid", { cat:"sk-rise", key:"rise:back", after:true, unit:"cm", pre:"New depth =", ans:y + up, q:`${T} A rock with a volume of ${n1(V)} cm³ is lowered in until it is under the water. How deep is the water now?`, slips:[{ x:up, msg:`That is how far the water rises. It was ${y} cm deep already.` }, { x:y, msg:"The rock takes up space, so the water rises." }, { x:y - up, msg:"The rock takes up space, so the water goes up, not down." }], why:() => `${n1(V)} ÷ (${w} × ${d}) = ${n1(up)} cm, so the water rises ${n1(up)} cm: ${y} + ${n1(up)} = ${y2} cm.` }));
  const S = [{ x:w * d * (y + up), msg:"That is the water and the rock together. Use only how far the water rises." }, { x:w * d * y, msg:"That is the water. The rock is what pushed the level up." }, { x:up, msg:"That is how far the water rises. Multiply it by the area of the base." }, { x:w * d, msg:"That is the area of the base. Multiply it by how far the water rises." }], q0 = `${T} A rock is lowered in until it is under the water, and the level rises to ${y2} cm.`;
  if(sEarly(level)) return MULTI(kMod(q, R, "up", { cat:"sk-rise", key:"rise", ans:[up, V], labs:["The water rises by", "Volume of the rock ="], units:["cm", "cm³"], q:`${q0} How far does the water rise, and what is the <b>volume of the rock</b>?`, slips:[[{ x:y + up, msg:"That is the new depth. How much higher is it than before?" }], S], why }));
  return ONE(kMod(q, R, "up", { cat:"sk-rise", key:"rise", unit:"cm³", pre:"Rock =", ans:V, q:`${q0} What is the volume of the rock?`, slips:S, why }));
}
/* ---------- from a carton to a tray ---------- */
function kPour(level){
  const q = kQ("pour"); if(!q) return null; const R = SF.derive(q), { a, h, w, d } = q, V = R.V;
  return ONE(kMod(q, R, level === "mild" ? "vol" : "vol", { cat:"sk-pour", key:"pour", unit:"cm", pre:"Depth =", ans:R.y, q:`A full carton of milk has a square base ${a} cm by ${a} cm, and it is ${h} cm high. All of the milk is poured into a tray with a base ${w} cm by ${d} cm. How deep is the milk in the tray?`, slips:[{ x:V, msg:"That is the volume of the milk. Now divide it by the area of the tray’s base." }, { x:h, msg:"The tray is wider than the carton, so the milk isn’t as deep." }, { x:V / w, msg:`Divide by ${d} as well: the base of the tray is ${w} × ${d}.` }, { x:V / d, msg:`Divide by ${w} as well: the base of the tray is ${w} × ${d}.` }, { x:a * h / (w * d), msg:`The base of the carton is ${a} × ${a}.` }], why:() => `Milk: ${a} × ${a} × ${h} = ${n1(V)} cm³. Tray: ${w} × ${d} = ${n1(R.A)} cm². ${n1(V)} ÷ ${n1(R.A)} = ${n1(R.y)} cm.` }));
}
/* ---------- filling a pool ---------- */
function kFill(level){
  const early = sEarly(level), q = kQ("fill", { ok:(x, R) => early || SF.isInt(R.min) && SF.dpOf(rd(R.val, 6)) <= 1 }) || kQ("fill"); if(!q) return null; const R = SF.derive(q), { w, d, h, rate } = q, V = R.V, L = R.lit, T = `A swimming pool is a rectangular prism ${n1(w)} m long, ${n1(d)} m wide and ${n1(h)} m deep.`, V1 = `${n1(w)} × ${n1(d)} × ${n1(h)} = ${n1(V)} m³`;
  if(early) return MULTI(kMod(q, R, "vol", { cat:"sk-fill", key:"fill", ans:[V, L], labs:["Volume =", "Capacity ="], units:["m³", "L"], only:["solid", "vol", "lit"], tips:{ solid:() => "The pool is a rectangular prism. Find its volume first, then change it to litres." }, q:`${T} What is its volume, and how many <b>litres</b> does it hold?`, slips:[[{ x:w * d, msg:"That is the area of the base. Multiply by the depth as well." }, { x:w + d + h, msg:"Multiply the three lengths. Don’t add them." }], [{ x:V, msg:"1 m³ holds 1000 L, so there are many more litres than cubic metres." }, { x:V * 100, msg:"1 m³ holds 1000 L, not 100." }, { x:V / 1000, msg:"A litre is smaller than a cubic metre, so multiply." }]], why:() => `${V1}. 1 m³ holds 1000 L: ${n1(V)} × 1000 = ${n1(L)} L.` }));
  const hrs = rd(R.val, 1), ex = Math.abs(hrs - R.val) < 1e-6;
  if(level === "spicy"){ const H = pick([8, 10, 12, 16, 20]), x = L / (H * 60); return ONE(kMod(q, R, "solid", { cat:"sk-fill", key:"fill:rate", after:true, only:["solid", "vol", "lit"], unit:"L each minute", pre:"Rate =", ans:x, dp:1, q:`${T} It has to be filled in ${H} hours. How many litres have to go in each minute? Give your answer to 1 decimal place.`, slips:[{ x:L / H, msg:"That is litres each hour. Divide by 60 as well." }, { x:V / (H * 60), msg:"That is cubic metres each minute. 1 m³ holds 1000 L." }, { x:L / (H * 100), msg:"There are 60 minutes in an hour." }, { x:L / 60, msg:`That would fill it in 1 hour. It takes ${H} hours.` }], why:() => `${V1} = ${n1(L)} L. ${H} hours = ${H * 60} minutes. ${n1(L)} ÷ ${H * 60} ≈ ${SF.fx(x, 1)} L each minute.` })); }
  return ONE(kMod(q, R, "min", { cat:"sk-fill", key:"fill:time", unit:"hours", pre:"Time =", ans:R.val, dp:ex ? null : 1, q:`${T} A hose puts in ${rate} litres each minute. How many <b>hours</b> does it take to fill the pool?${ex ? "" : " Give your answer to 1 decimal place."}`, slips:[{ x:R.min, msg:"That is in minutes. There are 60 minutes in an hour." }, { x:V / rate, msg:"The hose is measured in litres, so change the volume to litres first." }, { x:R.min / 100, msg:"There are 60 minutes in an hour, not 100." }, { x:V / rate / 60, msg:"The hose is measured in litres, so change the volume to litres first." }], why:() => `${V1} = ${n1(L)} L. ${n1(L)} ÷ ${rate} ${ex ? "=" : "≈"} ${SF.isInt(R.min) ? n1(R.min) : SF.fx(R.min, 0)} minutes. ÷ 60 ${ex ? "=" : "≈"} ${n1(hrs)} hours.` }));
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers, views to choose, areas given or a box for every
   step; Mild, the area first, diameters, one unit into another; Medium,
   views to draw, decimals, every step together, back to a length; Spicy,
   buildings from their views, mixed units, exact answers, and contexts
   worked backwards. Within a paper no two questions in a row are the
   same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof vView === "function") PLANS_Q.vp = {
  sweet:[L_(vView, "front"), pLayer, L_(vView, "top"), pSlice, vCount, L_(pBase, "tri"), pBox, L_(vView, "top"), pMis, ANY(L_(pBase, "trap"), L_(pBase, "ell"))],
  mild:[L_(vView, "right"), pBox, vPlan, L_(pPrism, "tri"), vCount, pSlice, vComb, ANY(L_(pPrism, "trap"), L_(pPrism, "ell")), vFrom, ANY(pMis, pWhich)],
  medium:[L_(vDraw, "front"), pPrism, L_(vDraw, "right"), pWhich, vSolid, pDbl, vBuild, pPrism, L_(vDraw, "top"), pMis],
  spicy:[vDraw, L_(pPrism, "para"), L_(vLim, "most"), pDbl, L_(vPlan, true), L_(pPrism, "ell"), vBuild, L_(vLim, "few"), pMis, L_(pPrism, "trap")]
};
if(typeof cVol === "function") PLANS_Q.cc = {
  sweet:[cFill, uCube, cBase, uCap, cVol, uPick, L_(cFill, "ml"), uCap, cBase, cVol],
  mild:[L_(cVol, "r"), uVol, L_(cVol, "d"), uPick, cWhich, uCan, cTwo, uCap, cMis, uShare],
  medium:[L_(cVol, "d"), uVol, uCan, cSheet, uBig, cDbl, cMis, uCap, cVol, uShare],
  spicy:[cVol, uCan, cSheet, uVol, cTwo, uBig, uShare, cDbl, cMis, cVol]
};
if(typeof bLayer === "function") PLANS_Q.mp = {
  sweet:[bLayer, kTank, bBox, kRise, bEdge, bArea, kFill, bBox, bLayer, kRise],
  mild:[bBox, kSlab, bLen, kRise, bEdge, kFill, bArea, bMis, kRain, bWhich],
  medium:[bLen, kTank, bCan, kSlab, bSame, kPour, bEdge, kFill, bMis, ANY(kRain, bWhich)],
  spicy:[bRad, kRain, bFace, kRise, bSame, kTank, bEdge, kFill, bMis, ANY(kSlab, bRad)]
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
/* the same solid never twice on a paper either: one question must not work out another */
const geoOf = it => it.mq && it.mq.tab !== 4 ? JSON.stringify([it.mq.H, it.mq.p, it.mq.c && it.mq.L ? it.mq.c : null, it.mq.w, it.mq.d, it.mq.r, it.mq.h, it.mq.e, it.mq.L]) : null;
const MIXPAT = ["vp", "cc", "mp", "vp", "mp", "cc", "vp", "cc", "mp", "vp"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["vp", "cc", "mp"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => { const it = tryMake(mk(k, f), true) || tryMake(mk(k, f), false); if(it && it.key) keys.add(it.key); return it; }).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)) && !geos.has(geoOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)) && !geos.has(geoOf(x)));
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
  /* Medium: the model on request. Spicy: only after checking. Work on the board is there at every level */
  out.forEach(it => { if(!it.mq || it.work || it.noGate) return; if(level === "medium" && !it.after) it.gate = true; if(level === "spicy") it.after = true; });
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine, its steps, its board, and
   the cards it puts on top of it.
   The steps that ask the class (a vote, a slider) aren't part of the
   model. A step the student WORKS ON (click the cross-section, build
   with cubes) stays live until it is right; the tool's own hands do the choosing, and what
   the student has done is kept with the question.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* the model waits: until it is asked for (Medium); or (it.after: Spicy, and a question the model would answer) until the question is checked, and then the card has the whole width until then */
const gated = it => !!(it && it.mq && !it.settled && (it.after || (it.gate && !it.modelOpen)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  /* the face comes first: until it is chosen, the model waits */
  if(MQ.hf && !MQ.preOK) return E.IDX.faceq != null ? E.IDX.faceq : 1;
  if(typeof MQ.stop === "string" && MQ.stop[0] === "<"){ const a = E.IDX[MQ.stop.slice(1)]; return a > 1 ? a - 1 : 1; }
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
const openStep = it => { const s0 = it.steps[0]; return !(s0.last || s0.skipped); };
let stSeen = null;
const AFTERS = { saf:["form", "last", "name", "wrong", "line"] };
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  /* the slices play by themselves (auto), so they are part of the model; what follows the answer in a lesson isn't */
  const keep = st.filter((s, i) => i === 0 || (only ? only.includes(s.id) : (!s.live || s.auto || live.includes(s.id)) && !AFTERS[MQ.eng].includes(s.id)));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; });
  /* choosing the face comes straight after the solid */
  if(live.includes("faceq")){ const s0 = keep.find(s => s.id === "solid"), at = Math.max(1, keep.indexOf(s0) + 1); keep.splice(at, 0, { id:"faceq", t:"Which face?", tip:"Slice the prism in your mind. Which face would every slice match?", w:[], dur:600, live:true, v:Object.assign({}, s0.v, { hi:null }) }); }
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  stSeen = E.ST;
}
/* what the student has done on the board belongs to the question: kept on it, and put back when it comes back */
const WS = ["fvs", "live", "looks", "pick"];
function keepWork(){ if(!MQ || !E || !MQ.mq || E !== ENG[MQ.eng] || E.S.q !== MQ.mq) return; MQ.ws = {}; WS.forEach(k => { MQ.ws[k] = E.S[k]; }); }
/* the tool's listeners: only for the tool on the board, only on a live step, only while the question is open */
function boardLive(eng, id){
  if(!E || !MQ || E !== ENG[eng] || gated(MQ)) return false;
  if(id === "bOv") return true;
  const st = E.ST[MS.step]; return !!st && MQ.keepLive.includes(st.id) && !MS.tw && MS.pr >= 1 && openStep(MQ) && !MQ.preOK;
}
/* the engine drew itself: a face clicked, a cube added, a slider moved */
function engineRedraw(){
  if(!E || !MQ || !MQ.mq) return;
  keepWork();
  if(MQ.hf && !MQ.preOK && !MQ.settled && E.S.pick && E.S.pick !== MQ.preLast){ chose(MQ, E.S.pick); return; }
  paintModel();
}
/* THE FACE COMES FIRST: the cross-section opens the answer; a side is refused with its reason. Nothing is scored, but the
   first choice is counted (faces:n/m) */
function chose(it, id, shown){
  it.preLast = id;
  if(it.preFirst == null) it.preFirst = !shown && id === it.hf.want;
  if(id === it.hf.want){ it.preOK = true; E.S.hv = null; it.preShown = !!shown; it.preMsg = { ok:true, h:shown ? `It is the green face. ${it.hf.ok}` : `<b>✓</b> ${it.hf.ok}` }; }
  else { it.preTries = (it.preTries || 0) + 1; it.preMsg = { ok:false, h:it.hf.no[id] || "Not that one. Look again." }; }
  if(cur() !== it) return;
  SCN = it.scn || null; if(E.reset) E.reset();
  paint(); if(!it.preOK) return;
  focusAnswer();
  setTimeout(() => { if(MQ === it && !MS.tw && MS.step === E.IDX.faceq && !it.settled) modelNext(); }, reduceMotion ? 0 : 1100);
}
function showHeight(){ const it = cur(); if(!it || !it.hf || it.preOK || !E) return; E.S.pick = it.hf.want; keepWork(); chose(it, it.hf.want, true); }
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  if(!picDirty) keepWork();
  picDirty = false;
  if(E && E.reset) E.reset();
  MQ = it; MS.tw = null; SCN = it && it.scn || null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, { pred:false, mis:false, alt:false, ans:"dec", dp:1 }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  freshen(S); if(it.ws) Object.assign(S, it.ws);
  E.buildSteps(); dropSteps(); if(E.reset) E.reset();
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  SCN = MQ && MQ.scn || null; E.S.step = MS.step; E.S.pr = MS.pr; E.S.tw = MS.tw ? { dir:MS.tw.dir, dur:MS.tw.dur } : null;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); delete E.G.mbox; E.preDraw();
  try{ E.renderOverlay(); } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); }
  E.renderBoard();
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`, NUMQ = `<span class="lock">Each ? is for you to work out.</span>`;
const tipText = s => { try{ return E.tipOf ? E.tipOf(s) : s.tip; } catch(e){ return s.tip; } };
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${tipText(s) || ""}${i >= lim && lim < lastStepM() && !MQ.settled && !MQ.work && !needsLine(MQ) && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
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
  $("mBack").style.visibility = $("mNext").style.visibility = n <= 1 || (MQ.work && !MQ.settled && lim <= startIdx(MQ)) ? "hidden" : "";
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? needsLine(MQ) ? "Choose a face" : MQ.steps[0].t === "build" ? "Build it first" : "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq || (it.after && !it.settled);
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("bOv").hidden = true; $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g;
  $("bOv").hidden = g;
  $("boardCard").classList.toggle("isGated", g);
  $("boardCard").classList.toggle("tall", it.mq.tab === 1 && !g);           /* a building and its three drawings need more room on a phone */
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  { const w = $("boardWrap"), on = boardLive(it.eng, "boardWrap") && E.ST[MS.step].id === "faceq"; if(on){ w.tabIndex = 0; w.setAttribute("aria-label", "The faces of the prism: use the arrow keys, then Enter"); } else { w.removeAttribute("tabindex"); w.removeAttribute("aria-label"); } }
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
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; landed(); }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  if(E && MQ && MQ.mq && !gated(MQ) && E.handTick(dt)){ busy = true; keepWork(); }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
/* a step that plays by itself once it is there: slices pushed apart, layers stacking up, boxes poured */
function landed(){
  const st = E && E.ST[MS.step]; if(!st || !st.auto) return;
  const S = E.S; S.step = MS.step; S.pr = 1; S.tw = null;
  if(reduceMotion){ S.fvs[st.id] = 1; return; }
  S.fvs[st.id] = 0; S.fvT = 1; S.fu = S.f0 = null; wake();
}
/* leaving a step: what was moved there by hand goes back */
function leave(){ if(E && "fvT" in E.S){ E.S.fvT = null; if(!(MQ && MQ.keepLive.includes("build"))) E.S.live = null; E.S.hv = null; } }
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; if(dir > 0) landed(); paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; landed(); paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  leave(); MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1 || (MQ.work && !MQ.settled && MS.step <= startIdx(MQ))) return;
  leave(); MS.pr = 1; startTw(-1);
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
   places asked. An exact answer is right when it has the same number and
   the same number of πs, in any order, collected or not. Free nudges:
   not rounded yet; a decimal where the exact answer was asked, or the
   exact one where a decimal was asked; 3.14 (or 22/7) used for π. A
   slip that matches a known mistake (the diameter for the radius, no ½ for a
   triangle, a layer for the whole box, 100 for 1000) says so. A drawing is
   right when it has the right shape, wherever it sits on the grid; a
   building, when its three views match (any building that fits); units,
   when every one is chosen.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw, all){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  let r = readNum(raw);
  if(r.err){ const p = readPi(raw); if(!p.err && p.pi){ if(f.e && eqv(p.a, f.e.a) && eqv(p.b, f.e.b)) return { nudge:`That’s the exact answer. Now give it as a decimal, ${f.dp != null ? "to " + dpWord(f.dp) : "as the question asks"}: use the π key on the calculator.` }; return { invalid:"Give a decimal here: the calculator’s π key works it out." }; } }
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x) && !eqv(x, Math.round(x))) return { invalid:"Type a whole number." };
  if(f.chk){ const c = f.chk(x, all || []); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; }
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  /* 3.14 or 22/7 used for π: close, but not to the places asked */
  const pe = f.e && hasPi(f.e) ? f.e : f.pk ? { a:0, b:f.pk } : null;
  if(pe && dp != null) for(const p of [3.14, 22 / 7, 3.142, 3.1]){ const y = pe.a + pe.b * p; if(!eqv(rd(y, dp), f.ans) && Math.abs(x - y) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, dp)) + 1e-9) return { nudge:`Very close: did you use ${p === 22 / 7 ? "22/7" : p} for π? Use the calculator’s π key, and round only at the end.` }; }
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.frac ? 0 : 1) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(o => near(o) || (tol != null && Math.abs(x - o.x) <= tol / 2 + 1e-9));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* an exact area or volume, in terms of π */
function markPi(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readPi(raw), e = f.e;
  if(r.err) return { invalid:PARSE_MSG.pi };
  if(eqv(r.a, e.a) && eqv(r.b, e.b)) return { ok:true };
  if(!r.pi){ const n = readNum(raw), d = n.err ? 2 : Math.min(n.dpW || 0, 9); if(Math.abs(r.x - f.full) <= .5 * Math.pow(10, -d) + 1e-9 || Math.abs(r.x - (e.a + e.b * 3.14)) < .006) return { nudge:"That’s a decimal, rounded. The question asks for the exact answer: leave π in it, like 36π." };
    if(!e.a && eqv(r.x, e.b)) return { nudge:"Nearly: the exact answer has π in it. Use the π key." }; }
  const sl = (f.slips || []).find(o => o.e ? eqv(r.a, o.e.a) && eqv(r.b, o.e.b) : eqv(r.x, o.x)) || (!r.pi && (f.slips || []).find(o => Math.abs(r.x - o.x) < .06));
  return sl ? { ok:false, why:sl.msg } : { ok:false };
}
function markStep(it, s){
  if(s.t === "grid"){
    if(!s.cells.length) return { invalid:PARSE_MSG.grid };
    const k = shapeOf(s.cells), ok = k === shapeOf(s.want); if(ok) return { ok:true };
    const sl = s.slips.find(z => shapeOf(z.cells) === k); s.tried = k;
    return { ok:false, fix:`${sl ? sl.msg + " " : s.cells.length !== s.want.length ? `Your drawing has ${s.cells.length} square${s.cells.length === 1 ? "" : "s"}. The view has ${s.cells.length > s.want.length ? "fewer" : "more"}. ` : ""}${s.why()}` };
  }
  if(s.t === "build"){
    const H = E && E.S.live && E.S.live.H, T = s.H; if(!H || H.join() === T.map(r => r.map(x => x ? 1 : 0)).join() && !SF.sameViews(H, T)) return { invalid:PARSE_MSG.build };
    if(SF.sameViews(H, T)) return { ok:true };
    const bad = ["front", "right", "top"].filter(w => VWS[w](H).join() !== VWS[w](T).join()), nm = { front:"the front view", right:"the right-hand view", top:"the top view" };
    return { ok:false, fix:`${cap(andJ(bad.map(w => nm[w])))} ${bad.length === 1 ? "doesn’t" : "don’t"} match yet. ${bad.includes("top") ? "The top view shows where the stacks stand. " : ""}${bad.includes("front") ? `From the front, the columns are ${andJ(SF.colMax(T).map(String))} high; yours are ${andJ(SF.colMax(H).map(String))}. ` : ""}${bad.includes("right") ? `From the right, the rows are ${andJ(SF.rowMax(T).map(String))} high, from front to back; yours are ${andJ(SF.rowMax(H).map(String))}. ` : ""}Change it, then check again.` };
  }
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = R0.filter((r, i) => !mk[i]);
    return { ok:!bad.length, marks:mk, fix:bad.length ? `${bad.length === 1 ? "One of them isn’t" : bad.length === R0.length ? "None of them is" : `${cap(wordN(bad.length))} of them aren’t`} right. ${s.nudge || "Look again at each one."} Change ${bad.length === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "fields"){
    const vals = s.fields.map(f2 => { const r = readNum(s.vals[f2.base]); return r.err ? null : r.x; });
    const res = s.fields.map(f2 => f2.t === "pi" ? markPi(f2, s.vals[f2.base]) : markNum(f2, s.vals[f2.base], vals));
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
   THE CARD — one question, one answer: a choice (sometimes of pictures),
   boxes to type in, a view to draw by clicking squares, a unit for each
   thing, or a building made on the board. When a face has to be chosen
   first, the boxes open once it is.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = radify(msg); }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(needsLine(it)){
      if(!it.preMsg) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a face of the prism. The answer box opens when it is the right one.</span>`, "hint");
      return setPrompt(`<span><b>Not that face.</b> ${it.preMsg.h} <button class="showH" type="button" data-showh>Show me the face</button></span>`, "warn");
    }
    if(it.hf && it.preMsg && it.preMsg.ok) return setPrompt(`<span>${it.preMsg.h}</span>`, "good");
    if(s.t === "build") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a square on the mat to add a cube, then press Check.</span>`, "hint");
    if(s.t === "cf") return setPrompt(`<span>Choose for every ${s.what}.</span>`, "hint");
    if(!it.mq || it.after) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
    if(E && limitStep() <= startIdx(it)) return setPrompt("", "");                       /* nothing more to show yet */
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
/* a face still has to be chosen on the solid */
const needsLine = it => !!(it.hf && !it.preOK && !it.settled && !gated(it));
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : f.t === "pi" ? " exact" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.t === "pi" ? "text" : f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer${f.t === "pi" ? ", in terms of pi" : ""}">`
    + (f.t === "pi" && !locked ? `<button class="piKey" type="button" data-pi="${f.base}" title="Put in π (or type p)" aria-label="Put in pi">π</button>` : "");
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));

function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcPics ? " pics" : ""}${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${radify(o.h)}</span></button>`;
    }).join("") + `</div>`;
  }
  if(needsLine(it)) return `<div class="preQ"><b>First</b><span>${it.hf.ask}</span></div>`;
  if(s.t === "build") return "";
  if(s.t === "grid"){
    const lock = s.last || s.skipped, C = lock ? placed(s) : new Set(s.cells); let h = "";
    for(let y = s.ny - 1; y >= 0; y--) for(let x = 0; x < s.nx; x++){ const k = x + "," + y, on = C.has(k); h += `<button class="gC${on ? " on" : ""}" type="button" data-g="${k}" aria-pressed="${on}" aria-label="Column ${x + 1}, row ${y + 1} from the bottom"${lock ? " disabled" : ""}></button>`; }
    return `<div class="gridQ${s.ground ? " ground" : ""}${lock ? " done" : ""}"><div class="gridB" style="--gx:${s.nx}">${h}</div><div class="gridS">${s.ground ? `<span class="gridL">the ground</span>` : `<span class="gridL">the front</span>`}${lock ? "" : `<button class="gridX" type="button" data-gclear>Clear</button>`}</div></div>`;
  }
  if(s.t === "cf"){
    const lock = s.last || s.skipped, B = (i, v, t) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${t}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, t]) => B(i, v, t)).join("")}</div>`).join("")}</div>`;
  }
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(f0.t === "pi") h += `<div class="typeHint">Leave π in your answer: use the π key, or type p.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `, to ${dpWord(f0.dp)}` : ""}.</div>`;
  else if(f0.hint) h += `<div class="typeHint">${f0.hint}</div>`;
  else if(f0.money) h += `<div class="typeHint">To the nearest cent.</div>`;
  else if(f0.dp) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return `<div class="ansBlock">${h}</div>`;
}
/* a finished drawing: the student's own if it is right, or else the right one, in the bottom left corner */
function placed(s){ return new Set(s.last ? s.cells : s.want); }
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("boardCard").classList.toggle("preCheck", it.steps[0].first === null);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.mcPics ? " isPics" : ""}${s.t === "grid" ? " isGrid" : ""}${s.t === "build" || needsLine(it) ? " isWork" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${radify(it.q)}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped || needsLine(it) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "fields" && !(s.last || s.skipped || needsLine(it)) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
      const h = svg.getBoundingClientRect().height, want = Math.max(150, Math.floor(h - (cN - T) - 2));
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
    inp.addEventListener("input", () => { if(inp.dataset.ty === "pi" && /p(?!i)|pi/i.test(inp.value)){ const at = inp.selectionStart, was = inp.value; inp.value = was.replace(/pi|p/gi, "π"); const d = was.length - inp.value.length; inp.setSelectionRange(Math.max(0, at - d), Math.max(0, at - d)); } s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.cf[0]; s.picks[i] = b.dataset.cf[1]; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  /* drawing: press a square to fill it or clear it, and drag to do several */
  const gb = card.querySelector(".gridB");
  if(gb && !(s.last || s.skipped)){
    let mode = null; const cell = el => el && el.closest ? el.closest("[data-g]") : null;
    const put = (b, on) => { const k = b.dataset.g, i = s.cells.indexOf(k); if(on && i < 0) s.cells.push(k); else if(!on && i >= 0) s.cells.splice(i, 1); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); };
    gb.addEventListener("pointerdown", e => { const b = cell(e.target); if(!b) return; e.preventDefault(); b.focus({ preventScroll:true }); mode = !s.cells.includes(b.dataset.g); put(b, mode); try{ gb.setPointerCapture(e.pointerId); } catch(z){} });
    gb.addEventListener("pointermove", e => { if(mode == null) return; const b = cell(document.elementFromPoint(e.clientX, e.clientY)); if(b && gb.contains(b)) put(b, mode); });
    ["pointerup", "pointercancel"].forEach(n => gb.addEventListener(n, () => { mode = null; }));
    gb.addEventListener("keydown", e => { const b = cell(e.target); if(!b) return; const [x, y] = b.dataset.g.split(",").map(Number), D = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(e.key === " " || e.key === "Enter"){ e.preventDefault(); put(b, !s.cells.includes(b.dataset.g)); } else if(D){ e.preventDefault(); const n = gb.querySelector(`[data-g="${x + D[0]},${y + D[1]}"]`); if(n) n.focus(); } });
    card.querySelector("[data-gclear]").addEventListener("click", () => { s.cells.length = 0; gb.querySelectorAll(".gC").forEach(b => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }); });
  }
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-showh]").forEach(b => b.addEventListener("click", showHeight));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  card.querySelectorAll("[data-pi]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = card.querySelector(`input[data-v="${b.dataset.pi}"]`); if(!inp) return; const a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = inp.value.slice(0, a) + "π" + inp.value.slice(z); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); inp.focus({ preventScroll:true }); inp.setSelectionRange(a + 1, a + 1); }); });
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step, t = it.steps[0].t;
  loadModel(it, true);
  /* a building stays on the board: when it is right, or to be changed */
  if(t === "build"){ MS.step = E.IDX.build; MS.pr = 1; return; }
  if(ok){ MS.step = it.after ? startIdx(it) : clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
/* a message can be taller than the hint it replaces: the picture gives up the room, so the page still fits */
const refit = () => { if(window.innerWidth > 980 && document.documentElement.scrollHeight > window.innerHeight + 1) fitPic(); };
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped || needsLine(it)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); refit(); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); refit(); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.marked = true;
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
/* choosing a face without a mouse: arrow keys go around the faces, Enter chooses */
$("boardWrap").addEventListener("keydown", e => {
  if(!MQ || !MQ.mq || !E || !boardLive(MQ.eng, "boardWrap") || E.ST[MS.step].id !== "faceq") return;
  const L = E.facesNow().map(h => h.id), i = L.indexOf(E.S.hv); if(!L.length) return;
  if(e.key === "ArrowRight" || e.key === "ArrowDown"){ E.S.hv = L[(i + 1) % L.length]; e.preventDefault(); paintModel(); }
  else if(e.key === "ArrowLeft" || e.key === "ArrowUp"){ E.S.hv = L[(i + L.length - 1 + (i < 0 ? 1 : 0)) % L.length]; e.preventDefault(); paintModel(); }
  else if((e.key === "Enter" || e.key === " ") && E.S.hv){ e.preventDefault(); E.pickLine(E.S.hv); }
});
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.stackAndFillQuiz.calc";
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
    /* an exact answer is typed: the calculator only has a decimal to give */
    if(lastInput.dataset.ty === "pi" && !Number.isInteger(+v.toPrecision(10))){ setPrompt("This one is exact: leave π in your answer, like 36π.", "warn"); return; }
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
  "sv-view":"Choose the view", "sv-draw":"Draw the view", "sv-plan":"From a plan to a view", "sv-from":"Where are we looking from?", "sv-count":"Count the cubes, hidden ones too", "sv-match":"Which building has these views?", "sv-build":"Build it from its views", "sv-limit":"The most and the fewest cubes", "sv-comb":"Views of prisms joined together",
  "sp-layer":"One layer, then the whole box", "sp-slice":"Is every slice the same?", "sp-base":"Volume from the area of the cross-section", "sp-box":"Volume of a rectangular prism", "sp-prism":"Volume of other prisms", "sp-which":"Which working? (prisms)", "sp-mis":"Spot the mistake (prisms)", "sp-dbl":"Doubled lengths (prisms)",
  "sc-fill":"How many boxes fill the cylinder?", "sc-base":"The area of the circle is given", "sc-vol":"Volume of a cylinder", "sc-which":"Which working? (cylinders)", "sc-mis":"Spot the mistake (cylinders)", "sc-two":"Which cylinder holds more?", "sc-sheet":"One sheet of paper, rolled two ways", "sc-dbl":"Doubled lengths (cylinders)",
  "su-cube":"One unit in another", "su-vol":"Change units of volume", "su-cap":"Change between volume and capacity", "su-pick":"Choose the unit", "su-comp":"Compare amounts", "su-can":"How much does it hold?", "su-share":"Glasses and buckets to fill",
  "sm-base":"Height, from the area of the base", "sm-height":"The height of a box", "sm-length":"The length of a prism", "sm-area":"The area of the face", "sm-edge":"The edge of a cube", "sm-can":"The height of a cylinder", "sm-rad":"The radius of a cylinder", "sm-face":"A length on the face", "sm-same":"The same volume in another shape", "sm-which":"Which working? (missing lengths)", "sm-mis":"Spot the mistake (missing lengths)",
  "sk-tank":"Water in a fish tank", "sk-slab":"A concrete slab", "sk-rain":"Rain on a roof", "sk-rise":"A rock in the water", "sk-pour":"Pour it into a tray", "sk-fill":"Filling a pool"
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
  const withM = Q.items.filter(it => it.gate);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
/* the faces chosen on the solid (Sweet and Mild): how many were right first time */
function faceTag(){ const L = Q.items.filter(it => it.hf && it.preFirst != null); return L.length ? "faces:" + L.filter(it => it.preFirst).length + "/" + L.length : null; }
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const hT = faceTag();
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>") + (hT ? `<br><i>Cross-sections found first time: ${hT.slice(6).replace("/", " / ")}</i>` : "");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), faceTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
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
  vp:{ sweet:`Choose the front view or the top view, count cubes and layers, and find a volume from the area of the cross-section. The model beside.`,
    mild:`Views from the right-hand side, plans, hidden cubes, and the area of a triangle, a trapezium or an L-shape before the volume. The model beside.`,
    medium:`Draw the views yourself, build a solid from its three views, and find the volumes of all kinds of prisms in one go. The model on request.`,
    spicy:`Views from behind and from the left, the most and the fewest cubes, sloping sides and doubled lengths. The steps come only after you check.` },
  cc:{ sweet:`How many boxes fill a cylinder, the area of the circle first, which unit makes sense, and simple changes of unit. The model beside.`,
    mild:`The radius from the diameter, cubic centimetres and millimetres, litres in a tank, and which cylinder holds more. The model beside.`,
    medium:`Decimals, cans and glasses in millilitres, two paper tubes, and all of the units up to megalitres. The model on request.`,
    spicy:`Some exact answers in terms of ${PIH}, mixed units, tanks in litres, and how many times as much. The steps come only after you check.` },
  mp:{ sweet:`Share the volume into layers to find a height, the edge of a cube, a fish tank and a rock in the water, one step at a time. The model beside.`,
    mild:`The area first, then the missing height or length. Slabs, rain and pools, with a box for each step. The model beside.`,
    medium:`The height of a cylinder, costs, litres and hours, and the same volume in another shape. The model on request.`,
    spicy:`The radius of a cylinder, a length on the face, and problems worked backwards. The steps come only after you check.` },
  mix:{ sweet:`Views, layers, cylinders, units and missing heights, with small whole numbers. The model beside.`, mild:`The same mix, a step harder: find an area, a radius or a unit first. The model beside.`,
    medium:`Views to draw, decimals, conversions, contexts and working backwards. The model on request.`, spicy:`The hardest of all of them, forwards and backwards. The steps come only after you check.` }
};
const SUB = { vp:"Ten questions on views of solids and the volumes of prisms.", cc:"Ten questions on the volumes of cylinders, and on units of volume and capacity.", mp:"Ten questions on missing lengths, and on volume problems in context.", mix:"Ten questions on views, prisms, cylinders, units, missing lengths and problems." };
const PREW = { vp:"Some questions on prisms start on the solid: <b>click the cross-section</b>, and the answer box opens. ", cc:"", mp:"", mix:"Some questions on prisms start on the solid: <b>click the cross-section</b>, and the answer box opens. " };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (Stack and Fill) is beside most questions: press <b>Show me</b> to step through it. ${PREW[CFG.scope]}At Medium you can ask for the model; at Spicy it comes after you check. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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
window.__SFQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, needsLine, showHeight, faceTag, dropSteps, radify, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, vsL, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES, SF, shapeOf, VWS,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
