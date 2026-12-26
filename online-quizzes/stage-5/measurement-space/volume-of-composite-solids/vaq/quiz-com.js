/* =====================================================================
   VOLUME A — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/volume-a-quiz/parts/*.js + the teaching tools' engines,
   each wrapped in a factory of its own by tools/volume-a-quiz/build.py:
   Layer by Layer (every page), and Unroll It and Open It Out (Mixed
   only, for its surface area questions). Fix an engine in its tool, then
   re-run build.py.

   Three pages, one engine (window.VAQ.scope): Prisms, Cylinders and
   Sectors · Composite Solids and Capacity · Mixed (both, with "cover or
   fill?" and some surface area). Each runs Sweet to Spicy, ten questions,
   Stage 5 Core, MA5-VOL-C-01 (Volume A).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, every number the model works out
   reads "?" (so it shows how, not how much) and it stops before the
   answer; after checking it all unlocks, and a wrong first answer plays
   it to the end. Sweet and Mild: beside the question. Medium: on request
   (recorded). Spicy: no model until the question is checked.

   Some answers are made ON THE BOARD, at every level: click the face that
   is uniform (Check slices the solid that way, so a wrong choice shows
   itself), and cut the uniform face along the lines you choose (then
   find the volume).

   Answers: a number (whole, or to 1 or 2 decimal places, or to the
   nearest litre), an exact volume in terms of π (36π, 48 + 33π, 8π/3,
   with a π key beside the box: Medium and Spicy, mixed with decimals), a
   choice, three jobs sorted into cover and fill, or work on the board. The questions ask students to APPLY the
   formulas, and at Spicy to work backwards from a volume; the teaching
   tool shows why V = Ah works. The calculator is always there. Only the
   FIRST check scores; an empty or unreadable check, or a nudge (not
   rounded yet, a decimal where the exact answer was asked, 3.14 used for
   π), is free; Next on an unanswered question counts as wrong. Nothing
   typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"volume-a-mixed-student-quiz", title:"Volume: Mixed", short:"Mixed", mastery:"volume-a-mixed" }, window.VAQ || {});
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
  if(id === "r" && it.mq && (it.eng === "uri" || it.eng === "lbl") && it.mq.giv !== "d") return s;
  return "?";
}
/* how a question changes the tool's picture (it.scn, or a card picture's own): shade: the uniform face in orange, with its area if
   it is given; skip: labels left off, by the start of their keys; say: a label's words changed, like a length to find */
