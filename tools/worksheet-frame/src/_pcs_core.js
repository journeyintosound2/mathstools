  /* =====================================================================
     PYRAMIDS, CONES AND SPHERES — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/area-b-quiz/build.py: the teaching tool's engine, cut from its tool-shell
     source and wrapped (ENG.slh); the quizzes' question makers; then ws/common.js
     and ws/pcs.js. Change a tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . pyramids-cones-and-spheres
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
  const HOOK = { $:() => null, hide:hideFor, scene:(sp, v, e, k) => sceneFor(sp, v, ENG[e], k), redraw:() => {}, wake:() => {}, keys:() => {}, on:() => {} };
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
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
  let MQ = null;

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
     THE PAPER (tools/area-b-quiz/ws/common.js): Pyramids, Cones and
     Spheres. The quizzes' question makers (above) give the
     figures, the answers and the working; this part sets them out on
     paper: figures at one scale in mm, a frame for every step at Sweet
     and Mild, lines from Medium, choices to circle, and an answer key
     that gives the working and the finished figure.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "") + "|" + JSON.stringify(it.mq || "");
  function freshIt(used, make){
    let last = null;
    for(let t = 0; t < 40; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; if(window.__ABQ_DEBUG__) console.error("make: " + e.message + (e.stack || "").split("\n").slice(1, 4).join("|")); }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      last = it;
      if(t < 12 && it.key && used.has("k:" + it.key)) continue;
      used.add(k); if(it.key) used.add("k:" + it.key); return it;
    }
    if(last){ used.add(sigOfIt(last)); return last; }
    return null;
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/ on the board\?/, "?").replace(/ \(Look before you calculate\.\)/, "");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* every figure at one scale, so its labels print the same size: mm for each unit of the picture */
  const SCALE = () => OPTS.density === "roomy" ? .21 : OPTS.density === "tight" ? .158 : .18;
  const mmSc = (h, k, maxW) => String(h || "").replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"/g, (m, a, vb) => {
    const v = vb.trim().split(/\s+/).map(Number); let s = k; if(maxW && v[2] * s > maxW) s = maxW / v[2];
    return `<svg class="pcPic ${a}" viewBox="${vb}" width="${(v[2] * s).toFixed(1)}mm" height="${(v[3] * s).toFixed(1)}mm"`; });
  const PICW = () => OPTS.density === "roomy" ? 80 : 88;
  const picP = (eng, mq, step, o) => mmSc(ePic(eng, mq, (o || {}).set, step, Object.assign({ W:400, H:200, u:14.5, pad:5 }, o || {})), SCALE() * ((o || {}).k || 1), (o || {}).maxW || PICW());
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${radify(html)}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${radify(h)}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${radify(h)}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* across the page: several steps, a card with no partner beside it, and everything in large print */
  const isFull = q0 => !!q0.full || !!q0.lone || OPTS.density === "roomy";
  /* a figure is drawn when the card is (its scale follows the spacing), once for each scale */
  const drawn = (q0, k, L) => { const f = q0[k]; if(typeof f !== "function") return f || ""; const c = q0.pics || (q0.pics = {}), id = k + OPTS.density + (f.length ? L : ""); return c[id] != null ? c[id] : (c[id] = f(L)); };
  function card(q0, n, o, key){
    OPTS = o;
    const L = lvl(q0), full = isFull(q0);
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? drawn(q0, "figKey", L) : drawn(q0, "fig", L);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && (q0.side || full)) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- answers on paper ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 34) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${radify(o.h)}</span></div>`).join("")}</div>`;
  /* a line of working with a box for every number: 9 × 3 → □ × □ */
  const SQX = `<span class="sqP">${BX("s")}²</span>`;
  /* (the 2 of 2 × π, the 4 of 4 × π and how many triangles there are belong to the rule: they stay) */
  const gaps = t => { let keep = ""; const s = String(t).replace(/^(2|4|8) × (?=π|½)/, m => { keep = m; return ""; }).replace(/^2 × (½ × )?(?=\d)/, m => { if(!keep && /½/.test(m)){ keep = m; return ""; } return m; }); return keep + s.replace(/(\d[\d.]*)²/g, SQX).replace(/(\d+(?:\.\d+)?)(?![^<]*>)/g, BX("s")); };
  const FRL = (lab, body, tail) => `<div class="frL ind">${lab ? `<span class="frN">${lab}</span><span>=</span>` : ""}${body}${tail || ""}</div>`;
  const UNP = u => `<span class="unP">${u}</span>`;
  const lineEl = c => `<span class="ln${c ? " " + c : ""}"></span>`;
  const linesOf = it => it.plines || it.lines;
  const typeW = f => f.t === "pi" ? "w" : "w";
  function fieldsP(it, L){
    const s = it.steps[0];
    return linesOf(it).map(l => `<div class="${L <= 1 ? "ptAns" : "mrow"} ind">${l.replace(/@F(\d+)@/g, (_, j) => L <= 1 ? BX(typeW(s.fields[+j])) : `<span class="ln sh"></span>`)}</div>`).join("");
  }
  const valKey = f => f.t === "pi" ? exT(f.e) : f.dp != null ? f.money ? f.ans.toFixed(2) : f.ans.toFixed(f.dp) : V(f.ans);
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    return linesOf(it).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${valKey(s.fields[+j])}</b>`)).join("&emsp;");
  }
  /* a question to work out: o.frame(L) gives the boxes for the working (Sweet, Mild); then lines */
  function fromF(it, o){
    o = o || {};
    const s = it.steps[0];
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : it.pic ? (() => mmSc(it.pic, SCALE())) : "", figKey:o.figKey || null,
      ans:o.ans || (L => { const f = o.frame && L <= 1 ? o.frame(L) : ""; return (f || wls(o.lines != null ? (typeof o.lines === "function" ? o.lines(L) : o.lines) : L <= 1 ? 1 : L === 2 ? 2 : 3)) + fieldsP(it, L); }),
      key:o.key || keyOf(it), why:o.whyKey != null ? o.whyKey : s.why() };
  }
  /* a choice: circle the letter (o.why: and say why; o.fix: then fix it) */
  function fromMC(it, o){
    o = o || {};
    const s = it.steps[0];
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : it.pic ? (() => mmSc(it.pic, SCALE())) : "", figKey:o.figKey || null,
      ans:o.ans || (L => mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (o.why && L >= 1 ? PLINE("Why:") : "") + (o.fix ? PLINE("Fix it:") + (L >= 2 ? wls(1) : "") : "")),
      key:o.key || keyOf(it), why:o.whyKey != null ? o.whyKey : s.why() };
  }
  const span9 = (q, o) => 1;
  /* fluency: six short ones */
  const fluP = (parts, one) => { const row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]})</span><span class="fQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln"></span>`}</div>`;
    const g = key => `<div class="fGrid ind">${parts.map((p, j) => row(p, j, key)).join("")}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join() }, full:true, cc:"drl", ask:"Quick ones. Draw a small sketch if it helps.", fig:"", body:g(false), bodyKey:g(true), ans:() => "", key:"", why:"" }; };
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .frL, .solL").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 14 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .93) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    const $ = id => document.getElementById(id);
    const setTypes = ts => c.types.forEach(T => { const on = ts.includes(T.k); $("k" + T.k).checked = on; $("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt($("n" + T.k).value, 10) > 0)) $("n" + T.k).value = T.n; });
    /* the sections of one lesson: the buttons above the problem types */
    document.querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => { setTypes(b.dataset.set ? b.dataset.set.split(",") : c.types.filter(T => !T.off).map(T => T.k)); PAGE.refreshNA(); PAGE.generate(true); }));
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { $("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ setTypes(URLP.get("types").split(",")); ch = true; }
      if(URLP.get("key") === "1"){ $("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => { let sec = []; return (level, i, n, opts, used) => {
    OPTS = opts; if(i === 0) sec = [];
    const q = fn(level, i, opts, used); if(q){ q.level = q.level || level; sec.push(q); }
    /* a half-width card left on its own goes across the page */
    if(i === n - 1){ const h = sec.filter(x => !x.full); if(h.length % 2) h[h.length - 1].lone = true; }
    return q; }; };
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
  /* =====================================================================
     PYRAMIDS, CONES AND SPHERES — the paper's sections (tools/area-b-quiz/
     ws/pcs.js). The order is the teaching tool's (Slant Heights): which
     height is which (A), the right triangle inside (B), another length to
     find (C), square pyramids (D), rectangular pyramids (E, Spicy only),
     the sector a cone opens into (F), cones (G), spheres and half spheres
     (H), which surfaces count (I), in context (J), spot the mistake (K),
     backwards (L), three to make at their true size: a tall cone, a wide
     cone and a square pyramid (M, off), and fluency (N, off).
     ===================================================================== */
  const shP = (q, step, o) => picP("slh", q, step, Object.assign({ aria:"The solid for this question", H:240 }, o || {}));
  const U2 = it => UNP(sU(it.R)), U1 = it => UNP(it.R.u);
  /* ---------- the working, one step on a line: at Sweet a box for every number, at Mild the steps are named ---------- */
  const lnS1 = () => lineEl("sh");
  /* Pythagoras for one length: nm, how it is squared, and how many numbers there are */
  function pyF(T, L, u, nm, half){
    const h0 = half ? FRL(half, L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), UNP(u)) : "";
    return h0 + FRL(`(${nm})²`, L === 0 ? `${SQX} ${T.sq2[2] === "+" ? "+" : "−"} ${SQX} = ${BX("w")}` : lineEl());
  }
  const halfOf = (q, T) => T.pl === "c" ? q.giv === "d" ? "Radius" : null : "Half of the side";
  function frameH(it, L){ const q = it.mq, T = it.R.T, nm = { l:"slant height", h:"perp. height", e:"slant edge", le:"slant height", b:q.k === "co" ? "radius" : "half of the side" }[q.find]; return pyF(T, L, it.R.u, nm, q.find === "b" ? null : halfOf(q, T)); }
  /* the slant heights a surface area needs, when only the perpendicular height is given */
  function slF(it, L){ const q = it.mq, R = it.R; if(q.sl !== "h" || !R.TT && !R.T) return ""; const TT = R.TT || [R.T];
    if(TT.length > 1) return L <= 1 ? TT.map(T => FRL(`Slant height, ${sN(T.pl === "y" ? R.w : R.d)} ${R.u} edge`, lineEl(), UNP(R.u))).join("") : "";
    return pyF(TT[0], L, R.u, "slant height", halfOf(q, TT[0])) + FRL("Slant height", L === 0 ? BX("w") : lnS1(), UNP(R.u)); }
  function frameP(it, L){ const f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)); return `<div class="fr2 one">` + slF(it, L) + f("Base", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("One triangle", `½ × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("Four triangles", `4 × ${BX("w")} = ${BX("w")}`) + `</div>`; }
  function frameC(it, L){ const q = it.mq, f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)), rad = q.giv === "d" && q.sl === "l" ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), U1(it)) : ""; return rad + slF(it, L) + (q.cl ? f("Curved surface", `π × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("Circle", `π × ${SQX} = ${BX("w")}`) : L === 0 ? FRL("Curved surface", `π × ${BX("s")} × ${BX("s")}`) : wls(1)); }
  function frameB(it, L){ const q = it.mq, f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)), rad = q.giv === "d" ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), U1(it)) : ""; return rad + (q.k === "sp" ? L === 0 ? FRL("Sphere", `4 × π × ${SQX}`) : wls(1) : q.k === "bo" ? L === 0 ? FRL("Half of a sphere", `2 × π × ${SQX}`) : wls(1) : f("Curved surface", `2 × π × ${SQX} = ${BX("w")}`) + f("Flat circle", `π × ${SQX} = ${BX("w")}`)); }
  const SHX = { cone:"Cone", cyl:"Cylinder", half:"Half sphere", ball:"Two half spheres", tri4:"Four triangles", tri8:"Eight triangles", box4:"Sides of the prism", sq:"Square", circ:"Circle", t1:"Two triangles (longer sides)", t2:"Two triangles (shorter sides)" };
  function frameX(it, L){ const R = it.R; return slF(it, L) + (R.on.length > 1 || L === 0 ? R.on.map(s => FRL(SHX[s.f], L === 0 ? `${gaps(s.t)} = ${BX("w")}` : lineEl(), U2(it))).join("") : wls(1)); }
  /* ---------- A: which height is which? ---------- */
  /* three lines on a solid, each with a letter on it. mk: the letter for h, l and e; key: the lines in their colours */
  const letF = (mk, key) => (sp, E0) => {
    const u = E0.G.u, C = { h:"#7c3aed", l:"#ea580c", e:"#0f766e" }, r = u * .72, co = E0.S.q.k === "co" || E0.S.R.r != null, L = ["h", "l", "e"].map(id => sp.find(s => s.k === "L" + id)); if(L.some(x => !x)) return;
    /* where on each line its letter goes: as far from the other letters, and the other lines, as it can be */
    const at0 = (s, t) => [s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t], far = (p, s) => { const d = [s.x2 - s.x1, s.y2 - s.y1], t = Math.max(0, Math.min(1, ((p[0] - s.x1) * d[0] + (p[1] - s.y1) * d[1]) / (d[0] * d[0] + d[1] * d[1]))); return Math.hypot(p[0] - s.x1 - d[0] * t, p[1] - s.y1 - d[1] * t); }, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), TT = [.4, .5, .6, .7, .8, .88];
    let best = null; TT.forEach(a => TT.forEach(b => (co ? [.4, .5, .6] : TT).forEach(c => { const P = [at0(L[0], a), at0(L[1], b), at0(L[2], c)], z = Math.min(D(P[0], P[1]), D(P[1], P[2]), D(P[0], P[2]), 2 * r * 1.5) + .5 * Math.min(r * 1.6, ...P.flatMap((p, i) => L.map((s, j) => i === j ? 1e9 : far(p, s)))); if(!best || z > best.z) best = { z, P }; })));
    ["h", "l", "e"].forEach((id, i) => { const p = best.P[i], c = id === "e" && co ? "#111827" : C[id]; if(key) L[i].c = c; sp.push({ t:"raw", k:"let" + id, o:1, z:4, svg:`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="${key ? c : "#334155"}" stroke-width="1.8"/><text x="${p[0].toFixed(1)}" y="${(p[1] + u * .34).toFixed(1)}" font-size="${(u * 1.02).toFixed(1)}" text-anchor="middle" class="mt" fill="${key ? c : "#0f172a"}">${mk[id]}</text>` }); });
  };
  /* both heights in plain ink, so that a colour doesn't choose for the student */
  const plainF = sp => sp.forEach(s => { if(/^(Lh|Ll|Vh|Vl)/.test(s.k || "")) s.c = "#334155"; });
  const HKIND = { sweet:["sq", "co", "sq", "co"], mild:["sq", "co", "re", "sq"], medium:["re", "co", "buoy", "sq"], spicy:["re", "buoy", "gem", "co"] };
  function wNameA(level, i, o, used){
    const L = shuffle(HKIND[level]).map(k => { const cx = ["buoy", "gem"].includes(k); for(let t = 0; t < 60; t++){ const q = cx ? sCtx(k, "sweet", { noRate:true, sl:"l" }) : sQ(1, "sweet", { set:{ s1:k, sf:"l", num:"whole" } }); if(!q) continue; const R = SH.derive(q), h = R.h.v, b = R.r != null ? 2 * R.r : Math.min(R.w, R.d); if(!cx && (h / b < .6 || h / b > 1.35)) continue; const sg = "A" + SH.qSig(q); if(used.has(sg) && t < 40) continue; used.add(sg); return { k, q, m:(a => ({ h:a[0], l:a[1], e:a[2] }))(shuffle(["a", "b", "c"])) }; } return null; }).filter(Boolean);
    const third = LVI[level] >= 1, co = x => ["co", "buoy"].includes(x.k);
    const pic1 = (x, key) => shP(x.q, "solid", { v:{ plainL:true, ln:{ h:1, l:1, e:1 } }, scn:{ skip:["Lw*", "Ld*", "Lr*", "LH*", "V*", "rim*"] }, fix:letF(x.m, key), H:220, W:300, u:13.5, maxW:40, k:.94 });
    const row = (n, x, id, key) => `<div class="hgR"><span>${n}</span>${key ? `<b class="cfK">${x.m[id]}</b>` : BX("s")}</div>`;
    const cell = (x, j, key) => `<div class="shC"><div class="shP">${pic1(x, key)}</div>${row("slant height", x, "l", key)}${row("perpendicular height", x, "h", key)}${third ? row(co(x) ? "radius" : "slant edge", x, "e", key) : ""}</div>`;
    return { it:{ q:"name" + i }, full:true, cc:"wsShade", ask:`Three lengths are drawn on each solid. Write the letter of the slant height and the perpendicular height${third ? ", and of the slant edge or the radius" : ""}. Then go over each slant height in colour.`, fig:"",
      body:() => `<div class="shR">${L.map((x, j) => cell(x, j, false)).join("")}</div>`, get bodyKey(){ return `<div class="shR">${L.map((x, j) => cell(x, j, true)).join("")}</div>`; }, ans:() => "", key:"", why:"The perpendicular height goes straight down inside. The slant height goes down the outside: down the middle of a face, or straight down a cone. A slant edge goes to a corner." };
  }
  /* ---------- B: the right triangle inside ---------- */
  const askP = (it, o) => () => shP(it.mq, "ask", o || {});
  function wTriB(level, i, o, used){
    if(level === "spicy" && i % 2 === 0){ const it = freshIt(used, () => hTwo(level, i % 4 ? "perp" : "edge")); return fromF(it, { fig:() => mmSc(it.pic, SCALE()), lines:3 }); }
    const k = i % 2 ? "co" : "sq", it = freshIt(used, () => { const x = hFind(level, "l", k); if(x) x.key = "B" + k + (x.mq.giv || "") + (x.R.sur ? "s" : ""); return x; });
    return fromF(it, { ask:paperText(it.q), fig:askP(it), figKey:askP(it, { v:{ tri:1, solved:true } }), frame:L => frameH(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- C: another length to find ---------- */
  const FLV = { sweet:["h", "h"], mild:["h", "b"], medium:["b", "h", "e"], spicy:["le", "b", "e"] };
  function wLenC(level, i, o, used){
    if(level !== "sweet" && i % 3 === 2){ const it = freshIt(used, () => hCtx(level)); return fromF(it, { ask:it.q, fig:`<div class="drawBox sk"></div>`, figKey:() => shP(it.mq, "ask", { v:{ tri:1, solved:true } }), lines:L => L <= 1 ? 2 : 2 }); }
    const f = at(level, i, FLV[level]), k = i % 2 && f !== "e" && f !== "le" ? "co" : "sq", it = freshIt(used, () => { const x = hFind(level, f, k); if(x) x.key = "C" + f + k + (x.R.sur ? "s" : ""); return x; });
    return fromF(it, { fig:askP(it), figKey:askP(it, { v:{ tri:1, solved:true, whole:f === "b" } }), frame:L => frameH(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- D: square pyramids ---------- */
  const goOver = level => level === "sweet" ? "Go over the height you need in colour. Then find" : level === "mild" ? "Draw the height of one triangle on the pyramid and find it. Then find" : "Find";
  /* one answer line on paper: the parts have lines of their own */
  const oneSA = (level, f) => { const x = f(level); if(!x) return null; if(x.steps[0].fields.length === 1) return x; const F = x.steps[0].fields, j = F.length - 1, y = Object.assign({}, x, { plines:[(x.plines || x.lines)[j].replace(/@F\d+@/, "@F0@")], steps:[Object.assign({}, x.steps[0], { fields:[F[j]] })] }); return y; };
  function wPyrD(level, i, o, used){
    if(level === "sweet" && i % 3 === 2){ const it = freshIt(used, () => pNet(level)); return fromF(it, { fig:() => shP(it.mq, "net", { H:290, maxW:62 }), frame:L => frameP(it, L), lines:1 }); }
    if(level !== "sweet" && i % 3 === 2){ const it = freshIt(used, () => pRow(level)); return fromF(it, { fig:() => mmSc(it.pic, SCALE() * .86), lines:L => L <= 1 ? 1 : 2 }); }
    const it = freshIt(used, () => { const x = oneSA(level, z => pSA(z, i % 2 && LVI[z] ? "dec" : null)); if(x) x.key = "D" + (x.R.sur ? "s" : "e") + x.R.w; return x; }), dp = it.steps[0].fields[0].dp;
    return fromF(it, { ask:goOver(level) + ` the surface area of this square pyramid.${dpQ(dp)}`, fig:() => shP(it.mq, "solid", it.mq.sl === "l" ? Object.assign({ fix:plainF }, bothV) : {}), figKey:() => shP(it.mq, "solid", { v:{ ln:{ h:1, l:1 }, known:["x"] } }), frame:L => frameP(it, L), lines:L => L <= 1 ? 1 : 3 });
  }
  /* ---------- E: rectangular pyramids (Spicy only: Pythagoras twice) ---------- */
  function wRectE(level, i, o, used){
    const roof = i % 2 === 1, it = freshIt(used, () => { const x = roof ? xSA("pc-ctx", "spicy", "roof") : pRect("spicy"); if(x) x.key = "E" + (roof ? "r" : "") + x.R.w; return x; }), q = it.mq;
    return fromF(it, { full:true, cc:"wsCtx", ask:roof ? it.q : it.q, fig:() => shP(q, "solid", {}), frame:null, ans:L => FRL(`Slant height for the ${sN(it.R.w)} ${it.R.u} edges`, lineEl(), U1(it)) + FRL(`Slant height for the ${sN(it.R.d)} ${it.R.u} edges`, lineEl(), U1(it)) + wls(2) + fieldsP(it, L) });
  }
  /* ---------- F: the sector a cone opens into ---------- */
  const SLV = { sweet:["rad", "arc"], mild:["arc", "rad"], medium:["ang", "arc"], spicy:["back", "backh"] };
  function wSecF(level, i, o, used){
    const k = at(level, i, SLV[level]), it = freshIt(used, () => { const x = cSec(level === "sweet" && k === "arc" ? "mild" : level, k); if(x) x.key = "F" + k + (x.mq ? x.mq.r : ""); return x; });
    if(!it.mq) return fromF(it, { fig:`<div class="drawBox sk"></div>`, lines:2, figKey:"" });
    return fromF(it, { ask:it.q.replace("This cone is cut", "Imagine that this cone is cut"), fig:() => shP(it.mq, "solid", bothV), figKey:() => shP(it.mq, k === "ang" ? "frac" : "arc", { H:260, maxW:70 }), frame:L => k === "arc" ? L === 0 ? FRL("Curved edge", `2 × π × ${BX("s")}`) : wls(1) : k === "ang" ? wls(1) : "", lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- G: cones ---------- */
  function wConeG(level, i, o, used){
    const cl = i % 2 === 1, it = freshIt(used, () => { const x = oneSA(level, z => cl ? cSA(z, LVI[z] >= 2 && i % 4 > 1 ? "any" : null) : cCur(z, LVI[z] >= 2 && i % 4 > 1 ? "any" : null)); if(x) x.key = "G" + cl + (x.R.sur ? "s" : "") + (x.form || ""); return x; }), f = it.steps[0].fields[0];
    return fromF(it, { ask:goOver(level).replace("the height of one triangle on the pyramid", "the slant height on the cone").replace("the height you need", "the length you need") + (cl ? " the surface area of this <b>closed</b> cone." : " the area of the <b>curved surface</b> of this cone.") + (f.t === "pi" ? FORMQ.pi : dpQ(f.dp)), fig:() => shP(it.mq, "solid", it.mq.sl === "l" ? Object.assign({ fix:plainF }, bothV) : {}), figKey:() => shP(it.mq, "solid", { v:{ ln:{ h:1, l:1 }, known:["x"] } }), frame:L => frameC(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- H: spheres and half spheres ---------- */
  const BLV = { sweet:["sp", "bo"], mild:["sp", "he"], medium:["he", "sp"], spicy:["he", "bo"] };
  function wBallH(level, i, o, used){
    if(i % 3 === 2){ const it = freshIt(used, () => level === "sweet" || level === "mild" ? bCirc(level) : bDbl(level)); if(it.steps[0].t === "mc") return fromMC(it, { fig:"" }); return fromF(it, { fig:it.pic ? () => mmSc(it.pic, SCALE() * .9) : "", lines:1 }); }
    const k = at(level, i, BLV[level]), it = freshIt(used, () => { const x = k === "sp" ? bSA(level) : bHalf(level, k); if(x) x.key = "H" + k + x.mq.r + x.mq.giv; return x; });
    return fromF(it, { fig:() => shP(it.mq, "solid", { H:210 }), frame:L => frameB(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- I: which surfaces count? ---------- */
  const ILV = { sweet:["silo", "post"], mild:["buoy", "silo", "gem"], medium:["gas", "buoy", "silo"], spicy:["buoy", "gas", "silo"] };
  const NMC = { silo:["Tick the surfaces that are painted.", "What area is painted?"], buoy:["Tick the surfaces that are painted.", "What area is painted?"], gas:["Tick the surfaces that are painted.", "What area is painted?"], gem:["Tick the surfaces that are polished.", "What area is polished?"], post:["Tick the surfaces that are varnished.", "What area is varnished?"] };
  function wCoverI(level, i, o, used){
    const c = at(level, i, ILV[level]), it = freshIt(used, () => { const x = xSA("so-add", level, c, { pre:false }); if(x) x.key = "I" + c; return x; }), R = it.R, sf = shuffle(R.sf), row = key => `<div class="ticks ind">${sf.map(s => `<span class="nw2">${key ? `<b class="cfK">${s.on ? "✓" : "✗"}</b>` : BX("s")} ${lc(s.nm)}</span>`).join("")}</div>`, q0 = it.q.replace(NMC[c][1], NMC[c][0] + " " + NMC[c][1]);
    return fromF(it, { full:true, cc:"wsCtx", ask:q0, fig:() => shP(it.mq, "solid", Object.assign({ H:300, k:.92 }, it.mq.sl === "l" && it.mq.h != null ? bothV : {})), figKey:() => shP(it.mq, "cover", { H:300, k:.92, scn:{ skip:["hidn"] } }),
      ans:L => row(false) + (L <= 1 ? frameX(it, L) : wls(3)) + fieldsP(it, L), key:row(true) + keyOf(it) });
  }
  /* ---------- J: in context ---------- */
  const JLV = { sweet:["tent", "dome", "hat"], mild:["lsilo", "hat", "tent"], medium:["lgas", "ctent", "lsilo"], spicy:["croof", "lsilo", "lgas"] };
  function wCtxJ(level, i, o, used){
    const c = at(level, i, JLV[level]), it = freshIt(used, () => { const x = c[0] === "l" ? bLit(level, c.slice(1)) : c === "ctent" || c === "croof" ? pCost(level, c.slice(1)) : xSA("pc-ctx", level, c, { pre:false }); if(x) x.key = "J" + c; return x; }), lit = c[0] === "l", cost = c[0] === "c";
    return fromF(it, { full:true, cc:"wsCtx", ask:L => it.q + (L >= 2 ? " Draw a sketch first." : ""), fig:L => L <= 1 ? shP(it.mq, "solid", Object.assign({ H:270 }, it.mq.sl === "l" && it.mq.h != null ? bothV : {})) : `<div class="drawBox sk"></div>`, figKey:() => shP(it.mq, "solid", { H:270, v:it.mq.h != null && !it.R.C.rect ? { ln:{ h:1, l:1 } } : {} }),
      ans:L => (L <= 1 ? frameX(it, L) + (lit ? FRL("Area", L === 0 ? BX("w") : lineEl(), U2(it)) + FRL("Litres", L === 0 ? `${BX("w")} ÷ ${BX("s")} = ${BX("w")}` : lineEl()) : cost ? FRL("Cost", lineEl()) : "") : wls(4)) + fieldsP(it, L) });
  }
  /* ---------- K: spot the mistake ---------- */
  function wMisK(level, i, o, used){ const f = [pMis, bMis, hMis][i % 3], it = freshIt(used, () => f(level)); return fromMC(it, { fix:true, fig:it.pic ? () => mmSc(it.pic, SCALE() * .86) : "" }); }
  /* ---------- L: backwards (Medium or Spicy) ---------- */
  function wBackL(level, i, o, used){ const f = i % 2 ? bBack : pBack, it = freshIt(used, () => f(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:"", lines:L => L <= 2 ? 3 : 4 }); }
  /* ---------- M: three to make, a page each, at their true size: cut, roll or fold, glue ---------- */
  const MM = 10, TAB = 8, AT = 5;                         /* 1 cm is 10 mm; a glue tab is 8 mm deep; the small tabs on a curved edge 5 mm */
  /* both cones use exactly the same amount of card for the curved surface, 30π cm²: one stands tall, one is wide */
  const MK = { tall:{ r:2.5, l:12, nm:"tall cone" }, wide:{ r:4, l:7.5, nm:"wide cone" }, pyr:{ b:6, l:5, h:4, nm:"square pyramid" } };
  const pf = p => p[0].toFixed(3) + "," + p[1].toFixed(3);
  function svgCone(kind, L, k){
    k = k || 1; const T = MK[kind], R = T.l * MM, r = T.r * MM, th = 2 * PIN * T.r / T.l, half = th / 2;
    /* the sector hangs from its point: the middle of its curved edge is straight down */
    const mid = PIN / 2, a0 = mid - half, a1 = mid + half, P = (a, d) => [d * Math.cos(a), d * Math.sin(a)], O = [0, 0], A = P(a0, R), B = P(a1, R), big = th > PIN ? 1 : 0;
    const n = Math.max(10, Math.round(R * th / 11)), w = th / n; let h = "", pts = [O, A, B];
    /* small tabs all along the curved edge, to hold the circle */
    for(let i = 0; i < n; i++){ const x = a0 + i * w, y = x + w, c = w * .17; h += `<path class="gT" d="M${pf(P(x, R))} L${pf(P(x + c, R + AT))} L${pf(P(y - c, R + AT))} L${pf(P(y, R))} A${R} ${R} 0 0 0 ${pf(P(x, R))}Z"/>`; pts.push(P(x + c, R + AT), P(y - c, R + AT)); }
    /* one long tab on a straight edge, to close the cone */
    { const v = [Math.cos(a0), Math.sin(a0)], nn = [v[1], -v[0]], q = (d, z) => [v[0] * d + nn[0] * z, v[1] * d + nn[1] * z], t = [q(R * .12, 0), q(R * .2, TAB), q(R * .9, TAB), q(R * .97, 0)]; h += `<polygon class="gT" points="${t.map(pf).join(" ")}"/>`; pts.push(...t); const m = q(R * .56, TAB * .5), deg = Math.atan2(v[1], v[0]) * 180 / PIN; h += `<text class="gG" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${deg.toFixed(2)})" y="1">glue</text>`; }
    h += `<path class="gF" d="M0 0 L${pf(A)} A${R} ${R} 0 ${big} 1 ${pf(B)}Z"/><path class="gD" fill="none" d="M${pf(A)} A${R} ${R} 0 ${big} 1 ${pf(B)}"/>${[[0, .12, "gC"], [.12, .97, "gD"], [.97, 1, "gC"]].map(([s, e, c]) => `<line class="${c}" x1="${(A[0] * s).toFixed(3)}" y1="${(A[1] * s).toFixed(3)}" x2="${(A[0] * e).toFixed(3)}" y2="${(A[1] * e).toFixed(3)}"/>`).join("")}<line class="gC" x1="0" y1="0" x2="${B[0].toFixed(3)}" y2="${B[1].toFixed(3)}"/>`;
    /* the circle for the base: beside the point of a thin sector, under a wide one */
    const c0 = kind === "tall" ? [-(r + 2.5 + r * Math.sin(half)) / Math.cos(half), r] : [-1.2 * r, Math.sqrt((R + AT + 3 + r) ** 2 - 1.44 * r * r)]; h += `<circle class="gF e gC" cx="${c0[0].toFixed(3)}" cy="${c0[1].toFixed(3)}" r="${r}"/><circle cx="${c0[0].toFixed(3)}" cy="${c0[1].toFixed(3)}" r=".6" fill="#111827"/>`; pts.push([c0[0] - r, c0[1] - r], [c0[0] + r, c0[1] + r]);
    for(let i = 0; i <= 24; i++) pts.push(P(a0 + th * i / 24, R));
    h += `<text class="gN" x="0" y="${(R * .62).toFixed(1)}" text-anchor="middle">curved surface</text><text class="gN" x="${c0[0].toFixed(1)}" y="${(c0[1] + r * .5).toFixed(1)}" text-anchor="middle">base</text>`;
    if(L === 0){ const m = P(a1, R * .55), dg = Math.atan2(-B[1], -B[0]) * 180 / PIN; h += `<text class="gL" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${(kind === "tall" ? Math.atan2(B[1], B[0]) * 180 / PIN + 180 : dg).toFixed(2)})" y="${kind === "tall" ? 5 : 5}">${sN(T.l)} cm</text><line class="gH" x1="${c0[0].toFixed(3)}" y1="${c0[1].toFixed(3)}" x2="${(c0[0] + r).toFixed(3)}" y2="${c0[1].toFixed(3)}"/><text class="gL" x="${(c0[0] + r / 2).toFixed(2)}" y="${(c0[1] - 1.8).toFixed(2)}" text-anchor="middle">${sN(T.r)} cm</text>`; }
    return boxS(h, pts, k, kind);
  }
  function boxS(h, pts, k, kind){ const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])), W = x1 - x0 + 1, H = y1 - y0 + 1; return `<svg class="mmNet" viewBox="${(x0 - .5).toFixed(3)} ${(y0 - .5).toFixed(3)} ${W.toFixed(3)} ${H.toFixed(3)}" width="${(W * k).toFixed(3)}mm" height="${(H * k).toFixed(3)}mm" data-kind="${kind}">${h}</svg>`; }
  function svgPyr(L, k){
    k = k || 1; const T = MK.pyr, b = T.b * MM, l = T.l * MM, a = b / 2, Q = [[-a, -a], [a, -a], [a, a], [-a, a]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let h = "", pts = Q.slice(), lines = "";
    N.forEach((n, i) => { const p = Q[i], q = Q[(i + 1) % 4], ap = [n[0] * (a + l), n[1] * (a + l)], v = [ap[0] - q[0], ap[1] - q[1]], len = Math.hypot(...v), d = [v[0] / len, v[1] / len], o = [-d[1], d[0]], s = o[0] * (p[0] - q[0]) + o[1] * (p[1] - q[1]) > 0 ? -1 : 1, z = (t, e) => [q[0] + d[0] * t + o[0] * s * e, q[1] + d[1] * t + o[1] * s * e], tb = [z(2, 0), z(8, TAB * .8), z(len - 13, TAB * .8), z(len - 5, 0)];
      /* each triangle has one glue tab, on the edge it shares with the next one */
      h += `<polygon class="gT" points="${tb.map(pf).join(" ")}"/>`; pts.push(ap, ...tb); const m = z(len * .45, TAB * .4), dg = Math.atan2(d[1], d[0]) * 180 / PIN; h += `<text class="gG" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${(dg > 90 || dg < -90 ? dg + 180 : dg).toFixed(2)})" y="1">glue</text>`;
      lines += `<polygon class="gF" points="${[p, q, ap].map(pf).join(" ")}"/>` + `<line class="gC" x1="${p[0]}" y1="${p[1]}" x2="${ap[0]}" y2="${ap[1]}"/>${[[0, 2, "gC"], [2, len - 5, "gD"], [len - 5, len, "gC"]].map(([s, e, c]) => { const a1 = z(s, 0), b1 = z(e, 0); return `<line class="${c}" x1="${a1[0].toFixed(3)}" y1="${a1[1].toFixed(3)}" x2="${b1[0].toFixed(3)}" y2="${b1[1].toFixed(3)}"/>`; }).join("")}`; });
    h += `<polygon class="gF e" points="${Q.map(pf).join(" ")}"/>` + lines + Q.map((p, i) => { const q = Q[(i + 1) % 4]; return `<line class="gD" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join("") + `<text class="gN" x="0" y="1.6" text-anchor="middle">base</text>`;
    if(L === 0) h += `<text class="gL" x="0" y="${a - 2}" text-anchor="middle">${sN(T.b)} cm</text><line class="gH" x1="0" y1="${a}" x2="0" y2="${a + l}"/><text class="gL" x="1.6" y="${a + l * .4}">${sN(T.l)} cm</text>`;
    return boxS(h, pts, k, "pyr");
  }
  function wMakeM(level, i, o, used){
    const kind = ["tall", "wide", "pyr"][i % 3], T = MK[kind], pyr = kind === "pyr", svg = pyr ? svgPyr : (L, k) => svgCone(kind, L, k), n = sN, C = pyr ? 0 : T.r * T.l, B = pyr ? 0 : T.r * T.r, hp = pyr ? T.h : Math.sqrt(T.l * T.l - T.r * T.r), sa = pyr ? T.b * T.b + 2 * T.b * T.l : C + B;
    const ask = L => `<b>Make a ${T.nm}.</b> ${L === 0 ? "The lengths are marked." : "Measure the lengths you need with a ruler."} Find its surface area before you cut it out${L >= 1 ? ", and work out how high it will stand" : ""}.`;
    const fr = L => L >= 2 ? kind === "wide" ? "" : wls(pyr ? 2 : 1) : pyr ? `<div class="fr2">` + FRL("Base", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Four triangles", `4 × ½ × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + `</div>` : `<div class="fr2">` + FRL("Curved surface", `π × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Circle", `π × ${SQX} = ${BX("w")}`) + `</div>`;
    const how = pyr ? "Cut along the solid lines. Fold every dashed line. Glue each tab inside the next triangle." : "Cut along the solid lines. Fold every tab in. Roll the sector until its straight edges meet, and glue the long tab inside. Then glue the circle onto the small tabs.";
    const then = { sweet:pyr ? "Stand it up and measure its height. Is that the slant height or the perpendicular height? Why isn’t it 5 cm?" : "Which edge went around the circle? Stand the cone up and measure its height. Why is it less than the radius of the sector?", mild:"Stand it up and measure its height. How close is your answer?", medium:pyr ? "Stand it up and measure its height, then a slant edge. Check both with Pythagoras’ theorem." : "The tall cone and the wide cone use the same amount of card for their curved surfaces. Show why.", spicy:pyr ? "What slant height would make the surface area exactly twice as big, on the same base?" : "Work out the angle of the sector you would need for a cone with a radius of 3 cm and a perpendicular height of 4 cm. Then make it." }[level];
    const wh = pyr ? `Height: √(5² − 3²) = 4 cm. Slant edge: √(5² + 3²) = √34 ≈ 5.8 cm. Twice the area: 192 = 36 + 12 × l, so l = 13 cm.` : `Height: √(${n(T.l)}² − ${n(T.r)}²) = √${SH.vq(T.l * T.l - T.r * T.r)} ≈ ${n(rd(hp, 1))} cm. Tall: π × 2.5 × 12 = 30π. Wide: π × 4 × 7.5 = 30π. A cone with r = 3 cm and height 4 cm has a slant height of 5 cm, so its sector is 3/5 of a circle: 216°.`;
    return { it:{ q:"make" + kind }, full:true, cc:"wsMake", ask, fig:"", body:L => `<div class="netBox">${svg(L)}${kind === "wide" ? `<div class="mkSide">${L >= 2 ? wls(2) : ""}${RULP}</div>` : ""}</div>`, bodyKey:`<div class="netBox">${svg(0, .42)}</div>`,
      ans:L => fr(L) + `<div class="mk2 ind">${L >= 1 ? `<div class="mrow">${PRE("Height ≈")}<span class="ln"></span><span class="wd tl">cm</span></div>` : ""}<div class="mrow">${PRE("Surface area =")}<span class="ln"></span><span class="wd tl">cm²</span></div></div><div class="howP ind"><b>Make it:</b> ${how} <b>Then:</b> ${then}</div>${kind === "wide" ? "" : RULP}`,
      key:pyr ? `Surface area = <b>96</b> cm²` : `Surface area = <b>${n(C)}π + ${n(B)}π = ${n(sa)}π ≈ ${n(rd(sa * PIN, 1))}</b> cm²`, why:wh };
  }
  const RUL = `<svg class="mmNet rul" viewBox="-1 -1 52 6" width="52mm" height="6mm"><path d="M0 0V4M50 0V4M0 2H50" fill="none" stroke="#111827" stroke-width=".4"/>${[1, 2, 3, 4].map(i => `<path d="M${i * 10} 1V3" stroke="#111827" stroke-width=".3"/>`).join("")}</svg>`;
  const RULP = `<div class="rulP ind">${RUL}<span>This line is 5 cm. If it isn’t, print again at 100%.</span></div>`;
  /* ---------- N: fluency ---------- */
  function wFluN(level, i, o, used){
    const n = sN, P = [() => { const r = rnd(2, 9), l = rnd(r + 1, 15); return { q:`Cone, r = ${r}, l = ${l} cm: curved surface, in terms of π:`, a:`${r * l}π cm²` }; }, () => { const r = rnd(2, 9); return { q:`Sphere, r = ${r} cm, in terms of π:`, a:`${4 * r * r}π cm²` }; }, () => { const r = rnd(2, 8); return { q:`Closed half sphere, r = ${r} m, in terms of π:`, a:`${3 * r * r}π m²` }; }, () => { const b = 2 * rnd(2, 6), l = rnd(b / 2 + 1, 14); return { q:`One triangle, base ${b} cm, slant height ${l} cm:`, a:`${n(b * l / 2)} cm²` }; },
      () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]); return { q:`Cone, r = ${a}, height ${b} cm: slant height:`, a:`${c} cm` }; }, () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 9, 15]]); return { q:`Square pyramid, side ${2 * a}, height ${b} m: slant height:`, a:`${c} m` }; }, () => { const b = 2 * rnd(2, 5), l = rnd(b / 2 + 1, 12); return { q:`Square pyramid, side ${b}, slant height ${l} cm: surface area:`, a:`${b * b + 2 * b * l} cm²` }; }];
    return fluP(shuffle(P.map(f => f())).slice(0, 6));
  }
  const NEEDM = o => !o.levels.some(l => l === "medium" || l === "spicy"), upM = f => mk((l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u)), NEEDS2 = o => !o.levels.includes("spicy");
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Which height is which?", desc:"Four solids with three lengths drawn on each: write the letter of the slant height and the perpendicular height. From Mild, the slant edge or the radius as well.",
      ex:() => `the slant height runs down the outside`, head:() => "Which height is which?", cols:() => 1, make:mk(wNameA), card },
    { k:"B", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Find the slant height", desc:"The right triangle inside: half of the side (or the radius), the perpendicular height, and Pythagoras’ theorem. At Spicy, two triangles in a row.",
      ex:() => radify("√(12² + 5²) = 13"), head:() => "Use the right triangle inside to find the slant height.", cols:two, make:mk(wTriB), card },
    { k:"C", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Another length", desc:"A perpendicular height, a side of the base, a radius or a slant edge. Every third one is in context, with a box to sketch in.",
      ex:() => radify("√(13² − 12²) = 5, so the side is 10"), head:() => "Add the squares, or take away?", cols:two, make:mk(wLenC), card },
    { k:"D", col:"#2563eb", bg:"#eff6ff", n:2, title:"Square pyramids", desc:"Sweet: both heights are given, so choose. Mild: draw the slant height, then find it. Nets, and pyramids with five, six and eight sides.",
      ex:() => `10² + 4 × ½ × 10 × 13 = 360`, head:() => "The base, and four triangles.", cols:two, make:mk(wPyrD), card },
    { k:"E", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Rectangular pyramids", desc:"Two slant heights, so Pythagoras’ theorem twice. Spicy only.", na:NEEDS2, naWhy:"Tick Spicy for this section",
      ex:() => `two slant heights, two pairs of triangles`, head:() => "Find both slant heights first.", cols:() => 1, make:mk((l, i, o, u) => wRectE("spicy", i, o, u)), card },
    { k:"F", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Open a cone", desc:"The sector a cone opens into: its radius, its curved edge, its angle, and at Spicy a sector rolled up into a cone.",
      ex:() => `r = 3, l = 5: the sector is 216°`, head:() => "The sector a cone opens into.", cols:two, make:mk(wSecF), card },
    { k:"G", col:"#0891b2", bg:"#ecfeff", n:2, title:"Cones", desc:"The curved surface, then closed cones. Decimals at Sweet and Mild; answers in terms of π and square roots mixed in from Medium.",
      ex:() => `π × 6 × 10 + π × 6² = 96π`, head:() => "The curved surface is π × r × l.", cols:two, make:mk(wConeG), card },
    { k:"H", col:"#ea580c", bg:"#fff7ed", n:2, title:"Spheres and half spheres", desc:"4 × π × r², half of it, and half of it with the flat circle. Every third one is about four circles, or what a longer radius does.",
      ex:() => `4 × π × 5² = 100π ≈ 314.2`, head:() => "A sphere is four circles.", cols:two, make:mk(wBallH), card },
    { k:"I", col:"#be185d", bg:"#fdf2f8", n:1, title:"Which surfaces count?", desc:"Solids joined together: a silo, a buoy, a gas tank, a bead and a trophy base. Tick the surfaces that count, find each one, then add.",
      ex:() => `the circle where they join is inside`, head:() => "Tick the surfaces that count, then add them.", cols:() => 1, make:mk(wCoverI), card },
    { k:"J", col:"#a16207", bg:"#fefce8", n:1, title:"In context", desc:"Tents, party hats, a glass dome, tiles, and litres of paint to buy (round up). From Medium: a box to sketch in, and costs.",
      ex:() => `7.3 litres are needed: buy 8`, head:() => "Work it out, then answer the question.", cols:() => 1, make:mk(wCtxJ), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"The height inside used for a triangle, a can’s formula for a cone, a hidden circle counted, the diameter for the radius. Circle what went wrong, then fix it.",
      ex:() => `½ × 10 × 12? 12 is inside the pyramid`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisK), card },
    { k:"L", col:"#9f1239", bg:"#fff1f2", n:2, title:"Backwards", desc:"The area is given (exactly, in terms of π): find a slant height, a radius, a side or a perpendicular height. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `4 × π × r² = 144π: r² = 36, r = 6`, head:() => "Work backwards from the area.", cols:two, make:upM(wBackL), card },
    { k:"M", col:"#15803d", bg:"#f0fdf4", n:3, max:3, off:true, tag:"make it", tagCls:"extra", title:"Make it: two cones and a pyramid", desc:"Two sectors to cut out and roll, one into a tall cone and one into a wide cone, and a square pyramid to fold, all with glue tabs: one on each A4 page, at true size. Print at 100%, on card if you can.",
      ex:() => `tall cone · wide cone · square pyramid`, head:() => "Find its surface area, then make it.", cols:() => 1, make:mk(wMakeM), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no picture: sketch one if it helps.",
      ex:() => `sphere, r = 3: 36π`, head:() => "Quick ones.", cols:() => 1, make:mk(wFluN), card }
  ];
  function example(){
    const q = { tab:2, k:"sq", w:10, d:10, h:12, sl:"h", u:"cm" };
    let pic0 = ""; try{ pic0 = shP(q, "solid", { H:230, maxW:40, k:.86, v:{ ln:{ h:1, l:1 } }, scn:{ skip:["Vl"] } }); } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); }
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">WHICH HEIGHT?</span>${W("Each triangle needs the slant height (orange). 12 cm is the perpendicular height, inside.")}</div>`
      + `<div class="exLine"><span class="k">FIND IT</span><span class="nw">Half of 10 is 5. (slant height)² = 12² + 5² = 169, so it is 13 cm.</span></div>`
      + `<div class="exLine"><span class="k">ADD THE FACES</span><span class="nw">10 × 10 + 4 × ½ × 10 × 13 = 100 + 260 = 360 cm²</span></div></div></div>`;
  }
  startPage({ title:"Pyramids, Cones and Spheres", paper:"Pyramids, Cones and Spheres", code:"Stage 5 · MA5-ARE-P-01",
    types:TYPES, levels:LV_(["the slant height is given, whole numbers, a frame for every step", "find the slant height first, diameters, one decimal place", "square roots, answers in terms of π, contexts", "rectangular pyramids, exact answers, backwards"]), example,
    yourTurn:n => [
      `Find a cone at home: a party hat, a funnel or an ice-cream cone. Measure its radius and its slant height, then find the area of its curved surface.`,
      `Draw a square pyramid. Choose its side and its perpendicular height, then swap with a partner and find each other’s slant height.`,
      `Two cones use the same amount of card, but one has a radius twice as long as the other. What can you say about their slant heights?`,
      `Peel an orange in small pieces and fill circles as wide as the orange with the peel. How many circles can you fill?`,
      `Draw a solid made from a cone and half of a sphere. Which surfaces can you paint? Which one is hidden?`
    ][n % 5],
    api:{ wNameA, wTriB, wLenC, wPyrD, wRectE, wSecF, wConeG, wBallH, wCoverI, wCtxJ, wMisK, wBackL, wMakeM, wFluN, svgCone, svgPyr, MK } });
