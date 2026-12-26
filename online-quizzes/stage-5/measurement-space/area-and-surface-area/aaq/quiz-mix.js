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
ENG.oio = (function(HOOK){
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
      get widthLab(){ return widthLab; }
  };
})(HOOK);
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
