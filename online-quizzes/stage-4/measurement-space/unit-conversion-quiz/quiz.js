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
   ENG.uc — THE MODEL OF THE UNIT CONVERSION QUIZ: the teaching tool's
   double number line. The bigger unit runs along the top, the smaller
   along the bottom, and every value is the same jump from what we know
   (1 km, 1000 m). (The units, the exact arithmetic and the zoom are the
   tool's: FAMILIES, round9, mulK, fmt, dp, maxFor, tickStepFor.)
   ln  one conversion. blank: "bottom" (to a smaller unit) or "top"
   pl  the student puts an amount on the line by clicking a mark
   cm  two amounts in different units, on one line
   mx  two units together, like 3 m 25 cm
   ar  units of area: a square 1 m by 1 m is 100 cm by 100 cm, then the
       same line with m² and cm²
   Very small or very big amounts start from a tenth, a hundredth … of
   what we know (1 m, 1000 mm → 0.01 m, 10 mm), so the jump still fits.
   ===================================================================== */
ENG.uc = (function(HOOK){
  "use strict";
  const { f1, at, lerp, ease, part, txW, tx, ln, pt, box, dim } = DR;
  const HIDE = (k, s) => HOOK.hide(k, s);
  const FAMILIES = {
    length:   { label:"Length",   units:[
      {sym:"km", name:"kilometres",  f:1000000},
      {sym:"m",  name:"metres",      f:1000},
      {sym:"cm", name:"centimetres", f:10},
      {sym:"mm", name:"millimetres", f:1}
    ]},
    mass:     { label:"Mass",     units:[
      {sym:"t",  name:"tonnes",      f:1000000000},
      {sym:"kg", name:"kilograms",   f:1000000},
      {sym:"g",  name:"grams",       f:1000},
      {sym:"mg", name:"milligrams",  f:1}
    ]},
    capacity: { label:"Capacity", units:[
      {sym:"ML", name:"megalitres",  f:1000000000},
      {sym:"kL", name:"kilolitres",  f:1000000},
      {sym:"L",  name:"litres",      f:1000},
      {sym:"mL", name:"millilitres", f:1}
    ]}
  };

  /* ============================================================
     NUMBER FORMATTING
     Values are exact: every ratio is a power of ten and every
     multiplier is a whole number of thousandths, so the products
     land exactly inside a double. round9 kills any display fuzz,
     and groups of three get a narrow no-break space (AU convention).
     ============================================================ */
  const NBSP = " ";
  // Round to ~12 significant figures, not 12 decimal places — the bottom line
  // reaches into the billions (mg, mL) where decimal-place rounding is useless.
  function round9(x){
    if(!isFinite(x) || x === 0) return x;
    const mag = Math.floor(Math.log10(Math.abs(x)));
    const p = Math.min(15, Math.max(0, 12 - mag));
    const f = Math.pow(10, p);
    return Math.round(x * f) / f;
  }
  // 8.2 × 1000000 is 8199999.999999999 in a double. Multipliers never carry
  // more than three decimal places, so scale to a whole number first and the
  // product lands exactly — every ratio is a power of ten, so it always does.
  function mulK(lam, k){ return (Math.round(lam * 1000) * k) / 1000; }
  function fmt(x){
    let v = round9(x);
    let s = Math.abs(v) < 1e15 ? String(v) : v.toFixed(3);
    if(s.indexOf("e") >= 0) s = v.toFixed(6).replace(/0+$/,"").replace(/\.$/,"");
    const parts = s.split(".");
    let ip = parts[0];
    if(ip.replace("-","").length >= 5) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
    return parts.length > 1 ? ip + "." + parts[1] : ip;
  }
  function dp(x){
    const s = String(round9(x));
    const i = s.indexOf(".");
    return i < 0 ? 0 : s.length - i - 1;
  }

  function maxFor(lam){ return Math.max(1.35, lam * 1.28); }
  function tickStepFor(max){
    const n = Math.floor(max);
    if(n <= 14) return 1;
    return Math.ceil(n / 12);
  }

  const C = { ink:"#0f172a", soft:"#94a3b8", anc:"#2563eb", jump:"#ea580c", link:"#15803d", unit:"#7c3aed", unk:"#db2777", mark:"#db2777" };
  const S = { q:null, R:null, set:{}, step:0, pr:1, tw:null, live:null }, G = { W:480, H:360, u:16, last:"" };
  let ST = [], IDX = {};
  const UN = {}; Object.values(FAMILIES).forEach(f => f.units.forEach(u => { UN[u.sym] = u; }));
  const nm = s => (UN[s] ? UN[s].name : { "m²":"square metres", "cm²":"square centimetres", "mm²":"square millimetres", ha:"hectares", "km²":"square kilometres" }[s] || s);
  const p10 = x => Math.pow(10, Math.floor(Math.log10(x) + 1e-9));
  function derive(q){
    const K = q.K, R = { K, u:"" };
    if(q.k === "cm"){ R.v = [q.a, round9(q.b / K)]; R.p = 1; R.max = maxFor(Math.max(R.v[0], R.v[1])); return R; }
    R.top = q.top; R.bot = round9(mulBig(q.top, K));
    R.p = q.top >= .25 && q.top <= 12 ? 1 : p10(q.top);
    R.j = round9(q.top / R.p); R.pK = round9(mulBig(R.p, K)); R.max = q.k === "pl" ? q.n : maxFor(R.j) * R.p;
    return R;
  }
  /* exact: a decimal times a power of ten */
  function mulBig(x, k){ return round9(x * k); }
  function buildSteps(){
    const q = S.q, R = S.R, A = q.A, B = q.B, K = q.K, L = [{ id:"none", t:"", tip:"" }], add = (id, t, tip, dur, live) => L.push({ id, t, tip, w:"", dur:dur || 1000, live:!!live });
    const kT = HIDE("v:K", fmt(K)), up = q.blank === "top", an = q.top == null ? "" : up ? fmt(q.top) : fmt(R.bot), giv = q.top == null ? "" : up ? fmt(R.bot) : fmt(q.top), gu = up ? B : A, au = up ? A : B, op = up ? "÷" : "×";
    if(q.k === "ar"){
      add("solid", `1 ${A}`, `This square is 1 ${q.a1} long and 1 ${q.a1} wide, so its area is 1 ${A}.`, 500);
      add("edge", `Measure it in ${nm(q.b1)}`, `1 ${q.a1} is ${fmt(q.K1)} ${q.b1}, so each side is ${fmt(q.K1)} ${q.b1}.`);
      add("fill", "Fill it with small squares", `${fmt(q.K1)} rows, with ${fmt(q.K1)} small squares in each: ${fmt(q.K1)} × ${fmt(q.K1)} = ${kT} ${B}.${q.K1 > 10 ? ` (Each box drawn here is ${fmt(q.K1 / 10)} ${q.b1} by ${fmt(q.K1 / 10)} ${q.b1}.)` : ""}`, 1500);
    }
    if(q.k === "cm"){
      const f = R.v[0] > R.v[1];
      add("solid", "Start from what we know", `1 ${A} is ${kT} ${B}. Everything on the line is this pair, scaled by the same number.`, 500);
      add("one", "Put the first amount on", `${fmt(q.a)} ${A} is ${fmt(q.a)} jumps of 1 ${A}.`);
      add("ans", "Now the second", `${fmt(q.b)} ${B} ÷ ${kT} = ${HIDE("v:b", fmt(R.v[1]))} ${A}. ${HIDE("v:say", Math.abs(R.v[0] - R.v[1]) < 1e-9 ? "They land on the same place: they are equal." : `So ${f ? `${fmt(q.a)} ${A}` : `${fmt(q.b)} ${B}`} is more.`)}`);
    } else if(q.k === "mx"){
      const w = Math.floor(q.top + 1e-9), ex = round9(q.top - w), exB = round9(ex * K);
      add("solid", "Start from what we know", `1 ${A} is ${kT} ${B}.`, 500);
      add("one", `The ${nm(A)}`, `${w} ${A} is ${w} × ${kT} = ${HIDE("v:w", fmt(w * K))} ${B}.`);
      add("two", `Then ${fmt(exB)} ${B} more`, `${fmt(exB)} ${B} is ${HIDE("v:ex", fmt(ex))} of a ${nm(A).replace(/s$/, "")}. It is only a small part of the next jump.`);
      add("ans", "Read the line", `${w} ${A} ${fmt(exB)} ${B} = ${HIDE("v:ans", q.want === "A" ? `${fmt(q.top)} ${A}` : `${fmt(R.bot)} ${B}`)}`, 700);
    } else if(q.k === "pl"){
      add("solid", "Two scales, one line", `1 ${A} and ${fmt(K)} ${B} are the same place.`, 400);
      add("place", "Your turn", HIDE("v:pl", `${giv} ${gu} goes at ${an} ${au}.`), 400, true);
      add("ans", "Check it with a jump", `From 1 ${A} to ${fmt(q.top)} ${A} is × ${fmt(q.top)}. The same jump along the bottom: ${fmt(K)} × ${fmt(q.top)} = ${fmt(R.bot)} ${B}.`);
    } else {
      add(q.k === "ar" ? "line" : "solid", "Start from what we know", `1 ${A} is ${kT} ${B}. Every value on the line is this pair, scaled by the same number.`, q.k === "ar" ? 900 : 500);
      if(R.p !== 1) add("scale", R.p < 1 ? "Zoom in" : "Zoom out", `${R.p < 1 ? "Take a smaller piece of both" : "Take more of both"}: ${fmt(R.p)} ${A} is ${HIDE("v:pK", fmt(R.pK))} ${B}.`, 1500);
      add("put", `Put ${giv} ${gu} on the line`, up ? `It goes on the bottom line. How many ${nm(A)} is that?` : `It goes on the top line. How many ${nm(B)} is that?`, 1100);
      if(!up){
        add("jump", "The jump", `From ${fmt(R.p)} to ${fmt(q.top)} is × ${fmt(R.j)}. Make the same jump along the bottom line.`);
        add("ans", "The same jump", `${HIDE("v:pK", fmt(R.pK))} × ${fmt(R.j)} = ${HIDE("v:ans", an)} ${au}`);
        add("link", "Straight down", `Or go straight from one line to the other: every ${A} is ${kT} ${B}, so × ${kT}. ${giv} × ${kT} = ${HIDE("v:ans", an)}.`);
      } else {
        add("link", "Straight up", `Going down the page is × ${kT}. Going up undoes it: ÷ ${kT}. ${cap(nm(A))} are bigger, so there are fewer of them.`);
        add("ans", "Divide", `${giv} ÷ ${kT} = ${HIDE("v:ans", an)} ${au}`);
        add("jump", "Check with a jump", `From ${HIDE("v:pK", fmt(R.pK))} to ${giv} is × ${HIDE("v:j", fmt(R.j))}, and the same jump along the top line is ${HIDE("v:j", `${fmt(R.p)} × ${fmt(R.j)} = ${an}`)}.`);
      }
    }
    ST = L; IDX = {}; L.forEach((s, i) => { IDX[s.id] = i; });
  }
  const tipOf = s => NBQ(HIDE("tip:" + s.id, s.tip));
  /* ---------- the line ---------- */
  function geom(max){ const u = G.u, l = u * (Math.max(txW(S.q.A, 1.15, true), txW(S.q.B, 1.15, true)) + 1.6), r = G.W - u * 1.1, y = G.H * (S.q.k === "ar" ? .5 : .5); return { l, r, y, X:v => l + v / max * (r - l), max }; }
  /* a value on the top line and the one under it. o: c, box ("top" or "bot": still to find), op, fs, t, b (their words) */
  function pair(M, v, o){
    const u = G.u, x = M.X(v), fs = (o.fs || 1.2) * u; let h = ln([x, M.y - u * .95], [x, M.y + u * .95], { c:o.c, sw:4.4, op:o.op });
    const put = (t, y, ask) => { if(t == null) return ""; const a = String(t), w = Math.max(u * 2.5, txW(a, fs) + u * .9), xx = clamp(x, w / 2 + 2, G.W - w / 2 - 2); return (ask ? pt(`M${at(xx - w / 2 + 6, y - fs * .98)}h${f1(w - 12)}q6 0 6 6v${f1(fs * 1.34 - 12)}q0 6 -6 6h${f1(-(w - 12))}q-6 0 -6 -6v${f1(-(fs * 1.34 - 12))}q0 -6 6 -6Z`, { f:"#fdf2f8", c:C.unk, sw:1.8, dash:"5 4", op:o.op }) : "") + tx(xx, y, a, { fs, c:o.tc || o.c, op:o.op, b:800 }); };
    return h + put(o.t, M.y - u * 1.55, o.box === "top") + put(o.b, M.y + u * 2.35, o.box === "bot");
  }
  function base(M, o){
    const u = G.u, q = S.q; let h = "";
    /* hop marks: one for every jump of what we know, and finer ones where the amount lands between two of them */
    const st = o.step; for(let v = st; v <= M.max + 1e-9; v = round9(v + st)){ const x = M.X(v); if(x > M.r + .5) break; h += ln([x, M.y - u * .5], [x, M.y + u * .5], { c:"#94a3b8", sw:1.8, op:o.hop == null ? 1 : o.hop }); }
    if(o.fine) for(let i = 1; i * o.fine <= M.max + 1e-9; i++){ const v = i * o.fine; if(o.from != null && (v < o.from - 1e-9 || v > o.from + st + 1e-9)) continue; const fh = u * (o.big ? .5 : .28); h += ln([M.X(v), M.y - fh], [M.X(v), M.y + fh], { c:o.big ? "#64748b" : "#94a3b8", sw:o.big ? 2 : 1.4, op:o.fop == null ? 1 : o.fop }); }
    h += ln([M.l, M.y - u], [M.l, M.y + u], { sw:4 }) + ln([M.l, M.y], [M.r, M.y], { sw:4 });
    h += tx(u * .5, M.y - u * 1.45, q.A, { fs:u * 1.15, ui:true, a:"start", c:C.unit }) + tx(u * .5, M.y + u * 2.25, q.B, { fs:u * 1.15, ui:true, a:"start", c:C.unit });
    h += tx(M.l, M.y - u * 1.55, "0", { fs:u * 1.1, op:o.zero == null ? 1 : o.zero }) + tx(M.l, M.y + u * 2.35, "0", { fs:u * 1.1, op:o.zero == null ? 1 : o.zero });
    return h;
  }
  /* a jump along one of the lines: dir 1 above the top values, −1 under the bottom ones */
  function hop(M, v1, v2, dir, words, e){
    if(e <= .01) return ""; const u = G.u, x1 = M.X(v1), x2 = M.X(v2), y = dir > 0 ? M.y - u * 3 : M.y + u * 3.1, hh = Math.min(u * 3, Math.max(u * 1.4, Math.abs(x2 - x1) * .2)), xe = lerp(x1, x2, e), xm = (x1 + xe) / 2, cy = y - dir * hh * 1.5;
    const vx = xe - xm, vy = y - cy, m = Math.hypot(vx, vy) || 1, a = Math.atan2(vy, vx), L = u * .7;
    let h = pt(`M${at(x1, y)}Q${at(xm, cy)} ${at(xe, y)}`, { c:C.jump, sw:2.8 }) + pt(`M${at(xe, y)}L${at(xe - L * Math.cos(a - .42), y - L * Math.sin(a - .42))}L${at(xe - L * Math.cos(a + .42), y - L * Math.sin(a + .42))}Z`, { f:C.jump });
    return h + tx((x1 + x2) / 2, y - dir * hh * .75 + (dir > 0 ? -u * .5 : u * 1.15), words, { fs:u * 1.05, ui:true, c:"#c2410c", op:part(e, .5, 1) });
  }
  /* straight from one line to the other */
  function link(M, v, words, down, e){
    if(e <= .01) return ""; const u = G.u, x = M.X(v), y1 = M.y + (down ? -1 : 1) * u * 1.02, y2 = -(y1 - M.y) + M.y, b = u * 2.1, o = u * .75, sg = x + b + txW(words, 1.05, true) * u > G.W - 4 ? -1 : 1, d = down ? 1 : -1;
    return `<g opacity="${e.toFixed(2)}">` + pt(`M${at(x + sg * o, y1)}C${at(x + sg * b, y1 + d * u * .5)} ${at(x + sg * b, y2 - d * u * .5)} ${at(x + sg * o, y2)}`, { c:C.link, sw:2.6 }) + pt(`M${at(x + sg * o * .7, y2 + d * u * .1)}l${f1(sg * u * .75)} ${f1(-d * u * .62)}l${f1(-sg * u * .82)} ${f1(-d * u * .1)}Z`, { f:C.link }) + tx(x + sg * (b * .95), M.y + (down ? -u * .6 : u * 1.3), words, { fs:u * 1.05, ui:true, c:"#166534", a:sg > 0 ? "start" : "end" }) + "</g>";
  }
  const eqT = (h, e) => tx(G.W / 2, G.H - G.u * .8, h, { fs:G.u * 1.2, op:e });
  const fineOf = (v, st) => { const fr = round9(v / st - Math.floor(v / st + 1e-9)); if(fr < 1e-9) return null; for(const c of [2, 4, 5, 10, 20]) if(Math.abs(fr * c - Math.round(fr * c)) < 1e-6) return st / c; return st / 10; };
  function conv(V){
    const q = S.q, R = S.R, u = G.u, A = q.A, B = q.B, up = q.blank === "top", ar = q.k === "ar", so = ar ? V("line") : 1, z = R.p === 1 ? 1 : ease(V("scale")), put = V("put"), jump = V("jump"), an = V("ans"), li = V("link"); let h = "";
    if(ar && so < 1) h += `<g opacity="${(1 - so).toFixed(2)}">${bigSquare(V)}</g>`; if(so <= .01) return h;
    /* from what we know (1 on the top line) to the size that shows this amount */
    const m0 = 1.35, m1 = R.max, e1 = R.p === 1 ? put : z, max = m0 * Math.pow(m1 / m0, ease(clamp(e1, 0, 1))), M = geom(max), st = R.p * tickStepFor(max / R.p), stp = R.p === 1 ? tickStepFor(max) : z > .5 ? R.p : 1;
    const fine = put > 0 ? fineOf(q.top, stp) : null, px = (M.r - M.l) / max, K = HIDE("v:K", fmt(q.K)), pK = HIDE("v:pK", fmt(R.pK));
    let g = base(M, { step:max / stp > 30 ? stp * Math.ceil(max / stp / 14) : stp, fine:fine && fine * px >= 9 ? fine : null, from:Math.floor(q.top / stp + 1e-9) * stp, fop:put });
    if(R.p === 1) g += pair(M, 1, { c:C.anc, t:"1", b:K, op:1 });
    else { if(z < 1) g += pair(M, 1, { c:C.anc, t:"1", b:K, op:R.p < 1 ? clamp(1 - z * 1.6, 0, 1) : clamp(1 - z * 2.2, 0, 1) }); g += pair(M, R.p, { c:C.anc, t:fmt(R.p), b:pK, op:part(z, .45, 1) }); }
    if(put > 0){ const aT = HIDE("v:ans", up ? fmt(q.top) : fmt(R.bot)), known = aT !== "?" && (an > .5); g += pair(M, q.top, { c:C.ink, t:up ? known ? aT : "?" : fmt(q.top), b:up ? fmt(R.bot) : known ? aT : "?", box:known ? null : up ? "top" : "bot", op:part(put, .4, 1) }); }
    if(!up){ g += hop(M, R.p, q.top, 1, `× ${fmt(R.j)}`, jump) + hop(M, R.p, q.top, -1, `× ${fmt(R.j)}`, part(jump, .5, 1)) + link(M, q.top, `× ${K}`, true, li); }
    else { const j = HIDE("v:j", fmt(R.j)); g += link(M, q.top, `÷ ${K}`, false, li * (1 - .85 * jump)) + hop(M, R.p, q.top, -1, `× ${j}`, part(jump, 0, .6)) + hop(M, R.p, q.top, 1, `× ${j}`, part(jump, .4, 1)); }
    const a1 = HIDE("v:ans", up ? fmt(q.top) : fmt(R.bot));
    if(an > 0) g += eqT(up ? `${fmt(R.bot)} ÷ ${K} = ${a1} ${A}` : li > .5 ? `${fmt(q.top)} × ${K} = ${a1} ${B}` : `${pK} × ${fmt(R.j)} = ${a1} ${B}`, an);
    return h + (so < 1 ? `<g opacity="${so.toFixed(2)}">${g}</g>` : g);
  }
  function compare(V){
    const q = S.q, R = S.R, one = V("one"), an = V("ans"), max = 1.35 * Math.pow(R.max / 1.35, ease(one)), M = geom(max), same = Math.abs(R.v[0] - R.v[1]) < 1e-9, stp = tickStepFor(max), fine = fineOf(R.v[0], stp) || fineOf(R.v[1], stp);
    let g = base(M, { step:stp, fine:one > .9 && fine && fine * (M.r - M.l) / max >= 9 ? fine : null, fop:one }) + pair(M, 1, { c:C.anc, t:Math.abs(R.v[0] - 1) < .3 || Math.abs(R.v[1] - 1) < .3 && an > 0 ? null : "1", b:HIDE("v:K", fmt(q.K)), op:1 });
    if(one > 0) g += pair(M, R.v[0], { c:C.ink, t:fmt(q.a), op:part(one, .4, 1) });
    if(an > 0) g += pair(M, R.v[1], { c:C.unk, b:fmt(q.b), op:an });
    if(an > 0) g += eqT(`${fmt(q.b)} ÷ ${fmt(q.K)} = ${HIDE("v:b", fmt(R.v[1]))} ${q.A}`, an);
    return g;
  }
  function mixed(V){
    const q = S.q, R = S.R, K = q.K, w = Math.floor(q.top + 1e-9), ex = round9(q.top - w), one = V("one"), two = V("two"), an = V("ans"), max = 1.35 * Math.pow(maxFor(w + 1) / 1.35, ease(one)), M = geom(max), u = G.u;
    let g = base(M, { step:tickStepFor(max), fine:two > 0 && .1 * (M.r - M.l) / max >= 7 ? .1 : null, from:w, fop:two }) + pair(M, 1, { c:C.anc, t:"1", b:w === 1 && one > .5 ? null : HIDE("v:K", fmt(K)), op:1 });
    if(one > 0) g += pair(M, w, { c:C.ink, t:w === 1 ? null : fmt(w), b:HIDE("v:w", fmt(w * K)), op:part(one, .4, 1) * (1 - part(an, 0, .5)) }) + (an > 0 ? ln([M.X(w), M.y - u * .6], [M.X(w), M.y + u * .6], { c:"#94a3b8", sw:2.4 }) : "");
    if(two > 0){ const x1 = M.X(w), x2 = M.X(w + ex * two); g += ln([x1, M.y], [x2, M.y], { c:C.jump, sw:6 }) + ln([M.X(q.top), M.y - u], [M.X(q.top), M.y + u], { c:C.unk, sw:4, op:part(two, .7, 1) }); g += tx((x1 + M.X(q.top)) / 2, M.y + u * 3.8, `+ ${fmt(round9(ex * K))} ${q.B}`, { fs:u, ui:true, c:"#c2410c", op:part(two, .3, 1) }); }
    if(an > 0) g += pair(M, q.top, { c:C.unk, tc:C.ink, t:HIDE("v:ans", fmt(q.top)), b:HIDE("v:ans", fmt(R.bot)), op:part(an, .4, 1) });
    if(an > 0) g += eqT(`${w} ${q.A} ${fmt(round9(ex * K))} ${q.B} = ${HIDE("v:ans", q.want === "A" ? `${fmt(q.top)} ${q.A}` : `${fmt(R.bot)} ${q.B}`)}`, an);
    return g;
  }
  /* ---------- put it on the line ---------- */
  const liveAt = () => S.live && S.live.at != null ? S.live.at : null;
  function placing(V){
    const q = S.q, R = S.R, u = G.u, M = geom(q.n), an = V("ans"), up = q.blank === "top", i = liveAt(), v = i == null ? null : round9(i * q.sub), done = HIDE("v:pl", "ok") !== "?";
    let g = base(M, { step:1, fine:q.sub < 1 ? q.sub : null, big:true });
    /* the whole numbers of the unit we are changing to are on the line; the other line only has what we know */
    for(let k = 1; k < q.n + (G.W > 420 ? 1 : 0); k++){ if(k * (M.r - M.l) / q.n > M.r - M.l + 1) break; g += pair(M, k, { c:k === 1 ? C.anc : "#64748b", t:q.lab === "one" && k > 1 ? null : String(k), b:k === 1 ? fmt(q.K) : null, fs:1.1, op:1 }); }
    if(v != null && !(done && Math.abs(v - q.top) < 1e-9)){ const x = M.X(v); g += flag(x, M, done ? "#dc2626" : C.mark, done ? "" : up ? `${fmt(R.bot)} ${q.B}` : `${fmt(q.top)} ${q.A}`, up); }
    if(done && an <= 0 || an > 0) g += flag(M.X(q.top), M, C.link, up ? `${fmt(R.bot)} ${q.B}` : `${fmt(q.top)} ${q.A}`, up);
    if(an > 0) g += hop(M, 1, q.top, 1, `× ${fmt(q.top)}`, up ? an : an) + eqT(`${fmt(q.K)} × ${fmt(q.top)} = ${fmt(R.bot)} ${q.B}`, an);
    return g;
  }
  function flag(x, M, c, words, under){ const u = G.u, d = under ? 1 : -1, y = M.y + d * u * 3.6, w = txW(words, 1.1) * u + u * .9, xx = clamp(x, w / 2 + 3, G.W - w / 2 - 3); return ln([x, M.y], [x, y - d * u * .2], { c, sw:3 }) + `<circle cx="${f1(x)}" cy="${f1(M.y)}" r="${f1(u * .5)}" fill="${c}" stroke="#fff" stroke-width="2.4"/>` + (words ? pt(`M${at(xx - w / 2, y + d * u * .85 - u * .85)}h${f1(w)}v${f1(u * 1.7)}h${f1(-w)}Z`, { f:"#fff", c, sw:2 }) + tx(xx, y + d * u * .85 + u * .36, words, { fs:u * 1.1, c, b:800, halo:false }) : ""); }
  const boardX = e => { const r = document.getElementById("board").getBoundingClientRect(); return (e.clientX - r.left) * G.W / r.width; };
  function setAt(i){ const q = S.q, n = Math.round(q.n / q.sub); S.live = { at:clamp(i, 0, n) }; HOOK.redraw(); }
  const near = e => { const M = geom(S.q.n); return Math.round((boardX(e) - M.l) / (M.r - M.l) * S.q.n / S.q.sub); };
  let dragging = false;
  HOOK.on("uc", "boardWrap", "pointerdown", e => { if(e.target.closest("button")) return; e.preventDefault(); dragging = true; setAt(near(e)); });
  HOOK.on("uc", "boardWrap", "pointermove", e => { if(dragging && e.buttons) setAt(near(e)); else dragging = false; });
  HOOK.on("uc", "boardWrap", "pointerup", () => { dragging = false; });
  HOOK.on("uc", "boardWrap", "keydown", e => { const D = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key]; if(!D) return; e.preventDefault(); setAt((liveAt() == null ? 0 : liveAt()) + D); });
  /* ---------- a square metre in square centimetres ---------- */
  function bigSquare(V){
    const q = S.q, u = G.u, ed = V("edge"), fi = V("fill"), s = Math.min(G.H - u * 6.4, G.W - u * 11), x = (G.W - s) / 2, y = u * 2.1, n = 10; let h = box(x, y, s, s, { f:"#eff6ff", c:C.anc, sw:3 });
    if(fi > 0){ const k = Math.floor(fi * n + 1e-6); h += box(x, y + s - s * fi, s, s * fi, { f:"#bfdbfe", op:.75 }); for(let i = 1; i < n; i++){ h += ln([x + s * i / n, y + s - s * fi], [x + s * i / n, y + s], { c:"#60a5fa", sw:1.1 }); if(i <= k) h += ln([x, y + s - s * i / n], [x + s, y + s - s * i / n], { c:"#60a5fa", sw:1.1 }); } }
    const a = `1 ${q.a1}`, b = `${fmt(q.K1)} ${q.b1}`;
    h += tx(x + s / 2, y - u * .7, a, { fs:u * 1.2, c:"#1d4ed8", b:800 }) + tx(x - u * .7, y + s / 2 + u * .4, a, { fs:u * 1.2, a:"end", c:"#1d4ed8", b:800 });
    h += tx(x + s / 2, y + s + u * 1.5, b, { fs:u * 1.2, c:"#c2410c", op:ed, b:800 }) + tx(x + s + u * .7, y + s / 2 + u * .4, b, { fs:u * 1.2, a:"start", c:"#c2410c", op:ed, b:800 });
    if(fi > 0) h += eqT(`${fmt(q.K1)} × ${fmt(q.K1)} = ${HIDE("v:K", fmt(q.K))} ${q.B}`, fi);
    return h;
  }
  const DRAW = { ln:conv, ar:conv, cm:compare, mx:mixed, pl:placing };
  const scene = () => { try{ return DRAW[S.q.k](stepAmt(API)); } catch(e){ if(window.__MSQ_DEBUG__) console.error(e); return ""; } };
  const API = { S, G, get ST(){ return ST; }, get IDX(){ return IDX; }, derive, buildSteps, tipOf, scene, layoutBoard:() => boardSize(G, 25), preDraw(){}, renderOverlay(){}, renderBoard:() => putBoard(API, scene()), handTick:() => false, reset(){ G.last = ""; }, FAMILIES, UN, nm, fmt, dp, round9, setAt, liveAt };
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
   UNIT CONVERSION — the questions. Length, mass and capacity all the way
   up; units of area at Spicy only (Jeff, 23 Dec 2026).
   uc-one  how many of one unit in another · uc-rule  × or ÷, and by how
   much · uc-line  put it on the number line · uc-down, uc-up  to a
   smaller unit, to a bigger one · uc-pick  choose the unit · uc-comp
   compare amounts · uc-mix  two units together · uc-mis  spot the mistake
   · uc-ctx  in context · uc-area  units of area
   ===================================================================== */
const UL = ENG.uc, uF = x => UL.fmt(x), rn = x => UL.round9(x);
const FAMN = { length:"length", mass:"mass", capacity:"capacity" };
/* pairs of units, bigger first, for each level. Sweet: next to each other, the ones used most */
const PAIRS = {
  sweet:[["km", "m"], ["m", "cm"], ["cm", "mm"], ["kg", "g"], ["L", "mL"], ["m", "cm"], ["kg", "g"], ["L", "mL"]],
  mild:[["km", "m"], ["m", "cm"], ["cm", "mm"], ["kg", "g"], ["L", "mL"], ["t", "kg"], ["kL", "L"], ["m", "mm"]],
  medium:[["km", "m"], ["m", "cm"], ["m", "mm"], ["km", "cm"], ["t", "kg"], ["g", "mg"], ["kg", "g"], ["kL", "L"], ["L", "mL"], ["ML", "kL"]],
  spicy:[["km", "cm"], ["km", "mm"], ["m", "mm"], ["t", "g"], ["kg", "mg"], ["kL", "mL"], ["ML", "L"], ["g", "mg"], ["ML", "kL"], ["kL", "L"]] };
const famOf = s => Object.keys(UL.FAMILIES).find(f => UL.FAMILIES[f].units.some(u => u.sym === s));
const KOF = (a, b) => rn(UL.UN[a].f / UL.UN[b].f);
const nmU = s => UL.nm(s), one1 = s => nmU(s).replace(/^square /, "square ").replace(/s$/, "");
const nz = x => { const s = String(x), i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
/* how many of the bigger unit: whole numbers, then halves, then decimals */
function topV(level, K){
  if(level === "sweet") return pick([rnd(2, 9), rnd(2, 9), rnd(2, 12), rnd(1, 9) + .5]);
  if(level === "mild") return K === 10 ? rnd(13, 99) / 10 : pick([rnd(12, 95) / 10, rnd(12, 95) / 10, rnd(3, 9) / 10, rnd(5, 38) / 4]);
  if(level === "medium") return K <= 100 ? pick([rnd(105, 995) / 100, rnd(13, 99) / 10, rnd(4, 95) / 100]) : pick([rnd(105, 995) / 100, rnd(1050, 9950) / 1000, rnd(35, 980) / 1000, rnd(4, 95) / 1000, rnd(13, 45)]);
  return K <= 1000 ? pick([rnd(1005, 9950) / 1000, rnd(4, 95) / 1000, rnd(105, 995) / 100]) : pick([rnd(105, 995) / 100, rnd(4, 95) / 1000, rnd(35, 980) / 1000, rnd(12, 96) / 10000]);
}
/* a number that can be read on the drawn line: not too close to what we know */
const lamOK = v => { const p = v >= .25 && v <= 12 ? 1 : Math.pow(10, Math.floor(Math.log10(v) + 1e-9)), j = v / p; return j >= 1.4 || j <= .72; };
const okNum = (v, K) => { const b = rn(v * K); return lamOK(v) && nz(rn(v)) <= 5 && nz(b) <= 2 && b < 1e9 && b >= 1 && !(v === 10 || v === 100); };
const uModel = (q, stop, o) => modelOf("uc", q, null, stop, null, "Double number line", Object.assign({ show:["K", "pK"] }, o || {}));
const lnQ = (A, B, v, blank, x) => Object.assign({ k:"ln", A, B, K:KOF(A, B), top:rn(v), blank }, x || {});
/* the slips of a conversion: v the number given, K, dir "×" or "÷", from, to */
function cSl(v, K, dir, from, to, a2){
  const L = [], R = dir === "×" ? v * K : v / K, big = dir === "×";
  L.push({ x:big ? v / K : v * K, msg:big ? `${cap(nmU(to))} are smaller than ${nmU(from)}, so there are more of them: multiply.` : `${cap(nmU(to))} are bigger than ${nmU(from)}, so there are fewer of them: divide.` });
  const A = big ? from : to, B = big ? to : from;
  [10, 100, 1000, 1e4, 1e5, 1e6].forEach(k => { if(k !== K) L.push({ x:big ? v * k : v / k, msg:a2 && k === a2 ? `That uses ${uF(k)}, but an area is changed in both directions: 1 ${A} = ${uF(k)} × ${uF(k)} ${B}.` : `1 ${A} is ${uF(K)} ${B}, not ${uF(k)}.` }); });
  L.push({ x:v, msg:"The number has to change, because the units are different sizes." });
  return L.filter(z => Math.abs(z.x - R) > 1e-12);
}
/* one conversion. blank: bottom (to the smaller unit) or top */
function conv1(level, blank, P0){
  const [A, B] = P0 || pick(PAIRS[level]), K = KOF(A, B), v = topV(level, K); if(!okNum(v, K)) return null;
  const b = rn(v * K), up = blank === "top", giv = up ? b : v, ans = up ? v : b, gu = up ? B : A, au = up ? A : B; if(level === "sweet" && nz(b)) return null;
  return ONE(uModel(lnQ(A, B, v, blank), "<ans", { cat:up ? "uc-up" : "uc-down", key:(up ? "up" : "dn") + A + B, unit:au, pre:`${uF(giv)} ${gu} =`, ans, dp:null, wide:true, q:`Change ${uF(giv)} ${nmU(gu)} to ${nmU(au)}.`, slips:cSl(giv, K, up ? "÷" : "×", gu, au),
    why:() => up ? `1 ${A} is ${uF(K)} ${B}, so divide by ${uF(K)}: ${uF(giv)} ÷ ${uF(K)} = ${uF(ans)} ${au}.` : `1 ${A} is ${uF(K)} ${B}, so multiply by ${uF(K)}: ${uF(giv)} × ${uF(K)} = ${uF(ans)} ${au}.` }));
}
const cDown = (level, P) => conv1(level, "bottom", P), cUp = (level, P) => conv1(level, "top", P);
/* ---------- how many in one? ---------- */
function cOne(level){
  const [A, B] = pick(level === "sweet" ? [["km", "m"], ["m", "cm"], ["cm", "mm"], ["kg", "g"], ["L", "mL"]] : [["t", "kg"], ["kL", "L"], ["m", "mm"]]), K = KOF(A, B), q = lnQ(A, B, 2, "bottom");
  return ONE(uModel(q, "solid", { cat:"uc-one", key:"one" + A + B, after:true, only:["solid"], unit:B, pre:`1 ${A} =`, int:true, ans:K, dp:null, hint:"Type a whole number.", q:`How many ${nmU(B)} are there in 1 ${one1(A)}?`, slips:[10, 100, 1000].filter(k => k !== K).map(k => ({ x:k, msg:{ 10:"There are 10 millimetres in a centimetre.", 100:"There are 100 centimetres in a metre.", 1000:"“Kilo” means 1000, and “milli” means one thousandth." }[k] })), why:() => `1 ${A} = ${uF(K)} ${B}.` }));
}
/* ---------- multiply or divide? ---------- */
function cRule(level){
  const [A, B] = pick(PAIRS[level === "sweet" ? "sweet" : "mild"]), K = KOF(A, B), up = Math.random() < .5, f = up ? B : A, t = up ? A : B, o2 = K === 1000 ? 100 : K === 100 ? 1000 : 100;
  return MC(uModel(lnQ(A, B, 2, up ? "top" : "bottom"), "solid", { cat:"uc-rule", key:"rule" + (up ? "u" : "d") + A + B, only:["solid"], row:true, q:`How do we change <b>${nmU(f)}</b> to <b>${nmU(t)}</b>?`, opts:up ? [`÷ ${uF(K)}`, `× ${uF(K)}`, `÷ ${uF(o2)}`, `× ${uF(o2)}`] : [`× ${uF(K)}`, `÷ ${uF(K)}`, `× ${uF(o2)}`, `÷ ${uF(o2)}`],
    whys:[null, up ? `${cap(nmU(t))} are bigger, so there are fewer of them. The number gets smaller.` : `${cap(nmU(t))} are smaller, so there are more of them. The number gets bigger.`, `1 ${A} is ${uF(K)} ${B}, not ${uF(o2)}.`, `1 ${A} is ${uF(K)} ${B}. And think about whether the number should get bigger or smaller.`], why:() => `1 ${A} = ${uF(K)} ${B}. ${up ? `${cap(nmU(t))} are bigger, so there are fewer of them: divide` : `${cap(nmU(t))} are smaller, so there are more of them: multiply`} by ${uF(K)}.` }));
}
/* ---------- put it on the line ---------- */
function cLine(level){
  const [A, B] = pick(level === "medium" ? [["km", "m"], ["kg", "g"], ["t", "kg"], ["L", "mL"], ["m", "cm"]] : PAIRS.sweet), K = KOF(A, B), n = level === "medium" ? pick([2, 3]) : pick([4, 5, 6]), sub = level === "sweet" ? .5 : level === "mild" ? .25 : .1, m = Math.round(n / sub);
  if(K === 10 && sub === .25) return null;
  const i = rnd(2, m - 1), top = rn(i * sub); if(top === 1 || level === "sweet" && Math.random() < .5 && Number.isInteger(top) || level !== "sweet" && Number.isInteger(top)) return null;
  const up = level !== "mild" || Math.random() < .6, q = { k:"pl", A, B, K, top, n, sub, blank:up ? "top" : "bottom" }, b = rn(top * K), say = up ? `${uF(b)} ${B}` : `${uF(top)} ${A}`;
  return BOARDQ(uModel(q, "place", { cat:"uc-line", key:"line" + A + B, start:"place", noGate:true, keepLive:["place"], view:"Put it on the line", tips:{ place:(done, s) => done ? s : `Click the mark where ${say} goes. You can move it before you check.` }, q:`Where does <b>${say}</b> go on this number line? Click the mark.`,
    why:() => `${up ? `${uF(b)} ÷ ${uF(K)} = ${uF(top)}, so ${uF(b)} ${B} is at ${uF(top)} ${A}` : `${uF(top)} ${A} is ${uF(b)} ${B}`}.${sub < 1 ? ` Each small space is ${uF(sub)} ${A}, or ${uF(rn(sub * K))} ${B}.` : ""}` }), "place", { want:i });
}
/* ---------- choose the unit ---------- */
const THL = [["The thickness of a phone", 8, "mm"], ["The length of an ant", 5, "mm"], ["The length of a new pencil", 18, "cm"], ["The width of a door", 82, "cm"], ["The length of a ruler", 30, "cm"], ["The height of a door", 2, "m"], ["The length of a swimming pool", 50, "m"], ["The length of a car", 4.5, "m"], ["The road from Sydney to Canberra", 280, "km"], ["A marathon", 42, "km"], ["A 30-minute drive", 25, "km"]];
const THM = [["A paper clip", 1, "g"], ["An apple", 150, "g"], ["A slice of bread", 40, "g"], ["A pencil", 5, "g"], ["A cat", 4, "kg"], ["A bag of potatoes", 5, "kg"], ["A bicycle", 12, "kg"], ["A small car", 1.2, "t"], ["An African elephant", 5, "t"], ["A loaded truck", 20, "t"]];
const THC = [["A teaspoon", 5, "mL"], ["A can of drink", 375, "mL"], ["A cup of tea", 250, "mL"], ["A carton of milk", 2, "L"], ["A bucket", 9, "L"], ["A bath", 150, "L"], ["A car’s fuel tank", 50, "L"], ["A rainwater tank at a house", 5, "kL"], ["A backyard swimming pool", 45, "kL"]];
function cPick(level, k0){
  const k = k0 || pick(["l", "m", "c"]), T = { l:THL, m:THM, c:THC }[k], U = { l:["mm", "cm", "m", "km"], m:["g", "kg", "t"], c:["mL", "L", "kL"] }[k], rows = U.map(u => pick(T.filter(x => x[2] === u))); if(U.length === 3) rows.push(pick(T.filter(x => !rows.includes(x))));
  return SORTQ({ cat:"uc-pick", key:"pick:" + k, noGate:false, same:false, q:`The unit is missing from each ${FAMN[{ l:"length", m:"mass", c:"capacity" }[k]]}. Choose the one that makes sense.`, what:"thing", nudge:"Think about how big one of each unit is.", why:() => rows.map(r => `${r[0]}: ${uF(r[1])} ${r[2]}`).join(". ") + "." }, rows.map(r => [`${r[0]}: <b>${uF(r[1])}</b>&nbsp;…`, "abcd"[U.indexOf(r[2])]]), U.map((u, j) => ["abcd"[j], u]));
}
/* ---------- compare ---------- */
const MOREW = { length:["longer", "longest", "shortest"], mass:["heavier", "heaviest", "lightest"], capacity:["more", "greatest", "least"] };
function cComp(level){
  const early = level === "sweet" || level === "mild";
  if(early){
    const [A, B] = pick(PAIRS[level]), K = KOF(A, B), a = level === "sweet" ? rnd(2, 6) : rnd(13, 58) / 10, eq = Math.random() < .3, f = pick([.35, .6, .8, 1.2, 1.5]), c = eq ? a : rn(Math.round(a * f * (level === "sweet" ? 2 : 10)) / (level === "sweet" ? 2 : 10)), b = rn(c * K); if(!eq && Math.abs(c - a) < .3 || c <= .2 || nz(b) || !okNum(a, K) && a !== 1) return null;
    const fam = famOf(A), w = MOREW[fam][0], q = { k:"cm", A, B, K, a, b }, O = [`${uF(a)} ${A}`, `${uF(b)} ${B}`, "they are the same"], r = eq ? 2 : a > c ? 0 : 1;
    return MC(uModel(q, "one", { cat:"uc-comp", key:"cmp" + A + B, keep:true, right:r, row:true, opts:O, q:`Which is ${w}: <b>${uF(a)} ${A}</b> or <b>${uF(b)} ${B}</b>?`, whys:O.map((x, i) => i === r ? null : i === 1 && r === 0 ? `Don’t compare ${uF(b)} with ${uF(a)}: the units are different. Change one of them first.` : "Change them to the same unit first, then compare."), why:() => `${uF(a)} ${A} = ${uF(rn(a * K))} ${B}${eq ? ", so they are the same" : `, and ${uF(b)} ${B} is ${a > c ? "less" : "more"} than that`}.` }));
  }
  const fam = pick(["length", "mass", "capacity"]), us = { length:["mm", "cm", "m", "km"], mass:["mg", "g", "kg", "t"], capacity:["mL", "L", "kL", "mL"] }[fam], least = Math.random() < .4, B0 = { length:pick([400, 1500, 2500]) * 1000, mass:pick([500, 1500, 2500]), capacity:pick([600, 1500, 2500]) }[fam];
  const ks = shuffle([.45, .75, 1, 1.4, 2]).slice(0, 4), base = fam === "length" ? B0 : fam === "mass" ? B0 * 1000 : B0 * 1000, U0 = fam === "capacity" ? ["mL", "L", "kL", pick(["mL", "L"])] : us, A = U0.map((u, i) => ({ u, n:rn(base * ks[i] / UL.UN[u].f), v:base * ks[i] }));
  if(A.some(z => nz(z.n) > 4 || z.n > 9999999 || z.n < .0004)) return null; const s = A.slice().sort((x, y) => least ? x.v - y.v : y.v - x.v), ref = { length:"m", mass:"kg", capacity:"L" }[fam], inR = z => `${uF(rn(z.v / UL.UN[ref].f))} ${ref}`;
  /* the biggest number must not simply be the answer */
  if(!least && Math.max(...A.map(z => z.n)) === s[0].n || least && Math.min(...A.map(z => z.n)) === s[0].n) return null;
  return MC({ cat:"uc-comp", key:"big:" + fam, two:true, q:`Which ${fam} is the <b>${MOREW[fam][least ? 2 : 1]}</b>?`, opts:s.map(z => `<span class="nw">${uF(z.n)} ${z.u}</span>`), whys:s.map((z, i) => i ? `That is ${inR(z)}. Change them all to the same unit before you compare.` : null), why:() => `In ${nmU(ref)}: ${s.map(z => z.u === ref ? `${uF(z.n)} ${z.u}` : `${uF(z.n)} ${z.u} = ${inR(z)}`).join(", ")}.` });
}
/* ---------- two units together ---------- */
function cMix(level, w0){
  const want = w0 || (level === "mild" ? pick(["B", "B", "A"]) : pick(["A", "A", "B"])), [A, B] = pick([["m", "cm"], ["kg", "g"], ["L", "mL"], ["km", "m"], ["t", "kg"]]), K = KOF(A, B), w = rnd(2, 8), small = level !== "mild" || Math.random() < .3, x = K === 100 ? (small ? rnd(2, 9) : rnd(12, 95)) : small ? pick([rnd(2, 9) * 10, rnd(11, 95), rnd(4, 9) * 5]) : rnd(12, 98) * 10;
  const top = rn(w + x / K), bot = w * K + x, q = { k:"mx", A, B, K, top, want }, wrong = rn(parseFloat(w + "." + x)), it = { cat:"uc-mix", key:"mix" + want + A, q:`Write ${w} ${A} ${x} ${B} in <b>${nmU(want === "A" ? A : B)}</b>.` };
  if(want === "B") return ONE(uModel(q, "one", Object.assign(it, { unit:B, pre:`${w} ${A} ${x} ${B} =`, int:true, hint:"Type a whole number.", ans:bot, dp:null, slips:[{ x:parseInt(String(w) + x, 10), msg:`Change the ${w} ${A} to ${nmU(B)} first, then add the ${x}.` }, { x:w + x, msg:`The ${w} is in ${nmU(A)}. Change it to ${nmU(B)} before you add.` }, { x:w * (K === 100 ? 1000 : 100) + x, msg:`1 ${A} is ${uF(K)} ${B}.` }], why:() => `${w} ${A} = ${uF(w * K)} ${B}, and ${uF(w * K)} + ${x} = ${uF(bot)} ${B}.` })));
  return ONE(uModel(q, "one", Object.assign(it, { unit:A, pre:`${w} ${A} ${x} ${B} =`, ans:top, dp:null, slips:[{ x:wrong, msg:`${x} ${B} is ${x} out of ${uF(K)}, so it is ${uF(rn(x / K))} ${A}.` }, { x:bot, msg:`That is in ${nmU(B)}. Now change it to ${nmU(A)}.` }, { x:rn(w + x / (K / 10)), msg:`${x} ${B} is ${x} out of ${uF(K)}, so it is ${uF(rn(x / K))} ${A}.` }, { x:rn(w + x / (K * 10)), msg:`${x} ${B} is ${x} out of ${uF(K)}, so it is ${uF(rn(x / K))} ${A}.` }, { x:w + x, msg:`The two parts are in different units. Change the ${x} ${B} to ${nmU(A)} first.` }], why:() => `${x} ÷ ${uF(K)} = ${uF(rn(x / K))}, so ${x} ${B} is ${uF(rn(x / K))} ${A}. Altogether, ${uF(top)} ${A}.` })));
}
/* ---------- spot the mistake ---------- */
function cMis(level, k0){
  const N = pick(NAMESP), k = k0 || pick(level === "sweet" ? ["fact", "way", "ok"] : level === "mild" ? ["fact", "way", "zeros", "ok"] : level === "medium" ? ["zeros", "point", "cmp", "way"] : ["sq", "sq", "sqd"]), OK = ["Nothing: that is right", "Check it by going back the other way."];
  const mk = (q, S, right, wr, why, st) => MC(uModel(q, st || "solid", { cat:"uc-mis", key:"m:" + k, two:true, q:`${S} What went wrong?`, opts:[right].concat(wr.map(w => w[0])), whys:[null].concat(wr.map(w => w[1])), why }));
  if(k === "fact" || k === "ok"){ const [A, B] = pick([["kg", "g"], ["L", "mL"], ["km", "m"]].concat(level === "sweet" ? [] : [["t", "kg"]])), K = 1000, v = level === "sweet" ? rnd(2, 9) : rnd(13, 88) / 10, ok = k === "ok", w = rn(v * (ok ? K : 100)); if(!okNum(v, K)) return null;
    return mk(lnQ(A, B, v, "bottom"), `${N} changes ${uF(v)} ${A} to ${nmU(B)} and writes ${uF(w)} ${B}.`, ok ? OK[0] : `1 ${A} is 1000 ${B}, not 100 ${B}`, ok ? [[`1 ${A} is 100 ${B}, not 1000 ${B}`, `1 ${A} is 1000 ${B}.`], ["It should be divided by 1000", `${cap(nmU(B))} are smaller, so there are more of them.`], ["The number should stay the same", "The units are different sizes, so the number changes."]] : [OK, ["It should be divided by 100", `${cap(nmU(B))} are smaller, so there are more of them.`], [`1 ${A} is 10 ${B}, not 100 ${B}`, `1 ${A} is 1000 ${B}.`]], () => `${uF(v)} × 1000 = ${uF(rn(v * K))} ${B}.`); }
  if(k === "way"){ const [A, B] = pick([["m", "cm"], ["cm", "mm"], ["kg", "g"], ["L", "mL"]]), K = KOF(A, B), v = level === "sweet" ? rnd(2, 9) : rnd(13, 88) / 10, b = rn(v * K); if(!okNum(v, K) || nz(b)) return null;
    return mk(lnQ(A, B, v, "top"), `${N} changes ${uF(b)} ${B} to ${nmU(A)} and writes ${uF(rn(b * K))} ${A}.`, `It should be ÷ ${uF(K)}, not × ${uF(K)}`, [OK, [`It should be × ${uF(K * 10)}, not × ${uF(K)}`, `${cap(nmU(A))} are bigger, so there should be fewer of them.`], [`1 ${A} is ${uF(K === 10 ? 100 : K / 10)} ${B}, not ${uF(K)} ${B}`, `1 ${A} is ${uF(K)} ${B}.`]], () => `${cap(nmU(A))} are bigger than ${nmU(B)}, so there are fewer of them: ${uF(b)} ÷ ${uF(K)} = ${uF(v)} ${A}.`); }
  if(k === "zeros"){ const [A, B] = pick([["m", "cm"], ["kg", "g"], ["L", "mL"]]), K = KOF(A, B), z = K === 100 ? "two" : "three", v = rnd(13, 88) / 10; if(!okNum(v, K)) return null;
    return mk(lnQ(A, B, v, "bottom"), `To change ${uF(v)} ${A} to ${nmU(B)}, ${N} writes ${z} zeros on the end: ${uF(v)}${K === 100 ? "00" : "000"} ${B}.`, "Zeros on the end of a decimal don’t change its size", [OK, [`There should be ${K === 100 ? "three" : "two"} zeros, not ${z}`, `However many zeros go on the end, ${uF(v)} stays the same size.`], ["It should be divided", `${cap(nmU(B))} are smaller, so there are more of them: multiply.`]], () => `${uF(v)}${K === 100 ? "00" : "000"} is still ${uF(v)}. ${uF(v)} × ${uF(K)} = ${uF(rn(v * K))} ${B}.`); }
  if(k === "point"){ const [A, B] = pick([["kg", "g"], ["km", "m"], ["L", "mL"]]), K = 1000, w = rnd(2, 8), x = pick([rnd(2, 9) * 10, rnd(11, 95)]), top = rn(w + x / K), wr = rn(parseFloat(w + "." + x));
    return mk({ k:"mx", A, B, K, top, want:"A" }, `${N} writes ${w} ${A} ${x} ${B} as ${uF(wr)} ${A}.`, `${x} ${B} is ${uF(rn(x / K))} ${A}, not ${uF(rn(wr - w))} ${A}`, [OK, [`It should be ${w}${x} ${A}`, `${w}${x} ${A} is far too much: it is only a little more than ${w} ${A}.`], [`${x} ${B} is ${uF(rn(x / 100))} ${A}`, `1 ${A} is 1000 ${B}: divide by 1000.`]], () => `${x} ÷ 1000 = ${uF(rn(x / K))}, so it is ${uF(top)} ${A}.`, "one"); }
  if(k === "cmp"){ const [A, B] = pick([["kg", "g"], ["L", "mL"], ["km", "m"]]), a = rnd(2, 6), b = rnd(65, 98) * 10, fam = famOf(A); return mk({ k:"cm", A, B, K:1000, a, b }, `${N} says that ${b} ${B} is ${MOREW[fam][0]} than ${a} ${A}, because ${b} is bigger than ${a}.`, "The units are different, so the numbers can’t be compared yet", [OK, [`${b} ${B} is ${uF(rn(b / 100))} ${A}`, `1 ${A} is 1000 ${B}: divide by 1000.`], ["The two amounts are the same", `${a} ${A} is ${uF(a * 1000)} ${B}.`]], () => `${a} ${A} = ${uF(a * 1000)} ${B}, which is ${fam === "length" ? "longer" : fam === "mass" ? "heavier" : "more"} than ${b} ${B}.`, "one"); }
  if(k === "sq"){ const [a1, b1, K1] = pick([["m", "cm", 100], ["m", "cm", 100], ["cm", "mm", 10]]), A = a1 + "²", B = b1 + "²", K = K1 * K1, v = pick([rnd(2, 9), rnd(3, 19) / 2]), q = { k:"ar", a1, b1, K1, A, B, K, top:v, blank:"bottom" }; if(!lamOK(v)) return null;
    return mk(q, `${N} changes ${uF(v)} ${A} to ${nmU(B)} and writes ${uF(rn(v * K1))} ${B}.`, `1 ${A} is ${uF(K1)} × ${uF(K1)} ${B}, not ${uF(K1)} ${B}`, [OK, [`It should be ÷ ${uF(K1)}, not × ${uF(K1)}`, `${cap(nmU(B))} are smaller, so there are more of them.`], [`1 ${A} is ${uF(K1 === 10 ? 20 : K1 * 10)} ${B}`, `Each side is ${uF(K1)} ${b1}, so the area is ${uF(K1)} × ${uF(K1)}.`]], () => `A square ${one1(a1)} is ${uF(K1)} ${b1} long and ${uF(K1)} ${b1} wide: ${uF(K)} ${B}. So ${uF(v)} × ${uF(K)} = ${uF(rn(v * K))} ${B}.`); }
  const v = pick([20000, 35000, 60000, 45000]), top = v / 10000, q = { k:"ar", a1:"m", b1:"cm", K1:100, A:"m²", B:"cm²", K:10000, top, blank:"top" };
  return mk(q, `${N} changes ${uF(v)} cm² to square metres and writes ${uF(v / 100)} m².`, "It should be ÷ 10 000, not ÷ 100", [OK, ["It should be × 100, not ÷ 100", "Square metres are bigger, so there are fewer of them."], ["It should be ÷ 1000, not ÷ 100", "1 m² is 100 × 100 = 10 000 cm²."]], () => `1 m² is 100 cm by 100 cm, so it is 10 000 cm². ${uF(v)} ÷ 10 000 = ${uF(top)} m².`);
}
/* ---------- in context ---------- */
function cCtx(level, k0){
  const W = o => { const it = ONE(o.m ? uModel(o.m, o.stop || "<ans", Object.assign({ same:false }, o)) : o); return it; }, base = (key, q, o) => Object.assign({ cat:"uc-ctx", key:"ctx:" + key, q, dp:null }, o);
  const ks = { sweet:["ribbon", "jug", "walk"], mild:["share", "total", "cups", "walk2"], medium:["pieces", "laps", "left", "parcel"], spicy:["drip", "bags", "tiles", "page"] }[level], k = k0 || pick(ks);
  if(k === "ribbon"){ const v = pick([2, 3, 4, 5, 2.5, 3.5]); return W(base(k, `A ribbon is ${uF(v)} m long. How long is it in centimetres?`, { m:lnQ("m", "cm", v, "bottom"), unit:"cm", pre:"Length =", ans:v * 100, slips:cSl(v, 100, "×", "m", "cm"), why:() => `${uF(v)} × 100 = ${uF(v * 100)} cm.` })); }
  if(k === "jug"){ const v = pick([2, 3, 1.5, 2.5]), g = pick([250, 500]), n = v * 1000 / g; return W(base(k, `A jug holds ${uF(v)} L of juice. How many glasses that hold ${g} mL can it fill?`, { m:lnQ("L", "mL", v, "bottom"), stop:v === 1.5 ? "jump" : "jump", unit:"glasses", pre:"Glasses =", int:true, hint:"Type a whole number.", ans:n, slips:[{ x:v * 1000, msg:"That is the juice in millilitres. Now divide it into glasses." }, { x:v * g, msg:"Change the litres to millilitres, then divide by the size of a glass." }, { x:v * 100 / g, msg:"1 L is 1000 mL." }], why:() => `${uF(v)} L = ${uF(v * 1000)} mL, and ${uF(v * 1000)} ÷ ${g} = ${uF(n)} glasses.` })); }
  if(k === "walk"){ const b = pick([2000, 3000, 4500, 2500, 5000, 3500]); return W(base(k, `${pick(NAMESP)} walks ${uF(b)} m to school. How far is that in kilometres?`, { m:lnQ("km", "m", b / 1000, "top"), unit:"km", pre:"Distance =", ans:b / 1000, slips:cSl(b, 1000, "÷", "m", "km"), why:() => `${uF(b)} ÷ 1000 = ${uF(b / 1000)} km.` })); }
  if(k === "share"){ const [v, n] = pick([[2.5, 5], [1.5, 6], [3.6, 4], [2.4, 8], [4.5, 9], [1.8, 6], [3.5, 7]]); return W(base(k, `A ${uF(v)} kg bag of rice is shared equally into ${n} containers. How many <b>grams</b> are in each one?`, { m:lnQ("kg", "g", v, "bottom"), stop:"jump", unit:"g", pre:"Each one =", ans:rn(v * 1000 / n), slips:[{ x:v * 1000, msg:`That is all of the rice. Now share it between ${n} containers.` }, { x:v / n, msg:"That is in kilograms. Change it to grams." }, { x:v * 100 / n, msg:"1 kg is 1000 g." }, { x:v * 1000 * n, msg:"Sharing equally means dividing." }], why:() => `${uF(v)} kg = ${uF(v * 1000)} g, and ${uF(v * 1000)} ÷ ${n} = ${uF(rn(v * 1000 / n))} g.` })); }
  if(k === "total"){ const a = pick([1.5, 2.4, 1.2, 3.5, 2.8]), b = pick([600, 750, 850, 450]), T = a * 1000 + b, N = pick(NAMESP); return W(base(k, `${N} runs ${uF(a)} km, then another ${b} m. How many <b>metres</b> is that altogether?`, { m:lnQ("km", "m", a, "bottom"), stop:"jump", unit:"m", pre:"Total =", ans:rn(T), slips:[{ x:a + b, msg:"The two distances are in different units. Change the kilometres to metres first." }, { x:a * 100 + b, msg:"1 km is 1000 m." }, { x:a * 1000, msg:`That is the first part. Now add the ${b} m.` }, { x:T / 1000, msg:"That is in kilometres. The question asks for metres." }], why:() => `${uF(a)} km = ${uF(a * 1000)} m, and ${uF(a * 1000)} + ${b} = ${uF(rn(T))} m.` })); }
  if(k === "cups"){ const n = pick([6, 10, 14, 18, 22, 30]), T = n * 250; return W(base(k, `A recipe for a school fete needs ${n} cups of milk. One cup is 250 mL. How many <b>litres</b> of milk is that?`, { m:lamOK(T / 1000) ? lnQ("L", "mL", T / 1000, "top") : null, stop:"solid", unit:"L", pre:"Milk =", ans:T / 1000, slips:[{ x:T, msg:"That is in millilitres. Change it to litres." }, { x:T / 100, msg:"1 L is 1000 mL: divide by 1000." }, { x:n / 1000, msg:"Find how many millilitres there are first: multiply by 250." }], why:() => `${n} × 250 = ${uF(T)} mL, and ${uF(T)} ÷ 1000 = ${uF(T / 1000)} L.` })); }
  if(k === "walk2"){ const v = pick([45, 60, 75, 84, 65]), n = pick([20, 30, 40]), T = v * n; return W(base(k, `${pick(NAMESP)}’s step is ${v} cm long. How many <b>metres</b> are ${n} steps?`, { m:lamOK(T / 100) ? lnQ("m", "cm", T / 100, "top") : null, stop:"solid", unit:"m", pre:"Distance =", ans:T / 100, slips:[{ x:T, msg:"That is in centimetres. Change it to metres." }, { x:T / 1000, msg:"1 m is 100 cm: divide by 100." }], why:() => `${n} × ${v} = ${uF(T)} cm, and ${uF(T)} ÷ 100 = ${uF(T / 100)} m.` })); }
  if(k === "pieces"){ const [L, p] = pick([[2.4, 30], [3.6, 45], [1.8, 15], [4.2, 60], [2.7, 45], [3.5, 25]]), n = rn(L * 100 / p); return W(base(k, `A plank of wood is ${uF(L)} m long. It is cut into pieces that are each ${p} cm long. How many pieces are there?`, { m:lnQ("m", "cm", L, "bottom"), stop:"jump", unit:"pieces", pre:"Pieces =", int:true, hint:"Type a whole number.", ans:n, slips:[{ x:rn(L * 1000 / p), msg:"1 m is 100 cm, not 1000 cm." }, { x:L * 100, msg:`That is the plank in centimetres. Now divide it into pieces of ${p} cm.` }, { x:L * p, msg:"Change the metres to centimetres, then divide by the length of a piece." }], why:() => `${uF(L)} m = ${uF(rn(L * 100))} cm, and ${uF(rn(L * 100))} ÷ ${p} = ${uF(n)} pieces.` })); }
  if(k === "laps"){ const n = pick([12.5, 7.5, 6, 15, 8.5, 25]), T = n * 400; return W(base(k, `One lap of a running track is 400 m. ${pick(NAMESP)} runs ${uF(n)} laps. How many <b>kilometres</b> is that?`, { m:lamOK(T / 1000) ? lnQ("km", "m", T / 1000, "top") : null, stop:"solid", unit:"km", pre:"Distance =", ans:rn(T / 1000), slips:[{ x:T, msg:"That is in metres. Change it to kilometres." }, { x:T / 100, msg:"1 km is 1000 m: divide by 1000." }], why:() => `${uF(n)} × 400 = ${uF(T)} m, and ${uF(T)} ÷ 1000 = ${uF(rn(T / 1000))} km.` })); }
  if(k === "left"){ const v = pick([1.25, 1.5, 2, 2.25]), c = pick([180, 200, 250]), n = pick([3, 4]), T = rn(v * 1000 - n * c); return W(base(k, `A bottle holds ${uF(v)} L of water. ${wordN(n)[0].toUpperCase() + wordN(n).slice(1)} glasses of ${c} mL are poured from it. How many <b>millilitres</b> are left?`, { m:lamOK(v) ? lnQ("L", "mL", v, "bottom") : null, stop:"jump", unit:"mL", pre:"Left =", ans:T, slips:[{ x:n * c, msg:"That is what was poured out. Take it away from what was in the bottle." }, { x:rn(v * 1000 - c), msg:`${cap(wordN(n))} glasses were poured, not one.` }, { x:T / 1000, msg:"That is in litres. The question asks for millilitres." }, { x:Math.abs(v * 100 - n * c), msg:"1 L is 1000 mL." }], why:() => `${uF(v)} L = ${uF(v * 1000)} mL. ${n} × ${c} = ${uF(n * c)} mL, and ${uF(v * 1000)} − ${uF(n * c)} = ${uF(T)} mL.` })); }
  if(k === "parcel"){ const b = pick([350, 450, 650, 750]), n = pick([3, 4, 6]), x = pick([120, 150, 180]), T = b * n + x; return W(base(k, `A parcel has ${wordN(n)} books in it. Each book is ${b} g and the box is ${x} g. How many <b>kilograms</b> is the whole parcel?`, { m:lamOK(T / 1000) ? lnQ("kg", "g", T / 1000, "top") : null, stop:"solid", unit:"kg", pre:"Mass =", ans:rn(T / 1000), slips:[{ x:T, msg:"That is in grams. Change it to kilograms." }, { x:T / 100, msg:"1 kg is 1000 g: divide by 1000." }, { x:b * n / 1000, msg:"Don’t forget the box." }, { x:(b + x) / 1000, msg:`There are ${wordN(n)} books.` }], why:() => `${n} × ${b} + ${x} = ${uF(T)} g, and ${uF(T)} ÷ 1000 = ${uF(rn(T / 1000))} kg.` })); }
  if(k === "drip"){ const d = pick([2, 3, 4, 5]), T = d * 1440; return W(base(k, `A tap drips ${d} mL of water every minute. How many <b>litres</b> does it waste in one day?`, { m:lamOK(T / 1000) ? lnQ("L", "mL", T / 1000, "top") : null, unit:"L", pre:"Water =", ans:rn(T / 1000), slips:[{ x:T, msg:"That is in millilitres. Change it to litres." }, { x:d * 24 / 1000, msg:"There are 60 minutes in every hour as well." }, { x:d * 60 / 1000, msg:"That is one hour. There are 24 hours in a day." }, { x:T / 100, msg:"1 L is 1000 mL: divide by 1000." }], why:() => `One day is 24 × 60 = 1440 minutes. 1440 × ${d} = ${uF(T)} mL, and ${uF(T)} ÷ 1000 = ${uF(rn(T / 1000))} L.` })); }
  if(k === "bags"){ const v = pick([4.5, 2.4, 1.8, 3.6, 7.5]), b = pick([25, 20, 15]), n = v * 1000 / b; if(Math.abs(n - Math.round(n)) > 1e-9) return null; return W(base(k, `A truck can carry ${uF(v)} t. How many ${b} kg bags of cement can it carry?`, { m:lnQ("t", "kg", v, "bottom"), unit:"bags", pre:"Bags =", int:true, hint:"Type a whole number.", ans:Math.round(n), slips:[{ x:v * 1000, msg:`That is the load in kilograms. Now divide it into ${b} kg bags.` }, { x:v * 100 / b, msg:"1 t is 1000 kg." }], why:() => `${uF(v)} t = ${uF(v * 1000)} kg, and ${uF(v * 1000)} ÷ ${b} = ${uF(Math.round(n))} bags.` })); }
  if(k === "tiles"){ const [s, A] = pick([[20, 6], [25, 5], [50, 9], [20, 3], [40, 8], [25, 3], [10, 2]]), n = A * 10000 / (s * s); return W(base(k, `Square tiles are ${s} cm long and ${s} cm wide. How many tiles cover a floor with an area of ${A} m²?`, { m:{ k:"ar", a1:"m", b1:"cm", K1:100, A:"m²", B:"cm²", K:10000, top:A, blank:"bottom" }, cat:"uc-area", unit:"tiles", pre:"Tiles =", int:true, hint:"Type a whole number.", ans:n, slips:[{ x:A * 100 / (s * s), msg:"1 m² is 100 × 100 = 10 000 cm², not 100 cm²." }, { x:A * 10000 / s, msg:`Each tile has an area of ${s} × ${s} cm².` }, { x:A * 10000, msg:"That is the floor in square centimetres. Now divide by the area of one tile." }], why:() => `The floor is ${A} × 10 000 = ${uF(A * 10000)} cm². Each tile is ${s} × ${s} = ${uF(s * s)} cm². ${uF(A * 10000)} ÷ ${uF(s * s)} = ${uF(n)} tiles.` })); }
  const [nm0, a, b] = pick([["An A4 page", 297, 210], ["An A5 page", 210, 148], ["A photo", 150, 100]]), T = a * b; return W(base(k, `${nm0} is ${a} mm long and ${b} mm wide. What is its area in square <b>centimetres</b>?`, { m:null, cat:"uc-area", unit:"cm²", pre:"Area =", ans:rn(T / 100), slips:[{ x:T, msg:"That is in square millimetres. Change it to square centimetres." }, { x:T / 10, msg:"1 cm² is 10 × 10 = 100 mm², so divide by 100." }, { x:T / 1000, msg:"1 cm² is 10 × 10 = 100 mm², so divide by 100." }], why:() => `In centimetres it is ${uF(a / 10)} by ${uF(b / 10)}, so its area is ${uF(a / 10)} × ${uF(b / 10)} = ${uF(rn(T / 100))} cm².` }));
}
/* ---------- units of area (Spicy) ---------- */
const APR = { mcm:["m", "cm", 100], cmm:["cm", "mm", 10], mmm:["m", "mm", 1000], kmm:["km", "m", 1000] };
function cArea(level, k0){
  const k = k0 || pick(["down", "up", "one", "ha", "field"]);
  if(k === "one"){ const [a1, b1, K1] = pick([APR.mcm, APR.mcm, APR.cmm, APR.kmm]), A = a1 + "²", B = b1 + "²", K = K1 * K1, q = { k:"ar", a1, b1, K1, A, B, K, top:2, blank:"bottom" }; return ONE(uModel(q, "solid", { cat:"uc-area", key:"ar:one", only:["solid", "edge", "fill", "line"], unit:B, pre:`1 ${A} =`, hint:"Type a whole number.", ans:K, dp:null, q:`How many ${nmU(B)} are there in 1 ${one1(A)}?`, slips:[{ x:K1, msg:`1 ${a1} is ${uF(K1)} ${b1}, but a square has two directions: ${uF(K1)} × ${uF(K1)}.` }, { x:2 * K1, msg:`Multiply the two sides. Don’t add them.` }, { x:4 * K1, msg:"That is the distance around the square. Its area is side × side." }], why:() => `A square ${uF(K1)} ${b1} by ${uF(K1)} ${b1}: ${uF(K1)} × ${uF(K1)} = ${uF(K)} ${B}.` })); }
  if(k === "ha" || k === "field"){
    if(k === "field"){ const a = pick([200, 250, 300, 400, 500]), b = pick([100, 120, 150, 180, 240]), T = a * b / 10000; if(a === b || nz(T) > 1) return null; return ONE({ cat:"uc-area", key:"ar:field", unit:"ha", pre:"Area =", ans:T, dp:null, q:`A paddock is ${a} m long and ${b} m wide. What is its area in <b>hectares</b>? (1 ha is 10 000 m².)`, slips:[{ x:a * b, msg:"That is in square metres. Change it to hectares." }, { x:a * b / 1000, msg:"1 ha is 10 000 m², not 1000 m²." }, { x:a * b / 100, msg:"1 ha is 10 000 m², not 100 m²." }, { x:2 * (a + b), msg:"That is the distance around the paddock." }], why:() => `${a} × ${b} = ${uF(a * b)} m², and ${uF(a * b)} ÷ 10 000 = ${uF(T)} ha.` }); }
    const up = Math.random() < .5, v = pick([2.5, 3.5, .8, 4, 6.5, 1.5, .45]), g = up ? v * 10000 : v, q = { k:"ln", A:"ha", B:"m²", K:10000, top:v, blank:up ? "top" : "bottom" }; if(!lamOK(v)) return null; const f = up ? "m²" : "ha", t = up ? "ha" : "m²";
    return ONE(uModel(q, "<ans", { cat:"uc-area", key:"ar:ha" + up, unit:t, pre:`${uF(rn(g))} ${f} =`, ans:rn(up ? v : v * 10000), dp:null, wide:true, q:`Change ${uF(rn(g))} ${nmU(f)} to ${nmU(t)}. A hectare is a square with sides of 100 m.`, slips:cSl(rn(g), 10000, up ? "÷" : "×", f, t), why:() => `1 ha is 100 m × 100 m = 10 000 m². ${up ? `${uF(rn(g))} ÷ 10 000 = ${uF(v)} ha` : `${uF(v)} × 10 000 = ${uF(rn(v * 10000))} m²`}.` })); }
  const up = k === "up", [a1, b1, K1] = pick([APR.mcm, APR.mcm, APR.cmm, APR.cmm, APR.kmm]), A = a1 + "²", B = b1 + "²", K = K1 * K1, v = pick([rnd(2, 9), rnd(3, 19) / 2, rnd(13, 95) / 10, rnd(3, 9) / 10, K >= 10000 ? rnd(2, 9) / 100 : rnd(13, 60) / 10, rnd(105, 495) / 100]); if(!lamOK(v) || nz(rn(v * K))) return null;
  const q = { k:"ar", a1, b1, K1, A, B, K, top:v, blank:up ? "top" : "bottom" }, g = up ? rn(v * K) : v, ans = up ? v : rn(v * K), f = up ? B : A, t = up ? A : B;
  return ONE(uModel(q, "<ans", { cat:"uc-area", key:"ar:" + k + A, unit:t, pre:`${uF(g)} ${f} =`, ans, dp:null, wide:true, q:`Change ${uF(g)} ${nmU(f)} to ${nmU(t)}.`, slips:cSl(g, K, up ? "÷" : "×", f, t, K1), why:() => `1 ${A} is ${uF(K1)} ${b1} by ${uF(K1)} ${b1}, so it is ${uF(K)} ${B}. ${up ? `${uF(g)} ÷ ${uF(K)} = ${uF(ans)} ${t}` : `${uF(g)} × ${uF(K)} = ${uF(ans)} ${t}`}.` }));
}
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