let SCN = null;
function sceneFor(sp, v, E0){
  const o = SCN; if(!o || !E0) return sp;
  const S = E0.S, R = S.R, G = E0.G; let out = sp;
  if(o.skip) out = out.filter(s => !(s.k && o.skip.some(k => k === s.k || (k.endsWith("*") && s.k.startsWith(k.slice(0, -1))))));
  if(o.say) out.forEach(s => { if(o.say[s.k] != null && !(MQ && MQ.settled)){ s.h = o.say[s.k]; s.c = "#db2777"; } });
  if(o.shade && v.st === "home" && G.HF && R.P.length === 1 && !R.P[0].f.hole){
    const b = R.P[0], p = E0.onB(b, G.HF); out.push(E0.pgS("shade", b.f.out.map(z => p(z[0], z[1], b.L)), { fill:"#fdba74", c:"#c2410c", sw:2.6, z:1 }));
    if(o.shade !== true){ const Q2 = b.f.out.map(z => p(z[0], z[1], b.L)), r = E0.roomy({}, Q2), c = r.p, w1 = E0.txW(o.shade, 1, "mt"), fs = clamp(Math.min(r.r * 1.15, r.r * 2.3 / w1), G.u * .82, G.u * 1.25); if(w1 * fs < r.r * 2.5) out.push({ t:"tx", k:"shA", x:c[0], y:c[1] + fs * .34, h:o.shade, fs, cls:"mt", c:"#9a3412", o:1, z:3, halo:true, pri:6 }); }
  }
  return out;
}
const HOOK = {
  $:id => document.getElementById(id), hide:hideFor, scene:(sp, v, e) => sceneFor(sp, v, ENG[e]),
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
ENG.lbl = (function(HOOK){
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
     CUTTING A FLAT FACE (DOM-free), from Cut It Up
     ===================================================================== */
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

  const frac360 = th => { const g = gcd(th, 360); return [th / g, 360 / g]; };
  const len = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? r1(v + .5) : v; };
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
  const UNF = { "1/2":"½", "1/4":"¼", "3/4":"¾", "1/3":"⅓", "2/3":"⅔", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘" };
  const frT = (n, d) => UNF[n + "/" + d] || `${n}/${d}`;

  /* =====================================================================
     SLICE AND FILL CORE (DOM-free): any flat face pushed straight through space. The fourth engine of the Area, surface area and volume
     series; Tool 6 and the Volume quiz and worksheet builds copy it.
     A FACE is a list of corners, anticlockwise, with cv saying which side belongs to which curve (0: a straight side), and perhaps a hole.
     A PRISM is a face, a length L and a way of lying (fr): its face's own x, y, and the direction it is pushed in, z. Its volume is always
     the exact area of the face (a + bπ, from its formula, never from the drawing) times L. A solid is a list of prisms, furthest first.
     ===================================================================== */
  /* corners [x, y] and arcs { arc:[cx, cy, r, from, to] }, in order */
  function faceOf(L){
    const out = [], cv = []; let c = 0;
    const put = (p, k) => { const n = out.length; if(n && same(out[n - 1], p)){ cv[n - 1] = k; return; } out.push([p[0], p[1]]); cv.push(k); };
    L.forEach(z => { if(z.arc){ c++; const A = arcPts(...z.arc); A.forEach((p, i) => put(p, i < A.length - 1 ? c : 0)); } else put(z, 0); });
    if(out.length > 1 && same(out[0], out[out.length - 1])){ out.pop(); cv.pop(); }
    if(polyArea(out) < 0){ out.reverse(); const k = cv.slice(); for(let i = 0; i < k.length; i++) cv[i] = k[(2 * k.length - 2 - i) % k.length]; }
    return { out, cv };
  }
  const rectF = (x0, y0, x1, y1) => faceOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const boxF = (w, d) => rectF(-w / 2, -d / 2, w / 2, d / 2);
  const cirF = (r, x, y) => faceOf([{ arc:[x || 0, y || 0, r, 0, 360] }]);
  const secF = (r, a0, a1) => a1 - a0 > 359.9 ? cirF(r) : Math.abs(a1 - a0 - 180) < .01 ? faceOf([{ arc:[0, 0, r, a0, a1] }]) : faceOf([[0, 0], { arc:[0, 0, r, a0, a1] }]);
  const withHole = (f, h) => ({ out:f.out, cv:f.cv, hole:h });
  /* ways of lying (world: x right, y away from us, z up): where the face's x and y go, and which way it is pushed. The end at z = L is the one we see */
  const FRM = { up:[[1, 0, 0], [0, 1, 0], [0, 0, 1]], front:[[1, 0, 0], [0, 0, 1], [0, -1, 0]], side:[[0, 1, 0], [0, 0, 1], [1, 0, 0]], upS:[[0, 1, 0], [-1, 0, 0], [0, 0, 1]] };
  /* standing up a prism that lies down */
  const STAND = { front:"up", side:"upS", up:"up", upS:"upS" };
  /* centred, standing on the ground */
  function restAt(f, L, fr){ const b = bbox(f.out), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return fr === "front" ? [-cx, L / 2, -b.y0] : fr === "side" ? [-L / 2, -cx, -b.y0] : fr === "upS" ? [cy, -cx, 0] : [-cx, -cy, 0]; }
  const PRI = (id, f, L, fr, at, ci) => ({ id, f, L, fr:fr || "up", at:at || restAt(f, L, fr || "up"), ci:ci == null ? 1 : ci });
  const toW = (b, x, y, z) => { const D = FRM[b.fr]; return [0, 1, 2].map(i => b.at[i] + D[0][i] * x + D[1][i] * y + D[2][i] * z); };
  const worldOf = P => { const out = []; P.forEach(b => b.f.out.forEach(p => { out.push(toW(b, p[0], p[1], 0), toW(b, p[0], p[1], b.L)); })); return out; };
  /* the part of a face at or below the level y (its top becomes a new straight side, marked −1: the surface of the water) */
  function clipFace(f, y){
    const P = f.out, n = P.length, out = [], cv = [];
    if(P.every(p => p[1] <= y + 1e-9)){ const m = Math.max(...P.map(p => p[1])); return { out:P, cv:f.cv.map((c, i) => c === 0 && Math.abs(P[i][1] - m) < 1e-9 && Math.abs(P[(i + 1) % n][1] - m) < 1e-9 ? -1 : c) }; }
    P.forEach((a, i) => { const b = P[(i + 1) % n], A = a[1] <= y + 1e-9, B = b[1] <= y + 1e-9, x = () => { const t = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, y]; };
      if(A){ out.push(a); if(B) cv.push(f.cv[i]); else { cv.push(f.cv[i]); out.push(x()); cv.push(-1); } } else if(B){ out.push(x()); cv.push(f.cv[i]); } });
    return { out, cv };
  }
  /* where the line x = c (ax 0) or y = c (ax 1) is inside a face: [[from, to], …] */
  function spans(P, ax, c){
    const X = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if((a[ax] <= c) !== (b[ax] <= c)) X.push(a[1 - ax] + (b[1 - ax] - a[1 - ax]) * (c - a[ax]) / (b[ax] - a[ax])); });
    X.sort((a, b) => a - b); const out = []; for(let i = 0; i + 1 < X.length; i += 2) if(X[i + 1] - X[i] > 1e-9) out.push([X[i], X[i + 1]]);
    return out;
  }
  /* things in the face's plane, furthest first when we look along d: each has pts, two for a side or more for a piece. None of them cross */
  function farFirst(L, d){
    const e = norm(d), s = [-e[1], e[0]], n = L.length, R = L.map(x => { const t = x.pts.map(p => dot2(p, s)); return { lo:Math.min(...t), hi:Math.max(...t) }; });
    const depth = (x, c, top) => { let m = top ? -1e9 : 1e9; const P = x.pts, k = P.length; for(let i = 0; i < (k === 2 ? 1 : k); i++){ const a = P[i], b = P[(i + 1) % k], u = dot2(a, s), v = dot2(b, s); if(Math.abs(u - v) < 1e-9){ if(Math.abs(u - c) < 1e-6) [a, b].forEach(q => { m = top ? Math.max(m, dot2(q, e)) : Math.min(m, dot2(q, e)); }); continue; } if(c < Math.min(u, v) - 1e-9 || c > Math.max(u, v) + 1e-9) continue; const z = dot2(a, e) + (dot2(b, e) - dot2(a, e)) * (c - u) / (v - u); m = top ? Math.max(m, z) : Math.min(m, z); } return m; };
    const after = L.map(() => new Set());
    for(let i = 0; i < n; i++) for(let j = i + 1; j < n; j++){
      const lo = Math.max(R[i].lo, R[j].lo), hi = Math.min(R[i].hi, R[j].hi); if(hi - lo < 1e-6) continue;
      const c = (lo + hi) / 2, a = (depth(L[i], c, true) + depth(L[i], c)) / 2, b = (depth(L[j], c, true) + depth(L[j], c)) / 2; if(Math.abs(a - b) < 1e-9) continue;
      if(a < b) after[j].add(i); else after[i].add(j);
    }
    const out = [], left = L.map((x, i) => i), done = new Set();
    while(left.length){ let k = left.findIndex(i => [...after[i]].every(a => done.has(a))); if(k < 0) k = 0; const i = left.splice(k, 1)[0]; done.add(i); out.push(i); }
    return out;
  }
  const convexF = f => { const P = f.out, n = P.length; return P.every((a, i) => { const b = P[(i + 1) % n], c = P[(i + 2) % n]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-6; }); };
  /* a prism cut into prisms by cuts across its face: the same L, the same way of lying */
  const cutPrism = (b, parts) => parts.map((p, i) => ({ id:"p" + i, f:p.f || P0F(p.pts), L:b.L, fr:b.fr, at:b.at, ci:PCI[i % PCI.length] }));
  const P0F = pts => ({ out:pts, cv:pts.map(() => 0) });
  const PCI = [1, 0, 2, 3, 4, 5];                                     /* the pieces' colours: blue first, because filling is blue */

  /* ---------------- the solids ---------------- */
  /* a base for a solid that stands up: its face, the exact area, how to work it out, and the lengths to mark: on the bottom rim ("b"), on the top one ("t"), or a radius */
  const BASE = {
    rect:{ nm:"rectangular prism", sh:"rectangle", mk:p => ({ f:rectF(0, 0, p.w, p.d), A:EX(p.w * p.d), aT:`${vs(p.w)} × ${vs(p.d)}`, labs:[{ p:[0, 0], q:[p.w, 0], v:p.w }, { p:[p.w, 0], q:[p.w, p.d], v:p.d }] }) },
    tri:{ nm:"triangular prism", sh:"triangle", mk:p => ({ f:faceOf([[0, 0], [p.w, 0], [p.w, p.d]]), A:EX(p.w * p.d / 2), aT:`½ × ${vs(p.w)} × ${vs(p.d)}`, labs:[{ p:[0, 0], q:[p.w, 0], v:p.w }, { p:[p.w, 0], q:[p.w, p.d], v:p.d }], ra:[p.w, 0] }) },
    trap:{ nm:"trapezoidal prism", sh:"trapezium", mk:p => ({ f:faceOf([[0, 0], [p.w, 0], [p.w, p.d], [p.w - p.a, p.d]]), A:EX((p.w + p.a) * p.d / 2), aT:`½ × (${vs(p.w)} + ${vs(p.a)}) × ${vs(p.d)}`, labs:[{ p:[0, 0], q:[p.w, 0], v:p.w }, { p:[p.w, 0], q:[p.w, p.d], v:p.d }, { p:[p.w - p.a, p.d], q:[p.w, p.d], v:p.a, top:true }], ra:[p.w, 0] }) },
    circ:{ nm:"cylinder", sh:"circle", mk:p => ({ f:cirF(p.r), A:EX(0, p.r * p.r), aT:`π × ${vs(p.r)}²`, labs:[], r:p.r }) }
  };
  const scaleF = (f, k) => ({ out:f.out.map(p => [p[0] * k, p[1] * k]), cv:f.cv.slice() });
  /* four different faces with the same area */
  function sameArea(A){
    const a = Math.sqrt(A / 1.6), b = Math.sqrt(A * 2 / 1.1), l = Math.sqrt(A / 5);
    return { rect:rectF(0, 0, 1.6 * a, a), tri:faceOf([[0, 0], [b, 0], [b / 2, b * 1.1]]), circ:cirF(Math.sqrt(A / PI)), L:faceOf([[0, 0], [3 * l, 0], [3 * l, l], [l, l], [l, 3 * l], [0, 3 * l]]) };
  }
  /* a sector starts here, so that the middle of it points away from us */
  const SA0 = th => 100 - th / 2;
  /* solids made of two pieces, or with a hole through them. low and up: the two that are joined; whole and hole: what is there first, and what is taken out */
  const SOL = {
    cb:{ nm:"cylinder on a box", low:"box", up:"cylinder", parts:s => [PRI("low", boxF(s.w, s.d), s.H, "up", [0, 0, 0], 1), PRI("up", cirF(s.r), s.h, "up", [0, 0, s.H], 0)], lowV:s => [EX(s.w * s.d * s.H), `${vs(s.w)} × ${vs(s.d)} × ${vs(s.H)}`], upV:s => [EX(0, s.r * s.r * s.h), `π × ${vs(s.r)}² × ${vs(s.h)}`] },
    cc:{ nm:"small cylinder on a big one", low:"big cylinder", up:"small cylinder", parts:s => [PRI("low", cirF(s.R), s.H, "up", [0, 0, 0], 1), PRI("up", cirF(s.r), s.h, "up", [0, 0, s.H], 0)], lowV:s => [EX(0, s.R * s.R * s.H), `π × ${vs(s.R)}² × ${vs(s.H)}`], upV:s => [EX(0, s.r * s.r * s.h), `π × ${vs(s.r)}² × ${vs(s.h)}`] },
    hb:{ nm:"half cylinder on a box", low:"box", up:"half cylinder", one:true, parts:s => [PRI("low", rectF(0, 0, s.w, s.H), s.d, "front", [-s.w / 2, s.d / 2, 0], 1), PRI("up", faceOf([{ arc:[s.w / 2, 0, s.w / 2, 0, 180] }]), s.d, "front", [-s.w / 2, s.d / 2, s.H], 0)], lowV:s => [EX(s.w * s.d * s.H), `${vs(s.w)} × ${vs(s.d)} × ${vs(s.H)}`], upV:s => [EX(0, s.w * s.w / 8 * s.d), `½ × π × ${vs(s.w / 2)}² × ${vs(s.d)}`] },
    tb:{ nm:"triangular prism on a box", low:"box", up:"triangular prism", one:true, parts:s => [PRI("low", rectF(0, 0, s.w, s.H), s.d, "front", [-s.w / 2, s.d / 2, 0], 1), PRI("up", faceOf([[0, 0], [s.w, 0], [s.w / 2, s.t]]), s.d, "front", [-s.w / 2, s.d / 2, s.H], 0)], lowV:s => [EX(s.w * s.d * s.H), `${vs(s.w)} × ${vs(s.d)} × ${vs(s.H)}`], upV:s => [EX(s.w * s.t / 2 * s.d), `½ × ${vs(s.w)} × ${vs(s.t)} × ${vs(s.d)}`] },
    pipe:{ nm:"pipe", hole:true, wh:"cylinder", parts:s => [PRI("all", withHole(cirF(s.R), cirF(s.r)), s.h, "up", [0, 0, 0], 1)], whole:s => PRI("all", cirF(s.R), s.h, "up", [0, 0, 0], 1), core:s => PRI("core", cirF(s.r), s.h, "up", [0, 0, 0], 2), wV:s => [EX(0, s.R * s.R * s.h), `π × ${vs(s.R)}² × ${vs(s.h)}`], hV:s => [EX(0, s.r * s.r * s.h), `π × ${vs(s.r)}² × ${vs(s.h)}`], A:s => [EX(0, s.R * s.R - s.r * s.r), `π × ${vs(s.R)}² ${MINUS} π × ${vs(s.r)}²`] },
    bh:{ nm:"box with a hole through it", hole:true, wh:"box", parts:s => [PRI("all", withHole(boxF(s.w, s.d), cirF(s.r)), s.h, "up", [0, 0, 0], 1)], whole:s => PRI("all", boxF(s.w, s.d), s.h, "up", [0, 0, 0], 1), core:s => PRI("core", cirF(s.r), s.h, "up", [0, 0, 0], 2), wV:s => [EX(s.w * s.d * s.h), `${vs(s.w)} × ${vs(s.d)} × ${vs(s.h)}`], hV:s => [EX(0, s.r * s.r * s.h), `π × ${vs(s.r)}² × ${vs(s.h)}`], A:s => [EX(s.w * s.d, -s.r * s.r), `${vs(s.w)} × ${vs(s.d)} ${MINUS} π × ${vs(s.r)}²`] }
  };
  /* the volume of a solid on the board (from its drawing: used only to check, and for the depth of the water) */
  const drawnV = P => P.reduce((t, b) => t + (polyArea(b.f.out) - (b.f.hole ? polyArea(b.f.hole.out) : 0)) * b.L, 0);

  /* ---------------- turning in space: view matrices and quaternions ---------------- */
  const AZ = -31 * D2R, EL = 24 * D2R;
  const CAM = { ca:Math.cos(AZ), sa:Math.sin(AZ), ce:Math.cos(EL), se:Math.sin(EL) };
  /* rows: right, up, towards us */
  const VW = [[CAM.ca, -CAM.sa, 0], [CAM.sa * CAM.se, CAM.ca * CAM.se, CAM.ce], [-CAM.sa * CAM.ce, -CAM.ca * CAM.ce, CAM.se]];
  const prj = p => [VW[0][0] * p[0] + VW[0][1] * p[1] + VW[0][2] * p[2], VW[1][0] * p[0] + VW[1][1] * p[1] + VW[1][2] * p[2]];
  /* straight to our right, and straight towards us, along the ground */
  const HX = [CAM.ca, -CAM.sa, 0], HZ = [-CAM.sa, -CAM.ca, 0];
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
  const Q0 = [1, 0, 0, 0], MF = {}, QF = {};                       /* each way of lying, as we see it */
  Object.keys(FRM).forEach(k => { MF[k] = mulV(FRM[k]); QF[k] = quat(MF[k]); });

  /* ---------------- the questions (all contexts made up) ---------------- */
  const decQ = set => set.num === "dec" || (set.num === "mix" && Math.random() < .35);
  const half = (lo, hi, dec) => { const v = rnd(lo, hi); return dec && v < hi && Math.random() < .7 ? v + .5 : v; };
  /* the radius or the diameter is given */
  const givOf = set => set.giv === "mix" ? pick(["r", "r", "d"]) : set.giv;
  const ANGS = [30, 40, 45, 60, 72, 120, 135, 150, 240, 270, 300];
  function mk4(k, dec){
    if(k === "cb"){ const r = half(2, 4, dec), w = Math.ceil(2 * r) + rnd(1, 5), d = Math.ceil(2 * r) + rnd(1, 4); return { k, w, d, H:rnd(2, 6), r, h:half(3, 8, dec) }; }
    if(k === "cc"){ const r = rnd(2, 5), R = r + rnd(1, 4); return { k, R, H:rnd(2, 6), r, h:half(2, 8, dec) }; }
    if(k === "hb"){ const w = 2 * half(2, 5, dec); return { k, w, d:rnd(Math.ceil(w * .9), Math.ceil(w * 1.9)), H:half(3, 8, dec) }; }
    if(k === "tb"){ const w = 2 * rnd(2, 5); return { k, w, d:rnd(w, w * 2), H:half(3, 7, dec), t:half(2, 6, dec) }; }
    if(k === "pipe"){ const R = rnd(3, 7), r = dec ? R - pick([.5, 1, 1.5]) : R - rnd(1, Math.min(3, R - 1)); return { k, R, r, h:rnd(4, 14) }; }
    const r = rnd(1, 4); return { k:"bh", w:2 * r + rnd(2, 6), d:2 * r + rnd(2, 5), h:half(3, 9, dec), r };
  }
  /* In context. cf: three things to do with the object, cover ("c") or fill ("f"); the first is the one we are asked about.
     mod(q): what is on the board (sizes may be stretched so that they can be seen, but the numbers are the real ones):
     P the solid, wat the water (its face or its height, full and at the level asked), flat the uniform face with its lengths, A and aT its area, L the length */
  const lab = (p, q, v, o) => Object.assign({ p, q, v }, o || {});
  const CTX = {
    pool:{ mk:() => { const l = pick([8, 9, 10, 12]), a = pick([1, 1.1, 1.2]); return { l, w:pick([4, 4.5, 5]), a, D:rx(a + pick([.6, .7, .8, .9])), g:pick([.1, .2]), u:"m" }; }, vol:"water", cap:true,
      cf:[["Water for the pool", "f"], ["Tiles for the floor and the walls", "c"], ["A sheet to go over the top", "c"]],
      ask:q => `A swimming pool is ${vs(q.l)} m long and ${vs(q.w)} m wide. The floor slopes evenly from ${vs(q.a)} m deep at the shallow end to ${vs(q.D)} m deep at the deep end. The water is ${vs(q.g)} m below the top. How many litres of water are in it?`,
      sol:"It is a prism lying on its side. The uniform face is the long side of the pool: a trapezium.", shape:"trapezium",
      mod:q => { const k = Math.max(1, .29 * q.l / q.D), f = faceOf([[0, (q.D - q.a) * k], [q.l, 0], [q.l, q.D * k], [0, q.D * k]]), b = PRI("v", f, q.w, "front"), x = rx(q.a - q.g), y = rx(q.D - q.g), F = clipFace(f, y * k); F.cv = F.cv.map(c => Math.max(0, c));
        return { P:[b], glass:true, k, max:q.D, lvT:y, st:rx((q.D - q.a)), A:EX(rx((x + y) * q.l / 2)), aT:`½ × (${vs(x)} + ${vs(y)}) × ${vs(q.l)}`, L:q.w, Ln:"width", flat:{ parts:[{ f:F, ci:1 }], labs:[lab([0, y * k], [q.l, y * k], q.l), lab([0, (q.D - q.a) * k], [0, y * k], x, { c:"u" }), lab([q.l, 0], [q.l, y * k], y, { c:"u" })] },
          level:[`At the shallow end the water is ${vs(q.a)} ${MINUS} ${vs(q.g)} = ${vs(x)} m deep, and at the deep end it is ${vs(q.D)} ${MINUS} ${vs(q.g)} = ${vs(y)} m deep.`, [`${vs(q.a)} ${MINUS} ${vs(q.g)} = <b class="cUnk">${vs(x)}</b>`, `${vs(q.D)} ${MINUS} ${vs(q.g)} = <b class="cUnk">${vs(y)}</b>`]],
          labs:P => [["l", P(0, q.D * k, 0), P(q.l, q.D * k, 0), [0, -1], q.l], ["w", P(q.l, 0, q.w), P(q.l, 0, 0), [.6, .8], q.w], ["a", P(0, (q.D - q.a) * k, q.w), P(0, q.D * k, q.w), [-1, 0], q.a], ["D", P(q.l, 0, 0), P(q.l, q.D * k, 0), [1, 0], q.D]] }; },
      /* the volume of water when the deep end is d deep */
      at:(q, d) => { const s = q.D - q.a; return (d <= s ? .5 * d * q.l * d / s : .5 * s * q.l + (d - s) * q.l) * q.w; }, dn:"Depth at the deep end", half:"less", hw:"The bottom of the pool is a thin wedge, so the first half of the depth holds much less than the second half.",
      fin:(a, b) => `The pool holds ${b}, which is ${a}.` },
    tank:{ mk:() => ({ r:pick([1, 1.2, 1.5]), h:pick([1.8, 2, 2.2, 2.5]), u:"m" }), vol:"water", cap:true, giv:true,
      cf:[["Rainwater in the tank", "f"], ["Paint for the outside", "c"], ["Concrete for the slab it stands on", "f"]],
      ask:(q, D) => `A rainwater tank is a cylinder ${vs(q.h)} m high, with ${D}. How many litres does it hold when it is full?`,
      sol:"It is a cylinder standing up. The uniform face is the circle it stands on.", shape:"circle",
      mod:q => { const f = cirF(q.r), b = PRI("v", f, q.h, "up"); return { P:[b], glass:true, k:1, max:q.h, lvT:q.h, A:EX(0, rx(q.r * q.r)), aT:`π × ${vs(q.r)}²`, L:q.h, Ln:"height", flat:{ parts:[{ f, ci:1 }], labs:[], r:q.r }, r:q.r, top:q.h, labs:P => [["h", P(HX[0] * q.r, HX[1] * q.r, 0), P(HX[0] * q.r, HX[1] * q.r, q.h), [1, 0], q.h]] }; },
      at:(q, d) => PI * q.r * q.r * d, dn:"Depth of the water", half:"same", hw:"Every layer of a cylinder is the same, so half the depth is exactly half the water.", fin:(a, b) => `The tank holds ${b}, which is ${a}.` },
    fish:{ mk:() => { const h = pick([40, 45, 50]); return { w:pick([60, 80, 90, 100]), d:pick([30, 35, 40]), h, g:5, u:"cm" }; }, vol:"water", cap:true,
      cf:[["Water for the fish", "f"], ["Glass to make the tank", "c"], ["Sand 3 cm deep on the bottom", "f"]],
      ask:q => `A fish tank is ${vs(q.w)} cm long, ${vs(q.d)} cm wide and ${vs(q.h)} cm high. It is filled to ${vs(q.g)} cm below the top. How many litres of water are in it?`,
      sol:"It is a rectangular prism, so any face is uniform. Use the base: then the depth of the water is the height.", shape:"rectangle",
      mod:q => { const f = rectF(0, 0, q.w, q.d), b = PRI("v", f, q.h, "up"), y = q.h - q.g; return { P:[b], glass:true, k:1, max:q.h, lvT:y, A:EX(q.w * q.d), aT:`${vs(q.w)} × ${vs(q.d)}`, L:y, Ln:"depth", flat:{ parts:[{ f, ci:1 }], labs:[lab([0, 0], [q.w, 0], q.w), lab([q.w, 0], [q.w, q.d], q.d)] },
          level:[`The water is ${vs(q.h)} ${MINUS} ${vs(q.g)} = ${vs(y)} cm deep.`, [`${vs(q.h)} ${MINUS} ${vs(q.g)} = <b class="cUnk">${vs(y)}</b>`]],
          labs:P => [["l", P(0, 0, 0), P(q.w, 0, 0), [-.25, 1], q.w], ["w", P(q.w, 0, 0), P(q.w, q.d, 0), [.6, .8], q.d], ["h", P(q.w, q.d, 0), P(q.w, q.d, q.h), [1, 0], q.h]] }; },
      at:(q, d) => q.w * q.d * d, dn:"Depth of the water", half:"same", hw:"Every layer of this tank is the same, so half the depth is exactly half the water.", fin:(a, b) => `There are ${b} of water in the tank.` },
    trough:{ mk:() => ({ r:pick([20, 25, 30]), h:pick([80, 100, 120]), u:"cm" }), vol:"water", cap:true, giv:true,
      cf:[["Water in the trough", "f"], ["Metal to make the trough", "c"], ["A lid for the trough", "c"]],
      ask:(q, D) => `A water trough is half of a cylinder, open at the top. It is ${vs(q.h)} cm long, and each end is a semicircle with ${D}. How many litres does it hold when it is full?`,
      sol:"It is a prism lying on its side. The uniform face is the end: a semicircle.", shape:"semicircle",
      mod:q => { const f = faceOf([{ arc:[0, 0, q.r, 180, 360] }]), b = PRI("v", f, q.h, "front"); return { P:[b], glass:true, k:1, max:q.r, lvT:q.r, off:-q.r, A:EX(0, q.r * q.r / 2), aT:`½ × π × ${vs(q.r)}²`, L:q.h, Ln:"length", flat:{ parts:[{ f, ci:1 }], labs:[], r:q.r, half:true }, r:q.r, rAt:"front", labs:P => [["h", "len", q.h]] }; },
      at:(q, d) => { const c = q.r - d, a = Math.acos(clamp(c / q.r, -1, 1)); return (q.r * q.r * a - c * Math.sqrt(Math.max(0, q.r * q.r - c * c))) * q.h; }, dn:"Depth of the water", half:"less", hw:"The trough is narrow at the bottom, so the bottom half of the depth holds less than the top half.", fin:(a, b) => `The trough holds ${b} of water.` },
    feed:{ mk:() => { const b = pick([20, 30, 40]); return { a:b + pick([20, 30, 40]), b, h:pick([20, 25, 30, 40]), d:pick([90, 100, 120, 150]), u:"cm" }; }, vol:"water", cap:true,
      cf:[["Water in the trough", "f"], ["Metal to make the trough", "c"], ["Paint for the outside", "c"]],
      ask:q => `A horse trough is ${vs(q.d)} cm long. Each end is a trapezium ${vs(q.a)} cm wide at the top, ${vs(q.b)} cm wide at the bottom and ${vs(q.h)} cm high. How many litres does it hold when it is full?`,
      sol:"It is a prism lying on its side. The uniform face is the end: a trapezium.", shape:"trapezium",
      mod:q => { const e = (q.a - q.b) / 2, f = faceOf([[e, 0], [e + q.b, 0], [q.a, q.h], [0, q.h]]), b = PRI("v", f, q.d, "front"); return { P:[b], glass:true, k:1, max:q.h, lvT:q.h, A:EX((q.a + q.b) * q.h / 2), aT:`½ × (${vs(q.a)} + ${vs(q.b)}) × ${vs(q.h)}`, L:q.d, Ln:"length", flat:{ parts:[{ f, ci:1 }], labs:[lab([0, q.h], [q.a, q.h], q.a), lab([e, 0], [e + q.b, 0], q.b), lab([q.a / 2, 0], [q.a / 2, q.h], q.h, { ins:true })] },
          labs:P => [["a", P(0, q.h, 0), P(q.a, q.h, 0), [0, -1], q.a], ["b", P(e, 0, q.d), P(e + q.b, 0, q.d), [-.2, 1], q.b], ["hh", P(q.a / 2, 0, q.d), P(q.a / 2, q.h, q.d), [1, 0], q.h, "in"], ["d", P(e + q.b, 0, q.d), P(e + q.b, 0, 0), [.6, .8], q.d]] }; },
      at:(q, d) => (q.b + (q.b + (q.a - q.b) * d / q.h)) / 2 * d * q.d, dn:"Depth of the water", half:"less", hw:"The trough is narrower at the bottom, so the bottom half of the depth holds less than the top half.", fin:(a, b) => `The trough holds ${b} of water.` },
    skip:{ mk:() => { const b = pick([1.4, 1.6, 1.8]); return { a:rx(b + pick([.8, 1, 1.2])), b, h:pick([1, 1.2]), d:pick([1.5, 1.6, 1.8]), u:"m" }; }, vol:"soil",
      cf:[["Soil the bin can carry", "f"], ["Paint for the outside", "c"], ["Steel sheet to make the bin", "c"]],
      ask:q => `A skip bin is ${vs(q.d)} m wide. Each side is a trapezium ${vs(q.a)} m long at the top, ${vs(q.b)} m long at the bottom and ${vs(q.h)} m high. How much soil does it hold when it is filled level with the top?`,
      sol:"It is a prism lying on its side. The uniform face is the trapezium.", shape:"trapezium",
      mod:q => { const e = (q.a - q.b) / 2, f = faceOf([[e, 0], [e + q.b, 0], [q.a, q.h], [0, q.h]]); return { P:[PRI("v", f, q.d, "front")], A:EX(rx((q.a + q.b) * q.h / 2)), aT:`½ × (${vs(q.a)} + ${vs(q.b)}) × ${vs(q.h)}`, L:q.d, Ln:"width", flat:{ parts:[{ f, ci:1 }], labs:[lab([0, q.h], [q.a, q.h], q.a), lab([e, 0], [e + q.b, 0], q.b), lab([q.a / 2, 0], [q.a / 2, q.h], q.h, { ins:true })] },
          labs:P => [["a", P(0, q.h, 0), P(q.a, q.h, 0), [0, -1], q.a], ["b", P(e, 0, q.d), P(e + q.b, 0, q.d), [-.2, 1], q.b], ["hh", P(q.a / 2, 0, q.d), P(q.a / 2, q.h, q.d), [1, 0], q.h, "in"], ["d", P(e + q.b, 0, q.d), P(e + q.b, 0, 0), [.6, .8], q.d]] }; },
      fin:a => `The bin holds ${a} of soil.` },
    steps:{ mk:() => { const w = pick([.4, .5, .6]), h = pick([.2, .25, .3]); return { w, h, d:pick([1.2, 1.5, 2]), rate:pick([260, 280, 300, 320]), u:"m" }; }, vol:"concrete",
      cf:[["Concrete to make the steps", "f"], ["Carpet to go on the steps", "c"], ["Boards around the wet concrete", "c"]],
      ask:q => `Two steps are made as one solid block of concrete, ${vs(q.d)} m wide. Each step is ${vs(q.h)} m high and ${vs(q.w)} m deep. Concrete costs ${money(q.rate)} for each cubic metre. How much does the concrete cost?`,
      sol:"It is a prism lying on its side. The uniform face is the L-shaped end.", shape:"L-shape",
      mod:q => { const { w, h } = q, f = faceOf([[0, 0], [2 * w, 0], [2 * w, h], [w, h], [w, 2 * h], [0, 2 * h]]); return { P:[PRI("v", f, q.d, "front")], A:EX(rx(3 * w * h)), aT:`${vs(w)} × ${vs(2 * h)} + ${vs(w)} × ${vs(h)}`, L:q.d, Ln:"width", flat:{ parts:[{ f:rectF(0, 0, w, 2 * h), ci:1, a:EX(2 * w * h) }, { f:rectF(w, 0, 2 * w, h), ci:0, a:EX(w * h) }], labs:[lab([0, 2 * h], [w, 2 * h], w), lab([0, 0], [0, 2 * h], 2 * h), lab([w, 0], [2 * w, 0], w), lab([2 * w, 0], [2 * w, h], h)] },
          labs:P => [["w2", P(w, 0, q.d), P(2 * w, 0, q.d), [-.2, 1], w], ["w1", P(0, 0, q.d), P(w, 0, q.d), [-.2, 1], w], ["H", P(0, 0, q.d), P(0, h, q.d), [-1, 0], h], ["H2", P(0, h, q.d), P(0, 2 * h, q.d), [-1, 0], h], ["d", P(2 * w, 0, q.d), P(2 * w, 0, 0), [.6, .8], q.d]] }; },
      fin:(a, b, c) => `The concrete costs ${c}.` },
    pipe:{ mk:() => { const R = pick([.3, .4, .5]); return { R, r:rx(R - .1), h:pick([1.5, 2, 2.4]), rate:pick([260, 280, 300, 320]), u:"m" }; }, vol:"concrete",
      cf:[["Concrete to make the pipe", "f"], ["Sealant on every surface", "c"], ["Water it holds when it is full", "f"]],
      ask:q => `A concrete pipe is ${vs(q.h)} m long. Its outside radius is ${vs(q.R)} m and its inside radius is ${vs(q.r)} m. Concrete costs ${money(q.rate)} for each cubic metre. How much does the concrete cost?`,
      sol:"It is a cylinder with a smaller cylinder taken out. The uniform face is the ring at the end.", shape:"ring",
      mod:q => { const f = withHole(cirF(q.R), cirF(q.r)); return { P:[PRI("v", f, q.h, "up")], A:EX(0, rx(q.R * q.R - q.r * q.r)), aT:`π × ${vs(q.R)}² ${MINUS} π × ${vs(q.r)}²`, L:q.h, Ln:"length", flat:{ parts:[{ f, ci:1 }], labs:[], ring:[q.R, q.r] }, ring:[q.R, q.r], top:q.h, labs:P => [["h", P(HX[0] * q.R, HX[1] * q.R, 0), P(HX[0] * q.R, HX[1] * q.R, q.h), [1, 0], q.h]] }; },
      fin:(a, b, c) => `The concrete costs ${c}.` },
    stand:{ mk:() => ({ s:{ k:"cb", w:pick([.8, 1]), d:pick([.6, .8]), H:pick([.2, .3]), r:pick([.2, .25, .3]), h:pick([.6, .8, .9]) }, rate:pick([260, 280, 300, 320]), u:"m" }), vol:"concrete", two:true,
      cf:[["Concrete to make the stand", "f"], ["Paint for the outside", "c"], ["Gold leaf for the top", "c"]],
      ask:q => `A concrete stand for a statue is a cylinder on top of a box. The box is ${vs(q.s.w)} m by ${vs(q.s.d)} m and ${vs(q.s.H)} m high. The cylinder is ${vs(q.s.h)} m high with a radius of ${vs(q.s.r)} m. Concrete costs ${money(q.rate)} for each cubic metre. How much does the concrete cost?`,
      sol:"It is a cylinder on a box. The whole solid has no uniform face, but each piece has one.", fin:(a, b, c) => `The concrete costs ${c}.` },
    shed:{ mk:() => { const w = pick([2.4, 3, 3.6]); return { w, h:pick([1.8, 2, 2.2]), t:pick([.5, .8, 1]), d:pick([3, 3.5, 4]), u:"m" }; }, vol:"air",
      cf:[["Air inside the shed", "f"], ["Steel for the walls and the roof", "c"], ["Paint for the floor", "c"]],
      ask:q => `A shed is ${vs(q.w)} m wide and ${vs(q.d)} m long. Its walls are ${vs(q.h)} m high, and the roof rises another ${vs(q.t)} m to the middle. A heater is chosen by the volume of air inside. What is that volume?`,
      sol:"It is a prism lying on its side. The uniform face is the front: a rectangle with a triangle on top.", shape:"rectangle with a triangle on top",
      mod:q => { const f = faceOf([[0, 0], [q.w, 0], [q.w, q.h], [q.w / 2, q.h + q.t], [0, q.h]]); return { P:[PRI("v", f, q.d, "front")], A:EX(rx(q.w * q.h + q.w * q.t / 2)), aT:`${vs(q.w)} × ${vs(q.h)} + ½ × ${vs(q.w)} × ${vs(q.t)}`, L:q.d, Ln:"length", flat:{ parts:[{ f:rectF(0, 0, q.w, q.h), ci:1, a:EX(q.w * q.h) }, { f:faceOf([[0, q.h], [q.w, q.h], [q.w / 2, q.h + q.t]]), ci:0, a:EX(q.w * q.t / 2) }], labs:[lab([0, 0], [q.w, 0], q.w), lab([0, 0], [0, q.h], q.h), lab([q.w / 2, q.h], [q.w / 2, q.h + q.t], q.t, { ins:true })] },
          labs:P => [["w", P(0, 0, q.d), P(q.w, 0, q.d), [-.2, 1], q.w], ["h", P(0, 0, q.d), P(0, q.h, q.d), [-1, 0], q.h], ["t", P(q.w / 2, q.h, q.d), P(q.w / 2, q.h + q.t, q.d), [1, 0], q.t, "in"], ["d", P(q.w, 0, q.d), P(q.w, 0, 0), [.6, .8], q.d]] }; },
      fin:a => `There is ${a} of air in the shed.` },
    cheese:{ mk:() => ({ r:pick([8, 9, 10, 12]), th:pick([40, 45, 60, 72]), h:pick([4, 5, 6]), u:"cm" }), vol:"cheese",
      cf:[["Cheese in the wedge", "f"], ["Paper to wrap the wedge", "c"], ["Wax for the curved side", "c"]],
      ask:q => `A wedge of cheese is ${vs(q.h)} cm high. It was cut from a round cheese with a radius of ${vs(q.r)} cm, and the angle at its point is ${q.th}°. How much cheese is in the wedge?`,
      sol:"It is a prism standing up. The uniform face is the top: a sector.", shape:"sector",
      mod:q => { const f = secF(q.r, SA0(q.th), SA0(q.th) + q.th), [n, d] = frac360(q.th); return { P:[PRI("v", f, q.h, "up")], A:EX(0, rx(q.r * q.r * q.th / 360)), aT:`${frT(n, d)} × π × ${vs(q.r)}²`, L:q.h, Ln:"height", flat:{ parts:[{ f, ci:1 }], labs:[lab([0, 0], arcPts(0, 0, q.r, SA0(q.th), 90, 1)[0], q.r)], ang:[SA0(q.th), q.th] }, ang:q.th, labs:P => [["r", P(0, 0, q.h), P(...arcPts(0, 0, q.r, SA0(q.th), 90, 1)[0], q.h), [.5, .9], q.r], ["h", P(...arcPts(0, 0, q.r, SA0(q.th), 90, 1)[0], 0), P(...arcPts(0, 0, q.r, SA0(q.th), 90, 1)[0], q.h), [1, 0], q.h]] }; },
      fin:a => `There is ${a} of cheese in the wedge.` }
  };
  const HOLD_C = ["pool", "tank", "fish", "trough", "feed"], MAKE_C = ["skip", "steps", "pipe", "stand", "shed", "cheese"];
  /* tab 2: the faces from Cut It Up, turned so that every overall length can be marked on the left or underneath */
  const F2 = { easy:["L", "T", "U", "house"], hard:["step", "corner", "arrow", "barn", "L"] };
  function mk2(f, dec){ const p = parS(f, dec); if(f === "L") p.g = 0; const B = buildS({ f, p, o:{} }), fr = Math.random() < .72 ? "front" : "side", x = f === "arrow" ? fr === "front" : f === "L" ? Math.random() < .35 : fr === "side" && ["T", "house", "barn"].includes(f); return { f, p, o:{ x, y:false }, L:rnd(Math.ceil(Math.max(B.W, B.H) * .6), Math.ceil(Math.max(B.W, B.H) * 1.25)), fr, wd:rnd(0, 1) }; }
  function makeQ(tab, set){
    const dec = decQ(set), u = pick(["cm", "cm", "m"]);
    if(tab === 1){
      const b = set.s1 === "mix" ? pick(["rect", "tri", "trap", "circ", "circ"]) : set.s1, h = half(3, 9, dec);
      if(b === "circ") return { tab:1, b, p:{ r:half(2, 5, dec) }, h, giv:givOf(set), u };
      const w = half(3, 7, dec), d = half(2, 5, dec); return { tab:1, b, p:b === "trap" ? { w:Math.max(4, Math.ceil(w)), d, a:rnd(1, Math.max(4, Math.ceil(w)) - 2) } : { w, d }, h, giv:"r", u };
    }
    if(tab === 2) return Object.assign({ tab:2, u }, mk2(pick(set.s2 === "mix" ? F2.easy.concat(F2.hard) : F2[set.s2]), dec));
    if(tab === 3){ const th = set.s3 === "half" ? 180 : set.s3 === "quarter" ? 90 : set.s3 === "sector" ? pick(ANGS) : pick([180, 90, pick(ANGS), pick(ANGS)]); return { tab:3, th, r:half(2, 9, dec), h:rnd(3, 12), giv:th === 180 ? givOf(set) : "r", u }; }
    if(tab === 4){ const k = set.s4 === "join" ? pick(["cb", "cc", "hb", "tb"]) : set.s4 === "hole" ? pick(["pipe", "bh"]) : pick(["cb", "cc", "hb", "tb", "pipe", "bh"]); return { tab:4, s:mk4(k, dec), giv:"r", u }; }
    const c = pick(set.s5 === "hold" ? HOLD_C : set.s5 === "make" ? MAKE_C : HOLD_C.concat(HOLD_C, MAKE_C)); return fin5(Object.assign({ tab:5, c }, CTX[c].mk()), set);
  }
  function fin5(q, set){ q.giv = CTX[q.c].giv && set ? givOf(set) : "r"; q.ord = shuffle([0, 1, 2]); return q; }
  const DEFQ = {
    1:() => ({ tab:1, b:"rect", p:{ w:4, d:3 }, h:5, giv:"r", u:"cm" }),
    2:() => ({ tab:2, f:"L", p:{ W:10, H:8, w:4, h:3, g:0 }, o:{}, L:9, fr:"front", wd:1, u:"cm" }),
    3:() => ({ tab:3, th:60, r:6, h:4, giv:"r", u:"cm" }),
    4:() => ({ tab:4, s:{ k:"cb", w:10, d:8, H:4, r:3, h:5 }, giv:"r", u:"cm" }),
    5:() => ({ tab:5, c:"pool", l:10, w:4, a:1, D:1.8, g:.2, u:"m", giv:"r", ord:[1, 0, 2] })
  };
  const qSig = q => JSON.stringify([q.tab, q.c, q.b, q.f, q.p, q.o, q.h, q.L, q.fr, q.th, q.r, q.s, q.giv, q.rate, q.l, q.w, q.a, q.D, q.g, q.d, q.R, q.t]);

  /* ---------------- everything worked out from a question ---------------- */
  const NUMW = { 1:"one", 2:"two", 3:"three", 4:"four", 5:"five", 6:"six" };
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function derive(q){
    const R = { q, u:q.u || "" };
    if(q.tab === 1){ const B = BASE[q.b], m = B.mk(q.p); Object.assign(R, m, { B, L:q.h, r:q.p.r }); R.P = [PRI("so", m.f, q.h, "up")]; R.V = exMul(R.A, q.h); }
    else if(q.tab === 2){ const B = buildS(q), w = q.way || { cuts:B.ways[(q.wd || 0) % B.ways.length] }; R.B = B; R.f = P0F(clean(B.pts)); R.W = wayOf(B, w); R.A = R.W.tot; R.L = q.L; R.P = [PRI("so", R.f, q.L, q.fr)]; R.V = exMul(R.A, q.L); R.labs = B.segs.map(s => { const p = s.p.slice(), z = s.q.slice(), i = s.ax === "x" ? 1 : 0; if(s.at0 != null) p[i] = z[i] = s.at0; return lab(p, z, rx(s.hi - s.lo), { dim:s.dim }); }); }
    else if(q.tab === 3){ R.r = q.r; R.L = q.h; R.fr = frac360(q.th); R.A = EX(0, q.r * q.r * q.th / 360); R.aT = `${frT(...R.fr)} × π × ${vs(q.r)}²`; R.f = secF(q.r, SA0(q.th), SA0(q.th) + q.th); R.P = [PRI("so", R.f, q.h, "up", [0, 0, 0])]; R.whole = EX(0, q.r * q.r * q.h); R.V = exMul(R.A, q.h); }
    else {
      const s = q.tab === 4 ? q.s : CTX[q.c].two ? q.s : null;
      if(s){ const D = SOL[s.k]; R.s = s; R.D = D; R.P = D.parts(s); R.r = s.k === "hb" ? s.w / 2 : s.r;
        if(D.hole){ [R.wV, R.wT] = D.wV(s); [R.hV, R.hT] = D.hV(s); [R.A, R.aT] = D.A(s); R.L = s.h; R.V = exAdd(R.wV, R.hV, -1); }
        else { [R.lV, R.lT] = D.lowV(s); [R.uV, R.uT] = D.upV(s); R.V = exAdd(R.lV, R.uV); if(D.one){ R.L = s.d; R.a1 = EX(s.w * s.H); R.a2 = s.k === "hb" ? EX(0, s.w * s.w / 8) : EX(s.w * s.t / 2); R.A = exAdd(R.a1, R.a2); R.aT = `${vs(s.w)} × ${vs(s.H)} + ${s.k === "hb" ? `½ × π × ${vs(s.w / 2)}²` : `½ × ${vs(s.w)} × ${vs(s.t)}`}`; } }
      }
      if(q.tab === 5){ R.C = CTX[q.c]; if(R.C.mod){ R.m = R.C.mod(q); Object.assign(R, { A:R.m.A, aT:R.m.aT, L:R.m.L, P:R.m.P }); R.V = exMul(R.A, R.L); } if(q.r != null) R.r = q.r; }
    }
    R.V = EX(R.V.a, rx(R.V.b)); R.val = exVal(R.V); R.pi = Math.abs(R.V.b) > 1e-9;
    if(q.rate) R.cost = Math.round(R.val * q.rate * 100 + 1e-7) / 100;
    return R;
  }
  function okQ(q){
    if(q.tab === 2 && !okS(q)) return { ok:false };
    const R = derive(q), fine = e => dpOf(e.a) <= 3 && (dpOf(rx(Math.abs(e.b))) <= 3 || (q.tab === 3 && piCo(e.b).d <= 12));
    if(!fine(R.V) || (R.A && !fine(R.A)) || !(R.val > 0)) return { ok:false };
    if(q.tab === 1){ const L = Object.values(q.p).concat(q.h); if(Math.max(...L) / Math.min(...L) > 5) return { ok:false }; }
    if(q.tab === 3 && (q.h / q.r > 2.6 || q.h / q.r < .35)) return { ok:false };
    if(q.tab === 4 && q.s.k === "pipe" && (q.s.h / q.s.R < .8 || q.s.h / q.s.R > 3.4)) return { ok:false };
    if(q.tab === 4 && q.s.k === "tb" && q.s.t > q.s.w * .9) return { ok:false };
    if(q.c === "stand" && 2 * q.s.r > Math.min(q.s.w, q.s.d) - .05) return { ok:false };
    if(q.tab === 5 && (dpOf(R.V.a) > 3 || (R.lV && dpOf(R.lV.a) > 3))) return { ok:false };
    return { ok:true };
  }
  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix", giv:"mix", num:"whole", ans:"both", dp:1, pred:true, alt:true, mis:false },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, live:null, fvs:{}, fvT:null, face:null, hv:null, cuts:[], sel:-1, hov:-1, cf:{}, drag:null, calc:false };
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
  const UNB = Object.fromEntries(Object.entries(UNF).map(([k, v]) => [v, k]));
  const toH = t => t.replace(/([\d.\u202F]+|r)²/g, (m, a) => SQ(a)).replace(/[½¼¾⅓⅔⅙⅚⅛⅜⅝⅞⅕⅖⅗⅘]/g, c => FR(...UNB[c].split("/"))).replace(/(^|[^\d/>])(\d+)\/(\d+)(?![\d/])/g, (m, a, b, c) => a + FR(b, c));
  const exH = e => exTxt(e, (n, d) => FR(n, d));
  const U2 = () => S.R.u ? S.R.u + "²" : "square units";
  const un2 = () => `<span class="un">${U2()}</span>`;
  const U3 = () => S.R.u ? S.R.u + "³" : "cubic units";
  const un3 = () => `<span class="un">${U3()}</span>`;
  const unitW = u => ({ cm:"centimetres", m:"metres", mm:"millimetres" })[u] || "units", unit1 = u => unitW(u).replace(/s$/, "");
  const toT = t => t;
  const KEYCAP = { pi:["π"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], neg:["(−)"], sq:["x²"] };
  function keysHTML(keys){
    return `<span class="keys">` + keys.map(k => /^\d$/.test(k) ? `<span class="kc d">${k}</span>` : `<span class="kc${KEYCAP[k] && KEYCAP[k][1] ? " " + KEYCAP[k][1] : ""}">${KEYCAP[k] ? KEYCAP[k][0] : k}</span>`).join("") + `</span>`;
  }
  function keysLine(keys, res){
    return `${keysHTML(keys)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-keys="${keys.join(",")}" title="Press these keys on the calculator">&#9654; Press</button>`;
  }
  /* a sum never breaks in the middle, and a number stays with its unit */
  const NB = t => t.replace(/ ([×−+÷=≈]) (?=[\d(½$π])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m³|cm³|mm³|m²|cm²|mm²|m|cm|mm)(?![a-z²³])/g, "$1\u00a0$2");
  const an = w => (/^([aeiou]|L-)/i.test(w) ? "an " : "a ") + w;

  /* ---------------- a part's formula, in words and symbols (from Cut It Up) ---------------- */
  const PC = ["cb", "co", "cp", "ct", "cy", "cs", "cs"];                                 /* the pieces' colours, as text */
  const fmT = p => p.fm;
  const WHYF = { rect:"length × width", para:"base × perpendicular height", tri:"half of base × height", trap:"half of the two parallel sides added, × the height between them" };
  /* pieces with the same formula are worked out together */
  function groupsOf(W){
    const G = [];
    W.parts.forEach((p, i) => { const key = p.k + p.fm.split(" × ").sort().join(); let g = G.find(x => x.key === key); if(!g){ g = { key, on:[], k:p.k, p }; G.push(g); } g.on.push(i); });
    G.forEach(g => { const P = g.on.map(i => W.parts[i]), n = P.length; g.nm = P.map(p => p.nm).join(" = "); g.head = P.map(p => p.nm).join(" and ") + (n > 1 ? `: ${shName(P[0])}s` : `: a ${shName(P[0])}`); g.each = n > 1; });
    return G;
  }
  const sumOf = (W, html) => groupsOf(W).map((g, i) => (g.on.length > 1 ? `${g.on.length} × ` : "") + HIDE("v:p" + i, html ? exH(g.p.area) : exTxt(g.p.area))).join(" + ");

  /* =====================================================================
     THE STEPS
     Every step carries its picture (v): which picture it is (st), what is labelled, lit or worked out. A step's v starts as the last one's.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  /* how many layers: 5 layers, or 5 layers and half a layer */
  const layW = h => { const n = Math.floor(h + 1e-9), hf = !isInt(h); return n ? `${vs(n)} layer${n > 1 ? "s" : ""}${hf ? " and half a layer" : ""}` : "half a layer"; };
  const layT = h => { const n = Math.floor(h + 1e-9); return isInt(h) ? `${vs(h)} layers` : `${vs(n)} layers and one that is ${vs(rx(h - n))} ${S.R.u} high`; };
  const FRW = { "1/2":"half", "1/4":"a quarter", "3/4":"three quarters", "1/3":"a third", "2/3":"two thirds" };
  const frW = (n, d) => FRW[n + "/" + d] || frT(n, d);
  const ENDN = { L:"an L", T:"a T", U:"a U", house:"a rectangle with a triangle on top", step:"a staircase", corner:"a rectangle with a corner cut off", arrow:"an arrow", barn:"a rectangle with a trapezium on top" };
  /* the ways of slicing a solid that lies down: which one is along the prism, and what to call each */
  const WAYS = { front:{ z:"the front", x:"the side", y:"above" }, side:{ z:"the side", x:"the front", y:"above" } };
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set, u = R.u, U = U3(), U_2 = U2(), D1 = x => fx(x, DP()), both = set.ans !== "dec";
    let v = { st:"home", labs:"solid", known:[], hi:null, rad:q.giv !== "d", found:false };
    const add = (id, t, tip, o) => { o = o || {}; v = Object.assign({}, v, { hi:null, tot:false }, o.v || {}); st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o, { v })); };
    const A = () => HIDE("v:A", exTxt(R.A)), AH = () => NUM(HIDE("v:A", exH(R.A))), V = () => HIDE("v:tot", exTxt(R.V)), VH = () => NUM(HIDE("v:tot", exH(R.V))), L = vs(R.L || 0);
    const par = t => / [+−] /.test(t) ? `(${t})` : t;
    const radius = () => {
      if(q.giv !== "d") return; const d = vs(2 * R.r), r = HIDE("v:r", vs(R.r));
      if(set.pred) add("radq", "What is the radius?", "The formula uses the radius, from the centre to the edge. Which length is it? Choose one.", { live:true, dur:500 });
      add("rad", "The radius", `${d} ${u} goes right across the circle, so it is the diameter. The radius is half of it: ${d} ÷ 2 = ${r} ${u}.`, { dyn:"rad", dur:800, v:{ rad:true }, w:[`r = ${d} ÷ 2 = <span class="cUnk">${NUM(r)}</span>`] });
    };
    const decimal = (e, id, more, un) => { if(set.ans === "pi" && q.tab < 5 || Math.abs(e.b) < 1e-9) return; const ks = exKeys(e).concat("eq");
      add(id || "dec", "As a decimal", `On the calculator, ${exTxt(e)} ≈ ${HIDE("v:dec", D1(exVal(e)))} ${un || U}, to ${dpWords(DP())}.${more || ""}`, { dur:700, v:{ tot:true }, keys:ks, w:[{ keys:ks }, `≈ ${NUM(HIDE("v:dec", D1(exVal(e))))}${un3()}`] }); };
    const mistake = (tip, h, note, vv) => { if(set.mis) add("mis", "A tempting mistake", tip, { dur:600, v:vv || {}, w:[{ h:`${h}<span class="wt">${note}</span>`, mis:true }] }); };

    add("card", "The question", "");
    if(q.tab === 1) layerSteps();
    else if(q.tab === 2) faceSteps();
    else if(q.tab === 3) partSteps();
    else if(q.tab === 4) R.D.hole ? holeSteps() : joinSteps();
    else ctxSteps();

    function layerSteps(){
      const B = R.B, circ = q.b === "circ", cutC = q.b !== "rect" || !isInt(q.p.w) || !isInt(q.p.d), h = q.h, one = u ? `1 ${u}` : "1";
      add("solid", "How much space is inside?", `${cap(an(B.nm))}. Volume is the space inside a solid. We count it in cubes 1 ${u} long, 1 ${u} wide and 1 ${u} high: each one is 1 ${U}.`, { dur:800 });
      radius();
      if(set.pred) add("layq", "One layer of cubes", `Cover the base with cubes, in a layer ${one} high.${cutC ? " Cut any cubes that don't fit." : ""} How many cubic ${unitW(u)} are in the layer? Choose one.`, { live:true, dur:500 });
      add("lay", "One layer", `The base has an area of ${toT(R.aT)} = ${A()} ${U_2}. ${cutC ? `Some of the cubes are cut, but every square ${unit1(u)} of the base still has 1 ${U} standing on it` : `One cube stands on every square ${unit1(u)} of the base`}, so the layer holds ${A()} ${U}.`, { dyn:"lay", dur:1700, v:{ st:"layer" }, w:[`base = ${toH(R.aT)} = ${AH()}${un2()}`, `one layer = ${AH()}${un3()}`] });
      if(q.b === "tri" || q.b === "trap") mistake(q.b === "tri" ? `${vs(q.p.w)} × ${vs(q.p.d)} is the area of a rectangle. The base is a triangle, only half as big.` : `The base isn't a rectangle: it is ${vs(q.p.w)} ${u} long on one side and only ${vs(q.p.a)} ${u} on the other.`, `${vs(q.p.w)} × ${vs(q.p.d)}`, "the area of a rectangle");
      if(circ) mistake(`2 × π × ${vs(R.r)} is the distance around the circle, not its area.`, `2 × π × ${vs(R.r)}`, "around the circle");
      add("stack", "Stack the layers", `The solid is the same all the way up, so every layer is the same as the first one. It is ${vs(h)} ${u} high, so there are ${layT(h)}.`, { dur:clamp(500 * h, 1600, 3600), v:{ st:"stack" }, w:[SENT(isInt(h) ? `<b>${vs(h)} layers</b>, all the same` : `<b>${vs(Math.floor(h))} layers</b>, and one ${vs(rx(h - Math.floor(h)))} ${u} high`)] });
      add("ans", "One layer × the height", `There are ${A()} ${U} in every ${one} of height: ${par(exTxt(R.A))} × ${vs(h)} = ${V()} ${U}${both && R.pi ? " exactly" : ""}.`, { dur:900, v:{ tot:true }, w:[`V = ${par(exH(R.A))} × ${vs(h)} = ${VH()}${un3()}`] });
      decimal(R.V);
      add("form", circ ? "Every cylinder" : "Every prism", `The area of the base counts the cubes in one layer. The height counts the layers. So the volume is the area of the base times the height, for every solid that is the same all the way up.`, { dur:700, w:[circ ? `V = area of base × height = <b>π${SQ("r")}h</b>` : `V = area of base × height = <b>Ah</b>`] });
      if(set.pred) add("sameq", "Which one holds the most?", `Three solids, each ${vs(h)} ${u} high. Their bases are different shapes, but each base has an area of ${exTxt(R.A)} ${U_2}. Choose one.`, { live:true, dur:900, v:{ st:"trio", tot:false } });
      add("same", "They hold the same", `Every layer holds ${exTxt(R.A)} ${U} and there are ${vs(h)} ${u} of layers, whatever the shape. Only the area of the base and the height matter.`, { dyn:"same", dur:1500, v:{ st:"trio", ly:true } });
      if(set.pred) add("dblq", "Which makes more difference?", `Double the height, or double ${circ ? "the radius" : "every length of the base"}. Which one makes the volume bigger? Choose one.`, { live:true, dur:900, v:{ st:"home" } });
      add("drag", "Change the solid", `Slide to change the height, or double something. Doubling the height gives twice as many layers. Doubling ${circ ? "the radius" : "every length of the base"} makes each layer 4 times as big.`, { live:true, dyn:"dbl", dur:900, v:{ st:"live" }, w:[{ live:1 }] });
    }

    function faceSteps(){
      const W = R.W, W0 = WAYS[q.fr], n = W.parts.length, G = groupsOf(W), len = `${L} ${u}`;
      add("solid", "A prism lying down", `The volume is the area of the uniform face times the length. The uniform face, or uniform cross-section, is the one that stays the same shape and size all the way through.`, { dur:800 });
      if(set.pred) add("faceq", "Find the uniform face", "Which face stays the same all the way through the solid? Click it, then slice the solid to find out.", { live:true, dur:500 });
      add("slice", "Slice it", `Slice from ${W0.z} and every slice is the same shape and size, so that is the uniform face. Now slice from ${W0.x} and from ${W0.y}: what happens to the slices?`, { dyn:"face", live:true, dur:900, auto:true, v:{ st:"slice" }, w:[SENT(`uniform face: <b>${ENDN[q.f]}</b>`)] });
      mistake(`The bottom of the solid is flat, but it isn't the uniform face. Slices from above change as they go down.`, `bottom × ${vs(R.B.H)}`, "not uniform", { dir:"y" });
      add("tip", "Stand it up", `Tip the solid so that the uniform face is on top. Now it is a stack of equal layers, ${len} high.`, { dur:1900, v:{ st:"up", lay:true } });
      add("cut", "Cut the face into shapes we know", `Click a dotted line to cut along it, until every piece is a rectangle, a triangle or a trapezium. Each cut goes right through the solid.`, { live:true, dur:1500, v:{ st:"flat", lay:false } });
      if(W.miss.length){ const uq = W.miss.filter((m, i) => W.miss.findIndex(z => z.how === m.how) === i);
        add("miss", uq.length > 1 ? "The lengths we need" : "The length we need", `Some of the lengths we need aren't marked. Work them out from the ones that line up with them. ${list(uq.map(m => `${m.how} = ${HIDE("v:miss", vs(m.v))}`))}.`, { dur:900, v:{ found:true }, w:uq.map(m => `${m.how} = <span class="cUnk">${NUM(HIDE("v:miss", vs(m.v)))}</span>`) }); }
      else v = Object.assign({}, v, { found:true });
      const done = [];
      G.forEach((g, i) => { done.push(...g.on); const a = HIDE("v:p" + i, exTxt(g.p.area)); add("p" + i, g.head, `${cap(WHYF[g.k])}: ${g.p.fm} = ${a} ${U_2}${g.each ? " each" : ""}.`, { dur:900, v:{ known:done.slice(), hi:g.on }, w:[`<span class="pn ${PC[g.on[0]]}">${g.nm}</span> = ${toH(g.p.fm)} = ${NUM(HIDE("v:p" + i, exH(g.p.area)))}`] }); });
      if(n > 1) add("area", "The area of the face", `Add the pieces: ${sumOf(W)} = ${A()} ${U_2}. That is also how much one layer holds.`, { dur:800, v:{ aT:true }, w:[`A = ${sumOf(W, true)} = ${AH()}${un2()}`] });
      add("ans", "Area × length", `${A()} ${U} in each layer, and ${len} of layers: ${exTxt(R.A)} × ${L} = ${V()} ${U}.`, { dur:1700, v:{ st:"up", tot:true, lay:true, col:true }, w:[`V = ${exH(R.A)} × ${L} = ${VH()}${un3()}`] });
      if(set.alt && n > 1) add("alt", "Another way: one prism at a time", `The cuts make ${NUMW[n]} smaller prisms, each ${len} long. Find each volume, then add: ${W.parts.map(p => vs(rx(p.area.a * R.L))).join(" + ")} = ${V()} ${U}. The same volume.`, { dur:2200, v:{ st:"apart", tot:true, lay:false }, w:[{ alt:true, h:`V = ${W.parts.map(p => `${exH(p.area)} × ${L}`).join(" + ")} = ${VH()}${un3()}` }] });
    }

    function partSteps(){
      const [n, d] = R.fr, th = q.th, F = frT(n, d), nm = th === 180 ? "half of a cylinder" : th === 90 ? "a quarter of a cylinder" : "part of a cylinder", face = th === 180 ? "semicircle" : th === 90 ? "quadrant" : "sector", W = R.whole, h = vs(q.h);
      add("solid", cap(nm), `Its top and bottom are ${face}s, ${th === 180 || th === 90 ? "exactly the same size" : `with an angle of ${th}° at the centre`}, and it is the same all the way up. So <span class="nw">V = Ah</span> works.`, { dur:800 });
      radius();
      if(set.pred) add("fracq", "How much of a cylinder is it?", "Think of the whole cylinder it was cut from. What fraction of it is this? Choose one.", { live:true, dur:500 });
      add("whole", "Put the rest back", `A full turn is 360°, and this part turns through ${th}°. So it is ${th}/360 = ${F} of the whole cylinder.`, { dyn:"frac", dur:1500, v:{ st:"whole", ang:true }, w:[`${FR(th, 360)} = ${FR(n, d)}`] });
      if(q.giv === "d") mistake(`${vs(2 * q.r)} is the diameter. π × ${vs(2 * q.r)}² would be the area of a circle 4 times as big.`, toH(`${F} × π × ${vs(2 * q.r)}²`), "the diameter");
      else mistake(`π × ${vs(q.r)}² is the area of the whole circle, not of the ${face}.`, `${toH(`π × ${vs(q.r)}²`)} × ${h}`, "the whole cylinder");
      add("base", `The area of the ${face}`, `${cap(frW(n, d))} of a circle: ${toT(R.aT)} = ${A()} ${U_2}. That is also how much one layer holds.`, { dur:900, v:{ st:"home", ang:false, aT:true }, w:[`A = ${FR(n, d)} × ${toH(`π × ${vs(q.r)}²`)} = ${AH()}${un2()}`] });
      add("ans", "Area × height", `${par(exTxt(R.A))} × ${h} = ${V()} ${U}${both ? " exactly" : ""}.`, { dur:900, v:{ st:"home", lay:true, aT:false, tot:true }, w:[`V = ${exH(R.A)} × ${h} = ${VH()}${un3()}`] });
      decimal(R.V);
      if(set.alt) add("alt", "Another way: the whole cylinder first", `The whole cylinder holds π × ${vs(q.r)}² × ${h} = ${exTxt(W)} ${U}, and ${frW(n, d)} of that is ${V()} ${U}. The same volume.`, { dur:1400, v:{ st:"whole", lay:false, ang:false, tot:true }, w:[{ alt:true, h:`V = ${FR(n, d)} × ${exH(W)} = ${VH()}${un3()}` }] });
      add("form", "Every part of a cylinder", "It works for any angle θ at the centre: that fraction of the full turn, and the same fraction of the cylinder.", { dur:700, w:[`V = ${FR("θ", "360")} × π${SQ("r")} × h`] });
      if(set.pred) add("quadq", "Which makes it 4 times as big?", "Double one thing and leave the others alone. Which one makes the volume 4 times as big? Choose one.", { live:true, dur:700, v:{ st:"home", tot:false } });
      add("drag", "Change it", "Drag the pink handle to change the angle, or slide. Doubling the angle or the height doubles the volume. Doubling the radius makes it 4 times as big, because the radius is squared.", { live:true, dyn:"quad", dur:900, v:{ st:"live" }, w:[{ live:3 }] });
    }

    function joinSteps(){
      const s = R.s, Dd = R.D, lo = Dd.low, up = Dd.up, two = exTxt(R.lV) + " + " + exTxt(R.uV);
      add("solid", "Two solids joined", `${cap(an(Dd.nm))}. How much space is inside?`, { dur:800 });
      if(set.pred) add("sumq", "What happens when they join?", `Think of the ${lo} and the ${up} on their own, each with its own volume. Joined together, is the volume the two added, or not? Choose one.`, { live:true, dur:500 });
      add("apart", "Pull them apart", `No space is lost or gained where they touch, so volumes just add. Surface areas are different: the parts that touch are hidden, so they have to be taken away.`, { dyn:"sum", dur:1700, v:{ st:"apart" }, w:[SENT("volumes <b>add</b>")] });
      add("low", cap(`the ${lo}`), `${toT(R.lT)} = ${HIDE("v:l", exTxt(R.lV))} ${U}.`, { dur:900, v:{ hi:["low"], known:["low"] }, w:[`<span class="pn cb">${lo}</span> = ${toH(R.lT)} = ${NUM(HIDE("v:l", exH(R.lV)))}`] });
      add("up", cap(`the ${up}`), `${s.k === "hb" ? "Half of a cylinder: " : s.k === "tb" ? "Half of base × height for the triangle, times the length: " : ""}${toT(R.uT)} = ${HIDE("v:u", exTxt(R.uV))} ${U}.`, { dur:900, v:{ hi:["up"], known:["low", "up"] }, w:[`<span class="pn co">${up}</span> = ${toH(R.uT)} = ${NUM(HIDE("v:u", exH(R.uV)))}`] });
      add("ans", "Add the volumes", `${two === exTxt(R.V) ? "" : two + " = "}${V()} ${U}${both && R.pi ? " exactly" : ""}.${Math.abs(R.V.a) > 1e-9 && R.pi ? " A number and a number of πs can't be added into one number." : ""}`, { dur:1600, v:{ st:"home", tot:true }, w:[`V = ${two === exTxt(R.V) ? "" : `${exH(R.lV)} + ${exH(R.uV)} = `}${VH()}${un3()}`] });
      decimal(R.V);
      if(set.alt) Dd.one ? add("alt", "Another way: one uniform face", `The front of the whole solid is the same all the way through. Its area is ${toT(R.aT)} = ${A()} ${U_2}, and ${par(exTxt(R.A))} × ${vs(s.d)} = ${V()} ${U}. The same volume.`, { dur:2000, v:{ st:"flat", tot:true, found:true }, w:[{ alt:true, h:`V = ${par(exH(R.A))} × ${vs(s.d)} = ${VH()}${un3()}` }] })
        : add("alt", "Is there one uniform face?", `Not here. Slices from above are ${s.k === "cc" ? "small circles, and then big ones" : "circles, and then rectangles"}, so the whole solid has no uniform face. It has to be done as two solids.`, { live:true, auto:true, dur:900, v:{ st:"level", tot:true } });
      add("drag", "Change the solid", s.k === "hb" ? "Slide to change the length. Both pieces get longer together, so both volumes change." : s.k === "tb" ? "Slide to change the solid. The height of the triangle changes only the top piece, but the length changes both." : `Slide to change the ${up}. The ${lo} stays the same, so only one of the two volumes changes.`, { live:true, dur:900, v:{ st:"live", tot:false }, w:[{ live:4 }] });
    }

    function holeSteps(){
      const s = R.s, W = R.D.wh, h = vs(s.h);
      add("solid", cap(an(R.D.nm)), s.k === "pipe" ? "A cylinder with a smaller cylinder taken out of the middle. How much material is it made from?" : "A box with a cylinder taken out of the middle. How much material is it made from?", { dur:800 });
      if(set.pred) add("holeq", "What does the hole do?", `Start with a solid ${W}, then drill a hole right through it. The surface area usually goes up. What about the volume? Choose one.`, { live:true, dur:500 });
      add("whole", `Fill the hole in`, `The solid ${W}, before the hole: ${toT(R.wT)} = ${HIDE("v:w", exTxt(R.wV))} ${U}.`, { dyn:"hole", dur:1400, v:{ st:"whole", known:["all"] }, w:[`<span class="pn cb">solid ${W}</span> = ${toH(R.wT)} = ${NUM(HIDE("v:w", exH(R.wV)))}`] });
      add("core", "Take the middle out", `The piece that comes out is a cylinder, as long as the hole: ${toT(R.hT)} = ${HIDE("v:h", exTxt(R.hV))} ${U}.`, { dur:1900, v:{ st:"core", known:["all", "core"] }, w:[`<span class="pn cp">hole</span> = ${toH(R.hT)} = ${NUM(HIDE("v:h", exH(R.hV)))}`] });
      add("ans", "Take it away", `${`${exTxt(R.wV)} ${MINUS} ${exTxt(R.hV)}` === exTxt(R.V) ? "" : `${exTxt(R.wV)} ${MINUS} ${exTxt(R.hV)} = `}${V()} ${U}${both ? " exactly" : ""}.${Math.abs(R.V.a) > 1e-9 ? " A number and a number of πs can't be put together into one number." : ""}`, { dur:1500, v:{ st:"home", tot:true, known:[] }, w:[`V = ${exH(R.wV)} ${MINUS} ${exH(R.hV)}${`${exTxt(R.wV)} ${MINUS} ${exTxt(R.hV)}` === exTxt(R.V) ? un3() : ` = ${VH()}${un3()}`}`] });
      decimal(R.V);
      if(set.alt) add("alt", "Another way: the uniform face", `The end is the same all the way through: ${s.k === "pipe" ? "a ring" : "a rectangle with a circle taken out"}. ${toT(R.aT)} = ${A()} ${U_2}, and ${par(exTxt(R.A))} × ${h} = ${V()} ${U}. The same volume.`, { dur:1700, v:{ st:"flat", tot:true, found:true }, w:[{ alt:true, h:`V = ${par(exH(R.A))} × ${h} = ${VH()}${un3()}` }] });
      if(s.k === "pipe" && set.pred) add("halfq", "Half as wide", "Drill a hole with half the radius of the cylinder. How much of the cylinder is taken out? Choose one.", { live:true, dur:900, v:{ st:"halfhole", tot:false } });
      add("drag", "Change the hole", s.k === "pipe" ? "Slide to change the hole. A hole with half the radius takes out only a quarter of the cylinder, because the radius is squared." : "Slide to change the hole. Doubling its radius takes out 4 times as much, because the radius is squared.", { live:true, dyn:s.k === "pipe" ? "quarter" : null, dur:900, v:{ st:"live", tot:false }, w:[{ live:4 }] });
    }

    function ctxSteps(){
      const C = R.C, m = R.m, cm = u === "cm", inP = R.val * (cm ? 1 : 1000), T2 = C.two;
      add("solid", "Sketch it", `Draw the solid and mark the lengths. ${C.sol}`, { dur:900, w:C.cap || !q.rate ? [] : [SENT(`${cap(C.vol)} costs <b>${money(q.rate)}</b> for each cubic metre.`)] });
      radius();
      add("coverq", "Cover it or fill it?", `Here are three jobs. Does each one cover a surface, or fill a space? Choose for all three, then check.`, { live:true, dur:500 });
      add("cover", "Cover or fill?", `Covering is an area, in ${U_2}. Filling is a volume, in ${U}. This question is about the ${C.vol}, so we need the volume.`, { dyn:"cover", dur:700, w:[SENT(`${C.vol} <b>fills</b> it: volume, in ${U}`)] });
      if(m && m.level) add("level", "How deep is the water?", m.level[0], { dur:1700, v:{ st:"water" }, w:m.level[1] });
      else if(C.cap) v = Object.assign({}, v, { st:"water" });
      if(T2){
        const s = R.s;
        add("low", "The box", `${toT(R.lT)} = ${HIDE("v:l", exTxt(R.lV))} ${U}.`, { dur:1500, v:{ st:"apart", hi:["low"], known:["low"] }, w:[`<span class="pn cb">box</span> = ${toH(R.lT)} = ${NUM(HIDE("v:l", exH(R.lV)))}`] });
        add("up", "The cylinder", `${toT(R.uT)} = ${HIDE("v:u", exTxt(R.uV))} ${U}.`, { dur:900, v:{ hi:["up"], known:["low", "up"] }, w:[`<span class="pn co">cylinder</span> = ${toH(R.uT)} = ${NUM(HIDE("v:u", exH(R.uV)))}`] });
        add("ans", "Add the volumes", `Volumes just add: ${V()} ${U}.`, { dur:1500, v:{ st:"home", tot:true }, w:[`V = ${VH()}${un3()}`] });
      } else {
        add("area", "The uniform face", `${cap(an(C.shape))}: ${toT(R.aT)} = ${A()} ${U_2}.`, { dur:1700, v:{ st:"flat", found:true, aT:true }, w:[`A = ${toH(R.aT)} = ${AH()}${un2()}`] });
        add("ans", `Area × ${m.Ln}`, `The ${m.Ln} is ${L} ${u}: ${par(A())} × ${L} = ${V()} ${U}${R.pi ? " exactly" : ""}.`, { dur:1700, v:{ st:C.cap ? "water" : "home", tot:true, aT:false }, w:[`V = ${par(AH())} × ${L} = ${VH()}${un3()}`] });
      }
      if(C.cap){
        if(set.pred) add("cubeq", cm ? "How much is a litre?" : "How much is a cubic metre?", cm ? "1 cubic centimetre holds 1 millilitre. How many cubic centimetres hold 1 litre? Choose one." : "A cube 1 m long, 1 m wide and 1 m high is 1 cubic metre. How many litres does it hold? Choose one.", { live:true, dur:900, v:{ st:"cube1", tot:false } });
        add("cube", cm ? "1000 cm³ is 1 litre" : "1 m³ is 1000 litres", `${cm ? "A cube 10 cm long, wide and high holds 1 litre. One layer has 10 × 10 = 100 cubic centimetres" : "A cube 10 cm long, wide and high holds 1 litre. Fill a cubic metre with them: one layer has 10 × 10 = 100"}, and there are 10 layers, so there are 1000.${cm ? "" : " 1000 litres is also called 1 kilolitre."}`, { dyn:"litre", dur:2600, v:{ st:"cube" }, w:[cm ? "1000 cm³ = 1000 mL = 1 L" : "1 m³ = 1000 L = 1 kL"] });
        const ks = cm ? [...(R.pi ? exKeys(R.V) : numKeys(R.V.a)), "div", ..."1000".split(""), "eq"] : [...exKeys(R.V), "mul", ..."1000".split(""), "eq"], ans = capA();
        add("conv", "Change it to litres", `${R.pi ? "Keep the exact volume and round only at the end. " : ""}${cm ? `Divide by 1000: ${exTxt(R.V)} ÷ 1000` : `Multiply by 1000: ${exTxt(R.V)} × 1000`} ${R.pi || !litreExact() ? "≈" : "="} ${HIDE("v:cap", ans)}.`, { dur:900, v:{ st:"water", tot:true }, keys:ks, w:[{ keys:ks }, `${R.pi || !litreExact() ? "≈" : "="} ${NUM(HIDE("v:cap", ans))}`] });
      } else if(q.rate){
        const ks = [...(R.V.a && R.pi ? ["po", ...exKeys(R.V), "pc"] : exKeys(R.V)), "mul", ...numKeys(q.rate), "eq"];
        add("cost", "What it costs", `Keep the exact volume and round only at the end. Each cubic metre costs ${money(q.rate)}: ${par(exTxt(R.V))} × ${vs(q.rate)} ${R.pi ? "≈" : "="} ${HIDE("v:cost", money(R.cost))}${R.pi ? ", to the nearest cent" : ""}.`, { dur:800, v:{ tot:true }, keys:ks, w:[{ keys:ks }, `cost ${R.pi ? "≈" : "="} ${NUM(HIDE("v:cost", money(R.cost)))}`] });
      } else decimal(R.V);
      const VV = R.pi ? `about ${D1(R.val)} ${U}` : `${exTxt(R.V)} ${U}`, fin = b => { const t = C.fin(C.cap && !b ? VV : b && !C.cap && !q.rate ? `<b>${VV}</b>` : VV, C.cap ? (b ? `<b>${(R.pi ? "about " : "") + capA()}</b>` : (R.pi ? "about " : "") + capA()) : "", q.rate ? (b ? `<b>${money(R.cost)}</b>` : money(R.cost)) : ""); return t; };
      add("fin", "Answer the question", HIDE("v:fin", fin(false)), { dur:1200, v:{ st:C.cap ? "water" : "home", tot:false, labs:"none" }, w:[SENT(HIDE("v:fin", fin(true)))] });
      if(C.cap){
        const nm = q.c === "pool" ? "pool" : q.c === "tank" || q.c === "fish" ? "tank" : "trough";
        if(set.pred) add("halfq", "Half as deep", `Let some water out, until it is half as deep${q.c === "pool" ? " at the deep end" : ""} as the ${nm}. Is the ${nm} half full? Choose one.`, { live:true, dur:1200, v:{ st:"half" } });
        add("drag", "Fill it and empty it", `Slide to change the depth of the water, and watch the graph. ${C.hw}`, { live:true, dyn:"half", dur:900, v:{ st:"live" }, w:[{ live:5 }] });
      }
    }
    ST = st; IDX = {}; ST.forEach((x, i) => { IDX[x.id] = i; });
    WL = []; ST.forEach((x, i) => (x.w || []).forEach(w => WL.push(typeof w === "string" ? { s:i, h:w } : Object.assign({ s:i }, w))));
  }
  /* how much it holds, in litres: whole litres for the big ones, 1 decimal place for the small ones when it isn't exact */
  const litres = () => S.R.val / (S.R.u === "cm" ? 1000 : 1 / 1000);
  const litreExact = () => { const x = litres(); return !S.R.pi && isInt(x * (S.R.u === "cm" ? 1000 : 1)); };
  function capA(){ const x = litres(); return (litreExact() ? vs(x) : fx(x, S.R.u === "cm" ? DP() : 0)) + " litres"; }
  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, V = S.vote, q = S.q;
    if(s.id === "slice" && S.face){ return (S.face.d === "z" ? "That's the face we chose. " : "Not the face we chose. ") + s.tip; }
    if(s.id === "cover" && S.chk) return s.tip + (coverOK() ? " We sorted all three correctly." : " Look again at the ones we sorted.");
    if(!V || !S.set.pred) return s.tip;
    const say = (ok, y, n) => s.tip + " " + (ok ? y : n);
    if(s.dyn === "rad") return say(V === "r", "We chose that.", V === "d" ? "We chose the diameter." : "We chose double the diameter.");
    if(s.dyn === "lay") return say(V === "a", "That's what we chose.", "Not what we chose.");
    if(s.dyn === "same") return say(V === "same", "That's what we chose.", "Not what we chose.");
    if(s.dyn === "dbl") return say(V === "b", "We were right.", "Not what we chose.");
    if(s.dyn === "frac") return say(V === "f", "That's what we chose.", "Not what we chose.");
    if(s.dyn === "quad") return say(V === "r", "We were right.", "Not what we chose.");
    if(s.dyn === "sum") return say(V === "same", "That's what we chose.", "Not what we chose.");
    if(s.dyn === "hole") return say(V === "less", "We said the volume goes down: that's right.", "The hole takes some of it away, so the volume always goes down.");
    if(s.dyn === "quarter") return say(V === "4", "We were right.", "Not what we chose.");
    if(s.dyn === "litre") return say(V === "1000", "That's what we chose.", "Not what we chose.");
    if(s.dyn === "half") return say(V === S.R.C.half, "We were right.", "Not what we chose.");
    return s.tip;
  }
  const coverOK = () => [0, 1, 2].every(i => S.cf[i] === S.R.C.cf[i][1]);

  /* ---------------- the question card ---------------- */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICO = {
    1:icon(`<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4M3 16l9 4 9-4"/>`),
    2:icon(`<path d="M3 20V8h6v6h6v6z"/><path d="M3 8l5-4h6v3M15 14l5-4v6l-5 4M14 7v3h6"/>`),
    3:icon(`<path d="M12 6a9 3.6 0 0 1 9 3.6L12 9.6z"/><path d="M12 6C7 6 3 7.6 3 9.6s4 3.6 9 3.6 9-1.6 9-3.6M3 9.6v6c0 2 4 3.6 9 3.6s9-1.6 9-3.6v-6"/>`),
    4:icon(`<path d="M3 14h18v7H3z"/><ellipse cx="12" cy="5" rx="4" ry="1.7"/><path d="M8 5v9M16 5v9"/>`),
    5:icon(`<path d="M3 7h18v7l-9 5-9-3z"/><path d="M3 10.5c1.5-1 3-1 4.500 0s3 1 4.500 0 3-1 4.500 0 3 1 4.500 0"/>`)
  };
  const TAG = { 1:"One layer", 2:"Uniform face", 3:"Sectors", 4:"Composite", 5:"In context" };
  function cardParts(){
    const q = S.q, R = S.R, pi = !R.pi ? "" : S.set.ans === "pi" ? " Give the exact answer, in terms of π." : S.set.ans === "dec" ? ` Give the answer to ${dpWords(DP())}.` : ` Give the answer in terms of π, then to ${dpWords(DP())}.`, len = `Lengths are in ${unitW(R.u)}.`;
    if(q.tab === 1) return { t:"One layer", s:"Then stack them", word:true, slot:`How many cubic ${unitW(R.u)} fill this ${R.B.nm}?` + mini(), note:len + pi };
    if(q.tab === 2) return { t:"The uniform face", s:"Slice the solid to find it", word:true, slot:"Find the volume of this solid." + mini(), note:len };
    if(q.tab === 3) return { t:"Part of a cylinder", s:q.th === 180 ? "Half of a cylinder" : q.th === 90 ? "A quarter of a cylinder" : "A sector", word:true, slot:"Find the volume of this part of a cylinder." + mini(), note:len + pi };
    if(q.tab === 4) return { t:R.D.hole ? "Take away" : "Join them", s:R.D.hole ? "How much material is left?" : "Do volumes just add?", word:true, slot:`Find the volume of this ${R.D.nm}.` + mini(), note:len + pi };
    const D = q.giv === "d" ? `a diameter of ${vs(2 * R.r)} ${R.u}` : `a radius of ${vs(R.r || 0)} ${R.u}`;
    return { t:"In context", s:"Cover it or fill it?", word:true, slot:NB(R.C.ask(q, D)), note:"Sketch it first, and mark the lengths." };
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide, new ones fade in and old ones fade out, so
     Back plays every move in reverse. Every prism is one sprite, so it can turn, travel and grow. Filling is blue (a second piece is
     orange); the inside of a hole is purple; a length to work out is pink; the answer is green.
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


  const mV = (R, x, y, z) => [R[0][0] * x + R[0][1] * y + R[0][2] * z, R[1][0] * x + R[1][1] * y + R[1][2] * z, R[2][0] * x + R[2][1] * y + R[2][2] * z];
  const mixW = (c, k, sh) => "rgb(" + c.map(x => Math.round(clamp((255 + (x - 255) * k) * sh, 0, 255))).join(",") + ")";
  const LT = (() => { const l = [-.42, .55, .72], d = Math.hypot(...l); return l.map(x => x / d); })();
  const shade = n => clamp(.8 + .25 * Math.abs(n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2]), .76, 1.04);
  const f1 = v => v.toFixed(1);

  /* ---------------- drawing a prism ----------------
     s: { b (the prism), q (how its face and its length are turned, as we see it), x, y, s (where its first corner is, and the scale), L (its length now), ci (colour),
     lit, kk (how strong), gl (glass: 0 solid, 1 clear), ly (lines between layers), ls (how thick a layer is), gr (squares on the end), cu (cubes on the sides), lv (cut off at this level), only: "hid" the hidden edges } */
  const VISN = 1e-6; let SKIP = {};
  function prismSvg(s){
    const b = s.b, R = qMat(s.q), f = s.lv != null && s.lv < 1e8 ? clipFace(b.f, s.lv) : b.f, P = f.out, n = P.length, L = Math.max(0, s.L), d2 = [R[2][0], R[2][1]];
    if(n < 3) return "";
    const T = (p, z) => { const v = mV(R, p[0], p[1], z); return [s.x + v[0] * s.s, s.y - v[1] * s.s]; }, pp = p => f1(p[0]) + " " + f1(p[1]);
    const nor = i => { const a = P[i], c = P[(i + 1) % n], l = dist(a, c) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; }, vis = P.map((p, i) => dot2(nor(i), d2) > VISN), sharp = i => f.cv[i] <= 0 || f.cv[(i + n - 1) % n] !== f.cv[i];
    if(s.only === "hid"){
      let h = ""; P.forEach((p, i) => { if(!vis[i]) h += `M${pp(T(p, 0))}L${pp(T(P[(i + 1) % n], 0))}`; if(!vis[i] && !vis[(i + n - 1) % n] && sharp(i)) h += `M${pp(T(p, 0))}L${pp(T(p, L))}`; });
      return h ? `<path d="${h}" fill="none" stroke="#475569" stroke-width="1.4" stroke-dasharray="5 5" opacity=".6"/>` : "";
    }
    const c = FC[s.ci].c, k = s.lit === "hi" ? .64 : s.lit === "dim" ? .18 : s.kk || .42, fo = 1 - .93 * (s.gl || 0), op = fo < .995 ? ` fill-opacity="${fo.toFixed(3)}" stroke-opacity="${fo.toFixed(3)}"` : "", sw = s.sw || 2.2, ink = s.ink || COL.ink;
    const ls = s.ls || 1, zs = []; if(s.ly > .01) for(let z = ls; z < L - 1e-6 && zs.length < 60; z += ls) zs.push(z);
    const col = (nx, ny, nz) => mixW(c, k, shade(mV(R, nx, ny, nz))), hat = s.lit === "off";
    let fills = "", inks = "", thin = "", out = "";
    const flush = () => { out += fills + (thin ? `<path d="${thin}" fill="none" stroke="#0f172a" stroke-opacity="${(.36 * Math.max(s.ly || 0, s.cu || 0)).toFixed(3)}" stroke-width="1.1"/>` : "") + (inks ? `<path d="${inks}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>` : ""); fills = inks = thin = ""; };
    const wall = (Q, i, m, back) => { const a = Q.out[i], e = Q.out[(i + 1) % m], l = dist(a, e) || 1, nn = [(e[1] - a[1]) / l, -(e[0] - a[0]) / l], fl = hat ? "url(#hatch)" : Q.cv[i] === -1 ? mixW(c, .26, 1.03) : col(nn[0], nn[1], 0);
      if(!SKIP[i]) fills += `<path d="M${pp(T(a, 0))}L${pp(T(e, 0))}L${pp(T(e, L))}L${pp(T(a, L))}Z" fill="${fl}"${s.gl > .3 ? "" : ` stroke="${hat ? "none" : fl}" stroke-width=".7"`}${op}/>`;
      zs.forEach(z => { thin += `M${pp(T(a, z))}L${pp(T(e, z))}`; });
      if(s.cu > .01) [0, 1].forEach(ax => { const lo = Math.min(a[ax], e[ax]), hi = Math.max(a[ax], e[ax]); for(let g = Math.ceil(lo / ls - 1e-6) * ls; g <= hi + 1e-6; g += ls){ if(g < lo + 1e-6 || g > hi - 1e-6) continue; const t = (g - a[ax]) / (e[ax] - a[ax]), p = [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t]; thin += `M${pp(T(p, 0))}L${pp(T(p, L))}`; } }); };
    const edges = (Q, i, m, v2, sh) => { const a = Q.out[i], e = Q.out[(i + 1) % m]; inks += `M${pp(T(a, 0))}L${pp(T(e, 0))}M${pp(T(a, L))}L${pp(T(e, L))}`; const j = (i + 1) % m, h = (i + m - 1) % m; if(sh(i) || !v2[h]) inks += `M${pp(T(a, 0))}L${pp(T(a, L))}`; if(sh(j) || !v2[j]) inks += `M${pp(T(e, 0))}L${pp(T(e, L))}`; };
    if(L > 1e-4){
      const skip = SKIP = {}, I = []; vis.forEach((v, i) => { if(v) I.push(i); });
      const run = {}; if(s.gl > .3) I.forEach(i => { const c1 = f.cv[i]; if(c1 > 0) (run[c1] = run[c1] || []).push(i); });
      Object.values(run).forEach(R1 => { if(R1.length < 2) return; let k0 = R1.findIndex(i => !R1.includes((i + n - 1) % n)); if(k0 < 0) k0 = 0; const O = []; for(let j = 0; j < R1.length; j++) O.push(R1[(k0 + j) % R1.length]); if(O.some((i, j) => j && i !== (O[j - 1] + 1) % n)) return; const pts = O.map(i => P[i]).concat([P[(O[O.length - 1] + 1) % n]]), mi = O[O.length >> 1], nn = nor(mi);
        fills += `<path d="M${pts.map(p => pp(T(p, 0))).join("L")}L${pts.slice().reverse().map(p => pp(T(p, L))).join("L")}Z" fill="${col(nn[0], nn[1], 0)}"${op}/>`; O.forEach(i => { skip[i] = 1; }); });
      if(convexF(f)){ I.forEach(i => { wall(f, i, n); edges(f, i, n, vis, sharp); }); flush(); }
      else farFirst(I.map(i => ({ pts:[P[i], P[(i + 1) % n]] })), d2).forEach(z => { wall(f, I[z], n); edges(f, I[z], n, vis, sharp); flush(); });
    }
    if(s.nocap) return out;
    /* the end we see */
    const H = b.f.hole, path = Q => "M" + Q.map(p => pp(T(p, L))).join("L") + "Z", fc = hat ? "url(#hatch)" : col(0, 0, 1);
    out += `<path d="${path(P)}${H ? path(H.out) : ""}" fill-rule="evenodd" fill="${fc}" stroke="none"${op}/>`;
    if(s.gr > .01){ const bb = bbox(P); let g = ""; [0, 1].forEach(ax => { const lo = ax ? bb.y0 : bb.x0, hi = ax ? bb.y1 : bb.x1; for(let z = Math.floor(lo / ls + 1e-6) * ls + ls; z < hi - 1e-6; z += ls) spans(P, ax, z).forEach(([u, w]) => { const p = ax ? [u, z] : [z, u], q = ax ? [w, z] : [z, w]; g += `M${pp(T(p, L))}L${pp(T(q, L))}`; }); }); out += `<path d="${g}" fill="none" stroke="#0f172a" stroke-opacity="${(.36 * s.gr).toFixed(3)}" stroke-width="1.1"/>`; }
    if(H){ /* the inside of the hole, seen only through its mouth */
      const m = H.out.length, id = "cl" + s.k, cc = FC[2].c, v2 = H.out.map((a, i) => { const e = H.out[(i + 1) % m]; return -((e[1] - a[1]) * d2[0] - (e[0] - a[0]) * d2[1]) > VISN; }); let w = "", g2 = "";
      H.out.forEach((a, i) => { if(!v2[i]) return; const e = H.out[(i + 1) % m], l = dist(a, e) || 1, N = mV(R, -(e[1] - a[1]) / l, (e[0] - a[0]) / l, 0), fl = mixW(cc, .36, shade(N) * .95); w += `<path d="M${pp(T(a, 0))}L${pp(T(e, 0))}L${pp(T(e, L))}L${pp(T(a, L))}Z" fill="${fl}" stroke="${fl}" stroke-width=".7"/>`; g2 += `M${pp(T(a, 0))}L${pp(T(e, 0))}`; });
      if(L > 1e-4) out += `<clipPath id="${id}"><path d="${path(H.out)}"/></clipPath><g clip-path="url(#${id})">${w}<path d="${g2}" fill="none" stroke="${ink}" stroke-width="${sw}"/></g>`;
      out += `<path d="${path(H.out)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    }
    return out + `<path d="${path(P)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  /* ---------------- sprites for prisms ---------------- */
  const D2F = fr => { const m = MF[fr]; return [m[2][0], m[2][1]]; };
  const prS = (key, b, F, o) => { const a = F.P(b.at); return Object.assign({ t:"pr", k:key, b, q:QF[b.fr], x:a[0], y:a[1], s:F.s, L:b.L, ci:b.ci, gl:0, ly:0, gr:0, cu:0, lit:"", o:1, z:0 }, o || {}); };
  const hidS = (key, b, F, o) => prS(key, b, F, Object.assign({ only:"hid" }, o || {}));
  const flS = (key, f, F, ci, o) => { const a = F.P([0, 0]); return Object.assign({ t:"pr", k:key, b:{ f, L:0, fr:"flat", at:[0, 0, 0], ci }, q:Q0, x:a[0], y:a[1], s:F.s, L:0, ci, gl:0, ly:0, gr:0, cu:0, lit:"", o:1, z:0 }, o || {}); };
  /* fit world points into a box: { s, P(world) } */
  function fitWorld(pts, box, maxS){
    const Q = pts.map(prj), xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min(box.w / Math.max(1e-6, x1 - x0), box.h / Math.max(1e-6, y1 - y0), maxS || 1e9);
    const X = box.x + box.w / 2 - (x0 + x1) / 2 * s, Y = box.y + box.h / 2 + (y0 + y1) / 2 * s;
    return { s, x0:X + x0 * s, x1:X + x1 * s, y0:Y - y1 * s, y1:Y - y0 * s, P:p => { const q = prj(p); return [X + q[0] * s, Y - q[1] * s]; } };
  }
  function fitTo(pts, box, maxS){
    const b = bbox(pts), s = Math.min(box.w / Math.max(1e-6, b.x1 - b.x0), box.h / Math.max(1e-6, b.y1 - b.y0), maxS || 1e9), ox = box.x + (box.w - (b.x1 - b.x0) * s) / 2 - b.x0 * s, oy = box.y + (box.h - (b.y1 - b.y0) * s) / 2 + b.y1 * s;
    return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  const onB = (b, F) => (x, y, z) => F.P(toW(b, x, y, z));

  /* ---------------- lengths ---------------- */
  const both1 = (sp, key, a, b, n, h, o) => sp.push(sideLab(key, a, b, n, h, Object.assign({ c:COL.ink, off:G.u * .42, pri:5 }, o || {})));
  /* a radius (or a diameter) drawn in a circle */
  function radSp(sp, key, C, E, h, c, o){ const u = G.u, v = norm(sub2(E, C)), n = Math.abs(v[0]) > .3 ? [0, -1] : [1, 0]; sp.push(lnS(key + ":l", C, E, c, { sw:2.3, z:2 })); if(!(o && o.dia)) sp.push({ t:"dot", k:key + ":c", x:C[0], y:C[1], r:u * .17, c, o:1, z:3 }); both1(sp, key, C, E, n, h, Object.assign({ c, off:u * .2 }, o || {})); }
  /* the length of a prism, beside an edge at the side of the picture; pref "right" for a solid standing up, else the lowest one */
  function lenLab(sp, key, b, F, h, o){
    o = o || {}; const P = b.f.out, n = P.length, d2 = D2F(b.fr), p = onB(b, F), z0 = o.z0 || 0, z1 = o.z1 == null ? b.L : o.z1, V = P.map((a, i) => { const c = P[(i + 1) % n]; return (c[1] - a[1]) * d2[0] - (c[0] - a[0]) * d2[1] > VISN; }), up = b.fr === "up" || b.fr === "upS";
    const dz = MF[b.fr][2][2], cov = a => { for(let j = 1; j < 14; j++) if(inPoly(P, add2(a, mul2(d2, (b.L / 2) / dz * j / 14 + 1e-4)))) return true; return false; }, ok = P.map((a, i) => V[i] !== V[(i + n - 1) % n]), free = ok.map((x, i) => x && !cov(P[i])), use = free.some(Boolean) ? free : ok;
    let best = null; P.forEach((a, i) => { if(!use[i]) return; const A = p(a[0], a[1], z0), B = p(a[0], a[1], z1), m = mid(A, B), sc = up ? m[0] : m[1]; if(!best || sc > best.sc) best = { sc, A, B }; });
    if(!best) return; const e = norm(sub2(best.B, best.A)); let nn = [e[1], -e[0]]; if(up ? nn[0] < 0 : nn[1] < 0) nn = [-nn[0], -nn[1]];
    both1(sp, key, best.A, best.B, nn, h, o.o); return best;
  }
  /* a length on the end of a solid: outside it, unless a side of the solid is in the way */
  function capLab(sp, key, b, F, l, o){
    const p = onB(b, F), P = b.f.out, d2 = D2F(b.fr), A = p(l.p[0], l.p[1], b.L), B = p(l.q[0], l.q[1], b.L), e = norm(sub2(l.q, l.p)), m = mid(l.p, l.q), t = Math.max(1e-3, dist(l.p, l.q) * .01);
    let n2 = [e[1], -e[0]]; if(inPoly(P, [m[0] + n2[0] * t, m[1] + n2[1] * t])) n2 = [-n2[0], -n2[1]];
    if(l.dim) n2 = { l:[-1, 0], r:[1, 0], b:[0, -1], t:[0, 1] }[l.dim];
    const M = p(m[0], m[1], b.L), N = p(m[0] + n2[0], m[1] + n2[1], b.L), s = norm(sub2(B, A)); let n = [-s[1], s[0]]; if(dot2(n, sub2(N, M)) < 0) n = [-n[0], -n[1]];
    if(l.dim){ const h = l.txt || wU(l.v), w = txW(h, G.u * .98, "mt"), off = G.u * (b.fr === "side" && l.dim !== "b" ? 2.3 : 1.35) + (Math.abs(n[0]) > .7 ? Math.max(0, w / 2 - G.u * .9) : 0);
      /* a level line to the corner it measures to, when that corner isn't beside it */
      const j = l.dim === "l" || l.dim === "r" ? 1 : 0; [[l.p, A], [l.q, B]].forEach(([z, S1], i) => { const on = P.some((a, m1) => dist(a, z) < .01 || onSeg(z, a, P[(m1 + 1) % P.length])); if(on) return; const c = P.filter(a => Math.abs(a[j] - z[j]) < EPS).sort((a, c1) => dist(a, z) - dist(c1, z))[0]; if(c) sp.push(lnS(key + "g" + i, p(c[0], c[1], b.L), [S1[0] + n[0] * (off - G.u * .4), S1[1] + n[1] * (off - G.u * .4)], COL.soft, { sw:1.3, dash:"4 5", z:1 })); });
      sp.push({ t:"dim", k:key, x1:A[0] + n[0] * off, y1:A[1] + n[1] * off, x2:B[0] + n[0] * off, y2:B[1] + n[1] * off, nx:n[0], ny:n[1], h, fs:G.u * .98, c:l.c || COL.ink, o:1, z:3 }); return; }
    if(dot2(n2, d2) > VISN) n = [-n[0], -n[1]];
    both1(sp, key, A, B, n, l.txt || wU(l.v), Object.assign({ c:l.c || COL.ink, off:G.u * .34 }, o || {}));
  }
  /* the same length on a flat face */
  function flatLab(sp, key, l, F, out, o){
    const a = F.P(l.p), b = F.P(l.q), h = l.txt || wU(l.v), c = (l.c === "u" ? COL.unk : l.c) || COL.ink, u = G.u;
    if(l.dim){ const n = { l:[-1, 0], r:[1, 0], b:[0, 1], t:[0, -1] }[l.dim], w = txW(h, u * .98, "mt"), off = (l.far ? n[0] ? u * 3.9 : u * 2.6 : u * 1.35) + (n[0] ? Math.max(0, w / 2 - u * .9) : 0); sp.push({ t:"dim", k:key, x1:a[0] + n[0] * off, y1:a[1] + n[1] * off, x2:b[0] + n[0] * off, y2:b[1] + n[1] * off, nx:n[0], ny:n[1], h, fs:u * .98, c, o:1, z:3 }); return; }
    if(l.ins){ sp.push(lnS(key + ":l", a, b, COL.muted, { sw:2, dash:"6 5", z:2 })); const v = norm(sub2(b, a)), n = Math.abs(v[0]) > Math.abs(v[1]) ? [0, -1] : [1, 0]; both1(sp, key, a, b, n, h, { c, off:u * .32 }); return; }
    both1(sp, key, a, b, outDir(l.p, l.q, out), h, Object.assign({ c }, o || {}));
  }
  const tx = (sp, key, p, h, o) => sp.push(Object.assign({ t:"tx", k:key, x:p[0], y:p[1], h, fs:G.u * 1.1, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true, pri:4 }, o || {}));
  const pathS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:2.2, o:1, z:2 }, o || {});
  /* the angle at the centre of a part of a cylinder, on its top */
  function angLab(sp, key, b, F, a0, th, r, o){
    o = o || {}; const p = onB(b, F), k = Math.min(r * .34, G.u * 2.2 / F.s), u = G.u, c = o.c || COL.ink;
    if(Math.abs(th - 180) < .01) return; if(Math.abs(th - 90) < .01){ const A = arcPts(0, 0, k * .8, a0, a0 + 90, 1), B = A[1]; sp.push(pathS(key, [A[0], add2(A[0], B), B].map(z => p(z[0], z[1], b.L)), COL.line)); return; }
    if(th < 359.9) sp.push(pathS(key, arcPts(0, 0, k, a0, a0 + th, 24).map(z => p(z[0], z[1], b.L)), c));
    const m = (a0 + th / 2) * D2R, C = p(0, 0, b.L), A1 = p(k * Math.cos(m), k * Math.sin(m), b.L), dd = norm(sub2(A1, C)), z = th < 50 ? p(r * .62 * Math.cos(m), r * .62 * Math.sin(m), b.L) : add2(A1, mul2(dd, u * (Math.abs(dd[0]) > .7 ? 1.1 : .85))); const o1 = (f, g) => { const w = p(r * f * Math.cos(m + g), r * f * Math.sin(m + g), b.L); return { x:w[0], y:w[1] + u * .3 }; }; tx(sp, key + "t", [z[0], z[1] + u * .3], vs(th) + "°", { fs:u * .95, c, pri:4.9, alts:[o1(.8, 0), o1(1.2, 0), o1(1.45, .1), { x:C[0] - u * 1.2, y:C[1] + u * .3 }] });
  }

  /* ---------------- where the picture goes ---------------- */
  /* how far a slice has gone through (0 to 1) */
  const foldAt = k => { const f = S.fvs[ST[k].id]; return f != null ? f : S.tw || S.pr < 1 ? 0 : 1; };
  function boxAt(k, m){
    const r = resFor(k), u = G.u, a = Object.assign({ l:2.9, r:3.4, t:1.4, b:1.9 }, m || {}), x = u * a.l, y = u * a.t + r.top;
    return { x, y, w:Math.max(60, G.W - x - u * a.r - r.right), h:Math.max(60, G.H - y - u * a.b - r.bot) };
  }
  /* two pictures: side by side, or one above the other on a phone. f: how much the first one gets */
  function twoAt(k, f, m1, m2){
    const r = resFor(k), u = G.u, a = Object.assign({ l:3.2, r:1.6, t:1.6, b:2.3 }, m1 || {}), b = Object.assign({ l:1.4, r:3, t:1.4, b:1.9 }, m2 || {}), W = G.W - r.right, H = G.H - r.top - r.bot;
    const mk = (x, y, w, h, c) => ({ x:x + c.l * u, y:y + c.t * u, w:Math.max(50, w - (c.l + c.r) * u), h:Math.max(44, h - (c.t + c.b) * u) });
    return G.wide ? [mk(0, r.top, W * f, H, a), mk(W * f, r.top, W * (1 - f), H, b)] : [mk(0, r.top, W, H * .54, a), mk(0, r.top + H * .54, W, H * .46, b)];
  }

  /* ---------------- the pictures ---------------- */
  /* tab 1: a base with its lengths, standing up */
  function labs1(sp, b, F, v, o){
    if(v.labs === "none") return; o = o || {};
    const R = S.R, q = S.q, p = onB(b, F), k = o.k || 1, L = o.L == null ? b.L : o.L;
    if(R.r != null){ const D = q.giv === "d" && !v.rad, r = R.r * k, X = t => p(HX[0] * t, HX[1] * t, L); if(D) radSp(sp, "Lr", X(-r), X(r), wU(2 * r), COL.ink, { dia:true }); else radSp(sp, "Lr", X(0), X(r), wU(HIDE("v:r", r)), q.giv === "d" && !o.k ? COL.unk : COL.ink); }
    R.labs.forEach((l, i) => { const z = l.top ? L : 0, A = p(l.p[0] * k, l.p[1] * k, z), B = p(l.q[0] * k, l.q[1] * k, z), al = Math.abs(l.p[1] - l.q[1]) < EPS; both1(sp, "Lb" + i, A, B, l.top ? [0, -1] : al ? [-.25, 1] : [.6, .8], wU(l.v * k), l.top ? { off:G.u * .72 } : null); });
    /* a triangle or a trapezium: the two lengths meet at a right angle */
    if(R.ra){ const [x, y] = R.ra.map(z => z * k), m = Math.min(...R.labs.slice(0, 2).map(l => l.v)) * k * .17; sp.push(pathS("ra", [[x - m, y], [x - m, y + m], [x, y + m]].map(z => p(z[0], z[1], L)), COL.line)); }
  }
  const SC = {
    /* the whole solid, with its lengths */
    home(sp, box, v){
      const q = S.q, R = S.R;
      if(q.tab === 1){ const b = R.P[0], F = fitWorld(worldOf(R.P), box); G.HF = F; sp.push(prS("so", b, F), hidS("hd", b, F)); labs1(sp, b, F, v); if(v.labs !== "none") lenLab(sp, "Lh", b, F, wU(R.L)); return; }
      if(q.tab === 2){ const b = R.P[0], F = fitWorld(worldOf(R.P).concat(...R.labs.filter(l => l.dim).map(l => [toW(b, ...l.p, b.L), toW(b, ...l.q, b.L)])), box); G.HF = F; sp.push(prS("so", b, F), hidS("hd", b, F)); if(v.labs !== "none"){ R.labs.forEach((l, i) => capLab(sp, "Lc" + i, b, F, l)); lenLab(sp, "Lh", b, F, wU(R.L)); tick2(sp, b, F); } hitFaces(b, F); return; }
      if(q.tab === 3){ sec3(sp, box, v, {}); return; }
      if(R.s){ solid4(sp, R.P, R.s, box, v); return; }
      ctxPic(sp, box, v, R.C.cap ? R.m.max : null);
    },
    /* tab 1: the bottom layer, inside the whole solid */
    layer(sp, box, v){
      const R = S.R, b = R.P[0], F = fitWorld(worldOf(R.P), box), h = Math.min(1, R.L); sp.push(prS("so", b, F, { L:h, gr:1, cu:1, ly:1 }), hidS("hd", b, F, { L:h }), prS("gh", b, F, { gl:1, sw:1.6, ink:COL.soft, z:1 })); labs1(sp, b, F, v, { L:h });
      lenLab(sp, "Ll", b, F, wU(h), { z0:0, z1:h, o:{ c:COL.unk } });
    },
    stack(sp, box, v){ const R = S.R, b = R.P[0], F = fitWorld(worldOf(R.P), box); sp.push(prS("so", b, F, { gr:1, cu:1, ly:1 }), hidS("hd", b, F)); labs1(sp, b, F, v); lenLab(sp, "Lh", b, F, wU(R.L)); },
    trio(sp, box, v){
      const R = S.R, u = G.u, T = trioOf(), n = 3, A = exVal(R.A), F0 = sameArea(A), g = u * 1.2, w = (box.w - g * (n - 1)) / n, cap2 = u * 3, B = T.map((t, i) => ({ x:box.x + i * (w + g), y:box.y, w, h:box.h - cap2 })), P = T.map(t => PRI(t, F0[t], R.L, "up", null, { rect:1, tri:0, circ:2, L:3 }[t])), s = Math.min(...P.map((b, i) => fitWorld(worldOf([b]), B[i]).s));
      const hs = P.map((b, i) => { const F = fitWorld(worldOf([b]), B[i], s); return F.y1 - F.y0; }), base = box.y + (box.h - cap2 + Math.max(...hs)) / 2;
      P.forEach((b, i) => { const F = fitWorld(worldOf([b]), B[i], s); const dy = base - F.y1, F1 = { s:F.s, P:p => { const z = F.P(p); return [z[0], z[1] + dy]; } }; sp.push(prS("t" + i, b, F1, { ly:v.ly ? 1 : 0 }), hidS("th" + i, b, F1)); const c = [B[i].x + w / 2, base + u * 1.35], fs = Math.min(u * 1.02, w / 7.2); tx(sp, "tn" + i, c, "ABC"[i], { cls:"ui", fs:u * 1.1, c:FC[b.ci].d }); tx(sp, "ta" + i, [c[0], c[1] + u * 1.2], v.ly ? `${exTxt(R.V)} ${U3()}` : `base ${exTxt(R.A)} ${U2()}`, { fs, c:v.ly ? COL.ans : COL.ink }); });
    },
    /* sliders */
    live(sp, box, v){ const t = S.q.tab; t === 1 ? live1(sp, box) : t === 3 ? live3(sp, box) : t === 4 ? live4(sp, box) : ctxPic(sp, box, { labs:"none" }, liveInit().d, true); },
    /* tab 2: slices, cut three ways */
    slice(sp, box, v, k){ sliceSp(sp, k, v); },
    up(sp, box, v){
      const R = S.R, b0 = R.P[0], b = PRI("so", b0.f, R.L, STAND[b0.fr]), F = fitWorld(worldOf([b]), box); G.UP = { F, b };
      if(v.col) piecesSp(sp, b, R.W.parts, F, { ly:v.lay ? 1 : 0 }); else sp.push(prS("so", b, F, { ly:v.lay ? 1 : 0, gr:0 }));
      sp.push(hidS("hd", b, F)); lenLab(sp, "Lh", b, F, wU(R.L), { o:{ c:COL.ink } });
      if(v.tot && v.col){ /* the area of the end, in its roomiest place */ const r = roomy(R, b.f.out), c = onB(b, F)(r.p[0], r.p[1], b.L), h = HIDE("v:A", exTxt(R.A)) + " " + U2(), fs = clamp(r.r * F.s * .62, G.u * .7, G.u * 1.25); tx(sp, "At", [c[0], c[1] + fs * .34], h, { fs, pri:3 }); }
    },
    /* the uniform face, flat, beside its solid */
    flat(sp, box, v, k){ flatSp(sp, k, v); },
    /* tab 2: the pieces of the solid, pulled apart; tab 4: the upper solid lifted off */
    apart(sp, box, v){
      const R = S.R, u = G.u;
      if(S.q.tab === 2){
        const b = PRI("so", R.f, R.L, "front"), W = R.W, bb = bbox(b.f.out), g = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * .2, sh = W.parts.map(p => [p.gx * g, p.gy * g]), pts = []; W.parts.forEach((p, i) => p.pts.forEach(z => { pts.push(toW(b, z[0] + sh[i][0], z[1] + sh[i][1], 0), toW(b, z[0] + sh[i][0], z[1] + sh[i][1], b.L)); }));
        const F = fitWorld(pts, box); piecesSp(sp, b, W.parts, F, { sh });
        W.parts.forEach((p, i) => { const c = cenOf(p.pts), z = F.P(toW(b, c[0] + sh[i][0], c[1] + sh[i][1], b.L)), pb = bbox(p.pts), t = vs(rx(p.area.a * R.L)) + " " + U3(), fs = clamp(Math.min((pb.x1 - pb.x0) * F.s * .8 / txW(t, 1, "mt"), (pb.y1 - pb.y0) * F.s * .36), u * .62, u * 1.25); tx(sp, "Vp" + i, [z[0], z[1] + fs * .34], HIDE("v:p" + i, t), { fs, c:FC[PCI[i % PCI.length]].d, pri:4 }); });
        return;
      }
      solid4(sp, R.P, R.s, box, v, { lift:.34 });
    },
    /* tab 3: the rest of the cylinder, as glass; tab 4: the hole filled in */
    whole(sp, box, v){
      const R = S.R;
      if(S.q.tab === 3){ sec3(sp, box, v, { rest:true }); return; }
      const w = R.D.whole(R.s), F = fitWorld(worldOf([w]), box), c = R.D.core(R.s); G.HF = F; sp.push(prS("all", w, F), hidS("hd", w, F)); labs4(sp, R.s, F, Object.assign({}, v, { noR:true })); volT(sp, "all", w, F, HIDE("v:w", exTxt(R.wV)), 1);
    },
    core(sp, box, v){
      const R = S.R, s = R.s, b = R.P[0], c = R.D.core(s), half = s.k === "pipe" ? s.R : Math.hypot(s.w, s.d) / 2 * .98, D = half + s.r + Math.max(half, s.r) * .55, c2 = Object.assign({}, c, { at:[HX[0] * D, HX[1] * D, 0] }), F = fitWorld(worldOf([b, c2]), box), up = F.P([0, 0, s.h * 1.02]);
      sp.push(prS("all", b, F), hidS("hd", b, F), prS("core", c2, F, { from:{ x:up[0], y:up[1], o:0 } }), hidS("hc", c2, F));
      labs4(sp, s, F, Object.assign({}, v, { noR:s.k === "bh" })); lenLab(sp, "Ch", c2, F, wU(s.h)); const C = F.P([c2.at[0], c2.at[1], s.h]), E = F.P([c2.at[0] + HX[0] * s.r, c2.at[1] + HX[1] * s.r, s.h]); radSp(sp, "Cr", C, E, wU(s.r), COL.cD);
      volT(sp, "all", b, F, HIDE("v:w", exTxt(R.wV)), 1, "before"); volT(sp, "core", c2, F, HIDE("v:h", exTxt(R.hV)), 2);
    },
    halfhole(sp, box){ const s = Object.assign({}, S.R.s, { r:S.R.s.R / 2 }), b = SOL.pipe.parts(s)[0], F = fitWorld(worldOf([b]), box); sp.push(prS("all", b, F), hidS("hd", b, F)); const p = onB(b, F), X = t => p(HX[0] * t, HX[1] * t, s.h); radSp(sp, "LR", X(0), X(s.R), "R", COL.ink, { t:.76 }); radSp(sp, "Lr", X(0), X(-s.r), "½ R", COL.cD); },
    /* tab 4: a solid with no uniform face, sliced from above */
    level(sp, box, v, k){ levelSp(sp, k, v, box); },
    /* tab 5: water */
    water(sp, box, v){ ctxPic(sp, box, v, S.R.m.lvT); },
    half(sp, box, v){ ctxPic(sp, box, { labs:"none" }, S.R.m.max / 2); },
    cube1(sp, box){ cubeSp(sp, box, false); }, cube(sp, box){ cubeSp(sp, box, true); }
  };
  const trioOf = () => { const b = { rect:"rect", tri:"tri", trap:"L", circ:"circ" }[S.q.b]; return [b].concat(["circ", "tri", "rect", "L"].filter(x => x !== b)).slice(0, 3); };
  const tick2 = (sp, b, F) => { const R = S.R, p = onB(b, F); if(R.B.ticks) R.B.ticks.forEach((t, i) => tick(sp, "tk" + i, p(t[0][0], t[0][1], b.L), p(t[1][0], t[1][1], b.L))); };
  /* the faces of a lying solid that can be clicked */
  function hitFaces(b, F){
    const P = b.f.out, n = P.length, d2 = D2F(b.fr), p = onB(b, F), I = []; P.forEach((a, i) => { const c = P[(i + 1) % n], l = dist(a, c), nn = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; if(dot2(nn, d2) > VISN) I.push({ i, pts:[a, c], nn }); });
    farFirst(I, d2).forEach(z => { const { i, pts:[a, c], nn } = I[z]; G.hit.push({ id:"s" + i, d:Math.abs(nn[0]) > Math.abs(nn[1]) ? "x" : "y", P:[p(a[0], a[1], 0), p(c[0], c[1], 0), p(c[0], c[1], b.L), p(a[0], a[1], b.L)] }); });
    G.hit.push({ id:"cap", d:"z", P:P.map(a => p(a[0], a[1], b.L)) });
  }
  /* prisms that share a face's cuts, furthest first. o.sh: how far each has moved in the plane of the face */
  function piecesSp(sp, b, parts, F, o){
    o = o || {}; const ps = cutPrism(b, parts), pts = parts.map((p, i) => o.sh ? p.pts.map(z => add2(z, o.sh[i])) : p.pts);
    farFirst(pts.map(x => ({ pts:x })), D2F(b.fr)).forEach(i => { const x = prS("p" + i, ps[i], F, { pc:true, ox:o.sh ? o.sh[i][0] : 0, oy:o.sh ? o.sh[i][1] : 0, ly:o.ly || 0, lit:o.hi ? o.hi.includes(i) ? "hi" : "dim" : "", ci:parts[i].k === "none" ? (o.one ? 1 : 6) : ps[i].ci }); if(o.sh){ const a = F.P(toW(b, o.sh[i][0], o.sh[i][1], 0)); x.x = a[0]; x.y = a[1]; } if(o.pre) x.k = o.pre + i; sp.push(x); });
  }
  /* the roomiest spot in a face, for its area */
  function roomy(R, P){
    if(R._rm && R._rm.P === P) return R._rm; const b = bbox(P), D = (p, a, c) => { const d = sub2(c, a), t = clamp(dot2(sub2(p, a), d) / (dot2(d, d) || 1), 0, 1); return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t]); }, c = cenOf(P), big = Math.max(b.x1 - b.x0, b.y1 - b.y0); let best = { p:c, r:-1 };
    for(let i = 1; i < 24; i++) for(let j = 1; j < 24; j++){ const p = [b.x0 + (b.x1 - b.x0) * i / 24, b.y0 + (b.y1 - b.y0) * j / 24]; if(!inPoly(P, p)) continue; let m = 1e9; P.forEach((a, z) => { m = Math.min(m, D(p, a, P[(z + 1) % P.length])); }); m -= dist(p, c) / big * .01; if(m > best.r) best = { p, r:m }; }
    best.P = P; return (R._rm = best);
  }
  /* a volume, written beside a solid */
  function volT(sp, key, b, F, t, ci, was){
    const Z = worldOf([b]).map(z => F.P(z)), x = (Math.min(...Z.map(z => z[0])) + Math.max(...Z.map(z => z[0]))) / 2, y = Math.max(...Z.map(z => z[1])) + G.u * 2.3, v = ST[S.step] ? ST[S.step].v : {}; if(!v.known || !v.known.includes(key)) return;
    tx(sp, "V" + key, [x, Math.min(y, G.H - G.u * .4)], (was ? "before the hole: " : "") + t + " " + U3(), { fs:G.u * 1.15, c:FC[ci].d, pri:6 });
  }

  /* ---------------- tab 2: slices ---------------- */
  const SLICES = [.1, .3, .5, .7, .9];
  /* one slice across the solid at t (0 to 1) of the way through: the thin prisms to draw, and its flat shape */
  function sliceOf(b, d, t, th){
    const bb = bbox(b.f.out), L = b.L;
    if(d === "z"){ const z = clamp(1 - t, 0, 1) * (L - th); return { P:[Object.assign({}, b, { L:th, at:toW(b, 0, 0, z) })], flat:[b.f.out] }; }
    const ax = d === "x" ? 0 : 1, lo = ax ? bb.y0 : bb.x0, hi = ax ? bb.y1 : bb.x1, t1 = d === "x" && b.fr === "side" ? t : 1 - t, c = lo + (hi - lo - th) * t1, I = spans(b.f.out, ax, c + th / 2);
    return { P:I.map(([u, w]) => { const f = ax ? rectF(u, c, w, c + th) : rectF(c, u, c + th, w); return Object.assign({}, b, { f }); }), flat:I.map(([u, w]) => ax ? [[u, 0], [w, 0], [w, L], [u, L]] : [[0, u], [L, u], [L, w], [0, w]]) };
  }
  function sliceSp(sp, k, v){
    const R = S.R, b = R.P[0], u = G.u, live = k === S.step && ST[k].id === "slice", L = live ? liveInit() : { d:v.dir || "z" }, r = resFor(k), sH = G.wide ? clamp(G.H * .24, u * 4.6, u * 7.5) : G.H * .2, box = { x:u * 2.2, y:r.top + u * 1.2, w:G.W - u * 4.4, h:Math.max(60, G.H - r.top - sH - u * 2.6) }, F = fitWorld(worldOf(R.P), box), t = live ? foldAt(k) : 1;
    const bb = bbox(b.f.out), th = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0, b.L) * .035, X = sliceOf(b, L.d, t, th);
    sp.push(hidS("hd", b, F)); const d2 = D2F(b.fr); farFirst(X.P.map(p => ({ pts:p.f.out })), d2).forEach(i => sp.push(prS("sl" + i, X.P[i], F, { ci:0, kk:.72 }))); sp.push(prS("so", b, F, { gl:.94, sw:1.8 }));
    /* the slices so far, laid flat in a row */
    const all = SLICES.map(s => sliceOf(b, L.d, s, th).flat), B = bbox([].concat(...all.map(a => [].concat(...a)))), cw = (G.W - u * 3) / 5, s = Math.min((cw - u * 1.2) / (B.x1 - B.x0), (sH - u * 1.1) / (B.y1 - B.y0)), y0 = G.H - u * .5;
    sp.push(pgS("tray", [[u * .8, y0 - sH + u * .2], [G.W - u * .8, y0 - sH + u * .2], [G.W - u * .8, y0], [u * .8, y0]], { fill:"#f8fafc", c:"#e2e8f0", sw:1.4 }));
    SLICES.forEach((x, i) => { const cx = u * 1.5 + cw * (i + .5), ox = cx - (B.x0 + B.x1) / 2 * s, oy = y0 - (sH - (B.y1 - B.y0) * s) / 2 + B.y0 * s + u * .1, on = t >= x - 1e-6; all[i].forEach((P, j) => sp.push(pgS("tr" + i + "_" + j, P.map(p => [ox + p[0] * s, oy - p[1] * s]), on ? { fill:mixW(FC[0].c, .45, 1), c:FC[0].d, sw:2, z:1 } : { fill:"none", c:"#cbd5e1", sw:1.4, dash:"5 5", z:1 }))); });
  }
  function levelSp(sp, k, v, box){
    const R = S.R, P = R.P, u = G.u, live = k === S.step, t = live ? foldAt(k) : 1, H = P[0].L + P[1].L, th = H * .04, z = (H - th) * t, F = fitWorld(worldOf(P), box), low = z < P[0].L - th / 2, b = low ? P[0] : P[1], sl = Object.assign({}, b, { L:th, at:[0, 0, z] });
    sp.push(hidS("hd", P[0], F)); if(!low) sp.push(prS("low", P[0], F, { gl:.94, sw:1.8 }), prS("sl", sl, F, { ci:0, kk:.72 }), prS("up", P[1], F, { gl:.94, sw:1.8 })); else sp.push(prS("sl", sl, F, { ci:1, kk:.72 }), prS("low", P[0], F, { gl:.94, sw:1.8 }), prS("up", P[1], F, { gl:.94, sw:1.8 }));
  }

  /* ---------------- the uniform face, flat, with its solid beside it ---------------- */
  /* parts [{ f, ci }], labs, and r (a radius), ring, ang; b: the solid it came from */
  function flatModel(k){
    const R = S.R, q = S.q, st = ST[k];
    if(q.tab === 2){ const cutting = st.id === "cut" && !q.way, L = cutting ? cutUp(R.f.out, S.cuts) : R.W.parts, one = cutting && !S.cuts.length; return { W:L, one, parts:L.map((p, i) => ({ f:P0F(p.pts), ci:p.k === "none" ? (one ? 1 : 6) : PCI[i % PCI.length], p })), labs:R.labs, out:R.f.out, b:PRI("so", R.f, R.L, STAND[R.P[0].fr]), miss:R.W.miss, ticks:R.B.ticks }; }
    if(R.m) return Object.assign({ out:R.m.flat.parts.length > 1 ? R.P[0].f.out : R.m.flat.parts[0].f.out, b:null }, R.m.flat);
    const s = R.s;
    if(s.k === "hb" || s.k === "tb"){ const r = s.w / 2, top = s.k === "hb" ? faceOf([{ arc:[r, s.H, r, 0, 180] }]) : faceOf([[0, s.H], [s.w, s.H], [r, s.H + s.t]]); return { parts:[{ f:rectF(0, 0, s.w, s.H), ci:1, a:R.a1 }, { f:top, ci:0, a:R.a2 }], out:rectPts(0, 0, s.w, s.H), labs:[lab([0, 0], [s.w, 0], s.w), lab([0, 0], [0, s.H], s.H)].concat(s.k === "tb" ? [lab([r, s.H], [r, s.H + s.t], s.t, { ins:true })] : []), rl:s.k === "hb" ? [[r, s.H], [s.w, s.H], r] : null }; }
    return { parts:[{ f:R.P[0].f, ci:1 }], out:R.P[0].f.out, labs:s.k === "bh" ? [lab([-s.w / 2, -s.d / 2], [s.w / 2, -s.d / 2], s.w), lab([-s.w / 2, -s.d / 2], [-s.w / 2, s.d / 2], s.d)] : [], ring:s.k === "pipe" ? [s.R, s.r] : null, rl:s.k === "bh" ? [[0, 0], [s.r, 0], s.r] : null };
  }
  function flatSp(sp, k, v){
    const R = S.R, q = S.q, u = G.u, M = flatModel(k), dl = M.labs.some(l => l.dim === "l"), dr = M.labs.some(l => l.dim === "r"), far = {}; if(M.miss && v.found) M.labs.forEach((l, i) => { if(l.dim) return; const ax = Math.abs(l.p[0] - l.q[0]) < EPS ? "y" : "x", j = ax === "y" ? 1 : 0, lo = Math.min(l.p[j], l.q[j]), hi = Math.max(l.p[j], l.q[j]), at = l.p[1 - j]; if(M.W.some(p => p.dims.some(d => !d.given && !d.ins && d.ax === ax && d.lo > lo - EPS && d.hi < hi + EPS && Math.abs(d.p[1 - j] - at) < EPS))){ const n = outDir(l.p, l.q, M.out); far[i] = ax === "y" ? n[0] < 0 ? "l" : "r" : n[1] > 0 ? "b" : "t"; } });
    const fs1 = z => Object.values(far).includes(z), [A, B] = twoAt(k, q.tab === 5 ? .52 : .56, { l:dl ? 4.6 : fs1("l") ? 7 : 3.4, r:dr ? 4.4 : fs1("r") ? 6.4 : 2.6, b:M.labs.some(l => l.dim === "b") ? 3 : fs1("b") ? 3.7 : 2.2, t:fs1("t") ? 3.2 : 1.6 }, {}), pts = [].concat(...M.parts.map(p => p.f.out)), F = fitTo(pts, A); G.F = F;
    const cap = G.UP && q.tab === 2 ? (() => { const { F:U, b } = G.UP, a = U.P(toW(b, 0, 0, b.L)); return { q:QF[b.fr], x:a[0], y:a[1], s:U.s, o:1 }; })() : { o:0 };
    const sq = v.aT && !(q.tab === 2 && ST[k].id === "area") ? 0 : 0;
    M.parts.forEach((p, i) => { const x = flS("f" + i, p.f, F, p.ci, { lit:v.hi ? v.hi.includes(i) ? "hi" : "dim" : "", from:cap }); sp.push(x); });
    M.labs.forEach((l, i) => flatLab(sp, "Lc" + i, far[i] ? Object.assign({}, l, { dim:far[i], far:true }) : l, F, M.out));
    if(M.ticks) M.ticks.forEach((t, i) => tick(sp, "tk" + i, F.P(t[0]), F.P(t[1])));
    if(M.miss && v.found){ const seen = []; M.W.forEach((p, i) => p.dims.forEach(d => { if(d.given || seen.some(s => s.ax === d.ax && Math.abs(s.lo - d.lo) < EPS && Math.abs(s.hi - d.hi) < EPS)) return; seen.push(d); const h = wU(HIDE("v:miss", d.v)); if(d.ins) flatLab(sp, "Dm" + i + d.ax + d.r, { p:d.p, q:d.q, ins:true, txt:h, c:"u" }, F, p.pts); else both1(sp, "Dm" + i + d.ax + d.r, F.P(d.p), F.P(d.q), outDir(d.p, d.q, p.pts), h, { c:COL.unk, pri:4.5 }); })); }
    if(M.W && v.found) M.W.forEach((p, i) => p.dims.forEach(d => { if(d.given && d.ins) sp.push(lnS("Di" + i + d.r, F.P(d.p), F.P(d.q), COL.muted, { sw:2, dash:"6 5", z:2 })); }));
    if(M.r != null && M.r !== undefined && q.r != null){ const D = q.giv === "d" && !v.rad; if(D) radSp(sp, "Lr", F.P([-M.r, 0]), F.P([M.r, 0]), wU(2 * M.r), COL.ink, { dia:true }); else radSp(sp, "Lr", F.P([0, 0]), F.P([M.r, 0]), wU(HIDE("v:r", M.r)), q.giv === "d" ? COL.unk : COL.ink); }
    if(M.rl) radSp(sp, "Lr", F.P(M.rl[0]), F.P(M.rl[1]), wU(M.rl[2]), COL.ink);
    if(M.ring){ radSp(sp, "LR", F.P([0, 0]), F.P([M.ring[0], 0]), wU(M.ring[0]), COL.ink, { t:.5 + M.ring[1] / M.ring[0] / 2 }); const e = [-M.ring[1] * .7071, M.ring[1] * .7071]; radSp(sp, "Lr", F.P([0, 0]), F.P(e), wU(M.ring[1]), COL.cD, { t:.55 }); }
    if(M.ang){ const [a0, th] = M.ang, C = F.P([0, 0]), rr = Math.min(u * 1.7, dist(F.P(arcPts(0, 0, q.r, 0, 0, 1)[0]), C) * .3), am = (a0 + th / 2) * D2R; if(th !== 90) sp.push(pathS("ang", arcPts(0, 0, rr / F.s, a0, a0 + th, 20).map(z => F.P(z)), COL.ink)); tx(sp, "angt", [C[0] + (rr + u) * Math.cos(am), C[1] - (rr + u) * Math.sin(am) + u * .3], th + "°", { fs:u * .95, pri:5 }); }
    /* names and areas */
    if(M.W) M.W.forEach((p, i) => { if(M.one || p.k === "none") return; const b = bbox(p.pts), c = F.P(cenOf(p.pts)), kn = v.known.includes(i), t = kn ? HIDE("v:p" + i, exTxt(p.area)) + " " + U2() : p.nm || "A" + NUMN[i + 1], wd = (b.x1 - b.x0) * F.s * (p.k === "tri" ? .5 : .86), hg = (b.y1 - b.y0) * F.s * (p.k === "tri" ? .5 : .8), hl = v.found && p.dims.find(d => d.ins), fs = clamp(Math.min(wd / txW(t, 1, "mt"), hg * .5), u * .62, u * 1.3); if(hl && hl.ax === "y" && p.k === "tri") c[0] -= wd * .32; if(hl && hl.ax === "x") c[1] += fs * .85; const y0 = c[1] + fs * .34; tx(sp, "N" + i, [c[0], y0], t, { fs, c:FC[PCI[i % PCI.length]].d, pri:3, alts:[.12, .2, .28, -.12, -.2, -.28].map(z => ({ x:c[0] + wd * z })).concat([.9, -.9].map(z => ({ y:y0 + fs * z }))) }); });
    else if((v.aT || v.tot) && M.parts.length > 1) M.parts.forEach((p, i) => { const b = bbox(p.f.out), tri = p.f.out.length === 3, c = F.P(cenOf(p.f.out)), t = HIDE("v:A", exTxt(p.a)) + " " + U2(), wd = (b.x1 - b.x0) * F.s * (tri ? .38 : .84), fs = clamp(Math.min(wd / txW(t, 1, "mt"), (b.y1 - b.y0) * F.s * .4), u * .62, u * 1.35); if(tri) c[0] -= (b.x1 - b.x0) * F.s * .17; const y0 = c[1] + fs * .34; tx(sp, "At" + i, [c[0], y0], t, { fs, c:FC[p.ci].d, pri:3, alts:[-.6, .7, -1].map(z => ({ y:y0 + fs * z })), drop:true }); });
    else if((v.aT || v.tot) && !(M.rl && M.labs.length)){ const r = roomy(R, M.out), c = F.P(r.p), t = HIDE("v:A", exTxt(R.A)) + " " + U2(); let fs = clamp(Math.min(r.r * F.s * .7, r.r * F.s * 2.1 / txW(t, 1, "mt")), u * .8, u * 1.5), y = c[1] + fs * .34; if(M.ring || M.ang || M.rl && !M.parts[1]){ const b = bbox(pts); c[0] = F.P([(b.x0 + b.x1) / 2, 0])[0]; y = F.P([0, b.y0])[1] + u * (M.labs.length ? 2.9 : 1.6); fs = u * 1.25; } else if(M.r != null) y += u * 1; else if(M.labs.some(l => l.ins)){ const b = bbox(M.out), w = (b.x1 - b.x0) * F.s; fs = clamp(w * .3 / txW(t, 1, "mt"), u * .7, u * 1.3); c[0] = F.P([(b.x0 + b.x1) / 2, 0])[0] - w * .19; } tx(sp, "At", [c[0], Math.min(y, G.H - u * .3)], t, { fs, c:M.parts.length > 1 ? COL.ink : FC[1].d, pri:3 }); }
    /* its solid */
    if(q.tab === 2){ const Fs = fitWorld(worldOf([M.b]), B); piecesSp(sp, M.b, M.W, Fs, { one:M.one, hi:v.hi }); sp.push(hidS("hd", M.b, Fs)); lenLab(sp, "Lh", M.b, Fs, wU(R.L)); }
    else if(q.tab === 5) ctxPic(sp, B, { labs:"L" }, R.C.cap ? R.m.lvT : null);
    else { const Fs = fitWorld(worldOf(R.P), B); R.P.forEach(b => sp.push(prS(b.id, b, Fs))); hid4(sp, R.P, Fs); if(R.D.one) lenLab(sp, "Lh", R.P[0], Fs, wU(R.L)); else lenLab(sp, "Lh", R.P[0], Fs, wU(R.L)); }
    if(k === S.step && ST[k].id === "cut") cutLines(sp);
  }
  /* the dotted lines you can cut along */
  function cutLines(sp){
    const F = G.F, u = G.u, done = S.q.way ? S.q.way.cuts || [] : S.cuts; done.forEach((h, i) => sp.push(lnS("dn" + i, F.P(h.p), F.P(h.q), COL.ink, { sw:3, z:2 }))); G.cutHit = []; if(S.q.way) return;
    openCuts(S.R.f.out, S.cuts).forEach((h, i) => { const a = F.P(h.p), b = F.P(h.q), on = i === S.hov || i === S.sel; G.cutHit.push([a, b]); sp.push(lnS("ct" + i, a, b, on ? COL.unk : COL.line, { sw:on ? 4.4 : 2.6, dash:on ? "" : "3 7", z:2 })); });
  }

  /* ---------------- tab 3: part of a cylinder ---------------- */
  /* the radius along the straight side of a sector: its length goes under it, on the side where the angle isn't */
  function radOut(sp, key, C, E, h, c){ const d = norm(sub2(E, C)), n = [-d[1], d[0]]; both1(sp, key, C, E, n, h, { c, off:G.u * .3 }); }
  function sec3(sp, box, v, o){
    const R = S.R, q = S.q, b = R.P[0], u = G.u, all = PRI("al", cirF(q.r), q.h, "up", [0, 0, 0]), F = fitWorld(worldOf([o.rest ? all : b]), box), p = onB(b, F), a0 = SA0(q.th); G.HF = F;
    sp.push(prS("so", b, F, { ly:v.lay ? 1 : 0 }), hidS("hd", b, F));
    sp.push(prS("rest", PRI("rest", secF(q.r, a0 + q.th, a0 + 360), q.h, "up", [0, 0, 0], 6), F, { gl:o.rest ? .72 : 1, o:o.rest ? 1 : 0, sw:1.6, ink:COL.muted, z:1 }));
    if(v.labs === "none") return;
    const top = z => p(q.r * Math.cos(z * D2R), q.r * Math.sin(z * D2R), q.h), D = q.giv === "d" && !v.rad, C = p(0, 0, q.h);
    if(D) radSp(sp, "Lr", top(a0), top(a0 + 180), wU(2 * q.r), COL.ink, { dia:true }); else { const c = q.giv === "d" ? COL.unk : COL.ink; radSp(sp, "Lr", C, top(a0), "", c); radOut(sp, "Lrt", C, top(a0), wU(HIDE("v:r", q.r)), c); }
    if(q.th !== 180) angLab(sp, "ang", b, F, a0, q.th, q.r); if(o.rest) lenLab(sp, "Lh", all, F, wU(q.h)); else lenLab(sp, "Lh", b, F, wU(q.h));
    if(v.aT && q.th >= 50){ const at = (f, k) => { const m = a0 + q.th * f, c = p(q.r * k * Math.cos(m * D2R), q.r * k * Math.sin(m * D2R), q.h); return { x:c[0], y:c[1] + u * .3 }; }, z = at(q.th > 180 ? .8 : .5, .62); tx(sp, "At", [z.x, z.y], HIDE("v:A", exTxt(R.A)) + " " + U2(), { fs:u * 1.05, c:FC[1].d, pri:4, alts:[[.5, .74], [.3, .7], [.7, .7], [.22, .72], [.78, .72], [.5, .86]].map(a => at(...a)), drop:true }); }
  }
  function live3(sp, box){
    const L = liveInit(), q = S.q, u = G.u, a0 = SA0(q.th), b = PRI("so", secF(L.r, a0, a0 + L.th), L.h, "up", [0, 0, 0]), F = fitWorld(worldOf([PRI("m", cirF(2 * q.r), q.h, "up", [0, 0, 0]), PRI("m", cirF(q.r), 2 * q.h, "up", [0, 0, 0]), PRI("m", cirF(L.r), L.h, "up", [0, 0, 0])]), box), p = onB(b, F), e = a => p(L.r * Math.cos(a * D2R), L.r * Math.sin(a * D2R), L.h);
    sp.push(prS("so", b, F), hidS("hd", b, F)); if(L.th < 359.9) sp.push(prS("rest", PRI("rest", secF(L.r, a0 + L.th, a0 + 360), L.h, "up", [0, 0, 0], 6), F, { gl:.86, sw:1.4, ink:COL.soft, z:1 }));
    radSp(sp, "Lr", p(0, 0, L.h), e(a0), "", COL.ink); radOut(sp, "Lrt", p(0, 0, L.h), e(a0), wU(L.r), COL.ink); angLab(sp, "ang", b, F, a0, L.th, L.r, { c:COL.unk }); const h = e(a0 + L.th); sp.push({ t:"hdl", k:"h", x:h[0], y:h[1], r:u * .42, c:COL.unk, o:1, z:4 }); G.lv = { F, a0 };
  }

  /* ---------------- tab 4: solids joined, and solids with a hole ---------------- */
  function hid4(sp, P, F, mv){ P.forEach((b, i) => { if(i === 0) sp.push(hidS("hd", b, F)); else if(mv) sp.push(hidS("hu", mv, F)); }); }
  const extH = s => s.k === "hb" ? s.H + s.w / 2 : s.k === "tb" ? s.H + s.t : s.k === "pipe" || s.k === "bh" ? s.h : s.H + s.h;
  function solid4(sp, P, s, box, v, o){
    o = o || {}; const g = o.lift ? extH(s) * o.lift : 0, P1 = P.map((b, i) => i && g ? Object.assign({}, b, { at:[b.at[0], b.at[1], b.at[2] + g] }) : b), F = fitWorld(worldOf(P1), box), lit = b => v.hi ? v.hi.includes(b.id) ? "hi" : "dim" : ""; G.HF = F;
    P1.forEach((b, i) => { sp.push(prS(b.id, b, F, { lit:lit(b) })); if(!i) sp.push(hidS("hd", b, F)); }); if(g) sp.push(hidS("hu", P1[1], F));
    labs4(sp, s, F, v, g);
    if(o.lift) P1.forEach((b, i) => { if(!v.known.includes(b.id)) return; const Z = worldOf([b]).map(z => F.P(z)), all = worldOf(P1).map(z => F.P(z)), x = Math.min(...all.map(z => z[0])) - G.u * .7, y = (Math.min(...Z.map(z => z[1])) + Math.max(...Z.map(z => z[1]))) / 2, t = HIDE(i ? "v:u" : "v:l", exTxt(i ? S.R.uV : S.R.lV)) + " " + U3(); tx(sp, "V" + b.id, [x, y], t, { a:"end", fs:G.u * 1.15, c:FC[b.ci].d, pri:6 }); });
  }
  function labs4(sp, s, F, v, lift){
    if(v.labs === "none") return; const u = G.u, m = lift || 0, P = F.P, fs = u * .98, X = (r, z) => [HX[0] * r, HX[1] * r, z], up = (key, r, z0, z1, h) => both1(sp, "L" + key, P(X(r, z0)), P(X(r, z1)), [1, 0], h, { off:u * .45 }), rr = (key, r, z, c, left) => radSp(sp, "L" + key, P(X(0, z)), P(X(left ? -r : r, z)), wU(r), c || COL.ink, { fs });
    const box = (w, d, H) => { const A = P([-w / 2, -d / 2, 0]), B = P([w / 2, -d / 2, 0]), C = P([w / 2, d / 2, 0]), Ct = P([w / 2, d / 2, H]); both1(sp, "Lw", A, B, [-.25, 1], wU(w)); both1(sp, "Ld", B, C, [.6, .8], wU(d)); both1(sp, "LH", C, Ct, [1, 0], wU(H)); };
    if(s.k === "cb"){ box(s.w, s.d, s.H); rr("r", s.r, s.H + s.h + m); up("h", s.r, s.H + m, s.H + s.h + m, wU(s.h)); }
    if(s.k === "cc"){ rr("r", s.r, s.H + s.h + m); up("h", s.r, s.H + m, s.H + s.h + m, wU(s.h)); up("H", s.R, 0, s.H, wU(s.H)); radSp(sp, "LR", P([0, 0, s.H]), P([-HX[0] * s.R, -HX[1] * s.R, s.H]), wU(s.R), COL.ink, { t:m ? .5 : .82 }); }
    if(s.k === "hb"){ box(s.w, s.d, s.H); if(m || v.rad2) radSp(sp, "Lr", P([0, -s.d / 2, s.H + m]), P([s.w / 2, -s.d / 2, s.H + m]), wU(s.w / 2), COL.unk); }
    if(s.k === "tb"){ box(s.w, s.d, s.H); const a = P([0, -s.d / 2, s.H + m]), b = P([0, -s.d / 2, s.H + s.t + m]); sp.push(lnS("Ltl", a, b, COL.muted, { sw:2, dash:"6 5", z:2 })); both1(sp, "Lt", a, b, [1, 0], wU(s.t), { off:u * .25 }); }
    if(s.k === "pipe"){ rr("R", s.R, s.h); if(!v.noR) rr("r", s.r, s.h, COL.cD, true); up("h", s.R, 0, s.h, wU(s.h)); }
    if(s.k === "bh"){ box(s.w, s.d, s.h); if(!v.noR) rr("r", s.r, s.h, COL.cD); }
  }
  function live4(sp, box){
    const L = liveInit(), s = S.R.s, s1 = Object.assign({}, s, L.p), mx = Object.assign({}, s, L.mx), D = SOL[s.k], P = D.parts(s1), F = fitWorld(worldOf(D.parts(mx)), box);
    P.forEach((b, i) => { sp.push(prS(b.id, b, F)); if(!i) sp.push(hidS("hd", b, F)); }); labs4(sp, s1, F, { labs:"solid" });
  }

  /* ---------------- tab 1: sliders ---------------- */
  function live1(sp, box){
    const L = liveInit(), R = S.R, f = scaleF(R.f, L.m), b = PRI("so", f, L.h, "up"), F = fitWorld(worldOf([PRI("m", scaleF(R.f, 2), R.L, "up"), PRI("m", R.f, 2 * R.L, "up"), b]), box), b1 = b;
    sp.push(prS("so", b1, F, { gr:1, cu:1, ly:1 }), hidS("hd", b1, F)); labs1(sp, b1, F, { rad:true }, { k:L.m, L:L.h }); lenLab(sp, "Lh", b1, F, wU(L.h), { o:{ c:COL.unk } });
  }

  /* ---------------- tab 5: the object in the question ---------------- */
  /* d: how deep the water is (as a real length); null for a solid thing */
  function ctxPic(sp, box, v, d, live){
    const R = S.R, m = R.m, q = S.q, u = G.u, b = m.P[0], F = fitWorld(worldOf(m.P), box), P = onB(b, F), up = b.fr === "up", y = d == null ? null : d * m.k + (m.off || 0); G.HF = F;
    if(m.glass){ const w = Object.assign({}, b, { ci:1 }); sp.push(hidS("hd", b, F)); if(d > 1e-6) sp.push(prS("wa", w, F, up ? { L:d, kk:.5, sw:1.6, ink:"#1d4ed8" } : { lv:y, kk:.5, sw:1.6, ink:"#1d4ed8" })); sp.push(prS("so", b, F, { gl:.985 })); }
    else sp.push(prS("so", b, F), hidS("hd", b, F));
    if(v.labs === "none") return; const lenId = { pool:"w", tank:"h", fish:"h", trough:"h", feed:"d", skip:"d", steps:"d", pipe:"h", shed:"d", cheese:"h" }[q.c], only = v.labs === "L";
    const deep = (v.st === "water" || only) && m.level;
    m.labs(P).forEach(([id, a, e, n, h, ins]) => { if(only && id !== lenId) return; if(a === "len"){ lenLab(sp, "L" + id, b, F, wU(e)); return; } if(deep && ["a", "D"].includes(id)) return; if(deep && q.c === "fish" && id === "h"){ const g = P(q.w, q.d, m.lvT); both1(sp, "Lh", a, g, n, wU(HIDE("v:miss", m.lvT)), { c:COL.unk }); return; } if(ins) sp.push(lnS("L" + id + "l", a, e, COL.muted, { sw:2, dash:"6 5", z:2 })); both1(sp, "L" + id, a, e, n, wU(h), n[1] < -.9 ? { off:u * .72 } : null); });
    if(deep && !only && q.c === "pool"){ const x = rx(q.a - q.g), k = m.k, lo = (q.D - q.a) * k; both1(sp, "La", P(0, lo, q.w), P(0, y, q.w), [-1, 0], wU(HIDE("v:miss", x)), { c:COL.unk }); both1(sp, "LD", P(q.l, 0, 0), P(q.l, y, 0), [1, 0], wU(HIDE("v:miss", m.lvT)), { c:COL.unk }); }
    if(only) return;
    if(m.r != null){ const D = q.giv === "d" && !v.rad, z = m.rAt === "front" ? q.h : m.top, X = t => m.rAt === "front" ? P(t, 0, z) : P(HX[0] * t, HX[1] * t, z); if(D) radSp(sp, "Lr", X(-m.r), X(m.r), wU(2 * m.r), COL.ink, { dia:true }); else radSp(sp, "Lr", X(0), X(m.r), wU(HIDE("v:r", m.r)), q.giv === "d" ? COL.unk : COL.ink); }
    if(m.ring){ const X = t => P(HX[0] * t, HX[1] * t, m.top); radSp(sp, "LR", X(0), X(m.ring[0]), wU(m.ring[0]), COL.ink); radSp(sp, "Lr", X(0), X(-m.ring[1]), wU(m.ring[1]), COL.cD); }
    if(m.ang) angLab(sp, "ang", b, F, SA0(m.ang), m.ang, q.r);
  }
  /* a cubic metre made of litres, or a litre made of cubic centimetres */
  function cubeSp(sp, box, full){
    const u = G.u, cm = S.q.u === "cm", b = PRI("cu", boxF(10, 10), 10, "up", null, 1), F = fitWorld(worldOf([b]), box), g = full ? 1 : 0, p = onB(b, F), e = cm ? "10 cm" : "1 m";
    sp.push(prS("cu", b, F, { gr:g, cu:g, ly:g, ls:1 }), hidS("hd", b, F));
    sp.push(prS("la", Object.assign({}, b, { L:1, ci:0 }), F, { nocap:true, cu:1, kk:.6, o:g }), prS("uc", PRI("uc", rectF(4, -5, 5, -4), 1, "up", [0, 0, 9], 2), F, { kk:.75, o:g }));
    both1(sp, "Cw", p(-5, -5, 0), p(5, -5, 0), [-.25, 1], e); both1(sp, "Cd", p(5, -5, 0), p(5, 5, 0), [.6, .8], e); both1(sp, "Ch", p(5, 5, 0), p(5, 5, 10), [1, 0], e);
    if(full){ const a = p(-5, -5, .5); tx(sp, "Cl", G.wide ? [a[0] - u * .6, a[1] + u * .35] : [6, a[1] + u * 2.6], cm ? "1 layer: 100 cm³" : "1 layer: 100 L", { a:G.wide ? "end" : "start", fs:u, cls:"ui", c:FC[0].d, pri:5 }); const c = p(5, -4, 9.5), e1 = [p(5, 5, 10)[0] + u * .9, p(5, 5, 10)[1] + u * .1]; sp.push(lnS("C1l", c, [e1[0] - u * .25, e1[1] - u * .3], FC[2].d, { sw:1.6, z:2 })); tx(sp, "C1", e1, cm ? "1 cm³ = 1 mL" : "10 cm cube: 1 L", { a:"start", fs:u, cls:"ui", c:FC[2].d, pri:5 }); }
  }

  /* ---------------- the scene for step k ---------------- */
  function sceneAt(k){
    if(!S.q || !ST[k] || k === 0) return []; const v = ST[k].v, sp = []; G.hit = []; G.lv = null;
    const wd = { trio:{ l:1, r:1, t:1, b:.6 }, apart:S.q.tab === 2 ? { l:1.6, r:1.6 } : v.known.length ? { l:8, r:3.4 } : {}, slice:{}, core:{ b:3.2 }, whole:S.q.tab === 4 ? { b:v.known.length ? 3.2 : 1.9 } : {}, cube:{ l:G.wide ? 9 : 3.4, r:G.wide ? 8 : 3.4 }, cube1:{ l:G.wide ? 9 : 3.4, r:G.wide ? 8 : 3.4 }, home:S.q.tab === 5 ? { l:4.6, r:4 } : S.q.tab === 2 ? { l:4.8, r:4.6, b:S.R.labs.some(l => l.dim === "b") ? 3.4 : 1.9 } : {}, water:{ l:4.6, r:4 }, up:{ r:4 }, live:{ l:S.q.tab === 5 ? 1.4 : 2.6, r:S.q.tab === 5 ? 1.4 : 3.2 }, half:{ l:1.4, r:1.4 } }[v.st];
    SC[v.st](sp, boxAt(k, wd), v, k);
    /* the face chosen or pointed at */
    if(k === S.step && ST[k].id === "faceq"){ [["face", S.face && S.face.id, 5], ["hov", S.hv, 3]].forEach(([key, id, sw]) => { const h = id && G.hit.find(x => x.id === id); if(h) sp.push(pgS(key, h.P, { fill:"rgba(219,39,119,.16)", c:COL.unk, sw, z:2 })); }); }
    return declutter(HOOK.scene(sp, v, "lbl"));
  }

  /* while a cut solid turns, which piece is in front of which can change */
  function reorder(sp){
    const at = []; sp.forEach((s, i) => { if(s.pc) at.push(i); }); if(at.length < 2) return sp;
    const L = at.map(i => sp[i]), R = qMat(L[0].q), d = [R[2][0], R[2][1]]; if(Math.hypot(...d) < .02) return sp;
    farFirst(L.map(s => ({ pts:s.b.f.out.map(p => [p[0] + s.ox, p[1] + s.oy]) })), d).forEach((j, n) => { sp[at[n]] = L[j]; }); return sp;
  }

  /* a small drawing for the question card (and, later, for quizzes and worksheets) */
  function mini(W, H){
    const keep = Object.assign({}, G), sp = [], v = { rad:S.q.giv !== "d", known:[], labs:"solid", st:"home" }; W = W || 440; H = H || 235; Object.assign(G, { W, H, u:16.5, wide:true, hit:[] });
    SC.home(sp, { x:70, y:20, w:W - 140, h:H - 50 }, v); declutter(sp);
    const Y = [[], [], [], [], []]; sp.forEach(x => { x.k = "m" + x.k; const h = renderSprite(x); if(h) Y[clamp(x.z == null ? 1 : x.z, 0, 4)].push(h); });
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
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1", "f", "fl", "hx", "hy", "hr", "cx0", "cy0", "cr", "m", "L", "gl", "ly", "gr", "cu", "kk"];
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
if(b.t === "pr" && a.lv != null && b.lv != null) m.lv = lerp(a.lv, b.lv, e);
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
    return reorder(blend(k === 1 ? [] : sceneAt(k - 1), sceneAt(k), ease(S.pr), false));
  }


  /* ---------------- drawing ---------------- */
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
      case "pr": return `<g opacity="${o.toFixed(3)}">${prismSvg(s)}</g>`;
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
  const about = (x, dp) => { const n = dp == null ? x >= 1000 ? 0 : 1 : dp; return (isInt(rx(x) * 10 ** n) ? "" : "≈ ") + fx(x, n).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""); };
  function liveInit(){
    if(S.live) return S.live;
    const q = S.q, R = S.R, s = R.s, id = ST[S.step] ? ST[S.step].id : "";
    if(id === "slice") S.live = { d:"z" };
    else if(q.tab === 1) S.live = { h:q.h, m:1 };
    else if(q.tab === 3) S.live = { r:q.r, th:q.th, h:q.h };
    else if(q.tab === 4){ const up = x => rx(x * 2), p = {}, mx = {}; if(s.k === "cb"){ p.r = s.r; p.h = s.h; mx.r = Math.floor(Math.min(s.w, s.d)) / 2; mx.h = up(s.h); } else if(s.k === "cc"){ p.r = s.r; p.h = s.h; mx.r = s.R; mx.h = up(s.h); } else if(s.k === "hb"){ p.d = s.d; mx.d = Math.ceil(s.d * 1.6); } else if(s.k === "tb"){ p.t = s.t; p.d = s.d; mx.t = up(s.t); mx.d = Math.ceil(s.d * 1.4); } else { p.r = s.r; p.h = s.h; mx.r = s.r; mx.h = Math.ceil(s.h * 1.5); } S.live = { p, mx }; }
    else S.live = { d:rx(R.m.max / 2) };
    return S.live;
  }
  const stepOf = v => isInt(v) ? 1 : .5;
  /* every slider: which number it changes: from, to, by, its name */
  function slides(){
    const q = S.q, R = S.R, s = R.s, L = liveInit();
    if(q.tab === 1) return { h:[.5, 2 * q.h, .5, "Height"] };
    if(q.tab === 3) return { th:[10, 360, 5, "Angle"], r:[.5, 2 * q.r, .5, "Radius"], h:[1, 2 * q.h, stepOf(q.h), "Height"] };
    if(q.tab === 4){ if(s.k === "hb") return { d:[1, L.mx.d, 1, "Length"] }; if(s.k === "tb") return { t:[.5, L.mx.t, .5, "Height of the triangle"], d:[1, L.mx.d, 1, "Length"] };
      if(s.k === "pipe") return { r:[.5, s.R - .5, .5, "Radius of the hole"], h:[1, L.mx.h, stepOf(s.h), "Length"] }; if(s.k === "bh") return { r:[.5, Math.min(s.w, s.d) / 2 - .5, .5, "Radius of the hole"], h:[1, L.mx.h, stepOf(s.h), "Height"] };
      return { r:[.5, L.mx.r, .5, "Radius of the cylinder"], h:[1, L.mx.h, stepOf(s.h), "Height of the cylinder"] }; }
    const m = R.m.max; return { d:[0, m, R.u === "m" ? .1 : 1, R.C.dn] };
  }
  /* the volume on the board now */
  function liveV(){
    const q = S.q, R = S.R, L = liveInit();
    if(q.tab === 1) return exMul(R.A, L.m * L.m * L.h);
    if(q.tab === 3) return EX(0, L.r * L.r * L.th / 360 * L.h);
    if(q.tab === 4){ const s = Object.assign({}, R.s, L.p), D = SOL[s.k]; return D.hole ? exAdd(D.wV(s)[0], D.hV(s)[0], -1) : exAdd(D.lowV(s)[0], D.upV(s)[0]); }
    return EX(R.C.at(q, L.d));
  }
  /* how the volume of water grows with its depth */
  function graph(d){
    const R = S.R, C = R.C, m = R.m.max, W = 210, H = 104, x0 = 34, y0 = 84, w = W - x0 - 10, h = y0 - 10, full = C.at(S.q, m), k = R.u === "m" ? 1 : 1 / 1000, X = t => x0 + w * t / m, Y = v => y0 - h * v / full, P = []; for(let i = 0; i <= 40; i++) P.push([X(m * i / 40), Y(C.at(S.q, m * i / 40))]);
    const v = C.at(S.q, d), T = (x, y, t, a, c) => `<text x="${f1(x)}" y="${f1(y)}" font-size="10" text-anchor="${a}" fill="${c || COL.muted}" class="ui">${t}</text>`;
    return `<svg class="gph" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${x0} 8V${y0}H${W - 6}" fill="none" stroke="#94a3b8" stroke-width="1.4"/><path d="M${x0} ${f1(Y(full / 2))}H${W - 10}M${f1(X(m / 2))} ${y0}V10" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/><path d="M${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="#2563eb" stroke-width="2.4"/><path d="M${f1(X(d))} ${y0}V${f1(Y(v))}H${x0}" fill="none" stroke="${COL.unk}" stroke-width="1.3" stroke-dasharray="4 3"/><circle cx="${f1(X(d))}" cy="${f1(Y(v))}" r="4.4" fill="${COL.unk}" stroke="#fff" stroke-width="1.4"/>${T(x0 - 4, Y(full) + 4, "full", "end")}${T(x0 - 4, Y(full / 2) + 3.5, "half", "end")}${T(x0 + w / 2, H - 5, "depth", "middle")}${T(X(m), y0 + 12, vs(m), "middle")}${T(x0, y0 + 12, "0", "middle")}</svg>`;
  }
  function ovFor(k){
    const q = S.q, st = ST[k], id = st ? st.id : "", R = S.R, s = R && R.s, out = [];
    if(!q || !id) return out;
    const V = S.vote, U = U3(), U_2 = U2(), u = R.u, live = k === S.step;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, c) => `<button type="button" class="ovChip${c || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const ask = (q1, opts) => `<div class="ovRow"><span class="ovAsk">${q1}</span>${opts.map(([v, t]) => chip("vote", v, t, V === String(v) ? " pick" : "")).join("")}</div>`;
    const big = (h, z) => `<div class="ovRow"><span class="ovBig" style="font-size:${(G.u * (z || 1.3)).toFixed(0)}px">${h}</span></div>`;
    const G1 = (t, c) => `<span class="cG">${t}</span>${c || un3()}`, tot = () => HIDE("v:tot", exH(R.V));
    /* the right answer among three others: always in the same places for the same question */
    const mixUp = L => { const n = Math.abs(Math.round((R.val || 1) * 7)) % L.length; return L.slice(n).concat(L.slice(0, n)); };
    if(id === "radq") top("radq", ask("The radius is…", [["r", wU(R.r)], ["d", wU(2 * R.r)], ["dd", wU(4 * R.r)]]));
    else if(id === "layq"){ const p = q.p, A = R.A, L = [["a", A]], add = (k1, e) => { if(L.length < 4 && exVal(e) > 0 && !L.some(x => Math.abs(exVal(x[1]) - exVal(e)) < 1e-6)) L.push([k1, e]); };
      if(q.b === "circ"){ add("c", EX(0, 2 * p.r)); add("d", EX(0, 4 * p.r * p.r)); add("v", exMul(A, q.h)); } else { if(q.b === "tri" || q.b === "trap") add("w", EX(p.w * p.d)); add("s", EX(p.w + p.d)); add("v", exMul(A, q.h)); add("e", EX(p.w * p.d + p.w)); }
      top("layq", ask("In one layer:", mixUp(L).map(([k1, e]) => [k1, `${exH(e)}&nbsp;${U}`]))); }
    else if(id === "lay") top("lay", big(`${toH(R.aT)} = ${G1(HIDE("v:A", exH(R.A)))} <span class="ovNote">in one layer</span>`));
    else if(id === "stack") top("stack", big(isInt(R.L) ? `${vs(R.L)} <span class="ovNote">layers of</span> ${HIDE("v:A", exH(R.A))}${un3()}` : `${HIDE("v:A", exH(R.A))}${un3()} <span class="ovNote">in every 1 ${u}, and it is</span> ${vs(R.L)} <span class="ovNote">${u} high</span>`));
    else if(id === "sameq") top("sameq", ask("The one that holds the most is…", [["0", "A"], ["1", "B"], ["2", "C"], ["same", "they all hold the same"]]));
    else if(id === "same") top("same", big(`${/ /.test(exTxt(R.A)) ? `(${exH(R.A)})` : exH(R.A)} × ${vs(R.L)} = ${G1(tot())} <span class="ovNote good">every time ✓</span>`));
    else if(id === "dblq") top("dblq", ask("Which makes it bigger?", [["h", "double the height"], ["b", R.r != null ? "double the radius" : "double the sides of the base"], ["same", "both the same"]]));
    else if(id === "faceq") top("faceq", `<div class="ovRow"><span class="ovAsk">${S.face ? "Slice it and see" : "Click the face that stays the same all the way through"}</span></div>`);
    else if(id === "slice"){
      const L = live ? liveInit() : { d:"z" }, t = live ? foldAt(k) : 1, W = WAYS[q.fr], ok = L.d === "z", done = t > .72, msg = !done ? "Slicing…" : ok ? "All the same ✓" : "They change ✗";
      top("slice", `<div class="ovRow"><span class="ovAsk">Slice from</span>${["z", "x", "y"].map(d => chip("dir", d, W[d], L.d === d ? " on" : "")).join("")}<div class="ovFold ovS"><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round(t * 100)}" data-act="t" aria-label="Move the slice through the solid"></div><span class="ovAsk ${done ? ok ? "good" : "bad" : ""}" style="min-width:7.4em;text-align:left">${msg}</span></div>`);
    }
    else if(id === "alt" && st.v.st === "level"){ const t = live ? foldAt(k) : 1; top("lev", `<div class="ovRow"><div class="ovFold"><span>bottom</span><input class="ovRange" type="range" min="0" max="100" step="1" value="${Math.round(t * 100)}" data-act="t" aria-label="Move the slice up through the solid"><span>top</span></div><span class="ovAsk bad">The slices change ✗</span></div>`); }
    else if(id === "cut"){
      const n = q.way ? R.W.parts.length : 0;
      top("cut", `<div class="ovRow">${q.way ? `<span class="ovAsk good">${n > 1 ? `${n} pieces, each with a formula ✓` : "It has a formula ✓"}</span>${chip("reset", 1, "Cut it a different way")}` : `<span class="ovAsk">${S.cuts.length ? "Keep cutting: a grey piece has no formula yet" : "Click a dotted line to cut"}</span>${S.sel >= 0 ? chip("cuthere", 1, "&#9986;&#xFE0E; Cut here", " go") : ""}${S.cuts.length ? chip("reset", 1, "Start again") : ""}`}</div>`);
    }
    else if(id === "area" && q.tab === 2) top("area", big(`${sumOf(R.W, true)} = ${G1(HIDE("v:A", exH(R.A)), un2())}`));
    else if(id === "area") top("area", big(`${toH(R.aT)} = ${G1(HIDE("v:A", exH(R.A)), un2())}`));
    else if(id === "base") top("base", big(`${toH(R.aT)} = ${G1(HIDE("v:A", exH(R.A)), un2())}`));
    else if(id === "fracq"){ const L = [["f", R.fr]], add = (n, d) => { const g = gcd(n, d), a = n / g, b = d / g; if(a < b && !L.some(x => x[1][0] === a && x[1][1] === b) && L.length < 4) L.push(["x" + L.length, [a, b]]); }; add(R.fr[1] - R.fr[0], R.fr[1]); add(1, R.fr[1] - 1 || 3); add(q.th, 180); add(1, R.fr[1] + 1); add(1, 4); add(1, 3); top("fracq", ask("It is…", mixUp(L).map(([k1, [a, b]]) => [k1, `${FR(a, b)} of a cylinder`]))); }
    else if(id === "whole" && q.tab === 3) top("whole", big(`${FR(q.th, 360)} = <span class="cG">${FR(R.fr[0], R.fr[1])}</span> <span class="ovNote">of the whole cylinder</span>`));
    else if(id === "quadq") top("quadq", ask("4 times as big:", [["th", "double the angle"], ["r", "double the radius"], ["h", "double the height"]]));
    else if(id === "sumq") top("sumq", ask("Joined together, the volume is…", [["same", "the two added"], ["less", "less than that"], ["more", "more than that"]]));
    else if(id === "holeq") top("holeq", ask("The volume will…", [["more", "go up"], ["less", "go down"], ["same", "stay the same"]]));
    else if(id === "halfq" && q.tab === 4) top("halfq", ask("Taken out:", [["2", `${FR(1, 2)} of it`], ["3", `${FR(1, 3)} of it`], ["4", `${FR(1, 4)} of it`]]));
    else if(id === "halfq") top("halfq", ask(`Half as deep is…`, [["less", "less than half full"], ["same", "exactly half full"], ["more", "more than half full"]]));
    else if(id === "ans"){
      const two = R.lV && !(q.tab === 4 && false) ? `${exH(R.lV)} + ${exH(R.uV)}` : R.wV ? `${exH(R.wV)} ${MINUS} ${exH(R.hV)}` : `${HIDE("v:A", / [+−] /.test(exTxt(R.A)) ? `(${exH(R.A)})` : exH(R.A))} × ${vs(R.L)}`, same = two === exH(R.V); top("ans", big(same ? G1(tot()) : `${two} = ${G1(tot())}`));
    }
    else if(id === "alt" && st.v.st !== "level"){ const t = q.tab === 2 ? R.W.parts.map(p => vs(rx(p.area.a * R.L))).join(" + ") : q.tab === 3 ? `${FR(...R.fr)} × ${exH(R.whole)}` : `${/ [+−] /.test(exTxt(R.A)) ? `(${exH(R.A)})` : exH(R.A)} × ${vs(R.L)}`; top("alt", big(`${t} = ${G1(tot())} <span class="ovNote good">the same ✓</span>`)); }
    else if(id === "dec") side("dec", calcCard(st.keys, HIDE("v:cres", calcShow(R.val))), G.u * 8);
    else if(id === "conv") side("conv", calcCard(st.keys, HIDE("v:cres", calcShow(litres()))), G.u * 8);
    else if(id === "cost") side("costc", calcCard(st.keys, HIDE("v:cres", calcShow(R.val * q.rate))), G.u * 8);
    else if(id === "coverq" || id === "cover"){
      const C = R.C, rv = id === "cover" || S.chk, row = i => { const [t, a] = C.cf[i], w = S.cf[i], c = z => rv ? a === z ? " ok" : w === z ? " no" : "" : w === z ? " pick" : ""; return `<div class="cfR"><span>${t}</span>${chip("cf", i + "c", "Cover", c("c"))}${chip("cf", i + "f", "Fill", c("f"))}</div>`; };
      const all = [0, 1, 2].every(i => S.cf[i]); side("cf", cardWrap(`<div class="ovNote" style="margin-bottom:.2em">Cover or fill?</div>${q.ord.map(row).join("")}` + (id === "cover" ? `<div class="ovNote" style="margin-top:.4em">Cover: area, ${U_2} &nbsp; Fill: volume, ${U}</div>` : `<div style="margin-top:.5em">${S.chk ? `<span class="ovAsk ${coverOK() ? "good" : "bad"}">${coverOK() ? "All three are right ✓" : "Not all of them ✗"}</span>` : `<button type="button" class="ovChip go" data-act="check"${all ? "" : " disabled"}>Check</button>`}</div>`), .8), G.u * 14);
    }
    else if(id === "cubeq") top("cubeq", ask(u === "cm" ? "1 litre is…" : "1 m³ is…", [["10", u === "cm" ? "10 cm³" : "10 litres"], ["100", u === "cm" ? "100 cm³" : "100 litres"], ["1000", u === "cm" ? "1000 cm³" : "1000 litres"]]));
    else if(id === "cube") top("cube", big(`10 × 10 × 10 = ${G1("1000", ` <span class="ovNote">${u === "cm" ? "cubic centimetres in 1 litre" : "litres in 1 cubic metre"}</span>`)}`));
    else if(id === "drag"){
      const L = liveInit(), sl = slides(), v = liveV(), x = exVal(v), nar = !G.wide, P = q.tab === 4 ? L.p : L, bar = key => slider(key, P[key], ...sl[key].slice(0, 3), `${sl[key][3]}: <b class="nw" style="color:var(--unk)">${key === "th" ? vs(P[key]) + "°" : wU(P[key])}</b>`), row = (t, a, c, sg) => `<div class="ovLine"><span class="${c || ""}">${t}</span><b>${sg || ""}${a}</b></div>`, total = (t, a, un) => `<div class="ovLine tot"><span>${t}</span><b class="cG">${a}${un || un3()}</b></div>`, ra = x / R.val, times = `<div class="ovNote${Math.abs(ra - 1) > 1e-6 ? " good" : ""}">${Math.abs(ra - 1) < 1e-6 ? "Where we started" : `${fx(ra, 2).replace(/\.?0+$/, "")} times what we started with`}</div>`;
      if(q.tab === 1) side("live", cardWrap(bar("h") + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dbl", "h", nar ? "2 × height" : "Double the height", L.h === 2 * q.h && L.m === 1 ? " on" : "")}${chip("dbl", "m", nar ? "2 × base" : R.r != null ? "Double the radius" : "Double the base's sides", L.m === 2 ? " on" : "")}${chip("dbl", "0", "Reset")}</div>` + row("one layer", exA(exMul(R.A, L.m * L.m)), "cb") + row("layers", `${vs(L.h)}`) + total("V", exA(v)) + times), G.u * 14);
      else if(q.tab === 3) side("live", cardWrap(bar("th") + bar("r") + bar("h") + `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .5em">${chip("dbl", "th", "2 × angle", L.th === 2 * q.th ? " on" : "")}${chip("dbl", "r", "2 × radius", L.r === 2 * q.r ? " on" : "")}${chip("dbl", "h", "2 × height", L.h === 2 * q.h ? " on" : "")}${chip("dbl", "0", "Reset")}</div>` + (nar ? "" : row("of a cylinder", L.th === 360 ? "all" : FR(...frac360(L.th)))) + total("V", R.V.b && S.set.ans !== "dec" && piCo(v.b).d > 40 ? about(x) : exA(v)) + times), G.u * 17);
      else if(q.tab === 4){ const s1 = Object.assign({}, s, L.p), D = SOL[s.k], h = D.hole, a = h ? D.wV(s1)[0] : D.lowV(s1)[0], b = h ? D.hV(s1)[0] : D.upV(s1)[0], out1 = h ? exVal(b) / exVal(a) : 0;
        side("live", cardWrap(Object.keys(sl).map(bar).join("") + (s.k === "pipe" ? `<div class="ovRow" style="justify-content:flex-start;margin:.35em 0 .2em">${chip("dbl", "half", "Half the pipe's radius", Math.abs(L.p.r - s.R / 2) < 1e-9 ? " on" : "")}</div>` : "") + `<div style="height:.4em"></div>` + row(h ? "solid " + D.wh : D.low, exA(a), "cb") + row(h ? "hole" : D.up, exA(b), h ? "cp" : "co", h ? MINUS + " " : "+ ") + total("V", exA(v)) + (h ? `<div class="ovNote">The hole takes out ${s.k === "pipe" && isInt(rx(out1) * 100) ? "" : "about "}${fx(out1 * 100, 0)}% of the ${D.wh}</div>` : "")), G.u * 13); }
      else { const full = R.C.at(q, R.m.max), pc = x / full * 100; side("live", cardWrap(bar("d") + graph(L.d) + `<div class="ovLine tot"><span>${u === "m" ? "Water" : "Water"}</span><b class="cG">${u === "m" ? `${about(x, 1)}${un3()}` : `${about(x / 1000, 1)} <span class="un">L</span>`}</b></div>` + (u === "m" ? `<div class="ovLine"><span>that is</span><b>${about(x * 1000, 0)} <span class="un">L</span></b></div>` : "") + `<div class="ovNote" style="margin-top:.2em">${fx(L.d / R.m.max * 100, 0)}% of the depth, <b style="color:var(--ink)">${fx(pc, 0)}% full</b></div>`), G.u * 15); }
    }
    else if(id === "fin") top("fin", big(`<span class="cG">${q.rate ? HIDE("v:cost", money(R.cost)) : R.C.cap ? (R.pi ? "about " : "") + HIDE("v:cap", capA()) : `${R.pi ? "about " + fx(R.val, DP()) : exTxt(R.V)} ${U}`}</span>`, 1.55));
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
  function liveKind(){
    if(!atRest() || !S.q) return "";
    const id = curId();
    if(id === "faceq") return "face";
    if(id === "slice" || (id === "alt" && ST[S.step].v.st === "level")) return "slice";
    if(id === "cut") return S.q.way ? "" : "cut";
    if(id === "drag") return S.q.tab === 3 ? "turn" : "slide";
    return "";
  }
  const hitPart = p => { const L = G.hit || []; for(let i = L.length - 1; i >= 0; i--) if(inPoly(L[i].P, p)) return L[i]; return null; };
  const hitHandle = p => (G.handles || []).find(h => dist(p, [h.x, h.y]) < Math.max(h.r * 2.2, 24));
  function hitCut(p){ let b = -1, m = Math.max(14, G.u * .9); (G.cutHit || []).forEach(([a, c], i) => { const d = sub2(c, a), t = clamp(dot2(sub2(p, a), d) / (dot2(d, d) || 1), 0, 1), z = dist(p, add2(a, mul2(d, t))); if(z < m){ m = z; b = i; } }); return b; }
  function pickFace(h){ S.face = h ? { id:h.id, d:h.d } : null; draw(); }
  /* slicing */
  function setDir(d){ liveInit().d = d; runSlice(); }
  function runSlice(){ const id = curId(); S.fvs[id] = 0; S.fvT = null; S.fu = S.f0 = null; if(reduceMotion){ S.fvs[id] = 1; draw(); return; } S.fvT = 1; wake(); }
  /* cutting the face: the whole solid is cut with it */
  function setWay(way){
    S.q.way = way; S.cuts = way ? way.cuts.slice() : []; S.sel = S.hov = -1;
    const id = curId(); S.R = derive(S.q); buildSteps(); buildWork(); S.step = IDX[id]; hintKey = storySig = lastSvg = workFit = ""; qKey++; draw();
  }
  function doCut(i){
    const c = openCuts(S.R.f.out, S.cuts)[i]; if(!c) return; S.cuts.push({ p:c.p, q:c.q }); S.sel = S.hov = -1;
    if(!openCuts(S.R.f.out, S.cuts).length) setWay({ cuts:S.cuts.slice() }); else draw();
  }
  /* going on without finishing: the rest of the cuts are made for the class */
  function autoWay(){
    if(S.cuts.length){ let n = 0; while(n++ < 8){ const L = openCuts(S.R.f.out, S.cuts); if(!L.length) break; S.cuts.push({ p:L[0].p, q:L[0].q }); } setWay({ cuts:S.cuts.slice() }); return; }
    setWay({ cuts:S.R.B.ways[(S.q.wd || 0) % S.R.B.ways.length] });
  }
  /* a point on the board, on the level of the solid's top */
  function ontoTop(p){ const lv = G.lv, o = lv.F.P([0, 0, S.live.h]), a = (p[0] - o[0]) / lv.F.s, b = (o[1] - p[1]) / lv.F.s / CAM.se; return [a * CAM.ca + b * CAM.sa, -a * CAM.sa + b * CAM.ca]; }
  function turnTo(p){ const w = ontoTop(p); let a = Math.atan2(w[1], w[0]) / D2R - G.lv.a0; a = ((a % 360) + 360) % 360; const was = S.live.th; if(was > 270 && a < 60) a = 360; else if(was < 90 && a > 300) a = 10; setLive("th", clamp(Math.round(a / 5) * 5, 10, 360)); }
  HOOK.on("lbl", "boardWrap", "pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const kind = liveKind(); if(!kind) return; const p = boardPt(e);
    if(kind === "face"){ const h = hitPart(p); if(h){ e.preventDefault(); pickFace(h); } return; }
    if(kind === "cut"){ const i = hitCut(p); if(i >= 0){ e.preventDefault(); doCut(i); } return; }
    if(kind === "turn" && hitHandle(p)){ S.drag = { kind }; $("boardWrap").classList.add("grabbing"); $("boardWrap").setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  HOOK.on("lbl", "boardWrap", "pointermove", e => {
    const p = boardPt(e); if(S.drag){ if(G.lv) turnTo(p); return; }
    const kind = liveKind(), over = !e.target.closest(".ov"); let ptr = false;
    if(kind === "face"){ const h = over && hitPart(p), id = h ? h.id : null; ptr = !!h; if(id !== S.hv){ S.hv = id; draw(); } }
    if(kind === "cut"){ const i = over ? hitCut(p) : -1; ptr = i >= 0; if(i !== S.hov){ S.hov = i; draw(); } }
    $("boardWrap").classList.toggle("pointer", ptr); $("boardWrap").classList.toggle("grab", kind === "turn" && over && !!hitHandle(p));
  });
  HOOK.on("lbl", "boardWrap", "pointerleave", () => { if(S.hov >= 0 || S.hv){ S.hov = -1; S.hv = null; draw(); } });
  function endDrag(){ if(!S.drag) return; S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  HOOK.on("lbl", "boardWrap", "pointerup", endDrag);
  HOOK.on("lbl", "boardWrap", "pointercancel", endDrag);
  function setLive(k, v){ if(k === "t"){ S.fvT = null; S.fvs[curId()] = clamp(v / 100, 0, 1); draw(); return; } const sl = slides()[k]; if(!sl) return; const L = liveInit(); (S.q.tab === 4 ? L.p : L)[k] = clamp(rx(v), sl[0], sl[1]); draw(); }
  function nudge(dir, big){
    const kind = liveKind(); if(!kind) return false;
    if(kind === "face"){ const L = G.hit, i = S.face ? L.findIndex(h => h.id === S.face.id) : -1; pickFace(L[i < 0 ? L.length - 1 : (i + dir + L.length) % L.length]); return true; }
    if(kind === "cut"){ const n = openCuts(S.R.f.out, S.cuts).length; if(!n) return false; S.sel = S.sel < 0 ? (dir > 0 ? 0 : n - 1) : (S.sel + dir + n) % n; draw(); return true; }
    if(kind === "slice"){ setLive("t", foldAt(S.step) * 100 + dir * 5); return true; }
    const sl = slides(), ks = Object.keys(sl), key = ks[big && ks[1] ? 1 : 0], L = liveInit(); setLive(key, (S.q.tab === 4 ? L.p : L)[key] + dir * sl[key][2]); return true;
  }
  /* the choices on top of the board */
  HOOK.on("lbl", "bOv", "click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.tagName === "INPUT") return;
    e.stopPropagation();
    const act = b.dataset.act, v = b.dataset.v;
    if(act === "vote"){ S.vote = v; draw(); }
    else if(act === "check"){ S.chk = true; draw(); }
    else if(act === "cf"){ if(curId() !== "coverq") return; S.chk = false; S.cf[+v[0]] = v[1]; draw(); }
    else if(act === "keys") playOn(b.dataset.keys.split(","));
    else if(act === "dir") setDir(v);
    else if(act === "cuthere") doCut(S.sel);
    else if(act === "reset") setWay(null);
    else if(act === "dbl"){ const L = liveInit(), q = S.q; if(q.tab === 1){ L.h = v === "h" ? 2 * q.h : q.h; L.m = v === "m" ? 2 : 1; } else if(q.tab === 3){ L.th = v === "th" ? Math.min(360, 2 * q.th) : q.th; L.r = v === "r" ? 2 * q.r : q.r; L.h = v === "h" ? 2 * q.h : q.h; } else if(v === "half"){ L.p.r = S.R.s.R / 2; } draw(); }
  });
  HOOK.on("lbl", "bOv", "input", e => { const r = e.target.closest("input[data-act]"); if(r) setLive(r.dataset.act, +r.value); });
  HOOK.on("lbl", "bOv", "pointerdown", e => { if(e.target.matches("input[type=range]")) e.target.focus({ preventScroll:true }); });   /* first, so pressing anywhere on a slider keeps hold of it */
  HOOK.on("lbl", "bOv", "change", e => { if(e.target.matches("input[type=range]")) e.target.blur(); });          /* so the arrow keys go back to the steps */
  HOOK.on("lbl", "workIn", "click", e => { const b = e.target.closest("[data-keys]"); if(!b) return; e.stopPropagation(); playOn(b.dataset.keys.split(",")); });

  function handTick(dt){
    let busy = false;
    /* a slice going through the solid */
    if(S.fvT != null && ST[S.step] && !S.tw){
      const id = ST[S.step].id, t = S.fvT; S.fu = (S.fu == null ? 0 : S.fu) + dt / 2600;
      if(S.f0 == null) S.f0 = foldAt(S.step);
      if(S.fu >= 1){ S.fvs[id] = t; S.fvT = S.fu = S.f0 = null; } else S.fvs[id] = lerp(S.f0, t, S.fu);
      busy = true;
    } else S.fu = S.f0 = null;
    return busy;
  }
  function preDraw(){}
  return {
      reset(){ lastSvg = ""; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },
      get $(){ return $; },
      get ANGS(){ return ANGS; },
      get AZ(){ return AZ; },
      get BASE(){ return BASE; },
      get CAM(){ return CAM; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CTX(){ return CTX; },
      get D2F(){ return D2F; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DP(){ return DP; },
      get DP2(){ return DP2; },
      get EL(){ return EL; },
      get ENDN(){ return ENDN; },
      get EPS(){ return EPS; },
      get EX(){ return EX; },
      get F2(){ return F2; },
      get FAM(){ return FAM; },
      get FC(){ return FC; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRM(){ return FRM; },
      get FRW(){ return FRW; },
      get G(){ return G; },
      get HATCH(){ return HATCH; },
      get HIDE(){ return HIDE; },
      get HOLD_C(){ return HOLD_C; },
      get HX(){ return HX; },
      get HZ(){ return HZ; },
      get ICO(){ return ICO; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LT(){ return LT; },
      get MAKE_C(){ return MAKE_C; },
      get MC(){ return MC; },
      get MF(){ return MF; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get NUMN(){ return NUMN; },
      get NUMW(){ return NUMW; },
      get OVS(){ return OVS; },
      get P0F(){ return P0F; },
      get PC(){ return PC; },
      get PCI(){ return PCI; },
      get PI(){ return PI; },
      get PRI(){ return PRI; },
      get Q0(){ return Q0; },
      get QF(){ return QF; },
      get S(){ return S; },
      get SA0(){ return SA0; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SHN(){ return SHN; },
      get SLICES(){ return SLICES; },
      get SOL(){ return SOL; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STAND(){ return STAND; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TW(){ return TW; },
      get U2(){ return U2; },
      get U3(){ return U3; },
      get UNB(){ return UNB; },
      get UNF(){ return UNF; },
      get VISN(){ return VISN; },
      get VW(){ return VW; },
      get WAYS(){ return WAYS; },
      get WHYF(){ return WHYF; },
      get WL(){ return WL; },
      get about(){ return about; },
      get add2(){ return add2; },
      get an(){ return an; },
      get angLab(){ return angLab; },
      get arcPts(){ return arcPts; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get autoWay(){ return autoWay; },
      get bbox(){ return bbox; },
      get blend(){ return blend; },
      get boardPt(){ return boardPt; },
      get both1(){ return both1; },
      get boxAt(){ return boxAt; },
      get boxF(){ return boxF; },
      get boxOf(){ return boxOf; },
      get buildS(){ return buildS; },
      get buildSteps(){ return buildSteps; },
      get calcCard(){ return calcCard; },
      get calcShow(){ return calcShow; },
      get cap(){ return cap; },
      get capA(){ return capA; },
      get capLab(){ return capLab; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get ccw(){ return ccw; },
      get cenOf(){ return cenOf; },
      get chain(){ return chain; },
      get chords(){ return chords; },
      get cirF(){ return cirF; },
      get clamp(){ return clamp; },
      get clampS(){ return clampS; },
      get clean(){ return clean; },
      get clipFace(){ return clipFace; },
      get convexF(){ return convexF; },
      get coverOK(){ return coverOK; },
      get ctxPic(){ return ctxPic; },
      get cubeSp(){ return cubeSp; },
      get curId(){ return curId; },
      get cut(){ return cut; },
      get cutLines(){ return cutLines; },
      get cutPrism(){ return cutPrism; },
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
      get drawnV(){ return drawnV; },
      get ease(){ return ease; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get even(){ return even; },
      get exA(){ return exA; },
      get exAdd(){ return exAdd; },
      get exH(){ return exH; },
      get exKeys(){ return exKeys; },
      get exMul(){ return exMul; },
      get exSum(){ return exSum; },
      get exTxt(){ return exTxt; },
      get exVal(){ return exVal; },
      get extH(){ return extH; },
      get f1(){ return f1; },
      get faceOf(){ return faceOf; },
      get farFirst(){ return farFirst; },
      get fin5(){ return fin5; },
      get fitTo(){ return fitTo; },
      get fitWorld(){ return fitWorld; },
      get flS(){ return flS; },
      get flatEdge(){ return flatEdge; },
      get flatLab(){ return flatLab; },
      get flatModel(){ return flatModel; },
      get flatSp(){ return flatSp; },
      get flipB(){ return flipB; },
      get fmOf(){ return fmOf; },
      get fmT(){ return fmT; },
      get foldAt(){ return foldAt; },
      get frT(){ return frT; },
      get frW(){ return frW; },
      get frac360(){ return frac360; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get givOf(){ return givOf; },
      get graph(){ return graph; },
      get group(){ return group; },
      get groupsOf(){ return groupsOf; },
      get growForCard(){ return growForCard; },
      get half(){ return half; },
      get handTick(){ return handTick; },
      get hid4(){ return hid4; },
      get hidS(){ return hidS; },
      get hintKey(){ return hintKey; },
      get hitCut(){ return hitCut; },
      get hitFaces(){ return hitFaces; },
      get hitHandle(){ return hitHandle; },
      get hitPart(){ return hitPart; },
      get hitQ(){ return hitQ; },
      get icon(){ return icon; },
      get inPoly(){ return inPoly; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keysHTML(){ return keysHTML; },
      get keysLine(){ return keysLine; },
      get lab(){ return lab; },
      get labs1(){ return labs1; },
      get labs4(){ return labs4; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layW(){ return layW; },
      get layoutBoard(){ return layoutBoard; },
      get len(){ return len; },
      get lenLab(){ return lenLab; },
      get lerp(){ return lerp; },
      get levelSp(){ return levelSp; },
      get list(){ return list; },
      get litreExact(){ return litreExact; },
      get litres(){ return litres; },
      get live1(){ return live1; },
      get live3(){ return live3; },
      get live4(){ return live4; },
      get liveInit(){ return liveInit; },
      get liveKind(){ return liveKind; },
      get liveV(){ return liveV; },
      get lnS(){ return lnS; },
      get mV(){ return mV; },
      get makeQ(){ return makeQ; },
      get mid(){ return mid; },
      get mini(){ return mini; },
      get mixW(){ return mixW; },
      get mk2(){ return mk2; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get morph(){ return morph; },
      get mul2(){ return mul2; },
      get mulV(){ return mulV; },
      get norm(){ return norm; },
      get nudge(){ return nudge; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get okS(){ return okS; },
      get onB(){ return onB; },
      get onSeg(){ return onSeg; },
      get oneText(){ return oneText; },
      get ontoTop(){ return ontoTop; },
      get openCuts(){ return openCuts; },
      get outDir(){ return outDir; },
      get ovFor(){ return ovFor; },
      get parS(){ return parS; },
      get pathS(){ return pathS; },
      get pgS(){ return pgS; },
      get piCo(){ return piCo; },
      get pick(){ return pick; },
      get pickFace(){ return pickFace; },
      get piecesSp(){ return piecesSp; },
      get plain(){ return plain; },
      get polyArea(){ return polyArea; },
      get prS(){ return prS; },
      get preDraw(){ return preDraw; },
      get prismSvg(){ return prismSvg; },
      get prj(){ return prj; },
      get qKey(){ return qKey; },
      get qMat(){ return qMat; },
      get qSig(){ return qSig; },
      get quat(){ return quat; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get radOut(){ return radOut; },
      get radSp(){ return radSp; },
      get rectF(){ return rectF; },
      get rectPts(){ return rectPts; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get reorder(){ return reorder; },
      get resFor(){ return resFor; },
      get restAt(){ return restAt; },
      get rnd(){ return rnd; },
      get roomy(){ return roomy; },
      get runSlice(){ return runSlice; },
      get rx(){ return rx; },
      get same(){ return same; },
      get sameArea(){ return sameArea; },
      get save(){ return save; },
      get scaleF(){ return scaleF; },
      get sceneAt(){ return sceneAt; },
      get sec3(){ return sec3; },
      get secF(){ return secF; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setDir(){ return setDir; },
      get setLive(){ return setLive; },
      get setTab(){ return setTab; },
      get setWay(){ return setWay; },
      get shName(){ return shName; },
      get shade(){ return shade; },
      get shuffle(){ return shuffle; },
      get sideLab(){ return sideLab; },
      get simple(){ return simple; },
      get slerp(){ return slerp; },
      get sliceOf(){ return sliceOf; },
      get sliceSp(){ return sliceSp; },
      get slider(){ return slider; },
      get slides(){ return slides; },
      get solid4(){ return solid4; },
      get spans(){ return spans; },
      get splitPoly(){ return splitPoly; },
      get stepOf(){ return stepOf; },
      get storySig(){ return storySig; },
      get sub2(){ return sub2; },
      get sumOf(){ return sumOf; },
      get tick(){ return tick; },
      get tick2(){ return tick2; },
      get tipOf(){ return tipOf; },
      get toH(){ return toH; },
      get toT(){ return toT; },
      get toW(){ return toW; },
      get trioOf(){ return trioOf; },
      get tsp(){ return tsp; },
      get turnTo(){ return turnTo; },
      get twoAt(){ return twoAt; },
      get tx(){ return tx; },
      get txW(){ return txW; },
      get un2(){ return un2; },
      get un3(){ return un3; },
      get unit1(){ return unit1; },
      get unitW(){ return unitW; },
      get visLen(){ return visLen; },
      get volT(){ return volT; },
      get vs(){ return vs; },
      get wU(){ return wU; },
      get wayOf(){ return wayOf; },
      get withHole(){ return withHole; },
      get workFit(){ return workFit; },
      get worldOf(){ return worldOf; }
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
const XE = ENG.lbl;                                     /* a + bπ, as Layer by Layer writes it */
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
const FRESH = { vote:null, live:null, drag:null, tw:null, cuts:() => [], sel:-1, hov:-1, mv:null, fvs:() => ({}), fvT:null, fu:null, f0:null, off:() => [], chk:false, cur:null, all:false, az:-1, azT:-1, azK:"", play:false, face:null, hv:null, cf:() => ({}) };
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
  const keepMQ = MQ, keepSC = SCN; MQ = o.hide ? Object.assign({ settled:false }, o.hide) : null; SCN = o.scn || null;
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
  } catch(e){ if(window.__VAQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; SCN = keepSC;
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
  face:"Click a face of the solid first, then check.", cf:"Choose cover or fill for all three jobs, then check." };
/* =====================================================================
   QUESTIONS — the figures and the areas come from the teaching tools'
   own question makers and derive, so the answer, the working and the
   model agree. An item:
   { cat, eng ("lbl"; "oio" or "uri" on the Mixed page; or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking: a step id, or "<ans" for the one before the answer), start
   (the step it opens on), only (the only steps it has), set (the tool's
   settings for the model), show / mask (values let through or changed
   until the question is checked), scn (changes to the tool's picture: see
   sceneFor), after (the model waits until the
   question is checked), keepLive (steps the student works on the board), noGate (the board IS the question’s picture: it is there at every level),
   q (the question), pic (a picture on the card), lines (the answer line,
   with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop || "<ans", start:o.start || null, only:o.only || null, set:o.set || null, mask:o.mask || null, show:o.show || null, scn:o.scn || null,
    after:!!o.after, work:!!o.work, noGate:!!o.noGate, keepLive:o.keepLive || [], q:NBQ(o.q), pic:o.pic || "", lines, steps:[step], view:o.view || "", key:o.key || "", same:!!o.same, paper:o.paper || null };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp) => (l || []).filter(x => isFinite(x.x) && x.x > 0 && !sameAt(x.x, ans, dp));
/* one box: { ans, dp (null = exactly), e (an exact area or volume, a + bπ), pi (the exact form is asked), slips:[{ x or e, msg }], nudges, unit, pre, post } */
function fieldOf(o, i){
  const g = k => Array.isArray(o[k]) ? o[k][i] : o[k];
  const ans = Array.isArray(o.ans) ? o.ans[i] : o.ans, dp = g("dp") == null ? null : g("dp"), e = g("e") || null, pi = !!g("pi");
  const L = l => (l || []).map(x => x.e ? { x:exV(x.e), e:x.e, msg:x.msg } : x);
  return { t:pi ? "pi" : g("int") ? "int" : "num", base:i, ans:dp == null ? ans : rd(ans, dp), full:e ? exV(e) : ans, dp, tol:null, e, money:!!g("money"), hint:g("hint") || null, wide:!!g("wide"),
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
/* the value of a line of working, like ½ × 6 × 3 + π × 4² or 5/12 × π × 6² × 4 */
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
/* an area or a volume, asked for in one of its forms: a plain number, a decimal, or exactly, in terms of π.
   Sweet and Mild give decimals; from Medium the exact form is mixed in with them (Jeff, 23 Dec 2026) */
const formFor = (level, e) => !hasPi(e) ? "num" : level === "sweet" || level === "mild" ? "d1" : pick(["pi", "pi", "d1", "d2"]);
const FORMQ = { num:"", d1:" Give your answer to 1 decimal place.", d2:" Give your answer to 2 decimal places.", pi:` Give the exact answer, in terms of ${PIH}.` };
function AREA(o){
  const uW = o.unitW || o.unit, e = o.e, form = o.form || formFor(o.level, e), pi = form === "pi", dp = form === "d1" ? 1 : form === "d2" ? 2 : null, v = exV(e);
  const it = ONE(Object.assign({}, o, { e, pi, dp, ans:pi || dp == null ? (hasPi(e) ? v : e.a) : v, q:o.q + FORMQ[form], unit:o.unit, pre:o.pre || "Area =",
    set:Object.assign({}, o.set || {}, { ans:pi ? "pi" : "both", dp:dp || 1 }), stop:o.stop,
    why:() => NBQ(o.why() + (hasPi(e) ? pi ? (o.exact0 ? "" : ` The exact answer is ${exT(e)} ${uW}.`) : ` On the calculator, ${exT(e)} ≈ ${LB.fx(v, dp)} ${uW}.` : "")) }));
  it.form = form; return it;
}
/* three jobs to sort, on the card: each covers a surface ("c") or fills a space ("f") */
function SORTQ(o, jobs){ return itemOf(Object.assign({ noGate:true, same:true }, o), [], stepOf(o.cat, "cf", { rows:shuffle(jobs).map(([h, a]) => ({ h, a })), picks:{}, why:() => NBQ(o.why()) })); }
/* the answer is made on the board: the uniform face, clicked */
function BOARDQ(o, t, extra){ return itemOf(Object.assign({ work:true, same:true }, o), [], stepOf(o.cat, t, Object.assign({ why:() => NBQ(o.why()) }, extra || {}))); }
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, stop, start, view, o) => Object.assign({ eng, mq, R, stop, start, view, same:true }, o || {});
/* a big number, with a narrow space for thousands from five digits */
const vsL = x => LB.vs(x);
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* =====================================================================
   PRISMS, CYLINDERS AND SECTORS (scope pri) — Layer by Layer (ENG.lbl).
   One layer, then the height; the area of the uniform face, then the
   length; click the uniform face and slice it; cut the face your own way;
   cylinders, half and quarter cylinders, sectors; same base, same height;
   what doubling does; spot the mistake; and back from a volume to a
   length, a radius or an angle (the tool doesn't teach that: the steps
   come after the question is checked).
   ===================================================================== */
const LB = ENG.lbl;
const lDec = level => level === "sweet" ? false : Math.random() < (level === "mild" ? .2 : .35);
const lGiv = level => level === "sweet" ? "r" : pick(level === "mild" ? ["r", "d"] : ["r", "d", "d"]);
const lU = R => R.u + "³", lU2 = R => R.u + "²";
const lSet = { num:"whole", giv:"r", s1:"mix", s2:"mix", s3:"mix", s4:"mix", s5:"mix" };
function lQ(tab, level, o){
  o = o || {};
  for(let t = 0; t < 700; t++){
    const q = LB.makeQ(tab, Object.assign({}, lSet, { num:lDec(level) ? "dec" : "whole", giv:lGiv(level) }, o.set || {}));
    if(o.u) q.u = o.u;
    if(!LB.okQ(q).ok || (o.ok && !o.ok(q))) continue;
    return q;
  }
  return null;
}
function lCtx(c, giv){ for(let t = 0; t < 300; t++){ const q = LB.fin5(Object.assign({ tab:5, c }, LB.CTX[c].mk()), { giv:giv || "r" }); if(LB.okQ(q).ok && (c !== "pipe" || q.h / q.R <= 4.1)) return q; } return null; }
const kindOf = q => q.c || q.b || q.f || (q.s && q.s.k) || "th" + q.th;
const lModel = (q, R, stop, start, o) => modelOf("lbl", q, R, stop, start, "Layer by Layer", Object.assign({ key:"lb:" + q.tab + kindOf(q), show:q.tab === 5 ? ["miss"] : null }, o || {}));
const lPic = (q, step, o) => ePic("lbl", q, (o || {}).set || {}, step || "solid", Object.assign({ aria:"The solid for this question", H:240, u:15 }, o || {}));
/* a sum goes in brackets before it is multiplied */
const br = t => / [+−] /.test(t) ? `(${t})` : t;
const rT = q => q.giv === "d" && LB.derive(q).r != null ? `r = ${vsL(2 * LB.derive(q).r)} ÷ 2 = ${vsL(LB.derive(q).r)} ${q.u}. ` : "";
const eq2 = (a, b) => a === b ? a : `${a} = ${b}`;
/* the working, in words */
function lWork(q, R){
  const u2 = lU2(R), u3 = lU(R), A = () => exT(R.A), end = !R.A ? "" : `V = ${br(exT(R.A))} × ${vsL(R.L)} = ${exT(R.V)} ${u3}.`;
  if(q.tab === 1) return `${rT(q)}Area of the ${R.B.sh}: ${R.aT} = ${A()} ${u2}. ${end}`;
  if(q.tab === 2){
    const W = R.W, G = LB.groupsOf(W), miss = distinct((W.miss || []).map(m => `${m.how} = ${vsL(m.v)}`));
    return `${miss.length ? `Missing length${miss.length > 1 ? "s" : ""}: ${miss.join(", ")}. ` : ""}${G.length > 1 ? `The face: ${G.map(g => `${g.nm} = ${g.p.fm} = ${exT(g.p.area)}`).join(", ")}, so A = ${G.map(g => (g.on.length > 1 ? `${g.on.length} × ` : "") + exT(g.p.area)).join(" + ")} = ${A()} ${u2}` : `The face: ${G[0].on.length > 1 ? `${G[0].on.length} × ` : ""}${G[0].p.fm} = ${A()} ${u2}`}. ${end}`;
  }
  if(q.tab === 3) return `${rT(q)}The ${faceN(q.th)}: ${R.aT} = ${A()} ${u2}. ${end}`;
  if(R.wV) return `${cap(q.tab === 5 ? "outside" : "solid " + R.D.wh)}: ${eq2(R.wT, exT(R.wV))}. Hole: ${eq2(R.hT, exT(R.hV))}. V = ${exT(R.wV)} − ${exT(R.hV)}${`${exT(R.wV)} − ${exT(R.hV)}` === exT(R.V) ? "" : " = " + exT(R.V)} ${u3}.`;
  if(R.lV) return `${cap(R.D.low)}: ${eq2(R.lT, exT(R.lV))}. ${cap(R.D.up)}: ${eq2(R.uT, exT(R.uV))}. V = ${`${exT(R.lV)} + ${exT(R.uV)}` === exT(R.V) ? "" : `${exT(R.lV)} + ${exT(R.uV)} = `}${exT(R.V)} ${u3}.`;
  const m = R.m;
  return `${rT(q)}${m && m.level ? m.level[0] + " " : ""}The uniform face: ${R.aT} = ${A()} ${u2}. ${end}`;
}
const faceN = th => th === 180 ? "semicircle" : th === 90 ? "quarter circle" : "sector";
const frOf = th => { const g = gcdN(th, 360); return [th / g, 360 / g]; };
const frW = th => ({ 180:"half", 90:"a quarter", 270:"three quarters", 120:"a third", 240:"two thirds" })[th] || frOf(th).join("/");
/* wrong volumes that come from a known mistake */
function lSlips(q, R){
  const out = [], add = (a, b, msg) => out.push({ e:EXq(a, b), msg }), A = R.A, V0 = R.V, p = q.p || {}, s = R.s;
  if(A && q.tab < 4){ add(A.a, A.b, "That is the area of the uniform face: one layer. How many layers are there?"); add(V0.a * .5, V0.b * .5, "Did you halve twice?"); }
  if(q.tab === 1){
    if(q.b === "rect"){ const S0 = 2 * (p.w * p.d + p.w * q.h + p.d * q.h); add(S0, 0, "That is the surface area: what covers it. Volume is what fills it."); add(p.w + p.d + q.h, 0, "Multiply the three lengths, don’t add them."); }
    if(q.b === "tri"){ add(p.w * p.d * q.h, 0, "The base is a triangle: half of base × height."); }
    if(q.b === "trap"){ add(p.w * p.d * q.h, 0, "The base isn’t a rectangle: use both of the parallel sides."); add((p.w + p.a) * p.d * q.h, 0, "Did you halve? A trapezium is half of the two parallel sides added, times the height between them."); }
    if(q.b === "circ"){ const r = p.r; add(0, 2 * r * q.h, "2 × π × r is the distance around the circle. The area is π × r²."); add(0, 4 * r * r * q.h, `That uses the diameter. The radius is ${vsL(r)}.`); add(0, r * q.h, "Square the radius: π × r²."); add(0, 2 * r * r * q.h, "The area of a circle is π × r². There is no 2 in front."); add(0, 2 * r * q.h + 2 * r * r, "That is the surface area. Volume is what fills it."); }
  }
  if(q.tab === 2){ const B = R.B; add(B.W * B.H * q.L, 0, "That fills the whole box around it. Cut the face into shapes you know first."); }
  if(q.tab === 3){
    const r = q.r, h = q.h; add(0, r * r * h, `That is the whole cylinder. This is only ${frW(q.th)} of it.`); add(0, 4 * r * r * q.th / 360 * h, `That uses the diameter. The radius is ${vsL(r)}.`); add(0, 2 * r * q.th / 360 * h, "The area of a circle is π × r², not 2 × π × r.");
    if(q.th !== 180) add(0, r * r * h / 2, `It isn’t half of a cylinder: the angle is ${q.th}° out of 360°.`); add(0, r * r * h * q.th / 180, "A full turn is 360°, not 180°."); if(q.th > 180) add(0, r * r * h * (360 - q.th) / 360, "That is the part that is missing.");
  }
  if(q.tab === 4 && !R.D.hole){
    const L = R.lV, U = R.uV; add(L.a, L.b, `That is only the ${R.D.low}.`); add(U.a, U.b, `That is only the ${R.D.up}.`);
    if(s.k === "hb"){ add(L.a, L.b + 2 * U.b, "The top is half of a cylinder."); add(L.a, L.b + 4 * U.b, `${vsL(s.w)} is the diameter of the curved top: its radius is ${vsL(s.w / 2)}.`); add(L.a, 8 * U.b, `${vsL(s.w)} is the diameter: the radius is ${vsL(s.w / 2)}, and the top is only half of a cylinder.`); }
    if(s.k === "tb") add(L.a + 2 * U.a, 0, "The front of the top piece is a triangle: half of base × height.");
    if(s.k === "cb" || s.k === "cc"){ const t = s.r * s.r; add(L.a, L.b + U.b - 2 * t, "Nothing is hidden when we measure space: volumes just add."); add(L.a, L.b + 2 * s.r * s.h, "The area of a circle is π × r², not 2 × π × r."); if(s.k === "cb") add(L.a, s.r * s.r * (s.H + s.h), "The cylinder starts at the top of the box, so its height is only the part above it."); else add(0, s.R * s.R * s.H + s.r * s.r * (s.H + s.h), "The small cylinder’s height is only the part above the big one."); }
  }
  if(q.tab === 4 && R.D.hole){
    add(R.wV.a, R.wV.b, "That is the solid before the hole. Take the hole away."); add(R.hV.a, R.hV.b, "That is the piece taken out. What is left?"); add(R.wV.a + R.hV.a, R.wV.b + R.hV.b, "The hole takes some of it away: subtract, don’t add.");
    if(s.k === "pipe"){ add(0, (s.R - s.r) * (s.R - s.r) * s.h, "Square each radius first, then take away: (R − r)² isn’t the same as R² − r²."); add(0, 2 * (s.R - s.r) * s.h, "The area of a circle is π × r², not 2 × π × r."); }
    else add(R.wV.a, -2 * s.r * s.h, "The area of a circle is π × r², not 2 × π × r.");
  }
  return out.filter(x => x.msg && (Math.abs(x.e.a) > 1e-9 || Math.abs(x.e.b) > 1e-9));
}
/* a volume to find: the picture on the card, the model beside, the working after */
const VQ = (cat, level, q, text, o) => { const R = LB.derive(q); return AREA(lModel(q, R, "<ans", "solid", Object.assign({ cat, level, e:R.V, unit:lU(R), pre:"Volume =", q:text, pic:lPic(q, null, { scn:o && o.scn }), slips:lSlips(q, R), why:() => lWork(q, R), exact0:true }, o || {}))); };
const SHADED = { scn:{ shade:true } };
/* ---------- one layer, then the height (Sweet) ---------- */
function vLay(level, b0){
  const b = b0 || pick(["rect", "tri"]), q = lQ(1, "sweet", { u:"cm", set:{ s1:b }, ok:x => x.p.w * x.p.d % 2 === 0 && x.p.w * x.p.d >= 6 }); if(!q) return null; const R = LB.derive(q), A = R.A.a, h = q.h, u = "cm³";
  return MULTI(lModel(q, R, "stack", "solid", { cat:"vp-lay", ans:[A, h, A * h], labs:["Cubes in one layer:", "Layers:", "Volume ="], units:["", "", u], dp:null, q:`Fill this ${R.B.nm} with centimetre cubes: cover the base, then stack the layers.${b === "tri" ? " (Two halves of a cube count as one.)" : ""}`, pic:lPic(q),
    slips:[b === "tri" ? [{ x:2 * A, msg:"The base is a triangle, so it is only half of that." }] : [{ x:q.p.w + q.p.d, msg:"Rows of cubes: multiply the two lengths of the base." }], [], [{ x:A + h, msg:`There are ${h} layers of ${vsL(A)}: multiply.` }]], why:() => `The base has an area of ${R.aT} = ${vsL(A)} cm², so one layer holds ${vsL(A)} cubes. It is ${h} cm high: ${h} layers. ${vsL(A)} × ${h} = ${vsL(A * h)} cm³.` }));
}
/* ---------- the area of the face is given ---------- */
function vGiven(level){
  const lying = Math.random() < .7, q = lying ? lQ(2, level, { set:{ s2:level === "sweet" ? "easy" : "mix" }, ok:x => x.f !== "arrow" }) : lQ(1, level, { set:{ s1:pick(["tri", "trap"]) } }); if(!q) return null; const R = LB.derive(q), A = R.A.a, L = R.L, u = lU(R), wd = lying ? "long" : "high";
  return ONE(lModel(q, R, "<ans", "solid", { cat:"vp-given", key:"given" + (lying ? 1 : 0), only:lying ? ["solid", "slice", "tip", "ans"] : ["solid", "stack", "ans"], scn:{ shade:`${vsL(A)} ${lU2(R)}`, skip:["Lc*", "Lb*", "tk*"] }, unit:u, pre:"Volume =", ans:R.V.a, dp:null, show:["A"],
    q:`The shaded face of this solid has an area of ${vsL(A)} ${lU2(R)}, and it is the same all the way through. The solid is ${vsL(L)} ${R.u} ${wd}. What is its volume?`, pic:lPic(q, null, { scn:{ shade:`${vsL(A)} ${lU2(R)}`, skip:["Lc*", "Lb*", "tk*"] } }),
    slips:[{ x:A + L, msg:`Each 1 ${R.u} of length holds ${vsL(A)} ${u}: multiply, don’t add.` }, { x:A * L / 2, msg:"There is nothing to halve: the area is worked out already." }, { x:A * A, msg:"Multiply by the length, not by the area again." }, { x:2 * A * L, msg:"The two ends match, but the volume only uses the area once." }], why:() => `V = area × length = ${vsL(A)} × ${vsL(L)} = ${vsL(R.V.a)} ${u}.` }));
}
/* ---------- click the uniform face ---------- */
function vFace(level){
  const q = lQ(2, level, { set:{ s2:level === "sweet" || level === "mild" ? "easy" : "hard" } }); if(!q) return null; const R = LB.derive(q);
  return BOARDQ(lModel(q, R, "faceq", "faceq", { cat:"vp-face", key:"face" + q.f + q.fr, only:["solid", "faceq", "slice"], keepLive:["faceq"], set:{ pred:true }, scn:{ skip:["L*", "tk*"] }, view:"Slice it and see", q:`Which face of this solid is <b>uniform</b>: the same all the way through? Click it on the board, then check.`,
    why:() => `Slices ${q.fr === "front" ? "from the front" : "from the side"} are all the same shape and size, so V = the area of that face × ${vsL(R.L)} ${R.u}.` }), "face", {});
}
/* ---------- volume of a prism: standing up, and lying down ---------- */
function vPrism(level, b0){
  const b = b0 || pick(level === "sweet" ? ["rect", "tri"] : ["tri", "trap", "trap"]), q = lQ(1, level, { set:{ s1:b } }); if(!q) return null; const R = LB.derive(q), sw = level === "sweet";
  return VQ("vp-prism", level, q, `Find the volume of this ${R.B.nm}.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
function vLie(level){
  const q = lQ(2, level, { set:{ s2:level === "sweet" || level === "mild" ? "easy" : "hard" } }); if(!q) return null; const sw = level === "sweet";
  return VQ("vp-prism", level, q, `Find the volume of this solid.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- cut the face your own way ---------- */
function vCut(level){
  const q = lQ(2, level, { set:{ s2:level === "mild" ? "easy" : "hard" }, ok:x => x.f !== "house" || level === "mild" }); if(!q) return null; const R = LB.derive(q), w = level === "sweet" || level === "mild";
  const it = ONE(lModel(q, R, w ? "<ans" : ["cut"], "cut", { cat:"vp-cut", key:"cut" + q.f, work:true, keepLive:["cut"], unit:lU(R), pre:"Volume =", ans:R.V.a, dp:null, view:"Cut it your way",
    q:`Here is the uniform face of this solid. Click the dotted lines to cut it into shapes you know, then find the <b>volume of the solid</b>.`, slips:lSlips(q, R), why:() => lWork(q, it.R) }));
  return it;
}
/* ---------- cylinders ---------- */
function vCyl(level){
  const q = lQ(1, level, { set:{ s1:"circ" } }); if(!q) return null; const sw = level === "sweet";
  return VQ("vp-cyl", level, q, `Find the volume of this cylinder.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- half, quarter and any other part of a cylinder ---------- */
function vPart(level, k0){
  const k = k0 || pick(level === "sweet" ? ["half"] : level === "mild" ? ["half", "quarter"] : ["sector", "sector", "half"]), q = lQ(3, level, { set:{ s3:k }, ok:x => (k !== "sector" || (x.th !== 180 && x.th !== 90)) && x.th <= (level === "spicy" ? 270 : 180) && (level !== "mild" || Number.isInteger(x.r)) }); if(!q) return null;
  const nm = q.th === 180 ? "half cylinder" : q.th === 90 ? "quarter cylinder" : "part of a cylinder", sw = level === "sweet";
  return VQ("vp-part", level, q, `Find the volume of this ${nm}.${sw ? " Its uniform face is shaded." : ""}`, sw ? SHADED : {});
}
/* ---------- a fraction of the whole cylinder ---------- */
function vOf(level){
  const th = pick(level === "sweet" ? [90, 180] : level === "mild" ? [60, 90, 120, 45] : [40, 72, 135, 150, 240, 300]), f = frOf(th), k = rnd(3, 12) * (f[1] >= 8 ? 5 : 10), whole = f[1] * k, ans = f[0] * k, q = lQ(3, "sweet", { u:"cm", set:{ s3:"mix", giv:"r" }, ok:x => x.r >= 5 }); if(!q || whole > 3000) return null;
  q.th = th; if(!LB.okQ(q).ok) return null; const R = LB.derive(q), scn = { skip:["Lr*", "Lh"] };
  return ONE(lModel(q, R, "whole", "solid", { cat:"vp-part", key:"of" + th, only:["solid", "whole"], scn, unit:"cm³", pre:"Volume =", ans, dp:null, q:`A whole cylinder holds ${vsL(whole)} cm³. This piece was cut from it${th === 90 ? " with a right angle at the centre" : th === 180 ? " straight through the middle" : ` with an angle of ${th}° at the centre`}. What is the volume of the piece?`, pic:lPic(q, null, { scn }),
    slips:[{ x:whole - ans, msg:"That is the rest of the cylinder." }, { x:whole / 2, msg:`It isn’t half: the angle is ${th}° out of 360°.` }, { x:whole * th / 180, msg:"A full turn is 360°, not 180°." }, { x:whole / f[1], msg:`That is 1/${f[1]} of it. How many of those are there?` }], why:() => `${th}° out of 360° is ${frOf(th).join("/")} of a turn, so it is ${frOf(th).join("/")} of the cylinder: ${whole} ÷ ${f[1]}${f[0] > 1 ? ` × ${f[0]}` : ""} = ${vsL(ans)} cm³.` }));
}
/* ---------- which working gives the volume? ---------- */
function vWhich(level){
  const k = pick(level === "sweet" ? ["tri", "circ"] : level === "mild" ? ["tri", "circ", "trap", "half"] : ["trap", "half", "house", "sec"]), n = vsL;
  if(k === "house"){ const q = lQ(2, "sweet", { set:{ s2:"easy" }, ok:x => x.f === "house" }); if(!q) return null; const R = LB.derive(q), p = q.p, t = p.H - p.h, L = n(q.L), a = `${n(p.W)} × ${n(p.h)}`;
    return MC(lModel(q, R, "tip", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:"Which working gives the volume of this solid?", pic:lPic(q), opts:[`(${a} + ½ × ${n(p.W)} × ${n(t)}) × ${L}`, `${a} + ½ × ${n(p.W)} × ${n(t)} × ${L}`, `(${a} + ${n(p.W)} × ${n(t)}) × ${L}`, `(${a} + ½ × ${n(p.W)} × ${n(p.H)}) × ${L}`],
      whys:[null, "The brackets are missing: only the triangle is multiplied by the length.", "A triangle is half of base × height.", `${n(p.H)} is the height of the whole face, not of the triangle.`], why:() => lWork(q, R) })); }
  if(k === "half" || k === "sec"){ const q = lQ(3, "sweet", { set:{ s3:k === "half" ? "half" : "sector" }, ok:x => k === "half" || (x.th < 180 && x.th !== 90) }); if(!q) return null; const R = LB.derive(q), r = n(q.r), h = n(q.h), F = LB.derive(q).aT.split(" × ")[0];
    return MC(lModel(q, R, "whole", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:"Which working gives the volume of this part of a cylinder?", pic:lPic(q), opts:[`${F} × π × ${r}² × ${h}`, `π × ${r}² × ${h}`, `${F} × 2 × π × ${r} × ${h}`, k === "half" ? `½ × π × ${n(2 * q.r)}² × ${h}` : `½ × π × ${r}² × ${h}`],
      whys:[null, `That is a whole cylinder. This is ${frW(q.th)} of one.`, "2 × π × r is the distance around a circle, not its area.", k === "half" ? `${n(2 * q.r)} is the diameter.` : `It isn’t half: the angle is ${q.th}° out of 360°.`], why:() => lWork(q, R) })); }
  const q = lQ(1, "sweet", { set:{ s1:k } }); if(!q) return null; const R = LB.derive(q), p = q.p, h = n(q.h);
  const D = { tri:{ o:[`½ × ${n(p.w)} × ${n(p.d)} × ${h}`, `${n(p.w)} × ${n(p.d)} × ${h}`, `½ × (${n(p.w)} + ${n(p.d)}) × ${h}`, `½ × ${n(p.w)} × ${n(p.d)}`], y:[null, "That is a rectangular prism: the base is a triangle.", "That adds the two lengths of the triangle. Multiply them.", "That is only one layer."] },
    trap:{ o:[`½ × (${n(p.w)} + ${n(p.a)}) × ${n(p.d)} × ${h}`, `(${n(p.w)} + ${n(p.a)}) × ${n(p.d)} × ${h}`, `${n(p.w)} × ${n(p.d)} × ${h}`, `½ × ${n(p.w)} × ${n(p.a)} × ${h}`], y:[null, "Halve the two parallel sides added together.", "That is a rectangular prism.", "The height between the parallel sides is missing."] },
    circ:{ o:[`π × ${n(p.r)}² × ${h}`, `2 × π × ${n(p.r)} × ${h}`, `π × ${n(2 * p.r)}² × ${h}`, `π × ${n(p.r)} × ${h}`], y:[null, "2 × π × r is the distance around the circle: that is the label, not what fills it.", `${n(2 * p.r)} is the diameter.`, "Square the radius."] } }[k];
  return MC(lModel(q, R, "lay", "solid", { cat:"vp-which", key:"which" + k, calc:true, two:true, q:`Which working gives the volume of this ${R.B.nm}?`, pic:lPic(q), opts:D.o, whys:D.y, why:() => lWork(q, R) }));
}
/* ---------- same base area, same height ---------- */
function vSame(level){
  const q = lQ(1, "sweet", { u:"cm", set:{ s1:pick(["rect", "tri"]) }, ok:x => x.p.w * x.p.d % 2 === 0 }); if(!q) return null; const R = LB.derive(q), A = R.A.a;
  return MC(lModel(q, R, "solid", "same", { cat:"vp-same", key:"same", after:true, only:["same"], view:"One layer at a time", q:`These three solids are all ${q.h} cm high, and each base has an area of ${vsL(A)} cm². Which one holds the most?`, pic:lPic(q, "sameq", { set:{ pred:true }, W:560, H:230, u:13, wide:true, aria:"Three solids with the same height and different bases" }),
    opts:[q.b].concat(["circ", "tri", "rect", "L"].filter(x => x !== q.b)).slice(0, 3).map(x => ({ rect:"The box", tri:"The triangular prism", circ:"The cylinder", L:"The L-shaped prism" })[x]).concat("They all hold the same"), right:3, keep:true, two:true, whys:["Compare one layer of each: how many cubes?", "Compare one layer of each: how many cubes?", "Compare one layer of each: how many cubes?", null], why:() => `One layer of each holds ${vsL(A)} cm³, and there are ${q.h} layers: ${vsL(A)} × ${q.h} = ${vsL(A * q.h)} cm³ every time. The shape of the base doesn’t matter.` }));
}
/* ---------- double it ---------- */
function vDbl(level){
  const k = pick(level === "sweet" || level === "mild" ? ["four", "prism"] : level === "medium" ? ["four", "both", "prism3"] : ["both", "third", "trip", "prism3"]), q = lQ(1, "sweet", { u:"cm", set:{ s1:k.startsWith("prism") ? "rect" : "circ" }, ok:x => !x.p.r || x.p.r >= 2 }); if(!q) return null; const R = LB.derive(q), V0 = exT(R.V), n = vsL, b = R.V.b || R.V.a, pi = R.V.b ? "π" : "", T = f => `${n(b * f)}${pi} cm³`;
  const base = o => MC(lModel(q, R, "solid", "ans", Object.assign({ cat:"vp-dbl", key:"dbl:" + k, after:true, only:["solid", "lay", "stack", "ans"], pic:lPic(q), two:true }, o)));
  if(k === "four") return base({ q:"Which change makes the volume of this cylinder 4 times as big?", opts:["Double the radius", "Double the height", "Double the radius and the height", "Add 4 cm to the height"], whys:[null, "That gives twice as many layers: 2 times as big.", "That is 4 times for the radius, then 2 times for the height: 8 times as big.", "Adding isn’t the same as multiplying."], why:() => `The radius is squared, so doubling it makes each layer 2² = 4 times as big: from ${V0} cm³ to ${T(4)}.` });
  if(k === "prism") return base({ q:"The base of this box stays the same, but its height is doubled. What happens to the volume?", opts:["It is 2 times as big", "It is 4 times as big", "It is 8 times as big", "It goes up by 2 cm³"], whys:[null, "The layers don’t change: only how many there are.", "Only one of the three lengths is doubled.", "Doubling multiplies."], why:() => `Every layer is the same, and there are twice as many: from ${V0} cm³ to ${T(2)}.` });
  if(k === "prism3") return base({ q:"All three lengths of this box are doubled. What happens to the volume?", opts:["It is 8 times as big", "It is 2 times as big", "It is 4 times as big", "It is 6 times as big"], whys:[null, "Each length is doubled, one after the other: 2 × 2 × 2.", "That is what happens to the area of each face.", "Doubling three times multiplies: 2 × 2 × 2, not 2 + 2 + 2."], why:() => `2 × 2 × 2 = 8: from ${V0} cm³ to ${T(8)}.` });
  if(k === "both") return base({ q:"The radius of this cylinder is doubled and its height is halved. What happens to the volume?", opts:["It is 2 times as big", "It stays the same", "It is 4 times as big", "It is half as big"], whys:[null, "The radius is squared, so it counts twice.", "That is only the radius. The height is halved too.", "Doubling the radius does more than halving the height."], why:() => `The radius makes it 2² = 4 times as big, and the height halves it: 4 ÷ 2 = 2. From ${V0} cm³ to ${T(2)}.` });
  if(k === "trip") return base({ q:"The radius of this cylinder is 3 times as long and its height stays the same. What happens to the volume?", opts:["It is 9 times as big", "It is 3 times as big", "It is 6 times as big", "It is 27 times as big"], whys:[null, "The radius is squared.", "3² is 3 × 3, not 3 × 2.", "Only the radius changes, and it is squared, not cubed."], why:() => `The radius is squared: 3² = 9. From ${V0} cm³ to ${T(9)}.` });
  return base({ q:"The radius of this cylinder is halved. What could you do to the height to keep the volume the same?", opts:["Make it 4 times as high", "Make it twice as high", "Keep it the same", "Make it 8 times as high"], whys:[null, "Half the radius makes each layer a quarter of the size, not half.", "Then it would hold less.", "Then it would hold more."], why:() => `Half the radius makes each layer (½)² = ¼ of the size, so it needs 4 times as many layers.` });
}
/* ---------- spot the mistake ---------- */
function vMis(level){
  const who = pick(NAMESP), n = vsL, k = pick(level === "sweet" ? ["tri", "circ"] : level === "mild" ? ["diam", "circ", "tri", "half"] : level === "medium" ? ["face", "sec", "diam", "trap"] : ["face", "sec", "slant", "trap"]);
  const MM = (q, R, text, opts, stop, why) => MC(lModel(q, R, stop, "solid", { cat:"vp-mis", key:"m:" + k, two:true, q:text, pic:lPic(q), opts, why:() => why || lWork(q, R) }));
  if(k === "face" || k === "slant"){ const q = lQ(2, "sweet", { set:{ s2:k === "face" ? "mix" : "easy" }, ok:x => k === "face" ? ["house", "corner", "barn", "arrow", "T"].includes(x.f) : x.f === "house" }); if(!q) return null; const R = LB.derive(q), u = lU(R);
    if(k === "face"){ const bt = R.f.out.filter(p => Math.abs(p[1] - R.B.H * 0) < 1e-6).map(p => p[0]), w = Math.max(...bt) - Math.min(...bt); if(!(w > 0) || Math.abs(w * R.B.H - R.A.a) < 1e-6) return null;
      return MM(q, R, `${who} finds the area of the bottom of this solid, ${n(w)} × ${n(q.L)} = ${n(rd(w * q.L, 4))} ${lU2(R)}, then multiplies by the height, ${n(R.B.H)}. What went wrong?`, ["The bottom isn’t uniform: slices from above change", "Nothing: that is right", "The bottom’s area should be halved", "The height should be squared"], "slice"); }
    const p = q.p, t = p.H - p.h, bad = p.W * p.h * q.L + p.W * p.H / 2 * q.L;
    return MM(q, R, `For the triangle at the top of the front, ${who} writes ½ × ${n(p.W)} × ${n(p.H)}. What went wrong?`, [`The triangle is only ${n(t)} ${R.u} high`, "Nothing: that is right", "A triangle isn’t halved", `It should be ½ × ${n(p.W)} × ${n(q.L)}`], "tip"); }
  if(k === "half" || k === "sec"){ const q = lQ(3, "sweet", { set:{ s3:k === "half" ? "half" : "sector" }, ok:x => k === "half" || (x.th < 180 && x.th !== 90) }); if(!q) return null; const R = LB.derive(q), r = n(q.r), h = n(q.h);
    if(k === "half") return MM(q, R, `${who} says the volume of this half cylinder is π × ${r}² × ${h} = ${exT(R.whole)} ${lU(R)}. What went wrong?`, ["That is the whole cylinder: halve it", "Nothing: that is right", `It should be 2 × π × ${r} × ${h}`, "The height should be halved as well"], "whole");
    return MM(q, R, `The angle of this piece is ${q.th}°. ${who} says it is ${frOf(q.th * 2 > 360 ? q.th : q.th * 2).join("/")} of a cylinder, because ${q.th} ÷ 180 = ${frOf(q.th * 2).join("/")}. What went wrong?`, ["A full turn is 360°, not 180°", "Nothing: that is right", "It should be 180 ÷ " + q.th, "The angle doesn’t matter, only the radius"], "solid", `${q.th} out of 360 is ${frOf(q.th).join("/")}. ${lWork(q, R)}`); }
  const b = k === "diam" ? "circ" : k, q = lQ(1, "sweet", { set:{ s1:b, giv:k === "diam" ? "d" : "r" } }); if(!q) return null; const R = LB.derive(q), p = q.p, h = n(q.h), u = lU(R);
  if(k === "tri") return MM(q, R, `${who} says the volume of this prism is ${n(p.w)} × ${n(p.d)} × ${h} = ${n(p.w * p.d * q.h)} ${u}. What went wrong?`, ["The base is a triangle, so its area should be halved", "Nothing: that is right", "The three lengths should be added", "The height should be squared"], "solid");
  if(k === "trap") return MM(q, R, `For the base of this prism, ${who} writes ${n(p.w)} × ${n(p.d)} = ${n(rd(p.w * p.d, 4))} ${lU2(R)}. What went wrong?`, [`The base is a trapezium: the other parallel side is only ${n(p.a)} ${R.u}`, "Nothing: that is right", "It should be ½ × " + n(p.w) + " × " + n(p.d), `It should be multiplied by ${n(p.a)} as well`], "solid");
  if(k === "circ") return MM(q, R, `${who} says the volume of this cylinder is 2 × π × ${n(p.r)} × ${h}. What went wrong?`, [`2 × π × ${n(p.r)} is the distance around the circle, not its area`, "Nothing: that is right", "The 2 should be a ½", "The height should be squared"], "solid");
  return MM(q, R, `${who} says the volume of this cylinder is π × ${n(2 * p.r)}² × ${h}. What went wrong?`, [`${n(2 * p.r)} is the diameter: the radius is ${n(p.r)}`, "Nothing: that is right", `It should be 2 × π × ${n(2 * p.r)} × ${h}`, "The height should be halved"], "solid");
}
/* ---------- back from a volume ---------- */
const backM = (q, R, say, o) => lModel(q, R, "solid", "solid", Object.assign({ cat:"vp-back", after:true, view:"Check it forwards", pic:lPic(q, null, { scn:Object.assign({ say }, (o || {}).pscn || {}) }), dp:null }, o || {}));
function vBack(level, k0){
  const k = k0 || pick(level === "medium" ? ["len", "cylh", "boxh", "len"] : ["cylr", "trih", "ang", "cylh", "cylr"]), n = vsL;
  if(k === "len"){ const q = lQ(2, "mild", {}); if(!q) return null; const R = LB.derive(q), A = R.A.a, V0 = R.V.a, u = lU(R), sh = { shade:`${n(A)} ${lU2(R)}`, skip:["Lc*", "tk*"] };
    return ONE(backM(q, R, { Lh:"?" }, { key:"b:len", scn:sh, pscn:sh, only:["solid", "slice", "tip", "ans"], unit:R.u, pre:"Length =", ans:q.L, q:`The shaded face of this solid has an area of ${n(A)} ${lU2(R)}, and it is the same all the way through. The volume is ${n(V0)} ${u}. How long is the solid?`, slips:[{ x:V0 * A, msg:"Volume = area × length, so divide to go back." }, { x:V0 - A, msg:"Undo multiplying by dividing, not by taking away." }, { x:A / V0, msg:"Divide the volume by the area." }], why:() => `${n(A)} × length = ${n(V0)}, so the length is ${n(V0)} ÷ ${n(A)} = ${n(q.L)} ${R.u}.` })); }
  if(k === "boxh"){ const q = lQ(1, "mild", { set:{ s1:"rect" } }); if(!q) return null; const R = LB.derive(q), A = R.A.a, V0 = R.V.a;
    return ONE(backM(q, R, { Lh:"?" }, { key:"b:boxh", unit:R.u, pre:"Height =", ans:q.h, q:`This box has a volume of ${n(V0)} ${lU(R)}. How high is it?`, slips:[{ x:A, msg:"That is the area of the base. How many layers make the volume?" }, { x:V0 / q.p.w, msg:"Divide by the width of the base as well." }, { x:V0 / q.p.d, msg:"Divide by the length of the base as well." }, { x:V0 / (q.p.w + q.p.d), msg:"Multiply the two lengths of the base, then divide." }], why:() => `The base is ${R.aT} = ${n(A)} ${lU2(R)}, and ${n(V0)} ÷ ${n(A)} = ${n(q.h)} ${R.u}.` })); }
  if(k === "cylh" || k === "cylr"){ const q = lQ(1, "sweet", { set:{ s1:"circ" }, ok:x => x.p.r >= 2 && x.p.r !== x.h }); if(!q) return null; const R = LB.derive(q), r = q.p.r, h = q.h, V0 = exT(R.V), u = R.u;
    if(k === "cylh") return ONE(backM(q, R, { Lh:"?" }, { key:"b:cylh", unit:u, pre:"Height =", ans:h, q:`This cylinder has a volume of exactly ${V0} ${lU(R)}. How high is it?`, slips:[{ x:r * r * h / (2 * r), msg:"That divides by the distance around the circle. Divide by its area, π × r²." }, { x:r * h, msg:"Square the radius, then divide." }, { x:r * r, msg:"That is the area of the base, without the π. How many layers make the volume?" }], why:() => `The base is π × ${n(r)}² = ${exT(R.A)} ${lU2(R)}, and ${V0} ÷ ${exT(R.A)} = ${n(h)} ${u}.` }));
    return ONE(backM(q, R, { Lr:"r = ?" }, { key:"b:cylr", unit:u, pre:"Radius =", ans:r, q:`This cylinder is ${n(h)} ${u} high and has a volume of exactly ${V0} ${lU(R)}. What is its radius?`, slips:[{ x:r * r, msg:"That is r². Take the square root." }, { x:r * r / 2, msg:"r² = that × 2. Undo a square with a square root, not by halving." }, { x:2 * r, msg:"That is the diameter." }, { x:r * r * h, msg:"Divide by the height first." }], why:() => `π × r² × ${n(h)} = ${V0}, so r² = ${n(r * r * h)} ÷ ${n(h)} = ${n(r * r)} and r = √${n(r * r)} = ${n(r)} ${u}.` })); }
  if(k === "trih"){ const q = lQ(1, "sweet", { set:{ s1:"tri" }, ok:x => x.p.w !== x.p.d }); if(!q) return null; const R = LB.derive(q), p = q.p, V0 = R.V.a, u = R.u;
    return ONE(backM(q, R, { Lb1:"?" }, { key:"b:trih", unit:u, pre:"Length =", ans:p.d, q:`This triangular prism has a volume of ${n(V0)} ${lU(R)}. One side of its base is marked <b class="cUnk">?</b>. How long is it?`, slips:[{ x:V0 / (p.w * q.h), msg:"The base is a triangle, half of base × height: double before you divide." }, { x:V0 / q.h, msg:"That is the area of the triangle. Now find its other side." }, { x:p.d * 4, msg:"Double once, to undo the half." }], why:() => `The triangle’s area is ${n(V0)} ÷ ${n(q.h)} = ${n(R.A.a)} ${lU2(R)}. ½ × ${n(p.w)} × ? = ${n(R.A.a)}, so ? = 2 × ${n(R.A.a)} ÷ ${n(p.w)} = ${n(p.d)} ${u}.` })); }
  const q = lQ(3, "sweet", { set:{ s3:"mix" }, ok:x => x.r >= 3 && x.th !== 180 && x.th !== 90 && x.th < 200 && LB.piCo(LB.derive(x).V.b).dec != null }); if(!q) return null; const R = LB.derive(q), W = exT(R.whole), V0 = exT(R.V), f = frOf(q.th);
  return ONE(backM(q, R, { angt:"?" }, { key:"b:ang", unit:"°", pre:"Angle =", ans:q.th, hint:"Type the angle in degrees.", q:`This piece of a cylinder has a volume of exactly ${V0} ${lU(R)}. What is the angle at its centre?`, slips:[{ x:360 - q.th, msg:"That is the part that is missing." }, { x:q.th / 2, msg:"A full turn is 360°, not 180°." }, { x:360 * f[1] / f[0], msg:"Divide the piece by the whole, not the whole by the piece." }], why:() => `The whole cylinder is π × ${n(q.r)}² × ${n(q.h)} = ${W} ${lU(R)}. The piece is ${V0} out of ${W}, which is ${f.join("/")} of it, and ${f.join("/")} of 360° is ${q.th}°.` }));
}
/* =====================================================================
   COMPOSITE SOLIDS AND CAPACITY (scope com) — Layer by Layer (ENG.lbl),
   tabs 4 and 5. Two solids joined: volumes just add; a hole taken away;
   which working; cover or fill, three jobs to sort; mL, L and kL; how
   many litres; concrete, soil and air, and what they cost; the depth of
   the water; half as deep isn't always half full; spot the mistake; and
   back from a volume to a height, a radius or a depth.
   ===================================================================== */
const JOINS = { cb:["box", "cylinder"], cc:["big cylinder", "small cylinder"], hb:["box", "half cylinder"], tb:["box", "triangular prism"] };
/* nothing too thin for its labels */
const fitS = s => s.k === "pipe" ? s.h / s.R <= 2.4 && s.r / s.R >= .4 : s.k === "bh" ? s.r >= 1.5 && 2 * s.r / Math.min(s.w, s.d) >= .4 : s.k === "cb" || s.k === "cc" ? s.h / s.r <= 2.7 : true;
function jQ(level, pool, o){ const k = pick(pool); return lQ(4, level, Object.assign({ set:{ s4:["pipe", "bh"].includes(k) ? "hole" : "join" }, ok:x => x.s.k === k && fitS(x.s) }, o || {})); }
/* ---------- two solids joined ---------- */
function kAdd(level, k0){
  const k = k0 || pick(level === "sweet" ? ["tb", "cb"] : level === "mild" ? ["cb", "cc", "tb", "hb"] : level === "medium" ? ["hb", "cb", "cc"] : ["hb", "cc", "cb"]), q = jQ(level, [k]); if(!q) return null;
  const R = LB.derive(q), u = lU(R), nm = `${/^[aeiou]/i.test(R.D.nm) ? "an" : "a"} ${R.D.nm}`;
  if(level === "sweet"){
    const e = [R.lV, R.uV, R.V], pi = R.pi;
    return MULTI(lModel(q, R, "<ans", "solid", { cat:"vc-add", ans:e.map(exV), e, labs:[cap(R.D.low) + " =", cap(R.D.up) + " =", "Volume ="], units:[u, u, u], dp:pi ? 1 : null, set:{ ans:"both", dp:1 }, q:`This solid is ${nm}. Find each volume, then add them.${pi ? " Give each answer to 1 decimal place." : ""}`, pic:lPic(q),
      slips:[[{ e:R.uV, msg:`That is the ${R.D.up}.` }], [{ e:R.lV, msg:`That is the ${R.D.low}.` }, { e:EXq(2 * R.uV.a, 2 * R.uV.b), msg:k === "tb" ? "The front of it is a triangle: half of base × height." : "" }, k === "cb" ? { e:EXq(0, 2 * q.s.r * q.s.h), msg:"The area of a circle is π × r²." } : { x:-1 }].filter(x => x.msg), lSlips(q, R)],
      why:() => lWork(q, R) + (pi ? ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${LB.fx(exV(x), 1)}`).join(", ")}.` : "") }));
  }
  return VQ("vc-add", level, q, `This solid is ${nm}. Find its volume.`);
}
/* the two volumes are given: is anything lost where they touch? */
function kGiven(level){
  const k = pick(["cb", "cc"]), q = jQ(level === "sweet" ? "sweet" : "mild", [k]); if(!q) return null; const R = LB.derive(q), u = lU(R), a = rd(exV(R.lV), 1), b = rd(exV(R.uV), 1), c = rd(PIN * q.s.r * q.s.r, 1), ans = rd(a + b, 1);
  return ONE(lModel(q, R, "apart", "solid", { cat:"vc-add", key:"given" + k, unit:u, pre:"Volume =", ans, dp:null, q:`On its own, the ${R.D.low} holds ${vsL(a)} ${u} and the ${R.D.up} holds ${vsL(b)} ${u}. They are joined, and the circle where they touch has an area of ${vsL(c)} ${lU2(R)}. What is the volume of the new solid?`, pic:lPic(q),
    slips:[{ x:rd(a + b - 2 * c, 1), msg:"That is for a surface area. Nothing is hidden when we measure space, so volumes just add." }, { x:rd(a + b - c, 1), msg:"No space is lost where they touch: volumes just add." }, { x:rd(Math.abs(a - b), 1), msg:"Joined together, they hold both amounts." }], why:() => `No space is lost where they touch, so the volumes just add: ${vsL(a)} + ${vsL(b)} = ${vsL(ans)} ${u}. (The hidden circles only matter for surface area.)` }));
}
/* ---------- a hole taken away ---------- */
function kHole(level, k0){
  const k = k0 || pick(["pipe", "bh"]), q = jQ(level, [k], { u:"cm" }); if(!q) return null; const R = LB.derive(q), u = lU(R);
  if(level === "sweet"){ const e = [R.wV, R.hV, R.V];
    return MULTI(lModel(q, R, "<ans", "solid", { cat:"vc-hole", ans:e.map(exV), e, labs:["Before the hole =", "The hole =", "What is left ="], units:[u, u, u], dp:1, set:{ ans:"both", dp:1 }, q:`A hole goes right through this ${R.D.wh}. Find the volume before the hole, the volume of the hole, then what is left. Give each answer to 1 decimal place.`, pic:lPic(q),
      slips:[[{ e:R.hV, msg:"That is the hole." }], [{ e:R.wV, msg:"That is the whole solid." }], lSlips(q, R)], why:() => lWork(q, R) + ` On the calculator, ${e.filter(hasPi).map(x => `${exT(x)} ≈ ${LB.fx(exV(x), 1)}`).join(", ")}.` })); }
  return VQ("vc-hole", level, q, k === "pipe" ? "How much plastic is in this pipe? Find the volume of the part that isn’t hollow." : "A round hole goes right through this wooden block. What volume of wood is left?");
}
/* ---------- which working? ---------- */
function kWhich(level){
  const k = pick(level === "sweet" ? ["cb", "tb"] : level === "mild" ? ["cb", "pipe", "tb"] : ["hb", "pipe", "bh"]), q = jQ("sweet", [k]); if(!q) return null; const R = LB.derive(q), s = q.s, n = vsL, B = s.w ? `${n(s.w)} × ${n(s.d)} × ${n(s.H || s.h)}` : "", C = (r, h) => `π × ${n(r)}² × ${n(h)}`, r2 = (r, h) => `2 × π × ${n(r)} × ${n(h)}`;
  const D = {
    cb:{ o:[`${B} + ${C(s.r, s.h)}`, `${B} + ${C(s.r, s.h)} − 2 × π × ${n(s.r)}²`, `${B} + ${C(s.r, s.h + s.H)}`, `${B} + ${r2(s.r, s.h)}`], y:[null, "Nothing is taken away where they touch: that is only for surface area.", "The cylinder starts at the top of the box.", "The area of a circle is π × r²."] },
    tb:{ o:[`${B} + ½ × ${n(s.w)} × ${n(s.t)} × ${n(s.d)}`, `${B} + ${n(s.w)} × ${n(s.t)} × ${n(s.d)}`, `${B} + ½ × ${n(s.w)} × ${n(s.t + s.H)} × ${n(s.d)}`, `${n(s.w)} × ${n(s.d)} × ${n(s.H + (s.t || 0))}`], y:[null, "The front of the top piece is a triangle: half of base × height.", "The triangle’s height is only the part above the box.", "That fills the whole box around it."] },
    hb:{ o:[`${B} + ½ × ${C(s.w / 2, s.d)}`, `${B} + ${C(s.w / 2, s.d)}`, `${B} + ½ × ${C(s.w, s.d)}`, `${B} + ½ × ${r2(s.w / 2, s.d)}`], y:[null, "The top is half of a cylinder.", `${n(s.w)} is the diameter of the curved top.`, "The area of a circle is π × r²."] },
    pipe:{ o:[`${C(s.R, s.h)} − ${C(s.r, s.h)}`, `π × (${n(s.R)} − ${n(s.r)})² × ${n(s.h)}`, `${C(s.R, s.h)} + ${C(s.r, s.h)}`, `${r2(s.R, s.h)} − ${r2(s.r, s.h)}`], y:[null, "Square each radius first, then take away.", "The hole is empty: take it away.", "The area of a circle is π × r²."] },
    bh:{ o:[`${B} − ${C(s.r, s.h)}`, `${B} + ${C(s.r, s.h)}`, `${B} − ${r2(s.r, s.h)}`, `${B} − π × ${n(s.r)}²`], y:[null, "The hole is empty: take it away.", "The area of a circle is π × r².", "That takes away an area. The hole goes all the way through, so it is a volume."] } }[k];
  return MC(lModel(q, R, R.D.hole ? "solid" : "apart", "solid", { cat:"vc-which", key:"which" + k, calc:true, two:true, q:`Which working gives the volume of this ${R.D.nm}?`, pic:lPic(q), opts:D.o, whys:D.y, why:() => lWork(q, R) }));
}
/* ---------- cover or fill? three jobs to sort ---------- */
const THING = { pool:"a swimming pool", tank:"a rainwater tank", fish:"a fish tank", trough:"a water trough", feed:"a horse trough", skip:"a skip bin", steps:"two concrete steps", pipe:"a concrete pipe", stand:"a stand for a statue", shed:"a shed", cheese:"a wedge of cheese" };
function kSort(level){
  const c = pick({ sweet:["fish", "tank", "trough"], mild:["pool", "feed", "shed", "skip"], medium:["steps", "pipe", "skip", "stand"], spicy:["pipe", "stand", "cheese", "steps"] }[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, F = C.cf.filter(x => x[1] === "f").map(x => lc(x[0])), K = C.cf.filter(x => x[1] === "c").map(x => lc(x[0]));
  return SORTQ(lModel(q, R, "solid", "solid", { cat:"vc-sort", key:"sort" + c, only:["solid", "cover"], view:"Cover or fill?", scn:{ skip:["L*"] }, pic:lPic(q, null, { scn:{ skip:["L*"] } }), q:`This is ${THING[c]}. Here are three jobs to do with it. Does each one <b>cover</b> a surface, or <b>fill</b> a space?`,
    why:() => `Covering is an area, in ${lU2(R)}: ${andJ(K)}. Filling is a volume, in ${lU(R)}: ${andJ(F)}.` }), C.cf);
}
/* ---------- mL, L and kL ---------- */
function kUnit(level){
  const n = vsL, T = {
    a:() => { const v = 50 * rnd(5, 19); return { q:`A glass jug holds ${n(v)} cm³ of water. How many millilitres is that?`, a:v, u:"mL", s:[[v / 1000, "That is how many litres."], [v * 10, "1 cm³ holds exactly 1 mL."], [v / 10, "1 cm³ holds exactly 1 mL."]], w:`1 cm³ holds 1 mL, so ${n(v)} cm³ holds ${n(v)} mL.` }; },
    b:() => { const v = 250 * rnd(3, 19); return { q:`A vase holds ${n(v)} cm³ of water. How many litres is that?`, a:v / 1000, u:"L", s:[[v, "That is how many millilitres."], [v / 100, "1000 cm³ make 1 litre, not 100."], [v / 10, "1000 cm³ make 1 litre."], [v / 1e6, "Divide by 1000 once."]], w:`1000 cm³ make 1 litre: ${n(v)} ÷ 1000 = ${n(v / 1000)} L.` }; },
    c:() => { const v = pick([1.5, 2.4, 3.5, 4.5, 12, 7.5, 2.25]); return { q:`A water tank holds ${n(v)} m³. How many litres is that?`, a:v * 1000, u:"L", s:[[v * 10, "A cubic metre holds much more than that: 10 layers, with 100 litres in each."], [v * 100, "100 litres is only one layer of a cubic metre. There are 10 layers."], [v / 1000, "A litre is much smaller than a cubic metre, so there are more of them: multiply."], [v * 1e6, "That is how many millilitres."]], w:`1 m³ holds 1000 litres: ${n(v)} × 1000 = ${n(v * 1000)} L.` }; },
    d:() => { const v = pick([500, 1200, 2500, 3600, 18000, 45000, 750]); return { q:`A tank holds ${n(v)} litres. How many cubic metres is that?`, a:v / 1000, u:"m³", s:[[v * 1000, "A cubic metre is bigger than a litre, so there are fewer of them: divide."], [v / 100, "1 m³ holds 1000 litres, not 100."], [v / 10, "1 m³ holds 1000 litres, not 10."], [v / 1e6, "Divide by 1000 once."]], w:`1 m³ holds 1000 litres: ${n(v)} ÷ 1000 = ${n(v / 1000)} m³.` }; },
    e:() => { const v = pick([32000, 48000, 56000, 75000, 28500, 90000]); return { q:`A swimming pool holds ${n(v)} litres. How many kilolitres is that?`, a:v / 1000, u:"kL", s:[[v * 1000, "A kilolitre is 1000 litres, so there are fewer of them: divide."], [v / 100, "1 kL is 1000 L."], [v, "Kilo means 1000: 1 kL is 1000 L."]], w:`1 kL is 1000 L: ${n(v)} ÷ 1000 = ${n(v / 1000)} kL. That is also ${n(v / 1000)} m³.` }; },
    f:() => { const v = pick([1.25, 1.5, 2, .6, .75, 3.2]); return { q:`A bottle holds ${n(v)} litres. How many cubic centimetres is that?`, a:v * 1000, u:"cm³", s:[[v * 100, "1 litre is 1000 cm³, not 100."], [v * 10, "1 litre is 1000 cm³."], [v / 1000, "A cubic centimetre is much smaller than a litre: multiply."]], w:`1 litre is 1000 cm³: ${n(v)} × 1000 = ${n(v * 1000)} cm³.` }; },
    g:() => { const v = pick([2, 3, 4, .5, 1.5, 2.5]); return { q:`A box has a volume of ${n(v)} m³. How many cubic centimetres is that?`, a:v * 1e6, u:"cm³", s:[[v * 100, "1 m is 100 cm, but a cubic metre is 100 cm long, wide and high."], [v * 1000, "That is how many litres."], [v * 10000, "That is for square metres: a cubic metre is 100 × 100 × 100."]], w:`1 m³ is 100 × 100 × 100 = ${n(1e6)} cm³: ${n(v)} × ${n(1e6)} = ${n(v * 1e6)} cm³.` }; },
    h:() => { const m = 250 * rnd(1, 3), k = pick([4, 6, 8, 12]); return { q:`A tank in a kitchen holds ${n(k * m)} cm³ of water. How many ${m} mL glasses can it fill?`, a:k, u:"", s:[[k * m / 1000, "That is how many litres. How many glasses is it?"], [k * 1000, "1 cm³ is 1 mL already."]], w:`${n(k * m)} cm³ is ${n(k * m)} mL, and ${n(k * m)} ÷ ${m} = ${k} glasses.` }; }
  };
  const k = pick({ sweet:["a", "b", "c", "f"], mild:["b", "c", "d", "f"], medium:["d", "e", "g", "h"], spicy:["g", "e", "d", "h"] }[level]), D = T[k](), ans = rd(D.a, 6);
  return ONE({ cat:"vc-unit", key:"unit" + k, unit:D.u, pre:D.u ? "" : "Glasses =", ans, dp:null, q:D.q, slips:D.s.map(([x, msg]) => ({ x, msg })), why:() => D.w });
}
/* ---------- how many litres? ---------- */
const litOf = R => R.val / (R.u === "cm" ? 1000 : 1 / 1000);
function holdSlips(q, R){
  const f = R.u === "cm" ? 1 / 1000 : 1000, L = litOf(R), out = [{ x:R.val, msg:`That is the volume in ${lU(R)}. Now change it to litres.` }], add = (x, msg) => out.push({ x, msg });
  if(R.u === "m"){ add(R.val * 10, "1 m³ holds 1000 litres, not 10."); add(R.val * 100, "1 m³ holds 1000 litres, not 100."); } else { add(R.val / 100, "1000 cm³ make 1 litre, not 100."); add(R.val / 10, "1000 cm³ make 1 litre, not 10."); }
  if(q.c === "pool"){ add((q.a + q.D) / 2 * q.l * q.w * f, `The water is ${vsL(q.g)} m below the top, so it isn’t that deep.`); add((q.D - q.g) * q.l * q.w * f, "The floor slopes, so it isn’t that deep all the way along."); add((q.a - q.g) * q.l * q.w * f, "The floor slopes: it is deeper at the other end."); add(2 * R.val * f, "Did you halve? The face is a trapezium."); }
  if(q.c === "fish") add(q.w * q.d * q.h * f, `It is only filled to ${q.g} cm below the top.`);
  if(q.c === "feed"){ add(q.a * q.h * q.d * f, "The end is a trapezium, not a rectangle."); add(2 * R.val * f, "Did you halve? The end is a trapezium."); }
  if(q.c === "trough"){ add(2 * L, "It is half of a cylinder."); add(4 * L, `That uses the diameter. The radius is ${vsL(R.r)}.`); }
  if(q.c === "tank"){ add(4 * L, `That uses the diameter. The radius is ${vsL(R.r)}.`); add(2 * PIN * R.r * q.h * f, "The area of a circle is π × r²."); }
  return out;
}
function kHold(level, c0){
  const c = c0 || pick({ sweet:["fish", "tank"], mild:["fish", "tank", "trough", "feed"], medium:["trough", "feed", "tank", "pool"], spicy:["pool", "trough", "pool"] }[level]), q = lCtx(c, lGiv(level)); if(!q) return null;
  const R = LB.derive(q), C = R.C, D = q.giv === "d" ? `a diameter of ${vsL(2 * R.r)} ${R.u}` : `a radius of ${vsL(R.r || 0)} ${R.u}`, L = litOf(R), dp = R.pi ? R.u === "m" ? 0 : 1 : null, cv = R.u === "cm" ? `÷ 1000` : `× 1000`;
  return ONE(lModel(q, R, "cube", "solid", { cat:"vc-hold", key:"hold" + c, ans:L, dp, e:null, unit:"litres", pre:"It holds", hint:dp === 0 ? "Give your answer to the nearest litre." : null, set:{ ans:"both", dp:1 }, q:C.ask(q, D) + (dp === 0 ? " Answer to the nearest litre." : dp === 1 ? " Answer to 1 decimal place." : ""), pic:lPic(q),
    slips:holdSlips(q, R), why:() => `${lWork(q, R)} In litres: ${br(exT(R.V))} ${cv} ${R.pi ? "≈" : "="} ${dp == null ? vsL(L) : LB.fx(L, dp)} L.` }));
}
/* ---------- concrete, soil and air ---------- */
function kMake(level, c0){
  const c = c0 || pick({ sweet:["skip", "cheese"], mild:["skip", "steps", "shed", "cheese"], medium:["pipe", "steps", "stand", "cheese", "shed"], spicy:["stand", "pipe", "stand"] }[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, m = LB.money, sl = lSlips2(q, R);
  if(q.rate) return ONE(lModel(q, R, "<ans", "solid", { cat:"vc-make", key:"make" + c, money:true, ans:R.cost, dp:2, pre:"Cost =", unit:"", post:"", set:{ ans:"both", dp:1 }, q:C.ask(q) + " Answer to the nearest cent.", pic:lPic(q, null, c === "pipe" ? { scn:{ skip:["Lr", "LR"] } } : {}),
    slips:sl.map(x => ({ x:exV(x.e) * q.rate, msg:x.msg })).concat([{ x:R.val, msg:"That is the volume. Now find what it costs." }]), why:() => `${lWork(q, R)} Cost: ${br(exT(R.V))} × ${m(q.rate)} ${R.pi ? "≈" : "="} ${m(R.cost)}.` }));
  return AREA(lModel(q, R, "<ans", "solid", { cat:"vc-make", key:"make" + c, level, e:R.V, unit:lU(R), pre:"Volume =", q:C.ask(q), pic:lPic(q), slips:sl, why:() => lWork(q, R), exact0:true }));
}
function lSlips2(q, R){
  const out = [], add = (a, b, msg) => out.push({ e:EXq(a, b), msg }), A = R.A, s = R.s;
  if(A) add(A.a, A.b, "That is the area of the uniform face. Now multiply by the length.");
  if(q.c === "skip"){ add(q.a * q.h * q.d, 0, "The side is a trapezium, not a rectangle."); add(2 * R.V.a, 0, "Did you halve? The side is a trapezium."); }
  if(q.c === "steps"){ add(4 * q.w * q.h * q.d, 0, "That fills the empty corner above the bottom step too."); add(2 * q.w * q.h * q.d, 0, "The top step goes all the way down to the ground."); }
  if(q.c === "shed"){ add(q.w * q.h * q.d, 0, "Don’t forget the space under the roof."); add((q.w * q.h + q.w * q.t) * q.d, 0, "The top of the front is a triangle: half of base × height."); add((q.w * q.h + q.w * (q.h + q.t) / 2) * q.d, 0, "The triangle’s height is only the part above the walls."); }
  if(q.c === "cheese"){ add(0, q.r * q.r * q.h, `That is the whole cheese. The wedge is ${q.th}° out of 360°.`); add(0, q.r * q.r * q.h * q.th / 180, "A full turn is 360°, not 180°."); }
  if(q.c === "pipe"){ add(0, q.R * q.R * q.h, "The inside is empty: take it away."); add(0, (q.R - q.r) * (q.R - q.r) * q.h, "Square each radius first, then take away."); add(0, (q.R * q.R + q.r * q.r) * q.h, "The inside is empty: take it away, don’t add it."); }
  if(q.c === "stand"){ add(R.lV.a, R.lV.b, "That is only the box."); add(R.uV.a, R.uV.b, "That is only the cylinder."); add(R.lV.a, R.uV.b * (s.h + s.H) / s.h, "The cylinder starts at the top of the box."); }
  return out;
}
/* ---------- the depth of the water ---------- */
/* a fish tank with its water at a depth to find: the picture is to scale */
function tankQ(w, d, h, dep){ const q = { tab:5, c:"fish", w, d, h, g:h - dep, u:"cm", giv:"r", ord:[0, 1, 2] }; return LB.okQ(q).ok ? q : null; }
const wPic = (q, o) => lPic(q, "level", Object.assign({ hide:{}, aria:"A tank with water in it" }, o || {}));
function kDepth(level){
  const n = vsL, k = pick(level === "spicy" ? ["cyl", "rise", "move"] : ["pour", "rise", "pour"]);
  if(k === "cyl" || k === "move"){
    const r = pick([5, 6, 8, 10, 12]);
    if(k === "cyl"){ const L = pick([1, 2, 3, 5]), v = L * 1000, h = v / (PIN * r * r); if(h < 3 || h > 40) return null;
      return ONE({ cat:"vc-depth", key:"cyl", unit:"cm", pre:"Depth =", ans:h, dp:1, q:`${L === 1 ? "1 litre" : L + " litres"} of water ${L === 1 ? "is" : "are"} poured into a cylinder with a radius of ${r} cm. How deep is the water? Answer to 1 decimal place.`, slips:[{ x:L / (PIN * r * r), msg:"Change the litres to cm³ first: 1 L is 1000 cm³." }, { x:v / (2 * PIN * r), msg:"Divide by the area of the circle, π × r²." }, { x:v / (r * r), msg:"The area of the circle is π × r²: the π is missing." }, { x:v / (PIN * 4 * r * r), msg:`${r} cm is the radius already.` }], why:() => `${L} L is ${n(v)} cm³. The base is π × ${r}² = ${r * r}π cm², so the depth is ${n(v)} ÷ (${r * r} × π) ≈ ${n(rd(h, 1))} cm.` }); }
    const h = rnd(6, 20), w = pick([20, 25, 30]), d = pick([15, 20]), x = PIN * r * r * h / (w * d); if(x < 1.5 || x > 25) return null;
    return ONE({ cat:"vc-depth", key:"move", unit:"cm", pre:"Depth =", ans:x, dp:1, q:`A cylinder with a radius of ${r} cm is filled with water to a depth of ${h} cm. All of the water is poured into an empty tank with a base ${w} cm by ${d} cm. How deep is the water in the tank? Answer to 1 decimal place.`, slips:[{ x:r * r * h / (w * d), msg:"The area of the circle is π × r²: the π is missing." }, { x:2 * PIN * r * h / (w * d), msg:"The area of a circle is π × r², not 2 × π × r." }, { x:h, msg:"The tank’s base isn’t the same size, so the water isn’t as deep." }], why:() => `The water: π × ${r}² × ${h} = ${r * r * h}π cm³. It doesn’t change when it is poured. The tank’s base is ${w} × ${d} = ${n(w * d)} cm², so the depth is ${r * r * h}π ÷ ${n(w * d)} ≈ ${n(rd(x, 1))} cm.` });
  }
  const w = pick([40, 50, 60, 80]), d = pick([20, 25, 30, 40]), h = pick([30, 35, 40, 45]);
  if(k === "pour"){ const dep = pick([10, 15, 20, 25, 12, 18]), v = w * d * dep, L = v / 1000; if(dep >= h - 3 || !Number.isInteger(rd(L * 10, 6))) return null; const q = tankQ(w, d, h, dep); if(!q) return null; const R = LB.derive(q);
    return ONE(lModel(q, R, "solid", "area", { cat:"vc-depth", key:"pour", show:["miss"], after:true, only:["area", "ans", "cube", "conv"], view:"Check it forwards", unit:"cm", pre:"Depth =", ans:dep, dp:null, q:`This tank is ${w} cm long and ${d} cm wide. ${n(L)} litres of water are poured in. How deep is the water?`, pic:wPic(q),
      slips:[{ x:L / (w * d), msg:"Change the litres to cm³ first: 1 L is 1000 cm³." }, { x:v / w, msg:"Divide by the width as well: the base is an area." }, { x:v / d, msg:"Divide by the length as well: the base is an area." }, { x:L * 100 / (w * d), msg:"1 litre is 1000 cm³, not 100." }, { x:v / (w + d), msg:"The base is length × width." }], why:() => `${n(L)} L is ${n(v)} cm³. The base is ${w} × ${d} = ${n(w * d)} cm², so the depth is ${n(v)} ÷ ${n(w * d)} = ${dep} cm.` })); }
  const rise = pick([2, 3, 4, 5, 1.5, 2.5]), v = w * d * rise, dep = pick([15, 20]), q = tankQ(w, d, h, dep); if(!q) return null;
  return ONE({ cat:"vc-depth", key:"rise", unit:"cm³", pre:"Volume =", ans:v, dp:null, q:`This tank is ${w} cm long and ${d} cm wide, and it has some water in it. A rock is lowered in until it is under the water, and the water rises ${n(rise)} cm. What is the volume of the rock?`, pic:lPic(q, "level", { scn:{ skip:["Lh*"] }, aria:"A tank with water in it" }),
    slips:[{ x:v / 1000, msg:"That is in litres. The rock’s volume is in cm³." }, { x:w * d, msg:`That is the area of the base. The water went up ${n(rise)} cm.` }, { x:2 * (w + d) * rise, msg:"The water that moved is a flat box: length × width × rise." }], why:() => `The rock takes up as much space as the water it lifts: a flat box ${w} cm by ${d} cm and ${n(rise)} cm high. ${w} × ${d} × ${n(rise)} = ${n(v)} cm³.` });
}
/* ---------- half as deep: is it half full? ---------- */
function kHalf(level){
  const c = pick(level === "sweet" ? ["tank", "trough"] : ["pool", "trough", "feed", "tank"]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), C = R.C, nm = c === "pool" ? "pool" : c === "tank" ? "tank" : "trough", full = C.at(q, R.m.max), pc = Math.round(C.at(q, R.m.max / 2) / full * 100), keys = ["less", "same", "more"], sh = { pool:"The floor of this pool slopes.", trough:"This trough is half of a cylinder.", feed:"The ends of this trough are trapeziums.", tank:"This tank is a cylinder standing up." }[c];
  return MC(lModel(q, R, "drag", "drag", { cat:"vc-half", key:"half" + c, after:true, only:["drag"], view:"Fill it and empty it", q:`${sh} The water is half as deep${c === "pool" ? " at the deep end" : ""} as the ${nm}. Is the ${nm} half full?`, pic:lPic(q, "halfq", { set:{ pred:true }, aria:`A ${nm} with water in it to half of its depth` }),
    opts:["It is less than half full", "It is exactly half full", "It is more than half full"], right:keys.indexOf(C.half), keep:true, whys:[c === "tank" ? "Every layer of a cylinder is the same size." : null, c === "tank" ? null : "The layers aren’t all the same size: the ones at the bottom are smaller.", c === "tank" ? "Every layer of a cylinder is the same size." : "The layers at the bottom are the small ones."], why:() => `${C.hw}${C.half === "same" ? "" : ` It is only ${pc}% full.`}` }));
}
/* ---------- how long does it take to fill? ---------- */
function kFill(level){
  const w = pick([40, 50, 60, 80, 100]), d = pick([30, 40, 50]), h = pick([30, 40, 50]), L = w * d * h / 1000, rate = pick([4, 5, 6, 8, 10, 12]); if(L % rate) return null; const q = tankQ(w, d, h, h - 5); if(!q) return null;
  return ONE({ cat:"vc-hold", key:"fill", unit:"minutes", pre:"Time =", ans:L / rate, dp:null, q:`This tank is ${w} cm long, ${d} cm wide and ${h} cm high. A hose pours in ${rate} litres every minute. How many minutes does it take to fill the empty tank to the top?`, pic:lPic(q, "solid"),
    slips:[{ x:w * d * h / rate, msg:"Change the volume to litres first: 1000 cm³ make 1 litre." }, { x:L, msg:`That is how many litres. The hose gives ${rate} litres a minute.` }, { x:L * rate, msg:"Divide by the litres each minute, don’t multiply." }, { x:w * d * h / 100 / rate, msg:"1000 cm³ make 1 litre, not 100." }], why:() => `${w} × ${d} × ${h} = ${vsL(w * d * h)} cm³, which is ${vsL(L)} litres. ${vsL(L)} ÷ ${rate} = ${vsL(L / rate)} minutes.` });
}
/* ---------- spot the mistake ---------- */
function kMis(level){
  const who = pick(NAMESP), n = vsL, k = pick(level === "sweet" ? ["touch", "unit"] : level === "mild" ? ["touch", "unit", "start", "add"] : level === "medium" ? ["ring", "half", "start", "deep"] : ["ring", "half", "deep", "litre"]);
  if(k === "unit" || k === "litre"){ const c = k === "unit" ? "tank" : "trough", q = lCtx(c); if(!q) return null; const R = LB.derive(q), v = rd(R.val, k === "unit" ? 2 : 0), bad = k === "unit" ? v * 100 : v / 100;
    return MC(lModel(q, R, "cube", "cube", { cat:"vc-mis", key:"m:" + k, after:true, only:["cube1", "cube"], two:true, view:"How much is a litre?", q:k === "unit" ? `A tank has a volume of ${vsL(v)} m³. ${who} says that it holds ${vsL(rd(bad, 2))} litres. What went wrong?` : `A trough has a volume of ${vsL(v)} cm³. ${who} says that it holds ${vsL(rd(bad, 2))} litres. What went wrong?`,
      opts:k === "unit" ? ["1 m³ holds 1000 litres, not 100", "Nothing: that is right", "1 m³ holds 10 litres, not 100", "It should be divided by 100"] : ["1 litre is 1000 cm³, not 100 cm³", "Nothing: that is right", "It should be multiplied by 100", "1 litre is 10 cm³"], why:() => k === "unit" ? `10 × 10 × 10 = 1000 litres in a cubic metre: ${vsL(v)} × 1000 = ${vsL(rd(v * 1000, 0))} L.` : `10 × 10 × 10 = 1000 cm³ in a litre: ${vsL(v)} ÷ 1000 = ${vsL(rd(v / 1000, 3))} L.` })); }
  if(k === "deep"){ const q = lCtx("pool"); if(!q) return null; const R = LB.derive(q);
    return MC(lModel(q, R, "area", "solid", { cat:"vc-mis", key:"m:" + k, two:true, q:`The floor of this pool slopes. ${who} says it holds ${n(q.l)} × ${n(q.w)} × ${n(q.D)} = ${n(rd(q.l * q.w * q.D, 4))} m³ when it is full to the top. What went wrong?`, pic:lPic(q), opts:[`It is only ${n(q.D)} m deep at one end: the side is a trapezium`, "Nothing: that is right", "It should be halved", `It should use ${n(q.a)} m instead of ${n(q.D)} m`], why:() => `Full to the top: ½ × (${n(q.a)} + ${n(q.D)}) × ${n(q.l)} × ${n(q.w)} = ${n(rd((q.a + q.D) / 2 * q.l * q.w, 4))} m³.` })); }
  const kk = k === "ring" ? "pipe" : k === "half" ? "hb" : k === "add" ? "bh" : pick(["cb", "cc"]), q = jQ("sweet", [kk]); if(!q) return null; const R = LB.derive(q), s = q.s, u = lU(R), M = (text, opts, why, stop) => MC(lModel(q, R, stop || "solid", "solid", { cat:"vc-mis", key:"m:" + k, two:true, q:text, pic:lPic(q), opts, why:() => (why ? why + " " : "") + lWork(q, R) }));
  if(k === "touch") return M(`${who} adds the two volumes, then takes away the two circles where they touch, 2 × π × ${n(s.r)}². What went wrong?`, ["No space is lost where they touch: volumes just add", "Nothing: that is right", "Only one circle should be taken away", "The circles should be added on"], "Hidden faces only matter for surface area.", "apart");
  if(k === "start"){ const Hh = s.H + s.h; return M(`For the ${R.D.up}, ${who} writes π × ${n(s.r)}² × ${n(Hh)}. What went wrong?`, [`Its height is only ${n(s.h)} ${R.u}: it starts on top of the ${R.D.low}`, "Nothing: that is right", `It should be 2 × π × ${n(s.r)} × ${n(Hh)}`, `Its height is ${n(s.H)} ${R.u}`], "", "apart"); }
  if(k === "ring") return M(`For this pipe, ${who} writes π × (${n(s.R)} − ${n(s.r)})² × ${n(s.h)}. What went wrong?`, [`Each radius is squared first: ${n(s.R)}² − ${n(s.r)}²`, "Nothing: that is right", "The two radii should be added", "The hole should be added on"], `${n(s.R)}² − ${n(s.r)}² = ${n(rd(s.R * s.R - s.r * s.r, 4))}, but (${n(s.R)} − ${n(s.r)})² is only ${n(rd((s.R - s.r) * (s.R - s.r), 4))}.`);
  if(k === "half") return M(`For the curved top of this solid, ${who} writes ½ × π × ${n(s.w)}² × ${n(s.d)}. What went wrong?`, [`${n(s.w)} ${R.u} is the diameter: the radius is ${n(s.w / 2)} ${R.u}`, "Nothing: that is right", "It is a whole cylinder, so the ½ isn’t needed", `It should be multiplied by ${n(s.H)}, not ${n(s.d)}`]);
  return M(`${who} adds the volume of the hole to the volume of the box. What went wrong?`, ["The hole is empty: take it away", "Nothing: that is right", "The hole should be counted twice", "The hole doesn’t change the volume"]);
}
/* ---------- back from a volume ---------- */
function kBack(level){
  const k = pick(level === "medium" ? ["dep", "litcan", "dep", "tri"] : ["up", "hole", "litcan", "up", "hole", "need"]), n = vsL;
  if(k === "dep"){ const w = pick([40, 50, 60]), d = pick([20, 25, 30, 40]), h = pick([20, 25, 30, 35, 40, 45]), L = w * d * h / 1000; if(!Number.isInteger(rd(L * 10, 6))) return null;
    return ONE({ cat:"vc-back", key:"b:dep", unit:"cm", pre:"Height =", ans:h, dp:null, q:`A fish tank has to hold exactly ${vsL(L)} litres when it is full. Its base is ${w} cm by ${d} cm. How high must it be?`, slips:[{ x:L / (w * d), msg:"Change the litres to cm³ first." }, { x:L * 100 / (w * d), msg:"1 litre is 1000 cm³, not 100." }, { x:L * 1000 / w, msg:"Divide by the width of the base as well." }, { x:L * 1000 / (w + d), msg:"The base is length × width." }], why:() => `${vsL(L)} L is ${vsL(L * 1000)} cm³. The base is ${w} × ${d} = ${vsL(w * d)} cm², and ${vsL(L * 1000)} ÷ ${vsL(w * d)} = ${h} cm.` }); }
  if(k === "litcan"){ const r = pick([4, 5, 6, 7]), L = pick([1, 1, 2, .5]), v = L * 1000, h = v / (PIN * r * r); if(h < 4 || h > 32) return null;
    return ONE({ cat:"vc-back", key:"b:litcan", unit:"cm", pre:"Height =", ans:h, dp:1, q:`A can has to hold ${L === 1 ? "exactly 1 litre" : `exactly ${L} litres`}. Its radius is ${r} cm. How high must it be? Answer to 1 decimal place.`, slips:[{ x:L / (PIN * r * r), msg:"Change the litres to cm³ first." }, { x:v / (2 * PIN * r), msg:"Divide by the area of the circle, π × r²." }, { x:v / (r * r), msg:"The area of the circle is π × r²: the π is missing." }, { x:v / (PIN * r), msg:"Square the radius." }], why:() => `${L} L is ${vsL(v)} cm³. The base is π × ${r}² = ${r * r}π cm², and ${vsL(v)} ÷ (${r * r} × π) ≈ ${n(rd(h, 1))} cm.` }); }
  if(k === "need"){ const w = pick([2, 2.5, 3, 4]), l = pick([4, 5, 6]), v = pick([2, 3, 4, 6]), cm = v / (w * l) * 100; if(!Number.isInteger(rd(cm * 2, 6)) || cm > 40) return null;
    return ONE({ cat:"vc-back", key:"b:need", unit:"cm", pre:"Depth =", ans:cm, dp:null, q:`${v} m³ of concrete is poured to make a flat slab ${l} m long and ${n(w)} m wide. How thick is the slab, in <b>centimetres</b>?`, slips:[{ x:cm / 100, msg:"That is in metres. The question asks for centimetres." }, { x:v * l * w, msg:"Volume = area × thickness, so divide to go back." }, { x:cm * 10, msg:"1 m is 100 cm." }], why:() => `The slab covers ${l} × ${n(w)} = ${n(l * w)} m². ${v} ÷ ${n(l * w)} = ${n(rd(cm / 100, 5))} m, which is ${n(cm)} cm.` }); }
  if(k === "tri"){ const q = jQ("sweet", ["tb"]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = R.V.a, L = R.lV.a, A = rd(V0 / s.d, 6);
    return ONE(backM(q, R, { Lw:n(s.w) + " " + R.u, Ld:"?" }, { cat:"vc-back", key:"b:tri", only:["solid", "apart", "low", "up", "ans"], unit:R.u, pre:"Length =", ans:s.d, q:`The front of this solid is the same all the way through, and it has an area of ${n(A)} ${lU2(R)}. The volume is ${n(V0)} ${lU(R)}. How long is the solid?`, slips:[{ x:V0 * A, msg:"Volume = area × length, so divide to go back." }, { x:L / A, msg:"Use the whole volume, not only the box." }], why:() => `The front is one uniform face, so ${n(A)} × length = ${n(V0)}, and ${n(V0)} ÷ ${n(A)} = ${n(s.d)} ${R.u}.` })); }
  if(k === "up"){ const q = jQ("sweet", [pick(["cb", "cc"])]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = exT(R.V), u = R.u, cb = s.k === "cb";
    return ONE(backM(q, R, { Lh:"?" }, { cat:"vc-back", key:"b:up" + s.k, only:["solid", "apart", "low", "up", "ans"], unit:u, pre:"Height =", ans:s.h, q:`This ${R.D.nm} has a volume of exactly ${V0} ${lU(R)}. How high is the ${R.D.up}?`, slips:[{ x:cb ? R.uV.b / (2 * s.r) : R.V.b / (s.r * s.r), msg:cb ? "Divide by the area of the circle, π × r²." : "Take the big cylinder away first." }, { x:s.h + s.H, msg:`That is the height of the whole solid.` }, { x:s.h * s.r, msg:"Square the radius, then divide." }], why:() => `The ${R.D.low}: ${R.lT} = ${exT(R.lV)}. Take it away: ${exT(R.uV)} is left. The circle is π × ${n(s.r)}² = ${exT(EXq(0, s.r * s.r))}, so the height is ${exT(R.uV)} ÷ ${exT(EXq(0, s.r * s.r))} = ${n(s.h)} ${u}.` })); }
  const q = jQ("sweet", [pick(["pipe", "bh"])]); if(!q) return null; const R = LB.derive(q), s = q.s, V0 = exT(R.V), u = R.u;
  return ONE(backM(q, R, { Lr:"?" }, { cat:"vc-back", key:"b:hole" + s.k, only:["solid", "whole", "core", "ans"], unit:u, pre:"Radius =", ans:s.r, q:`A round hole goes right through this ${R.D.wh}. What is left has a volume of exactly ${V0} ${lU(R)}. What is the radius of the hole?`, slips:[{ x:s.r * s.r, msg:"That is r². Take the square root." }, { x:2 * s.r, msg:"That is the diameter." }, { x:s.r * s.r * s.h, msg:"That is the volume of the hole, without the π. Divide by its length, then take the square root." }], why:() => `Before the hole: ${eq2(R.wT, exT(R.wV))}. The hole is ${exT(R.hV)} ${lU(R)}. Divide by its length: ${exT(R.hV)} ÷ ${n(s.h)} = ${exT(EXq(0, s.r * s.r))}, so r² = ${n(s.r * s.r)} and r = ${n(s.r)} ${u}.` }));
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, the uniform face is shaded, whole numbers, decimals to 1 place;
   Mild, find the uniform face yourself, prisms lying down, a diameter;
   Medium, sectors, answers in terms of π mixed in, two solids, litres and
   costs, back to a length; Spicy, holes, the depth of water, several
   steps, exact answers, and back to a radius, an angle or a height.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof vLay === "function") PLANS_Q.pri = {
  sweet:[vLay, vGiven, vPrism, vWhich, vCyl, vSame, vFace, vPart, vMis, vCyl],
  mild:[vFace, vPrism, vCyl, vLie, vWhich, vOf, vCut, vPart, vMis, vPart],
  medium:[vPart, vCut, vCyl, vBack, vMis, vLie, vDbl, vPart, vOf, vBack],
  spicy:[vPart, vBack, vLie, vDbl, vPart, vBack, vMis, vCyl, vBack, vCut]
};
if(typeof kAdd === "function") PLANS_Q.com = {
  sweet:[kSort, L_(kAdd, "tb"), kUnit, L_(kHold, "fish"), kGiven, L_(kAdd, "cb"), kUnit, kHole, kMis, L_(kHold, "tank")],
  mild:[kSort, kAdd, kUnit, L_(kHole, "pipe"), kHold, kGiven, kMake, kHalf, kMis, kHold],
  medium:[kAdd, kHole, kHold, kDepth, kMis, kMake, kHalf, kAdd, kBack, kFill],
  spicy:[kHole, kBack, L_(kHold, "pool"), kDepth, kAdd, kMis, kMake, kBack, kDepth, kWhich]
};
if(typeof xNeed === "function") PLANS_Q.need = { sweet:[xNeed, xBoth, xBoth, xNeed], mild:[xNeed, xBoth, xBoth, xBoth], medium:[xBoth, xBoth, xNeed, xBoth], spicy:[xBoth, xBoth, xBoth, xNeed] };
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
const MIXPAT = ["need", "pri", "com", "area", "pri", "need", "com", "area", "pri", "com"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__VAQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    /* every question of the papers is made, then the mix takes from each in turn, a different kind each time where it can */
    const pool = {};
    ["pri", "com", "need", "area"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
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
   THE MODEL ON THE BOARD: the tool's engine (Layer by Layer; Unroll It
   or Open It Out for a surface area on the Mixed page), its steps, its board, and the cards it puts on top of it.
   The steps that ask the class (a vote, a slider) aren't part of the
   model. A step the student WORKS ON (click the uniform face, cut the
   face) stays live until the question is right; the tool's own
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
const AFTERS = ["form", "same"];
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  const exact = MQ.form === "pi";                    /* an exact answer was asked for: the model stops there too */
  /* the slices play by themselves (auto), so they are part of the model; what follows the answer in a lesson isn't */
  const keep = st.filter((s, i) => i === 0 || (exact && (s.id === "dec" || s.id === "fin")) ? i === 0 : (only ? only.includes(s.id) : (!s.live || s.auto || live.includes(s.id) || s.id === "lenq") && !AFTERS.includes(s.id)));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; if(s.id === "lenq"){ s.id = "lenv"; s.t = "The pink edge"; s.tip = "It isn’t marked on the net. Which edge of the solid does it become when the net folds up?"; } });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  if(E.IDX.lenv != null) E.IDX.lenq = E.IDX.lenv;
  stSeen = E.ST;
}
/* what the student has done on the board belongs to the question: kept on it, and put back when it comes back */
const WS = ["cuts", "mv", "fvs", "off", "chk", "az", "azT", "face", "cf"];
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
  MQ = it; MS.tw = null; SCN = it && it.scn || null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, { pred:false, mis:false, alt:false, grid:true, ans:"both", dp:1 }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  freshen(S); if(it.ws) Object.assign(S, it.ws);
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
  try{ E.renderOverlay(); } catch(e){ if(window.__VAQ_DEBUG__) console.error(e); }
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
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; landed(); }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  if(E && MQ && MQ.mq && !gated(MQ) && E.handTick(dt)){ busy = true; keepWork(); }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
/* a step that plays by itself once it is there: the slices going through the solid */
function landed(){
  const st = E && E.ST[MS.step]; if(!st || !st.auto || !E.runSlice) return;
  E.S.step = MS.step; E.S.pr = 1; E.S.tw = null; if(st.id === "slice" && E.S.face) E.liveInit().d = E.S.face.d; E.runSlice();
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
  if(E.ST[MS.step].id === "cut" && !E.S.q.way && E.autoWay){ E.autoWay(); }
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
   whole circle for a sector, a hidden face taken away from a volume)
   says so. A face is right when slices across the solid that way never
   change; cover or fill, when all three jobs are right.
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
  if(s.t === "face"){
    const f = E.S.face; if(!f) return { invalid:PARSE_MSG.face };
    const ok = f.d === "z";
    return { ok, marks:null, fix:ok ? null : `Watch the slices: they change ${f.d === "y" ? "as they go down" : "as they go across"}, so that face isn’t uniform. Press ◀, choose another face, then check again.` };
  }
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = R0.filter((r, i) => !mk[i]);
    return { ok:!bad.length, marks:mk, fix:bad.length ? `${bad.length === 1 ? "One of them isn’t" : bad.length === 2 ? "Two of them aren’t" : "None of them is"} right. Does the job go over a surface, or take up the space inside? Change ${bad.length === 1 ? "it" : "them"}, then check again.` : null };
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
   boxes to type in (an exact answer has a π key), or work done on the
   board (the uniform face clicked, the face cut, three jobs sorted).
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
    if(s.t === "face") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a face of the solid. Then press Check: it will be sliced, so you can see.</span>`, "hint");
    if(s.t === "cf") return setPrompt(`<span>Choose Cover or Fill for all three jobs.</span>`, "hint");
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
  if(s.t === "face") return "";
  if(s.t === "cf"){
    const lock = s.last || s.skipped, B = (i, v, t) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${t}</button>`; };
    return `<div class="cfQ">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${B(i, "c", "Cover")}${B(i, "f", "Fill")}</div>`).join("")}</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.mcPics ? " isPics" : ""}${s.t === "face" ? " isWork" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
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
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.cf[0]; s.picks[i] = b.dataset.cf[1]; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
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
function toSlice(){ leave(); MS.step = E.IDX.slice; MS.pr = 0; startTw(1); }
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step, t = it.steps[0].t;
  loadModel(it, true);
  /* the solid is sliced the way that was chosen; a wrong choice shows itself */
  if(t === "face"){ toSlice(); return; }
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
  const again = s.first !== null;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  if(s.t === "face" && again) toSlice();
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
const CALC_KEY = "mmt.volumeAQuiz.calc";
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
  "vp-lay":"One layer, then the height", "vp-face":"Find the uniform face", "vp-given":"From the area of the face", "vp-prism":"Volume of a prism", "vp-cut":"Cut the face your way", "vp-cyl":"Volume of a cylinder", "vp-part":"Part of a cylinder",
  "vp-which":"Which working? (prisms and cylinders)", "vp-same":"Same base area, same height", "vp-dbl":"Double the lengths", "vp-mis":"Spot the mistake (prisms and cylinders)", "vp-back":"Back from a volume to a length",
  "vc-sort":"Cover or fill?", "vc-add":"Two solids joined", "vc-hole":"Take a hole away", "vc-which":"Which working? (composite solids)", "vc-unit":"mL, L and kL", "vc-hold":"How many litres?", "vc-make":"Concrete, soil and air", "vc-depth":"The depth of the water",
  "vc-half":"Half as deep, half full?", "vc-mis":"Spot the mistake (composite solids and capacity)", "vc-back":"Back from a volume (composite solids and capacity)",
  "vx-need":"An area or a volume?", "vx-both":"Cover it or fill it?",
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
  pri:{ sweet:`Cubes in a layer, the area of the uniform face, prisms, cylinders and half cylinders with the uniform face shaded. Decimals to 1 place. The model beside.`,
    mild:`Find the uniform face yourself and slice it, prisms lying on their side, cut the face your own way, a diameter instead of a radius, half and quarter cylinders. The model beside.`,
    medium:`Sectors, answers in terms of ${PIH} mixed in, harder faces, doubling a length, mistakes, back from a volume to a length. The model on request.`,
    spicy:`Large sectors, exact answers, and backwards: find a radius, a height or an angle from the volume. The steps come only after you check.` },
  com:{ sweet:`Cover or fill, two solids added one step at a time, a hole taken away, cm³ to mL and litres, fish tanks and rainwater tanks. The model beside.`,
    mild:`Two solids joined, pipes, troughs, soil and concrete, litres and cubic metres, half as deep. The model beside.`,
    medium:`Answers in terms of ${PIH} mixed in, half cylinders on boxes, holes, costs, the depth of the water, filling a tank, back to a height. The model on request.`,
    spicy:`A pool with a sloping floor, the depth of the water, costs with ${PIH}, and backwards: the radius of a hole, the height of a can that holds exactly 1 litre. The steps come only after you check.` },
  mix:{ sweet:`Prisms, cylinders, two solids joined and litres, with some surface area. First decide: cover or fill? The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`Volumes and surface areas, with answers in terms of ${PIH}, sectors, holes and costs. The models on request.`, spicy:`The hardest of all of them, forwards and backwards. The steps come only after you check.` }
};
const SUB = { pri:"Ten questions on the volumes of prisms, cylinders and parts of cylinders.", com:"Ten questions on the volumes of solids joined together, holes, and how much a container holds.", mix:"Ten questions: volumes, litres, and some surface areas, so decide first whether it covers or fills." };
const TOOLNM = { pri:"Layer by Layer", com:"Layer by Layer", mix:"Layer by Layer, or Unroll It and Open It Out for a surface area" };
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
window.__VAQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, vsL, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
