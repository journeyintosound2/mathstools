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
   MIXED (scope mix) — both papers in turn, with questions that ask first
   "cover or fill?": an area or a volume, and in which unit; the same can
   or box, covered or filled (the unit isn't given, and the model waits,
   because it would say which one it is); and surface areas from Unroll It
   and Open It Out (the Area A quizzes' own question makers).
   ===================================================================== */
const NEEDC = { sweet:["fish", "tank", "trough", "pool"], mild:["pool", "feed", "shed", "skip", "tank"], medium:["steps", "pipe", "skip", "shed", "feed"], spicy:["pipe", "stand", "cheese", "steps"] };
function xNeed(level){
  const c = pick(NEEDC[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), u = R.u, C = R.C, j = pick(C.cf), f = j[1] === "f", job = lc(j[0]);
  return MC(lModel(q, R, "cover", "cover", { cat:"vx-need", key:"need" + c + j[1], after:true, only:["cover"], view:"Cover or fill?", two:true, q:`This is ${THING[c]}. The question is about <b>${job}</b>. Do you work out an area or a volume, and in which unit?`, pic:lPic(q, null, { scn:{ skip:["L*"] } }),
    opts:[`An area, in ${u}²`, `A volume, in ${u}³`, `An area, in ${u}³`, `A volume, in ${u}²`], right:f ? 1 : 0, keep:true, whys:[f ? "It takes up space: it fills, it doesn’t cover." : null, f ? null : "It goes over a surface: it covers, it doesn’t fill.", `${u}³ counts cubes, so it is never an area.`, `${u}² counts squares, so it is never a volume.`], why:() => f ? `${cap(job)}: it fills a space, so it is a volume, in ${u}³.` : `${cap(job)}: it covers a surface, so it is an area, in ${u}².` }));
}
const JOBS = {
  can:{ c:["How much metal does it take to make this closed can, with no overlaps?", "How much paint covers this closed drum all over? Find what has to be covered.", "This closed cylinder is wrapped in plastic all over. How much plastic is that, with no overlaps?"], f:["How much soup fits inside this can?", "How much sand fills this drum to the top?", "How much space is there inside this container?"] },
  box:{ c:["How much cardboard does it take to make this closed box, with no overlaps?", "This block is painted all over. How much has to be covered?", "How much paper wraps this parcel, with no overlaps?"], f:["How much sand fits inside this box?", "How much space does this parcel take up?", "How much wood is this solid block made from?"] }
};
function xBoth(level, k0, j0){
  const k = k0 || pick(level === "sweet" ? ["box", "can"] : ["can", "can", "box"]), j = j0 || pick(["c", "f"]), text = pick(JOBS[k][j]) + " Decide first: does it cover, or fill?";
  if(k === "box"){
    const s = oSolid(level === "sweet" ? "sweet" : "mild", ["box"]); if(!s) return null; const w = s.p.w, d = s.d, h = s.p.h, u = "cm", ql = { tab:1, b:"rect", p:{ w, d }, h, giv:"r", u }; if(!LB.okQ(ql).ok) return null; const Rl = LB.derive(ql), qo = { tab:4, s, nt:[2, 0, 0], u, py:false }, Ro = OI.derive(qo), V0 = w * d * h, S0 = Ro.sa, n = vsL; if(Math.abs(V0 - S0) < 1e-6) return null;
    const o = { cat:"vx-both", key:"both" + k + j, after:true, unit:"", pre:"Answer =", hint:"Type the number. You can leave the unit off.", ans:j === "c" ? S0 : V0, dp:null, q:text, pic:lPic(ql), slips:[j === "c" ? { x:V0, msg:"That is what fills it. This job covers it." } : { x:S0, msg:"That is what covers it. This job fills it." }, { x:S0 / 2, msg:"Opposite faces match: there are two of each." }],
      why:() => j === "c" ? `It covers, so it is an area. ${oWork(Ro)}` : `It fills, so it is a volume. ${lWork(ql, Rl)}` };
    return ONE(j === "c" ? oModel(qo, Ro, "<ans", "solid", o) : lModel(ql, Rl, "<ans", "solid", o));
  }
  const qu = uQ(2, level, { u:"cm", set:{ s2:"closed" }, ok:x => x.ty === "closed" }); if(!qu) return null; const ql = { tab:1, b:"circ", p:{ r:qu.s.r }, h:qu.s.h, giv:qu.giv, u:qu.u }; if(!LB.okQ(ql).ok) return null;
  const Ru = UR.derive(qu), Rl = LB.derive(ql), e = j === "c" ? Ru.tot : Rl.V, o = { cat:"vx-both", key:"both" + k + j, level, after:true, e, unit:"", unitW:j === "c" ? uU(Ru) : lU(Rl), pre:"Answer =", q:text, pic:lPic(ql), slips:[j === "c" ? { e:Rl.V, msg:"That is what fills it. This job covers it." } : { e:Ru.tot, msg:"That is what covers it. This job fills it." }].concat((j === "c" ? uSlips(qu, Ru) : lSlips(ql, Rl))),
    why:() => j === "c" ? `It covers, so it is an area. ${uWork(qu, Ru)}` : `It fills, so it is a volume. ${lWork(ql, Rl)}`, exact0:true };
  if(Math.abs(exV(Rl.V) - exV(Ru.tot)) < .2) return null;
  return AREA(j === "c" ? uModel(qu, Ru, "<ans", "solid", o) : lModel(ql, Rl, "<ans", "solid", o));
}
/* surface areas, from the Area A quizzes */
const xArea = level => pick(level === "sweet" ? [() => nSA("sweet"), () => ySA("sweet", "closed"), () => yCtx("sweet"), () => nCtx("sweet")] : level === "mild" ? [() => nSA("mild"), () => ySA("mild"), () => yCtx("mild"), () => nCtx("mild")] : level === "medium" ? [() => yJoin("medium"), () => ySA("medium"), () => yCtx("medium"), () => nCtx("medium")] : [() => yJoin("spicy"), () => yHole("spicy"), () => yCtx("spicy"), () => nCtx("spicy")])();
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
