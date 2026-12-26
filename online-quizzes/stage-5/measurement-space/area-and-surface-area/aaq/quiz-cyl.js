/* =====================================================================
   AREA AND SURFACE AREA A — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/area-a-quiz/parts/*.js + pics.js + the teaching tools'
   engines (Cut It Up, Open It Out, Unroll It), each wrapped in a factory
   of its own by tools/area-a-quiz/build.py. Fix an engine in its tool,
   then re-run build.py. Each page loads only the engines it needs.

   Four pages, one engine (window.AAQ.scope): Composite Areas · Nets and
   Prisms · Cylinders and Composite Solids · Mixed (all three in turn).
   Each runs Sweet to Spicy, ten questions, Stage 5 Core, MA5-ARE-C-01
   (Area and surface area A).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model.

   Some answers are made ON THE BOARD, at every level: cut a shape along
   the lines you choose (then find its area), drag a face of a diagram
   until it is a net (Check folds it up), click the faces that aren't
   needed.

   Answers: a number (whole, or to 1 or 2 decimal places), an exact area
   in terms of π (36π, 48 + 33π, with a π key beside the box: Medium and
   Spicy, mixed with decimals), a choice, or work on the board. The
   questions ask students to APPLY the formulas; the teaching tools show
   why they work (Jeff, 23 Dec 2026). The calculator is always there.
   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (not rounded yet, a decimal where the exact answer was asked, 3.14
   used for π), is free; Next on an unanswered question counts as wrong.
   Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"area-a-mixed-student-quiz", title:"Area and Surface Area: Mixed", short:"Mixed", mastery:"area-a-mixed" }, window.AAQ || {});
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
  const it = MQ; if(!it || it.settled) return s;
  if(!k.startsWith("v:")) return s;
  const id = k.slice(2);
  if(it.mask && it.mask[id] != null) return it.mask[id];
  if(it.show && it.show.includes(id)) return s;
  /* a radius the question gives is never hidden, only one found from a diameter */
  if(id === "r" && it.mq && ((it.eng === "uri" && it.mq.giv !== "d") || (it.eng === "ciu" && it.R && !it.R.M.diam))) return s;
  return "?";
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor,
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
ENG.uri = (function(HOOK){
  "use strict";
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const wake = () => HOOK.wake();
  const buildWork = () => {};
  const playOn = keys => HOOK.keys(keys);
  let qKey = 0, storySig = "", hintKey = "";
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
      get worldPts(){ return worldPts; }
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
const XE = ENG.ciu || ENG.uri || null;                   /* both tools write exact areas the same way */
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
const exT = e => XE ? XE.exTxt(e) : vsN(e.a);
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷=≈]) (?=[\d(½¼¾π⅓⅔$])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m²|cm²|mm²|m|cm|mm)(?![a-z²])/g, "$1\u00a0$2");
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
const FRESH = { vote:null, live:null, drag:null, tw:null, cuts:() => [], sel:-1, hov:-1, mv:null, fvs:() => ({}), fvT:null, fu:null, f0:null, off:() => [], chk:false, cur:null, all:false, az:-1, azT:-1, azK:"", play:false };
function freshen(S){ Object.keys(FRESH).forEach(k => { if(k in S || k === "azK") S[k] = typeof FRESH[k] === "function" ? FRESH[k]() : FRESH[k]; }); }
function ePic(key, mq, setO, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, alt:false }, setO || {});
  S.q = mq; S.R = o.R || E0.derive(mq);
  freshen(S); if(key === "oio") E0.markStrip(S.R.sol, S.R.L);
  const W = o.W || 460, H = o.H || 250;
  /* o.hide: the masks this picture is drawn with (a value shown as x, or left off), as if it were the model before checking */
  const keepMQ = MQ; MQ = o.hide ? Object.assign({ settled:false }, o.hide) : null;
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    if(o.v) E0.ST[k] = Object.assign({}, E0.ST[k], { v:Object.assign({}, E0.ST[k].v, o.v) });
    Object.assign(G, { W, H, u:o.u || 12.5, wide:!!o.wide, iw:Math.round(W * .3), ih:Math.round(H * .36), cw:150, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k).slice(), L = [[], [], [], [], []];
    if(o.add) sp.push(...o.add(E0, sp));
    sp.forEach(s => { if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__AAQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(out && o.sub) out = o.sub(out);
  if(!out) return "";
  /* a clipping shape belongs to its own picture: two pictures on a page never share one */
  if(out.includes("<clipPath")){ const n = "e" + (++picNo); [...new Set([...out.matchAll(/<clipPath id="([^"]+)"/g)].map(m => m[1]))].forEach(id => { out = out.split(`id="${id}"`).join(`id="${id}${n}"`).split(`url(#${id})`).join(`url(#${id}${n})`); }); }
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
  s = s.replace(/^(?:≈|=|about|(?:S?A|[a-z])\s*=)\s*/i, "").replace(/pi/gi, "π").replace(/\s*(?:cm|mm|km|m)(?:²|2|\^2)?\s*$/i, "").replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1").replace(/[\s\u00a0\u2009\u202f]+/g, "").replace(/[*·x×]/gi, "×");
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
  net:"Drag a face to another edge first, then check.", pick:"Click the ones that aren't needed first. If every one counts, press Check again." };
/* =====================================================================
   QUESTIONS — the figures and the areas come from the teaching tools'
   own question makers and derive, so the answer, the working and the
   model agree. An item:
   { cat, eng ("ciu", "oio" or "uri", or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking: a step id, or "<ans" for the one before the answer), start
   (the step it opens on), only (the only steps it has), set (the tool's
   settings for the model), show / mask (values let through or changed
   until the question is checked), after (the model waits until the
   question is checked), keepLive (steps the student works on the board), noGate (the board IS the question’s picture: it is there at every level),
   q (the question), pic (a picture on the card), lines (the answer line,
   with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop || "<ans", start:o.start || null, only:o.only || null, set:o.set || null, mask:o.mask || null, show:o.show || null,
    after:!!o.after, work:!!o.work, noGate:!!o.noGate, keepLive:o.keepLive || [], q:NBQ(o.q), pic:o.pic || "", lines, steps:[step], view:o.view || "", key:o.key || "", same:!!o.same, paper:o.paper || null };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp) => (l || []).filter(x => isFinite(x.x) && x.x > 0 && !sameAt(x.x, ans, dp));
/* one box: { ans, dp (null = exactly), e (an exact area, a + bπ), pi (the exact form is asked), slips:[{ x or e, msg }], nudges, unit, pre, post } */
function fieldOf(o, i){
  const g = k => Array.isArray(o[k]) ? o[k][i] : o[k];
  const ans = Array.isArray(o.ans) ? o.ans[i] : o.ans, dp = g("dp") == null ? null : g("dp"), e = g("e") || null, pi = !!g("pi");
  const L = l => (l || []).map(x => x.e ? { x:exV(x.e), e:x.e, msg:x.msg } : x);
  return { t:pi ? "pi" : g("int") ? "int" : "num", base:i, ans:dp == null ? ans : rd(ans, dp), full:e ? exV(e) : ans, dp, tol:null, e, money:!!g("money"), wide:!!g("wide"),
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
function workVal(h){
  let t = String(h).replace(/<[^>]+>/g, "").replace(/\s/g, "").replace(/(\d+(?:\.\d+)?)²/g, "($1*$1)").replace(/½/g, "0.5").replace(/×/g, "*").replace(/−/g, "-").replace(/π/g, "(" + Math.PI + ")");
  if(!/^[\d.+\-*()\/]+$/.test(t)) return NaN;
  let i = 0;
  const num = () => { if(t[i] === "("){ i++; const v = sum(); i++; return v; } const m = /^\d*\.?\d+/.exec(t.slice(i)); i += m[0].length; return +m[0]; };
  const prod = () => { let v = num(); while(t[i] === "*" || t[i] === "/"){ const s = t[i++], w = num(); v = s === "*" ? v * w : v / w; } return v; };
  const sum = () => { let v = prod(); while(t[i] === "+" || t[i] === "-"){ const s = t[i++], w = prod(); v = s === "+" ? v + w : v - w; } return v; };
  return sum();
}
/* a choice: the right one first, shuffled (keep: in the order given). calc: the options are lines of working, so a wrong one
   that happens to come to the same number is no good */
function MC(o){
  if(o.calc){ const v = o.opts.map(workVal); if(v.slice(1).some(x => Math.abs(x - v[0]) < 1e-6)) return null; }
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcPics = !!o.pics; it.mcRow = !it.mcPics && !!o.row && longest <= 18; it.mcTwo = !it.mcPics && (!!o.two || (!!o.row && longest > 18));
  return it;
}
/* an area, asked for in one of its forms: a plain number, a decimal, or exactly, in terms of π.
   Sweet and Mild give decimals; from Medium the exact form is mixed in with them (Jeff, 23 Dec 2026) */
const formFor = (level, e) => !hasPi(e) ? "num" : level === "sweet" || level === "mild" ? "d1" : pick(["pi", "pi", "d1", "d2"]);
const FORMQ = { num:"", d1:" Give your answer to 1 decimal place.", d2:" Give your answer to 2 decimal places.", pi:` Give the exact answer, in terms of ${PIH}.` };
function AREA(o){
  const e = o.e, form = o.form || formFor(o.level, e), pi = form === "pi", dp = form === "d1" ? 1 : form === "d2" ? 2 : null, v = exV(e);
  const it = ONE(Object.assign({}, o, { e, pi, dp, ans:pi || dp == null ? (hasPi(e) ? v : e.a) : v, q:o.q + FORMQ[form], unit:o.unit, pre:o.pre || "Area =",
    set:Object.assign({}, o.set || {}, { ans:pi ? "pi" : "both", dp:dp || 1 }), stop:o.stop,
    why:() => NBQ(o.why() + (hasPi(e) ? pi ? ` The exact answer is ${exT(e)} ${o.unit}.` : ` On the calculator, ${exT(e)} ≈ ${V(rd(v, dp))} ${o.unit}.` : "")) }));
  it.form = form; return it;
}
/* the answer is made on the board: a net (a face dragged to a new edge), or the surfaces that aren't needed (clicked) */
function BOARDQ(o, t, extra){ return itemOf(Object.assign({ work:true, same:true }, o), [], stepOf(o.cat, t, Object.assign({ why:() => NBQ(o.why()) }, extra || {}))); }
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, stop, start, view, o) => Object.assign({ eng, mq, R, stop, start, view, same:true }, o || {});
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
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
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers, every length given, the usual solids, decimals
   to 1 place; Mild, a missing length, a diameter, choose or make the
   net; Medium, answers in terms of π mixed in, open solids, costs, a
   slope to find, joined solids; Spicy, several steps, pipes, exact
   answers, and back from an area to a length.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cMiss === "function") PLANS_Q.comp = {
  sweet:[cMiss, cWork, cCut, cAdd, L_(cPart, "semi"), cCut, L_(cTake, "csq"), L_(cPart, "quad"), cAdd, cCtx],
  mild:[cMiss, cCut, cCurve, L_(cTake, "ring"), cMis, cPath, cPart, cCut, cCurve, cCtx],
  medium:[cAdd, cPart, cCurve, cPath, cMis, cTake, cWave, cBack, cCtx, cCut],
  spicy:[cCurve, L_(cTake, "leaf"), cBack, cCtx, cMis, cTake, cAdd, cBack, cCurve, cCtx]
};
if(typeof nFaces === "function") PLANS_Q.net = {
  sweet:[nFaces, nIs, nLen, nWhich, nSA, L_(nIs, true), nOff, nSA, nMis, nCtx],
  mild:[nIs, nLen, nMake, nSA, nWhich, nEdge, nSA, nOff, nMis, nCtx],
  medium:[nMake, nLen, nSA, nEdge, nStrip, nSA, nIs, nMis, nCtx, nBack],
  spicy:[nSA, nMake, nCtx, nBack, nSA, nMis, nStrip, nWhich, nCtx, nBack]
};
if(typeof yLen === "function") PLANS_Q.cyl = {
  sweet:[yLen, yCurved, yWhich, ySA, L_(ySA, "open"), yOff, yHid, L_(ySA, "closed"), yMis, yCtx],
  mild:[yCurved, ySA, yWhich, L_(ySA, "half"), yHid, yGiven, yOff, yMis, yDrill, yCtx],
  medium:[ySA, yCurved, yDbl, yJoin, L_(ySA, "half"), yMis, L_(yHole, "pipe"), yBack, yGiven, yCtx],
  spicy:[yJoin, L_(yHole, "pipe"), yBack, yCtx, L_(yHole, "bh"), yMis, ySA, L_(yJoin, "hb"), yBack, yCtx]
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
const MIXPAT = ["comp", "net", "cyl", "comp", "net", "cyl", "comp", "net", "cyl", "net"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__AAQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the three papers is made, then the mix takes one from each in turn, a different kind each time where it can */
    const pool = {};
    ["comp", "net", "cyl"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
   THE MODEL ON THE BOARD: the tool's engine (Cut It Up, Open It Out or
   Unroll It), its steps, its board, and the cards it puts on top of it.
   The steps that ask the class (a vote, a slider) aren't part of the
   model. A step the student WORKS ON (cut the shape, drag a face, click
   the surfaces) stays live until the question is right; the tool's own
   hands do the cutting and dragging, and what the student has done is
   kept with the question.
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
  if(MQ.stop === "<ans"){ const a = E.IDX.ans; return a > 1 ? a - 1 : 1; }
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
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  const exact = MQ.form === "pi";                    /* an exact answer was asked for: the model stops there too */
  const keep = st.filter((s, i) => i === 0 || (exact && (s.id === "dec" || s.id === "fin")) ? i === 0 : (only ? only.includes(s.id) : !s.live || live.includes(s.id) || s.id === "lenq"));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; if(s.id === "lenq"){ s.id = "lenv"; s.t = "The pink edge"; s.tip = "It isn’t marked on the net. Which edge of the solid does it become when the net folds up?"; } });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  if(E.IDX.lenv != null) E.IDX.lenq = E.IDX.lenv;
  stSeen = E.ST;
}
/* what the student has done on the board belongs to the question: kept on it, and put back when it comes back */
const WS = ["cuts", "mv", "fvs", "off", "chk", "az", "azT"];
function keepWork(){ if(!MQ || !E || !MQ.mq || E !== ENG[MQ.eng] || E.S.q !== MQ.mq) return; MQ.ws = {}; WS.forEach(k => { MQ.ws[k] = E.S[k]; }); if(MQ.keepLive.includes("cut")) MQ.R = E.S.R; }
/* the tool's listeners: only for the tool on the board, only on a live step, only while the question is open */
function boardLive(eng, id){
  if(!E || !MQ || E !== ENG[eng] || gated(MQ)) return false;
  if(id === "bOv") return true;
  const st = E.ST[MS.step]; return !!st && MQ.keepLive.includes(st.id) && !MS.tw && MS.pr >= 1 && openStep(MQ);
}
/* the engine drew itself (a cut, a face dragged, a surface clicked); a new way of cutting has new steps */
function engineRedraw(){
  if(!E || !MQ || !MQ.mq) return;
  if(E.ST !== stSeen){ dropSteps(); MS.step = E.IDX.cut != null ? E.IDX.cut : MS.step; MS.pr = 1; hintKey = ""; }
  keepWork(); paintModel();
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  if(!picDirty) keepWork();
  picDirty = false;
  if(E && E.reset) E.reset();
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, { pred:false, mis:false, alt:false, grid:true, ans:"both", dp:1 }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  freshen(S); if(it.ws) Object.assign(S, it.ws);
  if(it.eng === "oio") E.markStrip(S.R.sol, S.R.L);
  $("boardCard").classList.toggle("work-net", it.steps[0].t === "net");
  E.buildSteps(); dropSteps(); if(E.reset) E.reset();
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr; E.S.tw = MS.tw ? { dir:MS.tw.dir, dur:MS.tw.dur } : null;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.preDraw();
  try{ E.renderOverlay(); } catch(e){ if(window.__AAQ_DEBUG__) console.error(e); }
  E.renderBoard();
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`, NUMQ = `<span class="lock">Each ? is for you to work out.</span>`;
const tipText = s => { try{ return E.tipOf ? E.tipOf(s) : s.tip; } catch(e){ return s.tip; } };
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${tipText(s) || ""}${i >= lim && lim < lastStepM() && !MQ.settled && !MQ.work && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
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
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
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
  if(E && MQ && MQ.mq && !gated(MQ) && E.handTick(dt)){ busy = true; keepWork(); }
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
  if(E.ST[MS.step].id === "cut" && !E.S.q.way && E.autoWay){ E.autoWay(); }
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1 || (MQ.work && !MQ.settled && MS.step <= startIdx(MQ))) return;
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
   places asked. An exact area is right when it has the same number and
   the same number of πs, in any order, collected or not. Free nudges:
   not rounded yet; a decimal where the exact area was asked, or the
   exact area where a decimal was asked; 3.14 (or 22/7) used for π. A
   slip that matches a known mistake (the diameter for the radius, one
   hidden circle instead of two, the volume instead of the surface) says
   so. A net is right when it folds up with every edge meeting another
   and no two faces in the same place; surfaces, when exactly the ones
   that aren't needed are chosen.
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
  if(f.e && hasPi(f.e) && dp != null) for(const p of [3.14, 22 / 7, 3.142, 3.1]){ const y = f.e.a + f.e.b * p; if(!eqv(rd(y, dp), f.ans) && Math.abs(x - y) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, dp)) + 1e-9) return { nudge:`Very close: did you use ${p === 22 / 7 ? "22/7" : p} for π? Use the calculator’s π key, and round only at the end.` }; }
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.frac ? 0 : 1) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(o => near(o) || (tol != null && Math.abs(x - o.x) <= tol / 2 + 1e-9));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
/* an exact area, in terms of π */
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
  if(s.t === "net"){
    const S0 = E.S, M = S0.mv, was = JSON.stringify(it.R.tree.map(t => [t.f, t.par, t.pe, t.ce]).sort());
    if(!M || JSON.stringify(M.tree.map(t => [t.f, t.par, t.pe, t.ce]).sort()) === was) return { invalid:PARSE_MSG.net };
    if(E.foldAt(MS.step) > .02 || S0.fvT != null) return { invalid:"Open it again, move a face, then check." };
    const c = E.checkNet(it.R.sol, M.tree);
    return { ok:c.ok, marks:null, fix:c.ok ? null : (c.over.length ? "Watch it fold: two faces land in the same place, so another side stays open. " : "Watch it fold: some edges don’t meet. ") + "Open it again and try another edge." };
  }
  if(s.t === "pick"){
    const got = E.S.off.slice().sort().join(), ok = got === s.ans.slice().sort().join();
    if(!E.S.off.length && s.ans.length) return { invalid:PARSE_MSG.pick };
    const extra = E.S.off.filter(x => !s.ans.includes(x)).length;
    return { ok, marks:null, fix:ok ? null : extra ? "One of the ones you chose is needed. Read the question again." : "There is another one that isn’t needed." };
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
   boxes to type in (an exact area has a π key), or work done on the
   board (a face dragged to a new edge, the surfaces that aren't needed).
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
    if(s.t === "net") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Drag a face to another edge (or click it, then click a dashed place). Then press Check: it folds up.</span>`, "hint");
    if(s.t === "pick") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a surface to choose it; click it again to change your mind.</span>`, "hint");
    if(it.work) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a dotted line to cut there. Any way that works is fine.</span>`, "hint");
    if(!it.mq || it.after) return setPrompt("", "");
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model.</span>`, "hint");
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
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "net" || s.t === "pick") return "";
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(f0.t === "pi") h += `<div class="typeHint">Leave π in your answer: use the π key, or type p.</div>`;
  else if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${f0.dp ? `, to ${dpWord(f0.dp)}` : ""}.</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.mcPics ? " isPics" : ""}${s.t === "net" || s.t === "pick" ? " isWork" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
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
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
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
  /* a net folds up to show how it did; the surfaces are looked at once they are right */
  if(t === "net"){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; return; }
  if(t === "pick" && !ok){ if(it.steps[0].skipped){ MS.step = lastStepM(); MS.pr = 1; } else { MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; } return; }
  if(t === "pick"){ MS.step = clamp(keep + 1, 1, lastStepM()); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); return; }
  if(ok){ MS.step = it.after ? startIdx(it) : clamp(keep, 1, lastStepM()); MS.pr = 1; }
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
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  if(s.t === "net" && E.foldAt(MS.step) < .02){ E.toggleFold(); keepWork(); }
  if(s.t === "pick"){ E.S.chk = true; keepWork(); }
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
const CALC_KEY = "mmt.areaAQuiz.calc";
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
  "ca-miss":"Missing lengths", "ca-work":"Which working?", "ca-cut":"Cut it up, your way", "ca-add":"Add the parts", "ca-part":"Part of a circle", "ca-curve":"Shapes with curves",
  "ca-take":"Take a part away", "ca-path":"Paths and borders", "ca-ctx":"Composite areas in context", "ca-mis":"Spot the mistake (composite areas)", "ca-back":"Back from an area to a length",
  "np-faces":"The faces of a prism", "np-len":"Lengths on a net", "np-is":"Is it a net?", "np-which":"Choose the net", "np-make":"Finish the net, then fold it", "np-edge":"Which edges meet?",
  "np-sa":"Surface area of a prism", "np-strip":"One strip and two ends", "np-off":"Which faces aren’t needed?", "np-ctx":"Surface area of prisms in context", "np-mis":"Spot the mistake (nets and prisms)", "np-back":"Back from a surface area (prisms)",
  "sc-len":"How long is the label?", "sc-curved":"The curved surface", "sc-which":"Which working? (cylinders)", "sc-sa":"Surface area of a cylinder", "sc-open":"Open and half cylinders",
  "sc-hid":"What is hidden where they touch?", "sc-join":"Joined solids", "sc-hole":"Pipes and holes", "sc-off":"Which surfaces aren’t needed?", "sc-ctx":"Cylinders and composite solids in context",
  "sc-dbl":"Double the radius or the height?", "sc-mis":"Spot the mistake (cylinders)", "sc-back":"Back from an area to a height or radius"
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
  comp:{ sweet:`Missing lengths, choose the working, cut a shape your own way and find its area, add the parts, a circle cut out of a square, half and quarter circles. Decimals to 1 place. The model beside.`,
    mild:`Shapes with curves, rings, paths, sectors, a missing length first, a diameter instead of a radius, plans and costs, mistakes. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, borders, wavy shapes, shaded areas, back from an area to a length, mistakes. The model on request.`,
    spicy:`Leaf shapes, flowers, several circles taken away, exact answers, costs, and back from an area to a length. The steps come only after you check.` },
  net:{ sweet:`How many faces, lengths on a net, is it a net, choose the net, the surface area of cubes, boxes and triangular prisms, the faces that aren’t needed. The model beside.`,
    mild:`Drag a face and fold it up to make a net, which edges meet, more triangular prisms, the faces that aren’t needed, tanks and tents, mistakes. The model beside.`,
    medium:`Trapezium and pentagon ends, a slope to find first (Pythagoras), one strip and two ends, costs, mistakes, back from a surface area to a length. The model on request.`,
    spicy:`Several steps: a slope to find first, L-shaped and pentagonal prisms, sheds, ramps and skip bins with costs, harder nets to fix, and backwards. The steps come only after you check.` },
  cyl:{ sweet:`How long is the label, the curved surface, closed and open cylinders, the surfaces that aren’t needed, what is hidden where two solids touch. Decimals to 1 place. The model beside.`,
    mild:`A diameter instead of a radius, half cylinders, two solids stuck together, drilling a hole, tanks and pools. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, joined solids from their lengths, pipes, costs, back from an area to a height, mistakes. The model on request.`,
    spicy:`Pipes, boxes with a hole, half cylinders on boxes, tiers and stands, exact answers, and backwards. The steps come only after you check.` },
  mix:{ sweet:`Composite areas, nets and prisms, cylinders and composite solids, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, with answers in terms of ${PIH}, slopes to find and joined solids. The models on request.`, spicy:`The hardest of all three. The steps come only after you check.` }
};
const SUB = { comp:"Ten questions on the areas of composite shapes, parts of circles and shaded regions.", net:"Ten questions on nets and the surface area of prisms.",
  cyl:"Ten questions on the surface area of cylinders and of solids joined together.", mix:"Ten questions: composite areas, nets and prisms, and cylinders and composite solids." };
const TOOLNM = { comp:"Cut It Up", net:"Open It Out", cyl:"Unroll It", mix:"Cut It Up, Open It Out and Unroll It" };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLNM[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy it comes after you check. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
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
window.__AAQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, AP, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
