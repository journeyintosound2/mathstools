/* =====================================================================
   AREA OF A CIRCLE  ·  UNIT CONVERSION — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/measurement-quiz/parts/*.js + the geometry of the
   teaching tool Area of a Circle and the units and exact arithmetic of
   the teaching tool Unit Conversion, Double Number Line, cut out of them
   by tools/measurement-quiz/build.py. Fix those in the tools, then re-run
   build.py.

   Two pages, one engine (window.MSQ.scope): Area of a Circle (ca) and
   Unit Conversion (cv). Each runs Sweet to Spicy, ten questions, Stage 4.
   MA4-ARE-C-01 · MA4-LEN-C-01, MA4-RAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL for that question, with Show me ▸ / ◀. Before checking, every
   number the model works out reads "?" (so it shows how, not how much)
   and it stops before the answer; after checking it all unlocks, and a
   wrong first answer plays it to the end. Sweet and Mild: beside the
   question. Medium: on request (recorded). Spicy: no model until the
   question is checked.

   Jeff (23 Dec 2026): Unit Conversion has units of area at Spicy only
   (a square metre is 100 × 100 square centimetres). Area of a Circle
   answers are decimals, with some exact answers in terms of π at Spicy
   only.

   Answers: a number, a choice, a unit for each thing, or an amount put on
   the number line by clicking a mark. The questions ask students to APPLY
   what the teaching tools show. The calculator is always there. Only the
   FIRST check scores; an empty or unreadable check, or a nudge (not
   rounded yet, 3.14 used for π), is free; Next on an unanswered question
   counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"ca", tool:"area-of-a-circle-student-quiz", title:"Area of a Circle", short:"Area of a Circle", mastery:"area-of-a-circle" }, window.MSQ || {});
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

const ENG = {};
/* an exact area, a + bπ, as it is written: 25π, 64 − 16π, 4.5π */
function exT(e){ const a = Math.round(e.a * 1e6) / 1e6, b = Math.round(e.b * 1e6) / 1e6, p = Math.abs(b) < 1e-9 ? "" : (Math.abs(b) === 1 ? "" : DR.vs(Math.abs(b))) + "π"; if(!p) return DR.vs(a); if(Math.abs(a) < 1e-9) return (b < 0 ? "−" : "") + p; return DR.vs(a) + (b < 0 ? " − " : " + ") + p; }
/* =====================================================================
   DRAWING — both models are drawn as strings, in the pixels of the board
   (or of a card's picture). Every step has its own amount done, 0 to 1,
   so Show me and Back play the same move forwards and backwards.
   ===================================================================== */
const DR = (() => {
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const at = (x, y) => f1(x) + " " + f1(y);
  const lerp = (a, b, e) => a + (b - a) * e;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const MINUS1 = "−";
  /* numbers: up to 3 decimal places here, a narrow space for thousands from five digits */
  const group = s => s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, "\u202F") : s;
  const vs = (x, dp) => { const t = (Math.round(Math.abs(x) * 10 ** (dp || 3)) / 10 ** (dp || 3)).toFixed(dp || 3).replace(/\.?0+$/, ""), [ip, d] = t.split("."); return (x < 0 && +t !== 0 ? MINUS1 : "") + group(ip) + (d ? "." + d : ""); };
  const fx = (x, dp) => { const t = (Math.round((Math.abs(x) + 1e-10) * 10 ** dp) / 10 ** dp).toFixed(dp), [ip, d] = t.split("."); return (x < 0 && +t !== 0 ? MINUS1 : "") + group(ip) + (d ? "." + d : ""); };
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  /* how wide some words are, near enough: the two fonts, at one size */
  const txW = (s, fs, ui) => [...String(s).replace(/<[^>]+>/g, "")].reduce((a, c) => a + (/[\u202F\u00a0 .,’'il|]/.test(c) ? .3 : /[mwMW%]/.test(c) ? .82 : /[×÷=≈+−π]/.test(c) ? .72 : /[A-Z]/.test(c) ? .68 : .53), 0) * fs * (ui ? 1.02 : 1);
  /* words: a "?" that stands for a hidden number is pink; o: fs, c, a (anchor), ui, halo, op, b (weight), rot */
  function tx(x, y, h, o){
    o = o || {}; if(o.op != null && o.op <= .01) return "";
    const s = String(h).replace(/&(?!\w+;)/g, "&amp;").replace(/\?/g, `<tspan fill="#db2777" font-weight="800">?</tspan>`);
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(o.fs || 16)}" text-anchor="${o.a || "middle"}" fill="${o.c || "#0f172a"}" class="${o.ui ? "ui" : "mt"}${o.halo === false ? "" : " halo"}"${o.b ? ` font-weight="${o.b}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}${o.rot ? ` transform="rotate(${o.rot} ${f1(x)} ${f1(y)})"` : ""}>${s}</text>`;
  }
  const ln = (a, b, o) => { o = o || {}; if(o.op != null && o.op <= .01) return ""; return `<path d="M${at(a[0], a[1])}L${at(b[0], b[1])}" stroke="${o.c || "#0f172a"}" stroke-width="${o.sw || 2}" stroke-linecap="round" fill="none"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}/>`; };
  const pt = (d, o) => { o = o || {}; if(o.op != null && o.op <= .01) return ""; return `<path d="${d}" fill="${o.f || "none"}" stroke="${o.c || "none"}" stroke-width="${o.sw || 2}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null && o.op < 1 ? ` opacity="${o.op.toFixed(2)}"` : ""}/>`; };
  const D2 = Math.PI / 180;
  /* an arc from angle a0 to a1 in degrees, anticlockwise from the right: in pieces of up to 90°, so a half turn never bulges */
  const f2 = v => (Math.round(v * 100) / 100).toString();
  const arcP = (cx, cy, r, a0, a1) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9)), P = a => f2(cx + r * Math.cos(a * D2)) + " " + f2(cy - r * Math.sin(a * D2)); let d = P(a0); for(let i = 1; i <= n; i++) d += `A${f2(r)} ${f2(r)} 0 0 0 ${P(a0 + (a1 - a0) * i / n)}`; return d; };
  /* a sector (or the whole circle), and just its curved edge */
  const secD = (cx, cy, r, a0, a1) => Math.abs(a1 - a0) >= 359.99 ? `M${arcP(cx, cy, r, 0, 360)}Z` : `M${f2(cx)} ${f2(cy)}L${arcP(cx, cy, r, a0, a1)}Z`;
  const arcD = (cx, cy, r, a0, a1) => `M${arcP(cx, cy, r, a0, a1)}`;
  const box = (x, y, w, h, o) => pt(`M${at(x, y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`, o);
  /* a line with an arrowhead at each end, for a length beside a shape */
  function dim(a, b, o){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(8, L / 4), w = 4, H = (p, s) => `M${at(p[0] + s * ux * h - uy * w, p[1] + s * uy * h + ux * w)}L${at(p[0], p[1])}L${at(p[0] + s * ux * h + uy * w, p[1] + s * uy * h - ux * w)}`; return ln(a, b, o) + pt(H(a, 1) + H(b, -1), o); }
  return { f1, at, lerp, ease, part, group, vs, fx, RAD, txW, tx, ln, pt, secD, arcD, box, dim, D2 };
})();
/* the board is as big as its panel; text is a share of it */
function boardSize(G, mx){ const w = document.getElementById("boardWrap"); G.W = Math.max(240, w.clientWidth); G.H = Math.max(200, w.clientHeight); G.u = clamp(Math.min(G.W / 27, G.H / 19), 13.5, mx || 21); }
function putBoard(E0, h){ const s = document.getElementById("board"); s.setAttribute("viewBox", `0 0 ${E0.G.W} ${E0.G.H}`); if(E0.G.last !== h){ s.innerHTML = h; E0.G.last = h; } }
/* how far each step has got: done, under way or still to come. H(id): 0 to 1, eased */
const stepAmt = E0 => id => { const i = E0.IDX[id]; if(i == null) return 0; return E0.S.step > i ? 1 : E0.S.step < i ? 0 : DR.ease(E0.S.pr == null ? 1 : E0.S.pr); };
/* =====================================================================
   ENG.aoc — THE MODELS OF THE AREA OF A CIRCLE QUIZ
   sl  the teaching tool's own move: cut the circle into slices, unroll
       each half of the rim, fit the halves together: πr long, r high.
       (Its geometry is the tool's: geo, chain, arrange, cut by build.py.)
   sq  the same fact, ready to calculate: a square on the radius, and the
       circle is π of those squares, so 3 squares and a bit. Whole
       circles, a diameter to halve first, and parts of a circle.
   bk  sq backwards: from the area to the radius.
   cp  shapes made with circles: a ring, a square with a circle cut out, a
       window (a rectangle and half a circle), a circle in a square.
   tw  two circles compared, by the squares on their radii.
   A question: { k, r, d (when the diameter is given), u, … }.
   ===================================================================== */
