/* =====================================================================
   VOLUME B — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/volume-b-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/volume-b-quiz/build.py:
   One Third (every page), and Slant Heights (Mixed only, for the surface
   areas of the same solids). Fix an engine in its tool, then re-run
   build.py.

   Three pages, one engine (window.VBQ.scope): Pyramids and Cones ·
   Spheres and Composite Solids · Mixed (both, with surface areas of the
   same solids, so students decide first: cover or fill?). Each runs
   Sweet to Spicy, ten questions, Stage 5 Path, MA5-VOL-P-01 (Volume B).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   CHOOSE THE HEIGHT FIRST (Jeff, 23 Dec 2026): at Sweet and Mild a
   question on a pyramid or a cone with both heights marked starts on the
   board. Three lines are drawn on the solid; the student clicks the one
   the formula needs, the PERPENDICULAR height, and only then do the
   answer boxes open. (In the Area B quizzes it is the other one.) A wrong
   line is refused with its reason; after one wrong try "Show me" gives
   it. It never costs a mark, but how many were right first time is
   recorded (heights:n/m).

   The ladder: Sweet, the area of the base and the height are given; Mild,
   the area of the base first; Medium, the height from the slant height,
   spheres, answers in terms of π; Spicy, composite solids, back from a
   volume to a length, and recasting.

   Answers: a number (whole, or to 1 or 2 decimal places), an exact volume
   in terms of π (36π, 48 + 33π, 500π/3, with a π key beside the box:
   Medium and Spicy, mixed with decimals), a choice, or a card to sort
   (which formula for each piece; add or take away). The questions ask
   students to APPLY the formulas; the teaching tool shows why they work.
   The calculator is always there. Only the FIRST check scores; an empty
   or unreadable check, or a nudge (not rounded yet, a decimal where the
   exact answer was asked, 3.14 used for π), is free; Next on an
   unanswered question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"volume-b-mixed-student-quiz", title:"Volume of Pyramids, Cones and Spheres: Mixed", short:"Mixed", mastery:"volume-b-mixed" }, window.VBQ || {});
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
  if(id === "r" && it.mq && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): skip: labels left off, by the start of their keys;
   say: a label's words changed, like a length to find. On the step where a height is chosen (plainL) the lines are all one colour;
   sceneFor puts on the lengths the question gives, in the same plain ink, so no colour gives the answer away */
