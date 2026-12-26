/* =====================================================================
   AREA B — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/area-b-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/area-b-quiz/build.py:
   Slant Heights (every page), and Unroll It and Open It Out (Mixed only,
   for its cylinders and prisms). Fix an engine in its tool, then re-run
   build.py.

   Four pages, one engine (window.ABQ.scope): Slant Heights · Pyramids
   and Cones · Spheres and Composite Solids · Mixed (all three, with some
   prisms and cylinders). Each runs Sweet to Spicy, ten questions, Stage 5
   Path, MA5-ARE-P-01 (Area and surface area B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   CHOOSE THE HEIGHT FIRST (Jeff, 23 Dec 2026): at Sweet and Mild a
   question that needs one of the heights starts on the board. Three lines
   are drawn on the solid; the student clicks the one the question needs,
   and only then do the answer boxes open. A wrong line is refused with
   its reason; after one wrong try "Show me" gives it. It never costs a
   mark, but how many were right first time is recorded (heights:n/m).

   Answers: a number (whole, or to 1 or 2 decimal places), an exact area
   in terms of π (36π, 48 + 33π, 8π/3, with a π key beside the box: Medium
   and Spicy, mixed with decimals), a choice, surfaces sorted into the
   ones that count and the ones that don't, or a line clicked on the
   board. The questions ask students to APPLY the formulas, and at Spicy
   to work backwards from an area; the teaching tool shows why they work.
   Rectangular pyramids (Pythagoras twice) come only at Spicy (Jeff,
   23 Dec 2026). The calculator is always there. Only the FIRST check
   scores; an empty or unreadable check, or a nudge (not rounded yet, a
   decimal where the exact answer was asked, 3.14 used for π), is free;
   Next on an unanswered question counts as wrong. Nothing typed is ever
   saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"area-b-mixed-student-quiz", title:"Pyramids, Cones and Spheres: Mixed", short:"Mixed", mastery:"area-b-mixed" }, window.ABQ || {});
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
  if(k.startsWith("tip:")){ const id = k.slice(4); return it.tips && it.tips[id] != null ? it.tips[id] : s; }
  if(k.startsWith("ask:")){ if(it.asks && it.asks[k.slice(4)] != null) return typeof it.asks[k.slice(4)] === "function" ? it.asks[k.slice(4)]() : it.asks[k.slice(4)]; return s; }
  if(it.settled || !k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && (it.eng === "uri" || it.eng === "slh") && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find. On the step where a height is chosen (plainL) the lines are all one colour;
   sceneFor puts on the lengths the question gives, in the same plain ink, so no colour gives the answer away */
let SCN = null;
function sceneFor(sp, v, E0, k){
  const o = SCN; if(!E0 || !E0.S.q) return sp;
  let out = sp;
  if(v.plainL && E0 === ENG.slh && E0.S.q.tab !== 1){
    const S = E0.S, q = S.q, R = S.R, G = E0.G, H = {}; (G.hit || []).forEach(h => { H[h.id] = [h.a, h.b]; });
    if(q.tab !== 5 && G.lv && G.lv.P){ E0.baseLab(out, G.lv.F, G.lv.P, v); E0.valLab(out, H, v, { F:G.lv.F, P:G.lv.P, h:H.h ? E0.wU(q.h) : null, l:H.l && q.sl === "l" ? E0.wA(R.l || R.l2) : null }); }
    if(q.sl !== "l") out = out.filter(s => !/^Vl/.test(s.k || ""));
    out.forEach(s => { if(/^V[hl]/.test(s.k || "")) s.c = E0.COL.line; });
  }
  if(!o) return out;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(z => z === s.k || (z.endsWith("*") && s.k.startsWith(z.slice(0, -1))))));
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && !(MQ && MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; } });
  if(o.pickc && k != null) out.forEach(s => { if(s.k === "pk0") s.c = o.pickc; });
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
ENG.slh = (function(HOOK){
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
     SLANT CORE (DOM-free): pyramids, cones and spheres, and the right triangle inside. The fifth engine of the Area, surface area and
     volume series; Tool 6 and the Area B quiz and worksheet builds copy it.
     Every length that Pythagoras gives is kept as its exact square, so nothing is rounded early. An area is exact (a + bπ) when every
     length in it can be written exactly; if a slant height is a square root, the area is worked out from the root itself.
     ===================================================================== */
  /* a length from its square: v its value, sq its square, ex: it can be written exactly with at most 2 decimal places */
  const LEN = sq => { const v = Math.sqrt(sq), e = dpOf(rx(v)) <= 2; return { v:e ? rx(v) : v, sq:rx(sq), ex:e }; };
  const LV = v => ({ v:rx(v), sq:rx(v * v), ex:true });
  /* a square, or the sum of two: up to 5 decimal places, so that it is never rounded */
  const vq = x => { const t = rx(x).toFixed(5).replace(/\.?0+$/, ""), [ip, d] = t.split("."); return group(ip) + (d ? "." + d : ""); };
  const lt = L => L.ex ? vs(L.v) : "√" + vq(L.sq);
  const lk = L => L.ex ? numKeys(L.v) : ["sqrt", ...numKeys(L.sq)];
  const frac360 = th => { const g = gcd(th, 360); return [th / g, 360 / g]; };
  const UNF = { "1/2":"½", "1/4":"¼", "3/4":"¾", "1/3":"⅓", "2/3":"⅔" };
  /* r/l as a fraction of whole numbers */
  function ratio(a, b){ const k = 10 ** Math.max(dpOf(a), dpOf(b)), p = Math.round(a * k), q = Math.round(b * k), g = gcd(p, q); return [p / g, q / g]; }

  /* ---------------- looking at a solid: fixed views, and smooth turns between them ---------------- */
  const camM = (az, el) => { const ca = Math.cos(az * D2R), sa = Math.sin(az * D2R), ce = Math.cos(el * D2R), se = Math.sin(el * D2R); return [[ca, -sa, 0], [sa * se, ca * se, ce], [-sa * ce, -ca * ce, se]]; };   /* rows: right, up, towards us */
  const VIEWS = [[-31, 24], [31, 24], [-31, 62]];
  let VW = camM(-31, 24), CAZ = -31, CEL = 24;
  function cam(az, el){ CAZ = az; CEL = el; VW = camM(az, el); }
  const prj = p => [VW[0][0] * p[0] + VW[0][1] * p[1] + VW[0][2] * p[2], VW[1][0] * p[0] + VW[1][1] * p[1] + VW[1][2] * p[2]];
  const depth = p => VW[2][0] * p[0] + VW[2][1] * p[1] + VW[2][2] * p[2];
  const add3 = (a, b, k) => { k = k == null ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }, mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len3 = a => Math.hypot(a[0], a[1], a[2]), nor3 = a => mul3(a, 1 / (len3(a) || 1));
  const lerp3 = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
  function quat(m){
    const t = m[0][0] + m[1][1] + m[2][2]; let q;
    if(t > 0){ const s = Math.sqrt(t + 1) * 2; q = [s / 4, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s]; }
    else if(m[0][0] > m[1][1] && m[0][0] > m[2][2]){ const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [(m[2][1] - m[1][2]) / s, s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s]; }
    else if(m[1][1] > m[2][2]){ const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s]; }
    else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4]; }
    return q;
  }
  const qMat = ([w, x, y, z]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  const qMul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  function slerp(a, b, t){ let d = a.reduce((s, x, i) => s + x * b[i], 0), B = b; if(d < 0){ B = b.map(x => -x); d = -d; } if(d > .9995){ const q = a.map((x, i) => x + (B[i] - x) * t), l = Math.hypot(...q); return q.map(x => x / l); } const th = Math.acos(d), s = Math.sin(th), u = Math.sin((1 - t) * th) / s, v = Math.sin(t * th) / s; return a.map((x, i) => x * u + B[i] * v); }
  const Q0 = [1, 0, 0, 0], QX = a => [Math.cos(a * D2R / 2), Math.sin(a * D2R / 2), 0, 0], QZ = a => [Math.cos(a * D2R / 2), 0, 0, Math.sin(a * D2R / 2)];
  /* how a flat piece whose own x and y point along X and Y looks to us */
  const poseQ = (X, Y) => { const N = crs(X, Y), C = [X, Y, N]; return quat(VW.map(r => C.map(c => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]))); };

  /* ---------------- a right pyramid, its base on the ground and centred ----------------
     each face: its shape in its own plane (the edge of the base along x, up the face along y), where its origin is and which way x and y go.
     t: 0 closed, 1 opened out flat; every face turns about its own edge of the base */
  function pyrFaces(w, d, h, t){
    const F1 = (id, O, X, out, edge, half, ci) => { const l = Math.hypot(h, half), a = Math.atan2(h, -half) * (1 - (t || 0)), Y = [out[0] * Math.cos(a), out[1] * Math.cos(a), Math.sin(a)]; return { id, O, X, Y, pts:[[-edge / 2, 0], [edge / 2, 0], [0, l]], l, edge, ci }; };
    return [F1("back", [0, d / 2, 0], [-1, 0, 0], [0, 1, 0], w, d / 2, 1), F1("left", [-w / 2, 0, 0], [0, -1, 0], [-1, 0, 0], d, w / 2, 4), F1("right", [w / 2, 0, 0], [0, 1, 0], [1, 0, 0], d, w / 2, 4), F1("front", [0, -d / 2, 0], [1, 0, 0], [0, -1, 0], w, d / 2, 1)];
  }
  const onF = (f, p) => add3(add3(f.O, f.X, p[0]), f.Y, p[1]);
  const pyrPts = (w, d, h) => [[w / 2, d / 2, 0], [-w / 2, d / 2, 0], [w / 2, -d / 2, 0], [-w / 2, -d / 2, 0], [0, 0, h]];
  const rimPts = (r, z, n) => { const o = []; for(let i = 0; i < (n || 32); i++){ const a = 2 * PI * i / (n || 32); o.push([r * Math.cos(a), r * Math.sin(a), z]); } return o; };
  /* a cone cut from its edge to its apex and opened out by op (0 closed, 1 flat). It never stretches: every line from the apex stays l long, and
     the edge stays 2πr long, so as the cone gets wider it goes a smaller part of the way round */
  function coneAt(r, l, op){ const b = lerp(Math.asin(clamp(r / l, 0, 1)), PI / 2, op), R1 = l * Math.sin(b); return { R:R1, H:l * Math.cos(b), th:Math.min(2 * PI, 2 * PI * r / R1) }; }

  /* ---------------- the right triangle inside: legs A (up) and B (across), longest side C; un says which one we want ---------------- */
  function RT(A, B, C, un, nm, pl){
    const n = un === "C" ? rx(A.sq + B.sq) : un === "A" ? rx(C.sq - B.sq) : rx(C.sq - A.sq), u = { A, B, C }[un];
    return { A, B, C, un, nm, pl, n, u, sq2:un === "C" ? [A, B, "+"] : un === "A" ? [C, B, MINUS] : [C, A, MINUS] };
  }

  /* ---------------- the questions (all contexts made up) ---------------- */
  const T_W = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29]];
  const T_D = [[1.5, 2, 2.5], [2.5, 6, 6.5], [4.5, 6, 7.5], [4, 7.5, 8.5], [7.5, 10, 12.5], [3.6, 4.8, 6], [2.4, 3.2, 4], [1.8, 2.4, 3], [2.7, 3.6, 4.5], [4.2, 5.6, 7]];
  /* two slant heights that both work out: [half of one side, half of the other, height] */
  const T_R = [[5, 9, 12], [9, 5, 12], [7, 10, 24], [10, 7, 24], [10, 18, 24], [18, 10, 24], [9, 16, 12], [16, 9, 12], [15, 21, 20], [21, 15, 20]];
  const T_RD = [[2.5, 4.5, 6], [4.5, 2.5, 6], [3.5, 5, 12], [5, 3.5, 12], [4.5, 8, 6], [8, 4.5, 6], [7.5, 10.5, 10], [10.5, 7.5, 10]];
  const numOf = set => set.num === "mix" ? pick(["whole", "whole", "dec", "any"]) : set.num;
  /* half the base (or the radius), the height and the slant height; lo and hi: how tall it may be for its width */
  function trip(num, lo, hi){
    lo = lo || .7; hi = hi || 2.6;
    if(num === "any"){ for(let i = 0; i < 200; i++){ const a = rnd(4, 18) / 2, b = rnd(3, 16); if(b / a >= lo && b / a <= hi && !LEN(a * a + b * b).ex) return [a, b]; } return [3, 5]; }
    const L = []; (num === "dec" ? T_D : T_W).forEach(([a, b]) => { [[a, b], [b, a]].forEach(([x, y]) => { if(y / x >= lo && y / x <= hi) L.push([x, y]); }); }); return pick(L);
  }
  const unitOf = big => big > 24 ? pick(["cm", "mm"]) : pick(["cm", "cm", "m"]);
  const givR = set => set.giv === "mix" ? pick(["r", "r", "d"]) : set.giv, givL = set => set.slg === "mix" ? pick(["l", "h"]) : set.slg;
  /* In context. mk: the numbers. pc: the pieces of the solid, lowest first. sf: every surface: its name, whether it is covered, and its area */
  const cL = (r, h) => LEN(r * r + h * h);
  const CTX = {
    silo:{ of:"paint", join:true, mk:() => { const [r, h] = pick([[3, 2.25], [3, 1.6], [2.4, 1.8], [2, 1.5], [4, 3], [1.5, 2]]); return { r, h, H:pick([5, 6, 7, 8, 9]), rate:pick([10, 12, 14, 16]) }; }, gv:true, u:"m",
      ask:(q, D, S) => `A grain silo is a cylinder with a cone on top. It stands on a concrete slab. The wall is ${vs(q.H)} m high with ${D}, and ${S("roof")}. The outside is painted, and 1 litre of paint covers ${vs(q.rate)} m². What area is painted, and how many litres of paint are needed?`,
      why:"The bottom is on the slab. The circle where the cone meets the cylinder is inside, so nobody can paint it.",
      pc:q => [{ t:"cyl", id:"wall", r:q.r, h:q.H, z:0, ci:1 }, { t:"cone", id:"roof", r:q.r, h:q.h, z:q.H, ci:0 }],
      sf:(q, R) => [["roof", "The curved surface of the cone", 1, "cone"], ["wall", "The curved surface of the cylinder", 1, "cyl"], ["join", "The circle where they join", 0, "circ"], ["floor", "The circle at the bottom", 0, "circ"]], fin:(q, a) => `About ${a} is painted.` },
    tent:{ of:"canvas", pq:"Which parts are canvas?", yn:"Is it canvas?", wk:"Made of canvas", mk:() => { const [b, h] = pick([[1.2, 1.6], [1.5, 2], [1, 2.4], [1.6, 3], [1.8, 2.4]]); return { b:rx(2 * b), h }; }, gv:true, u:"m",
      ask:(q, D, S) => `A tent is a square pyramid. Each side of its floor is ${vs(q.b)} m long, and ${S("tent")}. The four sides are canvas, and the floor is a separate groundsheet. How much canvas is in the tent?`,
      why:"The floor is a separate sheet, so only the four triangles are canvas.",
      pc:q => [{ t:"pyr", id:"tri", w:q.b, d:q.b, h:q.h, z:0, ci:1 }],
      sf:() => [["tri", "The four triangles", 1, "tri4"], ["floor", "The square on the ground", 0, "sq"]], fin:(q, a) => `The tent needs ${a} of canvas.` },
    roof:{ of:"tiles", rect:true, mk:() => { const [w, d, h] = pick([[9, 6.4, 2.4], [7.2, 4, 1.5], [6.4, 3.6, 2.4], [6.4, 9, 2.4]]); return { w, d, h }; }, gv:false, u:"m",
      ask:q => `The roof of a hut is a rectangular pyramid. Its base is ${vs(q.w)} m by ${vs(q.d)} m, and its top is ${vs(q.h)} m above the middle of the base. The roof is covered with tiles. What area is tiled?`,
      why:"The base of the pyramid is open to the room below, so it has no tiles.",
      pc:q => [{ t:"pyr", id:"tri", w:q.w, d:q.d, h:q.h, z:0, ci:1 }],
      sf:() => [["t1", "The two triangles on the longer sides", 1, "t1"], ["t2", "The two triangles on the shorter sides", 1, "t2"], ["floor", "The rectangle under the roof", 0, "sq"]], fin:(q, a) => `${a} is tiled.` },
    hat:{ of:"card", pq:"Which parts are made of card?", yn:"Is it made of card?", wk:"Made of card", mk:() => { const [r, h] = pick([[7.5, 18], [8, 15], [9, 12], [10, 24], [6, 8]]); return { r, h }; }, gv:true, u:"cm",
      ask:(q, D, S) => `A party hat is a cone with ${D}, and ${S("hat")}. It is made from one piece of card, with no overlap. How much card is in the hat?`,
      why:"The bottom of the hat is open. That is where your head goes.",
      pc:q => [{ t:"cone", id:"roof", r:q.r, h:q.h, z:0, ci:1 }],
      sf:() => [["roof", "The curved surface", 1, "cone"], ["floor", "The circle at the bottom", 0, "circ"]], fin:(q, a) => `The hat uses about ${a} of card.` },
    dome:{ of:"glass", pq:"Which parts are made of glass?", yn:"Is it made of glass?", wk:"Made of glass", ball:true, mk:() => ({ r:pick([2.5, 3, 4, 5, 6]) }), u:"m",
      ask:(q, D) => `A greenhouse is half of a sphere, with ${D}. It is made of glass and stands on the ground. How much glass is in it?`,
      why:"The floor is the ground, not glass, so only the curved surface counts.",
      pc:q => [{ t:"ball", id:"half", r:q.r, a:0, b:1, z:0, ci:1 }],
      sf:() => [["half", "The curved surface", 1, "half"], ["floor", "The circle on the ground", 0, "circ"]], fin:(q, a) => `The greenhouse has about ${a} of glass.` },
    gas:{ of:"paint", join:true, ball:true, mk:() => { const r = pick([1, 1.2, 1.5, 2]); return { r, H:pick([3, 4, 5, 6]), rate:pick([10, 12, 14]) }; }, u:"m",
      ask:(q, D) => `A gas tank is a cylinder with half of a sphere on each end. The cylinder is ${vs(q.H)} m long with ${D}. The outside of the tank is painted, and 1 litre of paint covers ${vs(q.rate)} m². What area is painted, and how many litres of paint are needed?`,
      why:"The two circles where the pieces join are inside the tank. The two half spheres make one whole sphere.",
      pc:q => [{ t:"ball", id:"half", r:q.r, a:-1, b:0, z:0, ci:0 }, { t:"cyl", id:"wall", r:q.r, h:q.H, z:0, ci:1 }, { t:"ball", id:"half2", r:q.r, a:0, b:1, z:q.H, ci:0 }],
      sf:() => [["half", "The two half spheres", 1, "ball"], ["wall", "The curved surface of the cylinder", 1, "cyl"], ["join", "The two circles where they join", 0, "circ2"]], fin:(q, a) => `About ${a} is painted.` },
    buoy:{ of:"paint", join:true, ball:true, mk:() => { const [r, h] = pick([[30, 40], [36, 48], [25, 60], [40, 42], [27, 36]]); return { r, h }; }, gv:true, u:"cm",
      ask:(q, D, S) => `A buoy is a cone on top of half of a sphere. They both have ${D}, and ${S("cone")}. The outside is painted. What area is painted?`,
      why:"The circle where the cone meets the half sphere is inside. There is no other flat face.",
      pc:q => [{ t:"ball", id:"half", r:q.r, a:-1, b:0, z:0, ci:1 }, { t:"cone", id:"roof", r:q.r, h:q.h, z:0, ci:0 }],
      sf:() => [["roof", "The curved surface of the cone", 1, "cone"], ["half", "The curved surface of the half sphere", 1, "half"], ["join", "The circle where they join", 0, "circ"]], fin:(q, a) => `About ${a} is painted.` },
    gem:{ of:"polish", pq:"Which parts can be polished?", yn:"Can it be polished?", wk:"Polish the outside", join:true, mk:() => { const [b, h] = pick([[3, 4], [6, 8], [5, 12], [8, 6], [9, 12]]); return { b:2 * b, h }; }, gv:true, u:"mm",
      ask:(q, D, S) => `A glass bead is two square pyramids joined at their bases. Each side of the square is ${vs(q.b)} mm long, and ${S("each")}. The whole outside is polished. What area is polished?`,
      why:"The square where the pyramids join is inside the bead. Only the eight triangles are outside.",
      pc:q => [{ t:"pyr", id:"tri2", w:q.b, d:q.b, h:q.h, z:0, dn:true, ci:1 }, { t:"pyr", id:"tri", w:q.b, d:q.b, h:q.h, z:0, ci:1 }],
      sf:() => [["tri", "The eight triangles", 1, "tri8"], ["join", "The square where they join", 0, "sq"]], fin:(q, a) => `${a} is polished.` },
    post:{ of:"varnish", join:true, box:true, mk:() => { const [b, h] = pick([[6, 8], [5, 12], [8, 6], [9, 12], [4.5, 6]]); return { b:2 * b, h, H:pick([10, 12, 15, 20]) }; }, gv:true, u:"cm",
      ask:(q, D, S) => `A wooden trophy base is a square prism with a square pyramid on top. The prism is ${vs(q.b)} cm by ${vs(q.b)} cm and ${vs(q.H)} cm high, and ${S("pyramid")}. All of the outside is varnished, even the bottom. What area is varnished?`,
      why:"The square where the pyramid meets the prism is inside the wood. Everything else can be varnished.",
      pc:q => [{ t:"box", id:"wall", w:q.b, d:q.b, h:q.H, z:0, ci:4 }, { t:"pyr", id:"tri", w:q.b, d:q.b, h:q.h, z:q.H, ci:1 }],
      sf:() => [["tri", "The four triangles", 1, "tri4"], ["wall", "The four sides of the prism", 1, "box4"], ["floor", "The square at the bottom", 1, "sq"], ["join", "The square where they join", 0, "sq"]], fin:(q, a) => `${a} is varnished.` }
  };
  const S5 = { mix:["silo", "silo", "silo", "tent", "roof", "hat", "dome", "gas", "buoy", "gem", "post"], silo:["silo"], one:["tent", "roof", "hat", "dome"], join:["silo", "gas", "buoy", "gem", "post"] };

  function makeQ(tab, set){
    const num = numOf(set);
    if(tab === 1){
      const k = set.s1 === "mix" ? pick(["sq", "sq", "sq", "co", "co", "re"]) : set.s1, F = { sq:{ mix:["l", "l", "h", "b", "e", "le"], l:["l"], o:["h", "b"], e:["e", "le"] }, co:{ mix:["l", "l", "h", "b"], l:["l"], o:["h", "b"], e:["l"] }, re:{ mix:["l"], l:["l"], o:["l"], e:["l"] } }[k][set.sf];
      const find = pick(F);
      if(k === "re"){ const [a, b, h] = num === "any" ? [rnd(3, 7), rnd(3, 7), rnd(4, 10)] : pick(num === "dec" ? T_RD : T_R); return a === b ? null : { tab, k, w:2 * a, d:2 * b, h, pl:pick(["x", "y"]), find, u:unitOf(Math.max(2 * a, 2 * b, h)) }; }
      const on = find === "e" || find === "le", [a, b] = trip(num, on ? 1.05 : .7, 2.6);
      if(on){ const h = Math.sqrt(b * b - a * a); return { tab, k, half:a, l:b, h, on, find, u:unitOf(b) }; }
      if(num === "any" && find !== "l"){ for(let i = 0; i < 300; i++){ const lg = rnd(6, 16), x = rnd(3, lg - 1), y = Math.sqrt(lg * lg - x * x), k1 = find === "h" ? y / x : x / y; if(LEN(y * y).ex || k1 < .7 || k1 > 2.6) continue; return Object.assign({ tab, k, find, lg, giv:k === "co" ? givR(set) : null, u:unitOf(2 * lg) }, find === "h" ? { half:x, h:y } : { half:y, h:x }); } }
      return { tab, k, half:a, h:b, find, giv:k === "co" ? givR(set) : null, u:unitOf(Math.max(2 * a, b)) };
    }
    if(tab === 2){
      const k = set.s2 === "mix" ? pick(["sq", "sq", "re"]) : set.s2;
      if(k === "re"){ const [a, b, h] = num === "any" ? [rnd(3, 7), rnd(3, 7), rnd(4, 10)] : pick(num === "dec" ? T_RD : T_R); return a === b ? null : { tab, k, w:2 * a, d:2 * b, h, sl:num === "any" ? "h" : givL(set), u:unitOf(Math.max(2 * a, 2 * b, h)) }; }
      const [a, h] = trip(num); return { tab, k, w:2 * a, d:2 * a, h, sl:num === "any" ? "h" : givL(set), u:unitOf(Math.max(2 * a, h)) };
    }
    if(tab === 3){ const [r, h] = trip(num, .5, 2.6); return { tab, r, h, sl:num === "any" ? "h" : givL(set), giv:givR(set), cl:set.s3 === "mix" ? Math.random() < .65 : set.s3 === "cl", u:unitOf(Math.max(2 * r, h)) }; }
    if(tab === 4){ const r = num === "dec" || num === "any" ? pick([1.5, 2.5, 3.5, 4.5, 6.5, 7.5]) : rnd(2, 12); return { tab, k:set.s4 === "mix" ? pick(["sp", "sp", "sp", "he", "bo"]) : set.s4 === "he" ? pick(["he", "bo"]) : "sp", r, giv:givR(set), u:unitOf(2 * r) }; }
    const c = pick(S5[set.s5] || S5.mix), C = CTX[c], q = Object.assign({ tab, c, u:C.u, giv:givR(set), sl:C.gv ? givL(set) : "h" }, C.mk()); q.ord = shuffle(C.sf(q).map((x, i) => i)); return q;
  }
  const DEFQ = {
    1:() => ({ tab:1, k:"sq", half:5, h:12, find:"l", giv:null, u:"cm" }),
    2:() => ({ tab:2, k:"sq", w:10, d:10, h:12, sl:"h", u:"cm" }),
    3:() => ({ tab:3, r:6, h:8, sl:"l", giv:"r", cl:true, u:"cm" }),
    4:() => ({ tab:4, k:"sp", r:5, giv:"r", u:"cm" }),
    5:() => ({ tab:5, c:"silo", r:3, h:2.25, H:8, rate:12, u:"m", giv:"r", sl:"h", ord:[2, 0, 3, 1] })
  };
  const qSig = q => { const c = Object.assign({}, q); delete c.ord; delete c.own; return JSON.stringify(c); };

  /* everything a question needs, worked out once */
  function derive(q){
    const R = derive0(q), w = v => numKeys(v), p = (r, l) => ["pi", "mul", ...w(r), "mul", ...lk(l)];
    /* the calculator's keys for the whole answer; a square root always comes last, or is left with the right arrow */
    if(q.tab === 2) R.keys = !R.sur ? null : R.sq ? [...w(R.w), "sq", "add", "2", "mul", ...w(R.w), "mul", ...lk(R.l1), "eq"] : [...w(R.w), "mul", ...w(R.d), "add", ...w(R.w), "mul", ...lk(R.l1), ...(R.l1.ex ? [] : ["right"]), "add", ...w(R.d), "mul", ...lk(R.l2), "eq"];
    else if(q.tab === 3 && R.sur) R.keys = [...(q.cl ? ["pi", "mul", ...w(q.r), "sq", "add"] : []), ...p(q.r, R.l), "eq"];
    else if(R.V) R.keys = exKeys(R.V).concat("eq");
    return R;
  }
  function derive0(q){
    const R = { u:q.u };
    if(q.tab === 1){
      const pl = q.pl || "x", re = q.k === "re", lg = q.on ? q.l : q.lg, hf = re ? LV(pl === "x" ? q.w / 2 : q.d / 2) : lg && q.find === "b" ? LEN(lg * lg - q.h * q.h) : LV(q.half), h = lg && q.find !== "b" ? LEN(lg * lg - hf.sq) : LV(q.h), l = lg ? LV(lg) : LEN(h.sq + hf.sq);
      const w = re ? q.w : 2 * hf.v, d = re ? q.d : w, eh = re ? LV(pl === "x" ? q.d / 2 : q.w / 2) : hf, e = LEN(l.sq + eh.sq);
      Object.assign(R, { w, d, h, half:hf, l, e, pl, r:q.k === "co" ? hf.v : null });
      R.T = q.on ? RT(l, hf, e, q.find === "e" ? "C" : "A", "face", "f") : RT(h, hf, l, { l:"C", h:"A", b:"B" }[q.find], "in", q.k === "co" ? "c" : pl);
      R.val = q.find === "b" && q.k !== "co" ? 2 * R.T.u.v : R.T.u.v; R.sur = !R.T.u.ex;
      return R;
    }
    if(q.tab === 2){
      const { w, d } = q, l1 = LEN(q.h * q.h + d * d / 4), l2 = LEN(q.h * q.h + w * w / 4), sq = q.k === "sq";
      Object.assign(R, { w, d, h:LV(q.h), l1, l2, sq, B:rx(w * d), P:rx(2 * (w + d)), t1:w * l1.v / 2, t2:d * l2.v / 2, sur:!l1.ex || !l2.ex });
      R.TT = sq ? [RT(LV(q.h), LV(w / 2), l2, "C", "in", "x")] : [RT(LV(q.h), LV(d / 2), l1, "C", "in", "y"), RT(LV(q.h), LV(w / 2), l2, "C", "in", "x")];
      R.lat = 2 * R.t1 + 2 * R.t2; R.val = R.B + R.lat; if(!R.sur){ R.t1 = rx(R.t1); R.t2 = rx(R.t2); R.lat = rx(R.lat); R.val = rx(R.val); }
      return R;
    }
    if(q.tab === 3){
      const l = cL(q.r, q.h); Object.assign(R, { r:q.r, h:LV(q.h), l, sur:!l.ex, T:RT(LV(q.h), LV(q.r), l, "C", "in", "c") });
      R.C = l.ex ? EX(0, rx(q.r * l.v)) : null; R.B = EX(0, q.r * q.r); R.V = l.ex ? q.cl ? exAdd(R.C, R.B) : R.C : null; R.cur = PI * q.r * l.v; R.val = R.cur + (q.cl ? PI * q.r * q.r : 0); R.fr = l.ex ? ratio(q.r, l.v) : null;
      return R;
    }
    if(q.tab === 4){ const s = EX(0, 4 * q.r * q.r); Object.assign(R, { r:q.r, S:s, half:exMul(s, .5), B:EX(0, q.r * q.r) }); R.V = q.k === "sp" ? s : q.k === "he" ? exAdd(R.half, R.B) : R.half; R.val = exVal(R.V); return R; }
    const C = CTX[q.c], b = q.b, sq = b != null; R.C = C; R.w = q.w || b; R.d = q.d || b; R.r = q.r;
    if(q.h != null){ R.h = LV(q.h); if(sq || C.rect){ R.l1 = LEN(q.h * q.h + R.d * R.d / 4); R.l2 = LEN(q.h * q.h + R.w * R.w / 4); R.l = R.l2; R.TT = C.rect ? [RT(LV(q.h), LV(R.d / 2), R.l1, "C", "in", "y"), RT(LV(q.h), LV(R.w / 2), R.l2, "C", "in", "x")] : [RT(LV(q.h), LV(R.w / 2), R.l2, "C", "in", "x")]; } else { R.l = cL(q.r, q.h); R.TT = [RT(LV(q.h), LV(q.r), R.l, "C", "in", "c")]; } }
    const l = R.l && R.l.v, r = q.r, big = C.rect && q.w >= q.d;
    const AR = { cone:() => [EX(0, rx(r * l)), `π × ${vs(r)} × ${vs(l)}`], cyl:() => [EX(0, rx(2 * r * q.H)), `2 × π × ${vs(r)} × ${vs(q.H)}`], circ:() => [EX(0, r * r), `π × ${vs(r)}²`], circ2:() => [EX(0, 2 * r * r), `2 × π × ${vs(r)}²`], half:() => [EX(0, 2 * r * r), `2 × π × ${vs(r)}²`], ball:() => [EX(0, 4 * r * r), `4 × π × ${vs(r)}²`],
      tri4:() => [EX(2 * b * l), `4 × ½ × ${vs(b)} × ${vs(l)}`], tri8:() => [EX(4 * b * l), `8 × ½ × ${vs(b)} × ${vs(l)}`], sq:() => [EX(R.w * R.d), `${vs(R.w)} × ${vs(R.d)}`], box4:() => [EX(4 * b * q.H), `4 × ${vs(b)} × ${vs(q.H)}`],
      t1:() => big ? [EX(q.w * R.l1.v), `2 × ½ × ${vs(q.w)} × ${vs(R.l1.v)}`] : [EX(q.d * R.l2.v), `2 × ½ × ${vs(q.d)} × ${vs(R.l2.v)}`], t2:() => big ? [EX(q.d * R.l2.v), `2 × ½ × ${vs(q.d)} × ${vs(R.l2.v)}`] : [EX(q.w * R.l1.v), `2 × ½ × ${vs(q.w)} × ${vs(R.l1.v)}`] };
    R.big = big; R.sf = C.sf(q, R).map(([id, nm, on, f]) => { const [a, t] = AR[f](); return { id, nm, on:!!on, f, a, t }; }); R.on = R.sf.filter(s => s.on);
    R.V = R.on.reduce((e, s) => exAdd(e, s.a), EX(0, 0)); R.val = exVal(R.V); R.pi = Math.abs(R.V.b) > 1e-9; if(q.rate) R.lit = R.val / q.rate;
    return R;
  }
  /* answers that write well, and pictures that can be read */
  function okQ(q){
    if(!q) return { ok:false }; let R; try { R = derive(q); } catch(e){ return { ok:false }; }
    if(!(R.val > 0)) return { ok:false };
    if(q.tab === 2){ const k = q.w / q.d; if(k > 2.05 || k < .48 || q.h / Math.max(q.w, q.d) > 1.9 || q.h / Math.max(q.w, q.d) < .24) return { ok:false }; if(!R.sur && (dpOf(R.t1) > 2 || dpOf(R.t2) > 2 || dpOf(R.val) > 2)) return { ok:false }; }
    if(q.tab === 1 && q.k === "re"){ const k = q.w / q.d; if(k > 2.05 || k < .48) return { ok:false }; }
    if(q.tab === 3 && R.C && dpOf(R.C.b) > 2) return { ok:false };
    if(q.rate && Math.abs(R.lit - Math.round(R.lit)) < .06) return { ok:false };
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, s1:"mix", sf:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", slg:"mix", giv:"mix", num:"whole", ans:"both", dp:1, pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, fvs:{}, fvT:null, pick:null, hv:null, cf:{}, drag:null, calc:false, vw:0, cz:-31, ce:24, vt:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;
  const dpWords = dp => dp === 1 ? "1 decimal place" : "2 decimal places";

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SENT = t => ({ sent:t });
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const UNB = Object.fromEntries(Object.entries(UNF).map(([k, v]) => [v, k]));
  const toH = t => t.replace(/√([\d.\u202F]+)/g, (m, a) => RAD(a)).replace(/([\d.\u202F]+|r)²/g, (m, a) => SQ(a)).replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => FR(...UNB[c].split("/"))).replace(/(^|[^\d/>])(\d+)\/(\d+)(?![\d/])/g, (m, a, b, c) => a + FR(b, c));
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  /* the answer: exact, or rounded when a slant height is a square root */
  const valT = () => { const R = S.R; return R.sur ? fx(R.val, DP()) : R.V ? exTxt(R.V) : vs(R.val); }, valH = () => { const R = S.R; return R.sur ? fx(R.val, DP()) : R.V ? exH(R.V) : vs(R.val); };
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
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  /* what the three lengths of a right triangle are called, and the letters used for them */
  const NMT = { x:["perpendicular height", "half of the base edge", "slant height"], y:["perpendicular height", "half of the base edge", "slant height"], c:["perpendicular height", "radius", "slant height"], f:["slant height", "half of the base edge", "slant edge"] };
  const LETT = { x:["h", "x", "l"], y:["h", "x", "l"], c:["h", "r", "l"], f:["l", "x", "e"] };
  const the = n => /^half/.test(n) ? n : "the " + n;
  /* a slant height that has to be worked out goes through HIDE (the quizzes mask it); one the question gives doesn't */
  const hidL = (s, pl) => { const q = S.q, R = S.R; return q.tab === 1 || q.sl === "l" ? s : HIDE("v:l" + (R.TT && R.TT.length > 1 ? pl : ""), s); };
  /* a surface's working, with its slant height hidden in the same way: it is always the last number */
  const tS = s => { const R = S.R, pl = s.f === "t1" ? R.big ? "y" : "x" : s.f === "t2" ? R.big ? "x" : "y" : ""; return ["cone", "tri4", "tri8", "t1", "t2"].includes(s.f) ? s.t.replace(/[^ ]+$/, m => hidL(m, pl)) : s.t; };
  const LN1 = { h:"perpendicular height", l:"slant height", e:"slant edge" };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, u = R.u, U_2 = U2(), both = set.ans !== "dec";
    let v = { st:"home", ln:{}, names:false, tri:false, known:[], hi:null, rad:q.giv !== "d", t:0 };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, tot:false }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const V = () => HIDE("v:tot", valT()), VH = () => NUM(HIDE("v:tot", valH())), X = L => vs(L.v);
    const mistake = (tip, h, note, vv) => { if(set.mis) add("mis", "A tempting mistake", tip, { dur:600, v:vv || {}, w:[{ h:`${h}<span class="wt">${note}</span>`, mis:true }] }); };
    const radius = () => {
      if(q.giv !== "d") return; const d = vs(2 * q.r), r = HIDE("v:r", vs(q.r));
      if(set.pred) add("radq", "What is the radius?", "The formulas use the radius, from the centre to the edge. Which length is it? Choose one.", { live:true, dur:500 });
      add("rad", "The radius", `${d} ${u} goes right across the circle, so it is the diameter. The radius is half of it: ${d} ÷ 2 = ${r} ${u}.`, { dyn:"rad", dur:800, v:{ rad:true }, w:[`<i class="lv">r</i> = ${d} ÷ 2 = <span class="cUnk">${NUM(r)}</span>`] });
    };
    /* the decimal, on the calculator */
    const decimal = (keys, val, id, un) => { if(!keys) return; add(id || "dec", "As a decimal", `On the calculator: ${both && !R.sur && R.V ? `${exTxt(R.V)} ` : ""}≈ ${HIDE("v:dec", fx(val, DP()))} ${un || U_2}, to ${dpWords(DP())}.`, { dur:700, v:{ tot:true }, keys, kv:val, w:[{ keys }, `≈ ${NUM(HIDE("v:dec", fx(val, DP())))}${un2()}`] }); };
    /* a right triangle: lift it out, then Pythagoras. n: "", "2" for a second one. nx: what the answer is called on the board */
    const pyth = (T, n, o) => {
      o = o || {}; const nm = NMT[T.pl], le = LETT[T.pl], i = "ABC".indexOf(T.un), let1 = le[i] + (o.sub || ""), [P1, P2, sg] = T.sq2, a = T.u, sq = L => L.ex ? `${vs(L.v)}²` : vq(L.sq), hv = o.hv || "v:l", key = [P1, P2];
      const ans = a.ex ? `${vs(a.v)}` : `√${vq(T.n)}`, dec = fx(a.v, DP()), lh = `<i class="lv">${let1.charAt(0)}</i>${o.sub ? `<span class="sb">${o.sub}</span>` : ""}`;
      add("tri" + n, o.t || "The right triangle inside", o.tip, { dur:o.dur || 1700, dyn:o.dyn, v:Object.assign({ st:"lift", tri:n ? 2 : 1, solved:false }, o.v || {}), w:o.w || [] });
      add("sl" + n, "Pythagoras' theorem", `${T.un === "C" ? `The ${nm[2]} is the longest side, opposite the right angle. Add the squares` : `The ${nm[2]} is the longest side, so take away`}: ${sq(P1)} ${sg} ${sq(P2)} = ${HIDE(hv + "2", vq(T.n))}. The number whose square is ${HIDE(hv + "2", vq(T.n))} is ${HIDE(hv, a.ex ? ans : `√${vq(T.n)} ≈ ${dec}`)}, so ${the(nm[i])} is ${HIDE(hv, a.ex ? ans : "about " + dec)} ${u}.${a.ex || q.tab === 1 ? "" : " Keep the square root for the next step, and round at the end."}`,
        { dur:900, v:{ st:"lift", tri:n ? 2 : 1, solved:true }, w:[`<span class="nw">${lh}<span class="sp">2</span> = ${toH(sq(P1))} ${sg} ${toH(sq(P2))} = ${NUM(HIDE(hv + "2", vq(T.n)))}</span>`, `<span class="nw">${lh} = ${HIDE(hv, RAD(vq(T.n)))} ${a.ex ? "=" : "≈"} <span class="${o.cls || "cLh"}">${NUM(HIDE(hv, a.ex ? vs(a.v) : dec))}</span><span class="un">${u}</span></span>`].concat(a.ex ? [] : [{ keys:["sqrt", ...numKeys(T.n), "eq"] }]) });
    };

    add("card", "The question", "");
    [null, heightSteps, pyrSteps, coneSteps, ballSteps, ctxSteps][q.tab]();

    /* ================= tab 1: which height? ================= */
    function heightSteps(){
      const T = R.T, co = q.k === "co", ed = vs(R.pl === "x" ? R.w : R.d), side = vs(R.pl === "x" ? R.d : R.w), nm = NMT[T.pl], i = "ABC".indexOf(T.un), f = q.find, fw = { l:"slant height", h:"perpendicular height", b:co ? "radius" : "side of the base", e:"slant edge", le:"slant height" }[f];
      add("solid", co ? "A right cone" : q.k === "sq" ? "A right square pyramid" : "A right rectangular pyramid", `The apex is the point at the top. In a right ${co ? "cone" : "pyramid"} it is straight above the ${co ? "centre" : "middle"} of the base.${co ? "" : " Every side is a triangle."}`, { dur:800, v:{ ln:{} } });
      add("lineq", "Which one is the slant height?", `Three lengths are drawn on this ${co ? "cone" : "pyramid"}. Click the one that is the slant height${q.k === "re" ? " of the triangle on the right" : ""}.`.replace(q.k === "re" && R.pl === "y" ? "on the right" : "\u0000", "at the front"), { live:true, dur:700, v:{ ln:{ h:1, l:1, e:1 }, plainL:true } });
      add("names", "Three lengths, three names", co ? "The perpendicular height goes straight down inside, at right angles to the base. The slant height goes down the outside, straight from the apex to the edge of the base. The radius goes from the centre to the edge." : "The perpendicular height goes straight down inside, at right angles to the base. The slant height goes down the middle of a triangle, at right angles to the edge of the base. The slant edge goes to a corner, where two triangles meet.", { dyn:"line", dur:900, v:{ plainL:false, names:true }, w:[SENT(`<span class="cHh">perpendicular height</span>: inside`), SENT(`<span class="cLh">slant height</span>: ${co ? "down the outside" : "down the middle of a face"}`), SENT(co ? "radius: across the base" : `<span class="cEh">slant edge</span>: to a corner`)] });
      add("ask", "What do we know?", `${{ l:`We know the perpendicular height and ${co ? "the " + (q.giv === "d" ? "diameter" : "radius") : "the sides of the base"}.`, h:`We know the slant height and ${co ? "the " + (q.giv === "d" ? "diameter" : "radius") : "the side of the base"}.`, b:"We know the perpendicular height and the slant height.", e:"We know the slant height and the side of the base.", le:"We know the slant edge and the side of the base." }[f]} We want the ${fw}${q.k === "re" ? ` of the triangle on the ${ed === side ? "" : `${vs(R.pl === "x" ? R.d : R.w)} ${u} edge`}` : ""}.`, { dur:900, v:{ names:false, ln:T.pl === "f" ? { l:1, e:1 } : { h:1, l:1 }, vals:true } });
      if(f !== "b" && set.pred && !co) add("halfq", "The bottom of the triangle", T.pl === "f" ? `The slant height cuts the triangle in half and makes a right triangle. How long is its bottom side? Choose one.` : `The perpendicular height and the slant height are two sides of a right triangle inside the pyramid. How long is its bottom side? Choose one.`, { live:true, dur:700, v:{ tri:1, noB:true } });
      else if(co && q.giv === "d"){ if(set.pred) add("radq", "The bottom of the triangle", "The perpendicular height and the slant height are two sides of a right triangle inside the cone. How long is its bottom side? Choose one.", { live:true, dur:700, v:{ tri:1, noB:true } }); }
      if(co && q.giv === "d" && f !== "b") add("rad", "The radius", `It goes from the centre to the edge, so it is the radius: half of the diameter. ${vs(2 * R.r)} ÷ 2 = ${HIDE("v:r", vs(R.r))} ${u}.`, { dyn:"rad", dur:800, v:{ rad:true, tri:1, noB:false }, w:[`<i class="lv">r</i> = ${vs(2 * R.r)} ÷ 2 = <span class="cUnk">${NUM(HIDE("v:r", vs(R.r)))}</span>`] });
      const half = `${T.pl === "f" ? vs(2 * T.B.v) : ed} ÷ 2 = ${HIDE("v:half", vs(T.B.v))}`;
      pyth(T, "", { dyn:f !== "b" && !co ? "half" : null, hv:"v:x", cls:{ l:"cLh", le:"cLh", h:"cHh", e:"cEh", b:"cUnk" }[f], v:{ noB:false, rad:true, ln:T.pl === "f" ? { l:1, e:1 } : { h:1, l:1 } }, w:f === "b" || co ? [] : [`<i class="lv">x</i> = ${half}`],
        t:"Lift the triangle out", tip:T.pl === "f" ? `The slant height meets the edge of the base at a right angle, in the middle. So the bottom side is half of the edge: ${half} ${u}. The slant edge is the longest side.` : co ? `The perpendicular height meets the radius at a right angle. The slant height is opposite the right angle, so it is the longest side.` : f === "b" ? "The perpendicular height meets the base at a right angle. The bottom side goes from the middle of the base to the middle of an edge, so it is half as long as the base." : `The bottom side goes from the middle of the base to the middle of an edge, so it is half of ${ed}: ${half} ${u}. The slant height is opposite the right angle, so it is the longest side.` });
      if(f === "b" && !co) add("dbl", "The whole side", `That is only from the middle to the edge. The whole side of the base is twice as long: 2 × ${lt(T.u)} ${R.sur ? "≈" : "="} ${HIDE("v:b", R.sur ? fx(R.val, DP()) : vs(R.val))} ${u}.`, { dur:800, v:{ st:"home", tri:1, solved:true, whole:true }, w:[`<i class="lv">b</i> = 2 × ${NUM(HIDE("v:x", T.u.ex ? vs(T.u.v) : RAD(vq(T.n))))} ${R.sur ? "≈" : "="} <span class="cUnk">${NUM(HIDE("v:b", R.sur ? fx(R.val, DP()) : vs(R.val)))}</span>`] });
      if(T.un === "C" && !co) mistake(`${T.pl === "f" ? vs(2 * T.B.v) : ed} ${u} is the whole edge. The triangle only goes to the middle of it.`, toH(`${lt(T.A)}² + ${T.pl === "f" ? vs(2 * T.B.v) : ed}²`), "the whole edge", { st:"home", tri:1, wrongB:true });
      else if(T.un === "A") mistake(`Adding the squares would make the ${nm[0]} the longest side. It is shorter than the ${nm[2]}, so take away.`, toH(`${vs(T.C.v)}² + ${vs(T.B.v)}²`), "the longest side", { st:"home", tri:1 });
      const chk = T.un === "C" ? `The ${nm[2]} must be longer than the ${nm[0]}: ${HIDE("v:x", X1(T.u))} is more than ${X1(T.A)}.` : `${cap(the(nm[i]))} must be shorter than the ${nm[2]}: ${HIDE("v:x", X1(T.u))} is less than ${X1(T.C)}.`;
      add("check", "Does it make sense?", `${chk} ${co ? "Every line straight down the outside of the cone has the same slant height." : "The perpendicular height is always the shortest of the three, and the slant edge is always the longest."}`, { dur:800, v:{ st:"home", tri:1, solved:true, wrongB:false, whole:f === "b", fin:true } });
      if(set.alt && f === "l" && q.k === "sq"){ const E2 = rx(R.l.sq + R.half.sq); add("edge", "The slant edge as well", `Half of a sloping face is a right triangle too. Its sides are the slant height and half of the base edge, and the slant edge is the longest side: ${lt(R.l)}² + ${vs(R.half.v)}² = ${vq(E2)}, so the slant edge is ${R.e.ex ? vs(R.e.v) : `√${vq(E2)} ≈ ${fx(R.e.v, DP())}`} ${u}.`.replace(/√([\d.]+)²/, "$1"), { dur:1700, v:{ st:"lift", tri:"e", fin:false }, w:[{ alt:true, h:`<span class="nw"><i class="lv">e</i><span class="sp">2</span> = ${R.l.ex ? SQ(vs(R.l.v)) : vq(R.l.sq)} + ${SQ(vs(R.half.v))} = ${vq(E2)}</span>` }, { alt:true, h:`<span class="nw"><i class="lv">e</i> = ${R.e.ex ? vs(R.e.v) : `${RAD(vq(E2))} ≈ ${fx(R.e.v, DP())}`}<span class="un">${u}</span></span>` }] }); }
      add("drag", `Change the ${co ? "cone" : "pyramid"}`, `Drag the apex up and down, or use the sliders. ${co ? "Can the slant height ever be shorter than the perpendicular height?" : "Which of the three lengths is always the longest?"} What happens to them when the ${co ? "cone" : "pyramid"} is nearly flat?`, { live:true, dur:900, v:{ st:"live", tri:false, fin:false, ln:{ h:1, l:1, e:1 } }, w:[{ live:1 }] });
    }

    /* the slant heights a question needs, when the perpendicular height is given */
    function slants(what, vv){
      const TT = R.TT || [R.T], h = vs(R.h.v), co = TT[0].pl === "c", two = TT.length > 1;
      if(set.pred && q.tab !== 5) add("canq", co ? "Is this the length we need?" : "Is this the height we need?", co ? `The curved surface is made of straight lines from the apex to the edge of the base. Is each of them ${h} ${u} long? Choose one.` : `The area of a triangle is half of its base times its height. Is ${h} ${u} the height of ${two ? "these triangles" : "each triangle"}? Choose one.`, { live:true, dur:600, v:{ ln:{ h:1 } } });
      TT.forEach((T, i) => { const ed = T.pl === "x" ? R.w : R.d, oth = T.pl === "x" ? R.d : R.w, hf = `${vs(ed)} ÷ 2 = ${HIDE("v:half", vs(T.B.v))}`;
        pyth(T, i ? "2" : "", { dyn:i ? null : "can", hv:"v:l" + (two ? T.pl : ""), sub:two ? String(i + 1) : "", t:two ? i ? "The other slant height" : "The first slant height" : "We need the slant height", v:Object.assign({ ln:{ h:1, l:1 }, pl:T.pl, noB:false, known:[] }, vv || {}), w:co ? [] : [`<i class="lv">x</i> = ${hf}`],
          tip:co ? `${h} ${u} is the perpendicular height, inside. The curved surface uses the slant height, down the outside. It is the longest side of a right triangle, with the perpendicular height and the radius.` : two ? i ? `The triangles on the ${vs(oth)} ${u} edges lean over by a different amount. Their right triangle goes across half of the ${vs(ed)} ${u} side: ${hf} ${u}.` : `${h} ${u} is the perpendicular height, inside. Each triangle's own height is a slant height. For the ones on the ${vs(oth)} ${u} edges, the right triangle goes across half of the ${vs(ed)} ${u} side: ${hf} ${u}.` : `${h} ${u} is the perpendicular height, inside. A triangle's own height is measured on the triangle: that is the slant height. The right triangle inside goes across half of the base: ${hf} ${u}.` }); });
    }

    /* ================= tab 2: pyramids, two ways ================= */
    function pyrSteps(){
      const sq = R.sq, w = vs(R.w), d = vs(R.d), a = hidL(lt(R.l1), "y"), b = hidL(lt(R.l2), "x"), T = L => R.sur ? fx(L, DP()) : vs(L);
      add("solid", sq ? "A square pyramid" : "A rectangular pyramid", sq ? "The surface area is the area of all the faces: one square, and four triangles that are exactly the same." : "The surface area is the area of all the faces: one rectangle, and two pairs of triangles. The triangles that face each other are the same.", { dur:800, v:{ ln:q.sl === "l" ? { l:1 } : { h:1 }, vals:true } });
      if(q.sl === "h") slants();
      add("net", "Open it out", sq ? `Open the pyramid out flat. The height of each triangle is the slant height, ${R.l1.ex ? a : "about " + hidL(fx(R.l1.v, DP()), "y")} ${u}. Slide to fold it up again.` : `Open the pyramid out flat. Opposite triangles match. The two slant heights are different, because the base is longer one way than the other. Slide to fold it up again.`, { live:true, auto:true, dur:900, v:{ st:"net", ln:{}, tri:false } });
      add("base", "The base", `${sq ? "A square" : "A rectangle"}: ${w} × ${d} = ${HIDE("v:B", vs(R.B))} ${U_2}.`, { dur:700, v:{ known:["base"], hi:["base"] }, w:[`base = ${w} × ${d} = ${NUM(HIDE("v:B", vs(R.B)))}`] });
      if(sq) add("t1", "The four triangles", `Half of base × height, and the height is the slant height: ½ × ${w} × ${a} ${R.sur ? "≈" : "="} ${HIDE("v:t1", T(R.t1))} ${U_2} each. There are four of them.`, { dur:800, v:{ known:["base", "front", "right", "back", "left"], hi:["front", "right", "back", "left"] }, w:[`triangle = ${toH(`½ × ${w} × ${a}`)} ${R.sur ? "≈" : "="} ${NUM(HIDE("v:t1", T(R.t1)))}`] });
      else { add("t1", `The triangles on the ${w} ${u} edges`, `Their height is ${R.l1.ex ? a : `${a} ≈ ${hidL(fx(R.l1.v, DP()), "y")}`} ${u}: ½ × ${w} × ${a} ${R.sur ? "≈" : "="} ${HIDE("v:t1", T(R.t1))} ${U_2} each. There are two of them.`, { dur:800, v:{ known:["base", "front", "back"], hi:["front", "back"] }, w:[`<span class="cb">${toH(`½ × ${w} × ${a}`)}</span> ${R.sur ? "≈" : "="} ${NUM(HIDE("v:t1", T(R.t1)))}`] });
        add("t2", `The triangles on the ${d} ${u} edges`, `Their height is ${R.l2.ex ? b : `${b} ≈ ${hidL(fx(R.l2.v, DP()), "x")}`} ${u}: ½ × ${d} × ${b} ${R.sur ? "≈" : "="} ${HIDE("v:t2", T(R.t2))} ${U_2} each. There are two of them.`, { dur:800, v:{ known:["base", "front", "back", "right", "left"], hi:["right", "left"] }, w:[`<span class="cy">${toH(`½ × ${d} × ${b}`)}</span> ${R.sur ? "≈" : "="} ${NUM(HIDE("v:t2", T(R.t2)))}`] }); }
      const sum = sq ? `${vs(R.B)} + 4 × ${T(R.t1)}` : `${vs(R.B)} + 2 × ${T(R.t1)} + 2 × ${T(R.t2)}`;
      add("ans", "Add the faces", `${sum} ${R.sur ? "≈" : "="} ${V()} ${U_2}.${R.sur ? " Use the square root on the calculator, so that nothing is rounded early." : ""}`, { dur:800, v:{ tot:true }, w:[`SA = ${sum}`, `<span class="nw">${R.sur ? "≈" : "="} ${VH()}${un2()}</span>`].concat(R.sur ? [{ keys:R.keys }] : []), keys:R.sur ? R.keys : null });
      if(q.sl === "h") mistake(`${vs(q.h)} ${u} is the perpendicular height. It is shorter than the triangles really are.`, toH(sq ? `4 × ½ × ${w} × ${vs(q.h)}` : `2 × ½ × ${w} × ${vs(q.h)}`), "the height inside");
      else mistake(`${w} × ${a} is a rectangle. Each triangle is only half of it.`, `${sq ? 4 : 2} × ${w} × ${a}`, "rectangles, not triangles");
      if(sq){
        if(set.alt){ add("strip", "Another way: one long row", `Put the four triangles in a row. Along the bottom is the perimeter of the base: 4 × ${w} = ${vs(R.P)} ${u}. Every triangle is ${R.l1.ex ? a : fx(R.l1.v, DP())} ${u} high, so together they fill half of the rectangle around them.`, { dur:2400, v:{ st:"row", known:[], tot:false }, w:[{ alt:true, h:`${toH(`½ × ${vs(R.P)} × ${a}`)} ${R.sur ? "≈" : "="} ${NUM(HIDE("v:lat", T(R.lat)))}` }, { alt:true, h:`${T(R.lat)} + ${vs(R.B)} ${R.sur ? "≈" : "="} ${VH()}${un2()}` }] }); }
      } else {
        if(set.pred && set.alt) add("rowq", "Can we put them in a row?", `For a square pyramid, the four triangles in a row fill half of a rectangle: ½ × perimeter × slant height. Does that work here? Choose one.`, { live:true, dur:600, v:{ st:"net", tot:false } });
        if(set.alt) add("strip", "When a row doesn't work", `The triangles are not all the same height: ${R.l1.ex ? a : fx(R.l1.v, DP())} ${u} for one pair and ${R.l2.ex ? b : fx(R.l2.v, DP())} ${u} for the other. No single rectangle is twice as big as the row. Half of perimeter × slant height only works when every slant height is the same.`, { dyn:"row", dur:2400, v:{ st:"row", known:[], tot:false }, w:[{ alt:true, h:`<span class="nw">two slant heights: add the faces</span>`, sent:true }] });
      }
      add("form", sq ? "Every pyramid with equal slant heights" : "Every rectangular pyramid", sq ? "The base, and half of the perimeter times the slant height. The rule works for any right pyramid whose slant heights are all the same." : "The base, and two pairs of triangles, each with its own slant height.", { dur:700, v:{ st:sq && set.alt ? "row" : "net", tot:false }, w:[sq ? `SA = base + ${FR(1, 2)}<i class="lv">P</i><i class="lv">l</i>` : `SA = <i class="lv">wd</i> + <i class="lv">w</i><i class="lv">l</i><span class="sb">1</span> + <i class="lv">d</i><i class="lv">l</i><span class="sb">2</span>`] });
      add("drag", "Change the pyramid", `Slide to change the height${sq ? " and the base" : " or a side"}. Make the pyramid nearly flat: which area do the triangles get close to?`, { live:true, dur:900, v:{ st:"live", known:[] }, w:[{ live:2 }] });
      if(set.alt) add("many", "More and more sides", `Slide to give the base more sides. The triangles get thinner, but the rule stays the same: half of the perimeter × the slant height. What is the pyramid turning into?`, { live:true, dur:900, v:{ st:"many" }, w:[SENT("With more and more sides, a pyramid turns into a <b>cone</b>")] });
    }

    /* ================= tab 3: open a cone ================= */
    function coneSteps(){
      const r = vs(q.r), l = hidL(lt(R.l)), C = R.C ? exTxt(R.C) : fx(R.cur, DP()), CH = R.C ? exH(R.C) : fx(R.cur, DP()), eq = R.sur ? "≈" : "=", lw = R.l.ex ? l : hidL(fx(R.l.v, DP())), l2 = hidL(vq(R.l.sq)), rl = R.l.ex ? l : hidL(RAD(vq(R.l.sq))), ar = exTxt(EX(0, 2 * q.r)), al = hidL(exTxt(EX(0, 2 * R.l.v))), fr = x => HIDE("v:fr", x);
      add("solid", q.cl ? "A closed cone" : "An open cone", q.cl ? "Two surfaces: a circle for the base, and one curved surface that comes to a point." : "Only the curved surface: the base is open, so there is no circle to count.", { dur:800, v:{ ln:q.sl === "l" ? { l:1 } : { h:1 }, vals:true } });
      radius();
      if(q.sl === "h") slants();
      if(set.pred) add("shapeq", "What shape will it be?", "Cut the curved surface in a straight line from the edge to the apex, then open it out flat. What shape will it be? Choose one.", { live:true, dur:700, v:{ st:"cut", ln:{ l:1 }, tri:false } });
      add("open", "Open it flat", "It is a sector: part of a circle. Nothing stretches, so every straight line from the apex to the edge stays the same length. Slide to roll it up again.", { dyn:"shape", live:true, auto:true, dur:900, v:{ st:"open", ln:{}, tri:false } });
      if(set.pred) add("secq", "The radius of the sector", `The sector has its own radius, from its point to its curved edge. How long is it? Choose one.`, { live:true, dur:500, v:{ ghost:false } });
      add("arc", "What we know about the sector", `Its radius is the slant height, ${lw} ${u}. Its curved edge went once around the base, so its length is 2 × π × ${r} = ${exTxt(EX(0, 2 * q.r))} ${u}.`, { dyn:"sec", dur:900, v:{ arc:true, sr:true }, w:[`radius of sector = <span class="cLh">${NUM(rl)}</span>`, `arc = 2 × π × ${r} = <span class="cUnk">${NUM(exH(EX(0, 2 * q.r)))}</span>`] });
      const f = R.fr;
      add("frac", "How much of the circle?", `Draw the whole circle with radius ${lw} ${u}. All the way round is 2 × π × ${l}${R.sur ? "" : ` = ${al} ${u}`}. The sector only has ${ar} of that, so it is ${f ? fr(`${f[0]}/${f[1]}`) : `${r}/${l}, or about ${fr(fx(q.r / R.l.v, 2))}`} of the circle: the radius divided by the slant height.`, { dur:1000, v:{ ghost:true }, w:[f ? `${FR(ar, al)} = ${fr(FR(f[0], f[1]))} of the circle` : `${FR(r, rl)} of the circle`] });
      const ff = f ? fr(FR(f[0], f[1])) : FR(r, rl), ft = f ? fr(`${f[0]}/${f[1]}`) : `${r}/${l}`;
      add("cur", "The curved surface", `${ft} of the area of the circle: ${f ? `${ft} × π × ${l}²` : `that fraction of π × ${l2}`}. That is the same as π × ${r} × ${l} ${eq} ${HIDE("v:C", C)} ${U_2}.`, { dur:900, v:{ ghost:true, known:["cur"], tot:!q.cl }, w:[`curved = ${ff} × π × ${R.l.ex ? SQ(l) : l2}`, `<span class="nw">= π × ${r} × ${toH(l)} ${eq} ${NUM(HIDE("v:C", CH))}${un2()}</span>`].concat(R.sur && !q.cl ? [{ keys:R.keys }] : []) });
      if(q.sl === "h") mistake(`${vs(q.h)} ${u} is the perpendicular height, inside the cone. The curved surface is ${lw} ${u} from the apex to the edge.`, `π × ${r} × ${vs(q.h)}`, "the height inside");
      else mistake(`2 × π × ${r} × ${l} is the curved surface of a can that is ${l} ${u} high. The cone comes to a point, so it has only half as much.`, `2 × π × ${r} × ${l}`, "a can, not a cone");
      if(q.cl){ add("ans", "Add the base", `The base is a circle: π × ${r}² = ${exTxt(R.B)} ${U_2}. ${R.V ? `${exTxt(R.C)} + ${exTxt(R.B)} = ${V()} ${U_2}${both ? " exactly" : ""}.` : `Together: π × ${r}² + π × ${r} × ${l} ≈ ${V()} ${U_2}.`}`, { dur:900, v:{ known:["cur", "base"], tot:true, ghost:false }, w:[`base = ${toH(`π × ${r}²`)} = ${NUM(exH(R.B))}`, R.V ? `SA = ${exH(R.C)} + ${exH(R.B)} = ${VH()}${un2()}` : `SA ≈ ${VH()}${un2()}`].concat(R.sur ? [{ keys:R.keys }] : []) }); }
      if(!R.sur && set.ans !== "pi") decimal(R.keys, R.val);
      if(set.alt) add("alt", "Another way: cut it into slices", `Cut the sector into thin slices and turn every second one around. They make a shape that is very close to a rectangle: ${lw} ${u} high, and half of the curved edge wide. Half of ${exTxt(EX(0, 2 * q.r))} is π × ${r}. So the area is π × ${r} × ${l}.`, { dur:2600, v:{ st:"slices", known:[], ghost:false, tot:false }, w:[{ alt:true, h:`<span class="nw">${toH(`½ × 2 × π × ${r}`)} × ${toH(l)} ${eq} ${NUM(HIDE("v:C", CH))}</span>` }] });
      add("form", "Every cone", q.cl ? "The curved surface is π × radius × slant height. A closed cone has a circle as well." : "The curved surface is π × radius × slant height. The perpendicular height is not in the formula.", { dur:700, v:{ st:"open", ghost:false, arc:true, sr:true, letters:true }, w:[`curved surface = <b class="nw">π<i class="lv">r</i><i class="lv">l</i></b>`].concat(q.cl ? [`SA = <b class="nw">π<i class="lv">r</i><i class="lv">l</i> + π${SQ(`<i class="lv">r</i>`)}</b>`] : []) });
      add("drag", "Change the cone", "Slide to change the radius and the slant height. What does the sector look like for a tall, thin cone? What happens when the radius is nearly as long as the slant height?", { live:true, dur:900, v:{ st:"live", letters:false }, w:[{ live:3 }] });
    }

    /* ================= tab 4: a sphere and its can ================= */
    function ballSteps(){
      const r = vs(q.r), D = vs(2 * q.r), SS = exTxt(R.S), k = q.k, half = exTxt(R.half);
      add("solid", k === "sp" ? "A sphere" : k === "he" ? "A closed half sphere" : "Half of a sphere", k === "sp" ? "One curved surface, and every point on it is the same distance from the centre. It can't be opened out flat without stretching, so we need another way to find its area." : k === "he" ? "Half of a sphere is called a hemisphere. This one is closed, so it has a curved surface and a flat circle. First we need the area of a whole sphere." : "Half of a sphere is called a hemisphere. This one is open, like a bowl, so only the curved surface counts. First we need the area of a whole sphere.", { dur:800, v:{ ln:{} } });
      radius();
      add("can", "Put the sphere in a can", `The can fits exactly: its radius is ${r} ${u} too, and it is as high as the sphere, ${D} ${u}. We know how to find the area of its curved surface.`, { dur:1200, v:{ st:"can" }, w:[SENT(`can: radius ${r}, height ${D}`)] });
      if(set.pred) add("canq", "Which has more area?", "Compare the surface of the sphere with the curved surface of the can. Leave out the can's top and bottom. Which one has more area? Choose one.", { live:true, dur:500 });
      add("band", "One thin band at a time", "Slice straight across, twice, close together. On the can this makes a ring. On the sphere the ring is shorter around, but it leans over, so it is wider. Slide it up and down: what do you notice about the areas?", { live:true, dur:1000, v:{ st:"band" }, w:[{ live:4 }] });
      if(set.alt) add("why", "Why do they match?", "Look at the band from the side. The two right triangles are similar, because the band is at right angles to the radius. So the band is wider by exactly as much as the ring is shorter. The thinner the band, the closer this is to exact.", { dur:1200, v:{ st:"why" }, w:[{ alt:true, h:`${FR("width of band", "its height")} = ${FR(r, "distance from the middle")}`, sm:true }] });
      add("push", "Every band fits the can", "Push every band straight out onto the can. Each one lands on a ring with the same area. So the whole sphere has the same area as the curved surface of the can.", { dyn:"can", live:true, auto:true, dur:900, v:{ st:"push" } });
      add("unroll", "Open the can", `The curved surface of the can is a rectangle: once around the can, 2 × π × ${r}, and as high as the can, ${D}. Its area is 2 × π × ${r} × ${D} = ${HIDE("v:S", SS)} ${U_2}.`, { live:true, auto:true, dur:900, v:{ st:"unroll" }, w:[`can = 2 × π × ${r} × ${D} = ${NUM(HIDE("v:S", exH(R.S)))}`] });
      add("four", "Four circles", `The sphere has the same area: ${HIDE("v:S", SS)} ${U_2}. A circle through its centre has an area of π × ${r}² = ${HIDE("v:c", exTxt(R.B))} ${U_2}, and four of them make ${HIDE("v:S", SS)}. So a sphere has exactly 4 times the area of that circle.`, { dur:1500, v:{ st:"four", tot:k === "sp" }, w:[`sphere = 4 × ${toH(`π × ${r}²`)} = ${NUM(HIDE("v:S", exH(R.S)))}${k === "sp" ? un2() : ""}`] });
      mistake(q.giv === "d" ? `${D} ${u} is the diameter. This answer is 4 times too big.` : `π × ${r}² is only the circle through the middle. The sphere's surface is 4 times as big.`, toH(q.giv === "d" ? `4 × π × ${D}²` : `π × ${r}²`), q.giv === "d" ? "the diameter" : "one circle");
      if(k !== "sp"){ add("halfs", "Half of it", `The curved surface of the half sphere is half of ${SS}: ${HIDE("v:H", half)} ${U_2}.`, { dur:1000, v:{ st:"half", known:["cur"], tot:k === "bo" }, w:[`curved = ½ × ${exH(R.S)} = ${NUM(HIDE("v:H", exH(R.half)))}${k === "bo" ? un2() : ""}`.replace("½", FR(1, 2))] });
        if(k === "he") add("ans", "Add the flat circle", `The flat face is a circle: π × ${r}² = ${exTxt(R.B)} ${U_2}. ${half} + ${exTxt(R.B)} = ${V()} ${U_2}${both ? " exactly" : ""}.`, { dur:900, v:{ known:["cur", "base"], tot:true }, w:[`circle = ${toH(`π × ${r}²`)} = ${NUM(exH(R.B))}`, `SA = ${exH(R.half)} + ${exH(R.B)} = ${VH()}${un2()}`] }); }
      if(set.ans !== "pi") decimal(R.keys, R.val);
      add("form", k === "sp" ? "Every sphere" : "Spheres and half spheres", k === "sp" ? "The surface area of a sphere is 4 times the area of a circle with the same radius." : "The curved surface of a half sphere has the same area as 2 circles. A closed one has the flat circle as well, so 3 circles.", { dur:700, v:{ st:k === "sp" ? "four" : "half", known:[], tot:false }, w:[`sphere = <b class="nw">4π${SQ(`<i class="lv">r</i>`)}</b>`].concat(k === "sp" ? [] : [`half sphere, open = <b class="nw">2π${SQ(`<i class="lv">r</i>`)}</b>`, `half sphere, closed = <b class="nw">3π${SQ(`<i class="lv">r</i>`)}</b>`]) });
      if(set.pred) add("dblq", "Double the radius", "Make the radius twice as long. How many times as big is the surface area? Choose one.", { live:true, dur:700, v:{ st:"live" } });
      add("drag", "Change the sphere", "Slide the radius. Twice the radius makes the circle 4 times as big, so the sphere's surface is 4 times as big too.", { live:true, dyn:"dbl", dur:700, v:{ st:"live" }, w:[{ live:5 }] });
    }

    /* ================= tab 5: in context ================= */
    function ctxSteps(){
      const pcs = R.C.pc(q, R), clsOf = s => ({ 0:"co", 1:"cb", 4:"cy" })[s.f === "t1" ? R.big ? 1 : 4 : s.f === "t2" ? R.big ? 4 : 1 : (pcs.find(p => p.id === s.id) || { ci:6 }).ci] || "cs";
      const C = R.C, on = R.on, off = R.sf.filter(s => !s.on), n = on.length, T = s => q.c && exTxt(s.a);
      add("solid", "Sketch it", `Draw the solid and mark the lengths on it.${q.rate ? ` 1 litre of ${C.of} covers ${vs(q.rate)} ${U_2}.` : ""}`, { dur:900, v:{ ln:R.l ? q.sl === "l" ? { l:1 } : { h:1 } : {}, vals:true }, w:[SENT(`${C.wk || `Covered with ${C.of}`}: find an <b>area</b>`)] });
      if(q.giv === "d" && R.r) radius();
      if(set.pred) add("coverq", "Which surfaces count?", `${C.pq || `Which parts have ${C.of} on them?`} Choose for each one, then check.`, { live:true, dur:500 });
      add("cover", off.length ? "Leave some out" : "Every surface counts", `${C.why} ${n === 1 ? "One part counts" : `${cap(NUMW[n])} parts count`}.`, { dyn:"cover", dur:900, live:!!C.join, auto:!!C.join, v:{ st:C.join ? "apart" : "home", off:true, ln:{} }, w:[SENT(on.map((s, i) => i ? s.nm.charAt(0).toLowerCase() + s.nm.slice(1) : s.nm).join(" + "))] });
      v = Object.assign({}, v, { st:"home" });
      if(R.l && q.sl === "h"){ slants("", { st:"lift", off:true }); }
      on.forEach((s, i) => { const seen = on.slice(0, i + 1).map(x => x.id), f = s.f, k = { tri4:`Four triangles, each half of ${vs(q.b)} × ${R.l && hidL(vs(R.l.v), "")}`, tri8:`Eight triangles, each half of ${vs(q.b)} × ${R.l && hidL(vs(R.l.v), "")}`, cone:`π × radius × slant height`, cyl:"Once around, times the height", circ:"A circle", half:"Half of a sphere is 2 × π × radius²", ball:"Two half spheres make one sphere: 4 × π × radius²", box4:"Four rectangles, all the same", sq:"A square", t1:"Two triangles, each with a base on a longer side", t2:"Two triangles, each with a base on a shorter side" }[f];
        add("a" + i, s.nm, `${k}: ${tS(s)} = ${HIDE("v:a" + i, exTxt(s.a))} ${U_2}.`, { dur:800, v:{ st:"home", off:true, known:seen, hi:[s.id], tri:false, ln:R.l ? { l:1 } : {}, tot:n === 1 }, w:[`<span class="${clsOf(s)}">${toH(tS(s))}</span> = ${NUM(HIDE("v:a" + i, exH(s.a)))}`] }); });
      if(n > 1) add("ans", "Add them", `${on.map(T).join(" + ")} = ${V()} ${U_2}${R.pi ? " exactly" : ""}.`, { dur:800, v:{ known:on.map(s => s.id), hi:null, tot:true }, w:[`<i class="lv">A</i> = ${on.map(s => exH(s.a)).join(" + ")} = ${VH()}${un2()}`] });
      if(R.pi) decimal(R.keys, R.val);
      if(q.rate) add("lit", "How many litres?", `1 litre covers ${vs(q.rate)} ${U_2}, so divide: ${R.pi ? "about " + fx(R.val, DP()) : vs(R.val)} ÷ ${vs(q.rate)} ≈ ${HIDE("v:lit", fx(R.lit, 1))} litres. That isn't a whole number of litres, and the paint must not run out, so round up.`, { dur:700, w:[`${fx(R.val, DP())} ÷ ${vs(q.rate)} ≈ ${NUM(HIDE("v:lit", fx(R.lit, 1)))}`] });
      const a = `${R.pi ? fx(R.val, DP()) : vs(R.val)} ${U_2}`, L = Math.ceil(R.lit || 0);
      add("fin", "Answer the question", NB(`${C.fin(q, a)}${q.rate ? ` ${HIDE("v:L", vs(L))} litres of ${C.of} are needed.` : ""}`), { dur:900, v:{ hi:null, ln:{}, known:[], done:true, tot:false }, w:[SENT(NB(`${C.fin(q, `<b>${a}</b>`)}${q.rate ? ` <b>${HIDE("v:L", vs(L))} litres</b> of ${C.of} are needed.` : ""}`))] });
    }

    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i, alt:s.id === "alt" }, typeof x === "string" ? { h:x } : x))));
  }
  const NUMN = ["", "₁", "₂"], NUMW = ["", "one", "two", "three", "four", "five", "six"];
  /* a length in words: exact, or to the chosen number of places */
  const X1 = L => L.ex ? vs(L.v) : fx(L.v, DP());
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote, q = S.q;
    if(s.dyn === "line" && S.pick) return (S.pick === "l" ? "We clicked the slant height. " : `We clicked the ${S.pick === "e" && q.k === "co" ? "radius" : LN1[S.pick]}. `) + s.tip;
    if(s.dyn === "cover" && S.chk) return s.tip + (coverOK() ? " We chose correctly for all of them." : " Look again at the ones we chose.");
    if(!V || !S.set.pred) return s.tip;
    const say = (ok, n) => s.tip + " " + (ok ? "That's what we chose." : n || "Not what we chose.");
    if(s.dyn === "rad") return say(V === "r", V === "d" ? "We chose the diameter." : "Not what we chose.");
    if(s.dyn === "half") return say(V === "b", V === "w" ? "We chose the whole edge." : V === "o" ? "We chose half of the other side." : "Not what we chose.");
    if(s.dyn === "can") return q.tab === 4 ? say(V === "same") : say(V === "no", "We said yes, but the triangles lean over.".replace("the triangles lean over", R.r ? "those lines lean over" : "the triangles lean over"));
    if(s.dyn === "shape") return say(V === "sec");
    if(s.dyn === "sec") return say(V === "l", V === "r" ? "We chose the radius of the base." : V === "h" ? "We chose the perpendicular height." : "Not what we chose.");
    if(s.dyn === "row") return say(V === "no");
    if(s.dyn === "dbl") return say(V === "4");
    return s.tip;
  }
  const coverOK = () => S.R.sf.every((s, i) => S.cf[i] === (s.on ? "y" : "n"));

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<path d="M12 3L3 18l8 3 10-5z"/><path d="M12 3l-1 18"/><path d="M12 3v13" stroke-dasharray="2 3"/>`),
    2:icon(`<path d="M8 8h8v8H8z"/><path d="M8 8l4-6 4 6M16 8l6 4-6 4M8 16l4 6 4-6M8 8l-6 4 6 4"/>`),
    3:icon(`<path d="M12 21L3.500 10.500a11 11 0 0 1 17 0z"/><path d="M12 21V6.500" stroke-dasharray="2 3"/>`),
    4:icon(`<circle cx="12" cy="12" r="7"/><path d="M5 5v14M19 5v14"/><path d="M5 12c2 2.400 12 2.400 14 0"/>`),
    5:icon(`<path d="M5 10v10c2 1.500 12 1.500 14 0V10"/><path d="M12 3L5 10c2 1.500 12 1.500 14 0z"/>`)
  };
  const TAG = { 1:"Which height?", 2:"Pyramids", 3:"Cones", 4:"Spheres", 5:"In context" };
  function cardParts(){
    const q = S.q, R = S.R, pi = q.tab === 2 || R.sur ? R.sur ? ` Give the answer to ${dpWords(DP())}.` : "" : S.set.ans === "pi" ? " Give the exact answer, in terms of π." : S.set.ans === "dec" ? ` Give the answer to ${dpWords(DP())}.` : ` Give the answer in terms of π, then to ${dpWords(DP())}.`, len = `Lengths are in ${unitW(R.u)}.`;
    if(q.tab === 1){ const f = { l:"slant height", h:"perpendicular height", b:q.k === "co" ? q.giv === "d" ? "radius" : "radius" : "side of the base", e:"slant edge", le:"slant height" }[q.find], nm = { sq:"square pyramid", re:"rectangular pyramid", co:"cone" }[q.k];
      const kn = q.k === "re" ? `Its base is ${vs(q.w)} ${R.u} by ${vs(q.d)} ${R.u}, and its perpendicular height is ${vs(q.h)} ${R.u}.` : `Its ${{ l:"perpendicular height is " + vs(R.h.v), h:"slant height is " + X1(R.l), b:"perpendicular height is " + vs(R.h.v), e:"slant height is " + X1(R.l), le:"slant edge is " + X1(R.e) }[q.find]} ${R.u}, and ${q.find === "b" ? "its slant height is " + X1(R.l) : q.k === "co" ? q.giv === "d" ? "its diameter is " + vs(2 * R.r) : "its radius is " + vs(R.r) : "each side of its base is " + vs(R.w)} ${R.u}.`;
      return { t:"Which height?", s:cap(nm), word:true, slot:NB(`Find the ${f} of this ${nm}${q.k === "re" ? `, for a triangle on ${/^(8|11|18)/.test(vs(R.pl === "x" ? R.d : R.w)) ? "an" : "a"} ${vs(R.pl === "x" ? R.d : R.w)} ${R.u} edge` : ""}. ${kn}`) + mini(), note:R.sur ? pi.trim() : "Sketch it, and mark the lengths." }; }
    if(q.tab === 2) return { t:"Pyramids", s:R.sq ? "Square pyramid" : "Rectangular pyramid", word:true, slot:`Find the surface area of this ${R.sq ? "square" : "rectangular"} pyramid.` + mini(), note:len + pi };
    if(q.tab === 3) return { t:"Open a cone", s:q.cl ? "Closed cone" : "Open cone", word:true, slot:(q.cl ? "Find the surface area of this closed cone." : "Find the area of the curved surface of this cone.") + mini(), note:len + pi };
    if(q.tab === 4) return { t:"A sphere and its can", s:{ sp:"Sphere", he:"Closed half sphere", bo:"Open half sphere" }[q.k], word:true, slot:{ sp:"Find the surface area of this sphere.", he:"Find the surface area of this half sphere, with its flat face.", bo:"Find the area of the curved surface of this half sphere." }[q.k] + mini(), note:len + pi };
    const D = q.giv === "d" ? `a diameter of ${vs(2 * R.r)} ${R.u}` : `a radius of ${vs(R.r || 0)} ${R.u}`, Sx = w => { const th = { roof:"the cone", tent:"the tent", hat:"it", cone:"the cone", each:"each pyramid", pyramid:"the pyramid" }[w]; return q.sl === "l" ? w === "hat" ? `its slant height is ${vs(R.l.v)} ${R.u}` : `the slant height of ${th} is ${vs(R.l.v)} ${R.u}` : w === "hat" ? `it is ${vs(q.h)} ${R.u} high` : `${th} is ${vs(q.h)} ${R.u} high`; };
    return { t:"In context", s:"What gets covered?", word:true, slot:NB(R.C.ask(q, D, Sx)), note:"Sketch it first, and mark the lengths." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old ones fade out, so
     Back plays every move in reverse. Every face, cone, sphere and can is a sprite that can turn, travel and open. The perpendicular
     height is purple, the slant height orange and the slant edge teal, on every tab; a length to work out is pink; the answer is green.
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

  /* ---------------- flat pieces, cones, spheres and cans: the four kinds of sprite ----------------
     fa: a flat piece: pts in its own plane, q how it is turned as we see it, x, y where its origin is, s the scale
     cn: a cone's curved surface, cut and opened by op; its apex is the origin
     rv: anything turned on an axis: pf its outline as [distance from the axis, height]; rm marks the levels that are edges
     ro: the curved surface of a can, opened out by op; the origin is the bottom of the line that faces us */
  const inkOf = s => s.ink || COL.ink, fillOf = (ci, k, n) => mixW(FC[ci].c, k, shade(n)), QCOS = 64;
  function faSvg(s){
    const R = qMat(s.q), P = s.pts.map(p => [s.x + s.s * (R[0][0] * p[0] + R[0][1] * p[1]), s.y - s.s * (R[1][0] * p[0] + R[1][1] * p[1])]), n = [R[0][2], R[1][2], R[2][2]], back = n[2] < -1e-6;
    if(s.cull && back) return "";
    const d = "M" + P.map(p => f1(p[0]) + " " + f1(p[1])).join("L") + "Z", hat = s.lit === "off", fo = hat ? 1 : s.fo == null ? 1 : s.fo, k = s.lit === "hi" ? .66 : s.lit === "dim" ? .2 : s.kk || .42;
    const fl = hat ? "url(#hatch)" : s.fill || fillOf(s.ci, k, back ? mul3(n, -1) : n);
    return `<path d="${d}" fill="${fl}" fill-opacity="${fo.toFixed(3)}" stroke="${inkOf(s)}" stroke-width="${(s.sw == null ? 2.2 : s.sw).toFixed(2)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} stroke-opacity="${(s.so == null ? 1 : s.so).toFixed(3)}" stroke-linejoin="round"/>`;
  }
  /* strips with nearly the same shade are drawn as one path */
  function bucket(B, key, d){ (B[key] = B[key] || []).push(d); }
  const flush = (B, op) => { const h = Object.keys(B).map(c => `<path d="${B[c].join("")}" fill="${c}" stroke="${c}" stroke-width=".8"/>`).join(""); return op < .995 && h ? `<g opacity="${op.toFixed(3)}">${h}</g>` : h; };
  function cnSvg(s){
    const R = qMat(s.q), A = coneAt(s.r, s.l, s.op), N = 72, a0 = PI / 2 - A.th / 2, kz = -A.H, P = [], B1 = {}, B2 = {}, gl = s.gl || 0;
    const T = (x, y, z) => { const v = mV(R, x, y, z); return [s.x + v[0] * s.s, s.y - v[1] * s.s]; }, pp = p => f1(p[0]) + " " + f1(p[1]), at = a => T(A.R * Math.cos(a), A.R * Math.sin(a), kz), O = [s.x, s.y];
    for(let i = 0; i <= N; i++) P.push(at(a0 + A.th * i / N));
    const sl = A.R / s.l, k = s.lit === "hi" ? .64 : s.lit === "dim" ? .18 : .46, face = []; let bRim = "", fRim = "";
    for(let i = 0; i < N; i++){ const a = a0 + A.th * (i + .5) / N, n = mV(R, Math.cos(a) * A.H / s.l, Math.sin(a) * A.H / s.l, sl), f = n[2] > 0; face.push(f); const d = `M${pp(O)}L${pp(P[i])}L${pp(P[i + 1])}Z`; if(f) bucket(B1, mixW(FC[s.ci].c, k, Math.round(shade(n) * 60) / 60), d); else bucket(B2, mixW(FC[s.ci].c, .24, Math.round(shade(mul3(n, -1)) * 60) / 60), d); const e = `M${pp(P[i])}L${pp(P[i + 1])}`; if(f) fRim += e; else bRim += e; }
    const ink = inkOf(s), sw = 2.2, arc = s.arc || 0, stroke = (d, c, w, x) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x || ""}/>` : "", closed = s.op < .002;
    /* where the surface turns away from us: the sides of the cone as we see it */
    let sil = ""; for(let i = 0; i < N; i++) if(face[i] !== face[(i + 1) % N] && (i < N - 1 || closed)) sil += `M${pp(O)}L${pp(P[i + 1])}`;
    const cut = closed ? "" : `M${pp(O)}L${pp(P[0])}M${pp(O)}L${pp(P[N])}`;
    let h = flush(B2, 1 - gl) + (closed ? stroke(bRim, ink, 1.5, ` stroke-dasharray="5 5" opacity="${(.6 * Math.max(gl, .001)).toFixed(2)}"`) : stroke(bRim, ink, sw));
    h += flush(B1, 1 - .78 * gl) + stroke(fRim, ink, sw) + stroke(sil, ink, sw) + stroke(cut, ink, sw);
    if(s.nl > .01){ let L = ""; for(let i = 1; i < (s.ns || 12); i++) L += `M${pp(O)}L${pp(at(a0 + A.th * i / (s.ns || 12)))}`; h += stroke(L, COL.ink, 1, ` opacity="${(.32 * s.nl).toFixed(3)}"`); }
    if(arc > .01) h += stroke(closed ? fRim : "M" + P.map(pp).join("L"), COL.unk, 5, ` opacity="${arc.toFixed(3)}"`) + (closed ? stroke(bRim, COL.unk, 3, ` opacity="${(.5 * arc).toFixed(3)}" stroke-dasharray="6 6"`) : "");
    if(s.cutl > .01) h += stroke(`M${pp(O)}L${pp(P[0])}`, COL.red, 3.4, ` stroke-dasharray="9 7" opacity="${s.cutl.toFixed(3)}"`);
    return h;
  }
  function rvSvg(s){
    const R = qMat(s.q), N = QCOS, F = s.pf, K = F.length - 1, B1 = {}, B2 = {}, gl = s.gl || 0, ink = inkOf(s), k0 = s.lit === "hi" ? .64 : s.lit === "dim" ? .2 : s.kk || .44; if(K < 1) return "";
    const cs = [], pt = (i, j) => { const [x, y] = cs[j], v = mV(R, F[i][0] * x, F[i][0] * y, F[i][1]); return f1(s.x + v[0] * s.s) + " " + f1(s.y - v[1] * s.s); };
    for(let j = 0; j <= N; j++){ const a = 2 * PI * j / N; cs.push([Math.cos(a), Math.sin(a)]); }
    const G = F.map((f, i) => cs.map((c, j) => pt(i, j))), vis = []; let edge = "";
    for(let i = 0; i < K; i++){ const dz = F[i + 1][1] - F[i][1], dr = F[i + 1][0] - F[i][0], L = Math.hypot(dz, dr) || 1; vis.push([]);
      for(let j = 0; j < N; j++){ const a = 2 * PI * (j + .5) / N, n = mV(R, Math.cos(a) * dz / L, Math.sin(a) * dz / L, -dr / L), f = n[2] > 1e-9; vis[i].push(f); const d = `M${G[i][j]}L${G[i][j + 1]}L${G[i + 1][j + 1]}L${G[i + 1][j]}Z`;
        if(f){ edge += d; bucket(B1, s.lit === "off" ? "url(#hatch)" : mixW(FC[s.ci].c, s.alt && i % 2 ? k0 * .62 : k0, Math.round(shade(n) * 60) / 60), d); } else if(s.ins) bucket(B2, mixW(FC[s.ci].c, .24, Math.round(shade(mul3(n, -1)) * 60) / 60), d); } }
    const ring = (i, want) => { let d = "", on = false; for(let j = 0; j < N; j++){ const f = (i > 0 && vis[i - 1][j]) || (i < K && vis[i][j]); if(f === want){ d += (on ? "" : `M${G[i][j]}`) + `L${G[i][j + 1]}`; on = true; } else on = false; } return d; };
    const st = (d, c, w, x) => d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x || ""}/>` : "";
    let h = s.ins ? flush(B2, 1) : "", rims = s.rm || []; const op = 1 - .8 * gl;
    if(s.ball){ const g = "g" + s.k, A = s.lit === "off", k1 = s.ball * s.s, m = sh => mixW(FC[s.ci].c, k0, sh); h += st(edge, ink, 4.2) + `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${f1(s.x - .42 * k1)}" cy="${f1(s.y - .55 * k1)}" r="${f1(1.7 * k1)}"><stop offset="0" stop-color="${m(1.05)}"/><stop offset=".45" stop-color="${m(.97)}"/><stop offset="1" stop-color="${m(.76)}"/></radialGradient><path d="${edge}" fill="${A ? "url(#hatch)" : `url(#${g})`}" stroke="${A ? "none" : `url(#${g})`}" stroke-width="1"/>`; rims.forEach(i => { h += st(ring(i, true), ink, 2.1); }); return h; }
    let sides = ""; if(K === 1) for(let j = 0; j < N; j++) if(vis[0][j] !== vis[0][(j + 1) % N]) sides += `M${G[0][j + 1]}L${G[1][j + 1]}`;
    h += (K === 1 ? "" : st(edge, ink, 4.2, gl > .02 ? ` opacity="${(1 - gl).toFixed(3)}"` : "")) + flush(B1, op) + st(sides, ink, 2.2, gl > .02 ? ` opacity="${(1 - gl).toFixed(3)}"` : "");
    if(gl > .02){ const S1 = outlineRv(R, F, s); h += st(S1, ink, 2.2, ` opacity="${gl.toFixed(3)}"`); }
    rims.forEach(i => { h += st(ring(i, true), ink, 2.1); if(gl > .02 || s.hidr) h += st(ring(i, false), COL.muted, 1.4, ` stroke-dasharray="5 5" opacity="${(.75 * Math.max(gl, s.hidr ? 1 : 0)).toFixed(3)}"`); });
    if(s.lines) for(let i = 1; i < K; i++) if(!rims.includes(i)) h += st(ring(i, true), ink, 1, ` opacity="${(.45 * s.lines).toFixed(3)}"`);
    return h;
  }
  /* the outline of a clear solid: its silhouette, from the widest points either side */
  function outlineRv(R, F, s){
    const ax = [R[0][2], -R[1][2]], n = norm([-ax[1], ax[0]]), out = [[], []];
    F.forEach(([r, z], i) => { const c = [s.x + ax[0] * z * s.s, s.y + ax[1] * z * s.s]; let t = [0, 0]; const a = F[Math.max(0, i - 1)], b = F[Math.min(F.length - 1, i + 1)], dz = b[1] - a[1], dr = b[0] - a[0], ce = Math.hypot(ax[0], ax[1]), m = R[2][2], sl = Math.abs(dz) > 1e-9 ? dr / dz : 0, si = clamp(sl * m / (ce || 1), -1, 1), co = Math.sqrt(1 - si * si);
      [1, -1].forEach((g, j) => { const u = norm(ax); out[j].push([c[0] + (n[0] * g * co + u[0] * -si * Math.abs(m) * -1) * r * s.s, c[1] + (n[1] * g * co + u[1] * si * Math.abs(m)) * r * s.s]); }); });
    return out.map(L => "M" + L.map(p => f1(p[0]) + " " + f1(p[1])).join("L")).join("");
  }
  function roSvg(s){
    const R = qMat(s.q), N = 72, W = PI * s.r, k = (1 - s.op) / s.r, B1 = {}, B2 = {}, pp = p => f1(p[0]) + " " + f1(p[1]), kk = s.lit === "hi" ? .6 : .44;
    const at = (w, z) => { const x = k < 1e-6 ? w : Math.sin(k * w) / k, y = k < 1e-6 ? 0 : (1 - Math.cos(k * w)) / k, v = mV(R, x, y, z); return [s.x + v[0] * s.s, s.y - v[1] * s.s]; }, X = []; for(let i = 0; i <= N; i++) X.push(-W + 2 * W * i / N);
    let b1 = "", b2 = "", f1s = "", f2s = "", lb = "", lf = ""; const K = s.K || 0;
    for(let i = 0; i < N; i++){ const m = (X[i] + X[i + 1]) / 2 * k, n = mV(R, Math.sin(m), -Math.cos(m), 0), f = n[2] > 0, a = at(X[i], 0), b = at(X[i + 1], 0), c = at(X[i + 1], s.h), d = at(X[i], s.h), p = `M${pp(a)}L${pp(b)}L${pp(c)}L${pp(d)}Z`; if(f){ bucket(B1, mixW(FC[s.ci].c, kk, Math.round(shade(n) * 60) / 60), p); f1s += `M${pp(a)}L${pp(b)}`; f2s += `M${pp(d)}L${pp(c)}`; } else { bucket(B2, mixW(FC[s.ci].c, .24, Math.round(shade(mul3(n, -1)) * 60) / 60), p); b1 += `M${pp(a)}L${pp(b)}`; b2 += `M${pp(d)}L${pp(c)}`; }
      for(let j = 1; j < K; j++){ const z = s.h * j / K, e = `M${pp(at(X[i], z))}L${pp(at(X[i + 1], z))}`; if(f) lf += e; else lb += e; } }
    const st = (d, w, x) => d ? `<path d="${d}" fill="none" stroke="${COL.ink}" stroke-width="${w}" stroke-linecap="round"${x || ""}/>` : "", side = i => `M${pp(at(X[i], 0))}L${pp(at(X[i], s.h))}`;
    let sil = ""; for(let i = 0; i < N; i++){ const n1 = mV(R, Math.sin(X[i] * k), -Math.cos(X[i] * k), 0)[2], n2 = mV(R, Math.sin(X[i + 1] * k), -Math.cos(X[i + 1] * k), 0)[2]; if(n1 > 0 !== n2 > 0) sil += side(i); }
    return flush(B2, 1) + st(b1 + b2, 2.1) + st(lb, 1, ` opacity=".3"`) + flush(B1, 1) + st(lf, 1, ` opacity=".4"`) + st(f1s + f2s + sil + side(0) + side(N), 2.1);
  }
  const mV = (R, x, y, z) => [R[0][0] * x + R[0][1] * y + R[0][2] * z, R[1][0] * x + R[1][1] * y + R[1][2] * z, R[2][0] * x + R[2][1] * y + R[2][2] * z];

  /* ---------------- making the sprites ---------------- */
  const faS = (key, pts, O, X, Y, F, o) => { const a = F.P(O); return Object.assign({ t:"fa", k:key, pts, q:poseQ(X, Y), x:a[0], y:a[1], s:F.s, ci:1, o:1, z:0 }, o || {}); };
  const flat = (key, pts, F, o) => { const a = F.P([0, 0]); return Object.assign({ t:"fa", k:key, pts, q:Q0, x:a[0], y:a[1], s:F.s, ci:1, o:1, z:0 }, o || {}); };
  const cirP = (r, n) => { const o = []; for(let i = 0; i < (n || 48); i++){ const a = 2 * PI * i / (n || 48); o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
  const wldQ = () => quat(VW);
  const cnS = (key, r, l, F, apex, o) => { const a = F.P(apex); return Object.assign({ t:"cn", k:key, r, l, op:0, q:wldQ(), x:a[0], y:a[1], s:F.s, ci:1, gl:0, arc:0, cutl:0, nl:0, o:1, z:0 }, o || {}); };
  const rvS = (key, pf, F, O, o) => { const a = F.P(O); return Object.assign({ t:"rv", k:key, pf, q:wldQ(), x:a[0], y:a[1], s:F.s, ci:1, gl:0, o:1, z:0 }, o || {}); };
  const ballPf = (r, a, b, K, m) => { const o = []; for(let i = 0; i <= K; i++){ const z = r * lerp(a, b, i / K); o.push([lerp(Math.sqrt(Math.max(0, r * r - z * z)), r, m || 0), z]); } return o; };
  /* the same ball drawn smoothly: more levels near the ends */
  const ballSm = (r, a, b) => { const A = Math.asin(a), B = Math.asin(b), K = b - a > 1.5 ? 22 : 12, o = []; for(let i = 0; i <= K; i++){ const t = lerp(A, B, i / K); o.push([r * Math.cos(t), r * Math.sin(t)]); } return o; };
  /* fit world points into a box: { s, P(world) } */
  function fitWorld(pts, box, maxS){
    const Q = pts.map(prj), xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min(box.w / Math.max(1e-6, x1 - x0), box.h / Math.max(1e-6, y1 - y0), maxS || 1e9);
    const X = box.x + box.w / 2 - (x0 + x1) / 2 * s, Y = box.y + box.h / 2 + (y0 + y1) / 2 * s, W = VW;
    return { s, x0:X + x0 * s, x1:X + x1 * s, y0:Y - y1 * s, y1:Y - y0 * s, P:p => [X + (W[0][0] * p[0] + W[0][1] * p[1] + W[0][2] * p[2]) * s, Y - (W[1][0] * p[0] + W[1][1] * p[1] + W[1][2] * p[2]) * s] };
  }
  function fitTo(pts, box, maxS){
    const b = bbox(pts), s = Math.min(box.w / Math.max(1e-6, b.x1 - b.x0), box.h / Math.max(1e-6, b.y1 - b.y0), maxS || 1e9), ox = box.x + (box.w - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy = box.y + (box.h - (b.y1 - b.y0) * s) / 2 + b.y1 * s;
    return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s] };
  }

  /* ---------------- lengths ---------------- */
  const LC = { h:"#7c3aed", l:"#ea580c", e:"#0f766e" };
  const both1 = (sp, key, a, b, n, h, o) => sp.push(sideLab(key, a, b, n, h, Object.assign({ c:COL.ink, off:G.u * .42, pri:5 }, o || {})));
  function radSp(sp, key, C, E, h, c, o){ const u = G.u, v = norm(sub2(E, C)), n = Math.abs(v[0]) > .3 ? [0, -1] : [1, 0]; sp.push(lnS(key + ":l", C, E, c, { sw:2.4, z:2 })); if(!(o && o.dia)) sp.push({ t:"dot", k:key + ":c", x:C[0], y:C[1], r:u * .17, c, o:1, z:3 }); both1(sp, key, C, E, n, h, Object.assign({ c, off:u * .2 }, o || {})); }
  const tx = (sp, key, p, h, o) => sp.push(Object.assign({ t:"tx", k:key, x:p[0], y:p[1], h, fs:G.u * 1.1, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:4 }, o || {}));
  const pathS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:2.2, o:1, z:2 }, o || {});
  /* a right angle in space: at P, along the directions a and b */
  const ra3 = (sp, key, F, P, a, b, m, o) => { const A = add3(P, nor3(a), m), B = add3(P, nor3(b), m), C = add3(A, nor3(b), m); sp.push(pathS(key, [A, C, B].map(F.P), COL.line, Object.assign({ sw:1.9 }, o || {}))); };
  const ra2 = (sp, key, P, a, b, m, o) => { const A = add2(P, mul2(norm(a), m)), B = add2(P, mul2(norm(b), m)), C = add2(A, mul2(norm(b), m)); sp.push(pathS(key, [A, C, B], COL.line, Object.assign({ sw:1.9 }, o || {}))); };
  const wL = L => (L.ex ? vs(L.v) : "√" + vq(L.sq)) + (S.R.u ? " " + S.R.u : "");
  /* a length on the board: exact, or to the chosen number of places */
  const wA = L => (L.ex ? vs(L.v) : fx(L.v, DP())) + (S.R.u ? " " + S.R.u : "");

  /* ---------------- where the picture goes ---------------- */
  const foldAt = k => { const f = S.fvs[ST[k].id]; return f != null ? f : S.tw || S.pr < 1 ? 0 : 1; };
  function boxAt(k, m){
    const r = resFor(k), u = G.u, a = Object.assign({ l:3, r:3.4, t:1.2, b:2 }, m || {}), x = u * a.l, y = u * a.t + r.top;
    return { x, y, w:Math.max(60, G.W - x - u * a.r - r.right), h:Math.max(60, G.H - y - u * a.b - r.bot) };
  }
  /* two pictures: side by side, or one above the other on a phone. f: how much the first one gets */
  function twoAt(k, f, m1, m2){
    const r = resFor(k), u = G.u, a = Object.assign({ l:2, r:1.6, t:1.4, b:2 }, m1 || {}), b = Object.assign({ l:2, r:2.4, t:1.4, b:2 }, m2 || {}), W = G.W - r.right, H = G.H - r.top - r.bot;
    const mk = (x, y, w, h, c) => ({ x:x + c.l * u, y:y + c.t * u, w:Math.max(50, w - (c.l + c.r) * u), h:Math.max(44, h - (c.t + c.b) * u) });
    return G.wide ? [mk(0, r.top, W * f, H, a), mk(W * f, r.top, W * (1 - f), H, b)] : [mk(0, r.top, W, H * .52, a), mk(0, r.top + H * .52, W, H * .48, b)];
  }
  const baseCam = () => cam(S.cz, S.ce);

  /* ---------------- a pyramid or a cone standing on its base, with the lengths inside it ----------------
     P: { w, d, h } or { r, h }; pl: which way the triangle inside goes ("x" to the right, "y" to the front, "c" in a cone) */
  function dirOf(pl){ return pl === "y" ? [0, -1, 0] : pl === "c" ? HXN() : [1, 0, 0]; }
  const HXN = () => [VW[0][0], VW[0][1], 0];                                 /* straight to our right, along the ground */
  const FCX = { front:"front", back:"back", left:"left", right:"right" };
  function solidSp(sp, F, P, o){
    o = o || {}; const gl = o.gl == null ? .8 : o.gl, z0 = o.z || 0;
    if(P.r != null){
      sp.push(faS("fb", cirP(P.r), [0, 0, z0], [1, 0, 0], [0, 1, 0], F, { ci:0, fo:.16 * gl, sw:0, so:0, dz:-1e5 }));
      sp.push(cnS("cone", P.r, Math.hypot(P.r, P.h), F, [0, 0, z0 + P.h], Object.assign({ gl }, o.cn || {}))); return;
    }
    const L = pyrFaces(P.w, P.d, P.h, 0); sp.push(faS("fbase", rectP(P.w, P.d), [0, 0, z0], [1, 0, 0], [0, 1, 0], F, { ci:0, fo:lerp(.9, .3, gl), so:.55, sw:1.4, dash:"5 5", dz:-1e5, ink:COL.muted }));
    L.map(f => { const n = crs(f.X, f.Y), s = VW[2][0] * n[0] + VW[2][1] * n[1] + VW[2][2] * n[2]; return [f, s > 1e-6]; }).sort((a, b) => a[1] - b[1]).forEach(([f, vis]) => { sp.push(faS("f" + f.id, f.pts, add3(f.O, [0, 0, z0]), f.X, f.Y, F, { ci:P.w === P.d ? 1 : f.ci, fo:vis ? lerp(1, .26, gl) : lerp(1, .1, gl), so:vis ? 1 : .5, sw:vis ? 2.2 : 1.4, dash:vis ? null : "5 5", ink:vis ? COL.ink : COL.muted, dz:(vis ? 1e3 : -1e3) + depth(onF(f, [0, f.l / 3])) })); });
  }
  const rectP = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  /* the three lengths: which ones (ln), whether they are named, valued, or still plain and waiting to be chosen */
  function linesSp(sp, F, P, v, k){
    const co = P.r != null, u = G.u, R = S.R, q = S.q, pl = co ? "c" : v.pl || R.pl || "x", D = dirOf(pl), half = co ? P.r : pl === "y" ? P.d / 2 : P.w / 2, A = [0, 0, P.h], O = [0, 0, 0], M = mul3(D, half), oth = pl === "y" ? P.w / 2 : P.d / 2, K = co ? M : add3(M, pl === "y" ? [1, 0, 0] : [0, -1, 0], oth), pt = F.P, LL = v.ln || {}, live = v.plainL && k === S.step;
    const seg3 = (key, a, b, c, o) => { const p = pt(a), r = pt(b); sp.push(lnS(key, p, r, c, Object.assign({ sw:3.4, z:2 }, o || {}))); return [p, r]; };
    const m = Math.min(half, P.h) * .13, H = {};
    if(LL.h){ H.h = seg3("Lh", A, O, v.plainL ? COL.line : LC.h, { dash:"8 6" }); if(!v.plainL){ if(!v.tri) ra3(sp, "rah", F, O, D, [0, 0, 1], m); sp.push({ t:"dot", k:"Oc", x:H.h[1][0], y:H.h[1][1], r:u * .16, c:COL.line, o:1, z:3 }); } }
    if(LL.l){ H.l = seg3("Ll", A, M, v.plainL ? COL.line : LC.l); if(!v.plainL && !co) ra3(sp, "ral", F, M, pl === "y" ? [-1, 0, 0] : [0, 1, 0], sub3(A, M), m); }
    if(LL.e && !co) H.e = seg3("Le", A, K, v.plainL ? COL.line : LC.e, { sw:4 });
    if(LL.e && co) H.e = seg3("Le", O, M, v.plainL ? COL.line : COL.ink, { sw:3 });
    if(v.plainL) G.hit = Object.keys(H).map(id => ({ id, a:H[id][0], b:H[id][1] }));
    if(live && (S.pick || S.hv)) [[S.pick, 6], [S.hv, 5]].forEach(([id, w], i) => { if(id && H[id]) sp.push(lnS("pk" + i, H[id][0], H[id][1], COL.unk, { sw:w, z:3 })); });
    if(v.names){
      const fs = u * .98, nm = (key, p, at, a, t, c) => { sp.push(lnS(key + "n", p, [at[0] + (a === "start" ? -u * .3 : a === "end" ? u * .3 : 0), at[1] - fs * .32], c, { sw:1.5, z:2 })); tx(sp, key + "t", at, t, { a, fs, cls:"ui", c, pri:5 }); };
      const w2 = txW("perpendicular height", fs, "ui"), lx = Math.max(w2 + 6, F.x0 - u * .4), rx1 = Math.min(F.x1 + u * .8, G.W - txW("slant height", fs, "ui") - 6);
      nm("Nh", mix2(H.h, .5), [lx, mix2(H.h, .38)[1]], "end", "perpendicular height", LC.h); nm("Nl", mix2(H.l, .4), [rx1, mix2(H.l, .26)[1]], "start", "slant height", LC.l);
      if(co) nm("Ne", mix2(H.e, .5), [mix2(H.e, .5)[0], F.y1 + u * 1.5], "middle", "radius", COL.ink); else nm("Ne", mix2(H.e, .86), [Math.min(F.x1 + u * .2, G.W - txW("slant edge", fs, "ui") - 6), Math.max(F.y1 - u * .2, mix2(H.e, 1)[1] - u * .1)], "start", "slant edge", LC.e);
    }
    return H;
  }
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix2 = (L, t) => [lerp(L[0][0], L[1][0], t), lerp(L[0][1], L[1][1], t)];
  /* the right triangle in its place inside the solid. Its own x goes across, its own y goes up; the right angle is its origin */
  function triAt(P, pl, face){
    const co = P.r != null, D = dirOf(co ? "c" : pl), half = co ? P.r : pl === "y" ? P.d / 2 : P.w / 2, M = mul3(D, half), oth = pl === "y" ? P.w / 2 : P.d / 2;
    if(face){ const Y = nor3(sub3([0, 0, P.h], M)), X = pl === "y" ? [1, 0, 0] : [0, -1, 0], l = Math.hypot(P.h, half); return { O:M, X, Y, pts:[[0, 0], [oth, 0], [0, l]] }; }
    return { O:[0, 0, 0], X:D, Y:[0, 0, 1], pts:[[0, 0], [half, 0], [0, P.h]] };
  }
  const triSp = (sp, F, t, o) => sp.push(faS("tri", t.pts, t.O, t.X, t.Y, F, Object.assign({ fill:"rgba(219,39,119,.2)", ink:COL.unk, sw:2.6, z:1, dz:5e3 }, o || {})));
  /* the size of the solid in this question */
  const dimOf = () => { const q = S.q, R = S.R; return q.tab === 1 ? q.k === "co" ? { r:R.r, h:R.h.v } : { w:R.w, d:R.d, h:R.h.v } : q.tab === 2 ? { w:R.w, d:R.d, h:q.h } : { r:q.r, h:q.h }; };
  const ptsOf = P => P.r != null ? rimPts(P.r, 0).concat([[0, 0, P.h]]) : pyrPts(P.w, P.d, P.h);
  /* the lengths around the base */
  function baseLab(sp, F, P, v, o){
    o = o || {}; const q = S.q, R = S.R, u = G.u, ne = VW[2][0] < 0;                                          /* seen from the front left */
    if(P.r != null){ const D = q.giv === "d" && !v.rad, X = t => F.P(mul3(HXN(), t)), h = D ? wU(2 * P.r) : wU(HIDE("v:r", P.r)); if(o.no) return; if(D) radSp(sp, "Lr", X(-P.r), X(P.r), h, COL.ink, { dia:true, t:.76 }); else radSp(sp, "Lr", X(0), X(P.r), h, q.giv === "d" ? COL.unk : COL.ink); return; }
    const a = F.P([-P.w / 2, -P.d / 2, 0]), b = F.P([P.w / 2, -P.d / 2, 0]), c = F.P(ne ? [-P.w / 2, P.d / 2, 0] : [P.w / 2, P.d / 2, 0]);
    both1(sp, "Lw", a, b, ne ? [.3, 1] : [-.3, 1], o.w || wU(P.w), { c:o.wc || COL.ink, t:ne ? .5 : .42 }); if(P.w !== P.d) both1(sp, "Ld", ne ? a : b, c, ne ? [-.6, .8] : [.6, .8], wU(P.d));
  }
  /* values on the lines inside: beside them, away from the other lines */
  function valLab(sp, H, v, o){
    o = o || {}; const R = S.R, u = G.u, ne = VW[2][0] < 0, co = S.R.r != null;
    if(H.h && o.h){ const F = o.F, P = o.P, m = mix2(H.h, .56), lx = Math.min(...(P.r != null ? [mul3(HXN(), -P.r)] : [[-P.w / 2, -P.d / 2, 0], [-P.w / 2, P.d / 2, 0]]).map(z => F.P(z)[0])), x = lerp(H.h[0][0], lx, .56), w = txW(o.h, u * .98, "mt");
      if(m[0] - x > w + u * .9) both1(sp, "Vh", H.h[0], H.h[1], [-1, 0], o.h, { c:LC.h, t:.56, off:u * .3, pri:5.2 });
      else { sp.push(lnS("Vhn", m, [x - u * .55, m[1] - u * .5], LC.h, { sw:1.5, z:2 })); tx(sp, "Vh", [x - u * .75, m[1] - u * .2], o.h, { a:"end", c:LC.h, fs:u * .98, pri:5.2 }); } }
    if(H.l && o.l){ /* outside the solid, with a line to the slant height */
      const F = G.lv && G.lv.F, a = mix2(H.l, .52), P = o.P, c3 = P && (P.r != null ? null : [P.w / 2, ne ? -P.d / 2 : P.d / 2, 0]), z = P && P.h, e = c3 && F ? mix2([o.F.P([0, 0, z]), o.F.P(c3)], .52) : a, x = Math.max(a[0], e[0]);
      if(co || !c3){ const d = norm(sub2(H.l[1], H.l[0])), n = d[0] > 0 ? [-d[1] * -1, -d[0]] : [d[1], -d[0]]; both1(sp, "Vl", H.l[0], H.l[1], n, o.l, { c:LC.l, t:.48, off:u * .45, pri:5.1 }); }
      else { const A0 = o.F.P([0, 0, z]), d = norm(sub2(o.F.P(c3), A0)), out = e[0] >= a[0], E = out ? add2(e, mul2([-d[1], d[0]], -u * .65)) : [x + u * .55, a[1] - u * .5]; sp.push(lnS("Vln", a, E, LC.l, { sw:1.5, z:2 })); tx(sp, "Vl", [E[0] + u * .25, E[1] + (out ? u * .05 : u * .3)], o.l, { a:"start", c:LC.l, fs:u * .98, pri:5.1 }); } }
    if(H.e && o.e && !co) both1(sp, "Ve", H.e[0], H.e[1], [-1, .1], o.e, { c:LC.e, t:.8, off:u * .35, pri:5 });
  }

  /* ---------------- the pictures ---------------- */
  const SC = {
    /* the solid as it stands */
    home(sp, box, v, k){
      const q = S.q, R = S.R; if(q.tab === 5){ ctxPic(sp, box, v, k, 0); return; } if(q.tab === 4){ ballHome(sp, box, v, k); return; }
      const P = dimOf(), F = fitWorld(ptsOf(P), box), T = R.T, find = q.find; G.lv = { F, P };
      solidSp(sp, F, P); if(v.tri){ const t = triAt(P, R.pl || "x", q.on); triSp(sp, F, t); if(v.noB){ const a = F.P(t.O), b = F.P(add3(t.O, t.X, t.pts[1][0])); sp.push(lnS("noB", a, b, COL.unk, { sw:5, z:3 })); } }
      const H = linesSp(sp, F, P, v, k); if(v.plainL || v.names) return;
      if(q.tab === 1){
        const uk = { l:"l", le:"l", h:"h", e:"e", b:"b" }[find], val = (id, L, on) => v.vals && v.ln[id] ? id === uk ? v.solved ? wA(L) + "" : "?" : wU(L.ex ? L.v : +fx(L.v, DP())) : null; if(!v.vals) return;
        valLab(sp, H, v, { F, P, h:q.on ? null : val("h", R.h), l:val("l", R.l), e:val("e", R.e) });
        if(q.k === "co"){ if(v.noB) return; if(find === "b") radSp(sp, "Lr", F.P([0, 0, 0]), F.P(mul3(HXN(), P.r)), v.solved ? wA(R.half) : "?", COL.unk); else baseLab(sp, F, P, v); }
        else { baseLab(sp, F, P, v, { w:find === "b" ? v.whole ? (R.sur ? fx(R.val, DP()) + " " + R.u : wU(R.val)) : "?" : null, wc:find === "b" ? COL.unk : null }); if(v.tri && !v.noB && !q.on && find !== "b" || v.wrongB){ const t = triAt(P, R.pl, q.on); both1(sp, "Vx", F.P(t.O), F.P(add3(t.O, t.X, t.pts[1][0])), [.2, 1], v.wrongB ? wU(q.on ? 2 * R.half.v : 2 * R.half.v) : wU(R.half.v), { c:v.wrongB ? COL.red : COL.ink, off:G.u * .28, fs:G.u * .9 }); } }
        return;
      }
      baseLab(sp, F, P, v); if(v.vals || q.sl) valLab(sp, H, v, { F, P, h:v.ln.h ? wU(P.h) : null, l:v.ln.l && (q.sl === "l" || v.known.length) ? hidL(wA(R.l || R.l2), "x") : null });
      if(!R.sq && q.tab === 2 && q.sl === "l" && v.ln.l) { const M = F.P([0, -P.d / 2, 0]), A = F.P([0, 0, P.h]); sp.push(lnS("Ll1", A, M, LC.l, { sw:3.4, z:2 })); ra3(sp, "ral1", F, [0, -P.d / 2, 0], [1, 0, 0], sub3([0, 0, P.h], [0, -P.d / 2, 0]), Math.min(P.d / 2, P.h) * .13); both1(sp, "Vl1", A, M, [-1, 0], wA(R.l1), { c:LC.l, t:.72, off:G.u * .35 }); }
    },
    /* the triangle lifted out and laid flat beside the solid */
    lift(sp, box, v, k){
      const q = S.q, R = S.R, two = twoAt(k, .52, { l:2.6, r:1.4 }, { l:3.4, r:3.6, b:2.4 }), ctx = q.tab === 5, extra = v.tri === "e", T = extra ? RT(R.l, R.half, R.e, "C", "face", "f") : (R.TT || [R.T])[v.tri === 2 ? 1 : 0], pl = T.pl === "c" ? "c" : T.pl === "f" ? R.pl : T.pl;
      let F, P; if(ctx){ F = ctxPic(sp, two[0], Object.assign({}, v, { ln:{}, small:true }), k, 0); P = F.pyr; } else { P = dimOf(); F = fitWorld(ptsOf(P), two[0]); solidSp(sp, F, P); }
      const z0 = ctx ? F.z || 0 : 0, V2 = Object.assign({}, v, { ln:T.pl === "f" ? { l:1, e:1 } : { h:1, l:1 }, tri:true, pl }), t = triAt(P, pl === "c" ? "x" : pl, T.pl === "f"), F1 = z0 ? Object.assign({}, F, { P:p => F.P([p[0], p[1], p[2] + z0]) }) : F;
      linesSp(sp, F1, P, V2, k); if(!ctx) baseLab(sp, F1, P, v, q.tab === 1 && q.find === "b" ? { w:"?", wc:COL.unk, no:true } : null);
      sp.push(faS("ghost", t.pts, t.O, t.X, t.Y, F1, { fill:"rgba(219,39,119,.12)", ink:COL.unk, sw:1.6, dash:"5 5", z:1 }));
      const B2 = two[1], f2 = fitTo(t.pts, B2, F.s * 1.9), n = NMT[T.pl], C3 = T.pl === "f" ? [LC.l, COL.ink, LC.e] : [LC.h, COL.ink, LC.l], un = T.un, hk = q.tab === 1 ? "v:x" : "v:l" + ((R.TT || []).length > 1 ? T.pl : ""), val = (L, id) => un === id ? v.solved ? HIDE(hk, wA(L)) : "?" : (id === "B" ? wU(HIDE("v:half", L.v)) : wA(L));
      sp.push(flat("tri", t.pts, f2, { fill:"rgba(219,39,119,.14)", ink:COL.unk, sw:2, z:1 })); const [O, X, Y] = t.pts.map(f2.P); ra2(sp, "ra2", O, sub2(X, O), sub2(Y, O), G.u * .8);
      sp.push(lnS("sA", O, Y, C3[0], { sw:4, z:2 }), lnS("sB", O, X, C3[1], { sw:4, z:2 }), lnS("sC", Y, X, C3[2], { sw:4, z:2 }));
      const pv = k > 1 && ST[k - 1].v; if(pv && pv.st !== "lift" && !ctx){ const F0 = fitWorld(ptsOf(P), boxAt(k - 1, margOf(pv))), L0 = [], M0 = new Map(); solidSp(L0, F0, P); linesSp(L0, F0, P, V2, k); L0.push(faS("ghost", t.pts, t.O, t.X, t.Y, F0, {})); L0.forEach(z => M0.set(z.k, z)); const cp = z => { const o = {}; ["x", "y", "s", "q", "x1", "y1", "x2", "y2", "pts"].forEach(p => { if(z[p] != null) o[p] = z[p]; }); return o; }; sp.forEach(z => { const h = M0.get(z.k === "tri" ? "ghost" : z.k); if(h && h.t === z.t) z.from = cp(h); }); }
      else if(pv && pv.st !== "lift"){ const g = sp.find(z => z.k === "ghost"), r3 = sp.find(z => z.k === "tri"); r3.from = { x:g.x, y:g.y, s:g.s, q:g.q }; }
      const e = norm(sub2(X, Y)), nn = [-e[1] * -1, e[0] * -1].map(z => z), N = nn[0] < 0 ? mul2(nn, -1) : nn, col = (id, c) => un === id ? v.solved ? COL.ans : COL.unk : c;
      both1(sp, "vA", O, Y, [-1, 0], val(T.A, "A"), { c:col("A", C3[0]), fs:G.u * 1.2, off:G.u * .5 }); both1(sp, "vB", O, X, [0, 1], val(T.B, "B"), { c:col("B", COL.ink), fs:G.u * 1.2, off:G.u * .45 }); both1(sp, "vC", Y, X, N, val(T.C, "C"), { c:col("C", C3[2]), fs:G.u * 1.2, off:G.u * .5 });
    },
    /* a pyramid opened out, by t (0 closed, 1 flat): we tilt over to look straight down on it */
    net(sp, box, v, k){
      const q = S.q, R = S.R, P = dimOf(), t = ST[k].id === "net" ? foldAt(k) : 1, e = ease(t); cam(lerp(S.cz, 0, e), lerp(S.ce, 90, e));
      const L = pyrFaces(P.w, P.d, P.h, t), wp = L.flatMap(f => f.pts.map(p => onF(f, p))).concat(pyrPts(P.w, P.d, t < 1 ? 0 : 0)), F = fitWorld(wp, box, null), lit = id => v.hi ? v.hi.includes(id) ? "hi" : "" : "", F0 = F;
      sp.push(faS("fbase", rectP(P.w, P.d), [0, 0, 0], [1, 0, 0], [0, 1, 0], F0, { ci:0, lit:lit("base"), dz:-1e5, fo:lerp(.9, 1, t) }));
      L.forEach(f => sp.push(faS("f" + f.id, f.pts, f.O, f.X, f.Y, F0, { ci:R.sq ? 1 : f.ci, lit:lit(f.id), fo:lerp(.55, 1, Math.min(1, t * 2)), dz:depth(onF(f, [0, f.l / 3])) })));
      if(t > .985) netLab(sp, F0, P, v, L); cam(S.cz, S.ce);
    },
    /* the triangles in a row, standing on one line as long as the perimeter */
    row(sp, box, v, k){
      const R = S.R, P = dimOf(), L = pyrFaces(P.w, P.d, P.h, 0), by = id => L.find(f => f.id === id), ord = R.sq ? ["left", "front", "right", "back"] : ["front", "back", "right", "left"], hm = Math.max(R.l1.v, R.l2.v), F = fitTo([[0, 0], [R.P, hm]], { x:box.x + G.u, y:box.y + G.u * .6, w:box.w - 2 * G.u, h:box.h - G.u * 1.6 }), u = G.u; let x = 0;
      const O = F.P([0, 0]), E = F.P([R.P, 0]), up = y => F.P([0, y])[1];
      if(R.sq) sp.push(pgS("rect", [O, E, [E[0], up(hm)], [O[0], up(hm)]], { fill:"url(#hatch)", c:COL.muted, dash:"7 6", sw:2, z:0, dz:-1e6 }));
      ord.forEach((id, i) => { const f = by(id), m = F.P([x + f.edge / 2, 0]); x += f.edge; sp.push({ t:"fa", k:"f" + id, pts:f.pts, q:Q0, x:m[0], y:m[1], s:F.s, ci:R.sq ? 1 : f.ci, fo:1, dz:i, o:1, z:0 }); });
      const side = (key, x0, y1, h, a) => sp.push({ t:"dim", k:key, x1:x0, y1:O[1], x2:x0, y2:up(y1), nx:a, ny:0, h, fs:u, c:LC.l, o:1, z:3 });
      if(R.sq){ const f = by("front"), M = F.P([R.w * 1.5, 0]); sp.push(lnS("Ll", M, [M[0], up(f.l)], LC.l, { sw:3, z:2 })); ra2(sp, "ral", M, [1, 0], [0, -1], u * .6); both1(sp, "Vl", M, [M[0], up(f.l)], [1, 0], wA(R.l1), { c:LC.l, t:.4, off:u * .3 }); }
      else { [["front", R.l1, .5], ["right", R.l2, 2.5]].forEach(([id, l], i) => { const xm = i ? 2 * R.w + R.d / 2 : R.w / 2, M = F.P([xm, 0]), T = [M[0], up(l.v)]; sp.push(lnS("Lr" + i, M, T, LC.l, { sw:3, z:2 }), lnS("Lv" + i, [O[0], T[1]], [E[0], T[1]], LC.l, { sw:1.6, dash:"6 6", z:1 })); both1(sp, "Vr" + i, M, T, [1, 0], wA(l), { c:LC.l, t:.35, off:u * .3 }); }); }
      sp.push({ t:"dim", k:"Lp", x1:O[0], y1:O[1] + u * 1.35, x2:E[0], y2:O[1] + u * 1.35, nx:0, ny:1, h:R.sq ? `4 × ${vs(R.w)} = ${vs(R.P)} ${R.u}` : `perimeter ${vs(R.P)} ${R.u}`, fs:u, c:COL.ink, o:1, z:3 });
    },
    /* more and more sides: n of them, all with slant edges that end on the same circle */
    many(sp, box, v, k){
      const L = k === S.step ? liveInit() : { n:4 }, n = L.n || 4, P = dimOf(), rr = Math.max(P.w, P.d) / 2, h = P.h, F = fitWorld(rimPts(rr, 0).concat([[0, 0, h]]), box), V = []; for(let i = 0; i < n; i++){ const a = (-90 + 180 / n + 360 * i / n) * D2R + (n === 4 ? 0 : 0); V.push([rr * Math.cos(a), rr * Math.sin(a), 0]); }
      sp.push(faS("fb", V.map(p => [p[0], p[1]]), [0, 0, 0], [1, 0, 0], [0, 1, 0], F, { ci:0, fo:1, dz:-1e6 }));
      const T = V.map((a, i) => { const b = V[(i + 1) % n], m = mul3(add3(a, b), .5), X = nor3(sub3(b, a)), Y = nor3(sub3([0, 0, h], m)), N = crs(X, Y), e = len3(sub3(b, a)), l = len3(sub3([0, 0, h], m)); return { m, X, Y, e, l, vis:VW[2][0] * N[0] + VW[2][1] * N[1] + VW[2][2] * N[2] > 0 }; });
      T.forEach((t, i) => { if(t.vis) sp.push(faS("mn" + i, [[-t.e / 2, 0], [t.e / 2, 0], [0, t.l]], t.m, t.X, t.Y, F, { ci:1, sw:n > 30 ? .5 : n > 16 ? 1 : 2, dz:depth(t.m) })); });
      const t0 = T.filter(t => t.vis).sort((a, b) => depth(b.m) - depth(a.m))[0]; if(t0){ const a = F.P(t0.m), b = F.P([0, 0, h]); sp.push(lnS("Ll", b, a, LC.l, { sw:3.4, z:2 })); both1(sp, "Vl", b, a, [1, 0], "slant height", { c:LC.l, cls:"ui", t:.6, off:G.u * .35 }); }
    },
    /* a cone with the line it is cut along */
    cut(sp, box, v, k){ const P = dimOf(), F = fitWorld(ptsOf(P), box); solidSp(sp, F, P, { gl:.0, cn:{ cutl:1 } }); if(S.q.cl === false) sp.shift(); baseLab(sp, F, P, v, { no:true }); const c = F.P([0, -P.r, 0]); tx(sp, "Ct", [c[0] - G.u * .6, c[1] + G.u * 1.6], "cut here", { cls:"ui", c:COL.red, fs:G.u }); },
    /* the cone opened out by t: it flattens without stretching while we tilt over to look straight down */
    open(sp, box, v, k){
      const q = S.q, R = S.R, u = G.u, P = dimOf(), l = R.l.v, r = q.r, t = ST[k].id === "open" ? foldAt(k) : 1, e = ease(t), F0 = fitWorld(ptsOf(P), box); G.hit = [];
      let s; const cl = q.cl, gap = l * .22, W = 2 * l + (cl ? gap + 2 * r : 0), wide = box.w / box.h > (cl ? 1.05 : .1), tall = cl && !wide, th = 2 * PI * r / l, up = Math.min(l, th >= PI ? l : l * Math.sin(th / 2)) , y0 = th > PI ? l * Math.cos(th / 2) : 0;
      /* flat: the sector stands on its point, the circle beside it (under it on a phone) */
      const gh = 1, bx = [[-l, -l], [l, l]].concat(cl ? tall ? [[0, -l - gap - 2 * r]] : [[l + gap + 2 * r, 0]] : []), F1 = fitTo(bx, box);
      const a0 = F0.P([0, 0, P.h]), a1 = F1.P([0, 0]), ap = [lerp(a0[0], a1[0], e), lerp(a0[1], a1[1], e)]; cam(lerp(S.cz, 0, e), lerp(S.ce, 90, e)); s = lerp(F0.s, F1.s, e);
      /* never wider or taller than its box, and never under the slider */
      { const A = coneAt(r, l, e), M = VW, U = [0], V = [0]; for(let i = 0; i <= 36; i++){ const a = PI / 2 - A.th / 2 + A.th * i / 36, x = A.R * Math.cos(a), y = A.R * Math.sin(a); U.push(M[0][0] * x + M[0][1] * y - M[0][2] * A.H); V.push(M[1][0] * x + M[1][1] * y - M[1][2] * A.H); }
        const u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V); s = Math.min(s, box.w / (u1 - u0), box.h / (v1 - v0)); ap[0] += Math.max(0, box.x - ap[0] - u0 * s) - Math.max(0, ap[0] + u1 * s - box.x - box.w); ap[1] += Math.max(0, box.y - ap[1] + v1 * s) - Math.max(0, ap[1] - v0 * s - box.y - box.h); }
      const Fp = { s, P:p => ap }; const lit = v.hi && v.hi.includes("cur") ? "hi" : "";
      if(v.ghost){ sp.push(pgS("gst", cirP(l * F1.s, 72).map(p => [a1[0] + p[0], a1[1] - p[1]]), { fill:"url(#hatch)", c:COL.muted, dash:"7 6", sw:1.8, z:0, dz:-1e6 })); }
      if(cl){ const b0 = F0.P([0, 0, 0]), b1 = F1.P(tall ? [0, -l - gap - r] : [l + gap + r, 0]), x = Math.min(lerp(b0[0], b1[0], ease(seg(t, .1, .8))), box.x + box.w - r * s), y = Math.min(lerp(b0[1], b1[1], ease(seg(t, .1, .8))), box.y + box.h - r * s * Math.abs(VW[2][2])); sp.push({ t:"fa", k:"fb", pts:cirP(r), q:wldQ(), x, y, s, ci:0, fo:1, dz:-1e5, o:1, z:0 }); if(t > .985){ radSp(sp, "Lr", b1, [b1[0] + r * F1.s, b1[1]], v.letters ? "r" : wU(r), COL.ink); if(v.known.includes("base")) tx(sp, "Ab", [b1[0], b1[1] + r * F1.s * .55 + u * .3], arT(R.B), { c:FC[0].d, fs:u * 1.05 }); if(v.arc) sp.push(pathS("rim", closeP(cirP(r * F1.s, 60)).map(p => [b1[0] + p[0], b1[1] - p[1]]), COL.unk, { sw:4, z:1, o:.8 })); } }
      sp.push(cnS("cone", r, l, Fp, [0, 0, 0], { op:e, arc:v.arc ? 1 : 0, lit, dz:10 })); cam(S.cz, S.ce);
      if(t > .985) secLab(sp, F1, a1, v, th);
    },
    /* the sector in thin slices, every second one turned around */
    slices(sp, box, v, k){
      const q = S.q, R = S.R, l = R.l.v, r = q.r, n = 24, th = 2 * PI * r / l, da = th / n, u = G.u, c = l * Math.cos(da / 2), w = 2 * l * Math.sin(da / 2), F = fitTo([[-w / 2, 0], [w / 2 * n + w / 2 - w / 2 + w / 2, l]], { x:box.x + u, y:box.y + u * .6, w:box.w - 2 * u, h:box.h - 1.5 * u });
      const pts = [[0, 0]]; for(let i = 0; i <= 4; i++){ const a = PI / 2 - da / 2 + da * i / 4; pts.push([l * Math.cos(a), l * Math.sin(a)]); }
      for(let i = 0; i < n; i++){ const dn = i % 2, x = w / 2 * i, p = F.P(dn ? [x + w / 2 - w / 2 + 0, l] : [x, 0]), sk = 0, q1 = QZ(dn ? 180 : 0); sp.push({ t:"fa", k:"sc" + i, pts, q:q1, x:p[0], y:p[1], s:F.s, ci:dn ? 1 : 1, kk:dn ? .28 : .5, sw:1.2, fo:1, dz:i, o:1, z:0, from:k > 0 && IDX.alt === k ? slHome(k, i, n, th) : undefined }); }
      const A = F.P([0, 0]), B = F.P([w / 2 * (n - 1), 0]), x1 = B[0] + w / 2 * F.s; sp.push({ t:"dim", k:"Lp", x1:A[0] - w / 4 * F.s, y1:A[1] + u * 1.25, x2:x1 - w / 4 * F.s, y2:A[1] + u * 1.25, nx:0, ny:1, h:`π × ${vs(r)}`, fs:u * 1.05, c:COL.unk, o:1, z:3 }, { t:"dim", k:"Lh", x1:x1 + u * 1.1, y1:A[1], x2:x1 + u * 1.1, y2:F.P([0, l])[1], nx:1, ny:0, h:wA(R.l), fs:u * 1.05, c:LC.l, o:1, z:3 });
    },
    can(sp, box, v, k){ canPic(sp, box, v, k, { can:true }); },
    band(sp, box, v, k){ canPic(sp, box, v, k, { can:true, band:true }); },
    /* the bands move straight out, by t */
    push(sp, box, v, k){ canPic(sp, box, v, k, { m:ease(foldAt(k)) }); },
    /* the band and the radius, from the side: two similar triangles */
    why(sp, box, v, k){
      const q = S.q, r = q.r, u = G.u, two = twoAt(k, .5, { l:1.5, r:1.5, t:1, b:1.4 }, { l:2, r:3, t:1, b:2.4 }), F = fitTo([[-r, -r], [r, r]], two[0]), a = 42 * D2R, P = [r * Math.cos(a), r * Math.sin(a)], C = F.P([0, 0]), p = F.P(P), z = F.P([0, P[1]]), t = [-Math.sin(a), Math.cos(a)], h = r * .11, w = h / Math.cos(a), b1 = F.P([P[0] - t[0] * w, P[1] - t[1] * w]), b2 = F.P([P[0] + t[0] * w, P[1] + t[1] * w]);
      sp.push(pgS("circ", cirP(r * F.s, 72).map(x => [C[0] + x[0], C[1] - x[1]]), { fill:"rgba(59,130,246,.12)", c:COL.ink, sw:2.2 }), pgS("T1", [C, p, z], { fill:"rgba(124,58,237,.16)", c:"#7c3aed", sw:2, z:1 }), lnS("bnd", b1, b2, LC.l, { sw:7, z:2 }), lnS("ax", F.P([0, -r]), F.P([0, r]), COL.soft, { sw:1.4, dash:"5 5" })); ra2(sp, "raz", z, sub2(p, z), sub2(C, z), u * .6);
      both1(sp, "Wr", C, p, [.7, .7], wU(r), { c:COL.ink }); both1(sp, "Wx", z, p, [0, -1], "from the middle", { cls:"ui", c:"#6d28d9", fs:u * .85 }); tx(sp, "Wb", [p[0] + u * .9, p[1] - u * .5], "band", { a:"start", cls:"ui", c:LC.l, fs:u });
      const H = r * 1.1, W = H / Math.cos(a), g = Math.sqrt(W * W - H * H), F2 = fitTo([[0, 0], [g, H]], two[1], F.s * 1.5), A = F2.P([g, 0]), B = F2.P([0, H]), D = F2.P([g, H]);
      sp.push(pgS("T2", [A, B, D], { fill:"rgba(234,88,12,.14)", c:LC.l, sw:2, z:1 }), lnS("T2w", A, B, LC.l, { sw:5, z:2 })); ra2(sp, "ray", D, sub2(A, D), sub2(B, D), u * .7); both1(sp, "Xw", A, B, [-1, .3], "width of the band", { cls:"ui", c:LC.l, fs:u * .9 }); both1(sp, "Xh", A, D, [1, 0], "its height", { cls:"ui", c:COL.ink, fs:u * .9 }); tx(sp, "Xz", [(B[0] + D[0]) / 2, B[1] - u * .7], "the band, much bigger", { cls:"ui", c:COL.muted, fs:u * .82 });
    },
    /* the can opened out, by t */
    unroll(sp, box, v, k){
      const q = S.q, r = q.r, t = ease(foldAt(k)), u = G.u; cam(S.cz, lerp(S.ce, 0, t)); const F0 = fitWorld(rimPts(r, 0).concat(rimPts(r, 2 * r)), box), W = 2 * PI * r, F1 = fitTo([[-W / 2, 0], [W / 2, 2 * r]], { x:box.x + u, y:box.y + u * .6, w:box.w - 2 * u, h:box.h - 1.6 * u }), kk = (1 - t) / r, wide = kk * W / 2 >= PI / 2 ? 1 / kk : kk < 1e-6 ? W / 2 : Math.sin(kk * W / 2) / kk, s = Math.min(lerp(F0.s, F1.s, t), box.w / 2 / wide), fr = F0.P(mul3([-VW[2][0] * -1, -VW[2][1] * -1, 0], r / (Math.hypot(VW[2][0], VW[2][1]) || 1))), p1 = F1.P([0, 0]);
      const M = camM(0, CEL); sp.push({ t:"ro", k:"can", r, h:2 * r, op:t, K:10, q:quat(M), x:lerp(fr[0], p1[0], t), y:lerp(fr[1], p1[1], t), s, ci:1, o:1, z:0 }); cam(S.cz, S.ce);
      if(t > .985){ const A = F1.P([-W / 2, 0]), B = F1.P([W / 2, 0]), C = F1.P([W / 2, 2 * r]); sp.push({ t:"dim", k:"Lp", x1:A[0], y1:A[1] + u * 1.3, x2:B[0], y2:B[1] + u * 1.3, nx:0, ny:1, h:`2 × π × ${vs(r)}`, fs:u * 1.05, c:COL.ink, o:1, z:3 }, { t:"dim", k:"Lh", x1:B[0] + u * 1.2, y1:B[1], x2:C[0] + u * 1.2, y2:C[1], nx:1, ny:0, h:wU(2 * r), fs:u * 1.05, c:COL.ink, o:1, z:3 }); tx(sp, "Ar", [(A[0] + B[0]) / 2, (A[1] + C[1]) / 2 + u * .4], arT(S.R.S, "v:S"), { fs:u * 1.5, c:COL.aD }); }
    },
    /* the sphere beside four circles */
    four(sp, box, v, k){
      const q = S.q, r = q.r, u = G.u, two = twoAt(k, G.wide ? .42 : .5, { l:1.6, r:1, t:1, b:1.6 }, { l:1, r:1.6, t:1, b:1.4 }), F = fitWorld(boxOfBall(r), two[0]); ballSp(sp, F, r, -1, 1, {}); radSp(sp, "Lr", F.P([0, 0, 0]), F.P(mul3(HXN(), r)), wU(r), COL.ink);
      const g = r * .16, c = r + g / 2, F2 = fitTo([[-2 * r - g / 2, -2 * r - g / 2], [2 * r + g / 2, 2 * r + g / 2]], two[1], F.s); [[-c, c], [c, c], [-c, -c], [c, -c]].forEach((p, i) => { const a = F2.P(p); sp.push({ t:"fa", k:"q" + i, pts:cirP(r), q:Q0, x:a[0], y:a[1], s:F2.s, ci:1, fo:1, o:1, z:0, from:{ x:F.P([0, 0, 0])[0], y:F.P([0, 0, 0])[1], s:F.s } }); tx(sp, "qa" + i, [a[0], a[1] + u * .38], arT(S.R.B, "v:c"), { fs:u * 1.02, c:COL.aD }); });
    },
    /* half a sphere, and its flat face beside it if it is closed */
    half(sp, box, v, k){
      const q = S.q, R = S.R, r = q.r, he = q.k === "he", two = he ? twoAt(k, .56, { l:1.6, r:1 }, { l:1, r:2 }) : [box], bo = !he, F = fitWorld(boxOfBall(r, bo ? -1 : 0, bo ? 0 : 1), two[0]), u = G.u; ballSp(sp, F, r, bo ? -1 : 0, bo ? 0 : 1, { lit:v.hi && v.hi.includes("cur") ? "hi" : "" });
      const O = F.P([0, 0, 0]), top = F.P([0, 0, bo ? -r * .62 : r * .5]); if(!he) radSp(sp, "Lr", O, F.P(mul3(HXN(), r)), wU(r), COL.ink);
      if(v.known.includes("cur")) tx(sp, "Ac", [top[0], top[1] + (bo ? u * .3 : u * .2)], arT(R.half, "v:H"), { fs:u * 1.25, c:COL.aD });
      if(he){ const F2 = fitTo(cirP(r), two[1], F.s), a = F2.P([0, 0]); sp.push({ t:"fa", k:"disc", pts:cirP(r), q:Q0, x:a[0], y:a[1], s:F2.s, ci:0, fo:1, o:1, z:0, from:{ x:O[0], y:O[1], s:F.s, q:wldQ() } }); radSp(sp, "Lr", a, F2.P([r, 0]), wU(r), COL.ink); if(v.known.includes("base")) tx(sp, "Ab", [a[0], a[1] + r * F2.s * .5 + u * .3], arT(R.B), { fs:u * 1.15, c:FC[0].d }); tx(sp, "Fl", [a[0], a[1] + r * F2.s + u * 1.3], "the flat face", { cls:"ui", fs:u * .9, c:COL.muted }); }
    },
    /* a composite solid pulled apart by t; the upper piece tips over so that we can see underneath it */
    apart(sp, box, v, k){ ctxPic(sp, box, v, k, ease(foldAt(k))); },
    live(sp, box, v, k){ const t = S.q.tab; if(t === 1 || t === 2) livePyr(sp, box, v, k); else if(t === 3) liveCone(sp, box, v, k); else liveBall(sp, box, v, k); }
  };
  const closeP = P => P.concat([P[0]]);
  /* an area, written on its surface */
  const arT = (e, key) => HIDE(key || "", typeof e === "number" ? S.R.sur ? fx(e, DP()) : vs(e) : S.set.ans === "dec" && Math.abs(e.b) > 1e-9 ? fx(exVal(e), DP()) : exTxt(e));
  function netLab(sp, F, P, v, L){
    const R = S.R, u = G.u, by = id => L.find(f => f.id === id), let1 = false;
    const fr = by("front"), rg = by("right"), a = F.P([-P.w / 2, -P.d / 2, 0]), b = F.P([P.w / 2, -P.d / 2, 0]), c = F.P([P.w / 2, P.d / 2, 0]);
    both1(sp, "Lw", a, b, [0, -1], wU(P.w), { off:u * .3 }); if(!R.sq) both1(sp, "Ld", b, c, [-1, 0], wU(P.d), { off:u * .3 });
    const hgt = (f, key, n, l) => { const M = F.P(f.O), T = F.P(onF(f, [0, f.l])); sp.push(lnS("L" + key, M, T, LC.l, { sw:3, dash:"8 6", z:2 })); ra2(sp, "ra" + key, M, sub2(F.P(onF(f, [1, 0])), M), sub2(T, M), Math.min(u * .6, f.l * F.s * .2)); const m = mix2([M, T], .46), hw = f.edge * F.s * .27; if(key === "l") tx(sp, "Vl", [m[0] + hw + u * .45, m[1] + u * .3], hidL(wA(l), "y"), { a:"start", c:LC.l, fs:u, pri:5 }); else tx(sp, "Vl2", [m[0] + u * .6, m[1] - hw - u * .5], hidL(wA(l), "x"), { a:"start", c:LC.l, fs:u, pri:5 }); };
    hgt(fr, "l", [1, 0], R.l1); if(!R.sq) hgt(rg, "l2", [0, -1], R.l2);
    v.known.forEach(id => { if(id === "base"){ const m = F.P([0, 0, 0]); tx(sp, "Abase", [m[0], m[1] + u * .4], HIDE("v:B", vs(R.B)), { fs:u * 1.15, c:FC[0].d, alts:[{ y:m[1] - u * .5 }, { x:m[0] - P.w * F.s * .2 }, { x:m[0] - P.w * F.s * .24, y:m[1] - u }] }); return; } const f = by(id), m = F.P(onF(f, [id === "front" ? -f.edge * .2 : 0, id === "front" ? f.l * .17 : id === "right" && !R.sq ? f.l * .3 : f.l * .32])), yy = id === "right" && !R.sq ? u * 1.25 : u * .35; tx(sp, "A" + id, [m[0], m[1] + yy], HIDE("v:t1", arT(id === "front" || id === "back" ? R.t1 : R.t2)), { fs:u * .98, c:R.sq || f.ci === 1 ? FC[1].d : FC[4].d, pri:4.5 }); });
  }
  function secLab(sp, F, C, v, th){
    const R = S.R, q = S.q, u = G.u, l = R.l.v, L = l * F.s, a = PI / 2 + th / 2, b = PI / 2 - th / 2, p = t => [C[0] + L * Math.cos(t), C[1] - L * Math.sin(t)], E = p(b);
    if(v.sr || S.set.pred === false){ const n = norm([Math.sin(b), Math.cos(b)]); sp.push(lnS("Lsr", C, E, LC.l, { sw:4, z:2 })); both1(sp, "Vsr", C, E, [n[0], n[1]], v.letters ? "l" : hidL(wA(R.l)), { c:LC.l, off:u * .4, t:.55 }); }
    else if(ST[S.step].id === "secq" || ST[S.step].id === "open") { sp.push(lnS("Lsr", C, E, COL.unk, { sw:3.4, z:2 })); const n = norm([Math.sin(b), Math.cos(b)]); both1(sp, "Vsr", C, E, [n[0], n[1]], "?", { c:COL.unk, off:u * .4, t:.55 }); }
    if(v.arc){ const t = p(PI / 2); tx(sp, "Arc", [t[0], t[1] - u * .55], v.letters ? "2πr" : arT(EX(0, 2 * q.r)) + " " + R.u, { c:COL.unk, fs:u * 1.05 }); }
    if(v.known.includes("cur")){ const m = [C[0], C[1] - L * .56]; tx(sp, "Ac", [m[0], m[1]], R.C ? arT(R.C, "v:C") : HIDE("v:C", fx(R.cur, DP())), { fs:u * 1.3, c:COL.aD }); }
    if(v.ghost && th < 1.9 * PI){ const t = p(-PI / 2); tx(sp, "Gc", [C[0], C[1] + L * .72], "the rest of the circle", { cls:"ui", fs:u * .85, c:COL.muted, drop:true }); }
  }
  /* where each slice was in the sector */
  function slHome(k, i, n, th){ const q = S.q, R = S.R, l = R.l.v, box = boxAt(k - 1, margOf({ st:"open" })), cl = q.cl, gap = l * .22, r = q.r, tall = cl && !(box.w / box.h > 1.05), F1 = fitTo([[-l, -l], [l, l]].concat(cl ? tall ? [[0, -l - gap - 2 * r]] : [[l + gap + 2 * r, 0]] : []), box), a1 = F1.P([0, 0]), a = th / 2 - th / n * (i + .5); return { x:a1[0], y:a1[1], s:F1.s, q:QZ(a / D2R) }; }

  /* ---------------- spheres ---------------- */
  const boxOfBall = (r, a, b) => { a = a == null ? -1 : a; b = b == null ? 1 : b; const o = rimPts(r, 0, 24), e = VW[1], se = Math.abs(VW[2][2]), ce = e[2]; o.push([0, 0, b > .5 ? r / (ce || 1) : 0], [0, 0, a < -.5 ? -r / (ce || 1) : 0]); return o; };
  function ballSp(sp, F, r, a, b, o){
    o = o || {}; const key = o.key || "ball", O = o.O || [0, 0, 0], full = a < -.5 && b > .5;
    sp.push(rvS(key, o.pf || ballSm(r, a, b), F, O, Object.assign({ ins:a < -.5 && !full && !o.shut, ball:r }, o)));
    if(full && !o.pf) sp.push(rvS(key + "e", [[r, 0], [r, 0]], F, O, { t:"eq", gl:0, r, z:o.z || 0 }));
    else if(!full && !o.shut) sp.push({ t:"eq", k:key + "e", r, q:o.q || wldQ(), x:F.P(O)[0], y:F.P(O)[1], s:F.s, o:1, z:0, half:a < -.5 ? "bowl" : "dome", dz:(o.dz || 0) + .5 });
  }
  /* the circle around the middle of a ball: the back of it is dashed, unless we can see all of it */
  function eqSvg(s){ const R = qMat(s.q), N = 48; let f = "", b = ""; for(let i = 0; i < N; i++){ const p = [i, i + 1].map(j => { const a = 2 * PI * j / N, v = mV(R, s.r * Math.cos(a), s.r * Math.sin(a), 0); return [s.x + v[0] * s.s, s.y - v[1] * s.s, v[2]]; }), d = `M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[1][0])} ${f1(p[1][1])}`; if(s.all || (p[0][2] + p[1][2]) > 0) f += d; else b += d; } if(s.half === "bowl") return `<path d="${b}" fill="none" stroke="${COL.ink}" stroke-width="2.2" stroke-linecap="round"/>`; return (s.half ? "" : `<path d="${f}" fill="none" stroke="${COL.ink}" stroke-width="${s.all ? 2.2 : 1.5}" stroke-linecap="round"/>`) + `<path d="${b}" fill="none" stroke="${COL.muted}" stroke-width="1.3" stroke-dasharray="5 5" opacity=".7"/>`; }
  function ballHome(sp, box, v, k){
    const q = S.q, r = q.r, bo = q.k === "bo", he = q.k === "he", F = fitWorld(boxOfBall(r, q.k === "sp" || bo ? -1 : 0, bo ? 0 : 1), box); ballSp(sp, F, r, q.k === "sp" || bo ? -1 : 0, bo ? 0 : 1);
    const D = q.giv === "d" && !v.rad, X = t => F.P(mul3(HXN(), t)); if(D) radSp(sp, "Lr", X(-r), X(r), wU(2 * r), COL.ink, { dia:true }); else radSp(sp, "Lr", X(0), X(r), wU(HIDE("v:r", r)), q.giv === "d" ? COL.unk : COL.ink);
  }
  /* the sphere in its can. m: how far its bands have been pushed out */
  const NB1 = 10;
  function canPic(sp, box, v, k, o){
    const q = S.q, r = q.r, u = G.u, F = fitWorld(rimPts(r, -r).concat(rimPts(r, r)), box), m = o.m || 0, lv = o.band ? k === S.step ? liveInit().z : .3 : null; G.lv = { F, r };
    sp.push(rvS("canb", [[r, -r], [r, r]], F, [0, 0, 0], { ci:6, gl:1, rm:[0, 1], kk:.2, dz:-9 }));
    if(!v || ST[k].id !== "push") ballSp(sp, F, r, -1, 1, { ci:1 }); else { sp.push(rvS("ball", ballPf(r, -1, 1, 40, m), F, [0, 0, 0], { ci:1, ins:true })); }
    if(ST[k].id === "push"){ const L = []; for(let i = 1; i < NB1; i++){ const z = r * lerp(-1, 1, i / NB1), R1 = lerp(Math.sqrt(r * r - z * z), r, m); L.push({ t:"eq", k:"bl" + i, r:R1, q:wldQ(), x:F.P([0, 0, z])[0], y:F.P([0, 0, z])[1], s:F.s, o:.75, z:1, nob:true }); } sp.push(...L); if(m > .98) sp.push({ t:"eq", k:"bltop", r, q:wldQ(), x:F.P([0, 0, r])[0], y:F.P([0, 0, r])[1], s:F.s, all:true, o:1, z:1 }); }
    if(o.band){ const h = .1, a = lv - h / 2, b = lv + h / 2, pf = ballPf(r, a, b, 4, 0); sp.push(rvS("bS", pf, F, [0, 0, 0], { ci:0, kk:.95, rm:[0, 4], z:1 }), rvS("bC", [[r, r * a], [r, r * b]], F, [0, 0, 0], { ci:0, kk:.6, gl:.45, rm:[0, 1], z:1, hidr:true })); const y = F.P([0, 0, r * lv])[1], x = F.P(mul3(HXN(), r)); sp.push({ t:"hdl", k:"hz", x:x[0] + u * 1.1, y, r:u * .5, c:LC.l, o:1, z:4 }); }
    if(!o.band && m < .02){ radSp(sp, "Lr", F.P([0, 0, 0]), F.P(mul3(HXN(), r)), wU(r), COL.ink); const e = mul3(HXN(), -r), a = F.P(add3(e, [0, 0, -r])), b = F.P(add3(e, [0, 0, r])); if(ST[k].id !== "push") both1(sp, "Lcan", a, b, [-1, 0], wU(2 * r), { c:COL.ink }); }
  }

  /* ---------------- tab 5: the object in the question ---------------- */
  const PD = { floor:0 };
  function ctxPic(sp, box, v, k, t){
    const q = S.q, R = S.R, C = R.C, u = G.u, L = C.pc(q, R).map(p => Object.assign({}, p)), n = L.length, off = !!v.off, kn = v.known || [], hi = v.hi, sN = id => ({ tri2:"tri", half2:"half" })[id] || id, hiS = id => hi && (hi.includes(sN(id)) || (id === "tri" && (hi.includes("t1") || hi.includes("t2"))));
    const top = Math.max(...L.map(p => p.z + (p.h || (p.b > 0 ? p.r : 0)))), wd = R.r != null ? R.r : Math.max(R.w, R.d) / 2, gap = t * Math.max(wd * 1.25, top * .3); const lift = i => n > 1 ? (n === 3 ? (i - 1) * gap : i ? gap : 0) : 0;
    const pts = []; L.forEach((p, i) => { const z = p.z + lift(i); (p.t === "pyr" ? pyrPts(p.w, p.d, p.dn ? -p.h : p.h) : p.t === "box" ? pyrPts(p.w, p.d, 0).concat(pyrPts(p.w, p.d, 0).map(a => add3(a, [0, 0, p.h]))) : p.t === "ball" ? boxOfBall(p.r, p.a, p.b) : rimPts(p.r, 0).concat(p.t === "cone" ? [[0, 0, p.h]] : rimPts(p.r, p.h))).forEach(a => pts.push([a[0], a[1], a[2] + z])); });
    const slab = R.sf.some(z => z.id === "floor" && !z.on); if(slab && v.st !== "lift") (R.r != null ? rimPts(R.r * 1.2, 0) : pyrPts(R.w * 1.2, R.d * 1.2, 0)).forEach(a => pts.push(a));
    if(t > .001){ const p = L[n - 1], z = p.z + lift(n - 1), rr = (p.r != null ? p.r : Math.hypot(p.w, p.d) / 2) * t; pts.push([0, 0, z - rr * .55], [0, 0, z + Math.max(p.h || 0, rr)]); }
    const F = fitWorld(pts, box); let pyr = null, zP = 0; const flatOff = (key, pp, z, dz, o) => sp.push(faS(key, pp, [0, 0, z], [1, 0, 0], [0, 1, 0], F, Object.assign({ lit:"off", ci:6, dz }, o || {})));
    if(off && slab && !hi && v.st !== "lift") flatOff("flr", R.r != null ? cirP(R.r * 1.2) : rectP(R.w * 1.2, R.d * 1.2), 0, -1e6, { ink:COL.soft, sw:1.4, dash:"6 5" });
    L.forEach((p, i) => { const z = p.z + lift(i), key = p.id, o = { ci:p.ci, lit:hiS(p.id) ? "hi" : hi ? "dim" : "", dz:i * 100 }, tilt = t > .001 && i === n - 1 ? t : 0, face = p.r != null ? cirP(p.r) : rectP(p.w, p.d);
      const tq = QX(-34 * tilt), Q = qMul(tq, wldQ());
      if(p.t === "cone"){ if(tilt){ /* tipped away from us, about the middle of its base */ const c = F.P([0, 0, z]); sp.push(rvS(key, [[p.r, 0], [0, p.h]], F, [0, 0, z], Object.assign({}, o, { q:Q, rm:[0] }))); tipDisc(sp, key, face, Q, c, F, i); } else sp.push(rvS(key, [[p.r, 0], [0, p.h]], F, [0, 0, z], Object.assign({}, o, { rm:[0] }))); }
      else if(p.t === "cyl"){ sp.push(rvS(key, [[p.r, 0], [p.r, p.h]], F, [0, 0, z], Object.assign({}, o, { rm:[0, 1] }))); if(t > .001) flatOff(key + "T", face, z + p.h, i * 100 + 1); }
      else if(p.t === "ball"){ const b0 = tilt ? { q:Q } : {}; sp.push(rvS(key, ballSm(p.r, p.a, p.b), F, [0, 0, z], Object.assign({}, o, b0, { rm:[], ball:p.r }))); if(t > .001 && p.a < 0) flatOff(key + "T", face, z, i * 100 + 1); if(tilt) tipDisc(sp, key, face, Q, F.P([0, 0, z]), F, i); }
      else if(p.t === "box") boxSp(sp, F, p, z, o, key, t > .001);
      else { const M = qMat(Q); pyrSp(sp, F, p, z, o, key, tilt ? Q : null); if(tilt) tipDisc(sp, key, face, Q, F.P([0, 0, z]), F, i); if(p.dn && t > .001) flatOff(key + "T", face, z, i * 100 + 90); }
      if((p.t === "cone" || p.t === "pyr") && !p.dn){ pyr = p.t === "cone" ? { r:p.r, h:p.h } : { w:p.w, d:p.d, h:p.h }; zP = z; } });
    F.pyr = pyr; F.z = zP; G.lv = { F }; if(v.small || t > .02){ if(t > .97) tx(sp, "hidn", [box.x + box.w / 2, G.H - u * .7], "Hidden when they are joined", { cls:"ui", fs:u * .95, c:COL.muted }); return F; }
    /* its lengths */
    const F1 = Object.assign({}, F, { P:a => F.P([a[0], a[1], a[2] + zP]) }), ln = v.ln || {};
    if(pyr && (ln.h || ln.l)){ const H = linesSp(sp, F1, pyr, { ln, pl:"x", plainL:v.plainL }, k); valLab(sp, H, v, { F:F1, P:pyr, h:ln.h ? wU(q.h) : null, l:ln.l ? hidL(wA(R.l), "x") : null }); if(C.rect && ln.l && !(hi && false)){ const A = F1.P([0, 0, pyr.h]), M = F1.P([0, -pyr.d / 2, 0]); sp.push(lnS("Ll1", A, M, LC.l, { sw:3.4, z:2 })); both1(sp, "Vl1", A, M, [-1, 0], hidL(wA(R.l1), "y"), { c:LC.l, t:.7, off:u * .35 }); } }
    if(v.done) return F;
    if(R.r != null){ const D = q.giv === "d" && !v.rad, z = C.ball && q.c === "dome" ? 0 : q.c === "silo" ? 0 : q.c === "gas" ? q.H : 0, X = a => F.P(add3(mul3(HXN(), a), [0, 0, z])), hh = D ? wU(2 * R.r) : wU(HIDE("v:r", R.r)), c = q.giv === "d" && !D ? COL.unk : COL.ink, lo = q.c === "silo" || q.c === "gas" || q.c === "hat" || q.c === "dome"; if(lo){ const a = X(D ? -R.r : 0), b = X(R.r), dy = F.y1 - a[1] + u * 1.2; sp.push({ t:"dim", k:"Lr", x1:a[0], y1:a[1] + dy, x2:b[0], y2:b[1] + dy, nx:0, ny:1, h:hh, fs:u * .98, c, o:1, z:3 }); } else if(D) radSp(sp, "Lr", X(-R.r), X(R.r), hh, c, { dia:true, t:.76 }); else radSp(sp, "Lr", X(0), X(R.r), hh, c); }
    else { baseLab(sp, Object.assign({}, F, { P:F.P }), { w:R.w, d:R.d, h:0 }, v); }
    if(q.H != null){ const s = R.r != null ? HXN() : null, a = R.r != null ? F.P(mul3(s, -R.r)) : F.P([-R.w / 2, -R.d / 2, 0]), b = R.r != null ? F.P(add3(mul3(s, -R.r), [0, 0, q.H])) : F.P([-R.w / 2, -R.d / 2, q.H]); both1(sp, "LH", a, b, [-1, 0], wU(q.H)); }
    return F;
  }
  /* the face underneath a piece that has tipped over */
  function tipDisc(sp, key, pts, Q, c, F, i){ sp.push({ t:"fa", k:key + "U", pts, q:qMul(Q, QX(180)), x:c[0], y:c[1], s:F.s, ci:6, lit:"off", cull:true, dz:i * 100 + 50, o:1, z:0 }); }
  function pyrSp(sp, F, p, z, o, key, Q){
    const M = Q ? qMat(Q) : null, c = F.P([0, 0, z]), L = pyrFaces(p.w, p.d, p.h, 0); if(p.dn) L.forEach(f => { f.Y = [f.Y[0], f.Y[1], -f.Y[2]]; f.X = mul3(f.X, -1); });
    L.forEach(f => { let s; if(M){ const X = mV(M, ...f.X), Y = mV(M, ...f.Y), N = crs(X, Y), O = mV(M, ...f.O); s = { t:"fa", k:key + f.id, pts:f.pts, q:quat([0, 1, 2].map(r => [X[r], Y[r], N[r]])), x:c[0] + O[0] * F.s, y:c[1] - O[1] * F.s, s:F.s, o:1, z:0 }; } else s = faS(key + f.id, f.pts, add3(f.O, [0, 0, z]), f.X, f.Y, F); const hi = S.R.C.rect && ST[S.step].v.hi; let lit = o.lit; if(hi && (hi.includes("t1") || hi.includes("t2"))){ const fb = f.id === "front" || f.id === "back", one = S.R.big ? "t1" : "t2"; lit = hi.includes(fb ? one : one === "t1" ? "t2" : "t1") ? "hi" : "dim"; } sp.push(Object.assign(s, { ci:S.R.C.rect ? f.ci : o.ci, lit, cull:true, dz:o.dz + (f.id === "front" ? 2 : 1) })); });
  }
  function boxSp(sp, F, p, z, o, key, open){
    const { w, d, h } = p; [["f", [0, -d / 2, z], [1, 0, 0], w], ["r", [w / 2, 0, z], [0, 1, 0], d], ["b", [0, d / 2, z], [-1, 0, 0], w], ["l", [-w / 2, 0, z], [0, -1, 0], d]].forEach(([id, O, X, e]) => sp.push(faS(key + id, [[-e / 2, 0], [e / 2, 0], [e / 2, h], [-e / 2, h]], O, X, [0, 0, 1], F, Object.assign({}, o, { cull:true }))));
    sp.push(faS(key + "T", rectP(w, d), [0, 0, z + h], [1, 0, 0], [0, 1, 0], F, { ci:6, lit:open ? "off" : o.lit, dz:o.dz + 3 }));
  }

  /* ---------------- the last step of each tab: change it ---------------- */
  function livePyr(sp, box, v, k){
    const q = S.q, R = S.R, L = k === S.step ? liveInit() : liveOf(k), co = q.tab === 1 && q.k === "co", P = co ? { r:L.a, h:L.h } : { w:L.a, d:L.b, h:L.h }, mx = slidesOf(k), top = mx.h[1], W = mx.a[1], D = mx.b ? mx.b[1] : co ? W : W;
    const F = fitWorld(co ? rimPts(W, 0).concat([[0, 0, top]]) : pyrPts(W, mx.b ? D : W, top), box), H = {}; G.lv = { F, top }; G.hit = [];
    solidSp(sp, F, P, { gl:q.tab === 1 ? .8 : .25 }); if(q.tab === 1) linesSp(sp, F, P, { ln:{ h:1, l:1, e:1 }, pl:co ? "c" : "x" }, k); else { linesSp(sp, F, P, { ln:{ l:1 }, pl:"x" }, k); if(!R.sq){ sp.push(lnS("Ll1", F.P([0, 0, P.h]), F.P([0, -P.d / 2, 0]), LC.l, { sw:3.4, z:2 })); } }
    const a = F.P([0, 0, P.h]); sp.push({ t:"hdl", k:"hz", x:a[0], y:a[1], r:G.u * .55, c:LC.h, o:1, z:4 });
  }
  function liveCone(sp, box, v, k){
    const q = S.q, R = S.R, L = k === S.step ? liveInit() : liveOf(k), u = G.u, two = twoAtBox(box), r = L.r, l = L.l, h = Math.sqrt(Math.max(0, l * l - r * r)), mx = slidesOf(k), LM = mx.l[1], F = fitWorld(rimPts(Math.min(mx.r[1], LM), 0).concat([[0, 0, LM * .9]]), two[0]);
    sp.push(faS("fb", cirP(r), [0, 0, 0], [1, 0, 0], [0, 1, 0], F, { ci:0, fo:1, dz:-1e5 }), cnS("cone", r, l, F, [0, 0, h], { arc:1 }));
    const F1 = fitTo([[-LM, -LM], [LM, LM]], two[1]), a = F1.P([0, 0]), th = 2 * PI * r / l; sp.push(pgS("gst", cirP(l * F1.s, 72).map(p => [a[0] + p[0], a[1] - p[1]]), { fill:"none", c:COL.soft, dash:"6 6", sw:1.6, z:0 })); sp.push(cnS("sec", r, l, { s:F1.s, P:() => a }, [0, 0, 0], { op:1, arc:1, q:Q0 }));
    const b = PI / 2 - th / 2, E = [a[0] + l * F1.s * Math.cos(b), a[1] - l * F1.s * Math.sin(b)]; sp.push(lnS("Lsr", a, E, LC.l, { sw:3.6, z:2 })); const A = F.P([0, 0, h]), M = F.P(mul3(HXN(), r)); sp.push(lnS("Ll", A, M, LC.l, { sw:3.6, z:2 }));
  }
  const twoAtBox = b => G.wide ? [{ x:b.x, y:b.y, w:b.w * .46, h:b.h }, { x:b.x + b.w * .5, y:b.y, w:b.w * .5, h:b.h }] : [{ x:b.x, y:b.y, w:b.w, h:b.h * .4 }, { x:b.x, y:b.y + b.h * .44, w:b.w, h:b.h * .56 }];
  function liveBall(sp, box, v, k){
    const q = S.q, L = k === S.step ? liveInit() : liveOf(k), r = L.r, mx = slidesOf(k).r[1], F = fitWorld(boxOfBall(mx), box), C = F.P([0, 0, 0]), g = q.r * F.s; ballSp(sp, F, r, -1, 1);
    if(Math.abs(r - q.r) > 1e-6) sp.push(pgS("was", cirP(g, 60).map(p => [C[0] + p[0], C[1] - p[1]]), { fill:"none", c:COL.unk, dash:"7 6", sw:2.2, z:2 })); radSp(sp, "Lr", C, F.P(mul3(HXN(), r)), wU(r), COL.ink);
  }

  /* how much room each picture leaves around it */
  const margOf = v => ({ home:v.names ? { l:3, r:3, b:2.6 } : S.q.tab === 5 ? { l:4, r:3.4, t:.9, b:S.R.r != null ? 2.8 : 2 } : {}, net:{ l:1.6, r:1.6, t:.8, b:.9 }, row:{ l:1.4, r:1.4, b:2.6 }, open:{ l:1.2, r:1.6, t:1.7, b:1 }, slices:{ l:1.2, r:3.6, b:2.8 }, can:{ l:4, r:3 }, band:{ l:2, r:3 }, push:{ l:2, r:2 }, unroll:{ l:1.6, r:3.6, b:2.8 }, apart:{ l:1.6, r:1.6, t:1, b:2.5 }, live:{ l:1.4, r:1.4, t:1.6, b:1.2 }, many:{ l:1.6, r:1.6 }, cut:{ b:2.6 } })[v.st];
  /* ---------------- the scene for step k ---------------- */
  function sceneAt(k){
    if(!S.q || !ST[k] || k === 0) return []; const v = ST[k].v, sp = [], t = S.q.tab; G.hit = []; G.lv = null; baseCam();
    SC[v.st](sp, boxAt(k, margOf(v)), v, k); const sq = HOOK.scene(sp, v, "slh", k); cam(S.cz, S.ce);
    return declutter(sq);
  }
  /* pieces in the same solid: the furthest is drawn first */
  function reorder(sp){ const at = []; sp.forEach((s, i) => { if(s.dz != null && (s.z || 0) === 0) at.push(i); }); const L = at.map(i => sp[i]).map((s, i) => [s, i]).sort((a, b) => a[0].dz - b[0].dz || a[1] - b[1]); at.forEach((i, n) => { sp[i] = L[n][0]; }); return sp; }

  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(W, H){
    const keep = Object.assign({}, G), q = S.q, sp = [], T = q.tab, v = { rad:q.giv !== "d", known:[], ln:T === 1 ? q.on ? { l:1, e:1 } : { h:1, l:1 } : T === 4 ? {} : q.sl === "l" ? { l:1 } : { h:1 }, vals:true, st:"home", hi:null }; W = W || 440; H = H || 235; Object.assign(G, { W, H, u:16.5, wide:true, hit:[] }); const c0 = [S.cz, S.ce]; S.cz = -31; S.ce = 24; baseCam();
    SC.home(sp, { x:70, y:22, w:W - 140, h:H - 58 }, v, -1); declutter(sp); reorder(sp); [S.cz, S.ce] = c0; baseCam();
    const Y = [[], [], [], [], []]; sp.forEach(x => { x.k = "m" + x.k; const h = renderSprite(x); if(h) Y[clamp(x.z == null ? 1 : x.z, 0, 4)].push(h); });
    Object.keys(G).forEach(x => { if(!(x in keep)) delete G[x]; }); Object.assign(G, keep);
    return `<svg class="qFig mini" viewBox="0 0 ${W} ${H}" aria-hidden="true">${Y.map(a => a.join("")).join("")}</svg>`;
  }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    if(G.card) return { top:0, right:0, bot:0 };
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
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1", "f", "fl", "hx", "hy", "hr", "cx0", "cy0", "cr", "m", "L", "gl", "kk", "op", "arc", "cutl", "nl", "fo", "so", "dz", "h", "l", "lines"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      let a = mapA.get(b.k);
      if(!a && b.from) a = Object.assign({}, b, b.from);                /* a part that has just been cut starts where it was in the shape */
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "fc" && a.fill !== b.fill){ m.fill2 = a.fill; m.mix = e; }
      if(a.q && b.q) m.q = slerp(a.q, b.q, e);                        /* a surface turns as it moves */
      if(a.pf && b.pf && a.pf.length === b.pf.length) m.pf = b.pf.map((p, i) => [lerp(a.pf[i][0], p[0], e), lerp(a.pf[i][1], p[1], e)]);
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(a.svg !== b.svg && b.t === "raw"){ m.svg = e < .5 ? a.svg : b.svg; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return reorder(sceneAt(k));
    return reorder(blend(k === 1 ? [] : sceneAt(k - 1), sceneAt(k), ease(S.pr), false));
  }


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
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "fa": return `<g opacity="${o.toFixed(3)}">${faSvg(s)}</g>`;
      case "cn": return `<g opacity="${o.toFixed(3)}">${cnSvg(s)}</g>`;
      case "rv": return `<g opacity="${o.toFixed(3)}">${rvSvg(s)}</g>`;
      case "ro": return `<g opacity="${o.toFixed(3)}">${roSvg(s)}</g>`;
      case "eq": return `<g opacity="${o.toFixed(3)}">${eqSvg(s)}</g>`;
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
        return h + oneText(mx, my + fs * (dimUnder(s) ? 1.12 : .34), s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  const HATCH = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#cbd5e1" stroke-width="4"/></pattern><pattern id="hatchP" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fdf2f8"/><path d="M0 0V9" stroke="#f472b6" stroke-width="3.4"/></pattern><pattern id="hatchR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fee2e2"/><path d="M0 0V9" stroke="#f87171" stroke-width="4"/></pattern></defs>`;
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    const L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = HATCH + L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }




  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side", KIND_VIEW = "view";
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator"}</div>` +
      `<div style="font-size:1.2em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.12em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press these keys</button></div></div>`;
  }
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${Math.max(13.4, G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  const slider = (act, v, lo, hi, st, nm) => `<div class="ovNote">${nm}</div><input class="ovRange" type="range" min="${lo}" max="${hi}" step="${st}" value="${v}" data-act="${act}" aria-label="${nm.replace(/<[^>]+>/g, "")}">`;
  const exA = e => S.set.ans === "dec" ? fx(exVal(e), DP()) : exH(e);
  const about = (x, dp) => { const n = dp == null ? x >= 1000 ? 0 : 1 : dp; return (isInt(rx(x) * 10 ** n) ? "" : "≈ ") + fx(x, n).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""); };
  /* the sizes on the last step, or how many sides, or where the band is */
  const NSIDE = [4, 5, 6, 8, 10, 12, 16, 20, 30, 60];
  function liveOf(k){
    const q = S.q, R = S.R, id = (ST[k == null ? S.step : k] || {}).id || "";
    if(q.tab === 1) return q.k === "co" ? { a:R.r, h:nice(R.h.v) } : Object.assign({ a:R.w, h:nice(R.h.v) }, q.k === "re" ? { b:R.d } : { b:R.w });
    if(q.tab === 2) return id === "many" ? { n:4 } : { a:R.w, b:R.d, h:q.h };
    if(q.tab === 3) return { r:q.r, l:nice(R.l.v) };
    return id === "band" ? { z:.3 } : { r:q.r };
  }
  const nice = v => Math.max(.5, Math.round(v * 2) / 2);
  const liveInit = () => S.live || (S.live = liveOf());
  function slidesOf(k){
    const q = S.q, R = S.R, id = (ST[k == null ? S.step : k] || {}).id || "", up = v => Math.ceil(v * 1.5), st = v => v > 16 ? 1 : .5;
    if(id === "band") return { z:[-.8, .8, .05, "Move the band"] };
    if(id === "many") return { n:[0, NSIDE.length - 1, 1, "Sides"] };
    if(q.tab === 1 || q.tab === 2){ const H = q.tab === 1 ? R.h.v : q.h, big = Math.max(R.w, R.d), lo = v => v > 16 ? 2 : 1, h = [.5, Math.max(up(H), Math.ceil(big * .8)), st(H), "Perpendicular height"], a = v => [lo(v), up(v), st(v), ""]; if(q.k === "co") return { h, a:[.5, up(R.r), st(R.r), "Radius"] }; if(q.k === "sq") return { h, a:[...a(R.w).slice(0, 3), "Side of the base"] }; return { h, a:[...a(R.w).slice(0, 3), "Length of the base"], b:[...a(R.d).slice(0, 3), "Width of the base"] }; }
    if(q.tab === 3){ const mx = Math.max(Math.ceil(R.l.v * 1.25), Math.ceil(q.r * 1.7)); return { r:[.5, mx, .5, "Radius"], l:[1, mx, .5, "Slant height"] }; }
    return { r:[.5, 2 * q.r, .5, "Radius"] };
  }
  /* the lengths and the areas for the sizes on the board now */
  function liveV(L){
    const q = S.q; L = L || liveInit();
    if(q.tab === 1){ const l = LEN(L.h * L.h + (q.k === "co" ? L.a * L.a : L.a * L.a / 4)), b = q.k === "sq" ? L.a : L.b; return { l, e:q.k === "co" ? l : LEN(l.sq + b * b / 4) }; }
    if(q.tab === 2){ if(L.n){ const n = L.n, rr = Math.max(S.R.w, S.R.d) / 2, s = 2 * rr * Math.sin(PI / n), ap = rr * Math.cos(PI / n), l = Math.hypot(q.h, ap); return { n, P:n * s, l, lat:n * s * l / 2, cone:PI * rr * Math.hypot(rr, q.h) }; } const b = q.k === "sq" ? L.a : L.b, l1 = LEN(L.h * L.h + b * b / 4), l2 = LEN(L.h * L.h + L.a * L.a / 4), t1 = L.a * l1.v / 2, t2 = b * l2.v / 2; return { l1, l2, t1, t2, B:L.a * b, tot:L.a * b + 2 * t1 + 2 * t2, ex:l1.ex && l2.ex }; }
    if(q.tab === 3) return { C:EX(0, rx(L.r * L.l)), B:EX(0, rx(L.r * L.r)), th:360 * L.r / L.l };
    if(L.z != null){ const r = q.r, w = r / 10, p = Math.sqrt(1 - L.z * L.z); return { w, ro:p * r, aS:2 * PI * p * r, wS:w / p, aC:2 * PI * r, A:2 * PI * r * w }; }
    return { V:EX(0, 4 * L.r * L.r) };
  }
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const V = S.vote, U_2 = U2(), u = R.u, live = k === S.step, v = st.v, LN = live ? null : liveOf(k), lvN = () => LN || liveInit();
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, x, t, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${x}">${t}</button>`;
    const ask = (q1, opts) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([x, t]) => chip("vote", x, t, V === String(x) ? " pick" : "")).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    const G1 = (t, c) => `<span class="cG">${t}</span>${c || un2()}`, tot = () => HIDE("v:tot", valH()), eq = R.sur ? "≈" : "=", fold = (a, b) => { const t = live ? foldAt(k) : 1; return `<div class="ovRow"><div class="ovFold"><span>${a}</span><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round(t * 100)}" data-act="t" aria-label="${a} to ${b}"><span>${b}</span></div></div>`; };
    const mixUp = L => { const n = Math.abs(Math.round((R.val || 1) * 7)) % L.length; return L.slice(n).concat(L.slice(0, n)); };
    if(q.tab === 1 && (v.st === "home" || v.st === "live")) out.push({ key:"view", place:KIND_VIEW, on:true, html:`<div class="ovRow vws"><span class="ovNote">View</span>${["Right", "Left", "Above"].map((t, i) => chip("view", i, t, S.vw === i ? " on" : "")).join("")}</div>` });
    if(id === "lineq") top("lineq", `<div class="ovRow"><span class="ovAsk">${S.pick ? HIDE("ask:next", "Next step to see if that's right") : HIDE("ask:line", "Click the slant height")}</span></div>`);
    else if(id === "radq" && q.tab !== 1) top("radq", ask("The radius is…", [["r", wU(q.r)], ["d", wU(2 * q.r)], ["dd", wU(4 * q.r)]]));
    else if(id === "radq") top("radq", ask("The bottom side is…", [["r", wU(R.r)], ["d", wU(2 * R.r)], ["dd", wU(4 * R.r)]]));
    else if(id === "halfq"){ const T = R.T, w = 2 * T.B.v, o = R.pl === "x" ? R.d : R.w; top("halfq", ask("The bottom side is…", [["b", `half of ${wU(w)}`], ["w", wU(w)], q.k === "re" ? ["o", `half of ${wU(o)}`] : ["o", T.pl === "f" ? `a quarter of ${wU(w)}` : "half of the diagonal"]])); }
    else if(id === "canq" && q.tab !== 4) top("canq", ask(`Is ${wU(q.h)} the length we need?`.replace("length", R.r != null ? "length" : "height"), [["yes", "Yes"], ["no", "No"]]));
    else if(id === "canq") top("canq", ask("More area:", [["ball", "the sphere"], ["can", "the can"], ["same", "both the same"]]));
    else if(id === "sl" || id === "sl2" || id === "edge"){ const T = id === "edge" ? RT(R.l, R.half, R.e, "C", "face", "f") : (R.TT || [R.T])[id === "sl2" ? 1 : 0], [a, b, s] = T.sq2, sq = L => L.ex ? SQ(vs(L.v)) : vq(L.sq); top(id, big(`${sq(a)} ${s} ${sq(b)} = ${HIDE("v:l2", vq(T.n))} &nbsp;so&nbsp; ${HIDE("v:l", RAD(vq(T.n)))} ${T.u.ex ? "=" : "≈"} ${G1(HIDE("v:l", X1(T.u)), `<span class="un">${u}</span>`)}`, 1.22)); }
    else if(id === "dbl") top("dbl", big(`2 × ${toH(lt(R.T.u))} ${eq} ${G1(HIDE("v:b", R.sur ? fx(R.val, DP()) : vs(R.val)), `<span class="un">${u}</span>`)}`));
    else if(id === "check"){ const T = R.T, c = [LC.h, LC.l, LC.e], L = q.on ? [R.l, R.e] : [R.h, R.l], C = q.on ? ["cLh", "cEh"] : ["cHh", "cLh"]; top("check", big(`<span class="${C[0]}">${X1(L[0])}</span> is less than <span class="${C[1]}">${X1(L[1])}</span> <span class="ovNote good">✓</span>`, 1.2)); }
    else if(id === "net") top("fold", fold("folded", "flat"));
    else if(id === "base") top("base", big(`${vs(R.w)} × ${vs(R.d)} = ${G1(HIDE("v:B", vs(R.B)))}`));
    else if(id === "t1" || id === "t2"){ const l = id === "t1" ? R.l1 : R.l2, e = id === "t1" ? R.w : R.d, a = id === "t1" ? R.t1 : R.t2; top(id, big(`${toH(`½ × ${vs(e)} × ${hidL(lt(l), id === "t1" ? "y" : "x")}`)} ${eq} ${G1(HIDE("v:t1", R.sur ? fx(a, DP()) : vs(a)))} <span class="ovNote">each</span>`)); }
    else if(id === "ans"){
      if(q.tab === 2){ const T = x => R.sur ? fx(x, DP()) : vs(x); top("ans", big(`${vs(R.B)} + ${R.sq ? `4 × ${T(R.t1)}` : `2 × ${T(R.t1)} + 2 × ${T(R.t2)}`} ${eq} ${G1(tot())}`, 1.22)); }
      else if(q.tab === 3) top("ans", big(R.V ? `${exH(R.C)} + ${exH(R.B)} = ${G1(tot())}` : `${toH(`π × ${vs(q.r)}²`)} + π × ${vs(q.r)} × ${toH(lt(R.l))} ≈ ${G1(tot())}`));
      else if(q.tab === 4) top("ans", big(`${exH(R.half)} + ${exH(R.B)} = ${G1(tot())}`));
      else top("ans", big(`${R.on.map(s => exH(s.a)).join(" + ")} = ${G1(tot())}`));
    }
    else if(id === "strip") top("strip", R.sq ? big(`${toH(`½ × ${vs(R.P)} × ${lt(R.l1)}`)} ${eq} ${G1(HIDE("v:lat", R.sur ? fx(R.lat, DP()) : vs(R.lat)))} <span class="ovNote good">the same ✓</span>`, 1.22) : `<div class="ovRow"><span class="ovAsk bad">Two different heights: ½ × perimeter × slant height doesn't work ✗</span></div>`);
    else if(id === "rowq") top("rowq", ask("½ × perimeter × slant height works here:", [["yes", "Yes"], ["no", "No"]]));
    else if(id === "shapeq") top("shapeq", ask("Opened out flat, it is…", [["tri", "a triangle"], ["rect", "a rectangle"], ["sec", "part of a circle"], ["circ", "a whole circle"]]));
    else if(id === "open") top("fold", fold("rolled up", "flat"));
    else if(id === "secq"){ const L = [["l", X1(R.l) + " " + u], ["r", wU(q.r)]]; if(!L.some(x => x[1] === wU(q.h))) L.push(["h", wU(q.h)]); top("secq", ask("The radius of the sector is…", mixUp(L))); }
    else if(id === "arc") top("arc", big(`<span class="ovNote">radius of the sector</span> <span class="cLh">${hidL(X1(R.l))}</span> &nbsp; <span class="ovNote">curved edge</span> <span class="cUnk">${exH(EX(0, 2 * q.r))}</span>`));
    else if(id === "frac") top("frac", big(`${R.fr ? `${FR(exTxt(EX(0, 2 * q.r)), hidL(exTxt(EX(0, 2 * R.l.v))))} = <span class="cG">${HIDE("v:fr", FR(R.fr[0], R.fr[1]))}</span>` : `<span class="cG">${FR(vs(q.r), hidL(RAD(vq(R.l.sq))))}</span>`} <span class="ovNote">of the circle</span>`));
    else if(id === "cur") top("cur", big(`π × ${vs(q.r)} × ${toH(hidL(lt(R.l)))} ${eq} ${G1(HIDE("v:C", R.C ? exH(R.C) : fx(R.cur, DP())))}`));
    else if(id === "alt" && q.tab === 3) top("alt", big(`π × ${vs(q.r)} × ${toH(lt(R.l))} ${eq} ${G1(HIDE("v:C", R.C ? exH(R.C) : fx(R.cur, DP())))} <span class="ovNote good">the same ✓</span>`));
    else if(id === "push") top("fold", fold("sphere", "can"));
    else if(id === "unroll") top("fold", fold("can", "flat"));
    else if(id === "four") top("four", big(`4 × ${HIDE("v:c", exH(R.B))} = ${G1(HIDE("v:S", exH(R.S)))}`));
    else if(id === "halfs") top("halfs", big(`${FR(1, 2)} × ${exH(R.S)} = ${G1(HIDE("v:H", exH(R.half)))}`));
    else if(id === "dblq") top("dblq", ask("Twice the radius:", [["2", "2 times the area"], ["4", "4 times the area"], ["8", "8 times the area"]]));
    else if(id === "form" && q.tab === 2) top("form", big(R.sq ? `base + ${FR(1, 2)} × perimeter × slant height` : "base + two pairs of triangles", 1.15));
    else if(id === "form" && q.tab === 3) top("form", big(`<i class="lv">A</i> = π<i class="lv">r</i><i class="lv">l</i>`, 1.4));
    else if(id === "form" && q.tab === 4) top("form", big(q.k === "sp" ? `<i class="lv">A</i> = 4π${SQ(`<i class="lv">r</i>`)}` : `half of 4π${SQ(`<i class="lv">r</i>`)} = 2π${SQ(`<i class="lv">r</i>`)}`, 1.4));
    else if(id === "dec") side("dec", calcCard(st.keys, HIDE("v:cres", calcShow(st.kv))), G.u * 8);
    else if(id === "lit") top("lit", big(`${R.pi ? fx(R.val, DP()) : vs(R.val)} ÷ ${vs(q.rate)} ≈ ${HIDE("v:lit", fx(R.lit, 1))} &nbsp;<span class="ovNote">round up:</span> ${G1(HIDE("v:L", vs(Math.ceil(R.lit))), `<span class="un">L</span>`)}`));
    else if(/^a\d$/.test(id)){ const s = R.on[+id[1]]; top(id, big(`${toH(tS(s))} = ${G1(HIDE("v:" + id, exH(s.a)))}`)); }
    else if(id === "fin") top("fin", big(`<span class="cG">${R.pi ? "about " + fx(R.val, DP()) : vs(R.val)} ${U_2}${q.rate ? `, ${HIDE("v:L", vs(Math.ceil(R.lit)))} litres` : ""}</span>`, 1.5));
    else if(id === "coverq" || id === "cover" && live && S.chk){
      const C = R.C, rv = id === "cover" || S.chk, row = i => { const s = R.sf[i], w = S.cf[i], a = s.on ? "y" : "n", c = z => rv ? a === z ? " ok" : w === z ? " no" : "" : w === z ? " pick" : ""; return `<div class="cfR"><span>${s.nm}</span>${chip("cf", i + "y", "Yes", c("y"))}${chip("cf", i + "n", "No", c("n"))}</div>`; };
      const all = R.sf.every((s, i) => S.cf[i]); if(id === "coverq") side("cf", cardWrap(`<div class="ovNote" style="margin-bottom:.2em">${C.yn || `Does it have ${C.of} on it?`}</div>${q.ord.map(row).join("")}<div style="margin-top:.5em">${S.chk ? `<span class="ovAsk ${coverOK() ? "good" : "bad"}">${coverOK() ? "All of them are right ✓" : "Not all of them ✗"}</span>` : `<button type="button" class="ovChip go" data-act="check"${all ? "" : " disabled"}>Check</button>`}</div>`, .8), G.u * 14);
      else if(C.join) top("fold", fold("joined", "apart"));
    }
    else if(id === "cover" && R.C.join) top("fold", fold("joined", "apart"));
    else if(id === "band"){
      const L = liveV(lvN()), z = lvN().z, row = (n, c, a, w, A) => `<tr><td class="rh"><span class="${c}">${n}</span></td><td>${fx(a, 1)}</td><td>${fx(w, 2)}</td><td class="hl"><b>${fx(A, 1)}</b></td></tr>`;
      side("live", cardWrap(slider("z", z, -.8, .8, .05, "Move the band up and down") + `<table class="rt" style="font-size:1.02em;width:100%;margin-top:.4em"><tr><th></th><th>around</th><th>width</th><th>area</th></tr>${row("Sphere", "co", L.aS, L.wS, L.A)}${row("Can", "cs", L.aC, L.w, L.A)}</table><div class="ovNote" style="margin-top:.35em">${Math.abs(z) < .16 ? "Near the middle, the two rings are almost the same." : `The sphere's ring is ${fx(L.ro / q.r * 100, 0)}% as long, but wider. The areas are the same.`}</div>`), G.u * 12);
    }
    else if(id === "many"){
      const L = lvN(), x = liveV(L), i = NSIDE.indexOf(L.n); side("live", cardWrap(slider("n", i, 0, NSIDE.length - 1, 1, `Sides: <b class="nw" style="color:var(--unk)">${L.n}</b>`) + `<div style="height:.3em"></div><div class="ovLine"><span>perimeter</span><b>${fx(x.P, 1)}</b></div><div class="ovLine"><span class="cLh">slant height</span><b>${fx(x.l, 2)}</b></div><div class="ovLine tot"><span>½ × P × slant</span><b class="cG">${fx(x.lat, 1)}${un2()}</b></div><div class="ovNote" style="margin-top:.3em">${L.n >= 30 ? "Almost a cone. Its curved surface is " + fx(x.cone, 1) + "." : "All of the triangles together"}</div>`), G.u * 11);
    }
    else if(id === "drag"){
      const L = lvN(), sl = slidesOf(k), x = liveV(L), bar = key => slider(key, L[key], ...sl[key].slice(0, 3), `${sl[key][3]}: <b class="nw" style="color:var(--unk)">${wU(L[key])}</b>`), row = (t, a, c) => `<div class="ovLine"><span class="${c || ""}">${t}</span><b>${a}</b></div>`, total = (t, a, un) => `<div class="ovLine tot"><span>${t}</span><b class="cG">${a}${un || un2()}</b></div>`;
      if(q.tab === 1){ const co = q.k === "co", mx = Math.max(x.l.v, x.e.v), T = z => z.ex ? vs(z.v) : "≈ " + fx(z.v, 1), br = (n, z, c, col) => `<div class="ovLine"><span class="${c}">${n}</span><b>${T(z)}</b></div><div class="lbar"><b style="width:${(z.v / mx * 100).toFixed(1)}%;background:${col}"></b></div>`;
        side("live", cardWrap(Object.keys(sl).map(bar).join("") + `<div style="height:.35em"></div>` + br("perpendicular height", LV(L.h), "cHh", LC.h) + br("slant height", x.l, "cLh", LC.l) + (co ? "" : br("slant edge", x.e, "cEh", LC.e)) + `<div class="ovNote" style="margin-top:.35em">${co ? "The slant height is always longer than the perpendicular height" : "Shortest to longest, every time"}</div>`), G.u * 14); }
      else if(q.tab === 2){ const T = z => about(z, 1), sq = q.k === "sq"; side("live", cardWrap(Object.keys(sl).map(bar).join("") + `<div style="height:.35em"></div>` + row("base", T(x.B), "co") + (sq ? row("4 triangles", T(4 * x.t1), "cb") : row("one pair", T(2 * x.t1), "cb") + row("the other pair", T(2 * x.t2), "cy")) + total("SA", T(x.tot)) + `<div class="ovNote" style="margin-top:.3em">The triangles have ${fx((2 * x.t1 + 2 * x.t2) / x.B, 2)} times the area of the base</div>`), G.u * 14); }
      else if(q.tab === 3) side("live", cardWrap(bar("r") + bar("l") + `<div style="height:.35em"></div>` + row("angle of the sector", fx(x.th, 0) + "°") + row("curved surface", exA(x.C), "cb") + row("base", exA(x.B), "co") + total(q.cl ? "SA" : "curved", exA(q.cl ? exAdd(x.C, x.B) : x.C)) + `<div class="ovNote" style="margin-top:.3em">${L.r === L.l ? "Flat: the sector is a whole circle" : x.th < 100 ? "Tall and thin: a narrow sector" : x.th > 300 ? "Nearly flat: nearly a whole circle" : "Curved edge = once around the base"}</div>`), G.u * 14);
      else { const ra = (L.r / q.r) ** 2; side("live", cardWrap(bar("r") + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dbl", "2", "Double", L.r === 2 * q.r ? " on" : "")}${chip("dbl", "h", "Half", L.r === q.r / 2 ? " on" : "")}${chip("dbl", "0", "Reset")}</div>` + row("one circle", exA(EX(0, L.r * L.r)), "cb") + total("4 circles", exA(x.V)) + `<div class="ovNote${Math.abs(ra - 1) > 1e-6 ? " good" : ""}" style="margin-top:.3em">${Math.abs(ra - 1) < 1e-6 ? "Where we started" : `${fx(ra, 2).replace(/\.?0+$/, "")} times what we started with`}</div>`), G.u * 12); }
    }
    return out;
  }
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
    if(!atRest() || !S.q) return "";
    const id = curId(), t = S.q.tab;
    if(id === "lineq") return "line";
    if(ST[S.step].auto) return "fold";
    if(id === "band") return "band";
    if(id === "many") return "slide";
    if(id === "drag") return t <= 2 ? "apex" : "slide";
    return "";
  }
  const hitHandle = p => (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24));
  /* the line nearest to a point on the board */
  function hitLine(p){ let b = null, m = Math.max(16, G.u); (G.hit || []).forEach(h => { const d = sub2(h.b, h.a), t = clamp(dot2(sub2(p, h.a), d) / (dot2(d, d) || 1), 0, 1), z = dist(p, add2(h.a, mul2(d, t))); if(z < m){ m = z; b = h.id; } }); return b; }
  function pickLine(id){ S.pick = id; draw(); }
  /* turning to another of the three fixed views */
  function setView(i){ S.vw = (i + VIEWS.length) % VIEWS.length; const [a, e] = VIEWS[S.vw]; if(reduceMotion){ S.cz = a; S.ce = e; draw(); return; } S.vt = { a0:S.cz, e0:S.ce, a1:a, e1:e, p:0 }; wake(); }
  /* where the pointer is, as a height: the apex, or the band on the sphere */
  function heightTo(p){ const lv = G.lv; if(!lv) return; const o = lv.F.P([0, 0, 0]), z = (o[1] - p[1] + (S.grab || 0)) / (lv.F.s * VW[1][2]); if(S.drag.kind === "band"){ const sl = slidesOf().z; setLive("z", Math.round(z / lv.r / sl[2]) * sl[2]); } else { const sl = slidesOf().h; setLive("h", Math.round(z / sl[2]) * sl[2]); } }
  HOOK.on("slh", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!kind) return; const p = boardPt(e);
    if(kind === "line"){ const h = hitLine(p); if(h){ e.preventDefault(); pickLine(h); } return; }
    if(kind === "apex" || kind === "band"){ const h = hitHandle(p); if(!h) return; S.drag = { kind }; S.grab = p[1] - h.y; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  HOOK.on("slh", "boardWrap", "pointermove", e => {
    const p = boardPt(e); if(S.drag){ heightTo(p); return; }
    const kind = liveKind(), over = !e.target.closest(".ov"); let ptr = false;
    if(kind === "line"){ const h = over ? hitLine(p) : null; ptr = !!h; if(h !== S.hv){ S.hv = h; draw(); } }
    $("boardWrap").classList.toggle("pointer", ptr); $("boardWrap").classList.toggle("grab", (kind === "apex" || kind === "band") && over && !!hitHandle(p));
  });
  HOOK.on("slh", "boardWrap", "pointerleave", () => { if(S.hv){ S.hv = null; draw(); } });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  HOOK.on("slh", "boardWrap", "pointerup", endDrag);
  HOOK.on("slh", "boardWrap", "pointercancel", endDrag);
  function setLive(k, v){
    if(k === "t"){ S.fvT = null; S.fvs[curId()] = clamp(v / 100, 0, 1); draw(); return; }
    const L = liveInit(), sl = slidesOf()[k]; if(!sl) return;
    if(k === "n"){ L.n = NSIDE[clamp(Math.round(v), 0, NSIDE.length - 1)]; draw(); return; }
    L[k] = clamp(rx(v), sl[0], sl[1]);
    if(S.q.tab === 3 && L.l < L.r){ if(k === "r") L.l = L.r; else L.r = L.l; }                       /* a cone is never wider than its slant height */
    if(S.q.k === "sq" && k === "a") L.b = L.a;
    draw();
  }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "line"){ const L = (G.hit || []).map(h => h.id), i = L.indexOf(S.pick); if(!L.length) return false; pickLine(L[(i + dir + L.length) % L.length]); return true; }
    if(kind === "fold"){ setLive("t", foldAt(S.step) * 100 + dir * 5); return true; }
    const sl = slidesOf(), ks = Object.keys(sl), key = ks[big && ks[1] ? 1 : 0], L = liveInit(); setLive(key, (key === "n" ? NSIDE.indexOf(L.n) : L[key]) + dir * sl[key][2]); return true;
  }
  /* the choices on top of the board */
  HOOK.on("slh", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act, v = b.dataset.v;
    if(act === "vote"){ S.vote = v; draw(); }
    else if(act === "view") setView(+v);
    else if(act === "check"){ S.chk = true; draw(); }
    else if(act === "cf"){ if(curId() !== "coverq") return; S.chk = false; S.cf[+v[0]] = v[1]; draw(); }
    else if(act === "keys") playOn(b.dataset.keys.split(","));
    else if(act === "dbl"){ liveInit().r = v === "2" ? 2 * S.q.r : v === "h" ? S.q.r / 2 : S.q.r; draw(); }
  });
  HOOK.on("slh", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(r) setLive(r.dataset.act, +r.value); });
  HOOK.on("slh", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("slh", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("slh", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  function handTick(dt){
    let busy = false;
    /* a solid opening out */
    if(S.fvT != null && ST[S.step] && !S.tw){
      const id = ST[S.step].id, t = S.fvT; S.fu = (S.fu == null ? 0 : S.fu) + dt / (ST[S.step].id === "cover" ? 1700 : 2600);
      if(S.f0 == null) S.f0 = foldAt(S.step);
      if(S.fu >= 1){ S.fvs[id] = t; S.fvT = S.fu = S.f0 = null; } else S.fvs[id] = lerp(S.f0, t, S.fu);
      busy = true;
    } else S.fu = S.f0 = null;
    if(S.vt){ S.vt.p = Math.min(1, S.vt.p + dt / 800); const e = ease(S.vt.p); S.cz = lerp(S.vt.a0, S.vt.a1, e); S.ce = lerp(S.vt.e0, S.vt.e1, e); if(S.vt.p >= 1) S.vt = null; else busy = true; }
    return busy;
  }
  function preDraw(){}
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get CAZ(){ return CAZ; },
      get CC(){ return CC; },
      get CEL(){ return CEL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get FC(){ return FC; },
      get FCX(){ return FCX; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get HXN(){ return HXN; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KIND_VIEW(){ return KIND_VIEW; },
      get LC(){ return LC; },
      get LEN(){ return LEN; },
      get LETT(){ return LETT; },
      get LN1(){ return LN1; },
      get LT(){ return LT; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NB1(){ return NB1; },
      get NMT(){ return NMT; },
      get NSIDE(){ return NSIDE; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMN(){ return NUMN; },
      get NUMW(){ return NUMW; },
      get OVS(){ return OVS; },
      get PD(){ return PD; },
      get PI(){ return PI; },
      get Q0(){ return Q0; },
      get QCOS(){ return QCOS; },
      get QX(){ return QX; },
      get QZ(){ return QZ; },
      get RAD(){ return RAD; },
      get RT(){ return RT; },
      get S(){ return S; },
      get S5(){ return S5; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get T_D(){ return T_D; },
      get T_R(){ return T_R; },
      get T_RD(){ return T_RD; },
      get T_W(){ return T_W; },
      get U2(){ return U2; },
      get UNB(){ return UNB; },
      get UNF(){ return UNF; },
      get VIEWS(){ return VIEWS; },
      get VW(){ return VW; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get about(){ return about; },
      get add2(){ return add2; },
      get add3(){ return add3; },
      get an(){ return an; },
      get arT(){ return arT; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get ballHome(){ return ballHome; },
      get ballPf(){ return ballPf; },
      get ballSm(){ return ballSm; },
      get ballSp(){ return ballSp; },
      get baseCam(){ return baseCam; },
      get baseLab(){ return baseLab; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get both1(){ return both1; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxOfBall(){ return boxOfBall; },
      get boxSp(){ return boxSp; },
      get bucket(){ return bucket; },
      get buildSteps(){ return buildSteps; },
      get cL(){ return cL; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cam(){ return cam; },
      get camM(){ return camM; },
      get canPic(){ return canPic; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get cirP(){ return cirP; },
      get clamp(){ return clamp; },
      get clean(){ return clean; },
      get closeP(){ return closeP; },
      get cnS(){ return cnS; },
      get cnSvg(){ return cnSvg; },
      get coneAt(){ return coneAt; },
      get coverOK(){ return coverOK; },
      get crs(){ return crs; },
      get ctxPic(){ return ctxPic; },
      get curId(){ return curId; },
      get declutter(){ return declutter; },
      get depth(){ return depth; },
      get derive(){ return derive; },
      get derive0(){ return derive0; },
      get dimOf(){ return dimOf; },
      get dimSp(){ return dimSp; },
      get dimUnder(){ return dimUnder; },
      get dirOf(){ return dirOf; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dpOf(){ return dpOf; },
      get dpWords(){ return dpWords; },
      get ease(){ return ease; },
      get endDrag(){ return endDrag; },
      get eqSvg(){ return eqSvg; },
      get esc(){ return esc; },
      get exA(){ return exA; },
      get exAdd(){ return exAdd; },
      get exH(){ return exH; },
      get exKeys(){ return exKeys; },
      get exMul(){ return exMul; },
      get exSum(){ return exSum; },
      get exTxt(){ return exTxt; },
      get exVal(){ return exVal; },
      get f1(){ return f1; },
      get faS(){ return faS; },
      get faSvg(){ return faSvg; },
      get fillOf(){ return fillOf; },
      get fitTo(){ return fitTo; },
      get fitWorld(){ return fitWorld; },
      get flat(){ return flat; },
      get flush(){ return flush; },
      get foldAt(){ return foldAt; },
      get frac360(){ return frac360; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get givL(){ return givL; },
      get givR(){ return givR; },
      get group(){ return group; },
      get growForCard(){ return growForCard; },
      get handTick(){ return handTick; },
      get heightTo(){ return heightTo; },
      get hidL(){ return hidL; },
      get hintKey(){ return hintKey; },
      get hitHandle(){ return hitHandle; },
      get hitLine(){ return hitLine; },
      get hitQ(){ return hitQ; },
      get icon(){ return icon; },
      get inPoly(){ return inPoly; },
      get inkOf(){ return inkOf; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get len3(){ return len3; },
      get lerp(){ return lerp; },
      get lerp3(){ return lerp3; },
      get linesSp(){ return linesSp; },
      get list(){ return list; },
      get liveBall(){ return liveBall; },
      get liveCone(){ return liveCone; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveOf(){ return liveOf; },
      get livePyr(){ return livePyr; },
      get liveV(){ return liveV; },
      get lk(){ return lk; },
      get lnS(){ return lnS; },
      get lt(){ return lt; },
      get mV(){ return mV; },
      get makeQ(){ return makeQ; },
      get margOf(){ return margOf; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get mix2(){ return mix2; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get mul3(){ return mul3; },
      get netLab(){ return netLab; },
      get nice(){ return nice; },
      get nor3(){ return nor3; },
      get norm(){ return norm; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get numOf(){ return numOf; },
      get okQ(){ return okQ; },
      get onF(){ return onF; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get outDir(){ return outDir; },
      get outlineRv(){ return outlineRv; },
      get ovFor(){ return ovFor; },
      get pathS(){ return pathS; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get pick(){ return pick; },
      get pickLine(){ return pickLine; },
      get plain(){ return plain; },
      get polyArea(){ return polyArea; },
      get poseQ(){ return poseQ; },
      get preDraw(){ return preDraw; },
      get prj(){ return prj; },
      get ptsOf(){ return ptsOf; },
      get pyrFaces(){ return pyrFaces; },
      get pyrPts(){ return pyrPts; },
      get pyrSp(){ return pyrSp; },
      get qKey(){ return qKey; },
      get qMat(){ return qMat; },
      get qMul(){ return qMul; },
      get qSig(){ return qSig; },
      get quat(){ return quat; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get ra2(){ return ra2; },
      get ra3(){ return ra3; },
      get radSp(){ return radSp; },
      get radText(){ return radText; },
      get ratio(){ return ratio; },
      get rectP(){ return rectP; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get reorder(){ return reorder; },
      get resFor(){ return resFor; },
      get rimPts(){ return rimPts; },
      get rnd(){ return rnd; },
      get roSvg(){ return roSvg; },
      get rvS(){ return rvS; },
      get rvSvg(){ return rvSvg; },
      get rx(){ return rx; },
      get same(){ return same; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get secLab(){ return secLab; },
      get seg(){ return seg; },
      get setLive(){ return setLive; },
      get setTab(){ return setTab; },
      get setView(){ return setView; },
      get shade(){ return shade; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get slHome(){ return slHome; },
      get slerp(){ return slerp; },
      get slider(){ return slider; },
      get slidesOf(){ return slidesOf; },
      get solidSp(){ return solidSp; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sub3(){ return sub3; },
      get tS(){ return tS; },
      get the(){ return the; },
      get tick(){ return tick; },
      get tipDisc(){ return tipDisc; },
      get tipOf(){ return tipOf; },
      get toH(){ return toH; },
      get toT(){ return toT; },
      get triAt(){ return triAt; },
      get triSp(){ return triSp; },
      get trip(){ return trip; },
      get tsp(){ return tsp; },
      get twoAt(){ return twoAt; },
      get twoAtBox(){ return twoAtBox; },
      get tx(){ return tx; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get unit1(){ return unit1; },
      get unitOf(){ return unitOf; },
      get unitW(){ return unitW; },
      get valH(){ return valH; },
      get valLab(){ return valLab; },
      get valT(){ return valT; },
      get visLen(){ return visLen; },
      get vq(){ return vq; },
      get vs(){ return vs; },
      get wA(){ return wA; },
      get wL(){ return wL; },
      get wU(){ return wU; },
      get wldQ(){ return wldQ; },
      get workFit(){ return workFit; }
  };
})(HOOK);
ENG.uri = (function(HOOK){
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
     UNROLL AND JOIN CORE (DOM-free): cylinders, half cylinders, solids joined together, and solids with a hole through them.
     The third engine of the Area, surface area and volume series; the volume tools and the quiz and worksheet builds copy it.
     A solid is a list of PARTS, one for each surface you could touch. Every part is flat, or curved round a cylinder; its area is
     exact (a + bπ, from its formula, never from the drawing). A part is drawn in its own flat coordinates (x right, y up, its
     outside facing us) and knows where it sits on the solid (home). A curved part is a flat strip bent about its middle line:
     rollLine bends it by any amount, and its length never changes.
     ===================================================================== */
  /* the strip's shape seen end on: n pieces of a curve that turns through th in all, bent by f (0 flat, 1 closed). The middle stays put
     and the ends go back (z < 0), so we always see the outside */
  function rollLine(len, th, f, n){
    const m = n || 48, a = th * f / m, d = len / m, R = [[0, 0]], L = [[0, 0]];
    /* the middle of the strip is the middle of a piece when m is odd, a joint when it is even; m is always even here */
    for(let i = 0; i < m / 2; i++){ const t = a * (i + .5), p = R[R.length - 1]; R.push([p[0] + d * Math.cos(t), p[1] - d * Math.sin(t)]); }
    for(let i = 0; i < m / 2; i++){ const t = a * (i + .5), p = L[L.length - 1]; L.push([p[0] - d * Math.cos(t), p[1] - d * Math.sin(t)]); }
    return L.slice(1).reverse().concat(R);
  }
  /* a prism with n equal sides, opened by f, with one whole side in the middle: the same bending for a prism and for a can */
  function sideLine(n, s, f){
    const a = 2 * Math.PI / n * f, R = [[s / 2, 0]], L = [[-s / 2, 0]], k1 = Math.floor((n - 1) / 2), k2 = n - 1 - k1;
    for(let i = 1; i <= k2; i++){ const t = a * i, p = R[R.length - 1]; R.push([p[0] + s * Math.cos(t), p[1] - s * Math.sin(t)]); }
    for(let i = 1; i <= k1; i++){ const t = a * i, p = L[L.length - 1]; L.push([p[0] - s * Math.cos(t), p[1] - s * Math.sin(t)]); }
    return L.reverse().concat(R);
  }
  /* the corners of its end, in the end's own flat coordinates, joined to that middle side (top end: above y = 0) */
  function ngon(n, r){ const out = []; for(let i = 0; i < n; i++){ const t = -Math.PI / 2 - Math.PI / n + 2 * Math.PI * i / n; out.push([r * Math.cos(t), r * Math.sin(t) + r * Math.cos(Math.PI / n)]); } return out; }

  /* ---------------- the surfaces ---------------- */
  const X2 = v => vs(v) + "²";
  const P_ = (id, nm, g, kind, d, a, fT, home) => Object.assign({ id, nm, g, kind, a, fT, home }, d);
  const circ = (id, nm, g, r, home) => P_(id, nm, g, "disc", { r }, EX(0, r * r), `π × ${X2(r)}`, home);
  const semi = (id, nm, g, r, home) => P_(id, nm, g, "semi", { r }, EX(0, r * r / 2), `½ × π × ${X2(r)}`, home);
  const ring = (id, nm, g, R, r, home) => P_(id, nm, g, "ring", { R, r }, EX(0, R * R - r * r), `π × ${X2(R)} ${MINUS} π × ${X2(r)}`, home);
  const rect = (id, nm, g, w, h, home) => P_(id, nm, g, "rect", { w, h }, EX(w * h, 0), `${vs(w)} × ${vs(h)}`, home);
  const holed = (id, nm, g, w, h, r, home) => P_(id, nm, g, "holed", { w, h, r }, EX(w * h, -r * r), `${vs(w)} × ${vs(h)} ${MINUS} π × ${X2(r)}`, home);
  /* fr: 1 all the way round, ½ half way */
  const curve = (id, nm, g, r, h, fr, home, inn) => P_(id, nm, g, "roll", { r, h, fr, inn:!!inn }, EX(0, 2 * r * h * fr), fr === 1 ? `2 × π × ${vs(r)} × ${vs(h)}` : `π × ${vs(r)} × ${vs(h)}`, home);
  /* homes: at is the world place of the part's own (0, 0); dir says which way its outside faces (world: x right, y away from us, z up) */
  const H_ = (dir, x, y, z) => ({ dir, at:[x, y, z] });
  /* the solids. low and up are the two that are joined; touch is where they meet */
  const SOLID = {
    cyl:{ nm:"cylinder", parts:s => [circ("bot", "bottom", "circles", s.r, H_("down", 0, 0, 0)), curve("cur", "curved surface", "curved", s.r, s.h, 1, H_("round", 0, 0, s.h / 2)), circ("top", "top", "circles", s.r, H_("up", 0, 0, s.h))], ext:s => [s.r, s.r, s.h] },
    half:{ nm:"half cylinder", parts:s => [rect("flat", "flat face", "flat", 2 * s.r, s.h, H_(s.cup ? "up" : "down", 0, 0, s.cup ? s.r : 0)), semi("back", "back end", "ends", s.r, H_(s.cup ? "backU" : "back", 0, s.h / 2, s.cup ? s.r : 0)), curve("cur", "curved surface", "curved", s.r, s.h, .5, H_(s.cup ? "cup" : "arch", 0, 0, s.cup ? 0 : s.r)), semi("front", "front end", "ends", s.r, H_(s.cup ? "frontU" : "front", 0, -s.h / 2, s.cup ? s.r : 0))], ext:s => [s.r, s.h / 2, s.r] },
    cb:{ nm:"cylinder on a box", low:"box", up:"cylinder", parts:s => boxParts(s, "holed").concat([curve("cur", "curved surface", "curved", s.r, s.h, 1, H_("round", 0, 0, s.H + s.h / 2)), circ("top2", "top of the cylinder", "circle", s.r, H_("up", 0, 0, s.H + s.h))]), ext:s => [s.w / 2, s.d / 2, s.H + s.h], upId:["cur", "top2"], touch:s => ({ shape:"circle", a:EX(0, s.r * s.r), fT:`π × ${X2(s.r)}` }) },
    cc:{ nm:"small cylinder on a big one", low:"big cylinder", up:"small cylinder", parts:s => [circ("bot", "bottom", "bottom", s.R, H_("down", 0, 0, 0)), curve("big", "big curved surface", "curved", s.R, s.H, 1, H_("round", 0, 0, s.H / 2)), ring("ring", "ring on top", "ring", s.R, s.r, H_("up", 0, 0, s.H)), curve("cur", "small curved surface", "curved2", s.r, s.h, 1, H_("round", 0, 0, s.H + s.h / 2)), circ("top2", "small top", "circle", s.r, H_("up", 0, 0, s.H + s.h))], ext:s => [s.R, s.R, s.H + s.h], upId:["cur", "top2"], touch:s => ({ shape:"circle", a:EX(0, s.r * s.r), fT:`π × ${X2(s.r)}` }) },
    hb:{ nm:"half cylinder on a box", low:"box", up:"half cylinder", parts:s => boxParts(s, "none").concat([semi("sb", "back semicircle", "ends", s.w / 2, H_("back", 0, s.d / 2, s.H)), curve("cur", "curved surface", "curved", s.w / 2, s.d, .5, H_("arch", 0, 0, s.H + s.w / 2)), semi("sf", "front semicircle", "ends", s.w / 2, H_("front", 0, -s.d / 2, s.H))]), ext:s => [s.w / 2, s.d / 2, s.H + s.w / 2], upId:["sb", "cur", "sf"], touch:s => ({ shape:"rectangle", a:EX(s.w * s.d, 0), fT:`${vs(s.w)} × ${vs(s.d)}` }) },
    pipe:{ nm:"pipe", hole:true, parts:s => [ring("bot", "bottom ring", "rings", s.R, s.r, H_("down", 0, 0, 0)), curve("out", "outside", "curved", s.R, s.h, 1, H_("round", 0, 0, s.h / 2)), curve("inn", "inside", "inside", s.r, s.h, 1, H_("round", 0, 0, s.h / 2), true), ring("top", "top ring", "rings", s.R, s.r, H_("up", 0, 0, s.h))], ext:s => [s.R, s.R, s.h] },
    bh:{ nm:"box with a hole through it", hole:true, parts:s => { const B = boxParts(Object.assign({}, s, { H:s.h }), "holed"); B[0] = holed("bot", "bottom", "tops", s.w, s.d, s.r, B[0].home); B[5].g = "tops"; B.splice(5, 0, curve("inn", "inside", "inside", s.r, s.h, 1, H_("round", 0, 0, s.h / 2), true)); return B; }, ext:s => [s.w / 2, s.d / 2, s.h] }
  };
  /* a box w across, d deep and H high, standing on the ground; its top whole, with the circle that something stands on taken out, or hidden */
  function boxParts(s, top){
    const { w, d, H } = s, L = [rect("bot", "bottom", "base", w, d, H_("down", 0, 0, 0)), rect("bk", "back", "fb", w, H, H_("back", 0, d / 2, H / 2)), rect("lf", "left side", "lr", d, H, H_("left", -w / 2, 0, H / 2)), rect("rt", "right side", "lr", d, H, H_("right", w / 2, 0, H / 2)), rect("fr", "front", "fb", w, H, H_("front", 0, -d / 2, H / 2))];
    if(top === "holed") L.push(holed("tp", "top of the box", "tops", w, d, s.r, H_("up", 0, 0, H)));
    if(top === "whole") L.push(rect("tp", "top", "base", w, d, H_("up", 0, 0, H)));
    return L;
  }
  const partsOf = s => SOLID[s.k].parts(s);
  const sumA = L => L.reduce((t, p) => exAdd(t, p.a), EX(0, 0));
  /* the two solids on their own, closed all the way round */
  const lowOf = s => s.k === "cc" ? { k:"cyl", r:s.R, h:s.H } : { k:"box", w:s.w, d:s.d, H:s.H };
  const upOf = s => s.k === "hb" ? { k:"half", r:s.w / 2, h:s.d } : { k:"cyl", r:s.r, h:s.h };
  const wholeOf = s => s.k === "pipe" ? { k:"cyl", r:s.R, h:s.h } : { k:"box", w:s.w, d:s.d, H:s.h };
  SOLID.box = { nm:"box", parts:s => boxParts(s, "whole"), ext:s => [s.w / 2, s.d / 2, s.H] };
  const saOf = s => sumA(partsOf(s));

  /* ---------------- turning in space: view matrices and quaternions ---------------- */
  const AZ = -31 * D2R, EL = 24 * D2R;
  const CAM = { ca:Math.cos(AZ), sa:Math.sin(AZ), ce:Math.cos(EL), se:Math.sin(EL) };
  /* rows: right, up, towards us */
  const VW = [[CAM.ca, -CAM.sa, 0], [CAM.sa * CAM.se, CAM.ca * CAM.se, CAM.ce], [-CAM.sa * CAM.ce, -CAM.ca * CAM.ce, CAM.se]];
  const prj = p => [VW[0][0] * p[0] + VW[0][1] * p[1] + VW[0][2] * p[2], VW[1][0] * p[0] + VW[1][1] * p[1] + VW[1][2] * p[2]];
  /* each way of facing: the world directions of a part's own x, y and z (its outside) */
  const HX = [CAM.ca, -CAM.sa, 0], HZ = [-CAM.sa, -CAM.ca, 0];
  const DIRS = { up:[[1, 0, 0], [0, 1, 0], [0, 0, 1]], down:[[1, 0, 0], [0, -1, 0], [0, 0, -1]], front:[[1, 0, 0], [0, 0, 1], [0, -1, 0]], back:[[-1, 0, 0], [0, 0, 1], [0, 1, 0]], right:[[0, 1, 0], [0, 0, 1], [1, 0, 0]], left:[[0, -1, 0], [0, 0, 1], [-1, 0, 0]],
    frontU:[[-1, 0, 0], [0, 0, -1], [0, -1, 0]], backU:[[1, 0, 0], [0, 0, -1], [0, 1, 0]], round:[HX, [0, 0, 1], HZ], arch:[[1, 0, 0], [0, 1, 0], [0, 0, 1]], cup:[[1, 0, 0], [0, -1, 0], [0, 0, -1]] };
  const mulV = D => VW.map(r => D.map(c => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]));       /* 3 × 3: how a part's x, y, z look to us */
  function quat(m){
    const t = m[0][0] + m[1][1] + m[2][2]; let q;
    if(t > 0){ const s = Math.sqrt(t + 1) * 2; q = [s / 4, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s]; }
    else if(m[0][0] > m[1][1] && m[0][0] > m[2][2]){ const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [(m[2][1] - m[1][2]) / s, s / 4, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s]; }
    else if(m[1][1] > m[2][2]){ const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, s / 4, (m[1][2] + m[2][1]) / s]; }
    else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, s / 4]; }
    return q;
  }
  const qMat = ([w, x, y, z]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  function slerp(a, b, t){ let d = a.reduce((s, x, i) => s + x * b[i], 0), B = b; if(d < 0){ B = b.map(x => -x); d = -d; } if(d > .9995){ const q = a.map((x, i) => x + (B[i] - x) * t), l = Math.hypot(...q); return q.map(x => x / l); } const th = Math.acos(d), s = Math.sin(th), u = Math.sin((1 - t) * th) / s, v = Math.sin(t * th) / s; return a.map((x, i) => x * u + B[i] * v); }
  const Q0 = [1, 0, 0, 0], QH = {}; Object.keys(DIRS).forEach(k => { QH[k] = quat(mulV(DIRS[k])); });
  /* a part's outline in its own flat coordinates: [outer, holes …] */
  const cirPts = (r, n) => arcPts(0, 0, r, 0, 360, n || 48).slice(0, -1);
  function outline(p){
    if(p.kind === "disc") return [cirPts(p.r)];
    if(p.kind === "semi") return [arcPts(0, 0, p.r, 0, 180, 32)];
    if(p.kind === "ring") return [cirPts(p.R), cirPts(p.r)];
    const w = (p.kind === "roll" ? 2 * PI * p.r * p.fr : p.w) / 2, h = p.h / 2, R = [[-w, -h], [w, -h], [w, h], [-w, h]];
    return p.kind === "holed" ? [R, cirPts(p.r)] : [R];
  }

  /* ---------------- the questions (all contexts made up) ---------------- */
  const decQ = set => set.num === "dec" || (set.num === "mix" && Math.random() < .35);
  const half = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? v + .5 : v; };
  /* the radius or the diameter is given */
  const givOf = set => set.giv === "mix" ? pick(["r", "r", "d"]) : set.giv;
  const TYPES = { closed:"closed cylinder", open:"cylinder with no top", sleeve:"tube with no ends", half:"half cylinder" };
  function dimsOK(s){
    const P = partsOf(s), L = []; P.forEach(p => L.push(...(p.kind === "roll" ? [p.r * 2, p.h] : p.kind === "disc" || p.kind === "semi" ? [p.r * 2] : p.kind === "ring" ? [p.R * 2] : [p.w, p.h])));
    return Math.max(...L) / Math.min(...L) <= 5.2 && dpOf(sumA(P).a) <= 2 && dpOf(rx(Math.abs(sumA(P).b))) <= 2;
  }
  function mkS(k, dec){
    if(k === "cb"){ const r = half(2, 4, dec), w = Math.ceil(2 * r) + rnd(1, 5), d = Math.ceil(2 * r) + rnd(1, 4); return { k, w, d, H:rnd(2, 6), r, h:half(3, 8, dec) }; }
    if(k === "cc"){ const r = rnd(2, 5), R = r + rnd(1, 4); return { k, R, H:rnd(2, 6), r, h:half(2, 8, dec) }; }
    if(k === "hb"){ const w = 2 * half(2, 5, dec); return { k, w, d:rnd(Math.ceil(w * .9), Math.ceil(w * 1.9)), H:half(3, 8, dec) }; }
    if(k === "pipe"){ const R = rnd(3, 7), r = dec ? R - pick([.5, 1, 1.5]) : R - rnd(1, Math.min(3, R - 1)); return { k, R, r, h:rnd(4, 15) }; }
    const r = rnd(1, 4); return { k:"bh", w:2 * r + rnd(2, 6), d:2 * r + rnd(2, 5), h:half(3, 9, dec), r };
  }
  const CTX = {
    label:{ mk:() => ({ s:{ k:"cyl", r:pick([3.5, 4, 5, 6]), h:pick([10, 11, 12, 14]) }, u:"cm" }), off:["top", "bot"], why:"The label only goes round the curved surface.", of:"paper",
      ask:(q, D) => `A paper label goes once around a tin, and covers all of its curved surface. The tin is ${vs(q.s.h)} cm high, with ${D}. How much paper is in the label?`, fin:a => `The label is ${a} of paper.` },
    tank:{ mk:() => ({ s:{ k:"cyl", r:pick([1, 1.2, 1.5, 2]), h:pick([1.8, 2, 2.4, 2.5]) }, u:"m", rate:pick([12, 14, 18, 22]) }), off:["bot"], why:"The tank stands on its bottom, so that isn't painted.", of:"paint", costs:"costs",
      ask:(q, D) => `A closed rainwater tank is a cylinder ${vs(q.s.h)} m high, with ${D}. The top and the side are painted, but not the bottom. Paint costs ${money(q.rate)} for each square metre. How much does the paint cost?`, fin:(a, c) => `The paint costs ${c}.` },
    pool:{ mk:() => ({ s:{ k:"cyl", r:pick([1, 1.2, 1.5, 2]), h:pick([.5, .6, .8]) }, u:"m" }), off:["top"], why:"A pool is open at the top.", of:"liner",
      ask:(q, D) => `A paddling pool is a cylinder ${vs(q.s.h)} m deep, with ${D}. It has a liner on the inside of the floor and the wall. How much liner does it need?`, fin:a => `The pool needs ${a} of liner.` },
    roller:{ mk:() => ({ s:{ k:"cyl", r:pick([.2, .25, .3, .4]), h:pick([.6, .8, 1, 1.2]) }, u:"m", times:pick([20, 25, 50]) }), off:["top", "bot"], why:"Only the curved surface touches the lawn.", of:"lawn",
      ask:(q, D) => `A garden roller is a cylinder ${vs(q.s.h)} m wide, with ${D}. It rolls across a lawn for ${q.times} full turns, without going over the same place twice. How much lawn does it roll?`, fin:a => `It rolls ${a} of lawn.` },
    tunnel:{ mk:() => ({ s:{ k:"half", r:pick([1.5, 2, 2.5]), h:pick([4, 5, 6, 8]) }, u:"m", rate:pick([6, 7, 8, 9]) }), off:["flat"], why:"The greenhouse stands on the ground, so there is no plastic underneath.", of:"plastic", costs:"costs",
      ask:(q, D) => `A greenhouse is a half cylinder lying on the ground. It is ${vs(q.s.h)} m long, and each end is a semicircle with ${D}. Plastic covers the curved roof and both ends. It costs ${money(q.rate)} for each square metre. How much does the plastic cost?`, fin:(a, c) => `The plastic costs ${c}.` },
    trough:{ mk:() => ({ s:{ k:"half", r:pick([20, 25, 30]), h:pick([80, 100, 120]), cup:true }, u:"cm" }), off:["flat"], why:"The trough is open at the top.", of:"metal",
      ask:(q, D) => `A water trough is half a cylinder, open at the top. It is ${vs(q.s.h)} cm long, and each end is a semicircle with ${D}. How much metal is it made from?`, fin:a => `The trough is made from ${a} of metal.` },
    cake:{ mk:() => { const r = pick([6, 7, 8]); return { s:{ k:"cc", R:r + pick([4, 5, 6]), H:pick([8, 9, 10]), r, h:pick([6, 7, 8]) }, u:"cm" }; }, off:["bot"], why:"The cake sits on a board, so there is no icing underneath.", of:"icing",
      ask:(q, D) => `A cake has two round tiers, one on top of the other. The bottom tier is ${vs(q.s.H)} cm high with a radius of ${vs(q.s.R)} cm. The top tier is ${vs(q.s.h)} cm high with ${D}. Everything you can see is covered with icing. What area is covered?`, fin:a => `The icing covers ${a}.` },
    stand:{ mk:() => { const r = pick([15, 20]); return { s:{ k:"cb", w:pick([50, 60]), d:50, H:pick([20, 30]), r, h:pick([60, 70, 80]) }, u:"cm" }; }, off:["bot"], why:"The stand is on the floor, so its bottom isn't painted.", of:"paint",
      ask:(q, D) => `A display stand is a cylinder on top of a box. The box is ${vs(q.s.w)} cm by ${vs(q.s.d)} cm and ${vs(q.s.H)} cm high. The cylinder is ${vs(q.s.h)} cm high, with ${D}. Everything except the bottom is painted. What area is painted?`, fin:a => `${a} is painted.` },
    post:{ mk:() => ({ s:{ k:"hb", w:pick([20, 24, 30]), d:pick([35, 40, 45]), H:pick([18, 20, 25]) }, u:"cm" }), off:["bot"], why:"The bottom is fixed to a post, so it isn't painted.", of:"paint",
      ask:q => `A letterbox is a box with a half cylinder on top. The box is ${vs(q.s.w)} cm wide, ${vs(q.s.d)} cm long and ${vs(q.s.H)} cm high, and the half cylinder is as wide as the box. The outside is painted, except for the bottom. What area is painted?`, fin:a => `${a} is painted.` },
    drain:{ mk:() => { const R = pick([.3, .4, .5]); return { s:{ k:"pipe", R, r:rx(R - .1), h:pick([1.5, 2, 2.4]) }, u:"m", rate:pick([15, 18, 24, 30]) }; }, off:[], why:"The pipe is sealed inside and outside, and at both ends.", of:"sealant", costs:"costs",
      ask:q => `A concrete pipe is ${vs(q.s.h)} m long. Its outside radius is ${vs(q.s.R)} m and its inside radius is ${vs(q.s.r)} m. It is sealed all over: outside, inside and on both ends. Sealant costs ${money(q.rate)} for each square metre. How much does it cost?`, fin:(a, c) => `The sealant costs ${c}.` }
  };
  const ONE_C = ["label", "tank", "pool", "roller", "tunnel", "trough"], MORE_C = ["cake", "stand", "post", "drain"];
  function makeQ(tab, set){
    const dec = decQ(set), u = pick(["cm", "cm", "m"]);
    if(tab === 1) return { tab:1, s:{ k:"cyl", r:half(2, 8, dec), h:rnd(4, 15) }, giv:givOf(set), u };
    if(tab === 2){ const ty = set.s2 === "mix" ? pick(["closed", "closed", "open", "sleeve", "half", "half"]) : set.s2 === "open" ? pick(["open", "sleeve"]) : set.s2; return { tab:2, ty, s:{ k:ty === "half" ? "half" : "cyl", r:half(2, 7, dec), h:rnd(4, 15) }, giv:givOf(set), u }; }
    if(tab === 3){ const k = set.s3 === "mix" ? pick(["cb", "cc", "hb"]) : set.s3; return { tab:3, s:mkS(k, dec), giv:"r", u }; }
    if(tab === 4){ const k = set.s4 === "mix" ? pick(["pipe", "pipe", "bh"]) : set.s4; return { tab:4, s:mkS(k, dec), giv:"r", u }; }
    const c = pick(set.s5 === "one" ? ONE_C : set.s5 === "more" ? MORE_C : ONE_C.concat(MORE_C)); return finC(Object.assign({ tab:5, c }, CTX[c].mk()), ["post", "drain"].includes(c) ? "r" : givOf(set));
  }
  function finC(q, giv){ q.off = CTX[q.c].off.slice(); q.giv = giv; return q; }
  const DEFQ = {
    1:() => ({ tab:1, s:{ k:"cyl", r:3, h:8 }, giv:"r", u:"cm" }),
    2:() => ({ tab:2, ty:"closed", s:{ k:"cyl", r:3, h:8 }, giv:"r", u:"cm" }),
    3:() => ({ tab:3, s:{ k:"cb", w:10, d:8, H:4, r:3, h:5 }, giv:"r", u:"cm" }),
    4:() => ({ tab:4, s:{ k:"pipe", R:5, r:4, h:12 }, giv:"r", u:"cm" }),
    5:() => finC({ tab:5, c:"tank", s:{ k:"cyl", r:1.5, h:2 }, u:"m", rate:14 }, "r")
  };
  const qSig = q => JSON.stringify([q.tab, q.c, q.ty, q.s, q.giv, q.rate, q.times]);

  /* ---------------- everything worked out from a question ---------------- */
  const OFFT = { closed:[], open:["top"], sleeve:["top", "bot"], half:[] };
  const NUMW = { 1:"one", 2:"two", 3:"three", 4:"four", 5:"five", 6:"six", 7:"seven", 8:"eight" };
  const GN = { circles:["circle", "two circles"], ends:["semicircle", "two semicircles"], fb:["front", "front and back"], lr:["side", "two sides"], rings:["ring", "two rings"], tops:["top of the box", "top and bottom"], base:["bottom", "top and bottom"] };
  /* surfaces with the same area are worked out together */
  function groupsOf(P){
    const G = [];
    P.forEach(p => { let g = G.find(x => x.key === p.g); if(!g){ g = { key:p.g, on:[], p, a:p.a, fT:p.fT, tot:EX(0, 0) }; G.push(g); } g.on.push(p.id); g.tot = exAdd(g.tot, p.a); });
    /* curved surfaces first, then circles, then flat faces */
    const rank = g => g.p.kind === "roll" ? 0 : /disc|semi|ring/.test(g.p.kind) ? 1 : 2;
    G.sort((a, b) => rank(a) - rank(b));
    G.forEach(g => { g.n = g.on.length; g.nm = g.n > 1 && GN[g.key] ? GN[g.key][1] : g.p.nm; g.sh = g.nm.replace(/^two /, ""); });
    return G;
  }
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function derive(q){
    const s = q.s, R = { q, u:q.u || "", s, D:SOLID[s.k], parts:partsOf(s) };
    R.off = q.off || (q.ty ? OFFT[q.ty] : q.tab === 1 ? ["top", "bot"] : []);
    R.on = R.parts.filter(p => !R.off.includes(p.id)); R.G = groupsOf(R.on); R.tot = sumA(R.on); R.val = exVal(R.tot);
    R.r = s.k === "hb" ? s.w / 2 : s.r; R.can = s.k === "cyl";
    if(R.D.touch){ R.low = lowOf(s); R.up = upOf(s); R.lowA = saOf(R.low); R.upA = saOf(R.up); R.touch = R.D.touch(s); }
    if(R.D.hole){ R.whole = wholeOf(s); R.wholeA = saOf(R.whole); }
    if(q.times) R.need = R.val * q.times;
    if(q.rate) R.cost = Math.round(R.val * q.rate * 100 + 1e-7) / 100;
    return R;
  }
  function okQ(q){
    const s = q.s; if(!q.c && !dimsOK(s)) return { ok:false };
    if(q.tab <= 2 && (s.h / s.r > 4.5 || s.h / s.r < .9)) return { ok:false };
    if(s.k === "pipe" && !q.c && s.h / s.R < .9) return { ok:false };
    const t = derive(q).tot; return { ok:dpOf(t.a) <= 3 && dpOf(rx(Math.abs(t.b))) <= 4 };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, s2:"mix", s3:"mix", s4:"mix", s5:"mix", giv:"mix", num:"whole", ans:"both", dp:1, pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, fvs:{}, fvT:null, off:[], drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;
  const dpWords = dp => dp === 1 ? "1 decimal place" : "2 decimal places";

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const SENT = t => ({ sent:t });
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const toH = t => t.replace(/([\d.\u202F]+|r)²/g, (m, a) => SQ(a)).replace(/½/g, FR(1, 2));
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const KEYCAP = { pi:["π"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], neg:["(−)"], sq:["x²"] };
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* a sum never breaks in the middle, and a number stays with its unit */
  const NB = t => t.replace(/ ([×−+÷=≈]) (?=[\d(½$π])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m²|cm²|mm²|m|cm|mm)(?![a-z])/g, "$1\u00a0$2");
  const PC = { roll:"cb", inn:"cp", round:"co", flat:"ct" };
  const clsOf = p => p.kind === "roll" ? (p.inn || p.g === "curved2" ? "cp" : "cb") : /disc|semi|ring/.test(p.kind) ? "co" : { fb:"ct", lr:"cy", tops:"cs", base:"cs", flat:"ct" }[p.g] || "ct";
  const an = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;

  /* =====================================================================
     THE STEPS
     Every step carries its picture (v): the solid closed (st "home"), pulled apart, or with every surface laid flat; how far a can
     is unrolled (f: 1 closed, 0 flat); what is labelled, lit or worked out. A step's v starts as the last one's.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, s = R.s, u = R.u, U = U2(), both = set.ans !== "dec", D1 = x => fx(x, DP());
    let v = { st:"home", f:1, labs:"solid", known:[], hi:null, inset:false, rad:q.giv !== "d", len:"?", names:false };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, pink:null, sec:0, tot:false }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const T = e => HIDE("v:tot", exTxt(e)), r = vs(R.r), h = vs(s.h), d = vs(2 * R.r);
    const row = (nm, f, a, c) => `<span class="pn ${c}">${nm}</span> = ${toH(f)} = ${NUM(HIDE("v:g", exH(a)))}`;

    /* the diameter was given */
    const radius = () => {
      if(q.giv !== "d") return;
      if(set.pred) add("radq", "What is the radius?", "The formulas use the radius, from the centre to the edge. Which length is it? Choose one.", { live:true, dur:500 });
      add("rad", "The radius", `${d} ${u} goes right across the circle, so it is the diameter. The radius is half of it: ${d} ÷ 2 = ${HIDE("v:r", r)} ${u}.`, { dyn:"rad", dur:800, v:{ rad:true }, w:[`r = ${d} ÷ 2 = <span class="cUnk">${NUM(HIDE("v:r", r))}</span>`] });
    };
    /* each different surface */
    const areas = G => { const done = v.known.slice(); G.forEach((g, i) => {
      done.push(...g.on); const p = g.p, one = `${g.fT} = ${HIDE("v:g", exTxt(g.a))} ${U}`;
      const why = p.kind === "roll" ? p.fr === 1 ? `Unrolled, it is a rectangle: ${p.inn ? "the distance around the inside" : "the distance around the circle"} (2 × π × ${vs(p.r)}) by ${vs(p.h)}, so ` : `Unrolled, it is a rectangle: half of the way round a circle (π × ${vs(p.r)}) by ${vs(p.h)}, so ` : p.kind === "ring" ? "A circle with a smaller circle taken out. " : p.kind === "holed" ? "A rectangle with a circle taken out. " : p.kind === "semi" ? "Half of a circle. " : "";
      add("g" + i, cap(g.nm), `${why}${g.n > 1 ? "Each one is " : why && p.kind !== "roll" ? "It is " : ""}${one}${g.n > 1 ? `, so together they are ${HIDE("v:g", exTxt(g.tot))} ${U}` : ""}.`, { dur:900, v:{ known:done.slice(), hi:g.on }, w:[row(g.sh, (g.n > 1 ? `${g.n} × ` : "") + (g.n > 1 && / − /.test(g.fT) ? `(${g.fT})` : g.fT), g.tot, clsOf(p))] });
    }); };
    const sumT = G => { const L = G.map(g => g.tot).sort((a, b) => (Math.abs(a.b) > 1e-9) - (Math.abs(b.b) > 1e-9)); return L.map((a, i) => { const t = exTxt(a); return i && t[0] === MINUS ? `${MINUS} ${t.slice(1)}` : (i ? "+ " : "") + t; }).join(" "); };
    const total = o => { o = o || {}; const e = R.tot, m = R.G.length > 1, mix = Math.abs(e.a) > 1e-9 && Math.abs(e.b) > 1e-9, t = sumT(R.G);
      add("ans", o.t || (m ? "Add the surfaces" : "The answer"), `${m && t !== exTxt(e) ? `${t} = ${T(e)}. ` : ""}The ${o.nm || "surface area"} is ${T(e)} ${U}${both && Math.abs(e.b) > 1e-9 ? " exactly" : ""}.${mix ? " A number and a number of πs can't be added into one number." : ""}`, { dur:900, v:{ hi:null, tot:true }, w:[`${o.sh || "SA"} = ${m && t !== exTxt(e) ? t.replace(/π/g, "π") + " = " : ""}${NUM(HIDE("v:tot", exH(e)))}${un2()}`] }); };
    const decimal = (e, more) => { e = e || R.tot; if(set.ans === "pi" || Math.abs(e.b) < 1e-9) return; const ks = exKeys(e).concat("eq");
      add("dec", "As a decimal", `On the calculator, ${exTxt(e)} ≈ ${HIDE("v:dec", D1(exVal(e)))} ${U}, to ${dpWords(DP())}.${more || ""}`, { dur:700, v:{ tot:true }, keys:ks, w:[{ keys:ks }, `≈ ${NUM(HIDE("v:dec", D1(exVal(e))))}${un2()}`] }); };

    add("card", "The question", "");
    if(q.tab === 1) labelSteps();
    else if(q.tab === 2) canSteps();
    else if(q.tab === 3) joinSteps();
    else if(q.tab === 4) holeSteps();
    else ctxSteps();

    function labelSteps(){
      const L = EX(0, 2 * R.r), A = R.tot, lf = q.giv === "d" ? `π × ${d}` : `2 × π × ${r}`;
      add("solid", "A cylinder", "Two equal circles, joined by one curved surface. The label covers all of the curved surface.", { dur:800 });
      if(set.pred) add("shapeq", "Peel off the label", "Cut the label straight down and lay it out flat. What shape will it be? Choose one.", { live:true, dur:500 });
      add("peel", "It is a rectangle", `A curved surface can be laid out flat without stretching it. Its height is the height of the can, ${h} ${u}.`, { dyn:"shape", dur:3200, v:{ f:0, labs:"flat", inset:true, len:"?" }, w:[SENT("the curved surface is a <b>rectangle</b>")] });
      if(set.pred) add("lenq", "How long is the rectangle?", "Look at the edge that was wrapped around the can. Which length is it? Choose one.", { live:true, dur:500, v:{ pink:"edge" } });
      if(set.mis) add("mis", "A tempting mistake", `The rectangle isn't as long as the can is wide. ${d} ${u} only goes straight across.`, { dur:600, v:{ pink:"edge" }, w:[{ h:`${d} × ${h}<span class="wt">the diameter, not the way round</span>`, mis:true }] });
      add("len", "Once around the circle", `Roll it up again and the pink edge goes exactly once around the circle. So the rectangle is as long as the circumference: ${lf} = ${HIDE("v:len", exTxt(L))} ${u}.`, { dyn:"len", dur:2200, v:{ f:.7, pink:"edge", len:"v", labs:"none" }, w:[`length = ${lf} = <span class="cUnk">${NUM(HIDE("v:len", exH(L)))}</span>`] });
      add("ans", "The area of the label", `A rectangle ${HIDE("v:len", exTxt(L))} ${u} long and ${h} ${u} high: ${lf} × ${h} = ${T(A)} ${U}${both ? " exactly" : ""}.`, { dur:1800, v:{ f:0, labs:"flat", len:"v", known:["cur"], tot:true }, w:[`curved surface = ${lf} × ${h}`, `<span class="cont"></span>= ${NUM(HIDE("v:tot", exH(A)))}${un2()}`] });
      decimal(A);
      add("form", "Every cylinder", "It works for any radius r and any height h: the curved surface is the distance around the circle times the height.", { dur:700, w:[`curved surface = 2πr × h = <b>2πrh</b>`] });
      add("sides", "Why? More and more sides", "The sides of a prism make one long strip: around the end × the height. Slide to give the prism more sides, or use ↑ and ↓. What happens to its end, and to the strip?", { live:true, dur:900, v:{ st:"sides", labs:"none", inset:false, known:[] }, w:[{ live:1 }] });
    }
    function canSteps(){
      const ty = q.ty, hf = ty === "half", n = R.on.length;
      add("solid", cap(an(TYPES[ty])), hf ? "Half of a cylinder: a curved surface, two semicircles, and a flat face where it was cut." : ty === "closed" ? "A closed cylinder has a top and a bottom." : ty === "open" ? "This one is open at the top, like a bucket or a tin with its lid off. Count only the outside." : "This one is open at both ends, like a cardboard tube. Count only the outside.", { dur:800 });
      radius();
      if(set.pred) add("surfq", "How many surfaces?", hf ? "Count every surface you could touch, flat or curved. Don't forget the ones you can't see. Choose one." : "How many surfaces does it have, flat or curved? Choose one.", { live:true, dur:500 });
      if(set.mis) add("mis", "A tempting mistake", hf ? "Half of the curved surface and half of the circles is not everything: cutting it made a new flat face." : ty === "closed" ? `2 × π × ${r} × ${h} is only the curved surface. The two circles are missing.` : "The formula 2πr² + 2πrh is for a closed cylinder. This one is open.", { dur:600, w:[{ h:hf ? `half of ${toH(`2 × π × ${r}² + 2 × π × ${r} × ${h}`)}<span class="wt">the flat face is missing</span>` : ty === "closed" ? `2 × π × ${r} × ${h}<span class="wt">the circles are missing</span>` : `${toH(`2 × π × ${r}² + 2 × π × ${r} × ${h}`)}<span class="wt">too many circles</span>`, mis:true }] });
      add("open", "Open it out", hf ? `Four surfaces: a rectangle that was curved, a flat rectangle ${d} ${u} wide, and two semicircles.` : ty === "sleeve" ? "Just one surface: a rectangle." : `The curved surface unrolls into a rectangle, as long as the circumference${ty === "closed" ? ", with a circle at each end" : ", with one circle"}.`, { dyn:"surf", dur:3200, v:{ st:"flat", f:0, labs:"flat", inset:true, len:"v" } });
      areas(R.G); total(); decimal();
      if(ty === "closed") add("form", "Every closed cylinder", "Two circles and one curved surface, for any radius r and any height h.", { dur:700, w:[`SA = <span class="co">2π${SQ("r")}</span> + <span class="cb">2πrh</span>`] });
      if(ty === "closed" && set.alt){
        const H2 = rx(R.r + s.h);
        add("sec", "Another way: cut up the circles", `Cut each circle into thin slices and unroll it along the edge of the rectangle. Each one fits exactly, because the edge is one circumference long.`, { dur:2600, v:{ st:"flat", sec:1, known:[], labs:"flat" } });
        add("sec2", "One big rectangle", `Fit the two rows of slices together. They fill a rectangle as tall as the radius, so the whole surface is one rectangle ${exTxt(EX(0, 2 * R.r))} ${u} by ${r} + ${h} = ${vs(H2)} ${u}: ${T(R.tot)} ${U}. The same area.`, { dur:2400, v:{ sec:2, known:[], labs:"none", tot:true }, w:[{ alt:true, h:`SA = ${exH(EX(0, 2 * R.r))} × (${r} + ${h}) = ${NUM(HIDE("v:tot", exH(R.tot)))}${un2()}` }] });
      }
      if(set.pred) add("dblq", "Which makes more difference?", `Double the radius, or double the ${hf ? "length" : "height"}. Which one makes the surface area bigger? Choose one.`, { live:true, dur:600, v:{ st:"home", f:1, sec:0, labs:"solid", inset:false, known:[], tot:false } });
      add("drag", `Change the radius and the ${hf ? "length" : "height"}`, ty === "sleeve" ? "Slide to change them, or double one. With no ends, doubling either one gives exactly the same area." : `Slide to change them, or double one. Doubling the ${hf ? "length" : "height"} only doubles the ${hf ? "rectangles" : "curved surface"}. Doubling the radius doubles ${hf ? "them too" : "that too"}, and makes the ${hf ? "semicircles" : ty === "open" ? "circle" : "circles"} 4 times as big.`, { live:true, fold:true, dyn:"dbl", dur:900, v:{ st:"flat", f:0, sec:0, labs:"live", inset:false, known:[], tot:false }, w:[{ live:2 }] });
    }
    function joinSteps(){
      const Dd = R.D, lo = Dd.low, up = Dd.up, t = R.touch, two = EX(2 * t.a.a, 2 * t.a.b), hb = s.k === "hb", all = exAdd(R.lowA, R.upA);
      const boxF = `2 × ${vs(s.w)} × ${vs(s.d)} + 2 × ${vs(s.w)} × ${vs(s.H)} + 2 × ${vs(s.d)} × ${vs(s.H)}`, cylF = (a, b) => `2 × π × ${vs(a)}² + 2 × π × ${vs(a)} × ${vs(b)}`;
      const lowF = s.k === "cc" ? cylF(s.R, s.H) : boxF, upF = hb ? `π × ${r}² + π × ${r} × ${vs(s.d)} + ${vs(s.w)} × ${vs(s.d)}` : cylF(s.r, s.h), lowP = groupsOf(partsOf(R.low)), upP = groupsOf(partsOf(R.up));
      add("solid", "Two solids joined", `${cap(an(Dd.nm))}. Find the area of everything you could touch, including the bottom.`, { dur:800 });
      if(set.pred) add("joinq", "What happens when they join?", `Think of the ${lo} and the ${up} on their own, each with its own surface area. Joined together, is the surface area the two added, or not? Choose one.`, { live:true, dur:500 });
      add("apart", "Pull them apart", `Where they touch, two ${t.shape}s are hidden: one on the ${lo} and one on the ${up}. Nobody can touch them when the solids are joined.`, { dyn:"join", dur:1800, v:{ st:"apart", labs:"solid" }, w:[SENT(`hidden: <b>2 ${t.shape}s</b>`)] });
      add("low", cap(`the ${lo} on its own`), `All of its surfaces: ${lowF} = ${HIDE("v:g", exTxt(R.lowA))} ${U}.`, { dur:900, v:{ hi:"low" }, w:[`<span class="pn cs">${lo}</span> = ${lowP.map(g => exTxt(g.tot)).join(" + ")} = ${NUM(HIDE("v:g", exH(R.lowA)))}`] });
      add("up", cap(`the ${up} on its own`), `${hb ? "Two semicircles, the curved surface and the flat face underneath" : "Two circles and the curved surface"}: ${upF} = ${HIDE("v:g", exTxt(R.upA))} ${U}.`, { dur:900, v:{ hi:"up" }, w:[`<span class="pn cb">${up}</span> = ${upP.map(g => exTxt(g.tot)).sort((a, b) => /π/.test(a) - /π/.test(b)).join(" + ")} = ${NUM(HIDE("v:g", exH(R.upA)))}`] });
      add("touch", "The hidden part", `Each ${t.shape} is ${t.fT} = ${HIDE("v:g", exTxt(t.a))} ${U}, and there are two of them: ${HIDE("v:g", exTxt(two))} ${U}.`, { dur:900, v:{ hi:"touch" }, w:[`<span class="pn cUnk">hidden</span> = 2 × ${toH(t.fT)} = ${NUM(HIDE("v:g", exH(two)))}`] });
      add("ans", "Join them again", `Add the two solids, then take away the two hidden ${t.shape}s: ${exTxt(all) === `${exTxt(R.lowA)} + ${exTxt(R.upA)}` ? "" : `${exTxt(R.lowA)} + ${exTxt(R.upA)} ${MINUS} ${exTxt(two)} = `}${T(R.tot)} ${U}.`, { dur:1700, v:{ st:"home", tot:true }, w:[`SA = ${exH(R.lowA)} + ${exH(R.upA).replace(/^(.* [+−] .*)$/, "($1)")} ${MINUS} ${exH(two)}`, `<span class="cont"></span>= ${NUM(HIDE("v:tot", exH(R.tot)))}${un2()}`] });
      decimal();
      if(set.alt){
        if(hb) add("alt", "Another way: only what you can touch", `Lay every surface flat. The hidden rectangles never appear: ${sumT(R.G)} = ${T(R.tot)} ${U}. The same area.`, { dur:2800, v:{ st:"flat", labs:"flat", inset:true, known:R.on.map(p => p.id), names:false, tot:true }, w:[{ alt:true, h:`SA = ${sumT(R.G)} = ${NUM(HIDE("v:tot", exH(R.tot)))}${un2()}` }] });
        else { const c = EX(0, 2 * s.r * s.h); add("alt", "Another way: what is new?", `Push the top of the cylinder straight down and it fills the gap exactly. So the ${lo} is whole again, and the only new surface is the curved one: ${`${exTxt(R.lowA)} + ${exTxt(c)}` === exTxt(R.tot) ? "" : `${exTxt(R.lowA)} + ${exTxt(c)} = `}${T(R.tot)} ${U}.`, { dur:2600, v:{ st:"drop", labs:"none", tot:true }, w:[{ alt:true, h:`SA = <span class="cs">${exH(R.lowA)}</span> + <span class="cb">${exH(c)}</span>${`${exTxt(R.lowA)} + ${exTxt(c)}` === exTxt(R.tot) ? "" : ` = ${NUM(HIDE("v:tot", exH(R.tot)))}`}${un2()}` }] }); }
      }
      add("drag", hb ? "Slide it along" : "Move it about", hb ? "Slide the half cylinder along the box, or use ↑ and ↓. The less they touch, the less is hidden, so the surface area grows." : "Drag the cylinder anywhere on top, and slide to change its height. Moving it never changes the surface area: it always hides the same circles.", { live:true, dur:900, v:{ st:"live", labs:"none", inset:false, known:[] }, w:[{ live:3 }] });
    }
    function holeSteps(){
      const c = EX(0, 2 * s.r * s.h), two = EX(0, 2 * s.r * s.r), dv = rx(exVal(R.tot) - exVal(R.wholeA)), more = dv > 1e-6 ? "more" : dv < -1e-6 ? "less" : "same", W = s.k === "pipe" ? "cylinder" : "box", ch = EX(0, 2 * s.r * (s.h - s.r));
      add("solid", cap(an(R.D.nm)), s.k === "pipe" ? "A cylinder with a hole right through the middle, open at both ends. You can touch the outside, the inside and the two ends." : "A box with a round hole right through it, open at the top and the bottom. You can touch the inside of the hole too.", { dur:800 });
      add("whole", "Before the hole", `Start with a solid ${W}. Now drill a hole straight through it.`, { dur:1000, v:{ st:"whole", labs:"none" } });
      if(set.pred) add("drillq", "Drill the hole", `Take the middle out. Will the surface area go up, go down or stay the same? Choose one.`, { live:true, dur:500 });
      add("drill", "What was lost, and what is new?", `The hole takes a circle from each end. But now there is a new curved surface inside. Here the surface area ${more === "more" ? "goes up" : more === "less" ? "goes down" : "stays the same"}, even though some of the solid has gone.`, { dyn:"drill", dur:2400, v:{ st:"drill", labs:"none" }, w:[SENT("lost: <b>2 circles</b>"), SENT("new: <b>the curved surface inside</b>")] });
      add("open", "Lay every surface flat", s.k === "pipe" ? "Two rectangles, one from the outside and a shorter one from the inside, and two rings." : "The inside of the hole unrolls into a rectangle. The top and the bottom are rectangles with a circle taken out.", { dur:3200, v:{ st:"flat", labs:"flat", inset:true, len:"v" } });
      areas(R.G); total(); decimal();
      if(set.alt) add("cmp", "Before and after", `The solid ${W} had ${HIDE("v:g", exTxt(R.wholeA))} ${U}. Drilling added ${exTxt(c)} and took away 2 × ${exTxt(EX(0, s.r * s.r))}, a change of ${dv < 0 ? "" : "+"}${HIDE("v:g", exTxt(ch))} ${U}.`, { dur:900, v:{ st:"home", labs:"solid", inset:false, known:[] }, w:[{ alt:true, h:`${exH(R.wholeA)} + <span class="cp">${exH(c)}</span> ${MINUS} ${exH(two)} = ${NUM(HIDE("v:tot", exH(R.tot)))}${un2()}` }] });
      add("drag", "Change the hole", "Slide to change the hole's radius and its length. When does drilling a hole make the surface area go down?", { live:true, dur:900, v:{ st:"live", labs:"none", inset:false, known:[] }, w:[{ live:4 }] });
    }
    function ctxSteps(){
      const C = CTX[q.c], off = R.off, cnt = R.on.length, tot = exTxt(R.tot);
      add("solid", "Sketch it", `Draw the solid and mark the lengths. It is ${an(s.k === "half" ? "half cylinder" : R.D.nm)}.`, { dur:900, w:q.rate ? [SENT(`${cap(C.of)} ${C.costs} <b>${money(q.rate)}</b> for each square metre.`)] : [] });
      radius();
      if(R.touch) add("apart", "What is hidden?", `Where the two solids touch, a ${R.touch.shape} is hidden on each one. Neither of them counts.`, { dur:1700, v:{ st:"apart" } });
      add("open", "Lay every surface flat", `${cap(NUMW[R.parts.length])} surfaces${R.touch ? ", without the hidden ones" : ""}.`, { dur:3000, v:{ st:"flat", f:0, labs:"flat", inset:true, len:"v", names:true } });
      add("whichq", "Which surfaces count?", "Read the question again. Click any surface that is NOT needed, then check. If every one counts, just check.", { live:true, dur:500 });
      add("which", off.length ? "Leave some out" : "Every surface counts", `${C.why} So ${cnt} surface${cnt > 1 ? "s" : ""} count${cnt > 1 ? "" : "s"}.`, { dyn:"which", dur:800, v:{ off:off.slice() }, w:[SENT(off.length ? `<b>not the ${list(off.map(i => R.parts.find(p => p.id === i).nm))}</b>` : "<b>every surface</b>")] });
      v = Object.assign({}, v, { names:false });
      areas(R.G);
      if(R.G.length > 1) total({ nm:"area", sh:"A" });
      else v = Object.assign({}, v, { tot:true });
      if(q.times){
        const e = exMul(R.tot, q.times), ks = exKeys(e).concat("eq");
        add("times", `${q.times} full turns`, `Every full turn lays the whole curved surface on the ground once: ${q.times} × ${tot} = ${HIDE("v:need", exTxt(e))} ≈ ${HIDE("v:dec", D1(R.need))} ${U}.`, { dur:900, keys:ks, w:[`${q.times} × ${exH(R.tot)} = ${NUM(HIDE("v:need", exH(e)))}`, { keys:ks }, `≈ ${NUM(HIDE("v:dec", D1(R.need)))}${un2()}`] });
      } else if(q.rate){
        const ks = ["po", ...exKeys(R.tot), "pc", "mul", ...numKeys(q.rate), "eq"];
        add("cost", "What it costs", `Keep the exact area and round only at the end. Each square metre costs ${money(q.rate)}: ${/ /.test(tot) ? `(${tot})` : tot} × ${vs(q.rate)} ≈ ${HIDE("v:cost", money(R.cost))}, to the nearest cent.`, { dur:800, keys:ks, w:[{ keys:ks }, `cost ≈ ${NUM(HIDE("v:cost", money(R.cost)))}`] });
      } else { const ks = exKeys(R.tot).concat("eq"); add("dec", "As a decimal", `${tot} ≈ ${HIDE("v:dec", D1(R.val))} ${U}, to ${dpWords(DP())}.`, { dur:700, v:{ tot:true }, keys:ks, w:[{ keys:ks }, `≈ ${NUM(HIDE("v:dec", D1(R.val)))}${un2()}`] }); }
      const A = `about ${D1(q.times ? R.need : R.val)} ${U}`, fin = b => { const t = C.fin(b ? `<b>${A}</b>` : A, b ? `<b>${money(R.cost || 0)}</b>` : HIDE("v:cost", money(R.cost || 0))); return t.replace(/^(<b>)?about/, "$1About"); };
      add("fin", "Answer the question", fin(false), { dur:2400, v:{ st:"home", f:1, labs:"none", known:[], inset:false, off:off.slice() }, w:[SENT(fin(true))] });
    }
    ST = st; IDX = {}; ST.forEach((x, i) => { IDX[x.id] = i; });
    WL = []; ST.forEach((x, i) => (x.w || []).forEach(w => WL.push(typeof w === "string" ? { s:i, h:w } : Object.assign({ s:i }, w))));
  }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote;
    if(s.id === "which"){ const a = S.off.slice().sort().join(), b = R.off.slice().sort().join(); return s.tip + (S.chk ? a === b ? " That's what we chose." : " Look again at the ones we chose." : ""); }
    if(!V || !S.set.pred) return s.tip;
    const say = (ok, y, n) => s.tip + " " + (ok ? y : n);
    if(s.dyn === "shape") return say(V === "rect", "That's what we predicted.", V === "circ" ? "We predicted a circle." : "We predicted part of a circle.");
    if(s.dyn === "len") return say(V === "c", "That's what we chose.", V === "d" ? "We chose the diameter: that only goes straight across." : "We chose the height: that is the other side.");
    if(s.dyn === "rad") return say(V === "r", "We chose that.", V === "d" ? "We chose the diameter." : "We chose double the diameter.");
    if(s.dyn === "surf") return say(+V === R.on.length, "That's what we counted.", `We said ${V}.`);
    if(s.dyn === "dbl"){ const ok = S.q.ty === "sleeve" ? "same" : "r"; return say(V === ok, "We were right.", "Not what we chose."); }
    if(s.dyn === "join") return say(V === "less", "We said it would be less: that's right.", V === "same" ? "So it is less than the two added." : "So it is less than the two added, not more.");
    if(s.dyn === "drill") return say(V === (R.s.h > R.s.r ? "more" : R.s.h < R.s.r ? "less" : "same"), "That's what we predicted.", "Not what we predicted.");
    return s.tip;
  }

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<ellipse cx="7" cy="6" rx="4" ry="2"/><path d="M3 6v12c0 1.1 1.8 2 4 2V8M11 6v2M7 8h14v12H7"/>`),
    2:icon(`<ellipse cx="12" cy="5.5" rx="7" ry="2.8"/><path d="M5 5.5v13c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-13"/>`),
    3:icon(`<path d="M3 14h18v7H3z"/><ellipse cx="12" cy="5" rx="4" ry="1.7"/><path d="M8 5v9M16 5v9"/>`),
    4:icon(`<ellipse cx="12" cy="6" rx="8" ry="3.4"/><ellipse cx="12" cy="6" rx="4" ry="1.6"/><path d="M4 6v12c0 1.9 3.6 3.4 8 3.4s8-1.5 8-3.4V6"/>`),
    5:icon(`<path d="M3 20h18M4 20a8 8 0 0 1 16 0"/><path d="M9 20v-4h6v4"/>`)
  };
  const TAG = { 1:"Unroll the label", 2:"Surface area", 3:"Join them", 4:"Holes", 5:"In context" };
  const unitW = u => ({ cm:"centimetres", m:"metres", mm:"millimetres" })[u] || "units";
  function cardParts(){
    const q = S.q, R = S.R, u = unitW(R.u), pi = S.set.ans === "pi" ? " Give the exact answer, in terms of π." : S.set.ans === "dec" ? ` Give the answer to ${dpWords(DP())}.` : ` Give the answer in terms of π, then to ${dpWords(DP())}.`, len = `Lengths are in ${u}.`;
    if(q.tab === 1) return { t:"Unroll the label", s:"The curved surface", word:true, slot:"How much paper is in the label that goes around this can?" + mini(), note:len + pi };
    if(q.tab === 2) return { t:"Surface area", s:cap(TYPES[q.ty]), word:true, slot:`Find the surface area of this ${TYPES[q.ty]}.` + mini(), note:len + pi };
    if(q.tab === 3) return { t:"Join them", s:"What is hidden?", word:true, slot:"Find the surface area of this solid." + mini(), note:len + pi };
    if(q.tab === 4) return { t:"A hole right through", s:"What is lost, and what is new?", word:true, slot:`Find the surface area of this ${R.D.nm}.` + mini(), note:len + pi };
    const D = q.giv === "d" ? `a diameter of ${vs(2 * R.r)} ${R.u}` : `a radius of ${vs(R.r)} ${R.u}`;
    return { t:"In context", s:"Which surfaces count?", word:true, slot:NB(CTX[q.c].ask(q, D)), note:"Sketch it first, and mark the lengths." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old ones fade out, so
     Back plays every move in reverse. Every surface of a solid is one sprite, on the solid or lying flat: it travels, turns and
     unrolls between the two, so the class can follow it. Circles are orange, curved surfaces blue, the inside of a hole purple;
     what is hidden where two solids touch is pink; a surface that isn't needed is hatched grey; the answer is green.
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
    return Object.assign({ t:"tx", k:key, h, fs, cls:"mt", c:o.c || COL.ink, o:1, z:3, halo:true, pri:o.pri || 4 }, at(off, n), { alts:o.noAlt ? [] : [at(off * .8, neg), at(off + fs * 1.25, n)] });
  }
  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");
  /* a length marked with arrows, outside the shape */
  function dimSp(key, a, b, n, h, c){ const o = G.u * 1.35; return { t:"dim", k:key, x1:a[0] + n[0] * o, y1:a[1] + n[1] * o, x2:b[0] + n[0] * o, y2:b[1] + n[1] * o, nx:n[0], ny:n[1], h, fs:G.u * .98, c:c || COL.ink, o:1, z:3 }; }
  const tick = (sp, key, a, b) => { const m = mid(a, b), v = norm(sub2(b, a)), n = [-v[1], v[0]], t = G.u * .38; sp.push(lnS(key, [m[0] - n[0] * t, m[1] - n[1] * t], [m[0] + n[0] * t, m[1] + n[1] * t], COL.line, { sw:2.2, z:2 })); };


  /* ---------------- drawing a surface that is bent round ----------------
     line: the strip seen end on ([x, z] points, the middle at 0, the ends going back); y goes from −h/2 to h/2. R turns it to our view */
  const mV = (R, x, y, z) => [R[0][0] * x + R[0][1] * y + R[0][2] * z, R[1][0] * x + R[1][1] * y + R[1][2] * z, R[2][0] * x + R[2][1] * y + R[2][2] * z];
  const mixW = (c, k, sh) => "rgb(" + c.map(x => Math.round(clamp((255 + (x - 255) * k) * sh, 0, 255))).join(",") + ")";
  const LT = (() => { const l = [-.42, .55, .72], d = Math.hypot(...l); return l.map(x => x / d); })();
  const shade = n => clamp(.8 + .25 * Math.abs(n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2]), .76, 1.04);
  function rollSvg(line, h, R, T, o){
    const n = line.length - 1, it = [], y0 = -h / 2, y1 = h / 2, k = o.k || .42, flat = o.f == null ? 1 : o.f;
    for(let i = 0; i < n; i++){
      const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, N = mV(R, -dz / l, 0, dx / l);
      const A = mV(R, a[0], y0, a[1]), B = mV(R, b[0], y0, b[1]), C = mV(R, b[0], y1, b[1]), D = mV(R, a[0], y1, a[1]);
      it.push({ i, out:N[2] > 1e-6, z:(A[2] + B[2] + C[2] + D[2]) / 4, P:[A, B, C, D].map(T), sh:lerp(1, shade(N), clamp(flat * 3, 0, 1)) });
    }
    const pp = p => f1(p[0]) + " " + f1(p[1]), sw = o.sw || 2.3, dir = i => it[i].out;
    const seq = it.slice().sort((a, b) => a.z - b.z);
    let h0 = "", inkB = "", inkF = "", pink = "";
    const line2 = (p, q) => `M${pp(p)}L${pp(q)}`;
    /* the back of the bend first, then the front */
    [false, true].forEach(front => {
      let ink = "";
      seq.forEach(s => {
        if(s.out !== front) return;
        const showOut = s.out !== !!o.inn, fill = o.fill ? o.fill : mixW(o.c, showOut ? k : k * .62, s.sh * (showOut ? 1 : .93));
        h0 += `<path d="M${s.P.map(pp).join("L")}Z" fill="${fill}"${o.fill ? "" : ` stroke="${fill}" stroke-width=".7"`}/>`;
        ink += line2(s.P[0], s.P[1]) + line2(s.P[3], s.P[2]);
        if(o.facets && s.i > 0) ink += line2(s.P[0], s.P[3]);
        if(o.facets && s.i < n - 1) ink += line2(s.P[1], s.P[2]);
        if(s.i === 0 && !o.noSeam) ink += line2(s.P[0], s.P[3]);
        if(s.i === n - 1 && !o.noSeam) ink += line2(s.P[1], s.P[2]);
        /* the outline: where the surface turns away from us */
        if(!o.facets && s.i > 0 && dir(s.i - 1) !== s.out && front) ink += line2(s.P[0], s.P[3]);
        if(!o.facets && s.i < n - 1 && dir(s.i + 1) !== s.out && front) ink += line2(s.P[1], s.P[2]);
        if(o.pink) pink += line2(s.P[3], s.P[2]);
      });
      h0 += `<path d="${ink}" fill="none" stroke="${o.ink || COL.ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    if(pink) h0 += `<path d="${pink}" fill="none" stroke="${COL.unk}" stroke-width="${(sw * 2.4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return h0;
  }
  /* the back of a bottom circle, or of a rim, dashed */
  const dashP = pts => `<path d="M${pts.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 5" opacity=".6"/>`;

  /* ---------------- a can, or a prism with n equal sides, opened by f ----------------
     The strip bends about its middle, which faces us; each end is joined to the strip there and swings up or down as it opens.
     s: { n (0 a can), r, h, f, e (how far we look down), x, y, s, top, bot: "" drawn, "off" not needed, "no" not there } */
  const TILT = 23;
  function canGeo(p){
    const n = p.n || 48, can = !p.n, len = can ? 2 * PI * p.r : 2 * p.r * Math.sin(PI / n), line = can ? rollLine(2 * PI * p.r, 2 * PI, p.f, 48) : sideLine(n, len, p.f);
    const e = TILT * D2R * ss(p.f), R = [[1, 0, 0], [0, Math.cos(e), -Math.sin(e)], [0, Math.sin(e), Math.cos(e)]], end = can ? cirPts(p.r).map(q => [q[0], q[1] + p.r]) : ngon(n, p.r), ph = 90 * D2R * p.f;
    /* an end's point q (its own flat coordinates, joined at y = 0), swung back by 90° × f */
    const cap = (q, up) => mV(R, q[0], (up ? p.h / 2 : -p.h / 2) + (up ? 1 : -1) * q[1] * Math.cos(ph), -q[1] * Math.sin(ph));
    const pts = []; line.forEach(q => [-p.h / 2, p.h / 2].forEach(y => pts.push(mV(R, q[0], y, q[1])))); if(p.top !== "no") end.forEach(q => pts.push(cap(q, true))); if(p.bot !== "no") end.forEach(q => pts.push(cap(q, false)));
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return { line, R, end, cap, e, ph, b:{ x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) } };
  }
  const ss = f => f * f * (3 - 2 * f);
  function fitCan(p, box){ const g = canGeo(p), b = g.b, s = Math.min(box.w / (b.x1 - b.x0), box.h / (b.y1 - b.y0)); return { s, x:box.x + box.w / 2 - (b.x0 + b.x1) / 2 * s, y:box.y + box.h / 2 + (b.y0 + b.y1) / 2 * s }; }
  function canSvg(s){
    const g = canGeo(s), T = p => [s.x + p[0] * s.s, s.y - p[1] * s.s], ce = Math.cos(s.f * 0 + g.ph + g.e);
    const capS = up => { const st = up ? s.top : s.bot; if(st === "no") return ""; const P = g.end.map(q => T(g.cap(q, up))), n = [0, up ? Math.sin(g.ph) : -Math.sin(g.ph), Math.cos(g.ph)], N = mV(g.R, ...n), hi = s.hi && s.hi.includes(up ? "top" : "bot"), dim = s.hi && !hi;
      return `<path d="M${P.map(q => f1(q[0]) + " " + f1(q[1])).join("L")}Z" fill="${st === "off" ? "url(#hatch)" : st === "ghost" ? "#eef2f7" : mixW(FC[0].c, hi ? .62 : dim ? .2 : .42, lerp(1, shade(N), clamp(s.f * 3, 0, 1)))}" stroke="${st === "ghost" ? COL.soft : COL.ink}" stroke-width="${s.sw || 2.3}" stroke-linejoin="round"/>`; };
    const roll = rollSvg(g.line, s.h, g.R, T, { c:FC[1].c, f:s.f, facets:!!s.n && s.n < 30, noSeam:!s.n && s.f > .985, sw:s.sw, pink:s.pink, fill:s.cur === "off" ? "url(#hatch)" : null, k:s.hi ? s.hi.includes("cur") ? .62 : .2 : .42 });
    let h = ce > 0 ? "" : capS(false); h += roll; if(ce > 0) h += capS(false); h += capS(true);
    /* the hidden half of the bottom rim */
    if(s.f > .97 && s.bot !== "no" && !s.n){ const L = g.line.filter(q => q[1] < -s.r + 1e-9); if(L.length > 2){ const A = L.filter(q => q[0] <= 0).sort((a, b) => a[0] - b[0]), B = L.filter(q => q[0] > 0).sort((a, b) => a[0] - b[0]); h += dashP(A.concat(B).map(q => T(mV(g.R, q[0], -s.h / 2, q[1])))); } }
    return h;
  }

  /* ---------------- one surface of a solid, anywhere between its place on the solid and lying flat ---------------- */
  const EYE = q => qMat(q);
  function partSvg(s){
    const p = s.p, R = EYE(s.q), T = v => [s.x + v[0] * s.s, s.y - v[1] * s.s], c = FC[s.ci].c, k = s.lit === "hi" ? .62 : s.lit === "dim" ? .2 : .42, fill = s.lit === "off" ? "url(#hatch)" : s.lit === "pink" ? "url(#hatchP)" : null;
    let h;
    if(p.kind === "roll") h = rollSvg(rollLine(2 * PI * p.r * p.fr, 2 * PI * p.fr, s.f, 48), p.h, R, T, { c, k, f:s.f, inn:p.inn, sw:s.sw, fill, noSeam:s.f > .985 && p.fr === 1 });
    else {
      const N = [R[0][2], R[1][2], R[2][2]], O = outline(p), d = O.map(P => "M" + P.map(q => { const z = T(mV(R, q[0], q[1], 0)); return f1(z[0]) + " " + f1(z[1]); }).join("L") + "Z").join("");
      h = `<path d="${d}" fill-rule="evenodd" fill="${fill || mixW(c, k, lerp(1, shade(N), s.fl == null ? 1 : s.fl))}" stroke="${s.lit === "pink" ? COL.unk : COL.ink}" stroke-width="${s.sw || 2.3}" stroke-linejoin="round"${s.lit === "pink" ? ` stroke-dasharray="7 5"` : ""}/>`;
    }
    if(s.hr){ /* seen only through the hole */ const id = "cl" + s.k; h = `<clipPath id="${id}"><ellipse cx="${f1(s.hx)}" cy="${f1(s.hy)}" rx="${f1(s.hr)}" ry="${f1(s.hr * CAM.se)}"/></clipPath><g clip-path="url(#${id})">${h}</g><ellipse cx="${f1(s.hx)}" cy="${f1(s.hy)}" rx="${f1(s.hr)}" ry="${f1(s.hr * CAM.se)}" fill="none" stroke="${COL.ink}" stroke-width="${s.sw || 2.3}"/>`; }
    if(s.cr){ /* coming up out of the hole: hidden below its front edge */ const id = "cu" + s.k, a = s.cr, b = a * CAM.se; h = `<clipPath id="${id}"><path d="M0 0H${f1(G.W)}V${f1(s.cy0)}H${f1(s.cx0 + a)}A${f1(a)} ${f1(b)} 0 0 1 ${f1(s.cx0 - a)} ${f1(s.cy0)}H0Z"/></clipPath><g clip-path="url(#${id})">${h}</g>`; }
    return h;
  }

  /* ---------------- where a solid's surfaces are ---------------- */
  const CI = p => p.kind === "roll" ? (p.inn || p.g === "curved2" ? 2 : 1) : /disc|semi|ring/.test(p.kind) ? 0 : { fb:3, lr:4, tops:6, base:6, flat:3 }[p.g];
  /* the world place of a part's own middle; a curved part is held by the line down its front */
  function homeAt(p){ const D = DIRS[p.home.dir], a = p.home.at; return p.home.dir === "round" ? [a[0] + D[2][0] * p.r, a[1] + D[2][1] * p.r, a[2]] : a; }
  function worldPts(parts, move){
    const out = [];
    parts.forEach(p => { const D = DIRS[p.home.dir], m = move ? move(p) : [0, 0, 0], W = (x, y, z, o) => [0, 1, 2].map(i => o[i] + m[i] + D[0][i] * x + D[1][i] * y + D[2][i] * z);
      if(p.kind === "roll"){ const o = homeAt(p), L = rollLine(2 * PI * p.r * p.fr, 2 * PI * p.fr, 1, 24); L.forEach(q => [-p.h / 2, p.h / 2].forEach(y => out.push(W(q[0], y, q[1], o)))); }
      else outline(p)[0].forEach(q => out.push(W(q[0], q[1], 0, p.home.at))); });
    return out;
  }
  /* fit world points into a box: { s, x, y, P(world) } */
  function fitWorld(pts, box, maxS){
    const Q = pts.map(prj), xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min(box.w / (x1 - x0), box.h / (y1 - y0), maxS || 1e9);
    const X = box.x + box.w / 2 - (x0 + x1) / 2 * s, Y = box.y + box.h / 2 + (y0 + y1) / 2 * s;
    return { s, P:p => { const q = prj(p); return [X + q[0] * s, Y - q[1] * s]; } };
  }
  const homeSp = (p, F, m, o) => { const a = homeAt(p), at = F.P([0, 1, 2].map(i => a[i] + (m ? m[i] : 0))); return Object.assign({ t:"pt", k:p.id, p, q:QH[p.home.dir], x:at[0], y:at[1], s:F.s, f:1, ci:CI(p), lit:"", o:1, z:0 }, o || {}); };
  const flatSp = (p, x, y, s, o) => Object.assign({ t:"pt", k:p.id, p, q:o && o.turn ? [0, 0, 0, 1] : Q0, x, y, s, f:0, ci:CI(p), lit:"", o:1, z:0, fl:0 }, o || {});
  /* the hidden edges of a closed solid */
  function hiddenSp(sp, key, sol, F, move, o){
    const L = (k, a, b) => { const m = move || [0, 0, 0], A = F.P(a.map((x, i) => x + m[i])), B = F.P(b.map((x, i) => x + m[i])); sp.push(lnS(key + k, A, B, "#475569", { sw:1.4, dash:"5 5", o:(o == null ? 1 : o) * .6, z:0 })); };
    if(sol.k === "box"){ const w = sol.w / 2, d = sol.d / 2, H = sol.H, z = sol.z || 0; L("a", [-w, d, z], [w, d, z]); L("b", [-w, d, z], [-w, -d, z]); L("c", [-w, d, z], [-w, d, z + H]); }
    if(sol.k === "cyl"){ const z = sol.z || 0, pts = []; for(let i = 0; i <= 24; i++){ const t = PI * i / 24, a = HX, b = HZ; pts.push([a[0] * sol.r * Math.cos(t) - b[0] * sol.r * Math.sin(t), a[1] * sol.r * Math.cos(t) - b[1] * sol.r * Math.sin(t), z]); } const m = move || [0, 0, 0]; sp.push({ t:"raw", k:key + "e", z:0, o:o == null ? 1 : o, svg:dashP(pts.map(p => F.P(p.map((x, i) => x + m[i])))) }); }
    if(sol.k === "arch"){ const y = sol.d / 2, z = sol.z || 0; L("a", [-sol.r, y, z], [sol.r, y, z]); L("b", [-sol.r, y, z], [-sol.r, -y, z]); }
  }
  /* the solids the eye sees, for the dashed edges */
  function hidOf(s){
    if(s.k === "cyl") return [["h1", s]];
    if(s.k === "half") return s.cup ? [] : [["h1", { k:"arch", r:s.r, d:s.h }]];
    if(s.k === "cb") return [["h1", lowOf(s)]];
    if(s.k === "cc") return [["h1", lowOf(s)]];
    if(s.k === "hb") return [["h1", { k:"box", w:s.w, d:s.d, H:s.H }]];
    if(s.k === "pipe") return [["h1", { k:"cyl", r:s.R, h:s.h }]];
    return [["h1", { k:"box", w:s.w, d:s.d, H:s.h }]];
  }

  /* ---------------- laying surfaces flat, side by side, as big as they will go ---------------- */
  const sizeOf = p => p.kind === "disc" ? [2 * p.r, 2 * p.r] : p.kind === "semi" ? [2 * p.r, p.r] : p.kind === "ring" ? [2 * p.R, 2 * p.R] : p.kind === "roll" ? [2 * PI * p.r * p.fr, p.h] : [p.w, p.h];
  const ORD = { half:["front", "flat", "cur", "back"], pipe:["out", "top", "inn", "bot"], cb:["cur", "top2", "tp", "bot", "fr", "bk", "rt", "lf"], cc:["big", "ring", "bot", "cur", "top2"], hb:["cur", "sf", "sb", "bot", "fr", "bk", "rt", "lf"], bh:["inn", "tp", "bot", "fr", "bk", "rt", "lf"] };
  const ordOf = (s, p) => (ORD[s.k] || []).indexOf(p.id);
  function layFlat(parts, s0, box){
    const u = G.u, at = {}, by = id => parts.find(p => p.id === id);
    if(s0.k === "half"){ /* a real net: the curved surface beside the flat face, and a semicircle at each end of it */
      const r = s0.r, h = s0.h, W = 2 * r + PI * r, H = h + 2 * r, s = Math.min((box.w - u * 3.2) / W, (box.h - u * 2.6) / H), X = box.x + box.w / 2 + u * 1.2, Y = box.y + box.h / 2, x0 = X - W / 2 * s;
      const cx = x0 + r * s; at.flat = { x:cx, y:Y }; at.cur = { x:x0 + (2 * r + PI * r / 2) * s, y:Y }; at.front = { x:cx, y:Y - h / 2 * s }; at.back = { x:cx, y:Y + h / 2 * s, turn:true };
      return { s, at };
    }
    const it = parts.slice().sort((a, b) => ordOf(s0, a) - ordOf(s0, b)).map(p => { const [w, h] = sizeOf(p), rc = /roll|rect|holed/.test(p.kind), small = p.kind === "disc" && s0.k === "cb"; return { id:p.id, w, h, l:rc ? 2.7 : small ? 2.5 : .5, r:p.kind === "ring" || small ? 2.6 : .5, t:p.kind === "holed" ? 1.7 : .35, b:rc || p.kind === "semi" ? 1.5 : p.kind === "ring" || small ? 1.7 : .35 }; });
    const rows = s => { const L = []; let row = null; it.forEach(i => { const w = i.w * s + (i.l + i.r) * u; if(!row || row.w + w > box.w){ if(w > box.w) return L.push(null); row = { it:[], w:0, h:0 }; L.push(row); } row.it.push(i); row.w += w; row.h = Math.max(row.h, i.h * s + (i.t + i.b) * u); }); return L; };
    let lo = .01, hi = 2000; for(let i = 0; i < 40; i++){ const m = (lo + hi) / 2, L = rows(m); if(L.every(Boolean) && L.reduce((t, r) => t + r.h, 0) <= box.h) lo = m; else hi = m; }
    const L = rows(lo), tot = L.reduce((t, r) => t + r.h, 0), gap = Math.min(u * 1.2, (box.h - tot) / (L.length + 1)); let y = box.y + (box.h - tot - gap * (L.length - 1)) / 2;
    L.forEach(r => { let x = box.x + (box.w - r.w) / 2; r.it.forEach(i => { at[i.id] = { x:x + i.l * u + i.w * lo / 2, y:y + (r.h - (i.t + i.b) * u) / 2 + i.t * u }; x += i.w * lo + (i.l + i.r) * u; }); y += r.h + gap; });
    parts.forEach(p => { if(p.kind === "semi") at[p.id].y += p.r * lo / 2; });
    return { s:lo, at };
  }

  /* ---------------- lengths ---------------- */
  const lenOf = p => p.fr === 1 ? EX(0, 2 * p.r) : EX(0, p.r);
  /* a length in terms of π, with its unit */
  const piLen = p => `${HIDE("v:len", exTxt(lenOf(p)))} ${S.R.u}`;
  const both1 = (sp, key, a, b, n, h, o) => sp.push(sideLab(key, a, b, n, h, Object.assign({ c:COL.ink, off:G.u * .42, pri:5 }, o || {})));
  /* a radius (or a diameter) drawn in a circle */
  function radSp(sp, key, C, E, h, c, o){ const u = G.u, v = norm(sub2(E, C)), n = Math.abs(v[0]) > .3 ? [0, -1] : [1, 0]; sp.push(lnS(key + ":l", C, E, c, { sw:2.3, z:2 })); if(!(o && o.dia)) sp.push({ t:"dot", k:key + ":c", x:C[0], y:C[1], r:u * .17, c, o:1, z:3 }); both1(sp, key, C, E, n, h, Object.assign({ c, off:u * .2 }, o || {})); }
  /* a radius whose length is written outside the circle, because the circle is small */
  function outR(sp, key, c, r, h){ const u = G.u, e = t => [c[0] + t * Math.cos(.5), c[1] - t * Math.sin(.5)], x = e(r + u * .35); radSp(sp, key, c, e(r), "", COL.ink); sp.push({ t:"tx", k:key + "t", x:x[0], y:x[1] + u * .2, h, fs:u * .98, a:"start", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:5 }); }
  /* the lengths marked on a closed solid */
  function solidLabs(sp, s, F, v, o){
    o = o || {};
    const u = G.u * (o.small ? .86 : 1), pre = (o.key || "") + "L", m = o.lift || 0, P = F.P, fs = u * .98, rad = v.rad, D = S.q.giv === "d", rt = CAM.ca, rs = -CAM.sa;
    const X = (r, z) => [HX[0] * r, HX[1] * r, z], up = (key, r, z0, z1, h, side) => both1(sp, pre + key, P(X(r, z0)), P(X(r, z1)), [side || 1, 0], h, { fs, off:u * .45 });
    /* on a circle at height z: the radius to the right, or the diameter right across */
    const rr = (key, r, z, txt, c, left) => { if(D && !rad && key === "r"){ radSp(sp, pre + key, P(X(-r, z)), P(X(r, z)), wU(2 * r), COL.ink, { dia:true, fs }); return; } radSp(sp, pre + key, P(X(0, z)), P(X(left ? -r : r, z)), txt, c || (D && key === "r" ? COL.unk : COL.ink), { fs }); };
    const box = (w, d, H, z) => { const A = P([-w / 2, -d / 2, z]), B = P([w / 2, -d / 2, z]), C = P([w / 2, d / 2, z]), Ct = P([w / 2, d / 2, z + H]); both1(sp, pre + "w", A, B, [-.25, 1], wU(w), { fs }); both1(sp, pre + "d", B, C, [.6, .8], wU(d), { fs }); both1(sp, pre + "H", C, Ct, [1, 0], wU(H), { fs }); };
    const R1 = () => wU(HIDE("v:r", s.r));
    if(s.k === "cyl"){ rr("r", s.r, s.h, R1()); up("h", s.r, 0, s.h, wU(s.h)); }
    if(s.k === "half"){ const y = -s.h / 2, z = s.cup ? s.r : 0; if(D && !rad) radSp(sp, pre + "r", P([-s.r, y, z]), P([s.r, y, z]), wU(2 * s.r), COL.ink, { dia:true, fs }); else radSp(sp, pre + "r", P([0, y, z]), P([s.r, y, z]), R1(), D ? COL.unk : COL.ink, { fs }); both1(sp, pre + "h", P([s.r, y, z]), P([s.r, -y, z]), s.cup ? [.6, -.8] : [.6, .8], wU(s.h), { fs }); }
    if(s.k === "cb"){ box(s.w, s.d, s.H, 0); rr("r", s.r, s.H + s.h + m, R1()); up("h", s.r, s.H + m, s.H + s.h + m, wU(s.h)); }
    if(s.k === "cc"){ rr("r", s.r, s.H + s.h + m, R1()); up("h", s.r, s.H + m, s.H + s.h + m, wU(s.h)); up("H", s.R, 0, s.H, wU(s.H)); radSp(sp, pre + "R", P([0, 0, s.H]), P([-HX[0] * s.R, -HX[1] * s.R, s.H]), wU(s.R), COL.ink, { fs, t:.82 }); }
    if(s.k === "hb") box(s.w, s.d, s.H, 0);
    if(s.k === "pipe"){ rr("R", s.R, s.h, wU(s.R)); rr("r", s.r, s.h, wU(s.r), COL.cD, true); up("h", s.R, 0, s.h, wU(s.h)); }
    if(s.k === "bh"){ box(s.w, s.d, s.h, 0); rr("r", s.r, s.h, wU(s.r), COL.cD); }
  }
  /* the lengths marked on surfaces lying flat */
  function flatLabs(sp, parts, lay, v){
    const u = G.u, seen = {}, hf = S.R.s.k === "half";
    parts.slice().sort((a, b) => ordOf(S.R.s, a) - ordOf(S.R.s, b)).forEach(p => {
      if(seen[p.g]) return; seen[p.g] = 1;
      const a = lay.at[p.id], s = lay.s, [w, h] = sizeOf(p), key = "F" + p.id, c = [a.x, a.y];
      if(/roll|rect|holed/.test(p.kind)){
        const L = a.x - w * s / 2, Rt = a.x + w * s / 2, T = a.y - h * s / 2, B = a.y + h * s / 2;
        const wt = p.kind === "roll" ? piLen(p) : wU(p.w), wc = p.kind === "roll" ? COL.unk : COL.ink;
        if(hf && p.id === "flat"){ both1(sp, key + "h", [L, B], [L, T], [-1, 0], wU(p.h)); both1(sp, key + "w", [L, B], [Rt, B], [0, -1], wt, { off:u * .25, noAlt:true }); return; }
        if(!(hf && p.id === "cur")) both1(sp, key + "h", [L, B], [L, T], [-1, 0], wU(p.h)); both1(sp, key + "w", [L, B], [Rt, B], [0, 1], wt, { c:wc });
      } else if(p.kind === "ring"){ const e = (r, t) => [c[0] + r * s * Math.cos(t), c[1] - r * s * Math.sin(t)]; outR(sp, key + "R", c, p.R * s, wU(p.R)); if(p.r * s > u * 1.5) radSp(sp, key + "r", c, e(p.r, PI + .5), wU(p.r), COL.cD); }
      else if(p.kind === "disc" && txW(wU(p.r), u * .98, "mt") > p.r * s * .92) outR(sp, key + "o", c, p.r * s, wU(HIDE("v:r", p.r)));
      else if(p.kind === "semi" && !hf){ radSp(sp, key, c, [c[0] + p.r * s, c[1]], "", COL.ink); sp.push({ t:"tx", k:key + "Rt", x:c[0] + p.r * s / 2, y:c[1] + u * 1.12, h:wU(HIDE("v:r", p.r)), fs:u * .98, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:5 }); }
      else if(p.kind === "semi") outR(sp, key + "o", c, p.r * s, wU(HIDE("v:r", p.r)));
      else radSp(sp, key, c, [c[0] + p.r * s, c[1]], wU(HIDE("v:r", p.r)), COL.ink);
    });
  }
  /* names and areas on surfaces lying flat */
  function flatText(sp, parts, lay, v){
    const u = G.u;
    parts.forEach(p => {
      const a = lay.at[p.id], s = lay.s, [w, h] = sizeOf(p), off = v.off && v.off.includes(p.id), known = v.known.includes(p.id) && !off, val = known ? HIDE("v:g", exTxt(p.a)) + " " + S.R.u + "²" : "", nm = v.names && !known ? (p.kind === "semi" && S.R.s.k === "hb" ? "semicircle" : p.nm) : "", t = val || nm; if(!t) return;
      const col = off ? COL.muted : FC[CI(p)].d, cls = val ? "mt" : "ui"; let c = [a.x, a.y], room = [w * s * .9, h * s * .8];
      if(p.id === "flat" && S.R.s.k === "half"){ c[1] -= u * .55; room[1] = Math.max(u, h * s * .8 - u * 1.1); }
      if(p.kind === "disc"){ c = [a.x, a.y + p.r * s * .42]; room = [p.r * s * 1.6, p.r * s * .8]; if(S.R.s.k === "cb" && p.r * s < u * 3.4){ c = [a.x, a.y + p.r * s + u * .85]; room = [p.r * s * 2 + u * 3.4, u * 1.5]; } }
      if(p.kind === "semi"){ c = [a.x, a.y + p.r * s * .5 * (a.turn ? 1 : -1)]; room = [p.r * s * 1.4, p.r * s * .55]; }
      if(p.kind === "ring"){ c = [a.x, a.y + p.R * s + u * .9]; room = [p.R * s * 2 + u * 1.5, u * 1.6]; const wd = (p.R - p.r) * s; if(wd > u * 2){ c = [a.x, a.y + (p.R + p.r) / 2 * s]; room = [p.R * s * 1.1, wd * .9]; } }
      if(p.kind === "holed"){ c = [a.x, a.y - h / 2 * s - u * .85]; room = [w * s + u * 2.4, u * 1.5]; }
      const w1 = txW(t, 1, cls), fs = clamp(Math.min(room[0] / w1, room[1] * .62), u * .5, val ? u * 1.3 : u * .95); if(fs * w1 > room[0] * 1.35) return;
      sp.push({ t:"tx", k:(val ? "A" : "N") + p.id, x:c[0], y:c[1] + fs * .34, h:t, fs, a:"middle", cls, c:col, o:1, z:3, halo:true, pri:3.2, alts:altY(c, fs, Math.max(room[1], u * 1.5)) });
    });
  }
  const altY = (c, fs, H) => { const r = Math.max(0, H / 2 - fs * .55); return [.45, .9, -.45, -.9].map(k => ({ y:c[1] + fs * .34 - k * r })).concat([.6, -.6].map(k => ({ y:c[1] + fs * .28 - k * r, fs:fs * .78 }))); };

  /* ---------------- where the picture goes ---------------- */
  function foldAt(k){ const st = ST[k]; return st.fold && S.fvs[st.id] != null ? S.fvs[st.id] : st.v.f; }
  function boxAt(k){
    const v = ST[k].v, r = resFor(k), u = G.u, lab = v.labs === "none" ? 1.1 : 2.3, l = u * (v.labs === "flat" || v.labs === "live" ? 1 : lab + .4), rr = u * (v.labs === "flat" || v.labs === "live" ? 1 : lab + 1) + r.right, t = u * (v.labs === "solid" || v.labs === "none" ? 1.3 : .9) + r.top, b = u * (v.labs === "solid" ? 1.6 : .9) + r.bot;
    let x = l, w = G.W - l - rr; if(v.inset && G.wide){ x += G.iw; w -= G.iw; }
    const top = v.inset && !G.wide ? G.ih * .85 : 0;
    return { x, y:t + top, w:Math.max(60, w), h:Math.max(60, G.H - t - b - top) };
  }
  const inBox = k => { const u = G.u, r = resFor(k); return G.wide ? { x:u * 1.6, y:r.top + u * 1.8, w:G.iw - u * 4.4, h:Math.min(G.H * .44, G.iw * 1.05) } : { x:u * 3, y:r.top + u * 1.2, w:G.W * .5, h:G.ih - u * 2.4 }; };
  /* which surfaces of a can are drawn, hatched or left out */
  const canState = (k, id) => { const v = ST[k].v, R = S.R, q = S.q; if(q.tab === 1) return v.labs === "solid" ? "ghost" : "no"; const off = v.off ? v.off.includes(id) : ST[k].id === "whichq" ? S.off.includes(id) : false; if(q.tab === 2) return R.off.includes(id) ? "no" : ""; return off ? "off" : ""; };

  /* ---------------- the scene for step k ---------------- */
  function sceneAt(k){
    const q = S.q; if(!q || !ST[k] || k === 0) return [];
    const st = ST[k], v = st.v, R = S.R, sp = [], box = boxAt(k), live = k === S.step; G.lv = null; G.hit = [];
    if(v.st === "sides") return declutter(sceneSides(sp, box));
    if(v.st === "live") return declutter(q.tab === 3 ? sceneSlide(sp, box) : sceneHole(sp, box));
    if(R.can) sceneCan(sp, k, box, live); else scenePart(sp, k, box, live);
    /* the surface chosen with ↑ and ↓ */
    if(live && st.id === "whichq" && S.cur != null){ const h = G.hit.find(x => x.id === R.parts[S.cur].id); if(h) sp.push({ t:"pg", k:"curR", pts:h.P, fill:"none", c:COL.unk, sw:4.5, o:1, z:2 }); }
    return declutter(sp);
  }
  function canPose(k, box, dims){
    const v = ST[k].v, q = S.q, f = foldAt(k), s = dims || R0().s, top = canState(k, "top"), bot = canState(k, "bot");
    const p = { n:0, r:s.r, h:s.h, f, top, bot }, u = G.u, two = dims && dims.mx ? [[dims.mx.r, dims.mx.h / 2], [dims.mx.r / 2, dims.mx.h], [s.r, s.h]] : null;
    const lab = f < .05 && (v.labs === "flat" || v.labs === "live") ? { x:box.x + u * 2.3, y:box.y, w:box.w - u * 2.6, h:box.h - (top === "no" && bot === "no" ? u * 1.4 : 0) } : box;
    if(two){ const F = fitCan(p, lab), m = Math.min(...two.map(([r, h]) => fitCan(Object.assign({}, p, { r, h }), lab).s)), cx = lab.x + lab.w / 2, cy = lab.y + lab.h / 2; return Object.assign(p, { s:m, x:cx + (F.x - cx) * m / F.s, y:cy + (F.y - cy) * m / F.s }); }
    return Object.assign(p, fitCan(p, lab));
  }
  const R0 = () => S.R;
  function sceneCan(sp, k, box, live){
    const st = ST[k], v = st.v, q = S.q, R = S.R, u = G.u, L = v.labs === "live" ? liveInit() : null, s = L ? { r:L.r, h:L.h, mx:L.mx } : R.s, p = canPose(k, box, L ? s : null), f = p.f;
    if(v.sec){ sceneSec(sp, k, v, box); if(v.inset) insetSp(sp, k, v); return; }
    sp.push(Object.assign({ t:"can", k:"can", z:0, o:1, pink:v.pink === "edge", hi:v.hi, cur:(v.off && v.off.includes("cur")) || (st.id === "whichq" && S.off.includes("cur")) ? "off" : "" }, p));
    const g = canGeo(p), T = z => [p.x + z[0] * p.s, p.y - z[1] * p.s], W = 2 * PI * s.r;
    if(f > .97 && v.labs === "solid"){
      const a = z => T(mV(g.R, z[0], z[1], z[2])), D = q.giv === "d" && !v.rad, on = q.tab === 1 || canState(k, "top") === "no" ? "rim" : "";
      if(D) radSp(sp, "Lr", a([-s.r, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(2 * s.r), COL.ink, { dia:true }); else radSp(sp, "Lr", a([0, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(HIDE("v:r", s.r)), q.giv === "d" ? COL.unk : COL.ink);
      both1(sp, "Lh", a([s.r, -s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), [1, 0], wU(s.h));
    }
    if(f < .03 && (v.labs === "flat" || v.labs === "live")){
      const lo = T([-W / 2, -s.h / 2]), ro = T([W / 2, -s.h / 2]), lt = T([-W / 2, s.h / 2]), rt = T([W / 2, s.h / 2]), botOn = p.bot !== "no", Lw = v.len === "?" ? "?" : `${HIDE("v:len", exTxt(EX(0, 2 * s.r)))} ${R.u}`;
      both1(sp, "Fh", lo, lt, [-1, 0], wU(s.h));
      if(p.bot === "no" || (p.top === "no")) both1(sp, "Fw", p.bot === "no" ? lo : lt, p.bot === "no" ? ro : rt, [0, p.bot === "no" ? 1 : -1], Lw, { c:COL.unk });
      else both1(sp, "Fw", [lerp(lo[0], ro[0], .5 + s.r / W), lo[1]], ro, [0, 1], Lw, { c:COL.unk });
      const known = id => v.known.includes(id), lab = (id, c, h, big, col) => { const fs = clamp(big, u * .6, u * 1.4); sp.push({ t:"tx", k:"A" + id, x:c[0], y:c[1] + fs * .34, h, fs, a:"middle", cls:v.names && !known(id) ? "ui" : "mt", c:col, o:1, z:3, halo:true, pri:3.2 }); }, A = e => HIDE("v:g", exTxt(e)) + " " + R.u + "²", off = id => v.off && v.off.includes(id);
      const txt = (id, e, nm) => known(id) && !off(id) ? A(e) : v.names ? nm : "";
      const t1 = v.labs === "live" ? A(EX(0, 2 * s.r * s.h)) : txt("cur", EX(0, 2 * s.r * s.h), "curved surface"); if(t1) lab("cur", T([0, 0]), t1, Math.min(W * p.s * .6 / txW(t1, 1, "mt"), s.h * p.s * .4), off("cur") ? COL.muted : FC[1].d);
      [["top", 1], ["bot", -1]].forEach(([id, sg]) => { if(p[id] === "no") return; const C = T([0, sg * (s.h / 2 + s.r)]), t = v.labs === "live" ? A(EX(0, s.r * s.r)) : txt(id, EX(0, s.r * s.r), id === "bot" ? "bottom" : "top");
        if(sg > 0 || p.top === "no") radSp(sp, "F" + id, C, [C[0] + s.r * p.s, C[1]], wU(HIDE("v:r", s.r)), COL.ink);
        if(t) lab(id, [C[0], C[1] + s.r * p.s * .45], t, Math.min(s.r * p.s * 1.5 / txW(t, 1, "mt"), s.r * p.s * .4), off(id) ? COL.muted : FC[0].d); });
      if(live){ const hs = (id, P) => G.hit.push({ id, P }); hs("cur", [lo, ro, rt, lt]); ["top", "bot"].forEach((id, i) => { if(p[id] !== "no") hs(id, cirPts(s.r, 24).map(z => T([z[0], z[1] + (i ? -1 : 1) * (s.h / 2 + s.r)]))); }); }
    }
    if(v.inset) insetSp(sp, k, v);
  }
  /* the solid, small, beside its flat surfaces */
  function insetSp(sp, k, v){
    const R = S.R, s = R.s, b = inBox(k), keep = G.u; G.u *= .9;
    if(R.can){ const p = Object.assign({ n:0, r:s.r, h:s.h, f:1, top:S.q.tab === 1 ? "ghost" : canState(k, "top"), bot:S.q.tab === 1 ? "ghost" : canState(k, "bot") }), q = Object.assign(p, fitCan(p, b)), g = canGeo(q), a = z => { const w = mV(g.R, z[0], z[1], z[2]); return [q.x + w[0] * q.s, q.y - w[1] * q.s]; };
      sp.push(Object.assign({ t:"can", k:"ican", z:0, o:1, sw:1.8, pink:v.pink === "edge", hi:v.hi, cur:v.off && v.off.includes("cur") ? "off" : "" }, q));
      if(S.q.giv === "d" && !v.rad) radSp(sp, "iLr", a([-s.r, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(2 * s.r), COL.ink, { dia:true }); else radSp(sp, "iLr", a([0, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(HIDE("v:r", s.r)), COL.ink); both1(sp, "iLh", a([s.r, -s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), [1, 0], wU(s.h)); }
    else { const P = R.parts, F = fitWorld(worldPts(P), b); closedSp(sp, P, F, null, { pre:"i", sw:1.8, v }); solidLabs(sp, s, F, Object.assign({}, v, { rad:v.rad }), { small:true, key:"i" }); }
    G.u = keep;
  }
  /* the piece of the lower solid that the upper one stands on: covered when they are joined, there when they come apart */
  const touchP = (id, s) => S.R.touch.shape === "circle" ? circ(id, "hidden", "h", s.r, H_("up", 0, 0, s.H)) : rect(id, "hidden", "h", s.w, s.d, H_("up", 0, 0, s.H));
  function baseSp(sp, F, lit){ const x = homeSp(touchP("t0", S.R.s), F, null, { lit:lit || "", ci:CI(S.R.parts.find(p => p.id === "bot")) }); x.k = "t0"; x.from = { o:1 }; sp.push(x); }
  /* a solid with every surface in its place */
  function closedSp(sp, P, F, move, o){
    o = o || {}; const v = o.v || {}, pre = o.pre || "", s = S.R.s, hole = SOLID[s.k].hole, lit = p => v.off && v.off.includes(p.id) ? "off" : v.hi && Array.isArray(v.hi) ? v.hi.includes(p.id) ? "hi" : "dim" : "";
    const up = SOLID[s.k].upId || [], hid = () => { if(!o.noHid) hidOf(s).forEach(([k, h]) => hiddenSp(sp, pre + k, h, F)); }; let done = false;
    P.forEach(p => { if(up.includes(p.id) && !done){ done = true; if(!o.pre) baseSp(sp, F); hid(); } const x = homeSp(p, F, move ? move(p) : null, { lit:lit(p), sw:o.sw }); x.k = pre + p.id; if(hole && p.id === "inn"){ const c = F.P([0, 0, s.h]); Object.assign(x, { k:pre + "innH", hx:c[0], hy:c[1], hr:s.r * F.s }); x.late = 1; } sp.push(x); });
    /* the wall of a hole is seen through it, so it goes on last */
    if(hole){ const i = sp.findIndex(x => x.k === pre + "innH"), x = sp.splice(i, 1)[0]; sp.push(x); }
    if(!done) hid();
  }
  function scenePart(sp, k, box, live){
    const st = ST[k], v = st.v, R = S.R, s = R.s, P = R.parts, u = G.u, D = R.D;
    if(v.st === "flat"){
      const L = v.labs === "live" ? liveInit() : null, s1 = L ? Object.assign({}, s, { r:L.r, h:L.h }) : s, P1 = L ? partsOf(s1) : P, lay = layFlat(L ? partsOf(Object.assign({}, s, L.mx)) : P, L ? Object.assign({}, s, L.mx) : s, box), off = st.id === "whichq" ? S.off : v.off || [];
      if(L){ const c = lay.at.flat, sc = lay.s, x0 = c.x - L.mx.r * sc; lay.at = { flat:{ x:x0 + s1.r * sc, y:c.y }, cur:{ x:x0 + (2 * s1.r + PI * s1.r / 2) * sc, y:c.y }, front:{ x:x0 + s1.r * sc, y:c.y - s1.h / 2 * sc }, back:{ x:x0 + s1.r * sc, y:c.y + s1.h / 2 * sc, turn:true } }; }
      const v1 = L ? Object.assign({}, v, { known:P1.map(p => p.id) }) : v;
      P1.forEach(p => { const a = lay.at[p.id], x = flatSp(p, a.x, a.y, lay.s, { turn:a.turn, lit:off.includes(p.id) ? "off" : v.hi ? v.hi.includes(p.id) ? "hi" : "dim" : "" });
        if(p.id === "inn"){ /* the inside wall comes up out of the hole */ const F = G.HF; if(F){ const a0 = homeAt(p), c = F.P(a0); x.from = { x:c[0], y:c[1], s:F.s, f:1, q:QH.round, o:0 }; } }
        sp.push(x); });
      flatLabs(sp, P1, lay, v); flatText(sp, P1, lay, v1);
      if(live) P1.forEach(p => { const a = lay.at[p.id]; G.hit.push({ id:p.id, P:outline(p)[0].map(z => [a.x + z[0] * lay.s * (a.turn ? -1 : 1), a.y - z[1] * lay.s * (a.turn ? -1 : 1)]) }); });
      if(v.inset) insetSp(sp, k, v);
      return;
    }
    const upId = D.upId || [], isUp = p => upId.includes(p.id);
    if(v.st === "home"){ const F = fitWorld(worldPts(P), box); G.HF = F; closedSp(sp, P, F, null, { v }); if(v.labs === "solid") solidLabs(sp, s, F, v); return; }
    if(v.st === "apart" || v.st === "drop"){
      const ext = D.ext(s), g = ext[2] * .34, m = p => isUp(p) ? [0, 0, g] : [0, 0, 0], top = P.find(p => p.id === "top2");
      if(v.st === "drop"){ /* the top of the cylinder drops into the gap; its curved surface unrolls beside it */
        const lowB = { x:box.x, y:box.y, w:box.w * .47, h:box.h - u * 1.6 }, F = fitWorld(worldPts(P.filter(p => !isUp(p))), lowB), cur = P.find(p => p.id === "cur"), W = 2 * PI * cur.r, sc = Math.min(F.s, (box.w * .47 - u * 3.8) / W, (box.h - u * 3) / cur.h), X = box.x + box.w * .5 + u * 3.4 + (box.w * .5 - u * 3.6) / 2, Y = box.y + box.h / 2;
        P.filter(p => !isUp(p)).forEach(p => sp.push(homeSp(p, F, null, { lit:"" }))); sp.push(homeSp(top, F, [0, 0, -s.h], {})); hidOf(s).forEach(([k1, h]) => hiddenSp(sp, k1, h, F));
        sp.push(flatSp(cur, X, Y, sc, {})); const w2 = W * sc / 2, h2 = cur.h * sc / 2; both1(sp, "Fw", [X - w2, Y + h2], [X + w2, Y + h2], [0, 1], piLen(cur), { c:COL.unk }); both1(sp, "Fh", [X - w2, Y + h2], [X - w2, Y - h2], [-1, 0], wU(cur.h));
        const t = exTxt(cur.a) + " " + R.u + "²", fs = clamp(Math.min(w2 * 1.4 / txW(t, 1, "mt"), h2 * .7), u * .6, u * 1.4); sp.push({ t:"tx", k:"Acur", x:X, y:Y + fs * .34, h:HIDE("v:g", t), fs, a:"middle", cls:"mt", c:FC[CI(cur)].d, o:1, z:3, halo:true, pri:3 });
        const lz = worldPts(P.filter(p => !isUp(p))).map(z => F.P(z)), lp = [F.P([0, 0, 0])[0]], ly = Math.max(...lz.map(z => z[1])) + u * 1.5, lt = exTxt(R.lowA) + " " + R.u + "²"; sp.push({ t:"tx", k:"Alow", x:lp[0], y:Math.min(G.H - u * .5, ly), h:HIDE("v:g", lt), fs:u * 1.2, a:"middle", cls:"mt", c:COL.line, o:1, z:3, halo:true, pri:4 });
        sp.push({ t:"tx", k:"plus", x:box.x + box.w * .5, y:Y + u * .6, h:"+", fs:u * 1.9, a:"middle", cls:"mt", c:COL.ink, o:1, z:3 }); return;
      }
      const F = fitWorld(worldPts(P, m), box), hw = v.hi, L = id => !hw ? "" : hw === "touch" ? "dim" : (hw === "low") === !upId.includes(id) ? "hi" : "dim", tR = R.touch;
      P.filter(p => !isUp(p)).forEach(p => sp.push(homeSp(p, F, null, { lit:L(p.id) }))); baseSp(sp, F); hidOf(s).forEach(([k1, h]) => hiddenSp(sp, k1, h, F));
      /* the two hidden pieces: one on top of the lower solid, one under the upper one */
      const mk = id => touchP(id, s);
      [["t1", .0], ["t2", g * .62]].forEach(([id, z]) => { const p = mk(id), x = homeSp(p, F, [0, 0, z], { lit:"pink", ci:0 }); x.k = id; x.from = { y:F.P([0, 0, s.H])[1], o:0 }; sp.push(x); });
      P.filter(isUp).forEach(p => sp.push(homeSp(p, F, m(p), { lit:L(p.id) })));
      if(s.k === "hb") hiddenSp(sp, "h2", { k:"arch", r:s.w / 2, d:s.d, z:s.H }, F, [0, 0, g]); else hiddenSp(sp, "h2", { k:"cyl", r:s.r, z:s.H }, F, [0, 0, g]);
      if(v.labs === "solid") solidLabs(sp, s, F, v, { lift:g });
      if(hw){ const t = hw === "low" ? R.lowA : hw === "up" ? R.upA : tR.a, h = HIDE("v:g", exTxt(t)) + " " + R.u + "²" + (hw === "touch" ? " each" : ""), Z = (hw === "touch" ? worldPts([mk("a"), mk("b")], p => [0, 0, p.id === "a" ? 0 : g * .62]) : worldPts(P.filter(p => isUp(p) === (hw === "up")), m)).map(z => F.P(z)), at = [Math.min(...(hw === "touch" ? worldPts(P, m).map(z => F.P(z)) : Z).map(z => z[0])) + u * .2, (Math.min(...Z.map(z => z[1])) + Math.max(...Z.map(z => z[1]))) / 2];
        sp.push({ t:"tx", k:"areaT", x:at[0] - u * .8, y:at[1] + u * .4, h, fs:u * 1.25, a:"end", cls:"mt", c:hw === "touch" ? COL.unk : COL.line, o:1, z:3, halo:true, pri:6 }); }
      return;
    }
    /* a hole: the solid before it, and the middle coming out */
    if(v.st === "whole" || v.st === "drill") drillSp(sp, k, box, v.st === "drill" ? .82 : 0);
  }
  function drillSp(sp, k, box, up){
    const R = S.R, s = R.s, P = R.parts, h = s.h, u = G.u, F = fitWorld(worldPts(P).concat(up ? worldPts([circ("x", "", "", s.r, H_("up", 0, 0, h * (1 + up)))]) : []), box), c = F.P([0, 0, h]); G.HF = F;
    closedSp(sp, P, F, null, {});
    const cur = curve("coreC", "", "c", s.r, h, 1, H_("round", 0, 0, h / 2)), top = circ("coreT", "", "c", s.r, H_("up", 0, 0, h)), z = [0, 0, h * up], cl = { cx0:c[0], cy0:c[1], cr:s.r * F.s * 1.001 };
    [cur, top].forEach(p => { const x = homeSp(p, F, z, Object.assign({ ci:up || s.k === "bh" ? 6 : 0 }, p.kind === "disc" && !up ? {} : cl)); x.k = p.id; sp.push(x); });
    if(up){ const a = F.P([HX[0] * s.r, HX[1] * s.r, h * (1 + up * .55)]); sp.push({ t:"tx", k:"lost", x:a[0] + u * .9, y:a[1], h:"taken out", fs:u * .95, a:"start", cls:"ui", c:COL.muted, o:1, z:3, halo:true, pri:5 }); }
  }

  /* ---------------- the circles cut into slices ---------------- */
  const NS = 24;
  function sceneSec(sp, k, v, box){
    const R = S.R, s = R.s, u = G.u, W = 2 * PI * s.r, two = v.sec === 2, H = two ? s.h + s.r : s.h + 2 * s.r, b = { x:box.x + u * 2.5, y:box.y + u * .6, w:box.w - u * 4, h:box.h - u * 2.2 }, sc = Math.min(b.w / W, b.h / H), X = b.x + b.w / 2, Y0 = b.y + (b.h - H * sc) / 2, T = Y0 + s.r * sc, B = T + s.h * sc, a = W / NS * sc;
    sp.push({ t:"pt", k:"secR", p:rect("secR", "", "", W, s.h, null), q:Q0, x:X, y:(T + B) / 2, s:sc, f:0, ci:1, lit:"", o:1, z:0, fl:0 });
    /* before they are cut, the slices are in their circles on the net */
    const p0 = canPose(k - 1, boxAt(k - 1)), d = 360 / NS, st0 = j => two ? null : { x:p0.x, y:p0.y - (s.h / 2 + s.r) * p0.s, rot:90 - j * d, r:s.r * p0.s, o:1 }, sb0 = j => two ? null : { x:p0.x, y:p0.y + (s.h / 2 + s.r) * p0.s, rot:-90 + j * d, r:s.r * p0.s, o:1 };
    if(!two) sp[sp.length - 1].from = { x:p0.x, y:p0.y, s:p0.s, o:1 };
    for(let i = 0; i < NS; i++){
      const j = i - NS / 2 + .5, x = X + j * a - (two ? a / 4 : 0);
      sp.push({ t:"sec", k:"st" + i, x, y:T - s.r * sc, rot:90, r:s.r * sc, w:d, c:FC[0].c, m:i % 2 ? .5 : .34, o:1, z:1, from:st0(j) });
      sp.push(two ? { t:"sec", k:"sb" + i, x:x + a / 2, y:T, rot:-90, r:s.r * sc, w:360 / NS, c:FC[4].c, m:i % 2 ? .6 : .42, o:1, z:1 } : { t:"sec", k:"sb" + i, x, y:B + s.r * sc, rot:-90, r:s.r * sc, w:360 / NS, c:FC[4].c, m:i % 2 ? .6 : .42, o:1, z:1, from:sb0(j) });
    }
    const L = X - W / 2 * sc, Rt = X + W / 2 * sc;
    if(two){ sp.push(pgS("secO", [[L, T - s.r * sc], [Rt, T - s.r * sc], [Rt, B], [L, B]], { c:COL.ans, sw:3.6, z:2 })); both1(sp, "Sh", [L, B], [L, T], [-1, 0], wU(s.h)); both1(sp, "Sr", [L, T], [L, T - s.r * sc], [-1, 0], wU(s.r)); both1(sp, "Sw", [L, B], [Rt, B], [0, 1], `${exTxt(EX(0, 2 * s.r))} ${R.u}`, { c:COL.unk }); }
    else { both1(sp, "Sh", [L, B], [L, T], [-1, 0], wU(s.h)); both1(sp, "Sr", [L, T], [L, T - s.r * sc], [-1, 0], wU(s.r)); const y = (T + B) / 2, t = `${exTxt(EX(0, 2 * s.r))} ${R.u}`; sp.push({ t:"tx", k:"Sw", x:X, y:y + u * .4, h:t, fs:u * 1.15, a:"middle", cls:"mt", c:COL.unk, o:1, z:3, halo:true, pri:5 }); }
  }

  /* ---------------- live: more and more sides ---------------- */
  const NSIDE = [3, 4, 5, 6, 8, 10, 12, 16, 20, 0];
  function sceneSides(sp, box){
    const L = liveInit(), n = NSIDE[L.i], s = S.R.s, u = G.u, W = 2 * PI * s.r, wide = G.wide, a = wide ? { x:box.x + u, y:box.y + u * .8, w:box.w * .3, h:box.h - u * 1.6 } : { x:box.x + u, y:box.y, w:box.w - 2 * u, h:box.h * .52 }, b = wide ? { x:box.x + box.w * .36 + u * 2, y:box.y + u, w:box.w * .64 - u * 3, h:box.h - u * 4 } : { x:box.x + u * 2.4, y:box.y + box.h * .58, w:box.w - u * 3.4, h:box.h * .42 - u * 2.4 };
    const p = { n, r:s.r, h:s.h, f:1, top:"", bot:"" }, F = fitCan(Object.assign({}, p, { n:0 }), a); sp.push(Object.assign({ t:"can", k:"can", z:0, o:1 }, p, F));
    const sc = Math.min(b.w / W, b.h / s.h), X = b.x + b.w / 2, Y = b.y + b.h / 2, x0 = X - W / 2 * sc, side = n ? 2 * s.r * Math.sin(PI / n) : 0, len = n ? n * side : W;
    sp.push(pgS("goal", [[x0, Y - s.h / 2 * sc], [x0 + W * sc, Y - s.h / 2 * sc], [x0 + W * sc, Y + s.h / 2 * sc], [x0, Y + s.h / 2 * sc]], { c:COL.unk, sw:2, dash:"7 5", z:0 }));
    sp.push(pgS("stp", [[x0, Y - s.h / 2 * sc], [x0 + len * sc, Y - s.h / 2 * sc], [x0 + len * sc, Y + s.h / 2 * sc], [x0, Y + s.h / 2 * sc]], { fill:mixW(FC[1].c, .42, 1), c:COL.ink, sw:2.3, z:1 }));
    if(n) for(let i = 1; i < n; i++) sp.push(lnS("sd" + i, [x0 + i * side * sc, Y - s.h / 2 * sc], [x0 + i * side * sc, Y + s.h / 2 * sc], COL.ink, { sw:1.5, dash:"6 5", z:1 }));
    const y = Y + s.h / 2 * sc + u * 1.1; sp.push({ t:"dim", k:"dm", x1:x0, y1:y, x2:x0 + len * sc, y2:y, nx:0, ny:1, h:n ? `${sideTxt(side * n)} ${S.R.u}` : `2πr = ${exTxt(EX(0, 2 * s.r))} ${S.R.u}`, fs:u, c:n ? COL.ink : COL.unk, o:1, z:3 });
    both1(sp, "Fh", [x0, Y + s.h / 2 * sc], [x0, Y - s.h / 2 * sc], [-1, 0], wU(s.h));
    return sp;
  }
  const sideTxt = x => (isInt(rx(x) * 100) ? "" : "≈ ") + (isInt(rx(x) * 100) ? vs(rx(x)) : fx(x, 2));

  /* ---------------- live: moving the upper solid ---------------- */
  function sceneSlide(sp, box){
    const L = liveInit(), s = S.R.s, u = G.u, hb = s.k === "hb", s1 = Object.assign({}, s, hb ? {} : { h:L.h }), low = lowOf(s), lowP = partsOf(low), upP = SOLID[s.k].parts(s1).filter(p => SOLID[s.k].upId.includes(p.id));
    const mv = hb ? [0, -L.x, 0] : [L.x, L.y, 0], all = worldPts(lowP).concat(hb ? worldPts(upP, () => [0, -s.d * .9, 0]).concat(worldPts(upP)) : worldPts(SOLID[s.k].parts(Object.assign({}, s, { h:L.mh })))), F = fitWorld(all, box);
    lowP.forEach(p => { const x = homeSp(p, F, null, { ci:s.k === "cc" && p.kind === "roll" ? 1 : CI(p) }); x.k = "lo" + p.id; sp.push(x); });
    hiddenSp(sp, "h1", low.k === "cyl" ? low : { k:"box", w:s.w, d:s.d, H:s.H }, F);
    const t = hb ? rect("t1", "", "h", s.w, Math.max(.001, s.d - L.x), H_("up", 0, -L.x / 2, s.H)) : circ("t1", "", "h", s.r, H_("up", L.x, L.y, s.H)); if(!hb || L.x < s.d){ const x = homeSp(t, F, null, { lit:"pink", ci:0 }); x.k = "t1"; sp.push(x); }
    upP.forEach(p => { const x = homeSp(p, F, mv, {}); sp.push(x); });
    G.lv = { F, hb };
    if(!hb){ const c = F.P([L.x, L.y, s.H + L.h]); sp.push({ t:"hdl", k:"h", x:c[0], y:c[1], r:u * .42, c:COL.unk, o:1, z:4 }); }
    return sp;
  }
  /* ---------------- live: a different hole ---------------- */
  function sceneHole(sp, box){
    const L = liveInit(), s = S.R.s, u = G.u, s1 = Object.assign({}, s, { r:L.r, h:L.h }), P = partsOf(s1), F = fitWorld(worldPts(partsOf(Object.assign({}, s, { h:L.mh }))), box), z = [0, 0, 0], keep = S.R.s; S.R.s = s1;
    closedSp(sp, P, F, null, {}); solidLabs(sp, s1, F, { rad:true }); S.R.s = keep; return sp;
  }

  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(W, H){
    const keep = Object.assign({}, G), R = S.R, s = R.s, sp = [], v = { rad:S.q.giv !== "d", known:[] }; W = W || 440; H = H || 235; Object.assign(G, { W, H, u:16.5, wide:true });
    const box = { x:62, y:18, w:W - 135, h:H - 46 };
    if(R.can){ const p = { n:0, r:s.r, h:s.h, f:1, top:S.q.tab === 1 ? "ghost" : R.off.includes("top") ? "no" : "", bot:S.q.tab === 1 ? "ghost" : R.off.includes("bot") ? "no" : "" }; Object.assign(p, fitCan(p, box)); const g = canGeo(p), a = z => { const w = mV(g.R, z[0], z[1], z[2]); return [p.x + w[0] * p.s, p.y - w[1] * p.s]; }; sp.push(Object.assign({ t:"can", k:"m", z:0, o:1 }, p));
      if(v.rad) radSp(sp, "r", a([0, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(s.r), COL.ink); else radSp(sp, "r", a([-s.r, s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), wU(2 * s.r), COL.ink, { dia:true }); both1(sp, "h", a([s.r, -s.h / 2, -s.r]), a([s.r, s.h / 2, -s.r]), [1, 0], wU(s.h)); }
    else { const F = fitWorld(worldPts(R.parts), box); closedSp(sp, R.parts, F, null, { pre:"m" }); solidLabs(sp, s, F, v, { key:"m" }); }
    declutter(sp);
    const Y = [[], [], [], [], []]; sp.forEach(x => { const h = renderSprite(x); if(h) Y[clamp(x.z == null ? 1 : x.z, 0, 4)].push(h); });
    Object.keys(G).forEach(x => { if(!(x in keep)) delete G[x]; }); Object.assign(G, keep);
    return `<svg class="qFig mini" viewBox="0 0 ${W} ${H}" aria-hidden="true">${Y.map(a => a.join("")).join("")}</svg>`;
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
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1", "f", "fl", "hx", "hy", "hr", "cx0", "cy0", "cr", "m"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      let a = mapA.get(b.k);
      if(!a && b.from) a = Object.assign({}, b, b.from);                /* a part that has just been cut starts where it was in the shape */
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "fc" && a.fill !== b.fill){ m.fill2 = a.fill; m.mix = e; }
      if(a.q && b.q) m.q = slerp(a.q, b.q, e);                        /* a surface turns as it moves */
      if(b.t === "can"){ m.s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)); const g = canGeo(m).b, w = (g.x1 - g.x0) * m.s; if(w > G.W * .96) m.s *= G.W * .96 / w; }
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
    return blend(k === 1 ? [] : sceneAt(k - 1), sceneAt(k), ease(S.pr), false);
  }


  /* ---------------- drawing ---------------- */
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
      case "can": return `<g opacity="${o.toFixed(3)}">${canSvg(s)}</g>`;
      case "pt": return `<g opacity="${o.toFixed(3)}">${partSvg(s)}</g>`;
      /* a slice of a circle, its point at (x, y) */
      case "sec": { const a = (s.rot - s.w / 2) * D2R, b = (s.rot + s.w / 2) * D2R; return `<path d="M${f1(s.x)} ${f1(s.y)}L${f1(s.x + s.r * Math.cos(a))} ${f1(s.y + s.r * Math.sin(a))}A${f1(s.r)} ${f1(s.r)} 0 0 1 ${f1(s.x + s.r * Math.cos(b))} ${f1(s.y + s.r * Math.sin(b))}Z" fill="${mixW(s.c, s.m, 1)}" stroke="${COL.ink}" stroke-width=".9" stroke-linejoin="round" opacity="${o.toFixed(3)}"/>`; }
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
  const HATCH = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#cbd5e1" stroke-width="4"/></pattern><pattern id="hatchP" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fdf2f8"/><path d="M0 0V9" stroke="#f472b6" stroke-width="3.4"/></pattern><pattern id="hatchR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fee2e2"/><path d="M0 0V9" stroke="#f87171" stroke-width="4"/></pattern></defs>`;
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    const L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = HATCH + L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }




  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  function calcCard(keys, res, title){
    return `<div class="ovCard" style="font-size:${(G.u * .9).toFixed(1)}px"><div class="ovNote" style="margin-bottom:.35em">${title || "On the calculator"}</div>` +
      `<div style="font-size:1.2em;line-height:1.5">${keysHTML(keys)}</div><div style="margin-top:.4em;font-size:1.12em">= <span class="lcdR">${res}</span></div>` +
      `<div style="margin-top:.55em"><button type="button" class="ovChip go" data-act="keys" data-keys="${keys.join(",")}">&#9654; Press these keys</button></div></div>`;
  }
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${Math.max(13.4, G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  const slider = (act, v, lo, hi, st, nm) => `<div class="ovNote">${nm}</div><input class="ovRange" type="range" min="${lo}" max="${hi}" step="${st}" value="${v}" data-act="${act}" aria-label="${nm.replace(/<[^>]+>/g, "")}">`;
  const exA = e => S.set.ans === "dec" ? fx(exVal(e), DP()) : exH(e);
  const abt = e => S.set.ans === "both" && Math.abs(e.b) > 1e-9 ? ` <span class="ovNote">about ${fx(exVal(e), 1)}</span>` : "";
  function liveInit(){
    if(S.live) return S.live;
    const q = S.q, s = S.R.s, up = x => Math.ceil(x * 1.5);
    S.live = q.tab === 1 ? { i:0 } : q.tab === 2 ? { r:s.r, h:s.h, mx:{ r:2 * s.r, h:2 * s.h } } : q.tab === 3 ? s.k === "hb" ? { x:0 } : { x:0, y:0, h:s.h, mh:up(s.h) } : { r:s.r, h:s.h, mh:up(s.h) };
    return S.live;
  }
  const stepOf = v => isInt(v) ? 1 : .5;
  /* every slider: which number it changes, from, to, by */
  function slides(){
    const q = S.q, s = S.R.s, L = liveInit();
    if(q.tab === 1) return { i:[0, NSIDE.length - 1, 1] };
    if(q.tab === 2) return { r:[.5, 2 * s.r, .5], h:[1, 2 * s.h, stepOf(s.h)] };
    if(q.tab === 3) return s.k === "hb" ? { x:[0, Math.floor(s.d * .9), .5] } : { h:[1, L.mh, stepOf(s.h)] };
    const big = s.k === "pipe" ? s.R - .5 : Math.min(s.w, s.d) / 2 - .5; return { r:[.5, big, .5], h:[1, L.mh, stepOf(s.h)] };
  }
  /* the surface area of what is on the board now */
  function liveSA(){
    const q = S.q, s = S.R.s, L = liveInit();
    if(q.tab === 2){ const s1 = Object.assign({}, s, { r:L.r, h:L.h }); return groupsOf(partsOf(s1).filter(p => !S.R.off.includes(p.id))); }
    if(q.tab === 3) return s.k === "hb" ? exAdd(exAdd(S.R.lowA, S.R.upA), EX(s.w * rx(s.d - L.x), 0), -2) : exAdd(S.R.lowA, EX(0, 2 * s.r * L.h));
    return saOf(Object.assign({}, s, { r:L.r, h:L.h }));
  }
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, s = R && R.s, out = [];
    if(!q || !id) return out;
    const V = S.vote, U = U2(), u = R.u, live = k === S.step;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const ask = (q1, opts) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([v, t]) => chip("vote", v, t, V === String(v) ? " pick" : "")).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    if(id === "shapeq") top("shapeq", ask("The label is…", [["rect", "a rectangle"], ["circ", "a circle"], ["sect", "part of a circle"]]));
    else if(id === "lenq") top("lenq", ask("The pink edge is as long as…", [["d", "the can is wide (the diameter)"], ["c", "once around the circle"], ["h", "the can is high"]]));
    else if(id === "radq") top("radq", ask("The radius is…", [["r", wU(R.r)], ["d", wU(2 * R.r)], ["dd", wU(4 * R.r)]]));
    else if(id === "surfq"){ const n = R.on.length; top("surfq", ask("How many surfaces?", (n === 4 ? [2, 3, 4, 5] : [1, 2, 3, 4]).map(x => [x, x]))); }
    else if(id === "joinq") top("joinq", ask("Joined together, the surface area is…", [["same", "the two added"], ["less", "less than that"], ["more", "more than that"]]));
    else if(id === "drillq") top("drillq", ask("The surface area will…", [["more", "go up"], ["less", "go down"], ["same", "stay the same"]]));
    else if(id === "dblq") top("dblq", ask("Which makes it bigger?", [["r", "double the radius"], ["h", `double the ${q.ty === "half" ? "length" : "height"}`], ["same", "both the same"]]));
    else if(id === "ans" && (R.G.length > 1 || q.tab === 3)){ const t = q.tab === 3 ? `${exH(R.lowA)} + ${exH(R.upA).replace(/^(.* [+−] .*)$/, "($1)")} ${MINUS} ${exH(EX(2 * R.touch.a.a, 2 * R.touch.a.b))}` : R.G.map(g => g.tot).sort((a, b) => (Math.abs(a.b) > 1e-9) - (Math.abs(b.b) > 1e-9)).map(exH).join(" + "); top("ans", big(`${t} = <span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()}`)); }
    else if(id === "ans") top("ans", big(`<span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()}`));
    else if(id === "dec" || id === "times") side("dec", calcCard(st.keys, HIDE("v:cres", calcShow(id === "times" ? R.need : R.val))), G.u * 8);
    else if(id === "cost") side("costc", calcCard(st.keys, HIDE("v:cres", calcShow(R.val * q.rate))), G.u * 8);
    else if(id === "sec2") top("sec2", big(`${exH(EX(0, 2 * s.r))} × ${vs(rx(s.r + s.h))} = <span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()} &nbsp;<span class="ovNote good">the same ✓</span>`));
    else if(id === "alt"){ const c = EX(0, 2 * s.r * s.h); top("alt", s.k === "hb" ? big(`<span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()} &nbsp;<span class="ovNote good">the same ✓</span>`) : big(`${`${exTxt(R.lowA)} + ${exTxt(c)}` === exTxt(R.tot) ? "" : `${exH(R.lowA)} + ${exH(c)} = `}<span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()} &nbsp;<span class="ovNote good">the same ✓</span>`)); }
    else if(id === "cmp") top("cmp", big(`before: ${exH(R.wholeA)} &nbsp; after: <span class="cG">${HIDE("v:tot", exH(R.tot))}</span>${un2()}`));
    else if(id === "whichq"){
      const L = S.off.map(i => R.parts.find(p => p.id === i).nm), ok = S.chk && S.off.slice().sort().join() === R.off.slice().sort().join();
      top("whichq", `<div class="ovRow"><span class="ovAsk${S.chk ? ok ? " good" : " bad" : ""}">${S.chk ? ok ? "Yes: those are the ones ✓" : "Not quite: read the question again" : L.length ? `Not needed: ${list(L)}` : "Click any surface that isn't needed"}</span>${chip("check", 1, "Check", " go")}</div>`);
    }
    else if(id === "sides"){
      const L = liveInit(), n = NSIDE[L.i], sd = n ? 2 * s.r * Math.sin(PI / n) : 0;
      top("sides", `<div class="ovRow"><div class="ovFold"><span>3 sides</span><input class="ovRange" type="range" min="0" max="${NSIDE.length - 1}" step="1" value="${L.i}" data-act="i" aria-label="How many sides"><span>circle</span></div>${chip("play", 1, "&#9654;&#xFE0E; Play", " go")}</div><div class="ovRow" style="margin-top:.3em"><span class="ovAsk">${n ? `${n} sides: around the end is ${n} × ${sideTxt(sd).replace("≈ ", "")} ${/≈/.test(sideTxt(n * sd)) ? "≈" : "="} ${sideTxt(n * sd).replace("≈ ", "")} ${u}` : `A circle: around the end is 2πr ≈ ${fx(2 * PI * s.r, 2)} ${u}`}</span></div>`);
    }
    else if(id === "drag" && q.tab === 2){
      const L = liveInit(), G1 = liveSA(), t = sumA(G1.map(g => ({ a:g.tot }))), t0 = R.tot, ra = exVal(t) / exVal(t0), sl = slides(), hf = q.ty === "half", nar = !G.wide, up = (S.fvT != null ? S.fvT : foldAt(k)) > .5;
      side("live", cardWrap(slider("r", L.r, ...sl.r, `Radius: <b style="color:var(--unk)">${wU(L.r)}</b>`) + slider("h", L.h, ...sl.h, `${hf ? "Length" : "Height"}: <b style="color:var(--unk)">${wU(L.h)}</b>`) +
        `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dbl", "r", nar ? "2 × radius" : "Double radius", L.r === 2 * s.r ? " on" : "")}${chip("dbl", "h", nar ? `2 × ${hf ? "length" : "height"}` : `Double ${hf ? "length" : "height"}`, L.h === 2 * s.h ? " on" : "")}${chip("dbl", "0", "Reset")}${nar && !hf ? chip("fold", 1, up ? "Unroll" : "Roll up") : ""}</div>` +
        G1.map(g => `<div class="ovLine"><span class="${clsOf(g.p)}">${g.sh}</span><b>${exA(g.tot)}</b></div>`).join("") + `<div class="ovLine tot"><span>SA</span><b class="cG">${exA(t)}${un2()}</b></div>` +
        `<div class="ovNote${Math.abs(ra - 1) > 1e-6 ? " good" : ""}">${Math.abs(ra - 1) < 1e-6 ? "Where we started" : `${fx(ra, 2).replace(/\.?0+$/, "")} times what we started with`}</div>${hf || nar ? "" : `<div style="margin-top:.45em">${chip("fold", 1, up ? "Unroll it" : "Roll it up")}</div>`}`), G.u * 17);
    }
    else if(id === "drag" && q.tab === 3){
      const L = liveInit(), t = liveSA(), sl = slides();
      if(s.k === "hb"){ const hid = rx(2 * s.w * (s.d - L.x)); side("live", cardWrap(slider("x", L.x, ...sl.x, `Slid along: <b style="color:var(--unk)">${wU(L.x)}</b>`) + `<div class="ovLine" style="margin-top:.5em"><span>box</span><b>${exA(R.lowA)}</b></div><div class="ovLine"><span class="cb">half cylinder</span><b>${exA(R.upA)}</b></div><div class="ovLine"><span class="cUnk">hidden</span><b>${MINUS} ${vs(hid)}</b></div><div class="ovLine tot"><span>SA</span><b class="cG">${exA(t)}${un2()}</b></div>`), G.u * 10); }
      else side("live", cardWrap(slider("h", L.h, ...sl.h, `Height of the cylinder: <b style="color:var(--unk)">${wU(L.h)}</b>`) + `<div class="ovLine" style="margin-top:.5em"><span>${R.D.low}</span><b>${exA(R.lowA)}</b></div><div class="ovLine"><span class="${s.k === "cc" ? "cp" : "cb"}">curved surface</span><b>${exA(EX(0, 2 * s.r * L.h))}</b></div><div class="ovLine tot"><span>SA</span><b class="cG">${exA(t)}${un2()}</b></div><div class="ovNote good" style="margin-top:.3em">Moving it changes nothing</div>`), G.u * 10);
    }
    else if(id === "drag" && q.tab === 4){
      const L = liveInit(), t = liveSA(), sl = slides(), w = saOf(wholeOf(Object.assign({}, s, { h:L.h }))), a = EX(0, 2 * L.r * L.h), b = EX(0, 2 * L.r * L.r), df = L.h - L.r;
      side("live", cardWrap(slider("r", L.r, ...sl.r, `Radius of the hole: <b style="color:var(--unk)">${wU(L.r)}</b>`) + slider("h", L.h, ...sl.h, `Length of the hole: <b style="color:var(--unk)">${wU(L.h)}</b>`) +
        `<div class="ovLine" style="margin-top:.5em"><span>before</span><b>${exA(w)}</b></div><div class="ovLine"><span class="cp">new: inside</span><b>+ ${exA(a)}</b></div><div class="ovLine"><span class="co">lost: 2 circles</span><b>${MINUS} ${exA(b)}</b></div><div class="ovLine tot"><span>after</span><b class="cG">${exA(t)}${un2()}</b></div>` +
        `<div class="ovNote ${df > 0 ? "good" : df < 0 ? "bad" : ""}">${df > 1e-9 ? "The surface area went up" : df < -1e-9 ? "It went down: the hole is wider than it is long" : "No change: the length equals the radius"}</div>`), G.u * 14);
    }
    else if(id === "fin") top("fin", big(`<span class="cG">${q.rate ? HIDE("v:cost", money(R.cost)) : `about ${HIDE("v:dec", fx(q.times ? R.need : R.val, DP()))} ${U}`}</span>`, 1.55));
    return out;
  }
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
  const foldVal = () => foldAt(S.step);
  function liveKind(){
    if(!atRest() || !S.q) return "";
    const id = curId();
    if(id === "whichq") return "pick";
    if(id === "sides") return "slide";
    if(id === "drag") return S.q.tab === 3 && S.R.s.k !== "hb" ? "move" : "slide";
    return "";
  }
  const hitPart = p => { const L = G.hit || []; for(let i = L.length - 1; i >= 0; i--) if(inPoly(L[i].P, p)) return L[i].id; return null; };
  const hitHandle = p => (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24));
  function pickPart(id){ S.chk = false; S.off = S.off.includes(id) ? S.off.filter(x => x !== id) : S.off.concat(id); draw(); }
  /* the cylinder stays on top of the solid below it */
  function keepOn(x, y){ const s = S.R.s; if(s.k === "cb") return [clamp(x, -s.w / 2 + s.r, s.w / 2 - s.r), clamp(y, -s.d / 2 + s.r, s.d / 2 - s.r)]; const d = Math.hypot(x, y), m = s.R - s.r; return d > m ? [x * m / d, y * m / d] : [x, y]; }
  /* a point on the board, on the level of the cylinder's top */
  function ontoTop(p){ const lv = G.lv, s = S.R.s, z = s.H + S.live.h, o = lv.F.P([0, 0, z]), a = (p[0] - o[0]) / lv.F.s, b = (o[1] - p[1]) / lv.F.s / CAM.se; return [a * CAM.ca + b * CAM.sa, -a * CAM.sa + b * CAM.ca]; }
  HOOK.on("uri", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!kind) return;
    const p = boardPt(e);
    if(kind === "pick"){ const id = hitPart(p); if(id){ e.preventDefault(); pickPart(id); } return; }
    if(kind === "move"){ const h = hitHandle(p); if(h){ const w = ontoTop(p); S.drag = { kind, dx:S.live.x - w[0], dy:S.live.y - w[1] }; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault(); } }
  });
  HOOK.on("uri", "boardWrap", "pointermove", e => {
    const p = boardPt(e);
    if(S.drag){ const w = ontoTop(p), n = keepOn(w[0] + S.drag.dx, w[1] + S.drag.dy); S.live.x = n[0]; S.live.y = n[1]; draw(); return; }
    const kind = liveKind(), over = !e.target.closest(".ov");
    $("boardWrap").classList.toggle("pointer", kind === "pick" && over && !!hitPart(p)); $("boardWrap").classList.toggle("grab", kind === "move" && over && !!hitHandle(p));
  });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  HOOK.on("uri", "boardWrap", "pointerup", endDrag);
  HOOK.on("uri", "boardWrap", "pointercancel", endDrag);
  function setLive(k, v){ const sl = slides()[k]; if(!sl) return; liveInit()[k] = clamp(rx(v), sl[0], sl[1]); S.play = false; draw(); }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "pick"){ const P = S.R.parts, n = P.length; S.cur = S.cur == null ? (dir > 0 ? 0 : n - 1) : (S.cur + dir + n) % n; draw(); return true; }
    const sl = slides(), key = sl.h && !(S.q.tab === 4 || S.q.tab === 2) ? "h" : Object.keys(sl)[big && sl.h ? 1 : 0]; setLive(key, liveInit()[key] + dir * sl[key][2]); return true;
  }
  function toggleFold(){
    const st = ST[S.step]; if(!st || !st.fold || !S.R.can) return;
    const to = (S.fvT != null ? S.fvT : foldVal()) > .5 ? 0 : 1;
    if(reduceMotion){ S.fvs[st.id] = to; S.fvT = null; draw(); return; }
    S.fvT = to; wake();
  }
  /* the sides run up by themselves */
  let playT = 0;
  function playSides(){ const L = liveInit(); clearInterval(playT); if(L.i >= NSIDE.length - 1) L.i = 0; S.play = true; draw(); playT = setInterval(() => { if(!S.play || curId() !== "sides" || L.i >= NSIDE.length - 1){ clearInterval(playT); S.play = false; return; } L.i++; draw(); }, 650); }
  /* the choices on top of the board */
  HOOK.on("uri", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act, v = b.dataset.v;
    if(act === "vote"){ S.vote = v; draw(); }
    else if(act === "check"){ S.chk = true; draw(); }
    else if(act === "keys") playOn(b.dataset.keys.split(","));
    else if(act === "fold") toggleFold();
    else if(act === "play") playSides();
    else if(act === "dbl"){ const L = liveInit(), s = S.R.s; L.r = v === "r" ? 2 * s.r : s.r; L.h = v === "h" ? 2 * s.h : s.h; draw(); }
  });
  HOOK.on("uri", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(r) setLive(r.dataset.act, +r.value); });
  HOOK.on("uri", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("uri", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("uri", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  function handTick(){ return false; }
  function preDraw(){}
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get AZ(){ return AZ; },
      get CAM(){ return CAM; },
      get CC(){ return CC; },
      get CI(){ return CI; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DIRS(){ return DIRS; },
      get DP(){ return DP; },
      get EL(){ return EL; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get EYE(){ return EYE; },
      get FC(){ return FC; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GN(){ return GN; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get HX(){ return HX; },
      get HZ(){ return HZ; },
      get H_(){ return H_; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LT(){ return LT; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MORE_C(){ return MORE_C; },
      get NB(){ return NB; },
      get NS(){ return NS; },
      get NSIDE(){ return NSIDE; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMW(){ return NUMW; },
      get OFFT(){ return OFFT; },
      get ONE_C(){ return ONE_C; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PI(){ return PI; },
      get P_(){ return P_; },
      get Q0(){ return Q0; },
      get QH(){ return QH; },
      get R0(){ return R0; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SOLID(){ return SOLID; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TILT(){ return TILT; },
      get TW(){ return TW; },
      get TYPES(){ return TYPES; },
      get U2(){ return U2; },
      get VW(){ return VW; },
      get WL(){ return WL; },
      get X2(){ return X2; },
      get abt(){ return abt; },
      get add2(){ return add2; },
      get altY(){ return altY; },
      get an(){ return an; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get baseSp(){ return baseSp; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get both1(){ return both1; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxParts(){ return boxParts; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get canGeo(){ return canGeo; },
      get canPose(){ return canPose; },
      get canState(){ return canState; },
      get canSvg(){ return canSvg; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get cirPts(){ return cirPts; },
      get circ(){ return circ; },
      get clamp(){ return clamp; },
      get clean(){ return clean; },
      get closedSp(){ return closedSp; },
      get clsOf(){ return clsOf; },
      get curId(){ return curId; },
      get curve(){ return curve; },
      get dashP(){ return dashP; },
      get decQ(){ return decQ; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dimsOK(){ return dimsOK; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dpOf(){ return dpOf; },
      get dpWords(){ return dpWords; },
      get drillSp(){ return drillSp; },
      get ease(){ return ease; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get exA(){ return exA; },
      get exAdd(){ return exAdd; },
      get exH(){ return exH; },
      get exKeys(){ return exKeys; },
      get exMul(){ return exMul; },
      get exSum(){ return exSum; },
      get exTxt(){ return exTxt; },
      get exVal(){ return exVal; },
      get f1(){ return f1; },
      get finC(){ return finC; },
      get fitCan(){ return fitCan; },
      get fitWorld(){ return fitWorld; },
      get flatLabs(){ return flatLabs; },
      get flatSp(){ return flatSp; },
      get flatText(){ return flatText; },
      get foldAt(){ return foldAt; },
      get foldVal(){ return foldVal; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get givOf(){ return givOf; },
      get group(){ return group; },
      get groupsOf(){ return groupsOf; },
      get growForCard(){ return growForCard; },
      get half(){ return half; },
      get handTick(){ return handTick; },
      get hidOf(){ return hidOf; },
      get hiddenSp(){ return hiddenSp; },
      get hintKey(){ return hintKey; },
      get hitHandle(){ return hitHandle; },
      get hitPart(){ return hitPart; },
      get hitQ(){ return hitQ; },
      get holed(){ return holed; },
      get homeAt(){ return homeAt; },
      get homeSp(){ return homeSp; },
      get icon(){ return icon; },
      get inBox(){ return inBox; },
      get inPoly(){ return inPoly; },
      get insetSp(){ return insetSp; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keepOn(){ return keepOn; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layFlat(){ return layFlat; },
      get layoutBoard(){ return layoutBoard; },
      get lenOf(){ return lenOf; },
      get lerp(){ return lerp; },
      get list(){ return list; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveSA(){ return liveSA; },
      get lnS(){ return lnS; },
      get lowOf(){ return lowOf; },
      get mV(){ return mV; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get mixW(){ return mixW; },
      get mkS(){ return mkS; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get mulV(){ return mulV; },
      get ngon(){ return ngon; },
      get norm(){ return norm; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get ontoTop(){ return ontoTop; },
      get ordOf(){ return ordOf; },
      get outDir(){ return outDir; },
      get outR(){ return outR; },
      get outline(){ return outline; },
      get ovFor(){ return ovFor; },
      get partSvg(){ return partSvg; },
      get partsOf(){ return partsOf; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get piLen(){ return piLen; },
      get pick(){ return pick; },
      get pickPart(){ return pickPart; },
      get plain(){ return plain; },
      get playSides(){ return playSides; },
      get playT(){ return playT; },
      get polyArea(){ return polyArea; },
      get preDraw(){ return preDraw; },
      get prj(){ return prj; },
      get qKey(){ return qKey; },
      get qMat(){ return qMat; },
      get qSig(){ return qSig; },
      get quat(){ return quat; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get radSp(){ return radSp; },
      get rect(){ return rect; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get ring(){ return ring; },
      get rnd(){ return rnd; },
      get rollLine(){ return rollLine; },
      get rollSvg(){ return rollSvg; },
      get rx(){ return rx; },
      get saOf(){ return saOf; },
      get same(){ return same; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get sceneCan(){ return sceneCan; },
      get sceneHole(){ return sceneHole; },
      get scenePart(){ return scenePart; },
      get sceneSec(){ return sceneSec; },
      get sceneSides(){ return sceneSides; },
      get sceneSlide(){ return sceneSlide; },
      get seg(){ return seg; },
      get semi(){ return semi; },
      get setLive(){ return setLive; },
      get setTab(){ return setTab; },
      get shade(){ return shade; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get sideLine(){ return sideLine; },
      get sideTxt(){ return sideTxt; },
      get sizeOf(){ return sizeOf; },
      get slerp(){ return slerp; },
      get slider(){ return slider; },
      get slides(){ return slides; },
      get solidLabs(){ return solidLabs; },
      get ss(){ return ss; },
      get stepOf(){ return stepOf; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sumA(){ return sumA; },
      get tick(){ return tick; },
      get tipOf(){ return tipOf; },
      get toH(){ return toH; },
      get toggleFold(){ return toggleFold; },
      get touchP(){ return touchP; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get unitW(){ return unitW; },
      get upOf(){ return upOf; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wU(){ return wU; },
      get wholeOf(){ return wholeOf; },
      get workFit(){ return workFit; },
      get worldPts(){ return worldPts; }
  };
})(HOOK);
ENG.oio = (function(HOOK){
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
     NUMBERS AND FLAT SHAPES (DOM-free), from Cut It Up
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
     FOLD CORE (DOM-free): right prisms, their nets, and folding a net up. The second engine of the Area, surface area and
     volume series: later tools and the quiz and worksheet builds cut this section.
     A solid is a list of flat faces, each drawn as it is seen from the INSIDE, so a net lies on the table and folds up.
     A net is a tree: every face but the first is joined along one of its edges (ce) to an edge (pe) of another face (par).
     Folding turns every face about the edge it is joined by. Whether a net works is never looked up: the net is folded
     and the result is checked (every edge meets exactly one other edge, and no two faces land in the same place).
     ===================================================================== */
  const TRIP = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  const hyp = (a, b) => { const c = Math.sqrt(a * a + b * b); return dpOf(rx(c)) <= 2 ? rx(c) : c; };
  /* the shape of an end (x across, z up, anticlockwise from the bottom left corner; side 0 is on the table) */
  const CS = {
    box:{ n:"rectangle", V:p => [[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]], fm:p => [`${vs(p.w)} × ${vs(p.h)}`, p.w * p.h], side:["bottom", "right side", "top", "left side"] },
    rtri:{ n:"triangle", V:p => [[0, 0], [p.a, 0], [0, p.b]], fm:p => [`½ × ${vs(p.a)} × ${vs(p.b)}`, p.a * p.b / 2], side:["base", "slope", "upright side"], slant:[1], legs:p => [p.a, p.b] },
    itri:{ n:"triangle", V:p => [[0, 0], [p.b, 0], [p.b / 2, p.h]], fm:p => [`½ × ${vs(p.b)} × ${vs(p.h)}`, p.b * p.h / 2], side:["base", "right slope", "left slope"], slant:[1, 2], legs:p => [p.b / 2, p.h], ht:p => [[p.b / 2, 0], [p.b / 2, p.h], p.h] },
    trap:{ n:"trapezium", V:p => [[0, 0], [p.b, 0], [(p.b + p.a) / 2, p.h], [(p.b - p.a) / 2, p.h]], fm:p => [`½ × (${vs(p.a)} + ${vs(p.b)}) × ${vs(p.h)}`, (p.a + p.b) * p.h / 2], side:["bottom", "right slope", "top", "left slope"], slant:[1, 3], legs:p => [Math.abs(p.b - p.a) / 2, p.h],
      ht:p => p.a > p.b ? [[p.b / 2, 0], [p.b / 2, p.h], p.h] : [[(p.b - p.a) / 2, 0], [(p.b - p.a) / 2, p.h], p.h] },
    rtrap:{ n:"trapezium", V:p => [[0, 0], [p.b, 0], [p.a, p.h], [0, p.h]], fm:p => [`½ × (${vs(p.a)} + ${vs(p.b)}) × ${vs(p.h)}`, (p.a + p.b) * p.h / 2], side:["bottom", "slope", "top", "upright side"], slant:[1], legs:p => [p.b - p.a, p.h] },
    L:{ n:"L-shape", V:p => [[0, 0], [p.W, 0], [p.W, p.h], [p.w, p.h], [p.w, p.H], [0, p.H]], fm:p => [`${vs(p.W)} × ${vs(p.h)} + ${vs(p.w)} × ${vs(rx(p.H - p.h))}`, p.W * p.h + p.w * (p.H - p.h)], side:["bottom", "lower right side", "step", "upper right side", "top", "left side"] },
    house:{ n:"pentagon", V:p => [[0, 0], [p.w, 0], [p.w, p.h], [p.w / 2, p.h + p.r], [0, p.h]], fm:p => [`${vs(p.w)} × ${vs(p.h)} + ½ × ${vs(p.w)} × ${vs(p.r)}`, p.w * p.h + p.w * p.r / 2], side:["floor", "right wall", "right roof", "left roof", "left wall"], slant:[2, 3], legs:p => [p.w / 2, p.r], ht:p => [[p.w / 2, p.h], [p.w / 2, p.h + p.r], p.r] }
  };
  const isCube = s => s.cs === "box" && Math.abs(s.p.w - s.p.h) < EPS && Math.abs(s.p.w - s.d) < EPS;
  const solName = s => isCube(s) ? "cube" : { box:"rectangular prism", rtri:"triangular prism", itri:"triangular prism", trap:"trapezoidal prism", rtrap:"trapezoidal prism", L:"L-shaped prism", house:"pentagonal prism" }[s.cs];
  /* ---------------- the solid's faces: sides 0 … n − 1, then the front end (n) and the back end (n + 1) ----------------
     E[k] is the edge from P[k] to P[k + 1]: its length, the face and edge it meets on the solid, and how far to fold there */
  function makeSol(s, mod){
    const C = CS[s.cs], V = C.V(s.p), n = V.length, d = s.d, F = n, K = n + 1, at = i => V[(i + n) % n];
    const L = V.map((v, i) => rx(dist(v, at(i + 1))));
    const turn = V.map((v, i) => { const a = sub2(v, at(i - 1)), b = sub2(at(i + 1), v); return Math.atan2(a[0] * b[1] - a[1] * b[0], dot2(a, b)); });
    const faces = [];
    for(let j = 0; j < n; j++) faces.push({ id:j, side:j, nm:C.side[j], P:[[0, 0], [L[j], 0], [L[j], d], [0, d]],
      E:[{ v:L[j], to:[F, n - 1 - j], th:PI / 2 }, { v:d, to:[(j + 1) % n, 3], th:turn[(j + 1) % n] }, { v:L[j], to:[K, j], th:PI / 2 }, { v:d, to:[(j + n - 1) % n, 1], th:turn[j] }], fm:[`${vs(L[j])} × ${vs(d)}`, rx(L[j] * d)] });
    const [ft, fa] = C.fm(s.p), endF = { fm:[ft, rx(fa)], end:true };
    faces.push(Object.assign({ id:F, nm:"front", P:V.map((v, k) => { const w = at(n - k); return [w[0], -w[1]]; }), E:V.map((v, k) => ({ v:L[n - 1 - k], to:[n - 1 - k, 0], th:PI / 2 })) }, endF));
    faces.push(Object.assign({ id:K, nm:"back", P:V.map(v => v.slice()), E:V.map((v, k) => ({ v:L[k], to:[k, 2], th:PI / 2 })) }, endF));
    const ht = C.ht ? C.ht(s.p) : null;
    if(ht){ faces[F].ht = [[ht[0][0], -ht[0][1]], [ht[1][0], -ht[1][1]], ht[2]]; faces[K].ht = [ht[0].slice(), ht[1].slice(), ht[2]]; }
    /* faces that are exactly the same go in one group; a box's faces go in opposite pairs */
    const sig = f => f.side == null ? "end" : s.cs === "box" ? "s" + (f.side % 2) : "s" + Math.min(...faces.filter(g => g.side != null && Math.abs(g.E[0].v - f.E[0].v) < EPS).map(g => g.side));
    const order = [];
    faces.forEach(f => { f.g = sig(f); if(!order.includes(f.g)) order.push(f.g); });
    order.sort((a, b) => (a === "end" ? -1 : b === "end" ? 1 : +a.slice(1) - +b.slice(1)));
    faces.forEach(f => { f.gi = order.indexOf(f.g); });
    const S0 = { s, V, L, d, n, F, K, faces, per:rx(L.reduce((a, b) => a + b, 0)), end:C.n, endA:rx(fa), endF:ft, cube:isCube(s), nm:solName(s), groups:order, slant:C.slant || [], legs:C.legs ? C.legs(s.p).map(rx) : null };
    S0.sa = rx(S0.per * d + 2 * S0.endA);
    if(mod) modify(S0, mod);
    return S0;
  }
  /* a wrong set of faces, for "Is it a net?": one left out, one too many, or one the wrong size */
  function modify(S0, m){
    if(m.dup != null){ const f = S0.faces[m.dup]; S0.faces.push(Object.assign({}, f, { id:S0.faces.length, extra:true })); }
    if(m.wide){ const f = S0.faces[m.wide[0]], w = m.wide[1]; f.P = [[0, 0], [w, 0], [w, S0.d], [0, S0.d]]; f.E[0].v = f.E[2].v = w; f.wrong = true; }
    S0.mod = m;
  }

  /* ---------------- laying a net out flat ---------------- */
  /* move a polygon so that its edge ce lies along the edge p → q of another face, on the other side of it */
  function snapTo(P, ce, p, q){
    const a = P[ce], b = P[(ce + 1) % P.length], u = sub2(b, a), w = sub2(p, q), an = Math.atan2(w[1], w[0]) - Math.atan2(u[1], u[0]), c = Math.cos(an), s = Math.sin(an);
    const T = z => { const x = z[0] - a[0], y = z[1] - a[1]; return [q[0] + x * c - y * s, q[1] + x * s + y * c]; };
    return { pts:P.map(T), T };
  }
  const angOf = (sol, par, pe, f, ce) => { const h = sol.faces[par].E[pe], m = sol.faces[f].E[ce]; return h.to && h.to[0] === f && h.to[1] === ce ? h.th : h.th != null ? h.th : m.th; };
  /* tree: [{ f }, { f, par, pe, ce }, …] with every face after the one it is joined to */
  function layNet(sol, tree){
    const at = {}, out = [];
    tree.forEach((t, i) => {
      const P = sol.faces[t.f].P; let r;
      if(!i || t.par == null) r = { pts:P.map(z => z.slice()), T:z => z.slice() };
      else { const h = at[t.par].pts; r = snapTo(P, t.ce, h[t.pe], h[(t.pe + 1) % h.length]); }
      const x = Object.assign({ f:t.f, par:t.par, pe:t.pe, ce:t.ce, th:t.par == null ? 0 : angOf(sol, t.par, t.pe, t.f, t.ce) }, r);
      at[t.f] = x; out.push(x);
    });
    out.at = at;
    return out;
  }
  /* keep every face after its parent */
  function orderTree(tree){
    const root = tree.find(t => t.par == null), out = [root], left = tree.filter(t => t !== root);
    while(left.length){ const i = left.findIndex(t => out.some(o => o.f === t.par)); if(i < 0) break; out.push(left.splice(i, 1)[0]); }
    return out;
  }
  const kidsOf = (tree, f) => { const out = [f]; for(let i = 0; i < out.length; i++) tree.forEach(t => { if(t.par === out[i]) out.push(t.f); }); return out; };
  /* the net a prism makes when its sides stay in one strip: right of them to the right of the base; the ends joined to sides a and b */
  function stripTree(sol, right, a, b){
    const n = sol.n, T = [{ f:0 }], r = right == null ? Math.floor(n / 2) : right;
    for(let j = 1; j <= r; j++) T.push({ f:j, par:j - 1, pe:1, ce:3 });
    for(let j = n - 1; j > r; j--) T.push({ f:j, par:(j + 1) % n, pe:3, ce:1 });
    a = a || 0; b = b || 0;
    T.push({ f:sol.F, par:a, pe:0, ce:n - 1 - a }, { f:sol.K, par:b, pe:2, ce:b });
    return orderTree(T);
  }

  /* ---------------- overlaps ---------------- */
  function triOf(P){
    const Q = P.map(p => p.slice()), out = []; let g = 0;
    while(Q.length > 3 && g++ < 60){
      let cut = false;
      for(let i = 0; i < Q.length; i++){
        const a = Q[(i + Q.length - 1) % Q.length], b = Q[i], c = Q[(i + 1) % Q.length], ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if(ar <= 1e-9) continue;
        if(Q.some(p => p !== a && p !== b && p !== c && inPoly([a, b, c], p))) continue;
        out.push([a, b, c]); Q.splice(i, 1); cut = true; break;
      }
      if(!cut) break;
    }
    if(Q.length === 3) out.push(Q);
    return out;
  }
  function clipArea(A, B){
    let P = A;
    for(let i = 0; i < B.length && P.length; i++){
      const a = B[i], b = B[(i + 1) % B.length], side = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), N = [];
      P.forEach((p, k) => { const q = P[(k + 1) % P.length], sp = side(p), sq = side(q); if(sp >= 0) N.push(p); if((sp > 0 && sq < 0) || (sp < 0 && sq > 0)){ const t = sp / (sp - sq); N.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
      P = N;
    }
    return P.length > 2 ? Math.abs(polyArea(P)) : 0;
  }
  const convex = P => P.every((b, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-9; });
  function ovArea(A, B){
    const a = bbox(A), b = bbox(B); if(a.x1 <= b.x0 + 1e-7 || b.x1 <= a.x0 + 1e-7 || a.y1 <= b.y0 + 1e-7 || b.y1 <= a.y0 + 1e-7) return 0;
    if(polyArea(A) < 0) A = A.slice().reverse(); if(polyArea(B) < 0) B = B.slice().reverse();
    const TA = convex(A) ? [A] : triOf(A), TB = convex(B) ? [B] : triOf(B); let s = 0;
    TA.forEach(p => TB.forEach(q => { s += clipArea(p, q); })); return s;
  }
  const flatOK = L => { for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++) if(ovArea(L[i].pts, L[j].pts) > 1e-5 * Math.abs(polyArea(L[i].pts))) return false; return true; };

  /* ---------------- folding ----------------
     f = 0 flat, f = 1 folded up. A face is first turned about the edge it is joined by, then carried along with its parent.
     lim (optional) holds a face back a little, so that two faces landing in the same place can both be seen */
  const m3 = (A, B) => { const R = []; for(let i = 0; i < 3; i++){ const r = []; for(let j = 0; j < 4; j++) r.push(A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j] + (j === 3 ? A[i][3] : 0)); R.push(r); } return R; };
  function rotAbout(p, q, th){
    const u = norm(sub2(q, p)), c = Math.cos(th), s = Math.sin(th), k = 1 - c, x = u[0], y = u[1];
    const R = [[c + x * x * k, x * y * k, y * s], [x * y * k, c + y * y * k, -x * s], [-y * s, x * s, c]];
    return R.map(r => [r[0], r[1], r[2], 0]).map((r, i) => { const t = (i === 0 ? p[0] : i === 1 ? p[1] : 0) - (r[0] * p[0] + r[1] * p[1]); return [r[0], r[1], r[2], t]; });
  }
  const app = (M, p) => [M[0][0] * p[0] + M[0][1] * p[1] + M[0][3], M[1][0] * p[0] + M[1][1] * p[1] + M[1][3], M[2][0] * p[0] + M[2][1] * p[1] + M[2][3]];
  const I34 = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
  function foldNet(L, f, lim){
    const M = {}, out = [];
    L.forEach(x => {
      if(x.par == null) M[x.f] = I34;
      else { const p = x.pts[x.ce], q = x.pts[(x.ce + 1) % x.pts.length]; M[x.f] = m3(M[x.par], rotAbout(p, q, x.th * f * (lim && lim[x.f] != null ? lim[x.f] : 1))); }
      out.push({ f:x.f, P:x.pts.map(z => app(M[x.f], z)), M:M[x.f] });
    });
    return out;
  }
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nor3 = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const normal = P => { let n = [0, 0, 0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; n = [n[0] + (p[1] - q[1]) * (p[2] + q[2]), n[1] + (p[2] - q[2]) * (p[0] + q[0]), n[2] + (p[0] - q[0]) * (p[1] + q[1])]; }); return nor3(n); };
  /* two flat faces in space that share more than an edge */
  function land(A, B, tol){
    const n = normal(A), o = A[0];
    if(B.some(p => Math.abs(dot3(sub3(p, o), n)) > tol)) return false;
    const u = nor3(sub3(A[1], A[0])), v = crs(n, u), T = P => P.map(p => { const d = sub3(p, o); return [dot3(d, u), dot3(d, v)]; }), a = T(A), b = T(B);
    return ovArea(a, b) > .02 * Math.min(Math.abs(polyArea(a)), Math.abs(polyArea(b)));
  }
  /* fold it right up and look: { ok, over: pairs of faces in the same place, open: edges that meet nothing, gaps: closed loops of open edges, size: edges that should meet but don't fit } */
  function checkNet(sol, tree){
    const L = layNet(sol, tree), D = foldNet(L, 1), big = Math.max(sol.d, ...sol.L), tol = big * 1e-4, over = [], open = [];
    for(let i = 0; i < D.length; i++) for(let j = i + 1; j < D.length; j++) if(land(D[i].P, D[j].P, tol)) over.push([D[i].f, D[j].f]);
    const E = []; D.forEach(x => x.P.forEach((p, k) => E.push({ f:x.f, k, a:p, b:x.P[(k + 1) % x.P.length] })));
    const meet = (e, g) => (d3(e.a, g.a) < tol && d3(e.b, g.b) < tol) || (d3(e.a, g.b) < tol && d3(e.b, g.a) < tol);
    E.forEach(e => { e.n = E.filter(g => g !== e && meet(e, g)).length; if(!e.n) open.push(e); });
    const gaps = loops(open, tol), ok = !over.length && E.every(e => e.n === 1);
    return { ok, over, open, gaps, L, D };
  }
  function loops(open, tol){
    const left = open.slice(), out = [];
    while(left.length){
      const e = left.shift(), pts = [e.a]; let end = e.b, g = 0;
      while(d3(end, e.a) > tol && g++ < 40){ const i = left.findIndex(x => d3(x.a, end) < tol || d3(x.b, end) < tol); if(i < 0) break; const x = left.splice(i, 1)[0]; pts.push(end); end = d3(x.a, end) < tol ? x.b : x.a; }
      if(d3(end, e.a) <= tol && pts.length > 2){ const n = normal(pts); if(pts.every(p => Math.abs(dot3(sub3(p, pts[0]), n)) < tol * 5)) out.push(pts); }
    }
    return out;
  }

  /* ---------------- moving a face (and the faces beyond it) to another edge ---------------- */
  const usedEdges = tree => { const u = new Set(); tree.forEach(t => { if(t.par != null){ u.add(t.par + ":" + t.pe); u.add(t.f + ":" + t.ce); } }); return u; };
  function docksFor(sol, tree, m){
    const me = tree.find(t => t.f === m); if(!me || me.par == null) return [];
    const mine = kidsOf(tree, m), rest = tree.filter(t => !mine.includes(t.f)), L = layNet(sol, tree), used = usedEdges(tree.filter(t => t !== me)), out = [];
    const keyOf = N => mine.map(f => N.at[f].pts.map(z => Math.round(z[0] * 50) + "," + Math.round(z[1] * 50)).sort().join(";")).join("|"), seen = new Set([keyOf(L)]);          /* where it is now isn't a move */
    const dirOf = P => Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), d0 = dirOf(L.at[m].pts), turnOf = P => { const x = Math.abs(dirOf(P) - d0) % (2 * Math.PI); return Math.min(x, 2 * Math.PI - x); };
    const spot = P => P.map(z => Math.round(z[0] * 50) + "," + Math.round(z[1] * 50)).sort().join(";");
    rest.forEach(h => {
      const H = L.at[h.f].pts;
      H.forEach((p, pe) => {
        if(used.has(h.f + ":" + pe)) return;
        const v = sol.faces[h.f].E[pe].v;
        sol.faces[m].E.forEach((e, ce) => {
          if(used.has(m + ":" + ce) || Math.abs(e.v - v) > 1e-6) return;
          const tr = orderTree(rest.concat([{ f:m, par:h.f, pe, ce }], tree.filter(t => mine.includes(t.f) && t.f !== m))), N = layNet(sol, tr);
          const mv = mine.map(f => N.at[f]), rs = rest.map(t => N.at[t.f]);
          if(mv.some(a => rs.some(b => ovArea(a.pts, b.pts) > 1e-5 * Math.abs(polyArea(a.pts))))) return;
          const key = keyOf(N); if(seen.has(key)) return; seen.add(key);
          out.push({ f:m, par:h.f, pe, ce, tree:tr, pts:N.at[m].pts, all:mv.map(a => ({ f:a.f, pts:a.pts })), turn:turnOf(N.at[m].pts), at:spot(N.at[m].pts) });
        });
      });
    });
    /* one place, one choice: a face that carries others can land in the same place turned different ways; the way that turns it least is the one a drag means */
    const best = {}; out.forEach(d => { if(!best[d.at] || d.turn < best[d.at].turn - 1e-6) best[d.at] = d; });
    return out.filter(d => best[d.at] === d && d.at !== spot(L.at[m].pts));          /* (and turning on the spot isn't a move either) */
  }

  /* ---------------- counting different nets ----------------
     Turning a net round or over doesn't make a new one: netKey is the same for all of those */
  function netKey(sol, tree){
    const L = layNet(sol, tree), it = L.map(x => ({ g:sol.cube ? "c" : sol.faces[x.f].side == null ? "e" : x.pts.length + "/" + [sol.faces[x.f].E[0].v, sol.faces[x.f].E[1].v].map(v => Math.round(v * 100)).sort((a, b) => a - b).join(), c:sol.s.cs === "box" ? cenOf(x.pts) : null, pts:x.pts }));
    /* two different boxes' faces are told apart by size, not by name */
    if(sol.s.cs === "box") it.forEach((x, i) => { const E = sol.faces[L[i].f].E; x.g = [E[0].v, E[1].v].map(v => Math.round(v * 100)).sort((a, b) => a - b).join(); });
    it.forEach(x => { x.c = cenOf(x.pts); });
    const cnt = {}; it.forEach(x => { cnt[x.g] = (cnt[x.g] || 0) + 1; });
    const ref = Object.keys(cnt).sort((a, b) => cnt[a] - cnt[b] || (a < b ? -1 : 1))[0]; let best = null;
    it.filter(x => x.g === ref).forEach(x => x.pts.forEach((p, k) => {
      const q = x.pts[(k + 1) % x.pts.length], u = norm(sub2(q, p)), len = Math.round(dist(p, q) * 100);
      [1, -1].forEach(m => {
        const s = len + "#" + it.map(y => { const d = sub2(y.c, m > 0 ? p : q), uu = m > 0 ? u : [-u[0], -u[1]], X = dot2(d, uu), Y = (uu[0] * d[1] - uu[1] * d[0]) * m; return y.g + "@" + Math.round(X * 20 + 1e-6) + "," + Math.round(Y * 20 + 1e-6); }).sort().join("|");
        if(best == null || s < best) best = s;
      });
    }));
    return best.replace(/-0(?=[,|]|$)/g, "0");
  }
  /* every way of cutting the solid open, kept once each: [{ tree, key }] */
  const NETS = {};
  function allNets(sol){
    const id = JSON.stringify([sol.s.cs, sol.s.p, sol.s.d]); if(NETS[id]) return NETS[id];
    const E = []; sol.faces.forEach((f, i) => f.E.forEach((e, k) => { if(e.to[0] > i) E.push([i, k, e.to[0], e.to[1]]); }));
    const N = sol.faces.length, out = []; let trees = 0, bad = 0; const seen = new Set();
    (function rec(i, used, comp){
      if(used.length === N - 1){
        trees++;
        const T = [{ f:0 }], left = used.slice();
        while(left.length){ const j = left.findIndex(e => T.some(t => t.f === e[0]) || T.some(t => t.f === e[2])), e = left.splice(j, 1)[0]; if(T.some(t => t.f === e[0])) T.push({ f:e[2], par:e[0], pe:e[1], ce:e[3] }); else T.push({ f:e[0], par:e[2], pe:e[3], ce:e[1] }); }
        if(!flatOK(layNet(sol, T))){ bad++; return; }
        const k = netKey(sol, T); if(!seen.has(k)){ seen.add(k); out.push({ tree:T, key:k }); }
        return;
      }
      if(i >= E.length || E.length - i < N - 1 - used.length) return;
      const e = E[i];
      if(comp[e[0]] !== comp[e[2]]){ const c = comp.slice(), a = c[e[0]], b = c[e[2]]; c.forEach((x, k) => { if(x === b) c[k] = a; }); rec(i + 1, used.concat([e]), c); }
      rec(i + 1, used, comp);
    })(0, [], sol.faces.map((f, i) => i));
    out.trees = trees; out.bad = bad; return (NETS[id] = out);
  }
  /* a random way of cutting it open */
  function rndNet(sol){
    for(let g = 0; g < 200; g++){
      const T = [{ f:0 }], inn = [0];
      while(inn.length < sol.faces.length){
        const opts = []; inn.forEach(i => sol.faces[i].E.forEach((e, k) => { if(!inn.includes(e.to[0])) opts.push([i, k, e.to[0], e.to[1]]); }));
        const [p, pe, f, ce] = pick(opts); T.push({ f, par:p, pe, ce }); inn.push(f);
      }
      if(flatOK(layNet(sol, T))) return T;
    }
    return stripTree(sol);
  }

  /* ---------------- the questions (all contexts made up) ---------------- */
  const decQ = set => set.num === "dec" || (set.num === "mix" && Math.random() < .35);
  const even = (lo, hi) => 2 * rnd(Math.ceil(lo / 2), Math.floor(hi / 2));
  const half = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? v + .5 : v; };
  /* a right-angled triangle whose three sides all write exactly, up to a size */
  function triple(big, dec){
    const L = []; TRIP.forEach(t => [.5, 1, 1.5, 2].forEach(k => { if(k !== Math.round(k) && !dec) return; const c = t.map(x => x * k); if(c[2] <= big && c[0] >= 1.5) L.push(c, [c[1], c[0], c[2]]); }));
    return pick(L);
  }
  const SOLS = { box:["cube", "box", "box", "sq"], tri:["rtri", "itri"], more:["trap", "rtrap", "house", "L"] };
  function mkS(k, dec){
    if(k === "cube"){ const a = half(3, 9, dec); return { cs:"box", p:{ w:a, h:a }, d:a }; }
    if(k === "sq"){ const a = rnd(3, 6); return { cs:"box", p:{ w:a, h:a }, d:half(a + 2, a * 3, dec) }; }
    if(k === "box") return { cs:"box", p:{ w:rnd(4, 12), h:half(2, 7, dec) }, d:half(3, 10, dec) };
    if(k === "rtri"){ const t = triple(13, dec); return { cs:"rtri", p:{ a:t[0], b:t[1] }, d:half(4, 14, dec) }; }
    if(k === "itri"){ const t = triple(13, dec); return { cs:"itri", p:{ b:2 * t[0], h:t[1] }, d:half(4, 15, dec) }; }
    if(k === "trap"){ const t = triple(10, dec), a = rnd(3, 7); return { cs:"trap", p:{ a, b:a + 2 * t[0], h:t[1] }, d:half(5, 14, dec) }; }
    if(k === "rtrap"){ const t = triple(10, dec), a = rnd(3, 7); return { cs:"rtrap", p:{ a, b:a + t[0], h:t[1] }, d:half(5, 13, dec) }; }
    if(k === "house"){ const t = triple(8.5, dec); return { cs:"house", p:{ w:2 * t[0], h:rnd(3, 7), r:t[1] }, d:half(5, 14, dec) }; }
    const W = rnd(6, 11), H = rnd(5, 9); return { cs:"L", p:{ W, H, w:rnd(2, W - 3), h:rnd(2, H - 2) }, d:half(4, 11, dec) };
  }
  /* no thin slivers: nothing is more than about four times as long as anything else */
  function okSolid(s){
    const sol = makeSol(s), L = sol.L.concat(sol.d), hi = Math.max(...L), lo = Math.min(...L), b = bbox(sol.V);
    if(L.some(v => dpOf(rx(v)) > 2) || hi / lo > 4.6 || dpOf(sol.sa) > 2) return false;
    if(sol.per / sol.d > 6.5 || sol.d / Math.max(b.x1, b.y1) > 3.2 || b.y1 / b.x1 > 2.4 || b.x1 / b.y1 > 3.6) return false;
    if(s.cs === "house" && s.p.r > s.p.w * .9) return false;
    if(s.cs === "box" && !isCube(s) && Math.abs(s.p.w - s.d) < EPS && Math.abs(s.p.h - s.d) > EPS) return false;             /* the square goes at the end */
    return true;
  }
  function rndSolid(set, dec, only){
    const pool = only || (set.sol === "box" ? SOLS.box : set.sol === "tri" ? SOLS.tri : set.sol === "more" ? SOLS.more : ["cube", "box", "box", "rtri", "itri", "rtri", "itri", "trap", "house", "L"]);
    for(let i = 0; i < 400; i++){ const s = mkS(pick(pool), dec); if(okSolid(s)) return s; }
    return { cs:"box", p:{ w:8, h:3 }, d:5 };
  }
  const rndStrip = sol => { const n = sol.n, r = Math.floor(n / 2); return pick([[r, 0, 0], [r, 0, 0], [r, 1, 0], [r, 0, n - 1], [r, 1, n - 1]]); };
  const stripOf = (sol, nt) => stripTree(sol, ...(nt || []));
  const netRatio = L => { const b = bbox([].concat(...L.map(x => x.pts))); return (b.x1 - b.x0) / (b.y1 - b.y0); };
  /* a diagram that looks like a net: half of them are. A wrong one has faces that land in the same place, a face that is the wrong size, one too few or one too many */
  function makeNet(s, yes, kind){
    const sol = makeSol(s), want = pick(["place", "place", "place", "place", "count", "count", "size", "size"]);
    for(let g = 0; g < 400; g++){
      let T = Math.random() < .55 ? rndNet(sol) : stripOf(sol, rndStrip(sol)), mod = null;
      const ok = L => { const r = netRatio(L); return r < 3.2 && r > .42 && flatOK(L); };
      if(yes){ if(ok(layNet(sol, T))) return { tree:T, mod:null }; continue; }
      const k = kind || (g < 250 ? want : pick(["place", "count", "size"]));
      if(k === "place"){
        const n = rnd(1, 2); let sol1 = sol;
        for(let i = 0; i < n; i++){ const D = docksFor(sol1, T, pick(T.filter(t => t.par != null)).f); if(D.length) T = pick(D).tree; }
        const c = checkNet(sol, T); if(!c.ok && c.over.length === 1 && c.gaps.length === 1 && ok(c.L)) return { tree:T, mod:null };
      } else if(k === "count"){
        if(Math.random() < .5){
          const lv = T.filter(t => t.par != null && !T.some(x => x.par === t.f)); const cut = pick(lv).f; T = T.filter(t => t.f !== cut);
          const c = checkNet(sol, T); if(c.gaps.length === 1 && ok(c.L)) return { tree:T, mod:{ drop:cut } };
        } else {
          const dup = rnd(0, sol.faces.length - 1); mod = { dup }; const S2 = makeSol(s, mod), id = S2.faces.length - 1;
          const D = dupDocks(S2, T, id); if(!D.length) continue; T = pick(D);
          const c = checkNet(S2, T); if(!c.ok && c.over.length && ok(c.L)) return { tree:T, mod };
        }
      } else {
        const j = pick(sol.faces.filter(f => f.side != null)).id, w0 = sol.L[j], w = rx(w0 + pick([-2, -1, 1, 2]) * (w0 < 4 ? .5 : 1)); if(w < 1 || w / w0 > 1.6 || w / w0 < .5 || Math.abs(w - w0) / w0 < .16) continue;
        const nt = rndStrip(sol); if(nt[1] === j) nt[1] = 0; if(nt[2] === j) nt[2] = 0; if(j === 0) continue;
        mod = { wide:[j, w] }; T = stripOf(sol, nt); const S2 = makeSol(s, mod), c = checkNet(S2, T); if(!c.ok && ok(c.L)) return { tree:T, mod };
      }
    }
    return { tree:stripTree(sol), mod:null };
  }
  function dupDocks(sol, T, id){
    const L = layNet(sol, T), used = usedEdges(T), out = [];
    T.forEach(h => sol.faces[h.f].E.forEach((e, pe) => { if(used.has(h.f + ":" + pe)) return; sol.faces[id].E.forEach((m, ce) => { if(Math.abs(m.v - e.v) > 1e-6) return; const T2 = T.concat([{ f:id, par:h.f, pe, ce }]); if(flatOK(layNet(sol, T2))) out.push(T2); }); }));
    return out;
  }

  /* ---------------- in context: some faces don't count ----------------
     off: the faces that aren't needed; ask(n): the story; rate: dollars for each m²; cover and price: whole packs */
  const CTX = {
    tank:{ mk:() => ({ s:{ cs:"box", p:{ w:pick([60, 80, 100]), h:pick([40, 45, 50]) }, d:pick([30, 40]) }, u:"cm" }), off:() => [2], why:"The top is open, so it has no glass.", of:"glass",
      ask:q => `A fish tank is ${vs(q.s.p.w)} cm long, ${vs(q.s.d)} cm wide and ${vs(q.s.p.h)} cm high. It is made of glass and has no lid. How much glass is in it?`, fin:a => `The tank is made from ${a} of glass.` },
    gift:{ mk:() => ({ s:{ cs:"box", p:{ w:rnd(20, 36), h:rnd(8, 15) }, d:rnd(15, 28) }, u:"cm" }), off:() => [], why:"A present is covered all over, so every face counts.", of:"paper",
      ask:q => `A gift box is ${vs(q.s.p.w)} cm long, ${vs(q.s.d)} cm wide and ${vs(q.s.p.h)} cm high. What is the smallest area of paper that covers it all over?`, fin:a => `It takes at least ${a} of paper, and a bit more for the folds.` },
    choc:{ mk:() => { const t = pick([[3, 4, 5], [6, 8, 10], [4, 3, 5]]); return { s:{ cs:"itri", p:{ b:2 * t[0], h:t[1] }, d:t[2] * rnd(2, 3) }, u:"cm" }; }, off:() => [], why:"A closed box has every face.", of:"cardboard",
      ask:(q, f) => `A chocolate box is a triangular prism ${vs(q.s.d)} cm long. Each end is a triangle ${vs(q.s.p.b)} cm wide and ${vs(q.s.p.h)} cm high, with two equal sloping sides${f ? "" : ` of ${vs(q.sl)} cm`}. How much cardboard is needed?`, fin:a => `The box takes ${a} of cardboard.` },
    tent:{ mk:() => { const t = pick([[.9, 1.2, 1.5], [1.2, 1.6, 2], [1.2, .9, 1.5], [.75, 1, 1.25]]); return { s:{ cs:"itri", p:{ b:rx(2 * t[0]), h:t[1] }, d:pick([2, 2.2, 2.4, 2.5, 3]) }, u:"m", rate:pick([14, 16, 18, 22]) }; }, off:() => [0], why:"The tent has no floor.", of:"canvas", costs:"costs",
      ask:(q, f) => `A tent is a triangular prism ${vs(q.s.d)} m long, ${vs(q.s.p.b)} m wide and ${vs(q.s.p.h)} m high${f ? ", with two equal sloping sides" : `. Each sloping side is ${vs(q.sl)} m`}. It has no floor. Canvas costs ${money(q.rate)} for each square metre. How much does the canvas cost?`, fin:(a, c) => `The canvas costs ${c}.` },
    room:{ mk:() => ({ s:{ cs:"box", p:{ w:pick([4, 4.5, 5]), h:pick([2.4, 2.5, 2.7]) }, d:pick([3, 3.5, 4]) }, u:"m", cover:pick([5, 6, 8]), price:pick([24, 28, 32]) }), off:() => [0], why:"We paint the walls and the ceiling, not the floor.", pk:"litre",
      ask:q => `A room is ${vs(q.s.p.w)} m long, ${vs(q.s.d)} m wide and ${vs(q.s.p.h)} m high. The walls and the ceiling get one coat of paint. One litre covers ${vs(q.cover)} m² and costs ${money(q.price)}, and it is sold in whole litres. How much does the paint cost? (Don't take anything away for the door and the window.)`, fin:(a, c, b) => `Buy ${b} litres of paint, for ${c}.` },
    ramp:{ mk:() => { const t = pick([[1.2, .5, 1.3], [2.4, 1, 2.6], [1.5, .8, 1.7]]); return { s:{ cs:"rtri", p:{ a:t[0], b:t[1] }, d:pick([1, 1.2, 1.5, 2]) }, u:"m", rate:pick([20, 24, 30, 35]) }; }, off:() => [0, 2], why:"The bottom sits on the ground and the upright side is against the step.", of:"non-slip paint", costs:"costs",
      ask:(q, f) => `A concrete ramp leads up to a step. It is ${vs(q.s.p.a)} m long, ${vs(q.s.p.b)} m high and ${vs(q.s.d)} m wide${f ? "" : `, and its slope is ${vs(q.sl)} m long`}. The bottom is on the ground and the upright side is against the step. The other faces are painted. Non-slip paint costs ${money(q.rate)} for each square metre. How much does it cost?`, fin:(a, c) => `The paint costs ${c}.` },
    skip:{ mk:() => { const t = pick([[.5, 1.2, 1.3], [.9, 1.2, 1.5]]), a = pick([1.4, 1.6, 2]); return { s:{ cs:"trap", p:{ b:a, a:rx(a + 2 * t[0]), h:t[1] }, d:pick([1.5, 1.6, 1.8]) }, u:"m" }; }, off:() => [2], why:"A skip bin is open at the top.", of:"steel",
      ask:(q, f) => `A skip bin is a prism ${vs(q.s.d)} m wide. Its two ends are trapeziums ${vs(q.s.p.a)} m long at the top, ${vs(q.s.p.b)} m long at the bottom and ${vs(q.s.p.h)} m high${f ? "" : `, with sloping sides of ${vs(q.sl)} m`}. It has no lid. How much steel is it made from?`, fin:a => `The skip bin is made from ${a} of steel.` },
    shed:{ mk:() => { const t = pick([[1.5, .8, 1.7], [1.2, .5, 1.3], [1.6, 1.2, 2]]); return { s:{ cs:"house", p:{ w:rx(2 * t[0]), h:pick([1.8, 2, 2.2]), r:t[1] }, d:pick([3, 3.5, 4]) }, u:"m", rate:pick([25, 28, 32, 36]) }; }, off:() => [0], why:"The shed stands on the ground, so it has no steel floor.", of:"steel sheet", costs:"costs",
      ask:(q, f) => `A shed is ${vs(q.s.p.w)} m wide and ${vs(q.s.d)} m long. Its walls are ${vs(q.s.p.h)} m high, and the roof rises another ${vs(q.s.p.r)} m to the middle${f ? "" : `. Each side of the roof slopes for ${vs(q.sl)} m`}. The walls and the roof are steel sheet, at ${money(q.rate)} for each square metre. How much does the steel cost?`, fin:(a, c) => `The steel costs ${c}.` },
    steps:{ mk:() => { const w = pick([.4, .5, .6]), h = pick([.2, .25, .3]); return { s:{ cs:"L", p:{ W:rx(2 * w), H:rx(2 * h), w, h }, d:pick([1, 1.2, 1.5, 2]) }, u:"m", rate:pick([40, 45, 50, 60]) }; }, off:() => [0, 5], why:"The bottom is on the ground and the tall side is against the wall.", of:"carpet", costs:"costs",
      ask:q => `Two steps are made as one L-shaped block, ${vs(q.s.d)} m wide. Each step is ${vs(q.s.p.h)} m high and ${vs(q.s.p.w)} m deep. The bottom is on the ground and the tall side is against a wall. Carpet covers the rest, including the two ends, and costs ${money(q.rate)} for each square metre. How much does the carpet cost?`, fin:(a, c) => `The carpet costs ${c}.` }
  };
  const AREA_C = ["tank", "gift", "choc", "skip"], COST_C = ["tent", "room", "ramp", "shed", "steps"];
  function makeQ(tab, set){
    const dec = decQ(set), u = pick(["cm", "cm", "m"]);
    if(tab === 1){ const s = rndSolid(set, dec), sol = makeSol(s); return { tab:1, s, nt:rndStrip(sol), u, le:rnd(0, 99) }; }
    if(tab === 2){ const s = rndSolid(set, false), yes = Math.random() < .5, N = makeNet(s, yes); return { tab:2, s, tree:N.tree, mod:N.mod, u }; }
    if(tab === 3){ const s = rndSolid(set, false, set.sol === "more" ? ["trap", "rtrap"] : set.sol === "tri" ? SOLS.tri : set.sol === "box" ? SOLS.box : ["cube", "cube", "box", "rtri", "itri"]), sol = makeSol(s); return { tab:3, s, tree:rndNet(sol), u }; }
    if(tab === 4){ const s = rndSolid(set, dec), sol = makeSol(s); return { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u, py:sol.slant.length ? set.slope === "find" || (set.slope === "mix" && Math.random() < .5) : false }; }
    const c = pick(set.s5 === "area" ? AREA_C : set.s5 === "cost" ? COST_C : AREA_C.concat(COST_C)), q = Object.assign({ tab:5, c }, CTX[c].mk());
    return finC(q, set.slope === "find" || (set.slope === "mix" && Math.random() < .5));
  }
  function finC(q, find){ const sol = makeSol(q.s); q.off = CTX[q.c].off(q); q.nt = [Math.floor(sol.n / 2), 0, 0]; q.py = sol.slant.length ? find : false; if(sol.slant.length) q.sl = sol.L[sol.slant[0]]; return q; }
  const DEFQ = {
    1:() => ({ tab:1, s:{ cs:"rtri", p:{ a:4, b:3 }, d:6 }, nt:[1, 0, 0], u:"cm", le:0 }),
    2:() => ({ tab:2, s:{ cs:"box", p:{ w:4, h:4 }, d:4 }, tree:[{ f:0 }, { f:1, par:0, pe:1, ce:3 }, { f:2, par:1, pe:1, ce:3 }, { f:3, par:0, pe:3, ce:1 }, { f:4, par:0, pe:0, ce:3 }, { f:5, par:1, pe:0, ce:0 }], mod:null, u:"cm" }),
    3:() => ({ tab:3, s:{ cs:"box", p:{ w:3, h:3 }, d:3 }, tree:stripTree(makeSol({ cs:"box", p:{ w:3, h:3 }, d:3 })), u:"cm" }),
    4:() => ({ tab:4, s:{ cs:"itri", p:{ b:6, h:4 }, d:10 }, nt:[1, 0, 0], u:"cm", py:false }),
    5:() => finC({ tab:5, c:"tent", s:{ cs:"itri", p:{ b:1.8, h:1.2 }, d:2.5 }, u:"m", rate:16 }, false)
  };
  const qSig = q => JSON.stringify([q.tab, q.c, q.s, q.tree, q.mod, q.rate]);

  /* ---------------- everything worked out from a question ---------------- */
  /* faces with the same area are worked out together; off: the ones that don't count */
  function groupsOf(sol, off){
    const G = []; off = off || [];
    sol.faces.forEach(f => {
      if(off.includes(f.id)) return;
      const key = f.side == null && sol.s.cs !== "box" ? "end" : f.E.slice(0, 2).map(e => Math.round(e.v * 1000)).sort((a, b) => a - b).join() + (f.side == null && !sol.cube ? "e" : "");
      let g = G.find(x => x.key === key); if(!g){ g = { key, on:[], fm:f.fm[0], area:f.fm[1], end:f.side == null, gi:f.gi }; G.push(g); }
      g.on.push(f.id);
    });
    G.sort((a, b) => (b.end ? 1 : 0) - (a.end ? 1 : 0) || a.on[0] - b.on[0]);
    G.forEach(g => { g.n = g.on.length; g.tot = rx(g.n * g.area); nameGroup(sol, g); g.sh = g.nm.replace(/^(two|the|four equal|three equal|four|six) (?=\w)/, ""); });
    return G;
  }
  const NUMW = { 1:"one", 2:"two", 3:"three", 4:"four", 5:"five", 6:"six", 7:"seven", 8:"eight" };
  const pl = (n, w) => n === 1 ? w : w === "L-shape" ? "L-shapes" : w + "s";
  function nameGroup(sol, g){
    const nm = g.on.map(i => sol.faces[i].nm), n = g.n, box = sol.s.cs === "box";
    if(sol.cube) g.nm = `${NUMW[n]} squares`;
    else if(g.end) g.nm = box ? (n === 2 ? "front and back" : nm[0]) : n === 2 ? `two ${pl(2, sol.end)}` : `the ${sol.end}`;
    else if(n === 4) g.nm = "four equal rectangles";
    else if(n === 1) g.nm = nm[0];
    else { const w = nm.map(x => x.replace(/^(lower |upper )?(right|left) /, "")); g.nm = box && nm.includes("top") && n === 2 ? "top and bottom" : w.every(x => x === w[0]) && !/^side$/.test(w[0]) ? `two ${w[0] === "roof" ? "roof faces" : w[0] + "s"}` : box ? (n === 2 ? "two sides" : `${NUMW[n]} equal rectangles`) : n > 2 ? `${NUMW[n]} equal rectangles` : list(nm); }
  }
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function derive(q){
    const sol = makeSol(q.s, q.mod), R = { q, u:q.u || "", sol, base:q.mod ? makeSol(q.s) : sol };
    R.tree = q.tree ? orderTree(q.tree) : stripOf(sol, q.nt); R.L = layNet(sol, R.tree);
    R.G = groupsOf(sol, q.off); R.sa = rx(R.G.reduce((t, g) => t + g.tot, 0));
    /* letters in reading order, so a letter says nothing about which face it is */
    { const it = R.L.map(x => ({ f:x.f, c:cenOf(x.pts), b:bbox(x.pts) })), row = Math.min(...it.map(x => x.b.y1 - x.b.y0)) * .6; it.sort((a, b) => Math.abs(a.c[1] - b.c[1]) > row ? b.c[1] - a.c[1] : a.c[0] - b.c[0]); R.let = {}; it.forEach((x, i) => { R.let[x.f] = "ABCDEFGHIJ"[i]; }); }
    if(q.tab === 2) R.chk = checkNet(sol, R.tree);
    if(q.tab === 5){
      if(q.cover){ R.packs = R.sa / q.cover; R.buy = Math.ceil(R.packs - 1e-9); R.cost = R.buy * q.price; }
      else if(q.rate) R.cost = Math.round(R.sa * q.rate * 100 + 1e-7) / 100;
    }
    /* lengths that aren't marked: an L's two short ones, or a slope to find with Pythagoras */
    R.miss = [];
    if(q.s.cs === "L"){ const p = q.s.p; R.miss = [{ side:2, how:`${vs(p.W)} ${MINUS} ${vs(p.w)}`, v:rx(p.W - p.w) }, { side:3, how:`${vs(p.H)} ${MINUS} ${vs(p.h)}`, v:rx(p.H - p.h) }]; }
    R.pySides = q.py ? sol.slant : [];
    return R;
  }
  function okQ(q){
    const R = derive(q);
    if(!(R.sa > 0) || dpOf(R.sa) > 3) return { ok:false };
    if(R.packs != null){ const f = R.packs - Math.floor(R.packs); if(f < .08 || f > .93 || R.buy < 3 || R.buy > 24) return { ok:false }; }
    if(q.tab === 2 && !R.chk.ok && !R.chk.over.length && !R.chk.open.length) return { ok:false };
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, sol:"mix", s5:"mix", num:"whole", slope:"given", pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, mv:null, fvs:{}, fvT:null, az:-1, azT:-1, sel:-1, hov:-1, off:[], drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const SENT = t => ({ sent:t });
  const halfH = s => s.replace(/½/g, FR(1, 2));
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const KEYCAP = { add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], neg:["(−)"], sq:["x²"], sqrt:["√"] };
  const numKeys = v => String(rx(v)).split("").map(c => c === "." ? "dot" : c === "-" ? "neg" : c);
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* a sum never breaks in the middle, and a number stays with its unit */
  const NB = t => t.replace(/ ([×−+÷=]) (?=[\d(½$])/g, "\u00a0$1\u00a0").replace(/([\d)]) (m²|cm²|mm²|m|cm|mm)(?![a-z])/g, "$1\u00a0$2");
  const PC = ["co", "cb", "cp", "ct", "cy", "cr", "cs"];                                 /* the faces' colours */
  const LET = f => S.R.let[f] || "?", LET2 = p => p.slice(0, 2).map(LET).sort().join(" and ");
  const an = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;

  /* =====================================================================
     THE STEPS
     Every step carries its picture (v): f is how far the net is folded up (1 the solid, 0 flat), what is labelled, which
     faces are lit or worked out. A step's v starts as the last one's.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const sumT = G => G.map(g => (g.n > 1 ? `${g.n} × ` : "") + vs(g.area)).join(" + ");
  /* the length used by the "which length?" question: an edge of an end that isn't on the table */
  function lenEdge(R){
    const sol = R.sol, used = usedEdges(R.tree), F = sol.faces[sol.F], c = [];
    F.E.forEach((e, k) => { if(!used.has(sol.F + ":" + k) && e.to[0] !== 0 && !R.miss.some(m => m.side === e.to[0])) c.push(k); });
    const sl = c.filter(k => sol.slant.includes(F.E[k].to[0])), L = sl.length ? sl : c;
    return { f:sol.F, k:L[(R.q.le || 0) % L.length] };
  }
  /* how many faces show in the first view of the solid */
  const seenOf = sol => { const w = camFor(1, -1).w; return foldNet(layNet(sol, stripTree(sol)), 1).filter(x => dot3(normal(x.P), w) < -1e-6).length; };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, sol = R.sol, base = R.base, u = R.u, U = U2(), nm = sol.nm;
    let v = { f:1, labs:"solid", names:"", known:[], hi:null, inset:false, miss:true, plain:false };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, edge:null, join:false, strip:false, res:false, legs:false }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const nF = sol.faces.length, ends = `the two ends are the same ${sol.end}`, sidesN = sol.n;
    const seen = seenOf(base);
    const what = sol.cube ? "A cube" : cap(an(nm));

    /* a length that isn't marked: an L's short sides, or a slope */
    const missing = () => {
      if(R.miss.length) add("miss", "The lengths that aren't marked", `Sides that line up add to the whole length: ${list(R.miss.map(m => `${m.how} = ${HIDE("v:miss", vs(m.v))}`))}.`, { dur:900, v:{ miss:false }, w:R.miss.map(m => `${m.how} = <span class="cUnk">${NUM(HIDE("v:miss", vs(m.v)))}</span>`) });
      if(R.pySides.length){
        const [a, b] = sol.legs, c = sol.L[sol.slant[0]];
        add("py", "The sloping edge", `The slope isn't marked. It is the hypotenuse of a right-angled triangle ${vs(a)} across and ${vs(b)} up, so use Pythagoras' theorem: ${vs(a)}² + ${vs(b)}² = ${HIDE("v:py", vs(rx(c * c)))}, and √${HIDE("v:py", vs(rx(c * c)))} = ${HIDE("v:py", vs(c))} ${u}.`,
          { dur:900, v:{ miss:false, legs:true }, w:[`slope² = ${SQ(vs(a))} + ${SQ(vs(b))} = ${NUM(HIDE("v:py", vs(rx(c * c))))}`, `slope = <span class="cUnk">${NUM(HIDE("v:py", vs(c)))}</span>`] });
      }
    };
    /* each different face, then all of them added */
    const areas = () => {
      const done = [], G = R.G, E = G.filter(g => g.end), Sd = G.filter(g => !g.end), many = Sd.length > 3;
      const row = g => `<span class="pn ${PC[g.gi]}">${g.sh}</span> = ${g.n > 1 ? `${g.n} × ` : ""}${halfH(/\+/.test(g.fm) && g.n > 1 ? `(${g.fm})` : g.fm)} = ${NUM(HIDE("v:g", vs(g.tot)))}`;
      const one = (g, i) => { done.push(...g.on);
        add("g" + i, cap(g.nm), `${g.n > 1 ? `${cap(NUMW[g.n])} faces the same. ` : ""}Each one is ${/\+/.test(g.fm) ? g.fm : g.fm} = ${HIDE("v:g", vs(g.area))} ${U}${g.n > 1 ? `, so together they are ${g.n} × ${HIDE("v:g", vs(g.area))} = ${HIDE("v:g", vs(g.tot))} ${U}` : ""}.`.replace("Each one", g.n > 1 ? "Each one" : "This face"),
          { dur:900, v:{ known:done.slice(), hi:g.on }, w:[row(g)] }); };
      E.forEach((g, i) => one(g, i));
      if(many){ Sd.forEach(g => done.push(...g.on)); const w = Sd.map(g => (g.n > 1 ? `${g.n} × ` : "") + vs(g.area)).join(" + "), t = rx(Sd.reduce((x, g) => x + g.tot, 0));
        add("gs", `The ${NUMW[Sd.reduce((x, g) => x + g.n, 0)] || ""} rectangles`, `Every rectangle is ${vs(sol.d)} ${u} long, and its width is one side of the ${sol.end}. ${w} = ${HIDE("v:g", vs(t))} ${U}.`, { dur:1000, v:{ known:done.slice(), hi:[].concat(...Sd.map(g => g.on)) }, w:[`<span class="pn cb">rectangles</span> = ${w}`, `<span class="cont"></span>= ${NUM(HIDE("v:g", vs(t)))}`] }); }
      else Sd.forEach((g, i) => one(g, i + E.length));
    };
    const total = o => { const G = R.G, t = G.map(g => vs(g.tot)).join(" + "); add("ans", o && o.t || "Add the faces", `${G.length > 1 ? `${t} = ` : ""}${HIDE("v:sa", vs(R.sa))}, so the ${o && o.nm || "surface area"} is ${HIDE("v:sa", vs(R.sa))} ${U}.`, { dur:900, v:{ hi:null, res:true }, w:G.length > 1 ? [`${o && o.sh || "SA"} = ${t}`, `<span class="cont"></span>= ${NUM(HIDE("v:sa", vs(R.sa)))}${un2()}`] : [`${o && o.sh || "SA"} = ${NUM(HIDE("v:sa", vs(R.sa)))}${un2()}`] }); };

    add("card", "The question", "");
    if(q.tab === 1){
      add("solid", what, sol.cube ? "Every face of a cube is the same square. The dashed edges are the hidden ones." : `It is a right prism: ${ends}, and rectangles join them. Cut straight across it anywhere and you get the same ${sol.end}. The dashed edges are the hidden ones.`, { dur:900, turn:true });
      if(set.pred) add("facesq", "How many faces?", "Count the faces you can see, then think about the ones you can't. How many faces are there altogether? Choose one.", { live:true, dur:500, turn:true });
      add("open", "Open it out", `Cut along some of the edges and lay every face flat. This is a net: ${nF} faces, joined along ${nF - 1} edges.`, { dyn:"faces", dur:3400, v:{ f:0, labs:"none", inset:true }, w:[SENT(sol.cube ? `<b>6 faces</b>, all the same square` : `${nF} faces: <b>2 ends</b> and <b>${sidesN} rectangles</b>`)] });
      add("same", "Faces that match", sol.cube ? "All six faces are the same square. Opposite faces have the same colour here." : q.s.cs === "box" ? "Opposite faces of a rectangular prism are the same. Here they have the same colour: three pairs." : `The two ends are the same ${sol.end}. There is one rectangle for each side of the ${sol.end}, so there are ${sidesN} rectangles${new Set(sol.L).size < sidesN ? ", and the ones with the same colour are the same size" : ""}.`, { dur:800, v:{ names:"group" }, w:groupsOf(sol).map(g => `<span class="pn ${PC[g.gi]}">${g.nm}</span>`) });
      add("join", "Which edges join?", "Click any edge of the net. The edge it joins when the net folds up lights up too. They are always the same length.", { live:true, dur:600, v:{ names:"", join:true } });
      { const e = lenEdge(R), E = sol.faces[e.f].E[e.k], val = E.v;
        if(set.pred) add("lenq", "How long is this edge?", `The pink edge isn't marked on the net. Which length on the ${nm} is it? Choose one.`, { live:true, dur:600, v:{ labs:"net", edge:[e.f, e.k, false] } });
        add("len", "Lengths come from the solid", `Fold the net and the pink edges meet, so they are the same edge of the ${nm}: ${HIDE("v:len", vs(val))} ${u}. Every length in a net comes from the solid.`, { dyn:"len", dur:2200, v:{ f:.8, labs:"none", edge:[e.f, e.k, true] }, w:[SENT("edges that join are the same length"), `pink edge = <span class="cUnk">${NUM(HIDE("v:len", vs(val)))}</span> ${u}`] });
      }
      add("play", "Fold it and open it", "Drag the slider to fold the net up and open it out again, or use ↑ and ↓. Turn it to see the other side.", { live:true, fold:true, dur:1200, v:{ f:.35, labs:"none", names:"" } });
    } else if(q.tab === 2) netSteps();
    else if(q.tab === 3) makeSteps();
    else if(q.tab === 4){
      add("solid", "What covers it?", `The surface area is how much it takes to cover the outside of the ${nm}: the areas of all its faces, added together.`, { dur:900, turn:true });
      if(set.pred) add("facesq", "How many faces do we add?", "Count the hidden faces too. Choose one.", { live:true, dur:500, turn:true });
      if(set.mis) add("mis", "A tempting mistake", q.s.cs === "box" ? `${vs(q.s.p.w)} × ${vs(q.s.d)} × ${vs(q.s.p.h)} tells you what fills it (its volume), not what covers it.` : `Adding only the ${NUMW[seen]} faces you can see leaves out the hidden ones.`, { dur:700, w:[{ h:q.s.cs === "box" ? `${vs(q.s.p.w)} × ${vs(q.s.d)} × ${vs(q.s.p.h)}<span class="wt">this fills it: volume</span>` : `${NUMW[seen]} faces<span class="wt">the hidden faces count too</span>`, mis:true }] });
      missing();
      add("open", "Open it out", `Now nothing is hidden: ${nF} faces, with the lengths from the ${nm}.`, { dyn:"faces", dur:3000, v:{ f:0, labs:"net", inset:true } });
      areas(); total();
      if(set.alt){
        const P = sol.per, sd = rx(P * sol.d), ew = `${sol.L.map(x => vs(x)).join(" + ")}`;
        add("strip", "Another way: one long strip", `The ${sidesN} ${sol.cube ? "squares in the row" : "rectangles"} make one long rectangle. Its length is the distance around the ${sol.cube ? "end" : sol.end}: ${ew} = ${HIDE("v:per", vs(P))} ${u}.`, { dur:1300, v:{ strip:true, known:[], labs:"strip", res:false }, w:[{ alt:true, h:`around the end = ${ew} = ${NUM(HIDE("v:per", vs(P)))}` }] });
        add("strip2", "The strip and two ends", `The strip is ${vs(P)} × ${vs(sol.d)} = ${HIDE("v:st", vs(sd))} ${U}. Add the two ends: ${HIDE("v:st", vs(sd))} + 2 × ${vs(sol.endA)} = ${HIDE("v:sa", vs(R.sa))} ${U}. The same surface area, and this works for every right prism.`, { dur:900, v:{ strip:true, labs:"strip", known:[], res:true }, w:[{ alt:true, h:`strip = ${vs(P)} × ${vs(sol.d)} = ${NUM(HIDE("v:st", vs(sd)))}` }, { alt:true, h:`SA = ${vs(sd)} + 2 × ${vs(sol.endA)} = ${NUM(HIDE("v:sa", vs(R.sa)))}${un2()}` }] });
      }
      add("drag", "Make it longer", `Slide to change the length, or use ↑ and ↓. Each extra ${u} adds the same amount: one more band around the ${sol.cube ? "end" : sol.end}. The ends never change.`, { live:true, fold:true, dur:900, v:{ labs:"strip", strip:true, known:[], inset:false, res:false, f:0 }, w:[{ live:1 }] });
    } else ctxSteps();

    function netSteps(){
      const c = R.chk, L = R.L, need = base.faces.length, have = L.length, bn = base.nm, a = base.cube ? "a cube" : an(bn);
      add("solid", "Look before you fold", `Here is a diagram with ${have} faces. Fold it up in your head: will it make ${a}, with no gaps and no faces on top of each other?`, { dur:700, v:{ f:0, labs:"cut", names:"letter", plain:true } });
      add("netq", "Is it a net?", `Is this the net of ${a}? Choose one.`, { live:true, dur:500 });
      const ov = c.over[0], why = q.mod && q.mod.drop != null ? "few" : q.mod && q.mod.dup != null ? "many" : q.mod && q.mod.wide ? "size" : c.ok ? "" : c.over.length ? "place" : "size";
      const wd = q.mod && q.mod.wide, W = wd ? [vs(wd[1]), vs(base.L[wd[0]])] : [];
      const say = c.ok ? `It closes up. Every edge meets another edge, and no face is on top of another.` : why === "few" ? `One side stays open: there aren't enough faces.` : why === "many" ? `${LET2(ov)} land in the same place: there is one face too many.` : why === "size" ? `The edges don't meet: face ${LET(wd ? wd[0] : 0)} is the wrong size.` : `${LET2(ov)} land in the same place, so another side stays open.`;
      add("fold", "Fold it up", say, { dyn:"net", dur:3600, turn:true, v:{ f:1, labs:"none", bad:!c.ok, plain:false } });
      const ck = (ok, y, n) => `<span class="tk ${ok ? "y" : "n"}">${ok ? "&#10003;" : "&#10007;"}</span>${ok ? y : n}`;
      const sz = why !== "size", cn = have === need;
      add("why", c.ok ? "Why it works" : "Why it doesn't work", c.ok ? `The right faces, the right sizes, and a place for each one. That is what makes it a net of ${a}.` : why === "few" ? `${cap(a)} has ${need} faces, and this has only ${have}.` : why === "many" ? `${cap(a)} has ${need} faces, and this has ${have}.` : why === "size" ? wd ? `Face ${LET(wd[0])} is ${W[0]} ${u} wide, but it has to match an edge ${W[1]} ${u} long.` : "Some edges that have to meet aren't the same length." : `It has ${need} faces, all the right size, but ${LET2(ov)} cover the same side of the ${bn}. Having the right faces isn't enough: each one needs its own place.`,
        { dur:700, turn:true, w:[SENT(ck(cn, `${have} faces: ${cn ? "the right number" : ""}`, `${have} faces, but it needs ${need}`)), SENT(ck(sz, "edges that meet are the same length", wd ? `a ${W[0]} ${u} edge has to meet a ${W[1]} ${u} edge` : "edges that meet have different lengths")), SENT(ck(!c.over.length, "every face has its own place", ov ? `${LET2(ov)} land in the same place` : "")), SENT(`<b>${c.ok ? `A net of ${a}` : `Not a net of ${a}`}</b>`)] });
      if(!q.mod) add("move", c.ok ? "Make a different net" : "Fix it", c.ok ? "Drag a face to another edge, then fold it up. Is it still a net?" : "Drag one face to another edge so that every face has its own place. Then fold it up to check.", { live:true, mover:true, dur:1500, v:{ f:0, labs:"none", names:"letter", bad:false } });
      else add("play", "Fold it again", "Drag the slider to fold it slowly, or use ↑ and ↓. Watch which edges meet.", { live:true, fold:true, dur:1000, v:{ f:.5, labs:"none", names:"letter", bad:true } });
    }
    function makeSteps(){
      const A = allNets(sol), n = A.length, a = sol.cube ? "a cube" : `this ${nm}`;
      add("solid", what, `${nF} faces. There is more than one way to open it out.`, { dur:700, turn:true });
      add("open", "One net", `This net has ${nF} faces joined along ${nF - 1} edges. To open ${a} you cut the other ${sol.faces.reduce((t, f) => t + f.E.length, 0) / 2 - nF + 1} edges.`, { dur:3000, v:{ f:0, labs:"none", names:"letter" }, w:[SENT(`${nF} faces, so <b>${nF - 1} folds</b> in every net`)] });
      if(set.pred) add("manyq", "How many different nets?", `Turning a net round or over doesn't count as a new one. How many different nets does ${a} have? Choose one.`, { live:true, dur:500 });
      add("move", "Make your own", "Drag a face to another edge: the places where it fits light up. Then fold it up to check. How many different nets can you find?", { live:true, mover:true, dur:700 });
      add("all", n <= 54 ? `All ${n} nets` : `Some of the ${n} nets`, `${sol.cube ? "A cube has" : `This ${nm} has`} ${HIDE("v:n", n)} different nets. They look different, but every one has the same ${nF} faces, so every one has the same area: the surface area of the ${nm}.`, { dyn:"many", dur:900, v:{ gal:true }, w:[SENT(`<b>${n}</b> different nets, all with the same area`)] });
    }
    function ctxSteps(){
      const C = CTX[q.c], off = q.off, cnt = nF - off.length;
      add("solid", "Sketch it", `Draw the solid and mark the lengths. It is ${an(nm)}.`, { dur:900, turn:true, w:q.rate ? [SENT(`${cap(C.of)} ${C.costs} <b>${money(q.rate)}</b> for each square metre.`)] : q.cover ? [SENT(`One ${C.pk} covers <b>${vs(q.cover)} m²</b> and costs <b>${money(q.price)}</b>.`)] : [] });
      missing();
      add("open", "Open it out", `${nF} faces, so nothing is hidden.`, { dur:3000, v:{ f:0, labs:"net", inset:true, names:"name" } });
      add("whichq", "Which faces count?", "Read the question again. Click any face that is NOT covered, then check. If every face counts, just check.", { live:true, dur:500 });
      add("which", off.length ? "Leave some faces out" : "Every face counts", `${C.why} So ${cnt} face${cnt > 1 ? "s" : ""} count${cnt > 1 ? "" : "s"}.`, { dyn:"which", dur:800, v:{ off:off.slice(), names:"name" }, w:[SENT(off.length ? `${cnt} faces: <b>not the ${list(off.map(i => sol.faces[i].nm))}</b>` : `<b>all ${nF} faces</b>`)] });
      v = Object.assign({}, v, { names:"" });
      areas(); total({ nm:"area", sh:"A" });
      if(q.cover){
        const ks = numKeys(R.sa).concat("div", numKeys(q.cover), "eq"), ex = isInt(R.packs * 100), s2 = ex ? vs(R.packs) : fx(R.packs, 2);
        add("packs", `How many ${C.pk}s?`, `Each ${C.pk} covers ${vs(q.cover)} m², so divide: ${vs(R.sa)} ÷ ${vs(q.cover)} ${ex ? "=" : "≈"} ${HIDE("v:packs", s2)}.`, { dur:800, keys:ks, v:{ inset:false }, w:[{ keys:ks }, `${ex ? "=" : "≈"} ${NUM(HIDE("v:packs", s2))} ${C.pk}s`] });
        if(set.pred) add("buyq", `How many ${C.pk}s do we buy?`, `The answer is ${s2} ${C.pk}s, but it only comes in whole ${C.pk}s. How many do we need to buy? Choose one.`, { live:true, dur:500 });
        add("buy", "Round up", `${Math.floor(R.packs)} ${C.pk}s would not be enough. Buy ${HIDE("v:buy", R.buy)} ${C.pk}s and have a little left over.`, { dyn:"buy", dur:800, w:[`buy ${NUM(HIDE("v:buy", R.buy))} ${C.pk}s`] });
        add("cost", "What it costs", `${R.buy} × ${money(q.price)} = ${HIDE("v:cost", money(R.cost))}.`, { dur:800, w:[`${R.buy} × ${money(q.price)} = ${NUM(HIDE("v:cost", money(R.cost)))}`] });
      } else if(q.rate){
        const ks = numKeys(R.sa).concat("mul", numKeys(q.rate), "eq");
        add("cost", "What it costs", `Each square metre costs ${money(q.rate)}, so multiply: ${vs(R.sa)} × ${vs(q.rate)} = ${HIDE("v:cost", money(R.cost))}.`, { dur:800, keys:ks, w:[{ keys:ks }, `cost = ${NUM(HIDE("v:cost", money(R.cost)))}`] });
      }
      const fin = b => C.fin(b ? `<b>${vs(R.sa)} ${U}</b>` : HIDE("v:sa", vs(R.sa)) + " " + U, b ? `<b>${money(R.cost || 0)}</b>` : HIDE("v:cost", money(R.cost || 0)), b ? `<b>${R.buy}</b>` : HIDE("v:buy", R.buy));
      add("fin", "Answer the question", fin(false), { dur:2600, turn:true, v:{ f:1, labs:"none", known:[], res:true, inset:false }, w:[SENT(fin(true))] });
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(w => WL.push(typeof w === "string" ? { s:i, h:w } : Object.assign({ s:i }, w))));
  }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote;
    if(s.id === "which"){ const a = S.off.slice().sort().join(), b = S.q.off.slice().sort().join(); return s.tip + (S.chk ? a === b ? " That's what we chose." : " Look again at the ones we chose." : ""); }
    if(!V || !S.set.pred && s.dyn !== "net") return s.tip;
    const say = (ok, y, n) => s.tip + " " + (ok ? y : n), nF = R.sol.faces.length;
    if(s.dyn === "faces") return say(+V === nF, "That's what we counted.", `We said ${V}.`);
    if(s.dyn === "len"){ const e = s.v.edge; return say(+V === R.sol.faces[e[0]].E[e[1]].v, "That's what we chose.", `We chose ${vs(+V)}.`); }
    if(s.dyn === "net") return (V === "yes") === R.chk.ok ? "We were right. " + s.tip : "Not what we expected. " + s.tip;
    if(s.dyn === "many"){ const n = allNets(R.sol).length; return say(V === manyOpts(n).find(o => o[2])[0], "That's what we predicted.", "Were we close?"); }
    if(s.dyn === "buy") return say(+V === R.buy, "That's what we chose.", `We chose ${V}.`);
    return s.tip;
  }
  const manyOpts = n => n === 11 ? [["1", "1"], ["6", "6"], ["11", "11", true], ["24", "24"]] : [["a", "fewer than 10", n < 10], ["b", "10 to 30", n >= 10 && n <= 30], ["c", "more than 30", n > 30]];

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>`),
    2:icon(`<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/><path d="M9 9h6v6H9z" stroke-dasharray="2.2 2.2"/>`),
    3:icon(`<path d="M3 9h6v6H3zM9 9h6v6H9z"/><path d="M15 3h6v6h-6z" stroke-dasharray="2.2 2.2"/><path d="M12 6.5 14 5M12 6.5V9"/>`),
    4:icon(`<path d="M3 8h18v7H3z"/><path d="M9 8v7M15 8v7"/><path d="M9 8l3-5 3 5M9 15l3 5 3-5"/>`),
    5:icon(`<path d="M2.5 19 9 5l5 14z"/><path d="M9 5h7.5L22 19h-8"/>`)
  };
  const TAG = { 1:"Open it out", 2:"Is it a net?", 3:"Make a net", 4:"Surface area", 5:"In context" };
  const unitW = u => ({ cm:"centimetres", m:"metres", mm:"millimetres" })[u] || "units";
  function cardParts(){
    const q = S.q, R = S.R, nm = R.base.nm, a = R.base.cube ? "a cube" : an(nm), len = `Lengths are in ${unitW(R.u)}.`;
    if(q.tab === 1) return { t:"Open it out", s:"Faces and edges", word:true, slot:`This is ${a}. What faces does it have, and how do they fit together when it is opened out flat?` + mini("solid"), note:len };
    if(q.tab === 2) return { t:"Is it a net?", s:"Fold it in your head", word:true, slot:`Will this fold up to make ${a}?` + mini("net"), note:len };
    if(q.tab === 3) return { t:"Make a net", s:"Move a face, then fold", word:true, slot:`How many different nets can you make for ${R.base.cube ? "a cube" : "this " + nm}?` + mini("solid"), note:"" };
    if(q.tab === 4) return { t:"Surface area", s:"What covers it?", word:true, slot:`Find the surface area of this ${nm}.` + mini("solid"), note:len + (q.py ? " The slope isn't marked." : "") };
    return { t:"In context", s:"Which faces count?", word:true, slot:NB(CTX[q.c].ask(q, q.py)), note:"Sketch it first, and mark the lengths." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites. A net and the solid it makes are the same picture, folded by a different amount (f)
     and seen by a camera that moves with it. Between steps both pictures are drawn in the same in-between pose, so the net
     really folds; other sprites with the same key glide, new ones fade in and old ones fade out, and Back plays it in reverse.
     The two ends are orange; faces the same size share a colour; an edge or a gap we are looking at is pink; two faces in the
     same place are red; a face that doesn't count is hatched grey; the answer is green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", unk:"#db2777", ans:"#15803d", s:"#ea580c", sD:"#c2410c", sF:"rgba(249,115,22,.24)", h:"#64748b", hD:"#334155",
    aD:"#1d4ed8", bD:"#c2410c", cD:"#6d28d9", teal:"#0f766e", red:"#dc2626" };
  /* the faces: the ends orange, then blue, purple, teal, gold, lime, grey. Faces with the same colour are the same size */
  const FC = [[[249,115,22], "#9a3412"], [[59,130,246], "#1e40af"], [[139,92,246], "#5b21b6"], [[20,184,166], "#115e59"], [[234,179,8], "#854d0e"], [[132,204,22], "#3f6212"], [[100,116,139], "#334155"]].map(([c, d]) => ({ c, d }));
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 560 && W > H;
    G.cw = clamp(W * .3, 212, 330); G.iw = clamp(W * .27, 170, 300); G.ih = clamp(H * .3, 96, 170);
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
    return Object.assign({ t:"tx", k:key, h, fs, cls:"mt", c:o.c || COL.ink, o:1, z:3, halo:true, pri:o.pri || 4 }, at(off, n), { alts:o.noAlt ? [] : [at(off * .8, neg), at(off + fs * 1.25, n)] });
  }
  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");
  /* a length marked with arrows, outside the shape */
  function dimSp(key, a, b, n, h, c){ const o = G.u * 1.35; return { t:"dim", k:key, x1:a[0] + n[0] * o, y1:a[1] + n[1] * o, x2:b[0] + n[0] * o, y2:b[1] + n[1] * o, nx:n[0], ny:n[1], h, fs:G.u * .98, c:c || COL.ink, o:1, z:3 }; }
  const tick = (sp, key, a, b) => { const m = mid(a, b), v = norm(sub2(b, a)), n = [-v[1], v[0]], t = G.u * .38; sp.push(lnS(key, [m[0] - n[0] * t, m[1] - n[1] * t], [m[0] + n[0] * t, m[1] + n[1] * t], COL.line, { sw:2.2, z:2 })); };

  /* ---------------- the camera ----------------
     Flat, the net is seen from straight above; folded up, the solid is seen from the front, from one side and a little from
     above. The camera moves between the two as the net folds, so there is only ever one picture. Two fixed views (az −1, 1) */
  const AZ = 31, EL = 25;
  const ss = f => f * f * (3 - 2 * f);
  function camFor(f, az){ const c = ss(clamp(f, 0, 1)), a = az * AZ * D2R * c, e = lerp(90, EL, c) * D2R; return { ca:Math.cos(a), sa:Math.sin(a), ce:Math.cos(e), se:Math.sin(e), w:[-Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)] }; }
  const prj = (p, C) => { const y = p[0] * C.sa + p[1] * C.ca; return [p[0] * C.ca - p[1] * C.sa, y * C.se + p[2] * C.ce]; };
  const extP = L => { const b = bbox(L); return { x0:b.x0, x1:b.x1, y0:b.y0, y1:b.y1, w:Math.max(1e-6, b.x1 - b.x0), h:Math.max(1e-6, b.y1 - b.y0), cx:(b.x0 + b.x1) / 2, cy:(b.y0 + b.y1) / 2 }; };
  const flat1 = L => [].concat(...L);
  /* a net in a box on the board, folded by f: { D, C, P, s } */
  function poseNet(L, f, az, box, o){
    o = o || {};
    const lim = o.lim, D = foldNet(L, f, lim ? Object.fromEntries(Object.entries(lim).map(([k, x]) => [k, lerp(1, x, seg(f, .6, 1))])) : null), C = camFor(f, az), pts = flat1(D.map(x => x.P)).map(p => prj(p, C)), e = extP(pts);
    if(!L._e1){ const D1 = foldNet(L, 1), pp = flat1(D1.map(x => x.P)), a = extP(pp.map(p => prj(p, camFor(1, -1)))), b = extP(pp.map(p => prj(p, camFor(1, 1)))); L._e1 = { w:Math.max(a.w, b.w), h:Math.max(a.h, b.h) }; L._e0 = extP(flat1(L.map(x => x.pts))); }
    const e0 = o.ext0 || L._e0, e1 = L._e1, c = ss(clamp(f, 0, 1)), s0 = Math.min(box.w / e0.w, box.h / e0.h), s1 = Math.min(box.w / e1.w, box.h / e1.h) * .94;
    let s = Math.exp(lerp(Math.log(s0), Math.log(s1), c)); if(!o.ext0 || f > .01) s = Math.min(s, box.w / e.w, box.h / e.h);
    const cx = lerp(e0.cx - L._e0.cx, 0, c) + e.cx, cy = lerp(e0.cy - L._e0.cy, 0, c) + e.cy, X = box.x + box.w / 2, Y = box.y + box.h / 2;
    return { D, C, s, f, az, P:p => { const q = prj(p, C); return [X + (q[0] - cx) * s, Y - (q[1] - cy) * s]; }, M:q => [(q[0] - X) / s + cx, (Y - q[1]) / s + cy] };
  }
  /* which face goes in front of which: only faces that overlap on the board matter */
  function paintOrder(D, C, S2){
    const n = D.length, w = C.w, N = D.map(x => { const v = normal(x.P), d = dot3(v, w); return d < 0 ? v.map(t => -t) : v; }), dep = D.map(x => x.P.reduce((s, p) => s + dot3(p, w), 0) / x.P.length), big = 1e-4 * Math.max(...D.map(x => d3(x.P[0], x.P[1])));
    const Q = D.map(x => x.P.map(p => prj(p, C))), after = D.map(() => new Set());
    const cmp = (i, j) => { /* > 0: j is in front of i */
      const t = (a, b) => { const e = D[b].P.map(p => dot3(sub3(p, D[a].P[0]), N[a])); return Math.abs(dot3(N[a], w)) < .004 ? 0 : e.every(x => x > -big) && e.some(x => x > big) ? 1 : e.every(x => x < big) && e.some(x => x < -big) ? -1 : 0; };
      return t(i, j) || -t(j, i) || (dep[j] - dep[i]) || (j - i);
    };
    for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){ const a = Math.min(Math.abs(polyArea(Q[i])), Math.abs(polyArea(Q[j]))); if(a < 1e-9 || ovArea(Q[i], Q[j]) < 1e-4 * a) continue; if(cmp(i, j) > 0) after[j].add(i); else after[i].add(j); }
    const out = [], left = D.map((x, i) => i);
    while(left.length){ let k = -1; left.forEach((i, z) => { if([...after[i]].every(a => out.includes(a)) && (k < 0 || dep[i] < dep[left[k]])) k = z; }); if(k < 0){ k = 0; left.forEach((i, z) => { if(dep[i] < dep[left[k]]) k = z; }); } out.push(left.splice(k, 1)[0]); }
    return out;
  }
  const mixW = (c, k, sh) => "rgb(" + c.map(x => Math.round(clamp((255 + (x - 255) * k) * sh, 0, 255))).join(",") + ")";
  const LIGHT = nor3([-.35, -.5, 1]);

  /* ---------------- a net or a solid, folded by some amount ----------------
     o: { key, L, sol, pose, hi, known, off, over, fo (fade), labs, names, … } */
  const PLAIN = { c:[202, 148, 84], d:"#6b4a1f" };                                      /* plain card: before folding, the colours would give the answer away */
  function facesSp(sp, o){
    const Z = o.pose, D = Z.D, sol = o.sol, u = G.u, ord = paintOrder(D, Z.C), f = Z.f, used = {};
    o.L.forEach(t => { if(t.par != null){ used[t.f + ":" + t.ce] = 1; used[t.par + ":" + t.pe] = 2; } });
    ord.forEach(i => {
      const x = D[i], F = sol.faces[x.f], c = o.plain ? PLAIN : FC[F.gi % FC.length], n = normal(x.P), d = Math.abs(dot3(n, LIGHT)), sh = lerp(1, clamp(.8 + .24 * d + (dot3(n, Z.C.w) > 0 ? -.05 : .02), .78, 1.03), seg(f, 0, .5));
      const hi = o.hi && o.hi.includes(x.f), dim = o.hi && !hi, off = o.off && o.off.includes(x.f), over = o.over && f > .9 && o.over.includes(x.f);
      sp.push({ t:"fc", k:(o.key || "f") + x.f, pts:x.P.map(p => { const q = Z.P(p), s = o.shift && o.shift[x.f]; return s ? [q[0] + s[0], q[1] + s[1]] : q; }), fill:over ? "url(#hatchR)" : off ? "url(#hatch)" : mixW(c.c, hi ? .62 : dim ? .2 : .4, sh), c:COL.ink, sw:o.sw || 2.3, o:o.o == null ? 1 : o.o, z:0, dash:f < .62,
        ed:x.P.map((p, k) => { const q = used[x.f + ":" + k] || 0; return q === 2 && f >= .62 ? 1 : q; }), soft:o.strip && F.side != null });
    });
    return ord;
  }
  /* an edge of the solid, as two faces share it: is each of them turned towards us? */
  function visOf(o){ const V = {}; o.pose.D.forEach(x => { V[x.f] = dot3(normal(x.P), o.pose.C.w) < -1e-6; }); return V; }
  const edge3 = (D, f, k) => { const x = D.find(y => y.f === f); return x ? [x.P[k], x.P[(k + 1) % x.P.length]] : null; };
  function hiddenEdges(sp, o){
    const V = visOf(o), op = seg(o.pose.f, .93, 1) * (o.o == null ? 1 : o.o); if(op <= 0) return;
    const seen = [];
    o.pose.D.forEach(x => x.P.forEach((p, k) => { const q = x.P[(k + 1) % x.P.length], s = seen.find(e => (d3(e.a, p) < 1e-4 && d3(e.b, q) < 1e-4) || (d3(e.a, q) < 1e-4 && d3(e.b, p) < 1e-4)); if(s) s.v = s.v || V[x.f]; else seen.push({ a:p, b:q, v:V[x.f], k:x.f + "_" + k }); }));
    seen.forEach(e => { if(!e.v){ const a = o.pose.P(e.a), b = o.pose.P(e.b); sp.push(lnS((o.key || "f") + "h" + e.k, a, b, "#475569", { sw:(o.sw || 2.3) * .62, dash:"5 5", o:.62 * op, z:1 })); } });
  }
  const ELAB = { box:[1], rtri:[2], itri:[], trap:[2], rtrap:[2, 3], L:[4, 5], house:[1] };
  const SLAB = { box:[0, 1], rtri:[0, 1, 2], itri:[0, 1], trap:[0, 1, 2], rtrap:[0, 1, 2, 3], L:[0, 1, 4, 5], house:[0, 1, 2] };
  /* a length's words: "?" until it has been worked out */
  function widthLab(j, v){
    const R = S.R, m = R.miss.find(x => x.side === j) || (R.pySides.includes(j) ? { py:1 } : null);
    if(!m) return { h:wU(R.sol.L[j]), c:COL.ink };
    return { h:v.miss ? "?" : wU(HIDE(m.py ? "v:py" : "v:miss", R.sol.L[j])), c:COL.unk };
  }
  function solidLabs(sp, o, v, small){
    const sol = o.sol, Z = o.pose, D = Z.D, u = G.u * (small ? .84 : 1), V = visOf(o), pre = (o.key || "f") + "L", fs = u * .98, op = o.lo == null ? 1 : o.lo;
    const ctr = (() => { const e = extP(flat1(D.map(x => x.P)).map(p => Z.P(p))); return [e.cx, e.cy]; })();
    const sil = (f, k) => { const t = sol.faces[f].E[k].to[0]; return V[f] !== V[t]; };
    const put = (key, f, k, h, c) => { const e = edge3(D, f, k); if(!e) return; const a = Z.P(e[0]), b = Z.P(e[1]), d = norm(sub2(b, a)); let n = [d[1], -d[0]]; if(dot2(n, sub2(mid(a, b), ctr)) < 0) n = [-n[0], -n[1]]; if(!sil(f, k)) n = [-n[0], -n[1]]; sp.push(sideLab(pre + key, a, b, n, h, { c, fs, off:u * .42, pri:5 })); sp[sp.length - 1].o = op; };
    const want = SLAB[sol.s.cs].slice(); if(sol.s.cs === "L" && !v.miss) want.push(2, 3);
    want.forEach(j => { const c = [[j, 0], [j, 2]], e = c.find(([f, k]) => sil(f, k)) || c[0], w = widthLab(j, v); put(j, e[0], e[1], w.h, w.c); });
    /* the length of the prism, along the lowest edge that shows */
    let best = null; for(let j = 0; j < sol.n; j++){ if(!sil(j, 1)) continue; const e = edge3(D, j, 1); if(!e) continue; const y = Z.P(mid3(e[0], e[1]))[1]; if(!best || y > best.y) best = { j, y }; }
    if(best) put("d", best.j, 1, wU(sol.d), COL.ink);
    htLab(sp, o, sol.F, pre + "h", v, op, u);
    if(sol.slant.length === 2) sol.slant.forEach((j, i) => { const e = edge3(D, j, 0); if(e && V[sol.F]) tick(sp, pre + "t" + i, Z.P(e[0]), Z.P(e[1])); });
  }
  const mid3 = (a, b) => a.map((x, i) => (x + b[i]) / 2);
  /* the height of an end, dashed, with its right angle */
  function htLab(sp, o, f, key, v, op, u){
    const F = o.sol.faces[f], x = o.L.at[f], d = o.pose.D.find(y => y.f === f); if(!F.ht || !x || !d) return;
    const T = p => { const q = app(d.M, x.T(p)), z = o.pose.P(q), s = o.shift && o.shift[f]; return s ? [z[0] + s[0], z[1] + s[1]] : z; };
    const a = F.ht[0], b = F.ht[1], L = dist(a, b), n = norm(sub2(b, a)), m = [Math.abs(n[1]), 0], r = L * .13, A = T(a), B = T(b);
    sp.push(lnS(key + ":l", A, B, COL.line, { sw:1.9, dash:"6 5", z:2, o:op }));
    const p1 = T(add2(a, mul2(m, r))), p2 = T(add2(add2(a, mul2(m, r)), mul2(n, r))), p3 = T(add2(a, mul2(n, r)));
    sp.push(lnS(key + ":a", p1, p2, COL.line, { sw:1.5, z:2, o:op }), lnS(key + ":b", p2, p3, COL.line, { sw:1.5, z:2, o:op }));
    const g = norm(sub2(B, A)), nn = Math.abs(g[0]) > Math.abs(g[1]) ? [0, -1] : [1, 0], s = sideLab(key, A, B, nn, wU(F.ht[2]), { c:COL.ink, t:.42, off:u * .28, fs:u * .92, pri:5 }); s.o = op; sp.push(s);
  }
  /* the right-angled triangle that a slope belongs to, on the front end */
  const LEGS = { rtri:p => [[0, 0], [p.a, 0], [0, p.b]], itri:p => [[p.b / 2, 0], [p.b, 0], [p.b / 2, p.h]], rtrap:p => [[p.a, 0], [p.b, 0], [p.a, p.h]], house:p => [[p.w / 2, p.h], [p.w, p.h], [p.w / 2, p.h + p.r]],
    trap:p => p.b > p.a ? [[(p.b + p.a) / 2, 0], [p.b, 0], [(p.b + p.a) / 2, p.h]] : [[p.b, p.h], [(p.a + p.b) / 2, p.h], [p.b, 0]] };
  function legsSp(sp, o){
    const sol = o.sol, x = o.L.at[sol.F], d = o.pose.D.find(y => y.f === sol.F), u = G.u, op = seg(o.pose.f, .93, 1), Q = LEGS[sol.s.cs](sol.s.p).map(p => o.pose.P(app(d.M, x.T([p[0], -p[1]]))));
    sp.push(pgS("leg", Q, { fill:"rgba(13,148,136,.3)", c:"#0f766e", sw:3, z:1, o:op }), lnS("legh", Q[1], Q[2], COL.unk, { sw:4.5, z:2, o:op }));
    if(sol.s.cs === "rtri") return;                                                       /* its legs are marked already */
    const m = sideLab("legt", Q[0], Q[1], sol.s.cs === "trap" && sol.s.p.a > sol.s.p.b ? [0, -1] : [0, 1], wU(sol.legs[0]), { c:"#0f766e", off:u * .32, fs:u * .95, pri:6 }); m.o = op; sp.push(m);
  }
  /* the lengths on an open net: each rectangle's width where there is a free edge, its length once, and an end's own lengths */
  function netLabs(sp, o, v){
    const sol = o.sol, L = o.L, Z = o.pose, u = G.u, used = usedEdges(L), pre = "nL", at = (f, k) => { const x = L.at[f]; return x ? [x.pts[k], x.pts[(k + 1) % x.pts.length]] : null; };
    const pt = (f, p) => { const q = Z.P([p[0], p[1], 0]), s = o.shift && o.shift[f]; return s ? [q[0] + s[0], q[1] + s[1]] : q; };
    const put = (key, f, k, h, c, inn) => { const e = at(f, k); if(!e) return; const P = L.at[f].pts; let n = outDir(e[0], e[1], P); if(inn) n = [-n[0], -n[1]]; sp.push(sideLab(pre + key, pt(f, e[0]), pt(f, e[1]), n, h, { c, off:u * (inn ? .3 : .45), noAlt:inn, pri:inn ? 4.5 : 5 })); };
    for(let j = 0; j < sol.n; j++){
      if(!L.at[j]) continue;
      const w = widthLab(j, v), fr = o.strip ? 2 : [2, 0].find(k => !used.has(j + ":" + k));
      if(S.q.tab === 1 && S.R.miss.some(m => m.side === j)) continue;                /* not marked on the solid either */
      put("w" + j, j, fr == null ? 0 : fr, w.h, w.c, fr == null);
    }
    const dl = [3, 1].map(k => { for(let j = 0; j < sol.n; j++) if(L.at[j] && !used.has(j + ":" + k)) return [j, k]; return null; }).find(Boolean);
    if(dl) put("d", dl[0], dl[1], wU(sol.d), COL.ink);
    if(v.labs === "strip") return;
    const F = sol.faces[sol.F], shown = !(v.known || []).includes(sol.F) || (v.hi && v.hi.includes(sol.F));
    if(L.at[sol.F] && shown){
      F.E.forEach((e, k) => { const j = e.to[0]; if(!used.has(sol.F + ":" + k) && !(v.edge && v.edge[0] === sol.F && v.edge[1] === k) && (ELAB[sol.s.cs].includes(j) || (j === 0))) { const w = widthLab(j, v); put("e" + j, sol.F, k, w.h, w.c); const t = sp[sp.length - 1]; t.pri = 4.2; t.drop = true; } });
      if(o.htOn) htLab(sp, o, sol.F, pre + "h", v, 1, u);
    }
  }
  /* names and areas in the middle of the faces */
  function faceText(sp, o, v){
    const Z = o.pose, sol = o.sol, u = G.u, V = visOf(o), flatOp = 1 - seg(Z.f, .02, .2), solidOp = seg(Z.f, .94, 1);
    Z.D.forEach(x => {
      const F = sol.faces[x.f], pair = o.over && solidOp > 0 && o.over.includes(x.f), op = pair ? (x.f === o.over[1] && V[x.f] ? solidOp : 0) : Math.max(flatOp, V[x.f] ? solidOp : 0); if(op <= .02) return;
      const Q = x.P.map(p => { const q = Z.P(p), s = o.shift && o.shift[x.f]; return s ? [q[0] + s[0], q[1] + s[1]] : q; }), b = bbox(Q), W = b.x1 - b.x0, H = b.y1 - b.y0, off = v.off && v.off.includes(x.f), known = (v.known || []).includes(x.f) && !off;
      const spot = x.P.length > 4 && sol.end === "L-shape" ? roomyIn(Q) : null, c = spot ? spot.p : cenOf(Q), tri = Q.length === 3, room = spot ? [spot.r * 1.9, spot.r * 1.9] : [W * (tri ? .5 : .88), H * (tri ? .5 : .84)];
      let nm = pair && v.names === "letter" ? LET2(o.over) : v.names === "letter" ? LET(x.f) : v.names === "name" ? F.nm : "", val = known ? HIDE("v:g", vs(F.fm[1])) + " " + S.R.u + "²" : "";
      const col = off ? COL.muted : o.plain ? PLAIN.d : FC[F.gi % FC.length].d, ht = F.ht && o.htOn && x.f === sol.F;
      if(val && !ht){ const fs = clamp(Math.min(room[0] / Math.max(1, txW(val, 1, "mt")), room[1] * .5), u * .5, u * 1.25); if(fs * txW(val, 1, "mt") <= room[0] * 1.15) sp.push({ t:"tx", k:"A" + x.f, x:c[0] - (ht ? txW(val, fs, "mt") * .5 + u * .3 : 0), y:c[1] + fs * .34, h:val, fs, a:"middle", cls:"mt", c:col, o:op, z:3, halo:true, pri:3.2, alts:altY(c, fs, H) }); }
      else if(nm){ const w1 = txW(nm, 1, v.names === "letter" ? "mt" : "ui"), fs = clamp(Math.min(room[0] / w1, room[1] * .6), u * .52, v.names === "letter" ? u * 1.5 : u * .92); if(fs * w1 <= room[0] * 1.5) sp.push({ t:"tx", k:"N" + x.f, x:c[0], y:c[1] + fs * .34, h:nm, fs, a:"middle", cls:v.names === "letter" ? "mt" : "ui", c:col, o:op, z:3, halo:true, pri:3, alts:altY(c, fs, H) }); }
    });
  }
  /* other places for words inside a face: a little higher or lower, then smaller too */
  const altY = (c, fs, H) => { const r = Math.max(0, H / 2 - fs * .55); return [.45, .9, -.45, -.9].map(k => ({ y:c[1] + fs * .34 - k * r })).concat([.6, -.6].map(k => ({ y:c[1] + fs * .28 - k * r, fs:fs * .78 }))); };
  /* the roomiest spot inside a shape */
  function roomyIn(Q){
    const b = bbox(Q), D = (p, a, c) => { const d = sub2(c, a), t = clamp(dot2(sub2(p, a), d) / (dot2(d, d) || 1), 0, 1); return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t]); };
    let best = -1, bp = cenOf(Q);
    for(let i = 1; i < 18; i++) for(let j = 1; j < 18; j++){ const p = [b.x0 + (b.x1 - b.x0) * i / 18, b.y0 + (b.y1 - b.y0) * j / 18]; if(!inPoly(Q, p)) continue; const m = Math.min(...Q.map((a, k) => D(p, a, Q[(k + 1) % Q.length]))); if(m > best){ best = m; bp = p; } }
    return { p:bp, r:best };
  }
  /* an edge drawn thick */
  function edgeSp(sp, key, o, f, k, c, h, sw){
    const e = edge3(o.pose.D, f, k); if(!e) return null;
    const s = o.shift && o.shift[f] || [0, 0], a = add2(o.pose.P(e[0]), s), b = add2(o.pose.P(e[1]), s);
    sp.push(lnS(key, a, b, c, { sw:sw || 6, z:2 }));
    if(h){ const Q = o.pose.D.find(x => x.f === f).P.map(p => o.pose.P(p)), m = norm(sub2(b, a)); let n = [m[1], -m[0]]; const C = cenOf(Q); if(dot2(n, sub2(mid(a, b), C)) < 0) n = [-n[0], -n[1]]; sp.push(sideLab(key + "t", a, b, n, h, { c, off:G.u * .5, fs:G.u * 1.08, pri:7 })); }
    return mid(a, b);
  }
  /* what went wrong: an open side (pink) and two faces in the same place (red) */
  function badSp(sp, o, chk){
    const op = seg(o.pose.f, .93, 1); if(op <= 0 || chk.ok) return;
    const map = new Map(); o.pose.D.forEach(x => map.set(x.f, x));
    const now = (f, k) => { const x = map.get(f); return [x.P[k], x.P[(k + 1) % x.P.length]]; };
    const front = chk.gaps.length === 1 && dot3(outOf(chk, chk.gaps[0]), o.pose.C.w) > .02;
    if(chk.gaps.length === 1) sp.push(pgS("gap", chk.gaps[0].map(p => o.pose.P(p)), { fill:front ? "rgba(219,39,119,.2)" : "rgba(219,39,119,.04)", c:COL.unk, sw:front ? 3.4 : 2.4, dash:"7 6", o:op, z:front ? 1 : 2 }));
    else chk.open.forEach((e, i) => { const q = now(e.f, e.k); sp.push(lnS("op" + i, o.pose.P(q[0]), o.pose.P(q[1]), COL.unk, { sw:4.5, dash:"8 6", o:op, z:2 })); });
    if(chk.gaps.length === 1){ const c = cenOf(chk.gaps[0].map(p => o.pose.P(p))); sp.push({ t:"tx", k:"gapT", x:c[0], y:c[1] + G.u * .3, h:front ? "gap" : "gap at the back", fs:G.u * (front ? 1.05 : .85), a:"middle", cls:"ui", c:COL.unk, o:op, z:3, halo:true, pri:6 }); }
  }
  const limOf = chk => { const l = {}; if(chk && !chk.ok) chk.over.forEach(([a, b]) => { l[b] = .86; }); return l; };
  /* a flat piece's direction, out of the solid */
  function outOf(chk, Q){
    const n = normal(Q), mean = P => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
    return dot3(n, sub3(mean(Q), mean(flat1(chk.D.map(x => x.P))))) < 0 ? n.map(x => -x) : n;
  }
  /* the views that show the trouble best: the two faces in the same place (from the front), then the gap (from behind, if it is there) */
  const BACK = 180 / AZ - 1, bestView = (o, L) => L.reduce((b, a) => dot3(o, camFor(1, a).w) > dot3(o, camFor(1, b).w) + .05 ? a : b, L[0]);
  function sideFor(chk){
    if(!chk || chk.ok) return -1;
    if(chk.over.length) return bestView(outOf(chk, chk.D.find(x => x.f === chk.over[0][1]).P), [-1, 1]);
    return chk.gaps.length ? bestView(outOf(chk, chk.gaps[0]), [-1, 1]) : -1;
  }
  const gapView = chk => chk && !chk.ok && chk.gaps.length ? bestView(outOf(chk, chk.gaps[0]), [sideFor(chk), -sideFor(chk), BACK, -BACK]) : sideFor(chk);

  /* ---------------- where the picture goes ---------------- */
  function foldAt(k){ const st = ST[k]; return (st.fold || st.mover) && S.fvs[st.id] != null ? S.fvs[st.id] : st.v.f; }
  function boxAt(k){
    const v = ST[k].v, r = resFor(k), u = G.u, lab = v.labs === "none" ? 1 : v.labs === "cut" && S.R.base && S.R.base.cube ? 1.2 : 2.6, l = u * (lab + .5), rr = u * (lab + .5) + r.right, t = u * (lab * .8 + .7) + r.top, b = u * (lab * .8 + .7) + r.bot;
    let x = l, w = G.W - l - rr;
    if(v.inset && G.wide){ x += G.iw; w -= G.iw; }
    const top = v.inset && !G.wide ? G.ih * .8 : 0, z = 0;
    return { x, y:t + top + z / 2, w:Math.max(60, w), h:Math.max(60, G.H - t - b - top - z) };
  }
  const poseAt = k => ({ f:foldAt(k), box:boxAt(k) });
  const lerpPose = (A, B, e) => ({ f:lerp(A.f, B.f, e), box:{ x:lerp(A.box.x, B.box.x, e), y:lerp(A.box.y, B.box.y, e), w:lerp(A.box.w, B.box.w, e), h:lerp(A.box.h, B.box.h, e) } });

  /* ---------------- the scene for step k, seen in pose p ---------------- */
  function sceneAt(k, p){
    const q = S.q; if(!q || !ST[k] || k === 0) return [];
    p = p || poseAt(k);
    const st = ST[k], v = st.v, R = S.R, sp = [], u = G.u, live = k === S.step;
    G.lv = null; G.edges = [];
    if(v.gal) return declutter(sceneAll(k));
    let sol = R.sol, L = R.L, chk = q.tab === 2 && v.bad ? R.chk : null, ext0 = null;
    if(st.mover){ const M = moverInit(); L = M.L; chk = M.chk && p.f > .5 ? M.chk : null; ext0 = M.ext; }
    if(st.id === "drag"){ liveD(); sol = liveSol(); L = sol._L; }
    const o = { sol, L, plain:v.plain, off:v.off || (st.id === "whichq" ? S.off : null), hi:v.hi, over:chk && !chk.ok ? flat1(chk.over) : null, lim:chk && !chk.ok ? limOf(chk) : null, strip:v.strip, key:"f" };
    let ST2 = null; if(v.strip){ ST2 = stripPlan(sol, L, p.box, st.id === "drag" ? dMax() : sol.d); ext0 = ST2.ext; }
    o.pose = poseNet(L, p.f, S.az, p.box, { lim:o.lim, ext0 });
    if(ST2){ const k1 = o.pose.s * (1 - seg(p.f, 0, .12)); o.shift = Object.fromEntries(Object.entries(ST2.sh).map(([f, d]) => [f, [d[0] * k1, -d[1] * k1]])); }
    if(live) G.lv = o;
    const f = p.f, tab5Hidden = q.tab === 5;
    if(st.mover && S.drag && S.drag.kind === "face" && live) return declutter(sceneDrag(sp, o));
    facesSp(sp, o); hiddenEdges(sp, o);
    if(chk) badSp(sp, o, chk);
    const rest = f < .02 ? 1 : 0, solidOn = f > .98;
    const lab = v.labs;
    if(lab === "solid" && f > .9){ o.lo = seg(f, .93, 1) * (1 - Math.min(1, Math.abs(Math.abs(S.az) - 1) * 3)); if(o.lo > .02) solidLabs(sp, o, v); }
    if(v.legs && f > .9) legsSp(sp, o);
    if((lab === "net" || lab === "strip") && f < .06){ o.htOn = lab === "net" && v.names !== "name" && (!v.known.includes(sol.F) || (v.hi && v.hi.includes(sol.F))); netLabs(sp, o, v); }
    if(lab === "cut" && f < .06) cutLabs(sp, o);
    if(v.strip && f < .06){
      const a = o.pose.P([L._x0, 0, 0]), b = o.pose.P([L._x1, 0, 0]), a2 = o.pose.P([L._x0, sol.d, 0]);
      sp.push(pgS("strip", [a, b, [b[0], a2[1]], a2], { c:COL.ink, sw:3.4, z:1 }));
      const y = u * 1.35; sp.push({ t:"dim", k:"per", x1:a[0], y1:a[1] + y, x2:b[0], y2:b[1] + y, nx:0, ny:1, h:st.id === "drag" || atS(k, "strip") ? wU(HIDE("v:per", sol.per)) : "", fs:u * 1.02, c:COL.aD, o:1, z:3 });
      if(st.id !== "strip"){ const c = [(a[0] + b[0]) / 2, (a[1] + a2[1]) / 2], h = `${vs(sol.per)} × ${vs(sol.d)} = ${HIDE("v:st", vs(rx(sol.per * sol.d)))} ${R.u}²`, fs = clamp(Math.min((b[0] - a[0]) * .7 / txW(h, 1, "mt"), Math.abs(a2[1] - a[1]) * .4), u * .7, u * 1.5); sp.push({ t:"tx", k:"stA", x:c[0], y:c[1] + fs * .34, h, fs, a:"middle", cls:"mt", c:COL.aD, o:1, z:3, halo:true, pri:4, alts:altY(c, fs, Math.abs(a2[1] - a[1])) });
        [sol.F, sol.K].forEach(i => { const P0 = o.pose.D.find(x => x.f === i).P.map(z => add2(o.pose.P(z), o.shift[i])), c1 = cenOf(P0), bb = bbox(P0), t = HIDE("v:g", vs(sol.endA)) + " " + R.u + "²", fs1 = clamp(Math.min((bb.x1 - bb.x0) * .5 / txW(t, 1, "mt"), (bb.y1 - bb.y0) * .4), u * .6, u * 1.1); if((bb.y1 - bb.y0) > u * 1.1) sp.push({ t:"tx", k:"A" + i, x:c1[0], y:c1[1] + fs1 * .34, h:t, fs:fs1, a:"middle", cls:"mt", c:FC[0].d, o:1, z:3, halo:true, pri:3 }); }); }
    } else faceText(sp, o, v);
    /* two edges that join */
    if(v.edge){ const e = sol.faces[v.edge[0]].E[v.edge[1]], h = v.edge[2] ? wU(HIDE("v:len", e.v)) : "?"; edgeSp(sp, "ed1", o, v.edge[0], v.edge[1], COL.unk, h); if(v.edge[2]) edgeSp(sp, "ed2", o, e.to[0], e.to[1], COL.unk); }
    if(v.join && live) joinSp(sp, o);
    if(st.id === "whichq" && live) o.pick = true;
    if(st.mover && live && f < .02) moverSp(sp, o);
    if(v.inset) insetSp(sp, k, v);
    return declutter(sp);
  }
  /* the solid, small, beside its net */
  function insetSp(sp, k, v){
    const u = G.u, r = resFor(k), R = S.R, L = R.base === R.sol ? R.L : layNet(R.base, stripTree(R.base)), lab = v.labs === "net" || v.labs === "none" || v.labs === "strip";
    const box = G.wide ? { x:u * 2.6, y:r.top + u * 2, w:G.iw - u * 3.4, h:Math.min(G.H * .42, G.iw * .95) } : { x:u * 2.8, y:r.top + u * 1.5, w:G.W * .5, h:G.ih - u * 3 };
    const o = { sol:R.sol, L, key:"i", pose:poseNet(L, 1, S.az, box), sw:1.8, off:v.off, hi:v.hi, lo:1 - Math.min(1, Math.abs(Math.abs(S.az) - 1) * 3) };
    facesSp(sp, o); hiddenEdges(sp, o); solidLabs(sp, o, v, true);
    if(v.edge && v.edge[2]) edgeSp(sp, "ie", o, v.edge[0], v.edge[1], COL.unk, null, 5);
    if(v.join && k === S.step && S.sel >= 0){ const e = joinList(R)[S.sel]; if(e) edgeSp(sp, "ie", o, e.f, e.k, COL.unk, null, 5); }
  }
  /* the lengths of the edges on the "Is it a net?" diagram: only the ones that decide it (a wrong size), else the plain sizes */
  function cutLabs(sp, o){
    const sol = o.sol, L = o.L, used = usedEdges(L), Z = o.pose, u = G.u; if(sol.cube && !sol.mod) return;
    if(sol.cube && sol.mod && !sol.mod.wide) return;
    const seen = new Set(), cand = [];
    L.forEach(x => sol.faces[x.f].E.forEach((e, k) => { if(!used.has(x.f + ":" + k)) cand.push({ x, k, v:e.v, wrong:!!sol.faces[x.f].wrong }); }));
    /* a free edge with room beside it, if there is one: not where the words would sit on another face */
    const Pp = p => Z.P([p[0], p[1], 0]), all = L.map(x => ({ f:x.f, Q:x.pts.map(Pp) }));
    cand.forEach(c => { const P = c.x.pts, a = P[c.k], b = P[(c.k + 1) % P.length], n = outDir(a, b, P), m = mid(Pp(a), Pp(b)); c.tight = all.some(z => z.f !== c.x.f && [.7, 1.6, 2.6].some(t => inPoly(z.Q, [m[0] + n[0] * u * t, m[1] + n[1] * u * t]))); });
    cand.sort((a, b) => (b.wrong - a.wrong) || (a.tight - b.tight) || (a.x.f - b.x.f) || ((b.k === 2) - (a.k === 2)));
    cand.forEach(c => { const key = (c.x.f >= sol.n ? "e" : "s") + Math.round(c.v * 100); if(seen.has(key)) return; seen.add(key); const P = c.x.pts, a = P[c.k], b = P[(c.k + 1) % P.length]; sp.push(sideLab("c" + c.x.f + "_" + c.k, Z.P([a[0], a[1], 0]), Z.P([b[0], b[1], 0]), outDir(a, b, P), wU(c.v), { c:COL.ink, pri:4, fs:u * (o.key === "m" ? .8 : .92) })); });
  }

  /* ---------------- which edges join: every edge of the net, once ---------------- */
  function joinList(R){
    const used = usedEdges(R.tree), out = [];
    R.L.forEach(x => R.sol.faces[x.f].E.forEach((e, k) => { if(!used.has(x.f + ":" + k)) out.push({ f:x.f, k, to:e.to, v:e.v }); }));
    return out;
  }
  function joinSp(sp, o){
    const E = joinList(S.R), u = G.u;
    G.edges = E.map((e, i) => { const q = edge3(o.pose.D, e.f, e.k); return { i, a:o.pose.P(q[0]), b:o.pose.P(q[1]) }; });
    if(S.all){ let n = 0; const done = new Set(); E.forEach((e, i) => { if(done.has(i)) return; const j = E.findIndex(g => g.f === e.to[0] && g.k === e.to[1]); done.add(i).add(j); const c = PCOL[n % PCOL.length], t = "abcdefghijklmnop"[n]; n++;
      [i, j].forEach((m, z) => { const g = G.edges[m], cc = cenOf(o.pose.D.find(x => x.f === E[m].f).P.map(p => o.pose.P(p))), d = norm(sub2(cc, mid(g.a, g.b))), p = mid(g.a, g.b); sp.push(lnS("p" + n + z, g.a, g.b, c, { sw:5, z:2 }), { t:"tx", k:"pt" + n + z, x:p[0] - d[0] * u * .75, y:p[1] - d[1] * u * .75 + u * .3, h:t, fs:u, a:"middle", cls:"mt", c, o:1, z:3, halo:true, pri:5 }); }); }); return; }
    if(S.hov >= 0 && S.hov !== S.sel){ const g = G.edges[S.hov]; if(g) sp.push(lnS("hov", g.a, g.b, "#f472b6", { sw:5, z:2, o:.6 })); }
    if(S.sel >= 0 && E[S.sel]){
      const e = E[S.sel], a = edgeSp(sp, "j1", o, e.f, e.k, COL.unk, wU(e.v), 7), b = edgeSp(sp, "j2", o, e.to[0], e.to[1], COL.unk, wU(e.v), 7);
      if(a && b && dist(a, b) > u * 1.5){ const m = mid(a, b), d = norm(sub2(b, a)), n = [-d[1], d[0]], c = cenOf(flat1(o.pose.D.map(x => x.P.map(p => o.pose.P(p))))), g = dist(a, b) * .28 * (dot2(n, sub2(m, c)) < 0 ? -1 : 1), z = add2(m, mul2(n, g));
        sp.push({ t:"raw", k:"jc", z:2, o:1, svg:`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${z[0].toFixed(1)} ${z[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" fill="none" stroke="${COL.unk}" stroke-width="2.4" stroke-dasharray="3 7" stroke-linecap="round"/>` }); }
    }
  }
  const PCOL = ["#db2777", "#2563eb", "#15803d", "#b45309", "#7c3aed", "#0e7490", "#dc2626", "#4d7c0f", "#9d174d", "#1e40af", "#475569", "#a21caf"];

  /* ---------------- making a net: moving faces ---------------- */
  function moverInit(){
    const q = S.q; if(S.mv) return S.mv;
    S.mv = { tree:S.R.tree.map(t => Object.assign({}, t)), sel:-1, docks:[], found:[], chk:null, last:"", said:"" };
    moverLay(S.mv); S.mv.ext = Object.assign({}, S.mv.extT);
    if(q.tab === 3) S.mv.found.push({ key:netKey(S.R.sol, S.mv.tree), tree:S.mv.tree });
    return S.mv;
  }
  function moverLay(M){ M.L = layNet(S.R.sol, M.tree); const P = flat1(M.L.map(x => x.pts));
    /* room for the places a face could go, at least as far as their middles */
    M.tree.forEach(t => { if(t.par != null) docksFor(S.R.sol, M.tree, t.f).forEach(d => P.push(cenOf(d.pts))); }); M.extT = extP(P); }
  function moverSp(sp, o){
    const M = S.mv, u = G.u; if(!M || M.sel < 0) return;
    const x = o.pose.D.find(y => y.f === M.sel); if(!x) return;
    sp.push(pgS("sel", x.P.map(p => o.pose.P(p)), { c:COL.unk, sw:4, z:2 }));
    M.docks.forEach((d, i) => { const P = d.pts.map(p => o.pose.P([p[0], p[1], 0])), c = cenOf(P), on = i === M.dk; sp.push(pgS("dk" + i, P, { fill:on ? "rgba(219,39,119,.22)" : "rgba(219,39,119,.07)", c:COL.unk, sw:on ? 3 : 1.8, dash:"6 5", z:1 })); sp.push({ t:"dot", k:"dd" + i, x:c[0], y:c[1], r:u * .34, c:COL.unk, o:1, z:2 }); });
  }
  function sceneDrag(sp, o){
    const M = S.mv, D = S.drag, mine = kidsOf(M.tree, D.f), dx = D.at[0] - D.p0[0], dy = D.at[1] - D.p0[1];
    const st = Object.assign({}, o, { shift:Object.fromEntries(mine.map(f => [f, [dx, dy]])) });
    facesSp(sp, st);
    M.docks.forEach((d, i) => { const on = i === D.dock; d.all.forEach((a, j) => { if(j && !on) return; sp.push(pgS("dk" + i + "_" + j, a.pts.map(p => o.pose.P([p[0], p[1], 0])), { fill:on ? "rgba(219,39,119,.25)" : "rgba(219,39,119,.07)", c:COL.unk, sw:on ? 3.4 : 1.8, dash:"6 5", z:1 })); }); });
    /* the faces being moved go on top */
    const top = sp.filter(s => s.t === "fc" && mine.includes(+s.k.slice(1))); top.forEach(s => { s.z = 2; s.o = .92; });
    faceText(sp, st, ST[S.step].v);
    return sp;
  }

  /* ---------------- every net at once ---------------- */
  function sceneAll(k){
    const sp = [], sol = S.R.sol, r = resFor(k), u = G.u, A = allNets(sol), n = Math.min(A.length, G.wide ? 54 : 24), W = G.W - u * 1.2, H = G.H - r.top - u * 1.2, L = [];
    let bc = 1, bs = 0; for(let c = 1; c <= n; c++){ const rows = Math.ceil(n / c), s = Math.min(W / c, H / rows * 1.15); if(s > bs){ bs = s; bc = c; } }
    const rows = Math.ceil(n / bc), cw = W / bc, ch = H / rows, found = S.mv ? S.mv.found.map(x => x.key) : [];
    const Ls = A.slice(0, n).map(a => { const x = layNet(sol, a.tree); let b = extP(flat1(x.map(y => y.pts))); const turn = b.h > b.w * 1.15 && cw > ch; if(turn){ x.forEach(y => { y.pts = y.pts.map(p => [p[1], -p[0]]); }); b = extP(flat1(x.map(y => y.pts))); } return { x, b }; });
    const s = Math.min(...Ls.map(z => Math.min((cw - u * .9) / z.b.w, (ch - u * .8) / z.b.h)));
    Ls.forEach((z, i) => {
      const cx = u * .6 + cw * (i % bc + .5) + (i >= bc * (rows - 1) ? (bc * rows - n) * cw / 2 : 0), cy = r.top + u * .6 + ch * (Math.floor(i / bc) + .5), got = found.includes(A[i].key);
      if(got) sp.push({ t:"raw", k:"gb" + i, z:0, o:1, svg:`<rect x="${(cx - cw / 2 + 3).toFixed(1)}" y="${(cy - ch / 2 + 2).toFixed(1)}" width="${(cw - 6).toFixed(1)}" height="${(ch - 4).toFixed(1)}" rx="9" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>` });
      z.x.forEach(y => { const F = sol.faces[y.f]; sp.push({ t:"fc", k:"n" + i + "_" + y.f, pts:y.pts.map(p => [cx + (p[0] - z.b.cx) * s, cy - (p[1] - z.b.cy) * s]), fill:mixW(FC[F.gi % FC.length].c, .5, 1), c:COL.ink, sw:1.3, ed:y.pts.map(() => 0), o:1, z:1 }); });
    });
    return sp;
  }
  /* a small picture of one net, for the list of the ones we have found */
  function thumb(sol, tree, w, h){
    const L = layNet(sol, tree), b = extP(flat1(L.map(x => x.pts))), s = Math.min((w - 6) / b.w, (h - 6) / b.h);
    return `<svg class="thm" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${L.map(x => `<polygon points="${x.pts.map(p => (w / 2 + (p[0] - b.cx) * s).toFixed(1) + "," + (h / 2 - (p[1] - b.cy) * s).toFixed(1)).join(" ")}" fill="${mixW(FC[sol.faces[x.f].gi % FC.length].c, .5, 1)}" stroke="#334155" stroke-width="1" stroke-linejoin="round"/>`).join("")}</svg>`;
  }

  /* ---------------- a longer or shorter prism ---------------- */
  const dMax = () => { const d = S.q.s.d; return Math.max(6, Math.ceil(d * 1.5)); }, dStep = () => isInt(S.q.s.d) ? 1 : .5;
  function liveD(){
    if(S.live) return S.live;
    return (S.live = { d:S.q.s.d });
  }
  function liveSol(){
    const L = liveD(); if(L.sol && L.sol.d === L.d) return L.sol;
    const s = makeSol(Object.assign({}, S.q.s, { d:L.d })); s._L = layNet(s, S.R.tree); markStrip(s, s._L);
    return (L.sol = s);
  }
  /* the strip with an end above and below it, or one on each side: whichever can be drawn bigger */
  function stripPlan(sol, L, box, dm){
    const u = G.u, F = bbox(L.at[sol.F].pts), K = bbox(L.at[sol.K].pts), P = sol.per, x0 = L._x0, x1 = L._x1, ew = F.x1 - F.x0, eh = F.y1 - F.y0, cx = b => (b.x0 + b.x1) / 2, cy = b => (b.y0 + b.y1) / 2;
    const sA = Math.min(box.w / P, (box.h - u * 4.8) / (dm + 2 * eh)), sB = Math.min((box.w - u * 5.4) / (P + 2 * ew), (box.h - u * 3.8) / dm), side = sB > sA * 1.05, s = Math.max(sA, sB);
    if(side){ const gl = u * 3.6 / s, gr = u * 1.8 / s, m = dm / 2; return { side, s, sh:{ [sol.F]:[x0 - gl - ew / 2 - cx(F), m - cy(F)], [sol.K]:[x1 + gr + ew / 2 - cx(K), m - cy(K)] }, ext:extP([[x0 - gl - ew, -u * 1.9 / s], [x1 + gr + ew, dm + u * 1.9 / s]]) }; }
    const g = u * 2.4 / s; return { side, s, sh:{ [sol.F]:[0, -g], [sol.K]:[0, g] }, ext:extP([[Math.min(x0, F.x0), -g - eh], [Math.max(x1, F.x1), dm + g + eh]]) };
  }
  function markStrip(sol, L){ const xs = flat1(L.filter(x => sol.faces[x.f].side != null).map(x => x.pts)).map(p => p[0]); L._x0 = Math.min(...xs); L._x1 = Math.max(...xs); }

  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(kind, W, H){
    const keep = Object.assign({}, G), az = S.az; W = W || 440; H = H || (kind === "net" ? 262 : 240); S.az = -1;
    Object.assign(G, { W, H, u:16.5, wide:true });
    const R = S.R, sol = R.sol, L = kind === "net" ? R.L : layNet(sol, stripTree(sol)), lab = kind === "net" && sol.cube && !sol.mod ? 1 : 2.4, box = { x:16.5 * lab * 1.2, y:16.5 * lab * .8, w:W - 33 * lab * 1.2, h:H - 33 * lab * .8 }, sp = [];
    const o = { sol, L, plain:kind === "net", key:"m", pose:poseNet(L, kind === "net" ? 0 : 1, -1, box) }; facesSp(sp, o);
    if(kind === "net") cutLabs(sp, o); else { hiddenEdges(sp, o); solidLabs(sp, o, { miss:true }); }
    declutter(sp);
    const Y = [[], [], [], [], []]; sp.forEach(s => { const h = renderSprite(s); if(h) Y[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    Object.keys(G).forEach(x => { if(!(x in keep)) delete G[x]; }); Object.assign(G, keep); S.az = az;
    return `<svg class="qFig mini" viewBox="0 0 ${W} ${H}" aria-hidden="true">${Y.map(a => a.join("")).join("")}</svg>`;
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
      let a = mapA.get(b.k);
      if(!a && b.from) a = Object.assign({}, b, b.from);                /* a part that has just been cut starts where it was in the shape */
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "fc" && a.fill !== b.fill){ m.fill2 = a.fill; m.mix = e; }
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(a.svg !== b.svg && b.t === "raw"){ m.svg = e < .5 ? a.svg : b.svg; }
      out.push(m);
    });
    return out;
  }
  /* between two steps both pictures are drawn in the same, in-between pose (how far folded, where on the board), so the net
     really folds; then their sprites are blended */
  function frame(){
    const k = S.step;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const e = ease(S.pr); if(k === 1) return blend([], sceneAt(1), e, false);
    const p = lerpPose(poseAt(k - 1), poseAt(k), e);
    return blend(sceneAt(k - 1, p), sceneAt(k, p), e, false);
  }


  /* ---------------- drawing ---------------- */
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
      /* a face: its colour, then each edge (a cut edge solid, a fold dashed while the net is flat) */
      case "fc": {
        const P = s.pts, d = P.map(p => f1(p[0]) + "," + f1(p[1])).join(" ");
        let h = `<g opacity="${o.toFixed(3)}">` + (s.fill2 && s.mix < 1 ? `<polygon points="${d}" fill="${s.fill2}"/><polygon points="${d}" fill="${s.fill}" opacity="${s.mix.toFixed(3)}"/>` : `<polygon points="${d}" fill="${s.fill}"/>`), a = "", b = "";
        P.forEach((p, k) => { const q = P[(k + 1) % P.length], t = `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; if(s.ed[k] === 0 || (s.ed[k] === 1 && !s.dash)) a += t; else if(s.ed[k] === 1) b += t; });
        if(a) h += `<path d="${a}" stroke="${s.c}" stroke-width="${s.sw}" stroke-linecap="round" fill="none"/>`;
        if(b) h += `<path d="${b}" stroke="${s.c}" stroke-width="${(s.sw * .7).toFixed(2)}" stroke-dasharray="6 5" stroke-linecap="round" fill="none"${s.soft ? ` opacity=".4"` : ""}/>`;
        return h + `</g>`;
      }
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
  const HATCH = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#cbd5e1" stroke-width="4"/></pattern><pattern id="hatchR" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fee2e2"/><path d="M0 0V9" stroke="#f87171" stroke-width="4"/></pattern></defs>`;
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    const L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = HATCH + L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }



  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${(G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  function packPic(R, rounded){
    const n = R.buy, part = R.packs - Math.floor(R.packs); let h = "";
    for(let i = 0; i < n; i++){ const last = i === n - 1; h += `<i class="pk${last && rounded ? " new" : ""}"><b style="height:${last ? (part * 100).toFixed(0) : 100}%"></b></i>`; }
    return `<div class="pks">${h}</div>`;
  }
  const foldVal = () => foldAt(S.step);
  const TURN = `<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 4.2 0 1 1-4-3.6"/><path d="M16 4.6v4h-4"/></svg>`;
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const sol = R.sol, V = S.vote, U = U2(), nF = sol.faces.length;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const turn = chip("turn", 1, TURN + "Turn it");
    const ask = (q1, opts, more) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([v, t]) => chip("vote", v, t, V === String(v) ? " pick" : "")).join("")}${more || ""}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    const slide = `<div class="ovFold"><span>Solid</span><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round((1 - foldAt(k)) * 100)}" data-act="f" aria-label="Fold and open"><span>Net</span></div>`;
    if(id === "facesq") top("facesq", ask("How many faces?", [...new Set([seenOf(sol), nF - 1, nF, nF + 1])].sort((a, b) => a - b).map(n => [n, n]), turn));
    else if(id === "netq") top("netq", ask("Is it a net?", [["yes", "Yes"], ["no", "No"]]));
    else if(id === "join"){
      const E = joinList(R), e = S.sel >= 0 ? E[S.sel] : null;
      top("join", `<div class="ovRow"><span class="ovAsk${e && !S.all ? " good" : ""}">${S.all ? "Edges with the same letter join" : e ? `These two edges join: both ${wU(e.v)}` : "Click any edge of the net"}</span>${chip("all", 1, S.all ? "Hide the letters" : "Show every pair", S.all ? " on" : "")}</div>`);
    }
    else if(id === "lenq"){ const e = lenEdge(R), v = sol.faces[e.f].E[e.k].v, o = [...new Set(sol.L.filter((x, j) => !R.miss.some(m => m.side === j)).concat(sol.d))].filter(x => x !== v).slice(0, 3).concat(v).sort((a, b) => a - b); top("lenq", ask("The pink edge is…", o.length > 1 ? o.map(x => [x, wU(x)]) : [[v, wU(v)], [rx(v * 2), wU(rx(v * 2))]])); }
    else if(id === "play") top("play", `<div class="ovRow">${slide}${turn}</div>`);
    else if(id === "manyq") top("manyq", ask("Different nets:", manyOpts(allNets(sol).length)));
    else if(id === "move"){
      const M = moverInit(), f = foldAt(k), up = (S.fvT != null ? S.fvT : f) > .5, ok = M.chk && M.chk.ok, done = f > .98;
      const say = up ? !done ? "Folding it up…" : ok ? (M.said === "new" ? "It closes up: a new net ✓" : M.said === "old" ? "It closes up, but we already have this one" : "It closes up: it is a net ✓") : M.chk && M.chk.over.length ? `${LET2(M.chk.over[0])} land in the same place` : "It doesn't close: some edges don't meet" : M.note || (M.sel >= 0 ? M.docks.length ? `Drag ${LET(M.sel)}, or click a pink place for it` : `${LET(M.sel)} doesn't fit anywhere else` : "Drag a face to another edge");
      top("move", `<div class="ovRow"><span class="ovAsk${up && done ? ok ? " good" : " bad" : ""}">${say}</span>${chip("fold", 1, up ? "Open it again" : "Fold it up", up ? "" : " go")}${up ? turn : chip("mreset", 1, "Start again")}</div>`);
      if(q.tab === 3){
        const n = allNets(sol).length, L = M.found, mx = G.wide ? 12 : 6, w = G.wide ? Math.floor((G.cw - 58) / 3) : 46;
        side("found", cardWrap(`<div class="ovNote">Nets found: <b class="fnd">${L.length}</b> of ${n}</div><div class="thms">${L.slice(-mx).map(x => thumb(sol, x.tree, w, G.wide ? 46 : 36)).join("")}</div>${L.length > mx ? `<div class="ovNote">and ${L.length - mx} more</div>` : ""}`), G.u * 7);
      }
    }
    else if(id === "whichq"){
      const L = S.off.map(i => sol.faces[i].nm), ok = S.chk && S.off.slice().sort().join() === q.off.slice().sort().join();
      top("whichq", `<div class="ovRow"><span class="ovAsk${S.chk ? ok ? " good" : " bad" : ""}">${S.chk ? ok ? "Yes: those are the ones ✓" : "Not quite: read the question again" : L.length ? `Not covered: ${list(L)}` : "Click any face that isn't covered"}</span>${chip("check", 1, "Check", " go")}</div>`);
    }
    else if(id === "ans"){ const t = R.G.map(g => vs(g.tot)).join(" + "); top("ans", big(`${t}${R.G.length > 1 ? ` = <span class="cG">${HIDE("v:sa", vs(R.sa))}</span>` : ""}${un2()}`)); }
    else if(id === "strip2") top("strip2", big(`${vs(rx(sol.per * sol.d))} + 2 × ${vs(sol.endA)} = <span class="cG">${HIDE("v:sa", vs(R.sa))}</span>${un2()} &nbsp;<span class="ovNote good">the same ✓</span>`));
    else if(id === "drag"){
      const d = liveD().d, P = sol.per, up = (S.fvT != null ? S.fvT : foldAt(k)) > .5;
      side("live", cardWrap(`<div class="ovNote">Length: <b style="color:var(--unk)">${wU(d)}</b></div><input class="ovRange" type="range" min="${dStep()}" max="${dMax()}" step="${dStep()}" value="${d}" data-act="d" aria-label="Change the length"><div class="ovLabs"><span>${vs(dStep())}</span><span>${vs(dMax())}</span></div>` +
        (!G.wide ? `<div class="ovBig" style="font-size:1.12em">${vs(P)} × <span class="cUnk">${vs(d)}</span> + 2 × ${vs(sol.endA)} = <span class="cG">${vs(rx(P * d + 2 * sol.endA))}</span>${un2()}</div>` : `<div class="ovNote" style="margin-top:.5em">The strip</div><div class="ovBig">${vs(P)} × <span class="cUnk">${vs(d)}</span> = ${vs(rx(P * d))}</div><div class="ovNote">The two ends</div><div class="ovBig">2 × ${vs(sol.endA)} = ${vs(rx(2 * sol.endA))}</div><div class="ovNote">Surface area</div><div class="ovBig" style="font-size:1.15em"><span class="cG">${vs(rx(P * d + 2 * sol.endA))}</span>${un2()}</div>`) + `<div class="ovNote good" style="margin:.2em 0 .5em">1 ${R.u} longer: ${vs(P)} ${U} more</div>${chip("fold", 1, up ? "Open it out" : "Fold it up")}`), G.u * 15);
    }
    else if(q.tab === 5 && ["packs", "buyq", "buy"].includes(id) || id === "cost" && q.cover){
      const pk = CTX[q.c].pk, seen = atS(k, "buy"), s2 = isInt(R.packs * 100) ? vs(R.packs) : fx(R.packs, 2);
      if(id === "buyq") top("buyq", ask("Buy…", [[R.buy - 1, R.buy - 1], [R.buy, R.buy], [R.buy + 1, R.buy + 1]]));
      side("packs", cardWrap(`<div class="ovNote">Each ${pk} covers ${vs(q.cover)} m²</div>${packPic(R, seen)}<div class="ovBig" style="font-size:1.12em">${HIDE("v:packs", s2)} ${pk}s${seen ? ` &rarr; buy <span class="cG">${HIDE("v:buy", R.buy)}</span>` : ""}</div>` + (id === "cost" ? `<div class="ovBig" style="font-size:1.12em">${R.buy} × ${money(q.price)} = <span class="cG">${HIDE("v:cost", money(R.cost))}</span></div>` : "")), G.u * 9);
    }
    else if(id === "cost") top("cost", big(`${vs(R.sa)} × ${vs(q.rate)} = <span class="cG">${HIDE("v:cost", money(R.cost))}</span>`));
    else if(id === "fin") top("fin", `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * 1.6).toFixed(0)}px"><span class="cG">${q.rate || q.cover ? HIDE("v:cost", money(R.cost)) : `${HIDE("v:sa", vs(R.sa))}${un2()}`}</span></span>${turn}</div>`);
    else if(id === "all") top("all", `<div class="ovRow"><span class="ovAsk">${allNets(sol).length > (G.wide ? 54 : 24) ? `${G.wide ? 54 : 24} of the ${allNets(sol).length} nets` : `All ${allNets(sol).length} nets`}${S.mv && S.mv.found.length > 1 ? `: we found ${S.mv.found.length} of them` : ""}</span></div>`);
    else if(st.turn) top("turn", `<div class="ovRow">${turn}</div>`);
    return out;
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
  const isFlat = () => foldVal() < .02 && S.fvT == null;
  function liveKind(){
    if(!atRest() || !S.q) return "";
    const st = ST[S.step];
    if(st.id === "join") return "edge";
    if(st.id === "whichq") return "pick";
    if(st.mover) return isFlat() ? "face" : "folded";
    if(st.id === "drag") return "len";
    if(st.fold) return "fold";
    return "";
  }
  const segD = (p, a, b) => { const d = sub2(b, a), t = clamp(dot2(sub2(p, a), d) / (dot2(d, d) || 1), 0, 1); return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t]); };
  function hitEdge(p){ let best = -1, bd = 1e9; (G.edges || []).forEach(e => { const d = segD(p, e.a, e.b); if(d < bd){ bd = d; best = e.i; } }); return bd < Math.max(16, G.u) ? best : -1; }
  function hitFace(p){ const o = G.lv; if(!o) return -1; for(let i = o.pose.D.length - 1; i >= 0; i--){ const x = o.pose.D[i]; if(inPoly(x.P.map(z => o.pose.P(z)), p)) return x.f; } return -1; }
  function setFold(v){ S.fvs[ST[S.step].id] = clamp(v, 0, 1); S.fvT = null; draw(); }
  function toggleFold(){
    const st = ST[S.step]; if(!st || !(st.fold || st.mover)) return;
    const f = foldVal(), up = (S.fvT != null ? S.fvT : f) > .5, to = up ? 0 : 1;
    if(st.mover){ const M = moverInit(); M.sel = -1; M.docks = []; M.note = ""; if(to){ M.chk = checkNet(S.R.sol, M.tree); M.said = ""; S.azT = sideFor(M.chk); if(f < .02) S.az = S.azT; } else S.azT = -1; }
    if(reduceMotion){ S.fvs[st.id] = to; S.fvT = null; folded(); draw(); return; }
    S.fvT = to; wake();
  }
  /* the net has finished folding or opening */
  function folded(){
    const st = ST[S.step]; if(!st || !st.mover) return;
    const M = S.mv, f = foldVal();
    if(f < .5){ M.chk = null; return; }
    if(M.chk && M.chk.ok){ const key = netKey(S.R.sol, M.tree); if(S.q.tab === 3){ if(M.found.some(x => x.key === key)) M.said = M.last === key ? "new" : "old"; else { M.found.push({ key, tree:M.tree }); M.said = "new"; M.last = key; } } }
  }
  function turnIt(){ const c = S.mv && S.mv.chk && ST[S.step].mover ? S.mv.chk : S.q.tab === 2 && ST[S.step].v.bad ? S.R.chk : null, a = sideFor(c), b = gapView(c); S.azT = c && !c.ok && b !== a ? (S.azT === a ? b : a) : S.azT > 0 ? -1 : 1; if(reduceMotion){ S.az = S.azT; draw(); } else wake(); }
  function selFace(f){
    const M = moverInit(); M.note = "";
    if(f < 0 || M.sel === f){ M.sel = -1; M.docks = []; M.dk = -1; return; }
    if(M.tree.find(t => t.f === f).par == null){ M.sel = -1; M.docks = []; M.note = `${LET(f)} stays on the table: move another face`; return; }
    M.sel = f; M.docks = docksFor(S.R.sol, M.tree, f); M.dk = -1;
  }
  function putFace(d, from){
    const M = S.mv, old = {}; M.L.forEach(x => { old[x.f] = x.pts.map(p => p.slice()); });
    if(from) Object.keys(from).forEach(f => { old[f] = from[f]; });
    M.tree = d.tree; M.sel = -1; M.docks = []; M.dk = -1; M.chk = null; M.note = ""; moverLay(M);
    if(reduceMotion) M.ext = Object.assign({}, M.extT); else { M.gl = { old, t:0, on:d.all.map(a => a.f) }; wake(); }
  }
  function moverReset(){ S.mv.tree = S.R.tree.map(t => Object.assign({}, t)); S.mv.sel = -1; S.mv.docks = []; S.mv.note = ""; S.mv.chk = null; moverLay(S.mv); if(reduceMotion) S.mv.ext = Object.assign({}, S.mv.extT); wake(); }
  HOOK.on("oio", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!kind) return;
    const p = boardPt(e);
    if(kind === "edge"){ const i = hitEdge(p); if(i >= 0){ e.preventDefault(); S.all = false; S.sel = S.sel === i ? -1 : i; draw(); } return; }
    if(kind === "pick"){ const f = hitFace(p); if(f >= 0){ e.preventDefault(); pickFace(f); } return; }
    if(kind === "face"){
      const M = moverInit();
      if(M.sel >= 0){ const o = G.lv, i = M.docks.findIndex(d => inPoly(d.pts.map(z => o.pose.P([z[0], z[1], 0])), p)); if(i >= 0){ e.preventDefault(); putFace(M.docks[i]); draw(); return; } }
      const f = hitFace(p); if(f < 0){ selFace(-1); draw(); return; }
      e.preventDefault();
      const root = M.tree.find(t => t.f === f).par == null; if(root){ selFace(f); draw(); return; }
      const was = M.sel === f; M.docks = docksFor(S.R.sol, M.tree, f);
      S.drag = { kind:"face", f, p0:p, at:p, dock:-1, was, c:cenOf(G.lv.pose.D.find(x => x.f === f).P.map(z => G.lv.pose.P(z))) };
      $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); draw();
    }
  });
  HOOK.on("oio", "boardWrap", "pointermove", e => {
    const p = boardPt(e), D = S.drag;
    if(D && D.kind === "face"){
      D.at = p; const o = G.lv, c = add2(D.c, sub2(p, D.p0)); let bd = 1e9, b = -1;
      S.mv.docks.forEach((d, i) => { const z = cenOf(d.pts.map(t => o.pose.P([t[0], t[1], 0]))), r = Math.min(dist(z, c), inPoly(d.pts.map(t => o.pose.P([t[0], t[1], 0])), p) ? 8 : 1e9); if(r < bd){ bd = r; b = i; } });
      const Q = bbox(o.pose.D.find(x => x.f === D.f).P.map(z => o.pose.P(z))); D.dock = dist(p, D.p0) > 8 && bd < Math.max(34, .6 * Math.min(Q.x1 - Q.x0, Q.y1 - Q.y0)) ? b : -1; draw(); return;
    }
    const kind = liveKind(), over = !e.target.closest(".ov");
    if(kind === "edge"){ const i = over ? hitEdge(p) : -1; if(i !== S.hov){ S.hov = i; draw(); } $("boardWrap").classList.toggle("pointer", i >= 0); $("boardWrap").classList.remove("grab"); return; }
    const f = over && (kind === "pick" || kind === "face") ? hitFace(p) : -1;
    $("boardWrap").classList.toggle("pointer", kind === "pick" && f >= 0); $("boardWrap").classList.toggle("grab", kind === "face" && f >= 0);
  });
  HOOK.on("oio", "boardWrap", "pointerleave", () => { if(S.hov >= 0){ S.hov = -1; draw(); } });
  function endDrag(ok){
    const D = S.drag; if(!D) return; S.drag = null; $("boardWrap").classList.remove("grabbing");
    const M = S.mv, o = G.lv;
    if(dist(D.at, D.p0) <= 8){ if(D.was) selFace(-1); else { M.sel = -1; selFace(D.f); } }
    else {
      const mine = kidsOf(M.tree, D.f), a = o.pose.M(D.p0), b = o.pose.M(D.at), dx = sub2(b, a), from = {}; mine.forEach(f => { from[f] = M.L.at[f].pts.map(p => add2(p, dx)); });
      if(ok && D.dock >= 0) putFace(M.docks[D.dock], from);
      else { M.docks = []; M.sel = -1; if(!reduceMotion) M.gl = { old:from, t:0, on:mine }; }
    }
    draw(); wake();
  }
  HOOK.on("oio", "boardWrap", "pointerup", () => endDrag(true));
  HOOK.on("oio", "boardWrap", "pointercancel", () => endDrag(false));
  function pickFace(f){ S.chk = false; S.off = S.off.includes(f) ? S.off.filter(x => x !== f) : S.off.concat(f); draw(); }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "edge"){ const n = joinList(S.R).length; S.all = false; S.sel = S.sel < 0 ? (dir > 0 ? 0 : n - 1) : (S.sel + dir + n) % n; }
    else if(kind === "fold") setFold(rx(foldVal() + dir * (big ? .25 : .1)));
    else if(kind === "len"){ const L = liveD(); L.d = clamp(rx(L.d + dir * dStep() * (big ? 2 : 1)), dStep(), dMax()); }
    else if(kind === "face"){ const M = moverInit(), F = M.tree.filter(t => t.par != null).map(t => t.f).sort((a, b) => a - b), i = F.indexOf(M.sel), j = i < 0 ? (dir > 0 ? 0 : F.length - 1) : (i + dir + F.length) % F.length; M.sel = -1; selFace(F[j]); }
    else if(kind === "pick"){ const n = S.R.sol.faces.length; S.cur = S.cur == null ? (dir > 0 ? 0 : n - 1) : (S.cur + dir + n) % n; }
    else return false;
    draw(); return true;
  }
  /* the choices on top of the board */
  HOOK.on("oio", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act;
    if(act === "vote"){ S.vote = b.dataset.v; draw(); }
    else if(act === "turn") turnIt();
    else if(act === "fold") toggleFold();
    else if(act === "all"){ S.all = !S.all; S.sel = -1; draw(); }
    else if(act === "mreset"){ moverReset(); draw(); }
    else if(act === "check"){ S.chk = true; draw(); }
  });
  HOOK.on("oio", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(!r) return; if(r.dataset.act === "f") setFold(1 - r.value / 100); else { liveD().d = +r.value; draw(); } });
  HOOK.on("oio", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("oio", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("oio", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  function handTick(dt){
    let busy = false;
    /* folding and opening by hand */
    if(S.fvT != null && ST[S.step] && !S.tw){
      const id = ST[S.step].id, f = foldAt(S.step), t = S.fvT; S.fu = (S.fu == null ? 0 : S.fu) + dt / 1900;
      if(S.f0 == null) S.f0 = f;
      if(S.fu >= 1){ S.fvs[id] = t; S.fvT = S.fu = S.f0 = null; folded(); } else { S.fvs[id] = lerp(S.f0, t, ease(S.fu)); }
      busy = true;
    } else S.fu = S.f0 = null;
    /* turning the solid to its other view */
    if(S.az !== S.azT){ const d = S.azT - S.az, m = dt / 420; S.az = Math.abs(d) <= m ? S.azT : S.az + Math.sign(d) * m; busy = true; }
    /* a face gliding into place, and the board making room for the new net */
    const M = S.mv;
    if(M && !S.drag){
      if(M.gl){ M.gl.t += dt / 320; if(M.gl.t >= 1) M.gl = null; busy = true; }
      const kk = 1 - Math.exp(-dt / 130); let mv = false;
      Object.keys(M.extT).forEach(p => { const d = M.extT[p] - M.ext[p]; if(Math.abs(d) > 1e-3){ M.ext[p] += d * kk; mv = true; } else M.ext[p] = M.extT[p]; });
      if(mv) busy = true;
    }
    return busy;
  }
  function preDraw(){
    /* a wrong net is folded towards the side with two faces in the same place, then turned to show the gap */
    { const id = curId(), was = S.azK; if(id !== was){ S.azK = id; const c = S.R.chk; if(id === "fold" && was !== "why") S.az = S.azT = sideFor(c); else if(id === "fold") S.azT = sideFor(c); else if(id === "why") S.azT = gapView(c); else if(was === "fold" || was === "why" || (ST[S.step].mover && !(foldVal() > .5))) S.azT = -1; if(reduceMotion) S.az = S.azT; } }
  }
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get AREA_C(){ return AREA_C; },
      get AZ(){ return AZ; },
      get BACK(){ return BACK; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COST_C(){ return COST_C; },
      get CS(){ return CS; },
      get CTX(){ return CTX; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get EL(){ return EL; },
      get ELAB(){ return ELAB; },
      get EPS(){ return EPS; },
      get FC(){ return FC; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get I34(){ return I34; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LEGS(){ return LEGS; },
      get LET(){ return LET; },
      get LET2(){ return LET2; },
      get LIGHT(){ return LIGHT; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NETS(){ return NETS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMW(){ return NUMW; },
      get OVS(){ return OVS; },
      get PC(){ return PC; },
      get PCOL(){ return PCOL; },
      get PI(){ return PI; },
      get PLAIN(){ return PLAIN; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SLAB(){ return SLAB; },
      get SOLS(){ return SOLS; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TRIP(){ return TRIP; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get U2(){ return U2; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get allNets(){ return allNets; },
      get altY(){ return altY; },
      get an(){ return an; },
      get angOf(){ return angOf; },
      get app(){ return app; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get badSp(){ return badSp; },
      get bbox(){ return bbox; },
      get bestView(){ return bestView; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get checkNet(){ return checkNet; },
      get clamp(){ return clamp; },
      get clean(){ return clean; },
      get clipArea(){ return clipArea; },
      get convex(){ return convex; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get cutLabs(){ return cutLabs; },
      get d3(){ return d3; },
      get dMax(){ return dMax; },
      get dStep(){ return dStep; },
      get decQ(){ return decQ; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get docksFor(){ return docksFor; },
      get dot2(){ return dot2; },
      get dot3(){ return dot3; },
      get dpOf(){ return dpOf; },
      get dupDocks(){ return dupDocks; },
      get ease(){ return ease; },
      get edge3(){ return edge3; },
      get edgeSp(){ return edgeSp; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get even(){ return even; },
      get extP(){ return extP; },
      get f1(){ return f1; },
      get faceText(){ return faceText; },
      get facesSp(){ return facesSp; },
      get finC(){ return finC; },
      get flat1(){ return flat1; },
      get flatOK(){ return flatOK; },
      get foldAt(){ return foldAt; },
      get foldNet(){ return foldNet; },
      get foldVal(){ return foldVal; },
      get folded(){ return folded; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gapView(){ return gapView; },
      get gcd(){ return gcd; },
      get group(){ return group; },
      get groupsOf(){ return groupsOf; },
      get half(){ return half; },
      get halfH(){ return halfH; },
      get handTick(){ return handTick; },
      get hiddenEdges(){ return hiddenEdges; },
      get hintKey(){ return hintKey; },
      get hitEdge(){ return hitEdge; },
      get hitFace(){ return hitFace; },
      get hitQ(){ return hitQ; },
      get htLab(){ return htLab; },
      get hyp(){ return hyp; },
      get icon(){ return icon; },
      get inPoly(){ return inPoly; },
      get insetSp(){ return insetSp; },
      get isCube(){ return isCube; },
      get isFlat(){ return isFlat; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get joinList(){ return joinList; },
      get joinSp(){ return joinSp; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get kidsOf(){ return kidsOf; },
      get land(){ return land; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layNet(){ return layNet; },
      get layoutBoard(){ return layoutBoard; },
      get legsSp(){ return legsSp; },
      get lenEdge(){ return lenEdge; },
      get lerp(){ return lerp; },
      get lerpPose(){ return lerpPose; },
      get limOf(){ return limOf; },
      get list(){ return list; },
      get liveD(){ return liveD; },
      get liveKind(){ return liveKind; },
      get liveSol(){ return liveSol; },
      get lnS(){ return lnS; },
      get loops(){ return loops; },
      get m3(){ return m3; },
      get makeNet(){ return makeNet; },
      get makeQ(){ return makeQ; },
      get makeSol(){ return makeSol; },
      get manyOpts(){ return manyOpts; },
      get markStrip(){ return markStrip; },
      get mid(){ return mid; },
      get mid3(){ return mid3; },
      get mini(){ return mini; },
      get mixW(){ return mixW; },
      get mkS(){ return mkS; },
      get modify(){ return modify; },
      get money(){ return money; },
      get morph(){ return morph; },
      get moverInit(){ return moverInit; },
      get moverLay(){ return moverLay; },
      get moverReset(){ return moverReset; },
      get moverSp(){ return moverSp; },
      get mul2(){ return mul2; },
      get nameGroup(){ return nameGroup; },
      get netKey(){ return netKey; },
      get netLabs(){ return netLabs; },
      get netRatio(){ return netRatio; },
      get nor3(){ return nor3; },
      get norm(){ return norm; },
      get normal(){ return normal; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get okSolid(){ return okSolid; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get orderTree(){ return orderTree; },
      get outDir(){ return outDir; },
      get outOf(){ return outOf; },
      get ovArea(){ return ovArea; },
      get ovFor(){ return ovFor; },
      get packPic(){ return packPic; },
      get paintOrder(){ return paintOrder; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickFace(){ return pickFace; },
      get pl(){ return pl; },
      get plain(){ return plain; },
      get polyArea(){ return polyArea; },
      get poseAt(){ return poseAt; },
      get poseNet(){ return poseNet; },
      get preDraw(){ return preDraw; },
      get prj(){ return prj; },
      get putFace(){ return putFace; },
      get qKey(){ return qKey; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rndNet(){ return rndNet; },
      get rndSolid(){ return rndSolid; },
      get rndStrip(){ return rndStrip; },
      get roomyIn(){ return roomyIn; },
      get rotAbout(){ return rotAbout; },
      get rx(){ return rx; },
      get same(){ return same; },
      get save(){ return save; },
      get sceneAll(){ return sceneAll; },
      get sceneAt(){ return sceneAt; },
      get sceneDrag(){ return sceneDrag; },
      get seenOf(){ return seenOf; },
      get seg(){ return seg; },
      get segD(){ return segD; },
      get selFace(){ return selFace; },
      get setFold(){ return setFold; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideFor(){ return sideFor; },
      get sideLab(){ return sideLab; },
      get snapTo(){ return snapTo; },
      get solName(){ return solName; },
      get solidLabs(){ return solidLabs; },
      get ss(){ return ss; },
      get storySig(){ return storySig; },
      get stripOf(){ return stripOf; },
      get stripPlan(){ return stripPlan; },
      get stripTree(){ return stripTree; },
      get sub2(){ return sub2; },
      get sub3(){ return sub3; },
      get sumT(){ return sumT; },
      get thumb(){ return thumb; },
      get tick(){ return tick; },
      get tipOf(){ return tipOf; },
      get toggleFold(){ return toggleFold; },
      get triOf(){ return triOf; },
      get triple(){ return triple; },
      get tsp(){ return tsp; },
      get turnIt(){ return turnIt; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get unitW(){ return unitW; },
      get usedEdges(){ return usedEdges; },
      get visLen(){ return visLen; },
      get visOf(){ return visOf; },
      get vs(){ return vs; },
      get wU(){ return wU; },
      get widthLab(){ return widthLab; },
      get workFit(){ return workFit; }
  };
})(HOOK);

/* =====================================================================
   PICTURES (tools/area-a-quiz/pics.js; shared with the worksheets).
   Nearly every picture is the teaching tool's own board (ePic); here are
   the marks added on top of one: an edge of a net in pink, and lettered
   edges to choose from.
   ===================================================================== */
const AP = (() => {
  const PINK = "#db2777", INK = "#0f172a";
  /* the faces of a net as they are drawn: { face id: its corners on the board } */
  const facesOf = sp => { const F = {}; sp.forEach(s => { if(s.t === "fc" && s.pts && /^f\d+$/.test(s.k)) F[+s.k.slice(1)] = s.pts; }); return F; };
  const cen = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  /* the edge k of a face, and a point just outside it */
  function edge(F, f, k, off){
    const P = F[f], a = P[k], b = P[(k + 1) % P.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = cen(P), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let n = [(b[1] - a[1]) / L, (a[0] - b[0]) / L]; if((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
    return { a, b, m, n, at:[m[0] + n[0] * off, m[1] + n[1] * off] };
  }
  /* marks: [{ f, k, h (a letter, or "" for the pink edge), pink }] */
  function edgeMarks(sp, u, marks){
    const F = facesOf(sp), out = [];
    marks.forEach((m, i) => { if(!F[m.f]) return; const e = edge(F, m.f, m.k, u * .95), c = m.pink ? PINK : INK;
      out.push({ t:"ln", k:"em" + i, x1:e.a[0], y1:e.a[1], x2:e.b[0], y2:e.b[1], c, sw:m.pink ? 6 : 4, o:1, z:3 });
      if(m.h) out.push({ t:"tx", k:"et" + i, x:e.at[0], y:e.at[1] + u * .4, h:m.h, fs:u * 1.25, a:"middle", cls:"ui", c, o:1, z:3, halo:true }); });
    return out;
  }
  return { facesOf, edgeMarks, edge };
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
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQT = v => `${vsN(v)}²`;
/* ---------------- exact areas, a + bπ ---------------- */
const PIN = Math.PI;
const SH = ENG.slh, XE = SH;                            /* a + bπ, as Slant Heights writes it */
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
const exT = e => XE ? XE.exTxt(e) : vsN(e.a);
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷=≈]) (?=[\d(½¼¾π⅓⅔$])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m³|cm³|mm³|m²|cm²|mm²|m|cm|mm|mL|L|kL)(?![a-zA-Z²³])/g, "$1\u00a0$2");
const PIH = `<b class="piS">π</b>`;

/* =====================================================================
   THE TOOLS' OWN PICTURES, DRAWN SMALL: a tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. Each engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false, picNo = 0;
/* an engine with nothing done yet: no votes, no cuts, no face moved, no surface chosen */
const FRESH = { vote:null, live:null, drag:null, tw:null, cuts:() => [], sel:-1, hov:-1, mv:null, fvs:() => ({}), fvT:null, fu:null, f0:null, off:() => [], chk:false, cur:null, all:false, az:-1, azT:-1, azK:"", play:false, face:null, hv:null, cf:() => ({}), pick:null, vt:null, vw:0 };
/* which way the solid is seen from: Slant Heights looks a little lower at the solids in a context */
const viewOf = (key, S) => { if(key === "slh") [S.cz, S.ce] = S.q.tab === 5 ? [-31, 13] : [-31, 24]; };
function freshen(S){ Object.keys(FRESH).forEach(k => { if(k in S || k === "azK") S[k] = typeof FRESH[k] === "function" ? FRESH[k]() : FRESH[k]; }); }
function ePic(key, mq, setO, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, alt:false }, setO || {});
  S.q = mq; S.R = o.R || E0.derive(mq);
  freshen(S); viewOf(key, S); if(key === "oio") E0.markStrip(S.R.sol, S.R.L);
  const W = o.W || 460, H = o.H || 250;
  /* o.hide: the masks this picture is drawn with (a value shown as x, or left off), as if it were the model before checking */
  const keepMQ = MQ, keepSC = SCN; MQ = o.hide ? Object.assign({ settled:false }, o.hide) : null; SCN = o.scn || null;
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    if(o.live) S.live = Object.assign({}, o.live);
    if(o.v) E0.ST[k] = Object.assign({}, E0.ST[k], { v:Object.assign({}, E0.ST[k].v, o.v) });
    Object.assign(G, { W, H, u:o.u || 12.5, wide:!!o.wide, iw:Math.round(W * .3), ih:Math.round(H * .36), cw:150, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.reorder ? E0.reorder(E0.sceneAt(k).slice()) : E0.sceneAt(k).slice(), L = [[], [], [], [], []];
    if(o.add) sp.push(...o.add(E0, sp));
    if(o.fix) o.fix(sp, E0);                             /* a label moved to where this picture has room for it */
    sp.forEach(s => { if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; SCN = keepSC;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(out && o.sub) out = o.sub(out);
  if(!out) return "";
  if(E0.HATCH && out.includes("url(#hatch")) out = E0.HATCH + out;
  /* a clipping shape, a shaded ball or a pattern belongs to its own picture: two pictures on a page never share one */
  if(out.includes("url(#")){ const n = "e" + (++picNo); [...new Set([...out.matchAll(/<(?:clipPath|radialGradient|pattern) id="([^"]+)"/g)].map(m => m[1]))].forEach(id => { out = out.split(`id="${id}"`).join(`id="${id}${n}"`).split(`url(#${id})`).join(`url(#${id}${n})`); }); }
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
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" style="--mw:${Math.round(vb[2] * 1.45)}px" role="img" aria-label="${esc(o.aria || "The figures for this question")}">${out}</svg>`;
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
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|°|degrees?|times)$/i;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in every box.", pi:"Type the exact area with π in it, like 36π or 48 + 9π. Use the π key, or type pi.",
  line:"Click one of the lines on the solid first, then check.", cf:"Choose for every surface, then check." };
/* =====================================================================
   QUESTIONS — the figures and the areas come from the teaching tools'
   own question makers and derive, so the answer, the working and the
   model agree. An item:
   { cat, eng ("slh"; "oio" or "uri" on the Mixed page; or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking: a step id, or "<ans" for the one before the answer), start
   (the step it opens on), only (the only steps it has), set (the tool's
   settings for the model), show / mask (values let through or changed
   until the question is checked), tips / asks (a step's words, or what the
   board asks, said this question's way), scn (changes to the tool's picture: see
   sceneFor), after (the model waits until the
   question is checked), hf (the height to choose first: { want, ask, no:{ line: why not }, ok }),
   keepLive (steps the student works on the board), noGate (the board IS the question’s picture: it is there at every level),
   q (the question), pic (a picture on the card), lines (the answer line,
   with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop || "<ans", start:o.start || null, only:o.only || null, set:o.set || null, mask:o.mask || null, show:o.show || null, scn:o.scn || null, tips:o.tips || null, asks:o.asks || null, hf:o.hf || null,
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
  let t = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, "").replace(/(\d+(?:\.\d+)?)²/g, "($1*$1)").replace(/\)²/g, ")*1^").replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => VUL1[c]).replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "(" + Math.PI + ")");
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
/* an area or a volume, asked for in one of its forms: a plain number, a decimal, or exactly, in terms of π.
   Sweet and Mild give decimals; from Medium the exact form is mixed in with them (Jeff, 23 Dec 2026) */
const formFor = (level, e) => !hasPi(e) ? "num" : level === "sweet" || level === "mild" ? "d1" : pick(["pi", "pi", "d1", "d2"]);
const FORMQ = { num:"", d1:" Give your answer to 1 decimal place.", d2:" Give your answer to 2 decimal places.", pi:` Give the exact answer, in terms of ${PIH}.` };
function AREA(o){
  const uW = o.unitW || o.unit, e = o.e, form = o.form || formFor(o.level, e), pi = form === "pi", dp = form === "d1" ? 1 : form === "d2" ? 2 : null, v = exV(e);
  const it = ONE(Object.assign({}, o, { e, pi, dp, ans:pi || dp == null ? (hasPi(e) ? v : e.a) : v, q:o.q + FORMQ[form], unit:o.unit, pre:o.pre || "Area =",
    set:Object.assign({}, o.set || {}, { ans:pi ? "pi" : "both", dp:dp || 1 }), stop:o.stop,
    why:() => NBQ(o.why() + (hasPi(e) ? pi ? (o.exact0 ? "" : ` The exact answer is ${exT(e)} ${uW}.`) : ` On the calculator, ${exT(e)} ≈ ${SH.fx(v, dp)} ${uW}.` : "")) }));
  it.form = form; return it;
}
/* surfaces to sort, on the card: each counts ("y") or doesn't ("n"); labs: the two buttons' words */
function SORTQ(o, rows, labs){ return itemOf(Object.assign({ noGate:true, same:true }, o), [], stepOf(o.cat, "cf", { rows:o.keep ? rows.map(([h, a]) => ({ h, a })) : shuffle(rows).map(([h, a]) => ({ h, a })), labs:labs || ["Counts", "Leave out"], picks:{}, why:() => NBQ(o.why()) })); }
/* the answer is made on the board: a line clicked on the solid */
function BOARDQ(o, t, extra){ return itemOf(Object.assign({ work:true, same:true }, o), [], stepOf(o.cat, t, Object.assign({ why:() => NBQ(o.why()) }, extra || {}))); }
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, stop, start, view, o) => Object.assign({ eng, mq, R, stop, start, view, same:true }, o || {});
/* a big number, with a narrow space for thousands from five digits */
const vsL = x => SH.vs(x);
/* a square root in a sentence: the root is drawn */
const radify = h => String(h).replace(/√\(([^()<]*)\)/g, (m, a) => SH.RAD(a)).replace(/√([\d.\u202F]+)/g, (m, a) => SH.RAD(a));
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* =====================================================================
   SLANT HEIGHTS (scope sla) — Slant Heights (ENG.slh), tab 1 (and tab 2
   for a rectangular pyramid's two slant heights, at Spicy only). Click
   the height on the solid; which height a job needs; the right triangle
   inside; Pythagoras for a slant height, a perpendicular height, a side,
   a radius or a slant edge; which working; could it be?; spot the
   mistake; heights in context; and two triangles in a row.
   ===================================================================== */
const sSet = { num:"whole", giv:"r", s1:"mix", sf:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", slg:"h" };
const sNum = level => level === "sweet" ? "whole" : level === "mild" ? pick(["whole", "whole", "dec", "any"]) : pick(["dec", "any", "any", "whole"]);
const sGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
const sU = R => R.u + "²";
function sQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const q = SH.makeQ(tab, Object.assign({}, sSet, { num:sNum(level), giv:sGiv(level) }, o.set || {})); if(!q) continue;
    if(o.u) q.u = o.u;
    if(!SH.okQ(q).ok || (o.ok && !o.ok(q, SH.derive(q)))) continue;
    return q;
  }
  return null;
}
const kindS = q => q.c || q.k || (q.cl ? "cl" : "op");
const sModel = (q, R, stop, start, o) => modelOf("slh", q, R, stop, start, "Slant Heights", Object.assign({ key:"sh:" + q.tab + kindS(q) }, o || {}));
const sPic = (q, step, o) => ePic("slh", q, (o || {}).set || {}, step || "solid", Object.assign({ aria:"The solid for this question", H:250, u:15 }, o || {}));
const an1 = w => `${/^([aeiou]|8|11|18)/i.test(String(w)) ? "an" : "a"} ${w}`;
/* a length as given: exact, or its square root */
const sL = L => SH.lt(L), sN = vsL;
const nmS = q => q.k === "co" ? "cone" : q.k === "re" ? "rectangular pyramid" : "square pyramid";
/* ---------- the height comes first: which line, why not the others ---------- */
const NOL = co => ({ h:`That line goes straight down inside the ${co ? "cone" : "pyramid"}: it is the perpendicular height.`, l:`That line goes down the outside, ${co ? "from the point to the edge" : "down the middle of a face"}: it is the slant height.`, e:co ? "That line goes across the base: it is the radius." : "That line goes to a corner, where two faces meet: it is the slant edge." });
const preL = (co, want, ask, ok, more) => { const no = Object.assign(NOL(co), more || {}); delete no[want]; return { hf:{ want, ask, ok, no }, keepLive:["lineq"], start:"lineq", asks:{ line:ask.replace(/^.*?(Click [^.:]*)[.:].*$/, "$1").replace(/<\/?b>/g, ""), next:() => MQ && MQ.preOK ? `<span class="cG">✓ ${{ l:"The slant height", h:"The perpendicular height", e:"The slant edge" }[want]}</span>` : "Not that line. Choose again." } }; };
/* the slant edge's label goes to its right, where nothing else is drawn when the slant height isn't; t: what it says */
const edgeLab = t => (sp, E0) => { const L = sp.find(s => s.k === "Le"), i = sp.findIndex(s => s.k === "Ve"), u = E0.G.u; if(i >= 0) sp.splice(i, 1); if(!L) return; const p = [L.x1 + (L.x2 - L.x1) * .66, L.y1 + (L.y2 - L.y1) * .66]; sp.push({ t:"tx", k:"Ve", x:p[0] + u * .55, y:p[1] + u * .3, h:t, fs:u * .98, a:"start", cls:"mt", c:t === "?" ? "#db2777" : E0.LC.e, o:1, z:3, halo:true }); };
const heightQ = (sp, E0) => { const L = sp.find(s => s.k === "Lh"), u = E0.G.u; if(L) sp.push({ t:"tx", k:"Vh", x:L.x1 - u * .5, y:L.y1 + (L.y2 - L.y1) * .56, h:"?", fs:u * 1.05, a:"end", cls:"mt", c:"#db2777", o:1, z:3, halo:true }); };
/* does this level choose the height first? (Sweet and Mild) */
const first = level => level === "sweet" || level === "mild";
/* ---------- the working, in words ---------- */
const sq1 = L => L.ex ? `${sN(L.v)}²` : SH.vq(L.sq);
function pyW(T, u, dp, nm){ const [a, b, s] = T.sq2, n = SH.vq(T.n); return `${nm}² = ${sq1(a)} ${s} ${sq1(b)} = ${n}, and √${n} ${T.u.ex ? `= ${sN(T.u.v)}` : `≈ ${SH.fx(T.u.v, dp || 1)}`}, so it is ${T.u.ex ? "" : "about "}${T.u.ex ? sN(T.u.v) : SH.fx(T.u.v, dp || 1)} ${u}.`; }
const FNM = q => ({ l:"slant height", h:"perpendicular height", b:q.k === "co" ? "radius" : "side of the base", e:"slant edge", le:"slant height" })[q.find];
function hWork(q, R, dp){
  const T = R.T, f = q.find, co = q.k === "co", u = R.u, half = f !== "b" && !co ? `Half of ${sN(2 * T.B.v)} is ${sN(T.B.v)}. ` : co && q.giv === "d" && f !== "b" ? `The radius is ${sN(2 * R.r)} ÷ 2 = ${sN(R.r)} ${u}. ` : "";
  if(f === "b" && !co) return pyW(T, u, dp, "Half of the side") .replace(/, so it is .*$/, "") + `. The whole side is 2 × √${SH.vq(T.n)} ${R.sur ? "≈" : "="} ${R.sur ? SH.fx(R.val, dp || 1) : sN(R.val)} ${u}.`;
  return half + pyW(T, u, dp, cap(FNM(q)));
}
/* wrong lengths that come from a known mistake */
function hSlips(q, R){
  const out = [], add = (x, msg) => { if(x > 0 && isFinite(x)) out.push({ x, msg }); }, T = R.T, A = T.A.v, B = T.B.v, C = T.C.v, f = q.find, co = q.k === "co", W = 2 * B, who = { l:"slant height", h:"perpendicular height", b:"bottom side", e:"slant edge", le:"slant height" }[f], sr = x => x > 0 ? Math.sqrt(x) : 0;
  if(T.un === "C"){
    const big = `The ${who} is the longest side of the right triangle, so add the squares.`;
    add(sr(Math.abs(A * A - B * B)), big); add(sr(A * A + W * W), co ? `${sN(W)} ${R.u} is the diameter. The right triangle uses the radius.` : `${sN(W)} ${R.u} is the whole side. The right triangle only goes to the middle: use half of it.`); add(A + B, "Square each length first, add, then take the square root."); add(A * A + B * B, `That is the ${who} squared. Take the square root.`); add(A, `That is the ${f === "e" ? "slant" : "perpendicular"} height. The ${who} is longer.`);
  } else if(T.un === "A"){
    const long = f === "le" ? "slant edge" : "slant height";
    add(sr(C * C + B * B), `The ${long} is the longest side of the right triangle, so take away.`); add(sr(C * C - W * W), co ? `${sN(W)} ${R.u} is the diameter. The right triangle uses the radius.` : `${sN(W)} ${R.u} is the whole side. The right triangle only goes to the middle: use half of it.`); add(sr(C * C + W * W), `The ${long} is the longest side of the right triangle, so take away. And use ${co ? "the radius" : "half of the side"}.`); add(C * C - B * B, `That is the ${who} squared. Take the square root.`); add(C - B, "Square each length first, take away, then take the square root.");
  } else {
    const k = co ? 1 : 2; if(!co) add(B, "That is only half of the side: from the middle of the base to the edge. The whole side is twice as long."); else add(2 * B, "That is the diameter. The question asks for the radius.");
    add(k * sr(C * C + A * A), "The slant height is the longest side of the right triangle, so take away."); add(sr(C * C + A * A), "The slant height is the longest side of the right triangle, so take away."); add(k * (C - A), "Square each length first, take away, then take the square root."); add(B * B, "Take the square root."); add(4 * B, "Did you double twice?"); add(B / 2, "The triangle’s bottom side is half of the base, so double it.");
  }
  return out;
}
/* a length to find, as a box: exact, or to 1 or 2 decimal places */
const dpFor = (level, sur) => !sur ? null : level === "medium" || level === "spicy" ? pick([1, 1, 2]) : 1;
const dpQ = dp => dp == null ? "" : ` Give your answer to ${dp === 1 ? "1 decimal place" : dp + " decimal places"}.`;
function kn(q, R){
  const u = R.u, co = q.k === "co", bs = co ? q.giv === "d" ? `its diameter is ${sN(2 * R.r)} ${u}` : `its radius is ${sN(R.r)} ${u}` : `each side of its base is ${sN(R.w)} ${u}`, H = `its perpendicular height is ${sN(R.h.v)} ${u}`, L = `its slant height is ${sN(R.l.v)} ${u}`;
  const p = { l:[H, bs], h:[L, bs], b:[H, L], e:[L, bs], le:[`its slant edge is ${sN(R.e.v)} ${u}`, bs] }[q.find];
  return `${cap(p[0])}, and ${p[1]}.`;
}
/* ---------- click a height on the solid (Sweet and Mild) ---------- */
function hLine(level, want, k0){
  want = want || pick(["l", "h"]); const k = k0 || pick(["sq", "co"]), co = k === "co", q = sQ(1, "sweet", { set:{ s1:k, sf:"l" } }); if(!q) return null; const R = SH.derive(q), nm = { l:"slant height", h:"perpendicular height", e:co ? "radius" : "slant edge" }[want], no = NOL(co); delete no[want];
  return BOARDQ(sModel(q, R, "lineq", "lineq", { cat:"sh-line", key:"line" + want + k, only:["solid", "lineq", "names"], keepLive:["lineq"], view:"Click a line on the solid", tips:{ lineq:`Three lengths are drawn on this ${co ? "cone" : "pyramid"}. Click the ${nm}.` }, asks:{ line:`Click the ${nm}`, next:() => { const s = MQ && MQ.steps[0]; return s && s.tried && E && s.tried === E.S.pick && !s.last ? "Choose another line" : s && s.last ? `<span class="cG">✓ ${cap(nm)}</span>` : "Now press Check"; } },
    q:`Three lengths are drawn on this ${nmS(q)}. Click the <b>${nm}</b>.`,
    why:() => ({ l:`The slant height goes down the outside, ${co ? "in a straight line from the point to the edge of the base" : "down the middle of a face, at right angles to the edge of the base"}.`, h:`The perpendicular height goes straight down inside, from the top to the ${co ? "centre" : "middle"} of the base.`, e:co ? "The radius goes from the centre of the base to its edge." : "The slant edge goes from the top to a corner, where two faces meet." })[want] }), "line", { want, no });
}
/* ---------- which height does the job need? ---------- */
const JOBH = {
  l:[["pyr", "The path of an ant that walks straight up the middle of one side of a glass pyramid, from the ground to the top"], ["pyr", "The height of one of the four triangles of canvas in a square pyramid tent"], ["co", "The length you need to find how much card is in a party hat"], ["co", "The path of rain down the outside of a cone-shaped roof, from the point to the gutter"], ["pyr", "A ladder that lies flat on one side of a pyramid roof, straight up the middle from the gutter to the top"]],
  h:[["pyr", "A pole that stands in the middle of a square pyramid tent and holds up the top"], ["co", "The space above a shelf that a traffic cone needs to stand on it"], ["co", "The depth of the water in the middle of a cone-shaped paper cup when it is full"], ["pyr", "How far the top of a stone pyramid is above the ground"], ["co", "How high above the ground a drone is when it lands on the very top of a cone of sand"]],
  e:[["pyr", "A metal strip over the line where two sides of a pyramid roof meet, from the top to a corner"], ["pyr", "A rope along the canvas of a pyramid tent, from the top straight to a corner of its floor"], ["pyr", "A string of beads glued along a line that goes from the top of a pyramid to a corner of its base"]]
};
function hJob(level, w0){
  const w = w0 || pick(level === "sweet" ? ["l", "h"] : level === "mild" ? ["l", "h", "e"] : ["e", "l", "h"]), i = rnd(0, JOBH[w].length - 1), [sh, t] = JOBH[w][i], co = sh === "co", O = ["The perpendicular height", "The slant height", co ? "The radius" : "The slant edge"], r = { h:0, l:1, e:2 }[w];
  const q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q);
  return MC(sModel(q, R, "names", "names", { cat:"sh-job", key:"job" + w + i, only:["solid", "names"], view:"Three lengths, three names", after:true, q:`Which length is this? <b>${t}.</b>`, opts:O, right:r, keep:true, whys:[w === "l" ? "That one is inside the solid. This is on the outside." : w === "e" ? "That one is inside the solid." : null, w === "h" ? "That one goes down the outside, so it is longer." : w === "e" ? "That one goes down the middle of a side, not to a corner." : null, co ? "That only goes across the base." : "That one goes to a corner."],
    why:() => ({ l:`It goes down the outside, ${co ? "from the point to the edge" : "in the middle of a side"}: the slant height.`, h:"It goes straight up and down, in the middle: the perpendicular height.", e:"It goes from the top to a corner: the slant edge." })[w] }));
}
/* ---------- the bottom side of the right triangle inside ---------- */
function hHalf(level){
  const co = Math.random() < .35, q = sQ(1, level, { set:{ s1:co ? "co" : "sq", sf:"l", num:level === "sweet" ? "whole" : "dec", giv:"d" } }); if(!q) return null; const R = SH.derive(q), T = R.T, W = 2 * T.B.v;
  return ONE(sModel(q, R, co ? "ask" : "tri", "solid", { cat:"sh-half", key:"half" + kindS(q), only:["solid", "ask", "rad", "tri"], unit:R.u, pre:"Length =", ans:T.B.v, dp:null, q:`The perpendicular height and the slant height are two sides of a right triangle inside this ${nmS(q)}. ${co ? `Its diameter is ${sN(W)} ${R.u}.` : `Each side of its base is ${sN(W)} ${R.u}.`} How long is the bottom side of the triangle?`, pic:sPic(q, "ask", { v:{ tri:1, noB:true }, set:{} }),
    slips:[{ x:W, msg:co ? "That goes all the way across. The triangle starts at the centre." : "That is the whole side. The triangle goes from the middle of the base to the edge." }, { x:W / 4, msg:"Halve it once, not twice." }, { x:2 * W, msg:"Halve it, don’t double it." }], why:() => `The triangle goes from the ${co ? "centre" : "middle"} of the base to the edge, so its bottom side is half: ${sN(W)} ÷ 2 = ${sN(T.B.v)} ${R.u}.` }));
}
/* ---------- find a length ---------- */
const CATF = { l:"sh-find", h:"sh-perp", b:"sh-base", e:"sh-edge", le:"sh-edge" };
function hFind(level, find, k0, o){
  o = o || {}; const k = k0 || (find === "e" || find === "le" ? "sq" : pick(["sq", "sq", "co"])), co = k === "co", dc = level === "sweet" ? 0 : 1;
  const q = sQ(1, level, { set:Object.assign({ s1:k, sf:find === "l" ? "l" : find === "e" || find === "le" ? "e" : "o" }, o.num ? { num:o.num } : {}), ok:(x, R) => x.find === find && SH.dpOf(R.w || 0) <= 1 && (find !== "le" || R.e.ex) }); if(!q) return null;
  const R = SH.derive(q), nm = FNM(q), dp = dpFor(level, R.sur), stop = "sl", P = first(level) && (find === "l" || find === "h") ? preL(co, find, `Click the <b>${nm}</b> on the ${co ? "cone" : "pyramid"}: it is the length you have to find.`, `That is the ${nm}. Now find how long it is.`) : {};
  return ONE(sModel(q, R, stop, "solid", Object.assign({ cat:CATF[find], key:"f" + find + k, unit:R.u, pre:`${cap(nm)} =`, ans:R.val, dp, q:`Find the ${nm} of this ${nmS(q)}. ${kn(q, R)}${dpQ(dp)}`, pic:sPic(q, "ask"), slips:hSlips(q, R), show:level === "sweet" ? ["half"] : null, set:{ dp:dp || 1 }, why:() => hWork(q, R, dp) }, P)));
}
/* ---------- which working? ---------- */
const IT = s => `<i class="mv">${s}</i>`;
function hWhich(level){
  const f = pick(level === "mild" ? ["l", "h"] : level === "medium" ? ["h", "e", "l"] : ["e", "le", "h"]), k = f === "e" || f === "le" ? "sq" : pick(["sq", "co"]), co = k === "co", q = sQ(1, "sweet", { set:{ s1:k, sf:f === "l" ? "l" : f === "h" ? "o" : "e", giv:co ? "d" : "r" }, ok:x => x.find === f }); if(!q) return null;
  const R = SH.derive(q), T = R.T, a = sN(T.A.v), b = sN(T.B.v), w = sN(2 * T.B.v), c = sN(T.C.v), L = IT({ l:"l", h:"h", e:"e", le:"l" }[f]) + "²", nm = FNM(q);
  const A = T.A.v, B = T.B.v, C = T.C.v, half = co ? "the radius" : "half of the side", O = T.un === "C" ? { o:[`${a}² + ${b}²`, `${a}² + ${w}²`, `${a}² − ${b}²`, `${a}² + ${b}`], v:[A * A + B * B, A * A + 4 * B * B, A * A - B * B, A * A + B], y:[null, `The right triangle uses ${half}.`, `The ${nm} is the longest side, so add.`, "Both lengths have to be squared."] } : { o:[`${c}² − ${b}²`, `${c}² + ${b}²`, `${c}² − ${w}²`, `(${c} − ${b})²`], v:[C * C - B * B, C * C + B * B, C * C - 4 * B * B, (C - B) * (C - B)], y:[null, `The ${f === "le" ? "slant edge" : "slant height"} is the longest side, so take away.`, `The right triangle uses ${half}.`, "Square each length first, then take away."] };
  return MC(sModel(q, R, "tri", "solid", { cat:"sh-which", key:"which" + f + k, vals:O.v, two:true, q:`Which working finds the ${nm} of this ${nmS(q)}? ${kn(q, R)}`, pic:sPic(q, "ask"), opts:O.o.map(t => `${L} = ${t}`), whys:O.y, why:() => hWork(q, R, 1) }));
}
/* ---------- could it be? ---------- */
function hCould(level){
  const f = pick(["l", "h"]), co = Math.random() < .5, sh = co ? "cone" : "square pyramid", x = rnd(7, 18), u = "cm";
  const O = f === "l" ? [x + rnd(1, 4), x, x - rnd(1, 3), Math.round(x / 2)] : [x - rnd(1, 4), x, x + rnd(1, 3), 2 * x]; if(new Set(O).size < 4) return null; const L = O.slice().sort((a, b) => a - b), r = L.indexOf(O[0]);
  const q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q);
  return MC(sModel(q, R, "names", "names", { cat:"sh-could", key:"could" + f, only:["solid", "names"], view:"Three lengths, three names", after:true, row:true, keep:true, q:`The ${f === "l" ? "perpendicular" : "slant"} height of ${an1(sh)} is ${x} ${u}. Which of these could be its ${f === "l" ? "slant" : "perpendicular"} height?`, opts:L.map(v => `${v} ${u}`), right:r, whys:L.map(v => v === O[0] ? null : v === x ? "They could only be equal if the base had no width." : f === "l" ? "The slant height leans over, so it has further to go: it is longer." : "The perpendicular height goes straight down, so it is shorter."),
    why:() => `The slant height is the longest side of the right triangle inside, so it is always longer than the perpendicular height. Only ${O[0]} ${u} is ${f === "l" ? "more" : "less"} than ${x} ${u}.` }));
}
function hOrder(level){
  const q = sQ(1, "sweet", { set:{ s1:"sq", sf:"l" } }); if(!q) return null; const R = SH.derive(q), n = ["perpendicular height", "slant height", "slant edge"], J = a => a.map(i => n[i]).join(", then ");
  return MC(sModel(q, R, "names", "names", { cat:"sh-could", key:"order", only:["solid", "names"], view:"Three lengths, three names", q:"A right square pyramid has a perpendicular height, a slant height and a slant edge. Which list goes from the shortest to the longest?", opts:[J([0, 1, 2]), J([1, 0, 2]), J([0, 2, 1]), J([2, 1, 0])].map(cap), whys:[null, "The slant height leans over, so it is longer than the perpendicular height.", "The slant edge goes further out, to a corner, so it is the longest.", "That is from the longest to the shortest."],
    why:() => "The perpendicular height goes straight down. The slant height leans out to the middle of an edge, and the slant edge leans out even further, to a corner." }));
}
/* ---------- spot the mistake ---------- */
function hMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["whole", "root"] : level === "mild" ? ["whole", "add", "root"] : level === "medium" ? ["whole", "add", "edge", "dbl"] : ["edge", "dbl", "add", "whole"]);
  const f = k === "whole" || k === "root" || k === "edge" ? "l" : k === "add" ? "h" : "b", co = k === "whole" && Math.random() < .4, q = sQ(1, "sweet", { set:{ s1:co ? "co" : "sq", sf:f === "l" ? "l" : "o", giv:co ? "d" : "r" }, ok:x => x.find === f }); if(!q) return null;
  const R = SH.derive(q), T = R.T, u = R.u, A = T.A.v, B = T.B.v, C = T.C.v, n = sN, M = (text, opts) => MC(sModel(q, R, "tri", "solid", { cat:"sh-mis", key:"m:" + k, two:true, q:text + " What went wrong?", pic:sPic(q, "ask"), opts, why:() => hWork(q, R, 1) }));
  if(k === "whole") return M(`To find the slant height of this ${nmS(q)}, ${who} writes ${n(A)}² + ${n(2 * B)}².`, [co ? `${n(2 * B)} ${u} is the diameter: use the radius, ${n(B)} ${u}` : `The triangle only goes to the middle: use half of ${n(2 * B)} ${u}`, "Nothing: that is right", "The squares should be taken away", co ? "It should use the distance around the circle" : `It should use 4 × ${n(2 * B)} ${u}`]);
  if(k === "root") return M(`To find the slant height of this pyramid, ${who} writes ${n(A)}² + ${n(B)}² = ${n(rd(C * C, 4))}, so the slant height is ${n(rd(C * C, 4))} ${u}.`, ["The square root is missing", "Nothing: that is right", `It should use ${n(2 * B)} instead of ${n(B)}`, "The squares should be taken away"]);
  if(k === "add") return M(`To find the perpendicular height of this pyramid, ${who} writes ${n(C)}² + ${n(B)}².`, ["The slant height is the longest side, so take away", "Nothing: that is right", `It should use ${n(2 * B)} instead of ${n(B)}`, `It should be ${n(C)} − ${n(B)}`]);
  if(k === "dbl") return M(`To find a side of the base, ${who} writes ${n(C)}² − ${n(A)}² = ${n(rd(B * B, 4))}, so each side is ${n(B)} ${u}.`, [`${n(B)} ${u} is only half of a side`, "Nothing: that is right", "The squares should be added", `The answer should be ${n(rd(B * B, 4))} ${u}`]);
  /* the slant edge measured, instead of the slant height */
  const e = Math.hypot(C, B);
  return M(`${who} measures ${SH.fx(e, 1)} ${u} from the top of this pyramid to a corner of its base, and uses it as the height of a triangle.`, ["That is the slant edge. The height of a triangle goes down its middle", "Nothing: that is right", "It should be halved", "It should be the perpendicular height instead"]);
}
/* ---------- in context (a sketch is part of the work, so there is no picture on the card) ---------- */
const HCTX = {
  climb:{ k:"sq", f:"l", t:(q, R, n) => `A glass pyramid is ${n(R.h.v)} m high. Its base is a square with sides ${n(R.w)} m long. A window cleaner climbs straight up the middle of one side, from the ground to the top. How far is that?` },
  roof:{ k:"co", f:"l", t:(q, R, n) => `The roof of a round tower is a cone. It is ${n(R.h.v)} m high and ${n(2 * R.r)} m wide. How far is it from the point of the roof, down the outside, to its edge?` },
  pole:{ k:"sq", f:"h", t:(q, R, n) => `A tent is a square pyramid. Each side of its floor is ${n(R.w)} m long, and it is ${n(R.l.v)} m from the top, down the middle of a side, to the ground. How long is the pole in the middle?` },
  cup:{ k:"co", f:"h", u:"cm", t:(q, R, n) => `A paper cup is a cone. It is ${n(2 * R.r)} cm wide at the top, and it is ${n(R.l.v)} cm from its rim straight down the side to its point. How deep is it?` },
  sand:{ k:"co", f:"b", t:(q, R, n) => `A pile of sand is a cone. It is ${n(R.h.v)} m high, and its side is ${n(R.l.v)} m long from the top to the ground. What is the radius of the pile?` },
  strip:{ k:"sq", f:"e", t:(q, R, n) => `The roof of a hut is a square pyramid. Each side of its base is ${n(R.w)} m long, and its slant height is ${n(R.l.v)} m. A metal strip goes from the top to one corner. How long is it?` },
  floor:{ k:"sq", f:"b", t:(q, R, n) => `A tent is a square pyramid. Its pole is ${n(R.h.v)} m long, and it is ${n(R.l.v)} m from the top, down the middle of a side, to the ground. How long is each side of its floor?` }
};
function hCtx(level, c0){
  const c = c0 || pick(level === "mild" ? ["climb", "roof", "pole"] : level === "medium" ? ["climb", "roof", "pole", "cup"] : ["sand", "strip", "floor", "cup"]), D = HCTX[c], small = D.u !== "cm";
  const q = sQ(1, level, { u:D.u || "m", set:{ s1:D.k, sf:D.f === "l" ? "l" : D.f === "e" ? "e" : "o", num:pick(["dec", "any"]), giv:"d" }, ok:(x, R) => x.find === D.f && (small ? Math.max(R.w || 2 * R.r, R.l.v) <= 13 : R.l.v <= 16) }); if(!q) return null;
  const R = SH.derive(q), dp = dpFor(level, R.sur);
  return ONE(sModel(q, R, "sl", "solid", { cat:"sh-ctx", key:"ctx" + c, unit:R.u, pre:"Length =", ans:R.val, dp, q:D.t(q, R, sN) + " Sketch it first." + dpQ(dp), slips:hSlips(q, R), set:{ dp:dp || 1 }, why:() => hWork(q, R, dp) }));
}
/* ---------- two triangles in a row (Spicy) ---------- */
function hTwo(level, k0){
  const k = k0 || pick(["edge", "perp"]), n = sN, dp = 1;
  if(k === "edge"){
    const q = sQ(1, "sweet", { set:{ s1:"sq", sf:"l", num:pick(["whole", "dec"]) }, ok:x => x.k === "sq" }); if(!q) return null; const R = SH.derive(q), b = R.half.v, l = R.l.v, h = R.h.v, e2 = l * l + b * b, e = Math.sqrt(e2), ex = SH.dpOf(rd(e, 8)) <= 2 && Math.abs(rd(e, 2) - e) < 1e-9;
    return ONE(sModel(q, R, "sl", "solid", { cat:"sh-two", key:"two:e", unit:R.u, pre:"Slant edge =", ans:e, dp:ex ? null : dp, set:{ alt:true }, q:`This square pyramid has a perpendicular height of ${n(h)} ${R.u}, and each side of its base is ${n(2 * b)} ${R.u}. Find its <b>slant edge</b>: from the top to a corner.${ex ? "" : dpQ(dp)}`, pic:sPic(q, "ask", { v:{ ln:{ h:1, e:1 } }, fix:edgeLab("?") }),
      slips:[{ x:l, msg:"That is the slant height. The slant edge is the longest side of a second right triangle, on the face." }, { x:Math.sqrt(h * h + 4 * b * b), msg:"Find the slant height first, with half of the side. Then do it again on the face." }, { x:Math.sqrt(l * l + 4 * b * b), msg:`On the face, the bottom side is half of ${n(2 * b)} ${R.u} as well.` }, { x:Math.sqrt(Math.abs(l * l - b * b)), msg:"The slant edge is longer than the slant height, so add the squares." }],
      why:() => `Half of ${n(2 * b)} is ${n(b)}. Slant height² = ${n(h)}² + ${n(b)}² = ${SH.vq(R.l.sq)}. Then, on the face, slant edge² = ${SH.vq(R.l.sq)} + ${n(b)}² = ${SH.vq(e2)}, so the slant edge is √${SH.vq(e2)} ${ex ? "=" : "≈"} ${ex ? n(e) : SH.fx(e, dp)} ${R.u}.` }));
  }
  /* from the slant edge back to the perpendicular height */
  for(let t = 0; t < 300; t++){
    const b = rnd(2, 8), e = rnd(6, 18), h2 = e * e - 2 * b * b; if(h2 <= 0) continue; const h = Math.sqrt(h2); if(h / b < .8 || h / b > 2.7) continue; const l2 = e * e - b * b, ex = Math.abs(h - Math.round(h)) < 1e-9, u = pick(["cm", "m"]);
    const q = { tab:1, k:"sq", half:b, l:Math.sqrt(l2), h, on:true, find:"le", u }; if(!SH.okQ(q).ok) continue; const R = SH.derive(q);
    return ONE(sModel(q, R, "sl", "solid", { cat:"sh-two", key:"two:h", unit:u, pre:"Perpendicular height =", ans:h, dp:ex ? null : dp, only:["solid", "ask", "tri", "sl"], q:`Each slant edge of this square pyramid is ${e} ${u} long, and each side of its base is ${2 * b} ${u}. Find its <b>perpendicular height</b>.${ex ? "" : dpQ(dp)}`, pic:sPic(q, "ask", { v:{ ln:{ h:1, e:1 } }, fix:(sp, E0) => { edgeLab(`${e} ${u}`)(sp, E0); heightQ(sp, E0); } }),
      slips:[{ x:Math.sqrt(l2), msg:"That is the slant height. Now go inside: take away the square of half of the side again." }, { x:Math.sqrt(Math.abs(e * e - 4 * b * b)), msg:`Find the slant height first: on the face, the bottom side is half of ${2 * b} ${u}.` }, { x:Math.sqrt(e * e + 2 * b * b), msg:"The slant edge is the longest of all, so take away." }],
      why:() => `Half of ${2 * b} is ${b}. On the face, slant height² = ${e}² − ${b}² = ${n(l2)}. Inside, perpendicular height² = ${n(l2)} − ${b}² = ${n(h2)}, so it is √${n(h2)} ${ex ? "=" : "≈"} ${ex ? n(h) : SH.fx(h, dp)} ${u}.` }));
  }
  return null;
}
/* ---------- a rectangular pyramid has two slant heights (Spicy only) ---------- */
function reQ(num){ return sQ(2, "spicy", { set:{ s2:"re", num:num || pick(["whole", "dec", "any"]), slg:"h" }, ok:(x, R) => Math.abs(R.l1.v - R.l2.v) > .15 }); }
function hRect(level){
  const q = reQ(); if(!q) return null; const R = SH.derive(q), n = sN, u = R.u, dp = R.sur ? 1 : null, a = [R.l1.v, R.l2.v], w = [R.w, R.d], f = L => L.ex ? `${n(L.v)}` : `√${SH.vq(L.sq)} ≈ ${SH.fx(L.v, 1)}`, sw = "They are the other way round. For the triangles on one pair of edges, the right triangle inside goes across half of the <b>other</b> side.";
  return MULTI(sModel(q, R, "solid", "solid", { cat:"sh-rect", key:"rect", only:["solid", "tri", "sl", "tri2", "sl2"], ans:a, dp, labs:w.map(x => `For a triangle on ${an1(n(x))} ${u} edge:`), units:[u, u], q:`The base of this rectangular pyramid is ${n(R.w)} ${u} by ${n(R.d)} ${u}, and its perpendicular height is ${n(q.h)} ${u}. Find both <b>slant heights</b>.${dp ? " Give each answer to 1 decimal place." : ""}`, pic:sPic(q, "solid"),
    slips:[0, 1].map(i => [{ x:a[1 - i], msg:sw }, { x:Math.hypot(q.h, w[1 - i]), msg:"The right triangle only goes to the middle: use half of the side." }, { x:q.h, msg:"That is the perpendicular height." }, { x:Math.sqrt(Math.abs(q.h * q.h - w[1 - i] * w[1 - i] / 4)), msg:"The slant height is the longest side, so add the squares." }]),
    why:() => `On the ${n(R.w)} ${u} edges: √(${n(q.h)}² + ${n(R.d / 2)}²) = ${f(R.l1)} ${u}. On the ${n(R.d)} ${u} edges: √(${n(q.h)}² + ${n(R.w / 2)}²) = ${f(R.l2)} ${u}.` }));
}
/* =====================================================================
   PYRAMIDS AND CONES (scope pyc) — Slant Heights (ENG.slh), tabs 2, 3
   and 5. One triangle; a square pyramid; its net; half of the perimeter
   times the slant height; the curved surface of a cone, closed and open;
   the sector it opens into; which working; tents, hats and roofs; spot
   the mistake; doubling; and back from an area to a length. Rectangular
   pyramids at Spicy only.
   At Sweet the slant height is given beside the perpendicular height, so
   the student has to choose; from Mild it has to be found first.
   ===================================================================== */
const pyQ = (level, o) => sQ(2, level, Object.assign({ set:{ s2:"sq", slg:level === "sweet" ? "l" : "h" } }, o || {}));
const coQ = (level, cl, o) => sQ(3, level, Object.assign({ set:{ s3:cl ? "cl" : "op", slg:level === "sweet" ? "l" : "h" } }, o || {}));
/* the solid with both of its heights on it, or only the one the question gives */
const bothV = { v:{ ln:{ h:1, l:1 } } };
const pPic = (q, o) => sPic(q, "solid", Object.assign({}, q.sl === "l" ? bothV : {}, o || {}));
/* the height comes first */
const preTri = q => preL(false, "l", "Click the <b>height of a triangle</b> on the pyramid.", `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height. It is inside the pyramid, so it isn’t the height of any triangle.", e:"That is the slant edge. It goes to a corner, so it isn’t at right angles to the bottom of the triangle." });
const preCone = q => preL(true, "l", `The curved surface is π × ${IT("r")} × ${IT("l")}. Click <b>${IT("l")}</b> on the cone.`, `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height, inside the cone. The curved surface is on the outside.", e:"That is the radius, r. The other length in the formula goes down the outside." });
/* ---------- the working, in words ---------- */
const lVal = (L, dp) => L.ex ? sN(L.v) : `√${SH.vq(L.sq)}`;
const lFind = (h, b, L, u) => `Slant height² = ${sN(h)}² + ${sN(b)}² = ${SH.vq(L.sq)}, so it is ${L.ex ? sN(L.v) : `√${SH.vq(L.sq)} ≈ ${SH.fx(L.v, 2)}`} ${u}. `;
function pWork(q, R, dp){
  const u2 = sU(R), u = R.u, w = sN(R.w), d = sN(R.d), a = lVal(R.l1), b = lVal(R.l2), V = x => R.sur ? SH.fx(x, dp || 1) : sN(x), eq = R.sur ? "≈" : "=";
  if(R.sq) return `${q.sl === "h" ? lFind(q.h, R.w / 2, R.l1, u) : ""}Base: ${w} × ${w} = ${sN(R.B)} ${u2}. Four triangles: 4 × ½ × ${w} × ${a} ${eq} ${V(R.lat)} ${u2}. Total ${eq} ${V(R.val)} ${u2}.`;
  return `Slant heights: √(${sN(q.h)}² + ${sN(R.d / 2)}²) = ${a} ${u} on the ${w} ${u} edges, and √(${sN(q.h)}² + ${sN(R.w / 2)}²) = ${b} ${u} on the ${d} ${u} edges. Area = ${w} × ${d} + 2 × ½ × ${w} × ${a} + 2 × ½ × ${d} × ${b} ${eq} ${V(R.val)} ${u2}.`;
}
function cWork(q, R, dp){
  const u2 = sU(R), r = sN(q.r), l = lVal(R.l), rt = q.giv === "d" ? `r = ${sN(2 * q.r)} ÷ 2 = ${r} ${R.u}. ` : "", V = SH.fx(R.val, dp || 1);
  const cur = `Curved surface: π × ${r} × ${l}${R.C ? ` = ${exT(R.C)} ${u2}` : ""}. `;
  return rt + (q.sl === "h" ? lFind(q.h, q.r, R.l, R.u) : "") + cur + (q.cl ? `Base: π × ${r}² = ${exT(R.B)} ${u2}. ` : "") + (R.V ? q.cl ? `Total: ${exT(R.C)} + ${exT(R.B)} = ${exT(R.V)} ${u2}.` : "" : `On the calculator: ≈ ${V} ${u2}.`);
}
/* the early-rounding nudge: a slant height rounded before the end */
const EARLY = "Very close: did you round the slant height before the end? Keep its square root in the calculator, and round only the answer.";
/* wrong areas that come from a known mistake */
function pSlips(q, R){
  const out = [], add = (x, msg) => { if(x > 0) out.push({ x, msg }); }, w = R.w, d = R.d, h = q.h, a = R.l1.v, b = R.l2.v, B = w * d;
  if(R.sq){
    add(B + 2 * w * h, `${sN(h)} ${R.u} is the perpendicular height, inside the pyramid. The height of a triangle is the slant height.`); add(R.lat, "That is the four triangles. Don’t forget the base."); add(B + 4 * w * a, "Each face is a triangle: half of base × height."); add(B + w * a / 2, "There are four triangles, not one."); add(w * a / 2, "That is one triangle. The pyramid has four, and a base."); add(4 * w * a, "Each face is a triangle: half of base × height. And don’t forget the base."); add(B, "That is only the base."); add(2 * w * h, "That uses the perpendicular height, and leaves out the base."); add(B * h / 3, "That is a volume. Add the areas of the faces."); add(B * h, "Add the areas of the faces: that multiplies three lengths."); add(B + w * a, "There are four triangles: count them on the pyramid."); const e = Math.hypot(a, w / 2); add(B + 2 * w * e, "That uses the slant edge. The height of a triangle goes down its middle."); const L = Math.hypot(h, w); add(B + 2 * w * L, "To find the slant height, use half of the side: the triangle inside only goes to the middle.");
  } else {
    const one = "The two pairs of triangles have different slant heights. Find both."; add(B + w * a + d * a, one); add(B + w * b + d * b, one); add(B + w * b + d * a, "The two slant heights are the other way round. For the triangles on one pair of edges, go across half of the other side."); add(B + (w + d) * h, "That uses the perpendicular height. Each triangle needs a slant height."); add(R.lat, "That is the four triangles. Don’t forget the base."); add(B + 2 * R.lat, "Each face is a triangle: half of base × height."); add(B + R.lat / 2, "There are two of each triangle."); add(B + w * Math.hypot(h, d) + d * Math.hypot(h, w), "To find each slant height, use half of a side: the triangle inside only goes to the middle.");
  }
  return out;
}
function cSlips(q, R){
  const out = [], P = PIN, r = q.r, h = q.h, l = R.l.v, B = P * r * r, C = P * r * l, add = (x, msg) => { if(x > 0) out.push({ x, msg }); }, b = q.cl ? 1 : 0;
  add(P * r * h + b * B, `${sN(h)} ${R.u} is the perpendicular height, inside the cone. The curved surface uses the slant height.`); add(2 * C + b * B, "2 × π × r × l would be the side of a can. A cone comes to a point, so it has half as much: π × r × l.");
  if(q.cl){ add(C, "That is only the curved surface. The cone is closed, so add the circle."); add(B, "That is only the circle."); add(C + 2 * P * r, "The area of a circle is π × r²."); add(C + 2 * B, "A cone has only one circle."); } else { add(C + B, "The cone is open, so there is no circle to add."); add(B, "That is a circle. The curved surface is π × r × l."); }
  if(q.giv === "d"){ add(4 * b * B + 2 * C, `${sN(2 * r)} ${R.u} is the diameter. The radius is ${sN(r)} ${R.u}.`); add(P * 2 * r * Math.hypot(h, 2 * r) + 4 * b * B, `${sN(2 * r)} ${R.u} is the diameter. Halve it first.`); }
  add(C / P + b * r * r, "Don’t forget the π."); add(P * r * r * h / 3, "That is a volume. Add the areas of the surfaces."); add(P * (r + l), "Multiply the radius and the slant height."); return out;
}
/* a surface area to find: exact, in terms of π, or as a decimal */
function SAQ(o, R, unitV){
  const val = unitV == null ? R.val : unitV, e = o.e !== undefined ? o.e : R.V || null;
  if(e) return AREA(Object.assign({ level:o.level, unit:sU(R), exact0:true }, o, { e }));
  const dp = R.sur ? dpFor(o.level, true) : null;
  return ONE(Object.assign({ unit:sU(R), pre:"Area =" }, o, { ans:val, dp, pk:o.pk || null, q:o.q + dpQ(dp), set:Object.assign({ ans:"both", dp:dp || 1 }, o.set || {}), why:() => NBQ(o.why(dp)) }));
}
const earlyN = f => l0 => [rd(l0, 1), rd(l0, 2), rd(l0, 0)].map(l => ({ x:f(l), msg:EARLY }));
/* ---------- one triangle of a square pyramid ---------- */
function pTri(level){
  const q = pyQ(level === "mild" ? pick(["sweet", "mild"]) : level, { set:{ s2:"sq", slg:level === "sweet" ? "l" : "h", num:level === "sweet" ? "whole" : pick(["whole", "dec"]) } }); if(!q) return null; const R = SH.derive(q), w = R.w, a = R.l1.v;
  return ONE(sModel(q, R, "<t1", "solid", Object.assign({ cat:"pc-tri", key:"tri", only:["solid", "tri", "sl", "net", "t1"], unit:sU(R), pre:"One triangle =", ans:w * a / 2, dp:null, q:`Find the area of <b>one triangle</b> of this square pyramid. Each side of its base is ${sN(w)} ${R.u}.`, pic:pPic(q),
    slips:[{ x:w * q.h / 2, msg:"That uses the perpendicular height, inside the pyramid. The height of a triangle is the slant height." }, { x:w * a, msg:"A triangle is half of base × height." }, { x:2 * w * a, msg:"That is all four triangles." }, { x:w * w, msg:"That is the base." }, { x:w * a / 4, msg:"Did you halve twice?" }, { x:w * Math.hypot(a, w / 2) / 2, msg:"That uses the slant edge. The height of a triangle goes down its middle." }],
    why:() => `${q.sl === "h" ? lFind(q.h, w / 2, R.l1, R.u) : ""}Half of base × height: ½ × ${sN(w)} × ${sN(a)} = ${sN(w * a / 2)} ${sU(R)}.` }, first(level) ? preTri(q) : {})));
}
/* ---------- the surface area of a square pyramid ---------- */
function pSA(level, num){
  const q = pyQ(level, { set:Object.assign({ s2:"sq", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q), w = R.w, a = R.l1.v, u2 = sU(R), P = first(level) ? preTri(q) : {};
  if(level === "sweet") return MULTI(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-sa", key:"sa", ans:[R.B, w * a / 2, R.val], labs:["Base =", "One triangle =", "Surface area ="], units:[u2, u2, u2], dp:null, q:"Find the area of the base, the area of one triangle, then the <b>surface area</b> of this square pyramid.", pic:pPic(q),
    slips:[[{ x:4 * w, msg:"That is the perimeter of the base." }, { x:2 * w, msg:"The base is a square: side × side." }], [{ x:w * q.h / 2, msg:"That uses the perpendicular height. The height of a triangle is the slant height." }, { x:w * a, msg:"A triangle is half of base × height." }], [{ x:R.B + w * a / 2, msg:"There are four triangles, not one." }].concat(pSlips(q, R))], why:() => pWork(q, R) }, P)));
  return SAQ(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-sa", key:"sa", level, pre:"Surface area =", q:"Find the surface area of this square pyramid.", pic:pPic(q), slips:pSlips(q, R), nudges:R.sur ? earlyN(l => R.B + 2 * w * l)(a) : [], why:dp => pWork(q, R, dp) }, P)), R);
}
/* ---------- from its net ---------- */
function pNet(level){
  const q = pyQ("sweet", { set:{ s2:"sq", slg:"l", num:level === "sweet" ? "whole" : "dec" } }); if(!q) return null; const R = SH.derive(q);
  return ONE(sModel(q, R, "<ans", "net", { cat:"pc-net", key:"net", only:["solid", "net", "base", "t1", "ans"], unit:sU(R), pre:"Surface area =", ans:R.val, dp:null, q:"This net folds up into a square pyramid. Find its surface area.", pic:sPic(q, "net", { H:300 }), slips:pSlips(q, R), why:() => pWork(q, R) }));
}
/* ---------- half of the perimeter times the slant height ---------- */
/* the slant height of a many-sided pyramid, and one side of its base, labelled clear of the solid */
const manyLab = (s, l, u0) => (sp, E0) => { const u = E0.G.u, L = sp.find(z => z.k === "Ll"), V = sp.find(z => z.k === "Vl"); if(!L || !V) return; const fa = sp.filter(z => z.t === "fa"), xs = []; fa.forEach(z => { const M = E0.qMat(z.q); z.pts.forEach(p => xs.push(z.x + (M[0][0] * p[0] + M[0][1] * p[1]) * z.s)); }); const X = Math.max(...xs), p = [L.x1 + (L.x2 - L.x1) * .4, L.y1 + (L.y2 - L.y1) * .4], y = p[1] - u * .6; sp.push({ t:"ln", k:"Vln", x1:p[0], y1:p[1], x2:X - u * .1, y2:y, c:E0.LC.l, sw:1.5, o:1, z:3 }); Object.assign(V, { x:X + u * .25, y:y + u * .32, a:"start", h:`${sN(l)} ${u0}`, cls:"mt", fs:u * 1.02 }); };
const NGON = { 5:"pentagon", 6:"hexagon", 8:"octagon" };
function pRow(level){
  const n = pick([5, 6, 8]), s = pick(level === "mild" ? [4, 5, 6, 8, 10] : [2.5, 3.5, 4.5, 6, 7.5]), l = pick([8, 9, 10, 12, 14, 15]), u = "cm", A = n * s * l / 2, k = pick(["area", "area", "per"]); if(l / s < 1.2 || l / s > 4.5) return null;
  const q0 = { tab:2, k:"sq", w:10, d:10, h:12, sl:"h", u }, pic = sPic(q0, "many", { live:{ n }, set:{ alt:true }, fix:manyLab(s, l, u), aria:`A pyramid with ${an1(NGON[n])} for a base` });
  if(k === "per" && level !== "mild"){ const P = n * s; return ONE({ cat:"pc-row", key:"row:p", unit:"cm²", pre:"Triangles =", ans:P * l / 2, dp:null, q:`The base of a right pyramid is a regular ${NGON[n]} with a perimeter of ${sN(P)} cm. Its slant height is ${l} cm. Find the total area of its ${wordN(n)} triangles.`, pic, slips:[{ x:P * l, msg:"Together the triangles fill only half of a rectangle: ½ × perimeter × slant height." }, { x:n * P * l / 2, msg:"The perimeter already goes past all of the triangles." }, { x:P * l / 2 / n, msg:"That is one triangle." }], why:() => `The triangles in a row: ½ × perimeter × slant height = ½ × ${sN(P)} × ${l} = ${sN(P * l / 2)} cm².` }); }
  return ONE({ cat:"pc-row", key:"row", unit:"cm²", pre:"Triangles =", ans:A, dp:null, q:`The base of this right pyramid is a regular ${NGON[n]}. Each side is ${sN(s)} cm long, and the slant height is ${l} cm. Find the total area of its ${wordN(n)} triangles.`, pic, slips:[{ x:2 * A, msg:"Each face is a triangle: half of base × height." }, { x:s * l / 2, msg:`That is one triangle. There are ${wordN(n)}.` }, { x:s * l * 2, msg:`Count the triangles: ${an1(NGON[n])} has ${wordN(n)} sides.` }], why:() => `One triangle: ½ × ${sN(s)} × ${l} = ${sN(s * l / 2)} cm². ${cap(wordN(n))} of them: ${n} × ${sN(s * l / 2)} = ${sN(A)} cm². (Or ½ × perimeter × slant height: ½ × ${sN(n * s)} × ${l}.)` });
}
/* ---------- the curved surface of a cone ---------- */
const pkC = (q, R) => R.V ? null : R.val / PIN;
function cCur(level, num){
  const q = coQ(level, false, { set:Object.assign({ s3:"op", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q);
  return SAQ(sModel(q, R, level === "sweet" ? "cur" : "<cur", "solid", Object.assign({ cat:"pc-cur", key:"cur", level, only:["solid", "rad", "tri", "sl", "open", "cur", "dec"], pre:"Curved surface =", q:"Find the area of the <b>curved surface</b> of this cone.", pic:pPic(q), slips:cSlips(q, R), nudges:R.sur ? earlyN(l => PIN * q.r * l)(R.l.v) : [], pk:pkC(q, R), why:dp => cWork(q, R, dp) }, first(level) ? preCone(q) : {})), R);
}
/* ---------- a closed cone ---------- */
function cSA(level, num){
  const q = coQ(level, true, { set:Object.assign({ s3:"cl", slg:level === "sweet" ? "l" : "h" }, num ? { num } : {}) }); if(!q) return null; const R = SH.derive(q), u2 = sU(R), P = first(level) ? preCone(q) : {}, on = ["solid", "rad", "tri", "sl", "open", "cur", "ans", "dec"];
  if(level === "sweet"){ const e = [R.C, R.B, R.V]; return MULTI(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-cone", key:"cone", only:on, ans:e.map(exV), e, dp:1, set:{ ans:"both", dp:1 }, labs:["Curved surface =", "Circle =", "Surface area ="], units:[u2, u2, u2], q:"This cone is closed. Find the area of its curved surface, the area of its circle, then its <b>surface area</b>. Give each answer to 1 decimal place.", pic:pPic(q),
    slips:[[{ x:PIN * q.r * q.h, msg:"That uses the perpendicular height, inside the cone. Use the slant height." }, { x:2 * exV(R.C), msg:"That would be the side of a can. A cone has half as much: π × r × l." }], [{ x:2 * PIN * q.r, msg:"The area of a circle is π × r²." }], cSlips(q, R)], why:() => cWork(q, R) + ` On the calculator, ${e.map(x => `${exT(x)} ≈ ${SH.fx(exV(x), 1)}`).join(", ")}.` }, P))); }
  return SAQ(sModel(q, R, "<ans", "solid", Object.assign({ cat:"pc-cone", key:"cone", level, only:on, pre:"Surface area =", q:"Find the surface area of this <b>closed</b> cone.", pic:pPic(q), slips:cSlips(q, R), nudges:R.sur ? earlyN(l => PIN * q.r * l + PIN * q.r * q.r)(R.l.v) : [], pk:pkC(q, R), why:dp => cWork(q, R, dp) }, P)), R);
}
/* ---------- the sector a cone opens into ---------- */
const SECT = [[3, 4, 5], [6, 8, 10], [4.5, 6, 7.5], [9, 12, 15], [12, 9, 15], [12, 16, 20], [8, 6, 10], [4, 3, 5]];            /* r, h, l with a whole number of degrees */
function secQ(cl){ const [r, h] = pick(SECT), q = { tab:3, r, h, sl:"l", giv:"r", cl:!!cl, u:"cm" }; return SH.okQ(q).ok ? q : null; }
function cSec(level, k0){
  const k = k0 || pick(level === "sweet" ? ["rad"] : level === "mild" ? ["rad", "arc"] : level === "medium" ? ["ang", "arc"] : ["back", "backh"]), n = sN, on = ["solid", "open", "arc", "frac"];
  if(k === "back" || k === "backh"){
    const [r, l, th] = pick([[3, 12, 90], [5, 20, 90], [4, 12, 120], [6, 18, 120], [6, 12, 180], [5, 10, 180], [9, 12, 270], [6, 8, 270], [4, 6, 240], [8, 12, 240], [6, 10, 216], [9, 15, 216], [12, 15, 288], [8, 10, 288]]), h = Math.sqrt(l * l - r * r), ex = SH.dpOf(rd(h, 8)) <= 2 && Math.abs(rd(h, 2) - h) < 1e-9;
    const t = `A sector of a circle has a radius of ${l} cm and an angle of ${th}°. It is rolled up into a cone, with no overlap.`, wr = `The curved edge of the sector is ${th}/360 × 2 × π × ${l} = ${n(2 * r)}π cm long. It goes once around the base, so 2 × π × r = ${n(2 * r)}π and r = ${n(r)} cm.`;
    if(k === "back") return ONE({ cat:"pc-sec", key:"sec:back", unit:"cm", pre:"Radius =", ans:r, dp:null, q:`${t} What is the radius of the cone’s base?`, slips:[{ x:l, msg:"That is the radius of the sector. In the cone it is the slant height." }, { x:2 * r, msg:"That is the diameter of the base." }, { x:2 * PIN * r, msg:"That is the length of the curved edge. It goes once around the base." }, { x:l - r, msg:"That is the part of the circle that is missing." }], why:() => wr });
    return ONE({ cat:"pc-sec", key:"sec:backh", unit:"cm", pre:"Height =", ans:h, dp:ex ? null : 1, q:`${t} How high is the cone?${ex ? "" : dpQ(1)}`, slips:[{ x:l, msg:"That is the slant height. The perpendicular height is shorter." }, { x:r, msg:"That is the radius of the base. Now use Pythagoras’ theorem." }, { x:Math.hypot(l, r), msg:"The slant height is the longest side, so take away." }, { x:Math.sqrt(Math.max(0, l * l - 4 * r * r)), msg:`${n(2 * r)} cm is the diameter of the base. Use the radius.` }], why:() => `${wr} The slant height is ${l} cm, so height² = ${l}² − ${n(r)}² = ${n(l * l - r * r)}, and the height is ${ex ? n(h) : `√${n(l * l - r * r)} ≈ ${SH.fx(h, 1)}`} cm.` });
  }
  const q = secQ(level === "medium" && k === "arc"); if(!q) return null; if(level !== "sweet" && k !== "rad") q.giv = pick(["r", "d"]); const R = SH.derive(q), r = q.r, l = R.l.v, both = `This cone is cut in a straight line from its edge to its point, then opened out flat. It makes a <b>sector</b>.`;
  if(k === "rad") return ONE(sModel(q, R, "solid", "solid", { cat:"pc-sec", key:"sec:rad", only:on, unit:"cm", pre:"Radius =", ans:l, dp:null, q:`${both} What is the radius of the sector?`, pic:pPic(q), slips:[{ x:r, msg:"That is the radius of the cone’s base. The sector’s radius is a line from its point to its edge." }, { x:q.h, msg:"That is the perpendicular height, inside the cone." }, { x:2 * r, msg:"That is the diameter of the cone’s base." }], why:() => `Nothing stretches, so every line from the point to the edge is still ${n(l)} cm long. The radius of the sector is the slant height.` }));
  if(k === "arc") return AREA(sModel(q, R, "open", "solid", { cat:"pc-sec", key:"sec:arc", level, only:q.giv === "d" ? ["solid", "rad", "open", "arc", "frac"] : on, unit:"cm", e:EXq(0, 2 * r), pre:"Curved edge =", q:`${both} How long is the curved edge of the sector?`, pic:pPic(q), slips:[{ x:2 * PIN * l, msg:"That is the whole circle with the slant height for a radius. The curved edge only went once around the base of the cone." }, { x:PIN * r, msg:"The distance around a circle is 2 × π × r." }, { x:PIN * r * r, msg:"That is an area. The curved edge is a length." }, { x:PIN * r * l, msg:"That is the area of the sector." }, { x:4 * PIN * r, msg:"That uses the diameter." }], why:() => `The curved edge went once around the base: 2 × π × ${n(r)} = ${n(2 * r)}π cm.`, exact0:true }));
  const th = 360 * r / l; if(Math.abs(th - Math.round(th)) > 1e-6) return null;
  return ONE(sModel(q, R, "arc", "solid", { cat:"pc-sec", key:"sec:ang", only:q.giv === "d" ? ["solid", "rad", "open", "arc", "frac"] : on, unit:"°", pre:"Angle =", ans:th, dp:null, q:`${both} What is the angle of the sector?`, pic:pPic(q), slips:[{ x:180 * r / l, msg:"A full turn is 360°." }, { x:360 - th, msg:"That is the part of the circle that is missing." }, { x:360 * q.h / l, msg:"Use the radius of the base, not the perpendicular height." }, { x:720 * r / l, msg:"That uses the diameter. Halve it first." }, { x:360 * r / q.h, msg:"The radius of the sector is the slant height." }], why:() => `The sector is ${n(r)}/${n(l)} of a whole circle: the radius divided by the slant height. ${n(r)} ÷ ${n(l)} × 360° = ${n(th)}°.` }));
}
/* ---------- which working? ---------- */
function pWhich(level){
  const k = pick(level === "sweet" ? ["sq"] : level === "mild" ? ["op", "sq", "cl"] : ["cl", "op", "sq"]), n = sN;
  if(k === "sq"){ const q = pyQ("sweet"); if(!q) return null; const R = SH.derive(q), w = n(R.w), a = n(R.l1.v), h = n(q.h);
    return MC(sModel(q, R, "net", "solid", { cat:"pc-which", key:"which:sq", calc:true, two:true, q:"Which working gives the surface area of this square pyramid?", pic:pPic(q), opts:[`${w}² + 4 × ½ × ${w} × ${a}`, `${w}² + 4 × ½ × ${w} × ${h}`, `${w}² + 4 × ${w} × ${a}`, `4 × ½ × ${w} × ${a}`], whys:[null, `${h} ${R.u} is the perpendicular height. The triangles use the slant height.`, "Each face is a triangle: half of base × height.", "That leaves out the base."], why:() => pWork(q, R) })); }
  const q = coQ("sweet", k === "cl"); if(!q) return null; const R = SH.derive(q), r = n(q.r), l = n(R.l.v), h = n(q.h);
  return k === "cl" ? MC(sModel(q, R, "open", "solid", { cat:"pc-which", key:"which:cl", calc:true, two:true, only:["solid", "open", "cur", "ans"], q:"Which working gives the surface area of this <b>closed</b> cone?", pic:pPic(q), opts:[`π × ${r} × ${l} + π × ${r}²`, `π × ${r} × ${h} + π × ${r}²`, `2 × π × ${r} × ${l} + π × ${r}²`, `π × ${r} × ${l}`], whys:[null, `${h} ${R.u} is the perpendicular height. The curved surface uses the slant height.`, "2 × π × r × l would be the side of a can.", "The cone is closed, so it has a circle as well."], why:() => cWork(q, R) }))
    : MC(sModel(q, R, "open", "solid", { cat:"pc-which", key:"which:op", calc:true, two:true, only:["solid", "open", "cur"], q:"Which working gives the area of the <b>curved surface</b> of this cone?", pic:pPic(q), opts:[`π × ${r} × ${l}`, `π × ${r} × ${h}`, `2 × π × ${r} × ${l}`, `π × ${r}² × ${l}`], whys:[null, `${h} ${R.u} is the perpendicular height, inside the cone.`, "That would be the side of a can. A cone has half as much.", "That multiplies three lengths, so it is a volume."], why:() => cWork(q, R) }));
}
/* ---------- in context: a tent, a hat, a roof ---------- */
function sCtx(c, level, o){
  o = o || {}; const C = SH.CTX[c], g = C.gv ? o.sl || (level === "sweet" ? "l" : "h") : "h";
  for(let t = 0; t < 300; t++){ const q = Object.assign({ tab:5, c, u:C.u, giv:o.giv || sGiv(level), sl:g }, C.mk()); if(o.noRate) delete q.rate; q.ord = C.sf(q).map((x, i) => i); if(!SH.okQ(q).ok || (o.ok && !o.ok(q))) continue; return q; }
  return null;
}
const sayD = (q, R) => q.giv === "d" ? `a diameter of ${sN(2 * R.r)} ${R.u}` : `a radius of ${sN(R.r)} ${R.u}`;
const saySl = (q, R, th) => q.sl === "l" ? th === "it" ? `its slant height is ${sN(R.l.v)} ${R.u}` : `the slant height of ${th} is ${sN(R.l.v)} ${R.u}` : `${th} is ${sN(q.h)} ${R.u} high`;
const CTQ = {
  tent:(q, R) => `A tent is a square pyramid. Each side of its floor is ${sN(q.b)} m long, and ${saySl(q, R, "the tent")}. The four sides are canvas, and the floor is a separate sheet. How much canvas is in the tent?`,
  hat:(q, R) => `A party hat is a cone with ${sayD(q, R)}, and ${saySl(q, R, "it")}. It is made from one piece of card, with no overlap. How much card is in the hat?`,
  roof:(q, R) => `The roof of a hut is a rectangular pyramid. Its base is ${sN(q.w)} m by ${sN(q.d)} m, and its top is ${sN(q.h)} m above the middle of the base. It is covered with tiles. What area is tiled?`,
  silo:(q, R) => `A grain silo is a cylinder with a cone on top. The wall is ${sN(q.H)} m high with ${sayD(q, R)}, and ${saySl(q, R, "the cone")}. It stands on a concrete slab, and the outside is painted. What area is painted?`,
  dome:(q, R) => `A greenhouse is half of a sphere, with ${sayD(q, R)}. It is made of glass and stands on the ground. How much glass is in it?`,
  gas:(q, R) => `A gas tank is a cylinder with half of a sphere on each end. The cylinder is ${sN(q.H)} m long with ${sayD(q, R)}. The outside is painted. What area is painted?`,
  buoy:(q, R) => `A buoy is a cone on top of half of a sphere. They both have ${sayD(q, R)}, and ${saySl(q, R, "the cone")}. The outside is painted. What area is painted?`,
  gem:(q, R) => `A glass bead is two square pyramids joined at their bases. Each side of the square is ${sN(q.b)} mm long, and ${saySl(q, R, "each pyramid")}. The whole outside is polished. What area is polished?`,
  post:(q, R) => `A wooden trophy base is a square prism with a square pyramid on top. The prism is ${sN(q.b)} cm by ${sN(q.b)} cm and ${sN(q.H)} cm high, and ${saySl(q, R, "the pyramid")}. All of the outside is varnished, even the bottom. What area is varnished?`
};
/* its working: a line for each surface that counts */
function xWork(q, R, dp){
  const u2 = sU(R), n = sN, rt = q.giv === "d" && R.r != null ? `r = ${n(2 * R.r)} ÷ 2 = ${n(R.r)} ${R.u}. ` : "", L = q.sl === "h" && R.TT ? R.TT.length > 1 ? `Slant heights: √(${n(q.h)}² + ${n(R.d / 2)}²) = ${lVal(R.l1)} ${R.u} and √(${n(q.h)}² + ${n(R.w / 2)}²) = ${lVal(R.l2)} ${R.u}. ` : lFind(q.h, R.r != null ? R.r : R.w / 2, R.l, R.u) : "";
  return `${rt}${L}${R.on.map(s => `${s.nm}: ${s.t} = ${exT(s.a)}`).join(". ")}${R.on.length > 1 ? `. Total: ${exT(R.V)} ${u2}.` : ` ${u2}.`}`;
}
function xSlips(q, R){
  const out = [], add = (e, msg) => { if(exV(e) > 1e-9) out.push({ e, msg }); }, A = (p, s, k) => EXq(p.a + (k || 1) * s.a, p.b + (k || 1) * s.b), r = R.r, V0 = R.V, on = R.on;
  R.sf.filter(s => !s.on).forEach(s => { add(A(V0, s.a), s.id === "join" ? s.f === "circ2" ? "The two circles where the pieces join are inside, so they don’t count." : `${s.nm} is inside, so it doesn’t count.` : `${s.nm} doesn’t count here.`); if(s.id === "join" && s.f !== "circ2") add(A(V0, s.a, 2), `${s.nm} is inside, so it doesn’t count.`); });
  const off = R.sf.filter(s => !s.on); if(off.length > 1) add(off.reduce((e, s) => A(e, s.a), V0), "Some of those surfaces don’t count: one is inside, and one is on the slab.");
  if(on.length > 1) on.forEach(s => { add(s.a, `That is only one part: ${lc(s.nm)}.`); add(A(V0, s.a, -1), `Don’t forget ${lc(s.nm)}.`); });
  const c = on.find(s => s.f === "cone"), t = on.find(s => s.f === "tri4" || s.f === "tri8");
  if(c && q.h != null){ add(A(A(V0, c.a, -1), EXq(0, r * q.h)), `${sN(q.h)} ${R.u} is the perpendicular height. The cone’s curved surface uses its slant height.`); add(A(V0, c.a), "2 × π × r × l would be the side of a can. A cone is π × r × l."); }
  if(t){ add(A(A(V0, t.a, -1), EXq(t.f === "tri8" ? 4 * q.b * q.h : 2 * q.b * q.h, 0)), `${sN(q.h)} ${R.u} is the perpendicular height. The triangles use the slant height.`); add(A(V0, t.a), "Each face is a triangle: half of base × height."); if(t.f === "tri8") add(EXq(t.a.a / 2, 0), "That is one pyramid. There are two."); else add(A(V0, t.a, -.75), "There are four triangles, not one."); }
  const w = on.find(s => s.f === "cyl"); if(w) add(A(V0, w.a, -.5), "The side of the cylinder is 2 × π × r × h.");
  const b = on.find(s => s.f === "ball"), hf = on.find(s => s.f === "half"); if(b){ add(A(V0, b.a, -.5), "Two half spheres make one whole sphere: 4 × π × r²."); add(A(V0, b.a), "Two half spheres make one whole sphere, not two."); } if(hf){ add(A(V0, hf.a), "Half of a sphere is 2 × π × r²."); add(A(V0, hf.a, -.5), "Half of a sphere is 2 × π × r², not π × r²."); }
  if(q.giv === "d" && r){ const E = on.reduce((e, s) => A(e, s.a, { cone:2, cyl:2, half:4, ball:4, circ:4 }[s.f] || 1), EXq(0, 0)); add(E, `${sN(2 * r)} ${R.u} is the diameter. The radius is ${sN(r)} ${R.u}.`); }
  if(R.C.rect){ const a = R.l1.v, d = R.l2.v; add(EXq((q.w + q.d) * a, 0), "The two pairs of triangles have different slant heights. Find both."); add(EXq((q.w + q.d) * d, 0), "The two pairs of triangles have different slant heights. Find both."); add(EXq(q.w * d + q.d * a, 0), "The two slant heights are the other way round. For the triangles on one pair of edges, go across half of the other side."); add(EXq((q.w + q.d) * q.h, 0), "That uses the perpendicular height. Each triangle needs a slant height."); }
  return out;
}
const preX = q => { const co = SH.CTX[q.c].rect || q.b != null ? false : true, D = { tent:"the height of one of the canvas triangles", hat:"the length you need for the area of the card", silo:"the length you need for the curved surface of the cone", buoy:"the length you need for the curved surface of the cone", gem:"the height of one of the triangles", post:"the height of one of the triangles" }[q.c]; return preL(co, "l", `Click <b>${D}</b>.`, `That is the slant height${q.sl === "l" ? "" : ". It isn’t given, so find it first"}.`, { h:"That is the perpendicular height, inside. The area is on the outside." }); };
const xPic = (q, o) => sPic(q, "solid", Object.assign({ H:270 }, q.sl === "l" && q.h != null ? bothV : {}, o || {}));
/* an area in context: which surfaces, which height, then add */
function xSA(cat, level, c, o){
  o = o || {}; const q = o.q || sCtx(c, level, { noRate:true, sl:o.sl }); if(!q) return null; const R = SH.derive(q), many = R.on.length > 1, preOn = first(level) && R.l && !R.C.rect && o.pre !== false;
  return SAQ(sModel(q, R, many ? "<ans" : "<a0", "solid", Object.assign({ cat, key:"x:" + c, level, pre:"Area =", q:(o.text || CTQ[c])(q, R), pic:xPic(q), slips:xSlips(q, R), why:dp => xWork(q, R, dp) }, preOn ? preX(q) : {})), R);
}
function pCtx(level, c0){
  const c = c0 || pick(level === "sweet" ? ["tent", "hat"] : level === "mild" ? ["tent", "hat"] : level === "medium" ? ["hat", "tent"] : ["roof", "hat"]);
  if((level === "medium" || level === "spicy") && Math.random() < .5) return pCost(level, c);
  return xSA("pc-ctx", level, c);
}
/* what it costs */
function pCost(level, c){
  const q = sCtx(c, level, { noRate:true }); if(!q || c === "hat") return xSA("pc-ctx", level, c); const R = SH.derive(q), p = c === "tent" ? pick([12.5, 14, 16.5, 18]) : pick([35, 42, 48.5, 55]), A = R.val, sl = xSlips(q, R), m = SH.money;
  return ONE(sModel(q, R, R.on.length > 1 ? "<ans" : "<a0", "solid", { cat:"pc-ctx", key:"cost:" + c, money:true, pre:"Cost =", post:"", ans:A * p, dp:2, q:CTQ[c](q, R).replace(/ (How much canvas is in the tent|What area is tiled)\?$/, "") + ` ${c === "tent" ? "Canvas" : "Tiling"} costs ${m(p)} a square metre. What does ${c === "tent" ? "the canvas" : "the tiling"} cost?`, pic:xPic(q), slips:sl.map(x => ({ x:exV(x.e) * p, msg:x.msg })).concat([{ x:A, msg:"That is the area. Now find what it costs." }]), why:() => `${xWork(q, R)} Cost: ${sN(rd(A, 4))} × ${m(p)} = ${m(rd(A * p, 2))}.` }));
}
/* ---------- a rectangular pyramid (Spicy only) ---------- */
function pRect(level){
  const q = reQ(); if(!q) return null; const R = SH.derive(q), e1 = [rd(R.l1.v, 1), rd(R.l2.v, 1)];
  return SAQ(sModel(q, R, "<ans", "solid", { cat:"pc-rect", key:"rect", level, pre:"Surface area =", q:"Find the surface area of this rectangular pyramid. Its two slant heights are different.", pic:pPic(q), slips:pSlips(q, R), nudges:R.sur ? [{ x:R.B + R.w * e1[0] + R.d * e1[1], msg:EARLY.replace("the slant height", "a slant height").replace("its square root", "the square roots") }] : [], why:dp => pWork(q, R, dp) }), R);
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(NAMESP), n = sN, k = pick(level === "sweet" ? ["perp", "half"] : level === "mild" ? ["perp", "can", "half", "cperp"] : level === "medium" ? ["can", "cperp", "open", "sqroot"] : ["same", "open", "cdia", "same"]);
  if(k === "same"){ const q = sQ(2, "spicy", { set:{ s2:"re", slg:"h", num:"whole" } }); if(!q) return null; const R = SH.derive(q), w = n(R.w), d = n(R.d), a = n(R.l1.v);
    return MC(sModel(q, R, "solid", "solid", { cat:"pc-mis", key:"m:same", two:true, q:`For the four triangles of this rectangular pyramid, ${who} finds one slant height, ${a} ${R.u}, then writes ½ × ${n(R.P)} × ${a}. What went wrong?`, pic:pPic(q), opts:["The other two triangles have a different slant height", "Nothing: that is right", "The perimeter should not be halved", "It should use the perpendicular height"], why:() => pWork(q, R) })); }
  if(k === "perp" || k === "half"){ const q = pyQ("sweet"); if(!q) return null; const R = SH.derive(q), w = n(R.w), a = n(R.l1.v), h = n(q.h);
    return MC(sModel(q, R, "net", "solid", { cat:"pc-mis", key:"m:" + k, two:true, q:k === "perp" ? `For each triangle of this pyramid, ${who} writes ½ × ${w} × ${h}. What went wrong?` : `For the four triangles of this pyramid, ${who} writes 4 × ${w} × ${a}. What went wrong?`, pic:pPic(q), opts:k === "perp" ? [`${h} ${R.u} is inside the pyramid: use the slant height`, "Nothing: that is right", "It should not be halved", `It should use half of ${w} ${R.u}`] : ["Each triangle is half of base × height", "Nothing: that is right", "There are only three triangles", `It should use ${h} ${R.u} instead of ${a} ${R.u}`], why:() => pWork(q, R) })); }
  if(k === "sqroot"){ const q = pyQ("medium", { set:{ s2:"sq", slg:"h", num:"any" } }); if(!q) return null; const R = SH.derive(q), w = n(R.w), l0 = SH.fx(R.l1.v, 0), bad = R.B + 2 * R.w * rd(R.l1.v, 0); if(Math.abs(rd(R.l1.v, 0) - R.l1.v) < .12) return null;
    return MC(sModel(q, R, "sl", "solid", { cat:"pc-mis", key:"m:round", two:true, q:`The slant height of this pyramid is √${SH.vq(R.l1.sq)} ${R.u}. ${who} rounds it to ${l0} ${R.u}, then finds a surface area of ${n(rd(bad, 1))} ${sU(R)}. The answer is really ${SH.fx(R.val, 1)} ${sU(R)}. What went wrong?`, pic:pPic(q), opts:["The slant height was rounded too early", "The base was left out", "It used the perpendicular height", "The triangles were not halved"], why:() => `Keep the square root in the calculator, and round only the answer. ${pWork(q, R)}` })); }
  const q = coQ("sweet", k === "cdia", { set:{ s3:k === "cdia" ? "cl" : "op", slg:"l", giv:k === "cdia" ? "d" : "r" } }); if(!q) return null; const R = SH.derive(q), r = n(q.r), l = n(R.l.v), h = n(q.h), M = (t, opts, on) => MC(sModel(q, R, "open", "solid", { cat:"pc-mis", key:"m:" + k, two:true, only:on || ["solid", "rad", "open", "cur", "ans"], q:t + " What went wrong?", pic:pPic(q), opts, why:() => cWork(q, R) }));
  if(k === "can") return M(`For the curved surface of this cone, ${who} writes 2 × π × ${r} × ${l}.`, ["That is the side of a can: a cone has half as much", "Nothing: that is right", `It should use ${h} ${R.u} instead of ${l} ${R.u}`, "The radius should be squared"]);
  if(k === "cperp") return M(`For the curved surface of this cone, ${who} writes π × ${r} × ${h}.`, [`${h} ${R.u} is inside the cone: use the slant height`, "Nothing: that is right", "It should be 2 × π", "The radius should be squared"]);
  if(k === "open") return M(`An ice-cream cone is open at the top. For the area of the wafer, ${who} writes π × ${r} × ${l} + π × ${r}².`, ["The top is open, so there is no circle to add", "Nothing: that is right", `It should use ${h} ${R.u} instead of ${l} ${R.u}`, "It should be 2 × π × " + r + " × " + l]);
  return M(`For this closed cone, ${who} writes π × ${n(2 * q.r)} × ${l} + π × ${n(2 * q.r)}².`, [`${n(2 * q.r)} ${R.u} is the diameter: halve it first`, "Nothing: that is right", "A cone has two circles", "The curved surface should be doubled"]);
}
/* ---------- what doubling does ---------- */
function pDbl(level){
  const k = pick(level === "medium" ? ["l", "all", "r"] : ["all", "both", "l"]), A = 10 * rnd(3, 12), T = {
    l:{ q:`Two cones have the same radius. The slant height of one is twice as long as the other’s. The curved surface of the smaller one is ${A} cm². What is the curved surface of the other one?`, a:2 * A, s:[[4 * A, "Only one of the two lengths is doubled."], [A, "π × r × l has the slant height in it, so the area changes."]], w:`π × r × l has one slant height in it. Twice as long makes twice the area: 2 × ${A} = ${2 * A} cm².` },
    r:{ q:`Two cones have the same slant height. The radius of one is 3 times as long as the other’s. The curved surface of the smaller one is ${A} cm². What is the curved surface of the other one?`, a:3 * A, s:[[9 * A, "In π × r × l the radius isn’t squared, so the area is only 3 times as big."], [A, "π × r × l has the radius in it, so the area changes."]], w:`π × r × l has the radius in it once. 3 times as long makes 3 times the area: 3 × ${A} = ${3 * A} cm².` },
    all:{ q:`Every length of a square pyramid is doubled. Its surface area was ${A} cm². What is it now?`, a:4 * A, s:[[2 * A, "Every area has two lengths in it, and both are doubled."], [8 * A, "That is for a volume. An area has two lengths in it."]], w:`Every area has two lengths in it, and both are doubled: 2 × 2 = 4 times as big. 4 × ${A} = ${4 * A} cm².` },
    both:{ q:`Every length of a closed cone is made 3 times as long. Its surface area was ${A} cm². What is it now?`, a:9 * A, s:[[3 * A, "Every area has two lengths in it, and both are 3 times as long."], [6 * A, "3 × 3 is 9, not 6."], [27 * A, "That is for a volume. An area has two lengths in it."]], w:`Every area has two lengths in it, and both are 3 times as long: 3 × 3 = 9 times as big. 9 × ${A} = ${9 * A} cm².` } }[k];
  return ONE({ cat:"pc-dbl", key:"dbl" + k, unit:"cm²", pre:"Area =", ans:T.a, dp:null, q:T.q, slips:T.s.map(([x, msg]) => ({ x, msg })), why:() => T.w });
}
/* ---------- back from an area to a length ---------- */
function pBack(level){
  const n = sN, k = pick(level === "medium" ? ["cl", "cr", "pl"] : ["pl2", "ch", "cd", "tri"]);
  if(k === "pl" || k === "pl2" || k === "tri"){
    const [a, h, l] = pick([[5, 12, 13], [6, 8, 10], [3, 4, 5], [8, 15, 17], [9, 12, 15], [8, 6, 10], [12, 9, 15], [7, 24, 25]]), w = 2 * a, S = w * w + 2 * w * l, u = pick(["cm", "cm", "m"]);
    if(k === "pl") return ONE({ cat:"pc-back", key:"b:pl", unit:u, pre:"Slant height =", ans:l, dp:null, q:`The surface area of a square pyramid is ${n(S)} ${u}². Each side of its base is ${w} ${u}. What is its slant height?`, slips:[{ x:(S - w * w) / w, msg:"Each face is a triangle, half of base × height, so double it." }, { x:(S - w * w) / 4 / w, msg:"Each triangle is half of base × height: double it before you divide." }, { x:S / (2 * w), msg:"Take away the base first." }, { x:h, msg:"That is the perpendicular height." }, { x:(S - w * w) / 4, msg:"That is the area of one triangle." }], why:() => `Take away the base: ${n(S)} − ${w}² = ${n(S - w * w)} ${u}². Each triangle is ${n(S - w * w)} ÷ 4 = ${n(w * l / 2)} ${u}², and ½ × ${w} × l = ${n(w * l / 2)}, so l = ${l} ${u}.` });
    if(k === "pl2") return ONE({ cat:"pc-back", key:"b:pl2", unit:u, pre:"Perpendicular height =", ans:h, dp:null, q:`The surface area of a square pyramid is ${n(S)} ${u}². Each side of its base is ${w} ${u}. What is its <b>perpendicular height</b>?`, slips:[{ x:l, msg:"That is the slant height. Now use the right triangle inside." }, { x:Math.hypot(l, a), msg:"The slant height is the longest side, so take away." }, { x:Math.sqrt(Math.abs(l * l - w * w)), msg:`Inside, use half of ${w} ${u}.` }], why:() => `Take away the base: ${n(S)} − ${w}² = ${n(S - w * w)} ${u}², so each triangle is ${n(w * l / 2)} ${u}² and the slant height is ${l} ${u}. Then ${l}² − ${a}² = ${n(h * h)}, so the perpendicular height is ${h} ${u}.` });
    return ONE({ cat:"pc-back", key:"b:tri", unit:u, pre:"Side =", ans:w, dp:null, q:`The four triangles of a square pyramid have a total area of ${n(2 * w * l)} ${u}². Its slant height is ${l} ${u}. How long is each side of its base?`, slips:[{ x:w / 2, msg:"Each triangle is half of base × height, so double before you divide." }, { x:2 * w, msg:"Share the area between four triangles first." }, { x:4 * w, msg:"That is the perimeter of the base." }], why:() => `One triangle: ${n(2 * w * l)} ÷ 4 = ${n(w * l / 2)} ${u}². Then ½ × side × ${l} = ${n(w * l / 2)}, so the side is 2 × ${n(w * l / 2)} ÷ ${l} = ${w} ${u}.` });
  }
  const [r, h, l] = pick([[5, 12, 13], [6, 8, 10], [3, 4, 5], [8, 15, 17], [9, 12, 15], [8, 6, 10], [4, 3, 5], [7, 24, 25]]), dec = level === "medium" && Math.random() < .4;
  if(k === "cl"){ const l1 = dec ? pick([8, 9, 11, 14]) : l, C = PIN * r * l1; return ONE({ cat:"pc-back", key:"b:cl", unit:"cm", pre:"Slant height =", ans:l1, dp:dec ? 1 : null, q:dec ? `The curved surface of a cone has an area of ${SH.fx(C, 1)} cm². Its radius is ${r} cm. What is its slant height? Give your answer to 1 decimal place.` : `The curved surface of a cone has an area of ${n(r * l1)}π cm². Its radius is ${r} cm. What is its slant height?`, slips:[{ x:C / r, msg:"Divide by π as well." }, { x:l1 / 2, msg:"The curved surface is π × r × l, with no 2." }, { x:l1 / r, msg:"The radius isn’t squared in π × r × l." }, { x:r * l1, msg:"Now divide by the radius." }], why:() => `π × ${r} × l = ${dec ? SH.fx(C, 1) : `${n(r * l1)}π`}, so l = ${dec ? `${SH.fx(C, 1)} ÷ (π × ${r})` : `${n(r * l1)} ÷ ${r}`} ${dec ? "≈" : "="} ${n(l1)} cm.` }); }
  if(k === "cr") return ONE({ cat:"pc-back", key:"b:cr", unit:"cm", pre:"Radius =", ans:r, dp:null, q:`A party hat is a cone made from ${n(r * l)}π cm² of card, with no overlap. Its slant height is ${l} cm. What is its radius?`, slips:[{ x:2 * r, msg:"That is the diameter." }, { x:r / 2, msg:"The curved surface is π × r × l, with no 2." }, { x:r * PIN, msg:"The π is on both sides, so it cancels." }], why:() => `π × r × ${l} = ${n(r * l)}π, so r = ${n(r * l)} ÷ ${l} = ${r} cm.` });
  if(k === "ch") return ONE({ cat:"pc-back", key:"b:ch", unit:"cm", pre:"Perpendicular height =", ans:h, dp:null, q:`The surface area of a closed cone is ${n(r * l + r * r)}π cm². Its radius is ${r} cm. What is its <b>perpendicular height</b>?`, slips:[{ x:l, msg:"That is the slant height. Now use the right triangle inside." }, { x:(r * l + r * r) / r, msg:"Take away the circle first." }, { x:Math.hypot(l, r), msg:"The slant height is the longest side, so take away." }], why:() => `Take away the circle: ${n(r * l + r * r)}π − ${r * r}π = ${n(r * l)}π, so the slant height is ${n(r * l)} ÷ ${r} = ${l} cm. Then ${l}² − ${r}² = ${n(h * h)}, so the perpendicular height is ${h} cm.` });
  const C2 = PIN * r * l; return ONE({ cat:"pc-back", key:"b:cd", unit:"cm", pre:"Diameter =", ans:2 * r, dp:null, q:`The curved surface of a cone has an area of ${n(r * l)}π cm², and its slant height is ${l} cm. What is the <b>diameter</b> of its base?`, slips:[{ x:r, msg:"That is the radius. The diameter is twice as long." }, { x:4 * r, msg:"Did you double twice?" }], why:() => `π × r × ${l} = ${n(r * l)}π, so r = ${n(r * l)} ÷ ${l} = ${r} cm. The diameter is 2 × ${r} = ${2 * r} cm.` });
}
/* =====================================================================
   SPHERES AND COMPOSITE SOLIDS (scope sph) — Slant Heights (ENG.slh),
   tabs 4 and 5. Four circles; the surface area of a sphere; the sphere
   and its can; half spheres, open and closed; what doubling the radius
   does; which surfaces count; solids joined together, one surface at a
   time and then all at once; litres of paint; which working; spot the
   mistake; which has more?; and back from an area to a radius or a
   length.
   ===================================================================== */
const bQ = (level, k, o) => sQ(4, level, Object.assign({ set:{ s4:k === "sp" ? "sp" : "he", num:level === "sweet" ? "whole" : pick(["whole", "dec"]) }, ok:x => x.k === k }, o || {}));
const bModel = (q, R, stop, o) => sModel(q, R, stop, "solid", Object.assign({ only:["solid", "rad", "four", "halfs", "ans", "dec"] }, o || {}));
const bNm = { sp:"sphere", he:"half sphere", bo:"half sphere" };
function bWork(q, R){
  const r = sN(q.r), u2 = sU(R), rt = q.giv === "d" ? `r = ${sN(2 * q.r)} ÷ 2 = ${r} ${R.u}. ` : "";
  return rt + (q.k === "sp" ? `4 × π × ${r}² = ${exT(R.V)} ${u2}.` : q.k === "bo" ? `Half of a sphere: ½ × 4 × π × ${r}² = 2 × π × ${r}² = ${exT(R.V)} ${u2}.` : `Curved surface: 2 × π × ${r}² = ${exT(R.half)} ${u2}. Flat circle: π × ${r}² = ${exT(R.B)} ${u2}. Total: ${exT(R.V)} ${u2}.`);
}
function bSlips(q, R){
  const out = [], r2 = q.r * q.r, k = { sp:4, he:3, bo:2 }[q.k], add = (b, msg) => out.push({ e:EXq(0, b), msg });
  if(q.k === "sp"){ add(r2, "That is only the circle through the centre. The surface of a sphere is 4 times as big."); add(2 * r2, "That is half of a sphere."); add(4 * q.r, "Square the radius: 4 × π × r²."); add(3 * r2, "A sphere is 4 circles."); add(4 / 3 * r2 * q.r, "That is a volume."); add(8 * q.r, "Square the radius, don’t double it."); }
  else if(q.k === "bo"){ add(4 * r2, "That is the whole sphere. This is only half of one."); add(3 * r2, "Only the curved surface: leave out the flat circle."); add(r2, "That is only a circle. Half of a sphere is 2 circles."); add(2 * q.r, "Square the radius."); }
  else { add(2 * r2, "That is only the curved surface. It is closed, so add the flat circle."); add(4 * r2, "That is a whole sphere. Halve it, then add the flat circle."); add(5 * r2, "Halve the sphere first, then add the flat circle."); add(r2, "That is only the flat circle."); add(3 * q.r, "Square the radius."); }
  if(q.giv === "d") add(4 * k * r2, `${sN(2 * q.r)} ${R.u} is the diameter. The radius is ${sN(q.r)} ${R.u}.`);
  out.push({ x:k * r2, msg:"Don’t forget the π." }); return out;
}
/* ---------- four circles ---------- */
function bCirc(level){
  const k = pick(level === "sweet" ? ["sp", "sp", "bo"] : level === "mild" ? ["sp", "bo", "he"] : ["back", "he", "back"]), r = rnd(2, 9), u = "cm²";
  if(k === "back"){ const e = EXq(0, r * r), S = EXq(0, 4 * r * r), x = pick(["sp", "he"]), W = x === "sp" ? S : EXq(0, 3 * r * r); return ONE({ cat:"so-circ", key:"circ:b" + x, unit:u, pre:"Circle =", ans:exV(e), e, pi:true, q:`The surface area of a ${x === "sp" ? "sphere" : "closed half sphere"} is ${exT(W)} cm². What is the area of ${x === "sp" ? "the circle through its centre" : "its flat face"}? Give the exact answer, in terms of ${PIH}.`, slips:[{ e:EXq(0, W.b / 2), msg:x === "sp" ? "A sphere is 4 circles, not 2." : "A closed half sphere is 3 circles: 2 for the curved surface and 1 flat one." }, { e:EXq(0, W.b * (x === "sp" ? 1 / 3 : 1 / 4)), msg:x === "sp" ? "A sphere is 4 circles." : "A closed half sphere is 3 circles: 2 for the curved surface and 1 flat one." }], why:() => `${x === "sp" ? "A sphere has the same area as 4 of these circles" : "The curved surface is 2 circles and the flat face is 1, so 3 circles"}: ${exT(W)} ÷ ${x === "sp" ? 4 : 3} = ${exT(e)} cm².` }); }
  const c = pick([12, 15, 20, 25, 28.3, 30, 35, 40, 50.3]), m = { sp:4, bo:2, he:3 }[k], q = { tab:4, k, r:5, giv:"r", u:"cm" }, R = SH.derive(q);
  return ONE({ cat:"so-circ", key:"circ:" + k, unit:u, pre:"Area =", ans:c * m, dp:null, q:k === "sp" ? `A circle through the centre of this sphere has an area of ${sN(c)} cm². What is the surface area of the sphere?` : k === "bo" ? `This bowl is half of a sphere. A flat lid that fits it exactly has an area of ${sN(c)} cm². What is the area of the bowl’s curved surface?` : `The flat face of this closed half sphere has an area of ${sN(c)} cm². What is its surface area, with the flat face?`, pic:sPic(q, "solid", { scn:{ skip:["Lr*"] } }),
    slips:k === "sp" ? [{ x:2 * c, msg:"That is half of a sphere. A whole sphere is 4 circles." }, { x:c, msg:"The circle is flat. The surface goes all the way around." }, { x:c * PIN, msg:"The circle’s area is already worked out: 4 of them make the sphere." }, { x:3 * c, msg:"A sphere is 4 circles." }] : k === "bo" ? [{ x:4 * c, msg:"That is a whole sphere." }, { x:c, msg:"The lid is flat, so it is smaller than the bowl." }, { x:3 * c, msg:"Only the curved surface: leave out the lid." }] : [{ x:2 * c, msg:"That is only the curved surface. Add the flat face." }, { x:4 * c, msg:"That is a whole sphere." }, { x:5 * c, msg:"Halve the sphere first, then add the flat face." }],
    why:() => ({ sp:`A sphere has the same area as 4 of these circles: 4 × ${sN(c)} = ${sN(4 * c)} cm².`, bo:`A whole sphere is 4 circles, so half of it is 2: 2 × ${sN(c)} = ${sN(2 * c)} cm².`, he:`The curved surface is 2 circles and the flat face is 1: 3 × ${sN(c)} = ${sN(3 * c)} cm².` })[k] });
}
/* ---------- a sphere ---------- */
const THB = { cm:["This ball is painted all over. What area is painted?", "What area of leather covers this ball?"], m:["This balloon is a sphere. How much material covers it?"] };
function bSA(level){
  const q = bQ(level, "sp"); if(!q) return null; const R = SH.derive(q);
  return AREA(bModel(q, R, "four", { cat:"so-sp", key:"sp", level, e:R.V, unit:sU(R), pre:"Surface area =", q:Math.random() < .7 ? "Find the surface area of this sphere." : pick(THB[q.u] || ["Find the surface area of this sphere."]), pic:sPic(q), slips:bSlips(q, R), why:() => bWork(q, R), exact0:true }));
}
/* ---------- half a sphere, open or closed ---------- */
function bHalf(level, k0){
  const k = k0 || pick(level === "sweet" ? ["bo"] : level === "mild" ? ["bo", "he"] : ["he", "he", "bo"]), q = bQ(level, k); if(!q) return null; const R = SH.derive(q);
  return AREA(bModel(q, R, k === "bo" ? "four" : "<ans", { cat:"so-half", key:"half" + k, level, e:R.V, unit:sU(R), pre:k === "bo" ? "Curved surface =" : "Surface area =", q:k === "bo" ? "This bowl is half of a sphere. Find the area of its <b>curved surface</b>." : "This half sphere is <b>closed</b>: it has a flat face as well. Find its surface area.", pic:sPic(q), slips:bSlips(q, R), why:() => bWork(q, R), exact0:true }));
}
/* ---------- the sphere and the can that fits it ---------- */
function bCan(level){
  const k = pick(level === "sweet" ? ["same", "whole"] : ["same", "whole", "can"]), r = rnd(3, 9), q = { tab:4, k:"sp", r, giv:"r", u:"cm" }, R = SH.derive(q), S = 4 * r * r, pic = sPic(q, "can", { scn:{ skip:["Lr*", "Lcan*"] }, H:270, aria:"A sphere that fits exactly inside a can" }), a = rd(PIN * S, 1);
  const o = { cat:"so-can", unit:"cm²", pre:"Area =", dp:null, pic };
  if(k === "same") return ONE(sModel(q, R, "can", "can", Object.assign(o, { key:"can:s", only:["solid", "can", "push"], after:true, ans:a, q:`A ball just fits inside this can: it touches the top, the bottom and the side. The can’s <b>curved surface</b> has an area of ${sN(a)} cm². What is the surface area of the ball?`, slips:[{ x:rd(a / 2, 1), msg:"The ball isn’t half of it: every thin band of the ball matches a band on the can." }, { x:rd(a * 2 / 3, 1), msg:"That fraction is for a volume, or for the can with its ends." }, { x:2 * a, msg:"They match exactly." }], why:() => `The sphere and the curved surface of the can that fits it have exactly the same area, because every thin band matches: ${sN(a)} cm².` })));
  if(k === "whole"){ return AREA(Object.assign(o, { key:"can:w", level, e:EXq(0, 6 * r * r), exact0:true, q:`A ball with a radius of ${r} cm just fits inside this closed can. The can’s curved surface has the same area as the ball. Find the area of the <b>whole can</b>, with its top and bottom.`, slips:[{ e:EXq(0, S), msg:"That is only the curved surface. Add the top and the bottom." }, { e:EXq(0, 5 * r * r), msg:"There are two ends: a top and a bottom." }, { e:EXq(0, 8 * r * r), msg:"Each end is one circle, π × r²." }], why:() => `Curved surface: the same as the ball, 4 × π × ${r}² = ${S}π cm². Two ends: 2 × π × ${r}² = ${2 * r * r}π cm². Total: ${6 * r * r}π cm².` })); }
  return ONE(Object.assign(o, { key:"can:h", unit:"cm", pre:"Height =", ans:2 * r, q:`A ball with a radius of ${r} cm just fits inside this can. How high is the can?`, slips:[{ x:r, msg:"That is only from the centre to the top." }, { x:4 * r, msg:"The can is as high as the ball is wide." }], why:() => `The can is as high as the ball is wide: 2 × ${r} = ${2 * r} cm.` }));
}
/* ---------- a longer radius ---------- */
function bDbl(level){
  const m = pick(level === "medium" ? [2, 2, 3] : [2, 3, 4, .5]), A = 10 * rnd(3, 15), w = { 2:"twice as long as", 3:"3 times as long as", 4:"4 times as long as", .5:"half as long as" }[m], k = pick(["area", "times"]);
  const q = { tab:4, k:"sp", r:pick([3, 4, 5]), giv:"r", u:"cm" }, R = SH.derive(q), M2 = o => sModel(q, R, "drag", "drag", Object.assign({ only:["drag"], after:true, view:"Change the radius" }, o));
  if(k === "times" && m >= 1) return MC(M2({ cat:"so-dbl", key:"dbl:t", row:true, keep:true, q:`One ball’s radius is ${w} another’s. How many times as big is its surface area?`, opts:[m, 2 * m, m * m, m * m * m].filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b).map(x => `${x} times`), right:[m, 2 * m, m * m, m * m * m].filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b).indexOf(m * m), why:() => `The radius is squared in 4 × π × r², so the area is ${m} × ${m} = ${m * m} times as big.` }));
  return ONE(M2({ cat:"so-dbl", key:"dbl:a", unit:"cm²", pre:"Area =", ans:A * m * m * (m === .5 ? 4 : 1), dp:null, q:m === .5 ? `The surface area of a ball is ${4 * A} cm². Another ball’s radius is half as long. What is its surface area?` : `The surface area of a ball is ${A} cm². Another ball’s radius is ${w} that one’s. What is its surface area?`, slips:m === .5 ? [{ x:2 * A, msg:"The radius is squared, so half of the radius makes a quarter of the area." }] : [{ x:m * A, msg:`The radius is squared in 4 × π × r², so the area grows by ${m} × ${m}.` }, { x:m * m * m * A, msg:"That is for a volume." }, { x:2 * m * A, msg:`${m} squared is ${m} × ${m}.` }], why:() => m === .5 ? `The radius is squared, so half of the radius makes ½ × ½ = ¼ of the area: ${4 * A} ÷ 4 = ${A} cm².` : `The radius is squared, so the area is ${m} × ${m} = ${m * m} times as big: ${m * m} × ${A} = ${m * m * A} cm².` }));
}
/* ---------- which surfaces count? ---------- */
const COVQ = {
  silo:["This grain silo stands on a concrete slab, and the outside is painted.", ["Painted", "Not painted"]], tent:["The four sides of this tent are canvas. The floor is a separate sheet.", ["Canvas", "Not canvas"]], hat:["This party hat is made of card, and it is open at the bottom.", ["Card", "Not card"]],
  dome:["This greenhouse is made of glass, and it stands on the ground.", ["Glass", "Not glass"]], gas:["The outside of this gas tank is painted.", ["Painted", "Not painted"]], buoy:["The outside of this buoy is painted.", ["Painted", "Not painted"]],
  gem:["This glass bead is two pyramids joined together. The whole outside is polished.", ["Polished", "Not polished"]], post:["This wooden trophy base is varnished all over the outside, even the bottom.", ["Varnished", "Not varnished"]]
};
function bCover(level, c0){
  const c = c0 || pick(level === "sweet" ? ["silo", "buoy", "post"] : level === "mild" ? ["silo", "gas", "gem", "post"] : ["gas", "post", "silo"]), q = sCtx(c, "sweet", { noRate:true }); if(!q) return null; const R = SH.derive(q), [t, labs] = COVQ[c];
  return SORTQ(sModel(q, R, "solid", "solid", { cat:"so-cover", key:"cov" + c, only:["solid", "cover"], view:"What is covered?", scn:{ skip:["L*", "V*"] }, pic:sPic(q, "solid", { scn:{ skip:["L*", "V*"] }, v:{ ln:{} }, H:270 }), q:`${t} Which surfaces are part of the job?`, why:() => SH.CTX[c].why }), R.sf.map(s => [s.nm, s.on ? "y" : "n"]), labs);
}
/* ---------- solids joined together ---------- */
function bAdd(level, c0){
  const c = c0 || pick(level === "sweet" ? ["silo", "post", "buoy"] : level === "mild" ? ["silo", "buoy", "gem", "post", "gas"] : ["silo", "buoy", "gas"]);
  if(level !== "sweet") return xSA("so-add", level, c);
  const q = sCtx(c, "sweet", { noRate:true, sl:"l" }); if(!q) return null; const R = SH.derive(q), on = R.on, u2 = sU(R), e = on.map(s => s.a).concat([R.V]), pi = R.pi, sh = { cone:"Cone", cyl:"Cylinder", half:"Half sphere", ball:"Two half spheres", tri4:"Four triangles", tri8:"Eight triangles", box4:"Sides of the prism", sq:"Square at the bottom" };
  if(e.length > 4) return null;
  return MULTI(sModel(q, R, "<ans", "solid", Object.assign({ cat:"so-add", key:"add" + c, ans:e.map(exV), e, dp:pi ? 1 : null, set:{ ans:"both", dp:1 }, labs:on.map(s => sh[s.f] + " =").concat(["Total ="]), units:e.map(() => u2), q:CTQ[c](q, R) + ` Find each part, then add.${pi ? " Give each answer to 1 decimal place." : ""}`, pic:xPic(q),
    slips:on.map(s => s.f === "cone" ? [{ e:EXq(0, q.r * q.h), msg:"That uses the perpendicular height. The cone’s curved surface uses its slant height." }, { e:EXq(0, 2 * s.a.b), msg:"That would be the side of a can. A cone has half as much." }] : s.f === "tri4" ? [{ e:EXq(2 * q.b * q.h, 0), msg:"That uses the perpendicular height. The triangles use the slant height." }, { e:EXq(2 * s.a.a, 0), msg:"A triangle is half of base × height." }, { e:EXq(s.a.a / 4, 0), msg:"That is one triangle. There are four." }] : s.f === "half" ? [{ e:EXq(0, 2 * s.a.b), msg:"That is a whole sphere." }, { e:EXq(0, s.a.b / 2), msg:"That is only a circle. Half of a sphere is 2 circles." }] : s.f === "cyl" ? [{ e:EXq(0, s.a.b / 2), msg:"The side of a cylinder is 2 × π × r × h." }, { e:EXq(0, q.r * q.r * q.H), msg:"That is a volume. The side of a cylinder is 2 × π × r × h." }] : s.f === "box4" ? [{ e:EXq(s.a.a / 4, 0), msg:"That is one side. There are four." }, { e:EXq(s.a.a + 2 * q.b * q.b, 0), msg:"Only the four sides here. The top is hidden, and the bottom has its own box." }] : []).concat([xSlips(q, R)]),
    why:() => xWork(q, R) + (pi ? ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${SH.fx(exV(x), 1)}`).join(", ")}.` : "") }, R.l ? preX(q) : {})));
}
/* one curved surface in context */
const bOne = level => xSA("so-half", level, "dome");
/* ---------- litres of paint ---------- */
function bLit(level, c0){
  const c = c0 || pick(["silo", "gas"]), q = sCtx(c, level, { sl:level === "mild" ? "l" : "h" }); if(!q) return null; const R = SH.derive(q), L = Math.ceil(R.lit - 1e-9), f = e => exV(e) / q.rate, sl = xSlips(q, R), out = [];
  if(L < 2 || R.lit % 1 < .08) return null; const lo = Math.floor(R.lit), wrong = new Map(); sl.forEach(x => { const v = Math.ceil(f(x.e)); if(v !== L && !wrong.has(v)) wrong.set(v, x.msg); }); wrong.forEach((m, v) => { if(v !== lo && v !== L) out.push({ x:v, msg:m }); });
  return ONE(sModel(q, R, "<ans", "solid", Object.assign({ cat:"so-lit", key:"lit" + c, int:true, unit:"litres", pre:"Buy", ans:L, dp:null, hint:"Type a whole number of litres.", q:`${CTQ[c](q, R).replace(/ What area is painted\?$/, "")} 1 litre of paint covers ${sN(q.rate)} m². How many whole litres of paint have to be bought?`, pic:xPic(q), slips:[{ x:lo, msg:`${sN(rd(R.lit, 1))} litres are needed, so ${lo} would run out. Round up.` }, { x:Math.round(R.val), msg:"That is the area in square metres. Now divide by what 1 litre covers." }].concat(out), why:() => `${xWork(q, R)} That is about ${SH.fx(R.val, 1)} m². ${SH.fx(R.val, 1)} ÷ ${sN(q.rate)} ≈ ${SH.fx(R.lit, 1)}, so buy ${L} litres.` }, first(level) && R.l ? preX(q) : {})));
}
/* ---------- which working? ---------- */
function bWhich(level){
  const k = pick(level === "sweet" ? ["buoy", "sp"] : level === "mild" ? ["silo", "buoy", "he"] : ["gas", "silo", "he"]), n = sN;
  if(k === "sp" || k === "he"){ const q = bQ("sweet", k); if(!q) return null; const R = SH.derive(q), r = n(q.r);
    return MC(bModel(q, R, "solid", { cat:"so-which", key:"which" + k, calc:true, two:true, q:k === "sp" ? "Which working gives the surface area of this sphere?" : "Which working gives the surface area of this <b>closed</b> half sphere?", pic:sPic(q), opts:k === "sp" ? [`4 × π × ${r}²`, `π × ${r}²`, `2 × π × ${r}`, `4 × π × ${r}`] : [`2 × π × ${r}² + π × ${r}²`, `2 × π × ${r}²`, `4 × π × ${r}² + π × ${r}²`, `2 × π × ${r} + π × ${r}²`], whys:k === "sp" ? [null, "That is only one circle. A sphere is 4.", "That is the distance around a circle.", "The radius has to be squared."] : [null, "It is closed, so add the flat circle.", "That is a whole sphere and a circle.", "The curved surface is 2 × π × r²."], why:() => bWork(q, R) })); }
  const q = sCtx(k, "sweet", { noRate:true, sl:"l", giv:"r" }); if(!q) return null; const R = SH.derive(q), r = n(q.r), l = R.l ? n(R.l.v) : "", H = n(q.H || 0), T = R.on.map(s => s.t).join(" + ");
  const O = k === "silo" ? [[`${T} + π × ${r}²`, "The circle where they join is inside, and the bottom is on the slab."], [`2 × π × ${r} × ${l} + 2 × π × ${r} × ${H}`, "The curved surface of a cone is π × r × l, with no 2."], [`π × ${r} × ${n(q.h)} + 2 × π × ${r} × ${H}`, "The cone needs its slant height."]] : k === "buoy" ? [[`π × ${r} × ${l} + 4 × π × ${r}²`, "The bottom is only half of a sphere."], [`${T} + π × ${r}²`, "The circle where they join is inside."], [`π × ${r} × ${l} + π × ${r}²`, "The bottom isn’t flat: half of a sphere is 2 × π × r²."]] : [[`${T} + 2 × π × ${r}²`, "The two circles where the pieces join are inside."], [`2 × π × ${r}² + 2 × π × ${r} × ${H}`, "Two half spheres make one whole sphere."], [`8 × π × ${r}² + 2 × π × ${r} × ${H}`, "Two half spheres make one whole sphere, not two."]];
  return MC(sModel(q, R, "solid", "solid", { cat:"so-which", key:"which" + k, calc:true, two:true, q:`${CTQ[k](q, R).replace(/ What area is painted\?$/, "")} Which working gives the area that is painted?`, pic:xPic(q), opts:[T].concat(O.map(x => x[0])), whys:[null].concat(O.map(x => x[1])), why:() => xWork(q, R) }));
}
/* ---------- spot the mistake ---------- */
function bMis(level){
  const who = pick(NAMESP), n = sN, k = pick(level === "sweet" ? ["one", "join"] : level === "mild" ? ["one", "join", "dia", "flat"] : level === "medium" ? ["flat", "join2", "dia", "paint"] : ["join2", "sq", "paint", "flat"]);
  const M = (q, R, t, opts, why) => MC(sModel(q, R, "solid", "solid", { cat:"so-mis", key:"m:" + k, two:true, only:q.tab === 4 ? ["solid", "rad", "four", "halfs", "ans", "dec"] : null, q:t + " What went wrong?", pic:q.tab === 5 ? xPic(q) : sPic(q), opts, why }));
  if(k === "join" || k === "join2" || k === "paint"){
    const c = k === "join" ? pick(["silo", "buoy"]) : k === "join2" ? "gas" : pick(["silo", "gas"]), q = sCtx(c, "sweet", { noRate:k !== "paint", sl:"l" }); if(!q) return null; const R = SH.derive(q), r = n(q.r);
    if(k === "paint"){ if(R.lit % 1 > .45 || R.lit % 1 < .08) return null; const lo = Math.floor(R.lit); return M(q, R, `To paint the outside of this ${c === "silo" ? "silo" : "tank"}, ${who} works out that ${SH.fx(R.lit, 1)} litres of paint are needed, and buys ${lo} litres.`, [`${lo} litres would run out: round up to ${lo + 1}`, "Nothing: that is right", "It should be rounded to 1 decimal place", "The paint should be measured in square metres"], () => `${SH.fx(R.lit, 1)} is more than ${lo}, so ${lo} litres isn’t enough. Buy ${lo + 1}.`); }
    if(k === "join2") return M(q, R, `For the outside of this gas tank, ${who} adds two closed half spheres and the side of the cylinder: 2 × 3 × π × ${r}² + 2 × π × ${r} × ${n(q.H)}.`, ["The two flat circles are inside, where the pieces join", "Nothing: that is right", "The half spheres should only be counted once", "The cylinder should have two circles as well"], () => xWork(q, R));
    return M(q, R, `For the outside of this ${c}, ${who} adds the circle where the cone meets the ${c === "silo" ? "cylinder" : "half sphere"}, π × ${r}².`, ["That circle is inside, so it doesn’t count", "Nothing: that is right", "The circle should be counted twice", "The circle should be taken away"], () => xWork(q, R)); }
  if(k === "one" || k === "dia" || k === "sq"){ const q = bQ("sweet", "sp"); if(!q) return null; if(k === "dia") q.giv = "d"; if(k === "sq" && q.r === 2) return null; const R = SH.derive(q), r = n(q.r), W = () => bWork(q, R);
    if(k === "one") return M(q, R, `For the surface area of this sphere, ${who} writes π × ${r}².`, ["That is one circle: a sphere is 4 times as big", "Nothing: that is right", `It should be 2 × π × ${r}`, `It should be π × ${n(2 * q.r)}²`], W);
    if(k === "dia") return M(q, R, `For the surface area of this sphere, ${who} writes 4 × π × ${n(2 * q.r)}².`, [`${n(2 * q.r)} ${R.u} is the diameter: halve it first`, "Nothing: that is right", "It should be π instead of 4 × π", "The diameter should not be squared"], W);
    return M(q, R, `For the surface area of this sphere, ${who} works out (4 × π × ${r})².`, [`Only the ${r} is squared, not the 4 × π`, "Nothing: that is right", "Nothing should be squared", `It should be (4 × π × ${n(2 * q.r)})²`], W); }
  const q = bQ("sweet", "he"); if(!q) return null; const R = SH.derive(q), r = n(q.r);
  return M(q, R, `For the surface area of this closed half sphere, ${who} writes 2 × π × ${r}².`, ["The flat circle is missing", "Nothing: that is right", "It should be 4 × π × r²", "It should not be squared"], () => bWork(q, R));
}
/* ---------- which has more? ---------- */
function bCmp(level){
  const r = pick([3, 4, 5, 6]), n = sN, T = [["A sphere with a radius of " + r + " cm", 4 * r * r], ["A closed half sphere with a radius of " + (r + 1) + " cm", 3 * (r + 1) * (r + 1)], ["A closed cone with a radius of " + r + " cm and a slant height of " + 2 * r + " cm", 3 * r * r], ["A closed can with a radius of " + (r - 1) + " cm and a height of " + r + " cm", 2 * (r - 1) * (r - 1) + 2 * (r - 1) * r]], S = T.slice().sort((a, b) => b[1] - a[1]); if(new Set(T.map(t => t[1])).size < 4) return null;
  return MC({ cat:"so-cmp", key:"cmp", q:"Which of these has the largest surface area?", opts:S.map(t => t[0]), why:() => S.map(t => `${t[0].replace(/^A (closed )?(half sphere|sphere|cone|can).*$/, (m, a, b) => cap(b))}: ${n(t[1])}π cm²`).join(". ") + "." });
}
/* ---------- back from an area ---------- */
function bBack(level){
  const n = sN, k = pick(level === "medium" ? ["r", "r", "dec", "bowl"] : ["he", "gasH", "siloH", "dec", "buoyl"]), r = rnd(2, 9), u = "cm";
  if(k === "r") return ONE({ cat:"so-back", key:"b:r", unit:u, pre:"Radius =", ans:r, dp:null, q:`The surface area of a sphere is ${4 * r * r}π cm². What is its radius?`, slips:[{ x:2 * r, msg:"Divide by 4 before you take the square root." }, { x:r * r, msg:"Now take the square root." }, { x:2 * r * r, msg:"Take the square root, don’t halve." }], why:() => `4 × π × r² = ${4 * r * r}π, so r² = ${4 * r * r} ÷ 4 = ${r * r} and r = ${r} cm.` });
  if(k === "dec"){ const S = pick([100, 150, 200, 300, 400, 500, 800, 1000]), x = Math.sqrt(S / 4 / PIN), d = level === "spicy"; return ONE({ cat:"so-back", key:"b:dec", unit:u, pre:d ? "Diameter =" : "Radius =", ans:d ? 2 * x : x, dp:1, q:`The surface area of a ball is ${S} cm². What is its ${d ? "<b>diameter</b>" : "radius"}? Give your answer to 1 decimal place.`, slips:[{ x:d ? x : 2 * x, msg:d ? "That is the radius. The diameter is twice as long." : "That is the diameter." }, { x:(d ? 2 : 1) * Math.sqrt(S / 4), msg:"Divide by π as well." }, { x:(d ? 2 : 1) * S / 4 / PIN, msg:"Now take the square root." }, { x:(d ? 2 : 1) * Math.sqrt(S / PIN), msg:"Divide by 4 as well: a sphere is 4 circles." }], why:() => `4 × π × r² = ${S}, so r² = ${S} ÷ (4 × π) ≈ ${SH.fx(S / 4 / PIN, 3)} and r ≈ ${d ? SH.fx(x, 2) : SH.fx(x, 1)} cm.${d ? ` The diameter is 2 × r ≈ ${SH.fx(2 * x, 1)} cm.` : ""}` }); }
  if(k === "bowl") return ONE({ cat:"so-back", key:"b:bowl", unit:u, pre:"Radius =", ans:r, dp:null, q:`A bowl is half of a sphere. The area of its curved surface is ${2 * r * r}π cm². What is its radius?`, slips:[{ x:Math.sqrt(2) * r, msg:"The curved surface of half a sphere is 2 × π × r²: divide by 2 first." }, { x:r * r, msg:"Now take the square root." }, { x:Math.sqrt(r * r / 2), msg:"Half of a sphere is 2 circles, not 4." }], why:() => `2 × π × r² = ${2 * r * r}π, so r² = ${r * r} and r = ${r} cm.` });
  if(k === "he") return ONE({ cat:"so-back", key:"b:he", unit:u, pre:"Radius =", ans:r, dp:null, q:`The surface area of a <b>closed</b> half sphere is ${3 * r * r}π cm². What is its radius?`, slips:[{ x:r * r, msg:"Now take the square root." }, { x:Math.sqrt(3 * r * r / 2), msg:"It is closed, so there is a flat circle as well: 3 circles, not 2." }, { x:Math.sqrt(3 * r * r / 4), msg:"That is for a whole sphere. A closed half sphere is 3 circles." }, { x:Math.sqrt(3) * r, msg:"Divide by 3 first: it has the area of 3 circles." }], why:() => `The curved surface is 2 circles and the flat face is 1: 3 × π × r² = ${3 * r * r}π. So r² = ${r * r} and r = ${r} cm.` });
  if(k === "buoyl"){ const [a, h, l] = pick([[30, 40, 50], [36, 48, 60], [25, 60, 65], [40, 42, 58]]), S = a * l + 2 * a * a; return ONE({ cat:"so-back", key:"b:buoy", unit:u, pre:"Slant height =", ans:l, dp:null, q:`A buoy is a cone on top of half of a sphere. They both have a radius of ${a} cm, and the outside of the buoy has an area of ${n(S)}π cm². What is the slant height of the cone?`, slips:[{ x:S / a, msg:"Take away the half sphere first." }, { x:(S - 4 * a * a) / a, msg:"The bottom is only half of a sphere: 2 × π × r²." }, { x:(S - a * a) / a, msg:"Half of a sphere is 2 × π × r², not π × r²." }, { x:h, msg:"That is the perpendicular height." }, { x:(S - 2 * a * a) / a / 2, msg:"The curved surface of a cone is π × r × l, with no 2." }], why:() => `Half sphere: 2 × π × ${a}² = ${n(2 * a * a)}π. Cone: ${n(S)}π − ${n(2 * a * a)}π = ${n(a * l)}π, so l = ${n(a * l)} ÷ ${a} = ${l} cm.` }); }
  const a = pick([1, 1.5, 2, 2.5]), H = rnd(3, 9);
  if(k === "gasH"){ const S = rd(4 * a * a + 2 * a * H, 6); return ONE({ cat:"so-back", key:"b:gas", unit:"m", pre:"Length =", ans:H, dp:null, q:`A gas tank is a cylinder with half of a sphere on each end. Its radius is ${n(a)} m, and the outside of the tank has an area of ${n(S)}π m². How long is the <b>cylinder</b>?`, slips:[{ x:S / 2 / a, msg:"Take away the two half spheres first." }, { x:H + 2 * a, msg:"That is the whole tank. The question asks for the cylinder." }, { x:(S - 2 * a * a) / 2 / a, msg:"Two half spheres make a whole sphere: 4 × π × r²." }, { x:2 * H, msg:"The side of a cylinder is 2 × π × r × h." }], why:() => `The two half spheres make a sphere: 4 × π × ${n(a)}² = ${n(4 * a * a)}π. Cylinder: ${n(S)}π − ${n(4 * a * a)}π = ${n(2 * a * H)}π, so it is ${n(2 * a * H)} ÷ (2 × ${n(a)}) = ${H} m long.` }); }
  const [b, h, l] = pick([[3, 4, 5], [2, 1.5, 2.5], [4, 3, 5], [1.5, 2, 2.5], [2.4, 1.8, 3]]), S = rd(b * l + 2 * b * H, 6);
  return ONE({ cat:"so-back", key:"b:silo", unit:"m", pre:"Height =", ans:H, dp:null, q:`A silo is a cylinder with a cone on top, and it stands on a slab. Its radius is ${n(b)} m, the slant height of the cone is ${n(l)} m, and ${n(S)}π m² of the outside is painted. How high is the wall of the <b>cylinder</b>?`, slips:[{ x:S / 2 / b, msg:"Take away the cone first." }, { x:(S - b * l - b * b) / 2 / b, msg:"Only the outside is painted: there is no circle to take away." }, { x:2 * H, msg:"The side of a cylinder is 2 × π × r × h." }, { x:H + h, msg:"That is the whole silo. The question asks for the wall." }], why:() => `Cone: π × ${n(b)} × ${n(l)} = ${n(b * l)}π. Wall: ${n(S)}π − ${n(b * l)}π = ${n(2 * b * H)}π, so it is ${n(2 * b * H)} ÷ (2 × ${n(b)}) = ${H} m high.` });
}
/* =====================================================================
   NETS AND PRISMS (scope net) — Open It Out (ENG.oio). Faces, and the
   lengths on a net; is it a net?; choose the net; drag a face until it
   folds up; which edges join; surface areas from the net, and with one
   strip and two ends; click the faces that aren't needed; tents, tanks
   and sheds; spot the mistake; and back from a surface area to a length.
   ===================================================================== */
const OI = ENG.oio;
const KIND = { cube:"cube", box:"box", sq:"box", rtri:"triangular prism", itri:"triangular prism", trap:"trapezoidal prism", rtrap:"trapezoidal prism", house:"prism", L:"L-shaped prism" };
const SOLLV = { sweet:["cube", "box", "box", "sq", "rtri"], mild:["box", "rtri", "itri", "sq"], medium:["itri", "rtri", "trap", "rtrap", "house"], spicy:["trap", "rtrap", "house", "L", "itri"] };
const oDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .2 : .35);
function oSolid(level, pool, dec){ const P = pool || SOLLV[level]; for(let t = 0; t < 500; t++){ const k = pick(P), s = OI.mkS(k, dec == null ? oDec(level) : dec); if(OI.okSolid(s)) return s; } return null; }
const oU = R => R.u + "²";
const oModel = (q, R, stop, start, o) => modelOf("oio", q, R, stop, start, "Open It Out", Object.assign({ key:"oi:" + q.tab + (q.s ? q.s.cs : "") }, o || {}));
const oPic = (q, step, o) => ePic("oio", q, {}, step || "solid", Object.assign({ aria:"The solid for this question", H:240, u:14 }, o || {}));
/* each different face, then all of them added */
function oWork(R){
  const G = R.G, L = G.map(g => `${g.sh || g.nm}: ${g.n > 1 ? `${g.n} × ${/\+/.test(g.fm) ? `(${g.fm})` : g.fm}` : g.fm} = ${vsN(g.tot)}`);
  const py = R.pySides.length ? `The slope: √(${vsN(R.sol.legs[0])}² + ${vsN(R.sol.legs[1])}²) = ${vsN(R.sol.L[R.sol.slant[0]])} ${R.u}. ` : "", ms = R.miss.length ? `Missing lengths: ${R.miss.map(m => `${m.how} = ${vsN(m.v)}`).join(", ")}. ` : "";
  return py + ms + (G.length > 1 ? `${cap(L.join("; "))}. ${G.map(g => vsN(g.tot)).join(" + ")} = ${vsN(R.sa)} ${oU(R)}.` : `${cap(L[0])} ${oU(R)}.`);
}
/* ---------- how many faces? ---------- */
function nFaces(level){
  const s = oSolid(level, level === "sweet" ? ["cube", "box", "rtri", "itri"] : ["rtri", "itri", "trap", "house", "L"], false); if(!s) return null;
  const q = { tab:1, s, nt:[Math.floor(OI.makeSol(s).n / 2), 0, 0], u:"cm", le:0 }, R = OI.derive(q), n = R.sol.n, nm = R.sol.nm, kind = n === 4 && s.cs === "box" ? "all" : pick(["all", "rect"]);
  const ans = kind === "all" ? n + 2 : n, vis = 3;
  return ONE(oModel(q, R, "open", "solid", { cat:"np-faces", int:true, ans, pre:"Faces =", post:"", q:kind === "all" ? `How many faces does this ${nm} have altogether?` : `How many of the faces of this ${nm} are rectangles?`, pic:oPic(q),
    slips:[{ x:vis, msg:"Count the faces you can’t see as well." }, kind === "rect" ? { x:n + 2, msg:`That counts every face. The two ends are ${R.sol.end}s, not rectangles.` } : { x:n, msg:"Don’t forget the two ends." }],
    why:() => s.cs === "box" ? `Six: the top and bottom, the front and back, and the two sides.` : `The end is a ${R.sol.end} with ${n} sides, so there are ${n} rectangles${kind === "all" ? `, and the two ends: ${n + 2} faces` : ""}.` }));
}
/* ---------- a length on the net ---------- */
function nLen(level){
  for(let t = 0; t < 60; t++){
    const s = oSolid(level, level === "sweet" ? ["box", "rtri", "sq"] : level === "mild" ? ["rtri", "itri", "box"] : ["trap", "rtrap", "house", "itri", "rtri"]), sol = OI.makeSol(s);
    const q = { tab:1, s, nt:OI.rndStrip(sol), u:pick(["cm", "cm", "m"]), le:rnd(0, 9) }, R = OI.derive(q), e = OI.lenEdge(R), v = sol.faces[e.f].E[e.k].v;
    const other = distinct(sol.L.concat(sol.d)).filter(x => Math.abs(x - v) > 1e-6); if(!other.length) continue;
    return ONE(oModel(q, R, "len", "lenq", { cat:"np-len", noGate:true, unit:R.u, pre:"Pink edge =", ans:v, dp:null, q:`Here is a ${sol.nm} and its net. How long is the pink edge?`, set:{ pred:true }, pic:ePic("oio", q, { pred:true }, "lenq", { hide:{}, H:240, wide:true, aria:"A solid and its net, with one edge of the net in pink" }),
      slips:other.map(x => ({ x, msg:"That is a different edge. Fold the net in your head: which edge of the solid does the pink edge become?" })), why:() => `Fold the net and the pink edge meets an edge that is ${vsN(v)} ${R.u} long. Edges that join are always the same length.` }));
  }
  return null;
}
/* ---------- is it a net? ---------- */
const NETWHY = { ok:"Yes: it folds up with no gaps", place:"No: two faces land in the same place", few:"No: there is a face missing", many:"No: there is one face too many", size:"No: one of the faces is the wrong size" };
const netKind = q => { const R = OI.derive(q), c = R.chk; return c.ok ? "ok" : q.mod && q.mod.drop != null ? "few" : q.mod && q.mod.dup != null ? "many" : q.mod && q.mod.wide ? "size" : "place"; };
function nIs(level, yes){
  const s = oSolid(level, level === "sweet" ? ["cube", "cube", "box"] : level === "mild" ? ["cube", "box", "rtri", "itri"] : ["rtri", "itri", "trap", "box"], false); if(!s) return null;
  const y = yes == null ? Math.random() < .45 : yes, kd = y ? null : level === "sweet" ? pick(["place", "place", "count"]) : pick(["place", "place", "count", "size"]), N = OI.makeNet(s, y, kd), q = { tab:2, s, tree:N.tree, mod:N.mod, u:"cm" }, R = OI.derive(q), k = netKind(q);
  if(y !== R.chk.ok) return null;
  const nm = R.base.cube ? "a cube" : /^[aeiou]/i.test(R.base.nm) ? "an " + R.base.nm : "a " + R.base.nm, keys = ["ok", "place", R.L.length > R.base.faces.length ? "many" : "few", "size"];
  return MC(oModel(q, R, "solid", "solid", { cat:"np-is", after:true, view:"Fold it up", q:`Is this the net of ${nm}?`, pic:oPic(q, "solid", { H:290, aria:"A diagram of flat faces joined along their edges" }), key:"is:" + k + (R.base.cube ? 1 : s.cs),
    opts:keys.map(x => NETWHY[x]), right:keys.indexOf(k), keep:true, two:true,
    why:() => k === "ok" ? "Every edge meets another edge, and every face has its own place." : k === "few" ? `${cap(nm)} has ${R.base.faces.length} faces, and this has only ${R.L.length}.` : k === "many" ? `${cap(nm)} has ${R.base.faces.length} faces, and this has ${R.L.length}.` : k === "size" ? "Two edges that have to meet aren’t the same length." : "Two of the faces fold to the same place, so another side stays open." }));
}
/* ---------- choose the net ---------- */
/* the outline of a diagram with its faces, the same however it is turned round or over: so no two choices look alike */
function netShape(L){
  const P = L.map(x => x.pts), out = [];
  for(let m = 0; m < 2; m++) for(let r = 0; r < 4; r++){
    const T = P.map(q => q.map(([x, y]) => { let a = m ? -x : x, b = y; for(let i = 0; i < r; i++) [a, b] = [-b, a]; return [a, b]; }));
    const x0 = Math.min(...T.flat().map(p => p[0])), y0 = Math.min(...T.flat().map(p => p[1]));
    out.push(T.map(q => q.map(p => Math.round((p[0] - x0) * 20) + "," + Math.round((p[1] - y0) * 20)).sort().join(" ")).sort().join("|"));
  }
  return out.sort()[0];
}
function nWhich(level){
  for(let g = 0; g < 12; g++){
    const s = oSolid(level, level === "sweet" ? ["cube", "box"] : level === "mild" ? ["box", "rtri", "itri"] : ["rtri", "itri", "trap", "rtrap"], false); if(!s) return null;
    const sol = OI.makeSol(s), Y = OI.makeNet(s, true), W = [], seen = new Set([netShape(OI.layNet(sol, Y.tree))]);
    for(let t = 0; t < 40 && W.length < 3; t++){ const N = OI.makeNet(s, false, pick(["place", "place", "count"])), q = { tab:2, s, tree:N.tree, mod:N.mod, u:"cm" }; if(OI.derive(q).chk.ok) continue; const k = netKind(q), id = netShape(OI.derive(q).L); if(seen.has(id) || W.filter(w => w.k === k).length > 1) continue; seen.add(id); W.push({ q, k }); }
    if(W.length < 3) continue;
    const y = { tab:2, s, tree:Y.tree, mod:null, u:"cm" }, R = OI.derive(y), q4 = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:"cm", py:false }, img = q => ePic("oio", q, {}, "solid", { W:330, H:210, u:11.5, aria:"A diagram of flat faces", skip:s => s.t === "tx" || s.t === "dim" });
    return MC(oModel(y, R, "solid", "solid", { cat:"np-which", after:true, same:false, pics:true, view:"Fold the right one", q:`Which of these folds up to make this ${sol.nm}?`, pic:oPic(q4, "solid", { H:200 }), opts:[img(y)].concat(W.map(w => img(w.q))),
      whys:[null].concat(W.map(w => NETWHY[w.k].replace(/^No: /, "In that one, ").replace("there is a face missing", "a face is missing") + ".")), why:() => "In the right one every edge meets another edge, and no two faces land in the same place." }));
  }
  return null;
}
/* ---------- drag one face so that it folds up ---------- */
function oneMove(sol, tree){ return tree.filter(t => t.par != null).some(t => OI.docksFor(sol, tree, t.f).some(d => OI.checkNet(sol, d.tree).ok)); }
function nMake(level){
  for(let g = 0; g < 60; g++){
    const s = oSolid(level, level === "sweet" ? ["cube", "box"] : level === "mild" ? ["cube", "box", "box", "rtri"] : level === "medium" ? ["rtri", "itri", "box"] : ["trap", "rtrap", "itri", "house"], false), sol = OI.makeSol(s), N = OI.makeNet(s, false, "place");
    if(N.mod) continue; const q = { tab:2, s, tree:N.tree, mod:null, u:"cm" }, R = OI.derive(q); if(R.chk.ok || !oneMove(sol, R.tree)) continue;
    const nm = R.base.cube ? "a cube" : "a " + R.base.nm;
    return BOARDQ(oModel(q, R, "move", "move", { cat:"np-make", only:["solid", "move"], keepLive:["move"], view:"Make it a net", q:`This isn’t a net yet. Drag <b>one face</b> to another edge so that it folds up to make ${nm}. Then check: it will fold up in front of you.`,
      why:() => `Every face needs its own place on the solid. ${sol.cube || s.cs === "box" ? "Opposite faces are never side by side." : `The two ${sol.end}s go at opposite ends.`}` }), "net", {});
  }
  return null;
}
/* ---------- which edge does the pink one join? ---------- */
function nEdge(level){
  for(let t = 0; t < 80; t++){
    const s = oSolid(level, level === "mild" ? ["box", "rtri", "cube"] : ["rtri", "itri", "trap", "box", "cube"], false), sol = OI.makeSol(s), q = { tab:1, s, nt:OI.rndStrip(sol), u:"cm", le:rnd(0, 9) }, R = OI.derive(q), J = OI.joinList(R), e = OI.lenEdge(R);
    const me = J.find(x => x.f === e.f && x.k === e.k); if(!me) continue; const mate = J.find(x => x.f === me.to[0] && x.k === me.to[1]); if(!mate) continue;
    const rest = shuffle(J.filter(x => x !== me && x !== mate)), pool = rest.filter(x => Math.abs(x.v - me.v) < 1e-6).concat(rest.filter(x => Math.abs(x.v - me.v) >= 1e-6)).slice(0, 3); if(pool.length < 3) continue;
    const C = shuffle([mate].concat(pool)), mk = C.map((x, i) => ({ f:x.f, k:x.k, h:"ABCD"[i] })).concat([{ f:me.f, k:me.k, h:"", pink:true }]);
    return MC(oModel(q, R, "len", "len", { cat:"np-edge", after:true, view:"Fold it and see", q:`This net of a ${sol.nm} is folded up. Which edge does the <b class="cUnk">pink</b> edge join?`, pic:oPic(q, "open", { H:300, set:{}, v:{ inset:false, labs:"none" }, add:(E0, sp) => AP.edgeMarks(sp, E0.G.u, mk) }),
      opts:C.map((x, i) => "ABCD"[i]), right:C.indexOf(mate), keep:true, row:true, whys:C.map(x => x === mate ? null : Math.abs(x.v - me.v) > 1e-6 ? "Those edges aren’t the same length, so they can’t join." : null), why:() => "Fold the faces up one at a time and follow the pink edge round. Edges that join are the same length." }));
  }
  return null;
}
/* ---------- surface area of a prism ---------- */
function oSlips(R, q){
  const sol = R.sol, G = R.G, out = [], add = (x, msg) => out.push({ x, msg }), s = sol.s, d = sol.d;
  if(s.cs === "box"){ const w = s.p.w, h = s.p.h; add(w * h * d, "That is length × width × height: what fills it, not what covers it."); add(w * h + w * d + h * d, "That counts only one of each pair of faces. Opposite faces match, so there are two of each."); add(4 * w * d, "Are the ends counted?"); }
  else { add(sol.per * d, "Add the two ends as well."); add(sol.per * d + sol.endA, "There are two ends."); add(sol.endA * d, "That is what fills it: the volume. Add the areas of the faces."); if(sol.end === "triangle"){ add(sol.per * d + 4 * sol.endA, "A triangle is half of base × height."); } }
  if(sol.slant.length && sol.legs){ const n = sol.slant.length, L = sol.L[sol.slant[0]]; add(R.sa - n * (L - sol.legs[1]) * d, "The sloping faces are longer than the height: use the length of the slope."); }
  const off = q.off || []; if(off.length) add(sol.sa, "That is every face. Read the question again: some of them don’t count.");
  G.forEach(g => { if(g.n > 1) add(R.sa - g.area, `Did you count ${g.n === 2 ? "both" : "all " + g.n} of the faces that match?`); });
  return out;
}
function nSA(level, k0){
  const s = oSolid(level, k0 ? [k0] : level === "sweet" ? ["box", "box", "sq", "rtri"] : null); if(!s) return null;
  const sol = OI.makeSol(s), py = !!sol.slant.length && (level === "spicy" ? true : level === "medium" ? Math.random() < .5 : false), q = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:pick(["cm", "cm", "m"]), py }, R = OI.derive(q);
  return ONE(oModel(q, R, "<ans", "solid", { cat:"np-sa", unit:oU(R), pre:"Surface area =", ans:R.sa, dp:null, q:`Find the surface area of this ${sol.nm}.${py ? " (The slope isn’t marked.)" : ""}`, pic:oPic(q), slips:oSlips(R, q), why:() => oWork(R) }));
}
/* the strip and the two ends */
function nStrip(level){
  const s = oSolid(level, ["rtri", "itri", "trap", "house"], false), sol = OI.makeSol(s), q = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:"cm", py:false }, R = OI.derive(q), P = sol.per, d = sol.d, A = sol.endA;
  return ONE({ cat:"np-strip", key:"strip", unit:"cm²", pre:"Surface area =", ans:R.sa, dp:null, q:`Each end of a prism has a perimeter of ${vsN(P)} cm and an area of ${vsN(A)} cm². The prism is ${vsN(d)} cm long. What is its surface area?`,
    slips:[{ x:P * d, msg:"That is all of the rectangles. Add the two ends." }, { x:P * d + A, msg:"There are two ends." }, { x:A * d, msg:"That is the volume. The rectangles make a strip: perimeter × length." }, { x:2 * P * d + 2 * A, msg:"The perimeter goes all the way round already: count the strip once." }],
    why:() => `The rectangles make one strip: ${vsN(P)} × ${vsN(d)} = ${vsN(rd(P * d, 4))}. Two ends: 2 × ${vsN(A)} = ${vsN(2 * A)}. ${vsN(rd(P * d, 4))} + ${vsN(2 * A)} = ${vsN(R.sa)} cm².` });
}
/* ---------- in context ---------- */
const OCTX = { tank:"A fish tank", gift:"A gift box", choc:"A chocolate box", tent:"A tent", room:"A room", ramp:"A ramp", skip:"A skip bin", shed:"A shed", steps:"Two steps" };
function oCtxQ(c, find){ for(let t = 0; t < 200; t++){ const q = OI.finC(Object.assign({ tab:5, c }, OI.CTX[c].mk()), find); if(OI.okQ(q).ok) return q; } return null; }
const NOTNEED = { tank:"It has no lid. Which face has no glass?", tent:"It has no floor. Which face has no canvas?", skip:"It is open at the top. Which face has no steel?", shed:"It stands on the ground, with no steel floor. Which face has no steel?", ramp:"The bottom is on the ground and the upright side is against a step. Only the other faces are painted. Which faces aren’t painted?",
  steps:"The bottom is on the ground and the tall side is against a wall. Carpet covers the rest. Which faces have no carpet?", room:"Only the walls and the ceiling are painted. Which face isn’t painted?", gift:"Paper covers it all over. Which faces have no paper?" };
function nOff(level){
  const c = pick(level === "sweet" ? ["tank", "tent", "room", "skip"] : level === "mild" ? ["tent", "shed", "skip", "ramp"] : ["ramp", "steps", "shed"]), q = oCtxQ(c, false); if(!q) return null; const R = OI.derive(q), n = q.off.length;
  const nm = q.off.map(i => R.sol.faces[i].nm);
  return BOARDQ(oModel(q, R, "whichq", "whichq", { cat:"np-off", key:"off:" + c, only:["solid", "open", "whichq", "which", "ans"], keepLive:["whichq"], view:"Which faces count?", q:`${OCTX[c]} is ${R.sol.s.cs === "L" ? "an " : "a "}${R.sol.nm}. ${NOTNEED[c]} Click ${n > 1 ? "them" : "it"} on the net.`,
    why:() => `${OI.CTX[c].why} So ${R.sol.faces.length - n} faces count, and ${n > 1 ? "these don’t" : "this one doesn’t"}: ${andJ(nm.map(x => "the " + x))}.` }), "pick", { ans:q.off.slice() });
}
const OCTXLV = { sweet:["tank", "gift"], mild:["tent", "choc", "tank", "room"], medium:["tent", "shed", "ramp", "skip", "steps"], spicy:["shed", "skip", "ramp", "steps", "room"] };
function nCtx(level, c0){
  const c = c0 || pick(OCTXLV[level]), find = level === "spicy" || (level === "medium" && Math.random() < .4), q = oCtxQ(c, find); if(!q) return null; const R = OI.derive(q), C = OI.CTX[c], cost = !!(q.rate || q.cover), m = OI.money;
  const why = () => `${C.why} ${oWork(R)}` + (q.cover ? ` ${vsN(R.sa)} ÷ ${vsN(q.cover)} ${isWholeN(R.packs * 100) ? "=" : "≈"} ${vsN(R.packs)}, so buy ${R.buy} litres: ${R.buy} × ${m(q.price)} = ${m(R.cost)}.` : q.rate ? ` Cost: ${vsN(R.sa)} × ${m(q.rate)} = ${m(R.cost)}.` : "");
  const sl = oSlips(R, q).map(x => cost && q.rate ? { x:x.x * q.rate, msg:x.msg } : x).concat(cost ? [{ x:R.sa, msg:"That is the area. Now find what it costs." }] : [], q.cover ? [{ x:Math.floor(R.packs) * q.price, msg:"That isn’t enough paint: round up to whole litres." }, { x:R.packs * q.price, msg:"It is sold in whole litres: round up first." }, { x:R.buy, msg:"That is how many litres. What do they cost?" }] : []);
  return ONE(oModel(q, R, "<ans", "solid", { cat:"np-ctx", key:"ctx:" + c, ans:cost ? R.cost : R.sa, dp:cost ? 2 : null, money:cost, unit:cost ? "" : oU(R), post:cost ? "" : oU(R), pre:cost ? "Cost =" : "Area =", q:C.ask(q, q.py), slips:sl, why }));
}
const isWholeN = v => Math.abs(v - Math.round(v)) < 1e-7;
/* ---------- spot the mistake ---------- */
function nMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["vol", "three"] : level === "mild" ? ["vol", "three", "half"] : ["half", "slope", "ends", "open"]), n = vsN;
  if(k === "vol" || k === "three"){ const s = oSolid("sweet", ["box"], false), q = { tab:4, s, nt:[2, 0, 0], u:"cm", py:false }, R = OI.derive(q), w = s.p.w, h = s.p.h, d = s.d;
    return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:k === "vol" ? `${who} says the surface area of this box is ${n(w)} × ${n(d)} × ${n(h)} = ${n(w * d * h)} cm². What went wrong?` : `${who} says the surface area of this box is ${n(w)} × ${n(h)} + ${n(w)} × ${n(d)} + ${n(d)} × ${n(h)} = ${n(w * h + w * d + d * h)} cm². What went wrong?`,
      opts:k === "vol" ? ["That is what fills the box (its volume), not what covers it", "Nothing: that is right", "The three lengths should be added", "It should be halved"] : ["Only three faces are counted: there are two of each", "Nothing: that is right", "The areas should be multiplied", "One of the faces is counted twice"], why:() => oWork(R) }); }
  if(k === "open"){ const w = pick([30, 40, 50]), d = pick([20, 25]), h = pick([15, 20, 30]), all = 2 * (w * d + w * h + d * h);
    return MC({ cat:"np-mis", key:"m:" + k, two:true, q:`An open box (no lid) is ${w} cm long, ${d} cm wide and ${h} cm high. ${who} says it takes 2 × (${w} × ${d} + ${w} × ${h} + ${d} × ${h}) = ${n(all)} cm² of cardboard. What went wrong?`,
      opts:["The lid is counted, but there isn’t one", "Nothing: that is right", "The base is counted, but it isn’t needed", "The sides are counted twice"], why:() => `Take the lid away: ${n(all)} − ${w} × ${d} = ${n(all - w * d)} cm².` }); }
  const s = oSolid(level, ["itri", "rtri"], false), q = { tab:4, s, nt:[1, 0, 0], u:"cm", py:false }, R = OI.derive(q), p = s.p, d = s.d, a = s.cs === "itri" ? p.b : p.a, b = s.cs === "itri" ? p.h : p.b, L = R.sol.L[R.sol.slant[0]];
  if(k === "half") return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`For the two ends of this prism, ${who} writes 2 × ${n(a)} × ${n(b)} = ${n(2 * a * b)} cm². What went wrong?`,
    opts:["Each end is a triangle: half of base × height", "Nothing: that is right", "There is only one end", `The ends are ${n(a)} × ${n(d)}`], why:() => `Two triangles: 2 × ½ × ${n(a)} × ${n(b)} = ${n(a * b)} cm².` });
  if(k === "slope") return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`For a sloping face of this prism, ${who} writes ${n(b)} × ${n(d)} = ${n(b * d)} cm². What went wrong?`,
    opts:[`The sloping face is ${n(L)} cm by ${n(d)} cm`, "Nothing: that is right", "A sloping face is a triangle", `It should be halved: ½ × ${n(b)} × ${n(d)}`], why:() => `${n(b)} cm is the height of the triangle. The edge of the sloping face is the slope, ${n(L)} cm: ${n(L)} × ${n(d)} = ${n(rd(L * d, 4))} cm².` });
  return MC({ cat:"np-mis", key:"m:" + k, pic:oPic(q), two:true, q:`${who} adds the three rectangles of this prism: ${R.sol.L.map(x => `${n(x)} × ${n(d)}`).join(" + ")} = ${n(rd(R.sol.per * d, 4))} cm², and says that is the surface area. What went wrong?`,
    opts:["The two triangles are missing", "Nothing: that is right", "One of the rectangles is counted twice", "The areas should be halved"], why:() => oWork(R) });
}
/* ---------- back from a surface area to a length ---------- */
function nBack(level){
  const k = pick(level === "medium" ? ["cube", "strip", "len"] : ["strip", "len", "sq", "cube"]), n = vsN;
  if(k === "cube"){ const a = rnd(3, 12), S0 = 6 * a * a; return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Edge =", ans:a, dp:null, q:`A cube has a surface area of ${n(S0)} cm². How long is each edge?`,
    slips:[{ x:a * a, msg:"That is the area of one face. Take the square root for the edge." }, { x:Math.sqrt(S0), msg:"Share it between the six faces first." }, { x:S0 / 6 / 4, msg:"A square’s side is the square root of its area, not a quarter of it." }], why:() => `Six equal faces: ${n(S0)} ÷ 6 = ${a * a} cm² each, and √${a * a} = ${a} cm.` }); }
  if(k === "strip"){ const s = oSolid("medium", ["rtri", "itri", "trap"], false), sol = OI.makeSol(s), P = sol.per, A = sol.endA, d = sol.d, SA = sol.sa;
    return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Length =", ans:d, dp:null, q:`Each end of a prism has a perimeter of ${n(P)} cm and an area of ${n(A)} cm². The surface area of the prism is ${n(SA)} cm². How long is the prism?`,
      slips:[{ x:SA / P, msg:"Take the two ends away first." }, { x:(SA - A) / P, msg:"There are two ends to take away." }, { x:SA - 2 * A, msg:"That is the area of the strip. Divide by the distance around the end." }], why:() => `Take away the two ends: ${n(SA)} − 2 × ${n(A)} = ${n(rd(SA - 2 * A, 4))} cm². That strip is ${n(P)} cm around, so the length is ${n(rd(SA - 2 * A, 4))} ÷ ${n(P)} = ${n(d)} cm.` }); }
  const w = rnd(3, 9), h = k === "sq" ? w : rnd(2, 8), d = rnd(4, 14), SA = 2 * (w * h + (w + h) * d); if(d === w || d === h) return null;
  return ONE({ cat:"np-back", key:"b:" + k, unit:"cm", pre:"Length =", ans:d, dp:null, q:k === "sq" ? `A box has two square ends, ${w} cm by ${w} cm. Its surface area is ${n(SA)} cm². How long is the box?` : `A box is ${w} cm wide and ${h} cm high. Its surface area is ${n(SA)} cm². How long is it?`,
    slips:[{ x:SA / (w * h), msg:"That would be for a volume. Take the two ends away, then divide by the distance around the end." }, { x:SA / (2 * (w + h)), msg:"Take the two ends away first." }, { x:(SA - w * h) / (2 * (w + h)), msg:"There are two ends to take away." }], why:() => `The two ends: 2 × ${w} × ${h} = ${2 * w * h}. The rest is ${n(SA)} − ${2 * w * h} = ${n(SA - 2 * w * h)}, a strip ${2 * (w + h)} cm around: ${n(SA - 2 * w * h)} ÷ ${2 * (w + h)} = ${d} cm.` });
}
/* =====================================================================
   CYLINDERS AND COMPOSITE SOLIDS (scope cyl) — Unroll It (ENG.uri). How
   long is the label?; the curved surface; which working; closed, open and
   half cylinders; joined solids and what is hidden; pipes and boxes with
   a hole; click the surfaces that aren't needed; tanks, pools and
   rollers; spot the mistake; and back from an area to a height.
   ===================================================================== */
const UR = ENG.uri;
const uDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .2 : .35);
const uGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
const uU = R => R.u + "²";
const uSet = { num:"whole", giv:"r", s2:"mix", s3:"mix", s4:"mix", s5:"mix" };
function uQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 600; t++){
    const q = UR.makeQ(tab, Object.assign({}, uSet, { num:uDec(level) ? "dec" : "whole", giv:uGiv(level) }, o.set || {}));
    if(o.ctx && q.c !== o.ctx) continue;
    if(o.u) q.u = o.u;
    if(level === "sweet" && !q.c && Object.values(q.s).some(v => typeof v === "number" && v > 12)) continue;
    if(!UR.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
const uModel = (q, R, stop, start, o) => modelOf("uri", q, R, stop, start, "Unroll It", Object.assign({ key:"ur:" + q.tab + (q.ty || q.s.k) }, o || {}));
const uPic = (q, step, o) => ePic("uri", q, {}, step || "solid", Object.assign({ aria:"The solid for this question", H:240, u:15 }, o || {}));
const radT = (q, R) => q.giv === "d" ? `r = ${vsN(2 * R.r)} ÷ 2 = ${vsN(R.r)} ${R.u}. ` : "";
const uSum = G => { const L = G.map(g => g.tot).sort((a, b) => hasPi(a) - hasPi(b)); return L.map((a, i) => { const t = exT(a); return i && t[0] === MINUS ? `${MINUS} ${t.slice(1)}` : (i ? "+ " : "") + t; }).join(" "); };
/* each surface, then all of them */
function uWork(q, R){
  const L = R.G.map(g => `${g.nm}: ${g.n > 1 ? `${g.n} × ${/ − /.test(g.fT) ? `(${g.fT})` : g.fT}` : g.fT} = ${exT(g.tot)}`), s = uSum(R.G), t = exT(R.tot);
  return radT(q, R) + `${cap(L.join("; "))}${R.G.length > 1 ? `. ${s === t ? "Together:" : s + " ="} ${t}` : ""} ${uU(R)}.`;
}
/* wrong areas that come from a known mistake */
function uSlips(q, R){
  const s = q.s, out = [], add = (a, b, msg) => out.push({ e:EXq(a, b), msg }), T = R.tot, r = s.r, h = s.h;
  if(s.k === "cyl"){
    const on = R.on.map(p => p.id), nC = on.filter(x => x !== "cur").length;
    if(on.includes("cur")){ if(nC) add(0, 2 * r * h, "That is only the curved surface. Which circles are there as well?"); add(0, 2 * r * h + 2 * r * r, nC === 2 ? "" : "That counts two circles. Read the question again: is it open?"); add(0, 2 * r * h + r * r, nC === 1 ? "" : nC === 2 ? "A closed cylinder has two circles." : "That counts a circle that isn’t there."); }
    add(0, 4 * r * h * 1 + nC * 4 * r * r, `That uses the diameter. The radius is ${vsN(r)}.`); add(0, r * r * h, "That is π × r² × h: what fills it, not what covers it."); add(0, r * h + nC * r * r, "The distance around a circle is 2 × π × r."); add(2 * r * h, nC * r * r, "The label isn’t as long as the can is wide: it goes once around the circle, 2 × π × r.");
  }
  if(s.k === "half"){ add(0, T.b, "Cutting it in half made a new flat face. Add it."); add(0, 2 * r * h + 2 * r * r, "That is a whole cylinder."); add(2 * r * h, 2 * r * h + 2 * r * r, "Half of a cylinder has half of the curved surface, and two semicircles."); if(!T.a) add(2 * r * h, T.b, "The flat face isn’t there. Read the question again."); }
  if(R.touch){ const a = R.touch.a, all = UR.exAdd(R.lowA, R.upA); add(all.a, all.b, "That adds the two solids. Where they touch, two pieces are hidden."); add(all.a - a.a, all.b - a.b, "There are two hidden pieces: one on each solid."); add(R.lowA.a, R.lowA.b, "That is only one of the solids."); }
  if(R.D.hole){ const rr = s.r * s.r, w = UR.saOf(UR.wholeOf(s)); add(w.a, w.b, "That is the solid before the hole. What does the hole take away, and what does it add?"); add(w.a, w.b - 2 * rr, "Don’t forget the curved surface inside the hole."); add(w.a, w.b + 2 * s.r * s.h, "The hole takes a circle away from each end."); add(w.a, w.b - rr + 2 * s.r * s.h, "The hole goes right through: it takes a circle from both ends."); }
  if(R.off.length && q.c && !R.touch){ const f = UR.sumA(R.parts); add(f.a, f.b, "That is every surface. Read the question again: some of them don’t count."); }
  return out.filter(x => x.msg);
}
const canN = q => `${/^[aeiou]/i.test(UR.TYPES[q.ty]) ? "an" : "a"} ${UR.TYPES[q.ty]}`;
/* ---------- how long is the label? ---------- */
function yLen(level){
  const q = uQ(1, level, { u:"cm" }); if(!q) return null; const R = UR.derive(q), r = q.s.r;
  return AREA(uModel(q, R, "len", "solid", { cat:"sc-len", level, e:EXq(0, 2 * r), unit:R.u, pre:"Length =", q:"The label goes once around this can, and it is unrolled into a rectangle. How long is the rectangle?", pic:uPic(q),
    slips:[{ x:2 * r, msg:"That is how wide the can is. The label goes all the way round the circle." }, { e:EXq(0, r * r), msg:"That is the area of the circle. The label is as long as the distance around it." }, { e:EXq(0, r), msg:"That is half of the way round." }, { e:EXq(0, 4 * r), msg:`${vsN(2 * r)} is the diameter: the distance around is π × the diameter, or 2 × π × the radius.` }],
    why:() => `It is as long as the distance around the circle: ${q.giv === "d" ? `π × ${vsN(2 * r)}` : `2 × π × ${vsN(r)}`} = ${exT(EXq(0, 2 * r))} ${R.u}.` }));
}
/* ---------- the curved surface ---------- */
function yCurved(level){
  const q = uQ(1, level); if(!q) return null; const R = UR.derive(q);
  return AREA(uModel(q, R, "len", "solid", { cat:"sc-curved", level, e:R.tot, unit:uU(R), pre:"Curved surface =", q:"Find the area of the curved surface of this cylinder.", pic:uPic(q), slips:uSlips(Object.assign({}, q), R).filter(x => !/circles are there|closed cylinder/.test(x.msg)),
    why:() => `Unrolled, it is a rectangle: the distance around the circle × the height. ${radT(q, R)}2 × π × ${vsN(q.s.r)} × ${vsN(q.s.h)} = ${exT(R.tot)} ${uU(R)}.` }));
}
/* ---------- which working gives the surface area? ---------- */
function yWhich(level){
  const ty = pick(level === "sweet" ? ["closed", "open"] : ["closed", "open", "half", "sleeve"]), q = uQ(2, level, { set:{ s2:ty === "sleeve" || ty === "open" ? "open" : ty, giv:"r" }, ok:x => x.ty === ty }); if(!q) return null;
  const R = UR.derive(q), r = vsN(q.s.r), h = vsN(q.s.h), C = `π × ${r}²`, K = `2 × π × ${r} × ${h}`, F = { closed:`2 × ${C} + ${K}`, open:`${C} + ${K}`, sleeve:K, half:`${C} + π × ${r} × ${h} + ${vsN(2 * q.s.r)} × ${h}` };
  const W = { closed:[F.open, F.sleeve, `${C} × ${h}`], open:[F.closed, F.sleeve, `${C} × ${h}`], sleeve:[F.closed, F.open, `2 × ${r} × ${h}`], half:[`${C} + π × ${r} × ${h}`, F.closed, `½ × ${C} + π × ${r} × ${h}`] }[ty];
  const say = { closed:"That counts only one circle.", open:"That counts one circle.", sleeve:"That is only the curved surface." };
  const whys = { closed:["A closed cylinder has two circles.", "The two circles are missing.", "That is what fills it: the volume."], open:["It has no top, so there is only one circle.", "The bottom is missing.", "That is what fills it: the volume."], sleeve:["It is open at both ends, so there are no circles.", "It is open at both ends, so there are no circles.", "The label goes around the circle, not straight across."], half:["The new flat face is missing.", "That is a whole cylinder.", "There are two semicircles, and a flat face."] }[ty];
  return MC(uModel(q, R, "open", "solid", { cat:"sc-which", calc:true, key:"which:" + ty, q:`Which working gives the surface area of this ${UR.TYPES[ty]}?${ty === "open" || ty === "sleeve" ? " (Count the outside only.)" : ""}`, pic:uPic(q), opts:[F[ty]].concat(W), whys:[null].concat(whys), two:true, why:() => uWork(q, R) }));
}
/* ---------- surface area: closed, open, half ---------- */
function ySA(level, ty0){
  const ty = ty0 || pick(level === "sweet" ? ["closed", "closed", "open"] : level === "mild" ? ["closed", "open", "half"] : ["closed", "half", "open", "sleeve"]), q = uQ(2, level, { set:{ s2:ty === "sleeve" || ty === "open" ? "open" : ty }, ok:x => x.ty === ty }); if(!q) return null;
  const R = UR.derive(q), G = R.G, u = uU(R);
  if(level === "sweet" && ty === "closed" && Math.random() < .5){
    const c = EXq(0, 2 * q.s.r * q.s.r), k = EXq(0, 2 * q.s.r * q.s.h), e = [k, c, R.tot];
    return MULTI(uModel(q, R, "<ans", "solid", { cat:"sc-sa", ans:e.map(exV), e, labs:["Curved surface =", "Two circles =", "Surface area ="], units:[u, u, u], dp:1, set:{ ans:"both", dp:1 }, q:"Find the surface area of this closed cylinder, one step at a time. Give each answer to 1 decimal place.", pic:uPic(q),
      slips:[[{ e:EXq(0, q.s.r * q.s.h), msg:"The distance around the circle is 2 × π × r." }], [{ e:EXq(0, q.s.r * q.s.r), msg:"That is one circle. There are two." }], uSlips(q, R)], why:() => `${uWork(q, R)} On the calculator, ${e.map(x => `${exT(x)} ≈ ${V(rd(exV(x), 1))}`).join(", ")}.` }));
  }
  return AREA(uModel(q, R, "<ans", "solid", { cat:ty === "closed" ? "sc-sa" : "sc-open", level, e:R.tot, unit:u, pre:"Surface area =", q:`Find the surface area of this ${UR.TYPES[ty]}.${ty === "open" || ty === "sleeve" ? " Count the outside only." : ""}`, pic:uPic(q), slips:uSlips(q, R), why:() => uWork(q, R) }));
}
/* ---------- joined solids ---------- */
const JN = { cb:["cylinder", "box"], cc:["small cylinder", "big cylinder"], hb:["half cylinder", "box"] };
function uJoinWork(R){ const t = R.touch, two = EXq(2 * t.a.a, 2 * t.a.b), up = exT(R.upA); return `${cap(R.D.low)}: ${exT(R.lowA)}. ${cap(R.D.up)}: ${up}. Hidden: 2 × ${t.fT} = ${exT(two)}. ${exT(R.lowA)} + ${/ /.test(up) ? `(${up})` : up} − ${exT(two)} = ${exT(R.tot)} ${uU(R)}.`; }
function yHid(level){
  const k = pick(level === "sweet" ? ["cb", "cc"] : ["cb", "cc", "hb"]), q = uQ(3, level, { set:{ s3:k } }); if(!q) return null; const R = UR.derive(q), t = R.touch, two = EXq(2 * t.a.a, 2 * t.a.b);
  return AREA(uModel(q, R, "touch", "apart", { cat:"sc-hid", level, e:two, unit:uU(R), pre:"Hidden =", q:`The ${JN[k][0]} is stuck on top of the ${JN[k][1]}. How much of their surfaces is hidden altogether, where they touch?`, pic:uPic(q),
    slips:[{ e:t.a, msg:"That is the piece on one of them. There is one on each solid." }], why:() => `Where they touch, there is ${t.shape === "circle" ? "a circle" : "a rectangle"} on each solid: 2 × ${t.fT} = ${exT(two)} ${uU(R)}.` }));
}
function yGiven(level){
  const k = pick(["cb", "cc"]), q = uQ(3, level, { set:{ s3:k, num:"whole" } }); if(!q) return null; const R = UR.derive(q), t = R.touch, dec = level === "sweet" || level === "mild", f = e => dec ? V(rd(exV(e), 1)) : exT(e), u = uU(R);
  const a = rd(exV(R.lowA), 1), b = rd(exV(R.upA), 1), c = rd(exV(t.a), 1), ans = dec ? rd(a + b - 2 * c, 1) : null, o = { cat:"sc-join", level, unit:u, pre:"Surface area =", pic:uPic(q) };
  const text = `On its own, the ${JN[k][1]} has a surface area of ${f(R.lowA)} ${u}, and the ${JN[k][0]} has a surface area of ${f(R.upA)} ${u}. They are stuck together, and each circle where they touch is ${f(t.a)} ${u}. What is the surface area of the new solid?`;
  if(!dec) return AREA(uModel(q, R, "touch", "apart", Object.assign(o, { e:R.tot, form:"pi", q:text, slips:uSlips(q, R), why:() => uJoinWork(R) })));
  return ONE(uModel(q, R, "touch", "apart", Object.assign(o, { ans, dp:null, q:text, slips:[{ x:rd(a + b, 1), msg:"That adds the two solids. Where they touch, two circles are hidden." }, { x:rd(a + b - c, 1), msg:"There are two hidden circles: one on each solid." }],
    why:() => `Take away both hidden circles: ${V(a)} + ${V(b)} − 2 × ${V(c)} = ${V(ans)} ${u}.` })));
}
function yJoin(level, k0){
  const k = k0 || pick(level === "mild" ? ["cb", "cc"] : ["cb", "cc", "hb"]), q = uQ(3, level, { set:{ s3:k } }); if(!q) return null; const R = UR.derive(q);
  return AREA(uModel(q, R, "touch", "solid", { cat:"sc-join", level, e:R.tot, unit:uU(R), pre:"Surface area =", q:`This solid is ${R.D.nm.replace(/^/, /^[aeiou]/i.test(R.D.nm) ? "an " : "a ")}. Find its surface area, including the bottom.`, pic:uPic(q), slips:uSlips(q, R), why:() => uJoinWork(R) }));
}
/* ---------- holes: pipes, and a box with a hole ---------- */
function yHole(level, k0){
  const k = k0 || pick(["pipe", "pipe", "bh"]), q = uQ(4, level, { set:{ s4:k } }); if(!q) return null; const R = UR.derive(q);
  return AREA(uModel(q, R, "<ans", "solid", { cat:"sc-hole", level, e:R.tot, unit:uU(R), pre:"Surface area =", q:k === "pipe" ? "Find the surface area of this pipe: the outside, the inside and the two ends." : "Find the surface area of this box. The round hole goes right through it, so count the inside of the hole too.", pic:uPic(q), slips:uSlips(q, R), why:() => uWork(q, R) }));
}
function yDrill(level){
  const u = "cm", up = Math.random() < .5, r = up ? rnd(2, 4) : rnd(4, 6), H = up ? rnd(r + 2, 12) : rnd(2, r - 1);
  const w = 2 * r + rnd(3, 6), d = 2 * r + rnd(2, 5), q = { tab:4, s:{ k:"bh", w, d, h:H, r }, giv:"r", u }, R = UR.derive(q); if(!UR.okQ(q).ok) return null;
  return MC(uModel(q, R, "whole", "whole", { cat:"sc-hole", key:"drill", after:true, view:"Drill the hole", q:`A round hole with a radius of ${r} cm is drilled right through a box ${H} cm high. Does the surface area of the box go up or down?`, pic:uPic(q, "solid"), right:up ? 0 : 1, two:true,
    opts:["Up: the inside of the hole is more than the two circles", "Down: the two circles are more than the inside of the hole", "Down: two circles are lost and nothing is added", "It stays the same"], why:() => `Lost: two circles, 2 × π × ${r}² = ${exT(EXq(0, 2 * r * r))} cm². Added: the inside of the hole, 2 × π × ${r} × ${H} = ${exT(EXq(0, 2 * r * H))} cm². So it goes ${up ? "up" : "down"}.` }));
}
/* ---------- in context ---------- */
const UTXT = { label:"A paper label goes once around a tin.", tank:"A closed rainwater tank stands on the ground. The top and the side are painted, but not the bottom.", pool:"A paddling pool has a liner on its floor and its wall. It is open at the top.", roller:"A garden roller rolls across a lawn. Only the part that touches the lawn counts.",
  tunnel:"A greenhouse is a half cylinder lying on the ground. Plastic covers the curved roof and both ends.", trough:"A water trough is half a cylinder, open at the top.", cake:"A cake has two round tiers. Icing covers everything you can see, but not the bottom.", stand:"A display stand is a cylinder on a box. Everything except the bottom is painted.", post:"A letterbox is a box with a half cylinder on top. The outside is painted, except for the bottom." };
function yOff(level){
  const c = pick(level === "sweet" ? ["label", "tank", "pool"] : level === "mild" ? ["tank", "pool", "roller", "tunnel", "trough"] : ["trough", "tunnel", "cake", "stand", "post"]), q = uQ(5, level, { ctx:c }); if(!q) return null; const R = UR.derive(q), n = R.off.length, nm = R.off.map(i => R.parts.find(p => p.id === i).nm);
  return BOARDQ(uModel(q, R, "whichq", "whichq", { cat:"sc-off", key:"off:" + c, only:["solid", "apart", "open", "whichq", "which", "ans"], keepLive:["whichq"], view:"Which surfaces count?", q:`${UTXT[c]} Click every surface on the board that is <b>not</b> needed.`,
    why:() => `${UR.CTX[c].why} So ${R.on.length === 1 ? "only the curved surface counts" : `${R.on.length} surfaces count`}, and ${n > 1 ? "these don’t" : "this one doesn’t"}: ${andJ(nm.map(x => "the " + x))}.` }), "pick", { ans:R.off.slice() });
}
const UCTXLV = { sweet:["label", "pool"], mild:["tank", "pool", "label", "tunnel"], medium:["tank", "trough", "tunnel", "roller", "cake"], spicy:["cake", "stand", "post", "drain", "roller"] };
function yCtx(level, c0){
  const c = c0 || pick(UCTXLV[level]), q = uQ(5, level, { ctx:c }); if(!q) return null; const R = UR.derive(q), C = UR.CTX[c], D = q.giv === "d" ? `a diameter of ${vsN(2 * R.r)} ${R.u}` : `a radius of ${vsN(R.r)} ${R.u}`, m = UR.money, u = uU(R);
  const text = C.ask(q, D), base = { cat:"sc-ctx", key:"ctx:" + c, level, unit:u, pre:"Area =", slips:uSlips(q, R) };
  if(q.rate){ return ONE(uModel(q, R, "<ans", "solid", { cat:"sc-ctx", key:"ctx:" + c, money:true, ans:R.cost, dp:2, pre:"Cost =", unit:"", post:"", q:text + " Answer to the nearest cent.", set:{ ans:"both", dp:1 },
    slips:uSlips(q, R).map(x => ({ x:exV(x.e) * q.rate, msg:x.msg })).concat([{ x:R.val, msg:"That is the area. Now find what it costs." }]), why:() => `${C.why} ${uWork(q, R)} Cost: ${hasPi(R.tot) && R.tot.a ? `(${exT(R.tot)})` : exT(R.tot)} × ${m(q.rate)} ≈ ${m(R.cost)}.` })); }
  if(q.times){ const e = EXq(R.tot.a * q.times, R.tot.b * q.times); return AREA(uModel(q, R, "<ans", "solid", Object.assign(base, { e, q:text, form:level === "spicy" ? pick(["pi", "d1"]) : "d1", slips:[{ e:R.tot, msg:"That is one turn." }].concat(uSlips(q, R).map(x => ({ e:EXq(x.e.a * q.times, x.e.b * q.times), msg:x.msg }))), why:() => `${uWork(q, R)} ${q.times} turns: ${q.times} × ${exT(R.tot)} = ${exT(e)} ${u}.` }))); }
  return AREA(uModel(q, R, "<ans", "solid", Object.assign(base, { e:R.tot, q:text, why:() => `${C.why} ${uWork(q, R)}` })));
}
/* ---------- double the radius, or the height? ---------- */
function yDbl(level){
  const q = uQ(2, level, { set:{ s2:"closed", giv:"r", num:"whole" }, ok:x => Number.isInteger(x.s.r) }); if(!q) return null; const R = UR.derive(q), r = q.s.r, h = q.s.h, A = EXq(0, 2 * r * h + 2 * r * r), B = EXq(0, 4 * r * h + 8 * r * r), C = EXq(0, 4 * r * h + 2 * r * r);
  return MC(uModel(q, R, "solid", "solid", { cat:"sc-dbl", key:"dbl", q:"You can double the radius of this closed cylinder, or double its height. Which makes its surface area bigger?", pic:uPic(q), two:true,
    opts:["Double the radius", "Double the height", "Both the same", "Neither changes it"], why:() => `It starts at ${exT(A)} ${uU(R)}. Doubling the height only doubles the curved surface: ${exT(C)}. Doubling the radius doubles that too, and makes each circle 4 times as big: ${exT(B)} ${uU(R)}.` }));
}
/* ---------- spot the mistake ---------- */
function yMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["label", "one"] : level === "mild" ? ["label", "one", "diam", "open"] : level === "medium" ? ["diam", "join", "half", "open"] : ["join", "pipe", "half", "once"]), n = vsN;
  if(k === "join" || k === "once"){ const q = uQ(3, level, { set:{ s3:pick(["cb", "cc"]), num:"whole" } }); if(!q) return null; const R = UR.derive(q), kk = q.s.k, all = UR.exAdd(R.lowA, R.upA), one = UR.exAdd(all, R.touch.a, -1);
    return MC(uModel(q, R, "apart", "solid", { cat:"sc-mis", key:"m:" + k, pic:uPic(q), two:true, view:"Pull them apart", q:`The ${JN[kk][1]} has a surface area of ${exT(R.lowA)} cm² and the ${JN[kk][0]} ${exT(R.upA)} cm². `.replace(/cm²/g, uU(R)) + `${who} says the surface area of the joined solid is ${exT(k === "join" ? all : one)} ${uU(R)}. What went wrong?`,
      opts:[k === "join" ? "Two circles are hidden where they touch: take both away" : "Only one hidden circle was taken away: there are two", "Nothing: that is right", "The two areas should be multiplied", "The bottom should be taken away"], why:() => uJoinWork(R) })); }
  if(k === "pipe"){ const q = uQ(4, level, { set:{ s4:"pipe", num:"whole" } }); if(!q) return null; const R = UR.derive(q), s = q.s, bad = EXq(0, 2 * s.R * s.h + 2 * (s.R * s.R - s.r * s.r));
    return MC(uModel(q, R, "open", "solid", { cat:"sc-mis", key:"m:" + k, pic:uPic(q), two:true, q:`${who} finds the outside of this pipe and its two rings, and says the surface area is ${exT(bad)} ${uU(R)}. What went wrong?`, opts:["The inside of the pipe is missing", "Nothing: that is right", "The rings should be whole circles", "The outside should be halved"], why:() => uWork(q, R) })); }
  const ty = k === "open" ? "open" : k === "half" ? "half" : "closed", q = uQ(2, level, { set:{ s2:ty === "open" ? "open" : ty, giv:k === "diam" ? "d" : "r", num:"whole" }, ok:x => x.ty === ty && Number.isInteger(x.s.r) }); if(!q) return null; const R = UR.derive(q), r = q.s.r, h = q.s.h, u = uU(R);
  const D = {
    label:{ q:`For the curved surface of this cylinder, ${who} writes ${n(2 * r)} × ${n(h)} = ${n(2 * r * h)} ${u}. What went wrong?`, o:[`The rectangle is as long as the distance around the circle, 2 × π × ${n(r)}`, "Nothing: that is right", `It should be ${n(r)} × ${n(h)}`, "The height should be doubled"] },
    one:{ q:`${who} says the surface area of this closed cylinder is 2 × π × ${n(r)} × ${n(h)} + π × ${n(r)}². What went wrong?`, o:["A closed cylinder has two circles, not one", "Nothing: that is right", "The curved surface isn’t needed", "The areas should be multiplied"] },
    diam:{ q:`For each circle of this cylinder, ${who} writes π × ${n(2 * r)}². What went wrong?`, o:[`${n(2 * r)} is the diameter: the radius is ${n(r)}`, "Nothing: that is right", `It should be 2 × π × ${n(2 * r)}`, "The circles aren’t part of the surface area"] },
    open:{ q:`This cylinder has no top. ${who} writes 2 × π × ${n(r)}² + 2 × π × ${n(r)} × ${n(h)}. What went wrong?`, o:["There is only one circle, because the top is open", "Nothing: that is right", "The curved surface should be halved", "There are no circles at all"] },
    half:{ q:`For this half cylinder, ${who} halves the surface area of a whole cylinder. What went wrong?`, o:["The new flat face, where it was cut, is missing", "Nothing: half of the solid has half of the surface", "It should be halved twice", "Only the curved surface should be halved"] } }[k];
  return MC(uModel(q, R, "open", "solid", { cat:"sc-mis", key:"m:" + k, pic:uPic(q), two:true, q:D.q, opts:D.o, why:() => uWork(q, R) }));
}
/* ---------- back from an area to a height or a radius ---------- */
function yBack(level){
  const k = pick(level === "medium" ? ["curved", "label", "curved"] : ["closed", "curvedr", "open", "closed"]), r = rnd(2, 8), h = rnd(3, 14), n = vsN, u = pick(["cm", "cm", "m"]), U = u + "²";
  if(k === "label"){ const L = EXq(0, 2 * r); return ONE({ cat:"sc-back", key:"b:" + k, unit:u, pre:"Radius =", ans:r, dp:null, q:`The label of a can is exactly ${exT(L)} ${u} long and goes once around it. What is the radius of the can?`, slips:[{ x:2 * r, msg:"That is the diameter." }], why:() => `2 × π × r = ${exT(L)}, so 2 × r = ${2 * r} and r = ${r} ${u}.` }); }
  if(k === "curved" || k === "curvedr"){ const A = EXq(0, 2 * r * h), R0 = k === "curvedr"; if(R0 && r === h) return null;
    return ONE({ cat:"sc-back", key:"b:" + k, unit:u, pre:R0 ? "Radius =" : "Height =", ans:R0 ? r : h, dp:null, q:R0 ? `A cylinder is ${h} ${u} high, and its curved surface has an area of exactly ${exT(A)} ${U}. What is its radius?` : `The curved surface of a cylinder has an area of exactly ${exT(A)} ${U}. Its radius is ${r} ${u}. How high is it?`,
      slips:R0 ? [{ x:2 * r, msg:"That is the diameter. The distance around is 2 × π × r." }] : [{ x:2 * h, msg:"The distance around the circle is 2 × π × r. Did you leave out the 2?" }, { x:2 * r * h / (r * r), msg:"That divides by the circle’s area. Divide by the distance around the circle." }], why:() => R0 ? `2 × π × r × ${h} = ${exT(A)}, so 2 × r = ${2 * r * h} ÷ ${h} = ${2 * r} and r = ${r} ${u}.` : `The distance around is 2 × π × ${r} = ${exT(EXq(0, 2 * r))} ${u}, and ${exT(A)} ÷ ${exT(EXq(0, 2 * r))} = ${h} ${u}.` }); }
  const c = k === "closed" ? 2 : 1, A = EXq(0, 2 * r * h + c * r * r);
  return ONE({ cat:"sc-back", key:"b:" + k, unit:u, pre:"Height =", ans:h, dp:null, q:`${c === 2 ? "A closed cylinder" : "A cylinder with no top"} has a radius of ${r} ${u} and a surface area of exactly ${exT(A)} ${U}. How high is it?`,
    slips:[{ x:A.b / (2 * r), msg:`Take the circle${c === 2 ? "s" : ""} away first. What is left is the curved surface.` }, { x:(A.b - r * r * (c === 2 ? 1 : 2)) / (2 * r), msg:c === 2 ? "A closed cylinder has two circles." : "It has no top, so there is only one circle." }, { x:2 * h, msg:"The distance around the circle is 2 × π × r." }],
    why:() => `The circle${c === 2 ? "s" : ""}: ${c === 2 ? "2 × " : ""}π × ${r}² = ${exT(EXq(0, c * r * r))}. The curved surface is ${exT(A)} − ${exT(EXq(0, c * r * r))} = ${exT(EXq(0, 2 * r * h))}. The distance around is ${exT(EXq(0, 2 * r))}, so the height is ${2 * r * h} ÷ ${2 * r} = ${h} ${u}.` });
}
/* =====================================================================
   MIXED (scope mix) — the three papers in turn, with prisms and
   cylinders from Unroll It and Open It Out (the Area A quizzes' own
   question makers), and questions that ask which solid, or which formula,
   before anything is worked out.
   ===================================================================== */
const XP = { op:() => coQ("sweet", false), cl:() => coQ("sweet", true), sp:() => bQ("sweet", "sp"), he:() => bQ("sweet", "he"), sq:() => pyQ("sweet") };
/* which of these four solids has this working? */
function xSolid(level){
  const K = shuffle(["op", "cl", "sp", "he", "sq"]).slice(0, 4), L = K.map(k => ({ k, q:XP[k]() })); if(L.some(x => !x.q)) return null; const t = L[0], q = t.q, n = sN;
  const R = SH.derive(q), W = { op:() => `π × ${n(q.r)} × ${n(R.l.v)}`, cl:() => `π × ${n(q.r)} × ${n(R.l.v)} + π × ${n(q.r)}²`, sp:() => `4 × π × ${n(q.r)}²`, he:() => `2 × π × ${n(q.r)}² + π × ${n(q.r)}²`, sq:() => `${n(R.w)}² + 4 × ½ × ${n(R.w)} × ${n(R.l1.v)}` }[t.k]();
  const nm = { op:"an open cone", cl:"a closed cone", sp:"a sphere", he:"a closed half sphere", sq:"a square pyramid" };
  /* no lengths on the pictures: it is the shape of the working that counts */
  return MC({ cat:"xs-solid", key:"solid" + t.k, pics:true, q:`The working ${M(W)} gives a surface area. Which solid is it for?`, opts:L.map(x => `<span class="pnm">${cap(nm[x.k])}</span>` + sPic(x.q, "solid", { scn:{ skip:["L*", "V*", "ra*", "O*"] }, v:{ ln:{} }, W:300, H:200, aria:cap(nm[x.k]) })), whys:L.map((x, i) => i ? `That is ${nm[x.k]}.` : null),
    why:() => ({ op:"π × r × l is the curved surface of a cone, and there is no circle, so the cone is open.", cl:"π × r × l is the curved surface of a cone, and π × r² is its circle, so the cone is closed.", sp:"4 × π × r² is four circles: a whole sphere.", he:"2 × π × r² is half of a sphere, and π × r² is its flat face.", sq:"There is a square and four triangles: a square pyramid." })[t.k] });
}
/* which formula does the job need? */
const NEEDF = [
  ["The label that goes once around a tin of soup", "can"], ["The canvas on a cone-shaped tent, without the floor", "cone"], ["The leather on a football", "ball"], ["The glass in a greenhouse that is half of a sphere", "half"], ["The card in a party hat", "cone"], ["The paint on the wall of a round water tank", "can"], ["The skin of a round balloon", "ball"], ["The metal in an open bowl that is half of a sphere", "half"], ["The tiles on the cone-shaped roof of a round tower", "cone"], ["The outside of a pipe", "can"], ["The peel of a round orange", "ball"], ["The wafer in an ice-cream cone", "cone"], ["The bricks inside a dome that is half of a sphere", "half"]
];
function xNeed(level){
  const [t, k] = pick(NEEDF), r = IT("r"), h = IT("h"), l = IT("l"), K = ["can", "cone", "ball", "half"], F = { can:`2 × π × ${r} × ${h}`, cone:`π × ${r} × ${l}`, ball:`4 × π × ${r}²`, half:`2 × π × ${r}²` }, Y = { can:"That is the side of a cylinder.", cone:"That is the curved surface of a cone.", ball:"That is a whole sphere.", half:"That is half of a sphere, without its flat face." };
  return MC({ cat:"xs-need", key:"need" + k + t.length, two:true, keep:true, q:`Which formula gives this area? <b>${t}</b>.`, opts:K.map(x => F[x]), right:K.indexOf(k), whys:K.map(x => x === k ? null : Y[x]), why:() => ({ can:"It goes around a cylinder: 2 × π × radius × height.", cone:"It is the curved surface of a cone: π × radius × slant height.", ball:"It is a whole sphere: 4 × π × radius².", half:"It is the curved surface of half a sphere: 2 × π × radius²." })[k] });
}
const xAsk = level => pick([xSolid, xNeed])(level);
/* cylinders and prisms, from the Area A quizzes */
const xArea = level => pick(level === "sweet" ? [() => nSA("sweet"), () => ySA("sweet", "closed"), () => yCtx("sweet"), () => nCtx("sweet")] : level === "mild" ? [() => nSA("mild"), () => ySA("mild"), () => yCtx("mild"), () => nCtx("mild")] : level === "medium" ? [() => yJoin("medium"), () => ySA("medium"), () => yCtx("medium"), () => nCtx("medium")] : [() => yJoin("spicy"), () => yHole("spicy"), () => yCtx("spicy"), () => nCtx("spicy")])();
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the slant height is given beside the perpendicular height, so
   choose it; Mild, choose it, then find it with Pythagoras; Medium,
   square roots, answers in terms of π mixed in, contexts and costs, back
   to a length; Spicy, rectangular pyramids, several steps, exact
   answers, and back to a radius or a height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof hLine === "function") PLANS_Q.sla = {
  sweet:[L_(hLine, "l", "sq"), hHalf, L_(hFind, "l", "sq"), hJob, L_(hFind, "l", "co"), L_(hLine, "h", "co"), hCould, L_(hFind, "l"), hMis, L_(hFind, "l", "sq")],
  mild:[L_(hLine, "e"), L_(hFind, "l", "sq"), hJob, L_(hFind, "h"), hWhich, L_(hFind, "l", "co"), lv0 => pick([hOrder, hCould])(lv0), L_(hFind, "h"), hMis, hCtx],
  medium:[L_(hFind, "l", null, { num:"any" }), L_(hJob, "e"), L_(hFind, "h"), hWhich, L_(hFind, "b"), hCtx, hMis, L_(hFind, "e"), L_(hFind, "h", "co"), hCtx],
  spicy:[L_(hTwo, "edge"), hRect, hCtx, L_(hFind, "b"), L_(hTwo, "perp"), hMis, L_(hFind, "le"), hRect, hWhich, hCtx]
};
if(typeof pTri === "function") PLANS_Q.pyc = {
  sweet:[pTri, cCur, pNet, pSA, cSec, cSA, pWhich, pSA, pMis, pCtx],
  mild:[pTri, cCur, pSA, pWhich, cSA, pCtx, cSec, pSA, pMis, pRow],
  medium:[L_(pSA, "any"), cSA, pBack, cSec, pMis, L_(cCur, "any"), pCtx, pRow, pDbl, pBack],
  spicy:[pRect, cSA, pBack, cSec, L_(pCtx, "roof"), pMis, pBack, L_(cCur, "any"), pDbl, pRect]
};
if(typeof bSA === "function") PLANS_Q.sph = {
  sweet:[bCirc, bSA, bCover, bHalf, L_(bAdd, "silo"), bCan, bWhich, bSA, bMis, L_(bAdd, "post")],
  mild:[bSA, bCover, bHalf, bAdd, bCan, bOne, bMis, bAdd, bWhich, bLit],
  medium:[bSA, bAdd, bDbl, bHalf, bLit, bBack, bCirc, bMis, bAdd, bCmp],
  spicy:[bAdd, bBack, bHalf, bLit, bDbl, bBack, bMis, bAdd, bCmp, bBack]
};
if(typeof xAsk === "function") PLANS_Q.ask = { sweet:[xSolid, xNeed], mild:[xSolid, xNeed], medium:[xNeed, xSolid], spicy:[xSolid, xNeed] };
if(typeof xArea === "function") PLANS_Q.area = { sweet:[xArea, xArea], mild:[xArea, xArea], medium:[xArea, xArea], spicy:[xArea, xArea] };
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
const MIXPAT = ["sla", "pyc", "ask", "sph", "area", "pyc", "sph", "ask", "area", "sph"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["sla", "pyc", "sph", "ask", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
  /* Medium: the model on request. Spicy: only after checking. Work on the board is there at every level */
  out.forEach(it => { if(!it.mq || it.work || it.noGate) return; if(level === "medium" && !it.after) it.gate = true; if(level === "spicy") it.after = true; });
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine (Slant Heights; Unroll It
   or Open It Out for a cylinder or a prism on the Mixed page), its steps, its board, and the cards it puts on top of it.
   The steps that ask the class (a vote, a slider) aren't part of the
   model. A step the student WORKS ON (click a line on the solid) stays
   live until it is right; the tool's own hands do the choosing, and what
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
  /* the height comes first: until it is chosen, the model waits */
  if(MQ.hf && !MQ.preOK) return E.IDX.lineq != null ? E.IDX.lineq : 1;
  if(typeof MQ.stop === "string" && MQ.stop[0] === "<"){ const a = E.IDX[MQ.stop.slice(1)]; return a > 1 ? a - 1 : 1; }
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* what asks the class isn't part of the model; the pink edge on a net is kept, without its vote */
const openStep = it => { const s0 = it.steps[0]; return !(s0.last || s0.skipped); };
let stSeen = null;
const AFTERS = ["form", "same"];
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  const exact = MQ.form === "pi";                    /* an exact answer was asked for: the model stops there too */
  /* the slices play by themselves (auto), so they are part of the model; what follows the answer in a lesson isn't */
  const keep = st.filter((s, i) => i === 0 || (exact && (s.id === "dec" || s.id === "fin")) ? i === 0 : (only ? only.includes(s.id) : (!s.live || s.auto || live.includes(s.id) || s.id === "lenq") && !AFTERS.includes(s.id)));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; if(s.id === "lenq"){ s.id = "lenv"; s.t = "The pink edge"; s.tip = "It isn’t marked on the net. Which edge of the solid does it become when the net folds up?"; } });
  /* the slant height is given: the solid shows both of its heights, as the card does, so there is still something to choose */
  if(MQ.eng === "slh" && MQ.mq.sl === "l"){ const s0 = keep.find(s => s.id === "solid"); if(s0) s0.v = Object.assign({}, s0.v, { ln:{ h:1, l:1 } }); }
  /* choosing the height comes straight after the solid: every tab can have it, not only the first */
  const li = keep.findIndex(s => s.id === "lineq");
  if(MQ.eng === "slh" && live.includes("lineq") && li < 0){ const s0 = st.find(s => s.id === "solid"), at = Math.max(1, keep.indexOf(s0) + 1); keep.splice(at, 0, { id:"lineq", t:"Which height?", tip:"", w:[], dur:700, live:true, v:Object.assign({}, s0.v, { st:"home", plainL:true, ln:{ h:1, l:1, e:1 }, tri:false, known:[], hi:null }) }); }
  if(li >= 0 && !live.includes("lineq")) keep.splice(li, 1);
  if(MQ.hf || MQ.keepLive.includes("lineq")){ const s = keep.find(x => x.id === "lineq"); if(s){ s.t = "Which height?"; s.tip = MQ.hf ? "Three lengths are drawn on the solid. Choose the one that this question needs." : hideFor("tip:lineq", s.tip); } }
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  if(E.IDX.lenv != null) E.IDX.lenq = E.IDX.lenv;
  stSeen = E.ST;
}
/* what the student has done on the board belongs to the question: kept on it, and put back when it comes back */
const WS = ["fvs", "off", "chk", "cf", "pick"];
function keepWork(){ if(!MQ || !E || !MQ.mq || E !== ENG[MQ.eng] || E.S.q !== MQ.mq) return; MQ.ws = {}; WS.forEach(k => { MQ.ws[k] = E.S[k]; }); }
/* the tool's listeners: only for the tool on the board, only on a live step, only while the question is open */
function boardLive(eng, id){
  if(!E || !MQ || E !== ENG[eng] || gated(MQ)) return false;
  if(id === "bOv") return true;
  const st = E.ST[MS.step]; return !!st && MQ.keepLive.includes(st.id) && !MS.tw && MS.pr >= 1 && openStep(MQ) && !MQ.preOK;
}
/* the engine drew itself: a line clicked, a solid folded with its slider */
function engineRedraw(){
  if(!E || !MQ || !MQ.mq) return;
  keepWork();
  if(MQ.hf && !MQ.preOK && !MQ.settled && E.S.pick && E.S.pick !== MQ.preLast){ chose(MQ, E.S.pick); return; }
  paintModel();
}
/* THE HEIGHT COMES FIRST: the right line opens the answer; a wrong one is refused with its reason. Nothing is scored, but the
   first choice is counted (heights:n/m) */
function chose(it, id, shown){
  it.preLast = id;
  if(it.preFirst == null) it.preFirst = !shown && id === it.hf.want;
  if(id === it.hf.want){ it.preOK = true; E.S.hv = null; it.preShown = !!shown; it.scn = Object.assign({}, it.scn || {}, { pickc:"#15803d" }); it.preMsg = { ok:true, h:shown ? `It is the green line. ${it.hf.ok}` : `<b>✓</b> ${it.hf.ok}` }; }
  else { it.preTries = (it.preTries || 0) + 1; it.preMsg = { ok:false, h:it.hf.no[id] || "Not that one. Look again." }; }
  if(cur() !== it) return;
  SCN = it.scn || null; if(E.reset) E.reset();
  paint(); if(!it.preOK) return;
  focusAnswer();
  setTimeout(() => { if(MQ === it && !MS.tw && MS.step === E.IDX.lineq && !it.settled) modelNext(); }, reduceMotion ? 0 : 1100);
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
  Object.assign(S.set, { pred:false, mis:false, alt:false, grid:true, ans:"both", dp:1 }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  freshen(S); viewOf(it.eng, S); if(it.ws) Object.assign(S, it.ws);
  if(it.eng === "oio") E.markStrip(S.R.sol, S.R.L);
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
  E.layoutBoard(); E.preDraw();
  try{ E.renderOverlay(); } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); }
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
  $("mNext").innerHTML = locked ? needsLine(MQ) ? "Choose a line" : "Check first" : "Show me &#9656;";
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
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  { const w = $("boardWrap"), on = boardLive(it.eng, "boardWrap") && E.ST[MS.step].id === "lineq"; if(on){ w.tabIndex = 0; w.setAttribute("aria-label", "The lines on the solid: use the arrow keys, then Enter"); } else { w.removeAttribute("tabindex"); w.removeAttribute("aria-label"); } }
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
/* a step that plays by itself once it is there: a pyramid or a cone opening out, a solid coming apart */
function landed(){
  const st = E && E.ST[MS.step]; if(!st || !st.auto || E !== ENG.slh) return;
  const S = E.S; S.step = MS.step; S.pr = 1; S.tw = null;
  if(reduceMotion){ S.fvs[st.id] = 1; return; }
  S.fvs[st.id] = 0; S.fvT = 1; S.fu = S.f0 = null; wake();
}
/* leaving a step: what was moved there by hand goes back */
function leave(){ if(E && "fvT" in E.S){ E.S.fvT = null; E.S.live = null; E.S.hv = null; } }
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
   slip that matches a known mistake (the diameter for the radius, the
   perpendicular height for the slant height, a rectangle for a triangle,
   a hidden circle counted) says so. A line on the solid is right when it
   is the one asked for; surfaces, when every one is sorted.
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
  if(s.t === "line"){
    const p = E && E.S.pick; if(!p) return { invalid:PARSE_MSG.line };
    const ok = p === s.want; s.tried = p;
    return { ok, marks:null, fix:ok ? null : (s.no && s.no[p] ? s.no[p] + " " : "") + s.why() };
  }
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = R0.filter((r, i) => !mk[i]);
    return { ok:!bad.length, marks:mk, fix:bad.length ? `${bad.length === 1 ? "One of them isn’t" : bad.length === R0.length ? "None of them is" : `${cap(wordN(bad.length))} of them aren’t`} right. ${s.nudge || "Would you touch that surface if you ran your hand all over the outside?"} Change ${bad.length === 1 ? "it" : "them"}, then check again.` : null };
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
   boxes to type in (an exact answer has a π key), surfaces to sort, or a
   line clicked on the board. When a height has to be chosen first, the
   boxes open once it is.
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
      if(!it.preMsg) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a line on the solid. The answer box opens when it is the right one.</span>`, "hint");
      return setPrompt(`<span><b>Not that line.</b> ${it.preMsg.h} <button class="showH" type="button" data-showh>Show me the line</button></span>`, "warn");
    }
    if(it.hf && it.preMsg && it.preMsg.ok) return setPrompt(`<span>${it.preMsg.h}</span>`, "good");
    if(s.t === "line") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a line on the solid, then press Check.</span>`, "hint");
    if(s.t === "cf") return setPrompt(`<span>Choose for every surface.</span>`, "hint");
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
/* a height still has to be chosen on the solid */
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
  if(s.t === "line") return "";
  if(s.t === "cf"){
    const lock = s.last || s.skipped, B = (i, v, t) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${t}</button>`; };
    return `<div class="cfQ">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${B(i, "y", s.labs[0])}${B(i, "n", s.labs[1])}</div>`).join("")}</div>`;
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
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("boardCard").classList.toggle("preCheck", it.steps[0].first === null);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.mcPics ? " isPics" : ""}${s.t === "line" || needsLine(it) ? " isWork" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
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
function toNames(){ E.S.hv = null; MS.step = E.IDX.names != null ? E.IDX.names : lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step, t = it.steps[0].t;
  loadModel(it, true);
  /* a line chosen on the solid: when it is right, the three lengths get their names; when it isn't, the lines are still there to choose from */
  if(t === "line"){ if(ok) toNames(); else { MS.step = E.IDX.lineq; MS.pr = 1; } return; }
  if(ok){ MS.step = it.after ? startIdx(it) : clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped || needsLine(it)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.marked = true;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  else if(s.t === "line" && res.ok) toNames();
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
/* choosing a line without a mouse: arrow keys go around the lines, Enter chooses */
$("boardWrap").addEventListener("keydown", e => {
  if(!MQ || MQ.eng !== "slh" || !E || !boardLive("slh", "boardWrap") || E.ST[MS.step].id !== "lineq") return;
  const L = (E.G.hit || []).map(h => h.id), i = L.indexOf(E.S.hv); if(!L.length) return;
  if(e.key === "ArrowRight" || e.key === "ArrowDown"){ E.S.hv = L[(i + 1) % L.length]; e.preventDefault(); paintModel(); }
  else if(e.key === "ArrowLeft" || e.key === "ArrowUp"){ E.S.hv = L[(i + L.length - 1 + (i < 0 ? 1 : 0)) % L.length]; e.preventDefault(); paintModel(); }
  else if((e.key === "Enter" || e.key === " ") && E.S.hv){ e.preventDefault(); E.pickLine(E.S.hv); }
});
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.areaBQuiz.calc";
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
  "sh-line":"Click the height", "sh-job":"Which height does the job need?", "sh-half":"The right triangle inside", "sh-find":"Find a slant height", "sh-perp":"Find a perpendicular height", "sh-base":"Find a side or a radius", "sh-edge":"Slant edges",
  "sh-which":"Which working? (heights)", "sh-could":"Which is longer?", "sh-mis":"Spot the mistake (heights)", "sh-ctx":"Heights in context", "sh-two":"Two triangles in a row", "sh-rect":"Two slant heights: rectangular pyramids",
  "pc-tri":"One triangle of a pyramid", "pc-sa":"Surface area of a square pyramid", "pc-net":"From a net", "pc-row":"All the triangles at once", "pc-rect":"Surface area of a rectangular pyramid", "pc-cur":"Curved surface of a cone", "pc-cone":"Surface area of a closed cone", "pc-sec":"The sector a cone opens into",
  "pc-which":"Which working? (pyramids and cones)", "pc-ctx":"Tents, hats and roofs", "pc-mis":"Spot the mistake (pyramids and cones)", "pc-dbl":"Longer lengths (pyramids and cones)", "pc-back":"Back from an area (pyramids and cones)",
  "so-circ":"Spheres and circles", "so-sp":"Surface area of a sphere", "so-half":"Half spheres", "so-can":"The sphere and its can", "so-dbl":"A longer radius", "so-cover":"Which surfaces count?", "so-add":"Solids joined together", "so-lit":"Litres of paint",
  "so-which":"Which working? (spheres and joined solids)", "so-mis":"Spot the mistake (spheres and joined solids)", "so-cmp":"Which has more?", "so-back":"Back from an area (spheres and joined solids)",
  "xs-solid":"Which solid?", "xs-need":"Which formula?",
  "np-sa":"Surface area of a prism", "np-ctx":"Surface area of prisms in context", "sc-sa":"Surface area of a cylinder", "sc-open":"Open and half cylinders", "sc-join":"Surface area of joined solids", "sc-hole":"Surface area of pipes and holes", "sc-ctx":"Surface area of cylinders in context"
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
/* the heights chosen on the solid (Sweet and Mild): how many were right first time */
function heightTag(){ const L = Q.items.filter(it => it.hf && it.preFirst != null); return L.length ? "heights:" + L.filter(it => it.preFirst).length + "/" + L.length : null; }
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const hT = heightTag();
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>") + (hT ? `<br><i>Heights chosen right first time: ${hT.slice(8).replace("/", " / ")}</i>` : "");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), heightTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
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
  sla:{ sweet:`Click the slant height and the perpendicular height on the solid, the right triangle inside, and slant heights with whole numbers. The model beside.`,
    mild:`Slant edges as well, a perpendicular height, a diameter instead of a radius, which working, and answers to 1 decimal place. The model beside.`,
    medium:`Square roots, a side of the base or a radius, slant edges, and heights in context to sketch yourself. The model on request.`,
    spicy:`Two right triangles in a row, rectangular pyramids with two slant heights, and backwards from an edge. The steps come only after you check.` },
  pyc:{ sweet:`Both heights are given: click the one you need, then find the area. Triangles, nets, square pyramids, cones, a tent and a hat. The model beside.`,
    mild:`Only the perpendicular height is given: click the height you need, find it with Pythagoras, then the area. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, square roots, the angle of a sector, costs, and back from an area to a length. The model on request.`,
    spicy:`Rectangular pyramids, a sector rolled into a cone, and backwards: from a surface area to a perpendicular height. The steps come only after you check.` },
  sph:{ sweet:`Four circles make a sphere, half spheres, which surfaces are covered, and solids joined together one part at a time. The model beside.`,
    mild:`A diameter instead of a radius, closed half spheres, silos, buoys, beads and tanks with a slant height to find first, and litres of paint. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, a longer radius, paint to buy, which has more, and back from an area to a radius. The model on request.`,
    spicy:`The hardest joined solids, exact answers, and backwards: the length of a tank or the slant height of a cone from the whole area. The steps come only after you check.` },
  mix:{ sweet:`Slant heights, pyramids, cones, spheres and joined solids, with some prisms and cylinders. Which solid is it? The models beside.`, mild:`The same mix, a step harder: find the slant height first. The models beside.`,
    medium:`All of them, with answers in terms of ${PIH}, square roots, contexts and backwards. The models on request.`, spicy:`The hardest of all of them, forwards and backwards. The steps come only after you check.` }
};
const SUB = { sla:"Ten questions on the heights of pyramids and cones.", pyc:"Ten questions on the surface areas of pyramids and cones.", sph:"Ten questions on the surface areas of spheres, half spheres and solids joined together.", mix:"Ten questions on pyramids, cones, spheres and joined solids, with some prisms and cylinders." };
const TOOLNM = { sla:"Slant Heights", pyc:"Slant Heights", sph:"Slant Heights", mix:"Slant Heights, or Unroll It and Open It Out for a cylinder or a prism" };
const PREW = { sla:"look for", pyc:"need", sph:"need", mix:"need" };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLNM[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. Many questions start on the solid: <b>click the height you ${PREW[CFG.scope]}</b>, and the answer box opens. At Medium you can ask for it; at Spicy it comes after you check. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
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
window.__ABQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, needsLine, showHeight, heightTag, dropSteps, radify, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, vsL, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
