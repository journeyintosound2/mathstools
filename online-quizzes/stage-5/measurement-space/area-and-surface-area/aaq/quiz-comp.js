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
ENG.ciu = (function(HOOK){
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
     MATHS (DOM-free): flat shapes that can be cut up. The first engine of the Area, surface area and volume series:
     the later tools use it for faces and cross-sections, and a quiz or worksheet build can cut this section.
     Model units are the question's units, y up. An area is kept exactly as a + bπ (EX). A shape's lengths come from
     where its corners are, and a length that isn't given is worked out only from given lengths that line up with it
     (deriveLen), so the reason shown is always a true one.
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

  /* ---------------- cutting: level and upright cuts from a corner, right across the inside ---------------- */
  const flatEdge = (a, b) => Math.abs(a[0] - b[0]) < EPS || Math.abs(a[1] - b[1]) < EPS;
  function chords(poly){
    const P = clean(poly), out = [], seen = {};
    P.forEach(v => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => {
      if(!inPoly(P, [v[0] + d[0] * 1e-4, v[1] + d[1] * 1e-4])) return;
      let best = 1e9, ok = false;
      P.forEach((a, i) => {
        const b = P[(i + 1) % P.length], ax = d[0] ? 1 : 0, al = d[0] ? 0 : 1;      /* ax: the direction across the cut */
        const da = a[ax] - v[ax], db = b[ax] - v[ax];
        if(Math.abs(da - db) < EPS) return;                                       /* a side along the cut */
        if(Math.min(da, db) > EPS || Math.max(da, db) < -EPS) return;
        const t = (a[al] + (b[al] - a[al]) * (-da) / (db - da) - v[al]) * d[al];
        if(t < 1e-5 || t > best + EPS) return;
        const q = [v[0] + d[0] * t, v[1] + d[1] * t], good = flatEdge(a, b) || same(q, a) || same(q, b);
        if(t < best - EPS){ best = t; ok = good; } else ok = ok || good;
      });
      if(!ok || best > 1e8) return;
      const q = [rx(v[0] + d[0] * best), rx(v[1] + d[1] * best)], key = [v, q].map(p => p.map(z => z.toFixed(4)).join(",")).sort().join("|");
      if(seen[key]) return;
      seen[key] = 1; out.push({ p:v, q, up:d[1] !== 0 });
    }));
    return out;
  }
  function splitPoly(P, p, q){
    const L = [];
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; L.push(a); [p, q].filter(z => !same(z, a) && !same(z, b) && onSeg(z, a, b)).sort((u, v) => dist(a, u) - dist(a, v)).forEach(z => L.push(z)); });
    const i = L.findIndex(z => same(z, p)), j = L.findIndex(z => same(z, q));
    if(i < 0 || j < 0 || i === j) return null;
    const run = (s, e) => { const o = []; for(let k = s; ; k = (k + 1) % L.length){ o.push(L[k]); if(k === e) break; } return o; };
    return [clean(run(i, j)), clean(run(j, i))];
  }
  /* the shapes with a formula: what a piece is and the lengths its formula needs (as intervals along x or y) */
  function simple(poly){
    const P = clean(poly), n = P.length, b = bbox(P);
    const X = (lo, hi, y, r) => ({ ax:"x", lo, hi, p:[lo, y], q:[hi, y], r }), Y = (lo, hi, x, r, o) => Object.assign({ ax:"y", lo, hi, p:[x, lo], q:[x, hi], r }, o || {});
    const area = Math.abs(polyArea(P));
    if(n === 4 && P.every((p, i) => flatEdge(p, P[(i + 1) % 4])))
      return { k:"rect", pts:P, dims:[X(b.x0, b.x1, b.y0, "w"), Y(b.y0, b.y1, b.x0, "h")], area:EX(area) };
    const E = P.map((p, i) => [p, P[(i + 1) % n]]);
    const hz = E.filter(e => Math.abs(e[0][1] - e[1][1]) < EPS), vt = E.filter(e => Math.abs(e[0][0] - e[1][0]) < EPS);
    const lo = (e, i) => Math.min(e[0][i], e[1][i]), hi = (e, i) => Math.max(e[0][i], e[1][i]);
    if(n === 3){
      if(hz.length){ const e = hz[0], a = P.find(p => Math.abs(p[1] - e[0][1]) > EPS), side = vt.length > 0;
        return { k:"tri", pts:P, dims:[X(lo(e, 0), hi(e, 0), e[0][1], "w"), Y(b.y0, b.y1, a[0], "h", { ins:!side })], area:EX(area) }; }
      if(vt.length){ const e = vt[0], a = P.find(p => Math.abs(p[0] - e[0][0]) > EPS);
        return { k:"tri", pts:P, dims:[Y(lo(e, 1), hi(e, 1), e[0][0], "w"), Object.assign(X(b.x0, b.x1, a[1], "h"), { ins:true })], area:EX(area) }; }
      return null;
    }
    if(n === 4){
      const par = hz.length === 2 ? hz : vt.length === 2 ? vt : null; if(!par) return null;
      const h2 = par === hz, i = h2 ? 0 : 1, other = h2 ? vt : hz;
      const [e, f] = par.slice().sort((u, v) => u[0][1 - i] - v[0][1 - i]);
      const mk = (g, r) => h2 ? X(lo(g, 0), hi(g, 0), g[0][1], r) : Y(lo(g, 1), hi(g, 1), g[0][0], r);
      const at = other.length ? other[0][0][i] : Math.max(lo(e, i), lo(f, i));
      const hgt = h2 ? Y(b.y0, b.y1, at, "h", { ins:!other.length }) : Object.assign(X(b.x0, b.x1, at, "h"), { ins:!other.length });
      const eq = Math.abs(hi(e, i) - lo(e, i) - hi(f, i) + lo(f, i)) < EPS;
      return { k:eq ? "para" : "trap", pts:P, dims:eq ? [mk(e, "w"), hgt] : [mk(e, "a"), mk(f, "b"), hgt], area:EX(area) };
    }
    return null;
  }
  /* a shape after some cuts: the pieces, and whether every one has a formula */
  function cutUp(out, cuts){
    let L = [clean(out)];
    cuts.forEach(c => {
      const i = L.findIndex(P => chords(P).some(h => (same(h.p, c.p) && same(h.q, c.q)) || (same(h.p, c.q) && same(h.q, c.p))) || (P.some((a, j) => onSeg(c.p, a, P[(j + 1) % P.length]) || same(a, c.p)) && P.some((a, j) => onSeg(c.q, a, P[(j + 1) % P.length]) || same(a, c.q)) && inPoly(P, mid(c.p, c.q))));
      if(i < 0) return;
      const s = splitPoly(L[i], c.p, c.q); if(!s) return;
      L.splice(i, 1, s[0], s[1]);
    });
    /* read the pieces left to right, then top to bottom */
    L.sort((a, b) => { const A = bbox(a), B = bbox(b); return Math.abs(A.x0 - B.x0) > EPS ? A.x0 - B.x0 : B.y1 - A.y1; });
    const V = cuts.filter(c => Math.abs(c.p[0] - c.q[0]) < EPS).map(c => c.p[0]), Hz = cuts.filter(c => Math.abs(c.p[1] - c.q[1]) < EPS).map(c => c.p[1]);
    const uniq = a => a.filter((v, i) => a.findIndex(w => Math.abs(w - v) < EPS) === i);
    return L.map(P => { const s = simple(P), b = bbox(P); return Object.assign(s || { k:"none", pts:P, dims:[], area:EX(Math.abs(polyArea(P))) }, { sg:1, gx:uniq(V).filter(v => v <= b.x0 + EPS).length, gy:uniq(Hz).filter(v => v <= b.y0 + EPS).length }); });
  }
  /* which cuts are still worth making: only in pieces that don't have a formula yet */
  function openCuts(out, cuts){
    const L = cutUp(out, cuts); let c = [];
    L.forEach(p => { if(p.k === "none") c = c.concat(chords(p.pts)); });
    return c;
  }

  /* ---------------- a length worked out from the given lengths that line up with it ----------------
     segs: the given lengths { ax, lo, hi }. A chain of them end to end is added; a longer one less the rest is a subtraction.
     sym: the shape is symmetrical about the middle of [lo, hi] */
  function chain(segs, lo, hi, depth){
    if(Math.abs(lo - hi) < EPS) return [];
    if(depth <= 0) return null;
    const S1 = segs.filter(s => Math.abs(s.lo - lo) < EPS && s.hi <= hi + EPS).sort((a, b) => b.hi - a.hi);
    for(const s of S1){ const r = chain(segs, s.hi, hi, depth - 1); if(r) return [s.hi - s.lo].concat(r); }
    return null;
  }
  function deriveLen(segs, d, sym){
    const A = segs.filter(s => s.ax === d.ax), v = rx(d.hi - d.lo);
    if(A.some(s => Math.abs(s.lo - d.lo) < EPS && Math.abs(s.hi - d.hi) < EPS)) return { v, given:true };
    const c = chain(A, d.lo, d.hi, 3);
    if(c) return { v, how:c.map(vs).join(" + ") };
    for(const s of A.slice().sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo))){
      if(s.lo > d.lo + EPS || s.hi < d.hi - EPS) continue;
      const l = chain(A, s.lo, d.lo, 2), r = chain(A, d.hi, s.hi, 2);
      if(l && r) return { v, how:[s.hi - s.lo].concat(l, r).map(vs).join(` ${MINUS} `) };
    }
    if(sym && sym.ax === d.ax){
      const m = (sym.lo + sym.hi) / 2, all = sym.hi - sym.lo;
      if((Math.abs(d.lo - sym.lo) < EPS && Math.abs(d.hi - m) < EPS) || (Math.abs(d.lo - m) < EPS && Math.abs(d.hi - sym.hi) < EPS)) return { v, how:`${vs(all)} ÷ 2`, half:true };
      /* half of a length that sits across the middle */
      const cen = A.find(s => Math.abs(s.lo + s.hi - 2 * m) < EPS && ((Math.abs(d.lo - s.lo) < EPS && Math.abs(d.hi - m) < EPS) || (Math.abs(d.lo - m) < EPS && Math.abs(d.hi - s.hi) < EPS)));
      if(cen) return { v, how:`${vs(cen.hi - cen.lo)} ÷ 2`, half:true };
      const far = A.find(s => Math.abs(s.lo + s.hi - 2 * m) < EPS && s.hi - s.lo < all - EPS && ((Math.abs(d.lo - sym.lo) < EPS && Math.abs(d.hi - s.hi) < EPS) || (Math.abs(d.hi - sym.hi) < EPS && Math.abs(d.lo - s.lo) < EPS)));
      if(far) return { v, how:`(${vs(all)} + ${vs(far.hi - far.lo)}) ÷ 2`, half:true };
      const inn = A.find(s => Math.abs(s.lo + s.hi - 2 * m) < EPS && s.hi - s.lo < all - EPS && (Math.abs(s.lo - d.hi) < EPS || Math.abs(s.hi - d.lo) < EPS));
      if(inn && (Math.abs(d.lo - sym.lo) < EPS || Math.abs(d.hi - sym.hi) < EPS)) return { v, how:`(${vs(all)} ${MINUS} ${vs(inn.hi - inn.lo)}) ÷ 2`, half:true };
    }
    return { v, how:null };
  }

  /* ---------------- straight-sided composite shapes ----------------
     each builds { pts, segs (the given lengths, where they are), box (what to take away from the rectangle around it), ways } */
  const seg2 = (ax, lo, hi, at, o) => Object.assign({ ax, lo, hi, p:ax === "x" ? [lo, at] : [at, lo], q:ax === "x" ? [hi, at] : [at, hi] }, o || {});
  const rectPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const cut = (x0, y0, x1, y1) => ({ p:[x0, y0], q:[x1, y1] });
  const FAM = {
    L:{ nm:"an L-shape", easy:true, build(p){ const { W, H, w, h } = p, g = p.g || 0;
      const all = [seg2("x", 0, W, 0), seg2("y", 0, h, W), seg2("x", w, W, h), seg2("y", h, H, w), seg2("x", 0, w, H), seg2("y", 0, H, 0)];
      const use = [[0, 5, 4, 1], [0, 5, 2, 3], [1, 2, 3, 4]][g];
      return { W, H, pts:[[0, 0], [W, 0], [W, h], [w, h], [w, H], [0, H]], segs:use.map(i => all[i]), box:[rectPts(w, h, W, H)], ways:[[cut(w, h, w, 0)], [cut(w, h, 0, h)]] }; },
      hd:p => [p.w, p.h], mv(p, m, st){ p.w = clampS(m[0], 1, p.W - 1, st); p.h = clampS(m[1], 1, p.H - 1, st); } },
    T:{ nm:"a T-shape", easy:true, build(p){ const { W, H, a, s, t } = p, y = H - t;
      return { W, H, pts:[[a, 0], [a + s, 0], [a + s, y], [W, y], [W, H], [0, H], [0, y], [a, y]], segs:[seg2("x", 0, W, H), seg2("y", y, H, W), seg2("x", a, a + s, 0), seg2("x", 0, a, y), seg2("y", 0, H, -.0001, { dim:"l", at0:0 })],
        box:[rectPts(0, 0, a, y), rectPts(a + s, 0, W, y)], ways:[[cut(a, y, a + s, y)], [cut(a, y, a, H), cut(a + s, y, a + s, H)]] }; },
      hd:p => [p.a + p.s, p.H - p.t], mv(p, m, st){ p.s = clampS(m[0] - p.a, 1, p.W - p.a - 1, st); p.t = clampS(p.H - m[1], 1, p.H - 1, st); } },
    U:{ nm:"a U-shape", easy:true, build(p){ const { W, H, a, c, d } = p, y = H - d;
      return { W, H, pts:[[0, 0], [W, 0], [W, H], [W - c, H], [W - c, y], [a, y], [a, H], [0, H]], segs:[seg2("x", 0, W, 0), seg2("y", 0, H, 0), seg2("x", 0, a, H), seg2("x", W - c, W, H), seg2("y", y, H, a)],
        box:[rectPts(a, y, W - c, H)], ways:[[cut(a, y, 0, y), cut(W - c, y, W, y)], [cut(a, y, a, 0), cut(W - c, y, W - c, 0)]] }; },
      hd:p => [p.W - p.c, p.H - p.d], mv(p, m, st){ p.c = clampS(p.W - m[0], 1, p.W - p.a - 1, st); p.d = clampS(p.H - m[1], 1, p.H - 1, st); } },
    house:{ nm:"a rectangle with a triangle on top", easy:true, up:true, build(p){ const { W, H, h } = p;
      return { W, H, sym:{ ax:"x", lo:0, hi:W }, ticks:[[[W, h], [W / 2, H]], [[W / 2, H], [0, h]]], pts:[[0, 0], [W, 0], [W, h], [W / 2, H], [0, h]], segs:[seg2("x", 0, W, 0), seg2("y", 0, h, W), seg2("y", 0, H, -.0001, { dim:"l", at0:0 })],
        box:[[[0, h], [W / 2, H], [0, H]], [[W, h], [W, H], [W / 2, H]]], ways:[[cut(0, h, W, h)], [cut(W / 2, H, W / 2, 0)]] }; },
      hd:p => [p.W / 2, p.H], mv(p, m, st){ p.H = clampS(m[1], p.h + 1, p.h + p.W, st); } },
    step:{ nm:"a staircase shape", build(p){ const { W, H, x1, x2, h1, h2 } = p;
      return { W, H, pts:[[0, 0], [W, 0], [W, h1], [x2, h1], [x2, h2], [x1, h2], [x1, H], [0, H]], segs:[seg2("x", 0, W, 0), seg2("y", 0, H, 0), seg2("y", 0, h1, W), seg2("y", h1, h2, x2), seg2("x", x1, x2, h2), seg2("x", 0, x1, H)],
        box:[rectPts(x1, h2, W, H), rectPts(x2, h1, W, h2)], ways:[[cut(x1, h2, x1, 0), cut(x2, h1, x2, 0)], [cut(x2, h1, 0, h1), cut(x1, h2, 0, h2)]] }; },
      hd:p => [p.x2, p.h1], mv(p, m, st){ p.x2 = clampS(m[0], p.x1 + 1, p.W - 1, st); p.h1 = clampS(m[1], 1, p.h2 - 1, st); } },
    corner:{ nm:"a rectangle with a corner cut off", up:true, build(p){ const { W, H, h, t } = p;
      return { W, H, pts:[[0, 0], [W, 0], [W, h], [t, H], [0, H]], segs:[seg2("x", 0, W, 0), seg2("y", 0, H, 0), seg2("y", 0, h, W), seg2("x", 0, t, H)],
        box:[[[W, h], [W, H], [t, H]]], ways:[[cut(t, H, t, 0)], [cut(W, h, 0, h)]] }; },
      hd:p => [p.t, p.H], mv(p, m, st){ p.t = clampS(m[0], 1, p.W - 1, st); } },
    arrow:{ nm:"an arrow", flat:true, build(p){ const { W, L, s, b } = p, y0 = (b - s) / 2, m = b / 2;
      return { W, H:b, sym:{ ax:"y", lo:0, hi:b }, ticks:[[[L, 0], [W, m]], [[W, m], [L, b]]], pts:[[0, y0], [L, y0], [L, 0], [W, m], [L, b], [L, y0 + s], [0, y0 + s]], segs:[seg2("x", 0, W, -.0001, { dim:"b", at0:0 }), seg2("x", 0, L, y0 + s), seg2("y", y0, y0 + s, 0), seg2("y", 0, b, W + .0001, { dim:"r", at0:W })],
        box:null, ways:[[cut(L, y0, L, y0 + s)]] }; },
      hd:p => [p.L, p.b], mv(p, m, st){ p.L = clampS(m[0], 1, p.W - 1, st); } },
    barn:{ nm:"a rectangle with a trapezium on top", up:true, build(p){ const { W, H, h, t } = p, a = (W - t) / 2;
      return { W, H, sym:{ ax:"x", lo:0, hi:W }, ticks:[[[W, h], [W - a, H]], [[a, H], [0, h]]], pts:[[0, 0], [W, 0], [W, h], [W - a, H], [a, H], [0, h]], segs:[seg2("x", 0, W, 0), seg2("y", 0, h, W), seg2("x", a, W - a, H), seg2("y", 0, H, -.0001, { dim:"l", at0:0 })],
        box:[[[0, h], [a, H], [0, H]], [[W, h], [W, H], [W - a, H]]], ways:[[cut(0, h, W, h)], [cut(a, H, a, 0), cut(W - a, H, W - a, 0)]] }; },
      hd:p => [p.W - (p.W - p.t) / 2, p.H], mv(p, m, st){ const a = clampS(p.W - m[0], .5, p.W / 2 - .5, .5); p.t = p.W - 2 * a; } }
  };
  function clampS(v, lo, hi, st){ return rx(clamp(Math.round(v / st) * st, lo, hi)); }
  /* turning a shape over: left to right (fx), top to bottom (fy) */
  function flipB(B, o){
    if(!o || (!o.x && !o.y)) return B;
    const f = p => [o.x ? rx(B.W - p[0]) : p[0], o.y ? rx(B.H - p[1]) : p[1]];
    const fs = s => { const p = f(s.p), q = f(s.q), i = s.ax === "x" ? 0 : 1; const r = Object.assign({}, s, { lo:Math.min(p[i], q[i]), hi:Math.max(p[i], q[i]), p, q });
      if(s.dim){ r.dim = o.x && s.dim === "l" ? "r" : o.x && s.dim === "r" ? "l" : o.y && s.dim === "b" ? "t" : s.dim; if(s.at0 != null) r.at0 = i === 1 ? (o.x ? B.W - s.at0 : s.at0) : (o.y ? B.H - s.at0 : s.at0); } return r; };
    return Object.assign({}, B, { pts:B.pts.map(f), segs:B.segs.map(fs), box:B.box && B.box.map(P => P.map(f)), ways:B.ways.map(w => w.map(c => ({ p:f(c.p), q:f(c.q) }))), ticks:B.ticks && B.ticks.map(t => t.map(f)) });
  }
  const buildS = q => flipB(FAM[q.f].build(q.p), q.o);

  /* a way of working it out: { cuts } or { box:true } → the parts, with every length they need and where it comes from */
  const NUMN = ["", "₁", "₂", "₃", "₄", "₅", "₆", "₇"];
  const SHN = { rect:"rectangle", tri:"triangle", trap:"trapezium", para:"parallelogram", semi:"semicircle", quad:"quarter circle", sector:"sector", circ:"circle", three:"three-quarter circle", none:"shape" };
  function wayOf(B, way){
    let parts;
    if(way.box){
      const b = bbox(B.pts), whole = simple(rectPts(b.x0, b.y0, b.x1, b.y1));
      parts = [Object.assign(whole, { sg:1, nm:"whole", whole:true })].concat(B.box.map((P, i) => Object.assign(simple(P), { sg:-1, nm:B.box.length > 1 ? "corner " + (i + 1) : "corner" })));
    } else { parts = cutUp(B.pts, way.cuts); parts.forEach((p, i) => { p.nm = "A" + NUMN[i + 1]; }); }
    parts.forEach(p => p.dims.forEach(d => { const r = deriveLen(B.segs, d, B.sym); d.v = r.v; d.given = !!r.given; d.how = r.how; }));
    const miss = [];
    parts.forEach((p, i) => p.dims.forEach(d => { if(!d.given && !miss.some(m => m.ax === d.ax && Math.abs(m.lo - d.lo) < EPS && Math.abs(m.hi - d.hi) < EPS)) miss.push({ ax:d.ax, lo:d.lo, hi:d.hi, v:d.v, how:d.how, part:i }); }));
    parts.forEach(p => { p.fm = fmOf(p); });
    return { box:!!way.box, cuts:way.cuts || [], parts, miss, tot:exSum(parts), done:parts.every(p => p.k !== "none") };
  }
  const shName = p => p.k === "rect" && Math.abs(p.dims[0].v - p.dims[1].v) < EPS ? "square" : SHN[p.k];
  /* the numbers in a part's formula, as [text, …]: the page sets them out */
  function fmOf(p){
    const V = {}; p.dims.forEach(d => { V[d.r] = vs(d.v); });
    if(p.k === "rect" || p.k === "para") return `${V.w} × ${V.h}`;
    if(p.k === "tri") return `½ × ${V.w} × ${V.h}`;
    if(p.k === "trap") return `½ × (${V.a} + ${V.b}) × ${V.h}`;
    return "";
  }

  /* ---------------- shapes with circles in them ----------------
     { out (the outline), parts, given labels, joins } ; an arc is a run of points, its area is exact */
  const frac360 = th => { const g = gcd(th, 360); return [th / g, 360 / g]; };
  function secP(cx, cy, r, a0, a1, o){
    const th = Math.abs(a1 - a0), k = th === 180 ? "semi" : th === 90 ? "quad" : th === 270 ? "three" : th === 360 ? "circ" : "sector";
    const pts = th === 360 ? arcPts(cx, cy, r, a0, a1).slice(0, -1) : [[cx, cy]].concat(arcPts(cx, cy, r, a0, a1));
    return Object.assign({ k, pts, cx, cy, r, a0, a1, th, fr:frac360(th), sg:1, area:EX(0, th / 360 * r * r) }, o || {});
  }
  const recP = (x0, y0, x1, y1, o) => Object.assign(simple(rectPts(x0, y0, x1, y1)), { sg:1 }, o || {});
  const lab = (p, q, v, o) => Object.assign({ p, q, v }, o || {});
  const CIR = {
    semi:{ nm:"a semicircle", one:true, build(p){ const r = p.d / 2; return { out:arcPts(r, 0, r, 0, 180), labs:[lab([0, 0], [p.d, 0], p.d)], parts:[secP(r, 0, r, 0, 180)], diam:p.d, r }; } },
    quad:{ nm:"a quarter circle", one:true, build(p){ return { out:[[0, 0]].concat(arcPts(0, 0, p.r, 0, 90)), labs:[lab([0, 0], [p.r, 0], p.r)], parts:[secP(0, 0, p.r, 0, 90)], ra:[[0, 0]], r:p.r }; } },
    sector:{ nm:"a sector", one:true, build(p){ return { out:[[0, 0]].concat(arcPts(0, 0, p.r, 0, p.th)), labs:[lab([0, 0], [p.r, 0], p.r)], ang:p.th, parts:[secP(0, 0, p.r, 0, p.th)], r:p.r }; } },
    window:{ nm:"a rectangle with a semicircle on top", build(p){ const { w, h } = p, r = w / 2; const segs = p.tot ? [seg2("y", 0, h + r, -.0001, { dim:"l", at0:0 })] : null;
      return { out:[[0, 0], [w, 0], [w, h]].concat(arcPts(r, h, r, 0, 180).slice(1)), labs:[lab([0, 0], [w, 0], w)].concat(p.tot ? [lab([0, 0], [0, h + r], h + r, { dim:"l" })] : [lab([0, 0], [0, h], h)]),
        parts:[recP(0, 0, w, h, { gy:0 }), secP(r, h, r, 0, 180, { gy:1 })], diam:w, r, miss:p.tot ? [{ v:h, how:`${vs(h + r)} ${MINUS} ${vs(r)}`, part:0, r:"h", why:"the rectangle's height: the total height less the radius" }] : [], segs }; } },
    stadium:{ nm:"a rectangle with a semicircle at each end", build(p){ const { l, d } = p, r = d / 2;
      return { out:[[0, 0], [l, 0]].concat(arcPts(l, r, r, -90, 90).slice(1), [[0, d]], arcPts(0, r, r, 90, 270).slice(1, -1)), labs:[lab([0, 0], [l, 0], l), lab([0, 0], [0, d], d, { ins:true })],
        parts:[recP(0, 0, l, d), secP(0, r, r, 90, 270, { gx:-1 }), secP(l, r, r, -90, 90, { gx:1 })], diam:d, r, join:{ on:[1, 2], to:[[l + r, 0], [r, 0]], g:1, say:"The two semicircles are the same size: slide them together and they make one whole circle.", nm:"circle" } }; } },
    cone:{ nm:"a triangle with a semicircle on top", build(p){ const { d, h } = p, r = d / 2, T = simple([[0, 0], [r, -h], [d, 0]]); T.dims[1].ins = true;
      return { out:[[r, -h], [d, 0]].concat(arcPts(r, 0, r, 0, 180).slice(1)), labs:[lab([0, 0], [d, 0], d, { ins:true, sd:1, t:.23 }), lab([r, -h], [r, 0], h, { ins:true, t:.3 })],
        parts:[Object.assign(T, { sg:1, gy:-1 }), secP(r, 0, r, 0, 180)], diam:d, r }; } },
    slice:{ nm:"a rectangle with a quarter circle beside it", build(p){ const { w, r } = p;
      return { out:[[0, 0], [w + r, 0]].concat(arcPts(w, 0, r, 0, 90).slice(1), [[0, r]]), labs:[lab([0, 0], [w + r, 0], w + r), lab([0, 0], [0, r], r)],
        parts:[recP(0, 0, w, r), secP(w, 0, r, 0, 90, { gx:1 })], r, miss:[{ v:w, how:`${vs(w + r)} ${MINUS} ${vs(r)}`, part:0, r:"w", why:"the rectangle's length: the whole length less the radius" }] }; } },
    flower:{ nm:"a square with a semicircle on each side", build(p){ const { s } = p, r = s / 2;
      return { out:arcPts(r, 0, r, 180, 360).concat(arcPts(s, r, r, -90, 90).slice(1), arcPts(r, s, r, 0, 180).slice(1), arcPts(0, r, r, 90, 270).slice(1, -1)), labs:[lab([0, 0], [s, 0], s, { ins:true })],
        parts:[recP(0, 0, s, s), secP(r, 0, r, 180, 360, { gy:-1 }), secP(r, s, r, 0, 180, { gy:1 }), secP(0, r, r, 90, 270, { gx:-1 }), secP(s, r, r, -90, 90, { gx:1 })], diam:s, r,
        join:{ on:[1, 2, 3, 4], to:[[s, r], [s, -r], [2 * s + r, 0], [s + r, 0]], g:1, g2:2, say:"Four semicircles of the same size make two whole circles.", nm:"2 circles" } }; } },
    three:{ nm:"three-quarters of a circle with a square in the corner", build(p){ const { r } = p;
      return { out:arcPts(0, 0, r, 90, 360).concat([[r, r]]), labs:[lab([0, 0], [-r, 0], r, { ins:true })], parts:[secP(0, 0, r, 90, 360, { ra:180 }), recP(0, 0, r, r, { gx:1, gy:1 })], ra:[], r }; } }
  };

  /* ---------------- shaded areas: a whole with something taken out ---------------- */
  const TAKE = {
    csq:{ say:"A circle has been cut out of a square.", nm:"a circle cut out of a square", circ:true, build(p){ const { s } = p, r = s / 2; return { W:s, labs:[lab([0, 0], [s, 0], s)], parts:[recP(0, 0, s, s, { nm:"square" }), secP(r, r, r, 0, 360, { sg:-1, nm:"circle" })], diam:s, r }; } },
    ring:{ say:"A small circle has been cut out of a big one with the same centre.", nm:"a ring", circ:true, build(p){ const { R, r } = p; return { W:2 * R, labs:[lab([R, R], [2 * R, R], R, { ins:true, sd:1, t:.82 }), lab([R, R], [R - r * .7071, R + r * .7071], r, { ins:true })], parts:[secP(R, R, R, 0, 360, { nm:"big circle" }), secP(R, R, r, 0, 360, { sg:-1, nm:"small circle" })], r, dot:[R, R] }; } },
    path:{ say:"A path, the same width everywhere, goes all the way round a rectangle.", nm:"a path around a rectangle", build(p){ const { l, b, w } = p, L = l + 2 * w, Bq = b + 2 * w;
      const inG = !p.outer, labs = inG ? [lab([w, w], [w + l, w], l, { inn:true }), lab([w, w], [w, w + b], b, { inn:true }), lab([w + l, w + b / 2], [L, w + b / 2], w, { ins:true, tiny:true })]
        : [lab([0, 0], [L, 0], L), lab([0, 0], [0, Bq], Bq), lab([w + l, w + b / 2], [L, w + b / 2], w, { ins:true, tiny:true })];
      const miss = inG ? [{ v:L, how:`${vs(l)} + ${vs(w)} + ${vs(w)}`, part:0, r:"w" }, { v:Bq, how:`${vs(b)} + ${vs(w)} + ${vs(w)}`, part:0, r:"h" }] : [{ v:l, how:`${vs(L)} ${MINUS} ${vs(w)} ${MINUS} ${vs(w)}`, part:1, r:"w" }, { v:b, how:`${vs(Bq)} ${MINUS} ${vs(w)} ${MINUS} ${vs(w)}`, part:1, r:"h" }];
      const P4 = [recP(0, 0, l + w, w, { nm:"A₁" }), recP(l + w, 0, L, b + w, { nm:"A₂", gx:1.3 }), recP(w, b + w, L, Bq, { nm:"A₃", gx:1.3, gy:1 }), recP(0, w, w, Bq, { nm:"A₄", gy:1 })];
      P4.forEach(q => { q.dims.forEach(d => { d.v = rx(d.hi - d.lo); d.given = true; }); q.fm = fmOf(q); });
      return { W:L, labs, miss, missWhy:inG ? "The path is on both sides, so its width is added twice." : "The path is on both sides, so its width is taken away twice.", parts:[recP(0, 0, L, Bq, { nm:"whole" }), recP(w, w, w + l, w + b, { sg:-1, nm:"inside" })], alt:P4, altSay:"Go round like a pinwheel: four rectangles, two of each size. The same area." }; } },
    corners:{ say:"A quarter circle has been cut from each corner of a rectangle.", nm:"a rectangle with a quarter circle cut from each corner", circ:true, build(p){ const { W, H, r } = p;
      return { W, labs:[lab([0, 0], [W, 0], W, { off:1 }), lab([0, 0], [0, H], H, { off:1 }), lab([W, H], [W, H - r], r, { off:1 })], parts:[recP(0, 0, W, H, { nm:"rectangle" }), secP(0, 0, r, 0, 90, { sg:-1 }), secP(W, 0, r, 90, 180, { sg:-1 }), secP(W, H, r, 180, 270, { sg:-1 }), secP(0, H, r, 270, 360, { sg:-1 })], r,
        join:{ on:[1, 2, 3, 4], cen:[[0, 0], [W, 0], [W, H], [0, H]], say:"The four quarter circles are the same size: slide them together and they make one whole circle.", nm:"circle", one:1 } }; } },
    bites:{ say:"A semicircle has been cut from each end of a rectangle.", nm:"a rectangle with a semicircle cut from each end", circ:true, build(p){ const { W, d } = p, r = d / 2;
      return { W, labs:[lab([0, 0], [W, 0], W), lab([W, 0], [W, d], d, { off:1 })], parts:[recP(0, 0, W, d, { nm:"rectangle" }), secP(0, r, r, -90, 90, { sg:-1 }), secP(W, r, r, 90, 270, { sg:-1 })], diam:d, r,
        join:{ on:[1, 2], cen:[[0, r], [W, r]], say:"The two semicircles are the same size: together they make one whole circle.", nm:"circle", one:1 } }; } },
    tris:{ say:"A triangle has been cut out of a semicircle.", nm:"a triangle cut out of a semicircle", circ:true, build(p){ const r = p.d / 2, T = simple([[0, 0], [p.d, 0], [r, r]]);
      return { W:p.d, labs:[lab([0, 0], [p.d, 0], p.d)], parts:[secP(r, 0, r, 0, 180, { nm:"semicircle" }), Object.assign(T, { sg:-1, nm:"triangle" })], diam:p.d, r, note:"The triangle's height is a radius, because its top corner is on the semicircle." }; } },
    sqc:{ say:"A square has been cut out of a circle.", nm:"a square cut out of a circle", circ:true, build(p){ const r = p.d / 2, T = { k:"rhom", pts:[[r, 0], [2 * r, r], [r, 2 * r], [0, r]], dims:[{ ax:"x", lo:0, hi:p.d, p:[0, r], q:[p.d, r], r:"w", ins:true, t:.24 }, { ax:"y", lo:0, hi:p.d, p:[r, 0], q:[r, p.d], r:"h", ins:true, t:.76 }], area:EX(p.d * p.d / 2) };
      return { W:p.d, labs:[lab([0, r], [p.d, r], p.d, { ins:true })], parts:[secP(r, r, r, 0, 360, { nm:"circle" }), Object.assign(T, { sg:-1, nm:"square" })], diam:p.d, r, note:"We don't know the square's side, but we do know its diagonals: both are the circle's diameter." }; } },
    wave:{ nm:"a rectangle with a bite and a bump", move:true, build(p){ const { W, H, r } = p, y = H / 2;
      const body = [[0, 0], [W, 0], [W, H], [0, H]].concat(arcPts(0, y, r, 90, -90));
      return { W:W + r, labs:[lab([0, 0], [W, 0], W, { off:1 }), lab([0, H], [0, 0], H, { off:1 })], out:[[0, 0], [W, 0]].concat(arcPts(W, y, r, -90, 90), [[W, H], [0, H]], arcPts(0, y, r, 90, -90)), body, bump:secP(W, y, r, -90, 90), parts:[recP(0, 0, W, H, { nm:"rectangle" })], r }; } },
    leaf:{ nm:"a leaf inside a square", circ:true, build(p){ const { s } = p;
      return { W:s, labs:[lab([0, 0], [s, 0], s)], leaf:arcPts(0, 0, s, 0, 90).concat(arcPts(s, s, s, 180, 270).slice(1, -1)), parts:[secP(0, 0, s, 0, 90, { nm:"quarter 1" }), secP(s, s, s, 180, 270, { nm:"quarter 2" }), recP(0, 0, s, s, { sg:-1, nm:"square" })], r:s }; } }
  };
  function finish(B){
    B.parts.forEach((p, i) => {
      (p.dims || []).forEach(d => { d.v = rx(d.hi - d.lo); d.given = !(B.miss || []).some(m => m.part === i && m.r === d.r); if(!d.given) d.how = B.miss.find(m => m.part === i && m.r === d.r).how; });
      if(p.k === "rhom") p.fm = `½ × ${vs(p.dims[0].v)} × ${vs(p.dims[1].v)}`; else if(p.dims) p.fm = fmOf(p);
      if(!p.nm) p.nm = p.sg < 0 ? SHN[p.k] : "A" + NUMN[i + 1];
    });
    B.miss = B.miss || []; B.tot = exSum(B.parts);
    return B;
  }

  /* ---------------- the questions (all contexts made up) ---------------- */
  const SHAPES1 = { easy:["L", "T", "U", "house"], hard:["step", "corner", "arrow", "barn", "L2"] };
  const SHAPES2 = { one:["semi", "quad", "sector"], more:["window", "stadium", "cone", "slice", "flower", "three"] };
  const SHAPES3 = { str:["path", "wave"], circ:["csq", "ring", "corners", "bites", "tris", "sqc", "leaf"] };
  const PROBS = { rate:["turf", "pool", "glass"], pack:["tiles", "paint", "stage", "lawn"] };
  const decQ = set => set.num === "dec" || (set.num === "mix" && Math.random() < .35);
  /* a length: whole, or (dec) with one decimal place */
  const len = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? r1(v + pick([.5, .5, .2, .4, .6, .8])) : v; };
  const even = (lo, hi) => 2 * rnd(Math.ceil(lo / 2), Math.floor(hi / 2));
  function parS(f, dec, big){
    const k = big || 1, L = (a, b) => len(a, b, dec);
    if(f === "L"){ const W = rnd(8, 15) * k, H = rnd(6, 12) * k; return { W, H, w:L(3, W - 3), h:L(2, H - 3), g:0 }; }
    if(f === "T"){ const W = rnd(9, 15), H = rnd(7, 12), s = L(2, 5), a = L(2, W - 5 - 2); return { W, H, a, s, t:L(2, H - 4) }; }
    if(f === "U"){ const W = rnd(10, 16), H = rnd(6, 11), a = L(2, 4), c = L(2, 5); return { W, H, a, c, d:L(3, H - 2) }; }
    if(f === "house"){ const W = even(6, 14), h = L(3, 7); return { W, h, H:r1(h + rnd(2, Math.max(3, Math.round(W * .7)))) }; }
    if(f === "step"){ const x1 = L(2, 5), x2 = r1(x1 + rnd(2, 5)), h1 = L(2, 4), h2 = r1(h1 + rnd(2, 4)); return { x1, x2, h1, h2, W:Math.ceil(x2) + rnd(2, 5), H:Math.ceil(h2) + rnd(2, 4) }; }
    if(f === "corner"){ const W = rnd(8, 14), H = rnd(6, 11); return { W, H, h:L(2, H - 2), t:L(3, W - 3) }; }
    if(f === "arrow"){ const L1 = L(5, 9), b = even(6, 10); return { L:L1, W:Math.ceil(L1) + rnd(3, 5), s:even(2, b - 4), b }; }
    const W = even(9, 16), t = even(4, W - 4), h = L(3, 6); return { W, t, h, H:r1(h + rnd(2, 4)) };
  }
  const DP2 = e => dpOf(e.a) <= 2 && dpOf(rx(Math.abs(e.b))) <= 3;
  /* no thin slivers, areas that write exactly */
  function okS(q){
    const B = buildS(q), big = Math.max(B.W, B.H);
    if(B.W / B.H > 2.2 || B.H / B.W > 1.5) return false;
    const all = B.ways.map(c => wayOf(B, { cuts:c })).concat(B.box ? [wayOf(B, { box:true })] : []);
    return all.every(w => w.done && w.parts.every(p => dpOf(p.area.a) <= 2 && p.dims.every(d => d.v >= big * .14 && d.how !== null)) && w.miss.every(m => m.how));
  }
  function parC(f, dec){
    const d2 = (lo, hi) => dec ? rnd(lo, hi) : even(lo, hi);
    if(f === "semi") return { d:d2(4, 20) };
    if(f === "quad") return { r:dec ? r1(rnd(2, 9) + .5) : rnd(3, 12) };
    if(f === "sector"){ for(;;){ const th = pick([30, 45, 60, 72, 120, 135, 150, 210, 225, 240, 300, 330]), r = rnd(3, 12); if(dpOf(rx(r * r * th / 360)) <= 1) return { r, th }; } }
    if(f === "window"){ const w = d2(4, 12), tot = Math.random() < .4; return { w, h:len(Math.ceil(w * .6), Math.ceil(w * 1.4), dec), tot }; }
    if(f === "stadium"){ const d = d2(4, 10); return { d, l:len(d + 1, d * 2 + 2, dec) }; }
    if(f === "cone"){ const d = d2(4, 10); return { d, h:rnd(Math.ceil(d * .9), d * 2 - 1) }; }
    if(f === "slice"){ const r = rnd(3, 9); return { r, w:len(Math.ceil(r * .6), r + 4, dec) }; }
    if(f === "flower") return { s:d2(4, 12) };
    return { r:rnd(2, 10) };
  }
  function parT(f, dec){
    if(f === "csq") return { s:dec ? rnd(5, 15) : even(4, 20) };
    if(f === "ring"){ const R = rnd(4, 12); return { R, r:rnd(Math.ceil(R * .4), Math.max(Math.ceil(R * .4), Math.floor(R * .78))) }; }
    if(f === "path"){ const b = rnd(4, 8); return { b, l:b + rnd(2, 5), w:dec ? pick([.5, 1.5, 1.2, .8]) : pick([1, 2]), outer:Math.random() < .35 }; }
    if(f === "corners"){ const H = rnd(7, 11), W = H + rnd(2, 5); return { W, H, r:rnd(2, Math.floor(H / 2) - 1) }; }
    if(f === "bites"){ const d = dec ? rnd(4, 8) : even(4, 8); return { d, W:Math.round(d * 1.5) + rnd(2, 5) }; }
    if(f === "tris") return { d:dec ? rnd(5, 15) : even(4, 20) };
    if(f === "sqc") return { d:even(4, 20) };
    if(f === "wave"){ const r = rnd(1, 3), H = 2 * r + rnd(2, 4); return { r, H, W:Math.max(H, 3 * r) + rnd(2, 5) }; }
    return { s:even(4, 12) };
  }
  const UN = () => pick(["cm", "m", "m"]);
  function makeQ(tab, set){
    const dec = decQ(set);
    if(tab === 1){
      const pool = set.s1 === "easy" ? SHAPES1.easy : set.s1 === "hard" ? SHAPES1.hard : SHAPES1.easy.concat(SHAPES1.hard);
      const f0 = pick(pool), f = f0 === "L2" ? "L" : f0, p = parS(f, dec); if(f0 === "L2") p.g = pick([1, 2]);
      return { tab:1, f, p, o:{ x:Math.random() < .5, y:!FAM[f].up && f !== "arrow" && Math.random() < .5 }, u:UN(), wd:rnd(0, 2) };
    }
    if(tab === 2){ const pool = set.s2 === "one" ? SHAPES2.one : set.s2 === "more" ? SHAPES2.more : SHAPES2.one.concat(SHAPES2.more, SHAPES2.more); const f = pick(pool); return { tab:2, f, p:parC(f, dec), u:UN() }; }
    if(tab === 3){ const pool = set.s3 === "str" ? SHAPES3.str : set.s3 === "circ" ? SHAPES3.circ : SHAPES3.str.concat(SHAPES3.circ); const f = pick(pool); return { tab:3, f, p:parT(f, dec), u:UN() }; }
    const c = pick(set.s4 === "rate" ? PROBS.rate : set.s4 === "pack" ? PROBS.pack : PROBS.rate.concat(PROBS.pack));
    if(c === "turf"){ const f = pick(["L", "step", "U", "corner"]); return { tab:4, c, f, p:parS(f, dec), o:{ x:Math.random() < .5, y:!FAM[f].up && Math.random() < .5 }, u:"m", wd:rnd(0, 2), rate:pick([9, 11, 12, 14, 15]) }; }
    if(c === "tiles"){ const f = pick(["L", "T", "L"]); return { tab:4, c, f, p:f === "L" ? { W:rnd(5, 8), H:rnd(4, 6), w:pick([2, 2.5, 3]), h:pick([1.5, 2, 2.5]), g:0 } : { W:rnd(6, 8), H:rnd(5, 6), a:pick([1.5, 2]), s:pick([2, 2.5, 3]), t:pick([1.5, 2]) }, o:{ x:Math.random() < .5, y:Math.random() < .5 }, u:"m", wd:rnd(0, 2), cover:pick([1.5, 2, 2.5]), price:pick([42, 48, 55, 64]) }; }
    if(c === "paint") return { tab:4, c, u:"m", W:pick([5, 5.5, 6, 6.5, 7]), H:pick([2.4, 2.5, 2.7, 3]), door:[pick([.8, .9]), 2], win:[pick([1.2, 1.5, 1.8, 2]), pick([1, 1.2])], cover:pick([6, 7, 8]), coats:2, price:pick([24, 28, 32]) };
    if(c === "pool"){ const b = rnd(3, 5); return { tab:4, c, u:"m", p:{ b, l:b + rnd(3, 5), w:pick([1, 1.5, 2]) }, rate:pick([45, 52, 60, 68]) }; }
    if(c === "glass") return { tab:4, c, u:"m", w:pick([60, 80, 100, 120]), h:pick([90, 100, 120, 130, 150]), rate:pick([120, 140, 160, 180]) };
    if(c === "stage"){ const w = even(6, 10); return { tab:4, c, u:"m", p:{ w, h:rnd(3, 6) }, cover:pick([8, 9, 10, 12]), price:pick([26, 34, 39]) }; }
    const d = even(4, 8); return { tab:4, c, u:"m", p:{ d, l:d + rnd(3, 8) }, cover:pick([8, 10, 12, 15]), price:pick([9, 12, 14]) };
  }
  const DEFQ = {
    1:() => ({ tab:1, f:"L", p:{ W:12, H:9, w:5, h:4, g:0 }, o:{}, u:"m", wd:0 }),
    2:() => ({ tab:2, f:"stadium", p:{ l:10, d:6 }, u:"m" }),
    3:() => ({ tab:3, f:"csq", p:{ s:10 }, u:"cm" }),
    4:() => ({ tab:4, c:"tiles", f:"L", p:{ W:7, H:5, w:3, h:2, g:0 }, o:{}, u:"m", wd:0, cover:2, price:48 })
  };
  const qSig = q => JSON.stringify([q.tab, q.f, q.c, q.p, q.o, q.u, q.w, q.h, q.W, q.H]);

  /* ---------------- everything worked out from a question ----------------
     R.M: the picture ({ out, labs, ways: [the way, another way], take, … }); R.tot the exact area; then what a problem asks */
  const segLab = s => { const p = s.p.slice(), q = s.q.slice(), i = s.ax === "x" ? 1 : 0; if(s.at0 != null){ p[i] = q[i] = s.at0; } return { p, q, v:rx(s.hi - s.lo), dim:s.dim }; };
  function modelS(q, way, sc){
    const B = buildS(q), ways = B.ways.map(c => ({ cuts:c })); if(B.box) ways.push({ box:true });
    const w0 = way || ways[(q.wd || 0) % ways.length], W0 = wayOf(B, w0);
    /* another way: take away if we cut, cut if we took away (an arrow has only one way of its own) */
    const alt = w0.box ? { cuts:B.ways[0] } : B.box ? { box:true } : null;
    return { B, out:B.pts, labs:B.segs.map(segLab), ticks:B.ticks, ways:[W0, alt ? wayOf(B, alt) : null], cutable:true };
  }
  function modelC(f, p){ const B = finish(CIR[f].build(p)); return { out:B.out, labs:B.labs, ways:[{ parts:B.parts, miss:B.miss, tot:B.tot, join:B.join, done:true }, null], r:B.r, diam:B.diam, ang:B.ang, one:!!CIR[f].one, ra:f === "quad" }; }
  function modelT(f, p){
    const B = finish(TAKE[f].build(p)), alt = B.alt ? { parts:B.alt, miss:[], tot:exSum(B.alt), done:true, say:B.altSay } : null;
    return { take:!TAKE[f].move && f !== "leaf", kind:f, out:B.out || B.parts[0].pts, labs:B.labs, body:B.body, bump:B.bump, leaf:B.leaf, note:B.note, W:B.W,
      ways:[{ parts:B.parts, miss:B.miss, missWhy:B.missWhy, tot:B.tot, join:B.join, box:true, done:true }, alt], r:B.r, diam:B.diam, dot:B.dot, ra:false };
  }
  function modelWall(q){
    const { W, H, door, win } = q, x = r1(W * .14), wx = r1(W - win[0] - W * .16), wy = r1(H - win[1] - .5);
    const parts = [recP(0, 0, W, H, { nm:"wall" }), recP(x, 0, x + door[0], door[1], { sg:-1, nm:"door" }), recP(wx, wy, wx + win[0], wy + win[1], { sg:-1, nm:"window" })];
    parts.forEach(p => { p.dims.forEach(d => { d.v = rx(d.hi - d.lo); d.given = true; }); p.fm = fmOf(p); });
    return { take:true, kind:"wall", out:parts[0].pts, labs:[lab([0, 0], [W, 0], W), lab([0, 0], [0, H], H)], ways:[{ parts, miss:[], tot:exSum(parts), box:true, done:true }, null], W };
  }
  function derive(q){
    const R = { q, u:q.u || "" };
    if(q.tab === 1) R.M = modelS(q, q.way);
    else if(q.tab === 2) R.M = modelC(q.f, q.p);
    else if(q.tab === 3) R.M = modelT(q.f, q.p);
    else {
      if(q.c === "turf" || q.c === "tiles") R.M = modelS(q, q.way);
      else if(q.c === "paint") R.M = modelWall(q);
      else if(q.c === "pool") R.M = modelT("path", q.p);
      else if(q.c === "glass"){ R.Mcm = modelC("window", { w:q.w, h:q.h }); R.M = modelC("window", { w:rx(q.w / 100), h:rx(q.h / 100) }); }
      else if(q.c === "stage") R.M = modelC("window", q.p);
      else R.M = modelC("stadium", q.p);
    }
    R.tot = R.M.ways[0].tot; R.val = exVal(R.tot); R.pi = Math.abs(R.tot.b) > 1e-9;
    if(q.tab === 4){
      R.need = R.val * (q.coats || 1);
      if(q.cover){ R.packs = R.need / q.cover; R.buy = Math.ceil(R.packs - 1e-9); R.cost = R.buy * q.price; }
      else R.cost = Math.round(R.val * q.rate * 100 + 1e-7) / 100;
    }
    return R;
  }
  function okQ(q){
    if(q.f && (q.tab === 1 || q.c === "turf" || q.c === "tiles") && !okS(q)) return { ok:false };
    const R = derive(q);
    if(!DP2(R.tot) || !(R.val > 0)) return { ok:false };
    if(R.packs != null){ const f = R.packs - Math.floor(R.packs); if(f < .08 || f > .93 || R.buy < 3 || R.buy > 24) return { ok:false }; }
    return { ok:true };
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
  const S = { set:{ tab:1, s1:"mix", s2:"mix", s3:"mix", s4:"mix", num:"whole", ans:"both", dp:1, pred:true, alt:true, mis:false, grid:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, cuts:[], sel:-1, hov:-1, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);
  const DP = () => +S.set.dp || 1;
  const dpWords = dp => dp === 1 ? "1 decimal place" : "2 decimal places";

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const SENT = t => ({ sent:t });
  const UNF = { "1/2":"½", "1/4":"¼", "3/4":"¾", "1/3":"⅓", "2/3":"⅔", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘" };
  const frT = (n, d) => UNF[n + "/" + d] || `${n}/${d}`;
  const frH = (n, d) => FR(n, d);
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const halfH = s => s.replace(/½/g, FR(1, 2));
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const KEYCAP = { pi:["π"], sq:["x²"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], neg:["(−)"] };
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }

  /* a sum never breaks in the middle, and a number stays with its unit */
  const NB = t => t.replace(/ ([×−+÷]) (?=[\d(½¼¾π⅓⅔$])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m²|cm²|mm²|m|cm|mm)(?![a-z])/g, "$1\u00a0$2");

  /* ---------------- a part's formula, in words and symbols ---------------- */
  const PC = ["co", "cb", "cp", "ct", "cy", "cs", "cs"];                                 /* the parts' colours */
  const round = p => p.r != null && p.th != null;
  const fmT = p => round(p) ? (p.th === 360 ? "" : frT(p.fr[0], p.fr[1]) + " × ") + `π × ${vs(p.r)}²` : p.fm;
  const fmH = p => round(p) ? (p.th === 360 ? "" : frH(p.fr[0], p.fr[1]) + `<span class="op">×</span>`) + `π × ${SQ(vs(p.r))}` : halfH(p.fm);
  const WHYF = { rect:"length × width", para:"base × perpendicular height", tri:"half of base × height", trap:"half of the two parallel sides added, × the height between them", rhom:"half of one diagonal × the other",
    circ:"π × radius²", semi:"half of a circle", quad:"a quarter of a circle", three:"three quarters of a circle", sector:"part of a circle" };
  /* parts with the same formula are worked out together */
  function groupsOf(W){
    const G = [];
    W.parts.forEach((p, i) => {
      const J = W.join && W.join.on.includes(i), key = J ? "join" : p.sg + p.k + (round(p) ? p.r + "/" + p.th : p.fm.split(" × ").sort().join());
      let g = G.find(x => x.key === key);
      if(!g){ g = { key, on:[], sg:p.sg, k:p.k, join:J, area:EX(0, 0), p }; G.push(g); }
      g.on.push(i); g.area = exAdd(g.area, p.area);
    });
    G.forEach(g => {
      const n = g.on.length, P = g.on.map(i => W.parts[i]);
      if(g.join){
        const full = Math.round(P.reduce((s, p) => s + p.th, 0) / 360); g.n = full; g.nm = W.join.nm;
        g.h = (full > 1 ? `${full} × ` : "") + `π × ${SQ(vs(g.p.r))}`; g.t = (full > 1 ? `${full} × ` : "") + `π × ${vs(g.p.r)}²`;
        g.head = full > 1 ? `${cap(({ 2:"two", 3:"three" })[full] || full + "")} whole circles` : "One whole circle"; g.why = WHYF.circ;
      } else if(n > 1 && g.sg < 0){
        g.nm = `${n} ${P[0].nm.replace(/ \d$/, "")}s`; g.h = `${n} × ${fmH(P[0])}`; g.t = `${n} × ${fmT(P[0])}`; g.head = cap(g.nm) + `: ${SHN[g.k] ? SHN[g.k] + "s" : ""}`; g.why = WHYF[g.k];
      } else {
        g.nm = P.map(p => p.nm).join(" = "); g.h = fmH(P[0]); g.t = fmT(P[0]); g.why = WHYF[g.k];
        const a = "a ", nm1 = shName(P[0]);
        g.head = /^A[₁-₇]/.test(P[0].nm) ? P.map(p => p.nm).join(" and ") + (n > 1 ? `: ${nm1}s` : `: ${a}${nm1}`) : (P[0].whole || P[0].nm === "whole" ? "The whole rectangle" : cap("the " + P[0].nm));
        if(n > 1) g.each = true;
      }
    });
    return G;
  }
  /* the areas put together: 45 + 28, 100 − 25π, 45 + 2 × 14 */
  function sumOf(W, html){
    let s = ""; const G = groupsOf(W);
    if(G.every(g => g.sg > 0)) G.sort((a, b) => (Math.abs(a.area.b) > 1e-9) - (Math.abs(b.area.b) > 1e-9));      /* whole numbers before π */
    G.forEach((g, i) => {
      const one = exTxt(g.each ? W.parts[g.on[0]].area : g.area, html ? (n, d) => FR(n, d) : (n, d) => n + "/" + d), cnt = g.each ? g.on.length : 1;
      s += (i ? (g.sg < 0 ? ` ${MINUS} ` : " + ") : "") + (cnt > 1 ? `${cnt} × ` : "") + one;
    });
    return s;
  }

  /* =====================================================================
     THE STEPS
     Every step carries its picture (v): which way, where the parts are (home, apart, join), whose areas are known,
     what is lit. A step's v starts as the last one's.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, M = R.M, W = M.ways[0], A = M.ways[1], u = R.u, U = U2();
    let v = { w:0, parts:"none", labs:"given", found:false, known:[], hi:null };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, ghost:null, grid:null, tot:false, rad:v.rad }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const both = set.ans !== "dec", D = x => fx(x, DP());

    /* the lengths that weren't given */
    const missing = () => {
      if(!W.miss.length) return;
      const uq = W.miss.filter((m, i) => W.miss.findIndex(n => n.how === m.how) === i);
      add("miss", uq.length > 1 ? "The lengths we need" : "The length we need", (W.missWhy ? W.missWhy + " " : W.miss[0].why ? `We need ${W.miss[0].why}. ` : "Some of the lengths we need aren't marked. Work them out from the ones that line up with them. ") + list(uq.map(m => `${m.how} = ${HIDE("v:miss", vs(m.v))}`)) + ".",
        { dur:1100, v:{ found:true, parts:v.parts === "none" ? "none" : v.parts, labs:v.labs }, w:uq.map(m => `${m.how} = <span class="cUnk">${NUM(HIDE("v:miss", vs(m.v)))}</span>`) });
    };
    /* each part's area, one step for each different formula */
    const areas = (W1, o) => {
      o = o || {};
      const G = groupsOf(W1), done = v.known.slice();
      G.forEach((g, gi) => {
        if(o.only && !o.only(g)) return;
        done.push(...g.on);
        const cnt = g.each ? ` each` : "", a = exTxt(g.each ? W1.parts[g.on[0]].area : g.area), id = (o.pre || "p") + gi;
        const lead = g.join ? "" : (g.why[0] === "π" ? g.why : cap(g.why)) + ": ";
        add(id, g.head, (o.note ? o.note(g) + " " : "") + `${lead}${g.t} = ${HIDE("v:" + id, a)} ${U}${cnt}.`, { dur:1000, v:{ known:done.slice(), hi:g.on, grid:set.grid && !g.join && g.k === "rect" ? g.on[0] : null, ghost:round(g.p) && !g.join && g.p.th < 360 ? g.on[0] : null },
          w:[`<span class="pn ${W1.box ? "" : PC[g.on[0]]}">${g.nm}</span> = ${g.h} = ${NUM(HIDE("v:" + id, exH(g.each ? W1.parts[g.on[0]].area : g.area)))}`] });
      });
    };
    const answer = (tip, o) => {
      add("ans", o && o.t || (W.box ? "Take it away" : "Add the parts"), tip, Object.assign({ dur:1300, v:{ parts:"home", tot:true, labs:"given", rad:false }, w:[`A = ${sumOf(W, true)}${W.parts.length > 1 && (sumOf(W) !== exTxt(W.tot)) ? ` = ${NUM(HIDE("v:tot", exH(W.tot)))}` : ""}${un2()}`] }, o || {}));
    };
    /* the exact area as a decimal, on the calculator */
    const decimal = more => {
      if(!R.pi || set.ans === "pi") return;
      add("dec", "As a decimal", `${both ? "The exact area is in terms of π. " : ""}On the calculator, ${exTxt(W.tot)} ≈ ${HIDE("v:dec", D(R.val))} ${U}, to ${dpWords(DP())}.` + (more || ""),
        { dur:900, v:{ parts:"home", tot:true, labs:"given", rad:false }, keys:exKeys(W.tot).concat("eq"), w:[{ keys:exKeys(W.tot).concat("eq") }, `A ≈ ${NUM(HIDE("v:dec", D(R.val)))}${un2()}`] });
    };
    const cutStep = nm => add("cut", "Cut it into shapes we know", `Click a dotted line to cut along it, until every piece is a rectangle, a triangle or a trapezium.${M.B.box ? " Or draw the rectangle around it and take away the empty part." : ""} There is more than one way.`, { live:true, dur:700, v:{ parts:"home", labs:"given" } });
    const apart = () => add("apart", W.box ? "Draw the rectangle around it" : "Take the pieces apart",
      W.box ? `The whole rectangle, with ${W.parts.length > 2 ? "empty corners" : "an empty part"} to take away. Mark the lengths each one needs.` : `${W.parts.length} pieces, each one a shape with a formula. Mark the lengths each one needs.`, { dur:1500, v:{ parts:"apart", labs:"parts" } });

    add("card", "The question", "");
    if(q.tab === 1){
      add("shape", "One shape, no formula", `This is ${FAM[q.f].nm}. There is no formula for it, but it can be cut into shapes that do have one.`, { dur:900 });
      cutStep(); apart(); missing();
      if(set.mis){
        if(q.f === "L" && !W.box) add("mis", "A tempting mistake", `Using both full sides, ${vs(q.p.w)} × ${vs(q.p.H)} + ${vs(q.p.W)} × ${vs(q.p.h)} = ${vs(q.p.w * q.p.H + q.p.W * q.p.h)}, counts the corner where they overlap twice.`, { dur:900, w:[{ h:`${vs(q.p.w)} × ${vs(q.p.H)} + ${vs(q.p.W)} × ${vs(q.p.h)}<span class="wt">the corner is counted twice</span>`, mis:true }] });
        if(q.f === "house" && !W.box) add("mis", "A tempting mistake", `The triangle's height isn't ${vs(q.p.H)}: that is the height of the whole shape. The triangle starts at the top of the rectangle.`, { dur:900, w:[{ h:`½ × ${vs(q.p.W)} × ${vs(q.p.H)}<span class="wt">the height of the whole shape</span>`, mis:true }] });
      }
      areas(W);
      answer(`${sumOf(W)} = ${HIDE("v:tot", exTxt(W.tot))}, so the area is ${HIDE("v:tot", exTxt(W.tot))} ${U}.`);
      if(A && set.alt){
        if(set.pred) add("same", "What if we cut it another way?", `We ${W.box ? "took a part away" : "cut it and added the pieces"}. ${A.box ? "This time, take a part away from a bigger rectangle." : "This time, cut it and add the pieces."} Will the area be bigger, smaller or the same?`, { live:true, dur:600, v:{ parts:"home", labs:"given", tot:true } });
        add("alt", "Another way", `${sumOf(A)} = ${HIDE("v:tot", exTxt(A.tot))}. The same area: cutting a shape up and moving the pieces never changes how much there is.`, { dyn:"same", dur:1600, v:{ w:1, parts:"apart", labs:"parts", found:true, known:A.parts.map((p, i) => i) }, w:[{ alt:true, h:`${groupsOf(A).map((g, i) => (i ? (g.sg < 0 ? ` ${MINUS} ` : " + ") : "") + (g.each ? `${g.on.length} × ` : "") + g.h).join("")} = ${HIDE("v:tot", exH(A.tot))}` }] });
      }
      add("drag", "Change the shape", `Drag the ${A ? "corner" : "pink dot"}, or use ↑ and ↓ (and Shift).${A ? " Both ways still give the same area, whatever the shape." : " The area is always the two parts added."}`, { live:true, dur:900, v:{ w:0, parts:"home", labs:"live", known:[], found:true }, w:[{ live:1 }] });
    } else if(q.tab === 2) circleSteps();
    else if(q.tab === 3) takeSteps();
    else problemSteps();

    function circleSteps(){
      const P = W.parts.find(round), one = M.one;
      add("shape", one ? "Part of a circle" : "Curves are parts of circles", `This is ${CIR[q.f].nm}${q.f === "sector" ? `, with an angle of ${q.p.th}° at the centre` : ""}. ${one ? "Find what fraction of a whole circle it is." : "Cut it where the straight part meets the curve."}`, { dur:900 });
      if(M.diam){
        if(set.pred) add("radq", "What is the radius?", "The formula for a circle uses the radius, from the centre to the curve. Which length is it? Choose one.", { live:true, dur:600 });
        add("rad", "The radius", `${vs(M.diam)} ${u} goes right across the circle, through its centre: it is the diameter. The radius is half of it: ${vs(M.diam)} ÷ 2 = ${HIDE("v:r", vs(M.r))} ${u}.`, { dyn:"rad", dur:900, v:{ rad:true }, w:[`r = ${vs(M.diam)} ÷ 2 = <span class="cUnk">${NUM(HIDE("v:r", vs(M.r)))}</span>`] });
      }
      if(set.mis && M.diam) add("mis", "A tempting mistake", `π × ${vs(M.diam)}² uses the diameter. It is four times too big: twice as wide and twice as high.`, { dur:800, w:[{ h:`π × ${SQ(vs(M.diam))}<span class="wt">the diameter, not the radius</span>`, mis:true }] });
      if(one){
        const [n, d] = P.fr;
        if(set.pred && !M.diam) add("fracq", "What fraction of a circle?", `A whole turn is 360°. ${q.f === "sector" ? `This angle is ${P.th}°.` : "This corner is a right angle, 90°."} What fraction of the whole circle is that? Choose one.`, { live:true, dur:900, v:{ ghost:0 } });
        add("frac", `${cap({ semi:"half", quad:"a quarter" }[P.k] || frT(n, d))} of a circle`, P.k === "semi" ? "The other half would finish the circle, so this is half of it." : `${P.th}° out of 360° is ${P.th}/360 = ${HIDE("v:frac", n + "/" + d)}. ${d <= 12 ? `Cut the whole circle into ${d} equal parts: this is ${n === 1 ? "one" : n} of them.` : ""}`,
          { dyn:"frac", dur:1000, v:{ ghost:0, slice:true }, w:[P.k === "semi" ? `half of a circle: ${FR(1, 2)}` : `${FR(P.th, 360)} = ${NUM(HIDE("v:frac", FR(n, d)))}`] });
        answer(`${fmT(P)} = ${HIDE("v:tot", exTxt(W.tot))}, so the area is ${HIDE("v:tot", exTxt(W.tot))} ${U}${both ? " exactly" : ""}.`, { t:"The area", v:{ parts:"home", tot:true, labs:"given", ghost:0, slice:false, rad:false }, w:[`A = ${fmH(P)} = ${NUM(HIDE("v:tot", exH(W.tot)))}${un2()}`] });
        decimal();
        add("drag", "Open and close it", "Drag the pink dot round, or use ↑ and ↓ (and Shift). The bigger the fraction of the circle, the bigger the area: the two always match.", { live:true, dur:900, v:{ parts:"none", labs:"live", ghost:0 }, w:[{ live:2 }] });
        return;
      }
      add("apart", "Take it apart", `${W.parts.length} pieces: ${list(countNames(W.parts))}.`, { dur:1400, v:{ parts:"apart", labs:"parts" } });
      missing();
      if(W.join) add("join", "Put the round parts together", W.join.say, { dur:1500, v:{ parts:"join" } });
      areas(W);
      answer(`Add them: ${sumOf(W)}${sumOf(W) !== exTxt(W.tot) ? " = " + HIDE("v:tot", exTxt(W.tot)) : ""}. A number and a number of πs can't be added into one number, so ${both ? "this is the exact area" : "keep it like this until the end"}: ${HIDE("v:tot", exTxt(W.tot))} ${U}.`);
      const b = bbox(M.out), bx = (b.x1 - b.x0) * (b.y1 - b.y0);
      decimal(` Does it make sense? The shape fits in a rectangle ${vs(rx(b.x1 - b.x0))} by ${vs(rx(b.y1 - b.y0))}, which is ${vs(rx(bx))} ${U}, so its area must be less than that.`);
    }
    function countNames(P){ const c = {}; P.forEach(p => { const n = shName(p); c[n] = (c[n] || 0) + 1; }); return Object.keys(c).map(k => c[k] === 1 ? "a " + k : `${({ 2:"two", 3:"three", 4:"four" })[c[k]] || c[k]} ${k}s`); }

    function takeSteps(){
      const f = q.f, ratio = R.val / exVal(W.parts[0].area);
      if(f === "wave"){
        add("shape", "Straight sides and curves", `This is ${TAKE.wave.nm}. The bite and the bump are the same size: both are semicircles.`, { dur:900 });
        if(set.pred) add("estq", "Do we need π?", "Look at the bite and the bump. To find this area, will we need π? Choose one.", { live:true, dur:600 });
        add("move", "Move the bump into the bite", "Cut the bump off and slide it across: it fits the bite exactly. Nothing was added and nothing was lost, so the area is the same.", { dyn:"wave", dur:2200, v:{ parts:"join" } });
        answer(`Now it is a rectangle: ${W.parts[0].fm} = ${HIDE("v:tot", exTxt(W.tot))} ${U}. No π at all.`, { t:"A rectangle", v:{ parts:"join", tot:true, labs:"given" }, w:[`A = ${W.parts[0].fm} = ${NUM(HIDE("v:tot", exH(W.tot)))}${un2()}`] });
        add("drag", "Try another bump", "Drag the slider to change the size of the bump and the bite. The area never changes.", { live:true, dur:900, v:{ parts:"none", labs:"live" }, w:[{ live:6 }] });
        return;
      }
      if(f === "leaf"){
        const s = vs(q.p.s), Q1 = W.parts[0].area;
        add("shape", "A leaf in a square", `Find the area of the leaf. Both of its curves are quarter circles, each with a radius of ${s} ${u}: a whole side of the square.`, { dur:900 });
        add("q1", "One quarter circle", `The centre is one corner of the square. ${fmT(W.parts[0])} = ${HIDE("v:p0", exTxt(Q1))} ${U}.`, { dur:1000, v:{ lf:1 }, w:[`quarter 1 = ${fmH(W.parts[0])} = ${NUM(HIDE("v:p0", exH(Q1)))}`] });
        add("q2", "The other quarter circle", `The centre is the opposite corner. It has the same area: ${HIDE("v:p0", exTxt(Q1))} ${U}.`, { dur:1000, v:{ lf:2 }, w:[`quarter 2 = ${NUM(HIDE("v:p0", exH(Q1)))}`] });
        if(set.pred) add("estq", "How many layers?", "Together the two quarter circles cover the whole square. How many times do they cover the leaf? Choose one.", { live:true, dur:600, v:{ lf:3 } });
        add("twice", "The leaf is covered twice", "The rest of the square is covered once and the leaf is covered twice. So the two quarter circles together make the square and one more leaf.", { dyn:"leaf", dur:1100, v:{ lf:3 }, w:[SENT("two quarter circles = the square + the leaf")] });
        add("p2", "Take the square away", `The square is ${s} × ${s} = ${HIDE("v:p2", vs(W.parts[2].area.a))} ${U}. Take it away from the two quarter circles and the leaf is what is left.`, { dur:1000, v:{ lf:4 }, w:[`square = ${s} × ${s} = ${NUM(HIDE("v:p2", vs(W.parts[2].area.a)))}`] });
        answer(`2 × ${exTxt(Q1)} ${MINUS} ${vs(W.parts[2].area.a)} = ${HIDE("v:tot", exTxt(W.tot))}, so the leaf's area is ${HIDE("v:tot", exTxt(W.tot))} ${U}.`, { v:{ lf:4, tot:true, labs:"given" }, w:[`A = 2 × ${exH(Q1)} ${MINUS} ${vs(W.parts[2].area.a)} = ${NUM(HIDE("v:tot", exH(W.tot)))}${un2()}`] });
        decimal(); return;
      }
      add("shape", "What is shaded?", `${TAKE[f].say} The orange part is ${f === "path" ? "the path" : "what is left"}.`, { dur:900 });
      if(set.pred) add("estq", "How much is shaded?", `Look at the ${f === "ring" ? "big circle" : W.parts[0].nm === "whole" ? "whole rectangle" : W.parts[0].nm}. Is the orange part less than half of it, about half or more than half? Choose one.`, { live:true, dur:600 });
      if(M.diam) add("rad", "The radius", `${vs(M.diam)} ${u} is the diameter${f === "csq" ? " too: the circle just fits, so it is as wide as the square" : ""}. The radius is ${vs(M.diam)} ÷ 2 = ${HIDE("v:r", vs(M.r))} ${u}.`, { dur:900, v:{ rad:true }, w:[`r = ${vs(M.diam)} ÷ 2 = <span class="cUnk">${NUM(HIDE("v:r", vs(M.r)))}</span>`] });
      missing();
      if(set.mis && f === "path") add("mis", "A tempting mistake", q.p.outer ? "Taking the path's width away once only leaves out one side of the path." : "Adding the path's width once only counts one side of the path.", { dur:800, w:[{ h:q.p.outer ? `${vs(q.p.l + 2 * q.p.w)} ${MINUS} ${vs(q.p.w)}` : `${vs(q.p.l)} + ${vs(q.p.w)}<span class="wt">the path is on both sides</span>`, mis:true }] });
      areas(W, { only:g => g.on[0] === 0, note:() => "Forget the hole for now." });
      add("apart", W.parts.length > 2 ? "Lift the holes out" : "Lift the hole out", W.parts.length > 2 ? `${cap(({ 2:"two", 4:"four" })[W.parts.length - 1])} pieces come out, all the same size.` : `The ${W.parts[1].nm} comes out in one piece.${M.note ? " " + M.note : ""}`, { dur:1500, v:{ parts:"apart", labs:"parts" } });
      if(W.join) add("join", "Put them together", W.join.say, { dur:1300, v:{ parts:"join" } });
      areas(W, { only:g => g.on[0] !== 0, pre:"h" });
      const cmp = ratio < .45 ? "less than half" : ratio > .55 ? "more than half" : "about half";
      answer(`${sumOf(W)}${sumOf(W) !== exTxt(W.tot) ? " = " + HIDE("v:tot", exTxt(W.tot)) : ""}. The shaded area is ${HIDE("v:tot", exTxt(W.tot))} ${U}${R.pi && both ? " exactly" : ""}.`, { cmp, dyn:"est" });
      decimal(` That is ${cmp} of ${exTxt(W.parts[0].area)}${R.M.ways[0].parts[0].area.b ? "" : " " + U}.`);
      if(A && set.alt) add("alt", "Another way", `${M.ways[1].say} ${sumOf(A)} = ${HIDE("v:tot", exTxt(A.tot))}.`, { dur:1600, v:{ w:1, parts:"apart", labs:"parts", found:true, known:A.parts.map((p, i) => i) }, w:[{ alt:true, h:`${sumOf(A, true)} = ${HIDE("v:tot", exH(A.tot))}` }] });
      if(f === "csq"){
        if(set.pred) add("moreq", "What if we cut out more circles?", "Cut 4 smaller circles from the same square, or 9, or 16. Will more of the square be left over, less, or the same? Choose one.", { live:true, dur:700, v:{ parts:"home", labs:"given", tot:false } });
        add("drag", "More circles", "Choose how many. The circles get smaller but there are more of them, and the part left over never changes.", { live:true, dyn:"more", dur:900, v:{ parts:"none", labs:"live", n:2 }, w:[{ live:3 }] });
      }
      if(f === "path") add("drag", "Change the path", "Slide to make the path wider or narrower, or use ↑ and ↓. Twice as wide is more than twice the area: the corners grow too.", { live:true, dur:900, v:{ w:0, parts:"none", labs:"live", known:[] }, w:[{ live:4 }] });
      if(f === "ring") add("drag", "Change the hole", "Slide to change the small circle, or use ↑ and ↓. The big circle stays the same.", { live:true, dur:900, v:{ w:0, parts:"none", labs:"live", known:[] }, w:[{ live:5 }] });
    }

    function problemSteps(){
      const c = q.c, F = FACT[c];
      const fac = SENT(q.cover ? `One ${F.pk} covers <b>${vs(q.cover)} m²</b> and costs <b>${money(q.price)}</b>.${q.coats ? ` It needs <b>${q.coats} coats</b>.` : ""}` : `${cap(F.of)} ${F.costs} <b>${money(q.rate)}</b> for each square metre.`);
      add("shape", M.cutable ? "Look at the plan" : "Draw it", F.draw, { dur:1000, v:c === "glass" ? { cm:true } : {}, w:[fac] });
      if(c === "glass"){
        add("units", "Change to metres first", `The price is for a square metre, so change the lengths before finding the area: ${vs(q.w)} ÷ 100 = ${HIDE("v:un", vs(q.w / 100))} and ${vs(q.h)} ÷ 100 = ${HIDE("v:un", vs(q.h / 100))}.`, { dur:900, v:{ cm:false }, w:[`${vs(q.w)} cm = ${NUM(HIDE("v:un", vs(q.w / 100)))} m, &nbsp;${vs(q.h)} cm = ${NUM(HIDE("v:un", vs(q.h / 100)))} m`] });
      }
      if(M.cutable){ cutStep(); apart(); missing(); areas(W); }
      else if(M.take){
        missing(); areas(W, { only:g => g.on[0] === 0, note:() => c === "paint" ? "Forget the door and the window for now." : "The pool and the path together." });
        add("apart", c === "paint" ? "Take out the door and the window" : "Lift the pool out", c === "paint" ? "The door and the window aren't painted." : "The paving goes round the pool, not under it.", { dur:1500, v:{ parts:"apart", labs:"parts" } });
        areas(W, { only:g => g.on[0] !== 0, pre:"h" });
      } else {
        add("rad", "The radius", `The semicircle is ${vs(M.diam)} m across, so its radius is ${vs(M.diam)} ÷ 2 = ${HIDE("v:r", vs(M.r))} m.`, { dur:900, v:{ rad:true }, w:[`r = ${vs(M.diam)} ÷ 2 = <span class="cUnk">${NUM(HIDE("v:r", vs(M.r)))}</span>`] });
        add("apart", "Take it apart", `${W.parts.length} pieces: ${list(countNames(W.parts))}.`, { dur:1400, v:{ parts:"apart", labs:"parts" } });
        if(W.join) add("join", "Put the round parts together", W.join.say, { dur:1500, v:{ parts:"join" } });
        areas(W);
      }
      const at = exTxt(W.tot), ap = R.pi ? `${at} ≈ ${fx(R.val, 2)}` : at;
      answer(`${sumOf(W)}${sumOf(W) !== at ? " = " + HIDE("v:tot", at) : ""}. The area is ${HIDE("v:tot", at)} m²${R.pi ? `, about ${HIDE("v:dec", fx(R.val, 2))} m². Keep the exact area for the next step: round only at the end` : ""}.`, { t:"The area", v:{ parts:"home", tot:true, labs:"given", rad:false }, w:[`A = ${sumOf(W, true)}${sumOf(W) !== at ? ` = ${NUM(HIDE("v:tot", exH(W.tot)))}` : ""}${un2()}`] });
      const base = R.pi ? ["po", ...exKeys(W.tot), "pc"] : exKeys(W.tot);
      if(q.cover){
        if(q.coats) add("coats", `${q.coats} coats`, `Every part of the wall is painted twice, so the paint has to cover ${q.coats} × ${at} = ${HIDE("v:need", vs(R.need))} m².`, { dur:800, w:[`${q.coats} × ${at} = ${NUM(HIDE("v:need", vs(R.need)))}${un2()}`] });
        const nd = q.coats ? vs(R.need) : R.pi ? `(${at})` : at, ks = (q.coats ? numKeys(R.need) : base).concat("div", numKeys(q.cover), "eq"), pk = F.pk, s2 = isInt(R.packs * 100) ? vs(R.packs) : fx(R.packs, 2), pks = F.pks || pk + "s";
        add("packs", `How many ${pks}?`, `Each ${pk} covers ${vs(q.cover)} m², so divide: ${nd} ÷ ${vs(q.cover)} ${isInt(R.packs * 100) ? "=" : "≈"} ${HIDE("v:packs", s2)}.`, { dur:900, keys:ks, w:[{ keys:ks }, `${isInt(R.packs * 100) ? "=" : "≈"} ${NUM(HIDE("v:packs", s2))} ${pks}`] });
        if(set.pred) add("buyq", `${pk === "litre" ? "How many litres do we buy" : "How many do we buy"}?`, `The answer is ${s2} ${pks}, but we can only buy whole ${pks}. How many? Choose one.`, { live:true, dur:600 });
        add("buy", "Round up", `${Math.floor(R.packs)} ${pks} would not be enough: they cover only ${vs(Math.floor(R.packs) * q.cover)} m². Buy ${HIDE("v:buy", R.buy)} ${pks} and have a little left over.`, { dyn:"buy", dur:900, w:[`buy ${NUM(HIDE("v:buy", R.buy))} ${pks}`] });
        add("cost", "What it costs", `${R.buy} × ${money(q.price)} = ${HIDE("v:cost", money(R.cost))}.`, { dur:900, w:[`${R.buy} × ${money(q.price)} = ${NUM(HIDE("v:cost", money(R.cost)))}`] });
        add("fin", "Answer the question", `${F.fin(R, HIDE("v:buy", R.buy), HIDE("v:cost", money(R.cost)))}`, { dur:800, w:[SENT(F.fin(R, `<b>${R.buy}</b>`, `<b>${money(R.cost)}</b>`))] });
      } else {
        const ks = base.concat("mul", numKeys(q.rate), "eq");
        add("cost", "What it costs", `Each square metre costs ${money(q.rate)}, so multiply: ${R.pi ? `(${at})` : at} × ${vs(q.rate)} ${R.pi ? "≈" : "="} ${HIDE("v:cost", money(R.cost))}${R.pi ? ", to the nearest cent" : ""}.`, { dur:900, keys:ks, w:[{ keys:ks }, `cost ${isInt(rx(R.val * q.rate * 100)) ? "=" : "≈"} ${NUM(HIDE("v:cost", money(R.cost)))}`] });
        add("fin", "Answer the question", F.fin(R, "", HIDE("v:cost", money(R.cost))), { dur:800, w:[SENT(F.fin(R, "", `<b>${money(R.cost)}</b>`))] });
      }
    }
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(w => WL.push(typeof w === "string" ? { s:i, h:w } : Object.assign({ s:i }, w))));
  }
  const FACT = {
    turf:{ of:"turf", costs:"costs", pk:"", draw:"The backyard has straight sides, so it can be cut into rectangles and triangles.", fin:(R, b, c) => `The turf costs ${c}.` },
    tiles:{ pk:"box", pks:"boxes", draw:"The kitchen floor has straight sides, so it can be cut into rectangles.", fin:(R, b, c) => `Buy ${b} boxes of tiles, for ${c}.` },
    paint:{ pk:"litre", draw:"A rectangle for the wall, with a rectangle for the door and one for the window. Where they are on the wall doesn't change the area.", fin:(R, b, c) => `Buy ${b} litres of paint, for ${c}.` },
    pool:{ of:"paving", costs:"costs", draw:"The pool, with the paving all the way round it.", fin:(R, b, c) => `The paving costs ${c}.` },
    glass:{ of:"glass", costs:"costs", draw:"A rectangle with a semicircle on top. The semicircle is as wide as the rectangle.", fin:(R, b, c) => `The glass costs ${c}.` },
    stage:{ pk:"tin", draw:"A rectangle with a semicircle on one long side. The semicircle is as wide as that side.", fin:(R, b, c) => `Buy ${b} tins of varnish, for ${c}.` },
    lawn:{ pk:"packet", draw:"A rectangle with a semicircle at each end. Each semicircle is as wide as the end it is on.", fin:(R, b, c) => `Buy ${b} packets of lawn seed, for ${c}.` }
  };
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote;
    if(!V || !S.set.pred) return s.tip;
    const say = (ok, y, n) => s.tip + " " + (ok ? y : n);
    if(s.dyn === "same") return say(V === "same", "That's what we predicted.", `We predicted ${V}, but nothing was added or lost.`);
    if(s.dyn === "rad") return say(V === "r", "We chose that.", V === "d" ? "We chose the diameter." : "We chose double the diameter.");
    if(s.dyn === "frac" && IDX.fracq != null) return say(V === "ok", "That's what we chose.", "Look again at the angle.");
    if(s.dyn === "wave") return say(V === "no", "We predicted no π: that's right.", "We thought we would need π. We don't.");
    if(s.dyn === "leaf") return say(V === "2", "That's what we chose.", "Look for the darker part.");
    if(s.dyn === "est") return say(V === s.cmp, `We said ${V}: that's right.`, `We said ${V}, but it is ${s.cmp}.`);
    if(s.dyn === "more") return say(V === "same", "That's what we predicted.", `We predicted ${V}: look at the numbers.`);
    if(s.dyn === "buy") return say(+V === R.buy, "That's what we chose.", `We chose ${V}.`);
    return s.tip;
  }

  /* ---------------- the question card ---------------- */
  const ICO = {
    1:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h7v8h9v8H4z"/><path d="M11 12v8" stroke-dasharray="2.4 2.4"/></svg>`,
    2:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V11a7 7 0 0 1 14 0v10z"/><path d="M5 11h14" stroke-dasharray="2.4 2.4"/></svg>`,
    3:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" fill-opacity=".35" fill-rule="evenodd" d="M4 4h16v16H4zM12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z"/></svg>`,
    4:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h9v7h7v9H4z"/><path d="M4 9.3h9M4 14.6h16M9.3 4v16M14.6 11v9" stroke-width="1.3"/></svg>`
  };
  const TAG = { 1:"Add or take away", 2:"Parts of circles", 3:"Shaded areas", 4:"Plans and costs" };
  function cardParts(){
    const q = S.q, R = S.R, u = R.u;
    const round1 = R.pi ? (S.set.ans === "pi" ? "Give the exact area, in terms of π." : S.set.ans === "dec" ? `Give the area to ${dpWords(DP())}.` : `Give the area in terms of π, then to ${dpWords(DP())}.`) : "";
    if(q.tab === 1) return { t:"Find the area", s:"Composite shapes", word:true, slot:`Find the area of this shape.` + mini(R.M), note:`Lengths are in ${unitW(u)}.` };
    if(q.tab === 2) return { t:"Find the area", s:"Shapes with parts of circles", word:true, slot:`Find the area of this shape.` + mini(R.M), note:`Lengths are in ${unitW(u)}. ${round1}` };
    if(q.tab === 3) return { t:"Find the shaded area", s:q.f === "wave" ? "Move a piece" : "What's left?", word:true, slot:(q.f === "leaf" ? "Find the area of the leaf." : q.f === "wave" ? "Find the area of this shape." : "Find the area of the orange part.") + mini(R.M), note:`Lengths are in ${unitW(u)}. ${round1}` };
    const plan = q.c === "turf" || q.c === "tiles";
    return { t:"Plans and costs", s:plan ? "Read the plan" : "Draw it first", word:true, slot:NB(probText(q)) + (plan ? mini(R.M) : ""), note:plan ? "Lengths are in metres." : "Draw a diagram and mark the lengths on it." };
  }
  const unitW = u => ({ cm:"centimetres", m:"metres", mm:"millimetres" })[u] || "units";
  function probText(q){
    if(q.c === "turf") return `Here is the plan of a backyard. Turf costs ${money(q.rate)} for each square metre. How much does it cost to turf the whole backyard?`;
    if(q.c === "tiles") return `Here is the plan of a kitchen floor. One box of tiles covers ${vs(q.cover)} m² and costs ${money(q.price)}. How much do the tiles cost?`;
    if(q.c === "paint") return `A wall is ${vs(q.W)} m long and ${vs(q.H)} m high. It has a door ${vs(q.door[0])} m by ${vs(q.door[1])} m and a window ${vs(q.win[0])} m by ${vs(q.win[1])} m. It needs ${q.coats} coats of paint. One litre covers ${vs(q.cover)} m² and costs ${money(q.price)}, and it is sold in whole litres. How much does the paint cost?`;
    if(q.c === "pool") return `A pool is ${vs(q.p.l)} m long and ${vs(q.p.b)} m wide. A paved path ${vs(q.p.w)} m wide goes all the way round it. Paving costs ${money(q.rate)} for each square metre. How much does the path cost?`;
    if(q.c === "glass") return `A window is a rectangle ${q.w} cm wide and ${q.h} cm high, with a semicircle on top. Glass costs ${money(q.rate)} for each square metre. How much does the glass cost?`;
    if(q.c === "stage") return `A stage is a rectangle ${vs(q.p.w)} m long and ${vs(q.p.h)} m deep, with a semicircle on one of its ${vs(q.p.w)} m sides. A tin of varnish covers ${vs(q.cover)} m² and costs ${money(q.price)}. How much does the varnish cost?`;
    return `A lawn is a rectangle ${vs(q.p.l)} m long and ${vs(q.p.d)} m wide, with a semicircle on each of its ${vs(q.p.d)} m ends. A packet of lawn seed covers ${vs(q.cover)} m² and costs ${money(q.price)}. How much does the seed cost?`;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide corner by corner),
     new ones fade in and old ones fade out, so Back plays every move in reverse. The shape we want is orange; its parts
     are orange, blue, purple, teal; a part to take away is hatched grey; what we don't know yet is pink; the answer is green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", unk:"#db2777", ans:"#15803d", s:"#ea580c", sD:"#c2410c", sF:"rgba(249,115,22,.24)", h:"#64748b", hD:"#334155",
    aD:"#1d4ed8", bD:"#c2410c", cD:"#6d28d9", teal:"#0f766e", red:"#dc2626" };
  /* the parts, in order: orange, blue, purple, teal, gold (each also has its name, A₁, A₂, … so colour is never the only cue) */
  const PAL = [["249,115,22", "#ea580c", "#9a3412"], ["37,99,235", "#2563eb", "#1e40af"], ["124,58,237", "#7c3aed", "#5b21b6"], ["13,148,136", "#0d9488", "#115e59"], ["202,138,4", "#ca8a04", "#854d0e"], ["100,116,139", "#64748b", "#334155"]]
    .map(([c, st, d]) => ({ f:`rgba(${c},.2)`, f2:`rgba(${c},.38)`, s:st, d }));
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

  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .24 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, f:o.f || null };
  }

  /* ---------------- fitting: every point is a model point plus a number of gaps ---------------- */
  function fitGap(items, box, gx, gy, maxS){
    const ext = s => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; items.forEach(it => it.b.forEach(p => { const x = p[0] * s + (it.gx || 0) * gx, y = p[1] * s + (it.gy || 0) * gy; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); })); return { x0, x1, y0, y1 }; };
    let lo = .001, hi = maxS || 4000;
    for(let i = 0; i < 46; i++){ const m = (lo + hi) / 2, e = ext(m); if(e.x1 - e.x0 <= box.w && e.y1 - e.y0 <= box.h) lo = m; else hi = m; }
    const s = lo, e = ext(s), ox = box.x + (box.w - (e.x1 - e.x0)) / 2 - e.x0, oy = box.y + (box.h - (e.y1 - e.y0)) / 2 + e.y1;
    return { s, ox, oy, gx, gy, P:(p, d) => d ? [ox + (p[0] + (d.dx || 0)) * s + (d.gx || 0) * gx, oy - (p[1] + (d.dy || 0)) * s - (d.gy || 0) * gy] : [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  const cornersOf = (pts, d) => { const b = bbox(pts), x = d && d.dx || 0, y = d && d.dy || 0; return [[b.x0 + x, b.y0 + y], [b.x1 + x, b.y1 + y]]; };
  /* where each part goes: home, apart, or (round parts) put together */
  function place(W, M, st){
    const P = W.parts, Z = () => ({ dx:0, dy:0, gx:0, gy:0 });
    if(st !== "apart" && st !== "join") return P.map(Z);
    if(!W.box) return P.map((p, i) => {
      const k = st === "join" && W.join ? W.join.on.indexOf(i) : -1;
      if(k < 0) return { dx:0, dy:0, gx:p.gx || 0, gy:p.gy || 0 };
      return { dx:W.join.to[k][0], dy:W.join.to[k][1], gx:W.join.g2 && k >= 2 ? W.join.g2 : W.join.g, gy:0 };
    });
    const bb = bbox(P[0].pts); let X = bb.x1, g = 1.5;
    if(W.join){
      const r = P[1].r, C = [bb.x1 + r, (bb.y0 + bb.y1) / 2], e = st === "join" ? 0 : .42;
      return P.map((p, i) => { const k = W.join.on.indexOf(i); if(k < 0) return Z(); const a = (p.a0 + p.a1) / 2 * D2R, c = W.join.cen[k]; return { dx:C[0] - c[0], dy:C[1] - c[1], gx:g + .3 + e * Math.cos(a), gy:1.4 * e * Math.sin(a) }; });
    }
    return P.map((p, i) => { if(!i) return Z(); const b = bbox(p.pts), d = { dx:X - b.x0, dy:0, gx:g, gy:0 }; X += b.x1 - b.x0; g += 1.25; return d; });
  }
  /* the roomiest spot inside a shape, for its area */
  function roomy(M, holes){
    if(M._lp) return M._lp;
    const P = M.out, b = bbox(P), D = (p, a, c) => { const d = sub2(c, a), t = clamp(dot2(sub2(p, a), d) / (dot2(d, d) || 1), 0, 1); return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t]); };
    const near = (Q, p) => { let m = 1e9; Q.forEach((a, i) => { m = Math.min(m, D(p, a, Q[(i + 1) % Q.length])); }); return m; };
    let best = -1, bp = cenOf(P); const c = cenOf(P), big = Math.max(b.x1 - b.x0, b.y1 - b.y0);
    for(let i = 1; i < 26; i++) for(let j = 1; j < 26; j++){
      const p = [b.x0 + (b.x1 - b.x0) * i / 26, b.y0 + (b.y1 - b.y0) * j / 26];
      if(!inPoly(P, p) || holes.some(h => inPoly(h, p))) continue;
      const m = Math.min(near(P, p), ...holes.map(h => near(h, p))) - dist(p, c) / big * .01; if(m > best){ best = m; bp = p; }
    }
    return (M._lp = { p:bp, r:best });
  }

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
  function labSp(sp, key, l, F, M, d, out){
    const a = F.P(l.p, d), b = F.P(l.q, d), h = l.txt || wU(l.v), c = l.c || COL.ink, u = G.u;
    if(l.dim){ const n = { l:[-1, 0], r:[1, 0], b:[0, 1], t:[0, -1] }[l.dim]; sp.push(dimSp(key, a, b, n, h, c)); return; }
    if(l.ins){
      sp.push(lnS(key + ":l", a, b, l.c || COL.muted, { sw:2, dash:"6 5", z:2, from:null }));
      const v = norm(sub2(b, a)), n = Math.abs(v[0]) > Math.abs(v[1]) ? [0, l.sd ? 1 : -1] : [1, 0];
      sp.push(sideLab(key, a, b, n, h, { c, t:l.t, off:u * .32, fs:l.tiny ? u * .86 : null, pri:5 })); return;
    }
    let n = outDir(l.p, l.q, out); if(l.inn) n = [-n[0], -n[1]];
    sp.push(sideLab(key, a, b, n, h, { c, noAlt:false, pri:5 }));
  }
  const tick = (sp, key, a, b) => { const m = mid(a, b), v = norm(sub2(b, a)), n = [-v[1], v[0]], t = G.u * .38; sp.push(lnS(key, [m[0] - n[0] * t, m[1] - n[1] * t], [m[0] + n[0] * t, m[1] + n[1] * t], COL.line, { sw:2.2, z:2 })); };
  const at = (cx, cy, r, a) => [cx + r * Math.cos(a * D2R), cy + r * Math.sin(a * D2R)];


  /* ---------------- the picture for a step ----------------
     M the model, v the step's view, o: { res (space the cards need), cut (the live cutting step), dim } */
  function scene(M, v, o){
    o = o || {};
    const u = G.u, sp = [], res = o.res || { top:0, right:0, bot:0 }, wi = M.ways[v.w || 0] ? v.w || 0 : 0;
    let W = M.ways[wi], st = v.parts;
    if(o.cut) W = o.cut.box ? M.ways.find(x => x && x.box) || W : S.cuts.length ? wayOf(M.B, { cuts:S.cuts }) : W;
    const P = W.parts, apart = st === "apart" || st === "join", PL = place(W, M, st), know = i => v.known.includes(i), hi = i => v.hi && v.hi.includes(i);
    const whole = W.box && (M.take || apart || v.known.length > 0 || (o.cut && o.cut.box) || v.found && st !== "none"), seeParts = apart || v.known.length > 0 || (o.cut && !o.cut.box && S.cuts.length > 0) || v.tot;
    const joined = st === "join" && W.join, dims = v.labs === "parts";
    const box = boxFor({ l:dims || M.labs.some(l => l.dim === "l") ? 4.4 : 3.6, r:M.labs.some(l => l.dim === "r") ? 4.4 : 3.4, t:2.1, b:M.labs.some(l => l.dim === "b") ? 2.9 : 2.2, top:res.top, right:res.right, bot:res.bot });
    /* what has to fit */
    const items = [];
    const base = whole ? P[0].pts : M.out;
    if(W.box || !apart) items.push({ b:cornersOf(whole ? base : M.out) });
    if(apart) P.forEach((p, i) => { if(!(W.box && i === 0)) items.push({ b:cornersOf(p.pts, PL[i]), gx:PL[i].gx, gy:PL[i].gy }); });
    if(v.ghost != null && M.one){ const p = P[v.ghost]; items.push({ b:[[p.cx - p.r, p.cy - p.r], [p.cx + p.r, p.cy + p.r]] }); }
    const F = fitGap(items, box, u * 3.3, u * 2.5);
    const HF = G.FA || F; G.F = F;
    const homeFrom = pts => ({ pts:pts.map(p => HF.P(p)) });

    /* the shape itself */
    const lit = COL.sF, sOp = !W.box && apart ? 0 : 1;
    if(whole && !M.take){
      sp.push(pgS("W", base.map(p => F.P(p)), { fill:hi(0) ? COL.sF : "none", c:hi(0) ? COL.sD : COL.muted, sw:hi(0) ? 3 : 2, dash:"7 5", z:0, from:Object.assign({ o:0 }, homeFrom(base)) }));
    }
    if(sOp) sp.push(pgS("S", (M.take ? base : M.out).map(p => F.P(p)), { fill:(seeParts && !W.box && !joined) ? "rgba(255,255,255,0)" : lit, c:COL.ink, sw:2.5, z:0 }));
    /* holes: the gap they leave, and (once they are lifted out) the pieces themselves */
    if(whole) P.forEach((p, i) => {
      if(!i) return;
      const home = p.pts.map(q => F.P(q)), fillIn = hi(0);
      sp.push(pgS("H" + wi + i, home, { fill:fillIn ? (M.take ? "#ffe7d3" : "none") : M.take ? "#fff" : "none", c:M.take ? (fillIn ? COL.soft : COL.ink) : COL.soft, sw:M.take && !fillIn ? 2.2 : 1.6, dash:fillIn || apart || !M.take ? "5 5" : null, z:1, from:Object.assign({ o:0 }, homeFrom(p.pts)) }));
      if(apart || (!M.take && !hi(0))) sp.push(pgS("P" + wi + "_" + i, p.pts.map(q => F.P(q, PL[i])), { fill:"url(#hatch)", c:hi(i) ? COL.hD : COL.h, sw:hi(i) ? 3.4 : 2.3, z:1, from:homeFrom(p.pts) }));
    });
    /* the parts of a shape that has been cut */
    if(!W.box && seeParts) P.forEach((p, i) => {
      const c = PAL[i % PAL.length], grey = p.k === "none";
      sp.push(pgS("P" + wi + "_" + i, p.pts.map(q => F.P(q, PL[i])), { fill:grey ? "rgba(148,163,184,.16)" : hi(i) ? c.f2 : c.f, c:grey ? COL.soft : c.s, sw:hi(i) ? 3.6 : 2.4, z:1, from:homeFrom(p.pts) }));
    });
    /* unit squares inside a rectangle */
    if(v.grid != null && P[v.grid] && P[v.grid].k === "rect"){
      const p = P[v.grid], b = bbox(p.pts), w = b.x1 - b.x0, h = b.y1 - b.y0, d = PL[v.grid], O = F.P([b.x0, b.y0], d);
      if(Math.max(w, h) <= 20 && F.s > 7) sp.push({ t:"gr", k:"grid", ox:O[0], oy:O[1], s:F.s, i0:0, i1:w, j0:0, j1:h, c:W.box ? "rgba(194,65,12,.35)" : PAL[v.grid % PAL.length].s + "66", o:1, z:1 });
    }
    /* the whole circle a part belongs to */
    if(v.ghost != null && M.one){
      const p = P[v.ghost], C = F.P([p.cx, p.cy]), n = p.fr[1];
      sp.push(pgS("gh", arcPts(p.cx, p.cy, p.r, 0, 360, 72).slice(0, -1).map(z => F.P(z)), { c:COL.soft, sw:2, dash:"6 6", z:0 }));
      if(v.slice && n <= 12) for(let i = 0; i < n; i++){ const q = F.P(at(p.cx, p.cy, p.r, p.a0 + 360 * i / n)); sp.push(lnS("sl" + i, C, q, i * 360 / n < p.th - .1 ? COL.sD : COL.soft, { sw:1.6, dash:"5 5", z:1 })); }
    }
    if(M.ticks && v.labs === "given" && !apart) M.ticks.forEach((t, i) => tick(sp, "tk" + i, F.P(t[0]), F.P(t[1])));
    if(M.dot && !apart) { const C = F.P(M.dot); sp.push({ t:"dot", k:"cd", x:C[0], y:C[1], r:u * .2, c:COL.ink, o:1, z:3 }); }
    if(M.ang && !apart && !v.noAng){ const p = P[0], C = F.P([p.cx, p.cy]), r = Math.min(u * 1.5, p.r * F.s * .32), am = p.a0 + p.th / 2, L = [C[0] + (r + u * .95) * Math.cos(am * D2R), C[1] - (r + u * .95) * Math.sin(am * D2R)];
      sp.push({ t:"arc", k:"ang", x:C[0], y:C[1], r, a1:-p.a0 * D2R, a2:-p.a1 * D2R, c:COL.ink, sw:2, o:1, z:2 }, { t:"tx", k:"angT", x:L[0], y:L[1] + u * .3, h:p.th + "°", fs:u * .92, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:5 }); }
    if(M.ra && !apart){ const p = P[0]; sp.push(raSp("ra", F.P([p.cx, p.cy]), F.P([p.cx + p.r, p.cy]), F.P([p.cx, p.cy + p.r]))); }

    /* lengths */
    if(v.labs === "given") M.labs.forEach((l, i) => labSp(sp, "L" + i, l, F, M, null, M.take ? base : M.out));
    if(dims){
      const seen = {};
      P.forEach((p, i) => {
        if(W.box && i > 0){ const sg = p.k + p.fm + (p.r || ""); if(seen[sg]) return; seen[sg] = 1; }
        if(joined && W.join.on.includes(i)) return;
        const d = PL[i], ctr = cenOf(p.pts);
        (p.dims || []).forEach((m, j) => {
          const miss = !m.given, h = miss && !v.found ? "?" : miss ? wU(HIDE("v:miss", m.v)) : wU(m.v), c = miss ? COL.unk : COL.ink, a = F.P(m.p, d), b = F.P(m.q, d), key = "D" + wi + i + j;
          if(m.ins) labSp(sp, key, { p:m.p, q:m.q, ins:true, t:m.t, txt:h, c:miss ? COL.unk : null }, F, M, d, p.pts);
          else {
            const L = sideLab(key, a, b, outDir(m.p, m.q, p.pts), h, { c, pri:4 });
            if(p.k === "rect"){ /* a rectangle's length can go on the opposite side when the near side is crowded */
              const bb = bbox(p.pts), t = m.ax === "x" ? [0, bb.y1 - bb.y0] : [bb.x1 - bb.x0, 0], p2 = add2(m.p, t), q2 = add2(m.q, t), O = sideLab(key, F.P(p2, d), F.P(q2, d), outDir(p2, q2, p.pts), h, {});
              L.alts = [{ x:O.x, y:O.y, a:O.a }].concat(L.alts); L.pri = 3.9;
            }
            sp.push(L);
          }
        });
        if(round(p) && !M.dot) radLab(sp, "R" + wi + i, p, F, d, M.diam ? COL.unk : COL.ink, p.th === 360 || p.ra != null);
        if(round(p) && M.dot){ const e = at(p.cx, p.cy, p.r, i ? 135 : 0); sp.push(lnS("Rl" + i, F.P([p.cx, p.cy], d), F.P(e, d), COL.muted, { sw:2, dash:"6 5", z:2 })); sp.push(sideLab("Rt" + i, F.P([p.cx, p.cy], d), F.P(e, d), i ? [.7, -.7] : [0, 1], wU(p.r), { t:i ? .5 : .82, off:u * .3, pri:5 })); }
      });
    }
    if(joined){ const by = {}, n0 = Math.max(1, Math.round(W.join.on.reduce((s, j) => s + P[j].th, 0) / 360)); W.join.on.forEach((i, k) => { const key = Math.floor(k / (W.join.on.length / n0)); if(by[key]) return; by[key] = 1; const p = P[i]; radLab(sp, "R" + wi + i, Object.assign({}, p, { th:360, ra:W.join.on.length / n0 === 2 ? (P[W.join.on[k + 1]].a0 + P[W.join.on[k + 1]].a1) / 2 : 45 }), F, PL[i], M.diam ? COL.unk : COL.ink, true); }); }
    else if(v.rad && !dims && !(M.take && hi(0))){ const i = P.findIndex(p => round(p) && Math.abs(p.r - M.r) < EPS); if(i >= 0) radLab(sp, "R" + wi + i, P[i], F, null, COL.unk, true); }

    /* names and areas */
    const labelAt = (key, C, room, nm, val, col, big) => {
      if(val && visLen(val) * .5 * u * .62 > room[0] * 1.12 || (val && room[1] < u * 1.15)) val = "";
      if(!val && room[1] < u * .8 && room[0] < u * 1.6) return;
      const fs = clamp(Math.min(room[0] / Math.max(2.2, visLen(val || nm) * .56), room[1] * (nm && val ? .3 : .42)), u * .62, u * (big || 1.3));
      if(nm && !(val && room[1] < u * 2.2)) sp.push({ t:"tx", k:key + "n", x:C[0], y:C[1] + (val ? -fs * .28 : fs * .34), h:nm, fs:val ? fs * .74 : fs * .86, a:"middle", cls:"mt", c:col, o:1, z:3, halo:true, pri:3 });
      if(val) sp.push({ t:"tx", k:key + "v", x:C[0], y:C[1] + (nm && room[1] >= u * 2.2 ? fs * .82 : fs * .34), h:val, fs, a:"middle", cls:"mt", c:col, o:1, z:3, halo:true, pri:3 });
    };
    const U = S.R && S.R.u ? " " + S.R.u + "²" : "";
    if(seeParts || whole) P.forEach((p, i) => {
      const J = joined && W.join.on.includes(i), d = PL[i]; if(J) return;
      if(W.box && i === 0){ if(hi(0)){ const C = F.P(cenOf(base)), b = bbox(base); if(p.th === 360) C[1] += p.r * F.s * .55; labelAt("N0", C, [(b.x1 - b.x0) * F.s * .8, (b.y1 - b.y0) * F.s * .8], "", HIDE("v:p0", exTxt(p.area)) + U, COL.sD); } return; }
      if(W.box && !apart) return;
      if(W.box && W.join && apart) return;
      const b = bbox(p.pts), C = F.P(cenOf(p.pts), d); if(p.th === 360) C[1] += p.r * F.s * .42;
      const hl = (p.dims || []).find(m => m.ins && dims);
      if(p.k === "tri" && hl){ if(hl.ax === "y") C[0] -= (b.x1 - b.x0) * F.s * .15; else C[1] += (b.y1 - b.y0) * F.s * .12; }
      if(p.k === "rhom") C[1] += (b.y1 - b.y0) * F.s * .15;
      if(p.k === "three") C[1] += u * .5;
      const col = W.box ? COL.hD : PAL[i % PAL.length].d;
      const wd = (b.x1 - b.x0) * F.s * (p.k === "tri" ? (hl ? .3 : .5) : .86), hg = (b.y1 - b.y0) * F.s * (p.k === "tri" ? .6 : .86);
      if(p.k === "none" || M.one) return;
      labelAt("N" + wi + i, C, [wd, hg], W.box ? "" : p.nm, know(i) ? HIDE("v:p" + i, exTxt(p.area)) + U : "", col);
    });
    if(joined){
      const n = Math.round(W.join.on.reduce((s, j) => s + P[j].th, 0) / 360), per = W.join.on.length / n;
      for(let c = 0; c < n; c++){ const i = W.join.on[c * per], p = P[i], C = F.P([p.cx, p.cy], PL[i]); if(know(i)) labelAt("J" + c, [C[0], C[1] + p.r * F.s * .42], [p.r * F.s * 1.4, p.r * F.s * .8], "", HIDE("v:j", exTxt(EX(0, p.r * p.r))) + U, W.box ? COL.hD : PAL[i % PAL.length].d); }
    }
    if(v.tot && !apart && M.one){ const p = P[0], C = p.th > 150 && p.th !== 180 ? F.P(at(p.cx, p.cy, p.r * .62, p.a0 + p.th / 2)) : F.P(cenOf(p.pts)); labelAt("T", C, [p.r * F.s * (p.th < 60 ? .6 : p.th > 150 && p.th !== 180 ? .7 : .9), p.r * F.s * .8], "", HIDE("v:tot", exTxt(W.tot)) + U, COL.ans, 1.4); }
    if(v.tot && W.box && !apart){
      /* the total goes inside the shape, if there is room for it (it is always on the card above) */
      const L = roomy(M, M.take ? P.slice(1).map(p => p.pts) : []), C = F.P(L.p), h = HIDE("v:tot", exTxt(W.tot)) + U, fs = clamp(L.r * F.s * .75, u * .8, u * 1.5), w = txW(h, fs, "mt") / 2 + u * .15;
      const fits = [[-w, -fs * .5], [w, -fs * .5], [w, fs * .5], [-w, fs * .5], [-w / 2, -fs * .5], [w / 2, fs * .5]].every(([x, y]) => { const q = F.M([C[0] + x, C[1] + y]); return inPoly(M.take ? base : M.out, q) && !(M.take && P.slice(1).some(p => inPoly(p.pts, q))); });
      if(fits) sp.push({ t:"tx", k:"T", x:C[0], y:C[1] + fs * .34, h, fs, a:"middle", cls:"mt", c:COL.ans, o:1, z:3, halo:true, pri:2 });
    }
    return sp;
  }
  /* the radius of a round part: along its straight side, or (inner) as a line from the centre */
  function radLab(sp, key, p, F, d, c, inner){
    const u = G.u, C = F.P([p.cx, p.cy], d), a = p.ra != null ? p.ra : inner ? p.a0 + (p.th === 360 ? 35 : p.th * .3) * Math.sign(p.a1 - p.a0 || 1) : p.a0, e = F.P(at(p.cx, p.cy, p.r, a), d);
    sp.push(lnS(key + ":l", C, e, c, { sw:2.4, z:2 }));
    if(inner) sp.push({ t:"dot", k:key + ":c", x:C[0], y:C[1], r:u * .19, c, o:1, z:3 });
    const v = norm(sub2(e, C)), n0 = [-v[1], v[0]], n = inner ? (n0[1] < 0 ? n0 : [-n0[0], -n0[1]]) : (() => { const m = F.P(at(p.cx, p.cy, p.r * .6, p.a0 + p.th * .5), d), g = sub2(m, C); return dot2(n0, g) > 0 ? [-n0[0], -n0[1]] : n0; })();
    const h = wU(HIDE("v:r", p.r)), m = sideLab(key, C, e, n, h, { c, off:u * .28, pri:5 });
    sp.push(m);
  }

  /* ---------------- the leaf: two layers, then one layer taken away ---------------- */
  function sceneLeaf(M, v, res){
    const u = G.u, sp = [], P = M.ways[0].parts, box = boxFor({ l:3, r:3, t:1.6, b:2.4, top:res.top, right:res.right, bot:res.bot }), F = fitGap([{ b:cornersOf(P[2].pts) }], box, 0, 0), T = pts => pts.map(p => F.P(p)), lf = v.lf || 0;
    G.F = F;
    sp.push(pgS("sq", T(P[2].pts), { fill:lf === 4 ? "none" : "rgba(255,255,255,0)", c:COL.ink, sw:2.5, z:2 }));
    const L = "rgba(249,115,22,.34)";
    if(lf < 4){
      sp.push(pgS("q1", T(P[0].pts), { fill:L, c:"none", o:lf >= 1 ? 1 : 0, z:0 }), pgS("q2", T(P[1].pts), { fill:L, c:"none", o:lf >= 2 ? 1 : 0, z:0 }));
      if(lf === 0) sp.push(pgS("lf", T(M.leaf), { fill:COL.sF, c:"none", z:0 }));
    } else sp.push(pgS("lf", T(M.leaf), { fill:L, c:"none", z:0 }));
    [[P[0], lf === 1], [P[1], lf === 2]].forEach(([p, on], i) => { const C = F.P([p.cx, p.cy]); sp.push({ t:"arc", k:"a" + i, x:C[0], y:C[1], r:p.r * F.s, a1:-p.a0 * D2R, a2:-p.a1 * D2R, c:on ? COL.sD : COL.ink, sw:on ? 4 : 2.4, o:1, z:2 });
      if(on) sp.push({ t:"dot", k:"c" + i, x:C[0], y:C[1], r:u * .26, c:COL.sD, o:1, z:3 }); });
    M.labs.forEach((l, i) => labSp(sp, "L" + i, l, F, M, null, P[2].pts));
    const s = P[2].dims[0].v, tx = (k, p, h, c, fs) => { const q = F.P(p); sp.push({ t:"tx", k, x:q[0], y:q[1] + u * .35, h, fs:u * (fs || 1.1), a:"middle", cls:"mt", c, o:1, z:3, halo:true, pri:3 }); };
    if(lf === 3 && IDX.twice != null && S.step >= IDX.twice){ tx("n1", [s * .15, s * .15], "1", COL.sD, 1.5); tx("n2", [s * .5, s * .5], "2", COL.sD, 1.8); tx("n3", [s * .85, s * .85], "1", COL.sD, 1.5); }
    if(v.tot) tx("T", [s / 2, s / 2], HIDE("v:tot", exTxt(M.ways[0].tot)) + " " + S.R.u + "²", COL.ans, 1.25);
    return sp;
  }
  /* ---------------- a bite and a bump ---------------- */
  function sceneWave(M, v, res, r){
    const sp = [], q = S.q.p, p = Object.assign({}, q, r ? { r } : {}), N = r ? modelT("wave", p) : M, x1 = q.W + (r ? Math.min(q.H / 2, q.W * .4) : p.r);
    const box = boxFor({ l:4, r:2.4, t:1.8, b:2.4, top:res.top, right:res.right, bot:res.bot }), F = fitGap([{ b:[[0, 0], [x1, q.H]] }], box, 0, 0), T = (pts, dx) => pts.map(z => F.P([z[0] + (dx || 0), z[1]]));
    G.F = F;
    const jn = v.parts === "join";
    sp.push(pgS("body", T(N.body), { fill:COL.sF, c:"none", z:0 }), pgS("bump", T(N.bump.pts, jn ? -p.W : 0), { fill:jn ? PAL[1].f2 : COL.sF, c:"none", z:0 }));
    if(!jn) sp.push(pgS("ol", T(N.out), { c:COL.ink, sw:2.5, z:1 }));
    else { sp.push(pgS("rc", T(N.ways[0].parts[0].pts), { c:COL.ink, sw:2.5, z:1 })); const C = F.P([0, q.H / 2]), C2 = F.P([q.W, q.H / 2]); sp.push({ t:"arc", k:"seam", x:C[0], y:C[1], r:p.r * F.s, a1:-Math.PI / 2, a2:Math.PI / 2, c:PAL[1].s, sw:2, dash:"5 5", o:1, z:1 }, { t:"arc", k:"was", x:C2[0], y:C2[1], r:p.r * F.s, a1:-Math.PI / 2, a2:Math.PI / 2, c:COL.soft, sw:2, dash:"5 5", o:1, z:1 }); }
    N.labs.forEach((l, i) => labSp(sp, "L" + i, l, F, N, null, rectPts(0, 0, q.W, q.H)));
    if(v.tot || r){ const C = F.P([q.W * .56, q.H / 2]); sp.push({ t:"tx", k:"T", x:C[0], y:C[1] + G.u * .4, h:HIDE("v:tot", exTxt(M.ways[0].tot)) + " " + S.R.u + "²", fs:G.u * 1.5, a:"middle", cls:"mt", c:COL.ans, o:1, z:3, halo:true, pri:3 }); }
    return sp;
  }

  /* ---------------- live steps ---------------- */
  function liveInit(){
    const q = S.q; if(S.live) return S.live;
    S.live = q.tab === 1 ? { p:Object.assign({}, q.p) } : q.tab === 2 ? { th:S.R.M.ways[0].parts[0].th } : q.f === "csq" ? { n:2 } : q.f === "path" ? { w:q.p.w } : { r:q.p.r };
    return S.live;
  }
  function sceneLive(res){
    const q = S.q, L = liveInit(), u = G.u, sp = [];
    if(q.tab === 1){
      const Q = Object.assign({}, q, { p:L.p }), M = modelS(Q, null), B = M.B, bx = boxFor({ l:4.4, r:4.4, t:2.4, b:2.9, top:res.top, right:res.right, bot:res.bot }), b = bbox(B.pts);
      if(!L.cam) L.cam = Object.assign({}, b); L.camT = b;
      const F = fitTo([[L.cam.x0, L.cam.y0], [L.cam.x1, L.cam.y1]], bx), way = M.ways[0].box ? M.ways[1] : M.ways[0];
      L.M = M; L.way = way;
      way.parts.forEach((p, i) => sp.push(pgS("P0_" + i, p.pts.map(z => F.P(z)), { fill:PAL[i % PAL.length].f, c:PAL[i % PAL.length].s, sw:2.2, z:0 })));
      if(B.box){ const w = bbox(B.pts); sp.push(pgS("W", rectPts(w.x0, w.y0, w.x1, w.y1).map(z => F.P(z)), { c:COL.soft, sw:1.8, dash:"6 5", z:0 })); }
      sp.push(pgS("S", B.pts.map(z => F.P(z)), { c:COL.ink, sw:2.6, z:1 }));
      M.labs.forEach((l, i) => labSp(sp, "L" + i, l, F, M, null, B.pts));
      way.parts.forEach((p, i) => { const c = F.P(cenOf(p.pts)), bb = bbox(p.pts), rm = Math.min((bb.x1 - bb.x0) * F.s, (bb.y1 - bb.y0) * F.s); sp.push({ t:"tx", k:"N0" + i + "n", x:c[0], y:c[1] + u * .3, h:p.nm, fs:clamp(rm * .4, u * .6, u * 1.05), a:"middle", cls:"mt", c:PAL[i % PAL.length].d, o:1, z:3, halo:true, pri:2 }); });
      const fl = p => [q.o && q.o.x ? B.W - p[0] : p[0], q.o && q.o.y ? B.H - p[1] : p[1]], h = F.P(fl(FAM[q.f].hd(L.p)));
      sp.push({ t:"hdl", k:"h", x:h[0], y:h[1], r:u * .44, c:COL.unk, o:1, z:4 });
      G.lv = { F, fl };
    } else if(q.tab === 2){
      const r = S.R.M.r, p = secP(0, 0, r, 0, L.th), bx = boxFor({ l:3, r:3, t:1.6, b:1.6, top:res.top, right:res.right, bot:res.bot }), F = fitGap([{ b:[[-r, -r], [r, r]] }], bx, 0, 0), C = F.P([0, 0]);
      sp.push(pgS("gh", arcPts(0, 0, r, 0, 360, 72).slice(0, -1).map(z => F.P(z)), { c:COL.soft, sw:2, dash:"6 6", z:0 }));
      sp.push(pgS("S", (L.th >= 360 ? arcPts(0, 0, r, 0, 360) : [[0, 0]].concat(arcPts(0, 0, r, 0, L.th, 72))).map(z => F.P(z)), { fill:COL.sF, c:COL.ink, sw:2.5, z:0 }));
      const e = F.P(at(0, 0, r, L.th)), ar = Math.min(u * 1.5, r * F.s * .3), am = L.th / 2;
      sp.push(sideLab("L0", C, F.P([r, 0]), [0, 1], wU(r), { pri:5 }));
      sp.push({ t:"arc", k:"ang", x:C[0], y:C[1], r:ar, a1:0, a2:-Math.min(L.th, 359.9) * D2R, c:COL.unk, sw:2.4, o:1, z:2 }, { t:"tx", k:"angT", x:C[0] + (ar + u * 1.05) * Math.cos(am * D2R), y:C[1] - (ar + u * 1.05) * Math.sin(am * D2R) + u * .3, h:L.th + "°", fs:u, a:"middle", cls:"mt", c:COL.unk, o:1, z:3, halo:true, pri:6 });
      sp.push({ t:"hdl", k:"h", x:e[0], y:e[1], r:u * .44, c:COL.unk, o:1, z:4 });
      G.lv = { F, C };
    } else if(q.f === "csq"){
      const s = q.p.s, F = fitGap([{ b:[[0, 0], [s, s]] }], boxFor({ l:3, r:3, t:1.4, b:2.4, top:res.top, right:res.right, bot:res.bot }), 0, 0), n = L.n, r = s / n / 2;
      sp.push(pgS("S", rectPts(0, 0, s, s).map(z => F.P(z)), { fill:COL.sF, c:COL.ink, sw:2.5, z:0 }));
      for(let i = 0; i < n; i++) for(let j = 0; j < n; j++) sp.push(pgS("c" + i + "_" + j, arcPts(r + 2 * r * i, r + 2 * r * j, r, 0, 360, 48).slice(0, -1).map(z => F.P(z)), { fill:"#fff", c:COL.ink, sw:1.8, z:1 }));
      sp.push(sideLab("L0", F.P([0, 0]), F.P([s, 0]), [0, 1], wU(s), { pri:5 }));
      G.lv = { F };
    } else if(q.f === "path"){
      const p = Object.assign({}, q.p, { w:L.w, outer:false }), M = modelT("path", p), o = q.p, mx = wMax(), l1 = o.l + 2 * mx, b1 = o.b + 2 * mx;
      const F = fitGap([{ b:[[-mx, -mx], [o.l + mx, o.b + mx]] }], boxFor({ l:2.4, r:2.4, t:1.4, b:1.8, top:res.top, right:res.right, bot:res.bot }), 0, 0), w = L.w, T = (x0, y0, x1, y1) => rectPts(x0, y0, x1, y1).map(z => F.P(z));
      sp.push(pgS("S", T(-w, -w, o.l + w, o.b + w), { fill:COL.sF, c:COL.ink, sw:2.5, z:0 }), pgS("H01", T(0, 0, o.l, o.b), { fill:"#fff", c:COL.ink, sw:2.2, z:1 }));
      labSp(sp, "L0", { p:[0, 0], q:[o.l, 0], v:o.l, inn:true }, F, M, null, rectPts(0, 0, o.l, o.b)); labSp(sp, "L1", { p:[0, 0], q:[0, o.b], v:o.b, inn:true }, F, M, null, rectPts(0, 0, o.l, o.b));
      labSp(sp, "L2", { p:[o.l, o.b / 2], q:[o.l + w, o.b / 2], v:w, ins:true, tiny:true, c:COL.unk }, F, M);
      L.M = M; G.lv = { F };
    } else if(q.f === "ring"){
      const R = q.p.R, F = fitGap([{ b:[[-R, -R], [R, R]] }], boxFor({ l:3, r:3, t:1.4, b:1.4, top:res.top, right:res.right, bot:res.bot }), 0, 0), C = F.P([0, 0]), cir = r => arcPts(0, 0, r, 0, 360, 72).slice(0, -1).map(z => F.P(z));
      sp.push(pgS("S", cir(R), { fill:COL.sF, c:COL.ink, sw:2.5, z:0 }), pgS("H01", cir(L.r), { fill:"#fff", c:COL.ink, sw:2.2, z:1 }), { t:"dot", k:"cd", x:C[0], y:C[1], r:u * .2, c:COL.ink, o:1, z:3 });
      labSp(sp, "L0", { p:[0, 0], q:[R, 0], v:R, ins:true, sd:1, t:.82 }, F); labSp(sp, "L1", { p:[0, 0], q:[-L.r * .7071, L.r * .7071], v:L.r, ins:true, c:COL.unk }, F);
      G.lv = { F };
    } else return sceneWave(S.R.M, {}, res, L.r);
    return sp;
  }
  const wMax = () => 3;
  /* the cuts still on offer, drawn as dotted lines with scissors */
  const SCI = `<path d="M-7 -5.2a2.6 2.6 0 1 0 .01 0M-7 5.2a2.6 2.6 0 1 0 -.01 0M-5 -3.4 8 5.4M-5 3.4 8 -5.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" transform="translate(1 0)"/>`;
  function cutLines(sp){
    G.cuts = [];
    if(S.q.way) { const c = (S.q.way.cuts || []); c.forEach((h, i) => sp.push(lnS("done" + i, G.F.P(h.p), G.F.P(h.q), COL.ink, { sw:3, z:2 }))); return; }
    S.cuts.forEach((h, i) => sp.push(lnS("done" + i, G.F.P(h.p), G.F.P(h.q), COL.ink, { sw:3, z:2 })));
    const used = [];
    openCuts(S.R.M.out, S.cuts).forEach((h, i) => {
      const a = G.F.P(h.p), b = G.F.P(h.q), on = i === S.hov || i === S.sel, d = norm(sub2(b, a)), ang = Math.atan2(d[1], d[0]) / D2R, sp0 = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], m = sp0([.5, .3, .7, .2, .8, .4, .6].find(t => used.every(q => dist(q, sp0(t)) > G.u * 2)) || .5), k = G.u / 17 * (on ? 1.25 : 1);
      used.push(m);
      sp.push(lnS("cut" + i, a, b, COL.unk, { sw:on ? 4 : 2.4, dash:on ? null : "3 7", z:2 }));
      sp.push({ t:"raw", k:"sc" + i, z:3, o:1, svg:`<g transform="translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) scale(${k.toFixed(2)})"><circle r="13" fill="${on ? "#9d174d" : COL.unk}"/><g transform="rotate(${ang.toFixed(1)})">${SCI}</g></g>` });
      G.cuts.push({ i, a, b, h, m });
    });
  }
  function sceneAt(k){
    const q = S.q; if(!q || !ST[k]) return [];
    G.lv = null; G.cuts = [];
    const R = S.R, v = ST[k].v, id = ST[k].id, res = resFor(k), M = v.cm && R.Mcm ? R.Mcm : R.M;
    const keepU = R.u; if(v.cm) R.u = "cm";
    let sp;
    if(v.labs === "live") sp = sceneLive(res);
    else if(M.kind === "leaf") sp = sceneLeaf(M, v, res);
    else if(M.kind === "wave") sp = sceneWave(M, v, res);
    else if(id === "cut"){ sp = scene(M, Object.assign({}, v, { known:[] }), { res, cut:{ box:!!(q.way && q.way.box) } }); if(k === S.step) cutLines(sp); }
    else sp = scene(M, v, { res });
    R.u = keepU;
    return declutter(sp);
  }
  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(M, W, H, v){
    const keep = Object.assign({}, G); W = W || 440; H = H || 250;
    Object.assign(G, { W, H, u:16.5, wide:true, FA:null });
    const v0 = Object.assign({ w:0, parts:"none", labs:"given", known:[] }, v || {}), res = { top:0, right:0, bot:0 };
    const sp = declutter(M.kind === "leaf" ? sceneLeaf(M, v0, res) : M.kind === "wave" ? sceneWave(M, v0, res) : scene(M, v0, { res }));
    const L = [[], [], [], [], []]; sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    Object.keys(G).forEach(x => { if(!(x in keep)) delete G[x]; }); Object.assign(G, keep);
    return `<svg class="qFig mini" viewBox="0 0 ${W} ${H}" aria-hidden="true">${L.map(a => a.join("")).join("")}</svg>`;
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
    const A = sceneAt(k - 1); G.FA = G.F; const B = sceneAt(k); G.FA = null;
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
  const HATCH = `<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#cbd5e1" stroke-width="4"/></pattern></defs>`;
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
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${(G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  /* the packs we need: whole ones, and the part of one */
  function packPic(R, rounded){
    const n = R.buy, part = R.packs - Math.floor(R.packs); let h = "";
    for(let i = 0; i < n; i++){ const last = i === n - 1; h += `<i class="pk${last && rounded ? " new" : ""}"><b style="height:${last ? (part * 100).toFixed(0) : 100}%"></b></i>`; }
    return `<div class="pks">${h}</div>`;
  }
  const slider = (v, lo, hi, st, l, r) => `<input class="ovRange" type="range" min="${lo}" max="${hi}" step="${st}" value="${v}" data-act="t" aria-label="Change it"><div class="ovLabs"><span>${l}</span><span>${r}</span></div>`;
  function fracOpts(){
    const p = S.R.M.ways[0].parts[0], ok = p.fr.join("/"), L = [ok];
    [frac360(Math.min(330, p.th * 2 >= 360 ? p.th / 2 : p.th * 2)), frac360(360 - p.th), [1, 3], [1, 2]].forEach(f => { const t = f.join("/"); if(L.length < 3 && !L.includes(t)) L.push(t); });
    return L.sort((a, b) => { const v = x => { const [n, d] = x.split("/"); return n / d; }; return v(a) - v(b); }).map(t => [t === ok ? "ok" : t, FR(...t.split("/"))]);
  }
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, out = [];
    if(!q || !id) return out;
    const M = R.M, W = M.ways[0], V = S.vote, U = U2();
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const ask = (q1, opts) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([v, t]) => chip("vote", v, t, V === String(v) ? " pick" : "")).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.35)).toFixed(0)}px">${h}</span></div>`;
    if(id === "cut"){
      const done = !!q.way;
      let h = `<div class="ovRow">`;
      if(done) h += `<span class="ovAsk good">${q.way.box ? "A rectangle, with a part to take away ✓" : `${W.parts.length} pieces, each with a formula ✓`}</span>${chip("reset", 1, "Cut it a different way")}`;
      else {
        h += `<span class="ovAsk">${S.cuts.length ? "Keep cutting: a grey piece has no formula yet" : "Click a dotted line to cut"}</span>`;
        if(S.sel >= 0) h += chip("cuthere", 1, "&#9986;&#xFE0E; Cut here", " go");
        if(M.B.box && !S.cuts.length) h += chip("box", 1, "Take away instead");
        if(S.cuts.length) h += chip("reset", 1, "Start again");
        h += chip("auto", 1, "Choose for me");
      }
      top("cut", h + `</div>`);
    }
    if(id === "radq"){ const r = M.r, d = M.diam; top("radq", ask("The radius is…", [["r", wU(r)], ["d", wU(d)], ["dd", wU(2 * d)]])); }
    if(id === "fracq") top("fracq", ask("What fraction of the circle?", fracOpts()));
    if(id === "same") top("same", ask("The area will be…", [["bigger", "bigger"], ["smaller", "smaller"], ["same", "the same"]]));
    if(id === "estq") top("estq", q.f === "wave" ? ask("Will we need π?", [["yes", "Yes"], ["no", "No"]]) : q.f === "leaf" ? ask("The leaf is covered…", [["1", "once"], ["2", "twice"], ["3", "3 times"]]) : ask("The orange part is…", [["less than half", "less than half"], ["about half", "about half"], ["more than half", "more than half"]]));
    if(id === "moreq") top("moreq", ask("The part left over will be…", [["more", "more"], ["less", "less"], ["same", "the same"]]));
    if(id === "ans" && W.parts.length > 1){ const s = sumOf(W, true), t = exH(W.tot); top("ans", big(`${s}${sumOf(W) !== exTxt(W.tot) ? ` = <span class="cG">${HIDE("v:tot", t)}</span>` : ""}${un2()}`)); }
    if(id === "dec") side("dec", calcCard(st.keys, HIDE("v:cres", calcShow(R.val))), G.u * 8);
    if(id === "alt"){ const A = M.ways[1]; top("alt", big(`${sumOf(A, true)} = <span class="cG">${HIDE("v:tot", exH(A.tot))}</span>${un2()} &nbsp;<span class="ovNote good">the same ✓</span>`)); }
    if(q.tab === 4 && ["packs", "buyq", "buy", "cost", "fin"].includes(id) && q.cover){
      const seen = atS(k, "buy"), pk = FACT[q.c].pk, pks = FACT[q.c].pks || pk + "s", s2 = isInt(R.packs * 100) ? vs(R.packs) : fx(R.packs, 2);
      if(id === "buyq") top("buyq", ask("Buy…", [[R.buy - 1, R.buy - 1], [R.buy, R.buy], [R.buy + 1, R.buy + 1]]));
      side("packs", cardWrap(`<div class="ovNote">Each ${pk} covers ${vs(q.cover)} m²</div>${packPic(R, seen)}<div class="ovBig" style="font-size:1.12em">${HIDE("v:packs", s2)} ${pks}${seen ? ` &rarr; buy <span class="cG">${HIDE("v:buy", R.buy)}</span>` : ""}</div>` +
        (atS(k, "cost") ? `<div class="ovBig" style="font-size:1.12em">${R.buy} × ${money(q.price)} = <span class="cG">${HIDE("v:cost", money(R.cost))}</span></div>` : "")), G.u * 10);
    }
    if(q.tab === 4 && !q.cover && id === "cost") side("costc", calcCard(st.keys, HIDE("v:cres", calcShow(R.val * q.rate))), G.u * 8);
    if(q.tab === 4 && !q.cover && id === "fin") top("fin", big(`<span class="cG">${HIDE("v:cost", money(R.cost))}</span>`, 1.6));
    if(id === "drag"){
      const L = liveInit();
      if(q.tab === 1 && L.M){
        const A = L.way, B2 = L.M.ways.find(w => w && w.box), t = exTxt(A.tot);
        side("live", cardWrap(`<div class="ovNote">Cut and add</div><div class="ovBig">${A.parts.map((p, i) => `<span class="${PC[i]}">${fmH(p)}</span>`).join(" + ")}</div><div class="ovBig">= ${t}${un2()}</div>` +
          (B2 ? `<div class="ovNote" style="margin-top:.6em">Take away</div><div class="ovBig">${groupsOf(B2).map((g, i) => (i ? ` ${MINUS} ` : "") + (g.each ? g.on.length + " × " : "") + g.h).join("")}</div><div class="ovBig">= ${exTxt(B2.tot)}${un2()}</div><div class="ovNote good" style="margin-top:.35em">Always the same ✓</div>` : "")), G.u * 9);
      }
      if(q.tab === 2){ const r = M.r, a = EX(0, L.th / 360 * r * r), [n, d] = frac360(L.th);
        side("live", cardWrap(`<div class="ovNote">The fraction of the circle</div><div class="ovBig" style="font-size:1.15em">${FR(L.th, 360)}${d < 360 ? ` = ${d === 1 ? "1" : FR(n, d)}` : ""}</div><div class="fbar"><b style="width:${(L.th / 3.6).toFixed(1)}%"></b></div>` +
          `<div class="ovNote" style="margin-top:.6em">The area</div><div class="ovBig">${d === 1 ? "" : FR(n, d) + " × "}π × ${SQ(vs(r))}</div><div class="ovBig">= ${exH(a)}${un2()}</div><div class="ovNote">about ${fx(exVal(a), 1)} ${U}, out of ${fx(PI * r * r, 1)} ${U}</div>`), G.u * 11); }
      if(q.f === "csq" && q.tab === 3){ const s = q.p.s, n = L.n, r = s / n / 2;
        side("live", cardWrap(`<div class="ovNote">Circles cut from the same square</div><div class="ovRow" style="justify-content:flex-start;margin:.4em 0 .5em">${[1, 2, 3, 4, 5].map(m => chip("n", m, m * m, m === n ? " on" : "")).join("")}</div>` +
          `<div class="ovNote">Each radius is ${vs(s)} ÷ ${2 * n} = ${vs(r)} ${R.u}</div><div class="ovBig">${n > 1 ? n * n + " × " : ""}π × ${SQ(vs(r))}${dpOf(rx(r)) > 3 ? " ≈" : " ="} ${exH(EX(0, s * s / 4))}</div>` +
          `<div class="ovNote" style="margin-top:.55em">Left over</div><div class="ovBig" style="font-size:1.12em"><span class="cG">${exH(W.tot)}</span>${un2()}</div><div class="ovNote good">Always the same: about 21% of the square</div>`), G.u * 12); }
      if(q.f === "path" && q.tab === 3 && L.w){ const p = q.p, X = p.l + 2 * L.w, Y = p.b + 2 * L.w;
        side("live", cardWrap(`<div class="ovNote">The path is <b style="color:var(--unk)">${wU(L.w)}</b> wide</div>${slider(L.w, .5, 3, .5, "0.5", "3")}<div class="ovBig" style="margin-top:.4em">${vs(X)} × ${vs(Y)} ${MINUS} ${vs(p.l)} × ${vs(p.b)}</div><div class="ovBig">= ${vs(X * Y)} ${MINUS} ${vs(p.l * p.b)} = <span class="cG">${vs(X * Y - p.l * p.b)}</span>${un2()}</div>`), G.u * 9); }
      if(q.f === "ring" && q.tab === 3 && L.r){ const Rr = q.p.R;
        side("live", cardWrap(`<div class="ovNote">The small radius is <b style="color:var(--unk)">${wU(L.r)}</b></div>${slider(L.r, .5, Rr - .5, .5, "0.5", vs(Rr - .5))}<div class="ovBig" style="margin-top:.4em">π × ${SQ(vs(Rr))} ${MINUS} π × ${SQ(vs(L.r))}</div><div class="ovBig">= <span class="cG">${exH(EX(0, Rr * Rr - L.r * L.r))}</span>${un2()}</div><div class="ovNote">about ${fx((1 - L.r * L.r / Rr / Rr) * 100, 0)}% of the big circle</div>`), G.u * 9); }
      if(q.f === "wave" && q.tab === 3 && L.r){ const mx = q.p.H / 2 - .5;
        side("live", cardWrap(`<div class="ovNote">The bump's radius is <b style="color:var(--unk)">${wU(L.r)}</b></div>${slider(L.r, .5, mx, .5, "0.5", vs(mx))}<div class="ovBig" style="margin-top:.4em">${q.p.W} × ${q.p.H} = <span class="cG">${exTxt(W.tot)}</span>${un2()}</div><div class="ovNote good">Always the same ✓</div>`), G.u * 8); }
    }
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
      if(o.place === KIND_TOP) style = `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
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
    const id = curId();
    if(id === "cut") return S.q.way ? "" : "cut";
    if(id !== "drag") return "";
    if(S.q.tab === 1) return "shape";
    if(S.q.tab === 2) return "sector";
    return S.q.f === "csq" ? "many" : "slide";
  }
  function hitHandle(p){ return (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24)); }
  function hitCut(p){
    let best = -1, bd = 1e9;
    (G.cuts || []).forEach(c => {
      const d = sub2(c.b, c.a), t = clamp(dot2(sub2(p, c.a), d) / dot2(d, d), 0, 1), dd = Math.min(dist(p, [c.a[0] + d[0] * t, c.a[1] + d[1] * t]), dist(p, c.m) - 10);
      if(dd < bd){ bd = dd; best = c.i; }
    });
    return bd < Math.max(18, G.u) ? best : -1;
  }
  /* the way of working it out has been chosen: the steps are written again for it */
  function setWay(way){
    S.q.way = way; S.cuts = way && way.cuts ? way.cuts.slice() : []; S.sel = S.hov = -1; S.live = null;
    S.R = derive(S.q); qKey++;
    buildSteps(); buildWork();
    S.step = IDX.cut; S.pr = 1; storySig = ""; hintKey = ""; lastSvg = "";
    draw();
  }
  function doCut(i){
    const L = openCuts(S.R.M.out, S.cuts), c = L[i]; if(!c) return;
    S.cuts.push({ p:c.p, q:c.q }); S.sel = S.hov = -1;
    if(!openCuts(S.R.M.out, S.cuts).length) setWay({ cuts:S.cuts.slice() }); else draw();
  }
  function autoWay(){
    if(S.cuts.length){ let n = 0; while(n++ < 8){ const L = openCuts(S.R.M.out, S.cuts); if(!L.length) break; S.cuts.push({ p:L[0].p, q:L[0].q }); } setWay({ cuts:S.cuts.slice() }); return; }
    const B = S.R.M.B, ways = B.ways.map(c => ({ cuts:c })); if(B.box) ways.push({ box:true });
    setWay(ways[(S.q.wd || 0) % ways.length]);
  }
  function resetWay(){ const wd = (S.q.wd || 0) + 1; S.q.wd = wd; setWay(null); }
  function liveModel(){ const L = S.live, q = S.q; if(!L || !L.p) return; L.M = modelS(Object.assign({}, q, { p:L.p }), null); L.way = L.M.ways[0].box ? L.M.ways[1] : L.M.ways[0]; }
  const LSTEP = () => S.set.num === "whole" && Object.values(S.q.p).every(isInt) ? 1 : .5;
  function dragTo(p){
    const lv = G.lv, L = S.live; if(!lv || !L) return;
    if(S.drag.kind === "shape"){ const old = JSON.stringify(L.p); FAM[S.q.f].mv(L.p, lv.fl(lv.F.M(p)), LSTEP()); if(JSON.stringify(L.p) !== old) liveModel(); }
    else if(S.drag.kind === "sector"){ let a = Math.atan2(lv.C[1] - p[1], p[0] - lv.C[0]) / D2R; if(a < 0) a += 360; a = Math.round(a / 5) * 5; if(L.th > 270 && a < 60) a = 360; if(L.th < 90 && a > 300) a = 5; L.th = clamp(a, 5, 360); }
    draw();
  }
  HOOK.on("ciu", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!kind) return;
    const p = boardPt(e);
    if(kind === "cut"){ const i = hitCut(p); if(i >= 0){ e.preventDefault(); doCut(i); } return; }
    if(kind === "shape" || kind === "sector"){ const h = hitHandle(p); if(h){ S.drag = { kind }; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault(); } }
  });
  HOOK.on("ciu", "boardWrap", "pointermove", e => {
    const p = boardPt(e);
    if(S.drag){ dragTo(p); return; }
    const kind = liveKind();
    if(kind === "cut"){ const i = e.target.closest(".ov") ? -1 : hitCut(p); if(i !== S.hov){ S.hov = i; draw(); } $("boardWrap").classList.toggle("pointer", i >= 0); return; }
    $("boardWrap").classList.remove("pointer");
    $("boardWrap").classList.toggle("grab", (kind === "shape" || kind === "sector") && !!hitHandle(p));
  });
  HOOK.on("ciu", "boardWrap", "pointerleave", () => { if(S.hov >= 0){ S.hov = -1; draw(); } });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); wake(); }
  HOOK.on("ciu", "boardWrap", "pointerup", endDrag);
  HOOK.on("ciu", "boardWrap", "pointercancel", endDrag);
  const slideLim = () => S.q.f === "path" ? ["w", .5, 3] : S.q.f === "ring" ? ["r", .5, S.q.p.R - .5] : ["r", .5, S.q.p.H / 2 - .5];
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    const L = S.live;
    if(kind === "cut"){ const n = openCuts(S.R.M.out, S.cuts).length; if(!n) return false; S.sel = S.sel < 0 ? (dir > 0 ? 0 : n - 1) : (S.sel + dir + n) % n; draw(); return true; }
    if(!L) return false;
    if(kind === "shape"){ const st = LSTEP(), h = FAM[S.q.f].hd(L.p), before = JSON.stringify(L.p); FAM[S.q.f].mv(L.p, [h[0] + (big ? dir * st : 0), h[1] + (big ? 0 : dir * st)], st); if(JSON.stringify(L.p) === before) FAM[S.q.f].mv(L.p, [h[0] + dir * st, h[1]], st); liveModel(); }
    else if(kind === "sector") L.th = clamp(L.th + dir * (big ? 30 : 5), 5, 360);
    else if(kind === "many") L.n = clamp(L.n + dir, 1, 5);
    else { const [k, lo, hi] = slideLim(); L[k] = clamp(rx(L[k] + dir * .5), lo, hi); }
    draw(); wake(); return true;
  }
  /* the choices on top of the board */
  HOOK.on("ciu", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act;
    if(act === "vote"){ S.vote = b.dataset.v; draw(); }
    else if(act === "box") setWay({ box:true });
    else if(act === "auto") autoWay();
    else if(act === "reset") resetWay();
    else if(act === "cuthere") doCut(S.sel);
    else if(act === "n"){ liveInit().n = +b.dataset.v; draw(); }
    else if(act === "keys") playOn(b.dataset.keys.split(","));
  });
  HOOK.on("ciu", "bOv", "input", e => { const r = e.target.closest("input[data-act=t]"); if(!r) return; liveInit()[slideLim()[0]] = +r.value; draw(); });
  HOOK.on("ciu", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("ciu", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("ciu", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  function handTick(){ return false; }
  function preDraw(){}
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CIR(){ return CIR; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get DP2(){ return DP2; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get FACT(){ return FACT; },
      get FAM(){ return FAM; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LSTEP(){ return LSTEP; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMN(){ return NUMN; },
      get OVS(){ return OVS; },
      get PAL(){ return PAL; },
      get PC(){ return PC; },
      get PI(){ return PI; },
      get PROBS(){ return PROBS; },
      get S(){ return S; },
      get SCI(){ return SCI; },
      get SENT(){ return SENT; },
      get SHAPES1(){ return SHAPES1; },
      get SHAPES2(){ return SHAPES2; },
      get SHAPES3(){ return SHAPES3; },
      get SHN(){ return SHN; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TAKE(){ return TAKE; },
      get TW(){ return TW; },
      get U2(){ return U2; },
      get UN(){ return UN; },
      get UNF(){ return UNF; },
      get WHYF(){ return WHYF; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get arcPts(){ return arcPts; },
      get at(){ return at; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get autoWay(){ return autoWay; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildS(){ return buildS; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get chain(){ return chain; },
      get chords(){ return chords; },
      get clamp(){ return clamp; },
      get clampS(){ return clampS; },
      get clean(){ return clean; },
      get cornersOf(){ return cornersOf; },
      get curId(){ return curId; },
      get cut(){ return cut; },
      get cutLines(){ return cutLines; },
      get cutUp(){ return cutUp; },
      get decQ(){ return decQ; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get deriveLen(){ return deriveLen; },
      get dimSp(){ return dimSp; },
      get dist(){ return dist; },
      get doCut(){ return doCut; },
      get dot2(){ return dot2; },
      get dpOf(){ return dpOf; },
      get dpWords(){ return dpWords; },
      get dragTo(){ return dragTo; },
      get ease(){ return ease; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get even(){ return even; },
      get exAdd(){ return exAdd; },
      get exH(){ return exH; },
      get exKeys(){ return exKeys; },
      get exMul(){ return exMul; },
      get exSum(){ return exSum; },
      get exTxt(){ return exTxt; },
      get exVal(){ return exVal; },
      get f1(){ return f1; },
      get finish(){ return finish; },
      get fitGap(){ return fitGap; },
      get fitTo(){ return fitTo; },
      get flatEdge(){ return flatEdge; },
      get flipB(){ return flipB; },
      get fmH(){ return fmH; },
      get fmOf(){ return fmOf; },
      get fmT(){ return fmT; },
      get frH(){ return frH; },
      get frT(){ return frT; },
      get frac360(){ return frac360; },
      get fracOpts(){ return fracOpts; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get group(){ return group; },
      get groupsOf(){ return groupsOf; },
      get halfH(){ return halfH; },
      get handTick(){ return handTick; },
      get hintKey(){ return hintKey; },
      get hitCut(){ return hitCut; },
      get hitHandle(){ return hitHandle; },
      get hitQ(){ return hitQ; },
      get inPoly(){ return inPoly; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get lab(){ return lab; },
      get labSp(){ return labSp; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get len(){ return len; },
      get lerp(){ return lerp; },
      get list(){ return list; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveModel(){ return liveModel; },
      get lnS(){ return lnS; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get modelC(){ return modelC; },
      get modelS(){ return modelS; },
      get modelT(){ return modelT; },
      get modelWall(){ return modelWall; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get norm(){ return norm; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get okS(){ return okS; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get openCuts(){ return openCuts; },
      get outDir(){ return outDir; },
      get ovFor(){ return ovFor; },
      get packPic(){ return packPic; },
      get parC(){ return parC; },
      get parS(){ return parS; },
      get parT(){ return parT; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get pick(){ return pick; },
      get place(){ return place; },
      get plain(){ return plain; },
      get polyArea(){ return polyArea; },
      get preDraw(){ return preDraw; },
      get probText(){ return probText; },
      get qKey(){ return qKey; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radLab(){ return radLab; },
      get radText(){ return radText; },
      get recP(){ return recP; },
      get rectPts(){ return rectPts; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get resetWay(){ return resetWay; },
      get rnd(){ return rnd; },
      get roomy(){ return roomy; },
      get round(){ return round; },
      get rx(){ return rx; },
      get same(){ return same; },
      get save(){ return save; },
      get scene(){ return scene; },
      get sceneAt(){ return sceneAt; },
      get sceneLeaf(){ return sceneLeaf; },
      get sceneLive(){ return sceneLive; },
      get sceneWave(){ return sceneWave; },
      get secP(){ return secP; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get segLab(){ return segLab; },
      get setTab(){ return setTab; },
      get setWay(){ return setWay; },
      get shName(){ return shName; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get simple(){ return simple; },
      get slideLim(){ return slideLim; },
      get slider(){ return slider; },
      get splitPoly(){ return splitPoly; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sumOf(){ return sumOf; },
      get tick(){ return tick; },
      get tipOf(){ return tipOf; },
      get tsp(){ return tsp; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get unitW(){ return unitW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wMax(){ return wMax; },
      get wU(){ return wU; },
      get wayOf(){ return wayOf; }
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
   COMPOSITE AREAS (scope comp) — Cut It Up (ENG.ciu). Missing lengths;
   which working; cut a shape your own way on the board, then find its
   area; add the parts or take a part away; parts of circles; shapes with
   curves; shaded areas and paths; plans and costs; spot the mistake; and
   back from an area to a length.
   ===================================================================== */
const CU = ENG.ciu;
const cuDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .25 : .4);
const EASY1 = ["L", "T", "U", "house"], HARD1 = ["step", "corner", "barn", "arrow", "L2"];
function cuS(level, pool, o){
  o = o || {};
  for(let t = 0; t < 500; t++){
    const f0 = pick(pool), f = f0 === "L2" ? "L" : f0, p = CU.parS(f, o.dec != null ? o.dec : cuDec(level)); if(f0 === "L2") p.g = pick([1, 2]);
    const q = { tab:1, f, p, o:{ x:Math.random() < .5, y:!CU.FAM[f].up && f !== "arrow" && Math.random() < .5 }, u:pick(["cm", "m", "m"]), wd:rnd(0, 2) };
    if(!CU.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
function cuC(tab, level, f, o){
  o = o || {};
  for(let t = 0; t < 400; t++){
    const p = tab === 2 ? CU.parC(f, cuDec(level)) : CU.parT(f, cuDec(level)), q = { tab, f, p, u:pick(["cm", "m", "cm"]) };
    if(!CU.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
const U2q = R => R.u + "²";
/* the working, in words: the missing lengths, each part, then the parts put together */
function cuWork(R, w){
  const W = w || R.M.ways[0], G = CU.groupsOf(W), many = W.parts.length > 1, miss = distinct((W.miss || []).map(m => `${m.how} = ${vsN(m.v)}`));
  const parts = G.map(g => `${g.nm} = ${g.t} = ${exT(g.each ? W.parts[g.on[0]].area : g.area)}`), s = CU.sumOf(W), t = exT(W.tot);
  return (miss.length ? `Missing length${miss.length > 1 ? "s" : ""}: ${miss.join(", ")}. ` : "") + (many ? `${cap(parts.join(", "))}. ${s === t ? `Together: ${t}` : `${s} = ${t}`} ${U2q(R)}.` : `${CU.fmT(W.parts[0]) || W.parts[0].fm} = ${t} ${U2q(R)}.`);
}
const cuModel = (q, R, o) => modelOf("ciu", q, R, "<ans", null, "Cut It Up", Object.assign({ key:"cu:" + (q.f || q.c) + (q.tab || "") }, o || {}));
const cuPic = (q, o, step) => ePic("ciu", q, (o || {}).set, step || "shape", Object.assign({ aria:"The shape for this question", H:240, u:15 }, o || {}));
/* wrong areas that come from a known mistake */
function cuSlips(q, R){
  const W = R.M.ways[0], P = W.parts, out = [], add = (e, msg) => { if(e) out.push({ e, msg }); };
  if(q.tab === 1){
    const p = q.p, B = R.M.B, box = B.W * B.H;
    if(q.f === "L") add(EXq(p.w * p.H + p.W * p.h), "That counts the corner twice: the two rectangles overlap. Cut the shape first, then use each piece’s own length.");
    if(q.f === "T") add(EXq(p.W * p.t + p.s * p.H), "That counts one part twice: the stem stops where the top bar starts.");
    if(q.f === "house"){ add(EXq(p.W * p.h + p.W * (p.H - p.h)), "A triangle is half of base × height."); add(EXq(p.W * p.h + p.W * p.H / 2), `The triangle’s height isn’t ${vsN(p.H)}: that is the height of the whole shape.`); }
    if(q.f === "barn") add(EXq(p.W * p.h + (p.W + p.t) / 2 * p.H), `The trapezium’s height isn’t ${vsN(p.H)}: that is the height of the whole shape.`);
    add(EXq(box), "That is the whole rectangle around the shape. Some of it is empty.");
    add(EXq(P.reduce((s, x) => s + x.area.a, 0)), "Is every part added, or is one of them taken away?");
    if(P.length > 1) P.forEach(x => add(x.area, "That is only one of the parts."));
  } else {
    const r = R.M.r, d = R.M.diam, c = P.find(x => x.th != null);
    if(d && c){ const k = P.reduce((s, x) => s + (x.th != null ? x.sg * x.th / 360 : 0), 0), s0 = P.reduce((s, x) => s + (x.th != null ? 0 : x.sg * x.area.a), 0); add(EXq(s0, k * d * d), `That uses the diameter. The radius is half of it: ${vsN(d)} ÷ 2 = ${vsN(r)}.`); }
    if(q.tab === 2 && P.length === 1){ add(EXq(0, r * r), "That is the whole circle. What fraction of a circle is this?"); add(EXq(0, 2 * r * c.th / 360), "That is the length of the curve (2πr). An area is π × radius²."); add(EXq(0, r * r / 2), c.th === 90 ? "That is half of a circle. This is a quarter." : "Is it half of a circle?"); }
    else {
      const all = P.reduce((s, x) => EXq(s.a + x.area.a, s.b + x.area.b), EXq(0, 0));
      if(P.some(x => x.sg < 0)){ add(all, "That adds the hole. The hole isn’t shaded, so take it away."); add(P[0].area, "That is the whole shape. Take the unshaded part away."); add(P.filter(x => x.sg < 0).reduce((s, x) => EXq(s.a + x.area.a, s.b + x.area.b), EXq(0, 0)), "That is only the part that isn’t shaded."); }
      else P.forEach(x => add(x.area, "That is only one of the parts."));
      if(c && !(q.f === "path")){ const w = P.reduce((s, x) => EXq(s.a + x.sg * x.area.a, s.b + (x.th != null ? x.sg * x.r * x.r : 0)), EXq(0, 0)); add(w, "That uses a whole circle. Look at what part of a circle is there."); }
      if(q.f === "path"){ const g = q.p; if(!g.outer) add(EXq((g.l + g.w) * (g.b + g.w) - g.l * g.b), "The path is on both sides, so add its width twice."); else add(EXq((g.l + 2 * g.w) * (g.b + 2 * g.w) - (g.l + g.w) * (g.b + g.w)), "The path is on both sides, so take its width away twice."); }
    }
  }
  return out;
}
/* ---------- a length that isn't marked ---------- */
function cMiss(level){
  const q = cuS(level, level === "sweet" ? ["L", "T", "U"] : ["L", "step", "T", "U"], { ok:q0 => { const R = CU.derive(q0), W = R.M.ways[0], u0 = distinct(W.miss.map(m => m.how)); return u0.length === 1 && !W.miss[0].half; } }); if(!q) return null;
  const R = CU.derive(q), m = R.M.ways[0].miss[0], N = (m.how.match(/[\d.]+/g) || []).map(Number), up = m.ax === "y";
  return ONE(cuModel(q, R, { cat:"ca-miss", stop:"miss", start:"apart", unit:R.u, pre:"Length =", ans:m.v, dp:null, view:"Cut into pieces",
    q:`This shape has been cut into pieces. How long is the edge marked <b class="cUnk">?</b> on the board?`, same:false, pic:cuPic(q, { H:210, u:17 }),
    slips:[{ x:N.reduce((a, b) => a + b, 0), msg:"Is this edge longer than the whole side, or a part of it?" }, { x:Math.max(...N), msg:`That is the whole ${up ? "height" : "width"}. This edge is only part of it.` }].concat(N.filter(n => n !== Math.max(...N)).map(n => ({ x:n, msg:"That is the other part of the side." }))),
    why:() => `Look at the lengths that line up with it: ${m.how} = ${vsN(m.v)} ${R.u}.` }));
}
/* ---------- which working gives the area? ---------- */
function cWork(level){
  const kind = pick(level === "sweet" ? ["L", "house"] : ["L", "house", "path", "ring"]);
  if(kind === "L"){
    const q = cuS(level, ["L"], { dec:false, ok:x => !x.p.g }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, n = vsN;
    const ok = [`${n(p.w)} × ${n(p.H)} + ${n(p.W - p.w)} × ${n(p.h)}`, `${n(p.W)} × ${n(p.h)} + ${n(p.w)} × ${n(p.H - p.h)}`, `${n(p.W)} × ${n(p.H)} − ${n(p.W - p.w)} × ${n(p.H - p.h)}`];
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"Which working gives the area of this shape?", pic:cuPic(q), two:true,
      opts:[pick(ok), `${n(p.w)} × ${n(p.H)} + ${n(p.W)} × ${n(p.h)}`, `${n(p.W)} × ${n(p.H)} − ${n(p.w)} × ${n(p.h)}`, `${n(p.w)} × ${n(p.h)} + ${n(p.W - p.w)} × ${n(p.H - p.h)}`],
      whys:[null, "The two rectangles overlap, so the corner is counted twice.", "The empty corner isn’t that size.", "Those aren’t the lengths of the pieces."], why:() => cuWork(R) }));
  }
  if(kind === "house"){
    const q = cuS(level, ["house"], { dec:false }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, n = vsN, t = p.H - p.h;
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"Which working gives the area of this shape?", pic:cuPic(q), two:true,
      opts:[`${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(t)}`, `${n(p.W)} × ${n(p.h)} + ${n(p.W)} × ${n(t)}`, `${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(p.H)}`, `½ × ${n(p.W)} × ${n(p.H)}`],
      whys:[null, "A triangle is half of base × height.", `The triangle’s height isn’t ${n(p.H)}: that is the height of the whole shape.`, "The bottom part is a rectangle, not part of a triangle."], why:() => cuWork(R) }));
  }
  if(kind === "path"){
    const q = cuC(3, level, "path", { ok:x => !x.p.outer }); if(!q) return null; const R = CU.derive(q), p = q.p, n = vsN;
    return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"miss", start:"shape", q:"A path goes all the way round a rectangle. Which working gives the area of the path?", pic:cuPic(q), two:true,
      opts:[`${n(p.l + 2 * p.w)} × ${n(p.b + 2 * p.w)} − ${n(p.l)} × ${n(p.b)}`, `${n(p.l + p.w)} × ${n(p.b + p.w)} − ${n(p.l)} × ${n(p.b)}`, `${n(p.l + 2 * p.w)} × ${n(p.b + 2 * p.w)}`, `(${n(2 * p.l)} + ${n(2 * p.b)}) × ${n(p.w)}`],
      whys:[null, "The path is on both sides, so add its width twice.", "That is the path and the inside together.", "That leaves out the four corners of the path."], why:() => cuWork(R) }));
  }
  const q = cuC(3, level, "ring"); if(!q) return null; const R = CU.derive(q), p = q.p, n = vsN;
  return MC(cuModel(q, R, { cat:"ca-work", calc:true, stop:"shape", start:"shape", q:"Which working gives the shaded area?", pic:cuPic(q), two:true,
    opts:[`π × ${n(p.R)}² − π × ${n(p.r)}²`, `π × ${n(p.R - p.r)}²`, `2 × π × ${n(p.R)} − 2 × π × ${n(p.r)}`, `π × ${n(p.R)}² + π × ${n(p.r)}²`],
    whys:[null, "Square each radius first, then take away.", "Those are the distances around the circles.", "The small circle isn’t shaded, so take it away."], why:() => cuWork(R) }));
}
/* ---------- cut it your own way on the board, then find its area ---------- */
function cCut(level){
  const q = cuS(level, level === "sweet" ? ["L", "T", "house"] : level === "mild" ? ["U", "step", "L", "corner"] : ["step", "corner", "barn", "L2"]); if(!q) return null;
  const R = CU.derive(q), w = level === "sweet" || level === "mild";
  const it = ONE(cuModel(q, R, { cat:"ca-cut", work:true, keepLive:["cut"], start:"cut", stop:w ? "<ans" : ["cut", "apart"], unit:U2q(R), pre:"Area =", ans:R.tot.a, dp:null, view:"Cut it your way",
    q:`Cut this shape into pieces you know: click the dotted lines on the board. Then find its area.`, slips:cuSlips(q, R), why:() => cuWork(it.R) }));
  return it;
}
/* ---------- a straight-sided shape: with a frame at Sweet ---------- */
function cAdd(level){
  const q = cuS(level, level === "sweet" ? ["L", "house", "T"] : level === "spicy" ? ["corner", "barn", "arrow"] : HARD1.concat(level === "mild" ? ["U"] : [])); if(!q) return null;
  const R = CU.derive(q), W = R.M.ways[0], u = U2q(R);
  if(level === "sweet" && W.parts.length === 2 && !W.box){
    const A = W.parts.map(x => x.area.a);
    return MULTI(cuModel(q, R, { cat:"ca-add", start:"apart", ans:A.concat(R.tot.a), labs:["A₁ =", "A₂ =", "Area ="], units:[u, u, u], dp:null,
      q:"This shape has been cut into two pieces. Find the area of each piece, then the area of the whole shape.", same:false, pic:cuPic(q, { H:210, u:17 }),
      slips:[[{ x:A[1], msg:"That is the other piece." }], [{ x:A[0], msg:"That is the other piece." }, { x:W.parts[1].k === "tri" ? 2 * A[1] : -1, msg:"A triangle is half of base × height." }], cuSlips(q, R).map(s => ({ x:exV(s.e), msg:s.msg }))], why:() => cuWork(R) }));
  }
  return AREA(cuModel(q, R, { cat:"ca-add", level, e:R.tot, unit:u, q:"Find the area of this shape.", pic:cuPic(q), slips:cuSlips(q, R), why:() => cuWork(R) }));
}
/* ---------- parts of circles, and shapes with curves ---------- */
function cPart(level, f0){
  const f = f0 || pick(level === "sweet" ? ["semi", "quad"] : level === "mild" ? ["sector", "semi", "quad"] : ["sector"]), q = cuC(2, level, f); if(!q) return null;
  const R = CU.derive(q);
  return AREA(cuModel(q, R, { cat:"ca-part", level, e:R.tot, unit:U2q(R), start:"shape", q:f === "semi" ? "Find the area of this semicircle." : f === "quad" ? "Find the area of this quarter circle." : `Find the area of this sector. Its angle is ${q.p.th}°.`, pic:cuPic(q), slips:cuSlips(q, R),
    why:() => f === "sector" ? `${q.p.th}° out of 360° is ${R.M.ways[0].parts[0].fr.join("/")} of a circle. ${cuWork(R)}` : f === "semi" ? `The radius is ${vsN(q.p.d)} ÷ 2 = ${vsN(q.p.d / 2)} ${R.u}. ${cuWork(R)}` : cuWork(R) }));
}
function cCurve(level, f0){
  const f = f0 || pick(level === "sweet" ? ["window", "slice"] : level === "mild" ? ["window", "stadium", "slice"] : level === "medium" ? ["stadium", "cone", "slice", "window"] : ["flower", "three", "cone", "stadium"]);
  const q = cuC(2, level, f, { ok:x => f !== "window" || (level === "sweet" ? !x.p.tot : true) }); if(!q) return null;
  const R = CU.derive(q);
  return AREA(cuModel(q, R, { cat:"ca-curve", level, e:R.tot, unit:U2q(R), q:`Find the area of ${CU.CIR[f].nm.replace(/^an? /, "this shape: a ").replace(/^three/, "this shape: three")}.`, pic:cuPic(q), slips:cuSlips(q, R), why:() => cuWork(R) }));
}
/* ---------- shaded areas ---------- */
const TAKELV = { sweet:["csq", "ring"], mild:["ring", "csq", "corners", "tris"], medium:["corners", "ring", "bites", "tris", "sqc"], spicy:["leaf", "sqc", "bites", "corners"] };
function cTake(level, f0){
  const f = f0 || pick(TAKELV[level]), q = cuC(3, level, f); if(!q) return null;
  const R = CU.derive(q), ask = f === "leaf" ? "Both curves of the leaf are quarter circles with their centres at two corners of the square. Find the area of the leaf." : f === "path" ? `A path, the same width everywhere, goes all the way round a rectangle. Find the area of the path.` : `${CU.TAKE[f].say} Find the shaded area.`;
  const sl = f === "leaf" ? [{ e:EXq(0, q.p.s * q.p.s / 4), msg:"That is one of the quarter circles." }, { e:EXq(q.p.s * q.p.s, -q.p.s * q.p.s / 4), msg:"That is one of the parts beside the leaf." }, { e:EXq(0, q.p.s * q.p.s / 2), msg:"The two quarter circles cover the leaf twice. Take the square away." }] : cuSlips(q, R);
  return AREA(cuModel(q, R, { cat:f === "path" ? "ca-path" : "ca-take", level, e:R.tot, unit:U2q(R), start:"shape", q:ask, pic:cuPic(q), slips:sl,
    why:() => f === "leaf" ? `Two quarter circles cover the square and one more leaf: 2 × ${exT(EXq(0, q.p.s * q.p.s / 4))} − ${vsN(q.p.s * q.p.s)} = ${exT(R.tot)} ${U2q(R)}.` : cuWork(R) }));
}
const cPath = level => cTake(level, "path");
/* the bump that fills the bite: no π at all */
function cWave(level){
  const q = cuC(3, level, "wave"); if(!q) return null; const R = CU.derive(q), p = q.p, hs = p.r * p.r / 2;
  return ONE(cuModel(q, R, { cat:"ca-take", stop:"shape", start:"shape", unit:U2q(R), pre:"Area =", ans:R.tot.a, dp:null, pic:cuPic(q), view:"Move a piece",
    q:"The bite and the bump are the same size: both are semicircles. Find the area of this shape. (Look before you calculate.)",
    slips:[{ e:EXq(R.tot.a, hs), msg:"That adds the bump but forgets the bite." }, { e:EXq(R.tot.a, -hs), msg:"That takes the bite away but forgets the bump." }],
    why:() => `The bump fits the bite exactly, so the area is a rectangle: ${vsN(p.W)} × ${vsN(p.H)} = ${vsN(R.tot.a)} ${U2q(R)}. No π needed.` }));
}
/* ---------- plans and costs ---------- */
const cuText = q => { const m = CU.money, n = vsN; return {
  turf:() => `Here is the plan of a backyard, in metres. Turf costs ${m(q.rate)} for each square metre. How much does it cost to turf the whole backyard?`,
  tiles:() => `Here is the plan of a kitchen floor, in metres. One box of tiles covers ${n(q.cover)} m². How many boxes are needed?`,
  paint:() => `A wall is ${n(q.W)} m long and ${n(q.H)} m high. It has a door ${n(q.door[0])} m by ${n(q.door[1])} m and a window ${n(q.win[0])} m by ${n(q.win[1])} m. It needs two coats of paint. One litre covers ${n(q.cover)} m² and costs ${m(q.price)}, and it is sold in whole litres. How much does the paint cost?`,
  pool:() => `A pool is ${n(q.p.l)} m long and ${n(q.p.b)} m wide. A paved path ${n(q.p.w)} m wide goes all the way round it. Paving costs ${m(q.rate)} for each square metre. How much does the path cost?`,
  glass:() => `A window is a rectangle ${q.w} cm wide and ${q.h} cm high, with a semicircle on top. Glass costs ${m(q.rate)} for each square metre. How much does the glass cost, to the nearest cent?`,
  stage:() => `A stage is a rectangle ${n(q.p.w)} m long and ${n(q.p.h)} m deep, with a semicircle on one of its ${n(q.p.w)} m sides. A tin of varnish covers ${n(q.cover)} m². How many tins are needed?`,
  lawn:() => `A lawn is a rectangle ${n(q.p.l)} m long and ${n(q.p.d)} m wide, with a semicircle on each of its ${n(q.p.d)} m ends. A packet of lawn seed covers ${n(q.cover)} m² and costs ${m(q.price)}. How much does the seed cost?` }[q.c](); };
const CTXLV = { sweet:["turf"], mild:["turf", "tiles", "pool"], medium:["pool", "glass", "tiles", "stage"], spicy:["paint", "lawn", "glass", "stage"] };
function cCtx(level, c0){
  let q = null;
  for(let t = 0; t < 600; t++){ const x = CU.makeQ(4, { num:"whole", s4:"mix" }); if(!(c0 ? [c0] : CTXLV[level]).includes(x.c)) continue; if(level === "sweet" && x.f !== "L") continue; if(CU.okQ(x).ok){ q = x; break; } }
  if(!q) return null;
  const R = CU.derive(q), plan = q.c === "turf" || q.c === "tiles", box = q.c === "tiles" || q.c === "stage", cost = !box, n = vsN, m = CU.money, pk = { tiles:["box", "boxes"], stage:["tin", "tins"], paint:["litre", "litres"], lawn:["packet", "packets"] }[q.c];
  const at = exT(R.tot), need = q.coats ? R.need : R.val;
  const why = () => cuWork(R) + (q.coats ? ` Two coats: 2 × ${at} = ${n(R.need)} m².` : "") + (q.cover ? ` ${hasPi(R.tot) ? "(" + at + ")" : n(need)} ÷ ${n(q.cover)} ${isWhole(R.packs * 100) ? "=" : "≈"} ${n(R.packs)}, so ${R.buy} ${pk[1]}.` : "") + (cost ? ` Cost: ${q.cover ? `${R.buy} × ${m(q.price)}` : `${hasPi(R.tot) ? "(" + at + ")" : at} × ${m(q.rate)}`} ${q.cover || isWhole(R.val * q.rate * 100) ? "=" : "≈"} ${m(R.cost)}.` : "");
  const sl = q.cover ? (cost ? [{ x:Math.floor(R.packs) * q.price, msg:`${Math.floor(R.packs)} ${pk[1]} isn’t enough: round up.` }, { x:R.packs * q.price, msg:`They are sold whole, so round the number of ${pk[1]} up first.` }, { x:R.buy, msg:"That is how many to buy. What do they cost?" }, q.coats ? { x:Math.ceil(R.val / q.cover - 1e-9) * q.price, msg:"It needs two coats." } : { x:-1 }]
      : [{ x:Math.floor(R.packs), msg:`${Math.floor(R.packs)} ${pk[1]} isn’t enough: some of it would be left bare. Round up.` }, { x:R.packs, msg:`You can only buy whole ${pk[1]}: round up.` }, { x:R.val, msg:"That is the area. How many does it take to cover it?" }])
    : [{ x:R.val, msg:"That is the area. Now find what it costs." }].concat(q.c === "glass" ? [{ x:R.val * q.rate * 100, msg:"Change to metres first: 1 m = 100 cm." }, { x:R.val * q.rate * 10000, msg:"Change to metres first: the price is for a square metre." }] : [], cuSlips(q.c === "pool" ? { tab:3, f:"path", p:q.p } : q.f ? { tab:1, f:q.f, p:q.p } : q, Object.assign({}, R)).map(s => ({ x:exV(s.e) * q.rate, msg:s.msg })));
  return ONE(cuModel(q, R, { cat:"ca-ctx", stop:"<ans", start:"shape", ans:cost ? R.cost : R.buy, dp:cost ? 2 : null, int:!cost, money:cost, pre:cost ? "Cost =" : pk[1] === "tins" ? "Tins =" : "Boxes =", unit:"", post:"", q:cuText(q), pic:plan ? cuPic(q) : "", slips:sl, why, set:{ ans:"both", dp:2 } }));
}
const isWhole = v => Math.abs(v - Math.round(v)) < 1e-7;
/* ---------- spot the mistake ---------- */
function cMis(level){
  const who = pick(NAMESP), k = pick(level === "mild" ? ["corner", "tri", "path", "diam"] : level === "medium" ? ["diam", "path", "ring", "pack"] : ["ring", "sector", "pack", "path"]), n = vsN;
  if(k === "corner"){ const q = cuS(level, ["L"], { dec:false, ok:x => !x.p.g }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p, bad = p.w * p.H + p.W * p.h;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Area = ${n(p.w)} × ${n(p.H)} + ${n(p.W)} × ${n(p.h)} = ${n(bad)} ${U2q(R)}. What went wrong?`, pic:cuPic(q), two:true,
      opts:["The corner where the rectangles overlap is counted twice", "Nothing: that is right", "They should be multiplied, not added", "A missing length should be added on"], why:() => `One of the rectangles stops where the other starts. ${cuWork(R)}` }); }
  if(k === "tri"){ const q = cuS(level, ["house"], { dec:false }); if(!q) return null; q.wd = 0; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Area = ${n(p.W)} × ${n(p.h)} + ½ × ${n(p.W)} × ${n(p.H)}. What went wrong?`, pic:cuPic(q), two:true,
      opts:[`The triangle’s height is ${n(p.H - p.h)}, not ${n(p.H)}`, "Nothing: that is right", "The triangle shouldn’t be halved", `The rectangle’s height is ${n(p.H)}`], why:() => `${n(p.H)} is the height of the whole shape, so the triangle is ${n(p.H)} − ${n(p.h)} = ${n(p.H - p.h)} high. ${cuWork(R)}` }); }
  if(k === "path"){ const q = cuC(3, level, "path", { ok:x => !x.p.outer }); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`A path ${n(p.w)} ${R.u} wide goes all the way round a rectangle ${n(p.l)} ${R.u} by ${n(p.b)} ${R.u}. ${who} says the outside rectangle is ${n(p.l + p.w)} ${R.u} by ${n(p.b + p.w)} ${R.u}. What went wrong?`, pic:cuPic(q), two:true,
      opts:[`The path is on both sides, so it is ${n(p.l + 2 * p.w)} by ${n(p.b + 2 * p.w)}`, "Nothing: that is right", `The path’s width should be multiplied, so it is ${n(p.l * p.w)} by ${n(p.b * p.w)}`, "The outside rectangle is the same size as the inside one"], why:() => cuWork(R) }); }
  if(k === "diam"){ const f = pick(["semi", "window"]), q = cuC(2, level, f, { ok:x => !x.p.tot }); if(!q) return null; const R = CU.derive(q), d = R.M.diam;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`For the semicircle, ${who} writes: ½ × π × ${n(d)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:[`${n(d)} is the diameter: the radius is ${n(d / 2)}`, "Nothing: that is right", "A semicircle doesn’t need the ½", `It should be ½ × 2 × π × ${n(d)}`], why:() => cuWork(R) }); }
  if(k === "ring"){ const q = cuC(3, level, "ring"); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`${who} writes: Shaded area = π × (${n(p.R)} − ${n(p.r)})² = π × ${n(p.R - p.r)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:[`Find each circle’s area first: π × ${n(p.R)}² − π × ${n(p.r)}²`, "Nothing: that is right", "The radii should be added", "Rings don’t use π"], why:() => cuWork(R) }); }
  if(k === "sector"){ const q = cuC(2, level, "sector", { ok:x => x.p.th < 180 }); if(!q) return null; const R = CU.derive(q), p = q.p;
    return MC({ cat:"ca-mis", key:"m:" + k, q:`A sector has a radius of ${n(p.r)} ${R.u} and an angle of ${p.th}°. ${who} writes: ${p.th}/180 × π × ${n(p.r)}². What went wrong?`, pic:cuPic(q), two:true,
      opts:["A whole circle is 360°, so divide by 360", "Nothing: that is right", "The angle should be squared", `It should be ${p.th}/360 × 2 × π × ${n(p.r)}`], why:() => cuWork(R) }); }
  const cover = pick([4, 5, 6, 8]), full = rnd(3, 8), area = cover * full + pick([1, 1.5, 2]), pr = pick([28, 34, 45]);
  return MC({ cat:"ca-mis", key:"m:" + k, q:`A floor is ${n(area)} m². One tin of paint covers ${cover} m². ${who} works out ${n(area)} ÷ ${cover} = ${n(rd(area / cover, 2))} and buys ${full} tins. What went wrong?`, two:true,
    opts:[`${full} tins only cover ${cover * full} m²: buy ${full + 1}`, "Nothing: that is right", `Multiply instead: ${n(area)} × ${cover}`, `Buy ${n(rd(area / cover, 2))} tins`], why:() => `${full} × ${cover} = ${cover * full} m², which leaves ${n(area - cover * full)} m² bare. Round up: ${full + 1} tins.` });
}
/* ---------- back from an area to a length ---------- */
function cBack(level){
  const k = pick(level === "medium" ? ["semi", "house", "ring"] : ["ring", "window", "sector", "path1", "semi"]), n = vsN, u = pick(["cm", "m"]), U = u + "²";
  if(k === "semi"){ const r = rnd(2, 9); return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Diameter =", ans:2 * r, dp:null, q:`A semicircle has an area of exactly ${exT(EXq(0, r * r / 2))} ${U}. How long is its diameter?`,
    slips:[{ x:r, msg:"That is the radius. The diameter is twice as long." }, { x:r * r, msg:"That is the radius squared: take the square root, then double." }, { x:r * r / 2, msg:"Double it for the whole circle first." }], why:() => `The whole circle is 2 × ${exT(EXq(0, r * r / 2))} = ${exT(EXq(0, r * r))}, so r² = ${r * r} and r = ${r} ${u}. The diameter is ${2 * r} ${u}.` }); }
  if(k === "ring"){ for(;;){ const R0 = rnd(5, 13), r = rnd(2, R0 - 2); const e = EXq(0, R0 * R0 - r * r), pic = cuPicX({ tab:3, f:"ring", p:{ R:R0, r }, u }, r);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Inside radius =", ans:r, dp:null, q:`The area of a ring is exactly ${exT(e)} ${U}. Its outside radius is ${R0} ${u}. How long is the inside radius?`, pic,
      slips:[{ x:r * r, msg:"That is the inside radius squared: take the square root." }, { x:R0 * R0 - r * r, msg:"That is the number in front of π in the ring’s area." }, { x:Math.sqrt(R0 * R0 - r * r), msg:"Take the ring away from the big circle first: what is left is the hole." }], why:() => `The big circle is π × ${R0}² = ${exT(EXq(0, R0 * R0))}. The hole is ${exT(EXq(0, R0 * R0))} − ${exT(e)} = ${exT(EXq(0, r * r))}, so r² = ${r * r} and r = ${r} ${u}.` }); } }
  if(k === "house"){ const w = pick([6, 8, 10, 12]), h = rnd(3, 7), t = rnd(2, 6), A = w * h + w * t / 2;
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Triangle’s height =", ans:t, dp:null, q:`A shape is a rectangle ${w} ${u} wide and ${h} ${u} high, with a triangle on top that is as wide as the rectangle. Its total area is ${n(A)} ${U}. How high is the triangle?`,
      slips:[{ x:w * t / 2, msg:"That is the triangle’s area. Now find its height." }, { x:t / 2, msg:"A triangle is HALF of base × height, so double before you divide." }, { x:h + t, msg:"That is the height of the whole shape." }], why:() => `The rectangle is ${w} × ${h} = ${w * h}, so the triangle is ${n(A)} − ${w * h} = ${n(w * t / 2)} ${U}. ½ × ${w} × height = ${n(w * t / 2)}, so the height is ${n(w * t / 2)} ÷ ${w / 2} = ${t} ${u}.` }); }
  if(k === "window"){ const w = pick([4, 6, 8, 10]), h = rnd(Math.ceil(w / 2) + 1, w + 4), r = w / 2, e = EXq(w * h, r * r / 2);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:u, pre:"Rectangle’s height =", ans:h, dp:null, q:`A window is a rectangle ${w} ${u} wide with a semicircle on top. Its area is exactly ${exT(e)} ${U}. How high is the rectangle?`,
      slips:[{ x:w * h, msg:"That is the rectangle’s area. Now find its height." }, { x:h + r, msg:"That is the height of the whole window." }], why:() => `The semicircle is ½ × π × ${r}² = ${exT(EXq(0, r * r / 2))}, so the rectangle is ${n(w * h)} ${U}. ${n(w * h)} ÷ ${w} = ${h} ${u}.` }); }
  if(k === "sector"){ let r, th; do { r = rnd(3, 12); th = pick([30, 40, 45, 60, 72, 90, 120, 135, 150]); } while(!isWhole(r * r * th / 360 * 2)); const e = EXq(0, r * r * th / 360);
    return ONE({ cat:"ca-back", key:"b:" + k, unit:"°", pre:"Angle =", ans:th, dp:null, q:`A sector of a circle has a radius of ${r} ${u} and an area of exactly ${exT(e)} ${U}. What is its angle?`,
      slips:[{ x:th / 2, msg:"A whole circle is 360°, not 180°." }, { x:360 - th, msg:"That is the rest of the circle." }], why:() => `The whole circle is π × ${r}² = ${exT(EXq(0, r * r))}. The sector is ${n(r * r * th / 360)}/${r * r} of it, and ${n(r * r * th / 360)}/${r * r} × 360° = ${th}°.` }); }
  const l = rnd(6, 12), b = rnd(3, l - 1), w = pick([1, 1.5, 2, 3]), tot = (l + 2 * w) * (b + 2 * w);
  return ONE({ cat:"ca-back", key:"b:" + k, unit:"m", pre:"Path =", ans:w, dp:null, q:`A garden ${l} m by ${b} m has a path of the same width all the way round it. The garden and the path together are ${n(l + 2 * w)} m long. How wide is the path?`,
    slips:[{ x:2 * w, msg:"The path is at both ends: share that between two sides." }, { x:l + 2 * w, msg:"That is the whole length." }], why:() => `${n(l + 2 * w)} − ${l} = ${n(2 * w)} m is for both ends, so the path is ${n(2 * w)} ÷ 2 = ${n(w)} m wide.` });
}
/* a ring whose small radius isn't known */
function cuPicX(q, r){ return ePic("ciu", q, null, "shape", { H:260, aria:"A ring: the inside radius is marked with a question mark", sub:h => h.replace(new RegExp(`>${r} (cm|m)<`), ">?<") }); }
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