ENG.aoc = (function(HOOK){
  "use strict";
  const { f1, at, lerp, ease, part, vs, fx, txW, tx, ln, pt, secD, arcD, box, dim, D2 } = DR;
  const HIDE = (k, s) => HOOK.hide(k, s);
  const PI = Math.PI, span01 = (v, r) => clamp((v - r[0]) / (r[1] - r[0]), 0, 1);
  const D_GAP = .56;   /* how far apart the two unrolled halves wait before they fit together */
  /* ------------------------------------------------------------ geometry (radius 1) */
  const gCache = new Map();
  function geo(n){
    if(gCache.has(n)) return gCache.get(n);
    const th = 2 * PI / n, m = n / 2, c = 2 * Math.sin(th / 2), H = Math.cos(th / 2);
    const g = { n, th, m, c, H, bump:1 - H, len:m * c };
    gCache.set(n, g); return g;
  }
  /* one half as a hinged chain, corner 0 at the origin; sgn +1 = top half, −1 = bottom half.
     Each slice: apex P, axis angle phi (apex → middle of its arc), arc from phi + a0 to phi + a1. */
  function chain(g, sgn, f){
    const pcs = [], pts = [[0, 0]];
    let x = 0, y = 0;
    for(let i = 0; i < g.m; i++){
      const dir = f * sgn * (PI / 2 - (i + .5) * g.th), nx = x + g.c * Math.cos(dir), ny = y + g.c * Math.sin(dir);
      const mx = (x + nx) / 2, my = (y + ny) / 2, inA = dir - sgn * PI / 2;
      pcs.push({ P:[mx + g.H * Math.cos(inA), my + g.H * Math.sin(inA)], phi:inA + PI, a0:-g.th / 2, a1:g.th / 2, i, tone:sgn > 0 ? "top" : "bot" });
      x = nx; y = ny; pts.push([x, y]);
    }
    const mid = g.m % 2 === 0 ? pts[g.m / 2] : [(pts[(g.m - 1) / 2][0] + pts[(g.m + 1) / 2][0]) / 2, (pts[(g.m - 1) / 2][1] + pts[(g.m + 1) / 2][1]) / 2];
    return { pcs, pts, mid };
  }
  const arcPt = (pc, a) => [pc.P[0] + Math.cos(pc.phi + a), pc.P[1] + Math.sin(pc.phi + a)];
  /* where every slice is, for unroll u, fit-together z and the half-slice move e (each 0..1) */
  function arrange(n, q, O){
    const g = geo(n);
    const fl = 1 - ease(span01(q.unr, [.18, 1])), tr = ease(span01(q.unr, [0, .85]));
    const X0 = O.SC[0] - g.len / 2 - g.c / 4, yc = O.SC[1];
    const zs = ease(span01(q.zip, [0, .4])), zq = ease(span01(q.zip, [.45, 1]));
    const out = [], A = {};
    const parts = [1, -1].map(sgn => {
      const ch = chain(g, sgn, fl), ch1 = chain(g, sgn, 1);
      const Ac = [O.C0[0] - 1 + ch1.mid[0], O.C0[1] + ch1.mid[1]];
      const Af = [X0 + g.len / 2 + (sgn < 0 ? zs * g.c / 2 : 0), yc + sgn * (g.H / 2 + D_GAP) - sgn * zq * D_GAP];
      const a = [lerp(Ac[0], Af[0], tr), lerp(Ac[1], Af[1], tr)];
      /* how far the half reaches towards the other half, from its own middle */
      let reach = sgn > 0 ? 1e9 : -1e9;
      ch.pcs.forEach(pc => { [pc.P, ...[0, .25, .5, .75, 1].map(u => arcPt(pc, lerp(pc.a0, pc.a1, u)))].forEach(qq => {
        const r = qq[1] - ch.mid[1]; reach = sgn > 0 ? Math.min(reach, r) : Math.max(reach, r); }); });
      return { sgn, ch, a, reach };
    });
    /* while a half is part-way open its end slices swing further than its middle: if the halves
       would touch, push them apart (a little more than touching once they have left the circle) */
    if(q.zip <= 0){
      const T0 = parts[0], B0 = parts[1], need = (B0.a[1] + B0.reach) + .03 * span01(q.unr, [0, .15]) - (T0.a[1] + T0.reach);
      if(need > 0){ T0.a[1] += need / 2; B0.a[1] -= need / 2; }
    }
    parts.forEach(({ sgn, ch, a }) => {
      const dx = a[0] - ch.mid[0], dy = a[1] - ch.mid[1];
      ch.pcs.forEach(pc => { pc.P = [pc.P[0] + dx, pc.P[1] + dy]; out.push(pc); });
      A[sgn > 0 ? "top" : "bot"] = a;
    });
    /* the end slice cut in half, and the half carried round to the other end */
    let mover = null;
    if(q.ev >= .3){
      const k = out.findIndex(pc => pc.tone === "bot" && pc.i === g.m - 1), pc = out[k];
      const left = Object.assign({}, pc, { a0:-g.th / 2, a1:0 }), right = Object.assign({}, pc, { a0:0, a1:g.th / 2, moved:true });
      /* picked up (it grows a little and casts a shadow), slid across, set down */
      const s = span01(q.ev, [.34, 1]);
      right.P = [pc.P[0] - g.len * ease(span01(s, [.16, .86])), pc.P[1]];
      right.lift = ease(span01(s, [0, .16])) * (1 - ease(span01(s, [.86, 1])));
      out.splice(k, 1, left, right); mover = right;
    }
    return { g, pcs:out, X0, yc, A, fl, tr, mover };
  }

  const C = { dark:"#16a34a", light:"#86efac", ink:"#14532d", rim:"#2563eb", rad:"#ea580c", sq:"#ea580c", ans:"#15803d", unk:"#db2777", mut:"#475569", soft:"#94a3b8" };
  const S = { q:null, R:null, set:{ ans:"dec", dp:1 }, step:0, pr:1, tw:null, live:null }, G = { W:480, H:360, u:16, last:"" };
  let ST = [], IDX = {};
  const uS = () => S.q.u ? " " + S.q.u : "", uS2 = () => S.q.u ? " " + S.q.u + "²" : "";
  const L_ = v => vs(v) + uS();
  /* ---------- what the numbers come to ---------- */
  function derive(q){
    const R = { u:q.u };
    if(q.k === "cp"){
      const P = { ring:[[1, q.R], [-1, q.r]], sqc:[["s", q.s], [-1, q.r]], win:[["s", q.w, q.h], [.5, q.r]], corner:[["s", q.s], [-.25, q.r]] }[q.c];
      R.p = P.map(p => p[0] === "s" ? { a:p[1] * (p[2] || p[1]), b:0, t:`${vs(p[1])} × ${vs(p[2] || p[1])}`, sg:1 } : { a:0, b:Math.abs(p[0]) * p[1] * p[1], t:`${{ .5:"½ × ", .25:"¼ × ", 1:"" }[Math.abs(p[0])]}π × ${vs(p[1])}²`, sg:p[0] < 0 ? -1 : 1 });
      R.e = { a:R.p.reduce((a, p) => a + p.sg * p.a, 0), b:R.p.reduce((a, p) => a + p.sg * p.b, 0) };
      R.t = R.p[0].t + (R.p[1].sg < 0 ? " − " : " + ") + R.p[1].t; R.A = R.e.a + R.e.b * PI; return R;
    }
    if(q.k === "tw"){ R.n = q.n || [1, 1]; R.b = q.rs.map((r, i) => R.n[i] * r * r); R.As = R.b.map(b => b * PI); return R; }
    const f = q.f || 1; R.r = q.r; R.rr = q.r * q.r; R.f = f; R.e = { a:0, b:R.rr * f }; R.Aw = R.rr * PI; R.A = R.Aw * f; R.c = q.r * PI;
    return R;
  }
  const FR = { .5:"½", .25:"¼", .75:"¾" };
  const frT = q => FR[q.f] || (q.th ? `${q.th}/360` : "");
  /* the answer, in the form the question asks for */
  const areaT = (e, key) => HIDE(key || "v:a", S.set.ans === "pi" ? exT(e) : fx(e.a + e.b * PI, S.set.dp || 1));
  const eqS = () => S.set.ans === "pi" ? "=" : "≈";
  /* ---------- the steps ---------- */
  function buildSteps(){
    const q = S.q, R = S.R, L = [{ id:"none", t:"", tip:"" }], add = (id, t, tip, w, dur) => L.push({ id, t, tip, w, dur:dur || 1100 });
    const r0 = q.d != null ? HIDE("v:r", vs(q.r)) : vs(q.r), hid = r0 === "?", rT = hid ? "r" : r0, rr = HIDE("v:rr", vs(R.rr));          /* a radius still to find is called r */
    if(q.k === "sl"){
      add("solid", "The circle", `Its radius is ${L_(q.r)}. It has no straight sides, so how can we find its area?`, "", 500);
      add("cut", "Cut it into equal slices", "Every straight edge of a slice is a radius.", "", 1300);
      add("unroll", "Unroll each half", "The blue rim straightens out. All of the rim is 2 × π × the radius, so each half is π × the radius.", "", 2200);
      add("fit", "Fit the halves together", "Nothing is added and nothing is lost: it is still the area of the circle.", "", 2600);
      add("thin", "Thinner slices", "The more slices we cut, the closer the shape gets to a rectangle.", "", 1400);
      add("side", "Measure it", `The long side is half of the rim: ${HIDE("v:long", `π × ${vs(q.r)}`)}. The short side is a radius: ${HIDE("v:short", L_(q.r))}.`, "", 1200);
      add("ans", "The area", `Long side × short side: ${HIDE("v:work", `π × ${vs(q.r)} × ${vs(q.r)}`)} ${eqS()} ${areaT(R.e)}${uS2()}.`, "", 900);
    } else if(q.k === "sq"){
      const p = R.f < 1;
      add("solid", p ? "Part of a circle" : "The circle", p ? `This is ${q.nm} of a circle.` : q.d != null ? `We know its diameter, ${L_(q.d)}.` : `We know its radius, ${L_(q.r)}.`, "", 500);
      if(q.d != null) add("half", "Find the radius", `The radius is half of the diameter: ${vs(q.d)} ÷ 2 = ${r0}${uS()}.`);
      if(p) add("whole", "See the whole circle", `${hid ? "Now use its radius, r." : `Its radius is ${rT}${uS()}.`} Find the area of the whole circle, then take ${q.nm2}.`);
      add("sq", "A square on the radius", `${hid ? "Each side is the radius" : `Each side is ${rT}${uS()}`}, so its area is ${rT} × ${rT} = ${rr}${uS2()}. That is what ${rT}² means.`);
      add("pi", "How many squares fill the circle?", "Pour the circle into squares like that one. It fills 3 of them and a bit more: π of them.", "", 1900);
      if(p){ add("area", "The whole circle", `π × ${rT}² = π × ${rr} ${S.set.ans === "pi" ? `= ${HIDE("v:w", exT({ a:0, b:R.rr }))}` : `≈ ${HIDE("v:w", fx(R.Aw, S.set.dp || 1))}`}${uS2()}`); add("ans", `Take ${q.nm2}`, `${frT(q)} × π × ${rT}² ${eqS()} ${areaT(R.e)}${uS2()}`); }
      else add("ans", "The area", `π × ${rT}² = π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}`);
    } else if(q.k === "bk"){
      const f = R.f < 1, V = vs(q.A);
      add("solid", f ? "The area is given" : "The area is given", `The area of ${f ? "this part of a circle" : "the circle"} is ${V}${uS2()}. How long is its ${q.want === "d" ? "diameter" : "radius"}?`, "", 500);
      if(f) add("whole", "See the whole circle", `The whole circle is ${1 / q.f} times as big: ${V} × ${1 / q.f} = ${HIDE("v:w", vs(q.A / q.f))}${uS2()}.`);
      add("pi", "The circle is π squares", "The area is π lots of the square on the radius.", "", 1900);
      add("sq", "One of the squares", `Divide by π to undo × π: ${f ? HIDE("v:w", vs(q.A / q.f)) : V} ÷ π ≈ ${HIDE("v:rr", fx(q.A / R.f / PI, 2))}.`);
      add(q.want === "d" ? "root" : "ans", "The side of the square", `Radius × radius ≈ ${HIDE("v:rr", fx(q.A / R.f / PI, 2))}, so the radius is its square root: about ${HIDE("v:r", fx(Math.sqrt(q.A / R.f / PI), q.dp))}${uS()}.`);
      if(q.want === "d") add("ans", "Double it", `The diameter is twice the radius: about ${HIDE("v:a", fx(2 * Math.sqrt(q.A / R.f / PI), q.dp))}${uS()}.`);
    } else if(q.k === "cp"){
      const w = q.words, V = i => { const p = R.p[i]; return S.set.ans === "pi" || !p.b ? exT({ a:p.a, b:p.b }) : fx(p.a + p.b * PI, 1); };
      add("solid", "The shape", w.solid, "", 500);
      add("p1", w.t1, `${w.p1} ${R.p[0].t} ${R.p[0].b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p1", V(0))}${uS2()}`);
      add("p2", w.t2, `${w.p2} ${R.p[1].t} ${R.p[1].b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p2", V(1))}${uS2()}`);
      add("ans", R.p[1].sg < 0 ? "Take it away" : "Add them", `${R.t} ${eqS()} ${areaT(R.e)}${uS2()}`);
    } else {
      const nm = q.nms || ["Circle A", "Circle B"], one = i => `${R.n[i] > 1 ? R.n[i] + " × " : ""}π × ${vs(q.rs[i])}²`;
      add("solid", "Two circles", q.say || `Their radii are ${L_(q.rs[0])} and ${L_(q.rs[1])}.`, "", 500);
      add("a1", "Squares on the radii", `Each circle is π lots of the square on its radius.`);
      add("a2", "Compare the squares", `${nm[0]}: ${one(0)} = ${HIDE("v:b0", vs(R.b[0]))}π. ${nm[1]}: ${one(1)} = ${HIDE("v:b1", vs(R.b[1]))}π.`);
      add("ans", q.endT || "Which is more?", HIDE("v:say", q.end || ""));
    }
    ST = L; IDX = {}; L.forEach((s, i) => { IDX[s.id] = i; });
  }
  const tipOf = s => NBQ(HIDE("tip:" + s.id, s.tip));
  /* ---------- the picture ---------- */
  const eqLine = (h, e) => e > .01 ? tx(G.W / 2, G.H - G.u * .75, h, { fs:G.u * 1.22, op:e }) : "";
  /* the last line of working that has begun */
  const nowEq = (V, L) => { let out = ""; L.forEach(([id, h], i) => { const e = V(id), nx = L.slice(i + 1).find(z => IDX[z[0]] != null), on = nx ? 1 - part(V(nx[0]), 0, .4) : 1; if(IDX[id] != null) out += eqLine(h, part(e, .35, 1) * on); }); return out; };
  function rLabel(cx, cy, R, a, h, o){ const x = cx + R * .5 * Math.cos(a * D2), y = cy - R * .5 * Math.sin(a * D2); return tx(x, y + (o && o.dy != null ? o.dy : -G.u * .45), h, Object.assign({ fs:G.u * 1.05, c:"#c2410c" }, o || {})); }
  /* ---------- slices ---------- */
  function slices(V){
    const q = S.q, u = G.u, cu = V("cut"), un = V("unroll"), fi = V("fit"), th = V("thin"), si = V("side"), an = V("ans");
    const wide = G.W > G.H * 1.35, n0 = 12, O = wide ? { C0:[0, 0], SC:[1 + .85 + 1.75, 0] } : { C0:[0, 0], SC:[0, -(1 + .55 + 1.15)] };
    const w0 = wide ? 6.75 : 3.9, h0 = wide ? 3.2 : 4.7, s = Math.min((G.W - u * 3.4) / w0, (G.H - u * 4.4) / h0), sh = un <= 0 && wide ? 1 - ease(part(cu, 0, 1)) * 0 : 1;
    const cx = wide ? (G.W - w0 * s) / 2 + s * 1.08 + u * .4 : G.W / 2, cy = wide ? (G.H - u * 1.4) / 2 : u * 1.4 + s * 1.05;
    const X = x => cx + x * s, Y = y => cy - y * s, P = p => at(X(p[0]), Y(p[1]));
    let h = "";
    const one = (n, al) => {
      if(al <= .01) return ""; const pose = { unr:un, zip:part(fi, 0, .45), ev:part(fi, .45, 1) }, A = arrange(n, pose, O); let g = "", rim = "";
      A.pcs.forEach(pc => { const a = arcPt(pc, pc.a0), b = arcPt(pc, pc.a1), arc = `A${f1(s)} ${f1(s)} 0 0 0 ${P(b)}`; g += `<path d="M${P(pc.P)}L${P(a)}${arc}Z" fill="${pc.tone === "top" ? C.dark : un > 0 || cu >= 1 ? C.light : C.dark}" stroke="#fff" stroke-width="${f1(n > 20 ? 1 : 1.8 * Math.max(.01, part(cu, .5, 1)))}" stroke-linejoin="round"/>`; if(un > 0) rim += `M${P(a)}${arc}`; });
      if(rim) g += `<path d="${rim}" fill="none" stroke="${C.rim}" stroke-width="4" stroke-linecap="round" opacity="${part(un, 0, .25).toFixed(2)}"/>`;
      return `<g opacity="${al.toFixed(2)}">${g}</g>`;
    };
    if(cu <= 0) h += pt(secD(cx, cy, s, 0, 360), { f:C.dark });
    else {
      if(un > 0) h += pt(secD(cx, cy, s, 0, 360), { c:C.ink, sw:2, dash:"6 6", op:.45 * part(un, 0, .4) });
      h += one(n0, th > 0 ? 1 - part(th, .35, 1) : 1) + one(40, part(th, 0, .7));
      if(cu < 1){ for(let k = 0; k < n0; k++){ const p = part(cu, k / n0 * .6, k / n0 * .6 + .25); if(p > 0) h += ln([cx, cy], [cx + s * p * Math.cos(k * 30 * D2), cy - s * p * Math.sin(k * 30 * D2)], { c:"#fff", sw:2 }); } }
    }
    /* the radius: on the circle first, on the end of the new shape last */
    h += ln([cx, cy], [cx + s, cy], { c:C.rad, sw:3.6 }) + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4" fill="#0f172a"/>` + rLabel(cx, cy, s, 0, L_(q.r), { c:un > .3 ? "#c2410c" : "#fff", halo:un > .3 });
    if(si > 0){
      const g = geo(40), x0 = O.SC[0] - g.len / 2 - g.c / 4, yc = O.SC[1], xa = X(x0), xb = X(x0 + PI), yt = Y(yc + .5), yb = Y(yc - .5);
      h += box(xa, yt, xb - xa, yb - yt, { c:"#0f172a", sw:1.8, dash:"7 6", op:.5 * si });
      h += ln([xa, yb], [xa, lerp(yb, yt, si)], { c:C.rad, sw:4 });
      h += dim([xa, yt - u * .7], [lerp(xa, xb, si), yt - u * .7], { c:C.rim, sw:1.8, op:si });
      h += tx((xa + xb) / 2, yt - u * 1.25, HIDE("v:long", `π × ${vs(q.r)}`), { fs:u * 1.15, c:"#1d4ed8", op:si });
      const st = HIDE("v:short", L_(q.r)); h += tx(xa - u * .5, (yt + yb) / 2 + u * .35, st, { fs:u * 1.05, c:"#c2410c", a:"end", op:si });
    }
    h += nowEq(V, [["ans", `Area = ${HIDE("v:work", `π × ${vs(q.r)} × ${vs(q.r)}`)} ${eqS()} ${areaT(S.R.e)}${uS2()}`]]);
    return h;
  }
  /* ---------- a circle, or part of one, and the squares on its radius ---------- */
  /* where the part starts and ends, so its straight edge sits flat */
  const arcOf = q => q.f === .5 ? [0, 180] : q.f === .75 ? [90, 360] : [0, q.f === .25 ? 90 : q.th || 360];
  function squares(V){
    const q = S.q, R = S.R, u = G.u, bk = q.k === "bk", f = R.f, whole = f >= 1, [a0, a1] = whole ? [0, 360] : arcOf(q), card = G.card;
    const pi = V("pi"), sq = V("sq"), wh = whole ? 1 : V("whole"), an = V("ans"), mv = card ? 0 : ease(part(bk ? pi : sq, 0, .55)), foot = card ? u * 1.7 : u * 2.6, gap = u * 2.2;
    const half = !whole && f === .5, qr = !whole && f === .25 || q.th && q.th <= 90;
    const Rm = card ? Math.min((G.W - u * 4) / 2, (G.H - u * 3.6) / 2) : Math.min((G.W - u * 3 - gap) / 4, (G.H - foot - u * 1.7) / 2);
    const rR = card && (half || qr) ? Math.min((G.W - u * 4) / (half ? 2 : 1), G.H - u * 4, u * 9) : Rm;
    const cxC = G.W / 2 - (qr && card ? rR / 2 : 0), cxL = (G.W - 4 * Rm - gap) / 2 + Rm, cx = lerp(cxC, cxL, mv), cy = card ? (half || qr ? (G.H + rR) / 2 : G.H / 2) - u * .3 : Math.max(u * 1.2 + Rm, (G.H - foot) / 2 + u * .3);
    const sx = cxL + Rm + gap, sy = cy - Rm; let h = "";
    /* the rest of the circle, once we look at the whole */
    if(!whole) h += pt(secD(cx, cy, rR, 0, 360), { f:"#f0fdf4", c:C.dark, sw:1.8, dash:"6 5", op:wh * (1 - .55 * part(an, .2, 1)) });
    h += pt(secD(cx, cy, rR, a0, a1), { f:whole ? C.light : C.light, c:C.dark, sw:2.4 });
    /* the lengths we are given */
    const dG = q.d != null && !bk, ha = V("half"), rT = q.d != null ? HIDE("v:r", vs(q.r)) + uS() : bk ? HIDE("v:r", fx(Math.sqrt(q.A / f / PI), q.dp)) + uS() : L_(q.r);
    const big = Object.assign({ fs:u * 1.1 }, card ? {} : {});
    if(dG){ const y = cy, op = half || q.f === .5 ? 1 : 1 - .75 * ha; h += ln([cx - rR, y], [cx + rR, y], { c:"#0f172a", sw:2.6, op });
      if(half) h += dim([cx - rR, cy + u * .75], [cx + rR, cy + u * .75], { c:"#0f172a", sw:1.6 }) + tx(cx, cy + u * 2.05, L_(q.d), big);
      else h += tx(cx - (ha > 0 ? rR * .5 : 0), y + u * 1.25, L_(q.d), Object.assign({ op }, big)); }
    const rSee = dG ? ha : bk ? 1 : 1;
    if(rSee > 0){ const rAsk = bk && !card, up = q.f === .75; h += ln([cx, cy], [cx + rR * rSee, cy], { c:C.rad, sw:3.4 }) + (bk && q.want === "d" && card ? "" : `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="#0f172a"/>`);
      if(!(bk && q.want === "d" && card)) h += tx(cx + rR * .5, cy + (up || bk && whole || half && dG || sq <= 0 && whole && !dG ? -u * .5 : u * 1.2) + (half && dG ? 0 : 0), rT, Object.assign({}, big, { c:"#c2410c", op:rSee })); }
    if(bk && q.want === "d" && card){ h += ln([cx - rR, cy], [cx + rR, cy], { c:C.unk, sw:3 }) + tx(cx, cy - u * .5, "?", { fs:u * 1.5 }); }
    if(bk){ h += tx(cx - (whole ? 0 : 0), whole ? cy - rR * (card && q.want === "d" ? .5 : .42) : cy - rR * .42, `${vs(q.A)}${uS2()}`, { fs:u * 1.05, c:C.ink, op:1 - .0 * pi }); }
    if(!whole && q.th && ![90, 180, 270].includes(q.th)){ const ar = rR * .24, m = q.th > 125 ? (90 + q.th) / 2 : q.th / 2; h += pt(arcD(cx, cy, ar, a0, a1), { c:"#0f172a", sw:1.8 }) + tx(cx + (ar + u * 1.1) * Math.cos(m * D2), cy - (ar + u * 1.1) * Math.sin(m * D2) + u * .35, q.th + "°", { fs:u }); }
    if(!whole && (q.f === .25 || q.f === .75)){ const s = u * .55, k = q.f === .25 ? 1 : 1; h += pt(`M${at(cx + s, cy)}V${f1(cy - s)}H${f1(cx)}`, { c:"#0f172a", sw:1.6 }); }
    /* one square on the radius */
    if(sq > 0 && !bk){ const s = rR * sq; h += box(cx, cy - s, s, s, { f:"rgba(234,88,12,.16)", c:C.sq, sw:2.6 }); const lp = !whole && q.th ? { 30:[.5, .66], 40:[.3, .7], 45:[.3, .72], 60:[.62, .5] }[q.th] || [.5, .5] : [.5, .5]; h += tx(cx + rR * lp[0], cy - rR * lp[1] + u * .35, HIDE("v:rr", vs(R.rr)), { fs:u * 1.2, c:"#9a3412", op:part(sq, .6, 1) }); }
    /* the circle poured into squares of that size */
    if(pi > 0){
      const e = part(pi, 0, .35), fill = PI * ease(part(pi, .3, 1)), cell = [[0, 1], [1, 1], [0, 0], [1, 0]], show = !whole && an > 0 ? lerp(1, f, ease(an)) : 1;
      cell.forEach(([a, b], i) => { const x = sx + a * Rm, y = sy + b * Rm, k = clamp(fill * show - i, 0, 1); if(k > 0) h += box(x, y + Rm * (1 - k), Rm, Rm * k, { f:C.light }); if(show < 1){ const k0 = clamp(fill - i, 0, 1); if(k0 > k) h += box(x, y + Rm * (1 - k0), Rm, Rm * (k0 - k), { f:"#f0fdf4" }); } h += box(x, y, Rm, Rm, { c:C.sq, sw:2.2, op:e }); });
      if(!bk || sq > 0) cell.forEach(([a, b], i) => { if(i < 3 || !bk) h += i < 3 ? tx(sx + (a + .5) * Rm, sy + (b + .5) * Rm + u * .35, bk ? HIDE("v:rr", fx(q.A / f / PI, 2)) : HIDE("v:rr", vs(R.rr)), { fs:u * 1.05, c:"#9a3412", op:e * (bk ? sq : 1), halo:false }) : ""; });
      if(bk){ const rt = V(q.want === "d" ? "root" : "ans"); if(rt > 0) h += ln([sx, sy + 2 * Rm], [sx + Rm * rt, sy + 2 * Rm], { c:C.rad, sw:4.4 }); }
    }
    const rr = HIDE("v:rr", vs(R.rr)), rN0 = q.d != null ? HIDE("v:r", vs(q.r)) : vs(q.r), rN = rN0 === "?" ? "r" : rN0;
    if(!bk) h += nowEq(V, [["half", `radius = ${vs(q.d || 0)} ÷ 2 = ${rN0}${uS()}`], ["sq", `${rN}² = ${rN} × ${rN} = ${rr}`], ["area", `π × ${rr} ${S.set.ans === "pi" ? `= ${HIDE("v:w", exT({ a:0, b:R.rr }))}` : `≈ ${HIDE("v:w", fx(R.Aw, S.set.dp || 1))}`}${uS2()}`], ["ans", whole ? `Area = π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}` : `Area = ${frT(q)} × π × ${rr} ${eqS()} ${areaT(R.e)}${uS2()}`]]);
    else { const w = f < 1 ? HIDE("v:w", vs(q.A / f)) : vs(q.A), r2 = HIDE("v:rr", fx(q.A / f / PI, 2)), r1 = HIDE("v:r", fx(Math.sqrt(q.A / f / PI), q.dp)); h += nowEq(V, [["whole", `${vs(q.A)} × ${1 / f} = ${w}`], ["pi", `${w} = π × r²`], ["sq", `r² = ${w} ÷ π ≈ ${r2}`], [q.want === "d" ? "root" : "ans", `r × r ≈ ${r2}, so r ≈ ${r1}${uS()}`]].concat(q.want === "d" ? [["ans", `d = 2 × ${r1} ≈ ${HIDE("v:a", fx(2 * Math.sqrt(q.A / f / PI), q.dp))}${uS()}`]] : [])); }
    return h;
  }
  /* ---------- shapes made with circles ---------- */
  function composite(V){
    const q = S.q, R = S.R, u = G.u, card = G.card, p1 = V("p1"), p2 = V("p2"), an = V("ans"), foot = card ? u * .4 : u * 2.3, neg = R.p[1].sg < 0;
    const wU = { ring:2 * q.R, sqc:q.s, win:q.w, corner:q.s }[q.c], hU = { ring:2 * q.R, sqc:q.s, win:q.h + q.r, corner:q.s }[q.c];
    const s = Math.min((G.W - u * 8) / wU, (G.H - foot - u * 3.8) / hU), W = wU * s, H = hU * s, x0 = (G.W - W) / 2, y0 = (G.H - foot - H) / 2 + u * (q.c === "ring" ? 0 : -.3); let h = "";
    const lit = (e, on) => on ? 1 : 1, big = { fs:u * 1.08 };
    const F1 = "#bfdbfe", F2 = "#fde68a", done = an;
    if(q.c === "ring"){ const cx = x0 + W / 2, cy = y0 + H / 2, a = q.R * s, b = q.r * s;
      const inn = p1 > 0 ? 1 - part(p2, .5, 1) : 0;
      h += pt(secD(cx, cy, a, 0, 360), { f:C.light, c:C.dark, sw:2.4 }) + pt(secD(cx, cy, b, 0, 360), { f:"#fff", c:C.dark, sw:2.2 }) + (inn > 0 ? pt(secD(cx, cy, b - 1, 0, 360), { f:C.light, op:inn * part(p1, 0, .6) }) : "") + pt(secD(cx, cy, b, 0, 360), { c:p2 > 0 ? "#dc2626" : C.dark, sw:p2 > 0 ? 2.8 : 2.2, dash:p2 > 0 ? "6 5" : null });
      if(q.dim === "d"){ h += dim([cx - a, y0 - u * .6], [cx + a, y0 - u * .6], { c:"#0f172a", sw:1.6 }) + tx(cx, y0 - u * 1, L_(2 * q.R), big) + dim([cx - b, cy], [cx + b, cy], { c:"#0f172a", sw:1.6 }) + tx(cx, cy - u * .5, L_(2 * q.r), big); }
      else { const A = 38, B = -90; h += ln([cx, cy], [cx + a * Math.cos(A * D2), cy - a * Math.sin(A * D2)], { c:C.rad, sw:3 }) + ln([cx, cy], [cx, cy + b], { c:C.rad, sw:3 }) + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="#0f172a"/>`; h += tx(cx + (a + u * .5) * Math.cos(A * D2) , cy - (a + u * .5) * Math.sin(A * D2), L_(q.R), Object.assign({ a:"start" }, big, { c:"#c2410c" })) + tx(cx + u * .4, cy + b * .6, L_(q.r), Object.assign({ a:"start" }, big, { c:"#c2410c" })); }
    } else if(q.c === "sqc" || q.c === "corner"){ const cr = q.c === "corner", r = q.r * s, cx = cr ? x0 : x0 + W / 2, cy = cr ? y0 + H : y0 + H / 2, D = cr ? secD(cx, cy, r, 0, 90) : secD(cx, cy, r, 0, 360);
      const inn = p1 > 0 ? part(p1, 0, .6) * (1 - part(p2, .5, 1)) : 0;
      h += box(x0, y0, W, H, { f:C.light, c:C.dark, sw:2.4 }) + pt(D, { f:"#fff", c:C.dark, sw:2.2 }) + (inn > 0 ? pt(D, { f:C.light, op:inn }) : "") + pt(D, { c:p2 > 0 ? "#dc2626" : C.dark, sw:p2 > 0 ? 2.8 : 2.2, dash:p2 > 0 ? "6 5" : null });
      h += dim([x0, y0 + H + u * .6], [x0 + W, y0 + H + u * .6], { c:"#0f172a", sw:1.6 }) + tx(x0 + W / 2, y0 + H + u * 1.75, L_(q.s), big);
      if(cr || q.showR) h += ln([cx, cy], [cx + r * (cr ? .7071 : 1), cy - r * (cr ? .7071 : 0)], { c:C.rad, sw:3 }) + (cr ? tx(cx + r * .28, cy - r * .5, L_(q.r), Object.assign({}, big, { c:"#c2410c" })) : tx(cx + r * .5, cy - u * .5, L_(q.r), Object.assign({}, big, { c:"#c2410c" })));
    } else { const r = q.r * s, hh = q.h * s, cx = x0 + W / 2, y1 = y0 + r, a1 = p1 > 0 ? 1 : 0;
      h += box(x0, y1, W, hh, { f:p1 > 0 ? F1 : C.light }) + pt(secD(cx, y1, r, 0, 180), { f:p2 > 0 ? F2 : C.light }) + pt(`M${at(x0, y1)}V${f1(y1 + hh)}H${f1(x0 + W)}V${f1(y1)}A${f1(r)} ${f1(r)} 0 0 0 ${at(cx, y1 - r)}A${f1(r)} ${f1(r)} 0 0 0 ${at(x0, y1)}`, { c:C.dark, sw:2.6 }) + ln([x0, y1], [x0 + W, y1], { c:"#0f172a", sw:1.6, dash:"5 5", op:p1 > 0 ? 1 : .35 });
      h += dim([x0, y1 + hh + u * .6], [x0 + W, y1 + hh + u * .6], { c:"#0f172a", sw:1.6 }) + tx(cx, y1 + hh + u * 1.75, L_(q.w), big) + dim([x0 + W + u * .7, y1], [x0 + W + u * .7, y1 + hh], { c:"#0f172a", sw:1.6 }) + tx(x0 + W + u * 1.25, y1 + hh / 2 + u * .35, L_(q.h), Object.assign({ a:"start" }, big));
      if(p2 > 0) h += ln([cx, y1], [cx, y1 - r], { c:C.rad, sw:3, op:p2 }) + tx(cx + u * .4, y1 - r * .45, HIDE("v:r", vs(q.r)) + uS(), Object.assign({ a:"start", op:p2 }, big, { c:"#c2410c" }));
    }
    const V0 = i => { const p = R.p[i]; return `${p.t} ${p.b && S.set.ans !== "pi" ? "≈" : "="} ${HIDE("v:p" + (i + 1), S.set.ans === "pi" || !p.b ? exT(p) : fx(p.a + p.b * PI, 1))}`; };
    return h + nowEq(V, [["p1", V0(0)], ["p2", V0(1)], ["ans", `${R.t} ${eqS()} ${areaT(R.e)}${uS2()}`]]);
  }
  /* ---------- two circles, or one against several ---------- */
  function twoC(V){
    const q = S.q, R = S.R, u = G.u, card = G.card, a1 = V("a1"), a2 = V("a2"), an = V("ans"), foot = card ? u * 1.8 : u * 4, N = R.n, gap = u * 2.6, nm = q.nms || ["A", "B"];
    /* several small ones sit in a row, or two rows */
    const cols = N.map(n => n <= 2 ? n : 2), rows = N.map((n, i) => Math.ceil(n / cols[i])), wU = q.rs.map((r, i) => cols[i] * 2 * r + (cols[i] - 1) * r * .15), hU = q.rs.map((r, i) => rows[i] * 2 * r + (rows[i] - 1) * r * .15);
    const s = Math.min((G.W - gap - u * 3) / (wU[0] + wU[1]), (G.H - foot - u * 1.2) / Math.max(...hU)), tot = (wU[0] + wU[1]) * s + gap; let x = (G.W - tot) / 2, h = ""; const base = u * .8 + Math.max(...hU) * s;
    q.rs.forEach((r, i) => {
      const rr = r * s, st = r * 2.15 * s, w = wU[i] * s;
      for(let k = 0; k < N[i]; k++){ const cx = x + rr + (k % cols[i]) * st, cy = base - rr - Math.floor(k / cols[i]) * st;
        h += pt(secD(cx, cy, rr, 0, 360), { f:i ? "#bfdbfe" : C.light, c:i ? "#1d4ed8" : C.dark, sw:2.2 });
        if(a1 > 0) h += box(cx, cy - rr * a1, rr * a1, rr * a1, { f:"rgba(234,88,12,.16)", c:C.sq, sw:2.2 });
        if(i && q.m && an > 0) for(let g = 1; g < q.m; g++) h += ln([cx + rr * g / q.m, cy], [cx + rr * g / q.m, cy - rr], { c:C.sq, sw:1.8, op:an }) + ln([cx, cy - rr * g / q.m], [cx + rr, cy - rr * g / q.m], { c:C.sq, sw:1.8, op:an });
        if(q.giv === "d") h += ln([cx - rr, cy], [cx + rr, cy], { c:"#0f172a", sw:2.2, op:1 - .7 * a1 }) + (k === 0 ? tx(cx - (a1 > 0 ? rr * .5 : 0), cy + u * 1.15, L_(2 * r), { fs:u, op:1 - a1 }) : "");
        if(q.giv !== "d" || a1 > 0) h += ln([cx, cy], [cx + rr, cy], { c:C.rad, sw:3, op:q.giv === "d" ? a1 : 1 }) + (k === 0 ? tx(cx + rr * .5, cy + u * 1.15, L_(r), { fs:u, c:"#c2410c", op:q.giv === "d" ? a1 : 1 }) : "");
      }
      h += tx(x + w / 2, base + u * 1.5, nm[i], { fs:u * .95, ui:true, c:C.mut });
      if(a2 > 0) h += tx(x + w / 2, base + u * 2.9, `${N[i] > 1 ? N[i] + " × " : ""}π × ${vs(r)}² = ${HIDE("v:b" + i, vs(R.b[i]))}π`, { fs:u * (G.W < 380 ? .86 : 1), op:a2 });
      x += w + gap;
    });
    return h;
  }
  const DRAW = { sl:slices, sq:squares, bk:squares, cp:composite, tw:twoC };
  const scene = () => { try{ return DRAW[S.q.k](stepAmt(API)); } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); return ""; } };
  const API = { S, G, get ST(){ return ST; }, get IDX(){ return IDX; }, derive, buildSteps, tipOf, scene, layoutBoard:() => boardSize(G), preDraw(){}, renderOverlay(){}, renderBoard:() => putBoard(API, scene()), handTick:() => false, reset(){ G.last = ""; }, geo, arrange, frT };
  return API;
})(HOOK);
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
const SH = DR;
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷]) (?=[\d(½¼¾π⅓⅔$r])/g, "\u00a0$1\u00a0").replace(/ ([=≈]) (?=[\d(½¼¾π⅓⅔$r])/g, " $1\u00a0").replace(/([\dπ)]) (km²|m³|cm³|mm³|m²|cm²|mm²|m|cm|mm|mL|L|kL|ML|kg|mg|km|ha|g|t)(?![a-zA-Z²³])/g, "$1\u00a0$2");
const PIH = `<b class="piS">π</b>`;

/* =====================================================================
   A PICTURE ON THE CARD: the model's own first frame for this question,
   drawn small, so the card and the model never disagree. The engine has
   one state; it is put back afterwards.
   ===================================================================== */
let picDirty = false;
function ePic(eng, mq, o){
  o = o || {};
  const E0 = ENG[eng], S = E0.S, G = E0.G, kS = Object.assign({}, S), kSet = Object.assign({}, S.set), kG = Object.assign({}, G), kMQ = MQ;
  const W = o.W || 440, H = o.H || 260;
  Object.assign(S.set, { ans:"dec", dp:1 }); MQ = { settled:false, mq, show:null, mask:null, tips:null };
  S.q = mq; S.R = E0.derive(mq); S.live = null; E0.buildSteps(); S.step = 1; S.pr = 1; Object.assign(G, { W, H, u:o.u || 17, card:true });
  const h = E0.scene();
  Object.assign(S, kS); S.set = kSet; Object.keys(G).forEach(k => { if(!(k in kG)) delete G[k]; }); Object.assign(G, kG); MQ = kMQ;
  picDirty = true;
  let vb = [0, 0, W, H];
  try{
    const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none";
    host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${h}</svg>`; document.body.appendChild(host);
    const bb = host.firstChild.getBBox(); host.remove(); if(bb && bb.width > 20 && bb.height > 20) vb = [bb.x - 8, bb.y - 8, bb.width + 16, bb.height + 16].map(v => Math.round(v * 10) / 10);
  } catch(e){}
  return `<svg class="pcPic ePic" viewBox="${vb.join(" ")}" style="--mw:${Math.round(vb[2] * (o.mw || 1.35))}px" role="img" aria-label="${esc(o.aria || "The picture for this question")}">${h}</svg>`;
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
const UNIT_RE = /(?:km²|cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|glasses|cups|bottles|pieces|bags|tiles|tins|ha|t|mg|hours?|hrs?|h|min|minutes?|ML|°|degrees?|times)$/i;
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
  place:"Click a mark on the number line first, then check.", cf:"Choose for every one, then check." };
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
/* the answer is made on the board: an amount put on the number line */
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
   AREA OF A CIRCLE — the questions.
   ca-slice  what the slices become · ca-square  what r² means, and how
   many of those squares fill the circle · ca-r, ca-d  the area from the
   radius, from the diameter · ca-part  parts of a circle · ca-which,
   ca-mis  which working, spot the mistake · ca-ctx  in context ·
   ca-comp  compare two circles · ca-back  from the area to the radius ·
   ca-shade  a ring, a cut-out, a window
   ===================================================================== */
const cU = () => pick(["cm", "cm", "m"]);
const U2 = u => u + "²";
const n1 = x => DR.vs(x), aV = (r, f) => PIN * r * r * (f || 1);
const cModel = (q, stop, o) => modelOf("aoc", q, null, stop, null, o && o.view || "Area of a Circle", o || {});
const cPic = (q, o) => ePic("aoc", q, Object.assign({ aria:"The shape for this question, with its lengths marked" }, o || {}));
/* whole numbers at Sweet and Mild; one decimal place from Medium */
const cR = level => level === "sweet" ? rnd(2, 10) : level === "mild" ? rnd(3, 14) : level === "medium" ? pick([rnd(12, 25), rnd(3, 19) / 2, rnd(21, 95) / 10]) : pick([rnd(11, 48) / 4, rnd(21, 99) / 10, rnd(13, 40)]);
/* the usual slips for the area of a circle: o.f the part of it, o.d the diameter was given */
function aSl(r, f, u, d){
  const A = aV(r, f), L = [
    { x:PIN * 2 * r * f, msg:`${n1(r)}² means ${n1(r)} × ${n1(r)}, not ${n1(r)} × 2.` }, { x:PIN * 4 * r * r * f, msg:d ? "That uses the diameter. Halve it first to get the radius." : `${n1(r)} ${u} is the radius already. Don’t double it.` },
    { x:PIN * r * f, msg:"Multiply by the radius twice: r × r." }, { x:r * r * f, msg:"Don’t forget to multiply by π." }, { x:(PIN * r) ** 2 * f, msg:"Only the radius is squared. Square it first, then multiply by π." },
    { x:PIN * r * r * f / 4, msg:d ? "The diameter has been halved twice." : `${n1(r)} ${u} is the radius, not the diameter, so don’t halve it.` }];
  if(f !== 1) L.push({ x:A / f, msg:"That is the whole circle. Take the part that is shown." }, { x:A / 2, msg:"That is half of the right answer." }, { x:A * 2, msg:"That is twice the right answer." });
  return L;
}
/* ---------- the slices ---------- */
function aSlice(level, k0){
  const k = k0 || pick(["long", "short"]), r = rnd(3, 9), u = "cm", q = { k:"sl", r, u }, long = k === "long";
  const T = `This circle has a radius of ${r} cm. It is cut into thin slices, and the slices are fitted together to make a shape that is almost a rectangle.`;
  const o = cModel(q, "<side", { cat:"ca-slice", key:"slice:" + k, pic:cPic(q), two:true, mask:{ long:"?", short:"?", work:"?" }, only:["solid", "cut", "unroll", "fit", "thin", "side", "ans"] });
  if(long) return MC(Object.assign(o, { q:`${T} How <b>long</b> is the rectangle?`, opts:[`half of the rim: π × ${r} cm`, `all of the rim: 2 × π × ${r} cm`, `the diameter: ${2 * r} cm`, `the radius: ${r} cm`], whys:[null, "The other half of the rim is along the bottom of the shape.", "The curved rim is unrolled along this side, so it is longer than the diameter.", `The radius is the short side.`], why:() => `Half of the slices point up and half point down, so half of the rim is along the top: half of 2 × π × ${r} is π × ${r} cm.` }));
  return MC(Object.assign(o, { q:`${T} How <b>high</b> is the rectangle?`, opts:[`the radius: ${r} cm`, `the diameter: ${2 * r} cm`, `half of the rim: π × ${r} cm`, `half of the radius: ${n1(r / 2)} cm`], whys:[null, "Each slice goes from the rim to the centre, so it is only as long as the radius.", "That is the long side.", "Each slice is a whole radius long."], why:() => `Every slice goes from the centre to the rim, so its straight edge is a radius, ${r} cm. The area is long side × short side: π × ${r} × ${r}.` }));
}
/* ---------- a square on the radius ---------- */
function aSquare(level, k0){
  const k = k0 || pick(["how", "val"]), r = k === "how" ? rnd(3, 9) : rnd(3, 10), u = "cm", q = { k:"sq", r, u };
  if(k === "val") return ONE(cModel(q, "sq", { cat:"ca-square", key:"sq:val", pic:cPic(q), unit:"cm²", pre:"Area of the square =", ans:r * r, dp:null, int:true, hint:"Type a whole number.", q:`The radius of this circle is ${r} cm. A square is drawn on the radius, so each of its sides is ${r} cm. What is the area of the square?`,
    slips:[{ x:2 * r, msg:`${r} × 2 is ${2 * r}. A square’s area is side × side.` }, { x:4 * r, msg:"That is the distance around the square. Its area is side × side." }, { x:4 * r * r, msg:"The side of the square is the radius, not the diameter." }], why:() => `${r} × ${r} = ${r * r} cm². That is what ${r}² means, and the area of the circle is π of these squares.` }));
  const b = r * r, B = [2, 3, 4, 6].map(x => x * b);
  return MC(cModel(q, "sq", { cat:"ca-square", key:"sq:how", pic:cPic(q), row:true, keep:true, view:"Area of a Circle", q:`A square with a side as long as the radius of this circle has an area of ${b} cm². About how big is the area of the <b>circle</b>?`, show:["rr"], opts:B.map((x, i) => `${["a bit more than ", "a bit more than ", "exactly ", "a bit more than "][i]}${x} cm²`), right:1,
    whys:["Two of the squares only cover half of the circle, with their corners sticking out.", null, "Four of the squares make a big square around the circle, and its corners stick out.", "Four of the squares already cover more than the circle."], why:() => `The circle is π of these squares, so 3 of them and a bit more: 3 × ${b} = ${3 * b}, and π × ${b} ≈ ${DR.fx(PIN * b, 1)} cm².` }));
}
/* ---------- the area, from the radius or the diameter ---------- */
function aRad(level, o0){
  const r = cR(level), u = cU(), q = { k:"sq", r, u }; if(level === "sweet" && r === 2) return null;
  if(level === "sweet") return MULTI(cModel(q, "pi", { cat:"ca-r", key:"r" + r, pic:cPic(q), ans:[r * r, aV(r)], dp:[null, 1], int:[true, false], e:[null, { a:0, b:r * r }], labs:[`${r}² =`, "Area ="], units:["", U2(u)], q:"Square the radius, then find the <b>area</b> of this circle. Give the area to 1 decimal place.",
    slips:[[{ x:2 * r, msg:`${r}² means ${r} × ${r}, not ${r} × 2.` }, { x:4 * r * r, msg:`${r} ${u} is the radius already. Don’t double it.` }], aSl(r, 1, u)], why:() => NBQ(`${r}² = ${r} × ${r} = ${r * r}. Area = π × ${r * r} ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`) }));
  return AREA(cModel(q, "pi", { level, cat:"ca-r", key:"r" + r, pic:cPic(q), e:EXq(0, r * r), unit:U2(u), q:"Find the area of this circle.", slips:aSl(r, 1, u), why:() => `Area = π × r² = π × ${n1(r)}² = π × ${n1(r * r)}.` }));
}
function aDia(level){
  const r = level === "sweet" ? rnd(2, 8) : level === "mild" ? pick([rnd(3, 15), rnd(5, 19) / 2]) : level === "medium" ? pick([rnd(7, 31) / 2, rnd(12, 40) / 4]) : rnd(21, 99) / 10, d = r10(2 * r), u = cU(), q = { k:"sq", r, d, u };
  if(level === "sweet" || level === "mild") return MULTI(cModel(q, "pi", { cat:"ca-d", key:"d" + d, pic:cPic(q), ans:[r, aV(r)], dp:[null, 1], e:[null, { a:0, b:r * r }], labs:["Radius =", "Area ="], units:[u, U2(u)], q:"Find the radius, then the <b>area</b> of this circle. Give the area to 1 decimal place.",
    slips:[[{ x:d, msg:"That is the diameter. The radius goes from the centre to the edge: half of it." }, { x:2 * d, msg:"The radius is shorter than the diameter: halve it." }, { x:d * PIN, msg:"That is the circumference." }], aSl(r, 1, u, d)], why:() => NBQ(`Radius = ${n1(d)} ÷ 2 = ${n1(r)} ${u}. Area = π × ${n1(r)}² = π × ${n1(r * r)} ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`) }));
  return AREA(cModel(q, "pi", { level, cat:"ca-d", key:"d" + d, pic:cPic(q), e:EXq(0, r10(r * r)), unit:U2(u), q:"Find the area of this circle.", slips:aSl(r, 1, u, d), why:() => `The radius is ${n1(d)} ÷ 2 = ${n1(r)} ${u}. Area = π × ${n1(r)}² = π × ${n1(r * r)}.` }));
}
/* ---------- parts of a circle ---------- */
const PTS = { semi:{ f:.5, nm:"half", nm2:"half of it", t:"semicircle", fr:"½" }, quad:{ f:.25, nm:"a quarter", nm2:"a quarter of it", t:"quarter circle", fr:"¼" }, three:{ f:.75, nm:"three quarters", nm2:"three quarters of it", t:"three-quarter circle", fr:"¾" } };
function aPart(level, k0){
  const k = k0 || pick(["semi", "quad"]), u = cU();
  if(k === "sec"){
    const th = pick([30, 40, 45, 60, 72, 120, 135, 144, 150, 210, 240, 300]), r = pick([rnd(3, 12), rnd(5, 19) / 2]), f = th / 360, b = r10(r * r * f); if(DR.vs(b, 6) !== DR.vs(b, 3)) return null;
    const q = { k:"sq", r, u, f, th, nm:`${th}° out of the 360°`, nm2:`${th} of its 360 degrees` };
    return AREA(cModel(q, "area", { level, cat:"ca-part", key:"sec" + th, pic:cPic(q), e:EXq(0, b), unit:U2(u), q:`Find the area of this sector. Its angle is ${th}°.`, slips:aSl(r, f, u).concat([{ x:aV(r) * th / 180, msg:"There are 360° in a full turn, not 180°." }, { x:2 * PIN * r * f, msg:"That is the length of the curved edge. Use π × r² for the area." }, { x:aV(r) * (1 - f), msg:"That is the part of the circle that is missing." }]),
      why:() => `The sector is ${th}/360 of the circle. Area = ${th}/360 × π × ${n1(r)}² = ${b === 1 ? "" : n1(b)}π.` }));
  }
  const P = PTS[k], dia = k === "semi" && (level !== "mild" || Math.random() < .5) && level !== "sweet", r = level === "mild" || level === "sweet" ? 2 * rnd(1, 6) : level === "medium" ? pick([rnd(3, 14), rnd(5, 21) / 2]) : pick([rnd(5, 25) / 2, 2 * rnd(3, 12)]), q = Object.assign({ k:"sq", r, u, f:P.f, nm:P.nm, nm2:P.nm2 }, dia ? { d:2 * r } : {}), e = EXq(0, r10(r * r * P.f));
  if(level === "sweet" || level === "mild"){
    return MULTI(cModel(q, "pi", { cat:"ca-part", key:k + (dia ? "d" : ""), pic:cPic(q), ans:[aV(r), aV(r, P.f)], dp:1, e:[{ a:0, b:r * r }, e], labs:["Whole circle =", `${cap(P.t)} =`], units:[U2(u), U2(u)], q:`Imagine the whole circle. Find its area, then the area of this <b>${P.t}</b>. Give each answer to 1 decimal place.`, slips:[aSl(r, 1, u, dia), aSl(r, P.f, u, dia)],
      why:() => NBQ(`${dia ? `The radius is ${n1(2 * r)} ÷ 2 = ${n1(r)} ${u}. ` : ""}Whole circle: π × ${n1(r)}² ≈ ${DR.fx(aV(r), 1)} ${U2(u)}. ${cap(P.nm2)}: ${P.fr} × π × ${n1(r)}² ≈ ${DR.fx(aV(r, P.f), 1)} ${U2(u)}.`) }));
  }
  return AREA(cModel(q, "area", { level, cat:"ca-part", key:k + (dia ? "d" : ""), pic:cPic(q), e, unit:U2(u), q:`Find the area of this ${P.t}.`, slips:aSl(r, P.f, u, dia), why:() => `${dia ? `The radius is ${n1(2 * r)} ÷ 2 = ${n1(r)} ${u}. ` : ""}It is ${P.nm} of a circle: ${P.fr} × π × ${n1(r)}² = ${exT(e)}.` }));
}
/* ---------- which working? ---------- */
function aWhich(level, k0){
  const u = cU(), k = k0 || (level === "sweet" ? "r" : level === "mild" ? pick(["d", "d", "ca"]) : pick(["semi", "ring", "d"]));
  if(k === "r"){ const r = rnd(3, 9), q = { k:"sq", r, u }; return MC(cModel(q, "pi", { cat:"ca-which", key:"which:r", pic:cPic(q), two:true, calc:true, q:"Which working gives the <b>area</b> of this circle?", opts:[`π × ${r} × ${r}`, `π × ${r} × 2`, `π × ${2 * r} × ${2 * r}`, `${r} × ${r}`], whys:[null, `That is the distance around it. ${r}² means ${r} × ${r}.`, "That uses the diameter. The area uses the radius.", "That is the square on the radius. The circle is π of them."], why:() => `Area = π × r², and ${r}² = ${r} × ${r}.` })); }
  if(k === "d"){ const r = level === "mild" ? rnd(3, 9) : rnd(7, 25) / 2, d = r10(2 * r), q = { k:"sq", r, d, u }; return MC(cModel(q, "half", { cat:"ca-which", key:"which:d", pic:cPic(q), two:true, calc:true, q:"Which working gives the <b>area</b> of this circle?", opts:[`π × ${n1(r)}²`, `π × ${n1(d)}²`, `π × ${n1(d)}`, `2 × π × ${n1(r)}²`], whys:[null, `${n1(d)} ${u} is the diameter. Halve it first.`, "That is the circumference: the distance around the circle.", "There is no 2 in the area. π × r² is the whole circle already."], why:() => `The radius is ${n1(d)} ÷ 2 = ${n1(r)} ${u}, so the area is π × ${n1(r)}².` })); }
  if(k === "ca"){ const r = rnd(4, 12), jobs = shuffle([["the grass seed to cover a round lawn", true, "Seed covers the lawn: that is its area."], ["the fence around a round pond", false], ["the paint for the top of a round table", true, "Paint covers the top: that is its area."], ["the ribbon around the edge of a cake", false]]), a = jobs.find(j => j[1]), no = jobs.filter(j => !j[1]), other = ["how far a wheel rolls in one turn", "the length of a running track around a circle"]; return MC({ cat:"ca-which", key:"which:ca", two:true, q:`Which job needs the <b>area</b> of a circle, π × r²?`, opts:[a[0], no[0][0], no[1][0], pick(other)], whys:[null, "That is a distance around: a circumference.", "That is a distance around: a circumference.", "That is a distance around: a circumference."], why:() => `${a[2]} The other three are distances around a circle.` }); }
  if(k === "semi"){ const r = rnd(3, 12), d = 2 * r, q = { k:"sq", r, d, u, f:.5, nm:"half", nm2:"half of it" }; return MC(cModel(q, "whole", { cat:"ca-which", key:"which:semi", pic:cPic(q), two:true, calc:true, q:"Which working gives the area of this semicircle?", opts:[`½ × π × ${r}²`, `½ × π × ${d}²`, `π × ${r}²`, `½ × π × ${d}`], whys:[null, `${d} ${u} is the diameter. The radius is ${r} ${u}.`, "That is the whole circle.", "That is the length of the curved edge."], why:() => `The radius is ${d} ÷ 2 = ${r} ${u}, and a semicircle is half of a circle: ½ × π × ${r}².` })); }
  const r = rnd(2, 7), R = r + rnd(2, 5), q = { k:"cp", c:"ring", R, r, u, words:CPW.ring(u) }; return MC(cModel(q, "solid", { cat:"ca-which", key:"which:ring", pic:cPic(q, { H:280 }), two:true, calc:true, q:"Which working gives the shaded area?", opts:[`π × ${R}² − π × ${r}²`, `π × ${R - r}²`, `π × ${R}² + π × ${r}²`, `2 × π × ${R} − 2 × π × ${r}`], whys:[null, `Square each radius first. ${R}² − ${r}² isn’t the same as ${R - r}².`, "The hole isn’t shaded: take it away.", "That uses the distances around the circles. Use π × r² for an area."], why:() => `The big circle, take away the hole: π × ${R}² − π × ${r}².` }));
}
/* ---------- spot the mistake ---------- */
function aMis(level, k0){
  const N = pick(NAMESP), u = cU(), k = k0 || pick(level === "sweet" ? ["two", "two", "ok"] : level === "mild" ? ["dia", "circ", "ok"] : level === "medium" ? ["dia", "sqpi", "semi", "ok"] : ["semid", "sqpi", "ring", "sec"]);
  const mk = (q, S, right, wr, why, o) => MC(cModel(q, "solid", Object.assign({ cat:"ca-mis", key:"m:" + k, pic:cPic(q), two:true, q:`${S} What went wrong?`, opts:[right].concat(wr.map(w => w[0])), whys:[null].concat(wr.map(w => w[1])), why }, o || {})));
  const OK = ["Nothing: that is right", "Look again at what is squared, and at which length is given."];
  if(k === "two" || k === "ok" && level === "sweet"){ const r = rnd(3, 9), q = { k:"sq", r, u }, ok = k === "ok", v = DR.fx(PIN * (ok ? r * r : 2 * r), 1); return mk(q, `For the area of this circle, ${N} writes π × ${r}² = π × ${ok ? r * r : 2 * r} ≈ ${v} ${U2(u)}.`, ok ? "Nothing: that is right" : `${r}² is ${r} × ${r}, not ${r} × 2`, ok ? [[`${r}² should be ${2 * r}`, `${r}² means ${r} × ${r} = ${r * r}.`], ["The radius should be halved first", `${r} ${u} is the radius already.`], ["There should be a 2 in front of the π", "That would be a circumference. The area is π × r²."]] : [OK, ["The radius should be halved first", `${r} ${u} is the radius already.`], ["The π should not be there", "The circle is π of the squares on its radius."]], () => `Area = π × ${r} × ${r} = π × ${r * r} ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`); }
  if(k === "dia" || k === "circ" || k === "ok"){ const r = level === "mild" ? rnd(3, 10) : rnd(7, 25) / 2, d = r10(2 * r), q = { k:"sq", r, d, u }, ok = k === "ok", c = k === "circ", w = ok ? `π × ${n1(r)}² ≈ ${DR.fx(aV(r), 1)}` : c ? `π × ${n1(d)} ≈ ${DR.fx(PIN * d, 1)}` : `π × ${n1(d)}² ≈ ${DR.fx(PIN * d * d, 1)}`;
    const halve = [`The ${n1(d)} should be halved first`, `The radius is ${n1(d)} ÷ 2 = ${n1(r)} ${u}.`]; return mk(q, `For the area of this circle, ${N} writes ${w} ${U2(u)}.`, ok ? "Nothing: that is right" : c ? "That is the circumference, not the area" : halve[0], ok ? [[`It should be π × ${n1(d)}²`, `${n1(d)} ${u} is the diameter. The radius is ${n1(r)} ${u}.`], ["There should be a 2 in front of the π", "That would be a circumference. The area is π × r²."], [`${n1(r)}² should be ${n1(d)}`, `${n1(r)}² means ${n1(r)} × ${n1(r)}.`]] : c ? [OK, ["The diameter should be doubled", "The area uses the radius, which is half of the diameter."], ["The π should be squared", "Only the radius is squared."]] : [OK, ["There should be a 2 in front of the π", "That would be a circumference. The area is π × r²."], ["The π should be squared", "Only the radius is squared."]], () => `The radius is ${n1(r)} ${u}, so the area is π × ${n1(r)}² ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`); }
  if(k === "sqpi"){ const r = rnd(3, 9), q = { k:"sq", r, u }; return mk(q, `For the area of this circle, ${N} works out π × ${r}, then squares it: ${DR.fx((PIN * r) ** 2, 1)} ${U2(u)}.`, "Only the radius is squared, not the π", [OK, [`${r}² should be ${2 * r}`, `${r}² means ${r} × ${r}.`], ["The radius should be halved first", `${r} ${u} is the radius already.`]], () => `Square the radius first: ${r}² = ${r * r}. Then π × ${r * r} ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`); }
  if(k === "semi" || k === "semid"){ const r = rnd(3, 12), d = 2 * r, q = { k:"sq", r, d, u, f:.5, nm:"half", nm2:"half of it" }, D = k === "semid"; return mk(q, `For the area of this semicircle, ${N} writes ${D ? `½ × π × ${d}² ≈ ${DR.fx(PIN * d * d / 2, 1)}` : `π × ${r}² ≈ ${DR.fx(aV(r), 1)}`} ${U2(u)}.`, D ? `${d} ${u} is the diameter: use ${r}` : "That is the whole circle: halve it", D ? [OK, ["The ½ should not be there", "A semicircle is half of a circle, so the ½ is right."], [`The straight edge should be added`, "That is for the distance around it, not for the area."]] : [OK, [`It should use ${d}, not ${r}`, `${d} ${u} is the diameter. The radius is ${r} ${u}.`], ["The straight edge should be added", "That is for the distance around it, not for the area."]], () => `½ × π × ${r}² ≈ ${DR.fx(aV(r, .5), 1)} ${U2(u)}.`); }
  if(k === "sec"){ const th = pick([60, 90, 120, 45]), r = rnd(4, 12), q = { k:"sq", r, u, f:th / 360, th, nm:`${th}° out of the 360°`, nm2:`${th} of its 360 degrees` }; return mk(q, `The angle of this sector is ${th}°. For its area, ${N} writes ${th}/180 × π × ${r}² ≈ ${DR.fx(aV(r) * th / 180, 1)} ${U2(u)}.`, "There are 360° in a full turn, not 180°", [OK, [`It should use 2 × π × ${r}`, "That is for the length of the curved edge."], [`${r} should be halved first`, `${r} ${u} is the radius already.`]], () => `${th}/360 × π × ${r}² ≈ ${DR.fx(aV(r, th / 360), 1)} ${U2(u)}.`); }
  const r = rnd(2, 6), R = r + rnd(2, 5), q = { k:"cp", c:"ring", R, r, u, words:CPW.ring(u) }; return mk(q, `For the area of this ring, ${N} writes π × (${R} − ${r})² = π × ${(R - r) ** 2} ≈ ${DR.fx(PIN * (R - r) ** 2, 1)} ${U2(u)}.`, "Each radius should be squared before taking away", [OK, ["The radii should be added", "The hole isn’t part of the ring, so its area is taken away."], ["The answer should be halved", "The two radii go from the centre: nothing is counted twice."]], () => `π × ${R}² − π × ${r}² = π × ${R * R} − π × ${r * r} = ${R * R - r * r}π ≈ ${DR.fx(PIN * (R * R - r * r), 1)} ${U2(u)}.`, { pic:cPic(q, { H:280 }) });
}
/* ---------- in context ---------- */
const CTR = { sweet:[["The top of a round table has a radius of # cm.", "table top", [40, 50, 60]], ["A round pond has a radius of # m.", "pond", [2, 3, 4, 5]], ["A sprinkler waters the grass up to # m away, all the way around.", "grass that is watered", [4, 5, 6, 8]], ["A round rug has a radius of # m.", "rug", [2, 3]], ["The light from a lighthouse reaches # km in every direction.", "sea that is lit up", [10, 15, 20]]],
  mild:[["A round pizza has a diameter of # cm.", "pizza", [24, 28, 30, 36]], ["A trampoline has a diameter of # m.", "trampoline", [3, 4, 5]], ["The face of a clock has a diameter of # cm.", "clock face", [22, 26, 30, 34]], ["A round lawn is # m across.", "lawn", [8, 9, 12, 15]], ["A manhole cover has a diameter of # cm.", "cover", [58, 60, 64]]] };
function aCtx(level, k0){
  const early = level === "sweet" || level === "mild";
  if(early){ const dia = level === "mild", [t, nm, vs0] = pick(CTR[level]), v = pick(vs0), r = dia ? v / 2 : v, u = /# cm/.test(t) ? "cm" : /# km/.test(t) ? "km" : "m", q = Object.assign({ k:"sq", r, u }, dia ? { d:v } : {});
    return ONE(cModel(q, "pi", { cat:"ca-ctx", key:"ctx:" + nm, same:false, e:{ a:0, b:r * r }, unit:U2(u), pre:"Area =", ans:aV(r), dp:1, q:`${t.replace("#", v)} What is the area of the ${nm}? Give your answer to 1 decimal place.`, slips:aSl(r, 1, u, dia ? v : null), why:() => NBQ(`${dia ? `The radius is ${v} ÷ 2 = ${n1(r)} ${u}. ` : ""}Area = π × ${n1(r)}² ≈ ${DR.fx(aV(r), 1)} ${U2(u)}.`) })); }
  const k = k0 || pick(level === "medium" ? ["turf", "tins", "goat"] : ["goat", "goat", "path"]);
  if(k === "turf"){ const d = pick([6, 7, 8, 9, 11]), r = d / 2, c = pick([9, 12, 14]), A = aV(r), q = { k:"sq", r, d, u:"m" }; return ONE(cModel(q, "pi", { cat:"ca-ctx", key:"ctx:turf", same:false, unit:"", money:true, pre:"Cost =", ans:A * c, dp:2, pk:r * r * c, q:`A round lawn has a diameter of ${d} m. Turf costs $${c} for each square metre. How much does the turf cost, to the nearest cent?`, nudges:[{ x:rd(A, 1) * c, msg:"Very close: that rounds the area before the last step. Keep all of the digits until the end." }, { x:rd(A, 2) * c, msg:"Very close: that rounds the area before the last step. Keep all of the digits until the end." }], slips:[{ x:4 * A * c, msg:"That uses the diameter. Halve it first." }, { x:A, msg:"That is the area. Now multiply by the price of each square metre." }, { x:PIN * d * c, msg:"Turf covers the lawn, so it needs the area: π × r²." }], why:() => NBQ(`Radius ${n1(r)} m, area π × ${n1(r)}² ≈ ${DR.fx(A, 2)} m². Cost = π × ${n1(r)}² × ${c} ≈ $${DR.fx(A * c, 2)}.`) })); }
  if(k === "tins"){ const r = pick([5, 6, 7, 8, 9]), per = pick([12, 16, 20]), A = aV(r), n = Math.ceil(A / per), q = { k:"sq", r, u:"m" }; if(A / per - Math.floor(A / per) < .12 || Math.round(A / per) === n) return null; return ONE(cModel(q, "pi", { cat:"ca-ctx", key:"ctx:tins", same:false, unit:"tins", pre:"Tins =", int:true, ans:n, dp:null, hint:"Type a whole number.", q:`The floor of a round bandstand has a radius of ${r} m. One tin of paint covers ${per} m². How many tins are needed to paint the floor once?`, slips:[{ x:n - 1, msg:`${n - 1} tins don’t quite cover it, so one more is needed.` }, { x:Math.ceil(4 * A / per), msg:`${r} m is the radius already. Don’t double it.` }, { x:Math.ceil(2 * PIN * r / per), msg:"Paint covers the floor, so it needs the area: π × r²." }], why:() => NBQ(`Area = π × ${r}² ≈ ${DR.fx(A, 1)} m². ${DR.fx(A, 1)} ÷ ${per} ≈ ${DR.fx(A / per, 2)}, so ${n} tins are needed.`) })); }
  if(k === "goat"){ const r = pick([4, 5, 6, 7, 8, 9]), c = level === "spicy" ? pick(["three", "semi"]) : pick(["semi", "quad"]), P = PTS[c], q = { k:"sq", r, u:"m", f:P.f, nm:P.nm, nm2:P.nm2 }, A = aV(r, P.f); return ONE(cModel(q, "area", { cat:"ca-ctx", key:"ctx:goat" + c, same:false, e:{ a:0, b:r * r * P.f }, unit:"m²", pre:"Area =", ans:A, dp:1, q:`A goat is on a rope ${r} m long. The rope is tied ${c === "semi" ? "to a ring in the middle of a long, straight wall" : c === "quad" ? "in the corner of a paddock, where two straight fences meet at a right angle" : `to the outside corner of a shed. Each wall of the shed is longer than ${r} m`}. What area of grass can the goat reach? Give your answer to 1 decimal place.`, slips:aSl(r, P.f, "m"), why:() => NBQ(`The goat can reach ${P.nm} of a circle with a radius of ${r} m: ${P.fr} × π × ${r}² ≈ ${DR.fx(A, 1)} m².`) })); }
  const r = pick([4, 5, 6, 8]), w = pick([1, 1.5, 2]), R = r10(r + w), q = { k:"cp", c:"ring", R, r, u:"m", words:CPW.path("m") }, b = r10(R * R - r * r); return ONE(cModel(q, "solid", { cat:"ca-ctx", key:"ctx:path", same:false, e:{ a:0, b }, unit:"m²", pre:"Area =", ans:PIN * b, dp:1, q:`A round pond has a radius of ${r} m. A path ${n1(w)} m wide goes all the way around it. What is the area of the path? Give your answer to 1 decimal place.`, slips:[{ x:PIN * w * w, msg:"The path is a ring. Take the pond away from the big circle." }, { x:PIN * R * R, msg:"That is the pond and the path together. Take away the pond." }, { x:PIN * ((r + 2 * w) ** 2 - r * r), msg:`The radius goes out one side only: ${r} + ${n1(w)}.` }, { x:PIN * (R * R + r * r), msg:"Take away the pond. Don’t add it." }], why:() => NBQ(`The big circle has a radius of ${r} + ${n1(w)} = ${n1(R)} m. π × ${n1(R)}² − π × ${r}² = ${n1(b)}π ≈ ${DR.fx(PIN * b, 1)} m².`) }));
}
/* ---------- compare two circles ---------- */
function aComp(level, k0){
  const k = k0 || pick(level === "sweet" || level === "mild" ? ["pizza", "times"] : level === "medium" ? ["times", "pizza"] : ["times", "back"]);
  if(k === "pizza"){
    const [D, d, n] = pick([[30, 20, 2], [32, 22, 2], [40, 20, 3], [36, 24, 2], [26, 18, 2], [24, 18, 2], [28, 20, 2], [40, 20, 4], [30, 15, 4]]), B = D * D / 4, S0 = n * d * d / 4, eq = B === S0, big = B > S0, q = { k:"tw", rs:[D / 2, d / 2], n:[1, n], u:"cm", giv:"d", nms:["One large", cap(wordN(n)) + " small"], say:`One has a diameter of ${D} cm. The others have a diameter of ${d} cm.`, end:eq ? `${n1(B)}π and ${n1(S0)}π are equal, so there is the same amount of pizza.` : `${n1(B)}π and ${n1(S0)}π: ${big ? "the large pizza is" : `the ${wordN(n)} small ones are`} more.` };
    const O = [`the large one`, `the ${wordN(n)} small ones`, "they are the same"], r = eq ? 2 : big ? 0 : 1;
    return MC(cModel(q, "a1", { cat:"ca-comp", key:"pizza", pic:cPic(q, { H:230 }), row:true, keep:true, right:r, opts:O, q:`One large pizza has a diameter of ${D} cm. A small pizza has a diameter of ${d} cm. Which is more pizza: one large one, or ${wordN(n)} small ones?`, whys:O.map((x, i) => i === r ? null : "Compare the areas, not the diameters: find π × r² for each."), why:() => `Large: π × ${n1(D / 2)}² = ${n1(B)}π cm². ${cap(wordN(n))} small: ${n} × π × ${n1(d / 2)}² = ${n1(S0)}π cm².` }));
  }
  const m = k === "back" ? pick([2, 3]) : level === "spicy" ? pick([3, 4, 1.5]) : level === "medium" ? pick([2, 3]) : 2, r = pick([2, 3, 4, 5]), q = { k:"tw", rs:[r, r * m], n:[1, 1], u:"cm", nms:["Before", "After"], m:Number.isInteger(m) ? m : null, endT:"How many times?", end:`${n1(r * r * m * m)} ÷ ${r * r} = ${n1(m * m)}: the area is ${n1(m * m)} times as big.` };
  if(k === "back"){ const a = pick([10, 12, 15, 20]); return ONE({ cat:"ca-comp", key:"times:back", int:true, dp:null, unit:"cm²", pre:"Area =", hint:"Type a whole number.", ans:a * m * m, q:`A circle has an area of ${a} cm². Another circle has a radius ${m === 2 ? "twice" : "three times"} as long. What is its area?`, slips:[{ x:a * m, msg:"The radius is multiplied twice in r × r, so the area grows more than that." }, { x:a * m * m * m, msg:"The radius is multiplied only twice: r × r." }, { x:a + m, msg:"Multiply. Don’t add." }], why:() => `The area is π × r × r, so it is ${m} × ${m} = ${m * m} times as big: ${a} × ${m * m} = ${a * m * m} cm².` }); }
  const w = m === 2 ? "doubled" : m === 1.5 ? "made 1.5 times as long" : `multiplied by ${m}`, O = [m, m * 2, m * m, m * m * m].map(n1), ds = distinct([n1(m * m), n1(m), n1(m === 2 ? 2 * PIN : m * 2), n1(m === 1.5 ? 4.5 : m * m * m)]); const op = [n1(m * m), n1(m), m === 2 ? "8" : n1(m * 2), m === 2 ? "6" : n1(r10(m * m * m))]; if(new Set(op).size < 4) return null;
  return MC(cModel(q, "a1", { cat:"ca-comp", key:"times:" + m, pic:cPic(q, { H:230 }), row:true, q:`The radius of a circle is ${w}. How many times as big is its <b>area</b>?`, opts:op.map(x => x + " times"), whys:[null, "The radius is used twice in r × r, so the area grows more than that.", "Try it with numbers: find π × r² before and after.", "The radius is used only twice: r × r."], why:() => `Area = π × r × r, and each r is ${n1(m)} times as long: ${n1(m)} × ${n1(m)} = ${n1(m * m)} times.` }));
}
/* ---------- from the area back to the radius ---------- */
function aBack(level, k0){
  const med = level === "medium", k = k0 || (med ? pick(["r", "r", "d"]) : pick(["d", "semi", "r"])), u = cU(), r = med ? rnd(3, 15) : rnd(25, 120) / 10, f = k === "semi" ? .5 : 1, A = rd(aV(r, f), 1), dp = med ? 0 : 1, x = Math.sqrt(A / f / PIN) * (k === "d" ? 2 : 1), q = { k:"bk", A, u, dp, f, want:k === "d" ? "d" : "r", r };
  const rr = A / f / PIN, L = [{ x:rr, msg:"That is radius × radius. Take the square root to find the radius." }, { x:rr / 2, msg:"To undo squaring, take the square root. Don’t halve it." }, { x:A / 2 / PIN, msg:"That undoes a circumference. Divide the area by π, then take the square root." }, { x:Math.sqrt(A / f), msg:"Divide by π before you take the square root." }];
  if(k === "d") L.push({ x:x / 2, msg:"That is the radius. The diameter is twice as long." }); if(k === "semi") L.push({ x:Math.sqrt(A / PIN), msg:"Double the area first, to get the whole circle." }); if(k === "r") L.push({ x:2 * x, msg:"That is the diameter." });
  const W = k === "d" ? "diameter" : "radius";
  return ONE(cModel(q, k === "semi" ? "whole" : "pi", { cat:"ca-back", key:"back:" + k, pic:cPic(q), unit:u, pre:`${cap(W)} =`, ans:x, dp, hint:med ? "Type a whole number." : null, q:`The area of this ${k === "semi" ? "semicircle" : "circle"} is ${n1(A)} ${U2(u)}. Find its <b>${W}</b>, to ${med ? `the nearest ${u === "cm" ? "centimetre" : "metre"}` : "1 decimal place"}.`, slips:L,
    why:() => NBQ(`${k === "semi" ? `Whole circle: ${n1(A)} × 2 = ${n1(A * 2)} ${U2(u)}. ` : ""}r² = ${n1(A / f)} ÷ π ≈ ${DR.fx(rr, 2)}, so r = √${DR.fx(rr, 2)} ≈ ${DR.fx(Math.sqrt(rr), dp)} ${u}${k === "d" ? `, and the diameter is about ${DR.fx(x, dp)} ${u}` : ""}.`) }));
}
/* ---------- shapes made with circles ---------- */
const CPW = {
  ring:u => ({ solid:"A big circle with a smaller circle cut out of the middle.", t1:"The big circle", p1:"The big circle, as if there were no hole:", t2:"The hole", p2:"The hole:" }),
  path:u => ({ solid:"The pond and the path together make a big circle.", t1:"The pond and the path", p1:"The big circle:", t2:"The pond", p2:"The pond:" }),
  sqc:u => ({ solid:"A square with a circle cut out of it.", t1:"The square", p1:"The square, as if nothing were cut out:", t2:"The circle", p2:"The circle:" }),
  corner:u => ({ solid:"A square with a quarter circle cut out of one corner.", t1:"The square", p1:"The square, as if nothing were cut out:", t2:"The quarter circle", p2:"A quarter of a circle:" }),
  win:u => ({ solid:"A rectangle with a semicircle on top.", t1:"The rectangle", p1:"The rectangle:", t2:"The semicircle", p2:"The straight edge is the diameter, so halve it for the radius. Half of a circle:" }) };
function aShade(level, k0){
  const k = k0 || pick(["ring", "sqc", "win", "corner"]), u = cU(), sp = level === "spicy"; let q, e, L, why;
  if(k === "ring"){ const r = sp ? rnd(3, 13) / 2 : rnd(2, 8), R = r10(r + (sp ? rnd(2, 8) / 2 : rnd(1, 5))), dim = sp ? "d" : "r"; q = { k:"cp", c:"ring", R, r, u, dim }; e = EXq(0, r10(R * R - r * r)); L = [{ x:PIN * (R - r) ** 2, msg:"Square each radius first, then take away." }, { x:PIN * (R * R + r * r), msg:"The hole isn’t shaded: take it away." }, { x:PIN * R * R, msg:"That is the big circle. Take away the hole." }, { x:4 * exV(e), msg:"Those are diameters. Halve each one first." }]; why = () => `${sp ? `The radii are ${n1(R)} and ${n1(r)} ${u}. ` : ""}π × ${n1(R)}² − π × ${n1(r)}² = ${n1(R * R)}π − ${n1(r * r)}π = ${exT(e)}.`; }
  else if(k === "sqc"){ const s = sp ? pick([rnd(5, 15) * 2, rnd(7, 25)]) : 2 * rnd(3, 10), r = s / 2; q = { k:"cp", c:"sqc", s, r, u }; e = EXq(s * s, r10(-r * r)); L = [{ x:PIN * r * r, msg:"That is the circle. The shaded part is what is left of the square." }, { x:s * s, msg:"That is the whole square. Take away the circle." }, { x:s * s + PIN * r * r, msg:"The circle is cut out: take it away." }, { x:Math.abs(s * s - PIN * s * s), msg:`${s} ${u} is the diameter of the circle. Its radius is ${n1(r)} ${u}.` }, { x:s * s - PIN * s, msg:"That takes away the circumference. The area of the circle is π × r²." }]; why = () => `The circle touches all four sides, so its diameter is ${s} ${u} and its radius is ${n1(r)} ${u}. ${s} × ${s} − π × ${n1(r)}² = ${exT(e)}.`; }
  else if(k === "corner"){ const s = rnd(6, 16), r = rnd(Math.ceil(s * .48), s - 2); q = { k:"cp", c:"corner", s, r, u }; e = EXq(s * s, r10(-r * r / 4)); L = [{ x:s * s, msg:"That is the whole square. Take away the quarter circle." }, { x:Math.abs(s * s - PIN * r * r), msg:"Only a quarter of a circle is cut out." }, { x:PIN * r * r / 4, msg:"That is the quarter circle. The shaded part is what is left." }, { x:s * s + PIN * r * r / 4, msg:"The quarter circle is cut out: take it away." }]; why = () => `${s} × ${s} − ¼ × π × ${r}² = ${exT(e)}.`; }
  else { const r = sp ? rnd(3, 13) / 2 : rnd(1, 6), w = r10(2 * r), h = rnd(3, 12); q = { k:"cp", c:"win", w, h, r, u }; e = EXq(r10(w * h), r10(r * r / 2)); L = [{ x:w * h + PIN * r * r, msg:"Only half of a circle sits on top." }, { x:w * h + PIN * w * w / 2, msg:`${n1(w)} ${u} is the diameter. The radius is ${n1(r)} ${u}.` }, { x:w * h, msg:"That is the rectangle. Add the semicircle." }, { x:PIN * r * r / 2, msg:"That is the semicircle. Add the rectangle." }, { x:w * h + PIN * r, msg:"The area of a semicircle is ½ × π × r²." }]; why = () => `The radius is ${n1(w)} ÷ 2 = ${n1(r)} ${u}. ${n1(w)} × ${h} + ½ × π × ${n1(r)}² = ${exT(e)}.`; }
  if(h2(q)) return null; q.words = CPW[k](u);
  return AREA(cModel(q, "p2", { level, cat:"ca-shade", key:"shade:" + k, pic:cPic(q, { H:290, W:420 }), e, unit:U2(u), q:k === "win" ? "Find the area of this shape. The top is a semicircle." : k === "sqc" ? "The circle just touches the sides of the square. Find the shaded area." : k === "corner" ? "A quarter circle is cut out of a square. Find the shaded area." : "Find the shaded area.", slips:L, why }));
}
/* a shape too thin to read */
const h2 = q => q.c === "ring" && q.r / q.R > .82 || q.c === "win" && (q.h / q.w > 2.4 || q.h / q.w < .35);
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet, whole numbers and a box for every step; Mild, the radius from
   the diameter, decimals, both directions; Medium, every step together,
   working backwards, two units at once; Spicy, sectors, exact answers and
   units of area. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof aRad === "function") PLANS_Q.ca = {
  sweet:[L_(aSlice, "long"), L_(aSquare, "val"), aRad, L_(aSquare, "how"), aRad, aWhich, aDia, aMis, ANY(L_(aSlice, "short"), L_(aComp, "pizza")), aCtx],
  mild:[aDia, ANY(L_(aSlice, "long"), L_(aSquare, "how")), aRad, L_(aPart, "semi"), aWhich, aCtx, L_(aPart, "quad"), aMis, L_(aComp, "pizza"), aDia],
  medium:[aDia, L_(aPart, "semi"), aMis, L_(aShade, "ring"), aBack, aCtx, L_(aComp, "times"), L_(aPart, "three"), aWhich, ANY(L_(aShade, "sqc"), L_(aShade, "win"))],
  spicy:[L_(aPart, "sec"), aBack, L_(aShade, "win"), aCtx, L_(aPart, "sec"), aComp, L_(aShade, "corner"), aMis, aBack, L_(aShade, "ring")]
};
if(typeof cDown === "function") PLANS_Q.cv = {
  sweet:[cOne, cDown, cLine, cUp, cPick, cRule, cDown, cComp, cCtx, cUp],
  mild:[cDown, cUp, cLine, cMis, cRule, cMix, cPick, cUp, cComp, cCtx],
  medium:[cDown, cUp, L_(cMix, "A"), cComp, cLine, cMis, cCtx, cDown, cUp, cCtx],
  spicy:[L_(cArea, "one"), cUp, L_(cArea, "down"), cCtx, L_(cArea, "up"), cMis, cDown, L_(cArea, "field"), cComp, L_(cCtx, "tiles")]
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
/* the same numbers never twice on a paper either: one question must not work out another */
const geoOf = it => it.mq ? JSON.stringify([it.mq.A, it.mq.B, it.mq.top, it.mq.R, it.mq.r, it.mq.s, it.mq.f]) : null;
function buildPaper(level){
  const seen = new Set(), keys = new Set(), geos = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 60 : 40); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && (it.key && keys.has(it.key) || geos.has(geoOf(it))))) return it; } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); const g = geoOf(it); if(g) geos.add(g); items.push(it); };
  const mk = (scope, f) => () => f(level);
  const makers = PLANS_Q[CFG.scope][level].slice();
  makers.forEach((f, i) => {
    let it = tryMake(mk(CFG.scope, f), true) || tryMake(mk(CFG.scope, f), false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(mk(CFG.scope, makers[(i + j) % makers.length]), false);
    take(it);
  });
  const out = spread(items);
  /* Medium: the model on request. Spicy: only after checking. Work on the board is there at every level */
  out.forEach(it => { if(!it.mq || it.work || it.noGate) return; if(level === "medium" && !it.after) it.gate = true; if(level === "spicy") it.after = true; });
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: its steps, and what the student sees of them.
   A step the student WORKS ON (put it on the line) stays live until the
   question is settled, and where the marker was put is kept with the
   question.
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
function dropSteps(){
  const st = E.ST, live = MQ.keepLive, only = MQ.only;
  /* the slices play by themselves (auto), so they are part of the model; what follows the answer in a lesson isn't */
  const keep = st.filter((s, i) => i === 0 || (only ? only.includes(s.id) : (!s.live || s.auto || live.includes(s.id))));
  keep.forEach(s => { if(s.live && !live.includes(s.id)) s.live = false; });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
  stSeen = E.ST;
}
/* what the student has done on the board belongs to the question: kept on it, and put back when it comes back */
const WS = ["live"];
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
  paintModel();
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
  Object.assign(S.set, { ans:"dec", dp:1 }, it.set || {});
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  S.live = null; if(it.ws) Object.assign(S, it.ws);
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
  E.layoutBoard(); delete E.G.mbox; E.preDraw();
  try{ E.renderOverlay(); } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); }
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
  $("mNext").innerHTML = locked ? MQ.steps[0].t === "place" ? "Click the line first" : "Check first" : "Show me &#9656;";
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
  { const w = $("boardWrap"), on = boardLive(it.eng, "boardWrap"); w.classList.toggle("pointer", on); if(on){ w.tabIndex = 0; w.setAttribute("aria-label", "The number line: use the arrow keys to move along it"); } else { w.removeAttribute("tabindex"); w.removeAttribute("aria-label"); } }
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
/* a step has arrived */
function landed(){}
function leave(){}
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
   slip that matches a known mistake (the diameter for the radius, 100 for
   1000, multiplying for dividing) says so. An amount on the number line
   is right at one mark only; units, when every one is chosen.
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
  if(s.t === "place"){
    const U = ENG.uc, q = it.mq, i = it.ws && it.ws.live ? it.ws.live.at : null; if(i == null) return { invalid:PARSE_MSG.place };
    if(i === s.want) return { ok:true };
    const v = U.round9(i * q.sub), b = U.round9(v * q.K); return { ok:false, fix:`${i === 0 ? "You clicked 0." : `You clicked ${U.fmt(v)} ${q.A}, which is ${U.fmt(b)} ${q.B}.`} ${s.why()}` };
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
   THE CARD — one question, one answer: a choice, boxes to type in, a unit
   for each thing, or an amount put on the number line of the board.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = radify(NBQ(msg)); }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(s.t === "place") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Click a mark on the number line, then press Check.</span>`, "hint");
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
  if(s.t === "place") return "";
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
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("boardCard").classList.toggle("preCheck", it.steps[0].first === null);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${it.mcPics ? " isPics" : ""}${s.t === "place" ? " isWork" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${radify(it.q)}</div>`;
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
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step;
  loadModel(it, true);
  /* a marker in the wrong place stays there, beside the right one, to be moved */
  if(it.steps[0].t === "place"){ MS.step = E.IDX.place; MS.pr = 1; return; }
  if(ok){ MS.step = it.after ? startIdx(it) : clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
/* a message can be taller than the hint it replaces: the picture gives up the room, so the page still fits */
const refit = () => { if(window.innerWidth > 980 && document.documentElement.scrollHeight > window.innerHeight + 1) fitPic(); };
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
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
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt." + CFG.mastery + "-quiz.calc";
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
  "ca-slice":"Slices that make a rectangle", "ca-square":"The square on the radius", "ca-r":"Area from the radius", "ca-d":"Area from the diameter", "ca-part":"Semicircles, quarter circles and sectors", "ca-which":"Which working?", "ca-mis":"Spot the mistake", "ca-ctx":"In context", "ca-comp":"Compare two circles", "ca-back":"From the area to the radius", "ca-shade":"Shapes made with circles",
  "uc-one":"How many in one?", "uc-rule":"Multiply or divide?", "uc-line":"Put it on the number line", "uc-down":"To a smaller unit", "uc-up":"To a bigger unit", "uc-pick":"Choose the unit", "uc-comp":"Compare amounts", "uc-mix":"Two units together", "uc-mis":"Spot the mistake", "uc-ctx":"In context", "uc-area":"Units of area"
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
  ca:{ sweet:`What the slices become, squares on the radius, and the area from the radius with a box for each step. Whole numbers. The model beside.`,
    mild:`Halve the diameter first, semicircles and quarter circles, and which pizza is bigger. The model beside.`,
    medium:`Decimals, rings and cut-outs, back from the area to the radius, and costs. The model on request.`,
    spicy:`Sectors, windows and rings, back from the area, and some exact answers in terms of ${PIH}. The steps come only after you check.` },
  cv:{ sweet:`Neighbouring units, like metres and centimetres, with whole numbers and halves. Put amounts on the number line. The model beside.`,
    mild:`Decimals, both ways, tonnes and kilolitres, and two units together, like 3&nbsp;m 25&nbsp;cm. The model beside.`,
    medium:`Any two units, small decimals, four amounts to compare, and problems with a change of unit in them. The model on request.`,
    spicy:`Units of area: square metres, square centimetres and hectares. Very big and very small amounts. The steps come only after you check.` }
};
const SUB = { ca:"Ten questions on the areas of circles and parts of circles.", cv:"Ten questions on changing units of length, mass and capacity, and units of area at Spicy." };
const TOOLN = { ca:"Area of a Circle", cv:"Unit Conversion" };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLN[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for the model; at Spicy it comes after you check. The answer stays hidden until you check. Turn on the <b>calculator</b> in the top bar when you need it.`;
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
window.__MSQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, dropSteps, radify, paintModel, modelTag, loadModel, Calc, rd, startIdx, ePic, workVal, markPi, readPi, exT, exV, keepWork, CAT_NAMES, DR, geoOf,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
