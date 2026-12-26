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