let SCN = null;
function sceneFor(sp, v, E0, k){
  const o = SCN; if(!E0 || !E0.S.q) return sp;
  let out = sp;
  /* One Third labels both heights as it draws them: a slant height that the question doesn't give is left off, and so is a perpendicular height still to be found */
  if(v.plainL && E0 === ENG.ont){ const q = E0.S.q; out = out.filter(s => !(q.sl === "h" && /^Vl/.test(s.k || "")) && !(q.sl === "l" && /^Vh/.test(s.k || ""))); out.forEach(s => { if(/^V[hl]/.test(s.k || "")) s.c = E0.COL.line; }); }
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
ENG.ont = (function(HOOK){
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
     VOLUME CORE (DOM-free): pyramids, cones, spheres and solids made of them. The sixth and last engine of the Area, surface area and
     volume series, on the slant core (lengths, views, the right triangle inside); the Volume B quiz and worksheet builds copy it.
     Every length that Pythagoras gives is kept as its exact square, so nothing is rounded early. A volume is exact (a + bπ) when every
     length in it can be written exactly.
     ===================================================================== */
  /* a length from its square: v its value, sq its square, ex: it can be written exactly with at most 2 decimal places */
  const LEN = sq => { const v = Math.sqrt(sq), e = dpOf(rx(v)) <= 2; return { v:e ? rx(v) : v, sq:rx(sq), ex:e }; };
  const LV = v => ({ v:rx(v), sq:rx(v * v), ex:true });
  /* a square, or the sum of two: up to 5 decimal places, so that it is never rounded */
  const vq = x => { const t = rx(x).toFixed(5).replace(/\.?0+$/, ""), [ip, d] = t.split("."); return group(ip) + (d ? "." + d : ""); };
  const lt = L => L.ex ? vs(L.v) : "√" + vq(L.sq);
  const lk = L => L.ex ? numKeys(L.v) : ["sqrt", ...numKeys(L.sq)];
  const frac360 = th => { const g = gcd(th, 360); return [th / g, 360 / g]; };
  const UNF = { "1/2":"½", "1/4":"¼", "3/4":"¾", "1/3":"⅓", "2/3":"⅔", "1/8":"⅛" };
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

  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  /* ---------------- how deep, when a container holds a part p of what it can hold ---------------- */
  const tipLvl = p => Math.cbrt(clamp(p, 0, 1));                                              /* a cone or a pyramid on its point */
  const upLvl = p => 1 - Math.cbrt(1 - clamp(p, 0, 1));                                       /* the same solid standing on its base */
  const capLvl = p => { let a = 0, b = 1; for(let i = 0; i < 34; i++){ const m = (a + b) / 2; if(m * m * (3 - 2 * m) < p) a = m; else b = m; } return (a + b) / 2; };   /* a ball */

  /* ---------------- three pyramids that make a cube (side 1) ----------------
     each one has a face of the cube for its base, and they all meet at the same corner: the one behind, on the ground.
     In its own axes a pyramid stands on its base with its point above a corner. O, X, Y: where the middle of its base is in the cube, and which way its own x and y go */
  const TRIO = [{ id:"top", O:[0, 0, 1], X:[0, -1, 0], Y:[-1, 0, 0], ci:4, out:[0, 0, 1] }, { id:"right", O:[.5, 0, .5], X:[0, 0, 1], Y:[0, 1, 0], ci:3, out:[1, 0, 0] }, { id:"front", O:[0, -.5, .5], X:[1, 0, 0], Y:[0, 0, -1], ci:1, out:[0, -1, 0] }];
  const YANG = [[-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0], [-.5, .5, 1]];
  const frameQ = (X, Y) => { const Z = crs(X, Y); return quat([0, 1, 2].map(i => [X[i], Y[i], Z[i]])); };

  /* ---------------- a ball cut into thin pyramids ----------------
     NBD bands with the same height, NS pieces around: by Archimedes every piece has the same area on the surface, so they can stand on equal rectangles.
     a: straight out from the centre; X, Y: across it; loc: the edge of its base in its own axes, with the point at 0 */
  const NBD = 8, NS = 14, NE = 3;
  const SPK = (() => {
    const L = []; for(let i = 0; i < NBD; i++) for(let j = 0; j < NS; j++){
      const z0 = -1 + 2 * i / NBD, z1 = z0 + 2 / NBD, f0 = 2 * PI * j / NS - PI, f1 = f0 + 2 * PI / NS, on = (z, f) => { const p = Math.sqrt(Math.max(0, 1 - z * z)); return [p * Math.cos(f), p * Math.sin(f), z]; };
      const fm = (f0 + f1) / 2, zm = (z0 + z1) / 2, a = on(zm, fm), X = [-Math.sin(fm), Math.cos(fm), 0], Y = crs(a, X), E = [];
      const go = (za, fa, zb, fb) => { for(let e = 0; e < NE; e++) E.push([lerp(za, zb, e / NE), lerp(fa, fb, e / NE)]); };
      go(z0, f0, z0, f1); go(z0, f1, z1, f1); go(z1, f1, z1, f0); go(z1, f0, z0, f0);
      L.push({ i, j, a, q:frameQ(X, Y), loc:E.map(([z, f]) => { const p = on(z, f); return [dot3(p, X), dot3(p, Y), dot3(p, a)]; }), flat:E.map(([z, f]) => [f - fm, z - zm, 1]), at:[fm, -zm, 0] });
    } return L;
  })();

  /* ---------------- the questions (all contexts made up) ---------------- */
  const T_W = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29]];
  const T_D = [[1.5, 2, 2.5], [2.5, 6, 6.5], [4.5, 6, 7.5], [4, 7.5, 8.5], [7.5, 10, 12.5], [3.6, 4.8, 6], [2.4, 3.2, 4], [1.8, 2.4, 3], [2.7, 3.6, 4.5], [4.2, 5.6, 7]];
  const numOf = set => set.num === "mix" ? pick(["whole", "whole", "dec", "any"]) : set.num;
  /* half the base (or the radius), the height and the slant height; lo and hi: how tall it may be for its width */
  function trip(num, lo, hi){
    lo = lo || .7; hi = hi || 2.6;
    if(num === "any"){ for(let i = 0; i < 300; i++){ const l = rnd(6, 16), a = rnd(3, l - 1), b = Math.sqrt(l * l - a * a); if(b / a >= lo && b / a <= hi && !LEN(b * b).ex) return [a, b, l]; } return [4, Math.sqrt(33), 7]; }
    const L = []; (num === "dec" ? T_D : T_W).forEach(([a, b, c]) => { [[a, b], [b, a]].forEach(([x, y]) => { if(y / x >= lo && y / x <= hi) L.push([x, y, c]); }); }); return pick(L);
  }
  const unitOf = big => big > 24 ? pick(["cm", "mm"]) : pick(["cm", "cm", "m"]);
  const givR = set => set.giv === "mix" ? pick(["r", "r", "d"]) : set.giv, givL = set => set.slg === "mix" ? pick(["h", "h", "h", "b", "l"]) : set.slg;
  const half1 = (a, b) => rnd(2 * a, 2 * b) / 2;

  /* what a piece holds, and how it is written: r and h (or b and h) of that piece */
  const VOL = {
    cyl:(q, h) => [EX(0, q.r * q.r * h), `π × ${vs(q.r)}² × ${vs(h)}`, 0], cone:(q, h) => [EX(0, q.r * q.r * h / 3), `⅓ × π × ${vs(q.r)}² × ${vs(h)}`, 1],
    half:q => [EX(0, 2 * q.r ** 3 / 3), `½ × 4/3 × π × ${vs(q.r)}³`, 3], ball:q => [EX(0, 4 * q.r ** 3 / 3), `4/3 × π × ${vs(q.r)}³`, 2], ball3:q => [EX(0, 4 * q.r ** 3), `3 × 4/3 × π × ${vs(q.r)}³`, 2],
    box:(q, h) => [EX(q.b * q.b * h), `${vs(q.b)} × ${vs(q.b)} × ${vs(h)}`, 0], pyr:(q, h) => [EX(q.b * q.b * h / 3), `⅓ × ${vs(q.b)} × ${vs(q.b)} × ${vs(h)}`, 1]
  };
  /* Solids made of pieces. pc: the pieces, lowest first (dn: point down). pt: the volumes: [id, name, +1 or −1, what it is, which height]. */
  const r3 = num => num === "dec" ? pick([1.5, 4.5, 7.5, 1.2, 2.4, 3.6]) : num === "any" ? pick([2, 4, 5, 7, 8, 10]) : pick([3, 6, 9, 3, 6, 12]);
  const cylHe = (r, a, b) => Math.max(1, Math.round(r * (a + Math.random() * (b - a))));
  const SOL = {
    cyco:{ nm:"A cylinder with a cone on top", gv:true, mk:n => { const [r, h] = n === "any" ? [pick([2, 4, 5, 7]), 0] : trip(n, .45, 1.9); return { r, h:h || cylHe(r, .8, 1.8), H:cylHe(r, .9, 2.4) }; },
      pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"cone", id:"b", h:q.h, z:q.H, ci:4 }], pt:() => [["a", "The cylinder", 1, "cyl", "H"], ["b", "The cone", 1, "cone", "h"]] },
    cyhe:{ nm:"A cylinder with half of a sphere on top", mk:n => { const r = r3(n); return { r, H:cylHe(r, .9, 2.6) }; },
      pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b", a:0, b:1, z:q.H, ci:4 }], pt:() => [["a", "The cylinder", 1, "cyl", "H"], ["b", "The half sphere", 1, "half"]] },
    cohe:{ nm:"A cone with half of a sphere on top", mk:n => { const r = r3(n); return { r, h:cylHe(r, 1.3, 2.8) }; },
      pc:q => [{ t:"cone", id:"a", h:q.h, z:0, dn:true, ci:4 }, { t:"ball", id:"b", a:0, b:1, z:q.h, ci:1 }], pt:() => [["a", "The cone", 1, "cone", "h"], ["b", "The half sphere", 1, "half"]] },
    caps:{ nm:"A cylinder with half of a sphere on each end", mk:n => { const r = r3(n); return { r, H:cylHe(r, 1, 2.4) }; },
      pc:q => [{ t:"ball", id:"b", a:-1, b:0, z:0, ci:4 }, { t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b2", a:0, b:1, z:q.H, ci:4 }], pt:() => [["a", "The cylinder", 1, "cyl", "H"], ["b", "The two half spheres", 1, "ball"]] },
    bopy:{ nm:"A square prism with a pyramid on top", gv:true, mk:n => { const [x, h] = trip(n === "any" ? "whole" : n, .6, 2); return { b:2 * x, h, H:cylHe(2 * x, .4, 1.3) }; },
      pc:q => [{ t:"box", id:"a", h:q.H, z:0, ci:1 }, { t:"pyr", id:"b", h:q.h, z:q.H, ci:4 }], pt:() => [["a", "The prism", 1, "box", "H"], ["b", "The pyramid", 1, "pyr", "h"]] },
    coco:{ nm:"Two cones joined at their bases", mk:n => { const r = n === "dec" ? pick([1.5, 2.5, 4.5, 2.4]) : rnd(2, 9); return { r, h:cylHe(r, .7, 1.4), H:cylHe(r, 1.5, 2.4) }; },
      pc:q => [{ t:"cone", id:"a", h:q.H, z:0, dn:true, ci:1 }, { t:"cone", id:"b", h:q.h, z:q.H, ci:4 }], pt:() => [["a", "The lower cone", 1, "cone", "H"], ["b", "The upper cone", 1, "cone", "h"]] },
    tkco:{ nm:"A cylinder with a cone cut out of it", tk:true, mk:n => { const r = n === "dec" ? pick([1.5, 2.5, 4.5, 3.6]) : rnd(2, 9), H = cylHe(r, 1.3, 2.6); return { r, H, h:Math.random() < .5 ? H : Math.max(1, Math.round(H * pick([.5, .6, .75]))) }; },
      pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"cone", id:"b", h:q.h, z:q.H - q.h, dn:true, ci:2, hole:true }], pt:() => [["a", "The whole cylinder", 1, "cyl", "H"], ["b", "The cone cut out", -1, "cone", "h"]] },
    tkhe:{ nm:"A cylinder with half of a sphere cut out of it", tk:true, mk:n => { const r = r3(n); return { r, H:cylHe(r, 1.15, 2) }; },
      pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b", a:-1, b:0, z:q.H, ci:2, hole:true }], pt:() => [["a", "The whole cylinder", 1, "cyl", "H"], ["b", "The half sphere cut out", -1, "half"]] },
    tkpy:{ nm:"A square prism with a pyramid cut out of it", tk:true, mk:n => { const b = n === "dec" ? pick([3, 4.5, 6, 7.5]) : pick([4, 5, 6, 8, 9, 10, 12]), H = cylHe(b, .8, 1.5); return { b, H, h:Math.random() < .5 ? H : Math.max(1, Math.round(H * pick([.5, .6, .75]))) }; },
      pc:q => [{ t:"box", id:"a", h:q.H, z:0, ci:1 }, { t:"pyr", id:"b", h:q.h, z:q.H - q.h, dn:true, ci:2, hole:true }], pt:() => [["a", "The whole prism", 1, "box", "H"], ["b", "The pyramid cut out", -1, "pyr", "h"]] },
    tksp:{ nm:"The space around a ball in a cube", tk:true, mk:n => { const r = r3(n === "any" ? "whole" : n); return { r, b:2 * r, H:2 * r }; },
      pc:q => [{ t:"box", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b", a:-1, b:1, z:q.r, ci:2, hole:true }], pt:() => [["a", "The cube", 1, "box", "H"], ["b", "The ball", -1, "ball"]] }
  };
  const S4 = { mix:["cyco", "cyhe", "cohe", "caps", "bopy", "coco", "tkco", "tkhe", "tkpy", "tksp"], join:["cyco", "cyhe", "cohe", "caps", "bopy", "coco"], take:["tkco", "tkhe", "tkpy", "tksp"] };
  /* In context. aft: what the volume is for: "mL" and "L" change the unit, "up" and "dn" share it out and round, "part": what part of the can */
  const CTX = {
    sand:{ u:"m", gv:true, sol:"cone", mk:() => { const [r, h] = pick([[4, 3], [6, 2.5], [3, 2.25], [2.4, 1.8], [6, 4.5], [4.8, 3.6], [3.6, 1.5]]); return { r, h, rate:pick([5, 6, 8, 10]) }; }, aft:"up", each:"trip", bin:"truck",
      ask:(q, D) => `A pile of sand is a cone with ${D}. ${q.sl === "l" ? `It is ${vs(cL(q.r, q.h).v)} m from the edge, straight up the slope, to the top.` : `It is ${vs(q.h)} m high.`} A truck takes ${vs(q.rate)} m³ on each trip. How many trips are needed to move all of the sand?`,
      pc:q => [{ t:"cone", id:"a", h:q.h, z:0, ci:4 }], pt:() => [["a", "The pile of sand", 1, "cone", "h"]], fin:(q, a, n) => `The pile has ${a} of sand, so ${n} trips are needed.`, why:"The last trip isn't full, but the sand still has to be moved, so round up." },
    silo:{ u:"m", mk:() => ({ r:pick([2, 2.4, 3, 3.5]), H:pick([5, 6, 7, 8]), h:pick([1.5, 2, 2.4, 3]) }), aft:"L",
      ask:(q, D) => `A grain silo is a cylinder on top of a cone. They both have ${D}. The cylinder is ${vs(q.H)} m high and the cone is ${vs(q.h)} m high. How many litres does the silo hold?`,
      pc:q => [{ t:"cone", id:"b", h:q.h, z:0, dn:true, ci:4 }, { t:"cyl", id:"a", h:q.H, z:q.h, ci:1 }], pt:() => [["a", "The cylinder", 1, "cyl", "H"], ["b", "The cone", 1, "cone", "h"]], fin:(q, a, n) => `The silo holds about ${n} litres.` },
    cream:{ u:"cm", mk:() => ({ r:pick([2.4, 2.7, 3, 3, 3.6]), h:pick([9, 10, 11, 12]) }), aft:"mL",
      ask:(q, D) => `An ice-cream cone is ${vs(q.h)} cm deep with ${D}. It is full of ice-cream, with half of a sphere of ice-cream on top. How many millilitres of ice-cream is that?`,
      pc:q => [{ t:"cone", id:"a", h:q.h, z:0, dn:true, ci:4 }, { t:"ball", id:"b", a:0, b:1, z:q.h, ci:1 }], pt:() => [["a", "The cone", 1, "cone", "h"], ["b", "The half sphere", 1, "half"]], fin:(q, a, n) => `There are about ${n} millilitres of ice-cream.` },
    bowl:{ u:"cm", mk:() => ({ r:pick([9, 10, 12, 13, 15]), rate:pick([200, 250, 300]) }), aft:"dn", each:"cup", bin:"cup",
      ask:(q, D) => `A soup bowl is half of a sphere with ${D}. It is full of soup. How many cups that hold ${vs(q.rate)} mL can be filled to the top?`,
      pc:q => [{ t:"ball", id:"a", a:-1, b:0, z:q.r, ci:1 }], pt:() => [["a", "The bowl", 1, "half"]], fin:(q, a, n) => `The bowl holds ${a} of soup, so ${n} cups can be filled.`, why:"What is left over isn't enough for another full cup, so round down." },
    cup:{ u:"cm", mk:() => ({ r:pick([3, 3.5, 4]), h:pick([7, 8, 9, 10]), rate:pick([1500, 2000, 3000]) }), aft:"of", each:"cup", bin:"cone",
      ask:(q, D) => `A paper cup is a cone, ${vs(q.h)} cm deep with ${D}. A jug holds ${vs(q.rate / 1000)} L of water. How many of these cups can be filled to the top from one jug?`,
      pc:q => [{ t:"cone", id:"a", h:q.h, z:0, dn:true, ci:1 }], pt:() => [["a", "One cup", 1, "cone", "h"]], fin:(q, a, n) => `Each cup holds ${a}, so ${n} cups can be filled.`, why:"What is left over isn't enough for another full cup, so round down." },
    tank:{ u:"m", mk:() => ({ r:pick([.9, 1.2, 1.5]), H:pick([2, 3, 4]) }), aft:"L",
      ask:(q, D) => `A water tank is a cylinder with half of a sphere on each end. The cylinder is ${vs(q.H)} m long with ${D}. How many litres of water does the tank hold?`,
      pc:q => [{ t:"ball", id:"b", a:-1, b:0, z:0, ci:4 }, { t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b2", a:0, b:1, z:q.H, ci:4 }], pt:() => [["a", "The cylinder", 1, "cyl", "H"], ["b", "The two half spheres", 1, "ball"]], fin:(q, a, n) => `The tank holds about ${n} litres.` },
    wax:{ u:"cm", mk:() => ({ b:pick([5, 6, 7, 8]), h:pick([9, 10, 12, 14]), rate:pick([1000, 1500, 2000, 3000]) }), aft:"of", each:"candle", bin:"pyr",
      ask:q => `A candle is a square pyramid. Each side of its base is ${vs(q.b)} cm, and it is ${vs(q.h)} cm high. How many candles can be made from ${vs(q.rate)} cm³ of wax?`,
      pc:q => [{ t:"pyr", id:"a", h:q.h, z:0, ci:4 }], pt:() => [["a", "One candle", 1, "pyr", "h"]], fin:(q, a, n) => `Each candle uses ${a} of wax, so ${n} candles can be made.`, why:"What is left over isn't enough for another whole candle, so round down." },
    balls:{ u:"cm", tk:true, mk:() => { const r = pick([3, 3.3, 3.5, 3.6, 4]); return { r, H:rx(6 * r) }; }, aft:"part",
      ask:(q, D) => `Three balls just fit in a can. Each ball has ${D}. How much of the space in the can is empty?`,
      pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, ...[0, 1, 2].map(i => ({ t:"ball", id:"b" + (i || ""), a:-1, b:1, z:q.r * (2 * i + 1), ci:2, hole:true }))], pt:() => [["a", "The can", 1, "cyl", "H"], ["b", "The three balls", -1, "ball3"]], fin:(q, a) => `About ${a.replace("about ", "")} is empty: one third of the can.` },
    mcon:{ u:"cm", melt:"cone", mk:() => { const [r, r2, h2] = pick([[3, 2, 3], [3, 3, 4], [3, 3, 2], [6, 3, 8], [6, 4, 6], [6, 6, 3], [3, 1.5, 4], [3, 1, 6], [6, 4, 9], [6, 3, 12], [4.5, 3, 4.5], [3, 2, 1.5], [6, 4, 13.5], [6, 6, 6]]); return { r, r2, h2 }; },
      ask:q => `A metal ball with a radius of ${vs(q.r)} cm is melted. The metal is poured into cone-shaped moulds with a radius of ${vs(q.r2)} cm and a height of ${vs(q.h2)} cm. How many cones can be made?` },
    mbal:{ u:"cm", melt:"ball", mk:() => { const [r, r2] = pick([[6, 3], [4, 2], [6, 2], [3, 1.5], [3, 1], [4.5, 1.5], [9, 3], [5, 2.5]]); return { r, r2 }; },
      ask:q => `A metal ball with a radius of ${vs(q.r)} cm is melted. The metal is made into small balls with a radius of ${vs(q.r2)} cm. How many small balls can be made?` },
    mbar:{ u:"cm", melt:"ball", bar:true, mk:() => { const [r, H, r2] = pick([[2, 9, 1.5], [3, 4, 1.5], [4, 9, 3], [3, 12, 3], [4, 12, 2], [6, 6, 3], [3, 16, 3], [2, 6, 1]]); return { r, H, r2 }; },
      ask:q => `A metal bar is a cylinder with a radius of ${vs(q.r)} cm and a length of ${vs(q.H)} cm. It is melted and made into balls with a radius of ${vs(q.r2)} cm. How many balls can be made?` }
  };
  const S5 = { mix:["cream", "sand", "silo", "bowl", "cup", "tank", "wax", "balls", "mcon", "mcon", "mbal", "mbar"], fill:["cream", "silo", "bowl", "cup", "tank"], pile:["sand", "wax", "balls"], melt:["mcon", "mcon", "mbal", "mbar"] };
  const SOLof = q => q.tab === 4 ? SOL[q.c] : CTX[q.c];
  const cL = (r, h) => LEN(r * r + h * h);

  function makeQ(tab, set){
    const num = numOf(set);
    if(tab === 1){
      const k = set.s1 === "mix" ? pick(["co", "co", "sq", "sq", "re"]) : set.s1, n = num === "dec" ? half1 : rnd;
      if(k === "co"){ const r = n(2, 8), h = rnd(Math.ceil(1.2 * r), Math.ceil(3 * r)); return { tab, k, r, h, giv:givR(set), u:unitOf(Math.max(2 * r, h)), nm:num }; }
      const w = n(3, 12), d = k === "sq" ? w : n(3, 12), h = rnd(Math.ceil(.6 * Math.max(w, d)), Math.ceil(1.5 * Math.max(w, d))); return k === "re" && w === d ? null : { tab, k, w, d, h, u:unitOf(Math.max(w, d, h)), nm:num };
    }
    if(tab === 2){
      const k = set.s2 === "mix" ? pick(["co", "co", "sq", "sq", "re"]) : set.s2;
      if(k === "re"){ const n = num === "dec" ? half1 : rnd, w = n(3, 12), d = n(3, 12); return w === d ? null : { tab, k, w, d, h:rnd(4, 15), sl:"h", u:unitOf(15), nm:num }; }
      let sl = num === "any" ? "l" : givL(set), a, h, lg; if(sl === "h" && num !== "any" && Math.random() < .6){ a = num === "dec" ? half1(2, 8) : rnd(2, 9); h = rnd(Math.ceil(1.1 * a), Math.ceil(2.6 * a)); } else [a, h, lg] = trip(num, .65, 2.6);
      return Object.assign(Object.assign({ tab, k, h, sl, u:unitOf(Math.max(2 * a, h)), nm:num }, num === "any" ? { lg } : {}), k === "co" ? { r:a, giv:givR(set) } : { w:2 * a, d:2 * a });
    }
    if(tab === 3){ const r = num === "dec" ? pick([1.5, 2.5, 4.5, 7.5, 1.2, 2.4]) : num === "any" ? pick([2, 4, 5, 7, 8, 10, 11]) : pick([3, 6, 9, 12, 3, 6, 5, 10, 2, 4]); return { tab, k:set.s3 === "mix" ? pick(["sp", "sp", "sp", "he"]) : set.s3, r, giv:givR(set), u:unitOf(2 * r) }; }
    if(tab === 4){ const c = pick(S4[set.s4] || S4.mix), q = Object.assign({ tab, c, giv:givR(set), sl:SOL[c].gv && num !== "any" ? pick(["h", "h", "l"]) : "h", nm:num }, SOL[c].mk(num)); if(set.slg !== "mix") q.sl = SOL[c].gv && num !== "any" && set.slg === "l" ? "l" : "h"; q.u = unitOf(Math.max(2 * (q.r || 0), q.b || 0, (q.H || 0) + (q.h || 0))); return q; }
    const c = pick(S5[set.s5] || S5.mix), C = CTX[c], q = Object.assign({ tab, c, u:C.u, giv:C.melt ? "r" : givR(set), sl:C.gv ? set.slg === "l" ? "l" : set.slg === "h" ? "h" : pick(["h", "h", "l"]) : "h" }, C.mk()); return q;
  }
  const DEFQ = {
    1:() => ({ tab:1, k:"co", r:4, h:9, giv:"r", u:"cm" }),
    2:() => ({ tab:2, k:"sq", w:10, d:10, h:12, sl:"b", u:"cm" }),
    3:() => ({ tab:3, k:"sp", r:6, giv:"r", u:"cm" }),
    4:() => ({ tab:4, c:"cyhe", r:3, H:8, giv:"r", sl:"h", u:"cm" }),
    5:() => ({ tab:5, c:"cream", r:3, h:12, u:"cm", giv:"r", sl:"h" })
  };
  const qSig = q => { const c = Object.assign({}, q); delete c.own; delete c.nm; return JSON.stringify(c); };

  /* everything a question needs, worked out once */
  function derive(q){
    const R = { u:q.u }, w = numKeys;
    if(q.tab <= 2){
      const co = q.k === "co", hx = q.lg ? LEN(q.lg * q.lg - (co ? q.r : q.w / 2) ** 2) : LEN(q.h * q.h), half = LV(co ? q.r : q.w / 2), l = q.lg ? LV(q.lg) : LEN(hx.sq + half.sq);
      Object.assign(R, { co, h:hx, half, l, e:LEN(l.sq + half.sq), pl:"x", r:co ? q.r : null, w:co ? 2 * q.r : q.w, d:co ? 2 * q.r : q.d });
      R.A = co ? EX(0, q.r * q.r) : EX(q.w * q.d); R.At = co ? `π × ${vs(q.r)}²` : `${vs(q.w)} × ${vs(q.d)}`;
      if(q.sl === "l"){ R.T = RT(R.h, half, l, "A", "in", co ? "c" : "x"); R.TT = [R.T]; }
      const v = exVal(R.A) * R.h.v / 3; R.sur = !R.h.ex || !co && dpOf(rx(v)) > 2; R.Px = R.h.ex; R.P = R.h.ex ? exMul(R.A, R.h.v) : null; R.V = R.sur ? null : exMul(R.A, R.h.v / 3); R.val = v; R.pv = 3 * v;
      R.keys = R.sur ? [...(co ? ["pi", "mul", ...w(q.r), "sq"] : [...w(q.w), "mul", ...w(q.d)]), "mul", ...lk(R.h), ...(R.h.ex ? [] : ["right"]), "div", "3", "eq"] : exKeys(R.V).concat("eq");
      return R;
    }
    if(q.tab === 3){ const v = EX(0, 4 * q.r ** 3 / 3); Object.assign(R, { r:q.r, S:EX(0, 4 * q.r * q.r), W:v, half:exMul(v, .5), can:EX(0, 2 * q.r ** 3), con:EX(0, 2 * q.r ** 3 / 3) }); R.V = q.k === "sp" ? v : R.half; R.val = exVal(R.V); R.keys = exKeys(R.V).concat("eq"); return R; }
    const C = SOLof(q); R.C = C; R.r = q.r; R.b = q.b; R.w = R.d = q.b;
    if(C.melt){
      const big = C.bar ? VOL.cyl(q, q.H) : VOL.ball(q), one = VOL[C.melt]({ r:q.r2 }, q.h2); Object.assign(R, { big:{ a:big[0], t:big[1], fo:big[2] }, one:{ a:one[0], t:one[1], fo:one[2] } });
      R.n = R.N = big[0].b / one[0].b; R.val = R.n; R.V = big[0]; R.pi = true; R.pt = [{ id:"a", nm:C.bar ? "The bar" : "The big ball", fo:big[2], sg:1 }, { id:"b", nm:C.melt === "cone" ? "One cone" : "One small ball", fo:one[2], sg:1 }]; return R;
    }
    if(q.h != null) R.h = LV(q.h); if(C.gv){ const x = q.r != null ? q.r : q.b / 2; R.l = LEN(q.h * q.h + x * x); R.half = LV(x); R.T = RT(R.h, R.half, R.l, "A", "in", q.r != null ? "c" : "x"); R.TT = [R.T]; }
    R.pt = C.pt(q).map(([id, nm, sg, k, hk]) => { const [a, t, fo] = VOL[k](q, q[hk]); return { id, nm, sg, k, hk, a, t, fo }; });
    R.V = R.pt.reduce((e, p) => exAdd(e, p.a, p.sg), EX(0, 0)); R.val = exVal(R.V); R.pi = Math.abs(R.V.b) > 1e-9; R.sur = !R.pi && dpOf(rx(R.V.a)) > 2; R.keys = exKeys(R.V).concat("eq");
    if(R.sur) R.keys = R.pt.length === 1 ? [...w(q.b), "sq", "mul", ...w(q.h), "div", "3", "eq"] : [...w(q.b), "sq", "mul", ...w(q.H), R.pt[1].sg > 0 ? "add" : "sub", ...w(q.b), "sq", "mul", ...w(q.h), "div", "3", "eq"];
    /* one can (or box) that holds the same: how high each piece fills it */
    if(!(q.b && q.r)) R.eq = R.pt.map(p => rx({ cyl:q[p.hk], box:q[p.hk], cone:q[p.hk] / 3, pyr:q[p.hk] / 3, half:2 * q.r / 3, ball:4 * q.r / 3, ball3:4 * q.r }[p.k]) * p.sg);
    if(C.aft === "L") R.lit = R.val * 1000; if(C.aft === "mL") R.lit = R.val; if(C.aft === "up" || C.aft === "dn") R.n = R.val / q.rate; if(C.aft === "of") R.n = q.rate / R.val; if(R.n) R.N = C.aft === "up" ? Math.ceil(R.n - 1e-9) : Math.floor(R.n + 1e-9);
    return R;
  }
  /* answers that write well, and pictures that can be read */
  const wrOK = (e, any, dp) => { if(Math.abs(e.b) < 1e-9) return dpOf(e.a) <= 2; if(dpOf(e.a) > 2) return false; const c = piCo(e.b); return c.d ? any && c.d <= 12 && c.n <= 9999 : dpOf(c.dec) <= (dp || 2); };
  function okQ(q){
    if(!q) return { ok:false }; let R; try { R = derive(q); } catch(e){ return { ok:false }; }
    if(!(R.val > 0)) return { ok:false }; const any = q.nm === "any" || q.nm == null;
    if(q.tab <= 2){ const W = R.co ? 2 * q.r : Math.max(q.w, q.d), k = q.h / W; if(k < (q.tab === 1 ? .55 : .3) || k > (q.tab === 1 ? 1.5 : 1.7)) return { ok:false }; if(!R.co && (q.w / q.d > 2.05 || q.w / q.d < .48)) return { ok:false }; if(R.sur && R.h.ex) return { ok:false }; if(!R.sur && !(wrOK(R.V, any && R.co) && wrOK(R.P, any && R.co) && wrOK(R.A))) return { ok:false }; }
    if(q.tab === 4 || q.tab === 5 && !R.C.melt){ const fr = q.tab === 5 ? R.pt.length === 1 : any, dp = q.tab === 5 ? 3 : 2; if(!R.pt.every(p => wrOK(p.a, fr, dp)) || !wrOK(R.V, fr, dp) || R.sur && q.tab === 4) return { ok:false }; if(q.sl === "l" && !R.l.ex) return { ok:false }; const W = q.b || 2 * q.r, H = (q.H || 0) + (R.C.tk ? 0 : q.h || 0); if(H / W > 3.4 || q.tab === 4 && q.h && q.h / W < .22) return { ok:false }; }
    if(R.C && !R.C.melt && R.N != null && (Math.abs(R.n - Math.round(R.n)) < .07 || R.N > 30 || R.N < 2)) return { ok:false };
    if(q.tab === 5 && R.C.melt && (!isInt(R.n) || R.n > 30 || R.n < 2)) return { ok:false };
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", slg:"mix", giv:"mix", num:"whole", ans:"both", dp:1, pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, fvs:{}, fvT:null, cf:{}, drag:null, calc:false, cz:-31, ce:24 };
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
  const CU = x => `<span class="nw">${x}<span class="sp">3</span></span>`;
  const UNB = Object.fromEntries(Object.entries(UNF).map(([k, v]) => [v, k]));
  const toH = t => t.replace(/√([\d.\u202F]+)/g, (m, a) => RAD(a)).replace(/([\d.\u202F]+|r)²/g, (m, a) => SQ(a)).replace(/([\d.\u202F]+|r)³/g, (m, a) => CU(a)).replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => FR(...UNB[c].split("/"))).replace(/(^|[^\d/>])(\d+)\/(\d+)(?![\d/])/g, (m, a, b, c) => a + FR(b, c));
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const U3 = () => S.R.u ? S.R.u + "³" : "cubic units", un3 = () => `<span class="un">${U3()}</span>`;
  /* the answer: exact, or rounded when a height is a square root */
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
  const the = n => /^half/.test(n) ? n : "the " + n;
  const LN1 = { h:"perpendicular height", l:"slant height", e:"slant edge" };
  const NUMW = ["", "one", "two", "three", "four", "five", "six"];
  /* a length in words: exact, or to the chosen number of places */
  const X1 = L => L.ex ? vs(L.v) : fx(L.v, DP());
  /* the four formulas a piece can need */
  const FOT = ["area of the base × height", "⅓ × area of the base × height", "4/3 × π × radius³", "half of 4/3 × π × radius³"], FOH = [`<i class="lv">A</i><i class="lv">h</i>`, `${FR(1, 3)}<i class="lv">A</i><i class="lv">h</i>`, `${FR(4, 3)}π<i class="lv">r</i><span class="sp">3</span>`, `${FR(2, 3)}π<i class="lv">r</i><span class="sp">3</span>`].map(h => `<span class="nw">${h}</span>`);
  const LVR3 = `<i class="lv">r</i><span class="sp">3</span>`, VAH = `<i class="lv">V</i> = ${FR(1, 3)}<i class="lv">A</i><i class="lv">h</i>`;
  /* the height that Pythagoras gives goes through HIDE (the quizzes mask it); one the question gives doesn't */
  const hidH = s => S.q.sl === "l" ? HIDE("v:l", s) : s;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, u = R.u, U_2 = U2(), U_3 = U3(), both = set.ans !== "dec";
    let v = { st:"home", ln:{}, tri:false, known:[], hi:null, rad:q.giv !== "d" };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, tot:false }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const V = () => HIDE("v:tot", valT()), VH = () => NUM(HIDE("v:tot", valH())), eq = R.sur ? "≈" : "=";
    const mistake = (tip, h, note, vv) => { if(set.mis) add("mis", "A tempting mistake", tip, { dur:600, v:vv || {}, w:[{ h:`${h}<span class="wt">${note}</span>`, mis:true }] }); };
    const radius = vv => {
      if(q.giv !== "d" || q.r == null) return; const d = vs(2 * q.r), r = HIDE("v:r", vs(q.r));
      if(set.pred) add("radq", "What is the radius?", "The formulas use the radius, from the centre to the edge. Which length is it? Choose one.", { live:true, dur:500, v:vv });
      add("rad", "The radius", `${d} ${u} goes right across the ${q.tab === 3 || q.c === "tksp" || q.c === "balls" ? "middle" : "circle"}, so it is the diameter. The radius is half of it: ${d} ÷ 2 = ${r} ${u}.`, { dyn:"rad", dur:800, v:Object.assign({}, vv, { rad:true }), w:[`<i class="lv">r</i> = ${d} ÷ 2 = <span class="cUnk">${NUM(r)}</span>`] });
    };
    /* the decimal, on the calculator */
    const decimal = (keys, val, id) => { if(!keys) return; add(id || "dec", "As a decimal", `On the calculator: ${both && !R.sur && R.V ? `${HIDE("v:tot", exTxt(R.V))} ` : ""}≈ ${HIDE("v:dec", fx(val, DP()))} ${U_3}, to ${dpWords(DP())}.`, { dur:700, v:{ tot:true }, keys, kv:val, w:[{ keys }, `≈ ${NUM(HIDE("v:dec", fx(val, DP())))}${un3()}`] }); };
    /* the perpendicular height, from the slant height: lift the right triangle out, then Pythagoras' theorem */
    const pyth = vv => {
      const T = R.T, x = R.co || q.r != null ? "radius" : "half of the side of the base", half = R.co || q.r != null ? "" : `${vs(q.b || q.w)} ÷ 2 = ${HIDE("v:half", vs(T.B.v))}`, [P1, P2, sg] = T.sq2, sq = L => L.ex ? `${vs(L.v)}²` : vq(L.sq), dec = fx(T.u.v, DP()), ans = T.u.ex ? vs(T.u.v) : `√${vq(T.n)}`;
      add("tri", "We need the perpendicular height", `${X1(R.l)} ${u} is the slant height, down the outside. The formula needs the perpendicular height, straight up inside. Lift out the right triangle: its bottom side is ${half ? `half of ${vs(q.b || q.w)}: ${half} ${u}` : "the radius"}, and the slant height is the longest side.`, { dur:1700, dyn:"which", v:Object.assign({ st:"lift", solved:false, ln:{ h:1, l:1 } }, vv || {}), w:half ? [`<i class="lv">x</i> = ${half}`] : [] });
      add("sl", "Pythagoras' theorem", `The slant height is the longest side, so take away: ${sq(P1)} ${sg} ${sq(P2)} = ${HIDE("v:l2", vq(T.n))}. The number whose square is ${HIDE("v:l2", vq(T.n))} is ${HIDE("v:l", T.u.ex ? ans : `√${vq(T.n)} ≈ ${dec}`)}, so the perpendicular height is ${HIDE("v:l", T.u.ex ? ans : "about " + dec)} ${u}.${T.u.ex ? "" : " Keep the square root for the next step, and round at the end."}`,
        { dur:900, v:{ st:"lift", solved:true }, w:[`<span class="nw"><i class="lv">h</i><span class="sp">2</span> = ${toH(sq(P1))} ${sg} ${toH(sq(P2))} = ${NUM(HIDE("v:l2", vq(T.n)))}</span>`, `<span class="nw"><i class="lv">h</i> = ${HIDE("v:l", RAD(vq(T.n)))} ${T.u.ex ? "=" : "≈"} <span class="cHh">${NUM(HIDE("v:l", T.u.ex ? vs(T.u.v) : dec))}</span><span class="un">${u}</span></span>`].concat(T.u.ex ? [] : [{ keys:["sqrt", ...numKeys(T.n), "eq"] }]) });
    };

    add("card", "The question", "");
    [null, whySteps, tipSteps, ballSteps, joinSteps, ctxSteps][q.tab]();

    /* ================= tab 1: why a third? ================= */
    function whySteps(){
      const co = R.co, nm = co ? "cone" : "pyramid", bx = co ? "can" : "box", h = vs(q.h);
      add("solid", `A ${nm} and a ${bx}`, `They have the same base and the same height. Both are hollow, so we can fill them with water.`, { dur:900, v:{ st:"pair" }, w:[SENT("the same base, the same height")] });
      radius({ st:"pair" });
      if(set.pred) add("pourq", `How many ${nm}s fill the ${bx}?`, `The ${nm} is turned over and filled to the top. The water runs out through its point into the ${bx}. How many full ${nm}s will fill the ${bx}? Choose one.`, { live:true, dur:1500, v:{ st:"pour", T:0 } });
      add("pour", `Fill the ${bx}`, `Every ${nm} of water fills one third of the ${bx}. Three of them fill it exactly. Slide to pour them again.`, { dyn:"pour", live:true, auto:true, dur:set.pred ? 500 : 1500, v:{ st:"pour" }, w:[SENT(`3 ${nm}s of water = 1 ${bx}`)] });
      add("prism", `The ${bx}`, `Area of the base × height: ${R.At} × ${h} = ${HIDE("v:P", exTxt(R.P))} ${U_3}.`, { dur:900, v:{ st:"pair", hi:"can", known:["can"] }, w:[`${bx} = ${toH(R.At)} × ${h} = ${NUM(HIDE("v:P", exH(R.P)))}`] });
      add("ans", `The ${nm}`, `The ${nm} holds one third of that: ${exTxt(R.P)} ÷ 3 ${eq} ${V()} ${U_3}${co && both ? " exactly" : ""}.`, { dur:900, v:{ st:"pair", hi:"tip", known:["can", "tip"], tot:true }, w:[`${nm} = ${FR(1, 3)} × ${exH(R.P)} ${eq} ${VH()}${un3()}`] });
      mistake(co ? "From the side, a cone looks like half of a rectangle. But a cone gets narrower from front to back as well, so it holds less than half." : "One face of a pyramid is half of a rectangle. But the whole pyramid gets narrower both ways, so it holds less than half.", `${toH("½")} × ${exH(R.P)}`, "half, like a triangle");
      if(co && set.ans !== "pi") decimal(R.keys, R.val);
      if(set.alt){
        add("cube", "Why three? Start with a cube", "Cut a cube into three pyramids. Each one has a face of the cube for its base, and they all meet at one corner. Pull them apart and stand them up: they are exactly the same. So each one is one third of the cube.", { live:true, auto:true, dur:900, v:{ st:"cube", known:[], tot:false }, w:[{ alt:true, sent:"3 equal pyramids = 1 cube" }] });
        add("slide", "Slide the layers", "The point of that pyramid is above a corner. Think of it as a stack of thin layers, and slide each layer across. No layer changes size, so the volume doesn't change. Now the point is above the middle, and it is still one third of the cube.", { live:true, auto:true, dur:900, v:{ st:"slide" }, w:[{ alt:true, sent:"slide the layers: the same volume" }] });
        add("level", "Any shape of base", "This pyramid and this cone have the same base area and the same height. Move the cut up and down: at every level, the two slices have the same area. The same layers make the same volume, so a cone is one third of its can.", { live:true, dur:900, v:{ st:"level" }, w:[{ live:4, alt:true }] });
      }
      add("form", "Every pyramid and every cone", "One third × area of the base × perpendicular height. Stretching a solid and its box makes both of them bigger in the same way, so it is one third for any height.", { dur:900, v:{ st:"pair", hi:"tip", known:[] }, w:[`<b class="nw">${VAH}</b>`] });
      add("drag", "Change the size", `Drag the point up or down, or slide to change the base. Can the ${bx} ever hold more than three ${nm}s, or fewer?`, { live:true, dur:900, v:{ st:"live" }, w:[{ live:1 }] });
    }

    /* ================= tab 2: pyramids and cones ================= */
    function tipSteps(){
      const co = R.co, nm = co ? "cone" : "pyramid", bx = co ? "can" : "box", A = exTxt(R.A), h = hidH(lt(R.h)), hh = hidH(R.h.ex ? vs(R.h.v) : RAD(vq(R.h.sq))), ln = q.sl === "l" ? { l:1 } : q.sl === "b" ? { h:1, l:1 } : { h:1 };
      add("solid", co ? "A cone" : q.k === "sq" ? "A square pyramid" : "A rectangular pyramid", `Its volume is one third of the ${bx} that it just fits in. So we need the area of its base, and its height.`, { dur:800, v:{ ln } });
      radius();
      if(set.pred && q.sl === "b") add("whichq", "Which height do we use?", "Two heights are marked. Which one goes in the formula? Choose one.", { live:true, dur:500 });
      if(set.pred && q.sl === "l") add("canq", "Is this the height we need?", `${X1(R.l)} ${u} is marked on the outside. Is it the height in the formula? Choose one.`, { live:true, dur:500 });
      if(q.sl === "l") pyth();
      else if(q.sl === "b") add("which", "The perpendicular height", `The layers are stacked straight up, so we use the height that is at right angles to the base: ${vs(R.h.v)} ${u}. The slant height, ${X1(R.l)} ${u}, goes down the outside.`, { dyn:"which", dur:800, v:{ ln:{ h:1 } }, w:[`<i class="lv">h</i> = <span class="cHh">${NUM(vs(R.h.v))}</span>`] });
      add("base", "The area of the base", `${co ? "A circle" : q.k === "sq" ? "A square" : "A rectangle"}: ${R.At} = ${HIDE("v:A", A)} ${U_2}.`, { dur:800, v:{ st:"home", hi:"base", ln:{}, solved:true, known:[] }, w:[`<i class="lv">A</i> = ${toH(R.At)} = <span class="co">${NUM(HIDE("v:A", exH(R.A)))}</span>`] });
      add("prism", `The ${bx} around it`, `Area of the base × height: ${A} × ${h} ${R.Px ? "=" : "≈"} ${HIDE("v:P", R.Px ? exTxt(R.P) : fx(R.pv, DP()))} ${U_3}.`, { dur:1000, v:{ st:"wrap", hi:"box" }, w:[`${bx} = ${exH(R.A)} × ${hh} ${R.Px ? "=" : "≈"} ${NUM(HIDE("v:P", R.Px ? exH(R.P) : fx(R.pv, DP())))}`] });
      add("ans", "One third of it", `${R.sur ? `⅓ × ${A} × ${h} ≈ ${V()} ${U_3}.${R.h.ex ? "" : " Use the square root on the calculator, so that nothing is rounded early."}` : `The ${nm} holds one third as much: ${exTxt(R.P)} ÷ 3 = ${V()} ${U_3}${co && both ? " exactly" : ""}.`}`, { dur:1000, v:{ st:"wrap", hi:"tip", tot:true }, w:[`<i class="lv">V</i> = ${FR(1, 3)} × ${exH(R.A)} × ${hh}`, `<span class="nw">${eq} ${VH()}${un3()}</span>`].concat(R.sur ? [{ keys:R.keys }] : []), keys:R.sur ? R.keys : null });
      if(q.sl !== "h") mistake(`${X1(R.l)} ${u} is the slant height. It is longer than the ${nm} is high, so this answer is too big.`, toH(`⅓ × ${A} × ${lt(R.l)}`), "the slant height");
      else mistake(`${A} × ${h} is the whole ${bx}. The ${nm} is only one third of it.`, toH(`${A} × ${h}`), `the ${bx}, not the ${nm}`);
      if(co && !R.sur && set.ans !== "pi") decimal(R.keys, R.val);
      if(set.alt){ const t = R.h.v / 3, nice = R.h.ex && dpOf(rx(t)) <= 2; add("slab", "Another way: a third of the height", `Pour the water into the ${bx}. It covers the whole base, but it only comes up to a third of the height: ${h} ÷ 3 ${nice ? "=" : "≈"} ${nice ? vs(t) : fx(t, 2)} ${u}.${nice ? ` So the volume is ${A} × ${vs(t)} = ${V()} ${U_3}.` : ` Taking a third of the base area, or a third of the height, or a third at the end all give the same volume.`}`, { dur:1400, v:{ st:"slab", hi:null, tot:false }, w:nice ? [{ alt:true, h:`<span class="nw">${exH(R.A)} × ${NUM(vs(t))} = ${VH()}${un3()}</span>` }] : [] }); }
      if(set.pred) add("partq", "Fill it half way up", `Now the ${nm} is on its point. Fill it to half of its height. How much of its volume is that? Choose one.`, { live:true, dur:1300, v:{ st:"part" } });
      add("part", "Part of the way up", `Half as deep is also half as wide and half as long, so it holds ½ × ½ × ½ = ⅛ of the volume. Move the water up and down. How deep is it when it is half full?`, { live:true, dyn:"part", dur:set.pred ? 500 : 1300, v:{ st:"part" }, w:[{ live:3 }] });
      add("drag", `Change the ${nm}`, `Drag the point or slide. Double the height: what happens to the volume? Now double the ${co ? "radius" : "base"} instead.`, { live:true, dur:900, v:{ st:"live" }, w:[{ live:1 }] });
    }

    /* ================= tab 3: spheres ================= */
    function ballSteps(){
      const r = vs(q.r), he = q.k === "he", SS = exTxt(R.S), W = exTxt(R.W);
      add("solid", he ? "Half of a sphere" : "A sphere", `${he ? "First we find the volume of the whole sphere, then we take half of it. " : ""}A sphere has no base and no point. But we know its surface area, 4 × π × radius², and we know about pyramids. That is enough.`, { dur:800, v:{} });
      radius();
      add("cut", "Cut it into thin pyramids", `Cut from the surface straight in to the centre. Every piece is very nearly a pyramid: its point is at the centre, its base is a small piece of the surface, and its height is the radius, ${r} ${u}. The smaller the pieces, the closer this is to exact.`, { live:true, auto:true, dur:900, v:{ st:"cut", whole:true, rad:true }, w:[SENT("every pyramid: height = radius")] });
      add("spread", "Stand them all up", `All of the pyramids are ${r} ${u} high. Together, their bases are the whole surface of the sphere: 4 × π × ${r}² = ${HIDE("v:S", SS)} ${U_2}.`, { live:true, auto:true, dur:700, v:{ st:"spread" }, w:[`bases = 4 × ${toH(`π × ${r}²`)} = <span class="co">${NUM(HIDE("v:S", exH(R.S)))}</span>`] });
      add("ball", "Add them all up", `Each pyramid is ⅓ × its base × ${r}. Together that is ⅓ × all of the bases × ${r}: ⅓ × ${SS} × ${r} = ${HIDE("v:W", W)} ${U_3}${both ? " exactly" : ""}.`, { dur:900, v:{ st:"home", known:["ball"], tot:!he }, w:[`sphere = ${FR(1, 3)} × ${exH(R.S)} × ${r}`, `<span class="nw">= ${NUM(HIDE("v:W", exH(R.W)))}${un3()}</span>`] });
      if(he) add("halfs", "Take half of it", `½ × ${W} = ${HIDE("v:H", exTxt(R.half))} ${U_3}.`, { dur:900, v:{ st:"half", whole:false, tot:true }, w:[`half = ${FR(1, 2)} × ${exH(R.W)} = ${NUM(HIDE("v:H", exH(R.half)))}${un3()}`] });
      mistake(q.giv === "d" ? `${vs(2 * q.r)} ${u} is the diameter. Twice the radius makes the answer 8 times too big.` : `The radius is squared here, not cubed. A volume needs three lengths multiplied together.`, q.giv === "d" ? toH(`4/3 × π × ${vs(2 * q.r)}³`) : toH(`4/3 × π × ${r}²`), q.giv === "d" ? "the diameter" : "an area, not a volume");
      if(set.ans !== "pi") decimal(R.keys, R.val);
      if(set.alt){
        if(set.pred) add("fillq", "A sphere in a can", "This can just fits the sphere: the same radius, and as high as the sphere. How much of the can does the sphere fill? Choose one.", { live:true, dur:1200, v:{ st:"canp", whole:true } });
        add("canp", "Sphere, cone and can", `The sphere fills two thirds of the can. A cone with the same base and the same height fills the last third. Check it: the can holds π × ${r}² × ${vs(2 * q.r)} = ${exTxt(R.can)}, and two thirds of that is ${W}.`, { dyn:"fill", live:true, auto:true, dur:set.pred ? 500 : 1200, v:{ st:"canp", whole:true }, w:[{ alt:true, h:`${FR(2, 3)} × ${exH(R.can)} = ${NUM(exH(R.W))}` }] });
      }
      add("form", he ? "Spheres and half spheres" : "Every sphere", `One third × the surface area × the radius: ⅓ × 4 × π × radius² × radius. That is 4/3 × π × radius³.`, { dur:800, v:{ st:"cut", whole:true }, w:[`sphere = <b class="nw">${FR(4, 3)}π${LVR3}</b>`].concat(he ? [`half sphere = <b class="nw">${FR(2, 3)}π${LVR3}</b>`] : []) });
      if(set.pred) add("dblq", "Double the radius", "Make the radius twice as long. How many times as big is the volume? Choose one.", { live:true, dur:700, v:{ st:"live" } });
      add("drag", "Change the sphere", "Slide the radius. Twice as wide is also twice as deep and twice as high: 2 × 2 × 2 = 8 times the volume.", { live:true, dyn:"dbl", dur:700, v:{ st:"live" }, w:[{ live:5 }] });
    }

    /* what each piece holds, one at a time */
    function pieces(vv){
      R.pt.forEach((p, i) => add("a" + i, p.nm, `${cap(FOT[p.fo])}${p.k === "ball" && q.c !== "tksp" ? ", because the two halves make one sphere" : ""}: ${p.t} = ${HIDE("v:a" + i, exTxt(p.a))} ${U_3}.`, { dur:800, v:Object.assign({ st:"home", known:R.pt.slice(0, i + 1).map(x => x.id), hi:R.pt.length > 1 ? p.id : null, ln:{}, solved:true, tot:R.pt.length === 1 }, vv || {}), w:[`<span class="${clsOf(p.id)}">${toH(p.t)}</span> = ${NUM(HIDE("v:a" + i, exH(p.a)))}`] }));
    }
    function clsOf(id){ const p = R.C.pc(q).find(z => z.id === id); return { 1:"cb", 2:"cp", 4:"cy" }[p ? p.ci : 1] || "cb"; }
    function sumT(f){ return R.pt.map((p, i) => (i ? p.sg > 0 ? " + " : ` ${MINUS} ` : "") + f(p.a)).join(""); }

    /* 216 − 36π is its own answer */
    function sumIs(f, a){ const t = sumT(f); return t === f(R.V) ? a : `${t} = ${a}`; }

    /* ================= tab 4: join and take away ================= */
    function joinSteps(){
      const C = R.C, tk = !!C.tk, circ = q.b ? "square" : "circle", n = R.pt.length;
      add("solid", C.nm, tk ? (q.c === "tksp" ? "The ball just fits, so the cube is as wide as the ball. We want the space that is left." : "The hole starts at the top, and it is as wide as the solid.") : "Look for solids that we already know. Where does one stop and the next one start?", { dur:800, v:{ ln:q.sl === "l" ? { l:1 } : {}, vals:true } });
      radius();
      if(q.c === "tksp") add("side", "The cube", `Each side of the cube is as long as the diameter of the ball: 2 × ${vs(q.r)} = ${HIDE("v:cb", vs(q.b))} ${u}.`, { dur:700, v:{ cubeb:true }, w:[`side = 2 × ${vs(q.r)} = ${NUM(HIDE("v:cb", vs(q.b)))}`] });
      if(set.pred) add("joinq", "How do we put it together?", "The volume of the whole solid is… Choose one.", { live:true, dur:500 });
      add("apart", tk ? "Take one away" : "Add them", tk ? `Start with the whole ${q.c === "tksp" ? "cube" : q.b ? "prism" : "cylinder"}, then take away the ${q.c === "tksp" ? "ball" : "hole"}. Slide to put it back.` : `Volumes just add. The ${circ} where the pieces join is hidden, which matters for a surface area, but it takes up no space. So nothing is lost from the volume.`, { dyn:"join", live:true, auto:true, dur:700, v:{ st:"apart", ln:{} }, w:[SENT(R.pt.map((p, i) => (i ? p.sg > 0 ? " + " : ` ${MINUS} ` : "") + p.nm.replace(/^The (whole |two )?/, (m, a) => a === "two " ? "two " : "").replace(/ cut out$/, "")).join(""))] });
      if(q.sl === "l"){ pyth({ known:[] }); }
      if(set.pred) add("planq", "Which formula for each piece?", `Choose a formula for each piece, then check. ${q.b && !q.r ? "" : ""}A is the area of the base.`, { live:true, dur:500, v:{ st:"home", solved:true, ln:{} } });
      pieces();
      add("ans", tk ? "Take away" : "Add the volumes", `${sumIs(exTxt, V())} ${U_3}${R.pi && both ? " exactly" : ""}.`, { dur:900, v:{ st:"home", known:tk ? [] : R.pt.map(p => p.id), tot:true }, w:[`<i class="lv">V</i> = ${sumIs(exH, VH())}${un3()}`] });
      if(tk) mistake("The solid with a hole in it must hold less than the whole solid, so take away.", R.pt.map(p => exH(p.a)).join(" + "), "added, not taken away");
      else { const p = R.pt.find(x => x.fo === 1); if(p) mistake(`${cap(p.nm)} is only one third of ${q.b ? "a prism" : "a cylinder"} with the same base and height.`, toH(p.t.replace("⅓ × ", "")), "one third left out"); else mistake(`${cap(R.pt[1].nm)} ${q.c === "caps" ? "make one sphere, not two" : "is half of a sphere, not a whole one"}.`, toH(q.c === "caps" ? "2 × 4/3 × π × " + vs(q.r) + "³" : "4/3 × π × " + vs(q.r) + "³"), q.c === "caps" ? "two spheres" : "a whole sphere"); }
      if(R.pi && set.ans !== "pi") decimal(R.keys, R.val);
      if(set.alt && R.eq && q.sl !== "l"){
        const H = R.eq.reduce((a, b) => a + b, 0), b1 = q.b ? "box" : "can", bits = R.pt.map((p, i) => { const e = Math.abs(R.eq[i]), nm = p.nm.charAt(0).toLowerCase() + p.nm.slice(1).replace(/ cut out$/, ""), fr = { cone:`⅓ of ${vs(q[p.hk])} ${u}`, pyr:`⅓ of ${vs(q[p.hk])} ${u}`, half:"⅔ of the radius", ball:"4/3 of the radius" }[p.k]; return fr ? `${nm} ${p.k === "ball" ? "come" : tk ? "would come" : "comes"} up to ${fr}: ${dpOf(rx(e)) <= 2 ? "" : "about "}${about1(e)} ${u}` : ""; }).filter(x => x);
        const nice = dpOf(rx(H)) <= 2;
        add("one", `Another way: one ${b1} for all of it`, `Everything here has the same ${circ} for its base. Poured into one ${b1} with that base, ${bits.join(", and ")}. ${nice ? `So ${tk ? "what is left" : "the whole solid"} fills ${tk ? `${vs(q.H)} ${MINUS} ${about1(Math.abs(R.eq[1]))}` : R.eq.map(about1).join(" + ")} = ${vs(H)} ${u} of the ${b1}: ${q.b ? `${vs(q.b)} × ${vs(q.b)}` : `π × ${vs(q.r)}²`} × ${vs(H)} = ${V()} ${U_3}.` : `${tk ? "What is left fills" : "Together they fill"} it to about ${fx(H, 2)} ${u}.`}`, { dur:1500, v:{ st:"onecan", known:[], hi:null, tot:false }, w:nice ? [{ alt:true, h:`<span class="nw">${q.b ? `${vs(q.b)} × ${vs(q.b)}` : toH(`π × ${vs(q.r)}²`)} × ${vs(H)} = ${VH()}</span>` }] : [] });
      }
      add("drag", "Change the solid", tk ? "Slide to change the lengths. How much of the whole solid can the hole take away?" : "Slide to change the lengths. Which one changes the volume the most?", { live:true, dur:900, v:{ st:"live", known:[], ln:{} }, w:[{ live:6 }] });
    }

    /* ================= tab 5: in context ================= */
    function ctxSteps(){
      const C = R.C; if(C.melt){ meltSteps(); return; }
      const n = R.pt.length, aft = C.aft, a = `${R.pi ? "about " + fx(R.val, DP()) : (R.sur ? "about " + fx(R.val, DP()) : vs(R.val))} ${U_3}`, big = R.pi || R.sur ? fx(R.val, DP()) : vs(R.val), N = R.N;
      add("solid", "Sketch it", `Draw the solid and mark the lengths on it.${aft === "L" || aft === "mL" ? " How much it holds is a volume, so work in cubic units first." : ""}`, { dur:900, v:{ ln:q.sl === "l" ? { l:1 } : {}, vals:true }, w:[SENT(aft === "part" ? "find the <b>space that is left</b>" : "find a <b>volume</b>")] });
      radius();
      if(q.sl === "l") pyth();
      if(set.pred) add("planq", n > 1 ? "Which formula for each piece?" : "Which formula?", `${n > 1 ? "Choose a formula for each piece" : "Choose a formula"}, then check. A is the area of the base.`, { live:true, dur:500, v:{ st:"home", solved:true, ln:{} } });
      pieces();
      if(n > 1) add("ans", R.pt[1].sg < 0 ? "Take away" : "Add the volumes", `${sumIs(exTxt, V())} ${U_3}${R.pi && both ? " exactly" : ""}.`, { dur:900, v:{ known:C.tk ? [] : R.pt.map(p => p.id), tot:true }, w:[`<i class="lv">V</i> = ${sumIs(exH, VH())}${un3()}`] });
      if(R.pi || R.sur) decimal(R.keys, R.val);
      if(aft === "mL") add("lit", "Change to millilitres", `1 cm³ holds exactly 1 mL, so ${big} cm³ is ${HIDE("v:lit", big)} mL.`, { dur:700, v:{ tot:false }, w:[`1 cm³ = 1 mL`] });
      if(aft === "L") add("lit", "Change to litres", `1 m³ holds 1000 litres. Multiply the calculator's whole answer, not the rounded one, by 1000: about ${HIDE("v:lit", fx(R.lit, 0))} litres.`, { dur:700, v:{ tot:false }, keys:R.keys.slice(0, -1).concat(["mul", "1", "0", "0", "0", "eq"]), w:[`1 m³ = 1000 L`, { keys:R.keys.slice(0, -1).concat(["mul", "1", "0", "0", "0", "eq"]) }, `≈ ${NUM(HIDE("v:lit", fx(R.lit, 0)))}<span class="un">L</span>`] });
      if(aft === "part"){ add("lit", "How much of the can?", `The can holds ${exTxt(R.pt[0].a)}, and ${exTxt(R.V)} of it is empty. That is exactly one third, whatever the radius is: each ball fills two thirds of its own part of the can.`, { dur:700, v:{ tot:false }, w:[`${FR(exTxt(R.V), exTxt(R.pt[0].a))} = ${FR(1, 3)}`] }); }
      if(R.n){
        const dv = aft === "of" ? [vs(q.rate), big] : [big, vs(q.rate)], un = q.c === "bowl" || q.c === "cup" ? "mL" : U_3, t2 = aft === "of" ? `Divide ${vs(q.rate)} ${un} by the volume of one ${C.each}.` : `Divide by ${vs(q.rate)} ${un}, the volume of one ${C.each === "trip" ? "load" : C.each}.`, xt = un === "mL" ? " 1 cm³ holds 1 mL." : "";
        add("div", "Share it out", `${t2}${xt} ${dv[0]} ÷ ${dv[1]} ≈ ${HIDE("v:n", fx(R.n, 1))}.`, { dur:900, v:{ st:"bins", tot:false }, w:[`${dv[0]} ÷ ${dv[1]} ≈ ${NUM(HIDE("v:n", fx(R.n, 1)))}`] });
        if(set.pred) add("roundq", "How do we round it?", `The answer has to be a whole number of ${C.each}s. Which number is it? Choose one.`, { live:true, dur:500 });
        add("round", aft === "up" ? "Round up" : "Round down", C.why, { dyn:"round", dur:600, w:[`${NUM(HIDE("v:N", vs(N)))} ${C.each}s`] });
      }
      add("fin", "Answer the question", NB(C.fin(q, a, HIDE("v:N", R.n ? vs(N) : aft === "mL" ? big : aft === "L" ? fx(R.lit, 0) : ""))), { dur:900, v:{ st:R.n ? "bins" : "home", hi:null, known:[], ln:{}, done:true, tot:false }, w:[SENT(NB(C.fin(q, `<b>${a}</b>`, `<b>${HIDE("v:N", R.n ? vs(N) : aft === "mL" ? big : fx(R.lit || 0, 0))}</b>`)))] });
    }
    function meltSteps(){
      const C = R.C, cone = C.melt === "cone", N = Math.round(R.n), one = cone ? "cone" : "small ball", bg = C.bar ? "bar" : "big ball";
      add("solid", "Sketch it", `Draw the ${bg} and one ${one}, and mark the lengths on them.`, { dur:900, v:{ st:"home" }, w:[SENT("melt it, then share it out")] });
      if(set.pred) add("sameq", "What stays the same?", "The metal is melted and poured into new shapes. None of it is lost. What stays the same? Choose one.", { live:true, dur:500 });
      add("same", "The volume stays the same", `It is the same metal, so there is the same amount of it. The surface area changes: the small solids here have more surface altogether than the big one.`, { dyn:"same", dur:600, w:[SENT("the same metal, so the same volume")] });
      if(set.pred) add("planq", "Which formula for each solid?", "Choose a formula for each one, then check. A is the area of the base.", { live:true, dur:500 });
      add("a0", `The ${bg}`, `${cap(FOT[R.big.fo])}: ${R.big.t} = ${HIDE("v:a0", exTxt(R.big.a))} ${U_3}. Leave π in it: it will cancel.`, { dur:800, v:{ hi:"a", known:["a"] }, w:[`<span class="cb">${toH(R.big.t)}</span> = ${NUM(HIDE("v:a0", exH(R.big.a)))}`] });
      add("a1", `One ${one}`, `${cap(FOT[R.one.fo])}: ${R.one.t} = ${HIDE("v:a1", exTxt(R.one.a))} ${U_3}.`, { dur:800, v:{ hi:"b", known:["a", "b"] }, w:[`<span class="cy">${toH(R.one.t)}</span> = ${NUM(HIDE("v:a1", exH(R.one.a)))}`] });
      add("div", "How many?", `${exTxt(R.big.a)} ÷ ${brk(exTxt(R.one.a))} = ${HIDE("v:N", vs(N))}. The π cancels, because it is in both of them.`, { dur:800, v:{ hi:null }, w:[`${exH(R.big.a)} ÷ ${exH(R.one.a)} = ${NUM(HIDE("v:N", vs(N)))}`] });
      add("melt", "Melt it and pour it", `Slide to melt the ${bg}. When it is all gone, exactly ${HIDE("v:N", vs(N))} ${one}s are ${cone ? "full" : "made"}.`, { live:true, auto:true, dur:1200, v:{ st:"melt", known:[] } });
      add("fin", "Answer the question", `${vs(N) === "1" ? "" : ""}${HIDE("v:N", vs(N))} ${one}s can be made.`, { dur:700, v:{ st:"melt", T:1, tot:false }, w:[SENT(`<b>${HIDE("v:N", vs(N))} ${one}s</b> can be made.`)] });
    }

    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i, alt:s.id === "alt" }, typeof x === "string" ? { h:x } : x))));
  }
  const about1 = x => dpOf(rx(x)) <= 2 ? vs(x) : fx(x, 2);
  const brk = t => /[/]/.test(t) ? `(${t})` : t;
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote, q = S.q;
    if((s.dyn === "join" || s.dyn === "rad" || s.dyn === "pour" || s.dyn === "which" || s.dyn === "part" || s.dyn === "fill" || s.dyn === "dbl" || s.dyn === "same" || s.dyn === "round") && V && S.set.pred){
      const say = (ok, n) => s.tip + " " + (ok ? "That's what we chose." : n || "Not what we chose.");
      if(s.dyn === "rad") return say(V === "r", V === "d" ? "We chose the diameter." : "Not what we chose.");
      if(s.dyn === "pour") return say(V === "3", `We chose ${V}.`);
      if(s.dyn === "which") return q.sl === "b" ? say(V === "h", "We chose the slant height.") : say(V === "no", V === "yes" ? "We said yes, but that length leans over." : "");
      if(s.dyn === "part") return say(V === "8", `We chose ${{ 2:"half", 3:"a third", 4:"a quarter" }[V] || "something else"}.`);
      if(s.dyn === "fill") return say(V === "23"); if(s.dyn === "dbl") return say(V === "8");
      if(s.dyn === "join") return say(V === (R.C.tk ? "sub" : "add"), V === "hid" ? "We took away the hidden part, as for a surface area." : "Not what we chose.");
      if(s.dyn === "same") return say(V === "v"); if(s.dyn === "round") return say(V === "ok");
    }
    return s.tip;
  }
  const planOK = () => S.R.pt.every((p, i) => S.cf[i] === String(p.fo));

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<path d="M5 3h14l-7 9z"/><path d="M6 14v6c2 1.400 10 1.400 12 0v-6"/><path d="M12 12v4" stroke-dasharray="2 2"/>`),
    2:icon(`<path d="M12 3L3 18l8 3 10-5z"/><path d="M12 3l-1 18"/>`),
    3:icon(`<circle cx="12" cy="12" r="8"/><path d="M12 12L8 5M12 12l8-1M12 12l-3 7.400M12 12l5 6M12 12L4.200 11"/>`),
    4:icon(`<path d="M5 11v8c2 1.500 12 1.500 14 0v-8"/><path d="M5 11a7 7 0 0 1 14 0c-2 1.500-12 1.500-14 0z"/>`),
    5:icon(`<path d="M6.500 10L12 22l5.500-12"/><path d="M6.500 10a5.500 5.500 0 0 1 11 0z"/><path d="M4 14h1M19 14h1" />`)
  };
  const TAG = { 1:"Why a third?", 2:"Pyramids and cones", 3:"Spheres", 4:"Composite solids", 5:"In context" };
  function cardParts(){
    const q = S.q, R = S.R, dc = ` Give the answer to ${dpWords(DP())}.`, piN = S.set.ans === "pi" ? " Give the exact answer, in terms of π." : S.set.ans === "dec" ? dc : ` Give the answer in terms of π, then to ${dpWords(DP())}.`, len = `Lengths are in ${unitW(R.u)}.`;
    if(q.tab === 1){ const nm = R.co ? "cone" : "pyramid", bx = R.co ? "can" : "box"; return { t:"Why a third?", s:`${cap(nm)} and ${bx}`, word:true, slot:`This ${nm} and this ${bx} have the same base and the same height. How much does each one hold?` + mini(), note:len + (R.co ? piN : "") }; }
    if(q.tab === 2){ const nm = { sq:"square pyramid", re:"rectangular pyramid", co:"cone" }[q.k]; return { t:"Pyramids and cones", s:cap(nm), word:true, slot:`Find the volume of this ${nm}.` + mini(), note:len + (R.sur ? dc : R.co ? piN : "") }; }
    if(q.tab === 3) return { t:"A sphere from pyramids", s:q.k === "sp" ? "Sphere" : "Half sphere", word:true, slot:`Find the volume of this ${q.k === "sp" ? "sphere" : "half sphere"}.` + mini(), note:len + piN };
    if(q.tab === 4) return { t:"Composite solids", s:R.C.tk ? "Take away" : "Join", word:true, slot:`${R.C.nm}. Find ${q.c === "tksp" ? "the volume of the space" : R.C.tk ? "the volume that is left" : "the volume"}.` + mini(), note:len + (R.pi ? piN : "") };
    const D = q.giv === "d" ? `a diameter of ${vs(2 * R.r)} ${R.u}` : `a radius of ${vs(R.r || 0)} ${R.u}`;
    return { t:"In context", s:R.C.melt ? "Melt and recast" : { mL:"How much does it hold?", L:"How much does it hold?", part:"How much space is left?" }[R.C.aft] || "How many?", word:true, slot:NB(R.C.ask(q, D)), note:"Sketch it first, and mark the lengths." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old ones fade out, so
     Back plays every move in reverse. Water and every other filling is blue, a base is orange, the perpendicular height purple and the
     slant height orange; a second piece is gold, a hole purple; a length to work out is pink; the answer is green.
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

  /* ---------------- flat pieces, things turned on an axis, and solids made of flat faces: the three kinds of sprite ----------------
     fa: a flat piece: pts in its own plane, q how it is turned as we see it, x, y where its origin is, s the scale
     cn: a cone's curved surface; its apex is the origin
     rv: anything turned on an axis: pf its outline as [distance from the axis, height]; rm marks the levels that are edges
     po: a solid with flat faces, turned as one piece (poSvg) */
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
    h += (K === 1 ? "" : st(edge, ink, 4.2, gl > .02 ? ` opacity="${(1 - gl).toFixed(3)}"` : "")) + flush(B1, op) + st(sides, ink, 2.2);
    if(gl > .02 && K > 1){ const S1 = outlineRv(R, F, s); h += st(S1, ink, 2.2, ` opacity="${gl.toFixed(3)}"`); }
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
      if(co || !c3){ const d = norm(sub2(H.l[1], H.l[0])), n = d[0] > 0 ? [-d[1] * -1, -d[0]] : [d[1], -d[0]]; const k = Math.abs(d[1] / (d[0] || 1)); if(k < 1.1) both1(sp, "Vl", H.l[0], H.l[1], [0, -1], o.l, { c:LC.l, t:.5, off:txW(o.l, u * .98, "mt") / 2 * k + u * 1.05, noAlt:true, pri:5.1 }); else both1(sp, "Vl", H.l[0], H.l[1], n, o.l, { c:LC.l, t:.48, off:u * .45, pri:5.1 }); }
      else { const A0 = o.F.P([0, 0, z]), d = norm(sub2(o.F.P(c3), A0)), out = e[0] >= a[0], E = out ? add2(e, mul2([-d[1], d[0]], -u * .65)) : [x + u * .55, a[1] - u * .5]; sp.push(lnS("Vln", a, E, LC.l, { sw:1.5, z:2 })); tx(sp, "Vl", [E[0] + u * .25, E[1] + (out ? u * .05 : u * .3)], o.l, { a:"start", c:LC.l, fs:u * .98, pri:5.1 }); } }
    if(H.e && o.e && !co) both1(sp, "Ve", H.e[0], H.e[1], [-1, .1], o.e, { c:LC.e, t:.8, off:u * .35, pri:5 });
  }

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
  /* a solid made of flat faces, turned as one piece: V its corners in its own axes, F its faces ({ i: which corners, ci, kk … }), q how it is turned
     as we see it. gl: glass (the edges behind are dashed). byZ: pieces (g) drawn furthest first */
  function poSvg(s){
    const R = qMat(s.q), W = s.V.map(v => mV(R, v[0], v[1], v[2])), P = W.map(v => f1(s.x + v[0] * s.s) + " " + f1(s.y - v[1] * s.s)), ink = inkOf(s); let L = s.F;
    if(s.byZ){ const D = {}; s.F.forEach(f => { if(D[f.g] == null){ let z = 0; f.i.forEach(i => { z += W[i][2]; }); D[f.g] = { z:0, n:0 }; } f.i.forEach(i => { D[f.g].z += W[i][2]; D[f.g].n++; }); }); L = s.F.slice().sort((a, b) => D[a.g].z / D[a.g].n - D[b.g].z / D[b.g].n || a.g - b.g); }
    const nrm = f => { let x = 0, y = 0, z = 0; f.i.forEach((a, j) => { const p = W[a], q = W[f.i[(j + 1) % f.i.length]]; x += (p[1] - q[1]) * (p[2] + q[2]); y += (p[2] - q[2]) * (p[0] + q[0]); z += (p[0] - q[0]) * (p[1] + q[1]); }); const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const dOf = f => "M" + f.i.map(i => P[i]).join("L") + "Z", sw = s.sw == null ? 2.1 : s.sw; let h = "";
    if(s.gl){
      const N = L.map(f => [f, nrm(f)]); N.filter(x => x[1][2] <= 1e-6).forEach(([f, n]) => { if(!f.no) h += `<path d="${dOf(f)}" fill="${fillOf(f.ci == null ? s.ci : f.ci, .2, mul3(n, -1))}" fill-opacity=".25" stroke="${COL.muted}" stroke-width="1.4" stroke-dasharray="5 5" stroke-linejoin="round"/>`; });
      N.filter(x => x[1][2] > 1e-6).forEach(([f, n]) => { if(!f.no) h += `<path d="${dOf(f)}" fill="${fillOf(f.ci == null ? s.ci : f.ci, .3, n)}" fill-opacity=".16" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`; });
      if(s.rim) h += `<path d="M${s.rim.map(i => P[i]).join("L")}Z" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`; return h;
    }
    L.forEach(f => { const n = nrm(f); if(n[2] <= 1e-6 && !f.two) return; const k = f.kk != null ? f.kk : s.kk != null ? s.kk : s.lit === "hi" ? .66 : s.lit === "dim" ? .2 : .44, w = f.sw == null ? sw : f.sw; h += `<path d="${dOf(f)}" fill="${fillOf(f.ci == null ? s.ci : f.ci, k, n[2] < 0 ? mul3(n, -1) : n)}" stroke="${w ? f.ink || ink : "none"}" stroke-width="${w}" stroke-linejoin="round"/>`; });
    return h;
  }
  /* a box, a pyramid (either way up) or a slice of one: from the rectangle w0 by d0 at z0 to w1 by d1 at z1 */
  const frusV = (w0, d0, z0, w1, d1, z1, c0, c1) => { c0 = c0 || [0, 0]; c1 = c1 || [0, 0]; const R = (w, d, z, c) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => [x + c[0], y + c[1], z]); return R(w0, d0, z0, c0).concat(R(w1, d1, z1, c1)); };
  const frusF = (o, b) => { b = b || 0; return [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [3, 2, 1, 0], [4, 5, 6, 7]].map((i, n) => Object.assign({ i:i.map(z => z + b), g:n }, o || {}, n === 5 && o && o.top ? o.top : {})); };
  const poS = (key, V, F, O, Fc, o) => { const a = F.P(O); return Object.assign({ t:"po", k:key, V, F:Fc || frusF(), q:wldQ(), x:a[0], y:a[1], s:F.s, ci:1, o:1, z:0 }, o || {}); };

  /* the size of the solid in this question */
  const dimOf = () => { const q = S.q, R = S.R; return R.co ? { r:q.r, h:R.h.v } : { w:R.w, d:R.d, h:R.h.v }; };
  const ringPts = (B, z) => B.r != null ? rimPts(B.r, z, 24) : [[-B.w / 2, -B.d / 2, z], [B.w / 2, -B.d / 2, z], [B.w / 2, B.d / 2, z], [-B.w / 2, B.d / 2, z]];
  /* what is at the middle of a solid's base, along its own height */
  /* ---------------- containers, and what is in them ----------------
     B: { r, h } or { w, d, h }. can: the same all the way up. tip: on its point. up: standing on its base */
  const glassO = o => Object.assign({ ci:6, gl:1, kk:.2 }, o || {});
  function canG(sp, key, B, F, O, o){
    if(B.r != null){ sp.push(rvS(key, [[B.r, 0], [B.r, B.h]], F, O, glassO(Object.assign({ rm:[0, 1] }, o)))); const p = F.P(add3(O, [0, 0, B.h])); sp.push({ t:"eq", k:key + "e", r:B.r, q:wldQ(), x:p[0], y:p[1], s:F.s, all:true, o:1, z:0, dz:o && o.dz != null ? o.dz + .1 : null }); }
    else sp.push(poS(key, frusV(B.w, B.d, 0, B.w, B.d, B.h), F, O, frusF().map((f, i) => i === 5 ? Object.assign(f, { no:true }) : f), glassO(Object.assign({ rim:[4, 5, 6, 7] }, o))));
  }
  /* a cone or a pyramid, glass, with its base at O; dn: upside down */
  function tipG(sp, key, B, F, O, o){
    o = o || {}; const q = o.dn ? qMul(wldQ(), QX(180)) : wldQ(); delete o.dn; const dn = q !== null && o.dn1; delete o.dn1;
    if(B.r != null){ sp.push(rvS(key, [[B.r, 0], [0, B.h]], F, O, glassO(Object.assign({ rm:[0], q }, o)))); const p = F.P(O); if(dn) sp.push({ t:"eq", k:key + "e", r:B.r, q:wldQ(), x:p[0], y:p[1], s:F.s, all:true, o:1, z:0 }); }
    else sp.push(poS(key, frusV(B.w, B.d, 0, 0, 0, B.h), F, O, frusF().map((f, i) => i === 5 || dn && i === 4 ? Object.assign(f, { no:true }) : f), glassO(Object.assign({ q, rim:dn ? [0, 1, 2, 3] : null }, o))));
  }
  /* water, or any filling: the part of a solid between two levels a and b (0 to 1 of its height). kind: can, tip, up */
  function fillS(sp, key, kind, B, F, O, a, b, o){
    if(b - a < 1e-4) return; o = Object.assign({ ci:1 }, o || {}); const w = z => kind === "can" ? 1 : kind === "tip" ? z : 1 - z, kk = o.kk == null ? .5 : o.kk, top = o.top !== false, ink = o.ink || FC[o.ci].d; delete o.top;
    if(B.r != null){ sp.push(rvS(key, [[B.r * w(a), B.h * a], [B.r * w(b), B.h * b]], F, O, Object.assign({ rm:w(a) > .01 ? [0] : [], ink }, o))); if(top && w(b) > .004) sp.push(faS(key + "t", cirP(B.r * w(b)), add3(O, [0, 0, B.h * b]), [1, 0, 0], [0, 1, 0], F, { ci:o.ci, kk:kk * .5, sw:1.7, ink, dz:o.dz != null ? o.dz + .05 : null })); }
    else sp.push(poS(key, frusV(B.w * w(a), B.d * w(a), B.h * a, B.w * w(b), B.d * w(b), B.h * b), F, O, frusF({ top:{ kk:kk * .5 } }), Object.assign({ sw:1.7, ink }, o)));
  }
  /* a ball of glass, and a ball filled to a level */
  function ballG(sp, key, r, F, O, o){ const p = F.P(O); sp.push(Object.assign(pgS(key, cirP(r * F.s, 60).map(c => [p[0] + c[0], p[1] - c[1]]), { fill:"rgba(100,116,139,.08)", c:COL.ink, sw:2.1 }), o || {})); sp.push(Object.assign({ t:"eq", k:key + "e", r, q:wldQ(), x:p[0], y:p[1], s:F.s, o:1, z:0 }, o || {})); }
  function ballW(sp, key, r, F, O, p, o){
    if(p < 1e-4) return; o = Object.assign({ ci:1 }, o || {}); const m = p > .9999 ? 1 : capLvl(p), b = 2 * m - 1, rr = r * Math.sqrt(Math.max(0, 1 - b * b)), K = 18, pf = []; for(let i = 0; i <= K; i++){ const t = lerp(-PI / 2, Math.asin(clamp(b, -1, 1)), i / K); pf.push([r * Math.cos(t), r * Math.sin(t)]); }
    sp.push(rvS(key, pf, F, O, Object.assign({ rm:[], kk:.5, ink:FC[o.ci].d }, o))); if(rr > r * .02) sp.push(faS(key + "t", cirP(rr), add3(O, [0, 0, r * b]), [1, 0, 0], [0, 1, 0], F, { ci:o.ci, kk:.26, sw:1.7, ink:FC[o.ci].d }));
  }
  /* a height marked beside a solid, from z0 to z1 on its middle line; sd −1 left, 1 right */
  function hDim(sp, key, F, z0, z1, x, h, c, o){ const a = F.P([0, 0, z0]), b = F.P([0, 0, z1]), w = txW(h, G.u * .98, "mt") / 2 + G.u * .5; if(x < F.x0) x = Math.min(x, F.x0 - w); else if(x > F.x1) x = Math.max(x, F.x1 + w); sp.push(Object.assign({ t:"dim", k:key, x1:x, y1:a[1], x2:x, y2:b[1], nx:1, ny:0, h, fs:G.u * .98, c:c || LC.h, o:1, z:3 }, o || {})); }
  /* a width marked under a solid */
  function wDim(sp, key, x0, x1, y, h, c){ sp.push({ t:"dim", k:key, x1:x0, y1:y, x2:x1, y2:y, nx:0, ny:1, h, fs:G.u * .98, c:c || COL.ink, o:1, z:3 }); }
  const volT = (e, key) => HIDE(key || "", typeof e === "number" ? vs(e) : S.set.ans === "dec" && Math.abs(e.b) > 1e-9 ? fx(exVal(e), DP()) : exTxt(e)) + " " + U3();
  /* the answer on the board: exact, or rounded */
  const volV = () => S.R.V ? volT(S.R.V, "v:tot") : HIDE("v:tot", fx(S.R.val, DP())) + " " + U3();
  /* the round base's radius or diameter, or the two sides of a rectangle, under or on the base */
  function baseDim(sp, F, B, v, o){
    o = o || {}; const q = S.q, u = G.u;
    if(B.r != null){ const D = q.giv === "d" && !v.rad, X = t => F.P(add3(o.O || [0, 0, 0], mul3(HXN(), t))), y = (o.y == null ? F.y1 : o.y) + u * 1.1; wDim(sp, "Lr", X(D ? -B.r : 0)[0], X(B.r)[0], y, D ? wU(2 * B.r) : wU(HIDE("v:r", B.r)), q.giv === "d" && !D ? COL.unk : COL.ink); sp.push({ t:"dot", k:"Lrc", x:X(0)[0], y:X(0)[1], r:u * .15, c:COL.line, o:D ? 0 : 1, z:3 }); }
    else baseLab(sp, F, { w:B.w, d:B.d, h:0 }, v);
  }

  /* ---------------- the pictures ---------------- */
  const SC = {
    home(sp, box, v, k){
      const q = S.q, R = S.R; if(q.tab === 1){ SC.pair(sp, box, v, k); return; } if(q.tab === 3){ ballHome(sp, box, v, k); return; } if(q.tab === 5 && R.C.melt){ meltHome(sp, box, v, k); return; } if(q.tab > 3){ comp(sp, box, v, k, 0); return; }
      const P = dimOf(), F = fitWorld(ptsOf(P), box); G.lv = { F, P };
      if(v.hi === "base"){ solidSp(sp, F, P); const b = sp.find(z => z.k === (R.co ? "fb" : "fbase")); Object.assign(b, { fo:1, lit:"hi", sw:2.1, so:1, dash:null, ink:COL.ink }); const lx = F.P([0, 0, 0]); tx(sp, "Ab", [lx[0], lx[1] + G.u * .35], HIDE("v:A", exTxt(R.A)) + " " + U2(), { c:FC[0].d, fs:G.u * 1.05, pri:5 }); baseLab(sp, F, P, v, { no:R.co }); return; }
      solidSp(sp, F, P); if(v.tri) triSp(sp, F, triAt(P, "x", false)); const H = linesSp(sp, F, P, v, k); baseLab(sp, F, P, v);
      valLab(sp, H, v, { F, P, h:v.ln.h ? q.sl === "l" ? v.solved ? HIDE("v:l", wA(R.h)) : null : wA(R.h) : null, l:v.ln.l ? wA(R.l) : null });
    },
    /* the triangle lifted out and laid flat beside the solid */
    lift(sp, box, v, k){
      const q = S.q, R = S.R, two = twoAt(k, .52, { l:2.6, r:1.4 }, { l:3.4, r:3.6, b:2.4 }), ctx = q.tab > 3, T = R.T;
      let F, P; if(ctx){ F = comp(sp, two[0], Object.assign({}, v, { ln:{}, small:true }), k, 0); P = F.pyr; } else { P = dimOf(); F = fitWorld(ptsOf(P), two[0]); solidSp(sp, F, P); }
      const z0 = ctx ? F.z || 0 : 0, V2 = Object.assign({}, v, { ln:{ h:1, l:1 }, tri:true, pl:"x" }), t = triAt(P, "x", false), F1 = z0 ? Object.assign({}, F, { P:p => F.P([p[0], p[1], p[2] + z0]) }) : F;
      linesSp(sp, F1, P, V2, k); if(!ctx) baseLab(sp, F1, P, v);
      sp.push(faS("ghost", t.pts, t.O, t.X, t.Y, F1, { fill:"rgba(219,39,119,.12)", ink:COL.unk, sw:1.6, dash:"5 5", z:1 }));
      const f2 = fitTo(t.pts, two[1], F.s * 1.9), val = (L, id) => T.un === id ? v.solved ? HIDE("v:l", wA(L)) : "?" : id === "B" ? wU(HIDE("v:half", L.v)) : wA(L);
      sp.push(flat("tri", t.pts, f2, { fill:"rgba(219,39,119,.14)", ink:COL.unk, sw:2, z:1 })); const [O, X, Y] = t.pts.map(f2.P); ra2(sp, "ra2", O, sub2(X, O), sub2(Y, O), G.u * .8);
      sp.push(lnS("sA", O, Y, LC.h, { sw:4, z:2 }), lnS("sB", O, X, COL.ink, { sw:4, z:2 }), lnS("sC", Y, X, LC.l, { sw:4, z:2 }));
      const g = sp.find(z => z.k === "ghost"), r3 = sp.find(z => z.k === "tri"); r3.from = { x:g.x, y:g.y, s:g.s, q:g.q };
      const e = norm(sub2(X, Y)), nn = [e[1], -e[0]], N = nn[0] < 0 ? mul2(nn, -1) : nn, col = (id, c) => T.un === id ? v.solved ? COL.ans : COL.unk : c;
      both1(sp, "vA", O, Y, [-1, 0], val(T.A, "A"), { c:col("A", LC.h), fs:G.u * 1.2, off:G.u * .5 }); both1(sp, "vB", O, X, [0, 1], val(T.B, "B"), { c:col("B", COL.ink), fs:G.u * 1.2, off:G.u * .45 }); both1(sp, "vC", Y, X, N, val(T.C, "C"), { c:col("C", LC.l), fs:G.u * 1.2, off:G.u * .5 });
    },

    /* ---------------- tab 1 ---------------- */
    /* the solid and its box, side by side. hi: which one is full */
    pair(sp, box, v, k){
      const q = S.q, R = S.R, B = dimOf(), u = G.u, wd = B.r != null ? 2 * B.r : Math.hypot(B.w, B.d) * .92, D = wd * .62 + B.h * .06, X = HXN(), O1 = mul3(X, -D), O2 = mul3(X, D), at = (O, P) => P.map(p => add3(p, O)), F = fitWorld(at(O1, ringPts(B, 0).concat([[0, 0, B.h]])).concat(at(O2, ringPts(B, 0)), at(O2, ringPts(B, B.h))), box);
      canG(sp, "can", B, F, O2, { dz:20 }); if(v.hi === "can" || v.full) fillS(sp, "wat", "can", B, F, O2, 0, 1, { dz:10, kk:.42 });
      if(v.hi === "tip" || v.full) fillS(sp, "wtip", "up", B, F, O1, 0, 1, { kk:.55, top:false }); tipG(sp, "tip", B, F, O1);
      const a = F.P(add3(O2, [0, 0, 0])), x = F.x1 + Math.max(u * 1.3, txW(wA(R.h), u * .98, "mt") / 2 + u * .5); sp.push({ t:"dim", k:"Lh", x1:x, y1:a[1], x2:x, y2:F.P(add3(O2, [0, 0, B.h]))[1], nx:1, ny:0, h:wA(R.h), fs:u * .98, c:LC.h, o:1, z:3 });
      if(B.r != null){ const D2 = q.giv === "d" && !v.rad, c = t => F.P(add3(O2, mul3(X, t))); wDim(sp, "Lr", c(D2 ? -B.r : 0)[0], c(B.r)[0], F.y1 + u * 1.1, D2 ? wU(2 * B.r) : wU(HIDE("v:r", B.r)), q.giv === "d" && !D2 ? COL.unk : COL.ink); const c1 = F.P(O2); sp.push({ t:"dot", k:"Lrc", x:c1[0], y:c1[1], r:u * .15, c:COL.line, o:D2 ? 0 : 1, z:3 }); }
      else { const F2 = Object.assign({}, F, { P:p => F.P(add3(p, O2)) }); baseLab(sp, F2, { w:B.w, d:B.d, h:0 }, v); }
      if(v.known && v.known.length){ const m2 = F.P(add3(O2, [0, 0, B.h * .5])), m1 = F.P(add3(O1, [0, 0, B.h * .3])); if(v.known.includes("can")) tx(sp, "Vc", [m2[0], m2[1] + u * .3], volT(R.P, "v:P"), { c:FC[1].d, fs:u * 1.12, pri:5 }); if(v.known.includes("tip")) tx(sp, "Vt", [m1[0], m1[1] + u * .3], volV(), { c:FC[1].d, fs:u * 1.08, pri:5 }); }
    },
    /* the solid on its point above its can: the water runs out through the point. T: how many have gone in */
    pour(sp, box, v, k){
      const B = dimOf(), T = 3 * (ST[k] && ST[k].id === "pour" ? foldAt(k) : v.T || 0), n = Math.min(2, Math.floor(T)), f = T - n, run = .86, end = T >= 2.9999, d = end ? 1 : Math.min(1, f / run), up = !end && f > run && n < 2 ? (f - run) / (1 - run) : 0, inC = end ? 0 : d < 1 ? 1 - d : up, got = end ? 3 : n + d;
      pourPic(sp, box, B, inC, got, k, d > 0 && d < 1);
    },
    cube(sp, box, v, k){
      const t = ST[k].id === "cube" ? foldAt(k) : 1, u = G.u, e1 = ease(seg(t, 0, .4)), e2 = ease(seg(t, .45, 1)), X = HXN(), row = { front:-1.42, top:0, right:1.42 }, L = TRIO.map((p, i) => {
        const q0 = frameQ(p.X, p.Y), O0 = add3(p.O, p.out, e1 * .55), O1 = add3([0, 0, 0], X, row[p.id]); O1[2] = 0; const O = lerp3(O0, O1, e2), qq = slerp(q0, QZ(90), e2); return { p, O, qq, i }; });
      const M = L.map(z => qMat(z.qq)), pts = L.flatMap((z, i) => YANG.map(c => add3(mV(M[i], ...c), z.O))), F = fitWorld(pts, box, box.h / 1.5);
      const face = [[3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]].map((i, n) => ({ i, g:n, kk:n ? .36 : .62 }));
      L.forEach((z, i) => sp.push(poS("y" + z.p.id, YANG, F, z.O, face, { q:qMul(wldQ(), z.qq), ci:z.p.ci, dz:i })));
      if(t > .985) ["front", "top", "right"].forEach((id, i) => { const p = F.P(add3(mul3(X, row[id]), [0, 0, 0])); tx(sp, "third" + i, [p[0], F.y1 + u * 1.5], "⅓ of the cube", { cls:"ui", fs:u * .95, c:COL.muted }); });
    },
    /* the pyramid in thin layers, from leaning (t = 0) to upright (t = 1), inside its cube */
    slide(sp, box, v, k){
      const t = ST[k].id === "slide" ? ease(foldAt(k)) : 1, N = 18, V = [], Fc = [], F = fitWorld(frusV(1, 1, 0, 1, 1, 1), box), u = G.u;
      for(let i = 0; i < N; i++){ const z0 = i / N, w = 1 - (i + .5) / N, m = (i + .5) / N, c = [-.5 * m * (1 - t), -.5 * m * (1 - t)]; Fc.push(...frusF({ kk:i % 2 ? .4 : .54, sw:1.3, top:{ kk:.3 } }, V.length)); V.push(...frusV(w, w, z0, w, w, z0 + 1 / N, c, c)); }
      canG(sp, "cubeg", { w:1, d:1, h:1 }, F, [0, 0, 0]); sp.push(poS("layers", V, F, [0, 0, 0], Fc, { ci:4 }));
      const a = F.P([-.5 * (1 - t), -.5 * (1 - t), 1]); sp.push({ t:"dot", k:"tipd", x:a[0], y:a[1], r:u * .3, c:COL.unk, o:1, z:3 });
    },
    /* a pyramid and a cone with the same base area and the same height, cut at the same level */
    level(sp, box, v, k){
      const z = k === S.step ? liveInit().z : .5, h = 1.35, r = 1 / Math.sqrt(PI), D = .82, X = HXN(), O1 = mul3(X, -D), O2 = mul3(X, D), u = G.u, sq = { w:1, d:1, h }, co = { r, h }, F = fitWorld(ringPts(sq, 0).concat([[0, 0, h]]).map(p => add3(p, O1)).concat(rimPts(r, 0).concat([[0, 0, h]]).map(p => add3(p, O2))), box), th = .035;
      [[sq, O1, "p", 4], [co, O2, "c", 3]].forEach(([B, O, id, ci]) => { fillS(sp, "lo" + id, "up", B, F, O, 0, z, { ci, kk:.3, top:false }); fillS(sp, "sl" + id, "up", B, F, O, z, Math.min(1, z + th), { ci:0, kk:.8 }); fillS(sp, "hi" + id, "up", B, F, O, Math.min(.999, z + th), 1, { ci, kk:.3, top:false }); });
      const p1 = F.P(add3(O1, [0, 0, h * z])), p2 = F.P(add3(O2, [0, 0, h * z])), x = (p1[0] + p2[0]) / 2; sp.push(lnS("lvl", [F.x0 - u * .3, p1[1]], [F.x1 + u * .3, p2[1]], COL.soft, { sw:1.4, dash:"6 6", z:0 })); sp.push({ t:"hdl", k:"hz", x, y:p1[1], r:u * .5, c:FC[0].d, o:1, z:4 }); G.lv = { F, h };
      [[O1, "Tp", "pyramid"], [O2, "Tc", "cone"]].forEach(([O, key, h2]) => { const p = F.P(O); tx(sp, key, [p[0], F.y1 + u * 1.3], h2, { cls:"ui", fs:u * .95, c:COL.muted }); });
    },

    /* ---------------- tab 2 ---------------- */
    /* the solid in the box that just holds it. hi: the box, or the solid */
    wrap(sp, box, v, k){
      const R = S.R, B = dimOf(), u = G.u, F = fitWorld(ringPts(B, 0).concat(ringPts(B, B.h)), box), O = [0, 0, 0]; if(v.hi === "box") fillS(sp, "wat", "can", B, F, O, 0, 1, { kk:.2 }); else fillS(sp, "wtip", "up", B, F, O, 0, 1, { kk:.55, top:false }); if(v.hi === "box") tipG(sp, "tip", B, F, O); canG(sp, "can", B, F, O);
      hDim(sp, "Lh", F, 0, B.h, F.x0 - u * 1.2, wA(R.h)); if(v.letters){ return; } if(!v.nob) baseDim(sp, F, B, v); const c = F.P([0, 0, B.h * (v.hi === "box" ? .5 : .28)]);
      if(v.hi === "box") tx(sp, "Vb", [F.x1 + u * .9, F.P([0, 0, B.h * .55])[1]], R.P ? volT(R.P, "v:P") : HIDE("v:P", fx(R.pv, DP())) + " " + U3(), { a:"start", c:FC[1].d, fs:u * 1.1, pri:5 }); else tx(sp, "Vt", [c[0], c[1] + u * .3], volV(), { c:FC[1].d, fs:u * 1.12, pri:5 });
    },
    /* the same water in the box: it only reaches a third of the height */
    slab(sp, box, v, k){
      const R = S.R, B = dimOf(), u = G.u, F = fitWorld(ringPts(B, 0).concat(ringPts(B, B.h)), box), O = [0, 0, 0]; fillS(sp, "wat", "can", B, F, O, 0, 1 / 3, { kk:.5 }); tipG(sp, "tip", B, F, O, { o:.6 }); canG(sp, "can", B, F, O);
      hDim(sp, "Lh", F, 0, B.h, F.x0 - u * 1.2, wA(R.h)); hDim(sp, "Lt", F, 0, B.h / 3, F.x1 + u * 1.2, R.h.ex && dpOf(rx(B.h / 3)) <= 2 ? wU(B.h / 3) : `${fx(B.h / 3, 2)} ${R.u}`, COL.ans); baseDim(sp, F, B, v);
    },
    /* on its point, with water to a part of its height */
    part(sp, box, v, k){
      const B = dimOf(), u = G.u, y = ST[k].id === "part" ? k === S.step ? liveInit().y : .5 : .5, F = fitWorld(ringPts(B, B.h).concat([[0, 0, 0]]), box), O = [0, 0, 0]; fillS(sp, "wtip", "tip", B, F, O, 0, y); tipG(sp, "tip", B, F, [0, 0, B.h], { dn:true, dn1:true });
      hDim(sp, "Lh", F, 0, B.h, F.x0 - u * 1.2, wA(S.R.h)); if(y > .04) hDim(sp, "Ld", F, 0, B.h * y, F.x1 + u * 1.2, Math.abs(y - .5) < .001 ? "half" : `${Math.round(y * 100)}%`, FC[1].d, {}); G.lv = { F, h:B.h }; const p = F.P([0, 0, B.h * y]); if(ST[k].id === "part") sp.push({ t:"hdl", k:"hz", x:F.x1 + u * 2.6 > G.W - u * 3 ? p[0] : F.x1 + u * 1.2, y:p[1], r:u * .5, c:FC[1].d, o:1, z:4 });
    },

    /* ---------------- tab 3 ---------------- */
    /* the ball in thin pyramids. t: how far they have moved out; e: from there to standing in rows */
    cut(sp, box, v, k){ spikes(sp, box, v, k, ease(foldAt(k)), 0); },
    spread(sp, box, v, k){ spikes(sp, box, v, k, 1, ST[k].id === "spread" ? foldAt(k) : 1); },
    /* the ball, and then a cone, run into the can */
    canp(sp, box, v, k){
      const r = S.q.r, t = ST[k].id === "canp" ? foldAt(k) : 0, u = G.u, g = r * .22, B = { r, h:2 * r }, a = seg(t, .02, .5), sw = ease(seg(t, .52, .62)), b = seg(t, .64, .97), F = fitWorld(rimPts(r, 0).concat(rimPts(r, 2 * r), rimPts(r, 4 * r + g)), box), off = clamp(box.w / 2 - r * F.s, 0, F.s * r * 3), got = a * 2 / 3 + b / 3, zc = 3 * r + g;
      if(got > 0){ fillS(sp, "w0", "can", B, F, [0, 0, 0], 0, Math.min(got, 2 / 3), { kk:.5 }); if(b > 0) fillS(sp, "w1", "can", B, F, [0, 0, 0], 2 / 3, got, { ci:4, kk:.55 }); }
      if(a > 0 && a < 1 || b > 0 && b < 1){ const p = F.P([0, 0, 2 * r + g]), z = F.P([0, 0, 2 * r * got]); sp.push(lnS("jet", p, z, FC[a < 1 ? 1 : 4].d, { sw:u * .3, o:.75, z:0 })); }
      canG(sp, "can", B, F, [0, 0, 0]); const F1 = Object.assign({}, F, { P:p => { const z = F.P(p); return [z[0] - off * sw, z[1]]; } }), F2 = Object.assign({}, F, { P:p => { const z = F.P(p); return [z[0] + off * (1 - sw), z[1]]; } });
      const L1 = []; ballW(L1, "wball", r, F1, [0, 0, zc], 1 - a); ballG(L1, "ballg", r, F1, [0, 0, zc]); if(sw < .999) sp.push(...L1.map(z => Object.assign(z, { o:(z.o == null ? 1 : z.o) * (1 - sw) })));
      if(sw > .001 || t < .02 && false){ const L2 = []; fillS(L2, "wtip", "tip", B, F2, [0, 0, 2 * r + g], 0, tipLvl(1 - b), { ci:4 }); tipG(L2, "tip", B, F2, [0, 0, 4 * r + g], { dn:true, dn1:true }); sp.push(...L2.map(z => Object.assign(z, { o:(z.o == null ? 1 : z.o) * sw }))); }
      const say = (key, z, h, fr, c) => { const p = F.P(add3(mul3(HXN(), -r), [0, 0, z])), m = F.P([0, 0, z]), fit = p[0] - u * .7 - txW(h, u, "ui") > 4; tx(sp, key, fit ? [p[0] - u * .7, p[1] + u * .3] : [m[0], m[1] + u * .4], fit ? h : fr, { a:fit ? "end" : "middle", cls:"ui", fs:fit ? u : u * 1.4, c }); };
      if(got > .6) say("n0", 2 * r / 3, "sphere: ⅔ of the can", "⅔", FC[1].d); if(b > .9) say("n1", 2 * r * .8, "cone: ⅓ of the can", "⅓", FC[4].d);
      hDim(sp, "Lh", F, 0, 2 * r, F.x1 + u * 1.2, wU(2 * r), COL.ink); baseDim(sp, F, B, Object.assign({}, v, { rad:true }));
    },
    half(sp, box, v, k){
      const q = S.q, R = S.R, r = q.r, u = G.u, F = fitWorld(boxOfBall(r, 0, 1), box); ballSp(sp, F, r, 0, 1, { lit:"hi" }); radSp(sp, "Lr", F.P([0, 0, 0]), F.P(mul3(HXN(), r)), wU(r), COL.ink); const p = F.P([0, 0, r * .55]); tx(sp, "Vt", [p[0], p[1] + u * .3], volT(R.V, "v:H"), { c:FC[1].d, fs:u * 1.2, pri:5 });
    },

    /* ---------------- tabs 4 and 5 ---------------- */
    apart(sp, box, v, k){ comp(sp, box, v, k, ST[k].auto ? ease(foldAt(k)) : 1); },
    /* one can that holds the same as all of the pieces */
    onecan(sp, box, v, k){
      const q = S.q, R = S.R, u = G.u, two = twoAt(k, .46, { l:3, r:1, b:2.6 }, { l:1.6, r:6.4, b:2.6 }), tk = R.C.tk, H = R.eq.reduce((a, b) => a + Math.max(0, b), 0), tot = R.eq.reduce((a, b) => a + b, 0), B = q.b ? { w:q.b, d:q.b, h:H } : { r:q.r, h:H }; comp(sp, two[0], Object.assign({}, v, { small:true }), k, 0);
      const F = fitWorld(ringPts(B, 0).concat(ringPts(B, B.h)), two[1]), pcs = R.C.pc(q), ci = id => (pcs.find(p => p.id === id) || { ci:1 }).ci; let z = 0;
      if(tk){ fillS(sp, "e0", "can", B, F, [0, 0, 0], 0, tot / H, { ci:1, kk:.45 }); } else R.eq.forEach((h, i) => { fillS(sp, "e" + i, "can", B, F, [0, 0, 0], z / H, (z + h) / H, { ci:ci(R.pt[i].id), kk:.45 }); hDim(sp, "Le" + i, F, z, z + h, F.x1 + u * 1.2, HIDE("v:e" + i, about(h, 2)) + " " + R.u, FC[ci(R.pt[i].id)].d); z += h; });
      canG(sp, "canq", B, F, [0, 0, 0]); if(tk){ hDim(sp, "Le0", F, 0, tot, F.x1 + u * 1.2, HIDE("v:e0", about(tot, 2)) + " " + R.u, FC[1].d); hDim(sp, "LH", F, 0, H, F.x0 - u * 1.1, wU(H), COL.ink); }
    },
    /* shares: trucks, cups, candles. The last one may be part full */
    bins(sp, box, v, k){
      const R = S.R, u = G.u, n = R.n, N = Math.ceil(n - 1e-9), kind = R.C.bin, ar = kind === "truck" ? 1.7 : kind === "cup" ? .9 : 1, sz = c => { const r = Math.ceil(N / c); return Math.min(box.w / c / (ar * 1.22), box.h / r / 1.3); }; let best = 1; for(let c = 1; c <= N; c++) if(sz(c) > sz(best)) best = c;
      const h = Math.min(sz(best), u * 5.2), w = h * ar, c = best, r = Math.ceil(N / c), x0 = box.x + (box.w - c * w * 1.22) / 2, y0 = box.y + (box.h - r * h * 1.3) / 2, down = R.C.aft !== "up";
      for(let i = 0; i < N; i++){ const x = x0 + (i % c) * w * 1.22 + w * .11, y = y0 + Math.floor(i / c) * h * 1.3 + h * .12, p = i < Math.floor(n + 1e-9) ? 1 : n - Math.floor(n), last = p < 1, col = last && down ? 6 : 1, S1 = (a, b) => { const L = z => kind === "cup" ? lerp(.14, 0, z) : kind === "cone" ? lerp(.5, 0, z) : kind === "pyr" ? lerp(0, .5, z) : 0; return [[x + w * L(a), y + h * (1 - a)], [x + w * (1 - L(a)), y + h * (1 - a)], [x + w * (1 - L(b)), y + h * (1 - b)], [x + w * L(b), y + h * (1 - b)]]; }, lv = kind === "cone" ? Math.sqrt(p) : kind === "pyr" ? 1 - Math.sqrt(1 - p) : p;
        sp.push(pgS("bf" + i, S1(0, Math.max(.02, lv)), { fill:last && down ? "url(#hatch)" : mixW(FC[col].c, .5, 1), c:"none", sw:0 }), pgS("bo" + i, S1(0, 1), { c:last && down ? COL.soft : COL.ink, sw:last && down ? 1.6 : 2, dash:last && down ? "5 4" : null })); if(kind === "truck") [.24, .76].forEach((a, j) => sp.push({ t:"dot", k:"bw" + i + j, x:x + w * a, y:y + h * 1.03, r:h * .1, c:COL.line, o:1, z:1 })); if(h > u * 1.7 && kind !== "pyr" || h > u * 3) tx(sp, "bn" + i, [x + w / 2, y + h * (kind === "cone" ? .42 : .62)], last && down ? "" : String(i + 1), { fs:Math.min(u, h * .36), cls:"ui", c:last ? COL.muted : FC[1].d }); }
    },
    /* the metal runs out of the big solid and fills the moulds */
    melt(sp, box, v, k){ meltPic(sp, box, v, k, ST[k].id === "melt" ? foldAt(k) : v.T || 0); },
    live(sp, box, v, k){ const t = S.q.tab; if(t <= 2) livePyr(sp, box, v, k); else if(t === 3) liveBall(sp, box, v, k); else liveComp(sp, box, v, k); }
  };

  /* ---------------- tab 1: the pouring picture ---------------- */
  function pourPic(sp, box, B, inC, got, k, jet){
    const u = G.u, h = B.h, g = h * .1 + (B.r || Math.max(B.w, B.d) / 2) * .16, F = fitWorld(ringPts(B, 0).concat(ringPts(B, h), ringPts(B, 2 * h + g)), box), O = [0, 0, 0], A = [0, 0, h + g];
    for(let i = 0; i < 3; i++){ const a = clamp(got - i, 0, 1); if(a > 0) fillS(sp, "w" + i, "can", B, F, O, i / 3, (i + a) / 3, { kk:[.4, .58, .76][i], dz:i }); }
    if(jet){ const p = F.P(A), z = F.P([0, 0, h * got / 3]); sp.push(lnS("jet", p, z, FC[1].d, { sw:u * .3, o:.75, z:0, dz:null })); }
    canG(sp, "can", B, F, O, { dz:20 }); fillS(sp, "wtip", "tip", B, F, A, 0, tipLvl(inC), { dz:30 }); tipG(sp, "tip", B, F, [0, 0, 2 * h + g], { dn:true, dn1:true, dz:40 });
    for(let i = 0; i < 3; i++) if(got > i + .5){ const p = F.P([0, B.r != null ? 0 : -B.d / 2, h * (i + .5) / 3]); tx(sp, "n" + i, [p[0], p[1] + u * .35], String(i + 1), { cls:"ui", fs:Math.min(u * 1.2, h * F.s / 3 * .7), c:FC[1].d }); }
  }

  /* ---------------- tab 3 ---------------- */
  function ballHome(sp, box, v, k){
    const q = S.q, r = q.r, he = q.k === "he" && !v.whole, F = fitWorld(boxOfBall(r, he ? 0 : -1, 1), box); ballSp(sp, F, r, he ? 0 : -1, 1);
    const D = q.giv === "d" && !v.rad, X = t => F.P(mul3(HXN(), t)); if(D) radSp(sp, "Lr", X(-r), X(r), wU(2 * r), COL.ink, { dia:true }); else radSp(sp, "Lr", X(0), X(r), wU(HIDE("v:r", r)), q.giv === "d" ? COL.unk : COL.ink);
    if(v.known && v.known.includes("ball")){ const p = F.P([0, 0, r * .45]); tx(sp, "Vt", [p[0], p[1] + G.u * .3], volT(S.R.W, "v:W"), { c:FC[1].d, fs:G.u * 1.2, pri:5 }); }
  }
  const HOT = NS * 5 + 7;                              /* the piece that is pulled out further, on our right */
  function spikes(sp, box, v, k, out, t){
    cam(lerp(S.cz, -24, ease(t)), lerp(S.ce, 40, ease(t))); const r = S.q.r, u = G.u, V = [], Fc = [], gap = .42 * out, M = SPK.length; let hot = null; const Wh = 2 * PI, sp1 = 1.14;
    SPK.forEach((p, n) => {
      const late = (p.i + p.j / NS) / NBD, m = ease(clamp(t * 1.5 - .5 * late, 0, 1)), far = n === HOT ? 1.15 * seg(out, .35, 1) * (1 - seg(t, 0, .4)) : 0, A0 = mul3(p.a, gap + far), A1 = [p.at[0] * sp1, p.at[1] * sp1, 1], A = lerp3(A0, A1, m), q1 = frameQ([1, 0, 0], [0, -1, 0]), R = qMat(slerp(p.q, q1, m)), b = V.length;
      V.push(mul3(A, r)); p.loc.forEach((c, i) => { const z = lerp3(c, p.flat[i], m), w = mV(R, ...z); V.push(mul3(add3(A, w), r)); });
      const N = p.loc.length, hotc = n === HOT, ci = hotc ? 0 : 1, kk = hotc ? .7 : (p.i + p.j) % 2 ? .4 : .58; Fc.push({ i:p.loc.map((c, i) => b + 1 + i), g:n, ci, kk, sw:.9 });
      if(out > .002) for(let s = 0; s < 4; s++){ const i = [b]; for(let e = NE; e >= 0; e--) i.push(b + 1 + (s * NE + e) % N); Fc.push({ i, g:n, ci, kk:kk * .62, sw:.7 }); }
      if(hotc) hot = { A:mul3(A, r), Z:mul3(add3(A, mV(R, 0, 0, 1)), r) };
    });
    const fc = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * Wh / 2 * sp1 * r, y * sp1 * r]), fk = ease(seg(t, .2, .6)), F = fitWorld(out < .001 ? boxOfBall(r) : fk > 0 ? V.concat(fc.map(p => [p[0] * fk, p[1] * fk, 0])) : V, box, box.h / (1.9 * r)); if(out < .3 && t < .001) { const p = F.P([0, 0, 0]); sp.push(pgS("core", cirP(r * .97 * F.s, 48).map(c => [p[0] + c[0], p[1] - c[1]]), { fill:mixW(FC[1].c, .3, .9), sw:0, z:0, dz:-9, o:1 - seg(out, 0, .3) })); }
    if(t > .6){ sp.push(faS("field", fc, [0, 0, 0], [1, 0, 0], [0, 1, 0], F, { ci:0, kk:.55, dz:-5, o:seg(t, .6, .95), sw:1.6, ink:FC[0].d })); }
    sp.push(poS("spk", V, F, [0, 0, 0], Fc, { byZ:true, ink:COL.line }));
    if(out > .97 && t < .001 && hot){ const a = F.P(hot.A), b = F.P(hot.Z); sp.push(lnS("Lhot", a, b, COL.unk, { sw:3, z:2 })); both1(sp, "Vhot", a, b, [0, 1], `height ${wU(r)}`, { cls:"ui", c:COL.unk, fs:u * .95, off:u * 1.5, t:.72, noAlt:true, pri:6 }); }
    if(t > .985){ const a = F.P([-Wh / 2 * r * sp1, -r * sp1, 0]), b = F.P([Wh / 2 * r * sp1, -r * sp1, 0]), c = F.P([Wh / 2 * r * sp1, -r * sp1 + r * .2, r]); tx(sp, "Sb", [(F.x0 + F.x1) / 2, F.y1 + u * 1.45], `all of the bases together: ${HIDE("v:S", exTxt(S.R.S))} ${U2()}`, { cls:"ui", c:FC[0].d, fs:u * 1.02, pri:5 }); const x = F.x1 + u * .9, e = [Wh / 2 * r * sp1, r * sp1]; sp.push({ t:"dim", k:"Lh", x1:x, y1:F.P([...e, 0])[1], x2:x, y2:F.P([...e, r])[1], nx:1, ny:0, h:wU(r), fs:u * .98, c:LC.h, o:1, z:3 }); }
    cam(S.cz, S.ce);
  }

  /* ---------------- tabs 4 and 5: a solid made of pieces, pulled apart by t ---------------- */
  const pcPts = p => p.t === "ball" ? boxOfBall(S.q.r, p.a, p.b).map(a => a) : p.t === "cone" ? (p.dn ? rimPts(S.q.r, p.h).concat([[0, 0, 0]]) : rimPts(S.q.r, 0).concat([[0, 0, p.h]])) : p.t === "cyl" ? rimPts(S.q.r, 0).concat(rimPts(S.q.r, p.h)) : (() => { const b = S.q.b, z = p.t === "pyr" ? p.dn ? [[0, 0, 0]] : [[0, 0, p.h]] : ringPts({ w:b, d:b }, p.h); return ringPts({ w:b, d:b }, p.dn ? p.h : 0).concat(z); })();
  function pcSp(sp, F, p, z, key, o){
    const q = S.q, r = q.r, b = q.b, u = G.u, B = p.t === "cyl" || p.t === "cone" ? { r, h:p.h } : { w:b, d:b, h:p.h }, O = [0, 0, z], op = Object.assign({ ci:p.ci, dz:o.dz }, o);
    if(o.ghost){ if(p.t === "ball"){ if(p.b - p.a > 1.5) ballG(sp, key + "g", r, F, O, { o:.5 }); else { const c = F.P(O), A = []; for(let i = 0; i <= 30; i++){ const a = PI * i / 30; A.push([c[0] - r * F.s * Math.cos(a), c[1] + r * F.s * Math.sin(a)]); } sp.push(pathS(key + "g", A, COL.ink, { sw:1.8, z:0, dz:o.dz })); } } else tipG(sp, key + "g", B, F, add3(O, [0, 0, p.h]), { dn:true, dn1:true, dz:o.dz }); return; }
    if(p.t === "ball"){ const full = p.b - p.a > 1.5; ballSp(sp, F, r, p.a, p.b, Object.assign({}, op, { key, O })); if(!full && p.a < 0) sp.push(faS(key + "T", cirP(r), O, [1, 0, 0], [0, 1, 0], F, { ci:p.ci, kk:.26, lit:o.lit === "dim" ? "dim" : "", dz:o.dz + .7 })); return; }
    const kk = o.lit === "hi" ? .66 : o.lit === "dim" ? .2 : .46, o2 = Object.assign({}, op, { kk, ink:COL.ink }); delete o2.lit; fillS(sp, key, p.t === "cyl" || p.t === "box" ? "can" : p.dn ? "tip" : "up", B, F, O, 0, 1, Object.assign(o2, { top:p.t === "cyl" || p.t === "box" || !!p.dn }));
  }
  function comp(sp, box, v, k, t, o){
    const q = S.q, R = S.R, C = R.C, L = C.pc(q), n = L.length, tk = !!C.tk, u = G.u, wd = q.b ? q.b * 1.2 : 2 * q.r, tops = L.map(p => p.z + (p.t === "ball" ? p.b > 0 ? q.r : 0 : p.h)), top = Math.max(...tops), bot = Math.min(...L.map(p => p.z + (p.t === "ball" && p.a < 0 ? -q.r : 0))), holes = L.filter(p => p.hole), hb = holes.length ? Math.min(...holes.map(p => p.z - (p.t === "ball" ? q.r : 0))) : 0;
    const gap = t * (tk ? top - hb + wd * .12 : Math.max(wd * .3, top * .14)), lift = i => tk ? L[i].hole ? gap : 0 : n === 3 ? (i - 1) * gap : i * gap, pts = []; L.forEach((p, i) => pcPts(p).forEach(a => pts.push([a[0], a[1], a[2] + p.z + lift(i)]))); const F = fitWorld(pts, box), hi = v.hi; let pyr = null, zP = 0;
    L.forEach((p, i) => { const id = p.id.replace(/\d$/, ""), lit = hi ? hi === id ? "hi" : "dim" : "";
      if(tk && !p.hole){ const B = q.b ? { w:q.b, d:q.b, h:p.h } : { r:q.r, h:p.h }; if(hi === id) fillS(sp, "sh", "can", B, F, [0, 0, p.z], 0, 1, { ci:1, kk:.4, dz:0 }); if(hi !== id || t > 0) canG(sp, p.id, B, F, [0, 0, p.z], { dz:1, ci:1 }); else canG(sp, p.id, B, F, [0, 0, p.z], { dz:90, ci:1 }); return; }
      if(tk && hi === "a") return; if(tk && t > .02) pcSp(sp, F, p, p.z, p.id, { ghost:true, dz:2 }); pcSp(sp, F, p, p.z + lift(i), p.id, { lit:tk ? "hi" : lit, dz:10 + i * 10 });
      if((p.t === "cone" || p.t === "pyr") && !p.dn){ pyr = p.t === "cone" ? { r:q.r, h:p.h } : { w:q.b, d:q.b, h:p.h }; zP = p.z + lift(i); } });
    F.pyr = pyr; F.z = zP; F.bot = bot; G.lv = { F }; if(v.small || v.st === "apart") return F;
    /* values on the pieces that have been worked out */
    if(v.known && v.known.length) R.pt.forEach((a, i) => { if(!v.known.includes(a.id) || hi && hi !== a.id) return; const p = L.find(z => z.id === a.id), zc = p.t === "ball" ? p.z + q.r * (p.a < 0 && p.b > 0 ? 0 : p.b > 0 ? .42 : -.45) : p.z + p.h * (p.t === "cone" || p.t === "pyr" ? p.dn ? .66 : .3 : .5), c = F.P([0, 0, zc]); tx(sp, "V" + a.id, [c[0], c[1] + u * .3], HIDE("v:a" + i, exTxt(a.a)), { c:FC[p.ci].d, fs:u * 1.1, pri:5 }); });
    if(v.done) return F;
    /* its lengths: the heights on the left, the radius or the side of the base underneath */
    const ln = v.ln || {}, F1 = Object.assign({}, F, { P:a => F.P([a[0], a[1], a[2] + zP]) }); if(pyr && ln.l){ const H = linesSp(sp, F1, pyr, { ln, pl:"x" }, k); valLab(sp, H, v, { F:F1, P:pyr, h:null, l:wA(R.l) }); }
    const xl = F.x0 - Math.max(...L.map(p => p.h == null ? 0 : txW(wU(p.h), u * .98, "mt") / 2)) - u * .5; L.forEach((p, i) => { if(p.t === "ball" || p.h == null || q.sl === "l" && !p.dn && (p.t === "cone" || p.t === "pyr") && !v.solved) return; const x = p.hole ? F.x1 + u * 1.2 : xl, hk = !p.dn && (p.t === "cone" || p.t === "pyr") && q.sl === "l"; hDim(sp, "D" + p.id, F, p.z, p.z + p.h, x, hk ? HIDE("v:l", wU(p.h)) : wU(p.h), hk ? COL.ans : p.t === "cone" || p.t === "pyr" ? LC.h : COL.ink); });
    const B = q.r != null ? { r:q.r } : null; if(B && !q.b){ const zr = q.c === "balls" ? 0 : 0; baseDim(sp, F, B, v); const d = sp.find(z => z.k === "Lrc"); if(d) d.o = 0; } else if(q.b){ if(q.c === "tksp"){ if(v.rad || q.giv === "r"){ const c = [0, 0, q.r]; radSp(sp, "Lr", F.P(c), F.P(add3(c, mul3(HXN(), q.r))), wU(HIDE("v:r", q.r)), q.giv === "d" ? COL.unk : COL.ink); } if(q.giv === "d" || v.cubeb) baseLab(sp, F, { w:q.b, d:q.b, h:0 }, v); } else baseLab(sp, F, { w:q.b, d:q.b, h:0 }, v); }
    return F;
  }

  /* ---------------- melt and recast: everything at the same scale ---------------- */
  const oneB = () => { const q = S.q; return S.R.C.melt === "cone" ? { r:q.r2, h:q.h2 } : { r:q.r2, h:2 * q.r2 }; };
  const locF = (s, x, y) => ({ s, P:p => { const a = prj(p); return [x + a[0] * s, y - a[1] * s]; } });
  const extV = B => { const P = B.ball ? boxOfBall(B.r).map(prj) : ringPts(B, 0).concat(B.cone ? [[0, 0, B.h]] : ringPts(B, B.h)).map(prj), y = P.map(p => p[1]), x = P.map(p => p[0]); return { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }; };
  function meltFit(box, N, boxes){
    const q = S.q, R = S.R, one = oneB(), cone = R.C.melt === "cone", E1 = extV(cone ? { r:one.r, h:one.h, cone:true } : { r:one.r, ball:true }), big = R.C.bar ? { r:q.r, h:q.H } : { r:q.r, ball:true }, E0 = extV(big), [A, Bx] = boxes; let best = null;
    const w1 = (E1.x1 - E1.x0) * 1.22, h1 = (E1.y1 - E1.y0) * 1.18; for(let c = 1; c <= N; c++){ const r = Math.ceil(N / c), s = Math.min(A.w / (E0.x1 - E0.x0), A.h / (E0.y1 - E0.y0), Bx.w / (c * w1), Bx.h / (r * h1)); if(!best || s > best.s + 1e-9) best = { s, c, r }; }
    const s = best.s, F0 = locF(s, A.x + A.w / 2 - (E0.x0 + E0.x1) / 2 * s, A.y + A.h / 2 + (E0.y0 + E0.y1) / 2 * s), gx = Bx.x + (Bx.w - best.c * w1 * s) / 2, gy = Bx.y + (Bx.h - best.r * h1 * s) / 2, at = i => locF(s, gx + (i % best.c + .5) * w1 * s - (E1.x0 + E1.x1) / 2 * s, gy + (Math.floor(i / best.c) + .5) * h1 * s + (E1.y0 + E1.y1) / 2 * s);
    return { s, F0, at, E0, E1, cone, one, big };
  }
  function bigSp(sp, M, p, o){ const q = S.q, F = M.F0, bar = S.R.C.bar; if(bar){ fillS(sp, "bigw", "can", { r:q.r, h:q.H }, F, [0, 0, 0], 0, p, Object.assign({ ci:1 }, o)); canG(sp, "bigg", { r:q.r, h:q.H }, F, [0, 0, 0]); } else if(p > .9999){ ballSp(sp, F, q.r, -1, 1, Object.assign({ key:"bigb" }, o)); } else { ballW(sp, "bigw", q.r, F, [0, 0, 0], p, o); ballG(sp, "bigg", q.r, F, [0, 0, 0]); } }
  function smallSp(sp, M, i, p){ const F = M.at(i), O = [0, 0, 0]; if(M.cone){ fillS(sp, "s" + i, "up", M.one, F, O, 0, p > .9999 ? 1 : upLvl(p), { ci:4, kk:.55, top:p < .9999 }); tipG(sp, "g" + i, M.one, F, O, { o:p > .9999 ? 0 : 1 }); } else { ballW(sp, "s" + i, M.one.r, F, O, p, { ci:4 }); ballG(sp, "g" + i, M.one.r, F, O); } }
  function meltHome(sp, box, v, k){
    const q = S.q, R = S.R, u = G.u, W = box.w, bs = G.wide ? [{ x:box.x, y:box.y, w:W * .5, h:box.h }, { x:box.x + W * .62, y:box.y, w:W * .3, h:box.h }] : [{ x:box.x, y:box.y, w:W * .5, h:box.h }, { x:box.x + W * .62, y:box.y, w:W * .36, h:box.h }], M = meltFit(box, 1, bs), hi = v.hi; bigSp(sp, M, 1, { lit:hi ? hi === "a" ? "hi" : "dim" : "" }); smallSp(sp, M, 0, 1);
    const F = M.F0, F1 = M.at(0), y0 = F.P([0, 0, R.C.bar ? 0 : -q.r])[1]; if(v.done) return;
    if(R.C.bar){ const X = t => F.P(mul3(HXN(), t)); wDim(sp, "Lr", X(0)[0], X(q.r)[0], X(0)[1] + q.r * F.s * Math.abs(VW[2][2]) + u * 1.1, wU(q.r)); const x = X(-q.r)[0] - txW(wU(q.H), u * .98, "mt") / 2 - u * .5; hDim(sp, "LH", F, 0, q.H, x, wU(q.H), COL.ink); } else radSp(sp, "Lr", F.P([0, 0, 0]), F.P(mul3(HXN(), q.r)), wU(q.r), COL.ink);
    if(M.cone){ const X = t => F1.P(mul3(HXN(), t)); wDim(sp, "Ls", X(0)[0], X(q.r2)[0], X(0)[1] + q.r2 * M.s * Math.abs(VW[2][2]) + u * 1.1, wU(q.r2)); hDim(sp, "Lsh", F1, 0, q.h2, X(q.r2)[0] + txW(wU(q.h2), u * .98, "mt") / 2 + u * .5, wU(q.h2)); } else { const X = t => F1.P(mul3(HXN(), t)); wDim(sp, "Ls", X(0)[0], X(q.r2)[0], X(0)[1] + q.r2 * M.s + u * 1.1, wU(q.r2)); }
    if(v.known) v.known.forEach(id => { const a = id === "a" ? R.big : R.one, p = id === "a" ? F.P([0, 0, R.C.bar ? q.H / 2 : q.r * .4]) : F1.P([0, 0, 0]); if(id === "a") tx(sp, "Va", [p[0], p[1] + u * .3], HIDE("v:a0", exTxt(a.a)), { c:FC[1].d, fs:u * 1.15, pri:5, alts:[{ y:F.P([0, 0, R.C.bar ? q.H * .8 : q.r / VW[1][2]])[1] - u * .5 }] }); else tx(sp, "Vb", [p[0], F1.P([0, 0, M.cone ? q.h2 : q.r2 * (1 / VW[1][2])])[1] - u * .6], HIDE("v:a1", exTxt(a.a)), { c:FC[4].d, fs:u * 1.1, pri:5 }); });
  }
  function meltPic(sp, box, v, k, t){
    const N = Math.round(S.R.n), u = G.u, bs = G.wide ? [{ x:box.x, y:box.y, w:box.w * .3, h:box.h }, { x:box.x + box.w * .36, y:box.y, w:box.w * .64, h:box.h }] : [{ x:box.x + box.w * .2, y:box.y, w:box.w * .6, h:box.h * .34 }, { x:box.x, y:box.y + box.h * .38, w:box.w, h:box.h * .62 }], M = meltFit(box, N, bs), T = t * N; bigSp(sp, M, 1 - t, {});
    for(let i = 0; i < N; i++) smallSp(sp, M, i, clamp(T - i, 0, 1));
  }

  /* ---------------- the last step of each tab: change it ---------------- */
  function livePyr(sp, box, v, k){
    const q = S.q, R = S.R, L = k === S.step ? liveInit() : liveOf(k), B = R.co ? { r:L.a, h:L.h } : { w:L.a, d:L.b, h:L.h }, mx = slidesOf(k), M = R.co ? { r:mx.a[1] } : { w:mx.a[1], d:mx.b ? mx.b[1] : mx.a[1] }, F = fitWorld(ringPts(M, 0).concat(ringPts(M, mx.h[1])), box), O = [0, 0, 0]; G.lv = { F, top:mx.h[1] };
    fillS(sp, "wtip", "up", B, F, O, 0, 1, { kk:.55, top:false }); canG(sp, "can", B, F, O); const a = F.P([0, 0, B.h]); sp.push({ t:"hdl", k:"hz", x:a[0], y:a[1], r:G.u * .55, c:LC.h, o:1, z:4 });
  }
  function liveBall(sp, box, v, k){
    const q = S.q, L = k === S.step ? liveInit() : liveOf(k), r = L.r, mx = slidesOf(k).r[1], F = fitWorld(boxOfBall(mx), box), C = F.P([0, 0, 0]), g = q.r * F.s; ballSp(sp, F, r, -1, 1);
    if(Math.abs(r - q.r) > 1e-6) sp.push(pgS("was", cirP(g, 60).map(p => [C[0] + p[0], C[1] - p[1]]), { fill:"none", c:COL.unk, dash:"7 6", sw:2.2, z:2 })); radSp(sp, "Lr", C, F.P(mul3(HXN(), r)), wU(r), COL.ink);
  }
  function liveComp(sp, box, v, k){
    const q0 = S.q, R0 = S.R, L = k === S.step ? liveInit() : liveOf(k), mx = slidesOf(k), big = {}; Object.keys(mx).forEach(x => { big[x] = mx[x][1]; }); const q1 = liveQ(L); try { S.q = Object.assign({}, q0, big, big.r && q0.c === "tksp" ? { b:2 * big.r, H:2 * big.r } : {}); S.R = derive(S.q); if(R0.C.tk && S.q.h > S.q.H) S.q.h = S.q.H; const pts = R0.C.pc(S.q).flatMap(p => pcPts(p).map(a => [a[0], a[1], a[2] + p.z])), F = fitWorld(pts, box), s0 = F.s; S.q = q1; S.R = derive(q1); const p2 = R0.C.pc(q1).flatMap(p => pcPts(p).map(a => prj([a[0], a[1], a[2] + p.z]))), ys = p2.map(p => p[1]), h = (Math.max(...ys) - Math.min(...ys)) * s0, w = (Math.max(...p2.map(p => p[0])) - Math.min(...p2.map(p => p[0]))) * s0;
      comp(sp, { x:box.x + (box.w - w) / 2, y:box.y + (box.h - h) / 2, w:Math.max(8, w), h:Math.max(8, h) }, { small:true }, -1, 0); } finally { S.q = q0; S.R = R0; }
  }
  /* the question with the sizes that are on the sliders */
  const liveQ = L => { const q = Object.assign({}, S.q, L, { sl:"h" }); if(q.c === "tksp"){ q.b = q.H = 2 * q.r; } return q; };

  /* how much room each picture leaves around it */
  const lhW = () => S.R.h ? Math.max(3.4, txW(wA(S.R.h), G.u * .98, "mt") / G.u + 1) : 4;
  const margOf = v => ({ home:S.q.tab === 1 ? { l:1.6, r:4, b:S.R.co ? 2.8 : 2.2 } : S.q.tab > 3 ? { l:4, r:3.4, t:.9, b:S.q.b ? 2.2 : 2.9 } : {}, pair:{ l:1.6, r:4, b:S.R.co ? 2.8 : 2.2 }, pour:{ l:1.4, r:1.4, t:.8, b:.8 }, cube:{ l:1.6, r:1.6, b:2.6 }, slide:{ l:1.6, r:1.6, b:1.4 }, level:{ l:1.6, r:1.6, b:2.2 }, wrap:{ l:lhW(), r:v.hi === "box" ? 6.4 : 2.4, b:S.R.co ? 2.8 : 2.2 }, slab:{ l:lhW(), r:5, b:S.R.co ? 2.8 : 2.2 }, part:{ l:lhW(), r:4.4, b:1.2 }, cut:{ l:1.4, r:1.4, t:1, b:1.4 }, spread:{ l:1.4, r:4, t:1, b:2.8 }, canp:{ l:1.6, r:4, t:.8, b:2.8 }, half:{ l:2, r:2 }, apart:{ l:1.6, r:1.6, t:1, b:1.4 }, bins:{ l:1.4, r:1.4, t:1, b:1 }, melt:{ l:1.4, r:1.4, t:1, b:1 }, live:{ l:1.4, r:1.4, t:1.6, b:1.2 } })[v.st];
  /* ---------------- the scene for step k ---------------- */
  function sceneAt(k){
    if(!S.q || !ST[k] || k === 0) return []; const v = ST[k].v, sp = []; G.hit = []; G.lv = null; baseCam();
    SC[v.st](sp, boxAt(k, margOf(v)), v, k); const sq = HOOK.scene(sp, v, "ont", k); cam(S.cz, S.ce);
    return declutter(sq);
  }
  /* pieces in the same solid: the furthest is drawn first */
  function reorder(sp){ const at = []; sp.forEach((s, i) => { if(s.dz != null && (s.z || 0) === 0) at.push(i); }); const L = at.map(i => sp[i]).map((s, i) => [s, i]).sort((a, b) => a[0].dz - b[0].dz || a[1] - b[1]); at.forEach((i, n) => { sp[i] = L[n][0]; }); return sp; }

  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(W, H){
    const keep = Object.assign({}, G), q = S.q, sp = [], v = { rad:q.giv !== "d", known:[], ln:q.sl === "l" ? { l:1 } : q.sl === "b" ? { h:1, l:1 } : { h:1 }, vals:true, st:"home", hi:null }; W = W || 440; H = H || (q.tab > 3 ? 262 : 235); Object.assign(G, { W, H, u:16.5, wide:true, hit:[] }); const c0 = [S.cz, S.ce]; [S.cz, S.ce] = q.tab > 3 ? [-31, 15] : VIEWS[0]; baseCam();
    SC.home(sp, q.tab === 1 ? { x:26, y:16, w:W - 100, h:H - 60 } : { x:74, y:18, w:W - 148, h:H - 62 }, v, -1); declutter(sp); reorder(sp); [S.cz, S.ce] = c0; baseCam();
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
      if(!a || a.t !== b.t || (a.V && b.V && a.V.length !== b.V.length) || (a.pf && b.pf && a.pf.length !== b.pf.length) || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "fc" && a.fill !== b.fill){ m.fill2 = a.fill; m.mix = e; }
      if(a.q && b.q) m.q = slerp(a.q, b.q, e);                        /* a surface turns as it moves */
      if(a.V && b.V && a.V.length === b.V.length && a.V !== b.V) m.V = b.V.map((p, i) => lerp3(a.V[i], p, e));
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
      case "po": return `<g opacity="${o.toFixed(3)}">${poSvg(s)}</g>`;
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
  /* the sizes on the last step, or where the cut or the water is */
  function liveOf(k){
    const q = S.q, R = S.R, id = (ST[k == null ? S.step : k] || {}).id || "";
    if(id === "level") return { z:.5 };
    if(id === "part") return { y:.5 };
    if(q.tab <= 2) return R.co ? { a:q.r, h:nice(R.h.v) } : { a:R.w, b:R.d, h:nice(R.h.v) };
    if(q.tab === 3) return { r:q.r };
    const o = {}; ["r", "b", "H", "h"].forEach(x => { if(q[x] != null && !(q.c === "tksp" && x !== "r")) o[x] = q[x]; }); return o;
  }
  const nice = v => Math.max(.5, Math.round(v * 2) / 2);
  const liveInit = () => S.live || (S.live = liveOf());
  function slidesOf(k){
    const q = S.q, R = S.R, id = (ST[k == null ? S.step : k] || {}).id || "", up = v => Math.ceil(v * (q.tab === 2 ? 2 : 1.6)), st = v => v > 16 ? 1 : v < 2 ? .1 : .5, lo = v => v < 2 ? .5 : 1;
    if(id === "level") return { z:[0, .95, .05, "Move the cut"] };
    if(id === "part") return { y:[0, 1, .01, "Depth of the water"] };
    if(q.tab <= 2){ const H = R.h.v, big = R.co ? 2 * q.r : Math.max(R.w, R.d), h = [1, Math.max(up(H), Math.ceil(big * .8)), st(H), "Perpendicular height"], a = v => [lo(v), up(v), st(v), ""]; if(R.co) return { h, a:[lo(q.r), up(q.r), st(q.r), "Radius"] }; if(q.k === "sq") return { h, a:[...a(R.w).slice(0, 3), "Side of the base"] }; return { h, a:[...a(R.w).slice(0, 3), "Length of the base"], b:[...a(R.d).slice(0, 3), "Width of the base"] }; }
    if(q.tab === 3) return { r:[.5, 2 * q.r, .5, "Radius"] };
    const nm = { r:"Radius", b:"Side of the base", H:{ coco:"Height of the lower cone", bopy:"Height of the prism", tkpy:"Height of the prism" }[q.c] || "Height of the cylinder", h:{ bopy:"Height of the pyramid", tkpy:"Depth of the hole", tkco:"Depth of the hole", coco:"Height of the upper cone" }[q.c] || "Height of the cone" }, o = {}; Object.keys(liveOf(k)).forEach(x => { o[x] = [lo(q[x]), up(q[x]), st(q[x]), nm[x]]; }); if(q.c === "tkhe") o.H[0] = q.r; return o;
  }
  /* the volumes for the sizes on the board now */
  function liveV(L){
    const q = S.q, R = S.R; L = L || liveInit();
    if(L.z != null){ const f = (1 - L.z) ** 2; return { f }; }
    if(L.y != null) return { p:L.y ** 3 };
    if(q.tab <= 2){ const A = R.co ? EX(0, L.a * L.a) : EX(L.a * L.b); return { A, P:exMul(A, L.h), V:exMul(A, L.h / 3) }; }
    if(q.tab === 3) return { V:EX(0, 4 * L.r ** 3 / 3) };
    const D = derive(liveQ(L)); return { D, V:D.V };
  }
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const V = S.vote, U_2 = U2(), u = R.u, live = k === S.step, v = st.v, LN = live ? null : liveOf(k), lvN = () => LN || liveInit(), co = R.co, nm = co ? "cone" : "pyramid", bx = co ? "can" : "box";
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, x, t, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${x}">${t}</button>`;
    const ask = (q1, opts) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([x, t]) => chip("vote", x, t, V === String(x) ? " pick" : "")).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    const G1 = (t, c) => `<span class="cG">${t}</span>${c || un3()}`, tot = () => HIDE("v:tot", valH()), eq = R.sur ? "≈" : "=", fold = (a, b, x) => { const t = live ? foldAt(k) : 1; return `<div class="ovRow"><div class="ovFold"><span>${a}</span><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round(t * 100)}" data-act="t" aria-label="${a} to ${b}"><span>${b}</span></div>${x || ""}</div>`; };
    const mixUp = L => { const n = Math.abs(Math.round((R.val || 1) * 7)) % L.length; return L.slice(n).concat(L.slice(0, n)); };
    const hT = () => hidH(R.h.ex ? vs(R.h.v) : RAD(vq(R.h.sq)));
    if(id === "lineq") top("lineq", `<div class="ovRow"><span class="ovAsk">${S.pick ? HIDE("ask:next", "") : HIDE("ask:line", "Click the height")}</span></div>`);
    else if(id === "radq") top("radq", ask("The radius is…", [["r", wU(q.r)], ["d", wU(2 * q.r)], ["dd", wU(4 * q.r)]]));
    /* tab 1 */
    else if(id === "pourq") top("pourq", ask(`Full ${nm}s:`, [["2", "2"], ["25", "2½"], ["3", "3"], ["4", "4"]].filter(x => x[0] !== "25").concat([])));
    else if(id === "pour"){ const T = 3 * (live ? foldAt(k) : 1), n = T >= 2.999 ? 3 : Math.floor(T) + (T % 1 > .86 ? 1 : 0); top("fold", fold("empty", "full", `<span class="ovAsk" style="min-width:8.2em">${n} ${nm}${n === 1 ? "" : "s"} poured</span>`)); }
    else if(id === "prism" && q.tab === 1) top("prism", big(`${toH(R.At)} × ${vs(q.h)} = ${G1(HIDE("v:P", exH(R.P)))}`));
    else if(id === "ans" && q.tab === 1) top("ans", big(`${FR(1, 3)} × ${exH(R.P)} ${eq} ${G1(tot())}`));
    else if(id === "cube") top("fold", fold("one cube", "3 pyramids"));
    else if(id === "slide") top("fold", fold("leaning", "upright"));
    else if(id === "level"){ const z = lvN().z, f = liveV(lvN()).f; side("live", cardWrap(slider("z", z, 0, .95, .05, "Move the cut up and down") + `<div style="height:.3em"></div><div class="ovLine"><span class="cy">pyramid's slice</span><b>${fx(f * 100, 0)}%</b></div><div class="ovLine"><span class="ct">cone's slice</span><b>${fx(f * 100, 0)}%</b></div><div class="ovNote" style="margin-top:.3em">of the area of the base${Math.abs(z - .5) < .01 ? ". Half way up, each slice is half as wide both ways: a quarter." : ", every time"}</div>`), G.u * 9); }
    else if(id === "form" && q.tab === 1) top("form", big(VAH, 1.5));
    /* tab 2 */
    else if(id === "whichq") top("whichq", ask("The height in the formula is…", mixUp([["h", wU(R.h.v)], ["l", wU(R.l.v)]])));
    else if(id === "canq") top("canq", ask(`Is ${X1(R.l)} ${u} the height we need?`, [["yes", "Yes"], ["no", "No"]]));
    else if(id === "sl"){ const T = R.T, [a, b, s] = T.sq2, sq = L => L.ex ? SQ(vs(L.v)) : vq(L.sq); top(id, big(`${sq(a)} ${s} ${sq(b)} = ${HIDE("v:l2", vq(T.n))} &nbsp;so&nbsp; ${HIDE("v:l", RAD(vq(T.n)))} ${T.u.ex ? "=" : "≈"} ${G1(HIDE("v:l", X1(T.u)), `<span class="un">${u}</span>`)}`, 1.22)); }
    else if(id === "base") top("base", big(`${toH(R.At)} = ${G1(HIDE("v:A", exH(R.A)), un2())}`));
    else if(id === "prism") top("prism", big(`${exH(R.A)} × ${hT()} ${R.Px ? "=" : "≈"} ${G1(HIDE("v:P", R.Px ? exH(R.P) : fx(R.pv, DP())))}`));
    else if(id === "ans" && q.tab === 2) top("ans", big(`${FR(1, 3)} × ${exH(R.A)} × ${hT()} ${eq} ${G1(tot())}`));
    else if(id === "slab"){ const t = R.h.v / 3, ok = R.h.ex && dpOf(rx(t)) <= 2; top("slab", big(ok ? `${exH(R.A)} × ${vs(t)} = ${G1(tot())} <span class="ovNote good">the same ✓</span>` : `one third of ${hT()} is about ${fx(t, 2)}<span class="un">${u}</span>`, 1.22)); }
    else if(id === "partq") top("partq", ask("Half as deep holds…", [["2", toH("½")], ["3", toH("⅓")], ["4", toH("¼")], ["8", toH("⅛")]].map(([a, b]) => [a, b + "&nbsp;of it"])));
    else if(id === "part"){ const y = lvN().y, p = y ** 3; side("live", cardWrap(slider("y", y, 0, 1, .01, `Depth: <b class="nw" style="color:var(--unk)">${fx(y * 100, 0)}%</b> of the height`) + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dep", ".5", "Half as deep", Math.abs(y - .5) < .001 ? " on" : "")}${chip("dep", ".79", "Half full", Math.abs(y - .79) < .001 ? " on" : "")}</div><div class="ovLine tot"><span>water</span><b class="cG">${Math.abs(y - .5) < .001 ? "12.5%" : fx(p * 100, 0) + "%"}</b></div><div class="lbar"><b style="width:${(p * 100).toFixed(1)}%;background:${"#3b82f6"}"></b></div><div class="ovNote" style="margin-top:.35em">${Math.abs(y - .5) < .001 ? "Half as deep, but only one eighth full" : Math.abs(p - .5) < .02 ? "Half full: the water is nearly 80% of the way up" : `${fx(y, 2)} × ${fx(y, 2)} × ${fx(y, 2)} ≈ ${fx(p, 2)}`}</div>`), G.u * 11); }
    /* tab 3 */
    else if(id === "cut") top("fold", fold("whole", "in pieces"));
    else if(id === "spread") top("fold", fold("a sphere", "standing up"));
    else if(id === "ball") top("ball", big(`${FR(1, 3)} × ${exH(R.S)} × ${vs(q.r)} = ${G1(HIDE("v:W", exH(R.W)))}`));
    else if(id === "halfs") top("halfs", big(`${FR(1, 2)} × ${exH(R.W)} = ${G1(HIDE("v:H", exH(R.half)))}`));
    else if(id === "fillq") top("fillq", ask("The sphere fills…", [["12", `${toH("½")}&nbsp;of the can`], ["23", `${toH("⅔")}&nbsp;of the can`], ["34", `${toH("¾")}&nbsp;of the can`]]));
    else if(id === "canp") top("fold", fold("empty", "full"));
    else if(id === "form" && q.tab === 3) top("form", big(`<i class="lv">V</i> = ${FR(4, 3)}π${LVR3}`, 1.45));
    else if(id === "dblq") top("dblq", ask("Twice the radius:", [["2", "2 times"], ["4", "4 times"], ["6", "6 times"], ["8", "8 times"]]));
    /* tabs 4 and 5 */
    else if(id === "side") top("side", big(`2 × ${vs(q.r)} = ${G1(HIDE("v:cb", vs(q.b)), `<span class="un">${u}</span>`)}`));
    else if(id === "joinq"){ const tk = R.C.tk, c = q.b ? "square" : "circle"; top("joinq", ask("The volume is…", tk ? [["add", "the two volumes added"], ["sub", "one take away the other"], ["big", "just the bigger one"]] : [["add", "the pieces added"], ["hid", `added, less the hidden ${c}${R.pt.some(p => p.k === "ball") ? "s" : ""}`], ["big", "just the bigger one"]])); }
    else if(id === "apart") top("fold", fold(R.C.tk ? "together" : "joined", "apart"));
    else if(id === "planq"){
      const row = i => { const p = R.pt[i], w = S.cf[i], c = x => S.chk ? String(p.fo) === x ? " ok" : w === x ? " no" : "" : w === x ? " pick" : ""; return `<div class="pfR"><span>${p.nm}</span><div class="pfC">${FOH.map((h, j) => chip("cf", `${i}${j}`, h, c(String(j)))).join("")}</div></div>`; }, all = R.pt.every((p, i) => S.cf[i]);
      side("cf", cardWrap(`${R.pt.map((p, i) => row(i)).join("")}<div style="margin-top:.5em">${S.chk ? `<span class="ovAsk ${planOK() ? "good" : "bad"}">${planOK() ? R.pt.length > 1 ? "All of them are right ✓" : "That's right ✓" : R.pt.length > 1 ? "Not all of them ✗" : "Not that one ✗"}</span>` : `<button type="button" class="ovChip go" data-act="check"${all ? "" : " disabled"}>Check</button>`}</div>`, .84), G.u * 11);
    }
    else if(/^a\d$/.test(id)){ const s = R.C.melt ? [R.big, R.one][+id[1]] : R.pt[+id[1]]; top(id, big(`${toH(s.t)} = ${G1(HIDE("v:" + id, exH(s.a)))}`)); }
    else if(id === "ans") { const s = R.pt.map((p, i) => (i ? p.sg > 0 ? " + " : ` ${MINUS} ` : "") + exH(p.a)).join(""); top("ans", big(s === exH(R.V) ? G1(tot()) : `${s} = ${G1(tot())}`)); }
    else if(id === "one"){ const H = R.eq.reduce((a, b) => a + b, 0), ok = dpOf(rx(H)) <= 2; top("one", big(ok ? `${q.b ? `${vs(q.b)} × ${vs(q.b)}` : toH(`π × ${vs(q.r)}²`)} × ${vs(H)} = ${G1(tot())} <span class="ovNote good">the same ✓</span>` : `one ${q.b ? "box" : "can"}, about ${fx(H, 2)}<span class="un">${u}</span> deep`, 1.22)); }
    else if(id === "dec") side("dec", calcCard(st.keys, HIDE("v:cres", calcShow(st.kv))), G.u * 8);
    else if(id === "lit") top("lit", big(R.C.aft === "mL" ? `1 cm³ = 1 mL, so ${G1(HIDE("v:lit", fx(R.lit, DP())), `<span class="un">mL</span>`)}` : R.C.aft === "L" ? `1 m³ = 1000 L, so ≈ ${G1(HIDE("v:lit", fx(R.lit, 0)), `<span class="un">L</span>`)}` : `${FR(exTxt(R.V), exTxt(R.pt[0].a))} = ${G1(FR(1, 3), " ")}<span class="ovNote">of the can</span>`));
    else if(id === "div") top("div", big(R.C.melt ? `${exH(R.big.a)} ÷ ${exH(R.one.a)} = ${G1(HIDE("v:N", vs(Math.round(R.n))), " ")}` : R.C.aft === "of" ? `${vs(q.rate)} ÷ ${R.pi || R.sur ? fx(R.val, DP()) : vs(R.val)} ≈ ${HIDE("v:n", fx(R.n, 1))}` : `${R.pi || R.sur ? fx(R.val, DP()) : vs(R.val)} ÷ ${vs(q.rate)} ≈ ${HIDE("v:n", fx(R.n, 1))}`));
    else if(id === "roundq"){ const a = Math.floor(R.n), up = R.C.aft === "up"; top("roundq", ask(`${cap(R.C.each)}s:`, [[up ? "x" : "ok", vs(a)], ["f", fx(R.n, 1)], [up ? "ok" : "x", vs(a + 1)]])); }
    else if(id === "round") top("round", big(`${HIDE("v:n", fx(R.n, 1))} &nbsp;<span class="ovNote">round ${R.C.aft === "up" ? "up" : "down"}:</span> ${G1(HIDE("v:N", vs(R.N)), `<span class="un">${R.C.each}s</span>`)}`));
    else if(id === "sameq") top("sameq", ask("The same:", [["v", "the volume"], ["s", "the surface area"], ["b", "both"]]));
    else if(id === "melt") top("fold", fold("one", "many"));
    else if(id === "fin"){ const C = R.C, N = R.n ? `${HIDE("v:N", vs(R.N))} ${C.melt ? C.melt === "cone" ? "cones" : "small balls" : C.each + "s"}` : C.aft === "mL" ? `about ${HIDE("v:N", fx(R.lit, DP()))} mL` : C.aft === "L" ? `about ${HIDE("v:N", fx(R.lit, 0))} litres` : `about ${fx(R.val, DP())} ${U3()}`; top("fin", big(`<span class="cG">${N}</span>`, 1.5)); }
    /* the last step */
    else if(id === "drag"){
      const L = lvN(), sl = slidesOf(k), x = liveV(L), bar = key => slider(key, L[key], ...sl[key].slice(0, 3), `${sl[key][3]}: <b class="nw" style="color:var(--unk)">${wU(L[key])}</b>`), row = (t, a, c) => `<div class="ovLine"><span class="${c || ""}">${t}</span><b>${a}</b></div>`, total = (t, a) => `<div class="ovLine tot"><span>${t}</span><b class="cG">${a}${un3()}</b></div>`, E = e => Math.abs(e.b) > 1e-9 && S.set.ans !== "dec" && wrOK(e, true) ? exH(e) : Math.abs(e.b) > 1e-9 ? "≈ " + fx(exVal(e), 1) : about(e.a, 1), sld = Object.keys(sl).map(bar).join("");
      if(q.tab <= 2){ const P = exVal(x.P), was = R.val, k1 = exVal(x.V) / was, note = Math.abs(k1 - 1) < 1e-6 ? "The size we started with" : `${fx(k1, 2).replace(/\.?0+$/, "")} times the volume we started with`; side("live", cardWrap(sld + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .4em">${q.tab === 2 ? chip("dbl", "h", "Double the height", " sm") + chip("dbl", "a", co ? "Double the radius" : "Double the base", " sm") : ""}${chip("dbl", "0", "Reset", " sm")}</div>` + row(`the ${bx}`, E(x.P), "cs") + `<div class="lbar"><b style="width:100%;background:#94a3b8"></b></div>` + total(`the ${nm}`, E(x.V)) + `<div class="lbar"><b style="width:33.33%;background:#3b82f6"></b></div><div class="ovNote" style="margin-top:.3em">${q.tab === 1 ? "One third, for every size" : note}</div>`, .86), G.u * 14); }
      else if(q.tab === 3){ const ra = (L.r / q.r) ** 3; side("live", cardWrap(sld + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dbl", "2", "Double", L.r === 2 * q.r ? " on" : "")}${chip("dbl", "h", "Half", L.r === q.r / 2 ? " on" : "")}${chip("dbl", "0", "Reset")}</div>` + total("sphere", E(x.V)) + `<div class="ovNote${Math.abs(ra - 1) > 1e-6 ? " good" : ""}" style="margin-top:.3em">${Math.abs(ra - 1) < 1e-6 ? "Where we started" : Math.abs(ra - .125) < 1e-6 ? "One eighth of what we started with" : `${fx(ra, 2).replace(/\.?0+$/, "")} times what we started with`}</div>`), G.u * 11); }
      else { const D = x.D, cl = { 1:"cb", 2:"cp", 4:"cy" }, pcs = R.C.pc(q); side("live", cardWrap(sld + `<div style="height:.35em"></div>` + D.pt.map(p => row((p.sg < 0 ? MINUS + " " : "") + p.nm.charAt(0).toLowerCase() + p.nm.slice(1), E(p.a), cl[(pcs.find(z => z.id === p.id) || {}).ci])).join("") + total(R.C.tk ? "left" : "together", E(D.V)) + `<div class="ovNote" style="margin-top:.3em">${R.C.tk ? `The hole takes away ${fx(-100 * D.pt[1].sg * exVal(D.pt[1].a) / exVal(D.pt[0].a), 0)}% of the whole solid` : `${D.pt[0].nm} is ${fx(100 * exVal(D.pt[0].a) / D.val, 0)}% of it`}</div>`, .86), G.u * 14); }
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
    if(ST[S.step].auto) return "fold";
    if(id === "level") return "cut";
    if(id === "part") return "water";
    if(id === "drag") return t <= 2 ? "apex" : "slide";
    return "";
  }
  const HOLD = ["apex", "cut", "water"];
  const hitHandle = p => (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24));
  /* where the pointer is, as a height: the apex, the cut or the top of the water */
  function heightTo(p){ const lv = G.lv; if(!lv) return; const o = lv.F.P([0, 0, 0]), z = (o[1] - p[1] + (S.grab || 0)) / (lv.F.s * VW[1][2]), kd = S.drag.kind, key = { apex:"h", cut:"z", water:"y" }[kd], sl = slidesOf()[key]; setLive(key, Math.round(z / (kd === "apex" ? 1 : lv.h) / sl[2]) * sl[2]); }
  HOOK.on("ont", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!HOLD.includes(kind)) return; const p = boardPt(e), h = hitHandle(p); if(!h) return;
    S.drag = { kind }; S.grab = p[1] - h.y; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault();
  });
  HOOK.on("ont", "boardWrap", "pointermove", e => {
    const p = boardPt(e); if(S.drag){ heightTo(p); return; }
    $("boardWrap").classList.toggle("grab", HOLD.includes(liveKind()) && !e.target.closest(".ov") && !!hitHandle(p));
  });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  HOOK.on("ont", "boardWrap", "pointerup", endDrag);
  HOOK.on("ont", "boardWrap", "pointercancel", endDrag);
  function setLive(k, v){
    if(k === "t"){ S.fvT = null; S.fvs[curId()] = clamp(v / 100, 0, 1); draw(); return; }
    const L = liveInit(), sl = slidesOf()[k], q = S.q; if(!sl) return;
    L[k] = clamp(rx(v), sl[0], sl[1]);
    if(q.k === "sq" && k === "a") L.b = L.a;
    if(q.c === "tkco" || q.c === "tkpy"){ if(L.h > L.H){ if(k === "h") L.H = Math.min(L.h, slidesOf().H[1]); L.h = Math.min(L.h, L.H); } }          /* a hole is never deeper than the solid */
    if(q.c === "tkhe" && L.H < L.r){ if(k === "r") L.H = Math.min(L.r, slidesOf().H[1]); L.r = Math.min(L.r, L.H); }
    draw();
  }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "fold"){ setLive("t", foldAt(S.step) * 100 + dir * 5); return true; }
    const sl = slidesOf(), ks = Object.keys(sl), key = ks[big && ks[1] ? 1 : 0], L = liveInit(); setLive(key, L[key] + dir * sl[key][2] * (key === "y" ? 5 : 1)); return true;
  }
  /* the choices on top of the board */
  HOOK.on("ont", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act, v = b.dataset.v;
    if(act === "vote"){ S.vote = v; draw(); }
    else if(act === "check"){ S.chk = true; draw(); }
    else if(act === "cf"){ if(curId() !== "planq") return; S.chk = false; S.cf[+v[0]] = v[1]; draw(); }
    else if(act === "keys") playOn(b.dataset.keys.split(","));
    else if(act === "dep") setLive("y", +v);
    else if(act === "dbl"){ const L = liveInit(), q = S.q; if(q.tab === 3) L.r = v === "2" ? 2 * q.r : v === "h" ? q.r / 2 : q.r; else { Object.assign(L, liveOf()); if(v === "h") L.h *= 2; if(v === "a"){ L.a *= 2; if(L.b != null) L.b *= 2; } } draw(); }
  });
  HOOK.on("ont", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(r) setLive(r.dataset.act, +r.value); });
  HOOK.on("ont", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("ont", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("ont", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  const AUTO = { pour:7800, cube:4600, slide:2600, cut:2200, spread:4200, canp:6200, apart:1700, melt:6000 };
  function handTick(dt){
    let busy = false;
    /* pouring, sliding, pulling apart */
    if(S.fvT != null && ST[S.step] && !S.tw){
      const id = ST[S.step].id, t = S.fvT; S.fu = (S.fu == null ? 0 : S.fu) + dt / (AUTO[ST[S.step].id] || 2600);
      if(S.f0 == null) S.f0 = foldAt(S.step);
      if(S.fu >= 1){ S.fvs[id] = t; S.fvT = S.fu = S.f0 = null; } else S.fvs[id] = lerp(S.f0, t, S.fu);
      busy = true;
    } else S.fu = S.f0 = null;
    return busy;
  }
  function preDraw(){}
  S.pick = null; S.hv = null;
  function hitLine(p){ let b = null, m = Math.max(16, G.u); (G.hit || []).forEach(h => { const d = sub2(h.b, h.a), t = clamp(dot2(sub2(p, h.a), d) / (dot2(d, d) || 1), 0, 1), z = dist(p, add2(h.a, mul2(d, t))); if(z < m){ m = z; b = h.id; } }); return b; }
  function pickLine(id){ S.pick = id; draw(); }
  const lineOn = () => atRest() && curId() === "lineq";
  HOOK.on("ont", "boardWrap", "pointerdown", e => { if(e.target.closest(".ov") || !lineOn()) return; const h = hitLine(boardPt(e)); if(h){ e.preventDefault(); pickLine(h); } });
  HOOK.on("ont", "boardWrap", "pointermove", e => { const h = lineOn() && !e.target.closest(".ov") ? hitLine(boardPt(e)) : null; $("boardWrap").classList.toggle("pointer", !!h); if(h !== S.hv && !(h == null && S.hv == null)){ S.hv = h; draw(); } });
  HOOK.on("ont", "boardWrap", "pointerleave", () => { if(S.hv){ S.hv = null; draw(); } });
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get AUTO(){ return AUTO; },
      get CAZ(){ return CAZ; },
      get CC(){ return CC; },
      get CEL(){ return CEL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get CU(){ return CU; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get FC(){ return FC; },
      get FCX(){ return FCX; },
      get FOH(){ return FOH; },
      get FONTS(){ return FONTS; },
      get FOT(){ return FOT; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOT(){ return HOT; },
      get HXN(){ return HXN; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get KIND_VIEW(){ return KIND_VIEW; },
      get LC(){ return LC; },
      get LEN(){ return LEN; },
      get LN1(){ return LN1; },
      get LT(){ return LT; },
      get LV(){ return LV; },
      get LVR3(){ return LVR3; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NBD(){ return NBD; },
      get NE(){ return NE; },
      get NS(){ return NS; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMW(){ return NUMW; },
      get OVS(){ return OVS; },
      get PI(){ return PI; },
      get Q0(){ return Q0; },
      get QCOS(){ return QCOS; },
      get QX(){ return QX; },
      get QZ(){ return QZ; },
      get RAD(){ return RAD; },
      get RT(){ return RT; },
      get S(){ return S; },
      get S4(){ return S4; },
      get S5(){ return S5; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SOL(){ return SOL; },
      get SOLof(){ return SOLof; },
      get SPK(){ return SPK; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TRIO(){ return TRIO; },
      get TW(){ return TW; },
      get T_D(){ return T_D; },
      get T_W(){ return T_W; },
      get U2(){ return U2; },
      get U3(){ return U3; },
      get UNB(){ return UNB; },
      get UNF(){ return UNF; },
      get VAH(){ return VAH; },
      get VIEWS(){ return VIEWS; },
      get VOL(){ return VOL; },
      get VW(){ return VW; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get YANG(){ return YANG; },
      get about(){ return about; },
      get about1(){ return about1; },
      get add2(){ return add2; },
      get add3(){ return add3; },
      get an(){ return an; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get ballG(){ return ballG; },
      get ballHome(){ return ballHome; },
      get ballPf(){ return ballPf; },
      get ballSm(){ return ballSm; },
      get ballSp(){ return ballSp; },
      get ballW(){ return ballW; },
      get baseCam(){ return baseCam; },
      get baseDim(){ return baseDim; },
      get baseLab(){ return baseLab; },
      get bbox(){ return bbox; },
      get bigSp(){ return bigSp; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get both1(){ return both1; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxOfBall(){ return boxOfBall; },
      get brk(){ return brk; },
      get bucket(){ return bucket; },
      get buildSteps(){ return buildSteps; },
      get cL(){ return cL; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cam(){ return cam; },
      get camM(){ return camM; },
      get canG(){ return canG; },
      get cap(){ return cap; },
      get capLvl(){ return capLvl; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get cirP(){ return cirP; },
      get clamp(){ return clamp; },
      get clean(){ return clean; },
      get cnS(){ return cnS; },
      get cnSvg(){ return cnSvg; },
      get comp(){ return comp; },
      get coneAt(){ return coneAt; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get cylHe(){ return cylHe; },
      get declutter(){ return declutter; },
      get depth(){ return depth; },
      get derive(){ return derive; },
      get dimOf(){ return dimOf; },
      get dimSp(){ return dimSp; },
      get dimUnder(){ return dimUnder; },
      get dirOf(){ return dirOf; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dot3(){ return dot3; },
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
      get extV(){ return extV; },
      get f1(){ return f1; },
      get faS(){ return faS; },
      get faSvg(){ return faSvg; },
      get fillOf(){ return fillOf; },
      get fillS(){ return fillS; },
      get fitTo(){ return fitTo; },
      get fitWorld(){ return fitWorld; },
      get flat(){ return flat; },
      get flush(){ return flush; },
      get foldAt(){ return foldAt; },
      get frac360(){ return frac360; },
      get frame(){ return frame; },
      get frameQ(){ return frameQ; },
      get frusF(){ return frusF; },
      get frusV(){ return frusV; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get givL(){ return givL; },
      get givR(){ return givR; },
      get glassO(){ return glassO; },
      get group(){ return group; },
      get growForCard(){ return growForCard; },
      get hDim(){ return hDim; },
      get half1(){ return half1; },
      get handTick(){ return handTick; },
      get heightTo(){ return heightTo; },
      get hidH(){ return hidH; },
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
      get lhW(){ return lhW; },
      get lineOn(){ return lineOn; },
      get linesSp(){ return linesSp; },
      get list(){ return list; },
      get liveBall(){ return liveBall; },
      get liveComp(){ return liveComp; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveOf(){ return liveOf; },
      get livePyr(){ return livePyr; },
      get liveQ(){ return liveQ; },
      get liveV(){ return liveV; },
      get lk(){ return lk; },
      get lnS(){ return lnS; },
      get locF(){ return locF; },
      get lt(){ return lt; },
      get mV(){ return mV; },
      get makeQ(){ return makeQ; },
      get margOf(){ return margOf; },
      get meltFit(){ return meltFit; },
      get meltHome(){ return meltHome; },
      get meltPic(){ return meltPic; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get mix2(){ return mix2; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get mul3(){ return mul3; },
      get nice(){ return nice; },
      get nor3(){ return nor3; },
      get norm(){ return norm; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get numOf(){ return numOf; },
      get okQ(){ return okQ; },
      get onF(){ return onF; },
      get onSeg(){ return onSeg; },
      get oneB(){ return oneB; },
      get oneText(){ return oneText; },
      get outDir(){ return outDir; },
      get outlineRv(){ return outlineRv; },
      get ovFor(){ return ovFor; },
      get pathS(){ return pathS; },
      get pcPts(){ return pcPts; },
      get pcSp(){ return pcSp; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get pick(){ return pick; },
      get pickLine(){ return pickLine; },
      get plain(){ return plain; },
      get planOK(){ return planOK; },
      get poS(){ return poS; },
      get poSvg(){ return poSvg; },
      get polyArea(){ return polyArea; },
      get poseQ(){ return poseQ; },
      get pourPic(){ return pourPic; },
      get preDraw(){ return preDraw; },
      get prj(){ return prj; },
      get ptsOf(){ return ptsOf; },
      get pyrFaces(){ return pyrFaces; },
      get pyrPts(){ return pyrPts; },
      get qKey(){ return qKey; },
      get qMat(){ return qMat; },
      get qMul(){ return qMul; },
      get qSig(){ return qSig; },
      get quat(){ return quat; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get r3(){ return r3; },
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
      get ringPts(){ return ringPts; },
      get rnd(){ return rnd; },
      get rvS(){ return rvS; },
      get rvSvg(){ return rvSvg; },
      get rx(){ return rx; },
      get same(){ return same; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setLive(){ return setLive; },
      get setTab(){ return setTab; },
      get shade(){ return shade; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get slerp(){ return slerp; },
      get slider(){ return slider; },
      get slidesOf(){ return slidesOf; },
      get smallSp(){ return smallSp; },
      get solidSp(){ return solidSp; },
      get spikes(){ return spikes; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sub3(){ return sub3; },
      get the(){ return the; },
      get tick(){ return tick; },
      get tipG(){ return tipG; },
      get tipLvl(){ return tipLvl; },
      get tipOf(){ return tipOf; },
      get toH(){ return toH; },
      get toT(){ return toT; },
      get triAt(){ return triAt; },
      get triSp(){ return triSp; },
      get trip(){ return trip; },
      get tsp(){ return tsp; },
      get twoAt(){ return twoAt; },
      get tx(){ return tx; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get un3(){ return un3; },
      get unit1(){ return unit1; },
      get unitOf(){ return unitOf; },
      get unitW(){ return unitW; },
      get upLvl(){ return upLvl; },
      get valH(){ return valH; },
      get valLab(){ return valLab; },
      get valT(){ return valT; },
      get visLen(){ return visLen; },
      get volT(){ return volT; },
      get volV(){ return volV; },
      get vq(){ return vq; },
      get vs(){ return vs; },
      get wA(){ return wA; },
      get wDim(){ return wDim; },
      get wL(){ return wL; },
      get wU(){ return wU; },
      get wldQ(){ return wldQ; },
      get workFit(){ return workFit; },
      get wrOK(){ return wrOK; }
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
const OT = ENG.ont, SH = ENG.slh || OT, XE = OT;           /* a + bπ, as One Third writes it. SH: Slant Heights, for the surface areas on the Mixed page */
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
/* which way the solid is seen from: both tools look a little lower at the solids made of pieces */
const viewOf = (key, S) => { if(key === "slh") [S.cz, S.ce] = S.q.tab === 5 ? [-31, 13] : [-31, 24]; if(key === "ont") [S.cz, S.ce] = S.q.tab > 3 ? [-31, 15] : [-31, 24]; };
function freshen(S){ Object.keys(FRESH).forEach(k => { if(k in S || k === "azK") S[k] = typeof FRESH[k] === "function" ? FRESH[k]() : FRESH[k]; }); }
function ePic(key, mq, setO, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, alt:false }, setO || {});
  S.q = mq; S.R = o.R || E0.derive(mq);
  freshen(S); viewOf(key, S);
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
  } catch(e){ if(window.__VBQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in every box.", pi:"Type the exact answer with π in it, like 36π or 48 + 9π. Use the π key, or type pi.",
  line:"Click one of the lines on the solid first, then check.", cf:"Choose for every one, then check." };
/* =====================================================================
   QUESTIONS — the figures and the areas come from the teaching tools'
   own question makers and derive, so the answer, the working and the
   model agree. An item:
   { cat, eng ("ont"; "slh" on the Mixed page; or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking: a step id, or "<ans" for the one before the answer), start
   (the step it opens on), only (the only steps it has), set (the tool's
   settings for the model), show / mask (values let through or changed
   until the question is checked), tips / asks (a step's words, or what the
   board asks, said this question's way), scn (changes to the tool's picture: see
   sceneFor), live0 ({ id, v }: where a slider starts on one step), after (the model waits until the
   question is checked), hf (the height to choose first: { want, ask, no:{ line: why not }, ok }),
   keepLive (steps the student works on the board), noGate (the board IS the question’s picture: it is there at every level),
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
/* a card to sort: a button for every row. labs: two words (the first is "y", the second "n"), or [key, words] for each button; what: what a row is; nudge: what to ask when some are wrong */
function SORTQ(o, rows, labs){ return itemOf(Object.assign({ noGate:true, same:true }, o), [], stepOf(o.cat, "cf", { rows:o.keep ? rows.map(([h, a]) => ({ h, a })) : shuffle(rows).map(([h, a]) => ({ h, a })), labs:(labs || ["Counts", "Leave out"]).map((l, i) => Array.isArray(l) ? l : ["yn"[i], l]), what:o.what || "surface", nudge:o.nudge || "", picks:{}, why:() => NBQ(o.why()) })); }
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
   PYRAMIDS AND CONES (scope tip) — One Third (ENG.ont), tabs 1 and 2
   (and tab 5 for the contexts that share something out). How many cones
   fill the can; the area of the base is given; the base first, then the
   volume; the height from the slant height; any shape of base; half as
   deep, and the top cut off; longer lengths; in context; which working;
   spot the mistake; and back from a volume to a height, a base, a radius
   or a slant height.
   At Sweet and Mild both heights are marked, so the student clicks the
   one the formula needs. From Medium only one is given, and it is often
   the slant height.
   ===================================================================== */
const tSet = { num:"whole", giv:"r", s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", slg:"h" };
const tNum = level => level === "sweet" ? "whole" : pick(level === "mild" ? ["whole", "whole", "dec"] : ["whole", "dec", "dec"]);
const tGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
/* a question of the tool's own, of a size that suits a quiz */
const tFits = q => !(q.tab === 2 && q.k === "co" && q.h / q.r < 1 || q.h > 20 || (q.r || 0) > 12 || (q.w || 0) > 24);
function tQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 900; t++){
    const q = OT.makeQ(tab, Object.assign({}, tSet, { num:tNum(level), giv:tGiv(level) }, o.set || {})); if(!q) continue;
    if(o.u) q.u = o.u; else if(q.u === "m" && Math.max(2 * (q.r || 0), q.w || 0, q.b || 0, q.h || 0, q.H || 0) > 14) q.u = "cm";          /* nothing here is as big as a house, unless it is one */
    if(!OT.okQ(q).ok || tab <= 2 && !tFits(q) || (o.ok && !o.ok(q, OT.derive(q)))) continue;
    return q;
  }
  return null;
}
const n1 = x => OT.vs(x), u2O = R => R.u + "²", u3O = R => R.u + "³";
const tK = q => q.c || q.k;
const tModel = (q, R, stop, start, o) => modelOf("ont", q, R, stop, start, "One Third", Object.assign({ key:"t:" + q.tab + tK(q) }, o || {}));
const tPic = (q, step, o) => ePic("ont", q, (o || {}).set || {}, step || "solid", Object.assign({ aria:"The solid for this question", H:250, u:15 }, o || {}));
const tNm = q => q.k === "co" ? "cone" : q.k === "re" ? "rectangular pyramid" : "square pyramid", tSh = q => q.k === "co" ? "cone" : "pyramid", tBx = q => q.k === "co" ? "can" : "box";
const tEarly = level => level === "sweet" || level === "mild";
const IV = s => `<i class="mv">${s}</i>`;
/* ---------- the height comes first: the perpendicular one ---------- */
/* what the board says while a line is chosen, and after */
const tAsk = (line, nm) => ({ line, next:() => MQ && MQ.preOK ? `<span class="cG">✓ ${nm}</span>` : "Not that line. Choose again." });
const tHf = (q, ask, line) => ({ asks:tAsk(line || "Click h, the height in the formula", "The perpendicular height"), hf:{ want:"h", ask:ask || `The volume is ⅓ × area of the base × ${IV("h")}. Click <b>${IV("h")}</b> on the ${tSh(q)}.`, ok:"That is the perpendicular height: straight up from the base.",
  no:{ l:`That is the slant height. It leans over, so it is longer than the ${tSh(q)} is high.`, e:q.k === "co" ? "That goes across the base: it is the radius." : "That is a slant edge. It leans over to a corner." } }, keepLive:["lineq"], start:"lineq" });
/* ---------- the working, in words ---------- */
const hTx = L => L.ex ? n1(L.v) : `√${OT.vq(L.sq)}`;
/* the perpendicular height from the slant height */
function tHw(q, R, dp){ const x = R.co ? q.r : q.w / 2, l = R.l; return `${R.co ? "" : `Half of the side is ${n1(x)} ${R.u}. `}Perpendicular height² = ${n1(l.v)}² − ${n1(x)}² = ${OT.vq(R.h.sq)}, so it is ${R.h.ex ? n1(R.h.v) : `√${OT.vq(R.h.sq)} ≈ ${OT.fx(R.h.v, 2)}`} ${R.u}. `; }
function tWork(q, R, dp){
  const rt = R.co && q.giv === "d" ? `The radius is ${n1(2 * q.r)} ÷ 2 = ${n1(q.r)} ${R.u}. ` : "";
  return `${rt}${q.sl === "l" ? tHw(q, R, dp) : ""}Base: ${R.At} = ${exT(R.A)} ${u2O(R)}. Volume: ⅓ × ${exT(R.A)} × ${hTx(R.h)} ${R.sur ? `≈ ${OT.fx(R.val, dp || 1)}` : `= ${exT(R.V)}`} ${u3O(R)}.`;
}
const tEARLY = "Very close: did you round before the end? Keep the whole number in the calculator, and round only the answer.";
/* wrong volumes that come from a known mistake */
function tSlips(q, R){
  const out = [], add = (x, msg) => { if(x > 0 && isFinite(x)) out.push({ x, msg }); }, co = R.co, A = exV(R.A), h = R.h.v, l = R.l.v, nm = tSh(q), bx = tBx(q);
  add(A * h, `That fills the whole ${bx}. The ${nm} holds only one third of it.`); add(A * h / 2, `A ${nm} holds one third of its ${bx}, not half.`);
  if(q.sl !== "h"){ add(A * l / 3, `${n1(l)} ${R.u} is the slant height. The formula needs the perpendicular height.`); add(A * l, `That uses the slant height, and leaves out the third.`); }
  if(q.sl === "l"){ const x = co ? q.r : q.w / 2; add(A * Math.hypot(l, x) / 3, "The slant height is the longest side of the right triangle, so take away the squares."); if(!co) add(A * Math.sqrt(Math.max(0, l * l - 4 * x * x)) / 3, `Inside, the triangle uses half of ${n1(q.w)} ${R.u}.`); add(A * (l - x) / 3, "Square each length first, take away, then take the square root."); add(A * R.h.sq / 3, "That is the height squared. Take the square root."); }
  if(co){ add(4 * A * h / 3, `${n1(2 * q.r)} ${R.u} is the diameter. The radius is ${n1(q.r)} ${R.u}.`); add(2 * PIN * q.r * h / 3, "The area of a circle is π × r², not 2 × π × r."); add(PIN * q.r * h / 3, "Square the radius: the base is π × r²."); add(A * h / 3 / PIN, "Don’t forget the π."); add(4 * A * h, "That uses the diameter, and leaves out the third."); add(PIN * q.r * l, "That is the area of the curved surface."); }
  else { add(2 * (q.w + q.d) * h / 3, "That uses the perimeter of the base. Use its area."); add((q.w + q.d) * h / 3, "Multiply the two sides of the base to find its area."); add(A * h / 6, "The base isn’t a triangle, so don’t halve it."); if(q.k === "sq") add(q.w * h / 3, "The base is a square: side × side."); }
  add(A / 3 + h, "Multiply by the height."); add(A, "That is only the area of the base."); return out;
}
/* a volume to find: exact, in terms of π, or as a decimal */
const dpQO = dp => dp == null ? "" : ` Give your answer to ${dp === 1 ? "1 decimal place" : dp + " decimal places"}.`;
function VQ(o, R){
  if(R.V) return AREA(Object.assign({ level:o.level, unit:u3O(R), exact0:true, pre:"Volume =", e:R.V }, o));
  const dp = tEarly(o.level) ? 1 : pick([1, 1, 2]);
  return ONE(Object.assign({ unit:u3O(R), pre:"Volume =" }, o, { ans:R.val, dp, pk:R.co ? R.val / PIN : null, q:o.q + dpQO(dp), set:Object.assign({ ans:"both", dp }, o.set || {}), why:() => NBQ(o.why(dp)) }));
}
/* ---------- how many cones fill the can? ---------- */
function tFill(level, k0, s0){
  const k = k0 || pick(level === "sweet" ? ["can", "tip", "many", "deep"] : level === "mild" ? ["tip", "deep2", "many", "wood"] : ["deep2", "wood", "tip"]), s = s0 || pick(["co", "sq"]);
  const q = tQ(1, "sweet", { set:{ s1:s }, u:"cm" }); if(!q) return null; const R = OT.derive(q), nm = tSh(q), bx = tBx(q), same = `This ${nm} and this ${bx} have the same base and the same height.`, up = `A ${nm} holds one third of the ${bx} with the same base and the same height`;
  const o = tModel(q, R, "pour", "solid", { cat:"vp-fill", key:"fill:" + k, only:["solid", "pour"], scn:{ skip:["L*"] }, dp:null, pic:tPic(q, "solid", { scn:{ skip:["L*"] }, aria:`A ${nm} and a ${bx} with the same base and the same height` }) });
  const mk = x => ONE(Object.assign(o, x));
  if(k === "can"){ const v = 5 * rnd(5, 40); return mk({ unit:"mL", pre:`The ${bx} holds`, ans:3 * v, q:`${same} The ${nm} holds ${v} mL of water. How much does the ${bx} hold?`, slips:[{ x:2 * v, msg:`The ${nm} holds one third of the ${bx}, not half.` }, { x:v, msg:`The ${bx} is the same width all the way up, so it holds more.` }, { x:v / 3, msg:`The ${bx} holds more than the ${nm}.` }, { x:4 * v, msg:`It takes three ${nm}s, not four.` }], why:() => `${up}, so three ${nm}s fill it: 3 × ${v} = ${3 * v} mL.` }); }
  if(k === "tip"){ const v = level === "sweet" ? 5 * rnd(5, 40) : pick([2.5, 4.2, 7.5, 12.4, 15.5, 36.5]) * pick([1, 2]); return mk({ unit:"cm³", pre:`The ${nm} holds`, ans:v, q:`${same} The ${bx} has a volume of ${n1(3 * v)} cm³. What is the volume of the ${nm}?`, slips:[{ x:1.5 * v, msg:`The ${nm} holds one third of the ${bx}, not half.` }, { x:9 * v, msg:`The ${nm} holds less than the ${bx}.` }, { x:2 * v, msg:`That is the space left over. The ${nm} takes up one third.` }, { x:.75 * v, msg:"Divide by 3, not by 4." }], why:() => `${up}: ${n1(3 * v)} ÷ 3 = ${n1(v)} cm³.` }); }
  if(k === "many"){ const m = rnd(2, level === "sweet" ? 6 : 12); return mk({ int:true, unit:"", pre:"Answer =", post:`${nm}s`, ans:3 * m, hint:"Type a whole number.", q:`${same} The ${nm} is used to fill ${wordN(m)} of these ${bx === "box" ? "boxes" : "cans"} with sand. How many full ${nm}s of sand does it take?`, slips:[{ x:2 * m, msg:`The ${nm} holds one third of the ${bx}, not half.` }, { x:m, msg:`One ${nm} isn’t enough to fill one ${bx}.` }, { x:3, msg:`That fills one ${bx}. There are ${wordN(m)} of them.` }, { x:4 * m, msg:`It takes three ${nm}s for one ${bx}, not four.` }], why:() => `Three ${nm}s fill one ${bx}, so ${wordN(m)} take ${m} × 3 = ${3 * m}.` }); }
  if(k === "deep" || k === "deep2"){ const h = k === "deep" ? 3 * rnd(3, 9) : pick([9, 12, 13.5, 15, 16.5, 18, 21, 24]), c = k === "deep" ? 1 : 2; return mk({ unit:"cm", pre:"Depth =", ans:c * h / 3, q:`${same} The ${bx} is ${n1(h)} cm high. ${c === 1 ? `One full ${nm} of water is` : `Two full ${nm}s of water are`} poured into it. How deep is the water in the ${bx}?`, slips:[{ x:c * h / 2, msg:`The ${nm} holds one third of the ${bx}, not half.` }, { x:h, msg:`That is full. It takes three ${nm}s.` }, { x:(3 - c) * h / 3, msg:c === 1 ? "That is two thirds of the way up." : `That is the space above the water.` }, { x:c * h / 4, msg:"It is one third each time, not one quarter." }], why:() => `Each ${nm} fills one third of the ${bx}: ${n1(h)} ÷ 3 = ${n1(h / 3)} cm.${c === 2 ? ` Two of them: 2 × ${n1(h / 3)} = ${n1(2 * h / 3)} cm.` : ""}` }); }
  const v = pick([15, 20, 24, 32, 45, 60, 75, 120, 12.5, 18.4]), bl = s === "co" ? "cylinder" : "prism"; return mk({ unit:"cm³", pre:"Cut away =", ans:2 * v, q:`A ${nm} is carved out of a solid wooden ${bl}. They have the same base and the same height, like the ${nm} and the ${bx} in the picture. The ${bl} has a volume of ${n1(3 * v)} cm³. What volume of wood is cut away?`, slips:[{ x:v, msg:`That is the ${nm} that is left. The rest is cut away.` }, { x:1.5 * v, msg:`The ${nm} is one third of the ${bl}, not half.` }], why:() => `The ${nm} is one third of the ${bl}, so two thirds is cut away: ${n1(3 * v)} ÷ 3 × 2 = ${n1(2 * v)} cm³.` });
}
/* ---------- the area of the base is given ---------- */
/* the area of the base, written under the solid, with no lengths on the base */
const baseTag = t => (sp, E0) => { const F = E0.G.lv && E0.G.lv.F, u = E0.G.u, b = sp.find(s => s.k === "fb" || s.k === "fbase"); if(b) Object.assign(b, { fo:.55, so:1, ink:"#b45309" }); if(F) sp.push({ t:"tx", k:"Abt", x:(F.x0 + F.x1) / 2, y:F.y1 + u * 1.35, h:`area of the base ${t}`, fs:u, a:"middle", cls:"ui", c:"#92400e", o:1, z:3, halo:true }); };
function baseR(q, A){ const R = OT.derive(q); return Object.assign(R, { A:EXq(A, 0), At:n1(A), P:EXq(A * R.h.v, 0), V:EXq(A * R.h.v / 3, 0), val:A * R.h.v / 3, pv:A * R.h.v, Px:true, sur:false, keys:null }); }
function tBase(level, k0){
  const co = k0 ? k0 === "co" : Math.random() < .5, u = pick(["cm", "cm", "m"]), h = level === "sweet" ? rnd(4, 15) : pick([4.5, 5, 7.5, 8, 10, 10.5, 12, 13.5]), hi = level === "sweet" ? 90 : 120; let A, w;
  for(let t = 0; t < 200; t++){ if(co) A = rnd(10, hi); else { w = rnd(4, 10); A = w * w; } const x = co ? 2 * Math.sqrt(A / PIN) : w, v = A * h / 3; if(h / x < .6 || h / x > 1.5 || (level === "sweet" ? !Number.isInteger(v) : OT.dpOf(rd(v, 8)) > 1)) { A = 0; continue; } break; }
  if(!A) return null;
  const q = co ? { tab:2, k:"co", r:Math.sqrt(A / PIN), h, sl:"b", giv:"r", u } : { tab:2, k:"sq", w, d:w, h, sl:"b", u }, R = baseR(q, A), nm = tSh(q), bx = tBx(q), scn = { skip:["Lw*", "Ld*", "Lr*"] }, l = R.l.v;
  return ONE(tModel(q, R, "<ans", "solid", Object.assign({ cat:"vp-base", key:"base:" + q.k, only:["solid", "prism", "ans"], scn, unit:u + "³", pre:"Volume =", ans:A * h / 3, dp:null, q:`The base of this ${nm} has an area of <b>${n1(A)} ${u}²</b>. Find its volume.`, pic:tPic(q, "solid", { R, scn, fix:baseTag(`${n1(A)} ${u}²`) }),
    slips:[{ x:A * h, msg:`That fills the whole ${bx}. The ${nm} holds only one third of it.` }, { x:A * h / 2, msg:`A ${nm} holds one third of its ${bx}, not half.` }, { x:A * l / 3, msg:"That uses the slant height. The formula needs the perpendicular height." }, { x:A * rd(l, 1) / 3, msg:"That uses the slant height. The formula needs the perpendicular height." }, { x:A * A * h / 3, msg:`${n1(A)} ${u}² is already the area of the base: don’t square it.` }, { x:PIN * A * A * h / 3, msg:`${n1(A)} ${u}² is already the area of the base.` }, { x:PIN * A * h / 3, msg:"The π is already in the area of the base." }, { x:A / 3, msg:"Multiply by the height as well." }, { x:A + h, msg:"Multiply the area by the height, don’t add." }],
    why:() => `Volume = ⅓ × area of the base × perpendicular height: ⅓ × ${n1(A)} × ${n1(h)} = ${n1(A * h / 3)} ${u}³.` }, tEarly(level) ? tHf(q) : {})));
}
/* any shape of base: the area and both heights in words */
const NGA = { triangle:3, pentagon:5, hexagon:6, octagon:8 };
function tAny(level){
  const g = pick(["triangle", "pentagon", "hexagon", "hexagon", "octagon"]), n = NGA[g], u = pick(["cm", "cm", "m"]), h = pick(level === "sweet" ? [6, 9, 12, 15] : [7.5, 8, 10, 12, 13.5, 14]), A = pick(level === "sweet" ? [20, 24, 30, 35, 42, 54, 60] : [22.5, 27, 31.2, 40.5, 48, 63, 75]), v = A * h / 3; if(OT.dpOf(rd(v, 8)) > 1) return null;
  const l = Math.sqrt(h * h + A / (n * Math.tan(PIN / n))), S = OT.fx(l, 1), bs = `The base of a right pyramid is a regular ${g} with an area of ${n1(A)} ${u}².`;
  return ONE({ cat:"vp-base", key:"any", unit:u + "³", pre:"Volume =", ans:v, dp:null, q:`${bs} Its perpendicular height is ${n1(h)} ${u}, and its slant height is about ${S} ${u}. Find its volume.`,
    slips:[{ x:A * h, msg:"That is a prism with the same base and height. A pyramid holds one third of it." }, { x:A * h / 2, msg:"A pyramid holds one third of its prism, not half." }, { x:A * (+S) / 3, msg:"That uses the slant height. The formula needs the perpendicular height." }, { x:n * A * h / 3, msg:"The area is for the whole base already." }], why:() => `It is one third for any shape of base: ⅓ × ${n1(A)} × ${n1(h)} = ${n1(v)} ${u}³.` });
}
/* ---------- the area of the base first, then the volume ---------- */
function tVol(level, k0, o){
  o = o || {}; const k = k0 || pick(level === "sweet" || o.sl === "l" ? ["sq", "co"] : ["sq", "co", "re"]), sl = o.sl || (tEarly(level) ? k === "re" ? "h" : "b" : "h"), q = tQ(2, level, { set:Object.assign({ s2:k, slg:sl }, o.num ? { num:o.num } : {}), ok:x => x.sl === sl && (sl !== "l" || !!x.lg === (o.num === "any")) }); if(!q) return null;
  const R = OT.derive(q), u3 = u3O(R), P = tEarly(level) && sl === "b" ? tHf(q) : {}, c = { cat:sl === "l" ? "vp-sl" : R.co ? "vp-cone" : "vp-pyr", key:"v:" + k + sl + (R.sur ? "s" : ""), level };
  if(level === "sweet"){ const pi = R.co, A = exV(R.A), S = tSlips(q, R); return MULTI(tModel(q, R, "<ans", "solid", Object.assign(c, { ans:[A, R.val], e:pi ? [R.A, R.V] : null, dp:pi ? 1 : null, set:{ ans:"both", dp:1 }, labs:["Area of the base =", "Volume ="], units:[u2O(R), u3], q:`Find the area of the base, then the <b>volume</b> of this ${tNm(q)}.${pi ? " Give each answer to 1 decimal place." : ""}`, pic:tPic(q),
      slips:[R.co ? [{ x:2 * PIN * q.r, msg:"That is the distance around the circle. Its area is π × r²." }, { x:4 * A, msg:"That uses the diameter." }] : [{ x:4 * q.w, msg:"That is the perimeter of the base." }, { x:2 * q.w, msg:"The base is a square: side × side." }], S], nudges:pi ? [[], [{ x:rd(A, 1) * R.h.v / 3, msg:tEARLY }, { x:rd(A, 0) * R.h.v / 3, msg:tEARLY }]] : [[], []],
      why:() => tWork(q, R) + (pi ? ` On the calculator, ${exT(R.A)} ≈ ${OT.fx(A, 1)} and ${exT(R.V)} ≈ ${OT.fx(R.val, 1)}.` : "") }, P))); }
  return VQ(tModel(q, R, "<ans", "solid", Object.assign(c, { q:`Find the volume of this ${tNm(q)}.`, pic:tPic(q), slips:tSlips(q, R), nudges:R.sur ? [1, 2, 0].map(d => ({ x:exV(R.A) * rd(R.h.v, d) / 3, msg:"Very close: did you round the height before the end? Keep its square root in the calculator, and round only the answer." })) : [], why:dp => tWork(q, R, dp) }, P)), R);
}
/* ---------- which working? ---------- */
function tWhich(level){
  const co = Math.random() < .5, sl = level === "medium" || level === "spicy" ? "l" : "b", q = tQ(2, "sweet", { set:{ s2:co ? "co" : "sq", slg:sl, giv:co && level !== "sweet" ? "d" : "r" }, ok:x => x.sl === sl }); if(!q) return null;
  const R = OT.derive(q), w = n1(q.w || 0), r = n1(q.r || 0), h = n1(R.h.v), l = n1(R.l.v), u = R.u, bx = tBx(q), H = sl === "l" ? { o:`√(${l}² − ${co ? r : n1(q.w / 2)}²)`, v:R.h.v } : { o:h, v:R.h.v }, W = q.w || 0, rr = q.r || 0;
  const O = co ? [[`⅓ × π × ${r}² × ${H.o}`, rr * rr * H.v * PIN / 3, null], [`⅓ × π × ${r}² × ${l}`, rr * rr * R.l.v * PIN / 3, `${l} ${u} is the slant height. The formula needs the perpendicular height.`], q.giv === "d" ? [`⅓ × π × ${n1(2 * rr)}² × ${H.o}`, 4 * rr * rr * H.v * PIN / 3, `${n1(2 * rr)} ${u} is the diameter. Use the radius.`] : [`⅓ × 2 × π × ${r} × ${H.o}`, 2 * rr * H.v * PIN / 3, "2 × π × r is the distance around a circle. Its area is π × r²."], [`½ × π × ${r}² × ${H.o}`, rr * rr * H.v * PIN / 2, "A cone holds one third of its can, not half."]]
    : [[`⅓ × ${w}² × ${H.o}`, W * W * H.v / 3, null], [`⅓ × ${w}² × ${l}`, W * W * R.l.v / 3, `${l} ${u} is the slant height. The formula needs the perpendicular height.`], [`½ × ${w}² × ${H.o}`, W * W * H.v / 2, "A pyramid holds one third of its box, not half."], sl === "l" ? [`⅓ × ${w}² × √(${l}² − ${w}²)`, W * W * Math.sqrt(Math.max(0, R.l.v ** 2 - W * W)) / 3, `Inside, the triangle uses half of ${w} ${u}.`] : [`${w}² × ${H.o}`, W * W * H.v, "That is the whole box."]];
  if(sl === "l" && !co && R.l.v <= W) return null;
  return MC(tModel(q, R, sl === "l" ? "tri" : "solid", "solid", { cat:"vp-which", key:"which:" + q.k + sl, vals:O.map(x => x[1]), two:true, q:`Which working gives the volume of this ${tNm(q)}?`, pic:tPic(q), opts:O.map(x => x[0]), whys:O.map(x => x[2]), why:() => tWork(q, R) }));
}
/* ---------- spot the mistake ---------- */
function tMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(level === "sweet" ? ["half", "third", "slant"] : level === "mild" ? ["slant", "third", "dia", "half"] : level === "medium" ? ["slant", "dia", "deep", "round"] : ["deep", "round", "half2", "slantl"]);
  const M = (q, R, t, opts, only) => MC(tModel(q, R, "solid", "solid", { cat:"vp-mis", key:"m:" + k, two:true, only:only || null, q:t + " What went wrong?", pic:tPic(q), opts, why:() => tWork(q, R) }));
  if(k === "deep"){ const v = 80 * rnd(2, 9); return MC({ cat:"vp-mis", key:"m:deep", two:true, q:`A cone-shaped cup holds ${v} mL. It is filled to half of its depth, and ${who} says it holds ${v / 2} mL. What went wrong?`, opts:["The water is half as wide as well, so it is only ⅛ of the cup", "Nothing: that is right", "It is ¼ of the cup, because half of a half is a quarter", "It is ⅓ of the cup, because it is a cone"], why:() => `Half as deep is also half as wide, both ways: ½ × ½ × ½ = ⅛. ${v} ÷ 8 = ${v / 8} mL.` }); }
  if(k === "round"){ const q = tQ(2, "medium", { set:{ s2:"sq", slg:"l", num:"any" }, ok:x => !!x.lg }); if(!q) return null; const R = OT.derive(q), h0 = rd(R.h.v, 0), bad = exV(R.A) * h0 / 3; if(Math.abs(h0 - R.h.v) < .15) return null;
    return MC(tModel(q, R, "sl", "solid", { cat:"vp-mis", key:"m:round", two:true, q:`The perpendicular height of this pyramid is √${OT.vq(R.h.sq)} ${R.u}. ${who} rounds it to ${h0} ${R.u}, then finds a volume of ${n1(rd(bad, 1))} ${u3O(R)}. The answer is really ${OT.fx(R.val, 1)} ${u3O(R)}. What went wrong?`, pic:tPic(q), opts:["The height was rounded too early", "The third was left out", "It used the slant height", "It used the perimeter of the base"], why:() => `Keep the square root in the calculator, and round only the answer. ${tWork(q, R)}` })); }
  const co = k === "dia" ? true : Math.random() < .5, q = tQ(2, "sweet", { set:{ s2:co ? "co" : "sq", slg:k === "slantl" ? "l" : "b", giv:k === "dia" ? "d" : "r" }, ok:x => x.sl === (k === "slantl" ? "l" : "b") }); if(!q) return null;
  const R = OT.derive(q), At = co ? `π × ${n1(q.r)}²` : `${n1(q.w)}²`, h = n1(R.h.v), l = n1(R.l.v), u = R.u, bx = tBx(q), nm = tSh(q), F = t => `For the volume of this ${nm}, ${who} writes ${t}.`;
  if(k === "half" || k === "half2") return M(q, R, F(`½ × ${At} × ${h}`), [`A ${nm} holds one third of its ${bx}, not half`, "Nothing: that is right", `It should use ${l} ${u} instead of ${h} ${u}`, co ? "The radius should not be squared" : "The base should be 4 × " + n1(q.w)]);
  if(k === "third") return M(q, R, F(`${At} × ${h}`), [`That fills the whole ${bx}: take one third of it`, "Nothing: that is right", `It should use ${l} ${u} instead of ${h} ${u}`, `That fills the whole ${bx}: take half of it`]);
  if(k === "slant") return M(q, R, F(`⅓ × ${At} × ${l}`), [`${l} ${u} is the slant height: use ${h} ${u}`, "Nothing: that is right", "It should be ½, not ⅓", co ? "The radius should be doubled" : "The base should be 4 × " + n1(q.w)]);
  if(k === "slantl") return M(q, R, F(`⅓ × ${At} × ${l}`), [`${l} ${u} is the slant height: find the perpendicular height first`, "Nothing: that is right", "It should be ½, not ⅓", `The ${nm} has more than one slant height`]);
  return M(q, R, F(`⅓ × π × ${n1(2 * q.r)}² × ${h}`), [`${n1(2 * q.r)} ${u} is the diameter: halve it first`, "Nothing: that is right", `It should use ${l} ${u} instead of ${h} ${u}`, "It should be ½, not ⅓"]);
}
/* ---------- part of the way up ---------- */
function tDeep(level, k0){
  const k = k0 || pick(level === "medium" ? ["half", "half", "frac"] : ["three", "third", "back", "cut", "cut"]), co = k === "cut" ? Math.random() < .5 : true, q = tQ(2, "sweet", { set:{ s2:co ? "co" : "sq", slg:"h" }, u:"cm", ok:x => x.h / (x.r ? 2 * x.r : x.w) > .7 && x.h / (x.r ? 2 * x.r : x.w) < 1.4 }); if(!q) return null; const R = OT.derive(q);
  const pic = y => tPic(q, "part", { live:{ y }, fix:sp => { for(let i = sp.length - 1; i >= 0; i--) if(/^(Lh|Ld|hz)/.test(sp[i].k || "")) sp.splice(i, 1); }, aria:"A cone-shaped cup with water in it" }), md = o => tModel(q, R, "part", "part", Object.assign({ cat:"vp-deep", key:"deep:" + k, only:["solid", "part"], after:true, view:"Part of the way up", scn:{ skip:["Lh"] }, dp:null }, o));
  if(k === "frac") return MC(md({ row:true, keep:true, q:"This cone-shaped cup is filled to <b>half of its depth</b>. How much of the cup is full?", pic:pic(.5), opts:["½", "⅓", "¼", "⅛"], right:3, whys:["The top half of a cone is much wider than the bottom half.", "One third is how a whole cone compares with its can.", "The water is half as wide AND half as deep AND half as far from front to back.", null], why:() => "The water is half as deep, so it is half as wide, both ways as well: ½ × ½ × ½ = ⅛." }));
  const M8 = { half:[1, 2], three:[3, 4], third:[1, 3] }[k];
  if(M8){ const [a, b] = M8, m = pick(b === 2 ? [3, 5, 6, 8, 10, 12, 15, 25, 30] : b === 4 ? [2, 3, 5, 6, 10] : [2, 3, 5, 8, 10, 12]), T = m * b ** 3, w = { half:"half", three:"three quarters", third:"one third" }[k];
    return ONE(md({ live0:{ id:"part", v:{ y:a / b } }, tips:b === 2 ? null : { part:`Filled to ${w} of its depth, the water is ${w} as wide as well, both ways: ${a}/${b} × ${a}/${b} × ${a}/${b} = ${a ** 3}/${b ** 3} of the cup. Move the water up and down to compare.` }, unit:"mL", pre:"Water =", ans:m * a ** 3, q:`This cone-shaped cup holds ${n1(T)} mL when it is full. It is filled to <b>${w} of its depth</b>. How much water is in it?`, pic:pic(a / b), slips:[{ x:T * a / b, msg:"It isn’t as wide lower down. The water is smaller in all three directions." }, { x:T * a * a / b / b, msg:"That uses two directions: the water is smaller in all three." }, { x:T - m * a ** 3, msg:"That is the empty part." }, { x:T / 3, msg:"One third is how a whole cone compares with its can." }], why:() => `The water is ${w} as deep, and ${w} as wide both ways: ${a}/${b} × ${a}/${b} × ${a}/${b} = ${a ** 3}/${b ** 3} of the cup. ${a ** 3}/${b ** 3} of ${n1(T)} is ${n1(m * a ** 3)} mL.` })); }
  if(k === "back"){ const b = pick([2, 3]), d = b * pick([4, 5, 6, 7]), T = b ** 3 * pick([5, 10, 15, 20]); return ONE(md({ live0:{ id:"part", v:{ y:1 / b } }, tips:{ part:`The water is 1/${b} as deep and 1/${b} as wide, both ways: 1/${b} × 1/${b} × 1/${b} = 1/${b ** 3} of the cup. Move the water up and down to compare.` }, unit:"cm", pre:"Depth =", ans:d / b, q:`A cone-shaped cup is ${d} cm deep and holds ${T} mL. How deep is the water when there are ${T / b ** 3} mL in it?`, pic:"", slips:[{ x:d / b ** 3, msg:"The width changes as well as the depth." }, { x:d - d / b, msg:"That is from the water up to the top." }], why:() => `${T / b ** 3} mL is 1/${b ** 3} of the cup, and 1/${b} × 1/${b} × 1/${b} = 1/${b ** 3}. So the water is 1/${b} as deep: ${d} ÷ ${b} = ${n1(d / b)} cm.` })); }
  const nm = tSh(q), V0 = 8 * pick([3, 5, 6, 9, 12, 15, 20, 30]); return ONE({ cat:"vp-deep", key:"deep:cut", unit:"cm³", pre:"What is left =", ans:V0 * 7 / 8, dp:null, q:`A ${nm} of clay has a volume of ${V0} cm³. It is cut straight across, half of the way up, and the top is taken off. What is the volume of the part that is left?`, slips:[{ x:V0 / 8, msg:"That is the top that is taken off." }, { x:V0 / 2, msg:`The top half of a ${nm} is much thinner than the bottom half.` }, { x:V0 * 3 / 4, msg:"The top is smaller in all three directions: ½ × ½ × ½." }], why:() => `The top is a small ${nm}, half as high and half as wide both ways: ½ × ½ × ½ = ⅛ of it, ${V0 / 8} cm³. So ${V0} − ${V0 / 8} = ${V0 * 7 / 8} cm³ is left.` });
}
/* ---------- longer lengths ---------- */
function tDbl(level){
  const V0 = 10 * rnd(3, 15), T = { h:["The height of a cone is doubled, and its radius stays the same.", 2, [[8, "Only one length is doubled."], [4, "The height is there only once in ⅓ × π × r² × h."]], "The height is in the formula once: 2 times as big."], r:["The radius of a cone is doubled, and its height stays the same.", 4, [[2, "The radius is squared, so doubling it counts twice."], [8, "Only the radius is doubled, not the height."]], "The radius is squared: 2 × 2 = 4 times as big."],
    all:["Every length of a square pyramid is doubled.", 8, [[2, "All three directions are doubled."], [4, "That is for an area. A volume has three lengths in it."], [6, "2 × 2 × 2 is 8, not 6."]], "A volume has three lengths in it, and all of them are doubled: 2 × 2 × 2 = 8 times as big."], w3:["Each side of the base of a square pyramid is made 3 times as long, and its height stays the same.", 9, [[3, "Both sides of the base are 3 times as long."], [27, "The height stays the same."], [6, "3 × 3 is 9, not 6."]], "Both sides of the base are 3 times as long: 3 × 3 = 9 times as big."],
    mix:["The radius of a cone is halved, and its height is doubled.", .5, [[1, "The radius is squared, so halving it counts twice."], [2, "The radius is squared, so halving it makes a quarter."], [.25, "The height is doubled as well."]], "Half of the radius makes ½ × ½ = ¼, and twice the height makes 2 times: ¼ × 2 = ½."], mix2:["The radius of a cone is doubled, and its height is made 3 times as long.", 12, [[6, "The radius is squared, so doubling it counts twice."], [5, "Multiply, don’t add."], [7, "Multiply the two changes, don’t add them."], [36, "The height is there only once in ⅓ × π × r² × h."]], "Twice the radius makes 2 × 2 = 4 times, and the height makes 3 times: 4 × 3 = 12 times as big."] }, k = pick(level === "medium" ? ["h", "r", "r", "all"] : ["all", "w3", "mix", "mix2"]), [t, m, sl, w] = T[k];
  return ONE({ cat:"vp-dbl", key:"dbl:" + k, unit:"cm³", pre:"Volume =", ans:V0 * m, dp:null, q:`${t} Its volume was ${V0} cm³. What is it now?`, slips:sl.map(([x, msg]) => ({ x:V0 * x, msg })), why:() => `${w} ${n1(m)} × ${V0} = ${n1(V0 * m)} cm³.` });
}
/* ---------- in context: one solid ---------- */
const TCX = {
  tent:{ k:"sq", u:"m", L:[[1.5, 2], [2, 1.5], [2.4, 1.8], [1.8, 2.4], [3, 2.25], [2.7, 3.6]], t:"A tent is a square pyramid.", b:w => `Each side of its floor is ${w} m`, h:h => `it is ${h} m high in the middle`, a:"How much space is inside the tent?" },
  candle:{ k:"sq", u:"cm", L:[[3, 4], [4.5, 6], [6, 8], [2.5, 6], [3.6, 4.8], [7.5, 10], [5, 12]], t:"A candle is a square pyramid.", b:w => `Each side of its base is ${w} cm`, h:h => `it is ${h} cm high`, a:"How much wax is in it?" },
  glass:{ k:"sq", u:"mm", L:[[15, 20], [20, 15], [24, 18], [18, 24], [21, 28]], t:"A paperweight is a solid glass square pyramid.", b:w => `Each side of its base is ${w} mm`, h:h => `it is ${h} mm high`, a:"How much glass is in it?" },
  sand:{ k:"co", u:"m", L:[[4, 3], [2.4, 1.8], [4.8, 3.6], [3.2, 2.4], [1.6, 1.2], [2, 1.5]], t:"A pile of sand is a cone.", h:h => `it is ${h} m high`, a:"How much sand is in the pile?" },
  roof:{ k:"co", u:"m", L:[[1.5, 2], [1.8, 2.4], [2.4, 3.2], [2, 1.5], [3, 4]], t:"The roof of a round tower is a cone.", h:h => `it is ${h} m high`, a:"How much space is there under the roof?" },
  cheese:{ k:"co", u:"cm", L:[[3, 4], [4.5, 6], [6, 8], [2.5, 6], [3.6, 4.8]], t:"A chocolate is a solid cone.", h:h => `it is ${h} cm high`, a:"How much chocolate is in it?" }
};
function tCtx(level, c0, o){
  o = o || {}; const c = c0 || pick(Object.keys(TCX)), C = TCX[c], sl = o.sl || (tEarly(level) ? "b" : level === "medium" ? pick(["h", "l"]) : "l"), [a, h] = pick(C.L), q = C.k === "co" ? { tab:2, k:"co", r:a, h, sl, giv:tGiv(level), u:C.u } : { tab:2, k:"sq", w:rd(2 * a, 6), d:rd(2 * a, 6), h, sl, u:C.u }; if(!OT.okQ(q).ok) return null;
  const R = OT.derive(q), b = C.k === "co" ? `${q.giv === "d" ? `It is ${n1(2 * a)} ${C.u} across` : `Its radius is ${n1(a)} ${C.u}`}` : C.b(n1(q.w)), H = sl === "b" ? `Both of its heights are marked.` : "", t = `${C.t} ${b}${sl === "b" ? "." : `, and ${sl === "l" ? `its slant height is ${n1(R.l.v)} ${C.u}` : C.h(n1(h))}.`} ${H} ${C.a}`.replace(/ +/g, " ");
  return VQ(tModel(q, R, "<ans", "solid", Object.assign({ cat:"vp-ctx", key:"ctx:" + c, level, q:t, pic:tPic(q), slips:tSlips(q, R), why:dp => tWork(q, R, dp) }, sl === "b" ? tHf(q, `Click the <b>height</b> that this volume needs.`, "Click the height that this volume needs") : {})), R);
}
/* ---------- in context: share it out, and round the right way ---------- */
const dOf = (q, R) => q.giv === "d" ? `a diameter of ${n1(2 * q.r)} ${R.u}` : `a radius of ${n1(q.r)} ${R.u}`;
function cQ(c, level, o){
  o = o || {}; const C = OT.CTX[c];
  for(let t = 0; t < 400; t++){ const q = Object.assign({ tab:5, c, u:C.u, giv:C.melt ? "r" : o.giv || tGiv(level), sl:C.gv ? o.sl || "h" : "h" }, C.mk()); if(!OT.okQ(q).ok || o.ok && !o.ok(q, OT.derive(q))) continue; return q; }
  return null;
}
/* the working for a solid made of pieces: a line for each piece, then the total */
function pWorkO(q, R, dp){
  const u3 = u3O(R), rt = q.giv === "d" && q.r != null ? `The radius is ${n1(2 * q.r)} ÷ 2 = ${n1(q.r)} ${R.u}. ` : "", hw = q.sl === "l" ? `Perpendicular height² = ${n1(R.l.v)}² − ${n1(R.half.v)}² = ${OT.vq(q.h * q.h)}, so it is ${n1(q.h)} ${R.u}. ` : "", L = R.pt.map(p => `${p.nm}: ${p.t} = ${exT(p.a)}`).join(". "), sum = R.pt.map((p, i) => (i ? p.sg > 0 ? " + " : ` ${MINUS} ` : "") + exT(p.a)).join(""), tot = exT(R.V);
  return `${rt}${hw}${L}${R.pt.length > 1 ? `. ${R.pt[1].sg < 0 ? "Take away" : "Total"}: ${sum}${sum === tot ? "" : ` = ${tot}`}` : ""} ${u3}.`;
}
function tShare(level, c0){
  const c = c0 || pick(["sand", "cup", "wax"]), q = cQ(c, level, { sl:c === "sand" && level === "spicy" ? "l" : "h" }); if(!q) return null; const R = OT.derive(q), C = R.C, up = C.aft === "up", of = C.aft === "of", f = V => of ? Math.floor(q.rate / V + 1e-9) : up ? Math.ceil(V / q.rate - 1e-9) : Math.floor(V / q.rate + 1e-9), N = R.N, one = { trip:"trips", cup:"cups", candle:"candles" }[C.each], out = [], add = (x, msg) => { if(x !== N && x > 0 && !out.some(y => y.x === x)) out.push({ x, msg }); };
  add(up ? Math.floor(R.n) : Math.ceil(R.n), up ? `${OT.fx(R.n, 1)} loads are needed, so ${Math.floor(R.n)} would leave some sand behind. Round up.` : `There is enough for ${OT.fx(R.n, 1)}, so the last one would not be full. Round down.`);
  add(f(3 * R.val), "Did you leave out the third?"); add(f(1.5 * R.val), "It is one third, not half."); if(q.r){ add(f(4 * R.val), "That uses the diameter. Halve it first."); } if(q.sl === "l") add(f(R.val * R.l.v / q.h), "That uses the slant height. Find the perpendicular height first."); add(Math.round(R.val), "That is a volume. Now share it out.");
  return ONE(tModel(q, R, "<div", "solid", { cat:"vp-share", key:"share:" + c, int:true, unit:"", post:one, pre:"Answer =", ans:N, dp:null, set:{ ans:"both", dp:1 }, hint:"Type a whole number.", q:C.ask(q, dOf(q, R)), pic:tPic(q, "solid", { H:260 }), slips:out,
    why:() => `${pWorkO(q, R)}${R.pi ? ` That is about ${OT.fx(R.val, 1)} ${u3O(R)}${c === "cup" ? ", or the same number of millilitres" : ""}.` : ""} ${of ? `${n1(q.rate)} ÷ ${R.pi ? OT.fx(R.val, 1) : n1(R.val)}` : `${OT.fx(R.val, 1)} ÷ ${n1(q.rate)}`} ≈ ${OT.fx(R.n, 1)}, so ${N} ${one}. ${C.why}` }));
}
/* ---------- back from a volume ---------- */
function tBack(level, k0){
  const k = k0 || pick(level === "medium" ? ["h", "hc", "A", "h"] : ["r", "w", "l", "lc", "rdec", "hdec"]), S = (x, msg) => ({ x, msg }), u = pick(["cm", "cm", "m"]), M = o => ONE(Object.assign({ cat:"vp-back", key:"b:" + k, unit:u, dp:null }, o));
  if(k === "h" || k === "w"){ const w = rnd(3, 12), h = pick([5, 6, 7, 8, 9, 10, 12, 15]), V0 = w * w * h / 3; if(!Number.isInteger(V0) || w === h) return null;
    if(k === "h") return M({ pre:"Perpendicular height =", ans:h, q:`The volume of a square pyramid is ${n1(V0)} ${u}³. Each side of its base is ${w} ${u}. What is its perpendicular height?`, slips:[S(h / 3, "The pyramid is one third of its box, so multiply the volume by 3 first."), S(V0 / w, "Divide by the area of the base."), S(3 * V0 / w, `The base has an area of ${w} × ${w}.`), S(h / 9, "Multiply by 3, don’t divide.")], why:() => `The box around it holds 3 × ${n1(V0)} = ${n1(3 * V0)} ${u}³, and its base is ${w} × ${w} = ${w * w} ${u}². So the height is ${n1(3 * V0)} ÷ ${w * w} = ${h} ${u}.` });
    return M({ pre:"Side =", ans:w, q:`The volume of a square pyramid is ${n1(V0)} ${u}³, and its perpendicular height is ${h} ${u}. How long is each side of its base?`, slips:[S(w * w, "That is the area of the base. Take the square root."), S(Math.sqrt(V0 / h), "Multiply the volume by 3 first."), S(V0 / h, "Multiply the volume by 3 first, and take the square root at the end."), S(w * w / 2, "Take the square root, don’t halve."), S(w * w / 4, "Take the square root: the base is side × side.")], why:() => `Area of the base = 3 × ${n1(V0)} ÷ ${h} = ${w * w} ${u}², so each side is √${w * w} = ${w} ${u}.` }); }
  if(k === "A"){ const A = pick([18, 24, 25, 30, 36, 42, 45, 50, 60]), h = pick([4, 5, 6, 7.5, 8, 9, 10, 12]), V0 = A * h / 3; if(OT.dpOf(rd(V0, 8)) > 1) return null; const g = pick(["a cone", "a pyramid with six sides around its base", "a pyramid"]); return M({ unit:u + "²", pre:"Area of the base =", ans:A, q:`The volume of ${g} is ${n1(V0)} ${u}³, and its perpendicular height is ${n1(h)} ${u}. What is the area of its base?`, slips:[S(A / 3, "Multiply the volume by 3 first: it is only one third of the area of the base times the height."), S(V0 * h, "Divide by the height."), S(3 * V0 * h, "Multiply by 3, then divide by the height.")], why:() => `⅓ × area × ${n1(h)} = ${n1(V0)}, so area × ${n1(h)} = ${n1(3 * V0)}, and the area is ${n1(3 * V0)} ÷ ${n1(h)} = ${A} ${u}².` }); }
  if(k === "hc" || k === "r"){ const r = rnd(2, 9), h = pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]), b = r * r * h / 3; if(!Number.isInteger(b) || r === h) return null;
    if(k === "hc") return M({ pre:"Perpendicular height =", ans:h, q:`The volume of a cone is ${b}π ${u}³. Its radius is ${r} ${u}. What is its perpendicular height?`, slips:[S(h / 3, "Multiply by 3 first: the cone is one third of its can."), S(3 * b / r, "Square the radius: the base is π × r²."), S(3 * b / 4 / r / r, "Use the radius, not the diameter."), S(h * PIN, "The π is on both sides, so it cancels.")], why:() => `⅓ × π × ${r}² × h = ${b}π, so ${r * r} × h = ${3 * b} and h = ${3 * b} ÷ ${r * r} = ${h} ${u}.` });
    const D = Math.random() < .5; return M({ pre:D ? "Diameter =" : "Radius =", ans:D ? 2 * r : r, q:`The volume of a cone is ${b}π ${u}³, and its perpendicular height is ${h} ${u}. What is ${D ? "the <b>diameter</b>" : "the <b>radius</b>"} of its base?`, slips:[S(r * r, "That is the radius squared. Take the square root."), S((D ? 2 : 1) * Math.sqrt(b / h), "Multiply by 3 first: the cone is one third of its can."), S(D ? r : 2 * r, D ? "That is the radius. The diameter is twice as long." : "That is the diameter."), S(r * r / 2, "Take the square root, don’t halve.")], why:() => `⅓ × π × r² × ${h} = ${b}π, so r² = 3 × ${b} ÷ ${h} = ${r * r} and r = ${r} ${u}.${D ? ` The diameter is 2 × ${r} = ${2 * r} ${u}.` : ""}` }); }
  if(k === "l"){ const [a, h, l] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15], [8, 15, 17]]), w = 2 * a, V0 = w * w * h / 3; return M({ pre:"Slant height =", ans:l, q:`The volume of a square pyramid is ${n1(V0)} ${u}³. Each side of its base is ${w} ${u}. What is its <b>slant height</b>?`, slips:[S(h, "That is the perpendicular height. Now use the right triangle inside."), S(Math.hypot(h, w), `Inside, use half of ${w} ${u}.`), S(Math.hypot(h / 3, a), "Multiply the volume by 3 first.")], why:() => `Perpendicular height = 3 × ${n1(V0)} ÷ ${w}² = ${h} ${u}. Then slant height² = ${h}² + ${a}² = ${l * l}, so it is ${l} ${u}.` }); }
  if(k === "lc"){ const [a, h, l] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [9, 12, 15], [8, 15, 17]]), b = a * a * h / 3; return M({ pre:"Slant height =", ans:l, q:`The volume of a cone is ${n1(b)}π ${u}³. Its radius is ${a} ${u}. What is its <b>slant height</b>?`, slips:[S(h, "That is the perpendicular height. Now use the right triangle inside."), S(Math.hypot(h, 2 * a), "Use the radius, not the diameter."), S(Math.hypot(h / 3, a), "Multiply the volume by 3 first.")], why:() => `Perpendicular height = 3 × ${n1(b)} ÷ ${a}² = ${h} ${u}. Then slant height² = ${h}² + ${a}² = ${l * l}, so it is ${l} ${u}.` }); }
  const V0 = pick([50, 80, 100, 150, 200, 250, 300, 400, 500]);
  if(k === "rdec"){ const h = pick([6, 8, 9, 10, 12, 15]), r = Math.sqrt(3 * V0 / PIN / h); return M({ unit:"cm", pre:"Radius =", ans:r, dp:1, q:`A cone-shaped cup is ${h} cm deep, and it holds ${V0} mL. What is the radius of its top? Give your answer to 1 decimal place.`, slips:[S(2 * r, "That is the diameter."), S(r * r, "Now take the square root."), S(Math.sqrt(V0 / PIN / h), "Multiply by 3 first: the cone is one third of its can."), S(Math.sqrt(3 * V0 / h), "Divide by π as well.")], why:() => `1 mL is 1 cm³. ⅓ × π × r² × ${h} = ${V0}, so r² = 3 × ${V0} ÷ (π × ${h}) ≈ ${OT.fx(r * r, 3)} and r ≈ ${OT.fx(r, 1)} cm.` }); }
  const r = pick([3, 3.5, 4, 4.5, 5, 6]), h = 3 * V0 / PIN / r / r; if(h < 2.5 || h > 30) return null; return M({ unit:"cm", pre:"Perpendicular height =", ans:h, dp:1, q:`A cone holds ${V0} mL, and its radius is ${n1(r)} cm. How high is it? Give your answer to 1 decimal place.`, slips:[S(h / 3, "Multiply by 3 first: the cone is one third of its can."), S(3 * V0 / r / r, "Divide by π as well."), S(h / 4, "Use the radius, not the diameter."), S(3 * V0 / PIN / r, "Square the radius.")], why:() => `1 mL is 1 cm³. ⅓ × π × ${n1(r)}² × h = ${V0}, so h = 3 × ${V0} ÷ (π × ${n1(r)}²) ≈ ${OT.fx(h, 1)} cm.` });
}
/* =====================================================================
   SPHERES AND COMPOSITE SOLIDS (scope bal) — One Third (ENG.ont), tabs
   3, 4 and 5. The volume of a sphere and of half a sphere; the sphere,
   the cone and the can; which formula for each piece; add or take away;
   solids joined together, one piece at a time and then all at once;
   solids with a piece cut out; litres and millilitres; cups to fill;
   which working; spot the mistake; a longer radius; melted and made into
   something else; which holds the most; and back from a volume to a
   radius or a length.
   ===================================================================== */
/* a ball in the can that just fits it: the tool has three balls in a can, and this is one of them */
OT.CTX.vbq1 = { u:"cm", tk:true, aft:"part", mk:() => ({}), ask:() => "", fin:() => "", pc:q => [{ t:"cyl", id:"a", h:q.H, z:0, ci:1 }, { t:"ball", id:"b", a:-1, b:1, z:q.r, ci:2, hole:true }], pt:() => [["a", "The can", 1, "cyl", "H"], ["b", "The ball", -1, "ball"]] };
const oQ = (level, k, o) => tQ(3, level, Object.assign({ set:{ s3:k, num:level === "sweet" ? "whole" : pick(["whole", "dec", "any"]) }, ok:x => x.r <= 12 && (level === "sweet" || level === "mild" || OT.dpOf(4 * x.r ** 3) <= 1) }, o || {}));
const oModel = (q, R, stop, o) => tModel(q, R, stop, "solid", Object.assign({ only:["solid", "rad", "cut", "ball", "halfs", "dec"], tips:{ ball:(done, s) => done ? s + ` That is 4/3 × π × ${n1(q.r)}³.` : `Each thin pyramid is ⅓ × its base × ${q.giv === "d" ? "the radius" : n1(q.r)}. Together their bases are the whole surface. That is where 4/3 × π × radius³ comes from.` } }, o || {}));
function oWork(q, R){
  const r = n1(q.r), rt = q.giv === "d" ? `The radius is ${n1(2 * q.r)} ÷ 2 = ${r} ${R.u}. ` : "";
  return rt + (q.k === "sp" ? `Volume: 4/3 × π × ${r}³ = ${exT(R.V)} ${u3O(R)}.` : `Half of a sphere: ½ × 4/3 × π × ${r}³ = ${exT(R.V)} ${u3O(R)}.`);
}
function oSlips(q, R){
  const r = q.r, h = q.k === "he" ? .5 : 1, out = [], add = (b, msg) => out.push({ e:EXq(0, b), msg }), V0 = 4 / 3 * r ** 3 * h;
  if(h === .5){ add(4 / 3 * r ** 3, "That is the whole sphere. This is only half of one."); add(V0 / 2, "Did you halve twice?"); add(2 * r * r, "That is the area of its curved surface. A volume needs the radius cubed."); add(3 * r * r, "That is an area. A volume needs the radius cubed."); } else add(V0 / 2, "That is only half of the sphere.");
  add(4 * r * r * h, "That is an area: 4 × π × r². The volume is 4/3 × π × r³."); add(4 / 3 * r * r * h, "Cube the radius: r × r × r. Squaring it gives an area."); add(4 / 3 * 3 * r * h, `${n1(r)}³ is ${n1(r)} × ${n1(r)} × ${n1(r)}, not ${n1(r)} × 3.`); add(4 * r ** 3 * h, "Did you leave out the third? It is 4/3 × π × r³."); add(r ** 3 * h, "It is 4/3 × π × r³."); add(3 / 4 * r ** 3 * h, "The fraction is 4/3, not 3/4."); add((4 / 3 * r) ** 3 * h, "Only the radius is cubed, not the 4/3.");
  if(q.giv === "d"){ add(8 * V0, `${n1(2 * r)} ${R.u} is the diameter. The radius is ${n1(r)} ${R.u}.`); }
  out.push({ x:V0, msg:"Don’t forget the π." }); return out;
}
/* ---------- a sphere, and half of one ---------- */
const OTH = { sp:["Find the volume of this sphere.", "This ball is solid. Find its volume.", "Find the volume of this sphere."], he:["Find the volume of this half sphere.", "This bowl is half of a sphere. How much does it hold when it is full?"] };
function oSp(level, k0){
  const k = k0 || "sp", q = oQ(level, k, { u:pick(["cm", "cm", "mm"]) }); if(!q) return null; const R = OT.derive(q);
  return AREA(oModel(q, R, k === "sp" ? "ball" : "<halfs", { cat:k === "sp" ? "vs-sp" : "vs-half", key:k, level, e:R.V, unit:u3O(R), pre:"Volume =", q:k === "sp" ? pick(OTH.sp) : OTH.he[0], pic:tPic(q), slips:oSlips(q, R), why:() => oWork(q, R), exact0:true }));
}
const oHalf = level => oSp(level, "he");
/* ---------- the sphere, the cone and the can ---------- */
function oCan(level, k0){
  const k = k0 || pick(level === "sweet" ? ["ball", "ball", "cone"] : level === "mild" ? ["ball", "can", "gap", "cone"] : ["can", "gap", "three"]), r = rnd(3, 7), v = level === "sweet" ? 10 * rnd(2, 12) : pick([12, 15, 21, 25, 32, 45, 60, 75, 100, 120, 16.5]), q = { tab:3, k:"sp", r, giv:"r", u:"cm" }, R = OT.derive(q);
  const fit = "A ball just fits inside this can: it touches the top, the bottom and the side.", pq = { tab:5, c:"vbq1", r, H:2 * r, giv:"r", sl:"h", u:"cm" }, o = tModel(q, R, "canp", "canp", { cat:"vs-can", key:"can:" + k, only:["canp"], set:{ alt:true }, after:true, view:"Sphere, cone and can", scn:{ skip:["L*"] }, tips:{ canp:"The sphere fills two thirds of the can. A cone with the same base and the same height fills the last third." }, unit:"cm³", dp:null, pic:tPic(pq, "solid", { scn:{ skip:["L*", "D*"] }, H:240, aria:"A ball that just fits inside a can" }) });
  if(k === "ball") return ONE(Object.assign(o, { pre:"Ball =", ans:2 * v, q:`${fit} The can has a volume of ${n1(3 * v)} cm³. What is the volume of the ball?`, slips:[{ x:v, msg:"That is a cone in the can. A ball fills more of it: two thirds." }, { x:1.5 * v, msg:"The ball fills two thirds of the can, not half." }, { x:3 * v, msg:"There is some space around the ball." }, { x:2.25 * v, msg:"The ball fills two thirds of the can, not three quarters." }], why:() => `A ball fills two thirds of the can that just fits it: ${n1(3 * v)} ÷ 3 × 2 = ${n1(2 * v)} cm³.` }));
  if(k === "can") return ONE(Object.assign(o, { pre:"Can =", ans:3 * v, q:`${fit} The ball has a volume of ${n1(2 * v)} cm³. What is the volume of the can?`, slips:[{ x:4 * v, msg:"The ball fills two thirds of the can, not half." }, { x:4 * v / 3, msg:"The can is bigger than the ball." }, { x:6 * v, msg:"The ball is two thirds of the can, not one third." }], why:() => `The ball is two thirds of the can, so one third is ${n1(2 * v)} ÷ 2 = ${n1(v)} cm³, and the can is 3 × ${n1(v)} = ${n1(3 * v)} cm³.` }));
  if(k === "gap") return ONE(Object.assign(o, { pre:"Empty =", ans:v, q:`${fit} The can has a volume of ${n1(3 * v)} cm³. How much of the space in the can is empty?`, slips:[{ x:2 * v, msg:"That is the ball. The rest of the can is empty." }, { x:1.5 * v, msg:"The ball fills two thirds of the can, not half." }], why:() => `The ball fills two thirds of the can, so one third is empty: ${n1(3 * v)} ÷ 3 = ${n1(v)} cm³.` }));
  if(k === "cone") return ONE(Object.assign(o, { pre:"Ball =", ans:2 * v, q:`${fit} A cone with the same base and the same height as the can has a volume of ${n1(v)} cm³. What is the volume of the ball?`, slips:[{ x:v, msg:"The cone is one third of the can. The ball is two thirds." }, { x:3 * v, msg:"That is the can." }, { x:4 * v, msg:"The ball is two thirds of the can, and the cone is one third." }], why:() => `The cone is one third of the can and the ball is two thirds, so the ball is twice the cone: 2 × ${n1(v)} = ${n1(2 * v)} cm³.` }));
  const m = pick([2, 3, 4]), q3 = { tab:5, c:"balls", r, H:6 * r, giv:"r", sl:"h", u:"cm" }; return ONE({ cat:"vs-can", key:"can:three", unit:"cm³", pre:"Empty =", ans:v * m, dp:null, q:`${cap(wordN(m))} balls just fit in a can, one on top of the other. The can has a volume of ${n1(3 * v * m)} cm³. How much of the space in the can is empty?`, pic:m === 3 ? tPic(q3, "solid", { scn:{ skip:["L*", "D*"] }, H:250, aria:"Three balls that just fit in a can" }) : "", slips:[{ x:2 * v * m, msg:"That is the balls. The rest of the can is empty." }, { x:v, msg:"Each ball leaves one third of its own part of the can empty: one third of all of it." }, { x:1.5 * v * m, msg:"Each ball fills two thirds of its part of the can, not half." }], why:() => `Each ball fills two thirds of its own part of the can, so one third of the whole can is empty: ${n1(3 * v * m)} ÷ 3 = ${n1(v * m)} cm³.` });
}
/* ---------- which formula for each piece? ---------- */
const FOB = [["0", `<span class="nw">${IV("A")} × ${IV("h")}</span>`], ["1", `<span class="nw">⅓ × ${IV("A")} × ${IV("h")}</span>`], ["2", `<span class="nw">4/3 × π × ${IV("r")}³</span>`], ["3", `<span class="nw">½ × 4/3 × π × ${IV("r")}³</span>`]];
const FOW = ["area of the base × height", "⅓ × area of the base × height", "4/3 × π × radius³", "half of 4/3 × π × radius³"];
function jQ(level, c, o){ o = o || {}; return tQ(4, level, { set:Object.assign({ s4:"mix", num:level === "sweet" ? "whole" : pick(["whole", "dec"]), slg:o.sl || "h" }, o.set || {}), ok:x => x.c === c && (x.r || 0) <= 12 && (x.b || 0) <= 16 && (x.H || 0) <= 26 && (!o.sl || x.sl === o.sl) }); }
function oForm(level){
  const c = pick(level === "sweet" ? ["cyco", "cyhe", "bopy"] : level === "mild" ? ["cohe", "caps", "cyco", "tkco", "tkhe"] : ["caps", "tksp", "tkhe", "coco"]), q = jQ("sweet", c); if(!q) return null; const R = OT.derive(q), pic = { scn:{ skip:["L*", "D*", "V*"] }, H:260 };
  return SORTQ(tModel(q, R, "apart", "solid", { cat:"vs-form", key:"form:" + c, only:["solid", "side", "apart"], scn:{ skip:["L*", "D*", "V*"] }, pic:tPic(q, "solid", pic), q:`${SAYC[c]} Which formula does each piece need? ${IV("A")} is the area of the base.`, what:"piece", keep:true, nudge:"Is it the same all the way up? Does it come to a point? Is it round every way?", why:() => R.pt.map(p => `${p.nm}: ${FOW[p.fo]}`).join(". ") + "." }), R.pt.map(p => [p.nm + (p.k === "ball" && c === "caps" ? ", together" : ""), String(p.fo)]), FOB);
}
/* ---------- add or take away? ---------- */
const OPSQ = [["The volume of a silo: a cylinder with a cone on top", "y"], ["The wood in a block after a cone is drilled out of it", "n"], ["The space around a ball in a box", "n"], ["The ice-cream in a full cone, with half of a scoop on top", "y"], ["The wax in a candle with a round hollow in its top", "n"], ["What a tank holds: a cylinder with half of a sphere on each end", "y"], ["The stone in a post: a prism with a pyramid on top", "y"], ["The space left in a tube of three tennis balls", "n"], ["The metal in a bowl: a big half sphere with a smaller one hollowed out", "n"], ["The glass in a bead made of two cones joined at their bases", "y"]];
function oOps(level){ const a = shuffle(OPSQ.filter(x => x[1] === "y")), b = shuffle(OPSQ.filter(x => x[1] === "n")), m = pick([1, 2, 2, 3]), L = a.slice(0, m).concat(b.slice(0, 4 - m)); return SORTQ({ cat:"vs-ops", key:"ops" + m, what:"one", q:"Each solid is made of two or more pieces. Do you <b>add</b> their volumes, or <b>take one away</b> from the other?", nudge:"Is the second piece stuck on, or is it a space?", why:() => "Pieces that are stuck together are added. A hole, a hollow or a space around something is taken away." }, L, ["Add", "Take away"]); }
/* ---------- solids made of pieces ---------- */
const SAYC = { cyco:"This solid is a cylinder with a cone on top.", cyhe:"This solid is a cylinder with half of a sphere on top.", cohe:"This solid is a cone with half of a sphere on top.", caps:"This solid is a cylinder with half of a sphere on each end.", bopy:"This solid is a square prism with a pyramid on top.", coco:"This solid is two cones joined at their bases.", tkco:"A cone is cut out of this solid cylinder.", tkhe:"Half of a sphere is cut out of this solid cylinder.", tkpy:"A pyramid is cut out of this solid square prism.", tksp:"This ball just fits inside a box that is a cube." };
/* wrong volumes for a solid made of pieces */
function pSlipsO(q, R){
  const out = [], add = (e, msg) => { if(exV(e) > 1e-9) out.push({ e, msg }); }, A = (p, s, k) => EXq(p.a + (k == null ? 1 : k) * s.a, p.b + (k == null ? 1 : k) * s.b), V0 = R.V, tk = R.pt.length > 1 && R.pt[1].sg < 0, r = q.r;
  if(R.pt.length > 1){
    if(tk){ add(A(R.pt[0].a, R.pt[1].a), "That piece is cut out, so take it away."); add(R.pt[0].a, `That is ${lc(R.pt[0].nm)}. Take away ${lc(R.pt[1].nm)}.`); add(R.pt[1].a, `That is only ${lc(R.pt[1].nm)}.`); }
    else { R.pt.forEach(p => add(p.a, `That is only one piece: ${lc(p.nm)}.`)); add(A(R.pt[0].a, R.pt[1].a, -1), "The pieces are joined, so add them."); }
  }
  R.pt.forEach(p => { const s = p.sg;
    if(p.fo === 1){ add(A(V0, p.a, 2 * s), `${p.nm} is one third of ${q.b ? "a prism" : "a cylinder"} with the same base and height. Did you leave out the third?`); add(A(V0, p.a, .5 * s), `${p.nm} is one third of ${q.b ? "a prism" : "a cylinder"}, not half.`); }
    if(p.fo === 0) add(A(V0, p.a, -2 / 3), `${p.nm} is the same all the way up, so there is no third for it.`);
    if(p.fo === 3){ add(A(V0, p.a, s), "That uses a whole sphere. It is only half of one."); add(A(V0, EXq(0, 2 * r * r), s * 1), "Cube the radius for a volume, not square it."); }
    if(p.fo === 2){ add(A(V0, p.a, s), p.k === "ball" ? "That counts the sphere twice." : ""); add(A(V0, p.a, -.5 * s), p.k === "ball3" ? "Count every ball." : "That is only half of a sphere. The two halves make a whole one."); } });
  if(r && R.pt.some(p => p.fo >= 2)){ const E = R.pt.reduce((e, p) => A(e, p.fo >= 2 ? EXq(0, p.a.b / r) : p.a, p.sg), EXq(0, 0)); add(E, "Cube the radius: r × r × r. Squaring it gives an area."); }
  if(q.sl === "l" && R.l){ const p = R.pt.find(x => x.fo === 1); if(p) add(A(A(V0, p.a, -1), EXq(p.a.a * R.l.v / q.h, p.a.b * R.l.v / q.h)), `${n1(R.l.v)} ${R.u} is the slant height. Find the perpendicular height first.`); }
  if(!tk && r && !q.b){ add(A(V0, EXq(0, r * r)), "The circle where they join takes up no space."); }
  if(q.giv === "d" && r && !q.b){ const E = R.pt.reduce((e, p) => A(e, p.a, p.sg * (p.fo >= 2 ? 8 : 4)), EXq(0, 0)); add(E, `${n1(2 * r)} ${R.u} is the diameter. The radius is ${n1(r)} ${R.u}.`); }
  return out.filter(x => x.msg);
}
function pieceSlips(q, p){
  if(p.fo === 1) return [{ e:EXq(3 * p.a.a, 3 * p.a.b), msg:`It is one third of ${q.b ? "a prism" : "a cylinder"} with the same base and height.` }, { e:EXq(1.5 * p.a.a, 1.5 * p.a.b), msg:"It is one third, not half." }];
  if(p.fo === 0) return [{ e:EXq(p.a.a / 3, p.a.b / 3), msg:"It is the same all the way up, so there is no third." }, { e:EXq(0, 2 * (q.r || 0) * (q.H || 0)), msg:"That is the area of its side. The volume is the area of the base × height." }];
  const w = p.fo === 3 ? 1 : 2; return [{ e:EXq(0, p.a.b * (w === 1 ? 2 : .5)), msg:w === 1 ? "That is a whole sphere. It is only half of one." : "That is only half of the sphere." }, { e:EXq(0, p.a.b / q.r), msg:"Cube the radius, not square it." }, { e:EXq(0, 4 * q.r * q.r / (3 - w)), msg:"That is an area. The volume of a sphere is 4/3 × π × r³." }];
}
const PCL = { cyl:"Cylinder", cone:"Cone", half:"Half sphere", ball:"Sphere", box:"Prism", pyr:"Pyramid" };
function pLab(q, p){ return q.c === "coco" ? p.id === "a" ? "Lower cone" : "Upper cone" : q.c === "caps" && p.k === "ball" ? "Two half spheres" : q.c === "tksp" && p.k === "box" ? "Cube" : PCL[p.k]; }
/* a solid from the tool's fourth tab: every piece at Sweet, then only the total */
function oJoin(level, c, o){
  o = o || {}; const q = jQ(level, c, o); if(!q) return null; const R = OT.derive(q), tk = !!R.C.tk, u3 = u3O(R), pi = R.pi, cat = tk ? "vs-take" : "vs-add", ask = `${SAYC[c]} ${c === "tksp" ? "Find the volume of the space around the ball." : tk ? "Find the volume that is left." : "Find its volume."}`;
  const base = { cat, key:(tk ? "take:" : "add:") + c + q.sl, level, pic:tPic(q, "solid", { H:270 }) };
  if(level === "sweet"){ const e = R.pt.map(p => p.a).concat([R.V]), V1 = e.map(exV), S = pSlipsO(q, R); return MULTI(tModel(q, R, "<ans", "solid", Object.assign(base, { ans:V1, e, dp:pi ? 1 : null, set:{ ans:"both", dp:1 }, labs:R.pt.map(p => pLab(q, p) + " =").concat([tk ? "What is left =" : "Total ="]), units:e.map(() => u3), q:`${ask} Find each piece first.${pi ? " Give each answer to 1 decimal place." : ""}`,
      slips:R.pt.map(p => pieceSlips(q, p)).concat([S]), nudges:R.pt.map(() => []).concat([pi ? [{ x:rd(rd(V1[0], 1) + R.pt[1].sg * rd(V1[1], 1), 1), msg:tEARLY }] : []]), why:() => pWorkO(q, R) + (pi ? ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${OT.fx(exV(x), 1)}`).join(", ")}.` : "") }))); }
  return AREA(tModel(q, R, "<ans", "solid", Object.assign(base, { e:R.V, unit:u3, pre:"Volume =", q:ask, slips:pSlipsO(q, R), why:() => pWorkO(q, R), exact0:true })));
}
const oAdd = (level, c0) => oJoin(level, c0 || pick(level === "sweet" ? ["cyco", "bopy", "cyhe"] : level === "mild" ? ["cyco", "bopy", "cyhe", "cohe"] : level === "medium" ? ["caps", "cohe", "coco", "cyhe"] : ["cyco", "bopy", "caps"]), !c0 && level === "spicy" && Math.random() < .75 ? { sl:"l" } : {});
/* at Spicy a cone or a pyramid gives its slant height */
const oAddL = level => oJoin(level, pick(["cyco", "bopy"]), { sl:"l" });
const oTake = (level, c0) => oJoin(level, c0 || pick(level === "sweet" ? ["tkco", "tkpy"] : level === "mild" ? ["tkco", "tkhe", "tkpy"] : ["tksp", "tkhe", "tkco"]));
/* ---------- what it holds: millilitres and litres ---------- */
function oLit(level, c0){
  const c = c0 || pick(level === "mild" ? ["cream", "tank"] : ["silo", "tank", "cream"]), q = cQ(c, level); if(!q) return null; const R = OT.derive(q), mL = c === "cream", k = mL ? 1 : 1000, dp = mL ? 1 : 0, u = mL ? "mL" : "L", S = pSlipsO(q, R).map(x => ({ x:exV(x.e) * k, msg:x.msg }));
  if(!mL) S.push({ x:R.val, msg:"That is in cubic metres. 1 m³ holds 1000 litres." }, { x:R.val * 100, msg:"1 m³ holds 1000 litres, not 100." }, { x:R.val * 10, msg:"1 m³ holds 1000 litres, not 10." }, { x:R.val * 1e6, msg:"That is in millilitres. 1 m³ holds 1000 litres." }); else S.push({ x:R.val * 1000, msg:"1 cm³ holds 1 mL, so the number doesn’t change." }, { x:R.val / 1000, msg:"That is in litres. The question asks for millilitres." });
  return ONE(tModel(q, R, "<lit", "solid", { cat:"vs-lit", key:"lit:" + c, unit:u, pre:"Answer =", ans:R.val * k, dp, hint:mL ? null : "Give your answer to the nearest litre.", set:{ ans:"both", dp:mL ? 1 : 2 }, q:R.C.ask(q, dOf(q, R)) + (mL ? " Give your answer to 1 decimal place." : " Give your answer to the nearest litre."), pic:tPic(q, "solid", { H:270 }), slips:S, nudges:mL ? [] : [1, 2, 3].map(d => ({ x:rd(R.val, d) * 1000, msg:"Very close: did you round the cubic metres first? Multiply the calculator’s whole answer by 1000, then round." })),
    why:() => `${pWorkO(q, R)} That is about ${OT.fx(R.val, mL ? 1 : 3)} ${u3O(R)}, and ${mL ? "1 cm³ holds 1 mL" : "1 m³ holds 1000 litres"}: ${mL ? OT.fx(R.val, 1) : OT.fx(R.val * 1000, 0)} ${u}.` }));
}
/* cups filled from a bowl, or balls packed in a can */
function oShare(level){
  const q = cQ("bowl", level); if(!q) return null; const R = OT.derive(q), N = R.N, f = V => Math.floor(V / q.rate + 1e-9), out = [], add = (x, msg) => { if(x !== N && x > 0 && !out.some(y => y.x === x)) out.push({ x, msg }); };
  add(N + 1, `There is enough for ${OT.fx(R.n, 1)} cups, so the last one would not be full. Round down.`); add(f(2 * R.val), "The bowl is only half of a sphere."); add(f(8 * R.val), "That uses the diameter. Halve it first."); add(f(R.val / q.r), "Cube the radius, not square it."); add(Math.round(R.val), "That is how many millilitres it holds. Now share it out.");
  return ONE(tModel(q, R, "<div", "solid", { cat:"vs-share", key:"share:bowl", int:true, unit:"", post:"cups", pre:"Answer =", ans:N, dp:null, hint:"Type a whole number.", set:{ ans:"both", dp:1 }, q:R.C.ask(q, dOf(q, R)), pic:tPic(q), slips:out, why:() => `${pWorkO(q, R)} That is about ${OT.fx(R.val, 1)} mL. ${OT.fx(R.val, 1)} ÷ ${q.rate} ≈ ${OT.fx(R.n, 1)}, so ${N} cups. ${R.C.why}` }));
}
/* ---------- which working? ---------- */
function oWhich(level){
  const c = pick(level === "sweet" ? ["sp", "cyco"] : level === "mild" ? ["he", "cyhe", "tkco", "sp"] : ["cohe", "caps", "tkhe", "tksp"]);
  if(c === "sp" || c === "he"){ const q = oQ("sweet", c); if(!q || q.r < 3) return null; const R = OT.derive(q), r = n1(q.r), h = c === "he" ? "½ × " : ""; return MC(oModel(q, R, "solid", { cat:"vs-which", key:"which:" + c, calc:true, two:true, q:`Which working gives the volume of this ${c === "sp" ? "sphere" : "half sphere"}?`, pic:tPic(q), opts:[`${h}4/3 × π × ${r}³`, `${h}4/3 × π × ${r}²`, c === "sp" ? `4 × π × ${r}²` : `4/3 × π × ${r}³`, c === "sp" ? `4/3 × π × ${n1(2 * q.r)}³` : `½ × 4 × π × ${r}²`], whys:[null, "A volume needs the radius cubed.", c === "sp" ? "That is the surface area." : "That is a whole sphere.", c === "sp" ? "That uses the diameter." : "That is an area."], why:() => oWork(q, R) })); }
  const q = jQ("sweet", c); if(!q) return null; const R = OT.derive(q), [a, b] = R.pt, tk = b.sg < 0, s = tk ? " − " : " + ", x = tk ? " + " : " − ", big = { cone:`π × ${n1(q.r)}² × ${n1(q.h || q.H)}`, half:`4/3 × π × ${n1(q.r)}³`, ball:`½ × 4/3 × π × ${n1(q.r)}³` }[b.k], a2 = a.k === "cone" ? `π × ${n1(q.r)}² × ${n1(q[a.hk])}` : `⅓ × ${a.t}`;
  const O = [[a.t + s + b.t, null], [a.t + x + b.t, tk ? "It is cut out, so take it away." : "The pieces are joined, so add them."], [a.t + s + big, b.k === "cone" ? "A cone is one third of its cylinder." : b.k === "half" ? "It is only half of a sphere." : "It is a whole sphere."], [a2 + s + b.t, a.k === "cone" ? "A cone is one third of its cylinder." : `${a.nm} is the same all the way up, so there is no third for it.`]];
  return MC(tModel(q, R, "apart", "solid", { cat:"vs-which", key:"which:" + c, calc:true, q:`${SAYC[c]} Which working gives ${c === "tksp" ? "the volume of the space around the ball" : tk ? "the volume that is left" : "its volume"}?`, pic:tPic(q, "solid", { H:260 }), opts:O.map(z => z[0]), whys:O.map(z => z[1]), why:() => pWorkO(q, R) }));
}
/* ---------- a longer radius ---------- */
function oDbl(level, k0){
  const m = pick(level === "medium" ? [2, 2, 3] : [3, .5, 4, 2]), k = k0 || pick(["vol", "times"]), V0 = (m === .5 ? 40 : 10) * rnd(2, 12), w = { 2:"twice as long as", 3:"3 times as long as", 4:"4 times as long as", .5:"half as long as" }[m], q = { tab:3, k:"sp", r:pick([3, 4, 5]), giv:"r", u:"cm" }, R = OT.derive(q), M2 = o => tModel(q, R, "drag", "drag", Object.assign({ only:["solid", "drag"], keepDrag:true, after:true, view:"Change the radius" }, o));
  if(k === "times" && m >= 1){ const L = [m, m * m, m ** 3, 3 * m].filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b); if(L.length < 4) L.push(4 * m); L.sort((a, b) => a - b); return MC(M2({ cat:"vs-dbl", key:"dbl:t", row:true, keep:true, q:`One ball’s radius is ${w} another’s. How many times as big is its volume?`, opts:L.map(x => `${x} times`), right:L.indexOf(m ** 3), why:() => `The radius is cubed in 4/3 × π × r³, so the volume is ${m} × ${m} × ${m} = ${m ** 3} times as big.` })); }
  const a = V0 * m ** 3; return ONE(M2({ cat:"vs-dbl", key:"dbl:v", unit:"cm³", pre:"Volume =", ans:a, dp:null, q:`The volume of a ball is ${V0} cm³. Another ball’s radius is ${w} that one’s. What is its volume?`, slips:[{ x:V0 * m, msg:"The radius is cubed in 4/3 × π × r³, so changing it counts three times." }, { x:V0 * m * m, msg:"That is for an area. A volume has the radius in it three times." }, { x:V0 * m * 3, msg:`${n1(m)}³ is ${n1(m)} × ${n1(m)} × ${n1(m)}.` }], why:() => m === .5 ? `The radius is cubed, so half of the radius makes ½ × ½ × ½ = ⅛ of the volume: ${V0} ÷ 8 = ${n1(a)} cm³.` : `The radius is cubed, so the volume is ${m} × ${m} × ${m} = ${m ** 3} times as big: ${m ** 3} × ${V0} = ${n1(a)} cm³.` }));
}
/* ---------- melted, and made into something else ---------- */
function oMelt(level, c0){
  const c = c0 || pick(level === "medium" ? ["mbal", "mbal"] : ["mcon", "mbar", "mcon", "mbal"]), q = cQ(c, level); if(!q) return null; const R = OT.derive(q), N = Math.round(R.n), one = R.C.melt === "cone" ? "cones" : c === "mbal" ? "small balls" : "balls", B = R.big.a.b, s = R.one.a.b, out = [], add = (x, msg) => { if(x > 0 && Math.abs(x - N) > 1e-6) out.push({ x, msg }); };
  if(c === "mbal"){ add(q.r / q.r2, "The volume is what is shared out, not the radius."); add((q.r / q.r2) ** 2, "Cube the radius for a volume, not square it."); } if(c === "mcon"){ add(N / 3, "Did you leave out the third for the cone?"); add(3 * N, "Check the ball: it is 4/3 × π × r³."); add(N / 2, "Check the ball: it is a whole sphere."); add(4 / 3 * q.r ** 2 / s, "Cube the radius of the ball, not square it."); } if(c === "mbar"){ add(3 * N, "Check the balls: 4/3 × π × r³."); add(B / (4 / 3 * q.r2 ** 2), "Cube the radius of a ball, not square it."); add(N / 3, "The bar is a cylinder, so there is no third for it."); }
  if(Number.isInteger(r10(B))) add(B, "That is the metal, in terms of π. Now divide by the volume of one.");
  return ONE(tModel(q, R, "<div", "solid", { cat:"vs-melt", key:"melt:" + c, int:true, unit:"", post:one, pre:"Answer =", ans:N, dp:null, hint:"Type a whole number.", q:R.C.ask(q), pic:tPic(q, "solid", { H:230 }), slips:out,
    why:() => `The volume of metal stays the same. ${R.C.bar ? "The bar" : "The big ball"}: ${R.big.t} = ${exT(R.big.a)} cm³. One ${R.C.melt === "cone" ? "cone" : "small ball"}: ${R.one.t} = ${exT(R.one.a)} cm³. The π cancels: ${N} ${one}.` }));
}
/* back the other way: the size of what is made */
function oCast(level){
  const k = pick(["balls", "cone", "cube"]), u = "cm";
  if(k === "balls"){ const [R0, n, r] = pick([[6, 8, 3], [6, 27, 2], [9, 27, 3], [4, 8, 2], [10, 8, 5], [12, 64, 3], [3, 8, 1.5], [8, 64, 2]]); return ONE({ cat:"vs-melt", key:"cast:b", unit:u, pre:"Radius =", ans:r, dp:null, q:`A ball of clay with a radius of ${R0} cm is made into ${n} equal small balls. What is the radius of each one?`, slips:[{ x:R0 / n, msg:"It is the volume that is shared out, not the radius." }, { x:rd(R0 / Math.sqrt(n), 1), msg:"The radius is cubed in a volume: use the cube root, not the square root." }, { x:R0 ** 3 / n, msg:"That is the radius cubed. Take the cube root." }], why:() => `The volume is shared by ${n}. ${R0}³ ÷ ${n} = ${n1(R0 ** 3 / n)}, and the number whose cube is ${n1(R0 ** 3 / n)} is ${n1(r)}. So each radius is ${n1(r)} cm.` }); }
  if(k === "cone"){ const [r, r2, h] = pick([[3, 6, 3], [3, 3, 12], [6, 6, 24], [6, 12, 6], [3, 2, 27], [6, 8, 13.5], [4, 8, 4], [5, 10, 5], [2, 4, 2]]); return ONE({ cat:"vs-melt", key:"cast:c", unit:u, pre:"Perpendicular height =", ans:h, dp:null, q:`A metal ball with a radius of ${r} cm is melted and made into one cone with a radius of ${r2} cm. What is the perpendicular height of the cone?`, slips:[{ x:h / 3, msg:"The cone is ⅓ × π × r² × h: multiply by 3." }, { x:4 * r ** 3 / r2, msg:"Square the radius of the cone." }, { x:h / 4, msg:"Use the radius, not the diameter." }, { x:h * PIN, msg:"The π is on both sides, so it cancels." }], why:() => `The volume stays the same: 4/3 × π × ${r}³ = ${exT(EXq(0, 4 * r ** 3 / 3))} cm³. So ⅓ × ${r2}² × h = ${OT.exTxt(EXq(0, 4 * r ** 3 / 3)).replace("π", "")}, and h = ${n1(4 * r ** 3)} ÷ ${r2 * r2} = ${n1(h)} cm.` }); }
  const a = pick([4, 5, 6, 8, 10, 12]), r = Math.cbrt(3 * a ** 3 / 4 / PIN); return ONE({ cat:"vs-melt", key:"cast:q", unit:u, pre:"Radius =", ans:r, dp:1, q:`A cube of clay with sides of ${a} cm is rolled into one ball. What is the radius of the ball? Give your answer to 1 decimal place.`, slips:[{ x:Math.sqrt(3 * a ** 3 / 4 / PIN), msg:"Take the cube root, not the square root." }, { x:2 * r, msg:"That is the diameter." }, { x:a / 2, msg:"That ball would only just fit inside the cube, so it uses less clay." }, { x:Math.cbrt(3 * a ** 3 / 4), msg:"Divide by π as well." }, { x:Math.cbrt(a ** 3 / 4 / PIN), msg:"4/3 × π × r³: multiply by 3, then divide by 4π." }, { x:3 * a ** 3 / 4 / PIN, msg:"That is the radius cubed. Take the cube root." }], why:() => `The volume stays the same: ${a}³ = ${a ** 3} cm³. So r³ = ${a ** 3} × 3 ÷ (4 × π) ≈ ${OT.fx(3 * a ** 3 / 4 / PIN, 2)}, and r ≈ ${OT.fx(r, 1)} cm.` });
}
/* ---------- from the surface area ---------- */
function oArea(level){
  const r = pick(level === "medium" ? [3, 6, 9, 12] : [2, 4, 5, 7.5, 10]), S = 4 * r * r, e = EXq(0, S * r / 3), back = level === "spicy"; return AREA({ cat:"vs-area", key:"area", level, form:level === "medium" ? "pi" : undefined, e, unit:"cm³", pre:"Volume =", q:back ? `The surface area of a sphere is ${n1(S)}π cm². Find its <b>volume</b>.` : `The surface area of a sphere with a radius of ${n1(r)} cm is ${n1(S)}π cm². Find its <b>volume</b>.`, slips:[{ e:EXq(0, S * r), msg:"It is one third of the surface area × the radius, as for a pyramid." }, { e:EXq(0, S / 3), msg:"Multiply by the radius as well." }, { e:EXq(0, S * r / 2), msg:"One third, not half." }, { e:EXq(0, 4 / 3 * (2 * r) ** 3), msg:`That uses ${n1(2 * r)} cm, which is the diameter.` }, { e:EXq(0, 4 / 3 * r * r), msg:"Cube the radius for a volume." }], why:() => `${back ? `4 × π × r² = ${n1(S)}π, so r² = ${n1(r * r)} and r = ${n1(r)} cm. ` : ""}Volume = 4/3 × π × ${n1(r)}³ = ${exT(e)} cm³. (Or ⅓ × ${n1(S)}π × ${n1(r)}.)`, exact0:true });
}
/* ---------- spot the mistake ---------- */
function oMis(level){
  const who = pick(NAMESP), k = pick(level === "sweet" ? ["sq", "third"] : level === "mild" ? ["sq", "dia", "whole", "third"] : level === "medium" ? ["hid", "whole", "dia", "add"] : ["hid", "cubeall", "two", "round"]);
  if(["sq", "dia", "cubeall"].includes(k)){ const q = oQ("sweet", "sp"); if(!q || q.r < 3) return null; if(k === "dia") q.giv = "d"; const R = OT.derive(q), r = n1(q.r), M = (t, opts) => MC(oModel(q, R, "solid", { cat:"vs-mis", key:"m:" + k, two:true, q:`For the volume of this sphere, ${who} ${t} What went wrong?`, pic:tPic(q), opts, why:() => oWork(q, R) }));
    if(k === "sq") return M(`writes 4/3 × π × ${r}².`, ["A volume needs the radius cubed", "Nothing: that is right", "It should be ⅓, not 4/3", `It should be ${n1(2 * q.r)}, not ${r}`]);
    if(k === "dia") return M(`writes 4/3 × π × ${n1(2 * q.r)}³.`, [`${n1(2 * q.r)} ${R.u} is the diameter: halve it first`, "Nothing: that is right", "The radius should be squared", "It should be ⅓, not 4/3"]);
    return M(`works out (4/3 × π × ${r})³.`, [`Only the ${r} is cubed, not the 4/3 × π`, "Nothing: that is right", "Nothing should be cubed", `It should be ${n1(2 * q.r)}, not ${r}`]); }
  if(k === "round"){ const q = cQ("bowl", "sweet", { giv:"r" }); if(!q) return null; const R = OT.derive(q); if(R.n % 1 < .5) return null; return MC(tModel(q, R, "solid", "solid", { cat:"vs-mis", key:"m:round", two:true, q:`This bowl holds ${OT.fx(R.val, 0)} mL of soup. ${who} works out ${OT.fx(R.val, 0)} ÷ ${q.rate} ≈ ${OT.fx(R.n, 1)} and says that ${R.N + 1} cups of ${q.rate} mL can be filled to the top. What went wrong?`, pic:tPic(q), opts:[`The last cup would not be full: round down to ${R.N}`, "Nothing: that is right", "The bowl is a whole sphere", "It should be rounded to 1 decimal place"], why:() => `There is only enough soup for ${R.N} full cups. ${R.C.why}` })); }
  const c = { third:pick(["cyco", "bopy"]), whole:pick(["cyhe", "cohe"]), hid:pick(["cyco", "cyhe"]), add:"tkco", two:"caps" }[k], q = jQ("sweet", c); if(!q) return null; const R = OT.derive(q), [a, b] = R.pt, M = (t, opts) => MC(tModel(q, R, "apart", "solid", { cat:"vs-mis", key:"m:" + k, two:true, q:`${SAYC[c]} For its volume, ${who} ${t} What went wrong?`, pic:tPic(q, "solid", { H:260 }), opts, why:() => pWorkO(q, R) })), nb = lc(b.nm).replace(/^the /, "");
  if(k === "third") return M(`writes ${a.t} + ${b.t.replace("⅓ × ", "")}.`, [`The ${nb} is only one third of its ${q.b ? "prism" : "cylinder"}`, "Nothing: that is right", `The ${q.b ? "square" : "circle"} where they join should be taken away`, `The ${nb} is only half of its ${q.b ? "prism" : "cylinder"}`]);
  if(k === "whole") return M(`writes ${a.t} + 4/3 × π × ${n1(q.r)}³.`, ["It is only half of a sphere", "Nothing: that is right", "The radius should be squared", "The circle where they join should be taken away"]);
  if(k === "hid") return M(`adds the two volumes, then takes away π × ${n1(q.r)}², the circle where they join.`, ["A circle takes up no space, so there is nothing to take away", "Nothing: that is right", "It should be taken away twice", "It should be added, not taken away"]);
  if(k === "add") return MC(tModel(q, R, "apart", "solid", { cat:"vs-mis", key:"m:add", two:true, q:`${SAYC[c]} For the volume that is left, ${who} writes ${a.t} + ${b.t}. What went wrong?`, pic:tPic(q, "solid", { H:260 }), opts:["The cone is cut out, so take it away", "Nothing: that is right", "The cone should not have a third", "The cylinder should have a third"], why:() => pWorkO(q, R) }));
  return M(`writes ${a.t} + 2 × 4/3 × π × ${n1(q.r)}³.`, ["The two halves make only one sphere", "Nothing: that is right", "The two circles inside should be taken away", "The radius should be squared"]);
}
/* ---------- which holds the most? ---------- */
function oCmp(level){
  const r = pick([3, 4, 5, 6]), T = [[`A sphere with a radius of ${r} cm`, 4 / 3 * r ** 3, "Sphere"], [`A cone with a radius of ${r} cm and a height of ${3 * r} cm`, r ** 3, "Cone"], [`A cylinder with a radius of ${r} cm and a height of ${r} cm`, r ** 3, "Cylinder"], [`A half sphere with a radius of ${r + 1} cm`, 2 / 3 * (r + 1) ** 3, "Half sphere"], [`A cylinder with a radius of ${r - 1} cm and a height of ${2 * r} cm`, 2 * r * (r - 1) ** 2, "Cylinder"], [`A cone with a radius of ${2 * r} cm and a height of ${r} cm`, 4 / 3 * r ** 3, "Cone"]], L = shuffle(T).slice(0, 4), S = L.sort((a, b) => b[1] - a[1]); if(S[0][1] - S[1][1] < .05 * S[0][1]) return null;
  return MC({ cat:"vs-cmp", key:"cmp" + S[0][2], q:"Which of these has the largest volume?", opts:S.map(t => t[0]), why:() => S.map(t => `${t[2]}: ${exT(EXq(0, t[1]))} cm³`).join(". ") + "." });
}
/* ---------- back from a volume ---------- */
function oBack(level, k0){
  const k = k0 || pick(level === "medium" ? ["r", "r", "he", "dec"] : ["dec", "caps", "cohe", "tk", "he", "box"]), r = pick(level === "medium" ? [3, 6, 2, 9, 12] : [2, 3, 4, 5, 6, 9]), S = (x, msg) => ({ x, msg }), u = "cm", M = o => ONE(Object.assign({ cat:"vs-back", key:"b:" + k, unit:u, dp:null }, o)), P = b => exT(EXq(0, b));
  if(k === "r") return M({ pre:"Radius =", ans:r, q:`The volume of a sphere is ${P(4 * r ** 3 / 3)} cm³. What is its radius?`, slips:[S(r ** 3, "That is the radius cubed. Take the cube root."), S(2 * r, "That is the diameter."), S(rd(Math.sqrt(r ** 3), 1), "Take the cube root, not the square root."), S(r ** 3 / 3, "Take the cube root: which number times itself three times makes this?")], why:() => `4/3 × π × r³ = ${P(4 * r ** 3 / 3)}. Multiply by 3, then divide by 4π: r³ = ${r ** 3}, so r = ${r} cm.` });
  if(k === "he") return M({ pre:"Radius =", ans:r, q:`A bowl is half of a sphere. It holds ${P(2 * r ** 3 / 3)} cm³. What is its radius?`, slips:[S(r ** 3, "That is the radius cubed. Take the cube root."), S(rd(Math.cbrt(r ** 3 / 2), 1), "Half of a sphere is 2/3 × π × r³."), S(2 * r, "That is the diameter.")], why:() => `Half of a sphere is 2/3 × π × r³. So r³ = ${r ** 3}, and r = ${r} cm.` });
  if(k === "dec"){ const V0 = pick([50, 100, 200, 250, 500, 800, 1000, 1500]), x = Math.cbrt(3 * V0 / 4 / PIN), d = level === "spicy" && Math.random() < .5; return M({ pre:d ? "Diameter =" : "Radius =", ans:d ? 2 * x : x, dp:1, q:`The volume of a ball is ${V0} cm³. What is its ${d ? "<b>diameter</b>" : "radius"}? Give your answer to 1 decimal place.`, slips:[S(d ? x : 2 * x, d ? "That is the radius. The diameter is twice as long." : "That is the diameter."), S((d ? 2 : 1) * Math.sqrt(3 * V0 / 4 / PIN), "Take the cube root, not the square root."), S((d ? 2 : 1) * Math.cbrt(3 * V0 / 4), "Divide by π as well."), S((d ? 2 : 1) * Math.cbrt(V0 / 4 / PIN), "4/3 × π × r³: multiply by 3, then divide by 4π."), S(3 * V0 / 4 / PIN, "That is the radius cubed. Take the cube root.")], why:() => `4/3 × π × r³ = ${V0}, so r³ = 3 × ${V0} ÷ (4 × π) ≈ ${OT.fx(3 * V0 / 4 / PIN, 2)} and r ≈ ${OT.fx(x, d ? 2 : 1)} cm.${d ? ` The diameter is about ${OT.fx(2 * x, 1)} cm.` : ""}` }); }
  if(k === "caps"){ const a = pick([3, 6, 1.5]), H = rnd(4, 15), b = a * a * H + 4 * a ** 3 / 3; return M({ pre:"Length =", ans:H, q:`A gas bottle is a cylinder with half of a sphere on each end. Its radius is ${n1(a)} cm, and its volume is ${P(b)} cm³. How long is the <b>cylinder</b>?`, slips:[S(b / a / a, "Take away the two half spheres first."), S(H + 2 * a, "That is the whole bottle. The question asks for the cylinder."), S((b - 2 * a ** 3 / 3) / a / a, "There are two half spheres: they make a whole one."), S((b - 8 * a ** 3 / 3) / a / a, "Two half spheres make only one sphere.")], why:() => `The two half spheres: 4/3 × π × ${n1(a)}³ = ${P(4 * a ** 3 / 3)}. The cylinder: ${P(b)} − ${P(4 * a ** 3 / 3)} = ${P(a * a * H)}, so it is ${n1(a * a * H)} ÷ ${n1(a)}² = ${H} cm long.` }); }
  if(k === "cohe"){ const a = pick([3, 6]), h = rnd(a + 1, 3 * a), b = a * a * h / 3 + 2 * a ** 3 / 3; return M({ pre:"Height =", ans:h, q:`A spinning top is a cone with half of a sphere on top of it. They both have a radius of ${a} cm, and the volume of the top is ${P(b)} cm³. What is the perpendicular height of the <b>cone</b>?`, slips:[S(3 * b / a / a, "Take away the half sphere first."), S(h / 3, "The cone is ⅓ × π × r² × h: multiply by 3."), S(h + a, "That is the whole top. The question asks for the cone."), S(3 * (b - 4 * a ** 3 / 3) / a / a, "It is only half of a sphere.")], why:() => `Half sphere: ½ × 4/3 × π × ${a}³ = ${P(2 * a ** 3 / 3)}. Cone: ${P(b)} − ${P(2 * a ** 3 / 3)} = ${P(a * a * h / 3)}. So h = 3 × ${n1(a * a * h / 3)} ÷ ${a}² = ${h} cm.` }); }
  if(k === "tk"){ const a = pick([2, 3, 4, 5, 6]), h = 3 * rnd(1, 4), H = h + rnd(1, 6), b = a * a * H - a * a * h / 3; return M({ pre:"Depth =", ans:h, q:`A cylinder of wood has a radius of ${a} cm and a height of ${H} cm. A cone with the same radius is cut out of its top, and ${P(b)} cm³ of wood is left. How deep is the hole?`, slips:[S(h / 3, "The hole is a cone: multiply by 3."), S(3 * b / a / a, "That uses the wood that is left. Use what was cut out."), S(H - h, "That is the wood under the hole.")], why:() => `The whole cylinder is π × ${a}² × ${H} = ${P(a * a * H)}. Cut out: ${P(a * a * H)} − ${P(b)} = ${P(a * a * h / 3)}. So ⅓ × ${a}² × depth = ${n1(a * a * h / 3)}, and the depth is ${h} cm.` }); }
  const a = pick([4, 6, 8, 10, 12]), V1 = a ** 3; return M({ unit:"cm³", pre:"Volume =", ans:4 / 3 * PIN * (a / 2) ** 3, dp:1, q:`A box is a cube that holds ${V1} cm³. What is the volume of the biggest ball that fits inside it? Give your answer to 1 decimal place.`, slips:[S(4 / 3 * PIN * a ** 3, `${a} cm is the diameter of the ball. Halve it first.`), S(2 / 3 * V1, "Two thirds is for a ball in a can. In a cube there is more space around it."), S(4 / 3 * PIN * (a / 2) ** 2, "Cube the radius.")], why:() => `Each side of the box is ${a} cm, because ${a}³ = ${V1}. So the ball’s radius is ${a / 2} cm: 4/3 × π × ${a / 2}³ ≈ ${OT.fx(4 / 3 * PIN * (a / 2) ** 3, 1)} cm³.` });
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the area of the base and the height are given, and both
   heights are marked, so choose the right one; Mild, the area of the
   base first; Medium, the height from the slant height, answers in terms
   of π mixed in, millilitres, sharing out, back to a height; Spicy, every
   step together, solids melted into others, exact answers, and back to a
   radius or a slant height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tFill === "function") PLANS_Q.tip = {
  sweet:[tFill, L_(tBase, "sq"), tFill, L_(tVol, "sq"), tAny, L_(tBase, "co"), tWhich, L_(tVol, "co"), tMis, L_(tBase, "sq")],
  mild:[tFill, L_(tVol, "sq"), tWhich, L_(tVol, "co"), tBase, tCtx, tMis, L_(tVol, "co"), L_(tVol, "re"), tCtx],
  medium:[L_(tVol, "sq", { sl:"l" }), tBack, tDeep, L_(tVol, "co", { sl:"l" }), tShare, tMis, L_(tVol, "co"), tDbl, tCtx, tBack],
  spicy:[L_(tVol, null, { sl:"l", num:"any" }), tBack, tDeep, tShare, tDbl, L_(tVol, "co", { sl:"l", num:"any" }), tBack, tMis, tCtx, tBack]
};
if(typeof oSp === "function") PLANS_Q.bal = {
  sweet:[oCan, oSp, oForm, oOps, L_(oAdd, "bopy"), oSp, oWhich, L_(oAdd, "cyco"), oMis, L_(oTake, "tkco")],
  mild:[oSp, oForm, oHalf, oAdd, oCan, oTake, oMis, oWhich, oAdd, oLit],
  medium:[oSp, oAdd, oDbl, oTake, oLit, oBack, oArea, oMis, oShare, oMelt],
  spicy:[oAddL, oMelt, oBack, oTake, oDbl, oCast, oMis, oBack, lv0 => pick([oCmp, oArea])(lv0), oLit]
};
if(typeof mBoth === "function") PLANS_Q.ask = { sweet:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], mild:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], medium:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")], spicy:[mAsk, L_(mBoth, null, "c"), L_(mBoth, null, "f")] };        /* one job that covers, and one that fills */
if(typeof mArea === "function") PLANS_Q.area = { sweet:[mArea, mArea], mild:[mArea, mArea], medium:[mArea, mArea], spicy:[mArea, mArea] };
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
const geoOf = it => it.mq ? [it.mq.c || (it.mq.k === "sp" || it.mq.k === "he" || it.mq.k === "bo" ? "ball" : it.mq.r != null ? "co" : "py"), it.mq.r, it.mq.w || it.mq.b, it.mq.d, it.mq.h, it.mq.H].join(",") : null;
const MIXPAT = ["ask", "tip", "bal", "area", "ask", "tip", "bal", "area", "ask", "bal"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__VBQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["tip", "bal", "ask", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => { const it = tryMake(mk(k, f), true) || tryMake(mk(k, f), false); if(it && it.key) keys.add(it.key); return it; }).filter(Boolean); });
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
   THE MODEL ON THE BOARD: the tool's engine (One Third; Slant Heights
   for a surface area on the Mixed page), its steps, its board, and the cards it puts on top of it.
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
const AFTERS = { slh:["form", "same"], ont:["form", "drag"] };
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  const exact = MQ.form === "pi";                    /* an exact answer was asked for: the model stops there too */
  /* the slices play by themselves (auto), so they are part of the model; what follows the answer in a lesson isn't */
  const keep = st.filter((s, i) => i === 0 || (exact && (s.id === "dec" || s.id === "fin")) ? i === 0 : (only ? only.includes(s.id) : (!s.live || s.auto || live.includes(s.id) || s.id === "lenq") && !AFTERS[MQ.eng].includes(s.id) && !(MQ.hf && s.id === "which")));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; if(s.id === "lenq"){ s.id = "lenv"; s.t = "The pink edge"; s.tip = "It isn’t marked on the net. Which edge of the solid does it become when the net folds up?"; } });
  /* the slant height is given: the solid shows both of its heights, as the card does, so there is still something to choose */
  if(MQ.eng === "slh" && MQ.mq.sl === "l"){ const s0 = keep.find(s => s.id === "solid"); if(s0) s0.v = Object.assign({}, s0.v, { ln:{ h:1, l:1 } }); }
  /* choosing the height comes straight after the solid: every tab can have it, not only the first */
  const li = keep.findIndex(s => s.id === "lineq");
  if(live.includes("lineq") && li < 0){ const s0 = st.find(s => s.id === "solid"), at = Math.max(1, keep.indexOf(s0) + 1); keep.splice(at, 0, { id:"lineq", t:"Which height?", tip:"", w:[], dur:700, live:true, v:Object.assign({}, s0.v, { st:"home", plainL:true, ln:{ h:1, l:1, e:1 }, tri:false, known:[], hi:null }) }); }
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
  /* a slider that starts where the question is, not where the tool starts it */
  if(MQ && MQ.live0 && !E.S.live && E.ST[MS.step] && E.ST[MS.step].id === MQ.live0.id) E.S.live = Object.assign({}, MQ.live0.v);
  E.layoutBoard(); E.preDraw();
  try{ E.renderOverlay(); } catch(e){ if(window.__VBQ_DEBUG__) console.error(e); }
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
  const st = E && E.ST[MS.step]; if(!st || !st.auto) return;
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
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, t]) => B(i, v, t)).join("")}</div>`).join("")}</div>`;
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
  if(!MQ || !MQ.mq || !E || !boardLive(MQ.eng, "boardWrap") || E.ST[MS.step].id !== "lineq") return;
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
const CALC_KEY = "mmt.volumeBQuiz.calc";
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
  "vp-fill":"Three cones fill the can", "vp-base":"The area of the base is given", "vp-pyr":"Volume of a pyramid", "vp-cone":"Volume of a cone", "vp-sl":"Volume from the slant height", "vp-which":"Which working? (pyramids and cones)", "vp-mis":"Spot the mistake (pyramids and cones)",
  "vp-deep":"Part of the way up", "vp-dbl":"Longer lengths (pyramids and cones)", "vp-ctx":"Tents, candles and piles of sand", "vp-share":"Share it out, then round", "vp-back":"Back from a volume (pyramids and cones)",
  "vs-sp":"Volume of a sphere", "vs-half":"Volume of half a sphere", "vs-can":"The sphere, the cone and the can", "vs-form":"Which formula for each piece?", "vs-ops":"Add or take away?", "vs-add":"Volume of joined solids", "vs-take":"Volume with a piece cut out", "vs-lit":"Millilitres and litres", "vs-share":"Cups to fill",
  "vs-which":"Which working? (spheres and composite solids)", "vs-mis":"Spot the mistake (spheres and composite solids)", "vs-dbl":"A longer radius", "vs-melt":"Melted and made into something else", "vs-area":"From surface area to volume", "vs-cmp":"Which holds the most?", "vs-back":"Back from a volume (spheres and composite solids)",
  "vx-need":"Cover or fill: which formula?", "vx-both":"Cover it or fill it",
  "pc-tri":"One triangle of a pyramid", "pc-sa":"Surface area of a square pyramid", "pc-net":"From a net", "pc-row":"All the triangles at once", "pc-rect":"Surface area of a rectangular pyramid", "pc-cur":"Curved surface of a cone", "pc-cone":"Surface area of a closed cone", "pc-sec":"The sector a cone opens into", "pc-which":"Which working? (pyramids and cones)", "pc-ctx":"Tents, hats and roofs", "pc-mis":"Spot the mistake (pyramids and cones)", "pc-dbl":"Longer lengths (pyramids and cones)", "pc-back":"Back from an area (pyramids and cones)", "so-circ":"Spheres and circles", "so-sp":"Surface area of a sphere", "so-half":"Half spheres", "so-can":"The sphere and its can", "so-dbl":"A longer radius", "so-cover":"Which surfaces count?", "so-add":"Solids joined together", "so-lit":"Litres of paint", "so-which":"Which working? (spheres and joined solids)", "so-mis":"Spot the mistake (spheres and joined solids)", "so-cmp":"Which has more?", "so-back":"Back from an area (spheres and joined solids)"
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
  tip:{ sweet:`Three cones fill the can, and the area of the base is given. Both heights are marked: click the one you need, then find the volume. The model beside.`,
    mild:`The area of the base first: squares, rectangles and circles, sometimes with a diameter. Tents, candles and piles of sand. The model beside.`,
    medium:`The height from the slant height, a cup filled part of the way up, answers in terms of ${PIH} mixed in, trips and cups to count, and back to a height. The model on request.`,
    spicy:`Square roots, the top cut off, changed lengths, and backwards: from a volume to a radius, a side or a slant height. The steps come only after you check.` },
  bal:{ sweet:`A ball in its can, the volume of a sphere, which formula each piece needs, and solids made of two pieces, one piece at a time. The model beside.`,
    mild:`Half spheres, a diameter instead of a radius, pieces joined and pieces cut out, millilitres and litres. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, a longer radius, cups of soup, a ball melted into small ones, and back from a volume to a radius. The model on request.`,
    spicy:`The slant height is given, metal is melted into cones and balls, and backwards: a radius or a length from the whole volume. The steps come only after you check.` },
  mix:{ sweet:`Cover or fill? Choose the area or the volume, and the height it needs, for pyramids, cones, spheres and composite solids. The models beside.`, mild:`The same mix, a step harder: find the area of the base, or the slant height, first. The models beside.`,
    medium:`All of them, with answers in terms of ${PIH}, the height from the slant height, contexts and backwards. The models on request.`, spicy:`The hardest of all of them, covered and filled, forwards and backwards. The steps come only after you check.` }
};
const SUB = { tip:"Ten questions on the volumes of pyramids and cones.", bal:"Ten questions on the volumes of spheres, half spheres and composite solids.", mix:"Ten questions on the volumes of pyramids, cones, spheres and composite solids, with some surface areas of the same solids: cover, or fill?" };
const TOOLNM = { tip:"One Third", bal:"One Third", mix:"One Third, or Slant Heights for a surface area" };
const PREW = { tip:"Many questions start on the solid: <b>click the height you need</b>, and the answer box opens. ", bal:"", mix:"Some questions start on the solid: <b>click the height you need</b>, and the answer box opens. " };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLNM[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. ${PREW[CFG.scope]}At Medium you can ask for the model; at Spicy it comes after you check. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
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
window.__VBQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, needsLine, showHeight, heightTag, dropSteps, radify, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, vsL, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
