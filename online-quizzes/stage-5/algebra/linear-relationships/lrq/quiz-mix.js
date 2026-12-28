/* =====================================================================
   LINEAR RELATIONSHIPS — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/linear-quiz/parts/*.js + the engines of the teaching
   tools Walk the Graph (ENG.wt), One Triangle, Three Questions (ENG.ot)
   and Start and Step (ENG.ss), cut and wrapped by
   tools/linear-quiz/engines.py. Fix an engine in its tool (or in
   tools/relate), then re-run tools/linear-quiz/build.py.

   Five pages, one engine (window.LRQ.scope): Reading Graphs (rg) ·
   Intervals on the Plane (ip) · Start and Step (ss) · Parallel and
   Perpendicular (pp) · Mixed (mix). Each runs Sweet to Spicy, ten
   questions. Stage 5: MA5-LIN-C-01, MA5-LIN-C-02 and, further on,
   MA5-LIN-P-01 and MA5-RAT-P-02; Reading Graphs also MA4-RAT-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   FIVE QUESTIONS COME BACK IN EVERY QUIZ (the series plan): Which graph?
   What stays the same? What does this number mean? Double x, and…? When
   does it stop making sense?

   Only the FIRST check scores; an empty or unreadable check, or a nudge
   (right, but not as it was asked for), is free; Next on an unanswered
   question counts as wrong. Nothing typed is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"linear-mixed-student-quiz", title:"Linear Relationships: Mixed", short:"Mixed", mastery:"linear-mixed" }, window.LRQ || {});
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

/* @SHARED@ (the worksheets' banks start here) */
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — mostly the model stops before the step that gives
   the answer. Where a picture would show it anyway, the question changes
   the picture while it is open (it.scn): skip: parts left off, by the
   start of their keys; say: a label's words changed.
   ===================================================================== */
function sceneFor(sp){
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out = out.map(s => o.col[s.k] ? Object.assign({}, s, o.col[s.k]) : s);
  return out;
}
/* the tools' page has buttons, menus and boxes that aren't here: they get a stand-in that does nothing */
const STUB = (() => { const f = function(){ return P; }; const P = new Proxy(f, { get:(t, k) => k === Symbol.toPrimitive ? () => "" : k === "value" || k === "textContent" ? "" : k === "querySelectorAll" ? () => [] : P, set:() => true, apply:() => P }); return P; })();
const REAL = { board:1, boardWrap:1, app:1, bOv:1 };
const HOOK = { $:id => REAL[id] ? document.getElementById(id) : STUB, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.bits = (function(){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  const S = { set:{ form:"frac" } };
  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  return { FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, RAD, SENT, SQ, VF, absR, asDec, cap, clamp, decE, decS, dist, ease, eqP, esc, exact, gcd, isInt, lerp, lerp2, listAnd, mixV, money, neg, pick, r6, rat, ratH, ratT, reduceMotion, rnd, seg, shuffle, signed, tabX, vs };
})();
ENG.wt = (function(HOOK){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const $ = id => HOOK.$(id);
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  /* =====================================================================
     THE WALKS (DOM-free; a later quiz and worksheet cut this section out)
     A walk is a start, s0 metres from home, and parts: d seconds at v metres each second (away +, back −),
     or a curve: "fast" (getting faster) or "slow" (getting slower).
     ===================================================================== */
  const NAMES = ["Maya", "Noah", "Ava", "Kai", "Zara", "Leo", "Priya", "Sam", "Aisha", "Ben", "Mia", "Tariq", "Lin", "Ruby", "Omar", "Ella"];
  const STREET = 10, CLOCK = 10;   /* metres of street, seconds on the clock */
  const CURVES = { fast:t => t * t / 4, slow:t => 9 - (6 - t) * (6 - t) / 4 }, CT = 6;
  function walkFacts(w){
    if(w.curve){ const f = CURVES[w.curve]; return { T:CT, X:CT, f, pts:null, parts:[{ t0:0, t1:CT, p0:f(0), p1:f(CT), v:null, d:CT }] }; }
    let t = 0, p = w.s0; const parts = w.parts.map(x => { const o = { t0:t, t1:t + x.d, p0:p, p1:r6(p + x.d * x.v), v:x.v, d:x.d }; t = o.t1; p = o.p1; return o; });
    const f = s => { const x = parts.find(o => s <= o.t1 + 1e-9) || parts[parts.length - 1]; return x.p0 + (clamp(s, x.t0, x.t1) - x.t0) * x.v; };
    return { T:t, X:Math.max(CLOCK, t), f, pts:[[0, w.s0]].concat(parts.map(o => [o.t1, o.p1])), parts };
  }
  function okWalk(w){
    if(w.curve) return { ok:true };
    const F = walkFacts(w), bad = F.pts.find(p => p[1] < -1e-9 || p[1] > STREET + 1e-9);
    if(bad) return { ok:false, msg:bad[1] < 0 ? "That walk goes past home. Make a part shorter or slower." : `That walk leaves the street: it is ${STREET} m long. Make a part shorter or slower.` };
    if(F.T > CLOCK + 1e-9) return { ok:false, msg:`The clock runs for ${CLOCK} seconds. Make a part shorter.` };
    if(F.T < 3) return { ok:false, msg:"Make the walk at least 3 seconds long." };
    return { ok:true };
  }
  const WKINDS = ["one", "stop", "back", "change", "curve"];
  function makeWalk(kind){
    const k = kind === "mix" ? pick(["one", "stop", "stop", "back", "back", "back", "change", "curve"]) : kind;
    for(let n = 0; n < 400; n++){
      const w = { who:pick(NAMES), kind:k };
      if(k === "curve"){ w.curve = pick(["fast", "slow"]); return w; }
      if(k === "one"){ const v = pick([1, 1, 2, -1, -2]); w.s0 = v > 0 ? pick([0, 0, 1, 2, 3, 4]) : pick([6, 8, 9, 10]); w.parts = [{ d:rnd(4, 8), v }]; }
      if(k === "stop"){ const v = pick([1, 2]); w.s0 = pick([0, 0, 0, 1, 2, 3]); w.parts = [{ d:rnd(2, 4), v }, { d:rnd(2, 3), v:0 }, { d:rnd(1, 4), v:pick([1, 2, -1, -2]) }]; }
      if(k === "back"){ const v = pick([1, 2, 3]), b = pick([1, 2, 3]); w.s0 = pick([0, 0, 1, 2]); const d = rnd(2, 4), up = w.s0 + d * v, home = up % b === 0 && Math.random() < .7 ? up / b : rnd(2, 4); w.parts = [{ d, v }].concat(Math.random() < .5 ? [{ d:rnd(1, 3), v:0 }] : [], [{ d:home, v:-b }]); }
      if(k === "change"){ const [a, b] = pick([[1, 2], [2, 1], [1, 3], [3, 1]]); w.s0 = pick([0, 0, 1, 2]); w.parts = [{ d:rnd(2, 5), v:a }, { d:rnd(2, 5), v:b }]; }
      const F = okWalk(w).ok && walkFacts(w);
      if(F && F.T >= 5 && F.T <= CLOCK && (F.T >= 7 || k === "one" || k === "change") && Math.max(...F.pts.map(p => p[1])) >= 4) return w;
    }
    return { who:"Maya", kind:"back", s0:0, parts:[{ d:4, v:1 }, { d:2, v:0 }, { d:2, v:-2 }] };
  }
  /* the words */
  const SEC = d => d === 1 ? "1 second" : `${vs(d)} seconds`;
  const PACE = v => `${vs(Math.abs(v))} m each second`;
  /* where = 0 the first part, from home; 1 the first part, from further out; 2 a later part */
  function partWords(v, d, where){
    if(v === 0) return `stands still for ${SEC(d)}`;
    return `${Math.abs(v) >= 3 ? "jogs" : "walks"} ${v > 0 ? (where === 0 ? "away" : "further away") : (where === 1 ? "towards home" : "back towards home")} at ${PACE(v)} for ${SEC(d)}`;
  }
  const fromWords = s0 => s0 === 0 ? "at home" : `${vs(s0)} m from home`;
  function walkStory(w){
    if(w.curve === "fast") return `${w.who} starts at home and walks away, getting faster and faster for ${SEC(CT)}.`;
    if(w.curve === "slow") return `${w.who} leaves home quickly, then gets slower and slower and stops after ${SEC(CT)}.`;
    const P = w.parts.map((p, i) => partWords(p.v, p.d, i ? 2 : w.s0 ? 1 : 0));
    const tail = P.length === 1 ? "" : P.length === 2 ? `, then ${P[1]}` : `, ${P.slice(1, -1).join(", ")}, then ${P[P.length - 1]}`;
    return `${w.who} starts ${fromWords(w.s0)} and ${P[0]}${tail}.`;
  }
  /* four small graphs to choose from: the right one, and three that come from a known way of misreading */
  function walkChoices(w){
    const F = walkFacts(w), T = F.T, who = w.who, c = w.curve ? null : F.parts, s0 = w.curve ? 0 : w.s0, end = F.f(T), turned = c && c.some((p, i) => i && p.v && c.slice(0, i).some(z => z.v * p.v < 0));
    const curve = f => [{ f, a:0, b:T }], line = (a, b) => [{ pts:[[0, a], [T, b]] }];
    let run = s0; const tot = c ? [[0, s0]].concat(c.map(p => { run += Math.abs(p.v) * p.d; return [p.t1, run]; })) : null, top = Math.max(STREET, run);
    const L = {
      right:() => ({ lines:w.curve ? curve(F.f) : [{ pts:F.pts }] }),
      total:() => ({ lines:[{ pts:tot }], why:`That graph never comes down. It shows how far ${who} walked altogether, not how far from home.` }),
      map:() => { const x = p => .4 + p / STREET * (T - .8), hi = Math.max(...F.pts.map(p => p[1])), n = F.pts.findIndex(p => p[1] === hi); return { lines:[{ pts:F.pts.slice(0, n + 1).map(p => [x(p[1]), 6]).concat([[x(hi), 4.2]], F.pts.slice(n + 1).map(p => [x(p[1]), 4.2])).filter((p, i, a) => !i || dist(p, a[i - 1]) > 1e-9), arrow:true }], why:`That is a map of the path. On the graph, across means time, and time never goes back.` }; },
      flat:() => ({ lines:line(Math.max(4, s0), Math.max(4, s0)), why:`The path is flat, but the graph isn’t a picture of the path. A flat line would mean the distance never changes: standing still.` }),
      speed:() => ({ lines:c.map(p => ({ pts:[[p.t0 + .08, .4 + Math.abs(p.v) * 2.6], [p.t1 - .08, .4 + Math.abs(p.v) * 2.6]] })), why:`That graph is high when ${who} is quick. It shows how fast, not how far from home.` }),
      zero:() => { const a = c[0], b = c[1], z = c[2]; return { lines:[{ pts:[[0, s0], [a.t1, a.p1], [a.t1, .15], [b.t1, .15], [b.t1, z.p0], [z.t1, z.p1]] }], why:`That graph drops to 0 for the stop. Standing still isn’t the same as being at home.` }; },
      nostop:() => ({ lines:line(s0, end), why:c.some(p => p.v === 0) ? `That graph is never flat, so nobody ever stops.` : `That is one straight line: the same speed all the way.` }),
      swap:() => { let t = 0, p = s0; const P = [[0, s0]]; w.parts.slice().reverse().forEach(x => { t += x.d; p += x.d * x.v; P.push([t, p]); }); return { lines:[{ pts:P }], why:`That graph is ${Math.abs(w.parts[1].v) > Math.abs(w.parts[0].v) ? "steep first, then gentle: fast, then slow" : "gentle first, then steep: slow, then fast"}. ${who} did it the other way round.` }; },
      opp:() => ({ lines:line(end, s0), why:`That line goes ${end > s0 ? "down: closer to home" : "up: further from home"} as time goes by.` }),
      st0:() => ({ lines:line(0, end - s0), why:`That graph starts at home. ${who} starts ${vs(s0)} m away.` }),
      bend:() => ({ lines:curve(t => s0 + (end - s0) * Math.pow(t / T, 2.2)), why:`That one bends: it means getting faster and faster. ${who} keeps the same speed.` }),
      straight:() => ({ lines:line(0, 9), why:`A straight line means the same speed all the way. ${who} ${w.curve === "fast" ? "gets faster" : "slows down"}.` }),
      other:() => ({ lines:curve(CURVES[w.curve === "fast" ? "slow" : "fast"]), why:w.curve === "fast" ? `That one is steep first and flattens out: fast, then slower and slower.` : `That one is nearly flat first and gets steeper: slow, then faster and faster.` })
    };
    const ids = w.curve ? ["straight", "other", "flat"] : w.kind === "one" || c.length === 1 ? ["flat", "opp", s0 > 0 && c[0].v > 0 ? "st0" : "bend"] : turned ? ["total", "map", c.length === 3 && c[1].v === 0 && Math.random() < .5 ? "zero" : "speed"] : c.some(p => p.v === 0) ? (c.length === 3 && c[1].v === 0 ? ["zero", "nostop", "speed"] : ["nostop", "speed", "flat"]) : c.length === 2 ? ["swap", "nostop", "flat"] : ["nostop", "speed", "flat"];
    /* four different pictures, whatever the walk */
    const sig = o => o.lines.map(l => { const P = l.pts || Array.from({ length:9 }, (_, i) => [T * i / 8, l.f(T * i / 8)]); return Array.from({ length:12 }, (_, i) => { const x = T * (i + .5) / 12, k = P.findIndex((p, j) => j && x <= p[0]); return k < 1 ? "-" : Math.round(lerp(P[k - 1][1], P[k][1], (x - P[k - 1][0]) / ((P[k][0] - P[k - 1][0]) || 1)) * 2); }).join(); }).join("|");
    const seen = {}, out = []; ["right"].concat(ids, w.curve ? [] : ["flat", "bend", "opp", "nostop", "speed", "total"]).forEach(id => { if(out.length === 4 || out.some(o => o.id === id)) return; const o = L[id](), s = sig(o); if(seen[s]) return; seen[s] = 1; out.push(Object.assign({ id }, o, { win:[T * 1.04, top * 1.05] })); });
    return shuffle(out);
  }

  /* =====================================================================
     THE TRIPS (DOM-free): a broken line of [time, distance from home], one letter a part
     ===================================================================== */
  const TRIPS = {
    bike:{ go:"rides", vb:"ride", ing:"riding", by:"bike ride", tn:"minutes", ta:"min", dn:"km", da:"km", tick:[10, 20, 30], sp:[12, 18, 24], per:60, su:"km/h", ts:[10, 20, 30, 40], rest:[10, 20, 30], maxD:16, maxT:150, minT:80, flat:"riding along a flat road",
      to:[["the beach", "for a swim"], ["the skate park", "to skate"], ["the lookout", "for a rest"], ["the river", "for a picnic"], ["a friend’s house", "to visit"]] },
    walk:{ go:"walks", vb:"walk", ing:"walking", by:"walk", tn:"minutes", ta:"min", dn:"m", da:"m", tick:[1, 2, 5], sp:[50, 75, 100], per:1, su:"m each minute", ts:[2, 4, 6, 8], rest:[2, 4, 6], maxD:1200, maxT:26, minT:14, flat:"walking along a flat street",
      to:[["the library", "to find a book"], ["the shops", "to buy milk"], ["the park", "to play"], ["the pool", "for a swim"]] },
    car:{ go:"drives", vb:"drive", ing:"driving", by:"drive", tn:"hours", ta:"h", dn:"km", da:"km", tick:[.5, 1], sp:[60, 80, 100], per:1, su:"km/h", ts:[.5, 1, 1.5, 2], rest:[.5, 1], maxD:300, maxT:8, minT:4, flat:"driving along a flat road",
      to:[["the coast", "for lunch"], ["the mountains", "for a bushwalk"], ["a wedding", "for the day"], ["the snow", "to ski"]] }
  };
  /* your own trip: the units it is measured in */
  const OWNU = Object.fromEntries([["min-km", "minutes", "min", "km", 60, "km/h"], ["min-m", "minutes", "min", "m", 1, "m each minute"], ["h-km", "hours", "h", "km", 1, "km/h"], ["s-m", "seconds", "s", "m", 1, "m/s"]]
    .map(([id, tn, ta, d, per, su]) => [id, { go:"travels", vb:"travel", ing:"travelling", by:"trip", tn, ta, dn:d, da:d, per, su, flat:"travelling along a flat road", own:true }]));
  const LET = "ABCDEFGHIJ";
  /* the squares of a trip's graph: as big as they can be with every corner of the line on a grid line; fit = they all are */
  const SQ = { bike:{ x:[10], y:[1, 2] }, walk:{ x:[2], y:[50, 100] }, car:{ x:[.5], y:[10, 20] } }, NICE = [.1, .2, .25, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000];
  function axOf(R){
    if(R.ax) return R.ax;
    if(R.real) return (R.ax = { xg:1, yg:10, X:10, Y:100, fit:true });
    const P = R.lines.flatMap(l => l.pts), on = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-6, c = SQ[R.ctx];
    const ch = (list, vals, max, n) => { const L = list.filter(s => max / s <= n + 1e-9 && max / s >= (c ? 1 : 3)), a = L.filter(s => vals.every(v => on(v, s))); return a.length ? [a[a.length - 1], true] : [L[0] || list[list.length - 1], false]; };
    const [xg, fx] = ch(c ? c.x : NICE, P.map(p => p[0]), R.T, 16), [yg, fy] = ch(c ? c.y : NICE, P.map(p => p[1]), R.D, 16), nx = Math.ceil(R.T / xg - 1e-9), ny = Math.ceil(R.D / yg - 1e-9);
    return (R.ax = { xg, yg, X:r6((nx + (nx < 15 ? 1 : 0)) * xg), Y:r6((ny + (ny < 15 ? 1 : 0)) * yg), fit:fx && fy });
  }
  /* the parts of a trip: letter, times, distances, distance and time of the part, and its speed in the trip's own unit */
  function tripFacts(q){
    const c = TRIPS[q.ctx] || OWNU[q.ctx] || OWNU["s-m"], per = c.per;
    const of = pts => pts.slice(1).map((p, i) => { const a = pts[i], dt = r6(p[0] - a[0]), dd = r6(p[1] - a[1]); return { n:LET[i], i, t0:a[0], t1:p[0], d0:a[1], d1:p[1], dt, dd, v:r6(Math.abs(dd) / dt * per), dir:Math.sign(dd) }; });
    const f = pts => t => { for(let i = 1; i < pts.length; i++) if(t <= pts[i][0] + 1e-9) return lerp(pts[i - 1][1], pts[i][1], clamp((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]), 0, 1)); return pts[pts.length - 1][1]; };
    const lines = (q.lines || [q.pts]).map(pts => ({ pts, parts:of(pts), f:f(pts), T:pts[pts.length - 1][0] }));
    const T = Math.max(...lines.map(l => l.T)), D = Math.max(...lines.flatMap(l => l.pts.map(p => p[1])));
    return { c, ctx:q.ctx, real:q.kind === "real", lines, T, D, total:lines[0].parts.reduce((a, p) => a + Math.abs(p.dd), 0) };
  }
  /* when is it d from home? every time, in order */
  function whenAt(L, d){
    const out = [];
    L.parts.forEach(p => { if(p.dir && (d - p.d0) * (d - p.d1) <= 1e-9) out.push(r6(p.t0 + (d - p.d0) / (p.d1 - p.d0) * p.dt)); });
    return out.filter((t, i) => !i || t - out[i - 1] > 1e-6);
  }
  const TKINDS = ["one", "two", "real"];
  /* Usain Bolt, 100 m world record, Berlin 2009: time at each 10 m (arXiv 0911.1952, Table I; good to about 0.02 s); 0.15 s to react */
  const BOLT = [[0, 0], [.15, 0], [1.89, 10], [2.88, 20], [3.78, 30], [4.64, 40], [5.47, 50], [6.29, 60], [7.1, 70], [7.92, 80], [8.75, 90], [9.58, 100]];
  function makeTrip(kind){
    if(kind === "mix") kind = pick(["one", "one", "one", "two", "two", "real"]);
    if(kind === "real") return { kind:"real", who:"Usain Bolt", pts:BOLT };
    if(kind === "two") return makePair();
    for(let n = 0; n < 3000; n++){
      const ctx = pick(["bike", "bike", "walk", "car"]), c = TRIPS[ctx], pat = pick(["o-h", "o-o-h", "o-o-h", "oo-h", "o-o", "o-k-h"]), pts = [[0, 0]]; let t = 0, d = 0, ok = true, last = 0;   /* o out, - a stop, k part of the way home, h home: there is always a stop at the place they go to, or the trip ends there */
      for(const x of pat){
        if(x === "-"){ t = r6(t + pick(c.rest)); last = 0; }
        else {
          let v = pick(c.sp); if(v === last){ ok = false; break; } last = v;
          let dt = pick(c.ts); if(x === "h"){ dt = r6(d / v * c.per); if(!c.ts.some(s => Math.abs(s - dt) < 1e-9) && !(ctx === "bike" && dt % 10 === 0 && dt <= 70) && !(ctx === "car" && isInt(dt * 2) && dt <= 4) && !(ctx === "walk" && isInt(dt) && dt <= 12)){ ok = false; break; } }
          t = r6(t + dt); d = x === "h" ? 0 : r6(d + (x === "k" ? -1 : 1) * v * dt / c.per); if(x === "k" && d <= 0){ ok = false; break; }
        }
        pts.push([t, d]); if(d > c.maxD){ ok = false; break; }
      }
      if(!ok || t > c.maxT || t < c.minT) continue;
      const q = { kind:"one", ctx, who:pick(NAMES), to:pick(c.to), pts }, F = tripFacts(q), P = F.lines[0].parts, mv = P.filter(p => p.dir), top = Math.max(...mv.map(p => p.v)), fast = mv.filter(p => p.v === top);
      if(fast.length !== 1 || mv.length < 2 || F.D < c.maxD * .45) continue;
      /* the fastest part isn't both the longest and the highest, so neither of those is a way to guess it */
      const long = mv.slice().sort((a, b) => b.dt - a.dt)[0]; if(fast[0] === long && Math.random() < .8) continue;
      if(!axOf(F).fit) continue;
      return q;
    }
    return DEFQ[3]();
  }
  /* two people on the same road: one leaves later and catches up, or they come from opposite ends */
  function makePair(){
    for(let n = 0; n < 3000; n++){
      const ctx = pick(["bike", "bike", "car", "walk"]), c = TRIPS[ctx], [A, B] = shuffle(NAMES).slice(0, 2), to = pick(c.to), D = pick(ctx === "bike" ? [8, 12] : ctx === "car" ? [120, 180, 240] : [600, 900]);
      const [va, vb] = shuffle(c.sp).slice(0, 2), ta = D / va * c.per, tb = D / vb * c.per, st = ctx === "car" ? .5 : ctx === "bike" ? 10 : 2, way = pick(["same", "same", "meet"]), g = pick([1, 2, 3]) * st;
      if(!isInt(ta / st * 2) || !isInt(tb / st * 2) || ta > c.maxT || tb > c.maxT) continue;
      let L;
      if(way === "same"){ if(vb <= va) continue; L = [[[0, 0], [ta, D]], [[0, 0], [g, 0], [r6(g + tb), D]]]; const x = va * g / (vb - va), t = r6(g + x), d = r6(va * t / c.per); if(d >= D - 1e-6 || d <= 0 || !isInt(t / st * 2) || !isInt(ctx === "bike" ? d * 2 : d / (ctx === "car" ? 10 : 50))) continue; }
      else { L = [[[0, 0], [ta, D]], [[0, D], [tb, 0]]]; const t = r6(D * c.per / (va + vb)), d = r6(va * t / c.per); if(!isInt(t / st * 2) || !isInt(ctx === "bike" ? d * 2 : d / (ctx === "car" ? 10 : 50))) continue; }
      const q = { kind:"two", ctx, way, who:[A, B], to, D, lines:L }; if(!axOf(tripFacts(q)).fit) continue;
      return q;
    }
    return { kind:"two", ctx:"bike", way:"same", who:["Ava", "Ben"], to:TRIPS.bike.to[0], D:12, lines:[[[0, 0], [60, 12]], [[0, 0], [20, 0], [50, 12]]] };
  }
  /* where two lines cross (once) */
  function meetOf(F){
    const [a, b] = F.lines; let best = null;
    a.parts.forEach(p => b.parts.forEach(r => { const mp = p.dd / p.dt, mr = r.dd / r.dt; if(Math.abs(mp - mr) < 1e-12) return; const t = (r.d0 - mr * r.t0 - p.d0 + mp * p.t0) / (mp - mr); if(t > Math.max(p.t0, r.t0) + 1e-9 && t < Math.min(p.t1, r.t1) + 1e-9){ const d = p.d0 + mp * (t - p.t0); if(d > 1e-6) best = best || [r6(t), r6(d)]; } }));
    return best;
  }
  /* your own points: "0,0; 30,8; 50,8" or one pair a line */
  function parsePts(s){
    const P = String(s).split(/[;\n]+/).map(x => x.trim()).filter(Boolean).map(x => x.replace(/[()]/g, "").split(/[\s,]+/).filter(Boolean).map(Number));
    if(P.length < 2) return { err:"Type at least two points, such as 0, 0 then 30, 8." };
    if(P.length > 9) return { err:"Use up to 9 points." };
    if(P.some(p => p.length !== 2 || p.some(v => !isFinite(v)))) return { err:"Each line is one point: the time, a comma, then the distance." };
    if(P.some(p => p[1] < 0 || p[0] < 0)) return { err:"Times and distances from home are 0 or more." };
    for(let i = 1; i < P.length; i++) if(P[i][0] <= P[i - 1][0]) return { err:`The times must go up: ${vs(P[i][0])} comes after ${vs(P[i - 1][0])}. Time never goes back.` };
    if(!P.some(p => p[1] > 0)) return { err:"Give at least one distance more than 0." };
    return { pts:P };
  }

  /* =====================================================================
     THE GLASSES (DOM-free): the radius at each height, 0 to 12 cm. The tap runs steadily, so each second adds the same amount.
     ===================================================================== */
  const GH = 12;
  const GLASS = {
    cyl:{ n:"a measuring cylinder", s:"measuring cylinder", r:() => 2.5, T:[6, 12], line:true, sci:true },
    two:{ n:"a vase that is wide, then narrow", s:"wide, then narrow", r:(h, q) => h < q.h1 ? 3.3 : 3.3 / Math.sqrt(q.k), jump:true },
    owt:{ n:"a vase that is narrow, then wide", s:"narrow, then wide", r:(h, q) => h < q.h1 ? 3.3 / Math.sqrt(q.k) : 3.3, jump:true },
    cone:{ n:"a paper cone", s:"paper cone", r:h => 3.4 * h / GH, T:[8] },
    flask:{ n:"a conical flask", s:"conical flask", r:h => h < 8 ? 3.1 - 1.6 * h / 8 : 1.5, T:[10], sci:true },
    ball:{ n:"a round fishbowl", s:"round bowl", r:h => Math.sqrt(Math.max(0, 42.25 - (h - 6) * (h - 6))) * .53, T:[8] },
    waist:{ n:"a glass with a narrow waist", s:"narrow waist", r:h => 1.15 + 2.3 * Math.pow((h - 6) / 6, 2), T:[8] },
    tulip:{ n:"a vase with a round belly and a long neck", s:"round belly, long neck", r:h => 1.4 + 1.9 * (h < 7.4 ? Math.pow(Math.sin(Math.PI * clamp((h + .9) / 8.3, 0, 1)), .9) : 0), T:[10] }
  };
  /* q = { g, T, h1, k } or { g:"own", rs:[radius at 0, 3, 6, 9, 12] }; everything the board needs: height at a time, and the slices */
  function glassR(q){
    if(q.rs) return h => { const i = clamp(Math.floor(h / 3), 0, 3), t = h / 3 - i, p = q.rs, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(4, i + 2)];
      /* a smooth curve through the five radii that never goes past them */
      let m0 = (c - a) / 2, m1 = (d - b) / 2; const s = c - b; if(s === 0) m0 = m1 = 0; else { m0 = m0 / s < 0 ? 0 : clamp(m0 / s, 0, 3) * s; m1 = m1 / s < 0 ? 0 : clamp(m1 / s, 0, 3) * s; }
      const t2 = t * t, t3 = t2 * t; return Math.max(.35, (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m1); };
    const g = GLASS[q.g]; return h => g.r(h, q);
  }
  const GN = 480;
  function glassFacts(q){ return Object.assign(factsOf(glassR(q), q.T), { line:!!(GLASS[q.g] && GLASS[q.g].line), jump:!!(GLASS[q.g] && GLASS[q.g].jump) }); }
  function factsOf(r, T){
    const V = [0]; for(let i = 1; i <= GN; i++){ const h = (i - .5) / GN * GH, a = r(h); V.push(V[i - 1] + a * a); }
    const tot = V[GN], h = t => { const v = clamp(t / T, 0, 1) * tot; let lo = 0, hi = GN; while(hi - lo > 1){ const m = (lo + hi) >> 1; if(V[m] <= v) lo = m; else hi = m; } return (lo + (v - V[lo]) / Math.max(1e-12, V[hi] - V[lo])) / GN * GH; };
    const hs = []; for(let i = 0; i <= T; i++) hs.push(i === 0 ? 0 : i === T ? GH : h(i));
    return { r, T, h, hs, vol:tot / GN * GH, rm:Math.max(...Array.from({ length:49 }, (_, i) => r(i / 48 * GH))) };
  }
  const FKINDS = ["line", "step", "curve", "which"];
  function makeFill(kind){
    if(kind === "mix") kind = pick(["line", "step", "step", "curve", "curve", "curve", "which", "which"]);
    const g = kind === "line" ? "cyl" : kind === "step" ? pick(["two", "owt"]) : kind === "curve" ? pick(["cone", "flask", "ball", "waist", "tulip"]) : pick(["cyl", "two", "owt", "cone", "flask", "ball", "waist"]);
    const q = { kind, g };
    if(g === "two" || g === "owt"){
      /* the wide part has k times the area, so the water rises k times as slowly there: whole centimetres each second in both parts */
      const [k, wide, slow] = pick([[2, 6, 1], [3, 6, 1], [2, 4, 1], [4, 4, 1], [2, 8, 2]]), nar = GH - wide; if(nar % (slow * k)) return makeFill(kind);
      Object.assign(q, { k, h1:g === "two" ? wide : nar, slow, T:wide / slow + nar / (slow * k) });
    } else q.T = pick(GLASS[g].T);
    if(kind === "which"){ const same = g === "cyl" ? ["two", "cone", "flask"] : g === "two" ? ["owt", "cyl", "cone"] : g === "owt" ? ["two", "cyl", "flask"] : g === "cone" ? ["flask", "cyl", "ball"] : g === "flask" ? ["cone", "cyl", "waist"] : g === "ball" ? ["waist", "cyl", "cone"] : ["ball", "cyl", "flask"]; q.opts = shuffle([g].concat(same)); }
    return q;
  }
  /* the shape of the graph in words */
  function fillWords(g){
    return { cyl:"The glass is the same width all the way up, so every second’s water is a slice of the same height: a straight line.",
      two:"Wide part: short slices, a gentle line. Narrow part: tall slices, a steep line.", owt:"Narrow part: tall slices, a steep line. Wide part: short slices, a gentle line.",
      cone:"The cone gets wider, so each slice is shorter than the one before. The graph climbs quickly, then flattens out.",
      flask:"The flask gets narrower, so each slice is taller than the one before. In the neck the width stops changing, so the graph ends in a straight line.",
      ball:"Narrow, then wide, then narrow: the graph is steep, then gentle, then steep.", waist:"Wide, then narrow, then wide: the graph is gentle, then steep, then gentle.",
      tulip:"The belly fills slowly, then the water races up the neck: gentle, then steep.", own:"" }[g];
  }
  function fillChoices(q){
    const F = glassFacts(q), T = F.T, f = t => F.h(t), n = g => glassFacts({ g, T, h1:q.h1, k:q.k }), J = [0].concat(q.h1 ? [q.g === "two" ? q.h1 / q.slow : q.h1 / (q.slow * q.k)] : [], [T]);
    const own = F.jump ? { pts:J.map(t => [t, t === 0 ? 0 : t === T ? GH : q.h1]) } : { f, a:0, b:T };
    const back = F.jump ? { pts:[[0, 0], [T - J[1], GH - q.h1], [T, GH]] } : { f:t => GH - f(T - t), a:0, b:T };
    /* the outline of the glass, as if the graph were a picture of it */
    const wall = Array.from({ length:25 }, (_, i) => i / 24 * GH).flatMap((h, i, a) => F.jump && i && Math.abs(F.r(h) - F.r(a[i - 1])) > .3 ? [[F.r(h - 1e-6 > q.h1 ? q.h1 - 1e-6 : h), q.h1], [F.r(q.h1 + 1e-6), q.h1], [F.r(h), h]] : [[F.r(h), h]]), sx = s => p => [T * (.5 + s * p[0] / 3.5 * .4), p[1]], side = { pts:wall.slice().reverse().map(sx(-1)).concat(wall.map(sx(1))) };
    const L = { right:{ lines:[own] }, line:{ lines:[{ pts:[[0, 0], [T, GH]] }], why:"A straight line means the water rises by the same height every second. That needs a glass with straight sides." },
      back:{ lines:[back], why:"That one is the other way round: steep where this glass is wide." },
      side:{ lines:[side], why:"That is the outline of the glass. The graph shows how the height changes with time, not what the glass looks like." },
      cone:{ lines:[{ f:t => n("cone").h(t), a:0, b:T }], why:"That one climbs quickly, then slowly: a glass that gets wider." },
      flat:{ lines:[{ pts:[[0, 6], [T, 6]] }], why:"A flat line would mean the water isn’t rising at all." } };
    const ids = F.line ? ["cone", "flat", "side"] : q.g === "ball" || q.g === "waist" ? ["back", "line", "side"] : ["back", "line", "side"];
    return shuffle(["right"].concat(ids)).map(id => Object.assign({ id }, L[id], { win:[T * 1.04, GH * 1.06] }));
  }

  /* =====================================================================
     THE RATES (DOM-free): what the steepness means. Numbers are made up unless a story says they are real.
     x, y = { n the quantity, u its unit, one "for every 1 …" }; m the rates; c the start; X how far across;
     is = what the rate is called; no = two things it isn't; up / flat / down = what a steeper, a flat and a falling line would mean;
     wx = what only going further along the same line would mean (a wrong meaning of "steeper")
     ===================================================================== */
  const RATES = [
    { id:"pay", wx:"a longer shift", sub:"Work", t:"A casual job", x:{ n:"time worked", u:"hours", one:"hour" }, y:{ n:"pay", $:1 }, m:[24, 26, 28, 30], X:8, is:"the hourly rate of pay", no:["the pay for the whole shift", "the number of hours worked"], up:"more pay for each hour", flat:"working more hours for no more pay", down:"losing money for every hour worked" },
    { id:"heat", wx:"heating the water for longer", sub:"Science", t:"Heating water", x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"temperature", u:"°C" }, m:[5, 6, 8], c:20, X:10, lx:5, cap:100, is:"how fast the water warms up", no:["the temperature at the start", "the hottest the water gets"], up:"a stronger burner: the water warms faster", flat:"the temperature has stopped changing", down:"the water is cooling" },
    { id:"ohm", wx:"a larger current", sub:"Science", t:"A resistor in a circuit", x:{ n:"current", u:"amps", one:"amp" }, y:{ n:"voltage", u:"volts" }, m:[4, 5, 6], X:3, xs:.5, is:"the resistance, in ohms", no:["the voltage of the battery", "the largest current"], up:"a bigger resistance: more volts for each amp", flat:"current with no voltage at all", down:"more current needing less voltage" },
    { id:"steel", wx:"a bigger block", sub:"Science", t:"Blocks of steel", x:{ n:"volume", u:"cm³", one:"cubic centimetre" }, y:{ n:"mass", u:"g", ul:"grams" }, m:[8], X:10, real:"Real: steel is about 8 g for every cubic centimetre.", is:"the density of steel", no:["the mass of the biggest block", "the volume of a block"], up:"a denser metal: more grams in each cubic centimetre", flat:"bigger blocks that weigh no more", down:"bigger blocks that weigh less" },
    { id:"glass", wx:"a bigger piece of glass", sub:"Science", t:"Pieces of glass", x:{ n:"volume", u:"cm³", one:"cubic centimetre" }, y:{ n:"mass", u:"g", ul:"grams" }, m:[2.5], X:10, real:"Real: window glass is about 2.5 g for every cubic centimetre.", is:"the density of the glass", no:["the mass of the biggest piece", "the volume of a piece"], up:"a denser material: more grams in each cubic centimetre", flat:"bigger pieces that weigh no more", down:"bigger pieces that weigh less" },
    { id:"run", wx:"running for longer", sub:"PDHPE", t:"A steady run", x:{ n:"time", u:"seconds", one:"second" }, y:{ n:"distance", u:"m", ul:"metres" }, m:[3, 4, 5, 6], X:10, is:"the runner’s speed", no:["how far the runner goes", "how long the run takes"], up:"a faster runner", flat:"standing still while time goes on", down:"coming back towards the start" },
    { id:"heart", wx:"exercising for longer", sub:"PDHPE", t:"A heart during exercise", x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"heartbeats counted", u:"beats" }, m:[120, 130, 140, 150], X:5, is:"the heart rate", no:["the number of beats altogether", "how long the exercise takes"], up:"a faster heart rate", flat:"no beats at all", down:"beats being un-counted, which can’t happen" },
    { id:"kj", wx:"riding for longer", sub:"PDHPE", t:"Energy used on a bike", x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"energy used", u:"kJ", ul:"kilojoules" }, m:[25, 30, 35, 40], X:10, is:"how fast energy is being used", no:["the energy used in the whole ride", "the length of the ride"], up:"harder work: more kilojoules each minute", flat:"time passing with no energy used", down:"getting energy back, which can’t happen" },
    { id:"tempo", wx:"a longer piece of music", sub:"Music", t:"A piece of music", x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"beats played", u:"beats" }, m:[60, 90, 120], X:5, is:"the tempo, in beats per minute", no:["the number of beats in the piece", "how long the piece lasts"], up:"a faster tempo", flat:"silence: time passes and no beats are played", down:"beats being un-played, which can’t happen" },
    { id:"map", wx:"a longer road", sub:"Geography", t:"A road map", x:{ n:"distance on the map", u:"cm", one:"centimetre" }, y:{ n:"distance on the ground", u:"km", ul:"kilometres" }, m:[2, 4, 5], X:10, is:"the scale of the map", no:["the length of the longest road", "the size of the map"], up:"a map that fits more ground into each centimetre", flat:"a map where nothing is any distance apart", down:"roads that get shorter as they get longer on the map" },
    { id:"hill", wx:"a longer track", sub:"Geography", t:"A walking track", x:{ n:"distance along the ground", u:"km", one:"kilometre" }, y:{ n:"height above sea level", u:"m", ul:"metres" }, m:[40, 50, 80], c:100, X:5, is:"how steep the hill is: its gradient", no:["the height of the top", "the length of the track"], up:"a steeper hill", flat:"level ground", down:"walking downhill", pic:true },
    { id:"print", wx:"a taller print", sub:"Technology", t:"A 3D printer", x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"height printed", u:"mm", ul:"millimetres" }, m:[12, 15, 20], X:8, is:"the printing speed", no:["the height of the finished print", "the time the print takes"], up:"a faster printer", flat:"a printer that has jammed", down:"a print that is shrinking" },
    { id:"load", wx:"a bigger file", sub:"Technology", t:"A download", x:{ n:"time", u:"seconds", one:"second" }, y:{ n:"data downloaded", u:"MB", ul:"megabytes" }, m:[5, 8, 10, 12], X:10, is:"the download speed", no:["the size of the file", "the time the download takes"], up:"a faster connection", flat:"a download that has stalled", down:"a file getting smaller" },
    { id:"phone", wx:"a phone that starts with less charge", sub:"Technology", t:"A phone battery", x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"battery left", u:"%" }, m:[-8, -10, -12], c:100, X:8, lc:50, lx:2, cap:100, is:"how fast the battery runs down", no:["the charge at the start", "the time until the battery is flat"], up:"the battery runs down faster", flat:"a phone using no charge", down:"a phone being charged" },
    { id:"cake", wx:"more serves", sub:"Food technology", t:"A recipe", x:{ n:"number of serves", u:"serves", one:"serve" }, y:{ n:"flour needed", u:"g", ul:"grams" }, m:[40, 50, 60, 75], X:8, is:"the flour in one serve", no:["the flour in the whole recipe", "the number of people coming"], up:"more flour in each serve", flat:"more serves with no more flour", down:"more serves with less flour" },
    { id:"cloth", wx:"a longer piece of fabric", sub:"Textiles", t:"Buying fabric", x:{ n:"length of fabric", u:"metres", one:"metre" }, y:{ n:"cost", $:1 }, m:[12, 15, 18], X:6, is:"the price of one metre", no:["the cost of the whole roll", "the length of the fabric"], up:"a dearer fabric", flat:"extra fabric for free", down:"longer pieces that cost less" },
    { id:"tank", wx:"a longer dry spell", sub:"Science", t:"A rainwater tank in a dry spell", x:{ n:"time", u:"days", one:"day" }, y:{ n:"water in the tank", u:"L", ul:"litres" }, m:[-150, -200, -250], c:2000, X:8, lc:1000, lx:2, cap:2000, is:"how fast the tank is emptying", no:["the water in the tank at the start", "the number of dry days"], up:"using more water each day", flat:"a day with no water used", down:"rain filling the tank" }
  ];
  const RKINDS = ["one", "two", "tax"];
  const rateY = (s, v, long) => s.y.$ ? money(v) : s.y.u === "%" ? vs(v) + "%" : vs(v) + "\u00a0" + (long && s.y.ul ? s.y.ul : s.y.u);
  const rateX = (s, v) => v === 1 ? "1 " + s.x.one : vs(v) + " " + s.x.u;
  const perOne = (s, m) => `${rateY(s, Math.abs(m), true)}${m < 0 ? " less" : ""} for every ${s.x.one}`;
  /* the tax payable on a year's taxable income, 2026–27 resident rates (as in Income Tax); no Medicare levy or offsets */
  const TAX = [[0, 0, 0], [18200, 0, 15], [45000, 4020, 30], [135000, 31020, 37], [190000, 51370, 45]];
  const taxOn = x => { let r = TAX[0]; TAX.forEach(t => { if(x >= t[0]) r = t; }); return r[1] + (x - r[0]) * r[2] / 100; };
  const taxRate = x => { let r = TAX[0]; TAX.forEach(t => { if(x > t[0]) r = t; }); return r[2]; };
  function rateFacts(q){
    if(q.kind === "tax") return { X:120000, Y:30000, f:taxOn };
    const s = q.s || RATES.find(z => z.id === q.id), c = q.c != null ? q.c : s.c || 0, X = s.X;
    const top = (m, k) => { const hi = s.y.u === "%" ? 100 : Math.max(c, c + m * X) * (k || 1.08), st = STEPY.find(z => hi / z <= 8.01) || 1e6; return Math.ceil(hi / st - 1e-9) * st; };
    const R = { s, c, m:q.m, X, Y:top(q.m), f:x => c + q.m * x, n:q.n };
    if(q.kind === "two"){ R.m2 = q.m2; R.f2 = x => c + q.m2 * x; R.Y = top(q.m); R.Y2 = top(q.m2, q.k2); }
    return R;
  }
  /* the squares up the side */
  const gridY = Y => STEPY.find(z => Y / z <= 9.01 && Math.abs(Y / z - Math.round(Y / z)) < 1e-6) || STEPY.find(z => Y / z <= 9.01) || Y / 5;
  /* the window for changing the steepness: room for a line twice as steep, a flat one, and one going the other way */
  function rateWin(R){
    const s = R.s, c = s.lc != null ? s.lc : R.c, X = s.lx || (R.X >= 6 ? R.X / 2 : R.X), z = Math.abs(R.m) * X; let y0 = c > 0 ? 0 : -.55 * z, y1 = c + (R.m < 0 ? 1.1 : 2.12) * z; if(s.cap) y1 = s.cap;
    const st = STEPY.find(q => (y1 - y0) / q <= 11) || 1e4; y0 = Math.floor(y0 / st + 1e-9) * st; y1 = s.cap || Math.ceil(y1 / st - 1e-9) * st; return { c, X, y0, y1, st, xg:X <= 3 ? .5 : 1, lo:(y0 - c) / X, hi:(y1 - c) / X };
  }
  const STEPY = [.1, .2, .25, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000];
  function makeRate(kind, sub){
    const all = !sub || sub === "all", inS = s => all || s.sub === sub || sub === "Technology" && /technology|Textiles/i.test(s.sub);
    if(kind === "mix") kind = pick(all ? ["one", "one", "one", "one", "two", "two", "tax"] : sub === "Work" ? ["one", "two", "tax"] : ["one", "one", "two"]);
    if(kind === "tax") return { kind };
    let pool = RATES.filter(s => inS(s) && (kind !== "two" || s.m.length > 1 && !s.pic && !s.c)); if(!pool.length){ kind = "one"; pool = RATES.filter(inS); }
    const s = pick(pool);
    if(kind === "one") return { kind, id:s.id, m:pick(s.m), n:s.X <= 3 ? 2 : pick([2, 3, 4, 5].filter(n => n < s.X && isInt(n * 2))) };
    const [a, b] = shuffle(s.m).slice(0, 2).sort((p, q) => Math.abs(p) - Math.abs(q));
    /* the bigger rate is drawn on a taller scale, so its line looks less steep */
    return { kind, id:s.id, m:a, m2:b, k2:2.4, first:Math.random() < .5 };
  }

  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.walkTheGraph.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Walk it", 2:"Match it", 3:"Read the trip", 4:"Fill it", 5:"What does steep mean?" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", sub:"all", pred:true, what:true, bars:true, words:"num", how:"drag", tick:false, avg:false };
  const DEFQ = {
    1:() => ({ tab:1, who:"Maya", kind:"back", s0:0, parts:[{ d:4, v:1 }, { d:2, v:0 }, { d:2, v:-2 }] }),
    2:() => ({ tab:2, who:"Leo", kind:"back", s0:2, parts:[{ d:3, v:2 }, { d:2, v:0 }, { d:4, v:-1 }] }),
    3:() => ({ tab:3, kind:"one", ctx:"bike", who:"Noah", to:["the beach", "for a swim"], pts:[[0, 0], [20, 4], [30, 4], [50, 12], [80, 12], [120, 0]] }),
    4:() => ({ tab:4, kind:"step", g:"two", k:2, h1:6, slow:1, T:9 }),
    5:() => ({ tab:5, kind:"one", id:"pay", m:28, n:4 })
  };
  const walky = q => q.tab === 1 || q.tab === 2;
  function derive(q){
    if(q.tab === 2 && q.kind === "can") return Object.assign({ can:true }, canFacts(q));
    if(walky(q)){ const F = walkFacts(q); return Object.assign(F, { story:walkStory(q), opts:q.tab === 1 ? walkChoices(q) : null, max:F.pts ? Math.max(...F.pts.map(p => p[1])) : 9 }); }
    if(q.tab === 3) return tripFacts(q);
    if(q.tab === 4) return Object.assign(glassFacts(q), { opts:q.kind === "which" ? q.opts : fillChoices(q) });
    return rateFacts(q);
  }
  /* four graphs, one of which nobody could walk: it goes straight up, or back in time */
  const CANT = {
    wall:{ pts:[[0, 2], [4, 2], [4, 8], [10, 8]], at:4, why:"in the middle of the jump" },
    loop:{ f:true, pts:Array.from({ length:41 }, (_, i) => { const a = Math.PI - i / 40 * 2 * Math.PI; return [5 + 3.6 * Math.cos(a), 5 + 3.4 * Math.sin(a)]; }), at:5 },
    zed:{ pts:[[0, 1], [6.5, 4], [3.5, 6.4], [10, 9.4]], at:5 },
    hook:{ f:true, pts:Array.from({ length:41 }, (_, i) => { const a = -Math.PI / 2 + i / 40 * Math.PI; return [1.2 + 6.4 * Math.cos(a), 5 + 3.8 * Math.sin(a)]; }), at:4 }
  };
  const CAN = {
    flat:{ pts:[[0, 6], [10, 6]], s:"stands still, 6 m from home, the whole time" }, steep:{ pts:[[0, 0], [2.5, 9], [10, 9]], s:"runs 9 m in the first few seconds, then stops" },
    zig:{ pts:[[0, 1], [2.5, 8], [5, 2], [7.5, 9], [10, 3]], s:"goes out and back, twice" }, bend:{ f:true, pts:Array.from({ length:21 }, (_, i) => [i / 2, i * i / 44]), s:"starts slowly and gets faster and faster" },
    down:{ pts:[[0, 9], [10, 0]], s:"starts 9 m away and walks home at a steady speed" }, slowd:{ f:true, pts:Array.from({ length:21 }, (_, i) => [i / 2, 9 - Math.pow(20 - i, 2) / 44.5]), s:"sets off quickly, then slows down" },
    steps:{ pts:[[0, 0], [2, 3], [4, 3], [6, 6], [8, 6], [10, 9]], s:"walks a little, stops, walks a little, stops" }
  };
  function canFacts(q){
    const L = q.four.map(id => Object.assign({ id, no:!!CANT[id] }, CANT[id] || CAN[id])), bad = L.findIndex(x => x.no), b = L[bad], ys = [];
    /* every height on the impossible graph at its worst moment */
    for(let i = 1; i < b.pts.length; i++){ const a = b.pts[i - 1], c = b.pts[i]; if(Math.abs(a[0] - c[0]) < 1e-9){ if(Math.abs(a[0] - b.at) < 1e-9) ys.push(a[1], c[1]); } else if((a[0] - b.at) * (c[0] - b.at) <= 0){ const y = a[1] + (c[1] - a[1]) * (b.at - a[0]) / (c[0] - a[0]); if(!ys.some(z => Math.abs(z - y) < .05)) ys.push(y); } }
    return { L, bad, at:b.at, ys:ys.sort((p, r) => p - r), X:CLOCK };
  }
  function makeCan(){ return { kind:"can", who:pick(NAMES), four:shuffle([pick(Object.keys(CANT))].concat(shuffle(Object.keys(CAN)).slice(0, 3))) }; }
  function makeQ(t, set){
    const q = t === 1 ? makeWalk(set.k1) : t === 2 ? (set.k2 === "can" || set.k2 === "mix" && Math.random() < .2 ? makeCan() : makeWalk(set.k2 === "mix" ? pick(["one", "stop", "back", "back", "change", "curve"]) : set.k2)) : t === 3 ? makeTrip(set.k3) : t === 4 ? makeFill(set.k4) : makeRate(set.k5, set.sub);
    return Object.assign(q, { tab:t });
  }
  function okQ(q){ return walky(q) && q.kind !== "can" ? okWalk(q) : { ok:true }; }
  function qSig(q){ return JSON.stringify([q.tab, q.kind, q.curve, q.s0, q.parts, q.four, q.pts, q.lines, q.g, q.k, q.h1, q.T, q.rs, q.id, q.m, q.m2]); }
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    if(q.tab === 5) return q.kind === "tax" ? ["MA5-RAT-P-02", "Path: analyse the relationship between graphs and variable rates of change", true] : ["MA5-LIN-C-02", "Core: interpret the gradient; recognise and describe linear relationships in real-life contexts"];
    if(q.tab === 4 && q.g !== "cyl") return ["MA5-RAT-P-02", "Path: analyse and construct graphs of rates of change", true];
    if(q.tab === 4) return ["MA5-LIN-C-02", "Core: recognise and describe linear relationships in real-life contexts"];
    if(q.curve) return ["MA5-RAT-P-02", "Path: analyse the relationship between graphs and variable rates of change", true];
    return ["MA4-RAT-C-01", "Core: interpret and construct distance–time graphs"];
  }

  /* ================= relate/stage.js: the step story on a board (shared by the Linear and Non-linear series) =================
     Included inside a tool's own function, after util.js. The tool has already set:
       STORE, TABS, SET0 (its settings), TAG {tab: name}, DEFQ {tab: () => question}
     and supplies these functions (anywhere in the same function):
       derive(q) → R · makeQ(tab, set) · okQ(q) → {ok, msg} · qSig(q)
       stepsFor(add, q, R, set)   adds the steps: add(id, title, tip, { dur, lin, w, ask, say, side, view })
            ask = { q, opts:[[value, words, svg?]], ok, also, why:{value: words}, hold, board }   also: [values] other choices that are right too; hold: the choice is only judged later; board: G.hits on the board answer it too
            w = lines of the working: "html", SENT("a sentence"), { h | sent (or a function), ans, tab, end:show at the end of an even step, gate:"id" show once that question is answered, until:"id" }
            say = "a statement"   side(k, e) → html of a live card   lin: play at an even speed (a walk, a tap)
       sceneRaw(k) → sprites      a pure function of step k and G.e (0 to 1), so Back plays every move in reverse
       cardParts() → { t, s, slot, fig, note, ic }   the question card (ic: its own picture in the corner, 24 × 24 lines)
       onAct(act, value)          a button on a card (votes are handled here)
       onVote(id, value, first)   if the tool has one: a choice was made on step id (first: for the first time), so the board can show the answer
       liveOn(), handDown(p, e), handMove(p, e), handUp(), handOver(p) → cursor class   hands on the board
       runStep(dt)                while S.run is set, called every frame with the milliseconds gone; return false to stop
       dynText(key) → html        text inside a card that changes while something runs (data-dyn="key")
       canOwn(tab), ownForm(tab) → { title, html, note }, ownWire(tab), ownParse(tab) → { q } or { err }
       paintRows(tab)             which settings show
       onDraw()                   if the tool has one: called each time the board has been drawn (a table laid over the board, as in Same Graph, Different Story)
     ================= */
  const S = { set:Object.assign({ tab:TABS[0] }, SET0), q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, run:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- the steps ---------------- */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  const curId = () => idAt(S.step);
  function buildSteps(){
    const st = [], add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    stepsFor(add, S.q, S.R, S.set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i }, typeof x === "string" ? { h:x } : x))));
  }
  /* the words under the board: a held choice is judged when the step with verdict:"pred" is reached */
  const tipOf = s => typeof s.tipNow === "function" ? NB(s.tipNow()) : s.tip;

  /* ---------------- the board: sizes, colours ---------------- */
  const G = { W:800, H:500, u:16, e:1, card:false, wide:true, cw:280, hits:[], handles:[] };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", grid:"#e2e8f0", gridS:"#eef2f7",
    ans:"#15803d", unk:"#db2777", red:"#dc2626", start:"#1d4ed8", step:"#c2410c", stepF:"rgba(249,115,22,.16)", times:"#6d28d9", teal:"#0d9488", tealD:"#0f766e", water:"#0284c7", waterD:"#0369a1", live:"#7c3aed", hi:"#fef08a" };
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; _{2} below the line, as in log_{2}; ~x~ italic; √{21} a root */
  const CC = { b:COL.start, o:COL.step, p:COL.times, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.tealD, r:COL.red, w:COL.waterD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(280, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    if(W !== G.W || H !== G.H || fz !== G.fz) REST.clear();
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);
    G.wide = false; G.cw = 0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const CODE = /^\[[bopegmktrw]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup === -1){ out += `<tspan dy="${up ? ".68em" : ".2em"}" font-size=".66em"${col ? ` fill="${CC[col]}"` : ""}${/~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan><tspan dy="-.132em">\u200b</tspan>`; up = false; }
      else if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}${!it && /~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "_" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), -1); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      if(c === "√" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i), f = col ? ` fill="${CC[col]}"` : ""; out += `<tspan${up ? ` dy=".317em"` : ""}${f} style="font-family:var(--uiFont)">√</tspan><tspan${f} style="text-decoration:overline">${esc(src.slice(i + 2, j))}</tspan>`; up = false; i = j + 1; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "").replace(/√\{([^}]*)\}/g, "√$1");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/[\^_]\{[^}]*\}/g, ""), sup = (plain(s).match(/[\^_]\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      MC.font = `${ui ? 850 : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100;
      if(!(w1 > 0)) w1 = main.length * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- sprite makers (screen points) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const plS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:3, o:1, z:1 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const linS = (k, p, q, c, o) => Object.assign({ t:"lin", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.4, h0:false, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3 }, o || {});
  const hdlS = (k, p, c, r) => ({ t:"hdl", k, x:p[0], y:p[1], r:r || G.u * .6, c:c || COL.step, o:1, z:4 });
  const dotS = (k, p, c, r, o) => Object.assign({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:3 }, o || {});
  const rawS = (k, svg, o) => Object.assign({ t:"raw", k, svg, o:1, z:1 }, o || {});

  /* ---------------- labels never collide ----------------
     A label may have other places to go (alts); the first free one is taken. While a step plays, a label glides from the
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it.
     One with drop:true is left out when every place it could go is taken: for a label the page says somewhere else too. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), dx = s.a === "start" ? w / 2 : s.a === "end" ? -w / 2 : 0, xc = s.x + dx;
    const x = clamp(xc, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .24), p = s.bg ? fs * .3 : 0;
    return { x:x - dx, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [], lines = [], nums = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if((s.t === "ln" || s.t === "lin") && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u && s.sw >= 1.8) lines.push(s);
      if(s.t === "pl" && !s.soft) for(let i = 1; i < s.pts.length; i++){ const a = s.pts[i - 1], b = s.pts[i]; lines.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1] }); }
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
      if(s.keep) placed.push(s.keep);
      if(s.lines) lines.push(...s.lines);
      if(s.t === "nums") s.list.forEach(n => { const w = txW(n.h, s.fs), x = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), g = s.fs * .3; nums.push({ x0:x - g, x1:x + w + g, y0:n.y - s.fs * .55, y1:n.y - 1 }); });
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && liveOn();
    T.forEach(s => { if(s.fix) placed.push(boxOf(s)); });
    const F = T.filter(s => !s.fix).sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    F.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0);
        if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.x0 < G.rc.x0 - 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 160;
        placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; });
        lines.forEach(q => { if(onLine(q, b)) score += 14; });
        nums.forEach(q => { if(hitB(q, b)) score += 9; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000; if(s.bad && s.drop) s.o = 0;
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending the step before into this one ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now.
     fi / fo on a sprite: when it fades in or out */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k)), O = s => s.o == null ? 1 : s.o;
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4);
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h && !l.own){
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls, bg:l.bg, a:l.a });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (l.t === "pg" && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(l.t === "tx" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  /* a step at rest, kept until something changes */
  const REST = new Map();
  function sceneAt(k){
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;
    /* an evenly played step still fades its new parts in quickly */
    return blend(A, B, L, ST[k].lin ? seg(e, 0, ST[k].lin === true ? .25 : ST[k].lin) : e);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(x)} ${f1(y)})"` : "";
    const t = tsp(h), T = (k, col) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${k ? " halo" : ""}" fill="${col || c}" opacity="${op.toFixed(3)}"${tr}>${t}</text>`;
    /* in several parts, such as f(x): the white edge of one part would cover the end of the one before, so all the edges go down first */
    return halo && t.indexOf("<tspan", 1) > 0 ? T(1, "#fff") + T(0) : T(halo);
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "pl": return !s.pts || s.pts.length < 2 ? "" : `<polyline points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linejoin="round" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 1) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = Math.min(u * .56, L * .5), w = hl * .46;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        const i0 = s.h0 === false ? 0 : hl * .8, i1 = s.h1 === false ? 0 : hl * .8;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * i0)}" y1="${f1(s.y1 + d[1] * i0)}" x2="${f1(s.x2 - d[0] * i1)}" y2="${f1(s.y2 - d[1] * i1)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>${i1 ? tip(s.x2, s.y2, 1) : ""}${i0 ? tip(s.x1, s.y1, -1) : ""}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || s.c}" stroke="${s.fill ? s.c : "#fff"}" stroke-width="${s.fill ? 2.6 : 1.8}" ${op}/>`;
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink, a = s.a || "middle";
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bg && s.h){ const b = boxOf(s); bg = `<rect x="${f1(b.x0)}" y="${f1(b.y0 - fs * .04)}" width="${f1(b.x1 - b.x0)}" height="${f1(b.y1 - b.y0 + fs * .08)}" rx="${f1(fs * .34)}" fill="${s.bg}" stroke="${s.bc || "none"}" stroke-width="1.4" ${op}/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h) return bg + oneText(s.x, s.y, s.h2, fs, a, cls, c, o * (1 - seg(s.mix, 0, .5)), !s.bg, s.rot) + oneText(s.x, s.y, s.h || "", fs, a, cls, c, o * seg(s.mix, .5, 1), !s.bg, s.rot);
        return bg + oneText(s.x, s.y, s.h, fs, a, cls, c, o, !s.bg && s.halo !== false, s.rot);
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
      /* axis numbers: one gives way while a little label (fix and bg) or a pill (hide) sits on it */
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
    }
    return "";
  }
  let lastSvg = "", chips = [];
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one.
     A tool can set G.numGap below 0, so that a number gives way before a label touches it (it is 2 when nothing is said) */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : G.numGap == null ? 2 : G.numGap; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    chips = chipsOf(sp);
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.sp = sp; G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: questions, statements, live cards ---------------- */
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body, cls) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, cls == null ? "sayC" : cls) } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  /* a question can have more than one right answer (also) */
  const rightA = (a, v) => v === a.ok || !!(a.also && a.also.includes(v));
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : rightA(a, o) ? " ok" : o === v ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${rightA(a, v) ? " good" : ""}">${NB(a.why[v])}</div>` : "";
      out.push(sayIt("ask", a.q, body + (G.wide ? why : ""), ""));
    }
    else if(st.side) out.push({ key:st.sideKey || "side", place:"side", live:true, html:cardWrap(st.side(k, e)) });
    else if(st.say) out.push(sayIt("say", "", `<div class="sayT">${NB(typeof st.say === "function" ? st.say() : st.say)}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : easeOf(k)(S.pr), quick = ST[k] && ST[k].lin;
    const now = ovFor(k, prog), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [], same = (x, o) => x.key === o.key && (x.html === o.html || x.live && o.live);
    now.forEach(o => { const w = was.find(x => same(x, o)); want.push([o, w ? 1 : quick ? seg(prog, .02, .1) : seg(prog, .35, 1), o.key]); });
    was.forEach(o => { if(!now.some(x => same(x, o))) want.push([o, 1 - (quick ? seg(prog, 0, .06) : seg(prog, 0, .35)), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        /* a button that was pressed keeps the focus when its card is painted again */
        const f = el.contains(document.activeElement) ? document.activeElement : null, fk = f && f.dataset ? [f.dataset.act, f.dataset.v] : null;
        el.innerHTML = o.html; el.dataset.sig = o.html; el.fitId = "";
        if(fk && fk[0]){ const n = [...el.querySelectorAll("[data-act]")].filter(x => x.dataset.act === fk[0]), m = n.find(x => x.dataset.v === fk[1]) || n[0]; if(m && !m.disabled) m.focus({ preventScroll:true }); }
      }
      const style = o.place === "top" ? `left:6px;right:6px;top:${(u * .3).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:6px;right:6px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
      el.querySelectorAll("[data-dyn]").forEach(d => { const h = dynText(d.dataset.dyn, d); if(h != null && d.dataset.now !== h){ d.innerHTML = h; d.dataset.now = h; } });
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  /* room for what sits beside the picture: the right-hand column on a wide board, a strip on a narrow one */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 12).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .7; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 }; const r = {};
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add, q, R, set){
    if(q.tab === 1) stepsWalk(add, q, R, set);
    else if(q.tab === 2) (q.kind === "can" ? stepsCan : stepsMatch)(add, q, R, set);
    else if(q.tab === 3) (q.kind === "two" ? stepsPair : q.kind === "real" ? stepsReal : stepsTrip)(add, q, R, set);
    else if(q.tab === 4) (q.kind === "which" ? stepsWhich : stepsFill)(add, q, R, set);
    else (q.kind === "two" ? stepsTwo : q.kind === "tax" ? stepsTax : stepsRate)(add, q, R, set);
  }
  const SPD = 560;   /* milliseconds of film for each second of a walk */
  const T_ = (v, per) => `<b class="cT">${v}</b>${per ? " " + per : ""}`;

  /* ---------------- tab 1: the walk, then its graph ---------------- */
  function stepsWalk(add, q, R, set){
    const who = q.who, P = R.parts, n = P.length, go = p => p.v > 0 ? "away" : p.v < 0 ? "back" : "stop";
    add("see", "The walk, from above", `Watch ${who} on the street. Two things are changing. What are they?`, { dur:R.T * SPD + 500, lin:.05, side:storyCard });
    if(set.pred) add("pred", "Predict", `Which graph will show how far ${who} is from home as time goes by? Choose before it is drawn.`, { ask:{ q:"Which graph will it be?", hold:true, ok:"right", opts:R.opts.map(o => [o.id, "", miniGraph(o)]) }, w:[SENT("Two things change: the time, and the distance from home.", { until:"p0" })] });
    add("turn", "Turn the street on its end", `Home is at the bottom now, so higher up means further from home. Time runs across: one square for each second.`, { dur:2300, say:"Up the side: how far from home. Along the bottom: how much time has gone by." });
    if(q.curve){
      const grow = q.curve === "fast";
      add("p0", grow ? "Faster and faster" : "Slower and slower", grow ? `Each step up is bigger than the one before: +1, then +3, then +5. The line bends upwards.` : `Each step up is smaller than the one before: +5, then +3, then +1. The line flattens out.`, { dur:R.T * SPD * 1.5, lin:true, side:storyCard, w:[recW(), SENT(grow ? "Same time each step, but a bigger distance: getting faster." : "Same time each step, but a smaller distance: getting slower.", { end:true, until:"live" })] });
      add("say", "What the graph says", `Where the line is steepest, ${who} is moving fastest.`, { side:sayCard });
      add("when", `When is ${who} fastest?`, `Look for the steepest part of the line, not the highest.`, { ask:{ q:`When is ${who} moving fastest?`, ok:grow ? "end" : "start", opts:[["start", "at the start"], ["mid", "in the middle"], ["end", "at the end"], ["same", "the same all the way"]], why:{ start:grow ? "The line is nearly flat at the start: slow." : "Yes: the line is steepest at the start.", mid:grow ? "It is steeper still at the end." : "It was steeper at the start.", end:grow ? "Yes: the line is steepest at the end." : "The line is nearly flat at the end: slow. It is high there, but high means far from home, not fast.", same:"The same speed all the way would be a straight line." } } });
    } else {
      P.forEach((p, i) => {
        const g = go(p), prev = i && P[i - 1], v = Math.abs(p.v), num = n === 1 ? "" : `Part ${i + 1}: `;
        const t = num + (n === 1 ? (g === "away" ? "walking away" : "walking home") : g === "away" ? (i ? "further away" : "away from home") : g === "stop" ? "standing still" : "back towards home");
        const tip = g === "stop" ? `Time goes on, but the distance stays the same: +0 each second. The line goes straight across.`
          : g === "back" ? `Each second ${who} is ${v} m closer to home, so the line comes down ${v} m each second.`
          : prev && prev.v > 0 ? `Now ${v} m each second instead of ${prev.v} m: the line is ${v > prev.v ? "steeper" : "less steep"}.`
          : `Stand up the distance after each second. Each one is ${v} m taller than the one before, so the tops make a straight line.`;
        const sec = `${i === 0 ? "First" : i === n - 1 ? "Last" : "Next"} ${p.d === 1 ? "second" : SEC(p.d)}`;
        add("p" + i, cap(t), tip, { dur:p.d * SPD + 200, lin:.08, side:storyCard, part:i, w:(i === 0 ? [recW()] : []).concat([SENT(`${n === 1 ? "Every second" : sec}: <span class="cStep">${g === "stop" ? "+0" : signed(p.v)} m${n === 1 ? "" : " each second"}</span>, ${g === "stop" ? "a flat line." : "a straight line " + (g === "back" ? "down." : "up.")}`, { end:true, until:"live" })]) });
      });
      add("say", "What the graph says", `Up is away from home, flat is standing still, down is coming back. The steeper the line, the faster the walk.`, { side:sayCard });
      const w = whatIf(q); if(set.what && w){
        add("if", "What if…?", `Picture the new line before it is drawn.`, { ask:{ q:`What if ${who} did part ${w.i + 1} at ${w.v2} m each second, not ${w.v} m?`.replace("did part 1 ", n === 1 ? "walked " : "did part 1 "), ok:w.v2 > w.v ? "steep" : "flat", opts:[["steep", "That line would be steeper"], ["flat", "That line would be less steep"], ["long", "Just as steep, but longer"], ["up", "Just as steep, but higher up"]], why:{ steep:w.v2 > w.v ? `Yes: up ${w.v2} m each second, not ${w.v} m.` : `Slower means fewer metres each second, so less steep.`, flat:w.v2 < w.v ? `Yes: only ${w.v2} m up each second.` : `Faster means more metres each second, so steeper.`, long:"The speed is how steep the line is, so a new speed changes the steepness.", up:`${who} starts from the same place, so the line starts in the same place.` } } });
        add("ifs", w.v2 > w.v ? "Faster is steeper" : "Slower is less steep", `${w.v2} m each second instead of ${w.v} m: the same distance takes ${SEC(r6(w.dist / w.v2))} instead of ${SEC(w.d)}.`, { dur:1700, say:`Same start, same distance. ${w.v2 > w.v ? "Faster" : "Slower"} means ${w.v2 > w.v ? "steeper" : "less steep"}: the steepness of the line is the speed.` });
      }
    }
    add("live", "Your turn", `Walk a graph of your own: move the walker to a starting place, press Go, then walk. Or set the speed.`, { side:liveCard, sideKey:"live" });
  }
  /* a different speed for the first moving part (away), whole numbers only */
  function whatIf(q){
    const F = walkFacts(q), i = F.parts.findIndex(p => p.v > 0); if(i < 0) return null;
    const p = F.parts[i], v = p.v, d = p.p1 - p.p0, v2 = v === 1 ? 2 : 1;
    return p.t0 + d / v2 > CLOCK ? null : { i, v, v2, d:p.d, dist:d, t0:p.t0, p0:p.p0, p1:p.p1 };
  }

  /* ---------------- tab 2: from the graph to the walk ---------------- */
  function stepsMatch(add, q, R, set){
    const who = q.who, P = R.parts, n = P.length, s0 = R.f(0), end = R.f(R.T);
    const place = v => v === 0 ? "at home" : `${vs(v)} m from home`, W = v => v === 0 ? "stand still" : `walk ${v > 0 ? "away" : "back"} ${Math.abs(v) >= 3 ? "fast" : Math.abs(v) === 2 ? "quickly" : "slowly"}`;
    const starts = [...new Set([s0, end, s0 === 0 ? 5 : 0, R.T <= STREET && isInt(R.T) ? R.T : 10, 10])].slice(0, 3);
    add("start", "Where does the walk start?", `The left-hand end of the line is the start: 0 seconds.`, { ask:{ q:"Where does the walk start?", ok:String(s0), opts:starts.sort((a, b) => a - b).map(v => [String(v), place(v)]), why:Object.assign(Object.fromEntries(starts.map(v => [String(v), "Look at the left-hand end of the line, above 0 seconds."])), { [String(end)]:`That is where it ends, at ${vs(R.T)} seconds.` }, { [String(s0)]:`Yes: at 0 seconds the line is at ${vs(s0)} m.` }) }, w:[SENT(`Start ${place(s0)}.`, { gate:"start", until:"live" })] });
    if(q.curve) add("q0", "What does the walker do?", `Is the line equally steep all the way along?`, { ask:{ q:"How would you walk this line?", ok:q.curve, opts:[["even", "away from home at a steady speed"], ["fast", "away from home, faster and faster"], ["slow", "away from home, slower and slower"], ["hill", "up a hill"]], why:{ even:"A steady speed would be a straight line.", fast:q.curve === "fast" ? "Yes: gentle at first, then steeper and steeper." : "This line is steepest at the start, not the end.", slow:q.curve === "slow" ? "Yes: steep at first, then nearly flat." : "This line is steepest at the end, not the start.", hill:"The graph isn’t a picture of the ground. Up means further from home." } }, w:[SENT(q.curve === "fast" ? "Walk away: slowly at first, then faster and faster." : "Walk away: quickly at first, then slower and slower.", { gate:"q0", until:"live" })] });
    else P.forEach((p, i) => {
      const v = p.v, alt = v === 0 ? [1, -1, 2] : [0, -v, Math.abs(v) === 1 ? 2 * Math.sign(v) : Math.sign(v)], lab = x => set.words === "num" ? `${W(x)}${x ? `, ${PACE(x)}` : ""}` : W(x);
      const opts = [...new Set([v].concat(alt))].sort((a, b) => b - a), why = {};
      opts.forEach(x => { why[x] = x === v ? (v ? `Yes: ${Math.abs(v)} m ${v > 0 ? "further from home" : "closer to home"} each second.` : "Yes: time goes by and the distance stays the same.") : x === 0 ? "Standing still is a flat line." : v === 0 ? "The line is flat here: the distance doesn’t change." : Math.sign(x) !== Math.sign(v) ? `The line goes ${v > 0 ? "up: further from home" : "down: closer to home"}.` : `Right way, wrong speed: count how far the line goes ${v > 0 ? "up" : "down"} in one second.`; });
      add("q" + i, n === 1 ? "What does the walker do?" : `Part ${i + 1}`, `Go across one second. How far does the line go up or down?`, { part:i, ask:{ q:n === 1 ? "How would you walk this line?" : `How would you walk part ${i + 1}?`, ok:String(v), opts:opts.map(x => [String(x), lab(x)]), why }, w:[SENT(`${n > 1 ? `Part ${i + 1}: ` : ""}${v ? `${cap(W(v))}, <span class="cStep">${PACE(v)}</span>` : `${cap(W(v))}: <span class="cStep">+0</span>`}, for ${SEC(p.d)}.`, { gate:"q" + i, until:"live" })] });
    });
    add("live", "Now walk it", `Move the walker to the start, press Go, and keep your line on the dashed one.`, { side:liveCard, sideKey:"live", w:[recW()] });
    add("best", "A perfect walk", `Watch the walker keep to the line.${n > 1 ? " Look at the moments where the speed changes." : ""}`, { dur:R.T * SPD * 1.25 + 300, lin:.05, side:storyCard });
  }
  function stepsCan(add, q, R, set){
    add("can", "Which one is impossible?", `Three of these are walks. Nobody could walk the other one. Which is it, and why?`, { ask:{ q:"Which graph can nobody walk?", ok:String(R.bad), board:true, opts:R.L.map((x, i) => [String(i), `Graph ${"ABCD"[i]}`]), why:Object.fromEntries(R.L.map((x, i) => [String(i), x.no ? "Yes. Let’s see why." : `Someone could: a person who ${x.s}.`])) } });
    add("why", "Where is the walker?", `Run a line up from ${vs(R.at)} seconds. It meets the graph in more than one place.`, { dur:2600, say:`At ${vs(R.at)} seconds the walker would be ${listAnd(R.ys.slice(0, 1).concat(R.ys.slice(-1)).map(y => vs(y, 1) + " m"))} from home at the same time.`, w:[SENT(`At ${vs(R.at)} seconds: ${listAnd(R.ys.map(y => vs(y, 1) + " m"))} from home?`)] });
    add("rule", "One place at a time", `At any moment a walker is in one place, so a line straight up from the time axis meets the graph once.`, { say:"Slow, fast, still or back again: all fine. But never two places at one time, and never back in time.", w:[SENT("One moment, one place.", { ans:true })] });
    add("live", "How steep can you go?", `Try to walk a line that goes straight up. How close can you get?`, { side:liveCard, sideKey:"live" });
  }

  /* ---------------- tab 3: a trip with units ---------------- */
  const per60 = c => c.per === 60;
  function speedW(c, p){
    if(per60(c)){ const k = 60 / p.dt; return p.dt === 60 ? [{ h:tabX([[`60 min`, `${vs(Math.abs(p.dd))} km`]]) }] : [{ h:tabX([[`${vs(p.dt)} min`, `${vs(Math.abs(p.dd))} km`, isInt(k) ? `× ${vs(k)}` : `÷ ${vs(p.dt)}, × 60`], [`60 min`, `${vs(p.v)} km`]]) }]; }
    const one = `1 ${c.ta}`; return [{ h:tabX(p.dt === 1 ? [[one, `${vs(Math.abs(p.dd))} ${c.da}`]] : [[`${vs(p.dt)} ${c.ta}`, `${vs(Math.abs(p.dd))} ${c.da}`, p.dt < 1 ? `× ${vs(1 / p.dt)}` : `÷ ${vs(p.dt)}`], [one, `${vs(p.v)} ${c.da}`]]) }];
  }
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const timeW = (c, v) => `${vs(v)} ${v === 1 ? c.tn.slice(0, -1) : c.tn}`;
  const spd = (c, v) => `${vs(v)} ${c.su}`;
  function stepsTrip(add, q, R, set){
    const c = R.c, who = q.who, P = R.lines[0].parts, mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], long = mv.slice().sort((a, b) => b.dt - a.dt)[0], high = mv.slice().sort((a, b) => Math.max(b.d0, b.d1) - Math.max(a.d0, a.d1) || a.i - b.i)[0];
    const still = P.find(p => !p.dir), home = P.find(p => p.dir < 0), A = axOf(R), un = v => `${vs(v)} ${c.da}`, tm = v => timeW(c, v), lone = mv.filter(p => p.v === top.v).length === 1;
    add("axes", "Read the axes first", `Across is time, in ${c.tn}: one square is ${vs(A.xg)}. Up is the distance from home, in ${c.dn === "km" ? "kilometres" : "metres"}: one square is ${vs(A.yg)}.`, { say:`One square across: ${tm(A.xg)}. One square up: ${un(A.yg)}.` });
    if(still) add("still", `What is happening in part ${still.n}?`, `The line goes across but not up or down. What is changing, and what isn’t?`, { ask:{ q:`What is ${who} doing in part ${still.n}?`, ok:"stop", opts:shuffle([["flat", c.flat], ["stop", "stopped"], ["even", `${c.ing} at a steady speed`]]), why:{ stop:`Yes: time goes by, and ${who} is still ${un(still.d0)} from home.`, flat:`A flat line isn’t a flat road. ${who} is still ${un(still.d0)} from home ${tm(still.dt)} later.`, even:`At a steady speed the distance would keep changing. Here it stays at ${un(still.d0)}.` } } });
    if(mv.length > 1 && lone) add("fast", "Which part is fastest?", `Click the part of the graph where ${who} is going fastest.`, { ask:{ q:`Where is ${who} fastest?`, board:true, ok:top.n, opts:mv.map(p => [p.n, `Part ${p.n}`]), why:Object.fromEntries(mv.map(p => [p.n, p === top ? "Yes: the steepest part." : p === high ? "That part is the highest: the furthest from home. Fastest means steepest." : p === long ? "That part takes the longest. Fastest means steepest." : "Another part is steeper."])) } });
    add("speed", `How fast is part ${top.n}?`, `Go across, then up: ${un(Math.abs(top.dd))} in ${tm(top.dt)}. ${per60(c) ? "How far would that be in 60 minutes?" : `How far is that in 1 ${c.tn.slice(0, -1)}?`}`, { stair:top.i, w:[SENT(`Part ${top.n}${mv.length > 1 && lone ? ", the steepest" : ""}`)].concat(speedW(c, top)).concat([{ h:`Speed ${NB(spd(c, top.v))}`, ans:true }]) });
    if(home && home !== top) add("home", "Coming home", `Part ${home.n} goes down because ${who} is getting closer to home. It’s still a speed: ${un(Math.abs(home.dd))} in ${tm(home.dt)}.`, { stair:home.i, w:[SENT(`Part ${home.n}, coming home`)].concat(speedW(c, home)).concat([{ h:`Speed ${NB(spd(c, home.v))}`, ans:true }]) });
    const tot = R.total, fin = P[P.length - 1].d1, opts = [...new Set([tot, R.D, fin])];
    if(opts.length > 1 && tot !== fin) add("far", "How far altogether?", `Distance from home isn’t the same as distance travelled. Follow every part of the trip.`, { ask:{ q:`How far does ${who} ${c.vb} altogether?`, ok:String(tot), opts:opts.sort((a, b) => a - b).map(v => [String(v), un(v)]), why:{ [String(tot)]:`Yes: ${mv.map(p => vs(Math.abs(p.dd))).join(" + ")} = ${un(tot)}.`, [String(R.D)]:`That is the furthest ${who} gets from home.`, [String(fin)]:`That is how far from home ${who} is at the end.` } }, w:[SENT(() => `Altogether: ${mv.map(p => vs(Math.abs(p.dd))).join(" + ")} = ${un(tot)}`, { gate:"far" })] });
    if(set.avg) add("avg", "Average speed", `Total distance, shared evenly over the total time, stops included: ${un(tot)} in ${tm(R.T)}.`, { w:[SENT("Average speed for the whole trip")].concat(speedW(c, { dt:R.T, dd:tot, v:tot / R.T * c.per })).concat([{ h:`Average ${NB(spd(c, tot / R.T * c.per))}`, ans:true }]) });
    const h = whenLevel(R); if(h){ const ts = whenAt(R.lines[0], h); add("when", `When is ${who} ${un(h)} from home?`, `Run a line across at ${un(h)}. Every time it meets the graph, ${who} is ${un(h)} from home.`, { level:h, ask:{ q:`How many times is ${who} exactly ${un(h)} from home?`, ok:String(ts.length), opts:["1", "2", "3"].map(n => [n, n === "1" ? "once" : n === "2" ? "twice" : "3 times"]), why:Object.assign(Object.fromEntries(["1", "2", "3"].map(n => [n, +n < ts.length ? "Keep going across: the level line meets the graph again later." : "Count the places where the level line meets the graph."])), { [String(ts.length)]:`Yes: at ${listAnd(ts.map(t => vs(t)))} ${c.tn}.` }) } }); }
    add("live", "Explore the trip", `Drag the marker along the time axis. Where is ${who}, and how fast?`, { side:tripCard, sideKey:"trip" });
  }
  /* a height that the graph reaches at friendly times, more than once if it can */
  function whenLevel(R){
    const A = axOf(R), L = R.lines[0], C = []; for(let d = A.yg; d < R.D; d += A.yg) C.push(r6(d));
    const ok = C.map(d => ({ d, t:whenAt(L, d) })).filter(x => x.t.length > 1 && x.t.length < 4 && x.t.every(t => isInt(t / (R.c.tn === "hours" ? .25 : 1))) && !L.parts.some(p => !p.dir && Math.abs(p.d0 - x.d) < 1e-9));
    return ok.length ? ok[Math.floor(ok.length / 2)].d : null;
  }
  function stepsPair(add, q, R, set){
    const c = R.c, [a, b] = q.who, [La, Lb] = R.lines, X = meetOf(R), same = q.way === "same", un = v => `${vs(v)} ${c.da}`, tm = v => timeW(c, v);
    const pa = La.parts.find(p => p.dir), pb = Lb.parts.find(p => p.dir), quick = pa.v > pb.v ? a : b;
    if(same) add("first", "Who leaves first?", `A flat line at 0 ${c.da} means still at home.`, { ask:{ q:"Who leaves home first?", ok:"a", opts:[["a", a], ["b", b], ["s", "They leave together"]], why:{ a:`Yes: ${a}’s line goes up straight away. ${b} is still at home for ${tm(pb.t0)}.`, b:`${b}’s line stays at 0 until ${tm(pb.t0)}.`, s:`${b}’s line stays at 0 until ${tm(pb.t0)}.` } } });
    else add("first", "Where do they start?", `Look at 0 ${c.tn}: one line starts at the bottom, the other at the top.`, { ask:{ q:`Where does ${b} start?`, ok:"far", opts:[["home", "at home"], ["far", `at ${q.to[0]}`], ["mid", "halfway"]], why:{ far:`Yes: ${un(q.D)} from home, then closer and closer.`, home:`${b}’s line starts at ${un(q.D)}.`, mid:`${b}’s line starts at ${un(q.D)}, the whole way.` } } });
    add("quick", "Who is faster?", `Compare how steep the two lines are, not how high they reach.`, { ask:{ q:"Who travels faster?", ok:quick === a ? "a" : "b", opts:[["a", a], ["b", b], ["s", "The same speed"]], why:{ a:quick === a ? `Yes: ${a}’s line is steeper.` : `${b}’s line is steeper.`, b:quick === b ? `Yes: ${b}’s line is steeper${same ? "" : ", even though it goes down"}.` : `${a}’s line is steeper.`, s:"One line is steeper than the other." } }, w:[SENT(a)].concat(speedW(c, pa)).concat([SENT(b)]).concat(speedW(c, pb)).map(x => Object.assign(x, { gate:"quick" })) });
    add("meet", "Where the lines cross", `One point on both lines: the same time and the same distance from home.`, { ask:{ q:"What happens where the lines cross?", ok:"same", opts:shuffle([["same", same ? `${b} catches up with ${a}` : "They pass each other"], ["speed", "They are going at the same speed"], ["road", "Their roads cross there"]]), why:{ same:`Yes: at ${tm(X[0])} they are both ${un(X[1])} from home.`, speed:"The same speed would be equally steep. Here the lines cross because one is steeper.", road:"It’s one road. The graph isn’t a map: they are at the same place at the same time." } }, w:[SENT(`They meet at ${tm(X[0])}, ${un(X[1])} from home.`, { gate:"meet", ans:true })] });
    add("live", "Explore the trips", `Drag the marker along the time axis. How far apart are they?`, { side:tripCard, sideKey:"trip" });
  }
  function stepsReal(add, q, R, set){
    add("axes", "A real run", `Usain Bolt’s 100 m world record, Berlin 2009. Every dot is a real time: one for each 10 m.`, { dur:6400, lin:.04, say:"Across: seconds since the gun. Up: metres from the start line.", w:[recW()] });
    add("even", "Is it a straight line?", `Lay a ruler along the graph in your mind. Is he running at the same speed all the way?`, { ask:{ q:"Is his speed the same all the way?", ok:"slow", opts:[["yes", "Yes, it’s one straight line"], ["slow", "Slower at the start, then nearly steady"], ["tired", "Fast at the start, then slower and slower"]], why:{ yes:"Look at the first 10 m: it takes nearly 2 seconds.", slow:"Yes: the line curves at the start, then it is very nearly straight.", tired:"The first 10 m takes the longest, so the start is his slowest part." } } });
    add("ten", "The same 10 m, again and again", `Every step up is 10 m. The first takes 1.89 s; from 60 m to 70 m takes only 0.81 s. Less time for the same distance is faster, and steeper.`, { stair:"bolt" });
    add("avg", "Average speed", `100 m in 9.58 s. A straight line from start to finish is a runner who keeps the average speed all the way.`, { w:[{ h:tabX([["9.58 s", "100 m", "÷ 9.58"], ["1 s", `${vs(100 / 9.58, 1)} m`]]), after:true }, { h:`Average ${NB(vs(100 / 9.58, 1) + " m/s")}`, ans:true }, SENT(`60 m to 70 m: 10 ÷ 0.81 = ${vs(10 / .81, 1)} m each second, about ${vs(10 / .81 * 3.6, 0)} km/h.`)] });
    add("live", "Explore the run", `Drag the marker. The purple runner keeps the average speed all the way. When does Bolt start to catch up?`, { side:tripCard, sideKey:"trip" });
  }

  /* ---------------- tab 4: water at a steady rate ---------------- */
  function stepsFill(add, q, R, set){
    const g = q.g, own = g === "own", nm = own ? "your glass" : GLASS[g].n, FS = clamp(6200 / R.T, 420, 900);
    if(set.pred) add("pred", "Predict", `The tap runs steadily: the same amount of water every second. How will the height of the water change?`, { ask:{ q:"Which graph will it be?", hold:true, ok:"right", opts:R.opts.map(o => [o.id, "", miniGraph(o)]) } });
    add("fill", "Turn on the tap", `Every second adds the same amount of water. Watch the height of each second’s slice.`, { dur:R.T * FS + 300, lin:.05, side:fillCard, w:[recW()] });
    if(R.line) add("same", "The same step every second", `The sides are straight, so every second’s water is a slice of the same height: ${vs(R.hs[1])} cm.`, { side:fillSay, w:[SENT(`<span class="cStep">+${vs(R.hs[1])} cm</span> every second: a straight line.`, { until:"live" })] });
    else {
      add("slice", "What stays the same?", `Look at the slices in the glass. Each one is a second’s water.`, { ask:{ q:"What is the same about every slice?", ok:"vol", opts:[["high", "its height"], ["vol", "how much water it holds"], ["wide", "its width"]], why:{ vol:"Yes: the tap adds the same amount every second.", high:"Look at the glass: some slices are taller than others.", wide:"Look at the glass: some slices are wider than others." } } });
      add("why", "Why that shape?", fillWords(g) || "Where the glass is narrow, each slice is taller, so the graph is steeper.", { side:fillSay, w:[SENT(R.jump ? `Two straight parts: <span class="cStep">+${vs(R.hs[1])}</span> and <span class="cStep">+${vs(r6(R.hs[R.T] - R.hs[R.T - 1]))}</span> cm each second.` : `The step changes every second, so the line bends.`, { until:"live" })] });
    }
    if(g === "cone") add("half", "Half as deep", `The cone takes ${R.T} seconds to fill. After how many seconds is it half as deep?`, { ask:{ q:"When is the water half as deep as the cone?", ok:"1", opts:[["4", "at 4 seconds"], ["2", "at 2 seconds"], ["1", "at 1 second"]], why:{ 1:"Yes: after 1 of the 8 seconds. A cone filled to half its height holds only an eighth of the water.", 2:"Sooner than that: look at the height after 1 second.", 4:"Half the time isn’t half the height here: the bottom of the cone is so narrow that it fills in a moment." } } });
    add("live", "Shape your own glass", `Drag the sides of the glass. What happens to the graph?`, { side:shapeCard, sideKey:"shape" });
  }
  /* the same question with another glass in it (a glass of two widths keeps the widths turned round) */
  const gz = (q, g) => g === "two" || g === "owt" ? { g, T:q.T, k:q.k || 2, h1:q.h1 ? (q.g === g ? q.h1 : GH - q.h1) : 6 } : { g, T:q.T };
  function stepsWhich(add, q, R, set){
    add("which", "Which glass is it?", `Where is the graph steep? There the water rises quickly. What does that say about the glass?`, { ask:{ q:"Which glass has this graph?", ok:q.g, opts:q.opts.map(g => [g, GLASS[g].s, glassMini(gz(q, g))]), why:Object.fromEntries(q.opts.map(g => [g, g === q.g ? "Yes. Now fill it and see." : fillWhy[g]])) } });
    add("fill", "Fill it and see", `The same amount of water every second. Does the graph follow the line?`, { dur:R.T * clamp(6200 / R.T, 420, 900) + 300, lin:.05, side:fillCard, w:[recW()] });
    add("why", "Why that glass?", fillWords(q.g), { side:fillSay });
    add("live", "Shape your own glass", `Drag the sides of the glass. What happens to the graph?`, { side:shapeCard, sideKey:"shape" });
  }

  /* ---------------- tab 5: what the steepness means ---------------- */
  function stepsRate(add, q, R, set){
    const s = R.s, m = Math.abs(R.m), n = q.n, dn = R.m < 0, y0 = R.f(0), Yv = v => rateY(s, v), each = perOne(s, R.m), start = R.c > 0, nx = rateX(s, n), chg = v => start || dn ? (dn ? MINUS : "+") + Yv(v) : Yv(v);   /* a change from a start value is written with its sign */
    add("axes", "Which two things?", `Across is the ${s.x.n}${/^number of /.test(s.x.n) ? "" : `, in ${s.x.u}`}. Up is the ${s.y.n}${s.y.$ ? ", in dollars" : s.y.u === "%" ? ", as a percentage" : `, in ${s.y.ul || s.y.u}`}. What happens to one as the other goes up?`, { dur:3200, lin:.05, say:`As the ${s.x.n} goes up, the ${s.y.n} goes ${dn ? "down" : "up"}${start ? `. At the start it is ${Yv(R.c)}` : ""}.` });
    add("tri", "Across, then " + (dn ? "down" : "up"), `Go across ${nx}. The line goes ${dn ? "down" : "up"} ${Yv(m * n)}.`, { say:`${cap(nx)}: ${dn ? "down" : "up"} ${Yv(m * n)}.`, w:[{ h:tabX([[rateX(s, n), chg(m * n)]]), until:"one" }] });
    add("one", "For every 1", `Share it equally: ${Yv(m * n)} ÷ ${vs(n)} = ${Yv(m)}. A smaller triangle, the same shape, on the same line.`, { say:`${cap(each)}.`, w:[{ h:tabX([[rateX(s, n), chg(m * n), `÷ ${vs(n)}`], [rateX(s, 1), chg(m)]]) }, { h:`${chg(m)}<span class="un">for every ${s.x.one}</span>`, ans:true }] });
    add("any", "Anywhere on the line", `Slide the triangle along, or make it bigger. It is always ${each}, because the line is straight.`, { say:"Any triangle on a straight line gives the same answer.", w:[SENT(() => { const a = anyTri(R); return `From ${vs(a[0])} to ${vs(a[1])}: ${Yv(m * (a[1] - a[0]))} ÷ ${vs(a[1] - a[0])} = ${Yv(m)}`; })] });
    if(s.no) add("name", `What is the ${Yv(m)}?`, `It isn’t on either axis. It tells how one changes with the other.`, { ask:{ q:`What does the ${Yv(m)} for every ${s.x.one} tell us?`, ok:"is", opts:shuffle([["is", s.is]].concat(s.no.map((x, i) => ["n" + i, x]))), why:{ is:`Yes: ${each}. That is how steep the line is, with its units.`, n0:start ? `Read that from an axis. This is about every ${s.x.one}.` : `That would be read off the ${s.y.n} axis. This is about every ${s.x.one}.`, n1:`That is about the whole graph. This is about every ${s.x.one}.` } }, w:[SENT(() => `${cap(s.is)}: ${each}.`, { gate:"name", ans:true })] });
    if(s.pic) add("pic", "Is this graph a picture?", `This graph really does look like the hill. Most graphs don’t look like the thing they are about. Why does this one?`, { ask:{ q:"Why does this graph look like the hill?", ok:"dist", opts:[["dist", "Both axes are distances"], ["all", "Graphs always look like the thing"], ["steep", "Because the track is steep"]], why:{ dist:"Yes: across is a distance along the ground and up is a height. When one axis is time, the graph can’t be a picture.", all:"A walk along a flat street doesn’t have a flat graph.", steep:"A steep graph can be about anything: pay, water, a heartbeat." } } });
    if(s.up) add("steep", "A steeper line", `Keep the start. What would have to be different for the line to be steeper${dn ? " (falling faster)" : ""}?`, { ask:{ q:`A steeper line would mean…`, ok:"up", opts:shuffle([["up", s.up], ["wx", s.wx], ["st", "a different starting time"]]), why:{ up:"Yes: more for every 1 across.", wx:start && s.id === "phone" ? "That would move the start, not the steepness." : "That would only go further along the same line.", st:"That would move the line, not make it steeper." } } });
    add("live", "Change the steepness", `Drag the end of the line. When is it flat? What would a line going the other way mean?`, { side:rateCard, sideKey:"rate" });
  }
  /* another triangle on the same line: from a to b */
  function anyTri(R){ const X = R.X, st = X <= 3 ? .5 : 1, a = X <= 3 ? 1.5 : Math.max(2, Math.floor(X * .55)); return [a, Math.min(X, a + (X <= 3 ? 1.5 : X <= 6 ? 2 : 3))].map(v => Math.round(v / st) * st); }
  function stepsTwo(add, q, R, set){
    const s = R.s, A = q.first ? R.m : R.m2, B = q.first ? R.m2 : R.m, big = Math.abs(B) > Math.abs(A) ? "B" : "A", Yv = v => rateY(s, v);
    add("look", "Which rate is bigger?", `Two graphs about the same two things. Which one has more ${s.y.n} for every ${s.x.one}?`, { ask:{ q:`Which has more ${s.y.n} for every ${s.x.one}?`, hold:true, ok:big, opts:[["A", "Graph A"], ["B", "Graph B"], ["n", "Can’t tell yet"]] } });
    add("scale", "Read the scales", `Look up the side of each graph. A square on one isn’t worth the same as a square on the other.`, { side:twoCard, w:[] });
    const N = twoN(R); add("each", "The same amount across", `Go across ${rateX(s, N)} on each graph. A goes up ${Yv(A * N)}; B goes up ${Yv(B * N)}. Share each one equally.`, { side:twoCard, w:[SENT(`Graph A: <span class="cStep">${perOne(s, A)}</span>`), SENT(`Graph B: <span class="cStep">${perOne(s, B)}</span>`)] });
    add("same", "On the same axes", `Put both on one graph, and the steeper line is the one with more for every ${s.x.one}.`, { dur:2400, side:twoCard, w:[SENT(`Graph ${big} has the bigger rate.`, { ans:true })] });
    add("live", "Stretch the scale", `Drag the numbers up or down the axis. The line looks steeper or flatter, but does the rate change?`, { side:scaleCard, sideKey:"scale" });
  }
  function stepsTax(add, q, R, set){
    add("axes", "Tax and income", `Across is a year’s taxable income. Up is the tax to pay on it. Real rates for 2026–27 (no Medicare levy or offsets).`, { dur:3400, lin:.05, say:"Taxable income goes up, and so does the tax. Does it go up evenly?" });
    add("half", "$50,000 a year", `Go across to $50,000 and up to the graph: the tax is $5,520.`, { dur:1500, say:"A taxable income of $50,000: $5,520 tax.", w:[{ h:tabX([["$50,000", "$5,520"]], ["income", "tax"]), until:"twice2" }] });
    add("twice", "Twice the income", `If the graph were one straight line through zero, twice the income would be twice the tax.`, { ask:{ q:"What is the tax on $100,000?", hold:true, ok:"c", opts:[["a", "$5,520: the same"], ["b", "$11,040: twice as much"], ["c", "more than twice as much"]] } });
    add("twice2", "Nearly four times the tax", `$100,000 pays $20,520. The line gets steeper as it goes, so doubling one doesn’t double the other.`, { dur:1700, side:taxSay, w:[{ h:tabX([["$50,000", "$5,520"], ["$100,000", "$20,520"]], ["income", "tax"]) }, SENT("Twice the income, nearly four times the tax.")] });
    add("bits", "Three steepnesses", `Each piece is straight, with its own rate: cents of tax for every extra dollar.`, { dur:1500, say:"Nothing on the first $18,200, then 15c for every extra dollar, then 30c. The steepness is the tax on the next dollar.", w:[SENT(`To $18,200: <span class="cStep">0c for every $1</span>`), SENT(`To $45,000: <span class="cStep">15c for every extra $1</span>`), SENT(`To $135,000: <span class="cStep">30c for every extra $1</span>`)] });
    add("live", "Explore the tax graph", `Drag the marker along the income axis. How much of the next dollar goes in tax?`, { side:taxCard, sideKey:"tax" });
  }

  /* =====================================================================
     THE STREET AND THE WALK (tabs 1 and 2)
     Seen from above, so nobody can take the street for a hill. In tab 1 it lies flat, then turns on its end and becomes the
     distance axis: the walker and the pen are always at the same height, and each second's distance is stood up beside the last.
     ===================================================================== */
  /* the little walker, from above: p, heading in degrees (0 = right, 90 = up the board), legs, size */
  function walkerSvg(p, h, ph, s, col, edge){
    const sw = Math.sin(ph * Math.PI * 2) * .3 * s, v = f1;
    return `<g transform="translate(${v(p[0])} ${v(p[1])}) rotate(${(-h).toFixed(1)})">` +
      `<ellipse cx="${v(s * .1 + sw)}" cy="${v(-.26 * s)}" rx="${v(.3 * s)}" ry="${v(.15 * s)}" fill="#334155"/><ellipse cx="${v(s * .1 - sw)}" cy="${v(.26 * s)}" rx="${v(.3 * s)}" ry="${v(.15 * s)}" fill="#334155"/>` +
      `<circle cx="${v(-sw * .7)}" cy="${v(-.64 * s)}" r="${v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/><circle cx="${v(sw * .7)}" cy="${v(.64 * s)}" r="${v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/>` +
      `<ellipse cx="0" cy="0" rx="${v(.36 * s)}" ry="${v(.6 * s)}" fill="${col || "#14b8a6"}" stroke="${edge || "#0f766e"}" stroke-width="1.6"/>` +
      `<circle cx="${v(.06 * s)}" cy="0" r="${v(.34 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1.2"/>` +
      `<path d="M${v(.06 * s)} ${v(-.34 * s)} A${v(.34 * s)} ${v(.34 * s)} 0 0 0 ${v(.06 * s)} ${v(.34 * s)} Q${v(-.08 * s)} 0 ${v(.06 * s)} ${v(-.34 * s)}Z" fill="#7c4a24"/><circle cx="${v(.4 * s)}" cy="0" r="${v(.07 * s)}" fill="#c48a5c"/></g>`;
  }
  /* the street in a pose: { x, y where 0 m is, a how far it has turned (0 flat, 90 on its end), m pixels a metre, w width } */
  const poseAt = (P, s, d) => { const a = P.a * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [P.x + c * s * P.m + n * d, P.y - n * s * P.m + c * d]; };
  function streetSvg(P){
    const w = P.w, L = STREET * P.m, hs = Math.min(w * .82, P.m * 1.35), e = P.m * .55, v = f1; let h = "";
    h += `<rect x="${v(-hs - 4)}" y="${v(-w / 2)}" width="${v(L + hs + 4 + e)}" height="${v(w)}" rx="${v(w * .1)}" fill="#dcf5e3"/>`;
    h += `<rect x="${v(-hs * .3)}" y="${v(-w * .23)}" width="${v(L + hs * .3 + e)}" height="${v(w * .46)}" fill="#efe9dc"/>`;
    for(let i = 1; i <= STREET; i++) h += `<path d="M${v(i * P.m)} ${v(-w * .23)}V${v(w * .23)}" stroke="#d3c7ae" stroke-width="1.6"/>`;
    [[1.6, -1], [3.4, 1], [4.9, -1], [6.6, 1], [8.3, -1]].forEach(([s, d], i) => { const r = w * (.09 + (i % 2) * .015); h += `<circle cx="${v(s * P.m)}" cy="${v(d * w * .37)}" r="${v(r)}" fill="#6cc08b"/><circle cx="${v(s * P.m - r * .25)}" cy="${v(d * w * .37 - r * .25)}" r="${v(r * .55)}" fill="#8fd3a6"/>`; });
    /* the house from above: a hipped roof, its front door at 0 m */
    h += `<g stroke="#8a4b2f" stroke-width="1.3" stroke-linejoin="round"><rect x="${v(-hs)}" y="${v(-hs * .46)}" width="${v(hs)}" height="${v(hs * .92)}" fill="#d08763"/><path d="M${v(-hs)} ${v(-hs * .46)}L${v(-hs * .64)} 0L${v(-hs)} ${v(hs * .46)}M0 ${v(-hs * .46)}L${v(-hs * .36)} 0L0 ${v(hs * .46)}M${v(-hs * .64)} 0H${v(-hs * .36)}" fill="none"/></g>`;
    h += `<path d="M0 ${v(-w * .5)}V${v(w * .5)}" stroke="${COL.start}" stroke-width="2.4"/>`;
    return `<g transform="translate(${v(P.x)} ${v(P.y)}) rotate(${(-P.a).toFixed(2)})">${h}</g>`;
  }
  /* where everything goes when the street stands on its end */
  function upLay(k){
    const r = resFor(k), u = G.u, right = G.wide ? r.right : 0, w = clamp((G.W - right) * .125, 40, 96), x = u * .7 + w / 2, nx = x + w / 2 + u * 2.15, T = r.top + u * 2.3, B = G.H - r.bot - u * 2.9;
    const F = plotF({ x:nx, y:T, w:Math.max(80, G.W - right - u * 1.5 - nx), h:Math.max(80, B - T) }, { x0:0, x1:S.R.X || CLOCK, y0:0, y1:STREET });
    G.rc = { x0:4, x1:G.W - right - 4, y0:r.top + 2, y1:G.H - r.bot - 2 };
    return { F, P:{ x, y:F.B, a:90, m:F.sy, w } };
  }
  function flatLay(k){
    const r = resFor(k), u = G.u, right = G.wide ? r.right : 0, W = G.W - right, w = clamp(G.H * .235, 62, 170), hs = Math.min(w * .82, W / 9), m = (W - u * 2.4 - hs) / (STREET + .6), y = r.top + (G.H - r.top - r.bot) * .57;
    return { x:u * 1.1 + hs, y, a:0, m, w };
  }
  const mixP = (A, B, e) => ({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), a:lerp(A.a, B.a, e), m:lerp(A.m, B.m, seg(e, 0, .7)), w:lerp(A.w, B.w, e) });
  /* the layout of a step while it plays */
  function layNow(k, f){
    const B = f(k); if(G.e >= 1 || k === 0) return B;
    const A = f(k - 1), rc = G.rc, e = ST[k].lin ? ease(seg(G.e, 0, .1)) : G.e;
    if(Math.abs(A.F.x - B.F.x) + Math.abs(A.F.y - B.F.y) + Math.abs(A.F.h - B.F.h) + Math.abs(A.F.w - B.F.w) < .5){ G.rc = rc; return B; }
    G.rc = rc; return { F:mixF(A.F, B.F, e), P:mixP(A.P, B.P, e) };
  }

  /* the walker on the street at distance s; dir which way it faces; walked = metres walked so far (the legs) */
  function walkerS(sp, P, s, dir, walked, o){
    const size = clamp(P.w * .27, 11, 30); sp.push(rawS("walker", walkerSvg(poseAt(P, s, 0), P.a + (dir < 0 ? 180 : 0), walked * .8, size), Object.assign({ z:4 }, o || {})));
  }
  /* the metres along the street: they turn with it, and become the numbers on the axis */
  function metresS(sp, P, o){
    const fs = lerp(G.u * .92, G.u * .84, P.a / 90), gap = P.w / 2 + G.u * lerp(.85, 1.1, P.a / 90), st = P.m < 17 ? 2 : 1;
    for(let i = 0; i <= STREET; i += st){ const q = poseAt(P, i, gap); sp.push(txS("m" + i, q[0], q[1] + fs * .34, String(i), { fs, c:i ? COL.muted : COL.start, own:true, fix:true, z:3, o:o == null ? 1 : o })); }
  }
  /* the distance from home, drawn beside the path: this is what the graph is about */
  function reachS(sp, P, s, o){
    const d = P.w * .5 + 1, a = poseAt(P, 0, d), b = poseAt(P, s, d);
    sp.push(lnS("reach", a, b, COL.teal, { sw:clamp(P.w * .075, 4, 8), o:(o == null ? 1 : o) * (s > .02 ? 1 : 0), z:2 }));
  }
  /* which way the walker faces, and how far it has walked, by time t */
  function gaitAt(R, t){
    if(!R.pts){ return { dir:1, walked:R.f(t) }; }
    let w = 0, dir = 0; for(const p of R.parts){ if(t <= p.t0 + 1e-9 && dir) break; if(p.v) dir = Math.sign(p.v); w += Math.abs(p.v) * (Math.min(t, p.t1) - p.t0); if(t <= p.t1) break; }
    if(!dir){ const n = R.parts.find(p => p.v); dir = n ? Math.sign(n.v) : 1; }
    return { dir, walked:Math.max(0, w) };
  }
  const clockTx = t => `${vs(Math.floor(t + 1e-6))} s`;
  /* the graph drawn up to time t */
  function traceS(sp, F, R, t, o){
    o = o || {}; let P;
    if(R.pts){ P = R.pts.filter(p => p[0] < t - 1e-9).map(F.P); P.push(F.P([t, R.f(t)])); } else P = alongF(F, R.f, 0, Math.max(t, 1e-6), Math.max(2, Math.ceil(t * 6)));
    sp.push(plS(o.k || "trace", P, o.c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .24), z:o.z || 2, o:(o.o == null ? 1 : o.o) * (t > .001 ? 1 : 0), dash:o.dash }));
  }
  /* the pen: level with the walker, above the moment it is now */
  function penS(sp, F, x0, t, d, o){
    const op = o == null ? 1 : o, p = F.P([t, d]), u = G.u;
    sp.push(lnS("level", [x0, p[1]], p, COL.teal, { sw:2, o:.5 * op, z:1, soft:true }), lnS("now", [p[0], F.B], p, COL.faint, { sw:1.4, dash:"3 4", o:op, z:1 }));
    sp.push(dotS("pen", p, COL.teal, u * .34, { o:op, z:4 }));
    sp.push(txS("clock", p[0], F.B + u * 1.02, clockTx(t), { fs:u * .86, c:"#fff", bg:COL.teal, own:true, fix:true, z:4, o:op, cls:"ui" }));
  }
  /* each second's distance, stood up at that second (o.st seconds apart for a curve) */
  function barsS(sp, F, R, t, o){
    const st = R.pts ? 1 : 2; if(!S.set.bars) return;
    for(let i = 0; i <= R.T + 1e-9; i += st){ const a = i === 0 ? 1 : seg(t, i - .22, i); if(a <= 0) continue; const p = F.P([i, R.f(i)]); if(F.B - p[1] < 2) continue;
      sp.push(rawS("bar" + i, `<path d="M${f1(p[0])} ${f1(F.B)}V${f1(p[1])}" stroke="${COL.teal}" stroke-width="${f1(Math.max(3, F.sx * .13))}" opacity=".26"/>`, { o:a * (o == null ? 1 : o), z:1 })); }
  }
  /* the step from one second to the next: across 1, then up (or down) */
  function stairsS(sp, F, R, a, b, t, o){
    const st = R.pts ? 1 : 2; o = o || {};
    for(let i = a; i < b - 1e-9; i += st){ const e = seg(t, i + st - .3, i + st); if(e <= 0) continue; const p = [i, R.f(i)], q = [Math.min(b, i + st), R.f(Math.min(b, i + st))];
      stepS(sp, "st" + i, F, p, q, { o:e * (o.o == null ? 1 : o.o), sw:1.7, ay:o.lab && (i === a || !R.pts) && F.sx * st > G.u * 2.1 ? signed(r6(q[1] - p[1])) : null, fs:G.u * .8 }); }
  }

  /* ---------------- tab 1 ---------------- */
  function sceneWalk(k){
    const q = S.q, R = S.R, sp = [], id = idAt(k), u = G.u, e = G.e, up = atS(k, "turn"), turning = id === "turn" && e < 1;
    if(id === "live") return sceneLive(k);
    if(!up){
      const P = flatLay(k), t = id === "see" ? e * R.T : id === "pred" ? R.T : 0; G.rc = { x0:4, x1:G.W - (G.wide ? resFor(k).right : 0), y0:0, y1:G.H };
      flatS(sp, P, t, id === "card" ? 0 : 1); return sp;
    }
    const L = turning ? upLay(k) : layNow(k, z => atS(z, "turn") ? upLay(z) : upLay(k)), F = L.F, P = turning ? mixP(flatLay(k - 1), L.P, ease(seg(e, .06, .74))) : L.P;
    const pi = ST[k].part != null ? ST[k].part : id === "p0" ? 0 : null, part = pi == null ? null : R.parts[pi], t = !atS(k, "p0") ? 0 : part ? lerp(part.t0, part.t1, seg(e, .03, .97)) : R.T;
    const gx = turning ? ease(seg(e, .62, 1)) : 1, g = gaitAt(R, t);
    axesS(sp, F, { xg:1, yg:1, xl:1, xf:x => String(x), xt:"time (seconds)", yt:"distance from home (metres)", ytx:P.x - P.w / 2, gx, gy:gx, o:gx > 0 ? 1 : 0 });
    sp.push(rawS("street", streetSvg(P), { z:1 }));
    metresS(sp, P);
    const s = turning ? lerp(R.f(R.T), R.f(0), ease(seg(e, 0, .5))) : R.f(t);
    reachS(sp, P, s); walkerS(sp, P, s, turning ? (e < .5 ? -Math.sign(R.f(R.T) - R.f(0)) || 1 : gaitAt(R, 0).dir) : g.dir, g.walked);
    if(gx > 0){
      const drawn = atS(k, "p0"), last = R.parts[R.parts.length - 1], cur = part || null;
      barsS(sp, F, R, drawn ? t : 0, id === "if" || id === "ifs" ? .55 : 1);
      if(drawn) traceS(sp, F, R, t, { o:1 });
      if(cur) stairsS(sp, F, R, cur.t0, cur.t1, t, { lab:true });
      else if(id === "say") R.parts.forEach(p => { if(R.pts){ if(p.v) stairsS(sp, F, R, p.t0, Math.min(p.t0 + 1, p.t1), 99, { lab:true }); } else stairsS(sp, F, R, 0, R.T, 99, { lab:true }); });
      penS(sp, F, F.x, t, R.f(t), gx * (id === "if" || id === "ifs" ? .0 : 1));
      if(id === "say" && R.pts) R.parts.forEach((p, i) => { const m = (p.t0 + p.t1) / 2, c = F.P([m, R.f(m)]), h = p.v > 0 ? "away" : p.v < 0 ? "coming back" : "standing still", fs = u * .92; sp.push(txS("w" + i, c[0], c[1] - u * .9, h, { cls:"ui", fs, c:COL.tealD, pri:3, alts:[{ x:c[0], y:c[1] + u * 1.5 }, { x:c[0] - u * 2.6, y:c[1] - u * .5 }, { x:c[0] + u * 3, y:c[1] - u * .4 }, { x:c[0] + u * 3, y:c[1] + u * 1.2 }, { x:c[0] - u * 2.6, y:c[1] + u * 1.4 }, { x:c[0], y:c[1] - u * 1.9 }] })); });
      if(id === "ifs"){
        const w = whatIf(q), T2 = w.t0 + w.dist / w.v2, z = ease(seg(e, .15, .9)), at = lerp(w.t0 + w.d, T2, z), a = F.P([w.t0, w.p0]), b = F.P([at, w.p1]);
        sp.push(plS("new", [a, b], COL.times, { sw:Math.max(3.6, u * .26), z:3, fi:[.02, .1] }));
        stepS(sp, "old1", F, [w.t0, w.p0], [w.t0 + 1, w.p0 + w.v], { ay:signed(w.v), c:COL.step, fi:1, fs:u * .84 });
        stepS(sp, "new1", F, [w.t0, w.p0], [w.t0 + 1, lerp(w.p0 + w.v, w.p0 + w.v2, z)], { ay:signed(w.v2), c:COL.times, fill:false, fs:u * .84, o:seg(e, .5, .9) });
        const B2 = F.P([T2, w.p1]), nw = txW(`${w.v2} m each second`, u * .9, "ui"); sp.push(txS("nl", B2[0], B2[1] - u * .8, `${w.v2} m each second`, { cls:"ui", fs:u * .9, c:COL.times, pri:5, o:seg(e, .6, 1), alts:[{ x:B2[0] + nw / 2 + u * .5, y:B2[1] - u * .5 }, { x:B2[0] + nw / 2 + u * .7, y:B2[1] + u * .4 }, { x:B2[0] - nw / 2 - u * .6, y:B2[1] - u * .2 }, { x:B2[0], y:B2[1] - u * 1.8 }] }));
      }
    }
    return sp;
  }
  /* the street lying flat: the walk itself, before there is any graph */
  function flatS(sp, P, t, on){
    const R = S.R, u = G.u, g = gaitAt(R, t), s = R.f(t);
    sp.push(rawS("street", streetSvg(P), { z:1 })); metresS(sp, P); reachS(sp, P, s, on); walkerS(sp, P, s, g.dir, g.walked);
    const c = poseAt(P, STREET / 2, P.w / 2 + u * 2.5); sp.push(txS("mt", c[0], c[1], "metres from home", { cls:"ui", fs:Math.min(u * .9, 18), c:COL.line, fix:true, z:2, fo:GONE }));
    flatExtras(sp, P, t, on);
  }
  const GONE = [0, .12];
  function flatExtras(sp, P, t, op){
    const R = S.R, u = G.u, top = P.y - P.w / 2, n = R.parts.length, lane = clamp((top - (G.rc ? G.rc.y0 : 0) - u * 2.6) / (n + .6), u * 1.25, u * 1.8);
    /* one arrow for each part, in its own lane above the street, with its seconds */
    R.parts.forEach((p, i) => {
      if(t <= p.t0 + 1e-6) return; const y = top - lane * (n - i - .25), a = poseAt(P, p.p0, 0), z = Math.min(t, p.t1), b = poseAt(P, R.f(z), 0), o = op, fo = GONE, sec = `${vs(Math.floor(z - p.t0 + 1e-6))} s`;
      if(p.v === 0) sp.push(dotS("ar" + i, [a[0], y], COL.tealD, u * .34, { o, fo }), txS("at" + i, a[0] + (/* on the side the next arrow doesn't go */ R.parts[i + 1] && R.parts[i + 1].v > 0 || a[0] + u * 4.2 > P.x + (STREET + .6) * P.m ? -1 : 1) * (txW(`${sec} still`, u * .84, "ui") / 2 + u * .8), y + u * .32, `${sec} still`, { cls:"ui", fs:u * .84, c:COL.tealD, o, fo, own:true, a:"middle" }));
      else { sp.push(linS("ar" + i, [a[0], y], [b[0], y], COL.tealD, { o, fo, sw:2.8 })); const m = (a[0] + b[0]) / 2; sp.push(txS("at" + i, m, y - u * .4, sec, { cls:"ui", fs:u * .84, c:COL.tealD, o:o * seg(Math.abs(b[0] - a[0]), u, u * 2), fo, own:true })); }
    });
    const cx = poseAt(P, STREET / 2, 0)[0], cy = Math.max(u * 1.9, top - lane * (n + .9) - u * 1.1);
    sp.push(txS("clock0", cx, cy, clockTx(t), { cls:"ui", fs:u * 1.35, c:"#fff", bg:COL.teal, own:true, o:op, fo:GONE, z:4 }));
  }

  /* ---------------- the cards ---------------- */
  const liParts = () => { const q = S.q, R = S.R; if(q.curve) return [`starts at home`, q.curve === "fast" ? "walks away, faster and faster" : "walks away, slower and slower"].map((x, i) => x);
    return R.parts.map((p, i) => cap(partWords(p.v, p.d, i ? 2 : q.s0 ? 1 : 0)).replace(/(\d+(?:\.\d+)?) m each second/, "<b>$1 m each second</b>")); };
  /* the story, the part being walked lit */
  function storyCard(k, e){
    const q = S.q, R = S.R, id = idAt(k), L = liParts(), pi = ST[k].part, whole = id === "see" || id === "best", t = whole ? e * R.T : 0;
    const on = q.curve ? (whole || id === "p0" ? 1 : -1) : whole ? (e >= 1 ? -1 : R.parts.findIndex(p => t <= p.t1 + 1e-9)) : pi == null ? -1 : e >= 1 ? -1 : pi, done = q.curve ? 1 : whole ? (e >= 1 ? 9 : on) : pi == null ? 9 : e >= 1 ? pi + 1 : pi;
    if(q.curve) return `<div class="vHead">${q.who} starts ${fromWords(R.f(0))}</div><div class="vSay">${NB(cap(L[L.length - 1]))}, for ${SEC(R.T)}.</div>`;
    return `<div class="vHead">${q.who} starts ${fromWords(R.f(0))}</div><ol class="stry">${L.map((x, i) => `<li class="${i === on ? "on" : i < done ? "done" : ""}"><b>${i + 1}</b><span>${NB(x)}</span></li>`).join("")}</ol>`;
  }
  /* what we chose, now that the graph is there */
  function verdict(){
    const v = S.votes.pred, R = S.R; if(v == null || !R.opts) return "";
    const i = R.opts.findIndex(o => o.id === v), L = "ABCD"[i];
    return v === "right" ? `<div class="vSay good">We chose graph ${L}: that’s the one.</div>` : `<div class="vSay bad">We chose graph ${L}: not this time. ${R.opts[i].why}</div>`;
  }
  function sayCard(){
    const q = S.q, R = S.R, rows = q.curve ? (q.curve === "fast" ? [["Nearly flat", "slow"], ["Steeper", "faster"], ["Steepest", "fastest"]] : [["Steepest", "fastest"], ["Less steep", "slower"], ["Nearly flat", "nearly stopped"]])
      : [...new Set(R.parts.map(p => p.v))].sort((a, b) => b - a).map(v => [`<span class="stepC${v ? "" : " z"}">${v ? signed(v) : "+0"}</span>`, v === 0 ? "standing still" : `${v > 0 ? "away" : "back"} at ${vs(Math.abs(v))} m each second`]);
    return `<div class="vHead">${q.curve ? "Read it back" : "Each second"}</div><div class="readB">${rows.map(r => `<span>${r[0]}</span><span>${NB(r[1])}</span>`).join("")}</div>${verdict()}`;
  }
  /* the record: one row a second (or every 2 seconds for a curve) */
  function recW(){ return { h:() => recNow(), tab:true, live:true }; }
  function recNow(){
    const q = S.q, R = S.R, k = S.step, id = curId();
    if(walky(q) && id === "live" && S.live){
      const L = S.live, X = liveX(), st = X > 10 ? 2 : 1, rows = [], end = L.path.length ? L.path[L.path.length - 1][0] : -1; for(let i = 0; i <= X + 1e-9; i += st) rows.push([i, i <= end + 1e-6 ? Math.round(atPath(L.path, i) * 10) / 10 : 0]);
      if(L.path.length < 2) rows[0][1] = Math.round(L.d * 10) / 10; const upto = L.path.length < 2 ? 1 : Math.floor(end / st + 1e-6) + 1;
      return recTable(rows, { hx:`Time<small>(s)</small>`, hy:`Distance<small>from home (m)</small>`, start:true, upto, on:S.run ? upto - 1 : -1, st:(r, p) => { const z = r6(r[1] - p[1]); return { h:signed(z, 1), z:Math.abs(z) < .05 }; } });
    }
    if(walky(q)){
      const st = R.pts ? 1 : 2, rows = []; for(let i = 0; i <= R.T + 1e-9; i += st) rows.push([i, r6(R.f(i))]);
      const pi = ST[k].part != null ? ST[k].part : id === "p0" ? 0 : null, part = pi == null ? null : R.parts[pi], t = part ? lerp(part.t0, part.t1, seg(S.pr, .03, .97)) : id === "best" ? S.pr * R.T : k > IDX.p0 ? R.T : 0;
      const upto = Math.floor(t / st + 1e-6) + 1;
      return recTable(rows, { hx:`Time<small>(s)</small>`, hy:`Distance<small>from home (m)</small>`, start:true, upto, on:upto - 1 < rows.length && (part || id === "best") ? upto - 1 : -1, st:(r, p) => ({ h:signed(r6(r[1] - p[1])), z:r[1] === p[1] }) });
    }
    if(q.tab === 4) return recFill();
    if(q.kind === "real") return recReal();
    return "";
  }

  /* =====================================================================
     WALKING LIVE (tabs 1 and 2): the clock runs, the class walks, the graph draws
     Two ways to walk: drag the walker (it can't go faster than 4 m each second, so no line can go straight up),
     or set the speed: then the lever sets the steepness and the graph shows the distance.
     ===================================================================== */
  const VTOP = 4;
  const LIVEID = "live";
  function liveOn(){ return !!(S.q && atRest() && curId() === LIVEID); }
  const liveX = () => S.q.tab === 2 && S.R.f && !S.R.can ? S.R.T : CLOCK;
  function needLive(){
    if(S.live) return S.live;
    const q = S.q;
    if(walky(q)) S.live = { d:q.tab === 1 ? 0 : 0, t:0, v:0, lev:q.tab === 1 ? 1 : 0, path:[], cnt:0, want:null, done:false, res:null, walked:0, dir:1, chal:S.R.can ? "wall" : null };
    else if(q.tab === 3) S.live = tripLive(); else if(q.tab === 4) S.live = fillLive(); else S.live = rateLive();
    return S.live;
  }
  /* a tick each second, for someone walking in the room */
  let AC = null;
  function tick(hi){ if(!S.set.tick) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = hi ? 880 : 520; g.gain.setValueAtTime(.18, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .09); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + .1); } catch(e){} }
  function startWalk(){ const L = needLive(); if(S.run){ stopWalk(); return; } L.t = 0; L.path = [[0, L.d]]; L.done = false; L.res = null; L.cnt = 3; L.v = 0; L.want = null; L.walked = 0; tick(); S.run = true; wake(); }
  function stopWalk(){ const L = S.live; S.run = null; if(!L) return; if(L.cnt > 0){ L.cnt = 0; L.path = []; } else if(L.t > .4) endWalk(L); else L.path = []; draw(); }
  function endWalk(L){ L.done = true; L.res = S.q.tab === 2 && !S.R.can ? judgeMatch(L.path, S.R) : judgeTry(L.path, L.chal); }
  function walkRun(dt, L){
    if(L.cnt > 0){ const a = Math.ceil(L.cnt); L.cnt = Math.max(0, L.cnt - dt / 700); if(Math.ceil(L.cnt) !== a) tick(L.cnt === 0); if(L.cnt === 0) L.path = [[0, L.d]]; return true; }
    const X = liveX(), n = Math.max(1, Math.ceil(dt / 16)), h = dt / 1000 / n;
    for(let i = 0; i < n && L.t < X; i++){
      const v = S.set.how === "drag" ? clamp(((L.want == null ? L.d : L.want) - L.d) * 9, -VTOP, VTOP) : L.lev, d0 = L.d, s0 = Math.floor(L.t);
      L.d = clamp(L.d + v * h, 0, STREET); L.t = Math.min(X, L.t + h); L.v = (L.d - d0) / h; L.walked += Math.abs(L.d - d0); if(Math.abs(L.v) > .15) L.dir = Math.sign(L.v);
      if(Math.floor(L.t) !== s0) tick();
      const z = L.path[L.path.length - 1]; if(L.t - z[0] >= .06 || L.t >= X) L.path.push([r6(L.t), r6(L.d)]);
    }
    if(L.t >= X - 1e-9){ endWalk(L); return false; }
    return true;
  }
  const atPath = (P, t) => { let i = 1; while(i < P.length - 1 && P[i][0] < t) i++; const a = P[i - 1], b = P[i]; return b ? lerp(a[1], b[1], clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1)) : a[1]; };
  const slopeOf = (P, a, b) => { let n = 0, st = 0, sd = 0, tt = 0, td = 0; for(let i = 0; i <= 12; i++){ const t = lerp(a, b, i / 12), d = atPath(P, t); n++; st += t; sd += d; tt += t * t; td += t * d; } return (n * td - st * sd) / (n * tt - st * st); };
  /* how close was it, and what one thing would make it closer? */
  function judgeMatch(P, R){
    const end = P[P.length - 1][0], N = 80; let sum = 0; for(let i = 0; i <= N; i++){ const t = end * i / N; sum += Math.abs(atPath(P, t) - R.f(t)); }
    const mean = sum / (N + 1), s = P[0][1] - R.f(0), out = { mean, good:mean <= .45 && end > R.T - .3 };
    if(out.good) out.msg = "Very close! Your line keeps to the dashed one.";
    else if(Math.abs(s) > .7) out.msg = `Start ${fromWords(R.f(0))}. This walk started ${vs(P[0][1], 1)} m from home.`;
    else if(R.pts){
      const w = R.parts.filter(p => p.t1 <= end + .3).map((p, i) => { /* the speed it settled at: the half of the part that is closest, so a change made late isn't called a wrong speed */ const h = p.d * .5, z = [0, .5, 1].map(k => { const a = p.t0 + k * h, m = slopeOf(P, a, a + h); return { m, e:Math.abs(m - p.v) }; }).sort((a, b) => a.e - b.e); return { p, i, m:z[0].e > .4 ? z[1].m : z[0].m, e:z[0].e }; }).sort((a, b) => b.e - a.e)[0], nm = w && (R.parts.length > 1 ? `Part ${w.i + 1}: ` : "");
      if(w && w.e > .4) out.msg = cap(nm + (w.p.v === 0 ? "stand still. The line is flat there." : w.m * w.p.v <= .1 ? `walk ${w.p.v > 0 ? "away from home" : "back towards home"}.` : Math.abs(w.m) < Math.abs(w.p.v) ? `faster: ${PACE(w.p.v)}.` : `slower: ${PACE(w.p.v)}.`));
      else {
        /* right speeds: was a change of speed late or early? The gap opens while the old speed is kept */
        const er = x => atPath(P, x) - R.f(x), c = R.parts.slice(1).map((p, i) => { const q = R.parts[i], a = Math.max(0, p.t0 - .9), b = Math.min(end, p.t0 + .9); return { at:p.t0, late:(er(b) - er(a)) / (q.v - p.v) }; }).sort((x, y) => Math.abs(y.late) - Math.abs(x.late))[0];
        out.msg = c && Math.abs(c.late) > .12 ? `Right speeds. The change at ${vs(c.at)} seconds came ${vs(Math.max(.1, Math.abs(c.late)), 1)} s ${c.late > 0 ? "late" : "early"}.` : "Nearly: keep the speed even.";
      }
    } else out.msg = R.f(1) > 2 ? "Quick at the start, then slower and slower." : "Slowly at the start, then faster and faster.";
    return out;
  }
  /* graphs to try to draw: what they need, and whether this one is it */
  const TRY = {
    flat:{ ic:"M4 11H28", t:"a flat line", ok:"Flat: your distance from home never changed.", no:"It moved. For a flat line, stand still: time does the rest." },
    up:{ ic:"M4 18L28 4", t:"a straight line going up", ok:"Straight up the page: the same speed all the way.", no:"For a straight line, keep the same speed the whole time." },
    down:{ ic:"M4 4L28 18", t:"a straight line going down", ok:"A steady walk home.", no:"Start far from home and walk back at one steady speed." },
    peak:{ ic:"M4 18L16 4L28 18", t:"a mountain", ok:"Out and back. It looks like a mountain, but nobody climbed anything.", no:"Walk away from home, then turn round and come back." },
    bend:{ ic:"M4 18Q20 17 28 4", t:"a line that gets steeper", ok:"Faster and faster: every second adds more than the last.", no:"Start slowly and keep getting faster." },
    wall:{ ic:"M16 19V3", t:"a line straight up", ok:"", no:"" }
  };
  function judgeTry(P, id){
    if(!id) return { msg:tellWalk(P) };
    const T = P[P.length - 1][0], at = t => atPath(P, t), D = P.map(p => p[1]), lo = Math.min(...D), hi = Math.max(...D), m = slopeOf(P, 0, T), a = at(0) + 0, res = Math.max(...Array.from({ length:21 }, (_, i) => { const t = T * i / 20, mid = at(T / 2) + m * (t - T / 2); return Math.abs(at(t) - mid); }));
    let steep = 0; for(let i = 0; i + 1 < P.length; i++){ let j = i; while(j < P.length - 1 && P[j][0] - P[i][0] < .3) j++; const dt = P[j][0] - P[i][0]; if(dt > .2) steep = Math.max(steep, Math.abs(P[j][1] - P[i][1]) / dt); }
    if(id === "wall") return { msg:`The steepest part was ${vs(steep, 1)} m each second. A line straight up would need no time at all: two places at once.`, wall:true };
    const th = i => slopeOf(P, T * i / 3 + .05, T * (i + 1) / 3 - .05), top = P.find(p => p[1] >= hi - 1e-6)[0];
    const good = id === "flat" ? hi - lo <= .45 : id === "up" ? m > .3 && res < .8 : id === "down" ? m < -.3 && res < .8 : id === "peak" ? hi - a >= 1.5 && hi - at(T) >= 1.5 && top > T * .15 && top < T * .85 : th(0) > -.2 && th(1) > th(0) + .15 && th(2) > th(1) + .15;
    return { good, msg:good ? TRY[id].ok : TRY[id].no };
  }
  /* with no task: say what the graph shows */
  function tellWalk(P){
    const T = P[P.length - 1][0], S0 = []; for(let t = 0; t < T - .5; t += 1) S0.push(slopeOf(P, t, Math.min(T, t + 1))); const w = m => m > .25 ? "away" : m < -.25 ? "back" : "still";
    const runs = []; S0.forEach(m => { const x = w(m); if(!runs.length || runs[runs.length - 1] !== x) runs.push(x); });
    const say = { away:"up: walking away", back:"down: coming back", still:"flat: standing still" };
    return runs.length > 4 ? "Lots of changes. Can you say what happened at each bend?" : cap(runs.map(x => say[x]).join(", then ")) + ".";
  }

  /* ---------------- the card beside a live walk ---------------- */
  const segB = (act, now, opts) => `<div class="segB">${opts.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${v === now}">${t}</button>`).join("")}</div>`;
  const LEVS = [-3, -2, -1, 0, 1, 2, 3];
  function liveCard(){
    const q = S.q, L = needLive(), how = S.set.how, free = q.tab === 1 || S.R.can;
    const lev = how === "speed" ? `<div class="levL"><span>back</span><span>still</span><span>away</span></div><div class="lev" data-dyn="lev">${LEVS.map(v => `<button type="button" data-act="lev" data-v="${v}">${v < 0 ? MINUS + -v : v}</button>`).join("")}</div><div class="levN">metres each second (↑ ↓)</div>` : "";
    const tr = free ? `<div class="tryL">Can you draw…</div><div class="tryB">${Object.keys(TRY).map(id => `<button type="button" class="tryC${L.chal === id ? " on" : ""}" data-act="try" data-v="${id}" title="${TRY[id].t}" aria-label="${TRY[id].t}"><svg viewBox="0 0 32 22" aria-hidden="true"><path d="${TRY[id].ic}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join("")}</div>` : "";
    return `<div class="vHead">${L.chal ? cap(TRY[L.chal].t) : free ? "Your turn" : "Now walk it"}</div>${segB("how", how, [["drag", "Drag the walker"], ["speed", "Set the speed"]])}${lev}` +
      `<div class="goR"><button type="button" class="ovChip go" data-act="go"><span data-dyn="go"></span></button><button type="button" class="ovChip" data-act="wipe">Clear</button></div><div class="vSay" data-dyn="msg"></div>${tr}`;
  }
  function dynText(key, el){
    const L = S.live, q = S.q; if(!L || !q) return null;
    if(walky(q)){
      if(key === "go") return S.run ? "Stop ■" : L.done ? "Walk again ▸" : "Go ▸";
      if(key === "lev"){ [...el.children].forEach(b => { const on = +b.dataset.v === L.lev; if((b.getAttribute("aria-pressed") === "true") !== on) b.setAttribute("aria-pressed", String(on)); }); return null; }
      if(key === "msg"){
        const c = el.classList, good = !!(L.done && L.res && L.res.good); if(c.contains("good") !== good) c.toggle("good", good);
        if(S.run && L.cnt > 0) return "Get ready…"; if(S.run) return `${vs(L.d, 1)} m from home`;
        if(L.done && L.res) return (L.res.mean != null ? `<b>${L.res.mean < .995 ? vs(Math.round(L.res.mean * 100 / 5) * 5) + " cm" : vs(L.res.mean, 1) + " m"} out, on average.</b> ` : "") + L.res.msg;
        return S.set.how === "drag" ? "Put the walker at a starting place. Press Go, then drag it up and down the street." : "Put the walker at a starting place, choose a speed, then press Go. Change the speed as you walk.";
      }
    }
    return q.tab === 3 ? tripDyn(key, el) : q.tab === 4 ? fillDyn(key, el) : q.tab === 5 ? rateDyn(key, el) : null;
  }
  function runStep(dt){ const L = S.live; if(!L) return false; return walky(S.q) ? walkRun(dt, L) : S.q.tab === 3 ? tripRun(dt, L) : S.q.tab === 4 ? fillRun(dt, L) : false; }

  /* ---------------- the board while walking ---------------- */
  function sceneLive(k){
    const L = needLive(), R = S.R, u = G.u, sp = [], q = S.q, lay = upLay(k), F = q.tab === 2 && !R.can ? lay.F : plotF(lay.F, { x0:0, x1:CLOCK, y0:0, y1:STREET }), P = lay.P, how = S.set.how, own = liveOn();
    axesS(sp, F, { xg:1, yg:1, xl:1, xf:x => String(x), xt:"time (seconds)", yt:"distance from home (metres)", ytx:P.x - P.w / 2 });
    sp.push(rawS("street", streetSvg(P), { z:1 })); metresS(sp, P);
    if(q.tab === 2 && !R.can) traceS(sp, F, R, R.T, { k:"target", c:COL.soft, dash:"9 7", sw:Math.max(3, u * .2), z:1 });
    reachS(sp, P, L.d); 
    if(own && !S.run) sp.push(Object.assign(hdlS("hw", poseAt(P, L.d, 0), COL.teal, clamp(P.w * .3, 13, 30)), { z:3 }));
    walkerS(sp, P, L.d, L.dir, L.walked);
    if(L.path.length > 1) sp.push(plS("mine", L.path.map(F.P), COL.teal, { sw:Math.max(3.4, u * .24), z:3 }));
    if(L.path.length) penS(sp, F, F.x, L.t, L.d, 1);
    else { const p = F.P([0, L.d]); sp.push(dotS("pen", p, COL.teal, u * .34, { z:4 })); }
    if(S.run && L.cnt > 0) sp.push(txS("cnt", F.x + F.w / 2, F.y + F.h / 2 + u * 1.6, String(Math.ceil(L.cnt)), { cls:"ui", fs:u * 4.6, c:COL.tealD, own:true, z:4, o:.35 + .65 * (L.cnt % 1 || 1) }));
    return sp;
  }

  /* ---------------- tab 2: the graph first ---------------- */
  function sceneMatch(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e; if(id === "live") return sceneLive(k);
    const { F, P } = layNow(k, upLay), best = id === "best", t = best ? e * R.T : 0, pi = ST[k].part, v = S.votes[id], g = gaitAt(R, t);
    axesS(sp, F, { xg:1, yg:1, xl:1, xf:x => String(x), xt:"time (seconds)", yt:"distance from home (metres)", ytx:P.x - P.w / 2 });
    sp.push(rawS("street", streetSvg(P), { z:1 })); metresS(sp, P);
    traceS(sp, F, R, R.T, { k:"target", c:best ? COL.soft : COL.line, dash:best ? "9 7" : null, sw:best ? Math.max(3, u * .2) : Math.max(3.6, u * .25), z:1 });
    const s = R.f(t); reachS(sp, P, s); walkerS(sp, P, s, g.dir, g.walked);
    if(best){ const L = S.live; if(L && L.path.length > 1) sp.push(plS("mine", L.path.map(F.P), COL.live, { sw:2.6, z:1, o:.6 })); traceS(sp, F, R, t, { z:3 }); penS(sp, F, F.x, t, s, 1); return sp; }
    sp.push(dotS("s0", F.P([0, R.f(0)]), COL.start, u * .36, { z:3 }));
    if(id === "start" && v != null){ sp.push(lnS("sl", [F.x, F.Y(R.f(0))], [P.x + P.w / 2, F.Y(R.f(0))], COL.start, { sw:2.2, o:.6, z:2 })); ynumS(sp, F, R.f(0), vs(R.f(0)), COL.start); }
    if(R.pts && R.parts.length > 1) R.parts.forEach((p, i) => { const m = (p.t0 + p.t1) / 2, c = F.P([m, R.f(m)]), on = i === pi; sp.push(txS("pn" + i, c[0], c[1] - u * .75, String(i + 1), { cls:"ui", fs:u * .92, c:on ? "#fff" : COL.line, bg:on ? COL.step : "#e2e8f0", pri:on ? 6 : 4, alts:[{ x:c[0], y:c[1] + u * 1.5 }, { x:c[0] + u * 1.3, y:c[1] + u * .2 }, { x:c[0] - u * 1.3, y:c[1] + u * .2 }, { x:c[0] + u * 1.2, y:c[1] + u * 1.2 }, { x:c[0] - u * 1.2, y:c[1] - u * .9 }] })); });
    if(pi != null){ const p = R.parts[pi]; sp.push(plS("cur", [F.P([p.t0, p.p0]), F.P([p.t1, p.p1])], COL.step, { sw:Math.max(5, u * .36), z:2 }));
      if(v != null) stepS(sp, "ps", F, [p.t0, p.p0], [p.t0 + 1, p.p0 + p.v], { ax:"1 s", ay:p.v ? `${signed(p.v)} m` : "+0 m", fs:u * .86 }); }
    return sp;
  }
  /* four graphs, one impossible */
  function canLay(k){
    const r = resFor(k), u = G.u, W = G.W - (G.wide ? r.right : 0), H = G.H - r.top - r.bot, gx = u * 2.6, gy = u * 2.4, w = (W - gx * 2.4) / 2, h = (H - gy * 2.3) / 2;
    G.rc = { x0:2, x1:W, y0:r.top, y1:G.H - r.bot };
    return [0, 1, 2, 3].map(i => plotF({ x:gx * .8 + (i % 2) * (w + gx * .9), y:r.top + gy * .72 + (i > 1 ? h + gy : 0), w, h }, { x0:0, x1:CLOCK, y0:0, y1:STREET }));
  }
  function sceneCan(k){
    const R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e; if(id === "live") return sceneLive(k);
    const B = canLay(k), one = atS(k, "why"), z = id === "why" ? ease(seg(e, 0, .45)) : one ? 1 : 0, big = one ? upLay(k).F : null, v = S.votes.can;
    if(big) big.x1 !== CLOCK && (big.x1 = CLOCK);
    if(!one) G.hits = R.L.map((x, i) => { const F = B[i]; return { v:String(i), pts:[[F.x, F.y + F.h / 2], [F.R, F.y + F.h / 2]].concat(x.pts.map(F.P)) }; });
    R.L.forEach((x, i) => {
      const me = i === R.bad, F = me && one ? mixF(B[i], plotF({ x:u * 3, y:big.y, w:big.R - u * 3, h:big.h }, { x0:0, x1:CLOCK, y0:0, y1:STREET }), z) : B[i], o = one && !me ? 0 : 1; if(o === 0 && e >= 1) return;
      axesS(sp, F, { key:"c" + i, xg:me && one ? 1 : 2, yg:me && one ? 1 : 2, xl:me && one ? 1 : 0, yl:me && one ? 1 : 0, o:one && !me ? 1 - z : 1, xt:me && one ? "time (seconds)" : null, yt:me && one ? "distance from home (metres)" : null, ytx:F.x - u * .5 });
      sp.push(plS("g" + i, x.pts.map(F.P), me && (one || v != null) ? COL.red : COL.line, { sw:Math.max(3.2, u * .22), z:2, o:one && !me ? 1 - z : 1 }));
      if(!one) sp.push(txS("L" + i, F.x + u * 1.05, F.y + u * .7, "ABCD"[i], { cls:"ui", fs:u * 1.1, c:"#fff", bg:v === String(i) ? (me ? COL.ans : COL.red) : v != null && me ? COL.ans : COL.line, own:true, z:4 }));
      if(me && one){ const s = id === "why" ? seg(e, .5, .95) : 1, x0 = F.X(R.at); sp.push(lnS("sweep", [x0, F.B], [x0, lerp(F.B, F.y, ease(s))], COL.times, { sw:2.6, z:3, dash:"7 5", o:s > 0 ? 1 : 0 }));
        R.ys.forEach((y, j) => { const p = F.P([R.at, y]), on = s >= 1 || lerp(F.B, F.y, ease(s)) <= p[1]; const lab = j === 0 || j === R.ys.length - 1; sp.push(dotS("hy" + j, p, COL.times, u * .38, { z:4, o:on ? 1 : 0 })); if(lab) sp.push(txS("hl" + j, p[0] + u * 2.6, p[1] + u * .32, `${vs(y, 1)} m`, { fs:u * .98, c:COL.times, o:on ? 1 : 0, pri:5, alts:[{ x:p[0] - u * 2.6, y:p[1] + u * .32 }, { x:p[0] + u * 2.6, y:p[1] - u * .9 }, { x:p[0] - u * 2.4, y:p[1] - u * .9 }] })); }); }
    });
    return sp;
  }

  /* =====================================================================
     THE TRIP (tab 3): a graph with units. The road stands beside the graph, seen from above, with the traveller level with
     the point on the line, so the picture is always "where on the road", never the shape of the road.
     ===================================================================== */
  const TCOL = [COL.teal, COL.times], TDARK = [COL.tealD, "#5b21b6"];
  /* the window at a step: normally the distance from home; for the average speed the way home is unfolded into distance travelled */
  function tripWin(k){
    const R = S.R, A = axOf(R); if(idAt(k) === "avg" && !R.real){ const yg = Math.max(A.yg, stepMax(R.total, 15)); return { X:A.X, Y:Math.ceil(R.total / yg - 1e-9) * yg, yg, cum:1 }; }
    return { X:A.X, Y:A.Y, yg:A.yg, cum:0 };
  }
  function tripLay(k){
    const r = resFor(k), u = G.u, right = G.wide ? r.right : 0, W = tripWin(k), w = clamp((G.W - right) * .115, 36, 84), x = u * .6 + w / 2, lw = Math.max(txW(vs(axOf(S.R).Y), u * .82), W.cum ? txW(vs(W.Y), u * .82) : 0), nx = x + w / 2 + u * .5 + lw + u * .5, T = r.top + u * 2.3, B = G.H - r.bot - u * 2.9;
    const F = plotF({ x:nx, y:T, w:Math.max(80, G.W - right - u * 1.6 - nx), h:Math.max(80, B - T) }, { x0:0, x1:W.X, y0:0, y1:W.Y });
    G.rc = { x0:4, x1:G.W - right - 4, y0:r.top + 2, y1:G.H - r.bot - 2 };
    return { F, P:{ x, y:F.B, a:90, m:F.sy, w } };
  }
  /* how many units between the numbers on each axis */
  function numSteps(F, A){
    const u = G.u, R = S.R, mx = txW(vs(A.X), u * .82) + u * .7, xs = [1, 2, 3, 4, 5, 6, 10].map(n => r6(n * A.xg)).filter(s => R.ctx !== "bike" || s % 60 === 0 || 60 % s === 0), ys = [1, 2, 5, 10].map(n => r6(n * A.yg));
    return { xl:xs.find(s => s * F.sx >= mx) || xs[xs.length - 1], yl:ys.find(s => s * F.sy >= u * 1.15) || ys[ys.length - 1] };
  }
  /* the road from above, home at the bottom: verge, surface, a mark at every number, the place at the far end */
  function roadSvg(P, F, R, yl){
    const w = P.w, x = P.x, u = G.u, B = F.B, T = F.y - u * .3, v = f1, ctx = R.real ? "run" : R.ctx, hs = Math.min(w * .86, u * 2.2), rw = w * .56, surf = { walk:"#efe9dc", bike:"#d5dbe5", car:"#7b879a", run:"#cf7a55" }[ctx] || "#e2e8f0", mk = ctx === "car" || ctx === "run" ? "#fff" : ctx === "walk" ? "#cdbf9f" : "#94a3b8"; let h = "";
    h += `<rect x="${v(x - w / 2)}" y="${v(T)}" width="${v(w)}" height="${v(B - T + (R.real ? u * .5 : hs + 4))}" rx="${v(w * .1)}" fill="${R.real ? "#e7f5ea" : "#dcf5e3"}"/><rect x="${v(x - rw / 2)}" y="${v(T)}" width="${v(rw)}" height="${v(B - T + (R.real ? u * .5 : 4))}" fill="${surf}"/>`;
    if(ctx === "car" || ctx === "bike") h += `<path d="M${v(x)} ${v(B - 4)}V${v(T + 4)}" stroke="${ctx === "car" ? "#fff" : "#fff"}" stroke-width="2" stroke-dasharray="8 8" opacity=".85"/>`;
    ticks(0, F.y1, yl).forEach(y => { if(y > 0) h += `<path d="M${v(x - rw / 2)} ${v(F.Y(y))}h${v(rw * .22)}M${v(x + rw / 2)} ${v(F.Y(y))}h${v(-rw * .22)}" stroke="${mk}" stroke-width="1.8" opacity=".9"/>`; });
    if(R.real){ h += `<path d="M${v(x - rw / 2)} ${v(T)}V${v(B + u * .5)}M${v(x + rw / 2)} ${v(T)}V${v(B + u * .5)}" stroke="#fff" stroke-width="2"/><path d="M${v(x - rw / 2)} ${v(B)}h${v(rw)}" stroke="#fff" stroke-width="3"/>`;
      const n = 6, c = rw / n, y = F.Y(100); for(let i = 0; i < n; i++) for(let j = 0; j < 2; j++) h += `<rect x="${v(x - rw / 2 + i * c)}" y="${v(y - c * 1 + j * c)}" width="${v(c)}" height="${v(c)}" fill="${(i + j) % 2 ? "#fff" : "#1e293b"}"/>`; }
    else {
      h += `<g stroke="#8a4b2f" stroke-width="1.2" stroke-linejoin="round"><rect x="${v(x - hs * .46)}" y="${v(B)}" width="${v(hs * .92)}" height="${v(hs)}" fill="#d08763"/><path d="M${v(x - hs * .46)} ${v(B + hs)}L${v(x)} ${v(B + hs * .64)}L${v(x + hs * .46)} ${v(B + hs)}M${v(x - hs * .46)} ${v(B)}L${v(x)} ${v(B + hs * .36)}L${v(x + hs * .46)} ${v(B)}M${v(x)} ${v(B + hs * .64)}V${v(B + hs * .36)}" fill="none"/></g><path d="M${v(x - w / 2)} ${v(B)}h${v(w)}" stroke="${COL.start}" stroke-width="2.2"/>`;
      /* a flag at the place they go to */
      const y = F.Y(R.D), fx = x + w * .39, z = u * .62; h += `<path d="M${v(fx)} ${v(y + 2)}V${v(y - z * 1.5)}" stroke="#475569" stroke-width="2" stroke-linecap="round"/><path d="M${v(fx)} ${v(y - z * 1.5)}l${v(-z * 1.05)} ${v(z * .38)}l${v(z * 1.05)} ${v(z * .38)}z" fill="#f59e0b"/>`;
    }
    return h;
  }
  /* a traveller from above, heading h degrees (90 = up the board) */
  function travSvg(ctx, p, h, ph, s, i){
    const v = f1, c = ["#14b8a6", "#8b5cf6"][i || 0], d = ["#0f766e", "#5b21b6"][i || 0];
    if(ctx === "bike") return `<g transform="translate(${v(p[0])} ${v(p[1])}) rotate(${(-h).toFixed(1)})"><rect x="${v(-s * 1.15)}" y="${v(-s * .09)}" width="${v(s * .85)}" height="${v(s * .18)}" rx="${v(s * .09)}" fill="#1e293b"/><rect x="${v(s * .35)}" y="${v(-s * .09)}" width="${v(s * .85)}" height="${v(s * .18)}" rx="${v(s * .09)}" fill="#1e293b"/><path d="M${v(-s * .5)} 0H${v(s * .6)}" stroke="#475569" stroke-width="${v(s * .13)}"/><path d="M${v(s * .58)} ${v(-s * .5)}V${v(s * .5)}" stroke="#334155" stroke-width="${v(s * .13)}" stroke-linecap="round"/>` +
      `<path d="M${v(s * .05)} ${v(-s * .42)}L${v(s * .56)} ${v(-s * .42)}M${v(s * .05)} ${v(s * .42)}L${v(s * .56)} ${v(s * .42)}" stroke="#f1c7a0" stroke-width="${v(s * .15)}" stroke-linecap="round"/><ellipse cx="${v(-s * .08)}" cy="0" rx="${v(s * .33)}" ry="${v(s * .52)}" fill="${c}" stroke="${d}" stroke-width="1.4"/><ellipse cx="${v(s * .1)}" cy="0" rx="${v(s * .34)}" ry="${v(s * .27)}" fill="#fff" stroke="${d}" stroke-width="1.5"/></g>`;
    if(ctx === "car") return `<g transform="translate(${v(p[0])} ${v(p[1])}) rotate(${(-h).toFixed(1)})"><rect x="${v(-s * 1.15)}" y="${v(-s * .58)}" width="${v(s * 2.3)}" height="${v(s * 1.16)}" rx="${v(s * .34)}" fill="${c}" stroke="${d}" stroke-width="1.6"/><path d="M${v(s * .28)} ${v(-s * .46)}L${v(s * .6)} ${v(-s * .38)}V${v(s * .38)}L${v(s * .28)} ${v(s * .46)}Z" fill="#1e293b" opacity=".85"/><path d="M${v(-s * .62)} ${v(-s * .42)}L${v(-s * .84)} ${v(-s * .34)}V${v(s * .34)}L${v(-s * .62)} ${v(s * .42)}Z" fill="#1e293b" opacity=".7"/><path d="M${v(s * 1.02)} ${v(-s * .42)}v${v(s * .22)}M${v(s * 1.02)} ${v(s * .2)}v${v(s * .22)}" stroke="#fef9c3" stroke-width="${v(s * .13)}" stroke-linecap="round"/></g>`;
    return walkerSvg(p, h, ph, s, c, d);
  }
  /* which part of a trip is it in at time t (the part that is starting, at a corner) */
  const partAt = (L, t) => L.parts.find(p => t >= p.t0 - 1e-9 && t < p.t1 - 1e-9) || L.parts[L.parts.length - 1];
  const walkedAt = (L, t) => L.parts.reduce((a, p) => a + (p.dir ? Math.abs(p.dd) * clamp((t - p.t0) / p.dt, 0, 1) : 0), 0);
  function travS(sp, P, F, R, i, t, o){
    const L = R.lines[i], d = L.f(t), n = R.lines.length > 1 || R.real, s = clamp(P.w * (n ? .2 : .27), 9, 23) * (R.ctx === "car" ? .88 : 1), x = P.x + (n ? (i ? 1 : -1) * P.w * .15 : 0), pt = partAt(L, t), back = (pt.dir || (L.parts.slice(0, pt.i).reverse().find(p => p.dir) || { dir:0 }).dir || (L.parts.find(p => p.dir) || { dir:1 }).dir) < 0;
    sp.push(rawS("trav" + i, travSvg(R.real ? "walk" : R.ctx, [x, F.Y(d)], back ? 270 : 90, walkedAt(L, t) / R.D * 26, s, i), { z:4, o:o == null ? 1 : o }));
  }
  /* where the traveller is, on the road and on the line */
  function markS(sp, P, F, R, i, t, o){
    o = o || {}; const L = R.lines[i], p = F.P([t, L.f(t)]), c = TCOL[i], op = o.o == null ? 1 : o.o; if(op <= 0) return;
    sp.unshift(lnS("lev" + i, [P.x + P.w * .5, p[1]], p, c, { sw:2, o:.5 * op, z:0, soft:true })); sp.push(dotS("pen" + i, p, c, G.u * .36, { z:4, o:op }));
  }
  const cumPts = L => { let a = L.pts[0][1]; return L.pts.map((p, i) => { if(i) a += Math.abs(p[1] - L.pts[i - 1][1]); return [p[0], a]; }); };
  /* the moment shown at each step (null: no traveller on the line) */
  function tripT(k){
    const R = S.R, id = idAt(k), st = ST[k], v = S.votes[id], L = R.lines[0], P = L.parts;
    if(id === "live") return needLive().t; if(R.real) return id === "axes" ? R.T : null; if(id === "card" || id === "axes") return 0;
    if(id === "still"){ const p = P.find(x => !x.dir); return v == null ? p.t0 : p.t1; } if(st && st.stair != null) return P[st.stair].t1; if(id === "meet" && v != null) return meetOf(R)[0]; if(id === "far" && v != null) return R.T; return null;
  }

  function sceneTrip(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, A = axOf(R), c = R.c, st = ST[k], v = S.votes[id], live = id === "live", two = R.lines.length > 1;
    const { F, P } = layNow(k, tripLay), W1 = tripWin(k), W0 = k ? tripWin(k - 1) : W1, z = e >= 1 ? 1 : e, cum = lerp(W0.cum, W1.cum, z), N = numSteps(F, A);
    const yt = R.real ? "distance from the start (metres)" : `distance from home (${c.dn === "m" ? "metres" : c.dn})`, ax = { xg:A.xg, xl:N.xl, xt:`time (${c.tn})`, ytx:P.x - P.w / 2 };
    axesS(sp, F, Object.assign({ yg:A.yg, yl:N.yl, yt, o:1 - cum }, ax));
    if(cum > 0){ const yg = (W1.cum ? W1 : W0).yg, yl = [1, 2, 5].map(n => n * yg).find(s => s * F.sy >= u * 1.15) || yg * 5; axesS(sp, F, Object.assign({ key:"2", yg, yl, yt:`distance travelled (${c.dn === "m" ? "metres" : c.dn})`, o:cum }, ax)); }
    sp.push(rawS("road", roadSvg(P, F, R, N.yl), { z:1, o:1 - cum }));
    if(R.real){ sceneReal(sp, k, F, P); return sp; }

    /* the lines */
    const lw = Math.max(3.6, u * .25), PT = R.lines.map(L => { const a = L.pts, b = cumPts(L); return a.map((p, i) => [p[0], lerp(p[1], b[i][1], cum)]); }), own1 = p => [F.P([p.t0, PT[0][p.i][1]]), F.P([p.t1, PT[0][p.i + 1][1]])];
    R.lines.forEach((L, i) => { sp.push(plS("line" + i, PT[i].map(F.P), two ? TCOL[i] : COL.line, { sw:lw, z:2 })); });
    if(!two) sp.push(dotS("s0", F.P([0, PT[0][0][1]]), COL.start, u * .34, { z:3 }));
    const parts = R.lines[0].parts, chip = (id === "still" || st && st.stair != null) ? (st.stair != null ? parts[st.stair] : parts.find(p => !p.dir)) : null;
    if(!two) parts.forEach(p => {
      const [a, b] = own1(p), m = lerp2(a, b, .5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], up = [m[0] + n[0] * u * .95 * (p.dir > 0 ? 1 : 1), m[1] + n[1] * u * .95], dn = [m[0] - n[0] * u * 1.05, m[1] - n[1] * u * 1.05], s = u * .34;
      const col = id === "fast" && v != null ? (p.n === st.ask.ok ? COL.ans : p.n === v ? COL.red : null) : chip === p ? COL.step : null;
      sp.push(txS("pn" + p.i, up[0], up[1] + s, p.n, { cls:"ui", fs:u * .92, c:col ? "#fff" : COL.line, bg:col || "#e2e8f0", pri:col ? 6 : 5, alts:[{ x:dn[0], y:dn[1] + s }, { x:lerp(a[0], b[0], .2) + n[0] * u, y:lerp(a[1], b[1], .2) + n[1] * u + s }, { x:up[0], y:up[1] + s - u * .8 }, { x:up[0] + u * .9, y:up[1] + s }, { x:up[0] - u * .9, y:up[1] + s }, { x:lerp(a[0], b[0], .3) + n[0] * u, y:lerp(a[1], b[1], .3) + n[1] * u + s }, { x:lerp(a[0], b[0], .72) + n[0] * u, y:lerp(a[1], b[1], .72) + n[1] * u + s }] }));
      if(col) sp.push(plS("hi" + p.i, [a, b], col, { sw:lw + 2.6, z:2 }));
    });
    else { const N2 = nameSpots(R, q, F.P, u, F); R.lines.forEach((L, i) => { sp.push(txS("nm" + i, N2[i][0], N2[i][1], q.who[i], { cls:"ui", fs:u, c:TDARK[i], own:true, pri:6 })); }); }

    /* the traveller on the road, level with a point on the line */
    if(cum < 1){
      const t1 = tripT(k), t0 = k ? tripT(k - 1) : t1, t = t1 == null ? null : e < 1 && t0 != null ? lerp(t0, t1, z) : t1, at = t == null ? (id === "far" || id === "when" ? 0 : 0) : t;
      R.lines.forEach((L, i) => { travS(sp, P, F, R, i, at, 1 - cum); if(t != null && !(live && false)) markS(sp, P, F, R, i, at, { o:(id === "axes" ? .999 : 1) * (1 - cum) }); });
    }
    const O = { fs:u * .9 };
    if(id === "axes"){
      /* one square, somewhere clear of the line, with its two sizes */
      const c0 = clearCell(R, A, F), [x, y] = c0, p = F.P([x, y]), r = F.P([r6(x + A.xg), r6(y + A.yg)]);
      sp.push(pgS("cell", [p, [r[0], p[1]], r, [p[0], r[1]]], { fill:"#ffedd5", c:COL.step, sw:2.4, z:1 }));
      sp.push(txS("cx", (p[0] + r[0]) / 2, p[1] + u * 1.05, timeW(c, A.xg), Object.assign({ c:COL.step, own:true, pri:7 }, O)), txS("cy", r[0] + u * .35, (p[1] + r[1]) / 2 + u * .3, `${vs(A.yg)} ${c.da}`, Object.assign({ c:COL.step, own:true, a:"start", pri:7 }, O)));
    }
    if(id === "still" && v != null){ const p = parts.find(x => !x.dir); stepS(sp, "ss", F, [p.t0, p.d0], [p.t1, p.d1], Object.assign({ ax:`${vs(p.dt)} ${c.ta}`, ay:`+0 ${c.da}`, pri:8 }, O)); }
    if(id === "fast"){
      const mv = parts.filter(p => p.dir); G.hits = mv.map(p => ({ v:p.n, pts:own1(p) }));
      /* the same time across for every part: which goes up (or down) the most? */
      if(v != null){ const run = Math.min(A.xg, ...mv.map(p => p.dt)); mv.forEach(p => { const m = p.dd / p.dt, top = p.n === st.ask.ok; stepS(sp, "f" + p.i, F, [p.t0, p.d0], [r6(p.t0 + run), r6(p.d0 + m * run)], { ay:`${vs(Math.abs(m * run))} ${c.da}`, c:top ? COL.ans : COL.step, fill:!top, fs:u * .84, pri:4 }); }); }
    }
    if(st && st.stair != null && !W1.cum){ const p = parts[st.stair]; stepS(sp, "sr", F, [p.t0, p.d0], [p.t1, p.d1], Object.assign({ ax:`${vs(p.dt)} ${c.ta}`, ay:`${vs(Math.abs(p.dd))} ${c.da}`, pri:6 }, O)); }
    if(id === "far" && v != null) parts.filter(p => p.dir).forEach(p => { const x = p.dir > 0 ? p.t1 : p.t0, a = F.P([x, p.d0]), b = F.P([x, p.d1]), m = (a[1] + b[1]) / 2 + u * .3, t = `${vs(Math.abs(p.dd))} ${c.da}`, w = txW(t, u * .9) / 2 + u * .4; sp.push(linS("leg" + p.i, a, b, COL.step, { sw:2.8, z:3 }), txS("lg" + p.i, a[0] + w, m, t, Object.assign({ c:COL.step, pri:6, alts:[{ x:a[0] - w, y:m }, { x:a[0] + w, y:m + u }, { x:a[0] - w, y:m + u }, { x:a[0] + w, y:m - u }] }, O))); });
    if(W1.cum || W0.cum){ const a = F.P([0, R.lines[0].pts[0][1]]), b = F.P([R.T, R.total]), on = W1.cum ? seg(e, .7, 1) : 0; if(on > 0){ sp.push(plS("avg", [a, lerp2(a, b, ease(on))], COL.times, { sw:lw, dash:"10 7", z:3 })); const v0 = R.total / R.T * c.per, m = lerp2(a, b, .6), tx = `average ${vs(v0)} ${c.su}`, w = txW(tx, u * .95, "ui") / 2 + u * .6; sp.push(txS("avt", m[0] + w, m[1] + u * 1.1, tx, { cls:"ui", fs:u * .95, c:COL.times, pri:6, o:on, alts:[{ x:m[0] - w, y:m[1] - u * .6 }, { x:m[0] + w, y:m[1] + u * 2.4 }] })); } }
    if(st && st.level != null){
      const h = st.level, s = ease(seg(e, .25, .95)), y = F.Y(h), x1 = lerp(F.x, F.R, s), ts = whenAt(R.lines[0], h); sp.unshift(lnS("lvl", [P.x + P.w * .5, y], [x1, y], COL.times, { sw:2.6, o:.7, z:0, fi:[.1, .3] })); ynumS(sp, F, h, vs(h), COL.times, { o:seg(s, .1, .3) });
      sp.push(txS("lvt", F.R - u * 1.4, y - u * .4, `${vs(h)} ${c.da}`, Object.assign({ c:COL.times, pri:6, alts:[{ x:F.R - u * 1.4, y:y + u * 1.05 }] }, O)));
      if(v != null) ts.forEach((t, i) => { const p = F.P([t, h]); sp.push(lnS("wd" + i, p, [p[0], F.B], COL.times, { sw:1.8, dash:"4 4", z:2 }), dotS("wh" + i, p, COL.times, u * .42, { z:4 }), txS("wt" + i, p[0], F.B + u * 1.02, vs(t), { fs:u * .86, c:"#fff", bg:COL.times, own:true, fix:true, z:4, cls:"ui" })); });
    }
    if(id === "first" && v != null){ const L = R.lines[1], p = q.way === "same" ? L.parts[0] : null; if(p){ const a = F.P([0, 0]), b = F.P([p.t1, 0]); sp.push(lnS("wait", a, b, TCOL[1], { sw:lw + 3, z:3 }), txS("wtx", b[0] + u * 1.1 + Math.min(u * 1.4, u * F.sx / F.sy * L.parts[1].dt / L.parts[1].dd), a[1] - u * .5, `${vs(p.dt)} ${c.ta} at home`, Object.assign({ cls:"ui", c:TDARK[1], pri:7, a:"start" }, O))); } else { const b = F.P([0, q.D]); sp.push(dotS("far0", b, TCOL[1], u * .5, { z:4 }), txS("fart", b[0] + u * 4.4, b[1] - u * .3, `${q.who[1]} starts here`, Object.assign({ cls:"ui", c:TDARK[1], pri:7, alts:[{ x:b[0] + u * 4.6, y:b[1] + u * .3 }] }, O))); } }
    if(id === "quick" && v != null) R.lines.forEach((L, i) => { const p = L.parts.find(x => x.dir), m = p.dd / p.dt, run = Math.min(A.xg * (F.sx * A.xg < u * 1.6 ? 2 : 1), p.dt), t0 = i && p.d0 === 0 && p.t0 > 0 && p.t0 * F.sx < txW(`${vs(run)} ${c.ta}`, u * .86) + u && p.t0 + 2 * run <= p.t1 ? p.t0 + run : p.t0; /* the second step goes further up its line when the two labels would touch */ stepS(sp, "q" + i, F, [t0, r6(p.d0 + m * (t0 - p.t0))], [r6(t0 + run), r6(p.d0 + m * (t0 - p.t0 + run))], { ax:txW(`${vs(run)} ${c.ta}`, u * .86) < run * F.sx * 1.25 ? `${vs(run)} ${c.ta}` : null, ay:`${vs(Math.abs(m * run))} ${c.da}`, c:TCOL[i], fs:u * .86, pri:5 }); });
    if(id === "meet"){ const X = meetOf(R), p = F.P(X); sp.push({ t:"cir", k:"ring", x:p[0], y:p[1], r:u * .95, c:COL.step, sw:3.4, z:4, o:1, keep:{ x0:p[0] - u, x1:p[0] + u, y0:p[1] - u, y1:p[1] + u } }); if(v != null){ sp.push(lnS("mx", p, [p[0], F.B], COL.step, { sw:2, dash:"5 5", z:2 }), txS("mxt", p[0], F.B + u * 1.02, vs(X[0]), { fs:u * .86, c:"#fff", bg:COL.step, own:true, fix:true, z:4, cls:"ui" }), txS("myt", p[0] + u * 2.9, p[1] + u * 1.1, `${vs(X[1])} ${c.da}`, Object.assign({ c:COL.step, pri:6, alts:[{ x:p[0] - u * 2.9, y:p[1] - u * .9 }, { x:p[0], y:p[1] + u * 2.3 }] }, O))); } }
    if(live) liveMark(sp, F, P);
    return sp;
  }
  /* where the two names go: beside their own lines, clear of the other line, of each other and of where the lines cross */
  let NSP = {};
  function nameSpots(R, q, P, fs, F){
    const key = [q.who.join(), JSON.stringify(q.lines), fs.toFixed(1), P([0, 0]).map(Math.round), P([R.T, R.D]).map(Math.round)].join("|"); if(NSP.key === key) return NSP.v;
    const L = R.lines.map(l => l.pts.map(P)), X = P(meetOf(R)), C = [0, 1].map(i => { const p = R.lines[i].parts.find(x => x.dir), w = txW(q.who[i], fs, "ui"), out = []; for(let g = .12; g < .95; g += .06) for(const a of [-1, 1]) for(const dy of [-.35, .35, .95]){ const m = P([lerp(p.t0, p.t1, g), lerp(p.d0, p.d1, g)]), x = m[0] + a * (w / 2 + fs * .55), y = m[1] + fs * dy, b = { x0:x - w / 2 - 3, x1:x + w / 2 + 3, y0:y - fs * .8, y1:y + fs * .22 };
      let s = Math.abs(g - .8) * 6; if(b.x0 < F.x + 2 || b.x1 > F.R + fs || b.y0 < F.y - fs * .4 || b.y1 > F.B - 3) s += 200; L.forEach((l, j) => { for(let n = 1; n < l.length; n++) if(onLine({ x1:l[n - 1][0], y1:l[n - 1][1], x2:l[n][0], y2:l[n][1] }, { x0:b.x0 - (j !== i ? fs * .5 : 0), x1:b.x1 + (j !== i ? fs * .5 : 0), y0:b.y0 - (j !== i ? fs * .4 : 0), y1:b.y1 + (j !== i ? fs * .4 : 0) })) s += 90; }); if(dist([x, y], X) < fs * 2.6) s += 40; if(b.x0 < X[0] + fs * .3 && b.x1 > X[0] - fs * .3 && b.y1 > X[1]) s += 30; if(b.y0 < X[1] + fs * .3 && b.y1 > X[1] - fs * .3 && b.x0 < X[0]) s += 20; out.push({ x, y, b, s }); } return out.sort((p, r) => p.s - r.s).slice(0, 14); });
    let best = null, bs = 1e9; C[0].forEach(a => C[1].forEach(b => { const s = a.s + b.s + (hitB(a.b, b.b) ? 300 : 0); if(s < bs){ bs = s; best = [a, b]; } })); const v = best.map(o => [o.x, o.y]); NSP = { key, v }; return v;
  }
  /* a square of the grid that is clear of the lines, with room for its two sizes */
  function clearCell(R, A, F){
    let best = null, bs = -1e9; const nx = Math.round(A.X / A.xg), ny = Math.round(A.Y / A.yg), u = G.u;
    for(let i = 1; i < nx - 2; i++) for(let j = 1; j < ny - 1; j++){ const c = F.P([(i + .5) * A.xg, (j + .5) * A.yg]), box = [[c[0], c[1]], [c[0] + u * 3, c[1]], [c[0], c[1] + u * 1.5]]; let d = 1e9; R.lines.forEach(L => { for(let n = 1; n < L.pts.length; n++) box.forEach(b => { d = Math.min(d, dSeg(b, F.P(L.pts[n - 1]), F.P(L.pts[n]))); }); }); const s = Math.min(d, u * 3.4) - Math.abs(i - nx * .18) * 1.2 - Math.abs(j - ny * .7) * .8; if(s > bs){ bs = s; best = [r6(i * A.xg), r6(j * A.yg)]; } }
    return best || [A.xg, A.yg];
  }

  /* ---------------- a real run ---------------- */
  const AVG = 100 / 9.58;
  function sceneReal(sp, k, F, P){
    const R = S.R, id = idAt(k), st = ST[k], e = G.e, u = G.u, L = R.lines[0], live = id === "live", t = id === "axes" ? e * R.T : live ? needLive().t : R.T, d = L.f(t), lw = Math.max(3.4, u * .22), pts = L.pts.filter(p => p[0] <= t + 1e-6), full = id !== "axes";
    if(atS(k, "avg")){ const s = id === "avg" ? ease(seg(e, .2, .9)) : 1; sp.push(plS("avl", [F.P([0, 0]), F.P([R.T * s, 100 * s])], COL.times, { sw:lw, dash:"10 7", z:2 })); if(id === "avg"){ const m = F.P([4.3, 4.3 * AVG]), tx = "average speed", w = txW(tx, u * .95, "ui") / 2 + u * .5; sp.push(txS("avt", m[0] - w, m[1] - u * .3, tx, { cls:"ui", fs:u * .95, c:COL.times, pri:6, o:s, alts:[{ x:m[0] - w, y:m[1] - u * 1.4 }] })); } }
    sp.push(plS("line0", (full ? L.pts : pts.concat([[t, d]])).map(F.P), COL.teal, { sw:lw, z:2 }));
    L.pts.forEach((p, i) => { if(i === 1) return; const on = full ? 1 : seg(t, p[0] - .02, p[0] + .12); if(on > 0) sp.push(dotS("b" + i, F.P(p), COL.tealD, u * .3, { z:3, o:on })); });
    travS(sp, P, F, R, 0, id === "card" ? 0 : t, 1);
    if(id === "axes" || live) markS(sp, P, F, R, 0, t);
    if(id === "axes") sp.push(txS("clock", F.X(t), F.B + u * 1.02, `${t >= R.T - .01 ? "9.58" : vs(t, 1)} s`, { fs:u * .86, c:"#fff", bg:COL.teal, own:true, fix:true, z:4, cls:"ui" }));
    if(st && st.stair === "bolt") [[0, 2], [8, 9]].forEach(([a, b], i) => { const p = i ? L.pts[7] : [0, 0], r = i ? L.pts[8] : L.pts[2], dt = r6(r[0] - p[0]); stepS(sp, "bo" + i, F, p, r, { ax:`${vs(dt)} s`, ay:"10 m", c:i ? COL.ans : COL.step, fill:!i, fs:u * .92, pri:6 }); });
    if(live) liveMark(sp, F, P);
  }
  /* the record of the run: each 10 m, and how long it took */
  function recReal(){
    const rows = BOLT.filter((p, i) => i !== 1).map(p => [p[1], p[0], null, p[0] ? p[0].toFixed(2) : "0"]), t = curId() === "axes" ? S.pr * 9.58 : 99, up = rows.filter(r => r[1] <= t + 1e-6).length;
    return recTable(rows, { hx:"Distance<small>(m)</small>", hy:"Time<small>(s)</small>", start:true, upto:up, on:t < 9.58 ? up - 1 : -1, st:(r, p) => ({ h:"+" + (r[1] - p[1]).toFixed(2) }) });
  }

  /* ---------------- exploring: drag along the time axis, or play the trip ---------------- */
  function tripLive(){ return { t:0, task:null, play:false }; }
  /* the time as written: whole tenths of a square, also while the trip plays */
  const tShow = t => { const s = axOf(S.R).xg / 10; return vs(r6(S.run ? Math.round(t / s) * s : t)); };
  const tripSnap = t => { const R = S.R, A = axOf(R), s = R.real ? .01 : A.xg / 10, F = tripLay(S.step).F, near = R.real ? null : R.lines.flatMap(l => l.pts.map(p => p[0])).concat(R.lines.length > 1 ? [meetOf(R)[0]] : []).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0]; return near != null && Math.abs(near - t) * F.sx < 7 ? near : r6(clamp(Math.round(t / s) * s, 0, R.T)); };
  function liveMark(sp, F, P){
    const R = S.R, L = S.live, u = G.u, t = L.t, x = F.X(t), c = R.c, ds = R.lines.map(l => l.f(t)), top = R.real ? 100 : Math.max(...ds, F.y1 * .12);
    sp.push(lnS("now", [x, F.B], [x, F.Y(Math.max(...ds, R.real ? Math.min(100, t * AVG) : 0))], COL.live, { sw:2, z:2, dash:"5 4" })); pillS(sp, "clock", x, F.B, `${R.real ? t.toFixed(2) : tShow(t)} ${c.ta}`, COL.live);
    if(R.real){ const a = Math.min(100, t * AVG), p = F.P([t, a]), b = F.Y(ds[0]); sp.push(dotS("pen1", p, COL.times, u * .34, { z:4 }), rawS("trav1", walkerSvg([P.x + P.w * .15, F.Y(a)], 90, a / 100 * 26, clamp(P.w * .2, 9, 23), "#8b5cf6", "#5b21b6"), { z:4 })); if(Math.abs(p[1] - b) > u * .9) sp.push(lnS("gap", p, [p[0], b], COL.step, { sw:3.6, z:3 })); }
    else if(R.lines.length > 1 && Math.abs(ds[0] - ds[1]) * F.sy > u * .8){ const a = F.Y(ds[0]), b = F.Y(ds[1]), tx = `${vs(Math.abs(ds[0] - ds[1]), 1)} ${c.da}`, w = txW(tx, u * .92) / 2 + u * .5; sp.push(lnS("gap", [x, a], [x, b], COL.step, { sw:4, z:3 }), txS("gpt", x + w, (a + b) / 2 + u * .3, tx, { fs:u * .92, c:COL.step, pri:7, alts:[{ x:x - w, y:(a + b) / 2 + u * .3 }, { x:x + w, y:(a + b) / 2 + u * 1.3 }] })); }
  }
  const TTASK = { far:"the furthest point", stop:"a stop", fast:"the fastest part", home:"the way home", meet:"side by side", gap:"furthest apart" };
  function tripTasks(){ const R = S.R; if(R.real) return []; if(R.lines.length > 1) return ["meet", "gap"]; const P = R.lines[0].parts, mv = P.filter(p => p.dir), v = Math.max(...mv.map(p => p.v)); return ["far"].concat(P.some(p => !p.dir) ? ["stop"] : [], mv.length > 1 && mv.filter(p => p.v === v).length === 1 ? ["fast"] : [], P.some(p => p.dir < 0) ? ["home"] : []); }
  function tripFound(id, t){
    const R = S.R, L = R.lines[0], c = R.c, p = partAt(L, t), un = v => `${vs(v, 1)} ${c.da}`;
    if(id === "far") return Math.abs(L.f(t) - R.D) < 1e-6 ? `Yes: ${un(R.D)} from home is as far as it goes.` : null;
    if(id === "stop") return !p.dir || L.parts.some(x => !x.dir && t >= x.t0 && t <= x.t1) ? `Yes: the time goes on, and the distance stays at ${un(L.f(t))}.` : null;
    if(id === "fast"){ const v = Math.max(...L.parts.filter(x => x.dir).map(x => x.v)); return p.v === v ? `Yes: the steepest part, ${spd(c, v)}.` : null; }
    if(id === "home") return p.dir < 0 ? "Yes: the line comes down, so the distance from home is getting smaller." : null;
    const g = Math.abs(L.f(t) - R.lines[1].f(t)); if(id === "meet") return g < 1e-6 && t > 0 && L.f(t) > 0 ? `Yes: both ${un(L.f(t))} from home at ${vs(t)} ${c.tn}.` : null;
    const T0 = R.lines.flatMap(l => l.pts.map(x => x[0])), mx = Math.max(...T0.map(x => Math.abs(L.f(x) - R.lines[1].f(x)))); return Math.abs(g - mx) < 1e-6 ? `Yes: ${un(mx)} apart, the widest gap between the lines.` : null;
  }
  function tripCard(){
    const L = needLive(), T = tripTasks(), R = S.R;
    return `<div class="vHead">${R.real ? "The run" : "The trip"}</div><div class="tiles${R.real || R.lines.length > 1 ? " three" : ""}" data-dyn="tiles"></div><div class="vSay" data-dyn="msg"></div><div class="goR"><button type="button" class="ovChip go" data-act="play"><span data-dyn="go"></span></button></div>` +
      (T.length ? `<div class="tryL">Can you find…</div><div class="askL two tasks">${T.map(id => `<button type="button" class="ovChip${L.task === id ? " on" : ""}" data-act="task" data-v="${id}">${TTASK[id]}</button>`).join("")}</div>` : "");
  }
  function tripDyn(key, el){
    const L = S.live, R = S.R, c = R.c; if(!L) return null; const t = L.t, ds = R.lines.map(l => l.f(t)), dp = c.da === "m" ? 0 : 1;
    if(key === "go") return S.run ? "Stop ■" : t >= R.T - 1e-9 ? "Play again ▸" : R.real ? "Play in real time ▸" : "Play the trip ▸";
    if(key === "tiles"){
      const tile = (b, s, cl) => `<div${cl ? ` class="${cl}"` : ""}><b>${b}</b><small>${s}</small></div>`; if(R.real) return tile(`${t.toFixed(2)} s`, "time") + tile(`${vs(ds[0], 1)} m`, "Bolt", "a") + tile(`${vs(Math.min(100, t * AVG), 1)} m`, "average", "b");
      if(R.lines.length > 1) return tile(`${tShow(t)} ${c.ta}`, "time") + tile(`${vs(ds[0], dp)} ${c.da}`, S.q.who[0], "a") + tile(`${vs(ds[1], dp)} ${c.da}`, S.q.who[1], "b"); return tile(`${tShow(t)} ${c.ta}`, "time") + tile(`${vs(ds[0], dp)} ${c.da}`, "from home", "a");
    }
    if(key === "msg"){
      const cl = el.classList, f = L.task ? tripFound(L.task, t) : null, good = !!f; if(cl.contains("good") !== good) cl.toggle("good", good); if(f) return NB(f);
      if(L.task) return `Drag the marker to ${L.task === "meet" ? "the moment they are side by side" : L.task === "gap" ? "the moment they are furthest apart" : TTASK[L.task]}.`;
      if(R.real){ const g = Math.min(100, t * AVG) - ds[0], p = partAt(R.lines[0], t), v = p.v; return t <= .001 ? "Both start at 0 m. The purple runner goes at the average speed all the way." : t >= R.T - .005 ? "Level at the finish: 100 m in 9.58 s." : `${vs(g, 1)} m behind, at about ${vs(v, 1)} m/s: ${v < AVG ? "still losing ground." : "faster than the average now, so the gap is closing."}`; }
      if(R.lines.length > 1){ const g = ds[0] - ds[1], [a, b] = S.q.who, same = S.q.way === "same"; return Math.abs(g) < 1e-6 ? (t <= 0 || ds[0] <= 0 ? "Both at home." : ds[0] >= S.q.D - 1e-6 ? `Both at ${S.q.to[0]}.` : `Side by side, ${vs(ds[0], dp)} ${c.da} from home.`) : `${same ? `${g > 0 ? a : b} is ahead by ` : "Apart by "}${vs(Math.abs(g), dp)} ${c.da}.`; }
      const p = partAt(R.lines[0], t), who = S.q.who; if(t >= R.T - 1e-9 && ds[0] < 1e-9) return `${who} is home again.`; return NB(!p.dir ? `${ds[0] < 1e-9 ? "Still at home." : `Stopped, ${vs(ds[0], dp)} ${c.da} from home.`}` : `${cap(c.ing)} ${p.dir > 0 ? "away from home" : "home"} at ${spd(c, p.v)}.`);
    }
    return null;
  }
  function tripRun(dt, L){ const R = S.R, T = R.T; L.t = Math.min(T, L.t + (R.real ? dt / 1000 : dt / 9000 * T)); if(L.t >= T - 1e-9){ L.t = T; return false; } return true; }
  const tripHit = p => { const F = tripLay(S.step).F; return p[0] > F.x - 26 && p[0] < F.R + 26 && p[1] > F.y - 6 && p[1] < G.H - (resFor(S.step).bot || 0); };
  function tripDown(p){ if(!tripHit(p)) return false; S.run = null; S.drag = { k:"time" }; tripMove(p); return true; }
  function tripMove(p){ const F = tripLay(S.step).F; S.live.t = tripSnap(clamp(F.ix(p[0]), 0, S.R.T)); }
  function tripOver(p){ return tripHit(p) ? "grab" : ""; }
  function tripPlay(){ const L = needLive(); if(S.run){ S.run = null; if(!S.R.real) L.t = tripSnap(L.t); draw(); return; } if(L.t >= S.R.T - 1e-9) L.t = 0; S.run = true; wake(); }
  function tripAct(act, v){ const L = needLive(); if(act === "play") tripPlay(); else if(act === "task"){ L.task = L.task === v ? null : v; draw(); } }
  function tripKey(e){ const up = e.key === "ArrowUp", dn = e.key === "ArrowDown", L = needLive(), R = S.R; if(e.key === " "){ tripPlay(); return true; } if(up || dn){ S.run = null; L.t = r6(clamp(L.t + (up ? 1 : -1) * (R.real ? .1 : axOf(R).xg / 5), 0, R.T)); draw(); return true; } return false; }

  /* ---------------- the question card ---------------- */
  function tripFig(){
    const q = S.q, R = S.R, A = axOf(R), c = R.c, two = R.lines.length > 1, n = Math.round(A.X / A.xg), m = Math.round(A.Y / A.yg), xk = [1, 2, 3, 4, 5, 6].find(i => n / i <= 9 && (R.ctx !== "bike" || 60 % (i * 10) === 0)) || 6, yk = [1, 2, 5, 10].find(i => m / i <= 9) || 10;
    return cardGraph({ H:240, win:[0, A.X, 0, A.Y], xg:A.xg, yg:A.yg, xl:r6(xk * A.xg), yl:r6(yk * A.yg), xt:`time (${c.tn})`, yt:R.real ? "distance (metres)" : `distance from home (${c.dn === "m" ? "metres" : c.dn})`, alt:"A distance–time graph",
      lines:R.lines.map((L, i) => ({ pts:L.pts, c:R.real ? COL.teal : two ? TCOL[i] : COL.line, sw:3.6 })), dots:R.real ? BOLT.filter((p, i) => i !== 1).map(p => [p[0], p[1], COL.tealD, 4]) : two ? [] : [[0, R.lines[0].pts[0][1], COL.start]],
      extra:(X, Y) => two ? R.lines.map((L, i) => { const v = nameSpots(R, q, p => [X(p[0]), Y(p[1])], 15, { x:X(0), R:X(A.X), y:Y(A.Y), B:Y(0) })[i]; return `<text x="${f1(v[0])}" y="${f1(v[1])}" font-size="15" text-anchor="middle" fill="${TDARK[i]}">${q.who[i]}</text>`; }).join("") : "" });
  }
  function tripWords(){
    const q = S.q, R = S.R, c = R.c; if(R.real) return { s:"Real data", slot:"Usain Bolt runs 100 m in 9.58 seconds: the world record, Berlin 2009.", note:"Is he running at the same speed all the way?" };
    if(R.lines.length > 1) return { s:"Two travellers, one road", slot:q.way === "same" ? `${q.who[0]} and ${q.who[1]} ${c.vb} from home to ${q.to[0]}, along the same road.` : `${q.who[0]} ${c.go} from home to ${q.to[0]}. At the same time, ${q.who[1]} ${c.go} home from ${q.to[0]}.`, note:q.way === "same" ? "Who leaves first? Who is faster? When does one catch the other?" : "Who is faster? When and where do they pass?" };
    if(q.own) return { s:"Your own trip", slot:"What does this graph say about the trip?", note:"Where does it stop? Where is it fastest?" };
    return { s:`A ${c.by}`, slot:`${q.who} ${c.go} to ${q.to[0]} ${q.to[1]}.`, note:`Where does ${q.who} stop? When is ${q.who} fastest?` };
  }

  /* =====================================================================
     THE GLASS (tab 4): drawn to the same scale as the height axis, so the water, the slices and the pen are always level.
     Each second's water is one slice, light then dark: the same amount every time, but not the same height.
     ===================================================================== */
  const WAT = ["#8fd0f5", "#55b3ea"], RTOP = 3.5, RLOW = .7, TAPV = 9.375, LX = 16;   /* a steady tap: a straight glass 5 cm wide fills in 8 seconds */
  /* the right-hand wall from height a to b: [radius, height], with both radii where the width jumps */
  function wallPts(r, a, b, jumps){
    const P = [[r(Math.min(GH, a + 1e-6)), a]], n = Math.max(2, Math.ceil((b - a) * 4)); for(let i = 1; i < n; i++){ const h = lerp(a, b, i / n); P.push([r(h), h]); }
    (jumps || []).forEach(j => { if(j > a + 1e-6 && j < b - 1e-6){ P.push([r(j - 1e-6), j - 1e-6], [r(j + 1e-6), j + 1e-6]); } }); P.push([r(b - 1e-6), b]);
    return P.sort((p, q) => p[1] - q[1]);
  }
  /* o = { cx, B (where 0 cm is), m, mx (pixels a centimetre up and across), q, r, h (time → height), T, t, tap 0 to 1, u } */
  function glassSvg(o){
    const { cx, B, m, mx, r, u } = o, v = f1, J = o.q.h1 && !o.q.rs ? [o.q.h1] : [], X = a => cx + a * mx, Y = h => B - h * m, g = o.q.rs ? "own" : o.q.g, all = wallPts(r, 0, GH, J), paper = g === "cone", lab = g === "cyl" || g === "flask"; let s = "";
    const shape = P => `M${P.map(p => `${v(X(p[0]))} ${v(Y(p[1]))}`).join("L")}L${P.slice().reverse().map(p => `${v(X(-p[0]))} ${v(Y(p[1]))}`).join("L")}Z`;
    if(lab && g === "cyl") s += `<path d="M${v(X(-r(0) - .75))} ${v(B + u * .42)}q0 ${v(-u * .42)} ${v(mx * .75)} ${v(-u * .42)}H${v(X(r(0)))}q${v(mx * .75)} 0 ${v(mx * .75)} ${v(u * .42)}z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6"/>`;
    s += `<path d="${shape(all)}" fill="${paper ? "#fbf1df" : "#f3f9fd"}"/>`;
    /* the water, a slice a second */
    if(o.t > 1e-6){
      const n = Math.ceil(o.t - 1e-6); for(let i = 0; i < n; i++){ const a = o.h(i), b = o.h(Math.min(o.t, i + 1)); if(b - a > 1e-4) s += `<path d="${shape(wallPts(r, a, b, J))}" fill="${WAT[i % 2]}" stroke="${WAT[i % 2]}" stroke-width=".6"/>`; }
      const top = o.h(o.t), w = r(Math.max(1e-6, top - 1e-6)); if(!o.flat) s += `<path d="M${v(X(-w))} ${v(Y(top))}H${v(X(w))}" stroke="${COL.waterD}" stroke-width="2"/>`;
    }
    /* the walls, open at the top; a measuring glass has marks and a lip, a paper cone has a seam */
    const edge = paper ? "#b98a4e" : "#5b7494", sw = Math.max(2.4, u * .19), R0 = r(1e-6), Rt = r(GH - 1e-6), lip = lab ? .28 : g === "own" || paper ? 0 : .16;
    if(lab) for(let i = 1; i < GH; i++) s += `<path d="M${v(X(r(i)))} ${v(Y(i))}h${v(-mx * (i % 2 ? .45 : .8))}" stroke="${edge}" stroke-width="1.3" opacity=".75"/>`;
    if(paper) s += `<path d="M${v(X(0))} ${v(B)}L${v(X(Rt * .32))} ${v(Y(GH))}" stroke="${edge}" stroke-width="1.2" opacity=".6"/>`;
    s += `<path d="M${v(X(-Rt - lip))} ${v(Y(GH) - u * .1)}L${all.slice().reverse().map(p => `${v(X(-p[0]))} ${v(Y(p[1]))}`).join("L")}L${all.map(p => `${v(X(p[0]))} ${v(Y(p[1]))}`).join("L")}L${v(X(Rt + lip))} ${v(Y(GH) - u * .1)}" fill="none" stroke="${edge}" stroke-width="${v(sw)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if(!paper && R0 > 1) s += `<path d="M${v(X(-r(9.6) + .42))} ${v(Y(9.6))}L${v(X(-r(8.1) + .42))} ${v(Y(8.1))}" stroke="#fff" stroke-width="${v(sw * 1.1)}" stroke-linecap="round" opacity=".85"/>`;
    return s;
  }
  /* the tap and its stream: the same width all the time, because the rate never changes */
  const streamSvg = (cx, y, to, u) => `<rect x="${f1(cx - u * .19)}" y="${f1(y - 1)}" width="${f1(u * .38)}" height="${f1(Math.max(0, to - y + 2))}" fill="#55b3ea" stroke="#3b9fd8" stroke-width=".8"/>`;
  function tapSvg(cx, y, u){
    const v = f1, c = "#94a3b8", d = "#64748b", z = u * .3; let s = "";
    s += `<path d="M${v(cx - u * 2.1)} ${v(y - u * 1.42)}H${v(cx - u * .1)}Q${v(cx + z * 1.5)} ${v(y - u * 1.42)} ${v(cx + z * 1.5)} ${v(y - u * .5)}V${v(y)}H${v(cx - z * 1.5)}V${v(y - u * .5)}Q${v(cx - z * 1.5)} ${v(y - u * .74)} ${v(cx - u * .7)} ${v(y - u * .74)}H${v(cx - u * 2.1)}Z" fill="${c}" stroke="${d}" stroke-width="1.6" stroke-linejoin="round"/>`;
    s += `<rect x="${v(cx - u * 1.42)}" y="${v(y - u * 1.86)}" width="${v(u * .28)}" height="${v(u * .46)}" fill="${c}" stroke="${d}" stroke-width="1.4"/><rect x="${v(cx - u * 1.86)}" y="${v(y - u * 2.12)}" width="${v(u * 1.16)}" height="${v(u * .32)}" rx="${v(u * .16)}" fill="#cbd5e1" stroke="${d}" stroke-width="1.4"/><path d="M${v(cx - u * 2.1)} ${v(y - u * 1.58)}v${v(u)}" stroke="${d}" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  }

  const fillX = k => idAt(k) === "live" ? LX : S.R.T + (S.R.T < 11 ? 1 : .5);
  function fillLay(k){
    const r = resFor(k), u = G.u, right = G.wide ? r.right : 0, W = G.W - right, T = r.top + u * 3.1, B = G.H - r.bot - u * 2.9, H = Math.max(80, B - T), m = H / GH, gw = Math.min(2 * RTOP * m, W * (G.wide ? .36 : .4)), mx = gw / (2 * RTOP), cx = u * .8 + gw / 2, nx = cx + gw / 2 + u * .75 + txW("12", u * .82) + u * .5;
    const F = plotF({ x:nx, y:T, w:Math.max(80, W - u * 1.6 - nx), h:H }, { x0:0, x1:fillX(k), y0:0, y1:GH });
    G.rc = { x0:4, x1:G.W - right - 4, y0:r.top + 2, y1:G.H - r.bot - 2 };
    return { F, P:{ x:cx, y:B, a:90, m, w:mx } };
  }
  /* the shape on the board, the water in it, at a step: the live glass grows out of the glass of the question */
  function fillAt(k){
    const q = S.q, R = S.R, id = idAt(k), e = G.e;
    if(id === "live"){ const L = needLive(), rB = glassR({ rs:L.rs }), z = e, A = z < 1 ? glassR(q) : null, f = z < 1 ? factsOf(h => lerp(A(h), rB(h), z), lerp(R.T, liveT(L), z)) : liveF(L); return { q:{ rs:L.rs }, r:f.r, h:f.h, T:f.T, t:S.run ? L.t : f.T }; }
    const T1 = fillT(k), T0 = k && e < 1 && id !== "fill" ? fillT(k - 1) : T1; return { q, r:R.r, h:R.h, T:R.T, t:id === "fill" ? e * R.T : lerp(T0, T1, e) };
  }
  function fillT(k){ const id = idAt(k); return id === "half" ? (S.votes.half == null ? S.R.T : 1) : atS(k, "fill") ? S.R.T : 0; }
  const liveT = L => factsOf(glassR({ rs:L.rs }), 1).vol / TAPV;
  function liveF(L){ const key = L.rs.join(); if(L.key !== key){ L.key = key; L.F = factsOf(glassR({ rs:L.rs }), liveT(L)); } return L.F; }
  /* the two slices to compare: from the widest part and the narrowest */
  function twoSlices(){
    const R = S.R, st = R.hs.slice(1).map((h, i) => h - R.hs[i]); if(R.line) return [1, R.T - 2]; if(R.jump){ const a = Math.round(S.q.g === "two" ? S.q.h1 / S.q.slow : S.q.h1 / (S.q.slow * S.q.k)), i = [Math.max(0, Math.floor(a / 2 - .01)), Math.min(R.T - 1, a + Math.floor((R.T - a) / 2))]; return i; }
    const hi = st.indexOf(Math.max(...st)), lo = st.indexOf(Math.min(...st)); return hi < lo ? [hi, lo] : [lo, hi];
  }
  function sceneFill(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, live = id === "live", v = S.votes[id], { F, P } = layNow(k, fillLay), Z = fillAt(k), mx = P.w, cx = P.x, hNow = Z.h(Z.t), blind = q.kind === "which" && !atS(k, "fill"), run = id === "fill" ? (e < 1 ? 1 : 0) : live && S.run ? 1 : 0;
    axesS(sp, F, { xg:1, yg:1, xl:F.sx > u * 1.1 ? 1 : 2, yl:F.sy > u * 1.2 ? 1 : 2, xt:"time (seconds)", yt:"height of the water (cm)" });
    const o = { cx, B:P.y, m:F.sy, mx, q:Z.q, r:Z.r, h:Z.h, T:Z.T, t:blind ? 0 : Z.t, u };
    if(!blind) sp.push(rawS("glass", glassSvg(o), { z:1, fi:[0, .06] })); else sp.push(rawS("noglass", `<rect x="${f1(cx - mx * 2.6)}" y="${f1(F.Y(GH))}" width="${f1(mx * 5.2)}" height="${f1(F.h)}" rx="${f1(u * .8)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="7 7"/>`, { z:1 }), txS("qm", cx, F.Y(GH / 2) + u, "?", { cls:"ui", fs:u * 3, c:COL.soft, own:true }));
    sp.push(rawS("tap", tapSvg(cx, F.y - u * .55, u), { z:1 })); if(run && !blind) sp.push(rawS("stream", streamSvg(cx, F.y - u * .55, F.Y(hNow), u), { z:1, fi:[0, .03], fo:[0, .1] }));
    /* the graph so far */
    const dark = q.kind === "which" && !live, n = z => Math.max(2, Math.ceil(z * 12)), lw = Math.max(3.4, u * .24), T = Z.T;
    if(dark) sp.push(plS("target", alongF(F, R.h, 0, R.T, n(R.T)), atS(k, "fill") ? COL.soft : COL.line, { sw:lw, z:1, dash:atS(k, "fill") ? "9 7" : null }));
    if(atS(k, "fill") && Z.t > .001){ const to = id === "half" ? R.T : Z.t; sp.push(plS("trace", alongF(F, Z.h, 0, to, n(to)), COL.water, { sw:lw, z:2 })); }
    if(live && S.run) sp.push(plS("ahead", alongF(F, Z.h, 0, T, n(T)), COL.faint, { sw:lw * .8, z:1, dash:"7 7" }));
    const two = id === "why" || id === "slice" && v != null, stair = id === "fill" || id === "same";
    if(stair) for(let i = 0; i < R.T; i++){ const a = seg(Z.t, i + .7, i + 1); if(a > 0) stepS(sp, "s" + i, F, [i, R.hs[i]], [i + 1, R.hs[i + 1]], { o:a * (id === "same" ? 1 : .8), sw:1.7, ay:id === "same" && F.sx > u * 1.9 && i % 2 === 0 ? `+${vs(r6(R.hs[i + 1] - R.hs[i]), 1)}` : null, fs:u * .84 }); }
    if(two){
      const J = q.h1 ? [q.h1] : []; twoSlices().forEach((i, j) => {
        const a = R.hs[i], b = R.hs[i + 1], W = wallPts(R.r, a, b, J), pts = W.map(p => [cx + p[0] * mx, F.Y(p[1])]).concat(W.slice().reverse().map(p => [cx - p[0] * mx, F.Y(p[1])])), big = b - a, fs = Math.min(u * .92, big * F.sy * .8);
        sp.push(pgS("sl" + j, pts, { fill:"#fed7aa", c:COL.step, sw:2.6, z:2 }));
        if(fs > u * .5) sp.push(txS("st" + j, cx, (F.Y(a) + F.Y(b)) / 2 + fs * .35, "1 second", { cls:"ui", fs, c:"#7c2d12", own:true, fix:true, z:3 }));
        if(id === "why"){
          const x0 = cx + R.r((a + b) / 2) * mx, xs = F.X(i + 1); sp.unshift(rawS("band" + j, `<rect x="${f1(x0)}" y="${f1(F.Y(b))}" width="${f1(Math.max(0, xs - x0))}" height="${f1(F.Y(a) - F.Y(b))}" fill="#fb923c" opacity=".14"/>`, { z:0 }));
          stepS(sp, "tw" + j, F, [i, a], [i + 1, b], { ax:"1 s", ay:`+${vs(r6(b - a), 1)} cm`, fs:u * .9, pri:6 });
        }
      });
    }
    if(id === "half"){ const y = F.Y(GH / 2); sp.unshift(lnS("hl", [cx - mx * R.rm - u * .3, y], [F.R, y], COL.times, { sw:2.4, o:.7, z:0 })); ynumS(sp, F, GH / 2, vs(GH / 2), COL.times); sp.push(txS("hlt", F.R - u * 2.6, y - u * .45, "half as deep", { cls:"ui", fs:u * .92, c:COL.times, pri:6, alts:[{ x:F.R - u * 2.6, y:y + u * 1.1 }] })); }
    /* the pen, level with the water */
    if(id === "fill" || id === "half" && v != null || live && S.run){ const p = F.P([Z.t, hNow]); sp.unshift(lnS("lev", [cx + Z.r(Math.max(1e-6, hNow - 1e-6)) * mx, p[1]], p, COL.water, { sw:2, o:.55, z:0, soft:true })); sp.push(dotS("pen", p, COL.waterD, u * .36, { z:4 }), txS("clock", p[0], F.B + u * 1.02, clockTx(Z.t), { fs:u * .86, c:"#fff", bg:COL.waterD, own:true, fix:true, z:4, cls:"ui" })); }
    if(live && !S.run){ const L = S.live, on = liveOn(); L.rs.forEach((a, i) => { sp.push(Object.assign(hdlS("r" + i, [cx + Z.r(clamp(i * 3, 1e-6, GH - 1e-6)) * mx, F.Y(i * 3)], COL.step, clamp(u * .5, 8.5, 13)), { o:on ? 1 : .999 })); }); }
    return sp;
  }

  /* ---------------- the cards ---------------- */
  const tileC = (b, s, cl) => `<div${cl ? ` class="${cl}"` : ""}><b>${b}</b><small>${s}</small></div>`;
  function fillCard(k, e){
    const R = S.R, t = Math.floor(e * R.T + 1e-6), i = Math.min(R.T - 1, t), full = e >= 1;
    return `<div class="vHead">${full ? `Full after ${R.T} seconds` : "The tap is on"}</div><div class="tiles">${tileC(`${t} s`, "time")}${tileC(`${vs(R.h(t), 1)} cm`, "height", "w")}</div><div class="vSay">${full ? "Every slice is one second’s water." : `Second ${i + 1}: one more slice, the same amount of water.`}</div>`;
  }
  function fillSay(){
    const q = S.q, R = S.R, st = i => r6(R.hs[i + 1] - R.hs[i]), ch = v => `<span class="stepC">+${vs(v, 1)}</span>`; let rows;
    if(R.line) rows = [[ch(st(0)), "cm every second, all the way up"]];
    else { const [a, b] = twoSlices(), W = i => R.r((R.hs[i] + R.hs[i + 1]) / 2), wide = W(a) > W(b); rows = [[ch(st(a)), wide ? "wide here: a short slice, a gentle line" : "narrow here: a tall slice, a steep line"], [ch(st(b)), wide ? "narrow here: a tall slice, a steep line" : "wide here: a short slice, a gentle line"]]; }
    return `<div class="vHead">${R.line ? "Each second" : "The same water, two slices"}</div><div class="readB">${rows.map(r => `<span>${r[0]}</span><span>${r[1]}</span>`).join("")}</div>${q.kind === "which" ? "" : verdict()}`;
  }
  /* the record: the height at every second */
  function recFill(){
    const R = S.R, id = curId();
    if(id === "live" && S.live){ const f = liveF(S.live), st = f.T > 10.5 ? 2 : 1, rows = []; for(let i = 0; i <= f.T + 1e-6; i += st) rows.push([i, Math.round(f.h(i) * 10) / 10]); return recTable(rows, { hx:"Time<small>(s)</small>", hy:"Height<small>(cm)</small>", st:(r, p) => ({ h:"+" + vs(r6(r[1] - p[1]), 1) }) }); }
    const rows = R.hs.map((h, i) => [i, Math.round(h * 10) / 10]), t = id === "fill" ? S.pr * R.T : R.T, up = Math.floor(t + 1e-6) + 1;
    return recTable(rows, { hx:"Time<small>(s)</small>", hy:"Height<small>(cm)</small>", upto:up, on:id === "fill" && S.pr < 1 ? up - 1 : -1, st:(r, p) => ({ h:"+" + vs(r6(r[1] - p[1]), 1) }) });
  }

  /* ---------------- shape a glass ---------------- */
  function fillLive(){ const r = S.R.r; return { rs:[0, 3, 6, 9, 12].map(h => Math.round(clamp(r(clamp(h, 1e-6, GH - 1e-6)), RLOW, RTOP) * 20) / 20), t:0, task:null }; }
  const STASK = {
    line:{ ic:"M4 18L28 4", t:"a straight line", ok:"Straight sides: every slice is the same height, so the line is straight.", no:"The same step every second needs the same width all the way up." },
    bend1:{ ic:"M4 18Q8 5 28 4", t:"steep, then gentle", ok:"Narrow at the bottom, wide at the top: tall slices first, then short ones.", no:"Steep means tall slices. Where must the glass be narrow?" },
    bend2:{ ic:"M4 18Q24 17 28 4", t:"gentle, then steep", ok:"Wide at the bottom, narrow at the top: short slices first, then tall ones.", no:"Gentle means short slices. Where must the glass be wide?" },
    s1:{ ic:"M4 18C10 5 21 17 28 4", t:"steep, gentle, steep", ok:"Narrow, wide, narrow: like a round bowl.", no:"The gentle part is in the middle. Where is the glass wide?" },
    s2:{ ic:"M4 18C20 17 11 5 28 4", t:"gentle, steep, gentle", ok:"Wide, narrow, wide: a glass with a waist.", no:"The steep part is in the middle. Where is the glass narrow?" }
  };
  function shapeKind(rs){
    const [a, b, c, d, e] = rs, mx = Math.max(...rs), mn = Math.min(...rs), up = b >= a - .06 && c >= b - .06 && d >= c - .06 && e >= d - .06, dn = b <= a + .06 && c <= b + .06 && d <= c + .06 && e <= d + .06;
    return mx / mn < 1.07 ? "line" : up && e / a > 1.15 ? "bend1" : dn && a / e > 1.15 ? "bend2" : c / a > 1.15 && c / e > 1.15 ? "s1" : a / c > 1.15 && e / c > 1.15 ? "s2" : "";
  }
  function shapeCard(){
    const L = needLive(); return `<div class="vHead">${L.task ? cap(STASK[L.task].t) : "Shape a glass"}</div><div class="vSay" data-dyn="msg"></div><div class="goR"><button type="button" class="ovChip go" data-act="fill"><span data-dyn="go"></span></button></div>` +
      `<div class="tryL">Can you make the graph…</div><div class="tryB five">${Object.keys(STASK).map(id => `<button type="button" class="tryC${L.task === id ? " on" : ""}" data-act="task" data-v="${id}" title="${STASK[id].t}" aria-label="${STASK[id].t}"><svg viewBox="0 0 32 22" aria-hidden="true"><path d="${STASK[id].ic}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join("")}</div>`;
  }
  function fillDyn(key, el){
    const L = S.live; if(!L || !L.rs) return null; if(key === "go") return S.run ? "Stop ■" : "Fill it ▸";
    if(key === "msg"){ const id = shapeKind(L.rs), T = L.task, good = !!T && T === id; if(el.classList.contains("good") !== good) el.classList.toggle("good", good);
      if(S.run) return `${vs(liveF(L).h(L.t), 1)} cm after ${Math.floor(L.t + 1e-6)} s`; if(T) return good ? STASK[T].ok : STASK[T].no;
      return id ? { line:"The same width all the way: a straight line.", bend1:"Narrow, then wide: steep, then gentle.", bend2:"Wide, then narrow: gentle, then steep.", s1:"Narrow, wide, narrow: steep, gentle, steep.", s2:"Wide, narrow, wide: gentle, steep, gentle." }[id] : "Steep wherever the glass is narrow, gentle wherever it is wide."; }
    return null;
  }
  function fillRun(dt, L){ const T = liveF(L).T; L.t = Math.min(T, L.t + dt / 520); if(L.t >= T - 1e-9){ L.t = T; return false; } return true; }
  const rHit = p => { const { F, P } = fillLay(S.step), L = S.live; let b = null; L.rs.forEach((a, i) => { const d = Math.min(dist(p, [P.x + a * P.w, F.Y(i * 3)]), dist(p, [P.x - a * P.w, F.Y(i * 3)])); if(d < 26 && (!b || d < b.d)) b = { i, d, s:p[0] < P.x ? -1 : 1 }; }); return b; };
  function fillDown(p){ if(S.run) return false; const h = rHit(p); if(!h) return false; S.drag = { k:"r", i:h.i, s:h.s }; return true; }
  function fillMove(p){ const { P } = fillLay(S.step), d = S.drag, L = S.live, near = L.rs.filter((x, i) => i !== d.i); let a = clamp((p[0] - P.x) * d.s / P.w, RLOW, RTOP); const z = near.find(x => Math.abs(x - a) * P.w < 5); a = z != null ? z : Math.round(a * 20) / 20; L.rs = L.rs.map((x, i) => i === d.i ? a : x); }
  function fillOver(p){ return !S.run && rHit(p) ? "grab" : ""; }
  function fillGo(){ const L = needLive(); if(S.run){ S.run = null; draw(); return; } L.t = 0; S.run = true; wake(); }
  function fillAct(act, v){ const L = needLive(); if(act === "fill") fillGo(); else if(act === "task"){ S.run = null; L.task = L.task === v ? null : v; draw(); } }
  function fillKey(e){ if(e.key === " "){ fillGo(); return true; } return false; }

  /* ---------------- small glasses: to choose, and on the question card ---------------- */
  function glassMini(q){ const r = glassR(q), m = 6.1; return `<svg viewBox="0 0 134 88" aria-hidden="true">${glassSvg({ cx:67, B:81, m, mx:m * 1.1, q, r, h:() => 0, T:q.T, t:0, u:9 })}</svg>`; }
  function fillFig(){
    const q = S.q, R = S.R; if(q.kind === "which") return cardGraph({ H:236, win:[0, R.T + .6, 0, GH], xg:1, yg:1, xl:R.T > 9 ? 2 : 1, yl:2, xt:"time (seconds)", yt:"height of the water (cm)", lines:[{ f:R.h, a:0, b:R.T }], alt:"The height of the water against time" });
    const u = 14, m = 13.2; return `<svg class="qFig" viewBox="0 0 420 214" role="img" aria-label="A tap above ${GLASS[q.g].n}">${tapSvg(210, 38, u)}${glassSvg({ cx:210, B:206, m, mx:m * 1.12, q, r:R.r, h:R.h, T:R.T, t:0, u })}</svg>`;
  }
  const fillWhy = { cyl:"Straight sides would give one straight line.", two:"Wide, then narrow: gentle first, then steep.", owt:"Narrow, then wide: steep first, then gentle.", cone:"A cone is narrow at the bottom: it climbs quickly, then flattens out.", flask:"A conical flask narrows as it goes up: gentle first, then steeper.", ball:"A round bowl is steep, then gentle, then steep.", waist:"A narrow waist is gentle, then steep, then gentle." };

  /* =====================================================================
     WHAT STEEP MEANS (tab 5): one equal block for every 1 across. The blocks are stacked beside the graph, level with it:
     equal blocks make a straight line, and the size of a block is how steep it is.
     ===================================================================== */
  const yName = s => `${s.y.n} (${s.y.$ ? "$" : s.y.ul || s.y.u})`, xName = s => s.x.n === s.x.u || s.x.n === `number of ${s.x.u}` ? s.x.n : `${s.x.n} (${s.x.u})`;
  const ICON = {
    pay:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 10v4M18 10v4"/>', heat:'<path d="M9 3h6M10 3v6.5L5.6 17a2.4 2.4 0 0 0 2.1 3.6h8.6a2.4 2.4 0 0 0 2.1-3.6L14 9.5V3"/><path d="M8.2 14.5h7.6"/>',
    ohm:'<path d="M2 12h3l1.6-5 3 10 3-10 3 10 1.8-5H22"/>', steel:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', glass:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 9l4-3M8 14l7-5.5M13 17l3-2.4"/>',
    run:'<circle cx="13" cy="4.4" r="1.9"/><path d="M12.6 8.2l-2.4 5.2 3.4 2.8 1 4.8M10.4 13.2L8 21M12.6 8.2l3 3.2 3.2.6M12.2 8.6L8.6 10l-1 3"/>', heart:'<path d="M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.3c0 6.2-8.5 11.2-8.5 11.2z"/><path d="M6 12h2.7l1.5-2.6 2.2 5 1.7-2.4H18"/>',
    kj:'<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>', tempo:'<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>', map:'<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    hill:'<path d="M2.5 20L9.5 7l4 7 2.5-4 5.5 10z"/>', print:'<path d="M5 4h14M12 4v4M9.5 8h5l-2.5 4z"/><path d="M6 20h12M7.5 17h9M9 14.5h6"/>', load:'<path d="M12 3v11M7.5 10L12 14.5 16.5 10"/><path d="M4 16v3.5h16V16"/>', phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 5h3M9.7 17.8h4.6M9.7 14.8h4.6"/>',
    cake:'<path d="M5.5 11h13l-1.7 9.5H7.2z"/><path d="M4.5 11a4 4 0 0 1 3.2-5.2A4.6 4.6 0 0 1 16.3 6 4 4 0 0 1 19.5 11z"/><path d="M10 11l.6 9.5M14 11l-.6 9.5"/>', cloth:'<ellipse cx="7" cy="8" rx="3.5" ry="4.5"/><path d="M7 3.5h10c2 0 3.5 2 3.5 4.5v12.5H9.5V12"/>', tank:'<path d="M5 5c0-1.4 3.1-2.5 7-2.5S19 3.6 19 5v14c0 1.4-3.1 2.5-7 2.5S5 20.4 5 19z"/><path d="M5 5c0 1.4 3.1 2.5 7 2.5S19 6.4 19 5M5 13c2.2 1.4 4.6-.6 7 .4s4.8.8 7-.4"/>',
    tax:'<path d="M5 3h14v18l-2.5-1.6L14 21l-2-1.6L10 21l-2.5-1.6L5 21z"/><path d="M9 8h6M9 12h6"/>', own:'<path d="M3 20L20 5"/><path d="M8.4 15.2h7.2V9"/>'
  };
  function sceneRate(k){ const q = S.q; return q.kind === "two" ? sceneTwo(k) : q.kind === "tax" ? sceneTax(k) : sceneOne(k); }
  function sideFrame(k, win, o){
    const r = resFor(k), u = G.u, right = G.wide ? r.right : 0, W = G.W - right, sw = o.stack ? clamp(W * .085, 26, 56) : 0, x = u * .8, lw = o.lw, nx = x + (sw ? sw + u * .6 : 0) + lw + u * .5, T = r.top + u * 2.3, B = G.H - r.bot - u * 2.9;
    G.rc = { x0:4, x1:W - 4, y0:r.top + 2, y1:G.H - r.bot - 2 };
    return { F:plotF({ x:nx, y:T, w:Math.max(80, W - u * 1.7 - nx), h:Math.max(80, B - T) }, win), P:{ x, y:B, a:90, m:1, w:sw } };
  }

  /* ---------------- one rate ---------------- */
  function oneLay(k){
    const R = S.R, W = rateWin(R), live = idAt(k) === "live", wide = Math.max(sideW(0, R.Y, gridY(R.Y)), sideW(W.y0, W.y1, W.st));
    return sideFrame(k, live ? { x0:0, x1:W.X, y0:W.y0, y1:W.y1 } : { x0:0, x1:R.X, y0:0, y1:R.Y }, { stack:true, lw:wide });
  }
  /* the pile of blocks: the start, then one block for every 1 across; taken away, a block is only an outline */
  function pileS(sp, P, F, c, m, upto, o){
    o = o || {}; const x = P.x, w = P.w, v = f1; let s = "";
    const box = (a, b, fill, edge, dash, op) => { const y0 = F.Y(Math.max(a, b)), h = Math.abs(F.Y(a) - F.Y(b)); if(h < .4) return; s += `<rect x="${v(x)}" y="${v(y0)}" width="${v(w)}" height="${v(h)}" fill="${fill}" stroke="${edge}" stroke-width="1.6"${dash ? ` stroke-dasharray="${dash}"` : ""} opacity="${(op == null ? 1 : op).toFixed(2)}"/>`; };
    const n = Math.ceil(upto - 1e-6), end = c + m * upto; if(c > 1e-9) box(F.y0 > 0 ? F.y0 : 0, m < 0 ? Math.max(0, end) : c, "#bfdbfe", "#3b82f6");
    for(let i = 0; i < n; i++){ const a = c + m * i, b = c + m * Math.min(upto, i + 1), hot = !o.hi || i >= o.hi[0] - 1e-6 && i < o.hi[1] - 1e-6, below = m < 0; box(a, b, below ? "#fff7ed" : hot ? (i % 2 ? "#fdba74" : "#fed7aa") : "#ffedd5", hot ? "#c2410c" : "#fdba74", below ? "4 4" : null, hot ? 1 : .55); }
    sp.push(rawS(o.key || "pile", s, { z:1 }));
  }
  const pop = (x, y, tx, o) => txS(o.k, x, y, tx, o);
  function sceneOne(k){
    const q = S.q, R = S.R, s = R.s, id = idAt(k), sp = [], u = G.u, e = G.e, live = id === "live", v = S.votes[id], W = rateWin(R), { F, P } = layNow(k, oneLay), L = live ? needLive() : null, z = live ? e : 1;
    const c = live ? lerp(R.c, W.c, z) : R.c, m = live ? lerp(R.m, L.m, z) : R.m, X = F.x1, f = x => c + m * x, lw = Math.max(3.6, u * .25), yg0 = gridY(R.Y), xg0 = s.xs || (R.X <= 3 ? .5 : 1), dn = m < 0;
    const base = { xt:xName(s), yt:yName(s), ytx:P.x }, xl = g => [1, 2, 4, 5, 10].map(n => n * g).find(n => n * F.sx > txW(vs(F.x1), u * .82) + u * .5) || g * 10, yl = g => [1, 2, 5].map(n => n * g).find(n => n * F.sy > u * 1.15) || g * 10;
    if(!live || z < 1) axesS(sp, F, Object.assign({ xg:xg0, yg:yg0, xl:xl(xg0), yl:yl(yg0), o:live ? 1 - z : 1 }, base)); if(live && z > 0) axesS(sp, F, Object.assign({ key:"L", xg:W.xg, yg:W.st, xl:xl(W.xg), yl:yl(W.st), o:z }, base));
    const t = id === "axes" ? e * X : id === "card" ? X : X; if(s.pic && atS(k, "pic") && !live) sp.push(pgS("ground", [F.P([0, 0]), F.P([0, f(0)]), F.P([X, f(X)]), F.P([X, 0])], { fill:"#bbf7d0", z:0, o:.8 }));
    const A = id === "tri" ? [0, q.n] : id === "one" ? [0, lerp(q.n, 1, e)] : atS(k, "any") && id === "any" ? (() => { const a = anyTri(R); return [lerp(0, a[0], e), lerp(1, a[1], e)]; })() : id === "name" || id === "pic" || id === "steep" ? [0, 1] : null;
    pileS(sp, P, F, c, m, live ? X : t, { hi:A && !live ? [Math.floor(A[0] + 1e-6), Math.max(1, Math.ceil(A[1] - 1e-6))] : null });
    sp.push(plS("line", [F.P([0, f(0)]), F.P([t, f(t)])], COL.line, { sw:lw, z:2 })); if(c > 0 || live) sp.push(dotS("s0", F.P([0, c]), COL.start, u * .36, { z:3 }));
    if(id === "axes"){ const p = F.P([t, f(t)]); sp.unshift(lnS("lev", [P.x + P.w, p[1]], p, COL.teal, { sw:2, o:.5, z:0, soft:true })); sp.push(lnS("now", [p[0], F.B], p, COL.faint, { sw:1.4, dash:"3 4", z:1 }), dotS("pen", p, COL.teal, u * .36, { z:4 })); }
    if(A){
      const [a, b] = A, n = id === "one" ? (e < .5 ? q.n : 1) : id === "tri" ? q.n : id === "any" ? anyTri(R)[1] - anyTri(R)[0] : 1;
      /* cutting it up: the big step is n equal steps */
      if(id === "one") for(let i = 0; i < q.n; i++) stepS(sp, "c" + i, F, [i, f(i)], [Math.min(q.n, i + 1), f(Math.min(q.n, i + 1))], { sw:1.5, o:.5 * seg(e, .1, .5) });
      stepS(sp, "T", F, [a, f(a)], [b, f(b)], { ax:rateX(s, r6(n)), ay:rateY(s, Math.abs(m) * n), pri:6, sw:2.8, fs:u * .96 });
    }
    if(id === "steep" && v != null){ const m2 = m * 1.5, x2 = dn ? Math.min(X, (0 - c) / m2) : Math.min(X, (F.y1 - c) / m2); sp.push(plS("steeper", [F.P([0, c]), F.P([x2, c + m2 * x2])], COL.times, { sw:lw, dash:"10 7", z:2 })); stepS(sp, "T2", F, [0, c], [1, c + m2], { ay:rateY(s, Math.abs(m2)), c:COL.times, pri:5, fs:u * .92 }); }
    if(live){
      const p = F.P([X, f(X)]), one = X <= 2 ? 1 : 1; sp.push(plS("was", [F.P([0, c]), F.P([X, c + R.m * X])], COL.faint, { sw:lw * .8, dash:"7 7", z:1, o:z }));
      stepS(sp, "T", F, [0, c], [one, f(one)], { ax:rateX(s, 1), ay:`${m > 0 ? "+" : m < 0 ? MINUS : "+"}${rateY(s, Math.abs(r6(m)))}`, pri:6, sw:2.8, fs:u * .96, o:z }); sp.push(Object.assign(hdlS("end", p, COL.step, clamp(u * .62, 10, 16)), { o:z }));
    }
    return sp;
  }

  /* ---------------- two graphs about the same thing, on different scales ---------------- */
  const twoN = R => R.X === 3 ? 2 : Math.max(2, Math.floor(R.X / 2));
  const twoL = () => { const q = S.q, R = S.R, a = { m:R.m, Y:R.Y }, b = { m:R.m2, Y:R.Y2 }; return q.first ? [a, b] : [b, a]; };
  function bigLay(k, Y){ const lw = sideW(0, Math.max(Y, S.R.Y2 * 4), gridY(S.R.Y2)); return sideFrame(k, { x0:0, x1:S.R.X, y0:0, y1:Y }, { lw }).F; }
  function pairLay(k){
    const r = resFor(k), u = G.u, W = G.W - (G.wide ? r.right : 0), lw = sideW(0, Math.max(S.R.Y, S.R.Y2), gridY(S.R.Y2)), T = r.top + u * 3.2, H = Math.max(80, Math.min(G.H - r.bot - u * 2.9 - T, W * .62)), w = (W - u * 2.6 - 2 * (lw + u * .9)) / 2;
    G.rc = { x0:4, x1:W - 4, y0:r.top + 2, y1:G.H - r.bot - 2 }; return twoL().map((l, i) => plotF({ x:u * .4 + lw + u * .5 + i * (w + lw + u * 1.9), y:T, w, h:H }, { x0:0, x1:S.R.X, y0:0, y1:l.Y }));
  }
  function sceneTwo(k){
    const R = S.R, s = R.s, id = idAt(k), sp = [], u = G.u, e = G.e, live = id === "live", LL = twoL(), one = atS(k, "same"), z = id === "same" ? e : one ? 1 : 0, B = z < 1 ? pairLay(k) : null, YB = Math.max(R.Y, R.Y2), lw = Math.max(3.6, u * .25), xg = s.xs || (R.X <= 3 ? .5 : 1), C = [COL.teal, COL.times], N = twoN(R), so = 1 - seg(z, 0, .35), bo = seg(z, .55, 1);
    const big = one ? bigLay(k, live ? lerp(YB, needLive().Y, e) : YB) : null, xl = F => [1, 2, 4, 5, 10].map(n => n * xg).find(n => n * F.sx > txW(vs(F.x1), u * .82) + u * .6) || xg * 10, yl = (F, g) => [1, 2, 5].map(n => n * g).find(n => n * F.sy > u * 1.15) || g * 10;
    if(!live) LL.forEach((l, i) => {
      const F = one ? (z < 1 ? mixF(B[i], big, z) : big) : B[i], g = gridY(l.Y), gb = gridY(YB), hot = id === "scale" || id === "each", f = x => l.m * x, short = F.w < txW(xName(s), Math.min(u * .84, 17), "ui") + 8;
      if(so > 0) axesS(sp, B[i], { key:"p" + i, xg, yg:g, xl:xl(F), yl:yl(F, g), xt:short ? s.x.u : xName(s), yt:F.w + u * 2 < txW(yName(s), Math.min(u * .84, 17), "ui") ? (s.y.$ ? "$" : s.y.ul || s.y.u) : yName(s), ytx:F.x - u * .9, o:so });
      if(bo > 0 && i === 0) axesS(sp, big, { key:"q", xg, yg:gb, xl:xl(big), yl:yl(big, gb), xt:xName(s), yt:yName(s), ytx:big.x - u * .9, o:bo });
      sp.push(plS("l" + i, [F.P([0, 0]), F.P([R.X, f(R.X)])], C[i], { sw:lw, z:2 }));
      const chipO = { cls:"ui", fs:u * 1.05, c:"#fff", bg:C[i], z:4, own:true }, e1 = F.P([R.X, f(R.X)]), off = one ? seg(z, .3, 1) : 0, cx = lerp(F.x + u * .3, e1[0] - u * 1.1, off), cy = lerp(F.y - u * 2, e1[1] + (l.m >= Math.max(R.m, R.m2) ? -u * .9 : u * 1.6), off); sp.push(txS("ab" + i, one ? cx : F.x + u * 3.1, one ? cy : F.y - u * 2.05, one && z > .5 ? "AB"[i] : `Graph ${"AB"[i]}`, chipO));
      if(hot && !one){
        const p = F.P([0, 0]), r = F.P([0, g]), on = id === "scale" ? 1 : 0; if(on){ sp.push(rawS("sq" + i, `<rect x="${f1(F.x)}" y="${f1(r[1])}" width="${f1(F.w)}" height="${f1(p[1] - r[1])}" fill="#fed7aa" opacity=".65"/>`, { z:1 })); sp.push(linS("sa" + i, [F.x + F.w * .62, p[1]], [F.x + F.w * .62, r[1]], COL.step, { sw:2.6, h0:true, z:3 }), txS("st" + i, F.x + F.w * .62 + txW(rateY(s, g), u) / 2 + u * .5, (p[1] + r[1]) / 2 + u * .34, rateY(s, g), { fs:u, c:COL.step, own:true, pri:7 })); }
      }
      if(id === "each") stepS(sp, "t" + i, F, [0, 0], [N, l.m * N], { ay:rateY(s, l.m * N), ax:rateX(s, N), pri:6, fs:u * .96 });
      if(one){ const p = F.P([N, l.m * N]), up = l.m >= Math.max(R.m, R.m2), tx = rateY(s, l.m * N), w = txW(tx, u * .96) / 2 + u * .55; sp.push(lnS("t" + i + "y", [p[0], F.B], p, C[i], { sw:2.6, z:2 }), dotS("td" + i, p, C[i], u * .38, { z:4 }), txS("t" + i + "b", up ? p[0] - w : p[0] + w, up ? p[1] - u * .3 : p[1] + u * .9, tx, { fs:u * .96, c:TDARK[i], own:true, pri:6 })); }
    });
    if(id === "look"){ G.hits = LL.map((l, i) => ({ v:"AB"[i], pts:[B[i].P([0, 0]), B[i].P([R.X, l.m * R.X])] })); }
    if(live){
      const L = needLive(), F = big, g = STEPY.find(q => F.y1 / q <= 9.01) || F.y1 / 8, m = R.m2, xe = Math.min(R.X, F.y1 / m), own1 = L.hy != null ? L.hy : F.y + F.h * .36;
      axesS(sp, F, { key:"q", xg, yg:g, xl:xl(F), yl:yl(F, g), xt:xName(s), yt:yName(s), ytx:F.x - u * .9 });
      sp.push(plS("l" + LL.findIndex(l => l.m === m), [F.P([0, 0]), F.P([xe, m * xe])], C[LL.findIndex(l => l.m === m)], { sw:lw, z:2 })); stepS(sp, "t", F, [0, 0], [N, m * N], { ax:rateX(s, N), ay:rateY(s, m * N), pri:6, fs:u * .96, o:N * m <= F.y1 ? 1 : 0 });
      sp.push(rawS("pull", `<path d="M${f1(F.x)} ${f1(own1 - u * 1.5)}l${f1(u * .5)} ${f1(u * .62)}h${f1(-u)}zM${f1(F.x)} ${f1(own1 + u * 1.5)}l${f1(u * .5)} ${f1(-u * .62)}h${f1(-u)}z" fill="${COL.live}"/>`, { z:4, o:e })); sp.push(Object.assign(hdlS("scale", [F.x, own1], COL.live, clamp(u * .56, 9, 14)), { o:e }));
    }
    return sp;
  }

  /* ---------------- tax: a line whose steepness changes ---------------- */
  const TX = 120000, TY = 30000, K = v => money(v);
  function taxLay(k){ return sideFrame(k, { x0:0, x1:TX, y0:0, y1:TY }, { lw:txW("$30,000", G.u * .82) }); }
  const TPC = [["#0d9488", "0c"], [COL.step, "15c"], [COL.times, "30c"]];
  function sceneTax(k){
    const id = idAt(k), sp = [], u = G.u, e = G.e, live = id === "live", { F } = layNow(k, taxLay), lw = Math.max(3.8, u * .27), xl = [10000, 20000, 40000, 60000].find(n => n * F.sx > txW("$100,000", u * .82) + u * .5) || 60000, t = id === "axes" ? e * TX : TX, br = [0, 18200, 45000, TX], bits = atS(k, "bits");
    axesS(sp, F, { xg:10000, yg:5000, xl, yl:F.sy * 5000 > u * 1.15 ? 5000 : 10000, xf:K, yf:K, xt:"taxable income for the year", yt:"tax payable", ytx:u * .8 });
    const pts = [0, 18200, 45000].filter(x => x < t).concat([t]).map(x => F.P([x, taxOn(x)])); if(!bits) sp.push(plS("line", pts, COL.line, { sw:lw, z:2 }));
    else br.slice(1).forEach((b, i) => sp.push(plS("bit" + i, [F.P([br[i], taxOn(br[i])]), F.P([b, taxOn(b)])], TPC[i][0], { sw:lw + 1.2, z:2 })));
    if(id === "axes") sp.push(dotS("pen", F.P([t, taxOn(t)]), COL.teal, u * .36, { z:4 }));
    const mark = (key, x, c, o) => { const y = taxOn(x), p = F.P([x, y]), fs = u * .88; sp.push(lnS(key + "v", [p[0], F.B], p, c, { sw:2, dash:"6 5", z:1, o }), lnS(key + "h", [F.x, p[1]], p, c, { sw:2, dash:"6 5", z:1, o }), dotS(key + "d", p, c, u * .4, { z:4, o }), txS(key + "x", p[0], F.B + u * 1.02, K(x), { fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", o }), txS(key + "y", F.x + txW(K(y), fs, "ui") / 2 + u * .5, p[1] - u * .45, K(y), { fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui", o })); };
    if(atS(k, "half") && !bits) mark("h", 50000, COL.tealD, 1); if(id === "twice2"){ mark("g", 100000, COL.step, 1); const a = F.P([0, 0]), b = F.P([100000, 11040]); sp.push(lnS("prop", a, b, COL.soft, { sw:2.4, dash:"8 7", z:1 }), dotS("pd", b, COL.soft, u * .34, { z:3 }), txS("pt", F.X(75000), F.Y(4600), `twice ${K(5520)} is ${K(11040)}`, { cls:"ui", fs:u * .86, c:COL.muted, pri:5, own:true })); }
    if(bits) br.slice(1).forEach((b, i) => {
      const x0 = br[i], m = (x0 + b) / 2, p = F.P([m, taxOn(m)]), tx = TPC[i][1]; if(i) sp.push(lnS("br" + i, [F.X(x0), F.B], [F.X(x0), F.Y(taxOn(x0)) - u * .4], COL.faint, { sw:1.8, dash:"4 4", z:1 }), txS("bt" + i, F.X(x0), F.B + u * 1.02, K(x0), { fs:u * .82, c:COL.line, bg:"#e2e8f0", own:true, fix:true, z:3, cls:"ui", o:live ? 0 : 1 }));
      sp.push(txS("bl" + i, p[0] - (i ? u * 1.5 : 0), p[1] - u * (i ? .9 : .75), tx, { cls:"ui", fs:u * 1.05, c:"#fff", bg:TPC[i][0], own:true, pri:6 }));
    });
    if(live){ const L = needLive(), p = F.P([L.x, taxOn(L.x)]), i = L.x < 18200 ? 0 : L.x < 45000 ? 1 : 2; sp.push(lnS("now", [p[0], F.B], p, COL.live, { sw:2, dash:"5 4", z:2 }), lnS("lev", [F.x, p[1]], p, COL.live, { sw:2, dash:"5 4", z:1 }), dotS("pen", p, COL.live, u * .42, { z:4 })); pillS(sp, "clock", p[0], F.B, K(L.x), COL.live); }
    return sp;
  }

  /* ---------------- the cards ---------------- */
  function twoCard(k, e){
    const R = S.R, s = R.s, LL = twoL(), id = idAt(k), v = S.votes.look, big = Math.abs(LL[1].m) > Math.abs(LL[0].m) ? "B" : "A", g = LL.map(l => gridY(l.Y)), row = (t, a, b, on) => `<tr class="${on ? "on" : ""}"><th>${t}</th><td>${a}</td><td>${b}</td></tr>`;
    const said = id !== "same" || v == null ? "" : v === big ? `<div class="vSay good">We chose graph ${v}: yes.</div>` : v === "n" ? `<div class="vSay good">We couldn’t tell by looking: right, the scales are different.</div>` : `<div class="vSay bad">We chose graph ${v}. Its line only looks steeper, because of its scale.</div>`;
    return `<table class="cmp"><tr><th></th><th class="a">A</th><th class="b">B</th></tr>${row("One square up", rateY(s, g[0]), rateY(s, g[1]), id === "scale")}${atS(k, "each") ? row(cap(rateX(s, twoN(R))), rateY(s, LL[0].m * twoN(R)), rateY(s, LL[1].m * twoN(R))) + row(`For every ${s.x.one}`, rateY(s, LL[0].m), rateY(s, LL[1].m), true) : ""}</table>${id === "same" ? `<div class="vSay">On the same axes, graph ${big} is steeper: more for every ${s.x.one}.</div>` : ""}${said}`;
  }
  const RTASK = { up:"twice as much", flat:"a flat line", neg:"the other way" };
  function rateCard(){
    const L = needLive(), R = S.R, s = R.s, T = s.up ? Object.keys(RTASK) : [];
    return `<div class="bigN" data-dyn="rate"></div><div class="vSay" data-dyn="msg"></div>${T.length ? `<div class="tryL">Can you make…</div><div class="askL tasks one">${T.map(id => `<button type="button" class="ovChip${L.task === id ? " on" : ""}" data-act="task" data-v="${id}">${id === "up" ? `${rateY(s, Math.abs(R.m) * 2)} for every ${s.x.one}` : RTASK[id]}</button>`).join("")}</div>` : ""}`;
  }
  function scaleCard(){ needLive(); return `<div class="bigN">${rateY(S.R.s, S.R.m2)} <small>for every ${S.R.s.x.one}</small></div><div class="vSay" data-dyn="msg"></div>`; }
  function taxCard(){ needLive(); return `<div class="tiles" data-dyn="tiles"></div><div class="vSay" data-dyn="msg"></div>`; }
  function taxSay(){ const v = S.votes.twice; return `<div class="vHead">Twice the income</div><div class="readB"><span>× 2</span><span>${K(50000)} to ${K(100000)}</span><span>× 3.7</span><span>${K(5520)} to ${K(20520)} tax</span></div>${v == null ? "" : v === "c" ? `<div class="vSay good">We said more than twice as much: yes.</div>` : `<div class="vSay bad">We said ${v === "a" ? "the same" : "twice as much"}. That needs one straight line from zero.</div>`}`; }
  function rateLive(){ const q = S.q, R = S.R; return q.kind === "two" ? { Y:Math.max(R.Y, R.Y2), hy:null } : q.kind === "tax" ? { x:50000 } : { m:R.m, task:null }; }
  function rateDyn(key, el){
    const L = S.live, q = S.q, R = S.R; if(!L) return null; const good = g => { if(el.classList.contains("good") !== !!g) el.classList.toggle("good", !!g); };
    if(q.kind === "tax"){ const i = L.x < 18200 ? 0 : L.x < 45000 ? 1 : 2; if(key === "tiles") return tileC(K(L.x), "income") + tileC(K(Math.round(taxOn(L.x))), "tax", "b"); return i === 0 ? "On this flat part, an extra dollar of income adds no tax." : `On this part, every extra dollar adds ${TPC[i][1]} of tax. The dollars before it don’t change.`; }
    if(q.kind === "two"){ const F = bigLay(S.step, L.Y), a = Math.atan2(R.m2 * F.sy, F.sx) * 180 / Math.PI; return `The line looks ${a > 58 ? "very steep" : a > 38 ? "steep" : a > 18 ? "gentle" : "nearly flat"}. Nothing else has changed: read the numbers up the side.`; }
    const s = R.s, m = L.m, b = R.m, fwd = m * b > 0;
    if(key === "rate") return `${m > 0 ? "+" : m < 0 ? MINUS : ""}${rateY(s, Math.abs(m))} <small>for every ${s.x.one}</small>`;
    if(key === "msg"){
      const T = L.task, done = T === "up" ? Math.abs(m - 2 * b) < 1e-6 : T === "flat" ? m === 0 : T === "neg" ? m * b < 0 : false; good(done); const mean = m === 0 ? `Flat: ${s.flat || "no change at all"}.` : !fwd ? `${b > 0 ? "Going down" : "Going up"}: ${s.down || "the opposite change"}.` : Math.abs(m - b) < 1e-6 ? `${cap(s.is || "the rate")}: ${perOne(s, b)}.` : Math.abs(m) > Math.abs(b) ? `Steeper: ${s.up || `more for every ${s.x.one}`}.` : `Less steep: less change for every ${s.x.one}.`;
      return NB(T && !done ? `Drag the end of the line to make ${T === "up" ? `${rateY(s, Math.abs(b) * 2)} for every ${s.x.one}` : T === "flat" ? "a flat line" : `a line that goes ${b > 0 ? "down" : "up"}`}.` : mean);
    }
    return null;
  }
  const MST = m => [.05, .1, .2, .25, .5, 1, 2, 5, 10, 20].find(z => m / z <= 30.01) || m / 20;
  function rateHit(p){
    const q = S.q; if(q.kind === "tax"){ const F = taxLay(S.step).F; return p[0] > F.x - 26 && p[0] < F.R + 26 && p[1] > F.y - 8 && p[1] < G.H - (resFor(S.step).bot || 0); }
    if(q.kind === "two"){ const F = bigLay(S.step, S.live.Y); return p[0] > F.x - u4() && p[0] < F.x + u4() * .6 && p[1] > F.y - 20 && p[1] < F.B - F.h * .06; }
    const F = oneLay(S.step).F, R = S.R, W = rateWin(R); return dist(p, F.P([W.X, W.c + S.live.m * W.X])) < 34;
  }
  const u4 = () => G.u * 4;
  function rateDown(p){ if(!rateHit(p)) return false; const q = S.q; S.drag = { k:"rate" }; if(q.kind === "two"){ const F = bigLay(S.step, S.live.Y); S.drag.v = F.iy(p[1]); S.live.hy = p[1]; } rateMove(p); return true; }
  function rateMove(p){
    const q = S.q, L = S.live, R = S.R; if(q.kind === "tax"){ const F = taxLay(S.step).F, x = clamp(F.ix(p[0]), 0, TX), near = [18200, 45000, 50000, 100000].find(z => Math.abs(z - x) * F.sx < 5); L.x = near || Math.round(x / 500) * 500; return; }
    if(q.kind === "two"){ const F = bigLay(S.step, L.Y), fr = clamp((F.B - p[1]) / F.h, .04, 1), Y1 = Math.max(R.Y, R.Y2); L.Y = clamp(S.drag.v / fr, R.m2 * R.X * .55, Y1 * 6); L.hy = clamp(F.B - S.drag.v / L.Y * F.h, F.y, F.B); return; }
    const F = oneLay(S.step).F, W = rateWin(R), st = MST(Math.abs(R.m)), raw = clamp((F.iy(p[1]) - W.c) / W.X, W.lo, W.hi), near = [0, R.m, 2 * R.m].filter(z => z >= W.lo - 1e-9 && z <= W.hi + 1e-9).find(z => Math.abs(z - raw) * W.X * F.sy < 7); L.m = near != null ? near : r6(clamp(Math.round(raw / st) * st, W.lo, W.hi));
  }
  function rateUp(){ if(S.q.kind === "two") S.live.hy = null; }
  function rateOver(p){ return rateHit(p) ? "grab" : ""; }
  function rateAct(act, v){ const L = needLive(); if(act === "task"){ L.task = L.task === v ? null : v; draw(); } }
  function rateKey(e){
    const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0, L = needLive(), R = S.R, q = S.q; if(!d) return false;
    if(q.kind === "tax") L.x = clamp(L.x + d * 1000, 0, TX); else if(q.kind === "two") L.Y = clamp(L.Y * (d > 0 ? .85 : 1 / .85), R.m2 * R.X * .55, Math.max(R.Y, R.Y2) * 6); else { const W = rateWin(R); L.m = r6(clamp(L.m + d * MST(Math.abs(R.m)), W.lo, W.hi)); } draw(); return true;
  }

  /* ---------------- the question card ---------------- */
  function rateFig(){
    const q = S.q, R = S.R, s = R.s; if(q.kind === "tax") return cardGraph({ H:236, win:[0, TX, 0, TY], xg:20000, yg:5000, xl:40000, yl:10000, xf:K, yf:K, xt:"taxable income for the year", yt:"tax payable", lines:[{ pts:[[0, 0], [18200, 0], [45000, 4020], [TX, taxOn(TX)]] }], alt:"Tax against income" });
    const xg = s.xs || (R.X <= 3 ? .5 : 1), one = (m, Y, W, H, c, t) => cardGraph({ W, H, win:[0, R.X, 0, Y], xg, yg:gridY(Y), xl:R.X > 6 && W < 300 ? 2 : R.X <= 3 ? .5 : 1, yl:Y / gridY(Y) > 6 && H < 200 ? gridY(Y) * 2 : gridY(Y), xt:t ? s.x.u : xName(s), yt:t ? `Graph ${t}: ${yName(s)}` : yName(s), lines:[{ pts:[[0, R.c], [R.X, R.c + m * R.X]], c }], dots:R.c ? [[0, R.c, COL.start]] : [], alt:"A straight-line graph" });
    if(q.kind === "two") return `<div class="twoF">${twoL().map((l, i) => one(l.m, l.Y, 262, 196, [COL.teal, COL.times][i], "AB"[i])).join("")}</div>`; return one(R.m, R.Y, 460, 236);
  }
  function rateWords(){
    const q = S.q, R = S.R, s = R.s; if(q.kind === "tax") return { t:"Tax and income", s:"Real rates for 2026–27", slot:"How does the tax on a year’s income grow as the income grows?", note:"Does twice the income mean twice the tax?", ic:ICON.tax };
    if(q.kind === "two") return { t:s.t, s:s.sub, slot:`Which graph has more for every ${s.x.one}?`, note:"Decide before you read the numbers.", ic:ICON[s.id] };
    return { t:s.t, s:s.sub, slot:"What does the steepness of this line mean?", note:s.real || "", ic:ICON[s.id] || ICON.own };
  }

  /* =====================================================================
     THE SCENE OF A STEP, THE QUESTION CARD, HANDS, YOUR OWN, SETTINGS
     ===================================================================== */
  function sceneRaw(k){
    const q = S.q; G.hits = [];
    return q.tab === 1 ? sceneWalk(k) : q.tab === 2 ? (q.kind === "can" ? sceneCan(k) : sceneMatch(k)) : q.tab === 3 ? sceneTrip(k) : q.tab === 4 ? sceneFill(k) : sceneRate(k);
  }
  function cardParts(){
    const q = S.q, R = S.R;
    if(q.tab === 1) return { t:"Walk it", s:"A walk becomes a graph", slot:R.story, fig:flatFig(), note:`What will the graph of ${q.who}’s distance from home look like?` };
    if(q.tab === 2 && q.kind === "can") return { t:"Can it be walked?", s:"Four graphs", slot:"Three of these graphs are walks. Nobody could walk the other one.", fig:`<div class="qGs">${R.L.map(x => miniGraph({ win:[10.3, 10.3], lines:[{ pts:x.pts }] })).join("")}</div>`, note:"Which one is it, and why?" };
    if(q.tab === 2) return { t:"Match it", s:"A graph becomes a walk", slot:"How would you walk this graph?", fig:graphFig(), note:"Where do you start? When do you walk, which way, and how fast?" };
    if(q.tab === 3) return Object.assign({ t:"Read the trip", fig:tripFig() }, tripWords());
    if(q.tab === 4) return q.kind === "which" ? { t:"Which glass is it?", s:"A tap runs at a steady rate", slot:"Four glasses. This graph belongs to one of them.", fig:fillFig(), note:"The same amount of water every second. Where is the graph steep, and why?" }
      : { t:"Fill it", s:"A tap runs at a steady rate", slot:`A steady tap fills ${GLASS[q.g].n}.`, fig:fillFig(), note:"How will the height of the water change as time goes by?" };
    return Object.assign({ fig:rateFig() }, rateWords());
  }
  /* the walk as a small map: the street, and an arrow for each part */
  function flatFig(){
    const q = S.q, R = S.R, W = 520, n = R.parts.length, m = 40, x = s => 62 + s * m, top = 14 + n * 24, H = top + 74; let h = "";
    h += `<rect x="18" y="${top}" width="484" height="40" rx="8" fill="#dcf5e3"/><rect x="52" y="${top + 11}" width="450" height="18" fill="#efe9dc"/>`;
    for(let i = 0; i <= STREET; i++) h += `<path d="M${x(i)} ${top + 11}v18" stroke="#d3c7ae" stroke-width="1.5"/><text x="${x(i)}" y="${top + 58}" font-size="13" text-anchor="middle" fill="${i ? "#64748b" : "#1d4ed8"}">${i}</text>`;
    h += `<rect x="24" y="${top + 5}" width="36" height="30" fill="#d08763" stroke="#8a4b2f" stroke-width="1.3"/><path d="M24 ${top + 5}l12 15-12 15M60 ${top + 5}l-12 15 12 15M36 ${top + 20}h12" fill="none" stroke="#8a4b2f" stroke-width="1.3"/>`;
    R.parts.forEach((p, i) => { const y = 14 + i * 24 + 6, a = x(p.p0), b = x(p.p1), t = `${vs(p.d)} s`; if(p.v === 0) h += `<circle cx="${a}" cy="${y}" r="5" fill="${COL.tealD}"/><text x="${a + 12}" y="${y + 5}" font-size="14" fill="${COL.tealD}">${t} still</text>`; else { const d = Math.sign(b - a); h += `<path d="M${a} ${y}H${b - d * 6}" stroke="${COL.tealD}" stroke-width="3" stroke-linecap="round"/><path d="M${b} ${y}l${-d * 10} -5.5v11z" fill="${COL.tealD}"/><text x="${(a + b) / 2}" y="${y - 6}" font-size="13" text-anchor="middle" fill="${COL.tealD}">${t}</text>`; } });
    h += walkerSvg([x(R.f(0)), top + 20], gaitAt(R, 0).dir > 0 ? 0 : 180, .1, 19);
    return `<svg class="qFig" viewBox="0 -8 ${W} ${H}" role="img" aria-label="The street from above">${h}</svg>`;
  }
  function graphFig(){
    const R = S.R, W = 420, H = 220, l = 34, b = 26, X = t => l + t / CLOCK * (W - l - 14), Y = d => H - b - d / STREET * (H - b - 12); let h = "";
    for(let i = 0; i <= CLOCK; i++) h += `<path d="M${X(i)} ${Y(0)}V${Y(STREET)}M${X(0)} ${Y(i)}H${X(CLOCK)}" stroke="#e2e8f0"/>` + (i % 2 ? "" : `<text x="${X(i)}" y="${H - 8}" font-size="12" text-anchor="middle" fill="#64748b">${i}</text><text x="${l - 7}" y="${Y(i) + 4}" font-size="12" text-anchor="end" fill="#64748b">${i}</text>`);
    h += `<path d="M${X(0)} ${Y(STREET) - 4}V${Y(0)}H${X(CLOCK) + 6}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    const P = R.pts ? R.pts : Array.from({ length:41 }, (_, i) => [R.T * i / 40, R.f(R.T * i / 40)]);
    h += `<polyline points="${P.map(p => f1(X(p[0])) + "," + f1(Y(p[1]))).join(" ")}" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(0)}" cy="${Y(R.f(0))}" r="5.5" fill="${COL.start}" stroke="#fff" stroke-width="1.6"/>`;
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A distance–time graph">${h}</svg>`;
  }

  /* hands on the board */
  function handDown(p){
    if(!liveOn()) return false; const L = needLive();
    if(walky(S.q)){
      const lay = upLay(S.step); if(p[0] > lay.F.x + 4 || p[1] > G.H - (resFor(S.step).bot || 0)) return false;
      if(S.run && S.set.how === "speed") return false;
      S.drag = { k:"walker" }; handMove(p); return true;
    }
    return S.q.tab === 3 ? tripDown(p) : S.q.tab === 4 ? fillDown(p) : rateDown(p);
  }
  function handMove(p){
    const L = S.live; if(!L || !S.drag) return;
    if(S.drag.k === "walker"){
      const F = upLay(S.step).F, d = clamp(F.iy(p[1]), 0, STREET);
      if(S.run && L.cnt <= 0) L.want = d; else { const z = Math.abs(d - Math.round(d)) < .16 ? Math.round(d) : d; if(!S.run && L.path.length){ L.path = []; L.done = false; L.res = null; L.t = 0; } if(Math.abs(z - L.d) > .01) L.dir = Math.sign(z - L.d); L.d = z; L.want = null; }
      return;
    }
    if(S.q.tab === 3) tripMove(p); else if(S.q.tab === 4) fillMove(p); else rateMove(p);
  }
  function handUp(){ const L = S.live; if(L && S.drag && S.drag.k === "walker" && S.run) L.want = L.d; if(L && S.drag && S.drag.k === "rate") rateUp(); }
  function handOver(p){
    if(!liveOn()) return ""; if(walky(S.q)) return p[0] < upLay(S.step).F.x + 4 ? "grab" : "";
    return S.q.tab === 3 ? tripOver(p) : S.q.tab === 4 ? fillOver(p) : rateOver(p);
  }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive();
    if(walky(S.q)){
      if(act === "go"){ startWalk(); return; }
      if(act === "how"){ if(S.run) return; S.set.how = v; save(); draw(); return; }
      if(act === "lev"){ L.lev = +v; if(S.set.how !== "speed"){ S.set.how = "speed"; save(); } draw(); return; }
      if(act === "wipe"){ S.run = null; L.path = []; L.t = 0; L.cnt = 0; L.done = false; L.res = null; draw(); return; }
      if(act === "try"){ if(S.run) return; L.chal = L.chal === v ? null : v; L.path = []; L.t = 0; L.done = false; L.res = null; draw(); return; }
    } else if(S.q.tab === 3) tripAct(act, v); else if(S.q.tab === 4) fillAct(act, v); else rateAct(act, v);
  }
  function liveKey(e){
    if(!liveOn()) return false; const L = needLive(), up = e.key === "ArrowUp", dn = e.key === "ArrowDown";
    if(walky(S.q)){
      if(e.key === " "){ startWalk(); return true; }
      if(up || dn){ if(S.set.how === "speed"){ L.lev = clamp(L.lev + (up ? 1 : -1), -3, 3); draw(); } else if(S.run && L.cnt <= 0) L.want = clamp(L.d + (up ? 1.1 : -1.1), 0, STREET); else { L.d = clamp(Math.round(L.d) + (up ? 1 : -1), 0, STREET); L.dir = up ? 1 : -1; if(!S.run){ L.path = []; L.done = false; L.t = 0; } draw(); } return true; }
      return false;
    }
    return S.q.tab === 3 ? tripKey(e) : S.q.tab === 4 ? fillKey(e) : rateKey(e);
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AC(){ return AC; },
      get AVG(){ return AVG; },
      get BOLT(){ return BOLT; },
      get CAN(){ return CAN; },
      get CANT(){ return CANT; },
      get CC(){ return CC; },
      get CLOCK(){ return CLOCK; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get CURVES(){ return CURVES; },
      get DEFQ(){ return DEFQ; },
      get FKINDS(){ return FKINDS; },
      get FONTS(){ return FONTS; },
      get G(){ return G; },
      get GH(){ return GH; },
      get GLASS(){ return GLASS; },
      get GN(){ return GN; },
      get GONE(){ return GONE; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get ICON(){ return ICON; },
      get IDX(){ return IDX; },
      get K(){ return K; },
      get LET(){ return LET; },
      get LEVS(){ return LEVS; },
      get LIVEID(){ return LIVEID; },
      get LV(){ return LV; },
      get LX(){ return LX; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MST(){ return MST; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NICE(){ return NICE; },
      get NSP(){ return NSP; },
      get NUM(){ return NUM; },
      get OVS(){ return OVS; },
      get OWNU(){ return OWNU; },
      get PACE(){ return PACE; },
      get RATES(){ return RATES; },
      get REST(){ return REST; },
      get RKINDS(){ return RKINDS; },
      get RLOW(){ return RLOW; },
      get RTASK(){ return RTASK; },
      get RTOP(){ return RTOP; },
      get S(){ return S; },
      get SEC(){ return SEC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SPD(){ return SPD; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STASK(){ return STASK; },
      get STEPL(){ return STEPL; },
      get STEPY(){ return STEPY; },
      get STORE(){ return STORE; },
      get STREET(){ return STREET; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TAPV(){ return TAPV; },
      get TAX(){ return TAX; },
      get TCOL(){ return TCOL; },
      get TDARK(){ return TDARK; },
      get TKINDS(){ return TKINDS; },
      get TPC(){ return TPC; },
      get TRIPS(){ return TRIPS; },
      get TRY(){ return TRY; },
      get TTASK(){ return TTASK; },
      get TW(){ return TW; },
      get TX(){ return TX; },
      get TY(){ return TY; },
      get T_(){ return T_; },
      get VTOP(){ return VTOP; },
      get WAT(){ return WAT; },
      get WKINDS(){ return WKINDS; },
      get WL(){ return WL; },
      get alongF(){ return alongF; },
      get anyTri(){ return anyTri; },
      get atPath(){ return atPath; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axOf(){ return axOf; },
      get axesS(){ return axesS; },
      get barsS(){ return barsS; },
      get bigLay(){ return bigLay; },
      get blend(){ return blend; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get canFacts(){ return canFacts; },
      get canLay(){ return canLay; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clearCell(){ return clearCell; },
      get clockTx(){ return clockTx; },
      get cumPts(){ return cumPts; },
      get curId(){ return curId; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endWalk(){ return endWalk; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get factsOf(){ return factsOf; },
      get fillAct(){ return fillAct; },
      get fillAt(){ return fillAt; },
      get fillCard(){ return fillCard; },
      get fillChoices(){ return fillChoices; },
      get fillDown(){ return fillDown; },
      get fillDyn(){ return fillDyn; },
      get fillFig(){ return fillFig; },
      get fillGo(){ return fillGo; },
      get fillKey(){ return fillKey; },
      get fillLay(){ return fillLay; },
      get fillLive(){ return fillLive; },
      get fillMove(){ return fillMove; },
      get fillOver(){ return fillOver; },
      get fillRun(){ return fillRun; },
      get fillSay(){ return fillSay; },
      get fillT(){ return fillT; },
      get fillWhy(){ return fillWhy; },
      get fillWords(){ return fillWords; },
      get fillX(){ return fillX; },
      get flatExtras(){ return flatExtras; },
      get flatFig(){ return flatFig; },
      get flatLay(){ return flatLay; },
      get flatS(){ return flatS; },
      get frame(){ return frame; },
      get fromWords(){ return fromWords; },
      get gaitAt(){ return gaitAt; },
      get glassFacts(){ return glassFacts; },
      get glassMini(){ return glassMini; },
      get glassR(){ return glassR; },
      get glassSvg(){ return glassSvg; },
      get graphFig(){ return graphFig; },
      get gridY(){ return gridY; },
      get gz(){ return gz; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get judgeMatch(){ return judgeMatch; },
      get judgeTry(){ return judgeTry; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layNow(){ return layNow; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liParts(){ return liParts; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveCard(){ return liveCard; },
      get liveF(){ return liveF; },
      get liveKey(){ return liveKey; },
      get liveMark(){ return liveMark; },
      get liveOn(){ return liveOn; },
      get liveT(){ return liveT; },
      get liveX(){ return liveX; },
      get lnS(){ return lnS; },
      get makeCan(){ return makeCan; },
      get makeFill(){ return makeFill; },
      get makePair(){ return makePair; },
      get makeQ(){ return makeQ; },
      get makeRate(){ return makeRate; },
      get makeTrip(){ return makeTrip; },
      get makeWalk(){ return makeWalk; },
      get markS(){ return markS; },
      get meetOf(){ return meetOf; },
      get metresS(){ return metresS; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixP(){ return mixP; },
      get mixV(){ return mixV; },
      get money(){ return money; },
      get nameSpots(){ return nameSpots; },
      get needLive(){ return needLive; },
      get numSteps(){ return numSteps; },
      get okQ(){ return okQ; },
      get okWalk(){ return okWalk; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get oneLay(){ return oneLay; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pairLay(){ return pairLay; },
      get parsePts(){ return parsePts; },
      get partAt(){ return partAt; },
      get partWords(){ return partWords; },
      get penS(){ return penS; },
      get per60(){ return per60; },
      get perOne(){ return perOne; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pileS(){ return pileS; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotF(){ return plotF; },
      get pop(){ return pop; },
      get poseAt(){ return poseAt; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rHit(){ return rHit; },
      get rateAct(){ return rateAct; },
      get rateCard(){ return rateCard; },
      get rateDown(){ return rateDown; },
      get rateDyn(){ return rateDyn; },
      get rateFacts(){ return rateFacts; },
      get rateFig(){ return rateFig; },
      get rateHit(){ return rateHit; },
      get rateKey(){ return rateKey; },
      get rateLive(){ return rateLive; },
      get rateMove(){ return rateMove; },
      get rateOver(){ return rateOver; },
      get rateUp(){ return rateUp; },
      get rateWin(){ return rateWin; },
      get rateWords(){ return rateWords; },
      get rateX(){ return rateX; },
      get rateY(){ return rateY; },
      get rawS(){ return rawS; },
      get reachS(){ return reachS; },
      get recFill(){ return recFill; },
      get recNow(){ return recNow; },
      get recReal(){ return recReal; },
      get recTable(){ return recTable; },
      get recW(){ return recW; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roadSvg(){ return roadSvg; },
      get runStep(){ return runStep; },
      get save(){ return save; },
      get sayCard(){ return sayCard; },
      get sayIt(){ return sayIt; },
      get scaleCard(){ return scaleCard; },
      get sceneAt(){ return sceneAt; },
      get sceneCan(){ return sceneCan; },
      get sceneFill(){ return sceneFill; },
      get sceneLive(){ return sceneLive; },
      get sceneMatch(){ return sceneMatch; },
      get sceneOne(){ return sceneOne; },
      get sceneRate(){ return sceneRate; },
      get sceneRaw(){ return sceneRaw; },
      get sceneReal(){ return sceneReal; },
      get sceneTax(){ return sceneTax; },
      get sceneTrip(){ return sceneTrip; },
      get sceneTwo(){ return sceneTwo; },
      get sceneWalk(){ return sceneWalk; },
      get seg(){ return seg; },
      get segB(){ return segB; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shapeCard(){ return shapeCard; },
      get shapeKind(){ return shapeKind; },
      get shuffle(){ return shuffle; },
      get sideFrame(){ return sideFrame; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get slopeOf(){ return slopeOf; },
      get spd(){ return spd; },
      get speedW(){ return speedW; },
      get stairsS(){ return stairsS; },
      get startWalk(){ return startWalk; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepsCan(){ return stepsCan; },
      get stepsFill(){ return stepsFill; },
      get stepsFor(){ return stepsFor; },
      get stepsMatch(){ return stepsMatch; },
      get stepsPair(){ return stepsPair; },
      get stepsRate(){ return stepsRate; },
      get stepsReal(){ return stepsReal; },
      get stepsTax(){ return stepsTax; },
      get stepsTrip(){ return stepsTrip; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWalk(){ return stepsWalk; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get stopWalk(){ return stopWalk; },
      get storyCard(){ return storyCard; },
      get streamSvg(){ return streamSvg; },
      get streetSvg(){ return streetSvg; },
      get tShow(){ return tShow; },
      get tabX(){ return tabX; },
      get tapSvg(){ return tapSvg; },
      get taxCard(){ return taxCard; },
      get taxLay(){ return taxLay; },
      get taxOn(){ return taxOn; },
      get taxRate(){ return taxRate; },
      get taxSay(){ return taxSay; },
      get tellWalk(){ return tellWalk; },
      get tick(){ return tick; },
      get ticks(){ return ticks; },
      get tileC(){ return tileC; },
      get timeW(){ return timeW; },
      get tipOf(){ return tipOf; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get traceS(){ return traceS; },
      get travS(){ return travS; },
      get travSvg(){ return travSvg; },
      get tripAct(){ return tripAct; },
      get tripCard(){ return tripCard; },
      get tripDown(){ return tripDown; },
      get tripDyn(){ return tripDyn; },
      get tripFacts(){ return tripFacts; },
      get tripFig(){ return tripFig; },
      get tripFound(){ return tripFound; },
      get tripHit(){ return tripHit; },
      get tripKey(){ return tripKey; },
      get tripLay(){ return tripLay; },
      get tripLive(){ return tripLive; },
      get tripMove(){ return tripMove; },
      get tripOver(){ return tripOver; },
      get tripPlay(){ return tripPlay; },
      get tripRun(){ return tripRun; },
      get tripSnap(){ return tripSnap; },
      get tripT(){ return tripT; },
      get tripTasks(){ return tripTasks; },
      get tripWin(){ return tripWin; },
      get tripWords(){ return tripWords; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
      get twoL(){ return twoL; },
      get twoN(){ return twoN; },
      get twoSlices(){ return twoSlices; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get u4(){ return u4; },
      get upLay(){ return upLay; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get wake(){ return wake; },
      get walkChoices(){ return walkChoices; },
      get walkFacts(){ return walkFacts; },
      get walkRun(){ return walkRun; },
      get walkStory(){ return walkStory; },
      get walkedAt(){ return walkedAt; },
      get walkerS(){ return walkerS; },
      get walkerSvg(){ return walkerSvg; },
      get walky(){ return walky; },
      get wallPts(){ return wallPts; },
      get whatIf(){ return whatIf; },
      get whenAt(){ return whenAt; },
      get whenLevel(){ return whenLevel; },
      get xName(){ return xName; },
      get yName(){ return yName; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);
ENG.ot = (function(HOOK){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const $ = id => HOOK.$(id);
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];


  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  const tile = (t, v, c) => `<div><small>${t}</small><b class="${c || ""}">${v}</b></div>`, tiles = a => `<div class="tiles${a.length === 3 ? " three" : ""}">${a.join("")}</div>`, vsay = (t, c) => `<div class="vSay${c ? " " + c : ""}">${NB(t)}</div>`, tog = (act, on, t) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" aria-pressed="${!!on}">${t}</button>`;
  /* the board, small, on the question card */
  function cardFig(W, H, u){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = "";
    Object.assign(G, { W, H, u, wide:false, card:true, e:1 });
    try { const sp = declutter(sceneRaw(0)), L = [[], [], [], [], []]; chips = chipsOf(sp); sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg class="qFig sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="A picture of the question">${out}</svg>`;
  }
  const inp = (id, v, lab) => `<input id="${id}" value="${esc(v)}" aria-label="${lab}" autocomplete="off" spellcheck="false" inputmode="text">`;
  const numV = id => { const s = $(id).value.trim().replace(/[\u2212\u2013]/g, "-").replace(/[,\s]/g, ""); return s === "" || !isFinite(+s) ? null : +s; };
  const boxAt = k => { const r = resFor(k), u = G.u, g = u * .4; return { x:g, y:r.top + g, w:Math.max(80, G.W - r.right - 2 * g), h:Math.max(80, G.H - r.top - r.bot - 2 * g) }; };
  const uni = (a, b) => ({ x0:Math.min(a.x0, b.x0), x1:Math.max(a.x1, b.x1), y0:Math.min(a.y0, b.y0), y1:Math.max(a.y1, b.y1) });
  const mixW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:lerp(a.y0, b.y0, t), y1:lerp(a.y1, b.y1, t) });
  const unit2 = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

  /* =====================================================================
     THE MATHS: two points, one triangle, three questions
     ===================================================================== */
  /* everything about two points. L is the left-hand one (the lower one if they are in line), N the other */
  function intFacts(A, B){
    const lr = A[0] < B[0] || A[0] === B[0] && A[1] <= B[1], L = lr ? A : B, N = lr ? B : A, run = r6(N[0] - L[0]), rise = r6(N[1] - L[1]);
    return { A, B, L, N, ln:lr ? "A" : "B", rn:lr ? "B" : "A", run, rise, w:Math.abs(run), h:Math.abs(rise), up:run === 0, lev:rise === 0, m:rat(rise, run), M:[r6((A[0] + B[0]) / 2), r6((A[1] + B[1]) / 2)], d2:r6(run * run + rise * rise), d:Math.hypot(run, rise) };
  }
  const whole = d2 => isInt(Math.sqrt(d2) * 2);
  const dH = d2 => whole(d2) ? vs(Math.sqrt(d2)) : `${RAD(vs(d2))} ≈ ${vs(Math.sqrt(d2), 1)}`, dT = d2 => whole(d2) ? vs(Math.sqrt(d2)) : "about " + vs(Math.sqrt(d2), 1);

  /* ---------------- making questions ---------------- */
  const GDEN = [1, 2, 3, 4, 5, 6, 8], TRIP = [[4, 3], [3, 4], [8, 6], [6, 8], [12, 5]];
  const okM = r => GDEN.includes(r.d) && Math.abs(r.v) >= 1 / 6 - 1e-9 && Math.abs(r.v) <= 4;
  /* where the left-hand point can be */
  function place(run, rise){
    const q1 = S.set.quad === "first", X = q1 ? [0, 12] : [-7, 7], Y = q1 ? [0, 9] : [-6, 6], x = [X[0], X[1] - Math.max(0, run)], y = [Y[0] + Math.max(0, -rise), Y[1] - Math.max(0, rise)];
    if(x[1] < x[0] || y[1] < y[0]) return null; const L = [rnd(x[0], x[1]), rnd(y[0], y[1])], N = [L[0] + run, L[1] + rise];
    /* most of the time the interval crosses an axis, so negative numbers have to be counted through zero */
    if(!q1 && Math.random() < .6 && !(L[0] < 0 && N[0] > 0 || L[1] * N[1] < 0)) return null; return Math.random() < .78 ? [L, N] : [N, L];
  }
  function makeInt(o){
    for(let i = 0; i < 6000; i++){
      let run = rnd(2, 9), rise = rnd(1, 8); if(o.trip) [run, rise] = pick(TRIP); if(o.even){ run = 2 * rnd(1, 5); rise = 2 * rnd(1, 4); } if(o.odd && run % 2 === 0 && rise % 2 === 0) continue;
      if(o.grad && (!okM(rat(rise, run)) || run + rise < 5)) continue; if(o.root && (whole(run * run + rise * rise) || run === rise || run + rise < 6 || Math.min(run, rise) < 2)) continue; if(run + rise < 5) continue;
      if(o.sign === "up" || o.sign !== "down" && Math.random() < .55){} else rise = -rise;
      const P = place(run, rise); if(P) return { A:P[0], B:P[1] };
    }
    return { A:[-2, 1], B:[6, 7] };
  }
  function makeLevel(o){ for(let i = 0; i < 2000; i++){ const d = o.odd ? 2 * rnd(1, 4) + 1 : 2 * rnd(2, 5), lev = Math.random() < .55, P = place(lev ? d : 0, lev ? 0 : d); if(P && (lev || d <= 8)) return { A:P[0], B:P[1] }; } return { A:[-5, 2], B:[3, 2] }; }
  /* two ramps: [across, up]. tall: the taller one isn't the steeper one · diff: up is the same amount less than across in both · same: just as steep */
  const TWO = { tall:[[[4, 3], [8, 5]], [[2, 2], [8, 4]], [[3, 2], [8, 4]], [[5, 4], [9, 6]], [[2, 1], [8, 3]], [[3, 3], [8, 6]]], diff:[[[3, 1], [6, 4]], [[4, 2], [8, 6]], [[2, 1], [5, 4]], [[5, 3], [8, 6]], [[4, 1], [8, 5]]],
    same:[[[3, 2], [6, 4]], [[4, 3], [8, 6]], [[2, 1], [8, 4]], [[5, 2], [10, 4]], [[2, 2], [5, 5]]], plain:[[[6, 2], [5, 4]], [[4, 3], [8, 3]], [[6, 3], [6, 5]]] };
  /* A is the one with the smaller numbers in lowest terms, so there are other ramps just as steep to find at the end */
  function makeTwo(){ const t = pick(["tall", "tall", "diff", "diff", "same", "plain"]), p = pick(TWO[t]); return { kind:"two", type:t, a:p[0], b:p[1] }; }
  function makeFlat(){ const A = S.set.quad === "first" ? [rnd(1, 3), rnd(2, 3)] : [rnd(-4, 0), rnd(-2, 0)]; return Object.assign({ kind:"flat", A }, pick([{ R:6, lo:3, hi:6, runs:[6, 3, 2, 1, .5] }, { R:4, lo:2, hi:4, runs:[4, 2, 1, .5] }])); }
  /* five intervals, each in its own part of the plane: one level, one upright, and three that slope */
  function makeSort(){
    const q1 = S.set.quad === "first", X = q1 ? [[1, 4], [5, 8], [9, 12]] : [[-7, -4], [-2, 2], [4, 7]], Y = q1 ? [[5, 8], [1, 4]] : [[2, 5], [-5, -2]], cells = shuffle([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).slice(0, 5);
    const T = shuffle(["zero", "und", "pos", "neg", pick(["pos", "neg"])]), L = cells.map(([i, j], n) => {
      const t = T[n], [a, b] = X[i], [c, d] = Y[j], w = b - a;
      if(t === "zero"){ const y = rnd(c, d); return { t, p:[a, y], q:[b, y] }; }
      if(t === "und"){ const x = i === 1 && !q1 ? pick([-1, 1, 2, -2]) : rnd(a, b); return { t, p:[x, c], q:[x, d] }; }
      const run = rnd(Math.min(2, w), w), rise = rnd(1, d - c), x = rnd(a, b - run), y = rnd(c, d - rise); return t === "pos" ? { t, p:[x, y], q:[x + run, y + rise] } : { t, p:[x, y + rise], q:[x + run, y] };
    });
    return { kind:"sort", list:L.sort((a, b) => (a.p[0] + a.q[0]) - (b.p[0] + b.q[0])) };
  }
  /* an access ramp: rise and run in metres, always 1 in a whole number (or a half) */
  function makeRamp(){ return Object.assign({ kind:"ramp" }, pick([[.5, 4], [.5, 5], [.5, 7], [.5, 8], [.4, 4], [.4, 2.4], [.4, 6], [.3, 3], [.3, 4.8], [.6, 6], [.6, 4.8], [.6, 9], [.2, 2], [.2, 3]].map(([rise, run]) => ({ rise, run })))); }
  function makeRoof(){ return Object.assign({ kind:"roof" }, pick([[10, 3], [8, 3], [8, 4], [6, 2], [12, 4], [10, 2], [12, 3], [8, 2]].map(([w, h]) => ({ w, h })))); }
  /* a hill on a map: squares are 100 m, contours every 20 m. ups = how far apart the contours are, from A to B */
  function makeMap(){
    const [n, run] = pick([[3, 3], [3, 6], [4, 4], [4, 8], [5, 4], [5, 5], [5, 5]]), hA = pick([40, 60, 80]), p = pick([.62, 1.7, "s"]), g = t => p === "s" ? t + Math.sin(t * 2 * Math.PI) * .13 : Math.pow(t, p);
    return { kind:"map", hA, n, run, x0:1.4 + (8 - run) * .28, at:Array.from({ length:n + 1 }, (_, i) => r6(run * g(i / n))), sh:p === "s" ? "mid" : p < 1 ? "high" : "low", seed:rnd(1, 9) };
  }
  const CITY = [["the station", "the library"], ["the school", "the pool"], ["the bus stop", "the museum"], ["the market", "the park"]];
  /* two points and home: which is closer? Adding across and up, or looking at the bigger number, often says the wrong one */
  const WHICH = [[[5, 5], [7, 1]], [[4, 4], [6, 0]], [[3, 4], [5, 1]], [[2, 6], [5, 4]], [[6, 3], [7, 0]], [[4, 5], [6, 2]], [[5, 5], [7, 2]], [[3, 6], [7, 0]], [[1, 6], [4, 4]]];
  function makeWhich(){ const [a, b] = pick(WHICH), q1 = S.set.quad === "first", f = p => { let z = Math.random() < .5 ? [p[0], p[1]] : [p[1], p[0]]; return q1 ? z : [z[0] * pick([1, -1]), z[1] * pick([1, -1])]; }; for(let i = 0; i < 60; i++){ const P = f(a), Q = f(b); if(Math.hypot(P[0] - Q[0], P[1] - Q[1]) > 3 && Math.abs(P[1]) < 7 && Math.abs(Q[1]) < 7) return Object.assign({ kind:"which" }, Math.random() < .5 ? { P, Q } : { P:Q, Q:P }); } return { kind:"which", P:a, Q:[b[1], b[0]] }; }

  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const STORE = "mmt.oneTriangle.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"How steep?", 2:"Halfway", 3:"How far?", 4:"With formulas" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"all", quad:"all", sign:"mix", half:true, form:"frac", pred:true, what:true, sq:true };
  /* the kinds that are two points on the plane: they can be taken from tab to tab */
  const TWOP = ["one", "any", "level", "dist", "all", "m", "M", "d"], twoP = q => !!q && TWOP.includes(q.kind);
  const ON_TAB = { 1:"one", 2:"any", 3:"dist", 4:"all" };
  /* the same two points, another question: what is on the board goes with you to the next tab */
  function carry(t){
    const q = S.q; if(!twoP(q) || q.tab === t) return null; const L = S.live, A = L && L.A || q.A, B = L && L.B || q.B, k = t === 4 && ["m", "M", "d"].includes(S.set.k4) ? S.set.k4 : ON_TAB[t];
    return { tab:t, kind:t === 2 && (A[0] === B[0] || A[1] === B[1]) ? "level" : k, A:A.slice(), B:B.slice(), same:true, own:q.own };
  }
  const START = t => ({ tab:t, kind:ON_TAB[t], A:[-2, 1], B:[6, 7] });
  const DEFQ = { 1:() => carry(1) || START(1), 2:() => carry(2) || START(2), 3:() => carry(3) || START(3), 4:() => carry(4) || START(4) };
  function derive(q){
    if(twoP(q)) return intFacts(q.A, q.B);
    if(q.kind === "back"){ const B = [r6(2 * q.M[0] - q.A[0]), r6(2 * q.M[1] - q.A[1])]; return intFacts(q.A, B); }
    if(q.kind === "city") return Object.assign(intFacts(q.A, q.B), { city:true });
    if(q.kind === "two"){ const a = rat(q.a[1], q.a[0]), b = rat(q.b[1], q.b[0]); return { a, b, ok:Math.abs(a.v - b.v) < 1e-9 ? "s" : a.v > b.v ? "a" : "b" }; }
    if(q.kind === "flat") return { A:q.A, at:(run, rise) => [q.A[0] + run, q.A[1] + rise] };
    if(q.kind === "sort") return { list:q.list };
    if(q.kind === "ramp"){ const n = r6(q.run / q.rise); return { n, m:rat(q.rise, q.run), ok:n >= 14 - 1e-9 || q.run <= 1.9, need:r6(q.rise * 14) }; }
    if(q.kind === "roof") return { m:rat(q.h, q.w / 2) };
    if(q.kind === "map"){ const rise = q.n * 20; return { rise, run:q.run * 100, hB:q.hA + rise, m:rat(rise, q.run * 100) }; }
    if(q.kind === "which"){ const p = q.P[0] ** 2 + q.P[1] ** 2, r = q.Q[0] ** 2 + q.Q[1] ** 2; return { p, r, ok:p === r ? "s" : p < r ? "P" : "Q" }; }
    return {};
  }
  function makeQ(t, set){
    const m = (k, l) => k === "mix" ? pick(l) : k; let q;
    if(t === 1){ const k = m(set.k1, ["one", "one", "one", "two", "two", "flat", "sort", "ramp", "roof", "map"]); q = k === "one" ? Object.assign({ kind:"one" }, makeInt({ grad:true, sign:set.sign })) : k === "two" ? makeTwo() : k === "flat" ? makeFlat() : k === "sort" ? makeSort() : k === "ramp" ? makeRamp() : k === "roof" ? makeRoof() : makeMap(); }
    else if(t === 2){
      const k = m(set.k2, ["any", "any", "any", "level", "back"]), odd = set.half && Math.random() < .35;
      if(k === "level") q = Object.assign({ kind:"level" }, makeLevel({ odd }));
      else { q = Object.assign({ kind:"any" }, makeInt(odd ? { odd:true } : { even:true })); if(k === "back") q = { kind:"back", A:q.A, M:intFacts(q.A, q.B).M }; }
    }
    else if(t === 3){
      const k = m(set.k3, ["trip", "trip", "root", "root", "city", "which"]);
      if(k === "which") q = makeWhich();
      else if(k === "city"){ const [run, rise] = pick(TRIP.concat([[5, 4], [6, 3], [7, 4]])), up = Math.random() < .6; q = { kind:"city", A:[0, up ? 0 : rise], B:[run, up ? rise : 0], at:pick(CITY) }; }
      else q = Object.assign({ kind:"dist" }, makeInt(k === "trip" ? { trip:true } : { root:true }));
    }
    else { const k = m(set.k4, ["m", "M", "d"]); q = Object.assign({ kind:k }, makeInt(k === "m" ? { grad:true, sign:"mix" } : k === "M" ? { even:Math.random() < .6 } : k === "d" ? (Math.random() < .5 ? { trip:true } : { root:true }) : Math.random() < .6 ? { trip:true, even:false } : { grad:true })); }
    return Object.assign(q, { tab:t });
  }
  function okQ(q){
    if(!twoP(q)) return { ok:true }; if(eqP(q.A, q.B)) return { ok:false, msg:"Use two different points." };
    if([...q.A, ...q.B].some(v => Math.abs(v) > 40)) return { ok:false, msg:"Use numbers from −40 to 40." }; return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { same:0, own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  function outcomeOf(q){
    if(q.tab === 4) return ["MA5-LIN-P-01", "Path: apply formulas for the gradient, midpoint and distance", true];
    return ["MA5-LIN-C-01", q.tab === 3 ? "Core: find the distance between 2 points on the Cartesian plane" : "Core: find the midpoint and gradient of an interval on the Cartesian plane"];
  }

  /* ================= relate/stage.js: the step story on a board (shared by the Linear and Non-linear series) =================
     Included inside a tool's own function, after util.js. The tool has already set:
       STORE, TABS, SET0 (its settings), TAG {tab: name}, DEFQ {tab: () => question}
     and supplies these functions (anywhere in the same function):
       derive(q) → R · makeQ(tab, set) · okQ(q) → {ok, msg} · qSig(q)
       stepsFor(add, q, R, set)   adds the steps: add(id, title, tip, { dur, lin, w, ask, say, side, view })
            ask = { q, opts:[[value, words, svg?]], ok, also, why:{value: words}, hold, board }   also: [values] other choices that are right too; hold: the choice is only judged later; board: G.hits on the board answer it too
            w = lines of the working: "html", SENT("a sentence"), { h | sent (or a function), ans, tab, end:show at the end of an even step, gate:"id" show once that question is answered, until:"id" }
            say = "a statement"   side(k, e) → html of a live card   lin: play at an even speed (a walk, a tap)
       sceneRaw(k) → sprites      a pure function of step k and G.e (0 to 1), so Back plays every move in reverse
       cardParts() → { t, s, slot, fig, note, ic }   the question card (ic: its own picture in the corner, 24 × 24 lines)
       onAct(act, value)          a button on a card (votes are handled here)
       onVote(id, value, first)   if the tool has one: a choice was made on step id (first: for the first time), so the board can show the answer
       liveOn(), handDown(p, e), handMove(p, e), handUp(), handOver(p) → cursor class   hands on the board
       runStep(dt)                while S.run is set, called every frame with the milliseconds gone; return false to stop
       dynText(key) → html        text inside a card that changes while something runs (data-dyn="key")
       canOwn(tab), ownForm(tab) → { title, html, note }, ownWire(tab), ownParse(tab) → { q } or { err }
       paintRows(tab)             which settings show
       onDraw()                   if the tool has one: called each time the board has been drawn (a table laid over the board, as in Same Graph, Different Story)
     ================= */
  const S = { set:Object.assign({ tab:TABS[0] }, SET0), q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, run:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- the steps ---------------- */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  const curId = () => idAt(S.step);
  function buildSteps(){
    const st = [], add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    stepsFor(add, S.q, S.R, S.set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i }, typeof x === "string" ? { h:x } : x))));
  }
  /* the words under the board: a held choice is judged when the step with verdict:"pred" is reached */
  const tipOf = s => typeof s.tipNow === "function" ? NB(s.tipNow()) : s.tip;

  /* ---------------- the board: sizes, colours ---------------- */
  const G = { W:800, H:500, u:16, e:1, card:false, wide:true, cw:280, hits:[], handles:[] };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", grid:"#e2e8f0", gridS:"#eef2f7",
    ans:"#15803d", unk:"#db2777", red:"#dc2626", start:"#1d4ed8", step:"#c2410c", stepF:"rgba(249,115,22,.16)", times:"#6d28d9", teal:"#0d9488", tealD:"#0f766e", water:"#0284c7", waterD:"#0369a1", live:"#7c3aed", hi:"#fef08a" };
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; _{2} below the line, as in log_{2}; ~x~ italic; √{21} a root */
  const CC = { b:COL.start, o:COL.step, p:COL.times, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.tealD, r:COL.red, w:COL.waterD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(280, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    if(W !== G.W || H !== G.H || fz !== G.fz) REST.clear();
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);
    G.wide = false; G.cw = 0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const CODE = /^\[[bopegmktrw]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup === -1){ out += `<tspan dy="${up ? ".68em" : ".2em"}" font-size=".66em"${col ? ` fill="${CC[col]}"` : ""}${/~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan><tspan dy="-.132em">\u200b</tspan>`; up = false; }
      else if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}${!it && /~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "_" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), -1); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      if(c === "√" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i), f = col ? ` fill="${CC[col]}"` : ""; out += `<tspan${up ? ` dy=".317em"` : ""}${f} style="font-family:var(--uiFont)">√</tspan><tspan${f} style="text-decoration:overline">${esc(src.slice(i + 2, j))}</tspan>`; up = false; i = j + 1; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "").replace(/√\{([^}]*)\}/g, "√$1");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/[\^_]\{[^}]*\}/g, ""), sup = (plain(s).match(/[\^_]\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      MC.font = `${ui ? 850 : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100;
      if(!(w1 > 0)) w1 = main.length * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- sprite makers (screen points) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const plS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:3, o:1, z:1 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const linS = (k, p, q, c, o) => Object.assign({ t:"lin", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.4, h0:false, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3 }, o || {});
  const hdlS = (k, p, c, r) => ({ t:"hdl", k, x:p[0], y:p[1], r:r || G.u * .6, c:c || COL.step, o:1, z:4 });
  const dotS = (k, p, c, r, o) => Object.assign({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:3 }, o || {});
  const rawS = (k, svg, o) => Object.assign({ t:"raw", k, svg, o:1, z:1 }, o || {});

  /* ---------------- labels never collide ----------------
     A label may have other places to go (alts); the first free one is taken. While a step plays, a label glides from the
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it.
     One with drop:true is left out when every place it could go is taken: for a label the page says somewhere else too. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), dx = s.a === "start" ? w / 2 : s.a === "end" ? -w / 2 : 0, xc = s.x + dx;
    const x = clamp(xc, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .24), p = s.bg ? fs * .3 : 0;
    return { x:x - dx, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [], lines = [], nums = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if((s.t === "ln" || s.t === "lin") && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u && s.sw >= 1.8) lines.push(s);
      if(s.t === "pl" && !s.soft) for(let i = 1; i < s.pts.length; i++){ const a = s.pts[i - 1], b = s.pts[i]; lines.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1] }); }
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
      if(s.keep) placed.push(s.keep);
      if(s.lines) lines.push(...s.lines);
      if(s.t === "nums") s.list.forEach(n => { const w = txW(n.h, s.fs), x = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), g = s.fs * .3; nums.push({ x0:x - g, x1:x + w + g, y0:n.y - s.fs * .55, y1:n.y - 1 }); });
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && liveOn();
    T.forEach(s => { if(s.fix) placed.push(boxOf(s)); });
    const F = T.filter(s => !s.fix).sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    F.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0);
        if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.x0 < G.rc.x0 - 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 160;
        placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; });
        lines.forEach(q => { if(onLine(q, b)) score += 14; });
        nums.forEach(q => { if(hitB(q, b)) score += 9; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000; if(s.bad && s.drop) s.o = 0;
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending the step before into this one ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now.
     fi / fo on a sprite: when it fades in or out */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k)), O = s => s.o == null ? 1 : s.o;
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4);
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h && !l.own){
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls, bg:l.bg, a:l.a });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (l.t === "pg" && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(l.t === "tx" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  /* a step at rest, kept until something changes */
  const REST = new Map();
  function sceneAt(k){
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;
    /* an evenly played step still fades its new parts in quickly */
    return blend(A, B, L, ST[k].lin ? seg(e, 0, ST[k].lin === true ? .25 : ST[k].lin) : e);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(x)} ${f1(y)})"` : "";
    const t = tsp(h), T = (k, col) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${k ? " halo" : ""}" fill="${col || c}" opacity="${op.toFixed(3)}"${tr}>${t}</text>`;
    /* in several parts, such as f(x): the white edge of one part would cover the end of the one before, so all the edges go down first */
    return halo && t.indexOf("<tspan", 1) > 0 ? T(1, "#fff") + T(0) : T(halo);
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "pl": return !s.pts || s.pts.length < 2 ? "" : `<polyline points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linejoin="round" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 1) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = Math.min(u * .56, L * .5), w = hl * .46;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        const i0 = s.h0 === false ? 0 : hl * .8, i1 = s.h1 === false ? 0 : hl * .8;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * i0)}" y1="${f1(s.y1 + d[1] * i0)}" x2="${f1(s.x2 - d[0] * i1)}" y2="${f1(s.y2 - d[1] * i1)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>${i1 ? tip(s.x2, s.y2, 1) : ""}${i0 ? tip(s.x1, s.y1, -1) : ""}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || s.c}" stroke="${s.fill ? s.c : "#fff"}" stroke-width="${s.fill ? 2.6 : 1.8}" ${op}/>`;
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink, a = s.a || "middle";
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bg && s.h){ const b = boxOf(s); bg = `<rect x="${f1(b.x0)}" y="${f1(b.y0 - fs * .04)}" width="${f1(b.x1 - b.x0)}" height="${f1(b.y1 - b.y0 + fs * .08)}" rx="${f1(fs * .34)}" fill="${s.bg}" stroke="${s.bc || "none"}" stroke-width="1.4" ${op}/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h) return bg + oneText(s.x, s.y, s.h2, fs, a, cls, c, o * (1 - seg(s.mix, 0, .5)), !s.bg, s.rot) + oneText(s.x, s.y, s.h || "", fs, a, cls, c, o * seg(s.mix, .5, 1), !s.bg, s.rot);
        return bg + oneText(s.x, s.y, s.h, fs, a, cls, c, o, !s.bg && s.halo !== false, s.rot);
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
      /* axis numbers: one gives way while a little label (fix and bg) or a pill (hide) sits on it */
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
    }
    return "";
  }
  let lastSvg = "", chips = [];
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one.
     A tool can set G.numGap below 0, so that a number gives way before a label touches it (it is 2 when nothing is said) */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : G.numGap == null ? 2 : G.numGap; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    chips = chipsOf(sp);
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.sp = sp; G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: questions, statements, live cards ---------------- */
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body, cls) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, cls == null ? "sayC" : cls) } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  /* a question can have more than one right answer (also) */
  const rightA = (a, v) => v === a.ok || !!(a.also && a.also.includes(v));
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : rightA(a, o) ? " ok" : o === v ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${rightA(a, v) ? " good" : ""}">${NB(a.why[v])}</div>` : "";
      out.push(sayIt("ask", a.q, body + (G.wide ? why : ""), ""));
    }
    else if(st.side) out.push({ key:st.sideKey || "side", place:"side", live:true, html:cardWrap(st.side(k, e)) });
    else if(st.say) out.push(sayIt("say", "", `<div class="sayT">${NB(typeof st.say === "function" ? st.say() : st.say)}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : easeOf(k)(S.pr), quick = ST[k] && ST[k].lin;
    const now = ovFor(k, prog), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [], same = (x, o) => x.key === o.key && (x.html === o.html || x.live && o.live);
    now.forEach(o => { const w = was.find(x => same(x, o)); want.push([o, w ? 1 : quick ? seg(prog, .02, .1) : seg(prog, .35, 1), o.key]); });
    was.forEach(o => { if(!now.some(x => same(x, o))) want.push([o, 1 - (quick ? seg(prog, 0, .06) : seg(prog, 0, .35)), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        /* a button that was pressed keeps the focus when its card is painted again */
        const f = el.contains(document.activeElement) ? document.activeElement : null, fk = f && f.dataset ? [f.dataset.act, f.dataset.v] : null;
        el.innerHTML = o.html; el.dataset.sig = o.html; el.fitId = "";
        if(fk && fk[0]){ const n = [...el.querySelectorAll("[data-act]")].filter(x => x.dataset.act === fk[0]), m = n.find(x => x.dataset.v === fk[1]) || n[0]; if(m && !m.disabled) m.focus({ preventScroll:true }); }
      }
      const style = o.place === "top" ? `left:6px;right:6px;top:${(u * .3).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:6px;right:6px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
      el.querySelectorAll("[data-dyn]").forEach(d => { const h = dynText(d.dataset.dyn, d); if(h != null && d.dataset.now !== h){ d.innerHTML = h; d.dataset.now = h; } });
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  /* room for what sits beside the picture: the right-hand column on a wide board, a strip on a narrow one */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 12).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .7; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 }; const r = {};
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/plane.js: the number plane, 1 unit the same length both ways (shared by the Linear and Non-linear series) =================
     After util.js, stage.js and graph.js.
       winOf(points, o)          a window that holds the points and, when it can, zero.  o = { pad, zero:false, min:[w, h], side:[w, W] room at the left and right for a name w pixels wide on a board W wide }
       planeF(box, win)          a plot (graph.js) whose window is widened to fill the box, so a square is square; F.s = pixels for 1
       planeMix(A, B, e)         between two of them
       planeS(sp, F, o)          the grid, the axes, their numbers and names.  o = { key, o, min smallest step, uneq the two axes may have different scales, axes:false, nums:false, chips }
       ptS(sp, key, F, p, o)     a point and its name, the words on the side given by o.off.  o = { n, h words, c, r, gap, off:[x, y], fs, o, pri, z }
       triS(sp, key, F, p, q, o) across from p, then up to q: the right-angled triangle.  o = { ax, ay words, c, fill, sw, fs, o, pri, mark:false, t 0 to 1 draws it }
       intS(sp, key, F, p, q, o) the interval from p to q
       chipS(sp, key, F, i, v, words, c, o)  something marked on an axis · axAt(F) where the axes are · rayEnd(F, p, m, dir) a line as far as the edge
       snapP(F, px, g)           the point of the grid nearest a place on the board
       ringS(sp, key, F, c, r, col, o)  a circle, only the part of it that is on the plane */
  function winOf(P, o){
    o = o || {}; const pad = o.pad == null ? 1.5 : o.pad, xs = P.map(p => p[0]), ys = P.map(p => p[1]), mn = o.min || [6, 5];
    const ax = a => { let lo = Math.min(...a), hi = Math.max(...a); if(o.zero !== false){ const l0 = Math.min(lo, 0), h0 = Math.max(hi, 0); if(h0 - l0 <= Math.max(13, 2.2 * (hi - lo))){ lo = l0; hi = h0; } } return [lo - pad, hi + pad]; };
    const X = ax(xs), Y = ax(ys), side = o.side ? (() => { const r = X[1] - X[0] - 2 * pad, bw = o.side[1]; return clamp(o.side[0] * r / Math.max(bw * .3, bw - 2 * o.side[0]), pad, 3.4) - pad; })() : 0, g = (a, m) => { const d = m - (a[1] - a[0]); if(d > 0){ a[0] -= d / 2; a[1] += d / 2; } }; X[0] -= side; X[1] += side; g(X, mn[0]); g(Y, mn[1]);
    return { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] };
  }
  function planeF(box, w){
    const s = Math.min(box.w / (w.x1 - w.x0), box.h / (w.y1 - w.y0)), ex = box.w / s - (w.x1 - w.x0), ey = box.h / s - (w.y1 - w.y0), ax = w.ax == null ? .5 : w.ax, ay = w.ay == null ? .5 : w.ay;
    const F = plotF(box, { x0:w.x0 - ex * ax, x1:w.x1 + ex * (1 - ax), y0:w.y0 - ey * ay, y1:w.y1 + ey * (1 - ay) }); F.s = F.sx; return F;
  }
  const planeMix = (A, B, e) => { const F = mixF(A, B, e); F.s = F.sx; return F; };
  /* where the axes are drawn: at 0, or along the edge when 0 is off the plane */
  function axAt(F, fs){
    const u = G.u; fs = fs || clamp(u * .8, 10.5, 21); const wide = Math.max(...[F.x0, F.x1, F.y0, F.y1].map(v => txW(vs(Math.round(v)), fs))) + fs * .75;
    return { fs, wide, ay:clamp(F.Y(0), F.y + fs * .5, F.B - fs * 1.5), ax:clamp(F.X(0), F.x + wide + u * .1, F.R - fs * .5) };
  }
  function planeS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", { fs, wide, ax, ay } = axAt(F, o.fs), op = o.o == null ? 1 : o.o, s = F.sx, L = STEPL.filter(z => z >= (o.min == null ? 1 : o.min) - 1e-9), gOf = s => L.find(z => z * s >= 12.5) || L[L.length - 1], g = gOf(s);
    /* the two axes may have different scales (uneq): then each has its own steps. With one scale they always share them */
    const nOf = (s, g) => L.find(z => z >= g && z * s >= Math.max(wide, fs * 1.75)) || g, n = nOf(s, g), sy = F.sy, uq = o.uneq && Math.abs(sy / s - 1) > 1e-6, gy = uq ? gOf(sy) : g, ny = uq ? nOf(sy, gy) : n, inX = F.y0 < 0 && F.y1 > 0, inY = F.x0 < 0 && F.x1 > 0;
    const z = u * .24; let m = "", M = "", h = "";
    ticks(F.x0, F.x1, g).forEach(x => { const d = `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; if(g > 1 || Math.abs(x / 5 - Math.round(x / 5)) > 1e-6 || s > 26) m += d; else M += d; });
    ticks(F.y0, F.y1, gy).forEach(y => { const d = `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(gy > 1 || Math.abs(y / 5 - Math.round(y / 5)) > 1e-6 || sy > 26) m += d; else M += d; });
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="${o.paper || "#fff"}"/><path d="${m}" stroke="${o.grid || COL.grid}" stroke-width="1" fill="none"/>${M ? `<path d="${M}" stroke="#cbd5e1" stroke-width="1" fill="none"/>` : ""}<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/>`;
    if(o.axes !== false){
      const hd = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22;
      h += `<path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .11, 1.6, 2.6))}" fill="none"/>` + hd(F.R - i, ay, 1, 0) + hd(ax, F.y + i, 0, -1) + (inY ? hd(F.x + i, ay, -1, 0) : "") + (inX ? hd(ax, F.B - i, 0, 1) : "");
    }
    /* names keep off the axes when they can (lines: see declutter in stage.js) */
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:o.axes === false ? null : [{ x1:F.x, y1:ay, x2:F.R, y2:ay }, { x1:ax, y1:F.y, x2:ax, y2:F.B }] }));
    if(o.axes === false) return;
    if(o.nums !== false){
      const list = [], num = (x, y, a, t) => list.push({ x, y, a, h:t, halo:true }), e = u * .75;
      ticks(F.x0, F.x1, n).forEach(x => { const p = F.X(x); if(Math.abs(x) > 1e-9 && p > F.x + e && p < F.R - e * 1.5) num(p, ay + fs * 1.18, "middle", vs(x)); });
      ticks(F.y0, F.y1, ny).forEach(y => { const p = F.Y(y); if(Math.abs(y) > 1e-9 && p > F.y + e * 1.3 && p < F.B - e * .7) num(ax - u * .34, p + fs * .35, "end", vs(y)); });
      if(inX && inY) num(ax - u * .3, ay + fs * 1.18, "end", "0");
      sp.push({ t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    }
    if(o.names !== false) sp.push(txS("axx" + key, F.R - u * .62, ay - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }), txS("axy" + key, ax + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }));
  }
  /* the places round a point for its name, the side away from the picture first */
  const DIR8 = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(d => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; });
  function roundP(P, w, fs, r, off){
    const l = Math.hypot(off[0], off[1]) || 1, a = [off[0] / l, off[1] / l], g0 = r + fs * .24;
    /* the second time round is one row further out: only for a place where every near one is taken */
    return [0, 1].flatMap(k => DIR8.map(d => { const g = g0 + k * fs * 1.1; return { x:P[0] + d[0] * (Math.abs(d[0]) > .9 ? 1 : Math.abs(d[0]) > .1 ? 1.2 : 0) * g + Math.sign(Math.abs(d[0]) > .1 ? d[0] : 0) * w / 2, y:P[1] + d[1] * (Math.abs(d[1]) > .9 ? 1 : 1.2) * (g + fs * .42) + fs * .34, pen:(1 - d[0] * a[0] - d[1] * a[1]) * 5 + k * 30 }; })).sort((p, q) => p.pen - q.pen);
  }
  function ptS(sp, key, F, p, o){
    o = o || {}; const u = G.u, P = F.P(p), r = o.r || u * .34, fs = o.fs || u * 1.02, op = o.o == null ? 1 : o.o, h = o.h != null ? o.h : o.n;
    sp.push(dotS(key, P, o.c || COL.ink, r, { z:o.z || 4, o:op }));
    if(h){ const C = roundP(P, txW(h, fs, o.cls), fs, r + (o.gap || 0), o.off || [0, -1]), t = Object.assign({ fs, c:o.c || COL.ink, o:op * (o.lo == null ? 1 : o.lo), pri:o.pri || 7, alts:C.slice(1), z:4 }, o.cls ? { cls:o.cls } : {}); sp.push(txS(key + "t", C[0].x, C[0].y, h, t)); }
  }
  const intS = (sp, key, F, p, q, o) => sp.push(plS(key, [F.P(p), F.P(q)], (o && o.c) || COL.line, Object.assign({ sw:Math.max(3.6, G.u * .24), z:2 }, o || {})));
  function triS(sp, key, F, p, q, o){
    o = o || {}; const u = G.u, A = F.P(p), B = F.P(q), C = F.P([q[0], p[1]]), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .98, sw = o.sw || Math.max(2.6, u * .17), w = Math.abs(C[0] - A[0]), h = Math.abs(C[1] - B[1]), oy = C[1] >= B[1] ? 1 : -1, ox = C[0] >= A[0] ? 1 : -1, pri = o.pri || 6, m = Math.min(u * .58, w * .26, h * .26), t = o.t == null ? 1 : o.t, tx = clamp(t / .5, 0, 1), ty = clamp((t - .46) / .46, 0, 1), fx = t < 1 ? { fi:[0, .01] } : {}, lo = (a, b) => op * (t < 1 ? seg(t, a, b) : 1);
    if(o.fill !== false && w > 1 && h > 1) sp.push(Object.assign(pgS(key + "f", [A, C, B], { fill:o.fillc || (c === COL.step ? COL.stepF : c + "20"), o:lo(.85, 1), z:1 }), fx));
    if(w > .5 && tx > 0) sp.push(lnS(key + "x", A, lerp2(A, C, tx), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:Math.min(A[0], C[0]), x1:Math.max(A[0], C[0]), y0:C[1] - 3, y1:C[1] + 3 } }, fx))); if(h > .5 && ty > 0) sp.push(lnS(key + "y", C, lerp2(C, B, ty), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:C[0] - 3, x1:C[0] + 3, y0:Math.min(C[1], B[1]), y1:Math.max(C[1], B[1]) } }, fx)));
    if(o.mark !== false && m > 3) sp.push(plS(key + "m", [[C[0] - ox * m, C[1]], [C[0] - ox * m, C[1] - oy * m], [C[0], C[1] - oy * m]], c, Object.assign({ sw:1.8, o:lo(.85, 1), z:2, soft:true }, fx)));
    if(o.ax && w > 1){ const x = (A[0] + C[0]) / 2, y0 = C[1] + fs * .34, y = t => y0 + oy * fs * t; sp.push(txS(key + "a", x, y(.78), o.ax, { ...fx, fs, c, o:lo(.34, .5), pri, alts:[{ x, y:y(-.78), pen:4 }, { x, y:y(1.75), pen:3 }, { x:x - ox * w * .25, y:y(.78), pen:3 }, { x:x + ox * w * .25, y:y(.78), pen:3 }, { x, y:y(-1.7), pen:7 }] })); }
    if(o.ay && h > 1){ const W = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34, x = t => C[0] + ox * (W / 2 + fs * t); sp.push(txS(key + "b", x(.42), y, o.ay, { ...fx, fs, c, o:lo(.8, .95), pri, alts:[{ x:x(.42), y:y - fs * 1.1, pen:2 }, { x:x(.42), y:y + fs * 1.1, pen:2 }, { x:C[0] - ox * (W / 2 + fs * .42), y, pen:4 }, { x:x(1.3), y, pen:3 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + oy * fs * 1.1, pen:6 }, { x:x(.42), y:y - fs * 2.2, pen:5 }, { x:x(.42), y:y + fs * 2.2, pen:5 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y - fs * 2.2, pen:7 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + fs * 2.2, pen:7 }, { x:C[0], y:B[1] - oy * fs * .9 + fs * .34, pen:8 }] })); }
  }
  /* something marked on an axis, on a small coloured label: i = 0 the x-axis, 1 the y-axis; opp = on the other side from the numbers; away = which way to step (1 right or down, -1) */
  function chipS(sp, key, F, i, v, tx, c, o){
    o = o || {}; const u = G.u, { ax, ay, fs } = axAt(F), f = fs * 1.06, w = txW(tx, f), P = i ? F.Y(v) : F.X(v);
    if(v === 0){ const z = (F.zero || (F.zero = {})), k = tx + c; if(z[k] && z[k] !== key) return; z[k] = key; }   // both are the origin: one mark is enough
    /* beside the other axis, or where another mark is already, it steps to one side */
    const near = Math.abs(P - (i ? ay : ax)) < u * .9, n = o.away || (o.opp ? -1 : 1), st = i ? u * .7 : w / 2 + u * .32, X = i ? ax + (o.opp ? 1 : -1) * (u * .46 + w / 2) : P, Y = i ? P + f * .35 : o.opp ? ay - u * .52 : ay + fs * 1.2, used = F.used || (F.used = {});
    const at = (near ? [n, -n, 2 * n, -2 * n] : [0, n, -n, 2 * n]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })).concat([{ x:i ? 2 * ax - X : X, y:i ? Y : o.opp ? ay + fs * 1.2 : ay - u * .52 }]), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 }), c0 = at.find(p => !Object.keys(used).some(q => q !== key && hitB(used[q], bx(p)))) || at[0]; used[key] = bx(c0);
    sp.push(txS(key, c0.x, c0.y, tx, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a line of gradient m from p, going right (dir 1) or left, at the edge of the plane */
  function rayEnd(F, p, m, dir, pad){
    pad = (pad == null ? G.u * .5 : pad) / F.s; const x = dir > 0 ? F.x1 - pad : F.x0 + pad; let t = Math.abs(x - p[0]); const dy = m * dir, lim = dy > 0 ? F.y1 - pad - p[1] : p[1] - F.y0 - pad; if(Math.abs(dy) > 1e-9) t = Math.min(t, lim / Math.abs(dy)); return [p[0] + dir * t, p[1] + dy * t];
  }
  /* a circle, only the part of it that is on the plane: c the centre, r in units */
  function ringS(sp, key, F, c, r, col, o){
    const N = 180; let h = "", on = false; for(let i = 0; i <= N; i++){ const a = i / N * 2 * Math.PI, x = F.X(c[0] + r * Math.cos(a)), y = F.Y(c[1] + r * Math.sin(a)), z = x > F.x + 2 && x < F.R - 2 && y > F.y + 2 && y < F.B - 2; if(z) h += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; on = z; }
    if(h) sp.push(rawS(key, `<path d="${h}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 6"/>`, Object.assign({ z:1 }, o || {})));
  }
  const snapP = (F, p, g) => { g = g || 1; return [r6(Math.round(F.ix(p[0]) / g) * g), r6(Math.round(F.iy(p[1]) / g) * g)]; };


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add, q, R, set){
    if(q.kind === "one") stepsOne(add, q, R, set);
    else if(q.kind === "two") stepsTwo(add, q, R, set);
    else if(q.kind === "flat") stepsFlat(add, q, R, set);
    else if(q.kind === "sort") stepsSort(add, q, R, set);
    else if(q.kind === "ramp") stepsRamp(add, q, R, set);
    else if(q.kind === "roof") stepsRoof(add, q, R, set);
    else if(q.kind === "map") stepsMap(add, q, R, set);
    else if(q.kind === "back") stepsBack(add, q, R, set);
    else if(q.tab === 2) stepsMid(add, q, R, set);
    else if(q.kind === "which") stepsWhich(add, q, R, set);
    else if(q.tab === 3) stepsDist(add, q, R, set);
    else stepsForm(add, q, R, set);
  }
  const coW = (n, p) => `<b class="${n === "A" ? "cStart" : "cT"}">${n}</b>: ${p[0] ? `${vs(Math.abs(p[0]))} ${p[0] < 0 ? "left" : "right"}` : "0 across"}, ${p[1] ? `${vs(Math.abs(p[1]))} ${p[1] < 0 ? "down" : "up"}` : "0 up"}`;
  /* from −2 to 6: 2 to reach zero, then 6 more */
  const spanW = (a, b) => `from ${vs(a)} to ${vs(b)}` + (a * b < 0 ? ` (${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more)` : "");
  const plotStep = (add, R) => add("plot", "Plot and join", "The first number says how far along, the second how far up or down. Join the two points: that is the interval AB.", { dur:3600, lin:.04, say:`${coW("A", R.A)}<br>${coW("B", R.B)}` });
  const wayOf = R => R.rise < 0 ? "down" : "up";

  /* ---------------- tab 1: one interval ---------------- */
  function stepsOne(add, q, R, set){
    const P = R.ln, N = R.rn, dn = R.rise < 0, way = wayOf(R), run = vs(R.run), rise = vs(R.rise), h = vs(R.h), am = absR(R.m), gT = ratT(am), a = am.v;
    plotStep(add, R);
    if(R.lev || R.up){
      add("tri", R.lev ? "Across, then up" : "Across, then up", R.lev ? `Go across from ${P} until you are under ${N}. You are already there: there is no going up.` : `${N} is straight above ${P}. There is no going across.`, { dur:1800, say:R.lev ? `The run is ${O(run)}.<br>The rise is ${O(0)}.` : `The run is ${O(0)}.<br>The rise is ${O(rise)}.`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("name", "The gradient", R.lev ? `Up 0 for every 1 across: a level interval has a gradient of 0.` : `Up how much for every 1 across? It never goes across, so there is no answer.`, { say:R.lev ? `gradient = ${FR("rise", "run")} = 0` : `gradient = ${FR("rise", "run")}<br>We can’t divide by 0.`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.lev ? " = 0" : ""}`, ans:R.lev }].concat(R.up ? [SENT("The gradient is undefined.", { ans:true })] : []) });
      add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
      return;
    }
    add("dir", "Up or down?", "Read an interval from left to right, the way we read a line of writing.", { dur:1500, ask:{ q:"From left to right, the interval goes…", ok:way, opts:[["up", "up"], ["down", "down"]], why:{ [way]:`Yes: ${way}, so the gradient will be <b>${dn ? "negative" : "positive"}</b>.`, [dn ? "up" : "down"]:`Start at the left-hand end, ${P}, and follow it to the right.` } }, w:[SENT(`${cap(way)} from left to right: the gradient is ${dn ? "negative" : "positive"}.`, { gate:"dir" })] });
    if(set.pred) add("pred", "How steep, roughly?", `The dashed line goes ${way} 1 for every 1 across.`, { ask:{ q:"Is AB steeper than the dashed line?", hold:true, ok:Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less", opts:[["more", "Yes, steeper"], ["less", "No, not as steep"], ["same", "Just as steep"]] } });
    add("tri", `Across, then ${way}`, `From ${P}, go across until you are ${dn ? "above" : "under"} ${N}, then straight ${way}. The interval is the longest side of a right-angled triangle.`, { dur:2400, say:() => G.wide ? `The <b>run</b> is ${O(run)}: ${spanW(R.L[0], R.N[0])}.<br>The <b>rise</b> is ${O(rise)}: ${spanW(R.L[1], R.N[1])}${dn ? ". Going down, the rise is negative" : ""}.` : `run ${O(run)}, rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
    add("one", "For every 1 across", `Take the run 1 at a time. Every step goes ${way} by the same amount: ${h} ÷ ${run}.`, { dur:2800, say:`${cap(way)} ${O(gT)}<br>for every 1 across`, w:[{ h:tabX([[`${run} across`, `${h} ${way}`, `÷ ${run}`], ["1 across", `${gT} ${way}`]]), until:"what" }] });
    add("name", "The gradient", "", { tipNow:() => { const v = S.votes.pred, w = { more:"steeper than the dashed line", less:"not as steep as the dashed line", same:"just as steep as the dashed line" }[v], ok = v === (Math.abs(a - 1) < 1e-9 ? "same" : a > 1 ? "more" : "less"); return `The rise for every 1 of run is the gradient, m.${v ? ` You said ${w}. ${ok ? "Yes: " : "Look again: "}${gT} is ${Math.abs(a - 1) < 1e-9 ? "exactly" : a > 1 ? "more than" : "less than"} 1.` : ""}`; }, say:`gradient = ${FR("rise", "run")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}`, ans:true }] });
    add("any", "Any triangle on the line", "Drag the two purple points along the line to make other triangles. What changes? What stays the same?", { side:anyCard, sideKey:"any", w:[SENT(`Every triangle on this line has the same shape, so rise ÷ run is always ${ratT(R.m)}.`, { end:true, until:"live" })] });
    if(set.what){
      const m2 = rat(R.h + 2, R.run + 2), ok = Math.abs(m2.v - a) < 1e-9 ? "same" : m2.v > a ? "more" : "less", need = ratT({ n:am.n * 2 / gcd(am.n * 2, am.d), d:am.d / gcd(am.n * 2, am.d), v:a * 2 }), f = FR(vs(R.h + 2), vs(R.run + 2)), stay = `To stay on the line, 2 more across needs ${need} more ${way}`;
      add("what", "What if…?", `${N} moves 2 more across and 2 more ${way}. Decide first, then check with the triangles.`, { ask:{ q:"Is the new interval just as steep?", ok, opts:[["same", "Yes: 2 more each way"], ["more", "No, it’s steeper"], ["less", "No, not as steep"]], why:{ same:ok === "same" ? `Yes, this time. The gradient is 1, so 2 more across goes with 2 more ${way}.` : `${stay}, not 2. Steepness compares by dividing, not by adding.`, more:ok === "more" ? `Yes: ${f} is more than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further" : "only"} 2.`, less:ok === "less" ? `Yes: ${f} is less than ${FR(h, run)}. ${stay}.` : `${stay}. This one goes ${2 > a * 2 ? "further: " : "only "}2.` } }, w:[{ h:`${FR(vs(R.h + 2), vs(R.run + 2))} ${decE(m2.v)} &nbsp; ${FR(h, run)} ${decE(a)}`, gate:"what", until:"live" }] });
    }
    add("live", "Explore", `Drag A and B. When is the gradient negative? When is it 0? When is there no gradient?`, { side:liveOne, sideKey:"live" });
  }

  /* ---------------- tab 1: which is steeper? ---------------- */
  function stepsTwo(add, q, R, set){
    const [ar, au] = q.a, [br, bu] = q.b, nm = { a:"ramp A", b:"ramp B", s:"just as steep" }, tall = au > bu ? "a" : bu > au ? "b" : null, FA = FR(au, ar), FB = FR(bu, br);
    const why = v => v === R.ok ? "" : v === "s" ? ` You said just as steep. ${ar - au === br - bu ? `Both go up ${vs(ar - au)} less than they go across, but steepness compares by dividing.` : ""}` : ` You said ${nm[v]}.${v === tall ? ` It is taller, but it also goes further across.` : ""}`;
    add("pred", "Which is steeper?", "Every square is 1 metre. Decide before anything is worked out.", { ask:{ q:"Which ramp is steeper?", hold:true, ok:R.ok, opts:[["a", "Ramp A"], ["b", "Ramp B"], ["s", "They are just as steep"]] }, w:[{ h:tabX([["A", `${ar} m across, ${au} m up`], ["B", `${br} m across, ${bu} m up`]]) }] });
    add("cut", "For every 1 metre across", "Cut each ramp into slices 1 m wide. How far does each one go up in the first metre?", { dur:2400, say:`<b class="cT">A</b> goes up ${O(ratT(R.a) + " m")}<br><b class="cTimes">B</b> goes up ${O(ratT(R.b) + " m")}<br>for every 1 m across`, w:[{ h:`A: ${FA} ${decE(R.a.v)}` }, { h:`B: ${FB} ${decE(R.b.v)}` }] });
    add("over", "From the same corner", "", { dur:2200, tipNow:() => `Slide B across so that both start at the same corner. ${R.ok === "s" ? "One ramp lies along the other: they are just as steep." : `Ramp ${R.ok.toUpperCase()} is above the other all the way: it is steeper.`}${S.votes.pred ? why(S.votes.pred) : ""}`, say:R.ok === "s" ? "One lies along the other." : `Ramp ${R.ok.toUpperCase()} is steeper.`, w:[SENT(R.ok === "s" ? `Just as steep: rise ÷ run is ${ratT(R.a)} for both.` : `${R.ok === "a" ? decS(R.a.v) + " is more than " + decS(R.b.v) : decS(R.b.v) + " is more than " + decS(R.a.v)}, so ramp ${R.ok.toUpperCase()} is steeper.`, { ans:true })] });
    add("live", "Make them just as steep", "Drag the top of the purple ramp to make it just as steep as the other one. How many ways can you find? What do you notice about them?", { side:matchCard, sideKey:"live" });
  }

  /* ---------------- tab 1: level and upright ---------------- */
  const flatT = rows => `<table class="tb"><tr><th>rise</th><th>run</th><th>rise ÷ run</th></tr>${rows.map(r => `<tr class="${r[3] || ""}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
  function stepsFlat(add, q, R, set){
    const r = q.R, rows1 = [], row = (rise, run) => [vs(rise), run === .5 ? "½" : vs(run), run === 0 ? "?" : ratT(rat(rise, run))];
    for(let y = q.lo; y >= -1; y--) rows1.push(row(y, r));
    const T1 = n => ({ h:() => { const a = rows1.slice(0, n).map(x => x.slice()); if(n === q.lo + 1 && S.step === IDX.level && S.votes.level == null) a[n - 1][2] = "?"; a[n - 1][3] = "on"; return flatT(a); }, tab:true, live:true }), rows2 = q.runs.map(x => row(q.hi, x));
    add("start", "An ordinary interval", `Up ${q.lo} for a run of ${r}. Now watch what happens when B comes down.`, { say:`gradient = ${FR(q.lo, r)}`, w:[Object.assign(T1(1), { until:"level" })] });
    add("level", "Bring B down until it is level", `The run stays ${r}. The rise gets smaller and smaller.`, { dur:3000, lin:.04, ask:{ q:"Now the rise is 0. What is the gradient?", ok:"0", opts:[["0", "0"], ["1", "1"], [String(r), vs(r)], ["u", "undefined"]], why:{ 0:`Yes: 0 ÷ ${r} = 0. It goes up 0 for every 1 across.`, 1:`A gradient of 1 goes up 1 for every 1 across. This doesn’t go up at all.`, [String(r)]:`${r} is the run. The gradient is rise ÷ run: 0 ÷ ${r}.`, u:`We can work out 0 ÷ ${r}: nothing shared into ${r} equal parts is 0 each.` } }, w:[Object.assign(T1(q.lo + 1), { until:"below" })] });
    add("below", "Keep going", `Below level, the rise is negative, so the gradient is negative too. A gradient of 0 sits between the positive and the negative ones.`, { dur:1600, say:`Level is ${GR(0)}:<br>not going up, not going down.`, w:[Object.assign(T1(q.lo + 2), { until:"stand" })] });
    add("stand", "Now stand it up", `Keep the rise at ${q.hi} and make the run smaller and smaller: ${q.runs.map(x => x === .5 ? "½" : x).join(", ")}…`, { dur:4600, lin:.04, ask:{ q:"The run keeps shrinking. What happens to the gradient?", ok:"big", opts:[["big", "It gets bigger and bigger"], ["zero", "It gets closer to 0"], ["hi", `It gets closer to ${q.hi}`]], why:{ big:`Yes: ${q.hi} ÷ ½ = ${q.hi * 2}, ${q.hi} ÷ 0.1 = ${q.hi * 10}, ${q.hi} ÷ 0.01 = ${q.hi * 100}. It never settles on a number.`, zero:"Look at the table: every new gradient is larger than the last.", hi:`It goes past ${q.hi}: ${q.hi} ÷ ½ = ${q.hi * 2}.` } }, w:[{ h:flatT(rows2.map((x, i) => i === rows2.length - 1 ? x.concat(["on"]) : x)), tab:true, until:"upr" }] });
    add("upr", "Straight up", `B is directly above A. The run is 0. The gradient is how far up for every 1 across, but it never goes across.`, { dur:1300, ask:{ q:`The gradient would be ${q.hi} ÷ 0. How many 0s make ${q.hi}?`, ok:"none", opts:[["0", "0"], [String(q.hi), vs(q.hi)], ["none", "No number of 0s makes " + q.hi]], why:{ none:"Yes: it can’t be done, so an upright interval has no gradient. We say it is <b>undefined</b>.", 0:`No 0s at all is still 0, not ${q.hi}.`, [String(q.hi)]:`${q.hi} lots of 0 is 0, not ${q.hi}.` } }, w:[{ h:flatT(rows2.concat([[vs(q.hi), "0", "–", "on"]])), tab:true }, SENT(`Level: the gradient is 0. Upright: it is undefined.`, { gate:"upr", ans:true })] });
    add("live", "Turn it round", "Drag B round A. Where is the gradient 0? Where is it 1? Where is there no gradient? What happens just past there?", { side:dialCard, sideKey:"live" });
  }

  /* ---------------- tab 1: positive, negative, zero or undefined ---------------- */
  const TYPE = { pos:["positive", "goes up"], neg:["negative", "goes down"], zero:["zero", "is level"], und:["undefined", "is upright"] };
  function stepsSort(add, q, R, set){
    R.list.forEach((x, i) => { const L = "PQRST"[i], w = { pos:"It goes up from left to right.", neg:"It goes down from left to right.", zero:"It is level: the rise is 0.", und:"It is upright: the run is 0, and we can’t divide by 0." }[x.t];
      add("s" + i, `Interval ${L}`, "Read it from left to right. Is the rise positive, negative or 0? Is the run 0?", { at:i, dur:900, ask:{ q:`The gradient of interval ${L} is…`, ok:x.t, opts:Object.keys(TYPE).map(k => [k, TYPE[k][0]]), why:Object.fromEntries(Object.keys(TYPE).map(k => [k, (k === x.t ? "Yes. " : "") + w])) }, w:[SENT(`${L}: ${TYPE[x.t][0]}`, { gate:"s" + i })] }); });
    add("live", "All five", "Which one is the steepest? Which two would you find hardest to tell apart, and how did you decide?", { say:`<b>Up</b>: positive<br><b>Down</b>: negative<br><b>Level</b>: 0<br><b>Upright</b>: undefined` });
  }

  /* ---------------- tab 1: real gradients ---------------- */
  /* the same steepness, written the way different people write it */
  const waysT = (r, o) => { const n = 1 / Math.abs(r.v); return `<table class="ways"><tr><th>Maths</th><td>${ratH(absR(r), "frac")}</td></tr><tr><th>${o.n || "Builders"}</th><td>1 in ${vs(n, 1)}</td></tr><tr><th>Maps</th><td>1 : ${vs(n, 1)}</td></tr><tr><th>Road signs</th><td>${vs(Math.abs(r.v) * 100, 1)}%</td></tr></table>`; };
  function stepsRamp(add, q, R, set){
    const n = vs(R.n), ok = R.ok, need = vs(R.need), d1 = vs(r6(q.run + 1)), d2 = vs(r6(q.rise + 14));
    add("scene", "A ramp to the door", `The doorway is ${vs(q.rise)} m above the path. The ramp covers ${vs(q.run)} m of ground.`, { dur:2600, say:"A true picture: 1 metre across is drawn the same length as 1 metre up." });
    add("tri", "The run and the rise", "The run is measured along the ground, not along the ramp.", { say:`run ${O(vs(q.run) + " m")}<br>rise ${O(vs(q.rise) + " m")}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(vs(q.rise), vs(q.run))} = ${ratH(R.m, "frac")}` }] });
    add("in", `1 in ${n}`, `How far across for every 1 up? ${vs(q.run)} ÷ ${vs(q.rise)} = ${n}. Builders call this a slope of 1 in ${n}.`, { say:`Up ${O(1)} for every ${O(n)} across`, w:[SENT(`1 in ${n}: up 1 for every ${n} across.`)] });
    add("rule", "Is it allowed?", "The Australian Standard for access (AS 1428.1): a ramp longer than 1.9 m can be no steeper than 1 in 14.", { ask:{ q:`This ramp is 1 in ${n}. Is it too steep?`, ok:ok ? "ok" : "no", opts:[["no", "Too steep"], ["ok", "It’s allowed"]], why:ok ? { ok:`Yes: 1 in ${n} ${R.n > 14 ? "is gentler than" : "is exactly"} 1 in 14.`, no:`It takes ${n} m to go up 1 m. 1 in 14 takes only 14 m, so 1 in 14 is ${R.n > 14 ? "steeper" : "the same"}.` } : { no:`Yes: it goes up 1 in only ${n} across. It needs at least 14 across for every 1 up.`, ok:`A bigger number means a gentler slope: 1 in 14 goes 14 across to climb 1. This one goes only ${n}.` } } });
    add("fix", ok ? "How short could it be?" : "How long does it need to be?", `1 in 14: 14 across for every 1 up. The ramp has to go up ${vs(q.rise)} m.`, { dur:2200, ask:{ q:"How far across for a slope of 1 in 14?", ok:"y", opts:shuffle([["y", `14 × ${vs(q.rise)} = ${need} m`], ["n", `14 ÷ ${vs(q.rise)} = ${vs(14 / q.rise, 1)} m`], ["a", `14 + ${vs(q.rise)} = ${d2} m`]]), why:{ y:`Yes: ${vs(q.rise)} lots of 14 is ${need} m.`, n:"That is far too long. For 1 m up it is 14 m, so for less than 1 m up it is less than 14 m.", a:`The run is 14 times the rise, not 14 more.` } }, w:[{ h:`run = 14 × ${vs(q.rise)} = ${need} m`, gate:"fix", ans:true }] });
    add("live", "Move the foot of the ramp", "Drag the foot of the ramp. What does the gradient do as the ramp gets longer?", { side:rampCard, sideKey:"live" });
  }
  function stepsRoof(add, q, R, set){
    const h = vs(q.h), w2 = vs(q.w / 2), mh = ratH(R.m), mt = ratT(R.m), inv = ratH(rat(q.w / 2, q.h));
    add("scene", "A roof from the end", `The walls are ${vs(q.w)} m apart. The ridge is in the middle, ${h} m higher than the tops of the walls.`, { dur:2600, say:"The two sides of the roof lean against each other." });
    add("left", "The left-hand side", `From the top of the wall to the ridge: across to the middle, then up.`, { say:`run ${O(w2 + " m")}<br>rise ${O(h + " m")}`, w:[{ h:`left: ${LV("m")} = ${FR(h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${mh}`}` }] });
    add("right", "The right-hand side", "Keep reading from left to right: start at the ridge.", { ask:{ q:"What is the gradient of the right-hand side?", ok:"n", opts:shuffle([["n", MINUS + mt], ["p", mt], ["i", MINUS + ratT(rat(q.w / 2, q.h))]]), why:{ n:`Yes: ${w2} across and ${h} down. The rise is ${MINUS}${h}.`, p:"From left to right this side goes down, so its rise is negative.", i:`That is run ÷ rise. The gradient is rise ÷ run: ${MINUS}${h} ÷ ${w2}.` } }, w:[{ h:`right: ${LV("m")} = ${FR(MINUS + h, w2)}${R.m.d === q.w / 2 ? "" : ` = ${ratH(rat(-q.h, q.w / 2))}`}`, gate:"right" }] });
    add("same", "Which side is steeper?", `Fold one side over onto the other.`, { dur:2200, ask:{ q:"Which side is steeper?", ok:"s", opts:[["l", "The left"], ["r", "The right"], ["s", "Just as steep"]], why:{ s:`Yes: up ${mt} or down ${mt} for every 1 across. The sign only says which way.`, l:`${MINUS}${mt} is a smaller number than ${mt}, but it is just as steep: it goes down by the same amount.`, r:"Both are the same distance across and the same distance up or down." } }, w:[SENT("The size says how steep. The sign says up or down.", { gate:"same", ans:true })] });
    add("live", "Move the ridge", "Drag the ridge up, down or to one side. Can you make one side twice as steep as the other?", { side:roofCard, sideKey:"live" });
  }
  function stepsMap(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), n = r6(R.run / R.rise), hs = shuffle([R.hB, R.hB - 20, R.hB + 20]).sort((a, b) => a - b), wh = { low:"near A", mid:"in the middle", high:"near B" }[q.sh];
    add("map", "A hill on a map", "A contour line joins places that are the same height above sea level. On this map there is a line for every 20 m of height.", { dur:3000, lin:.04, ask:{ q:"How high is B?", ok:String(R.hB), opts:hs.map(v => [String(v), `${v} m`]), why:Object.fromEntries(hs.map(v => [String(v), v === R.hB ? `Yes: A is at ${q.hA} m, and B is ${q.n} lines higher.` : `Start at ${q.hA} m and count up in 20s, one for each line, until you reach B.`])) } });
    add("close", "Where is it steepest?", "Between one line and the next the ground always rises 20 m. How far across does that take?", { ask:{ q:"Going from A to B, where is the hill steepest?", ok:"c", opts:[["c", "where the lines are closest"], ["f", "where the lines are furthest apart"], ["e", "it’s the same all the way"]], why:{ c:`Yes, ${wh}: up 20 m in the shortest distance across.`, f:"There the ground takes a long way to rise 20 m, so it is gentler.", e:"The rise is 20 m every time, but the run between the lines changes." } } });
    add("side", "Turn the hill side on", "Drop each contour down to its height. This is the same hill from the side, with 100 m drawn the same length up and across.", { dur:3200, lin:.04, say:`Close lines on the map: a steep part of the hill.` });
    add("tri", "From A to B", `The map gives the run: ${vs(q.run)} squares of 100 m. The contours give the rise: ${R.hB} ${MINUS} ${q.hA}.`, { say:`run ${O(run + " m")}<br>rise ${O(rise + " m")}`, w:[`run = ${vs(q.run)} × 100 = ${run} m`, `rise = ${R.hB} ${MINUS} ${q.hA} = ${rise} m`] });
    add("name", "The gradient", `Up 1 m for every ${vs(n)} m across. Geography, road signs and builders each have their own way to write it.`, { say:waysT(R.m, {}), w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FR(rise, run)} = ${ratH(R.m, "frac")}`, ans:true }] });
    add("live", "Walk along the hill", "Drag A and B along the ground. Where is the steepest 100 m of the hill? How does the map show it?", { side:mapCard, sideKey:"live" });
  }

  /* ---------------- tab 2: halfway ---------------- */
  const meanH = (a, b) => `${FR(`${vs(a)} + ${neg(b)}`, 2)} = ${vs(r6((a + b) / 2))}`;
  function stepsMid(add, q, R, set){
    const run = vs(R.run), rise = vs(R.rise), M = R.M, hr = vs(r6(R.run / 2)), hh = vs(r6(R.h / 2)), P = R.ln, dn = R.rise < 0, way = wayOf(R), L = R.L, N = R.N, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    plotStep(add, R);
    if(set.pred) add("spot", "Where is halfway?", "Click the place you think is halfway between A and B. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    const gs = () => { const g = S.votes.spot; if(!g) return ""; const d = dist(g, M); return d < .01 ? " Your guess was exactly right." : d < 1.01 ? ` Your guess, ${PT(g)}, was very close.` : ` Your guess was ${PT(g)}.`; };
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = L[i], b = N[i], D = R.lev ? R.run : R.h, W1 = Math.abs(Math.abs(b) - Math.abs(a)), W2 = Math.abs(a) + Math.abs(b), o = [...new Set([D, W1 === D || W1 === 0 ? W2 : W1, D === W2 ? r6(D + 1) : W2 === W1 ? D + 1 : W2])].slice(0, 3), c = a * b < 0;
      while(o.length < 3) o.push(r6(Math.max(...o) + 1));
      add("len", "How long is it?", `Count along the ${R.lev ? "x" : "y"}-axis from ${vs(a)} to ${vs(b)}.`, { ask:{ q:`How far is it from ${vs(a)} to ${vs(b)}?`, ok:String(D), opts:o.sort((x, y) => x - y).map(v => [String(v), vs(v)]), why:Object.fromEntries(o.map(v => [String(v), v === D ? `Yes: ${c ? `${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more` : `${vs(b)} ${MINUS} ${neg(a)} = ${vs(D)}`}.` : c ? `${vs(a)} and ${vs(b)} are on opposite sides of zero: ${vs(Math.abs(a))} to reach zero, then ${vs(Math.abs(b))} more.` : `Both are on the same side of zero. Count from one to the other.`])) }, w:[SENT(`${vs(D)} units long`, { gate:"len" })] });
      add("half", "Half from each end", "", { dur:2000, tipNow:() => `Half of ${vs(D)} is ${vs(D / 2)}. Go ${vs(D / 2)} from either end and you reach the same place.${gs()}`, say:`${O(vs(D / 2))} from each end`, w:[`half of ${vs(D)} = ${vs(D / 2)}`] });
      add(i ? "shy" : "shx", "The mean", `Add the two numbers and halve: halfway between two numbers is their mean. ${R.lev ? `Every point on this interval has ${LV("y")} = ${vs(L[1])}` : `Every point on this interval has ${LV("x")} = ${vs(L[0])}`}, so that number stays.`, { dur:2200, say:`Halfway is the <b>mean</b>.`, w:[{ h:`${LV(R.lev ? "x" : "y")}: ${meanH(a, b)}` }, { h:PN("M", M), ans:true }] });
    } else {
      add("tri", "One triangle", `The same triangle as before: across, then ${way}.`, { dur:1800, say:`run ${O(run)}<br>rise ${O(rise)}`, w:[`run = ${run}`, `rise = ${rise}`] });
      add("half", "Half the run, half the rise", "", { dur:2600, tipNow:() => `From ${P}, go half the way across and half the way ${way}. The same step again lands on ${R.rn}, so that point is halfway.${gs()}`, say:`Two equal steps:<br>${O(hr)} across, ${O(hh)} ${way}`, w:[{ h:`M = (${sg(L[0], r6(R.run / 2))}, ${sg(L[1], r6(R.rise / 2))})` }, { h:`M = ${PT(M)}` }] });
      add("shx", "A quicker way: the x’s", `Look straight ${N[1] > 0 && L[1] > 0 ? "down" : "across"} at the x-axis. Walk in from ${vs(L[0])} and ${vs(N[0])} at the same speed. Where do you meet?`, { dur:2400, say:"Halfway between two numbers is their <b>mean</b>: add them, then halve.", w:[{ h:`${LV("x")}: ${meanH(L[0], N[0])}` }] });
      add("shy", "Then the y’s", `The same on the y-axis: walk in from ${vs(L[1])} and ${vs(N[1])}.`, { dur:2400, say:`The midpoint is the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.`, w:[{ h:`${LV("y")}: ${meanH(L[1], N[1])}` }, { h:PN("M", M), ans:true }] });
    }
    if(set.what){ const rt = R.B[0] >= R.A[0], d = rt ? "right" : "left"; add("what", "What if…?", `B moves 4 to the ${d}. A stays where it is.`, { mv:rt ? 4 : -4, ask:{ q:"What happens to the midpoint?", ok:"2", opts:[["4", `It moves 4 to the ${d}`], ["2", `It moves 2 to the ${d}`], ["0", "It stays where it is"]], why:{ 2:"Yes: only one end moved, so halfway moves half as far.", 4:"It would move 4 if both ends moved 4. Only one of them did.", 0:"Then it wouldn’t be halfway any more: it would be closer to A." } } }); }
    add("live", "Explore", "Drag A or B. Keep M in one place: how do A and B have to move?", { side:liveMid, sideKey:"live" });
  }
  function stepsBack(add, q, R, set){
    const A = q.A, M = q.M, B = R.B, dx = r6(M[0] - A[0]), dy = r6(M[1] - A[1]), st = `${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}`, sg = (a, b) => `${vs(a)} ${b < 0 ? MINUS : "+"} ${vs(Math.abs(b))}`;
    add("plot", "One end and the middle", `M is halfway from A to B. We know A and M, but not B.`, { dur:2600, lin:.04, say:`${coW("A", A)}<br><b class="cG">M</b>: the midpoint of AB` });
    if(set.pred) add("spot", "Where is B?", "Click the place where you think B is. You can move it.", { spot:true, side:spotCard, sideKey:"spot" });
    add("half", "From A to M", "How do you get from A to M? Go across, then up or down.", { dur:1800, say:`${O(st)}`, w:[SENT(`From A to M: ${st}`)] });
    add("again", "The same step again", "", { dur:2200, tipNow:() => { const g = S.votes.spot, d = g ? dist(g, B) : 0; return `M is halfway, so the second half is the same as the first.${g ? d < .01 ? " Your guess was exactly right." : ` Your guess was ${PT(g)}.` : ""}`; }, say:`Do it once more, from M.`, w:[{ h:`B = (${sg(M[0], dx)}, ${sg(M[1], dy)})` }, { h:PN("B", B), ans:true }] });
    add("shx", "Check with the mean", `The mean of A’s and B’s numbers has to give M.`, { dur:2000, both:true, say:"The mean of the two ends is M ✓", w:[{ h:`${LV("x")}: ${meanH(A[0], B[0])} ✓` }, { h:`${LV("y")}: ${meanH(A[1], B[1])} ✓` }] });
    add("live", "Explore", "M stays still. Drag A: what does B do?", { side:liveBack, sideKey:"live" });
  }

  /* ---------------- tab 3: how far? ---------------- */
  function stepsDist(add, q, R, set){
    const c = !!q.at, U = c ? "blocks" : "units", w = vs(R.w), h = vs(R.h), sum = r6(R.w + R.h), mx = Math.max(R.w, R.h), d = Math.sqrt(R.d2), wh = whole(R.d2), way = wayOf(R), P = R.ln;
    if(c) add("plot", "A map of the streets", `${cap(q.at[1])} is ${w} blocks east and ${h} blocks ${R.B[1] > R.A[1] ? "north" : "south"} of ${q.at[0]}.`, { dur:2600, lin:.04, say:`Walk along the streets, or fly straight there?` }); else plotStep(add, R);
    if(R.lev || R.up){
      const i = R.lev ? 0 : 1, a = R.L[i], b = R.N[i];
      add("dist", "Count along", `The interval is ${R.lev ? "level" : "upright"}, so there is no triangle to make. Count from ${vs(a)} to ${vs(b)}.`, { dur:1800, say:`${cap(spanW(a, b))}`, w:[{ h:`${vs(b)} ${MINUS} ${neg(a)} = ${vs(d)} ${U}`, ans:true }] });
      add("live", "Explore", "Drag B. When do you need a triangle, and when can you just count?", { side:liveDist, sideKey:"live" }); return;
    }
    if(set.pred) add("pred", c ? "How far does a drone fly?" : "How far, roughly?", c ? "A drone flies in a straight line. Decide before we work it out." : "Go in a straight line from A to B. Decide before we work it out.", { ask:{ q:c ? "How far does the drone fly?" : "How far is it from A to B?", hold:true, ok:"mid", opts:[["max", `${vs(mx)} ${U}`], ["mid", `more than ${vs(mx)}, less than ${vs(sum)}`], ["sum", `${vs(sum)} ${U}`]] } });
    const vd = () => { const v = S.votes.pred; return !v ? "" : v === "mid" ? " Yes: longer than either side, shorter than both together." : v === "sum" ? ` ${w} + ${h} = ${vs(sum)} is the way round two sides. The straight line is shorter.` : ` ${vs(mx)} is only as far as you go ${R.w >= R.h ? "across" : way}. You also go ${R.w >= R.h ? way : "across"} ${vs(Math.min(R.w, R.h))}, so it must be longer.`; };
    if(c) add("tri", "Along the streets", "", { dur:4200, lin:.04, tipNow:() => `Any way along the streets, without going back, is ${w} + ${h} = ${vs(sum)} blocks. Zigzagging doesn’t save anything.${vd()}`, say:`Both walks: ${O(vs(sum) + " blocks")}`, w:[SENT(`Walking: ${w} + ${h} = ${vs(sum)} blocks`)] });
    else add("tri", "One triangle", "", { dur:2200, tipNow:() => `Across, then ${way}. The interval is the longest side of the triangle.${vd()}`, say:() => G.wide ? `Across ${O(w)}: ${spanW(R.L[0], R.N[0])}.<br>${cap(way)} ${O(h)}: ${spanW(R.L[1], R.N[1])}.` : `across ${O(w)}, ${way} ${O(h)}`, w:[SENT(`Across ${w}, ${way} ${h}`)] });
    if(set.sq) add("sq", "Squares on the sides", "Build a square on each side. The two smaller squares together are as big as the largest one.", { dur:3000, say:`${O(vs(R.w * R.w))} + ${O(vs(R.h * R.h))} = ${GR(vs(R.d2))}`, w:[] });
    add("dist", "Pythagoras’ theorem", set.sq ? `The largest square has an area of ${vs(R.d2)}, so its side is the square root of ${vs(R.d2)}.` : "The square of the longest side is the sum of the squares of the other two.", { dur:1400, say:`${c ? "The drone flies" : "AB is"}<br>${GR(wh ? vs(d) : "about " + vs(d, 1))} ${U}`, w:[{ h:`${SQ(LV("d"))} = ${SQ(w)} + ${SQ(h)}` }, { h:`${SQ(LV("d"))} = ${vs(R.w * R.w)} + ${vs(R.h * R.h)} = ${vs(R.d2)}` }, { h:`${LV("d")} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    add("swing", "Check it flat", `Swing the interval round ${c ? "its left-hand end" : P} until it is level. Now it can be measured along the grid.`, { dur:3400, say:wh ? `${GR(vs(d) + " " + U)} ✓` : `Between ${Math.floor(d)} and ${Math.ceil(d)}: ${GR("about " + vs(d, 1))} ✓`, w:c ? [SENT(`The drone saves ${wh ? vs(sum - d) : "about " + vs(sum - d, 1)} blocks.`)] : [] });
    if(set.what && !c){
      if(R.w !== R.h) add("what", "What if…?", `Swap them: go ${h} across and ${w} ${way}.`, { ask:{ q:"How far is it now?", ok:"s", opts:[["f", "further"], ["s", "the same distance"], ["l", "not as far"]], why:{ s:`Yes: the same two squares, ${vs(R.h * R.h)} + ${vs(R.w * R.w)}. The distance is the same, but the interval is ${R.h > R.w ? "less steep" : "steeper"}.`, f:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.`, l:`${SQ(h)} + ${SQ(w)} is still ${vs(R.d2)}.` } } });
    }
    add("live", "Explore", c ? "Drag the two places. When does flying save the most?" : "Drag B. Can you find other points exactly as far from A?", { side:liveDist, sideKey:"live" });
  }
  function stepsWhich(add, q, R, set){
    const s = p => `${SQ(vs(Math.abs(p[0])))} + ${SQ(vs(Math.abs(p[1])))} = ${vs(p[0] ** 2 + p[1] ** 2)}`, cw = p => Math.abs(p[0]) + Math.abs(p[1]), nm = { P:"P", Q:"Q", s:"the same" };
    const vd = () => { const v = S.votes.pred; if(!v) return ""; if(v === R.ok) return " You were right."; return v === "s" ? " They aren’t quite the same." : cw(q[v]) < cw(q[v === "P" ? "Q" : "P"]) ? ` You said ${v}. It is fewer steps across and up, but that is the long way round.` : ` You said ${v}.`; };
    add("plot", "Two points and zero", "Which one is closer to the origin, O, in a straight line?", { dur:2600, lin:.04, say:`P${PT(q.P)}<br>Q${PT(q.Q)}` });
    if(set.pred) add("pred", "Which is closer?", "Decide before we work it out.", { ask:{ q:"Which point is closer to O?", hold:true, ok:R.ok, opts:[["P", "P"], ["Q", "Q"], ["s", "They are the same distance away"]] } });
    add("tri", "A triangle each", "The straight line to each point is the longest side of a right-angled triangle.", { dur:2000, say:`P: ${O(vs(Math.abs(q.P[0])))} across, ${O(vs(Math.abs(q.P[1])))} ${q.P[1] < 0 ? "down" : "up"}<br>Q: ${O(vs(Math.abs(q.Q[0])))} across, ${O(vs(Math.abs(q.Q[1])))} ${q.Q[1] < 0 ? "down" : "up"}` });
    add("dist", "Compare the squares", "The larger the square, the longer its side. So there is no need for the square roots.", { dur:1200, say:R.ok === "s" ? `Both squares are ${GR(vs(R.p))}.` : `${GR(vs(Math.min(R.p, R.r)))} is less than ${vs(Math.max(R.p, R.r))}.`, w:[{ h:`OP: ${s(q.P)}` }, { h:`OQ: ${s(q.Q)}` }, SENT(R.ok === "s" ? "The same distance from O." : `${R.ok} is closer to O.`, { ans:true })] });
    add("circ", "Check with a circle", "", { dur:2800, tipNow:() => `Every point on this circle is as far from O as P is. ${R.ok === "s" ? "Q is on it too." : R.ok === "P" ? "Q is outside it." : "Q is inside it."}${vd()}`, say:R.ok === "s" ? "Q is on the same circle ✓" : R.ok === "P" ? "Q is outside, so P is closer ✓" : "Q is inside, so Q is closer ✓" });
    add("live", "Explore", "Drag P or Q. Can you put them in different places, the same distance from O?", { side:whichCard, sideKey:"live" });
  }

  /* ---------------- tab 4: with formulas ---------------- */
  const X1 = `${LV("x")}<sub>1</sub>`, X2 = `${LV("x")}<sub>2</sub>`, Y1 = `${LV("y")}<sub>1</sub>`, Y2 = `${LV("y")}<sub>2</sub>`, C1 = x => `<span class="cStart">${x}</span>`, C2 = x => `<span class="cT">${x}</span>`;
  const FORM = { m:FR(`${C2(Y2)} ${MINUS} ${C1(Y1)}`, `${C2(X2)} ${MINUS} ${C1(X1)}`), M:`<span class="nw">(${FR(`${C1(X1)} + ${C2(X2)}`, 2)}, ${FR(`${C1(Y1)} + ${C2(Y2)}`, 2)})</span>`, d:RAD(`(${C2(X2)} ${MINUS} ${C1(X1)})<sup>2</sup> + (${C2(Y2)} ${MINUS} ${C1(Y1)})<sup>2</sup>`) };
  function stepsForm(add, q, R, set){
    const A = q.A, B = q.B, K = q.kind === "all" ? ["m", "M", "d"] : [q.kind], run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), has = x => K.includes(x), a1 = C1(vs(A[0])), n1 = C1(neg(A[0])), b1 = C1(vs(A[1])), nb1 = C1(neg(A[1])), a2 = C2(vs(B[0])), b2 = C2(vs(B[1])), m = rat(rise, run), d = Math.sqrt(R.d2), wh = whole(R.d2);
    plotStep(add, R);
    add("name", "Name the numbers", "The small number is only a label: x₁ belongs to the first point and x₂ to the second. It isn’t a power.", { dur:1600, say:`${C1("A")} is (${C1(X1)}, ${C1(Y1)})<br>${C2("B")} is (${C2(X2)}, ${C2(Y2)})`, w:[{ h:`(${C1(X1)}, ${C1(Y1)}) = (${a1}, ${b1})` }, { h:`(${C2(X2)}, ${C2(Y2)}) = (${a2}, ${b2})` }] });
    if(K.length === 1) add("choose", "Which formula?", "Think about the triangle. What does each formula do with the numbers?", { ask:{ q:{ m:"Which one gives the <b>gradient</b>?", M:"Which one gives the <b>midpoint</b>?", d:"Which one gives the <b>distance</b>?" }[K[0]], ok:K[0], opts:[["m", FORM.m], ["M", FORM.M], ["d", FORM.d]], why:{ m:K[0] === "m" ? "Yes: up divided by across, rise ÷ run." : "This divides the rise by the run: how steep.", M:K[0] === "M" ? `Yes: add and halve, the mean of the ${LV("x")}’s and the mean of the ${LV("y")}’s.` : "This adds and halves: the middle.", d:K[0] === "d" ? "Yes: square the two sides, add, then take the square root." : "This squares and adds: Pythagoras’ theorem, for how far." } } });
    if(has("m") || has("d")){
      const s1 = r6(A[0] + B[0]), D = Math.abs(run), op = [["d", `${X2} ${MINUS} ${X1}`], ["s", `${X1} + ${X2}`], ["x", X2]];
      add("sides", "The sides of the triangle", "How far from one number to the other? End take away start.", { dur:2000, ask:{ q:`How do we get the run from ${X1} and ${X2}?`, ok:"d", opts:op, why:{ d:`Yes: ${a2} ${MINUS} ${n1} = ${vs(run)}${run < 0 ? ". The minus sign says B is to the left of A" : A[0] < 0 && B[0] > 0 ? `. Taking away ${vs(A[0])} adds the ${vs(-A[0])} on the other side of zero` : ""}.`, s:`${a1} + ${neg(B[0])} = ${vs(s1)}. Count along the axis from ${vs(A[0])} to ${vs(B[0])}: it is ${vs(D)}.`, x:`${X2} is how far B is from zero, not from A.` } }, w:[{ h:`run = ${C2(X2)} ${MINUS} ${C1(X1)} = ${a2} ${MINUS} ${n1} = ${vs(run)}`, gate:"sides" }, { h:`rise = ${C2(Y2)} ${MINUS} ${C1(Y1)} = ${b2} ${MINUS} ${nb1} = ${vs(rise)}`, gate:"sides" }] });
    }
    const red = m.d === Math.abs(run) && run > 0 ? "" : ` = ${ratH(m)}`;
    if(has("m")) add("grad", "Gradient: rise ÷ run", run === 0 ? "The run is 0, and we can’t divide by 0." : "Put the two sides into rise ÷ run.", { dur:1200, say:`${LV("m")} = ${FORM.m}`, w:[{ h:`${LV("m")} = ${FR("rise", "run")} = ${FORM.m}`, until:K.length > 1 ? "mid" : null }, run === 0 ? SENT("The gradient is undefined.", { ans:true }) : { h:`${LV("m")} = ${FR(`${b2} ${MINUS} ${nb1}`, `${a2} ${MINUS} ${n1}`)} = ${FR(vs(rise), vs(run))}${red}`, ans:true }] });
    if(has("M")) add("mid", "Midpoint: the two means", "The sides were how far between, so we took away. The midpoint is a place in the middle.", { dur:2200, ask:{ q:`Halfway between ${X1} and ${X2}: what do we do?`, ok:"a", opts:[["a", "add them, then halve"], ["t", "take away, then halve"]], why:{ a:`Yes, the mean: <span class="nw">(${a1} + ${neg(B[0])}) ÷ 2</span> = ${vs(R.M[0])}.`, t:`<span class="nw">(${a2} ${MINUS} ${n1}) ÷ 2</span> = ${vs(run / 2)} is half the run: how far to go from A, not where you end up.` } }, w:[{ h:`M = ${FORM.M}`, gate:"mid", until:K.length > 1 ? "dist" : null }, { h:`M = <span class="nw">(${FR(`${a1} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${b1} + ${C2(neg(B[1]))}`, 2)})</span> = ${PT(R.M)}`, gate:"mid", ans:true }] });
    if(has("d")) add("dist", "Distance: Pythagoras", "The two sides, squared and added. The distance is the square root.", { dur:1400, say:`${LV("d")} = ${FORM.d}`, w:[{ h:`${LV("d")} = ${FORM.d}` }, { h:`${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = ${wh ? `${RAD(vs(R.d2))} = ${vs(d)}` : dH(R.d2)}`, ans:true }] });
    if(set.what) add("swap", "Which point is number 1?", "Now call B the first point and A the second.", { dur:1800, ask:{ q:`What changes in the answer${K.length > 1 ? "s" : ""}?`, ok:"n", opts:K[0] === "M" && K.length === 1 ? [["n", "Nothing"], ["s", "Both numbers change sign"], ["w", "The two numbers swap"]] : [["n", "Nothing"], ["s", K.includes("m") ? "The gradient changes sign" : "The distance is negative"], ["w", K.length > 1 ? "Everything changes" : "It’s a different number"]], why:(() => {
        const y = has("m") && run !== 0 ? `${FR(vs(-rise), vs(-run))} is still ${ratT(m)}: both sides changed sign.` : has("d") ? "Both differences change sign, but their squares don’t." : "Adding in the other order gives the same total."; return { n:"Yes. " + y, s:y, w:y }; })() } });
    add("live", "Explore", "Drag A and B, on any side of each other. The formulas always follow the triangle.", { side:liveForm, sideKey:"live" });
  }

  /* =====================================================================
     TWO POINTS ON THE PLANE (every tab)
     ===================================================================== */
  const CA = COL.start, CB = COL.tealD, CM = COL.ans, SUB = ["", "₁", "₂"];
  const LIVE = ["live", "any"];
  function liveOn(){ return !!(S.q && atRest() && LIVE.includes(curId()) && ST[S.step].side); }
  const inPlane = q => twoP(q) || q.kind === "back" || q.kind === "city" || q.kind === "which" || q.kind === "flat" || q.kind === "sort";
  const roamW = P => { const q1 = S.set.quad === "first" && P.every(p => p[0] >= 0 && p[1] >= 0); return q1 ? { x0:-1.5, x1:12.5, y0:-1.5, y1:9.5 } : { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }; };
  const cornerOf = I => [I.N[0], I.L[1]];
  /* the squares on the three sides, all outside the triangle */
  function squaresOf(I){
    const { L, N, run, h } = I, C = cornerOf(I), s = I.rise >= 0 ? 1 : -1, n = [-h, s * run];
    return { run:[L, C, [C[0], C[1] - s * run], [L[0], L[1] - s * run]], rise:[C, N, [N[0] + h, N[1]], [C[0] + h, C[1]]], hyp:[L, N, [N[0] + n[0], N[1] + n[1]], [L[0] + n[0], L[1] + n[1]]] };
  }
  const flatEnd = I => [I.L[0] + I.d, I.L[1]], turnEnd = I => [I.L[0] + I.h, I.L[1] + (I.rise >= 0 ? 1 : -1) * I.run], moreEnd = I => [I.N[0] + 2, I.N[1] + (I.rise >= 0 ? 2 : -2)], moved = (q, R, k) => { const st = ST.find(s => s.mv); return st ? [R.B[0] + st.mv, R.B[1]] : R.B; };
  function winInt(k){
    const q = S.q, R = S.R, id = idAt(k), z = q.at ? { zero:false, pad:1.15 } : { side:[txW(q.tab === 4 && id !== "plot" ? "A(~x~₁, ~y~₁)" : PN("A", R.A), G.u * 1.02) + G.u * .75, boxAt(k).w] }, base = [R.A, R.B];
    if(id === "live") return q.at ? winOf(base.concat([[R.A[0] + 9, R.L[1] + 6]]), z) : zoomNow();
    if(q.tab === 1) return winOf(IDX.what != null ? base.concat([moreEnd(R)]) : base, z);
    if(q.tab === 2) return winOf(IDX.what != null ? base.concat([moved(q, R)]) : base, z);
    if(id === "sq" || id === "dist" && IDX.sq != null){ const Q = squaresOf(R); return winOf([].concat(Q.run, Q.rise, Q.hyp), { zero:false, pad:.8 }); }
    if(id === "swing") return winOf(base.concat([flatEnd(R), [R.L[0] - 1.6, R.L[1]]]), z); if(id === "what") return winOf(base.concat([turnEnd(R)]), z);
    return winOf(q.tab === 4 ? base.concat([[R.B[0] + (R.B[0] >= R.A[0] ? 1.2 : -1.2), R.M[1]]]) : base, z);
  }
  /* the plane of an Explore step: room to drag in. A circle that needs more room gets it: the plane glides out to hold it, and back */
  const roomFor = P => { const b = winOf(P, {}); return Math.max(b.x1 - b.x0, b.y1 - b.y0) > 24 ? { x0:b.x0 * 1.12 - .5, x1:b.x1 * 1.12 + .5, y0:b.y0 * 1.12 - .5, y1:b.y1 * 1.12 + .5 } : uni(b, roamW(P)); };
  function zoomNow(){ const L = S.live, R = S.R; return L && L.w1 ? mixW(L.w0, L.w1, L.zf) : roomFor([R.A, R.B]); }
  function zoomTo(){
    const L = needLive(), I = liveI(), c = S.q.tab === 2 ? I.M : I.A, r = (S.q.tab === 2 ? I.d / 2 : I.d) + .5, D = uni(roomFor([S.R.A, S.R.B]), winOf([I.A, I.B], { zero:false, pad:1 })), T = L.circ ? uni(D, { x0:c[0] - r, x1:c[0] + r, y0:c[1] - r, y1:c[1] + r }) : D, N = zoomNow();
    if(Math.abs(T.x0 - N.x0) + Math.abs(T.x1 - N.x1) + Math.abs(T.y0 - N.y0) + Math.abs(T.y1 - N.y1) < .05) return; L.w0 = N; L.w1 = T; L.zf = 0; goLive({ zf:1 }, 700);
  }
  const winFor = k => { const q = S.q; return q.kind === "two" ? winTwo(k) : q.kind === "flat" ? winFlat(k) : q.kind === "sort" ? winSort(k) : q.kind === "which" ? winWhich(k) : q.kind === "ramp" ? winRamp(k) : q.kind === "roof" ? winRoof(k) : winInt(k); };
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1), e = ST[k].lin ? ease(seg(G.e, 0, .12)) : G.e; if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, e); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  /* the plane at rest on this step, for a hand on the board */
  function planeAt(k){ const e = G.e; G.e = 1; const F = planeNow(k); G.e = e; return F; }

  /* which side of each end its name goes: away from the interval, and from the triangle under it */
  function offs(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), f = (p, q) => { const v = unit2(p, q), w = dist(p, c) < 2 ? v : unit2(p, c); return [-(v[0] + w[0]), -(v[1] + w[1])]; }, l = f(a, b), n = f(b, a); return I.ln === "A" ? { A:l, B:n } : { A:n, B:l }; }
  function endsS(sp, F, I, o){
    o = o || {}; const z = offs(F, I), lab = o.lab || PN;
    ptS(sp, "A", F, I.A, { h:lab("A", I.A), c:CA, off:o.oA || z.A, o:o.a, lo:o.la, gap:o.gap }); ptS(sp, "B", F, I.B, { h:lab("B", I.B), c:CB, off:o.oB || z.B, o:o.b, lo:o.lb, gap:o.gap });
  }
  /* plot the points one after the other: along the x-axis first, then up or down; then join them */
  function plotS(sp, F, P, e, o){
    const { ax, ay } = axAt(F), n = P.length, w = .74 / n;
    P.forEach((p, i) => {
      const t = .03 + i * w, a = seg(e, t, t + w * .42), b = seg(e, t + w * .42, t + w * .8), Q = F.P(p.p), X = lerp(ax, Q[0], a), Y = lerp(ay, Q[1], b), fade = e >= 1 ? .45 : 1;
      if(a > 0){ sp.push(plS(p.k + "g", b > 0 ? [[ax, ay], [X, ay], [X, Y]] : [[ax, ay], [X, ay]], p.c, { sw:Math.max(2.4, G.u * .15), dash:"4 5", o:fade, z:1, soft:true, fi:[0, .01] })); if(b < 1) sp.push(Object.assign(dotS(p.k + "w", [X, Y], p.c, G.u * .26, { z:4 }), { fi:[0, .01] })); }
      if(b >= 1) ptS(sp, p.k, F, p.p, { h:p.h, c:p.c, off:p.off, o:1, lo:seg(e, t + w * .8, t + w * .98) });
    });
    const j = seg(e, .8, .98); if(j > 0 && o.join) sp.push(Object.assign(plS("AB", [F.P(o.join[0]), F.P(lerp2(o.join[0], o.join[1], j))], COL.line, { sw:Math.max(3.6, G.u * .24), z:2 }), { fi:[0, .01] }));
  }
  /* 1 across at a time, all along the interval */
  function cutS(sp, F, I, t, op){ const n = Math.floor(I.run + 1e-9), m = I.m.v, L = I.L; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 3), (i + 3) / (n + 3)); if(o > 0) sp.push(Object.assign(plS("cut" + i, [F.P([L[0] + i, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * i]), F.P([L[0] + i + 1, L[1] + m * (i + 1)])], COL.step, { sw:Math.max(2, G.u * .13), o:o * op, z:2, soft:true }), { fi:[0, .01] })); } }
  /* where a dotted line from P to an axis stops: before the number there, when it comes from the number's side */
  function shortOf(F, P, i, v){ const { ax, ay, fs } = axAt(F), u = G.u; return i ? [P[0] < ax ? Math.max(P[0], ax - txW(vs(v), fs) - u * .7) : ax, P[1]] : [P[0], P[1] > ay ? Math.min(P[1], ay + fs * 1.45) : ay]; }
  /* the two ends seen on one axis: walk in from both at the same speed, and meet at the mean; then across to M */
  function meetS(sp, F, I, i, t, o){
    o = o || {}; const { ax, ay } = axAt(F), u = G.u, V = v => i ? [ax, F.Y(v)] : [F.X(v), ay], E = (P, v) => o.let ? shortOf(F, P, i, v) : V(v), a = I.A[i], b = I.B[i], m = I.M[i], K = i ? "y" : "x", PA = F.P(I.A), PB = F.P(I.B), d = seg(t, 0, .22), w = ease(seg(t, .25, .72)), z = seg(t, .74, .96), fx = { fi:[0, .01] }, dots = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, ...fx }, half = vs(Math.abs(r6(m - a))), aw = (v, w) => (w < v ? 1 : -1) * (i ? -1 : 1);
    if(a !== b){
      sp.push(plS(K + "da", [PA, lerp2(PA, E(PA, a), d)], CA, dots), plS(K + "db", [PB, lerp2(PB, E(PB, b), d)], CB, dots));
      if(w > 0){ const A = V(a), B = V(b), Ma = lerp2(A, V(m), w), Mb = lerp2(B, V(m), w), sw = Math.max(4, u * .28); sp.push(plS(K + "sa", [A, Ma], COL.step, { sw, z:2, ...fx, soft:true }), plS(K + "sb", [B, Mb], "#fb923c", { sw, z:2, ...fx, soft:true })); if(w < 1) sp.push(dotS(K + "wa", Ma, CA, u * .3, { z:4, ...fx }), dotS(K + "wb", Mb, CB, u * .3, { z:4, ...fx }));
        if(!o.plain && w >= 1){ const f = u * .86, tx = (key, p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, wd = txW(half, f) / 2 + u * .5; sp.push(txS(key, i ? x + wd : x, i ? y + f * .34 : y - u * .5, half, { fs:f, c:COL.step, pri:4, alts:[{ x:i ? x + wd : x + (q[0] - p[0]) * .24, y:i ? y + (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x - (q[0] - p[0]) * .24, y:i ? y - (q[1] - p[1]) * .24 + f * .34 : y - u * .5, pen:2 }, { x:i ? x + wd : x, y:i ? y - f : y - u * 1.5, pen:3 }, { x:i ? x - wd - u * 1.2 : x, y:i ? y + f * .34 : y + u * 2.5, pen:5 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * .34 : y - u * 2.4, pen:8 }, { x:i ? x + wd + u * 1.9 : x, y:i ? y + f * 1.1 : y + u * 3.5, pen:11 }], z:3, o:z, ...fx })); }; tx(K + "ha", A, V(m)); tx(K + "hb", B, V(m)); } }
      if(d >= 1){ const s = { s:{ ...fx } }; chipS(sp, K + "ca", F, i, a, o.let ? `~${K}~${SUB[1]}` : vs(a), CA, { opp:o.let, away:aw(a, b), ...s }); chipS(sp, K + "cb", F, i, b, o.let ? `~${K}~${SUB[2]}` : vs(b), CB, { opp:o.let, away:aw(b, a), ...s }); }
    }
    if(z > 0 || a === b){ const Mx = V(m), PM = F.P(I.M); if(a !== b){ sp.push(dotS(K + "m", Mx, CM, u * .3, { z:4, o:z, ...fx }), plS(K + "dm", [Mx, lerp2(Mx, PM, z)], CM, dots)); } chipS(sp, K + "cm", F, i, m, vs(m), CM, { s:{ o:a === b ? 1 : z, ...fx } }); }
  }

  /* ---------------- streets from above ---------------- */
  function streetsS(sp, F){
    let h = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="#fff"/>`; const s = F.s, g = s * .13;
    for(let i = Math.floor(F.x0); i < F.x1; i++) for(let j = Math.floor(F.y0); j < F.y1; j++){
      const x0 = Math.max(F.x, F.X(i) + g), x1 = Math.min(F.R, F.X(i + 1) - g), y0 = Math.max(F.y, F.Y(j + 1) + g), y1 = Math.min(F.B, F.Y(j) - g); if(x1 - x0 < 2 || y1 - y0 < 2) continue;
      const z = Math.abs((i * 37 + j * 91 + i * j * 13) % 11), c = z === 3 ? "#cdeccf" : z === 7 ? "#d8f0da" : z % 2 ? "#e6ebf2" : "#edf1f6"; h += `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" rx="${f1(s * .08)}" fill="${c}"/>`;
      if((z === 3 || z === 7) && x1 - x0 > s * .6 && y1 - y0 > s * .6) h += [[.3, .32], [.66, .42], [.42, .72]].map(([a, b]) => `<circle cx="${f1(lerp(x0, x1, a))}" cy="${f1(lerp(y0, y1, b))}" r="${f1(s * .085)}" fill="#86c98b"/>`).join("");
    }
    const nx = S.R.rise < 0 ? F.R - G.u * 1.4 : F.x + G.u * 1.4, ny = F.y + G.u * 2.4, z = G.u;
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(G.u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/><g><circle cx="${f1(nx)}" cy="${f1(ny - z * .55)}" r="${f1(z * 1.05)}" fill="#fff" opacity=".9"/><path d="M${f1(nx)} ${f1(ny - z * 1.05)}l${f1(z * .3)} ${f1(z * .95)}l${f1(-z * .3)} ${f1(-z * .24)}l${f1(-z * .3)} ${f1(z * .24)}z" fill="#334155"/><text x="${f1(nx)}" y="${f1(ny - z * 1.12)}" font-size="${f1(z * .62)}" text-anchor="middle" class="ui" fill="#334155">N</text></g>`;
    sp.push(rawS("streets", h, { z:0 }));
  }
  /* a way along the streets, one block at a time, turning as often as it can */
  function zigOf(I){ const C = [[...I.L]], s = I.rise >= 0 ? 1 : -1; let x = 0, y = 0; while(x < I.w || y < I.h){ if(x < I.w && (y >= I.h || (x + 1) / I.w <= (y + 1) / I.h + 1e-9)) x++; else y++; C.push([I.L[0] + x, I.L[1] + s * y]); } return C; }
  const partLine = (P, t) => { const D = P.slice(1).map((p, i) => dist(P[i], p)), T = D.reduce((a, b) => a + b, 0) * t; let s = 0; const out = [P[0]]; for(let i = 0; i < D.length; i++){ if(s + D[i] >= T){ out.push(lerp2(P[i], P[i + 1], D[i] ? (T - s) / D[i] : 0)); return out; } out.push(P[i + 1]); s += D[i]; } return out; };

  /* ---------------- the scene ---------------- */
  function sceneInt(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), city = !!q.at, live = id === "live", v = S.votes[id], form = q.tab === 4, I = live ? liveI() : R, t1 = q.tab === 1, t2 = q.tab === 2, t3 = q.tab === 3, lw = Math.max(3.6, u * .24), w = vs(I.w), h = vs(I.h), Pl = p => F.P(p);
    if(city) streetsS(sp, F); else planeS(sp, F);
    const nice = n => cap(q.at[n].replace(/^the /, "")), z = offs(F, I);
    if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(R.B)], COL.line, { sw:lw, z:2, dash:city ? "10 7" : null })); endsS(sp, F, R, city ? { lab:n => nice(n === "A" ? 0 : 1) } : {}); } return sp; }
    if(id === "plot"){
      if(city){ const a = seg(e, .1, .2), b = seg(e, .4, .5); endsS(sp, F, I, { lab:n => nice(n === "A" ? 0 : 1), a, la:seg(e, .15, .3), b, lb:seg(e, .45, .6) }); return sp; }
      plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"B", p:R.B, c:CB, h:PN("B", R.B), off:z.B }], e, { join:[R.A, R.B] }); return sp;
    }
    /* the names of the two ends: their numbers, or (x₁, y₁) and (x₂, y₂) */
    const flip = form && IDX.swap != null && k >= IDX.swap && !live, letters = form && !live && atS(k, "name"), nm = (n, p) => city ? nice(n === "A" ? 0 : 1) : letters ? (x => `${n}(~x~${SUB[x]}, ~y~${SUB[x]})`)((n === "A") !== flip ? 1 : 2) : PN(n, p);
    const T = o => triS(sp, "T", F, form ? I.A : I.L, form ? I.B : I.N, Object.assign({ ax:t1 || t2 ? `run ${vs(I.run)}` : w, ay:t1 || t2 ? `rise ${vs(I.rise)}` : h }, form ? (live ? { ax:vs(r6(I.B[0] - I.A[0])), ay:vs(r6(I.B[1] - I.A[1])) } : flip ? { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" } : { ax:"[t]~x~₂[/] − [b]~x~₁", ay:"[t]~y~₂[/] − [b]~y~₁" }) : {}, o || {}));
    const quiet = { ax:null, ay:null, o:.42, mark:false };
    let ab = COL.line, dash = null;

    if(t1){
      /* read it from left to right: an arrow beside the interval */
      if(id === "dir"){ const a = Pl(I.L), b = Pl(I.N), d = unit2(a, b), g = midOff(F, I), t = ease(seg(e, .15, .95)), s0 = [a[0] + g[0] * u * 1.1 + d[0] * u, a[1] + g[1] * u * 1.1 + d[1] * u], s1 = [b[0] + g[0] * u * 1.1 - d[0] * u * .6, b[1] + g[1] * u * 1.1 - d[1] * u * .6]; if(t > 0) sp.push(Object.assign(linS("read", s0, lerp2(s0, s1, t), COL.teal, { sw:Math.max(3, u * .2), z:3 }), { fi:[0, .01] })); }
      if(id === "pred" || id === "name" && IDX.pred != null){ const m = I.rise < 0 ? -1 : 1, E = rayEnd(F, I.L, m, 1); sp.push(plS("yard", [Pl(I.L), Pl(E)], COL.muted, { dash:"9 7", sw:Math.max(2.4, u * .16), z:1, soft:true, o:id === "pred" ? 1 : .7 })); }
      if(id === "tri") T({ t:e }); if(id === "name") T(); if(id === "one"){ T(quiet); cutS(sp, F, I, e, 1); triS(sp, "one", F, I.L, [I.L[0] + 1, I.L[1] + I.m.v], { ax:"1", ay:ratT(absR(I.m)), mark:false, o:seg(e, .6, .9), pri:8, sw:Math.max(3, u * .2) }); }
      if(id === "any"){
        const L = needLive(), [x1, x2] = L.tri, y = x => r6(I.L[1] + I.m.v * (x - I.L[0])), a = [Math.min(x1, x2), y(Math.min(x1, x2))], b = [Math.max(x1, x2), y(Math.max(x1, x2))], E0 = rayEnd(F, I.L, I.m.v, -1), E1 = rayEnd(F, I.L, I.m.v, 1);
        sp.push(plS("ext", [Pl(E0), Pl(E1)], COL.soft, { sw:lw * .6, dash:"8 7", z:1, soft:true })); T(Object.assign({}, quiet, { o:.3 })); triS(sp, "P", F, a, b, { ax:decS(r6(b[0] - a[0])), ay:decS(r6(b[1] - a[1])), c:COL.times, pri:8 }); sp.push(hdlS("h1", Pl([x1, y(x1)]), COL.times, clamp(u * .55, 9, 15)), hdlS("h2", Pl([x2, y(x2)]), COL.times, clamp(u * .55, 9, 15)));
      }
      if(id === "what"){ const N2 = moreEnd(I), a = ratT({ n:0, d:1, v:0 }), t = seg(e, .1, .75), y2 = I.N[1] + I.m.v * 2; T(Object.assign({}, quiet, { o:.5 })); sp.push(plS("ext", [Pl(I.N), Pl([N2[0], y2])], COL.soft, { sw:lw * .7, dash:"8 6", z:2, soft:true })); triS(sp, "M2", F, I.N, N2, { ax:"2", ay:"2", c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] }), Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .75, 1)))], COL.times, { sw:lw * .8, z:2, soft:true }), { fi:[.6, .7] })); if(v != null && Math.abs(y2 - N2[1]) > .05) sp.push(dotS("on", Pl([N2[0], y2]), COL.soft, u * .24, { z:3 })); } }
      if(live){ const L = S.live || needLive(); if(!I.up) T(); else T({ ax:null }); if(L.ref){ const r = REFS[L.ref], E = rayEnd(F, I.L, r.m, 1), p = Pl(E), a = Pl(I.L); sp.push(plS("ref", [a, p], COL.times, { sw:lw * .85, dash:"10 7", z:2, soft:true })); const tx = r.s, W = txW(tx, u * .9, "ui"), mid = lerp2(a, p, .62); sp.push(txS("reft", mid[0], mid[1] - u * .8, tx, { fs:u * .9, cls:"ui", c:COL.times, pri:9, bg:"#f5f3ff", alts:[{ x:mid[0] + W / 2 + u, y:mid[1] + u * .3 }, { x:mid[0] - W / 2 - u, y:mid[1] + u * .3 }, { x:mid[0], y:mid[1] + u * 1.6 }] })); } }
    }
    if(t2){
      const g = S.votes.spot; if(id === "tri") T({ t:e });
      if(id === "len"){ const i = I.lev ? 0 : 1, { ax, ay } = axAt(F), V = x => i ? [ax, F.Y(x)] : [F.X(x), ay], a = I.L[i], b = I.N[i], s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true }; sp.push(plS("xda", [Pl(I.L), V(a)], I.ln === "A" ? CA : CB, s), plS("xdb", [Pl(I.N), V(b)], I.ln === "A" ? CB : CA, s)); const segs = a * b < 0 ? [[a, 0], [0, b]] : [[a, b]]; segs.forEach(([p, r], n) => { const A = V(p), B = V(r), tx = vs(Math.abs(r - p)), f = u * .95; sp.push(linS("ls" + n, A, B, n ? "#ea580c" : COL.step, { h0:true, sw:Math.max(3, u * .2), z:3 })); if(v != null) sp.push(txS("lt" + n, i ? A[0] + u * .9 : (A[0] + B[0]) / 2, i ? (A[1] + B[1]) / 2 + f * .34 : A[1] - u * .6, tx, { fs:f, c:COL.step, pri:9, bg:"#fff7ed", alts:[{ x:i ? A[0] + u * .9 : (A[0] + B[0]) / 2, y:i ? (A[1] + B[1]) / 2 - f : A[1] - u * 1.8 }] })); }); }
      if(id === "half"){
        const M = I.M, a = seg(e, 0, .46), b = seg(e, .5, .96), one = { ax:I.run ? vs(r6(I.run / 2)) : null, ay:I.rise ? vs(r6(I.h / 2)) : null, pri:6 };
        if(!I.lev && !I.up){ T(quiet); triS(sp, "H1", F, I.L, M, Object.assign({ t:a }, one)); if(b > 0) triS(sp, "H2", F, M, I.N, Object.assign({ t:b, fillc:"#ffedd5" }, one)); }
        else { const i = I.lev ? 0 : 1, f = u, tx = vs(r6((I.run + I.rise) / 2)); [[I.L, "H1"], [I.N, "H2"]].forEach(([p, key], n) => { const A = Pl(p), B = Pl(M), Z = lerp2(A, B, a), y0 = (A[1] + B[1]) / 2, x0 = (A[0] + B[0]) / 2; sp.push(Object.assign(linS(key, A, Z, n ? "#ea580c" : COL.step, { sw:lw * 1.25, z:3 }), { fi:[0, .01] }), Object.assign(txS(key + "t", i ? x0 + u : x0, i ? y0 + f * .34 : y0 - u * .7, tx, { fs:f, c:COL.step, pri:6, o:seg(e, .4, .6), alts:[{ x:i ? x0 - u : x0, y:i ? y0 + f * .34 : y0 + u * 1.5 }, { x:i ? x0 + u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 - u * .7, pen:2 }, { x:i ? x0 - u : lerp(A[0], B[0], .28), y:i ? lerp(A[1], B[1], .28) + f * .34 : y0 + u * 1.5, pen:3 }] }), { fi:[0, .01] })); }); }
        if(a >= 1) ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4, o:1, lo:seg(e, .5, .7) });
      }
      if(id === "shx" || id === "shy"){ if(id === "shy" && IDX.shx != null && !I.up){ const { ax, ay } = axAt(F); chipS(sp, "xcm", F, 0, I.M[0], vs(I.M[0]), CM); sp.push(plS("xdm", [[F.X(I.M[0]), ay], Pl(I.M)], CM, { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true })); } meetS(sp, F, I, id === "shx" ? 0 : 1, e); }
      if(["shx", "shy", "what"].includes(id)) ptS(sp, "M", F, I.M, id === "what" && v != null ? { h:PT(I.M), c:COL.soft, off:[-Math.sign(ST[k].mv), midOff(F, I)[1] || -1], r:u * .3 } : { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 });
      if(id === "what"){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [I.B[0] + mv * t, I.B[1]], M2 = [I.M[0] + mv / 2 * t, I.M[1]], A0 = Pl(I.B), A1 = Pl(B2); sp.push(plS("old", [Pl(I.A), Pl(I.B)], COL.faint, { sw:lw * .8, z:1, soft:true }), linS("mvB", A0, A1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvt", (A0[0] + A1[0]) / 2, A0[1] - u * .6, "4", { c:COL.times, pri:6, alts:[{ x:(A0[0] + A1[0]) / 2, y:A0[1] + u * 1.4 }] })); if(v != null){ const m0 = Pl(I.M), m1 = Pl(M2); sp.push(linS("mvM", m0, m1, COL.times, { sw:Math.max(3, u * .2), z:3 }), txS("mvu", (m0[0] + m1[0]) / 2, m0[1] - u * .6, "2", { c:COL.times, pri:6, alts:[{ x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 1.4 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] - u * 1.7, pen:3 }, { x:(m0[0] + m1[0]) / 2, y:m0[1] + u * 2.4, pen:4 }] }), Object.assign({}, dotS("M2", m1, CM, u * .4, { z:4 }))); if(t >= 1) ptS(sp, "M2", F, [r6(I.M[0] + mv / 2), I.M[1]], { h:PN("M", [r6(I.M[0] + mv / 2), I.M[1]]), c:CM, off:[Math.sign(mv), .6], r:u * .4 }); } }
      if(live){ const L = needLive(); if(!I.lev && !I.up){ triS(sp, "H1", F, I.L, I.M, { mark:false, o:.75 }); triS(sp, "H2", F, I.M, I.N, { mark:false, o:.75 }); } if(L.circ){ const c = Pl(I.M), C = Pl(cornerOf(I)); ringS(sp, "round", F, I.M, I.d / 2, CM); if(!I.lev && !I.up) sp.push(plS("mc", [c, C], CM, { sw:2.4, dash:"3 5", z:2, soft:true }), dotS("C", C, COL.step, u * .3, { z:4 })); } ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4 }); }
      if(g && ["spot", "half"].includes(id)) guessS(sp, F, g);
    }
    if(t3){
      const unitT = vs(I.d, 1);
      if(id === "pred") dash = city ? "10 7" : null; if(id === "tri" && !city) T({ t:e });
      if(id === "tri" && city){
        const Lp = [I.L, cornerOf(I), I.N].map(p => Pl(p)), Zp = zigOf(I).map(p => Pl(p)), a = seg(e, .04, .46), b = seg(e, .5, .96), sw = Math.max(4.5, u * .32), A = partLine(Lp, a), B = partLine(Zp, b), fx = { fi:[0, .01] }; dash = "10 7";
        sp.push(Object.assign(plS("way1", A, COL.step, { sw, z:2, soft:true }), fx)); if(b > 0) sp.push(Object.assign(plS("way2", B, COL.times, { sw, z:2, soft:true }), fx)); if(a > 0 && a < 1) sp.push(Object.assign(dotS("wk", A[A.length - 1], COL.step, u * .42, { z:4 }), fx)); if(b > 0 && b < 1) sp.push(Object.assign(dotS("wk", B[B.length - 1], COL.times, u * .42, { z:4 }), fx));
      }
      if(id === "sq" || id === "dist" && IDX.sq != null){
        const Q = squaresOf(I), g = (id === "sq" ? e : 1), box = (key, P, t, c, f, tx) => { if(t <= 0) return; const [a, b, c1, d] = P, C = lerp2(b, c1, t), D = lerp2(a, d, t), mid = lerp2(a, c1, .5), s = Math.min(dist(Pl(a), Pl(b)) * .36, u * 1.7); sp.push(Object.assign(pgS(key, [a, b, C, D].map(p => Pl(p)), { fill:f, c, sw:2.4, z:1, o:1 }), { fi:[0, .01] }), Object.assign(txS(key + "t", Pl(mid)[0], Pl(mid)[1] + s * .35, tx, { fs:s, c, o:seg(t, .8, 1), pri:8, z:3 }), { fi:[0, .01] })); };
        box("sr", Q.run, seg(g, 0, .38), COL.step, "rgba(249,115,22,.17)", vs(I.w * I.w)); box("su", Q.rise, seg(g, .22, .6), "#b45309", "rgba(245,158,11,.2)", vs(I.h * I.h)); box("sh", Q.hyp, seg(g, .56, .98), COL.ans, "rgba(34,197,94,.17)", vs(I.d2)); T({ fillc:"#fff" });
      }
      if(id === "dist"){ if(IDX.sq == null) T(); const a = Pl(I.L), b = Pl(I.N), n = midOff(F, I), m = lerp2(a, b, .5), f = u * 1.12, tx = whole(I.d2) ? unitT : unitT, W = txW(tx, f); sp.push(txS("dt", m[0] + n[0] * (W / 2 + u * .7), m[1] + n[1] * u * 1.05 + f * .34, tx, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, alts:[{ x:m[0], y:m[1] + f * .34 }, { x:lerp(a[0], b[0], .35), y:lerp(a[1], b[1], .35) + f * .34 }], z:4 })); ab = CM; }
      if(id === "swing"){
        const th = Math.atan2(I.rise, I.run), t = ease(seg(e, .06, .72)), a = th * (1 - t), P0 = I.L, end = [P0[0] + I.d * Math.cos(a), P0[1] + I.d * Math.sin(a)], A = Pl(P0), sw = Math.max(6, u * .44), n = Math.floor(I.d + 1e-6), done = seg(e, .74, .95), fx = { fi:[0, .01] };
        T(Object.assign({}, quiet)); const arc = []; for(let i = 0; i <= 24; i++){ const x = th * (1 - t * i / 24); arc.push(Pl([P0[0] + I.d * Math.cos(x), P0[1] + I.d * Math.sin(x)])); } sp.push(Object.assign(plS("arc", arc, CM, { sw:2.2, dash:"3 6", z:1, soft:true }), fx), Object.assign(plS("strip", [A, Pl(end)], CM, { sw, z:2, soft:true }), fx)); let h2 = ""; for(let i = 1; i <= n; i++){ const p = Pl([P0[0] + i * Math.cos(a), P0[1] + i * Math.sin(a)]), nx = -Math.sin(-a) * sw * .5, ny = Math.cos(-a) * sw * .5; h2 += `<path d="M${f1(p[0] - nx)} ${f1(p[1] - ny)}L${f1(p[0] + nx)} ${f1(p[1] + ny)}" stroke="#fff" stroke-width="1.8"/>`; if(done > 0 && F.s > u * 1.5) h2 += `<text x="${f1(p[0])}" y="${f1(p[1] + (I.rise >= 0 ? sw * .5 + u * .86 : -sw * .5 - u * .3))}" font-size="${f1(u * .74)}" text-anchor="middle" class="mt halo" fill="${CM}" opacity="${done.toFixed(2)}">${i}</text>`; }
        sp.push(Object.assign(rawS("marks", h2, { z:3 }), fx)); if(done > 0){ const E = Pl(flatEnd(I)), f = u * 1.12; sp.push(Object.assign(txS("dt", E[0], E[1] - u * .9, unitT, { fs:f, c:CM, bg:"#fff", bc:"#86efac", pri:9, o:done, alts:[{ x:E[0] - u, y:E[1] - u * .9 }, { x:E[0], y:E[1] + u * 2.4 }], z:4 }), fx)); }
      }
      if(id === "what"){ const N2 = turnEnd(I), t = seg(e, .05, .7), th0 = Math.atan2(I.rise, I.run), th1 = Math.atan2(N2[1] - I.L[1], N2[0] - I.L[0]); T(Object.assign({}, quiet, { o:.6, ax:w, ay:h })); triS(sp, "M2", F, I.L, N2, { ax:h, ay:w, c:COL.times, t }); if(t >= 1){ sp.push(Object.assign(plS("new", [Pl(I.L), Pl(lerp2(I.L, N2, seg(e, .7, .95)))], COL.times, { sw:lw, z:2 }), { fi:[.6, .7] }), Object.assign(dotS("N2", Pl(N2), COL.times, u * .34, { z:4 }), { fi:[.6, .7] })); if(v != null){ const arc = []; for(let i = 0; i <= 24; i++){ const x = lerp(th0, th1, i / 24); arc.push(Pl([I.L[0] + I.d * Math.cos(x), I.L[1] + I.d * Math.sin(x)])); } sp.push(plS("arc", arc, CM, { sw:2.6, dash:"4 6", z:1, soft:true })); } } }
      if(live){ const L = needLive(); if(!I.lev && !I.up) T(); if(L.circ && !city){ const f = () => { const o = []; for(let x = -Math.ceil(I.d); x <= I.d; x++) for(let y = -Math.ceil(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) o.push([I.A[0] + x, I.A[1] + y]); return o; }; ringS(sp, "round", F, I.A, I.d, CM); f().forEach((p, i) => { const z = Pl(p); if(z[0] > F.x + 4 && z[0] < F.R - 4 && z[1] > F.y + 4 && z[1] < F.B - 4) sp.push(dotS("lp" + i, z, CM, u * .24, { z:3 })); }); } }
    }
    if(form){
      if(letters && ["name", "choose"].includes(id)) nameChips(sp, F, I, flip, id === "name" ? e : 1);
      if(["sides", "grad", "dist", "swap"].includes(id) && (q.kind !== "M")){ T(id === "sides" ? { t:e } : {}); nameChips(sp, F, I, flip, 1, .9); }
      if(id === "swap" && q.kind === "M") nameChips(sp, F, I, flip, 1);
      if(id === "mid"){ const J = { A:I.A, B:I.B, M:I.M }; meetS(sp, F, J, 0, seg(e, 0, .62), { let:true, plain:true }); meetS(sp, F, J, 1, seg(e, .36, 1), { let:true, plain:true }); }
      if(id === "mid" || q.kind === "M" && id === "swap") ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .4, o:id === "mid" ? seg(e, .8, .95) : 1 });
      if(id === "dist") ab = CM; if(live){ T(); const L = needLive(); ptS(sp, "M", F, I.M, { h:PN("M", I.M), c:CM, off:midOff(F, I), r:u * .34 }); }
    }
    sp.push(plS("AB", [Pl(I.A), Pl(id === "what" && t2 ? [I.B[0] + ST[k].mv * seg(e, .1, .8), I.B[1]] : I.B)], ab, { sw:lw, z:2, dash }));
    if(id === "what" && t2){ const mv = ST[k].mv, t = seg(e, .1, .8), B2 = [r6(I.B[0] + mv), I.B[1]]; ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "B", F, [I.B[0] + mv * t, I.B[1]], { h:t >= 1 ? PN("B", B2) : "B", c:CB, off:[Math.sign(mv), z.B[1]] }); }
    else { const more = id === "what" && t1, z2 = I.rise >= 0 ? [-1, -1] : [0, -1]; endsS(sp, F, I, { lab:more ? n => n : nm, gap:live || id === "any" || more ? u * .5 : 0, oA:more && I.rn === "A" ? z2 : null, oB:more && I.rn === "B" ? z2 : null }); }
    if(live) [["hA", I.A, CA], ["hB", I.B, CB]].forEach(([key, p, c]) => { if(!(city && key === "hA")) sp.push(hdlS(key, Pl(p), c, clamp(u * .58, 10, 16))); });
    return sp;
  }
  /* M's name goes on the other side of the interval from the triangle */
  function midOff(F, I){ const a = F.P(I.L), b = F.P(I.N), c = F.P(cornerOf(I)), v = unit2(a, b), n = [-v[1], v[0]], s = (c[0] - a[0]) * n[0] + (c[1] - a[1]) * n[1]; return Math.abs(s) < 1 ? (Math.abs(v[0]) > .5 ? [0, -1] : [1, 0]) : s > 0 ? [-n[0], -n[1]] : n; }
  function guessS(sp, F, g){ const p = F.P(g), r = G.u * .42; sp.push(rawS("guess", `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="#fdf2f8" fill-opacity=".85" stroke="${COL.unk}" stroke-width="2.6"/><path d="M${f1(p[0] - r * 1.7)} ${f1(p[1])}H${f1(p[0] + r * 1.7)}M${f1(p[0])} ${f1(p[1] - r * 1.7)}V${f1(p[1] + r * 1.7)}" stroke="${COL.unk}" stroke-width="2" stroke-linecap="round"/>`, { z:4, keep:{ x0:p[0] - r * 1.3, x1:p[0] + r * 1.3, y0:p[1] - r * 1.3, y1:p[1] + r * 1.3 } })); }
  /* x₁, x₂ on the x-axis and y₁, y₂ on the y-axis, across from their numbers */
  function nameChips(sp, F, I, flip, e, op){
    const { ax, ay } = axAt(F), u = G.u, a = flip ? 2 : 1, b = flip ? 1 : 2, o = op == null ? 1 : op, s = { dash:"4 5", sw:Math.max(2, u * .12), z:1, soft:true, o:o * .8 };
    [["A", I.A, CA, a], ["B", I.B, CB, b]].forEach(([n, p, c, i]) => { const P = F.P(p); sp.push(plS(n + "dx", [P, shortOf(F, P, 0, p[0])], c, s), plS(n + "dy", [P, shortOf(F, P, 1, p[1])], c, s)); const same = n === "B" && I.A[0] === I.B[0], samey = n === "B" && I.A[1] === I.B[1]; if(!same) chipS(sp, n + "cx", F, 0, p[0], `~x~${SUB[i]}`, c, { opp:true, s:{ o } }); if(!samey) chipS(sp, n + "cy", F, 1, p[1], `~y~${SUB[i]}`, c, { opp:true, s:{ o } }); });
  }

  /* ---------------- one end and the middle: find the other end ---------------- */
  function sceneBack(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", I = live ? liveI() : R, M = I.M, Pl = p => F.P(p), lw = Math.max(3.6, u * .24), z = offs(F, I), g = S.votes.spot;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(plS("AB", [Pl(R.A), Pl(M)], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, R.A, { h:PN("A", R.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"A", p:R.A, c:CA, h:PN("A", R.A), off:z.A }, { k:"M", p:M, c:CM, h:PN("M", M), off:midOff(F, I) }], e, { join:[R.A, M] }); return sp; }
    const know = atS(k, "again"), dx = vs(Math.abs(r6(M[0] - I.A[0]))), dy = vs(Math.abs(r6(M[1] - I.A[1]))), lab = { ax:M[0] === I.A[0] ? null : dx, ay:M[1] === I.A[1] ? null : dy };
    if(["half", "again", "live"].includes(id)) triS(sp, "H1", F, I.A, M, Object.assign({ t:id === "half" ? e : 1 }, lab)); if(id === "again" || live) triS(sp, "H2", F, M, I.B, Object.assign({ t:id === "again" ? seg(e, 0, .85) : 1 }, lab));
    if(id === "shx"){ meetS(sp, F, I, 0, seg(e, 0, .8)); meetS(sp, F, I, 1, seg(e, .2, 1)); }
    const j = id === "again" ? seg(e, .7, .95) : know || live ? 1 : 0; sp.push(plS("AB", [Pl(I.A), Pl(M)], COL.line, { sw:lw, z:2 })); if(j > 0) sp.push(Object.assign(plS("MB", [Pl(M), Pl(lerp2(M, I.B, j))], COL.line, { sw:lw, z:2 }), { fi:[0, .01] }));
    ptS(sp, "A", F, I.A, { h:PN("A", I.A), c:CA, off:z.A }); ptS(sp, "M", F, M, { h:PN("M", M), c:CM, off:midOff(F, I), r:u * .4 }); if(j >= 1) ptS(sp, "B", F, I.B, { h:PN("B", I.B), c:CB, off:z.B });
    if(g && ["spot", "half", "again"].includes(id)) guessS(sp, F, g); if(live) sp.push(hdlS("hA", Pl(I.A), CA, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* ---------------- which is closer to O? ---------------- */
  function winWhich(k){ const q = S.q, id = idAt(k), r = Math.sqrt(S.R.p) + .3, b = winOf([q.P, q.Q], { pad:1.3 }); return id === "circ" ? uni(b, { x0:-r, x1:r, y0:-r, y1:r }) : id === "live" ? uni(b, { x0:-8.2, x1:8.2, y0:-7.4, y1:7.4 }) : b; }
  function sceneWhich(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, P = L.P, Q = L.Q, Pl = p => F.P(p), O = [0, 0], lw = Math.max(3.4, u * .22), aw = p => { const n = Math.hypot(p[0], p[1]) || 1; return [p[0] / n, -p[1] / n]; }, CP = COL.start, CQ = COL.times;
    planeS(sp, F); if(id === "card"){ if(G.card){ sp.push(dotS("O", Pl(O), COL.ink, u * .3, { z:4 })); ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) }); } return sp; }
    if(id === "plot"){ plotS(sp, F, [{ k:"P", p:P, c:CP, h:PN("P", P), off:aw(P) }, { k:"Q", p:Q, c:CQ, h:PN("Q", Q), off:aw(Q) }], e, {}); return sp; }
    const T = (key, p, c, o) => { if(p[0] && p[1]) triS(sp, key, F, O, p, Object.assign({ ax:vs(Math.abs(p[0])), ay:vs(Math.abs(p[1])), c, fillc:c + "1c", sw:Math.max(2.2, u * .14) }, o || {})); };
    if(id === "tri" || id === "dist" || live){ const s = id === "tri" ? { t:e } : {}; T("TP", P, CP, s); T("TQ", Q, CQ, s); }
    if(id === "circ" || live){ const r2 = P[0] ** 2 + P[1] ** 2, t = live ? 1 : ease(seg(e, .05, .85)), r = Math.sqrt(r2), th = Math.atan2(P[1], P[0]), arc = []; for(let i = 0; i <= 90; i++){ const a = th + 2 * Math.PI * t * i / 90; arc.push(Pl([r * Math.cos(a), r * Math.sin(a)])); } sp.push(Object.assign(plS("ring", arc, CP, { sw:Math.max(2.6, u * .17), dash:"8 6", z:1, soft:true, o:.9 }), { fi:[0, .01] })); if(t < 1) sp.push(Object.assign(dotS("pen", arc[90], CP, u * .3, { z:4 }), { fi:[0, .01] })); }
    sp.push(plS("OP", [Pl(O), Pl(P)], CP, { sw:lw, z:2 }), plS("OQ", [Pl(O), Pl(Q)], CQ, { sw:lw, z:2 }), dotS("O", Pl(O), COL.ink, u * .3, { z:4 }));
    ptS(sp, "P", F, P, { h:PN("P", P), c:CP, off:aw(P) }); ptS(sp, "Q", F, Q, { h:PN("Q", Q), c:CQ, off:aw(Q) });
    if(live) sp.push(hdlS("hP", Pl(P), CP, clamp(u * .58, 10, 16)), hdlS("hQ", Pl(Q), CQ, clamp(u * .58, 10, 16)));
    return sp;
  }

  /* =====================================================================
     WHICH IS STEEPER? · LEVEL AND UPRIGHT · POSITIVE, NEGATIVE, ZERO, UNDEFINED
     ===================================================================== */
  const groundS = (sp, F, key) => { const y = F.Y(0); if(y < F.B) sp.push(rawS(key || "ground", `<path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}V${f1(F.B - G.u * .5)}q0 ${f1(G.u * .5)} ${f1(-G.u * .5)} ${f1(G.u * .5)}H${f1(F.x + 1 + G.u * .5)}q${f1(-G.u * .5)} 0 ${f1(-G.u * .5)} ${f1(-G.u * .5)}z" fill="#dff0dc"/><path d="M${f1(F.x + 1)} ${f1(y)}H${f1(F.R - 1)}" stroke="#5b8a57" stroke-width="2.4"/>`, { z:0 })); };
  const cA2 = COL.teal, cB2 = COL.times, GAP = 1.7, MAXR = [10, 8];
  function winTwo(k){ const q = S.q, id = idAt(k), [ar, au] = q.a, [br, bu] = q.b, t = Math.max(au, bu) + 1.2; return id === "live" ? { x0:-1, x1:MAXR[0] + 1.2, y0:-1.3, y1:MAXR[1] + .8, ay:.2 } : id === "over" ? { x0:-1, x1:Math.max(ar, br) + 1.3, y0:-1.3, y1:t, ay:.25 } : { x0:-1, x1:ar + GAP + br + 1.2, y0:-1.3, y1:t, ay:.25 }; }
  /* a ramp from the side: o = { cut 0 to 1, run and rise words, name, o } */
  function rampS(sp, key, F, x0, run, rise, c, o){
    const u = G.u, P = F.P([x0, 0]), Q = F.P([x0 + run, 0]), T = F.P([x0 + run, rise]), op = o.o == null ? 1 : o.o, fs = u * .98;
    sp.push(pgS(key + "f", [P, Q, T], { fill:c + "2b", o:op, z:1 }), plS(key + "e", [P, Q, T], c, { sw:Math.max(2, u * .12), o:op * .8, z:1, soft:true }), plS(key + "r", [P, T], c, { sw:Math.max(4.4, u * .3), o:op, z:2 }));
    if(o.cut > 0) for(let i = 1; i <= run - 1e-9; i++){ const a = seg(o.cut, (i - 1) / (run + 2), (i + 1) / (run + 2)); if(a > 0 && i < run) sp.push(Object.assign(lnS(key + "c" + i, F.P([x0 + i, 0]), F.P([x0 + i, rise / run * i]), c, { sw:1.8, o:a * op, z:1, dash:null }), { fi:[0, .01] })); }
    if(o.one) sp.push(Object.assign(pgS(key + "1", [P, F.P([x0 + 1, 0]), F.P([x0 + 1, rise / run])], { fill:"rgba(249,115,22,.42)", c:COL.step, sw:2.2, o:o.one, z:2 }), { fi:[0, .01] }), Object.assign(txS(key + "1t", F.X(x0 + 1) - txW(o.oneT, fs) / 2 - u * .1, F.Y(rise / run) - u * 1.1, o.oneT, { fs, c:COL.step, o:o.one, pri:9, bg:"#fff7ed", alts:[{ x:F.X(x0 + .5), y:F.Y(rise / run) - u * 1.9 }, { x:F.X(x0) - u * .4, y:F.Y(rise / run) - u * .9 }] }), { fi:[0, .01] }));
    if(o.words !== false){ const a = `${vs(run)} m`, b = `${vs(rise)} m`; sp.push(txS(key + "a", (P[0] + Q[0]) / 2, P[1] + u * (o.low ? 2.2 : 1.12), a, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:(P[0] + Q[0]) / 2, y:P[1] + u * 2.2 }] }), txS(key + "b", Q[0] + txW(b, fs) / 2 + u * .4, (Q[1] + T[1]) / 2 + fs * .34, b, { fs, c:o.wc || COL.step, o:op, pri:5, alts:[{ x:Q[0] - txW(b, fs) / 2 - u * .4, y:(Q[1] + T[1]) / 2 + fs * .34, pen:3 }] })); }
    if(o.name) sp.push(txS(key + "n", T[0], T[1] - u * .55, o.name, { fs:u * 1.3, c, cls:"ui", o:op, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }] }));
  }
  function sceneTwo(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), [ar, au] = q.a, [br, bu] = q.b, xB = ar + GAP, Pl = p => F.P(p);
    planeS(sp, F, { axes:false, paper:"#f8fcff" }); groundS(sp, F);
    if(id === "card" || id === "pred" || id === "cut"){
      const c = id === "cut" ? e : 0, o1 = id === "cut" ? seg(e, .72, .95) : 0, t = r => ({ cut:c, one:o1, oneT:`${ratT(r)} m` });
      rampS(sp, "A", F, 0, ar, au, cA2, Object.assign({ name:"A" }, t(R.a))); rampS(sp, "B", F, xB, br, bu, cB2, Object.assign({ name:"B" }, t(R.b))); return sp;
    }
    if(id === "over"){
      const x = lerp(xB, 0, ease(seg(e, .05, .75))), done = seg(e, .78, 1), big = ar >= br ? "a" : "b", m = big === "a" ? R.b.v : R.a.v, r0 = big === "a" ? br : ar, r1 = big === "a" ? ar : br;
      const B = () => rampS(sp, "B", F, x, br, bu, cB2, { words:false, name:"" }), A = () => rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); if(big === "a"){ A(); B(); } else { B(); A(); }
      if(done > 0 && r1 > r0 && R.ok !== "s") sp.push(Object.assign(plS("on", [Pl([r0, m * r0]), Pl([r1, m * r1])], big === "a" ? cB2 : cA2, { sw:Math.max(2.4, u * .16), dash:"7 7", o:done, z:2, soft:true }), { fi:[0, .01] }));
      const TA = Pl([ar, au]), TB = Pl([x + br, bu]), f = u * 1.3; sp.push(txS("An", TA[0], TA[1] - u * .55, "A", { fs:f, cls:"ui", c:cA2, pri:8, alts:[{ x:TA[0] + u, y:TA[1] }, { x:TA[0] - u, y:TA[1] - u * .5 }] }), txS("Bn", TB[0], TB[1] - u * .55, "B", { fs:f, cls:"ui", c:cB2, pri:7, alts:[{ x:TB[0] + u, y:TB[1] }, { x:TB[0] - u, y:TB[1] - u * .5 }, { x:TB[0] + u, y:TB[1] + u * 1.2 }] })); return sp;
    }
    const L = needLive(), [r, h] = L.top, T = Pl([ar, au]), all = twinsOf(q.a), hit = Math.abs(h / r - au / ar) < 1e-9;
    rampS(sp, "A", F, 0, ar, au, cA2, { words:false, name:"" }); rampS(sp, "B", F, 0, r, h, cB2, { name:"", wc:COL.step });
    if(L.found.length + 1 >= 3 || L.all){ const E = rayEnd(F, [0, 0], au / ar, 1); sp.push(plS("on", [Pl([0, 0]), Pl(E)], CM, { sw:Math.max(2.4, u * .15), dash:"7 7", z:2 })); }
    (L.all ? all : L.found).forEach((p, i) => sp.push(dotS("f" + p.join("_"), Pl(p), CM, u * .36, { z:4 })));
    sp.push(dotS("At", T, cA2, u * .32, { z:4 }), txS("An", T[0], T[1] - u * .6, "A", { fs:u * 1.25, cls:"ui", c:cA2, pri:8, alts:[{ x:T[0] + u, y:T[1] }, { x:T[0] - u, y:T[1] - u * .5 }, { x:T[0] - u * 1.2, y:T[1] + u * .3 }] }), hdlS("top", Pl([r, h]), hit ? CM : cB2, clamp(u * .58, 10, 16)));
    return sp;
  }
  /* the other ramps on whole metres that are just as steep */
  const twinsOf = a => { const g = gcd(a[0], a[1]), d = [a[0] / g, a[1] / g], o = []; for(let i = 1; d[0] * i <= MAXR[0] && d[1] * i <= MAXR[1]; i++) if(i !== g) o.push([d[0] * i, d[1] * i]); return o; };

  /* ---------------- level, then upright ---------------- */
  const DIAL = 5;
  function winFlat(k){ const q = S.q, A = q.A; if(idAt(k) === "live") return { x0:A[0] - DIAL - 1.3, x1:A[0] + DIAL + 1.3, y0:A[1] - DIAL - 1, y1:A[1] + DIAL + 1 }; return winOf([A, [A[0] + q.R, A[1] - 1], [A[0], A[1] + q.hi]], { pad:1.4 }); }
  /* where B is, as [run, rise] from A, and the last place it stopped */
  function flatAt(id, e){
    const q = S.q, hop = (L, t) => { const n = L.length - 1, x = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(x)); return n < 1 ? { v:L[0], i:0 } : { v:lerp(L[i], L[i + 1], ease(seg(x - i, 0, .62))), i:x - i > .62 || t >= 1 ? i + 1 : i }; };
    if(id === "level"){ const L = Array.from({ length:q.lo + 1 }, (_, i) => q.lo - i), z = hop(L, seg(e, .04, .96)); return { p:[q.R, z.v], at:[q.R, L[z.i]] }; }
    if(id === "below"){ const v = -ease(seg(e, .1, .8)); return { p:[q.R, v], at:[q.R, v <= -.999 ? -1 : 0] }; }
    if(id === "stand"){ if(e < .22) return { p:[q.R, lerp(-1, q.hi, ease(seg(e, 0, .2)))], at:null }; const z = hop(q.runs, seg(e, .24, .97)); return { p:[z.v, q.hi], at:[q.runs[z.i], q.hi] }; }
    if(id === "upr"){ const v = lerp(q.runs[q.runs.length - 1], 0, ease(seg(e, .1, .8))); return { p:[v, q.hi], at:v < .001 ? [0, q.hi] : [q.runs[q.runs.length - 1], q.hi] }; }
    return { p:[q.R, q.lo], at:[q.R, q.lo] };
  }
  function sceneFlat(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), A = q.A, Pl = p => F.P(p), live = id === "live", v = S.votes[id], lw = Math.max(3.6, u * .24); planeS(sp, F);
    if(id === "card"){ if(G.card) [["l", [A[0] + 1, A[1]], [A[0] + q.R, A[1]], "level", CA], ["u", [A[0], A[1] + 1], [A[0], A[1] + q.hi], "upright", CB]].forEach(([key, a, b, w, c], i) => { const P = Pl(a), Q = Pl(b); sp.push(plS(key, [P, Q], c, { sw:lw, z:2 }), dotS(key + "a", P, c, u * .3, { z:3 }), dotS(key + "b", Q, c, u * .3, { z:3 }), txS(key + "t", i ? P[0] + txW(w, u * 1.05, "ui") / 2 + u * .7 : (P[0] + Q[0]) / 2, i ? (P[1] + Q[1]) / 2 + u * .35 : P[1] - u * .7, w, { fs:u * 1.05, cls:"ui", c, fix:true, z:4 })); }); return sp; }
    let p, at, tx, B;
    if(live){ const L = needLive(), a = L.th * Math.PI / 180; p = [DIAL * Math.cos(a), DIAL * Math.sin(a)].map(r6); at = p; const c = Pl(A); sp.push({ t:"cir", k:"ring", x:c[0], y:c[1], r:DIAL * F.s, c:COL.faint, sw:2, dash:"5 6", o:1, z:1 }); }
    else { const z = flatAt(id, e); p = z.p; at = z.at; }
    B = [A[0] + p[0], A[1] + p[1]]; const I = intFacts(A, B), up = Math.abs(p[0]) < 1e-6, m = up ? NaN : I.m.v, on = Math.abs(p[1]) < 1e-6;
    if(!up && !on || !live) triS(sp, "T", F, I.L, I.N, { ax:up ? null : live ? decS(r6(I.run)) : `run ${p[0] === .5 ? "½" : vs(r6(p[0]), 1)}`, ay:on ? null : live ? decS(r6(I.rise)) : `rise ${vs(r6(p[1]), 0)}`, mark:!up, pri:7 });
    const ask = !live && v == null && (id === "level" && at && at[1] === 0 || id === "upr" && at && at[0] === 0); tx = live ? (up ? "undefined" : Math.abs(m) > 99 ? "" : decS(r6(m))) : !at ? "" : ask ? "?" : at[0] === 0 ? "undefined" : ratT(rat(at[1], at[0]));
    const a = Pl(A), b = Pl(B), mid = lerp2(a, b, .56), n = midOff(F, I), W = txW(tx, u * 1.15);
    if(tx) sp.push(txS("m", mid[0] + n[0] * (W / 2 + u * .8), mid[1] + n[1] * u * 1.1 + u * .4, tx, { fs:u * 1.15, c:ask ? COL.unk : at && at[0] === 0 || up ? COL.unk : CM, bg:"#fff", bc:ask || up ? "#f9a8d4" : "#86efac", pri:9, cnt:true, alts:[{ x:mid[0] + n[0] * (W / 2 + u * 1.7), y:mid[1] + n[1] * u * 2 + u * .4 }, { x:mid[0] - n[0] * (W / 2 + u * .8), y:mid[1] - n[1] * u * 1.1 + u * .4, pen:3 }], z:4 }));
    sp.push(plS("AB", [a, b], COL.line, { sw:lw, z:2 })); ptS(sp, "A", F, A, { n:"A", c:CA, off:[-1, 1] }); ptS(sp, "B", F, B, { n:"B", c:CB, off:up ? [-1, -.6] : [p[0] >= 0 ? 1 : -1, p[1] >= 0 ? -1 : 1] });
    if(live) sp.push(hdlS("hB", b, CB, clamp(u * .58, 10, 16))); return sp;
  }

  /* ---------------- five intervals ---------------- */
  const TCOL = { pos:"#0f766e", neg:"#c2410c", zero:"#1d4ed8", und:"#be185d" };
  const winSort = () => S.set.quad === "first" ? { x0:-1, x1:13, y0:-1, y1:9.3 } : { x0:-8, x1:8, y0:-6, y1:6.2 };
  function sceneSort(k){
    const q = S.q, sp = [], u = G.u, e = G.e, F = planeNow(k), at = ST[k].at, end = idAt(k) === "live"; planeS(sp, F);
    q.list.forEach((x, i) => {
      const a = F.P(x.p), b = F.P(x.q), now = at === i && !end, shown = end || i < (at == null ? -1 : at) || now && S.votes["s" + i] != null, c = shown ? TCOL[x.t] : now ? COL.ink : "#94a3b8", d = unit2(a, b), n = [d[1], -d[0]], m = lerp2(a, b, .5), w = shown ? (x.t === "und" ? "undefined" : TYPE[x.t][0]) : "", sw = Math.max(now ? 5 : 3.8, u * (now ? .34 : .24));
      if(now) sp.push(plS("glow", [a, b], "#fde68a", { sw:sw * 3, z:1, soft:true }));
      if(now && x.t !== "und"){ const t = ease(seg(e, .1, .95)), z = lerp2(a, b, t); sp.push(plS("i" + i, [a, b], c, { sw, z:2 })); if(t < 1) sp.push(Object.assign(dotS("roll", z, COL.step, u * .4, { z:4 }), { fi:[0, .01] })); else { const h = u * .85; sp.push(Object.assign(pgS("tip", [[b[0] + d[0] * h * .55, b[1] + d[1] * h * .55], [b[0] - d[0] * h * .5 + n[0] * h * .5, b[1] - d[1] * h * .5 + n[1] * h * .5], [b[0] - d[0] * h * .5 - n[0] * h * .5, b[1] - d[1] * h * .5 - n[1] * h * .5]], { fill:c, z:3 }), { fi:[0, .01] })); } }
      else sp.push(plS("i" + i, [a, b], c, { sw, z:2 }));
      sp.push(dotS("p" + i, a, c, u * .24, { z:3 })); if(!now || x.t === "und") sp.push(dotS("q" + i, b, c, u * .24, { z:3 }));
      const f = u * 1.15, L = "PQRST"[i], tx = w ? `${L} ${w}` : L, W = txW(tx, f, "ui"), off = s => ({ x:m[0] + n[0] * s * (W / 2 * Math.abs(n[0]) + u * .75) , y:m[1] + n[1] * s * u * 1.05 + f * .34 });
      sp.push(txS("l" + i, off(1).x, off(1).y, tx, { fs:f, cls:"ui", c, pri:now ? 9 : 5, alts:[Object.assign(off(-1), { pen:2 }), { x:b[0] + W / 2 + u * .5, y:b[1] + f * .3, pen:3 }, { x:a[0] - W / 2 - u * .5, y:a[1] + f * .3, pen:3 }, { x:m[0], y:Math.min(a[1], b[1]) - u * .7, pen:4 }, { x:m[0], y:Math.max(a[1], b[1]) + u * 1.3, pen:4 }] }));
    });
    return sp;
  }

  /* =====================================================================
     REAL GRADIENTS: a ramp to a door · a roof · a hill on a map. Always drawn with the same scale up and across
     ===================================================================== */
  const LAND = 1.9;
  function winRamp(k){ const q = S.q, R = S.R, live = idAt(k) === "live"; return { x0:-(live ? 10.7 : Math.max(q.run, atS(k, "fix") || IDX.fix != null ? R.need : 0) + .8), x1:LAND + .35, y0:-Math.max(.95, q.rise + .35), y1:3.5, ay:.3 }; }
  /* somebody in a wheelchair, from the side: s = pixels for a metre, a = the slope in degrees */
  const chairSvg = (p, s, a) => `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${(-a).toFixed(2)}) scale(${(s / 100).toFixed(4)})"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="-8" cy="-31" r="30" stroke="#334155" stroke-width="5"/><circle cx="-8" cy="-31" r="21" stroke="#94a3b8" stroke-width="2"/><circle cx="42" cy="-10" r="9" stroke="#334155" stroke-width="5"/><path d="M-24 -88V-52H30L42 -12" stroke="#334155" stroke-width="6"/><path d="M-22 -92l-12 -4" stroke="#334155" stroke-width="6"/><path d="M-10 -60H26L36 -22h14" stroke="#1d4ed8" stroke-width="15"/><path d="M-10 -62L-8 -98" stroke="#0d9488" stroke-width="22"/><path d="M-6 -96L10 -72L2 -58" stroke="#0f766e" stroke-width="9"/></g><circle cx="-4" cy="-124" r="14" fill="#e0ac7e"/><path d="M-18 -126a14 14 0 0 1 26 -7q-10 3 -14 -2q-4 6 -12 9z" fill="#4b3621"/></g>`;
  function sceneRamp(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : q, run = L.run, rise = L.rise, s = F.s, X = x => F.X(x), Y = y => F.Y(y), Pl = p => F.P(p), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" });
    const bx = Math.max(X(-2.4), F.x + 2), by = Math.max(Y(3.05), F.y + u * .6), rr = F.R - 2, br = (x, y) => `<path d="M${f1(x)} ${f1(y)}h${f1(s * .28)}" stroke="#e3c3a2" stroke-width="1.5"/>`; let h = `<rect x="${f1(bx)}" y="${f1(by)}" width="${f1(rr - bx)}" height="${f1(Y(0) - by)}" fill="#f6e3cf" stroke="#d9b993" stroke-width="1.6"/>`;
    for(let i = 0; i < 26; i++){ const x = bx + ((i * 73) % 97) / 97 * (rr - bx - s * .4) + s * .06, y = by + ((i * 41) % 89) / 89 * (Y(0) - by - s * .2) + s * .1; h += br(x, y); }
    h += `<rect x="${f1(bx - s * .12)}" y="${f1(by - s * .1)}" width="${f1(rr - bx + s * .12)}" height="${f1(s * .14)}" fill="#b98a5e"/>`;
    const wx = X(-1.75), wy = Y(rise + 1.95); if(wx > bx + s * .1) h += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(s * 1.05)}" height="${f1(s * .85)}" fill="#cfe8fb" stroke="#8b6a47" stroke-width="2"/><path d="M${f1(wx + s * .525)} ${f1(wy)}v${f1(s * .85)}M${f1(wx)} ${f1(wy + s * .42)}h${f1(s * 1.05)}" stroke="#8b6a47" stroke-width="1.6"/>`;
    h += `<rect x="${f1(X(.45))}" y="${f1(Y(rise + 2.05))}" width="${f1(s)}" height="${f1(s * 2.05)}" fill="#2f7f79" stroke="#1f5a56" stroke-width="2"/><circle cx="${f1(X(1.28))}" cy="${f1(Y(rise + 1))}" r="${f1(s * .045)}" fill="#fde68a"/><rect x="${f1(X(.62))}" y="${f1(Y(rise + 1.85))}" width="${f1(s * .66)}" height="${f1(s * .6)}" fill="#bfe3f5" opacity=".9"/>`;
    sp.push(rawS("house", h, { z:0 })); groundS(sp, F, "path");
    const foot = [-run, 0], top = [0, rise], a = Math.atan2(rise, run) * 180 / Math.PI, conc = "#cbd5e1";
    sp.push(pgS("slab", [Pl(foot), Pl([0, 0]), Pl([LAND, 0]), Pl([LAND, rise]), Pl(top)], { fill:conc, c:"#64748b", sw:1.8, z:1 }), plS("deck", [Pl(foot), Pl(top)], cA2, { sw:Math.max(4, u * .26), z:2 }));
    /* the handrail, as high as a real one */
    const rail = []; for(let i = 0; i <= Math.max(2, Math.round(run / 1.3)); i++){ const t = i / Math.max(2, Math.round(run / 1.3)), p = Pl([-run * (1 - t), rise * t]); rail.push(`M${f1(p[0])} ${f1(p[1])}V${f1(p[1] - s * .92)}`); }
    sp.push(rawS("rail", `<path d="${rail.join("")}M${f1(X(-run) - s * .2)} ${f1(Y(0) - s * .92)}H${f1(X(-run))}L${f1(X(0))} ${f1(Y(rise) - s * .92)}H${f1(X(.3))}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(1.8, s * .035))}" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`, { z:1 }));
    const w = id === "scene" ? lerp(-.12, .56, ease(e)) : id === "card" ? -.12 : .56, wp = w < 0 ? [-run + w * run, 0] : [-run * (1 - w), rise * w]; if(!live) { const c = Pl(wp); sp.push(rawS("chair", chairSvg(c, s, w < 0 ? 0 : a), { z:2, keep:{ x0:c[0] - s * .42, x1:c[0] + s * .6, y0:c[1] - s * 1.45, y1:c[1] - s * .1 } })); }
    if(id === "card" || id === "scene") return sp;
    const lab = { ax:`${vs(run)} m`, ay:`${vs(rise)} m`, mark:false, pri:7 };
    if(id === "tri" || id === "in") triS(sp, "T", F, foot, top, id === "in" ? Object.assign({}, lab, { ax:null, ay:null }) : lab);
    if(id === "in"){ const n = Math.round(R.n), t = seg(e, .1, .95); let g = ""; for(let i = 0; i < n; i++){ const o = seg(t, i / (n + 2), (i + 2) / (n + 2)); if(o <= 0) continue; const x = X(-(i + 1) * rise), z = rise * s; g += `<rect x="${f1(x)}" y="${f1(Y(0))}" width="${f1(z)}" height="${f1(z)}" fill="${i % 2 ? "#fed7aa" : "#ffedd5"}" stroke="${COL.step}" stroke-width="1.5" opacity="${o.toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(x + z / 2)}" y="${f1(Y(0) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="${COL.step}" opacity="${o.toFixed(2)}">${i + 1}</text>` : ""); } const z = rise * s; g += `<rect x="${f1(X(0))}" y="${f1(Y(rise))}" width="${f1(z)}" height="${f1(z)}" fill="#fdba74" stroke="${COL.step}" stroke-width="1.8" opacity="${seg(t, 0, .1).toFixed(2)}"/>` + (z > u * .95 ? `<text x="${f1(X(0) + z / 2)}" y="${f1(Y(rise) + z / 2 + u * .28)}" font-size="${f1(Math.min(u * .8, z * .5))}" text-anchor="middle" class="mt" fill="#7c2d12">1</text>` : ""); sp.push(Object.assign(rawS("blocks", g, { z:3 }), { fi:[0, .01] })); }
    const legal = (o, tx) => { const f = [-r6(rise * 14), 0]; sp.push(plS("legal", [Pl(f), Pl(top)], CM, { sw:Math.max(3, u * .2), dash:"9 6", z:3, o })); if(tx) sp.push(txS("legt", X(f[0] / 2), Y(0) + u * 1.15, tx, { c:CM, pri:8, bg:"#f0fdf4", bc:"#86efac", o, alts:[{ x:X(f[0] / 2), y:Y(0) + u * 2.3 }, { x:X(f[0]) + u * 2.4, y:Y(0) + u * 1.15 }] })); };
    if(id === "rule"){ if(v != null) legal(1, "1 in 14"); sp.push(txS("nowt", X(-run * .86), Y(rise * .14) - s * .92 - u * .7, `1 in ${vs(R.n)}`, { c:COL.tealD, bg:"#fff", bc:"#99f6e4", pri:8, alts:[{ x:X(-run) - u * 1.4, y:Y(0) - s * .92 - u * .7 }, { x:X(-run) - u * 2.6, y:Y(0) - s * .55 }, { x:X(-run * .2), y:Y(rise * .8) - s * .92 - u * .9 }] })); }
    if(id === "fix"){ if(v != null) legal(1, `1 in 14: ${vs(R.need)} m`); else triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); }
    if(live){
      const x14 = -rise * 14, zone = (a, b, c) => { const p = Math.max(F.x + 2, X(a)), q2 = Math.min(F.R - 2, X(b)); if(q2 > p) sp.push(rawS("z" + c, `<rect x="${f1(p)}" y="${f1(Y(0) + 2)}" width="${f1(q2 - p)}" height="${f1(u * .42)}" fill="${c}"/>`, { z:1 })); }; zone(-99, x14, "#86efac"); zone(x14, 0, "#fca5a5");
      triS(sp, "T", F, foot, top, Object.assign({}, lab, { ax:null })); sp.push(txS("runt", X(-run / 2), Y(0) + u * 1.55, `${vs(run)} m`, { c:COL.step, pri:8, alts:[{ x:X(-run / 2), y:Y(0) + u * 2.6 }] }), txS("m14", clamp(X(x14), F.x + u * 2, F.R), Y(0) + u * 2.9, "1 in 14", { c:CM, fs:u * .86, pri:5, alts:[{ x:clamp(X(x14), F.x + u * 2, F.R), y:Y(0) + u * 3.9 }] }), lnS("m14l", [X(x14), Y(0)], [X(x14), Y(0) + u * 2.1], CM, { sw:2, dash:"4 4", z:2 }), hdlS("foot", Pl(foot), cA2, clamp(u * .6, 11, 17)));
    }
    return sp;
  }

  /* ---------------- a roof ---------------- */
  const WALL = 2.4;
  function winRoof(k){ const q = S.q, live = idAt(k) === "live"; return { x0:-1.7, x1:q.w + 2.1, y0:-.7, y1:WALL + (live ? Math.max(q.h, 5) : q.h) + 1.2, ay:.2 }; }
  function sceneRoof(k){
    const q = S.q, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", L = live ? needLive() : { x:q.w / 2, h:q.h }, s = F.s, Pl = p => F.P(p), W = q.w, T = [L.x, WALL + L.h], A = [0, WALL], B = [W, WALL], lw = Math.max(5, u * .34), v = S.votes[id];
    planeS(sp, F, { axes:false, paper:"#f3f9ff", grid:"#e3ecf6" }); groundS(sp, F);
    const o = .32, ov = p => lerp2(T, p, 1 + o / (dist(T, p) || 1)), g = seg(id === "scene" ? e : 1, .3, .95), top = [T[0], WALL + L.h * g], r = (x, y, w, h, f, c) => `<rect x="${f1(F.X(x))}" y="${f1(F.Y(y + h))}" width="${f1(w * s)}" height="${f1(h * s)}" fill="${f}" stroke="${c}" stroke-width="1.8"/>`, win = x => r(x, .7, 1.1, .9, "#cfe8fb", "#8b6a47") + `<path d="M${f1(F.X(x + .55))} ${f1(F.Y(1.6))}V${f1(F.Y(.7))}M${f1(F.X(x))} ${f1(F.Y(1.15))}h${f1(1.1 * s)}" stroke="#8b6a47" stroke-width="1.5"/>`;
    sp.push(rawS("walls", r(0, 0, W, WALL, "#fdf3e4", "#c8a97e") + win(W * .13) + win(W * .87 - 1.1) + r(W / 2 - .42, 0, .84, 1.75, "#2f7f79", "#1f5a56"), { z:0 }));
    sp.push(pgS("gable", [Pl(A), Pl(B), Pl(top)], { fill:"#fbe4d3", c:"none", z:0 }), plS("ra", [Pl(id === "scene" ? A : ov(A)), Pl(top)], "#b4532a", { sw:lw, z:2 }), plS("rb", [Pl(id === "scene" ? B : ov(B)), Pl(top)], "#b4532a", { sw:lw, z:2 }));
    if(id === "card" || id === "scene") return sp;
    const R1 = o2 => triS(sp, "L", F, A, T, Object.assign({ ax:`${vs(L.x)} m`, ay:`${vs(L.h)} m`, pri:7 }, o2 || {})), R2 = o2 => triS(sp, "R", F, T, B, Object.assign({ ax:`${vs(r6(W - L.x))} m`, ay:`${MINUS}${vs(L.h)} m`, c:COL.times, pri:7 }, o2 || {})), a = absR(rat(L.h, L.x)), b = absR(rat(L.h, W - L.x));
    const tag = (key, p, t, tx, c, dir) => { const m = lerp2(Pl(p), Pl(t), .5), f = u * 1.12, wd = txW(tx, f); sp.push(txS(key, m[0] + dir * (wd / 2 + u * 1.1), m[1] - u * .55, tx, { fs:f, c, bg:"#fff", bc:c + "66", pri:8, alts:[{ x:m[0] + dir * (wd / 2 + u * 1.9), y:m[1] - u * 1.3 }, { x:m[0] + dir * (wd / 2 + u * 2.6), y:m[1] + u * .3 }], z:4 })); };
    if(id === "left") R1({ t:e }); if(id === "right"){ R1({ ax:null, ay:null, o:.5 }); R2({ t:e, ay:v != null ? `${MINUS}${vs(L.h)} m` : `${vs(L.h)} m` }); }
    if(id === "right" || id === "same") tag("lt", A, T, ratT(a), COL.step, -1); if(id === "right" && v != null || id === "same") tag("rt", B, T, MINUS + ratT(b), COL.times, 1);
    if(id === "same"){ const c = Math.cos(Math.PI * ease(seg(e, .05, .9))), z = [T[0] + (W - T[0]) * c, WALL]; sp.push(plS("fold", [Pl(T), Pl(z)], COL.times, { sw:lw * .62, z:3 })); }
    if(live){ if(L.x > 0) R1({ mark:false }); if(L.x < W) R2({ mark:false }); tag("lt", A, T, L.x ? ratT(rat(L.h, L.x)) : "undefined", COL.step, L.x ? -1 : 1); tag("rt", B, T, L.x < W ? ratT(rat(-L.h, W - L.x)) : "undefined", COL.times, L.x < W ? 1 : -1); sp.push(hdlS("ridge", Pl(T), "#b4532a", clamp(u * .6, 11, 17))); }
    return sp;
  }

  /* ---------------- a hill on a map, and the same hill from the side ---------------- */
  /* a smooth curve through points that never overshoots them */
  function mono(P){
    const n = P.length, d = [], m = []; for(let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); m.push(d[0]); for(let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
    return x => { if(x <= P[0][0]) return P[0][1]; if(x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while(x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t), c = t * t * (t - 1); return P[i][1] * (1 - a) + P[i + 1][1] * a + h * (b * m[i] + c * m[i + 1]); };
  }
  let HILL = null;
  function hillOf(q){
    const sig = qSig(q); if(HILL && HILL.sig === sig) return HILL; const xB = q.x0 + q.run, W = xB + 3.3, n = q.n, C = [], l1 = xB + .5, r1 = l1 + .95, d = (W - .35 - r1) / (n + 2);
    for(let i = -1; i <= n + 1; i++){ const l = i < 0 ? Math.max(.35, q.x0 - 1.05) : i > n ? l1 : q.x0 + q.at[i], r = r1 + (n + 1 - i) * d; C.push({ i, h:q.hA + 20 * i, l, r }); }
    const w0 = C[0].r - C[0].l; C.forEach(c => { c.ry = 1.72 * Math.pow((c.r - c.l) / w0, .82); });
    const top = (l1 + r1) / 2, P = [[-.6, q.hA - 34]].concat(C.map(c => [c.l, c.h]), [[top, q.hA + 20 * (n + 1) + 8]], C.slice().reverse().map(c => [c.r, c.h]), [[W + .6, q.hA - 34]]);
    return HILL = { sig, W, xB, C, g:mono(P), H:q.hA + 20 * (n + 1) + 8 };
  }
  const MAPH = 4.15;
  function mapLay(k){
    const q = S.q, H = hillOf(q), b = boxAt(k), u = G.u, sec = H.H / 100 + .25, gap = u * 1.5, U = Math.min(b.w / H.W, G.card ? b.h / MAPH : (b.h - gap - u * 1.7) / (MAPH + sec)), w = U * H.W, x = b.x + (b.w - w) / 2, all = U * (MAPH + sec) + gap + u * 1.7, y0 = b.y + Math.max(0, (b.h - all) / 2), solo = b.y + Math.max(0, (b.h - U * MAPH) / 2), z = atS(k, "side") ? 1 : 0;
    const at = z => { const y = lerp(solo, y0, z); return { M:plotF({ x, y, w, h:U * MAPH }, { x0:0, x1:H.W, y0:-MAPH / 2, y1:MAPH / 2 }), F:plotF({ x, y:y + U * MAPH + gap, w, h:U * sec }, { x0:0, x1:H.W, y0:0, y1:sec }), U }; };
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; if(G.e < 1 && idAt(k) === "side") return at(ease(seg(G.e, 0, .22))); return at(z);
  }
  function sceneMap(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, H = hillOf(q), { M, F, U } = mapLay(k), live = id === "live", L = live ? needLive() : { a:q.x0, b:H.xB }, seen = atS(k, "side"), v = S.votes[id];
    /* the map */
    const ringPt = (c, t) => [(c.l + c.r) / 2 + (c.r - c.l) / 2 * Math.cos(t) + .1 * Math.sin(t) * Math.sin(t) * Math.cos(t + q.seed), c.ry * Math.sin(t) * (1 + .1 * Math.sin(2 * t + q.seed) - .05 * Math.cos(3 * t))];
    const ring = c => { let p = ""; for(let i = 0; i <= 72; i++) p += (i ? "L" : "M") + M.P(ringPt(c, i / 72 * 2 * Math.PI)).map(f1).join(" "); return p + "Z"; };
    let h = `<rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="#f3f7e4"/>`; const grow = id === "map" ? e : 1, FL = ["#e9f1cf", "#e0ebbd", "#d6e3ab", "#ccda99", "#c6d08c", "#c6c484", "#c9ba80", "#cdb081"];
    H.C.forEach((c, i) => { const o = seg(grow, i / (H.C.length + 2), (i + 2) / (H.C.length + 2)); if(o > 0) h += `<path d="${ring(c)}" fill="${FL[i]}" stroke="#a16207" stroke-width="${f1(Math.max(1.4, u * .1))}" opacity="${o.toFixed(2)}"/>`; });
    let gl = ""; for(let x = 0; x <= H.W; x++) gl += `M${f1(M.X(x))} ${f1(M.y)}V${f1(M.B)}`; for(let y = -2; y <= 2; y++) gl += `M${f1(M.x)} ${f1(M.Y(y))}H${f1(M.R)}`; h += `<path d="${gl}" stroke="#64748b" stroke-width="1" opacity=".22" fill="none"/><path d="M${f1(M.x + 3)} ${f1(M.Y(0))}H${f1(M.R - 3)}" stroke="#334155" stroke-width="1.6" stroke-dasharray="6 5" opacity=".6"/><rect x="${f1(M.x)}" y="${f1(M.y)}" width="${f1(M.w)}" height="${f1(M.h)}" rx="${f1(u * .4)}" fill="none" stroke="#a3b18a" stroke-width="2"/>`;
    const bx = M.x + u * .7, bw = U; h += `<g><rect x="${f1(bx - u * .35)}" y="${f1(M.B - u * 2.05)}" width="${f1(bw + u * .7)}" height="${f1(u * 1.75)}" rx="${f1(u * .3)}" fill="#fff" opacity=".88"/><path d="M${f1(bx)} ${f1(M.B - u * .95)}v${f1(u * .3)}h${f1(bw)}v${f1(-u * .3)}" fill="none" stroke="#334155" stroke-width="2"/><text x="${f1(bx + bw / 2)}" y="${f1(M.B - u * 1.08)}" font-size="${f1(u * .74)}" text-anchor="middle" class="ui" fill="#334155">100 m</text></g>`;
    sp.push(rawS("map", h, { z:0, keep:{ x0:bx - u * .3, x1:bx + bw + u * .3, y0:M.B - u * 2, y1:M.B - u * .3 } }));
    /* each contour's height, written on it near the top of the map; B's own height isn't given away */
    if(grow >= 1){ const used = [[M.X(L.a), `A ${q.hA} m`], [M.X(L.b), `B ${R.hB} m`]].map(([x, t]) => { const w = txW(t, u) / 2 + u * .3; return { x0:x - w, x1:x + w, y0:M.Y(0) - u * .4, y1:M.Y(0) + u * 1.75 }; }); H.C.forEach((c, i) => { if(id === "map" && v == null && c.h >= R.hB - 20) return; const w = txW(String(c.h), u * .74) / 2 + u * .22; for(const a of [.58, .64, .52, .7, .46, .76, .4, .82, .34, .88, 1.36, 1.44, 1.52]){ const p = M.P(ringPt(c, Math.PI * a)), b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - u * .5, y1:p[1] + u * .5 }; if(b.y0 < M.y + 2 || b.y1 > M.B - 2 || used.some(z => hitB(z, b))) continue; used.push(b); sp.push(txS("c" + i, p[0], p[1] + u * .26, String(c.h), { fs:u * .74, c:"#854d0e", bg:FL[i], fix:true, pri:2, z:2, own:true })); break; } }); }
    const PM = x => [M.X(x), M.Y(0)], hA = H.g(L.a), hB = H.g(L.b), pa = PM(L.a), pb = PM(L.b);
    if(id === "close" && v != null){ let best = 0; for(let i = 1; i < q.n; i++) if(q.at[i + 1] - q.at[i] < q.at[best + 1] - q.at[best]) best = i; const a = PM(q.x0 + q.at[best]), b = PM(q.x0 + q.at[best + 1]); sp.push(rawS("tight", `<rect x="${f1(a[0] - 3)}" y="${f1(M.Y(.55))}" width="${f1(b[0] - a[0] + 6)}" height="${f1(U * 1.1)}" rx="6" fill="rgba(249,115,22,.28)" stroke="${COL.step}" stroke-width="2.4"/>`, { z:1 })); }
    /* the hill from the side */
    if(seen){
      const t = id === "side" ? e : 1, X1 = lerp(0, H.W, seg(t, .3, .98)), P = []; let s = `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" fill="#f8fbff"/>`, gr = ""; for(let x = 0; x <= H.W; x++) gr += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; for(let y = 0; y <= F.y1; y++) gr += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; s += `<path d="${gr}" stroke="#dbe3ee" stroke-width="1" fill="none"/>`;
      for(let i = 0; i <= 120; i++){ const x = X1 * i / 120; P.push([F.X(x), F.Y(H.g(x) / 100)]); } if(X1 > .02) s += `<path d="M${f1(F.x)} ${f1(F.B)}L${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}V${f1(F.B)}Z" fill="#cfe3b0"/><path d="M${P.map(p => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="#5b8a3a" stroke-width="${f1(Math.max(2.6, u * .17))}"/>`;
      s += `<path d="M${f1(F.x)} ${f1(F.B)}H${f1(F.R)}" stroke="#334155" stroke-width="2"/><text x="${f1(F.x + u * .3)}" y="${f1(F.B + u * .95)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">sea level</text>` + (F.y1 > 1 ? `<text x="${f1(F.x + u * .3)}" y="${f1(F.Y(1) - u * .25)}" font-size="${f1(u * .74)}" class="ui" fill="#64748b">100 m up</text>` : "");
      sp.push(rawS("side", s, { z:0, o:id === "side" ? seg(e, .12, .25) : 1 })); if(id === "side" || id === "tri") H.C.slice(1, q.n + 2).forEach((c, i) => { const o = id === "side" ? seg(e, .3 + .6 * c.l / H.W, .36 + .6 * c.l / H.W) : .5; if(o > 0) sp.push(Object.assign(lnS("dr" + i, PM(c.l), F.P([c.l, c.h / 100]), "#a16207", { sw:1.6, dash:"3 4", z:1, o, soft:true }), { fi:[0, .01] })); });
      const A = F.P([L.a, hA / 100]), B = F.P([L.b, hB / 100]), o = id === "side" ? seg(e, .9, 1) : 1; if(!live && id !== "side" || live){ const I = intFacts([L.a, r6(hA / 100)], [L.b, r6(hB / 100)]), rr = (Math.round(hB) - Math.round(hA)) * (L.b < L.a ? -1 : 1); if(I.run > .02) triS(sp, "T", F, I.L, I.N, { t:id === "tri" ? e : 1, ax:`${vs(Math.round(I.run * 100))} m`, ay:rr ? `${vs(rr)} m` : null, mark:false, pri:8, fs:u * .92 }); sp.push(plS("AB", [A, B], COL.line, { sw:Math.max(3.2, u * .22), z:2 })); }
      sp.push(dotS("A2", A, CA, u * .32, { z:4, o }), dotS("B2", B, CB, u * .32, { z:4, o }), txS("A2t", A[0] - u * .7, A[1] - u * .3, "A", { c:CA, pri:6, o, alts:[{ x:A[0], y:A[1] - u * .6 }, { x:A[0] - u * .8, y:A[1] + u * .8 }] }), txS("B2t", B[0] + u * .2, B[1] - u * .6, "B", { c:CB, pri:6, o, alts:[{ x:B[0] - u * .8, y:B[1] - u * .2 }, { x:B[0] + u * .8, y:B[1] }] }));
      if(live) sp.push(lnS("la", pa, A, CA, { sw:1.8, dash:"4 4", z:1, soft:true }), lnS("lb", pb, B, CB, { sw:1.8, dash:"4 4", z:1, soft:true }), hdlS("sa", pa, CA, clamp(u * .56, 10, 16)), hdlS("sb", pb, CB, clamp(u * .56, 10, 16)));
    }
    const nt = grow < 1 ? seg(grow, .8, 1) : 1; sp.push(dotS("A", pa, CA, u * .36, { z:4, o:nt }), dotS("B", pb, CB, u * .36, { z:4, o:nt }), txS("At", pa[0], pa[1] + u * 1.35, id === "map" || id === "close" ? `A ${q.hA} m` : "A", { c:CA, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pa[0], y:pa[1] - u * .7 }] }), txS("Bt", pb[0], pb[1] + u * 1.35, id === "map" && v != null || id === "close" ? `B ${R.hB} m` : "B", { c:CB, pri:7, bg:"#ffffffd9", o:nt, alts:[{ x:pb[0], y:pb[1] - u * .7 }] }));
    return sp;
  }

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  /* real gradients to compare with: the ramp is AS 1428.1; the street is Guinness World Records' (34.8%); the railway is 52° (tan 52° = 1.28); the ladder is SafeWork NSW's 4 up for 1 out */
  const REFS = {
    ramp:{ m:1 / 14, s:"access ramp, 1 in 14", t:"An access ramp", d:"Up 1 for every 14 across: the steepest allowed for an access ramp longer than 1.9 m (AS 1428.1)." },
    street:{ m:.348, s:"Baldwin Street, 0.35", t:"The steepest street", d:"Baldwin Street in Dunedin, New Zealand. Its gradient is 34.8% at the steepest part, says Guinness World Records." },
    rail:{ m:1.28, s:"Scenic Railway, 1.28", t:"The Scenic Railway", d:"The railway at Katoomba goes down at 52°. That is a gradient of about 1.28: steeper than 1 for every 1." },
    ladder:{ m:4, s:"ladder, 4", t:"A ladder", d:"SafeWork NSW: the foot goes 1 m out for every 4 m of height. A gradient can be more than 1." }
  };
  /* round the dial, stop where run and rise are whole numbers, and halfway between the axes */
  const STOPS = [0, Math.atan2(3, 4), Math.PI / 4, Math.atan2(4, 3), Math.PI / 2].flatMap((a, i) => [0, 1, 2, 3].map(n => a + n * Math.PI / 2)).map(a => r6(a * 180 / Math.PI)).filter((a, i, z) => a < 359.9 && z.indexOf(a) === i).sort((a, b) => a - b);
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = twoP(q) || q.kind === "city" ? { A:R.A.slice(), B:R.B.slice(), tri:[R.L[0], r6(R.L[0] + Math.max(1, Math.round(R.run / 2)))], made:[], ref:null, circ:false, app:false }
      : q.kind === "back" ? { A:q.A.slice(), app:false } : q.kind === "two" ? { top:q.b.slice(), found:[], all:false } : q.kind === "flat" ? { th:STOPS[1] } : q.kind === "ramp" ? { run:q.run, rise:q.rise } : q.kind === "roof" ? { x:q.w / 2, h:q.h }
      : q.kind === "map" ? { a:q.x0, b:r6(q.x0 + q.run) } : q.kind === "which" ? { P:q.P.slice(), Q:q.Q.slice() } : {};
  }
  function liveI(){ const L = needLive(), q = S.q; if(q.kind === "back") return intFacts(L.A, [r6(2 * q.M[0] - L.A[0]), r6(2 * q.M[1] - L.A[1])]); return intFacts(L.A, L.B); }

  /* the same two points, another question; and the same thing in a graphing app */
  const nextQ = t => `<div class="tryL">The same two points</div><div class="ovBtns">${[[1, "How steep?"], [2, "Halfway"], [3, "How far?"]].filter(x => x[0] !== t).map(([n, w]) => chip("tab", n, w + " ▸")).join("")}${chip("app", 1, "On a grapher")}</div>`;
  function appCard(I, t){
    const p = a => `(${a[0]},${a[1]})`, n = v => v < 0 ? `(${v})` : v, row = (c, r) => `<div class="cd"><code>${c}</code><span>${r}</span></div>`, G1 = row(`(${I.B[1]}-${n(I.A[1])})/(${I.B[0]}-${n(I.A[0])})`, I.up ? "undefined" : decE(I.m.v)), M1 = row("midpoint(A,B)", PT(I.M)), D1 = row("distance(A,B)", decE(I.d));
    return `<div class="vHead">Check it on a grapher</div><div class="ovBtns"><button type="button" class="ovChip go" data-act="ours" data-v="${t}">Our grapher ▸</button></div><div class="tryL">Or type these into Desmos</div>${row(`A=${p(I.A)}`, "")}${row(`B=${p(I.B)}`, "")}${t === 1 || t === 4 ? G1 + M1 + D1 : t === 2 ? M1 + G1 + D1 : D1 + M1 + G1}<div class="ovBtns"><a class="ovChip" href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open Desmos ↗</a>${chip("app", 0, "Back")}</div>`;
  }
  /* the same two points in our own grapher, opened beside the tool, with the part this tab is about switched on */
  function toGrapher(I, t){
    const m = Math.max(10, ...[...I.A, ...I.B].map(v => Math.abs(v) * 1.15)), pt = (n, a) => ["e", `${n}(${a[0]}, ${a[1]})`, 0, 0], rows = [pt("A", I.A), pt("B", I.B), ["e", "AB", 1, 0, t === 4 ? { rr:1, md:1, le:1 } : t === 1 ? { rr:1 } : t === 2 ? { md:1 } : { rr:1, le:1 }]];
    if(window.MMTBeside) MMTBeside.open("grapher", rows, { a:m, b:m });
  }
  function spotCard(){ const g = S.votes.spot, b = S.q.kind === "back" ? "B" : "halfway"; return `<div class="vHead">${b === "B" ? "Where is B?" : "Where is halfway?"}</div>${vsay(g ? `Your guess: <b class="cUnk">${PT(g)}</b>` : "Click on the board.", "ask")}`; }
  function anyCard(){
    const L = needLive(), R = S.R, w = r6(Math.abs(L.tri[1] - L.tri[0])), h = r6(R.m.v * w), rows = L.made.slice(-4);
    return tiles([tile("run", decS(w), "cTimes"), tile("rise", decS(h), "cTimes"), tile("gradient", ratT(R.m), "cG")]) + (rows.length ? `<table class="tb"><tr><th>run</th><th>rise</th><th>rise ÷ run</th></tr>${rows.map(([a, b]) => `<tr><td>${decS(a)}</td><td>${decS(b)}</td><td>${ratT(R.m)}</td></tr>`).join("")}</table>` : vsay("Drag either purple point along the line.")) + (L.made.length > 1 ? vsay("The triangle grows and shrinks. The gradient stays the same.", "good") : "");
  }
  function liveOne(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 1); const r = L.ref ? REFS[L.ref] : null;
    const m = I.up ? `${FR(vs(I.rise), 0)} <span class="cUnk">undefined</span>` : `${FR(vs(I.rise), vs(I.run))} = ${I.lev ? "0" : ratH(I.m)}${!I.lev && I.m.d !== 1 && S.set.form !== "dec" ? ` <small>${decE(I.m.v)}</small>` : ""}`, w = I.up ? "Upright: it never goes across." : I.lev ? "Level: up 0 for every 1 across." : `${I.rise > 0 ? "Up" : "Down"} ${ratT(absR(I.m))} for every 1 across.`;
    return `<div class="bigN">${m}</div>${vsay(r ? r.d : w)}<div class="tryL">How steep is…</div><div class="ovBtns">${Object.keys(REFS).map(k => `<button type="button" class="ovChip${L.ref === k ? " on" : ""}" data-act="ref" data-v="${k}">${REFS[k].t}</button>`).join("")}</div>${nextQ(1)}`;
  }
  function matchCard(){
    const L = needLive(), R = S.R, [r, h] = L.top, m = rat(h, r), same = Math.abs(m.v - R.a.v) < 1e-9, all = twinsOf(S.q.a), n = L.found.length;
    return tiles([tile("ramp A", ratH(R.a), "cT"), tile("purple ramp", `${ratH(m)}`, same ? "cG" : "cTimes")]) + vsay(same ? "Just as steep ✓" : `${m.v > R.a.v ? "Steeper" : "Not as steep"}: ${decS(m.v)} is ${m.v > R.a.v ? "more" : "less"} than ${decS(R.a.v)}.`, same ? "good" : "") + `<div class="tryL">Found: ${n} of ${all.length}</div><div class="fnd">${L.found.map(p => `<span>${p[0]} across, ${p[1]} up</span>`).join("") || "<i>none yet</i>"}</div>${n >= 2 || L.all ? vsay("Look at the tops of the ramps. They are all on one straight line.", "ask") : ""}<div class="ovBtns">${chip("all", 1, L.all ? "Hide them" : "Show them all")}</div>`;
  }
  function dialCard(){
    const L = needLive(), a = L.th, x = r6(DIAL * Math.cos(a * Math.PI / 180)), y = r6(DIAL * Math.sin(a * Math.PI / 180)), up = Math.abs(x) < 1e-6, s = x < 0 ? -1 : 1, run = Math.abs(x), rise = y * s, m = up ? NaN : rise / run, t = ((a % 180) + 180) % 180;
    const w = up ? "Upright: the run is 0, so there is no gradient." : Math.abs(m) < 1e-6 ? "Level: a gradient of 0." : t === 45 ? "1 up for every 1 across." : t === 135 ? "1 down for every 1 across." : t > 80 && t < 90 ? "Nearly upright: a very large gradient." : t > 90 && t < 100 ? "Just past upright: a very large negative gradient. So there is no one number the upright one could have." : m > 0 ? "Going up from left to right." : "Going down from left to right.";
    return tiles([tile("run", decS(run), "cStep"), tile("rise", decS(rise), "cStep"), tile("gradient", up ? "–" : decS(m), up ? "cUnk" : "cG")]) + vsay(w, up ? "ask" : "") + `<div class="tryL">Turn to</div><div class="ovBtns">${[[0, "level"], [45, "1 for 1"], [84, "nearly up"], [90, "upright"], [96, "just past"], [135, "−1"]].map(([v, t2]) => chip("dial", v, t2, a === v ? " on" : "")).join("")}</div>`;
  }
  function rampCard(){
    const L = needLive(), n = L.run / L.rise, ok = n >= 14 - 1e-9;
    return tiles([tile("rise", vs(L.rise) + " m", "cStep"), tile("run", vs(L.run, 1) + " m", "cStep"), tile("1 in …", vs(n, 1), ok ? "cG" : "cM")]) + vsay(ok ? "No steeper than 1 in 14 ✓" : `Too steep. For a rise of ${vs(L.rise)} m the run has to be at least ${vs(r6(L.rise * 14), 1)} m.`, ok ? "good" : "bad") + waysT(rat(L.rise, L.run), {}) + `<div class="ovBtns">${chip("rise", -.1, "Lower the door", "", L.rise <= .2)}${chip("rise", .1, "Raise the door", "", L.rise >= .7)}</div>`;
  }
  function roofCard(){
    const L = needLive(), W = S.q.w, a = L.x ? L.h / L.x : NaN, b = L.x < W ? L.h / (W - L.x) : NaN, k = a / b, f = (h, w, s) => w ? `${FR((s < 0 ? MINUS : "") + vs(h), vs(w))}` : "–";
    return tiles([tile("left side", f(L.h, L.x, 1), "cStep"), tile("right side", f(L.h, r6(W - L.x), -1), "cTimes")]) + `<table class="tb"><tr><td>${isFinite(a) ? decS(a) : "undefined"}</td><td>${isFinite(b) ? MINUS + decS(b) : "undefined"}</td></tr></table>` + vsay(!isFinite(k) || k === 0 ? "One side is a wall: straight up." : Math.abs(k - 1) < 1e-9 ? "Just as steep, in opposite directions." : `The ${k > 1 ? "left" : "right"} side is ${vs(k > 1 ? k : 1 / k, 1)} times as steep.`, Math.abs(k - 2) < 1e-9 || Math.abs(k - .5) < 1e-9 ? "good" : "");
  }
  function mapCard(){
    const L = needLive(), H = hillOf(S.q), x0 = Math.min(L.a, L.b), x1 = Math.max(L.a, L.b), h0 = Math.round(H.g(x0)), h1 = Math.round(H.g(x1)), run = Math.round((x1 - x0) * 100), rise = h1 - h0;
    return tiles([tile("run", run + " m", "cStep"), tile("rise", (rise < 0 ? MINUS : "") + Math.abs(rise) + " m", "cStep"), tile("gradient", run ? decS(r6(rise / run)) : "–", "cG")]) + vsay(run && rise ? `${rise > 0 ? "Up" : "Down"} 1 m for every ${vs(run / Math.abs(rise), 1)} m across.` : "The same height at both ends.") + (run && rise ? waysT(rat(rise, run), {}).replace(/<tr><th>Maths.*?<\/tr>/, "") : "") + `<div class="ovBtns">${chip("hill", 0, "Steepest 100 m")}${chip("hill", 1, "A to B again")}</div>`;
  }
  function liveMid(){
    const L = needLive(), I = liveI(); if(L.app) return appCard(I, 2); const c = L.circ, ln = I.lev || I.up;
    return `<div class="lines"><div>${LV("x")}: ${meanH(I.A[0], I.B[0])}</div><div>${LV("y")}: ${meanH(I.A[1], I.B[1])}</div></div><div class="bigN cG">M${PT(I.M)}</div>${c ? vsay(ln ? "M is the centre of the circle and AB is a diameter." : "The circle goes through the corner of the triangle too: M is the same distance from all three.") : ""}<div class="ovBtns">${tog("circ", c, "Circle through A and B")}</div>${nextQ(2)}`;
  }
  function liveBack(){ const I = liveI(), M = I.M, dx = r6(M[0] - I.A[0]), dy = r6(M[1] - I.A[1]); return `<div class="lines"><div><b class="cStart">A</b>${PT(I.A)}</div><div><b class="cG">M</b>${PT(M)}</div><div><b class="cT">B</b>${PT(I.B)}</div></div>${vsay(`From A to M: ${vs(Math.abs(dx))} ${dx < 0 ? "left" : "right"}, ${vs(Math.abs(dy))} ${dy < 0 ? "down" : "up"}. From M to B: the same again.`)}${vsay("When A goes one way, B goes the opposite way.", "ask")}`; }
  function liveDist(){
    const L = needLive(), I = liveI(), q = S.q; if(L.app) return appCard(I, 3); const wh = whole(I.d2);
    if(q.at){ const sum = r6(I.w + I.h), sv = sum - I.d; return tiles([tile("walking", vs(sum), "cStep"), tile("flying", vs(I.d, 1), "cG"), tile("saves", vs(sv, 1), "cTimes")]) + vsay(I.lev || I.up ? "Along one street: flying is no shorter." : `${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}, so the drone flies ${wh ? "" : "about "}${vs(I.d, 1)} blocks. That is ${Math.round(sv / sum * 100)}% less.`); }
    const n = L.circ ? (() => { let c = 0; for(let x = -Math.floor(I.d); x <= I.d; x++) for(let y = -Math.floor(I.d); y <= I.d; y++) if(Math.abs(x * x + y * y - I.d2) < 1e-6) c++; return c; })() : 0;
    return `<div class="lines"><div>${SQ(LV("d"))} = ${SQ(vs(I.w))} + ${SQ(vs(I.h))} = ${vs(I.d2)}</div></div><div class="bigN cG">${LV("d")} = ${dH(I.d2)}</div>${L.circ ? vsay(`Every point on the circle is this far from A. ${n} of them are where grid lines cross.`) : ""}<div class="ovBtns">${tog("circ", L.circ, "Everywhere this far from A")}</div>${nextQ(3)}`;
  }
  function whichCard(){ const L = needLive(), p = L.P[0] ** 2 + L.P[1] ** 2, r = L.Q[0] ** 2 + L.Q[1] ** 2, s = z => `${SQ(vs(Math.abs(z[0])))} + ${SQ(vs(Math.abs(z[1])))}`; return `<div class="lines"><div><b class="cStart">P</b>: ${s(L.P)} = ${vs(p)}</div><div><b class="cTimes">Q</b>: ${s(L.Q)} = ${vs(r)}</div></div>${vsay(p === r ? (eqP(L.P, L.Q) ? "They are the same point." : "The same distance from O ✓") : `${p < r ? "P" : "Q"} is closer to O.`, p === r && !eqP(L.P, L.Q) ? "good" : "")}`; }
  function liveForm(){
    const L = needLive(), I = liveI(), A = I.A, B = I.B; if(L.app) return appCard(I, 4); const run = r6(B[0] - A[0]), rise = r6(B[1] - A[1]), a = i => C1(neg(A[i])), b = i => C2(vs(B[i])), m = rat(rise, run);
    return `<div class="lines fm"><div>${LV("m")} = ${FR(`${b(1)} ${MINUS} ${a(1)}`, `${b(0)} ${MINUS} ${a(0)}`)} = <span class="cG">${run === 0 ? `<span class="cUnk">undefined</span>` : ratH(m)}</span></div><div>M = <span class="nw">(${FR(`${C1(vs(A[0]))} + ${C2(neg(B[0]))}`, 2)}, ${FR(`${C1(vs(A[1]))} + ${C2(neg(B[1]))}`, 2)})</span><br><span class="eq2">= <span class="cG">${PT(I.M)}</span></span></div><div>${LV("d")} = ${RAD(`${SQ(neg(run))} + ${SQ(neg(rise))}`)} = <span class="cG">${dH(I.d2)}</span></div></div><div class="ovBtns">${chip("swap", 1, "Swap A and B")}${chip("app", 1, "On a grapher")}</div>`;
  }

  /* ---------------- hands on the board ---------------- */
  const spotOn = () => !!(S.q && ST[S.step] && ST[S.step].spot);
  function handDown(p){
    if(spotOn()){ const F = planeAt(S.step); if(p[0] < F.x || p[0] > F.R || p[1] < F.y || p[1] > F.B) return false; S.drag = { k:"spot" }; handMove(p); return true; }
    if(!liveOn()) return false; const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const k = S.drag && S.drag.k; if(!k) return;
    if(k === "sa" || k === "sb"){ const L = needLive(), { M } = mapLay(S.step), x = r6(clamp(Math.round(M.ix(p[0]) * 20) / 20, .3, hillOf(S.q).W - .3)); if(k === "sa") L.a = x; else L.b = x; return; }
    const F = planeAt(S.step);
    if(k === "spot"){ const g = snapP(F, p, .5); g[0] = clamp(g[0], Math.ceil(F.x0 * 2) / 2, Math.floor(F.x1 * 2) / 2); g[1] = clamp(g[1], Math.ceil(F.y0 * 2) / 2, Math.floor(F.y1 * 2) / 2); S.votes.spot = g; REST.clear(); hintKey = ""; return; }
    const L = needLive(), q = S.q, lo = S.set.quad === "first" || q.at ? 0 : -99, z = snapP(F, p, 1), at = [clamp(z[0], Math.max(lo, Math.ceil(F.x0 + .4)), Math.floor(F.x1 - .4)), clamp(z[1], Math.max(lo, Math.ceil(F.y0 + .4)), Math.floor(F.y1 - .4))];
    if(k === "hA"){ if(q.kind === "back"){ const b = [2 * q.M[0] - at[0], 2 * q.M[1] - at[1]]; if(!eqP(at, q.M) && b[0] > F.x0 && b[0] < F.x1 && b[1] > F.y0 && b[1] < F.y1) L.A = at; } else if(!eqP(at, L.B)) L.A = at; }
    else if(k === "hB"){ if(q.kind === "flat"){ let a = Math.atan2(F.iy(p[1]) - q.A[1], F.ix(p[0]) - q.A[0]) * 180 / Math.PI; a = (a + 360) % 360; const n = STOPS.concat([360]).reduce((p, x) => Math.abs(x - a) < Math.abs(p - a) ? x : p); L.th = Math.abs(a - n) < 2 ? n % 360 : Math.round(a); } else if(!eqP(at, L.A)) L.B = at; }
    else if(k === "h1" || k === "h2"){ const i = k === "h1" ? 0 : 1, I = S.R, a = rayEnd(F, I.L, I.m.v, -1), b = rayEnd(F, I.L, I.m.v, 1), x = clamp(Math.round(F.ix(p[0]) * 2) / 2, Math.ceil(a[0] * 2) / 2, Math.floor(b[0] * 2) / 2); if(Math.abs(x - L.tri[1 - i]) > .4) L.tri[i] = x; }
    else if(k === "top"){ L.top = [clamp(z[0], 1, MAXR[0]), clamp(z[1], 1, MAXR[1])]; }
    else if(k === "foot") L.run = r6(clamp(Math.round(-F.ix(p[0]) * 10) / 10, .4, 10.2));
    else if(k === "ridge"){ L.x = clamp(Math.round(F.ix(p[0]) * 2) / 2, 0, q.w); L.h = clamp(Math.round((F.iy(p[1]) - WALL) * 2) / 2, .5, 5); }
    else if(k === "hP" || k === "hQ"){ if(!eqP(at, [0, 0])) L[k[1]] = at; }
  }
  function handUp(){
    const L = S.live, k = S.drag && S.drag.k; if(!L) return;
    if(k === "h1" || k === "h2"){ const w = r6(Math.abs(L.tri[1] - L.tri[0])), z = L.made[L.made.length - 1]; if(!z || z[0] !== w) L.made.push([w, r6(S.R.m.v * w)]); }
    if((k === "hA" || k === "hB") && L.w1 && S.q.kind !== "flat") zoomTo();
    if(k === "top"){ const [r, h] = L.top, a = S.q.a; if(h * a[0] === r * a[1] && !eqP(L.top, a) && !L.found.some(p => eqP(p, L.top))) L.found.push(L.top.slice()); }
  }
  function handOver(p){ return spotOn() ? "cross" : liveOn() && hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(act === "tab"){ setMode(+v); return; } if(!liveOn()) return; const L = needLive(), q = S.q;
    if(act === "ref") L.ref = L.ref === v ? null : v; else if(act === "app") L.app = v === "1"; else if(act === "ours"){ toGrapher(liveI(), +v); return; } else if(act === "circ"){ L.circ = !L.circ; zoomTo(); } else if(act === "all") L.all = !L.all;
    else if(act === "dial"){ goLive({ th:+v }, 600); return; } else if(act === "rise") L.rise = r6(clamp(L.rise + +v, .2, .7)); else if(act === "swap"){ const a = L.A; L.A = L.B; L.B = a; }
    else if(act === "hill"){ const H = hillOf(q); let a = q.x0, b = r6(q.x0 + q.run); if(v === "0"){ let best = -1; for(let x = .3; x + 1 <= H.W - .3; x += .05){ const m = Math.abs(H.g(x + 1) - H.g(x)); if(m > best + 1e-9){ best = m; a = r6(Math.round(x * 20) / 20); } } b = r6(a + 1); } goLive({ a, b }, 800); return; }
    draw();
  }
  function dynText(){ return null; }
  function runStep(){ return false; }
  function liveKey(e){ if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d || S.q.kind !== "flat") return false; const L = needLive(); L.th = (Math.round(L.th) + d * 3 + 360) % 360; draw(); return true; }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){
    const q = S.q; G.hits = [];
    return q.kind === "two" ? sceneTwo(k) : q.kind === "flat" ? sceneFlat(k) : q.kind === "sort" ? sceneSort(k) : q.kind === "ramp" ? sceneRamp(k) : q.kind === "roof" ? sceneRoof(k) : q.kind === "map" ? sceneMap(k) : q.kind === "which" ? sceneWhich(k) : q.kind === "back" ? sceneBack(k) : sceneInt(k);
  }
  function cardParts(){
    const q = S.q, R = S.R, AB = twoP(q) || q.kind === "city" ? `${PN("A", R.A)} to ${PN("B", R.B)}` : "", nw = s => `<span class="nw">${s}</span>`, two = AB && `${nw(PN("A", R.A))} and ${nw(PN("B", R.B))}`, s = q.same ? "The same two points" : null, wide = innerWidth > 700, fig = (H, u) => cardFig(wide ? 560 : 440, H, u || 15);
    if(q.kind === "one") return { t:"How steep?", s:s || "One interval", slot:`How steep is the interval from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}?`, fig:fig(290), note:"How far up or down does it go for every 1 across?" };
    if(q.kind === "two") return { t:"Which is steeper?", s:"Two ramps", slot:`Ramp A goes ${vs(q.a[0])} m across and ${vs(q.a[1])} m up. Ramp B goes ${vs(q.b[0])} m across and ${vs(q.b[1])} m up.`, fig:fig(230), note:"Which one is steeper? How could you be sure?" };
    if(q.kind === "flat") return { t:"Level and upright", s:"Two special intervals", slot:"What is the gradient of a level interval? What about an upright one?", fig:fig(270), note:"Watch what happens to rise ÷ run on the way there." };
    if(q.kind === "sort") return { t:"What kind of gradient?", s:"Five intervals", slot:"Positive, negative, zero or undefined?", fig:fig(300, 14), note:"Read each one from left to right." };
    if(q.kind === "ramp") return { t:"An access ramp", s:"In real life", slot:`A doorway is ${vs(q.rise)} m above the path. A ramp with a run of ${vs(q.run)} m goes up to it.`, fig:fig(230, 14), note:"Is the ramp too steep?" };
    if(q.kind === "roof") return { t:"A roof", s:"In real life", slot:`The walls of a house are ${vs(q.w)} m apart. The ridge of the roof is ${vs(q.h)} m higher than the walls.`, fig:fig(250, 14), note:"What is the gradient of each side of the roof?" };
    if(q.kind === "map") return { t:"A hill on a map", s:"In real life", slot:"How steep is the hill from A to B?", fig:fig(250, 14), note:"The map shows the hill from above. The lines show its height." };
    if(q.kind === "back") return { t:"The other end", s:"Work backwards", slot:`${nw(PN("M", q.M))} is the midpoint of AB. One end is ${nw(PN("A", q.A))}. Where is B?`, fig:fig(290), note:"What does halfway tell you about the two halves?" };
    if(q.tab === 2) return { t:"Halfway", s:s || (q.kind === "level" ? "One interval" : "One interval"), slot:`Which point is halfway between ${two}?`, fig:fig(290), note:"Could you find it without measuring?" };
    if(q.kind === "city") return { t:"Streets and drones", s:"Seen from above", slot:`${cap(q.at[1])} is ${vs(R.w)} blocks east and ${vs(R.h)} blocks ${q.B[1] > q.A[1] ? "north" : "south"} of ${q.at[0]}.`, fig:fig(280, 14), note:"How far is it to walk? How far for a drone that flies straight there?" };
    if(q.kind === "which") return { t:"Which is closer?", s:"To the origin", slot:`Which is closer to the origin: ${nw(PN("P", q.P))} or ${nw(PN("Q", q.Q))}?`, fig:fig(290), note:"In a straight line, not along the grid." };
    if(q.tab === 3) return { t:"How far?", s:s || "One interval", slot:`How far is it from ${nw(PN("A", R.A))} to ${nw(PN("B", R.B))}, in a straight line?`, fig:fig(290), note:"Longer than going across? Longer than going up? Longer than both together?" };
    const w = { all:`For ${two}, find the gradient, the midpoint and the distance.`, m:`Find the gradient of the interval joining ${two}.`, M:`Find the midpoint of the interval joining ${two}.`, d:`Find the distance between ${two}.` }[q.kind];
    return { t:"With formulas", s:s || { all:"One triangle, three questions", m:"Gradient", M:"Midpoint", d:"Distance" }[q.kind], slot:w, fig:fig(280), note:"The same triangle, with letters for the numbers." };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get C1(){ return C1; },
      get C2(){ return C2; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CITY(){ return CITY; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DIAL(){ return DIAL; },
      get DIR8(){ return DIR8; },
      get FONTS(){ return FONTS; },
      get FORM(){ return FORM; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAP(){ return GAP; },
      get GDEN(){ return GDEN; },
      get GR(){ return GR; },
      get HIDE(){ return HIDE; },
      get HILL(){ return HILL; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LAND(){ return LAND; },
      get LIVE(){ return LIVE; },
      get LV(){ return LV; },
      get MAPH(){ return MAPH; },
      get MAXR(){ return MAXR; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get ON_TAB(){ return ON_TAB; },
      get OVS(){ return OVS; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REFS(){ return REFS; },
      get REST(){ return REST; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STOPS(){ return STOPS; },
      get STORE(){ return STORE; },
      get SUB(){ return SUB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TCOL(){ return TCOL; },
      get TRIP(){ return TRIP; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get TWOP(){ return TWOP; },
      get TYPE(){ return TYPE; },
      get VF(){ return VF; },
      get WALL(){ return WALL; },
      get WHICH(){ return WHICH; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get X2(){ return X2; },
      get Y1(){ return Y1; },
      get Y2(){ return Y2; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get anyCard(){ return anyCard; },
      get appCard(){ return appCard; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cA2(){ return cA2; },
      get cB2(){ return cB2; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get carry(){ return carry; },
      get chairSvg(){ return chairSvg; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get coW(){ return coW; },
      get cornerOf(){ return cornerOf; },
      get curId(){ return curId; },
      get cutS(){ return cutS; },
      get dH(){ return dH; },
      get dSeg(){ return dSeg; },
      get dT(){ return dT; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dialCard(){ return dialCard; },
      get dist(){ return dist; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsS(){ return endsS; },
      get eqP(){ return eqP; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get flatAt(){ return flatAt; },
      get flatEnd(){ return flatEnd; },
      get flatT(){ return flatT; },
      get frame(){ return frame; },
      get gcd(){ return gcd; },
      get groundS(){ return groundS; },
      get guessS(){ return guessS; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hillOf(){ return hillOf; },
      get hitB(){ return hitB; },
      get idAt(){ return idAt; },
      get inPlane(){ return inPlane; },
      get inp(){ return inp; },
      get intFacts(){ return intFacts; },
      get intS(){ return intS; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveBack(){ return liveBack; },
      get liveDist(){ return liveDist; },
      get liveForm(){ return liveForm; },
      get liveI(){ return liveI; },
      get liveKey(){ return liveKey; },
      get liveMid(){ return liveMid; },
      get liveOn(){ return liveOn; },
      get liveOne(){ return liveOne; },
      get lnS(){ return lnS; },
      get makeFlat(){ return makeFlat; },
      get makeInt(){ return makeInt; },
      get makeLevel(){ return makeLevel; },
      get makeMap(){ return makeMap; },
      get makeQ(){ return makeQ; },
      get makeRamp(){ return makeRamp; },
      get makeRoof(){ return makeRoof; },
      get makeSort(){ return makeSort; },
      get makeTwo(){ return makeTwo; },
      get makeWhich(){ return makeWhich; },
      get mapCard(){ return mapCard; },
      get mapLay(){ return mapLay; },
      get matchCard(){ return matchCard; },
      get meanH(){ return meanH; },
      get meetS(){ return meetS; },
      get midOff(){ return midOff; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get mono(){ return mono; },
      get moreEnd(){ return moreEnd; },
      get moved(){ return moved; },
      get nameChips(){ return nameChips; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextQ(){ return nextQ; },
      get numV(){ return numV; },
      get offs(){ return offs; },
      get okM(){ return okM; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get partLine(){ return partLine; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get place(){ return place; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotF(){ return plotF; },
      get plotS(){ return plotS; },
      get plotStep(){ return plotStep; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rampCard(){ return rampCard; },
      get rampS(){ return rampS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roamW(){ return roamW; },
      get roofCard(){ return roofCard; },
      get roomFor(){ return roomFor; },
      get roundP(){ return roundP; },
      get runStep(){ return runStep; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneBack(){ return sceneBack; },
      get sceneFlat(){ return sceneFlat; },
      get sceneInt(){ return sceneInt; },
      get sceneMap(){ return sceneMap; },
      get sceneRamp(){ return sceneRamp; },
      get sceneRaw(){ return sceneRaw; },
      get sceneRoof(){ return sceneRoof; },
      get sceneSort(){ return sceneSort; },
      get sceneTwo(){ return sceneTwo; },
      get sceneWhich(){ return sceneWhich; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shortOf(){ return shortOf; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get snapP(){ return snapP; },
      get spanW(){ return spanW; },
      get spotCard(){ return spotCard; },
      get spotOn(){ return spotOn; },
      get squaresOf(){ return squaresOf; },
      get stepFor(){ return stepFor; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepsBack(){ return stepsBack; },
      get stepsDist(){ return stepsDist; },
      get stepsFlat(){ return stepsFlat; },
      get stepsFor(){ return stepsFor; },
      get stepsForm(){ return stepsForm; },
      get stepsMap(){ return stepsMap; },
      get stepsMid(){ return stepsMid; },
      get stepsOne(){ return stepsOne; },
      get stepsRamp(){ return stepsRamp; },
      get stepsRoof(){ return stepsRoof; },
      get stepsSort(){ return stepsSort; },
      get stepsTwo(){ return stepsTwo; },
      get stepsWhich(){ return stepsWhich; },
      get stopLive(){ return stopLive; },
      get streetsS(){ return streetsS; },
      get tabX(){ return tabX; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get tog(){ return tog; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get tsp(){ return tsp; },
      get turnEnd(){ return turnEnd; },
      get twinsOf(){ return twinsOf; },
      get twoP(){ return twoP; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get wayOf(){ return wayOf; },
      get waysT(){ return waysT; },
      get whichCard(){ return whichCard; },
      get whole(){ return whole; },
      get winFlat(){ return winFlat; },
      get winFor(){ return winFor; },
      get winInt(){ return winInt; },
      get winOf(){ return winOf; },
      get winRamp(){ return winRamp; },
      get winRoof(){ return winRoof; },
      get winSort(){ return winSort; },
      get winTwo(){ return winTwo; },
      get winWhich(){ return winWhich; },
      get ynumS(){ return ynumS; },
      get zigOf(){ return zigOf; },
      get zoomNow(){ return zoomNow; },
      get zoomTo(){ return zoomTo; }
  };
})(HOOK);
ENG.ss = (function(HOOK){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const $ = id => HOOK.$(id);
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];


  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  const tile = (t, v, c) => `<div><small>${t}</small><b class="${c || ""}">${v}</b></div>`, tiles = a => `<div class="tiles${a.length === 3 ? " three" : ""}">${a.join("")}</div>`, vsay = (t, c) => `<div class="vSay${c ? " " + c : ""}">${NB(t)}</div>`, tog = (act, on, t) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" aria-pressed="${!!on}">${t}</button>`;
  /* the board, small, on the question card */
  function cardFig(W, H, u){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = "";
    Object.assign(G, { W, H, u, wide:false, card:true, e:1 });
    try { const sp = declutter(sceneRaw(0)), L = [[], [], [], [], []]; chips = chipsOf(sp); sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg class="qFig sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="A picture of the question">${out}</svg>`;
  }
  const inp = (id, v, lab) => `<input id="${id}" value="${esc(v)}" aria-label="${lab}" autocomplete="off" spellcheck="false" inputmode="text">`;
  const numV = id => { const s = $(id).value.trim().replace(/[\u2212\u2013]/g, "-").replace(/[,\s]/g, ""); return s === "" || !isFinite(+s) ? null : +s; };
  const boxAt = k => { const r = resFor(k), u = G.u, g = u * .4; return { x:g, y:r.top + g, w:Math.max(80, G.W - r.right - 2 * g), h:Math.max(80, G.H - r.top - r.bot - 2 * g) }; };
  const uni = (a, b) => ({ x0:Math.min(a.x0, b.x0), x1:Math.max(a.x1, b.x1), y0:Math.min(a.y0, b.y0), y1:Math.max(a.y1, b.y1) });
  const mixW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:lerp(a.y0, b.y0, t), y1:lerp(a.y1, b.y1, t) });
  const unit2 = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

  /* ================= relate/stories.js: the story bank (shared by the Linear and Non-linear series) =================
     After util.js. Two lists so far; Phase 9 brings the stories of Walk the Graph in as well.
       EVERY   y = mx: "for every"        START   y = mx + c: a start and a step (up, or down)
     sub the subject · t the name on the card · say(m, c) the story in words · x, y { n the quantity, u its unit (many), one the unit (one), s the unit written after a number, $ money }
     m, c numbers to choose from · X how far along the graph goes · per what the gradient's unit is · joined can x be anything in between? (why: the reason)
     zero what it means when y is 0 · stop where the story stops making sense · tool a tool on this site that shows the same relationship
     Made-up numbers are made up. Facts: 100 cm in a metre; π ≈ 3.14; the air is on average about 6.5 °C colder for each km up (Penn State METEO 3). */
  const TL = p => "../../../../interactive-tools/" + p + "/";
  const EVERY = [
    { id:"pay", sub:"Work", t:"A casual job", say:m => `A casual job pays $${m} an hour.`, x:{ n:"hours worked", u:"hours", one:"hour" }, y:{ n:"pay", $:1 }, m:[24, 25, 26, 28, 30], X:6, per:"dollars per hour", tool:["Earning Money", TL("stage-5/number/earning-money")] },
    { id:"ohm", sub:"Science", t:"A resistor", say:m => `A resistor needs ${m} volts for every amp of current.`, x:{ n:"current", u:"amps", one:"amp" }, y:{ n:"voltage", u:"volts", s:"V" }, m:[4, 5, 6], X:6, per:"volts per amp" },
    { id:"map", sub:"Geography", t:"A map", say:m => `On this map, 1 cm stands for ${m} km.`, x:{ n:"distance on the map", u:"cm", one:"cm" }, y:{ n:"distance on the ground", u:"km", s:"km" }, m:[2, 4, 5], X:6, per:"kilometres per centimetre" },
    { id:"run", sub:"PDHPE", t:"A steady run", say:m => `A runner goes ${m} metres every second.`, x:{ n:"time", u:"seconds", one:"second" }, y:{ n:"distance", u:"metres", s:"m" }, m:[3, 4, 5], X:6, per:"metres per second" },
    { id:"tempo", sub:"Music", t:"A song", say:m => `A song has ${m} beats every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"beats", u:"beats" }, m:[60, 90, 120], X:5, per:"beats per minute" },
    { id:"flour", sub:"Food technology", t:"A recipe", say:m => `A recipe needs ${m} g of flour for every serve.`, x:{ n:"serves", u:"serves", one:"serve" }, y:{ n:"flour", u:"grams", s:"g" }, m:[50, 60, 75], X:6, per:"grams per serve" },
    { id:"unit", sub:"Measurement", t:"Metres and centimetres", say:() => `Every metre is 100 centimetres.`, x:{ n:"length in metres", u:"metres", one:"metre" }, y:{ n:"length in centimetres", u:"centimetres", s:"cm" }, m:[100], X:5, per:"centimetres per metre", tool:["Unit Conversion", TL("stage-4/measurement-space/unit-conversion-number-line")] },
    { id:"pi", sub:"Measurement", t:"Circles", say:() => `Every circle is about 3.14 times as far around as it is across.`, x:{ n:"diameter", u:"cm", one:"cm" }, y:{ n:"circumference", u:"cm", s:"cm" }, m:[3.14], X:5, per:"cm around for each cm across: that is π", tool:["Circumference of a Circle", TL("stage-4/measurement-space/circumference-of-a-circle")] },
    { id:"dive", sub:"PDHPE", t:"A scuba dive", say:m => `A diver goes down ${Math.abs(m)} metres every minute.`, x:{ n:"time", u:"minutes", one:"minute" }, y:{ n:"height above the surface", a:"height", u:"metres", s:"m" }, m:[-6, -8, -10], X:4, per:"metres per minute" }
  ];
  const START = [
    { id:"taxi", sub:"Everyday", t:"A taxi", say:(m, c) => `A taxi costs $${c} to get in, then $${m} for every kilometre.`, x:{ n:"distance", u:"kilometres", one:"kilometre" }, y:{ n:"cost", $:1 }, m:[2, 3], c:[4, 5, 6], X:10, per:"dollars per kilometre", start:"the cost before you have gone anywhere", joined:true, why:"A trip can be 2½ km long, so the points in between count too: join them.", stop:"It works for any trip the taxi will take.", tool:["Commission and retainers", TL("stage-5/number/commission-piecework-royalties")] },
    { id:"plant", sub:"Science", t:"A seedling", say:(m, c) => `A seedling is ${c} cm tall. It grows ${m} cm every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"height", u:"cm", s:"cm" }, m:[2, 3], c:[4, 5, 6], X:8, per:"centimetres per week", start:"its height on the first day", joined:true, why:"It is growing all the time, so the points in between count too: join them.", stop:"It won’t keep growing like this for ever." },
    { id:"shirt", sub:"Design and technology", t:"Printing T-shirts", say:(m, c) => `Printing T-shirts costs $${c} to set up, then $${m} a shirt.`, x:{ n:"shirts", u:"shirts", one:"shirt" }, y:{ n:"cost", $:1 }, m:[5, 6, 8], c:[20, 30], X:10, per:"dollars per shirt", start:"the cost of setting up, before any shirts", joined:false, why:"You can’t print half a shirt, so only the dots are real. A faint line shows that they line up.", stop:"Only whole numbers of shirts make sense." },
    { id:"save", sub:"Commerce", t:"Saving up", say:(m, c) => `You have $${c} and save $${m} every week.`, x:{ n:"time", u:"weeks", one:"week" }, y:{ n:"savings", $:1 }, m:[10, 15, 20], c:[30, 40, 50], X:8, per:"dollars per week", start:"what you have now", joined:false, why:"The money goes in once a week and nothing happens in between, so only the dots are real. A faint line shows that they line up.", stop:"It works for as long as you keep saving.", tool:["Paying Over Time", TL("stage-5/number/paying-over-time")] },
    { id:"candle", down:true, sub:"Science", t:"A candle", say:(m, c) => `A candle is ${c} cm tall. It burns down ${Math.abs(m)} cm every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"height", u:"cm", s:"cm" }, mc:[[-2, 16], [-2, 12], [-3, 24], [-3, 18]], per:"centimetres per hour", start:"its height when it is lit", joined:true, why:"It is burning all the time, so the points in between count too: join them.", zero:"the candle has burned away", stop:"After that the line would go below 0, but a candle can’t. The model stops there." },
    { id:"tank", down:true, sub:"Geography", t:"A rainwater tank in a drought", say:(m, c) => `A tank holds ${vs(c)} litres. The garden uses ${vs(Math.abs(m))} litres a day, and there is no rain.`, x:{ n:"time", u:"days", one:"day" }, y:{ n:"water left", u:"litres", s:"L" }, mc:[[-200, 1200], [-200, 1600], [-250, 1500], [-250, 2000]], per:"litres per day", start:"the water in the tank at first", joined:true, why:"Water can be used at any time, so the points in between count too: join them.", zero:"the tank is empty", stop:"After that the line would go below 0, but a tank can’t. The model stops there." },
    { id:"phone", down:true, sub:"Technology", t:"A phone battery", say:(m, c) => `A phone starts the day at ${c}%. It uses ${Math.abs(m)}% every hour.`, x:{ n:"time", u:"hours", one:"hour" }, y:{ n:"battery left", u:"%", s:"%" }, mc:[[-10, 80], [-10, 100], [-15, 90], [-20, 100]], per:"per cent per hour", start:"the charge at the start of the day", joined:true, why:"It is running down all the time, so the points in between count too: join them.", zero:"the battery is flat", stop:"After that the line would go below 0%, but a battery can’t. The model stops there." },
    { id:"novel", down:true, sub:"English", t:"Reading a novel", say:(m, c) => `A novel has ${c} pages. You read ${Math.abs(m)} pages every night.`, x:{ n:"nights", u:"nights", one:"night" }, y:{ n:"pages left", u:"pages" }, mc:[[-30, 240], [-40, 240], [-25, 200], [-40, 320]], per:"pages per night", start:"the length of the novel", joined:false, why:"You read once a night, so only the dots are real. A faint line shows that they line up.", zero:"you have finished the novel", stop:"After that the line would go below 0 pages. The model stops there." },
    { id:"climb", down:true, below:true, sub:"Geography", t:"Climbing a mountain", say:(m, c) => `It is ${c} °C at the bottom of a mountain. The air is about ${Math.abs(m)} °C colder for every kilometre you climb.`, x:{ n:"height climbed", u:"kilometres", one:"kilometre" }, y:{ n:"temperature", u:"°C", s:"°C" }, mc:[[-6, 12], [-6, 18], [-6, 24]], per:"degrees per kilometre", start:"the temperature at the bottom", joined:true, why:"You pass through every height on the way up, so the points in between count too: join them.", zero:"water starts to freeze", stop:"Higher up it is below 0 °C, and that does make sense: the line goes on." }
  ];


  /* =====================================================================
     THE TOOL: its tabs, settings and questions
     ===================================================================== */
  const DEC_EXACT = true;
  const STORE = "mmt.startStep.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"What stays the same?", 2:"For every", 3:"Add a start", 4:"Read it, draw it", 5:"Two lines" };
  const SET0 = { tab:1, k1:"mix", k2:"mix", k3:"mix", k4:"mix", k5:"mix", grad:"mix", order:true, form:"frac", pred:true, find:true, what:true };

  /* ---------------- tab 1: a number at every point ---------------- */
  /* f the number at (x, y) · h, b its name (HTML, board) · sum how it is worked out · L the line of all the v's · mid a point between two of them · vs the values to choose from */
  const OPS = {
    sum:{ f:(x, y) => x + y, h:`${LV("x")} + ${LV("y")}`, b:"~x~ + ~y~", sum:(x, y) => `${vs(x)} + ${vs(y)}`, L:v => LN(-1, v), mid:v => [2.5, v - 2.5], vals:[6, 7, 8, 9, 10], lo:2, hi:14 },
    diff:{ f:(x, y) => y - x, h:`${LV("y")} ${MINUS} ${LV("x")}`, b:"~y~ − ~x~", sum:(x, y) => `${vs(y)} ${MINUS} ${neg(x)}`, L:v => LN(1, v), mid:v => [2.5, v + 2.5], vals:[1, 2, 3, 4, 5], lo:-6, hi:8 },
    quo:{ f:(x, y) => x === 0 ? NaN : y / x, h:`${LV("y")} ÷ ${LV("x")}`, b:"~y~ ÷ ~x~", sum:(x, y) => `${vs(y)} ÷ ${neg(x)}`, L:v => LN(rat(v, 1), 0), mid:v => [2.5, 2.5 * v], vals:[2, 3, 4], lo:1, hi:5 },
    prod:{ f:(x, y) => x * y, h:`${LV("x")} × ${LV("y")}`, b:"~x~ × ~y~", sum:(x, y) => `${vs(x)} × ${vs(y)}`, L:() => null, mid:v => v === 20 ? [8, 2.5] : [5, v / 5], vals:[12, 18, 20, 24], lo:4, hi:36 },
    y:{ f:(x, y) => y, h:LV("y"), b:"~y~", sum:(x, y) => vs(y), L:v => LN(0, v), mid:v => [2.5, v], vals:[2, 3, 4, 5, 6, 7], lo:-4, hi:9 },
    x:{ f:x => x, h:LV("x"), b:"~x~", sum:x => vs(x), L:v => UP(v), mid:v => [v, 2.5], vals:[2, 3, 4, 5, 6, 7], lo:-4, hi:12 }
  };
  const TOPY = op => op === "prod" ? 12 : 10;
  /* the grid points that hold v, among those the class can see (x to 12, y to the top of the chart) */
  function hitsOf(op, v, X, Y){ const o = OPS[op], a = []; for(let x = 0; x <= (X == null ? 12 : X); x++) for(let y = 0; y <= (Y == null ? TOPY(op) : Y); y++){ const z = o.f(x, y); if(isFinite(z) && Math.abs(z - v) < 1e-9) a.push([x, y]); } return op === "x" ? a.sort((p, q) => p[1] - q[1]) : a; }

  /* ---------------- lines to draw and read ---------------- */
  const GW = [1, 2, 3, -1, -2, -3], GF = [[1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 3], [-1, 3], [3, 4], [-3, 4]];
  function gradOf(o){ o = o || {}; const f = S.set.grad === "frac" || S.set.grad === "mix" && Math.random() < (o.f == null ? .4 : o.f); for(let i = 0; i < 50; i++){ const m = f ? rat(...pick(GF)) : rat(pick(GW), 1); if(!o.no1 || Math.abs(m.v) !== 1) return m; } return rat(2, 1); }
  const inWin = p => Math.abs(p[0]) <= 7 && Math.abs(p[1]) <= 6;
  /* a line whose start, and the next grid point it goes through on at least one side, are on the plane */
  function makeLine(o){
    o = o || {}; for(let i = 0; i < 400; i++){ const m = gradOf(o), c = rnd(o.c0 == null ? -4 : o.c0, o.c1 == null ? 5 : o.c1), L = LN(m, c); if(o.c && c === 0 || o.swap && (c === m.v || m.d !== 1)) continue; if(c === 0 && Math.random() < .7) continue; if(inWin([m.d, c + m.n]) && (m.d > 1 || inWin([2, c + 2 * m.n]))) return L; }
    return LN(2, 1);
  }
  const flipOf = L => !!(S.set.order && !L.k && L.c.n !== 0 && L.m.n !== 0 && Math.random() < .3);
  function makePick(){
    for(let i = 0; i < 200; i++){
      const L = makeLine({ c:true, f:.2 }), m = L.m, c = L.c.v; if(Math.abs(m.v) === Math.abs(c)) continue;
      const A = [["ok", L], ["swap", m.d === 1 && Math.abs(c) <= 4 ? LN(c, m) : LN(rat(m.d * Math.sign(m.n), Math.abs(m.n)), c)], ["neg", LN(rat(-m.n, m.d), c)], ["low", LN(m, -c)]];
      if(A.some((a, j) => A.some((b, k) => k > j && sameL(a[1], b[1])))) continue; return { kind:"pick", L, flip:flipOf(L), list:shuffle(A).map(([t, l]) => ({ t, L:l })) };
    }
    const L = LN(2, -3); return { kind:"pick", L, list:[{ t:"low", L:LN(2, 3) }, { t:"ok", L }, { t:"swap", L:LN(-3, 2) }, { t:"neg", L:LN(-2, -3) }] };
  }
  /* is P on the line? Off by a little, or with its two numbers the wrong way round */
  function makeOn(){
    for(let i = 0; i < 400; i++){
      const L = makeLine({ f:.2 }), x = pick([-3, -2, -1, 1, 2, 3, 4, 5]) * (L.m.d > 1 ? L.m.d : 1), y = yOf(L, x), t = pick(["on", "on", "off", "off", "swap"]); if(!isInt(y) || Math.abs(x) > 6) continue;
      let P = [x, y]; if(t === "off") P = [x, y + pick([1, -1, 2, -2])]; if(t === "swap"){ P = [y, x]; if(Math.abs(yOf(L, y) - x) < 1e-9) continue; }
      if(!inWin(P) || P[0] === 0 || !isInt(yOf(L, P[0])) || Math.abs(yOf(L, P[0])) > 6) continue; return { kind:"on", L, P, flip:flipOf(L) };
    }
    return { kind:"on", L:LN(2, -3), P:[4, 6] };
  }
  function makeTable(){ for(let i = 0; i < 200; i++){ const m = pick(S.set.grad === "frac" ? [[1, 2], [-1, 2], [3, 2], [-3, 2]] : [[1, 1], [2, 1], [3, 1], [-1, 1], [-2, 1], [-3, 1]]), c = rnd(-3, 4), L = LN(rat(...m), c), xs = L.m.d === 2 ? [-4, -2, 0, 2, 4, 6] : [-2, -1, 0, 1, 2, 3]; if(c !== 0 && xs.every(x => Math.abs(yOf(L, x)) <= 8)) return { kind:"table", L, xs, flip:flipOf(L) }; } return { kind:"table", L:LN(2, 1), xs:[-2, -1, 0, 1, 2, 3] }; }

  /* ---------------- two lines ---------------- */
  const PG = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3]];
  const perpOf = m => rat(-m.d, m.n), sg = () => Math.random() < .5 ? 1 : -1;
  function makePar(){ for(let i = 0; i < 200; i++){ const m = gradOf(), a = rnd(-4, 1), b = a + rnd(3, 6); if(b <= 5 && Math.abs(m.v) <= 3) return { kind:"par", A:LN(m, b), B:LN(m, a) }; } return { kind:"par", A:LN(2, 3), B:LN(2, -1) }; }
  function makePerp(){ const w = S.set.grad === "whole" ? [[1, 1], [2, 1], [3, 1]] : S.set.grad === "frac" ? PG.filter(p => p[1] > 1) : PG, [n, d] = pick(w), m = rat(n * sg(), d); return { kind:"perp", A:LN(m, rnd(-1, 1)) }; }
  function makeKind(){
    for(let i = 0; i < 300; i++){
      const [n, d] = pick(PG.slice(0, 6).filter(p => S.set.grad === "whole" ? p[1] === 1 : S.set.grad === "frac" ? p[1] > 1 : true)), m = rat(n * sg(), d), t = pick(["par", "perp", "perp", "flipped", "minus", "near"]), c1 = rnd(-4, 4), c2 = rnd(-4, 4); if(c1 === c2 && t !== "perp") continue;
      const m2 = t === "par" ? m : t === "perp" ? perpOf(m) : t === "flipped" ? rat(m.d, m.n) : t === "minus" ? rat(-m.n, m.d) : rat(m.n + Math.sign(m.n) * m.d, m.d), A = LN(m, c1), B = LN(m2, c2); if(Math.abs(m2.v) > 4) continue;
      const X = crossOf(A, B); if(X && (Math.abs(X[0]) > 5.5 || Math.abs(X[1]) > 4.5)) continue; return { kind:"kind", t, A, B, flipB:flipOf(B) };
    }
    return { kind:"kind", t:"flipped", A:LN(2, 1), B:LN(rat(1, 2), -2) };
  }
  function makeEqn(){
    for(let i = 0; i < 400; i++){
      const rel = pick(["par", "perp"]), A = makeLine({ f:rel === "perp" ? .25 : .35 }), m = rel === "par" ? A.m : perpOf(A.m), c = rnd(-5, 5), L = LN(m, c); if(Math.abs(A.m.v) > 3 || Math.abs(m.v) > 3 || rel === "par" && c === A.c.v || c === 0) continue;
      const x = pick([1, 2, -1, -2, 3, -3]) * m.d, P = [x, yOf(L, x)]; if(!inWin(P) || Math.abs(x) > 6 || Math.abs(P[1]) > 5 || P[1] === yOf(A, x)) continue; return { kind:"eqn", rel, A, P };
    }
    return { kind:"eqn", rel:"perp", A:LN(2, -1), P:[4, 1] };
  }

  /* ---------------- the first question on each tab, and new ones ---------------- */
  const DEFQ = {
    1:() => ({ tab:1, kind:"chart", op:"sum", v:10 }), 2:() => ({ tab:2, kind:"story", id:"pay", m:25 }), 3:() => ({ tab:3, kind:"up", id:"taxi", m:3, c:4 }),
    4:() => ({ tab:4, kind:"read", L:LN(2, 1) }), 5:() => ({ tab:5, kind:"par", A:LN(2, 3), B:LN(2, -1) })
  };
  const storyOf = q => (q.tab === 2 ? EVERY : START).find(s => s.id === q.id);
  let lastId = "";
  const freshS = list => { const a = list.filter(s => s.id !== lastId), s = pick(a.length ? a : list); lastId = s.id; return s; };
  function makeQ(t, set){
    const m = (k, l) => k === "mix" ? pick(l) : k; let q;
    if(t === 1){ const op = m(set.k1, ["sum", "sum", "diff", "quo", "y", "x", "prod"]); q = { kind:"chart", op, v:pick(OPS[op].vals) }; }
    else if(t === 2){
      const k = m(set.k2, ["story", "story", "story", "down", "plain"]);
      if(k === "plain") q = { kind:"plain", m:pick(set.grad === "whole" ? [2, 3, 4] : [2, 3, 4, .5]) };
      else { const s = freshS(EVERY.filter(s => (s.m[0] < 0) === (k === "down"))); q = { kind:"story", id:s.id, m:pick(s.m) }; }
    }
    else if(t === 3){
      const k = m(set.k3, ["up", "up", "down", "down", "temp", "plain"]);
      if(k === "temp") q = { kind:"temp" };
      else if(k === "plain"){ let L; do L = makeLine({ c:true, no1:true }); while(Math.abs(L.c.v / L.m.v) > 7); q = { kind:"plain", L, flip:flipOf(L) }; }
      else { const s = freshS(START.filter(s => !!s.down === (k === "down"))), p = s.mc ? pick(s.mc) : [pick(s.m), pick(s.c)]; q = { kind:k, id:s.id, m:p[0], c:p[1] }; }
    }
    else if(t === 4){ const k = m(set.k4, ["read", "read", "draw", "draw", "table", "on", "pick"]); if(k === "pick") q = makePick(); else if(k === "on") q = makeOn(); else if(k === "table") q = makeTable(); else { const L = makeLine(k === "draw" ? {} : { c:Math.random() < .85 }); q = { kind:k, L, flip:k === "draw" && flipOf(L) }; } }
    else { const k = m(set.k5, ["par", "perp", "kind", "eqn", "eqn"]); q = k === "par" ? makePar() : k === "perp" ? makePerp() : k === "kind" ? makeKind() : makeEqn(); }
    return Object.assign(q, { tab:t });
  }
  /* everything a question needs that can be worked out from it */
  function derive(q){
    if(q.kind === "chart"){ const o = OPS[q.op], hits = hitsOf(q.op, q.v), L = o.L(q.v); return { o, hits, L, mid:o.mid(q.v), step:q.op === "x" || q.op === "prod" ? null : L.m.v }; }
    if(q.tab === 2){ const s = q.kind === "plain" ? null : storyOf(q), sm = Math.abs(q.m) < 1, X = q.kind === "plain" ? (sm ? 8 : 5) : s.X, a = sm ? 2 : 1; return { s, X, L:LN(rat(q.m, 1), 0), m:q.m, dn:q.m < 0, one:a, big:q.kind === "plain" && sm ? 6 : X >= 6 ? 4 : X === 5 ? 4 : 3 }; }
    if(q.kind === "temp") return { L:LN(rat(9, 5), 32), X:40, zero:-160 / 9 };
    if(q.tab === 3 && q.kind !== "plain"){ const s = storyOf(q), z = q.m < 0 ? -q.c / q.m : null, X = z != null ? Math.ceil(z) + (s.below ? 2 : 1) : s.X, L = LN(q.m, q.c); return { s, L, m:q.m, c:q.c, z, X, n:Math.min(z == null ? X : Math.floor(z), 6), a:X >= 10 ? 5 : 4 }; }
    if(q.kind === "plain") return { L:q.L, xi:r6(-q.L.c.v / q.L.m.v), base:LN(q.L.m, 0) };
    if(q.kind === "read" || q.kind === "draw"){ const L = q.L, m = L.m; let s = 1; if(!inWin([m.d, L.c.v + m.n]) ) s = -1; const P = [s * m.d, r6(L.c.v + s * m.n)], far = [2, 3, -1, -2, -3, 4].map(k => [k * m.d * s, r6(L.c.v + k * m.n * s)]).find(p => inWin(p)) || P; return { L, s, P, far, xi:m.n ? r6(-L.c.v / m.v) : null }; }
    if(q.kind === "table") return { L:q.L, dx:q.xs[1] - q.xs[0], rows:q.xs.map(x => [x, yOf(q.L, x)]) };
    if(q.kind === "on"){ const y = yOf(q.L, q.P[0]); return { L:q.L, y, d:r6(q.P[1] - y), ok:Math.abs(q.P[1] - y) < 1e-9 }; }
    if(q.kind === "pick") return { L:q.L, ok:"ABCD"[q.list.findIndex(l => l.t === "ok")] };
    if(q.kind === "par") return { A:q.A, B:q.B, gap:r6(q.A.c.v - q.B.c.v) };
    if(q.kind === "perp"){ const m2 = perpOf(q.A.m); return { A:q.A, B:LN(m2, q.A.c), P:[0, q.A.c.v] }; }
    if(q.kind === "kind"){ const p = r6(q.A.m.v * q.B.m.v); return { A:q.A, B:q.B, p, ok:eqR(q.A.m, q.B.m) ? "par" : Math.abs(p + 1) < 1e-6 ? "perp" : "no", X:crossOf(q.A, q.B) }; }
    if(q.kind === "eqn"){ const m = q.rel === "par" ? q.A.m : perpOf(q.A.m), B = { m, c:rat(r6(q.P[1] * m.d - m.n * q.P[0]), m.d) }; return { A:q.A, B, X:crossOf(q.A, B) }; }
    return {};
  }
  function okQ(q){
    const big = L => L && !L.k && (Math.abs(L.m.v) > 10 || Math.abs(L.c.v) > 12);
    if([q.L, q.A, q.B].some(big)) return { ok:false, msg:"Use a gradient from −10 to 10 and a start from −12 to 12." };
    if(q.tab === 4 && q.L && q.L.m && q.L.m.n === 0) return { ok:false, msg:"That line is level. Tab 1, y stays the same, is about level lines." };
    if(q.own && q.L && q.L.k) return { ok:false, msg:"That line is upright. Tab 1, x stays the same, is about upright lines." };
    return { ok:true };
  }
  const qSig = q => JSON.stringify(Object.assign({}, q, { own:0 }));
  /* the outcome each question belongs to: [code, words, path?] */
  const STAGE4 = { on:false };
  function outcomeOf(q){
    if(STAGE4.on && q.kind === "table") return ["MA4-LIN-C-01", "Core: plot linear relationships on the Cartesian plane"];
    const A = "MA5-LIN-C-01", B = "MA5-LIN-C-02";
    if(q.tab === 1) return [A, q.op === "y" || q.op === "x" ? "Core: recognise and graph level and upright lines, including the axes" : "Core: recognise and graph equations of straight lines"];
    if(q.tab === 2) return [B, "Core: interpret the gradient; recognise linear relationships in real-life contexts"];
    if(q.tab === 3) return [B, "Core: interpret m and c in y = mx + c, in real-life contexts"];
    if(q.tab === 4) return q.kind === "table" || q.kind === "on" ? [A, q.kind === "on" ? "Core: determine whether a point lies on a line" : "Core: construct tables of values and graph linear relationships"] : [B, "Core: graph y = mx + c, and find a line’s equation from its graph"];
    return q.kind === "par" ? [A, "Core: explain that parallel lines have equal gradients"] : [B, "Core: parallel and perpendicular lines, and their equations"];
  }

  /* ================= relate/stage.js: the step story on a board (shared by the Linear and Non-linear series) =================
     Included inside a tool's own function, after util.js. The tool has already set:
       STORE, TABS, SET0 (its settings), TAG {tab: name}, DEFQ {tab: () => question}
     and supplies these functions (anywhere in the same function):
       derive(q) → R · makeQ(tab, set) · okQ(q) → {ok, msg} · qSig(q)
       stepsFor(add, q, R, set)   adds the steps: add(id, title, tip, { dur, lin, w, ask, say, side, view })
            ask = { q, opts:[[value, words, svg?]], ok, also, why:{value: words}, hold, board }   also: [values] other choices that are right too; hold: the choice is only judged later; board: G.hits on the board answer it too
            w = lines of the working: "html", SENT("a sentence"), { h | sent (or a function), ans, tab, end:show at the end of an even step, gate:"id" show once that question is answered, until:"id" }
            say = "a statement"   side(k, e) → html of a live card   lin: play at an even speed (a walk, a tap)
       sceneRaw(k) → sprites      a pure function of step k and G.e (0 to 1), so Back plays every move in reverse
       cardParts() → { t, s, slot, fig, note, ic }   the question card (ic: its own picture in the corner, 24 × 24 lines)
       onAct(act, value)          a button on a card (votes are handled here)
       onVote(id, value, first)   if the tool has one: a choice was made on step id (first: for the first time), so the board can show the answer
       liveOn(), handDown(p, e), handMove(p, e), handUp(), handOver(p) → cursor class   hands on the board
       runStep(dt)                while S.run is set, called every frame with the milliseconds gone; return false to stop
       dynText(key) → html        text inside a card that changes while something runs (data-dyn="key")
       canOwn(tab), ownForm(tab) → { title, html, note }, ownWire(tab), ownParse(tab) → { q } or { err }
       paintRows(tab)             which settings show
       onDraw()                   if the tool has one: called each time the board has been drawn (a table laid over the board, as in Same Graph, Different Story)
     ================= */
  const S = { set:Object.assign({ tab:TABS[0] }, SET0), q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, run:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- the steps ---------------- */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  const curId = () => idAt(S.step);
  function buildSteps(){
    const st = [], add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    stepsFor(add, S.q, S.R, S.set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i }, typeof x === "string" ? { h:x } : x))));
  }
  /* the words under the board: a held choice is judged when the step with verdict:"pred" is reached */
  const tipOf = s => typeof s.tipNow === "function" ? NB(s.tipNow()) : s.tip;

  /* ---------------- the board: sizes, colours ---------------- */
  const G = { W:800, H:500, u:16, e:1, card:false, wide:true, cw:280, hits:[], handles:[] };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", grid:"#e2e8f0", gridS:"#eef2f7",
    ans:"#15803d", unk:"#db2777", red:"#dc2626", start:"#1d4ed8", step:"#c2410c", stepF:"rgba(249,115,22,.16)", times:"#6d28d9", teal:"#0d9488", tealD:"#0f766e", water:"#0284c7", waterD:"#0369a1", live:"#7c3aed", hi:"#fef08a" };
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; _{2} below the line, as in log_{2}; ~x~ italic; √{21} a root */
  const CC = { b:COL.start, o:COL.step, p:COL.times, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.tealD, r:COL.red, w:COL.waterD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(280, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    if(W !== G.W || H !== G.H || fz !== G.fz) REST.clear();
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);
    G.wide = false; G.cw = 0;
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const CODE = /^\[[bopegmktrw]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup === -1){ out += `<tspan dy="${up ? ".68em" : ".2em"}" font-size=".66em"${col ? ` fill="${CC[col]}"` : ""}${/~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan><tspan dy="-.132em">\u200b</tspan>`; up = false; }
      else if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}${!it && /~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "_" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), -1); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      if(c === "√" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i), f = col ? ` fill="${CC[col]}"` : ""; out += `<tspan${up ? ` dy=".317em"` : ""}${f} style="font-family:var(--uiFont)">√</tspan><tspan${f} style="text-decoration:overline">${esc(src.slice(i + 2, j))}</tspan>`; up = false; i = j + 1; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "").replace(/√\{([^}]*)\}/g, "√$1");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/[\^_]\{[^}]*\}/g, ""), sup = (plain(s).match(/[\^_]\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      MC.font = `${ui ? 850 : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100;
      if(!(w1 > 0)) w1 = main.length * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- sprite makers (screen points) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const plS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:3, o:1, z:1 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const linS = (k, p, q, c, o) => Object.assign({ t:"lin", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.4, h0:false, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3 }, o || {});
  const hdlS = (k, p, c, r) => ({ t:"hdl", k, x:p[0], y:p[1], r:r || G.u * .6, c:c || COL.step, o:1, z:4 });
  const dotS = (k, p, c, r, o) => Object.assign({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:3 }, o || {});
  const rawS = (k, svg, o) => Object.assign({ t:"raw", k, svg, o:1, z:1 }, o || {});

  /* ---------------- labels never collide ----------------
     A label may have other places to go (alts); the first free one is taken. While a step plays, a label glides from the
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it.
     One with drop:true is left out when every place it could go is taken: for a label the page says somewhere else too. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), dx = s.a === "start" ? w / 2 : s.a === "end" ? -w / 2 : 0, xc = s.x + dx;
    const x = clamp(xc, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .24), p = s.bg ? fs * .3 : 0;
    return { x:x - dx, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [], lines = [], nums = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if((s.t === "ln" || s.t === "lin") && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u && s.sw >= 1.8) lines.push(s);
      if(s.t === "pl" && !s.soft) for(let i = 1; i < s.pts.length; i++){ const a = s.pts[i - 1], b = s.pts[i]; lines.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1] }); }
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
      if(s.keep) placed.push(s.keep);
      if(s.lines) lines.push(...s.lines);
      if(s.t === "nums") s.list.forEach(n => { const w = txW(n.h, s.fs), x = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), g = s.fs * .3; nums.push({ x0:x - g, x1:x + w + g, y0:n.y - s.fs * .55, y1:n.y - 1 }); });
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && liveOn();
    T.forEach(s => { if(s.fix) placed.push(boxOf(s)); });
    const F = T.filter(s => !s.fix).sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    F.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0);
        if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.x0 < G.rc.x0 - 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 160;
        placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; });
        lines.forEach(q => { if(onLine(q, b)) score += 14; });
        nums.forEach(q => { if(hitB(q, b)) score += 9; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000; if(s.bad && s.drop) s.o = 0;
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending the step before into this one ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now.
     fi / fo on a sprite: when it fades in or out */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k)), O = s => s.o == null ? 1 : s.o;
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4);
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h && !l.own){
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls, bg:l.bg, a:l.a });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (l.t === "pg" && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(l.t === "tx" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  /* a step at rest, kept until something changes */
  const REST = new Map();
  function sceneAt(k){
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;
    /* an evenly played step still fades its new parts in quickly */
    return blend(A, B, L, ST[k].lin ? seg(e, 0, ST[k].lin === true ? .25 : ST[k].lin) : e);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(x)} ${f1(y)})"` : "";
    const t = tsp(h), T = (k, col) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${k ? " halo" : ""}" fill="${col || c}" opacity="${op.toFixed(3)}"${tr}>${t}</text>`;
    /* in several parts, such as f(x): the white edge of one part would cover the end of the one before, so all the edges go down first */
    return halo && t.indexOf("<tspan", 1) > 0 ? T(1, "#fff") + T(0) : T(halo);
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "pl": return !s.pts || s.pts.length < 2 ? "" : `<polyline points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linejoin="round" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 1) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = Math.min(u * .56, L * .5), w = hl * .46;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        const i0 = s.h0 === false ? 0 : hl * .8, i1 = s.h1 === false ? 0 : hl * .8;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * i0)}" y1="${f1(s.y1 + d[1] * i0)}" x2="${f1(s.x2 - d[0] * i1)}" y2="${f1(s.y2 - d[1] * i1)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>${i1 ? tip(s.x2, s.y2, 1) : ""}${i0 ? tip(s.x1, s.y1, -1) : ""}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || s.c}" stroke="${s.fill ? s.c : "#fff"}" stroke-width="${s.fill ? 2.6 : 1.8}" ${op}/>`;
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink, a = s.a || "middle";
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bg && s.h){ const b = boxOf(s); bg = `<rect x="${f1(b.x0)}" y="${f1(b.y0 - fs * .04)}" width="${f1(b.x1 - b.x0)}" height="${f1(b.y1 - b.y0 + fs * .08)}" rx="${f1(fs * .34)}" fill="${s.bg}" stroke="${s.bc || "none"}" stroke-width="1.4" ${op}/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h) return bg + oneText(s.x, s.y, s.h2, fs, a, cls, c, o * (1 - seg(s.mix, 0, .5)), !s.bg, s.rot) + oneText(s.x, s.y, s.h || "", fs, a, cls, c, o * seg(s.mix, .5, 1), !s.bg, s.rot);
        return bg + oneText(s.x, s.y, s.h, fs, a, cls, c, o, !s.bg && s.halo !== false, s.rot);
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
      /* axis numbers: one gives way while a little label (fix and bg) or a pill (hide) sits on it */
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
    }
    return "";
  }
  let lastSvg = "", chips = [];
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one.
     A tool can set G.numGap below 0, so that a number gives way before a label touches it (it is 2 when nothing is said) */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : G.numGap == null ? 2 : G.numGap; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    chips = chipsOf(sp);
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.sp = sp; G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: questions, statements, live cards ---------------- */
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body, cls) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, cls == null ? "sayC" : cls) } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  /* a question can have more than one right answer (also) */
  const rightA = (a, v) => v === a.ok || !!(a.also && a.also.includes(v));
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : rightA(a, o) ? " ok" : o === v ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${rightA(a, v) ? " good" : ""}">${NB(a.why[v])}</div>` : "";
      out.push(sayIt("ask", a.q, body + (G.wide ? why : ""), ""));
    }
    else if(st.side) out.push({ key:st.sideKey || "side", place:"side", live:true, html:cardWrap(st.side(k, e)) });
    else if(st.say) out.push(sayIt("say", "", `<div class="sayT">${NB(typeof st.say === "function" ? st.say() : st.say)}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : easeOf(k)(S.pr), quick = ST[k] && ST[k].lin;
    const now = ovFor(k, prog), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [], same = (x, o) => x.key === o.key && (x.html === o.html || x.live && o.live);
    now.forEach(o => { const w = was.find(x => same(x, o)); want.push([o, w ? 1 : quick ? seg(prog, .02, .1) : seg(prog, .35, 1), o.key]); });
    was.forEach(o => { if(!now.some(x => same(x, o))) want.push([o, 1 - (quick ? seg(prog, 0, .06) : seg(prog, 0, .35)), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        /* a button that was pressed keeps the focus when its card is painted again */
        const f = el.contains(document.activeElement) ? document.activeElement : null, fk = f && f.dataset ? [f.dataset.act, f.dataset.v] : null;
        el.innerHTML = o.html; el.dataset.sig = o.html; el.fitId = "";
        if(fk && fk[0]){ const n = [...el.querySelectorAll("[data-act]")].filter(x => x.dataset.act === fk[0]), m = n.find(x => x.dataset.v === fk[1]) || n[0]; if(m && !m.disabled) m.focus({ preventScroll:true }); }
      }
      const style = o.place === "top" ? `left:6px;right:6px;top:${(u * .3).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:6px;right:6px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
      el.querySelectorAll("[data-dyn]").forEach(d => { const h = dynText(d.dataset.dyn, d); if(h != null && d.dataset.now !== h){ d.innerHTML = h; d.dataset.now = h; } });
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  /* room for what sits beside the picture: the right-hand column on a wide board, a strip on a narrow one */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 12).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .7; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 }; const r = {};
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/graph.js: axes, lines, steps and the record table (shared by the Linear and Non-linear series) =================
     A plot is a box on the board (px) and a window on the graph (units). Its height lines up with whatever stands beside it. */
  function plotF(box, win){
    const sx = box.w / (win.x1 - win.x0), sy = box.h / (win.y1 - win.y0);
    const X = x => box.x + (x - win.x0) * sx, Y = y => box.y + box.h - (y - win.y0) * sy;
    return Object.assign({}, box, win, { sx, sy, X, Y, P:p => [X(p[0]), Y(p[1])], ix:px => win.x0 + (px - box.x) / sx, iy:py => win.y0 + (box.y + box.h - py) / sy, R:box.x + box.w, B:box.y + box.h });
  }
  /* between two plots: the box and the window both glide */
  const mixF = (A, B, e) => plotF({ x:lerp(A.x, B.x, e), y:lerp(A.y, B.y, e), w:lerp(A.w, B.w, e), h:lerp(A.h, B.h, e) }, { x0:lerp(A.x0, B.x0, e), x1:lerp(A.x1, B.x1, e), y0:lerp(A.y0, B.y0, e), y1:lerp(A.y1, B.y1, e) });
  const STEPL = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  /* the smallest step whose numbers are at least minPx apart; only = the steps allowed (minutes: 5, 10, 15, 30, 60) */
  const stepFor = (per, minPx, only) => (only || STEPL).find(s => s * per >= minPx - 1e-9) || (only || STEPL)[(only || STEPL).length - 1];
  const ticks = (lo, hi, st) => { const a = []; for(let i = Math.ceil(lo / st - 1e-9); i * st <= hi + 1e-9; i++) a.push(r6(i * st)); return a; };
  /* the axes: o = { xg, yg grid steps, xl, yl number steps (0 = none), xf, yf number → words, xt, yt titles, ytx where the upright title starts,
     gx how much of the time axis has been drawn (0 to 1), gy, o opacity, key }. If the window goes below 0, the axis crosses inside it. */
  function axesS(sp, F, o){
    const u = G.u, fs = o.fs || u * .82, key = o.key || "", gx = o.gx == null ? 1 : o.gx, gyo = (o.gy == null ? 1 : o.gy).toFixed(2), R = lerp(F.x, F.R, gx), op = o.o == null ? 1 : o.o, by = F.y0 < -1e-9 ? F.Y(0) : F.B, bx = F.x0 < -1e-9 ? F.X(0) : F.x, inX = by < F.B - 1, inY = bx > F.x + 1, list = []; let h = "";
    const num = (x, y, a, w, halo) => { list.push({ x, y, a, h:w, halo }); };
    if(gx > .002){
      let m = "";
      ticks(F.x0, F.x1, o.xg).forEach(x => { if(F.X(x) <= R + .5) m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; });
      ticks(F.y0, F.y1, o.yg).forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(R)}`; });
      h += `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`;
      if(o.xl) ticks(F.x0, F.x1, o.xl).forEach(x => { const px = F.X(x); if(px <= R + .5 && !((o.x0off || inX || inY) && x === 0)) num(px, by + fs * 1.2, "middle", o.xf ? o.xf(x) : vs(x), inX); });
      h += `<path d="M${f1(F.x)} ${f1(by)}H${f1(R + u * .55 * gx)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round"/>`;
      if(gx > .98) h += `<path d="M${f1(F.R + u * .85)} ${f1(by)}l${f1(-u * .42)} ${f1(-u * .22)}v${f1(u * .44)}z" fill="${COL.line}"/>`;
    }
    if(o.gy !== 0){
      if(o.yl) ticks(F.y0, F.y1, o.yl).forEach(y => { if(y === 0 && (o.y0off || inY)) return; num(bx - u * .4, F.Y(y) + fs * .34, "end", o.yf ? o.yf(y) : vs(y), true); });
      h += `<path d="M${f1(bx)} ${f1(F.B)}V${f1(F.y - u * .3)}" stroke="${COL.line}" stroke-width="2" stroke-linecap="round" opacity="${gyo}"/>`;
      h += `<path d="M${f1(bx)} ${f1(F.y - u * .62)}l${f1(-u * .22)} ${f1(u * .42)}h${f1(u * .44)}z" fill="${COL.line}" opacity="${gyo}"/>`;
    }
    sp.push(rawS("axes" + key, h, { z:0, o:op }), { t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    const ts = o.ts || Math.min(u * .84, 17);
    if(o.xt) sp.push(txS("xt" + key, (F.x + F.R) / 2, F.B + (inX ? fs * .3 : fs * 1.2) + ts * 1.42 + u * .22, o.xt, { cls:"ui", fs:ts, c:o.xc || COL.line, o:op * seg(gx, .4, 1), fix:true, z:2 }));
    if(o.yt) sp.push(txS("yt" + key, o.ytx == null ? F.x - u * .3 : o.ytx, F.y - u * .95, o.yt, { cls:"ui", fs:ts, c:o.yc || COL.line, a:"start", o:op * (o.gy == null ? 1 : o.gy), fix:true, z:2 }));
  }
  /* how wide the numbers up the side are */
  const sideW = (y0, y1, yl, yf, fs) => Math.max(0, ...ticks(y0, y1, yl).map(y => txW(yf ? yf(y) : vs(y), fs || G.u * .82)));
  /* a friendly step so that there are at most n squares: 1, 2, 5, 10, … */
  const stepMax = (range, n) => STEPL.find(s => range / s <= n + 1e-9) || STEPL[STEPL.length - 1];
  /* points along a function (or the corners of a broken line), as board points */
  const alongF = (F, f, a, b, n) => { const P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); P.push(F.P([x, f(x)])); } return P; };
  /* across, then up (or down): the step from one point to the next. o = { ax, ay words, c, o, fill, lx where the words go } */
  function stepS(sp, key, F, p, q, o){
    o = o || {}; if(o.ax && o.ay != null && Math.abs(q[1] - p[1]) < 1e-9) o = Object.assign({}, o, { ax:`${o.ax}, ${o.ay}`, ay:null });   /* no rise: both on one label */
    const u = G.u, A = F.P(p), C = F.P([q[0], p[1]]), B = F.P(q), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .9, up = q[1] >= p[1];
    if(o.fill !== false && Math.abs(q[1] - p[1]) > 1e-9) sp.push(pgS(key + "f", [A, C, B], { fill:c === COL.step ? COL.stepF : c + "24", o:op, z:1 }));
    sp.push(lnS(key + "x", A, C, c, { sw:o.sw || 2.2, o:op, z:2 })); if(Math.abs(q[1] - p[1]) > 1e-9) sp.push(lnS(key + "y", C, B, c, { sw:o.sw || 2.2, o:op, z:2 }));
    /* the across label of a step that sits on the axis goes over the axis numbers, on its own little label */
    if(o.ax && up && Math.abs(A[1] - (F.y0 < 0 ? F.Y(0) : F.B)) < 2) sp.push(txS(key + "a", (A[0] + C[0]) / 2, A[1] + u * 1.02, o.ax, { fs, c, o:op, bg:c === COL.step ? "#ffedd5" : "#f1f5f9", own:true, fix:true, z:4 }));
    else if(o.ax) sp.push(txS(key + "a", (A[0] + C[0]) / 2, up ? A[1] + fs * 1.02 : A[1] - fs * .42, o.ax, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * .4 : A[1] + fs * 1.02 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] + fs * 2.1 : A[1] - fs * 1.5 }, { x:(A[0] + C[0]) / 2, y:up ? A[1] - fs * 1.5 : A[1] + fs * 2.1 }] }));
    if(o.ay != null){ const w = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34; sp.push(txS(key + "b", C[0] + w / 2 + fs * .42, y, o.ay, { fs, c, o:op, pri:o.pri || 4, alts:[{ x:C[0] - w / 2 - fs * .42, y }, { x:C[0] + w / 2 + fs * .42, y:y - fs * 1.1 }, { x:C[0] + w / 2 + fs * .42, y:y + fs * 1.1 }, { x:B[0] - w / 2 - fs * .3, y:B[1] - fs * .55 }, { x:C[0] - w / 2 - fs * .42, y:y + fs * 1.6 }, { x:C[0] + w / 2 + fs * .42, y:Math.min(A[1], B[1]) - fs * 1.1 }, { x:C[0], y:Math.min(A[1], B[1]) - fs * .75 }, { x:C[0], y:Math.max(A[1], B[1]) + fs * 1.25 }, { x:C[0] - w / 2 - fs * 1.5, y:y - fs * .3, pen:4 }, { x:C[0] - w / 2 - fs * 2.2, y, pen:6 }] })); }
  }
  /* a number picked out on the upright axis, as a pill: a line running into a plain 2 could be read as −2 */
  function ynumS(sp, F, y, tx, c, o){
    const u = G.u, fs = u * .86, w = txW(tx, fs, "ui");
    sp.push(txS("ynum", (F.x0 < -1e-9 ? F.X(0) : F.x) - u * .66 - w / 2, F.Y(y) + fs * .35, tx, Object.assign({ fs, c:"#fff", bg:c, own:true, fix:true, z:4, cls:"ui" }, o)));
  }
  /* a marker to drag along the axis below a graph: a pill with its value, pointing at the axis */
  function pillS(sp, key, x, y, tx, c, up){   /* up: the marker sits above the axis and points down at it */
    const u = G.u, fs = u * .92, w = txW(tx, fs, "ui") + u * 2.1, h = u * 1.36, t = up ? y - u * .24 - h : y + u * .24, px = clamp(x, w / 2 + 3, G.W - w / 2 - 3), m = t + h / 2, a = u * .24, ar = (z, d) => `M${f1(z + d * a * .5)} ${f1(m - a)}L${f1(z - d * a * .7)} ${f1(m)}L${f1(z + d * a * .5)} ${f1(m + a)}`;
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y + (up ? u * .06 : -u * .06))}l${f1(u * .34)} ${f1(up ? -u * .42 : u * .42)}h${f1(-u * .68)}z" fill="${c}"/><rect x="${f1(px - w / 2)}" y="${f1(t)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="${c}" stroke="#fff" stroke-width="2"/><path d="${ar(px - w / 2 + u * .55, 1)}${ar(px + w / 2 - u * .55, -1)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><text x="${f1(px)}" y="${f1(m + fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="#fff">${esc(tx)}</text>`, { z:4, hide:{ x0:px - w / 2 - 3, x1:px + w / 2 + 3, y0:t, y1:t + h } }));
  }
  /* a small graph with no numbers, for choosing: o = { win:[x1, y1], lines:[{ pts | f, a, b, c, dash }], extra } in graph units */
  function miniGraph(o){
    const W = 134, H = 88, l = 22, r = 8, t = 9, b = 12, X = x => l + (W - l - r) * x / o.win[0], Y = y => H - b - (H - t - b) * y / o.win[1], p1 = v => v.toFixed(1);
    let h = `<path d="M${l} ${t - 4}V${H - b}H${W - r + 4}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    (o.lines || []).forEach(L => {
      const P = L.pts || (() => { const a = []; for(let i = 0; i <= 30; i++){ const x = lerp(L.a, L.b, i / 30); a.push([x, L.f(x)]); } return a; })();
      h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.2}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`;
      if(L.arrow){ const q = P[P.length - 1], p = P[P.length - 2], a = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])), z = 6; h += `<path d="M${p1(X(q[0]) + Math.cos(a) * 3)} ${p1(Y(q[1]) + Math.sin(a) * 3)}L${p1(X(q[0]) - Math.cos(a - .5) * z)} ${p1(Y(q[1]) - Math.sin(a - .5) * z)}L${p1(X(q[0]) - Math.cos(a + .5) * z)} ${p1(Y(q[1]) - Math.sin(a + .5) * z)}Z" fill="${L.c || "#334155"}"/>`; }
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}${o.extra ? o.extra(X, Y) : ""}</svg>`;
  }
  /* the record: rows [x, y], the step from each row to the next written between them. o = { hx, hy heads, upto rows shown, on the row lit, st step → words or null, z a step of nothing is grey } */
  function recTable(rows, o){
    const n = o.upto == null ? rows.length : o.upto;
    return `<table class="rec"><tr><th>${o.hx}</th><th>${o.hy}</th><th></th></tr>` + rows.map((r, i) => {
      const st = i && o.st ? o.st(r, rows[i - 1], i) : null;
      return `<tr class="${i >= n ? "off" : i === o.on ? "on" : ""}"><td>${r[2] != null ? r[2] : vs(r[0])}</td><td class="${i === 0 && o.start ? "s0" : ""}">${r[3] != null ? r[3] : vs(r[1])}</td><td class="st">${st ? `<span class="${st.z ? "z" : ""}">${st.h}</span>` : ""}</td></tr>`;
    }).join("") + `</table>`;
  }
  /* a graph for the question card: o = { W, H, win:[x0, x1, y0, y1], xg, yg, xl, yl, xf, yf, xt, yt, lines:[{ pts | f, a, b, c, dash, sw }], dots:[[x, y, colour]], extra(X, Y), alt } */
  function cardGraph(o){
    const W = o.W || 460, H = o.H || 236, [x0, x1, y0, y1] = o.win, yf = o.yf || (v => vs(v)), xf = o.xf || (v => vs(v)), fs = 12.5, lab = Math.max(1, ...ticks(y0, y1, o.yl || o.yg).map(y => String(yf(y)).length)), l = 14 + lab * 7.6, t = o.yt ? 30 : 12, r = 16, b = o.xt ? 42 : 26;
    const X = x => l + (x - x0) / (x1 - x0) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), p1 = v => v.toFixed(1), tx = (x, y, a, s, c, z) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || fs}" text-anchor="${a}" fill="${c || "#64748b"}">${s}</text>`; let h = "", m = "";
    ticks(x0, x1, o.xg).forEach(x => { m += `M${p1(X(x))} ${p1(Y(y0))}V${p1(Y(y1))}`; }); ticks(y0, y1, o.yg).forEach(y => { m += `M${p1(X(x0))} ${p1(Y(y))}H${p1(X(x1))}`; });
    h += `<path d="${m}" stroke="#e2e8f0" fill="none"/>`; ticks(x0, x1, o.xl || o.xg).forEach(x => { h += tx(X(x), Y(y0) + 17, "middle", xf(x)); }); ticks(y0, y1, o.yl || o.yg).forEach(y => { h += tx(X(x0) - 7, Y(y) + 4.4, "end", yf(y)); });
    h += `<path d="M${p1(X(x0))} ${p1(Y(y1) - 5)}V${p1(Y(y0))}H${p1(X(x1) + 7)}" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round"/>`;
    (o.lines || []).forEach(L => { const P = L.pts || Array.from({ length:49 }, (_, i) => { const x = lerp(L.a == null ? x0 : L.a, L.b == null ? x1 : L.b, i / 48); return [x, L.f(x)]; }); h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${L.c || "#334155"}" stroke-width="${L.sw || 3.8}" stroke-linecap="round" stroke-linejoin="round"${L.dash ? ` stroke-dasharray="${L.dash}"` : ""}/>`; });
    (o.dots || []).forEach(d => { h += `<circle cx="${p1(X(d[0]))}" cy="${p1(Y(d[1]))}" r="${d[3] || 5}" fill="${d[2]}" stroke="#fff" stroke-width="1.6"/>`; });
    if(o.xt) h += tx((X(x0) + X(x1)) / 2, H - 5, "middle", o.xt, "#334155", 13.5); if(o.yt) h += tx(4, 14, "start", o.yt, "#334155", 13.5);
    if(o.extra) h += o.extra(X, Y);
    return `<svg class="qFig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || "A graph"}">${h}</svg>`;
  }


  /* ================= relate/plane.js: the number plane, 1 unit the same length both ways (shared by the Linear and Non-linear series) =================
     After util.js, stage.js and graph.js.
       winOf(points, o)          a window that holds the points and, when it can, zero.  o = { pad, zero:false, min:[w, h], side:[w, W] room at the left and right for a name w pixels wide on a board W wide }
       planeF(box, win)          a plot (graph.js) whose window is widened to fill the box, so a square is square; F.s = pixels for 1
       planeMix(A, B, e)         between two of them
       planeS(sp, F, o)          the grid, the axes, their numbers and names.  o = { key, o, min smallest step, uneq the two axes may have different scales, axes:false, nums:false, chips }
       ptS(sp, key, F, p, o)     a point and its name, the words on the side given by o.off.  o = { n, h words, c, r, gap, off:[x, y], fs, o, pri, z }
       triS(sp, key, F, p, q, o) across from p, then up to q: the right-angled triangle.  o = { ax, ay words, c, fill, sw, fs, o, pri, mark:false, t 0 to 1 draws it }
       intS(sp, key, F, p, q, o) the interval from p to q
       chipS(sp, key, F, i, v, words, c, o)  something marked on an axis · axAt(F) where the axes are · rayEnd(F, p, m, dir) a line as far as the edge
       snapP(F, px, g)           the point of the grid nearest a place on the board
       ringS(sp, key, F, c, r, col, o)  a circle, only the part of it that is on the plane */
  function winOf(P, o){
    o = o || {}; const pad = o.pad == null ? 1.5 : o.pad, xs = P.map(p => p[0]), ys = P.map(p => p[1]), mn = o.min || [6, 5];
    const ax = a => { let lo = Math.min(...a), hi = Math.max(...a); if(o.zero !== false){ const l0 = Math.min(lo, 0), h0 = Math.max(hi, 0); if(h0 - l0 <= Math.max(13, 2.2 * (hi - lo))){ lo = l0; hi = h0; } } return [lo - pad, hi + pad]; };
    const X = ax(xs), Y = ax(ys), side = o.side ? (() => { const r = X[1] - X[0] - 2 * pad, bw = o.side[1]; return clamp(o.side[0] * r / Math.max(bw * .3, bw - 2 * o.side[0]), pad, 3.4) - pad; })() : 0, g = (a, m) => { const d = m - (a[1] - a[0]); if(d > 0){ a[0] -= d / 2; a[1] += d / 2; } }; X[0] -= side; X[1] += side; g(X, mn[0]); g(Y, mn[1]);
    return { x0:X[0], x1:X[1], y0:Y[0], y1:Y[1] };
  }
  function planeF(box, w){
    const s = Math.min(box.w / (w.x1 - w.x0), box.h / (w.y1 - w.y0)), ex = box.w / s - (w.x1 - w.x0), ey = box.h / s - (w.y1 - w.y0), ax = w.ax == null ? .5 : w.ax, ay = w.ay == null ? .5 : w.ay;
    const F = plotF(box, { x0:w.x0 - ex * ax, x1:w.x1 + ex * (1 - ax), y0:w.y0 - ey * ay, y1:w.y1 + ey * (1 - ay) }); F.s = F.sx; return F;
  }
  const planeMix = (A, B, e) => { const F = mixF(A, B, e); F.s = F.sx; return F; };
  /* where the axes are drawn: at 0, or along the edge when 0 is off the plane */
  function axAt(F, fs){
    const u = G.u; fs = fs || clamp(u * .8, 10.5, 21); const wide = Math.max(...[F.x0, F.x1, F.y0, F.y1].map(v => txW(vs(Math.round(v)), fs))) + fs * .75;
    return { fs, wide, ay:clamp(F.Y(0), F.y + fs * .5, F.B - fs * 1.5), ax:clamp(F.X(0), F.x + wide + u * .1, F.R - fs * .5) };
  }
  function planeS(sp, F, o){
    o = o || {}; const u = G.u, key = o.key || "", { fs, wide, ax, ay } = axAt(F, o.fs), op = o.o == null ? 1 : o.o, s = F.sx, L = STEPL.filter(z => z >= (o.min == null ? 1 : o.min) - 1e-9), gOf = s => L.find(z => z * s >= 12.5) || L[L.length - 1], g = gOf(s);
    /* the two axes may have different scales (uneq): then each has its own steps. With one scale they always share them */
    const nOf = (s, g) => L.find(z => z >= g && z * s >= Math.max(wide, fs * 1.75)) || g, n = nOf(s, g), sy = F.sy, uq = o.uneq && Math.abs(sy / s - 1) > 1e-6, gy = uq ? gOf(sy) : g, ny = uq ? nOf(sy, gy) : n, inX = F.y0 < 0 && F.y1 > 0, inY = F.x0 < 0 && F.x1 > 0;
    const z = u * .24; let m = "", M = "", h = "";
    ticks(F.x0, F.x1, g).forEach(x => { const d = `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; if(g > 1 || Math.abs(x / 5 - Math.round(x / 5)) > 1e-6 || s > 26) m += d; else M += d; });
    ticks(F.y0, F.y1, gy).forEach(y => { const d = `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; if(gy > 1 || Math.abs(y / 5 - Math.round(y / 5)) > 1e-6 || sy > 26) m += d; else M += d; });
    h += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="${o.paper || "#fff"}"/><path d="${m}" stroke="${o.grid || COL.grid}" stroke-width="1" fill="none"/>${M ? `<path d="${M}" stroke="#cbd5e1" stroke-width="1" fill="none"/>` : ""}<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" rx="${f1(u * .5)}" fill="none" stroke="#dbe3ee" stroke-width="1.6"/>`;
    if(o.axes !== false){
      const hd = (x, y, dx, dy) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - dx * z * 1.9 + dy * z)} ${f1(y - dy * z * 1.9 + dx * z)}L${f1(x - dx * z * 1.9 - dy * z)} ${f1(y - dy * z * 1.9 - dx * z)}Z" fill="${COL.line}"/>`, i = u * .22;
      h += `<path d="M${f1(F.x + i + z)} ${f1(ay)}H${f1(F.R - i - z)}M${f1(ax)} ${f1(F.B - i - z)}V${f1(F.y + i + z)}" stroke="${COL.line}" stroke-width="${f1(clamp(u * .11, 1.6, 2.6))}" fill="none"/>` + hd(F.R - i, ay, 1, 0) + hd(ax, F.y + i, 0, -1) + (inY ? hd(F.x + i, ay, -1, 0) : "") + (inX ? hd(ax, F.B - i, 0, 1) : "");
    }
    /* names keep off the axes when they can (lines: see declutter in stage.js) */
    sp.push(rawS("plane" + key, h, { z:0, o:op, lines:o.axes === false ? null : [{ x1:F.x, y1:ay, x2:F.R, y2:ay }, { x1:ax, y1:F.y, x2:ax, y2:F.B }] }));
    if(o.axes === false) return;
    if(o.nums !== false){
      const list = [], num = (x, y, a, t) => list.push({ x, y, a, h:t, halo:true }), e = u * .75;
      ticks(F.x0, F.x1, n).forEach(x => { const p = F.X(x); if(Math.abs(x) > 1e-9 && p > F.x + e && p < F.R - e * 1.5) num(p, ay + fs * 1.18, "middle", vs(x)); });
      ticks(F.y0, F.y1, ny).forEach(y => { const p = F.Y(y); if(Math.abs(y) > 1e-9 && p > F.y + e * 1.3 && p < F.B - e * .7) num(ax - u * .34, p + fs * .35, "end", vs(y)); });
      if(inX && inY) num(ax - u * .3, ay + fs * 1.18, "end", "0");
      sp.push({ t:"nums", k:"nums" + key, list, fs, o:op, z:0 });
    }
    if(o.names !== false) sp.push(txS("axx" + key, F.R - u * .62, ay - u * .5, "x", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }), txS("axy" + key, ax + u * .62, F.y + u * .95, "y", { fs:fs * 1.15, c:COL.line, cls:"mt it", o:op, fix:true, z:2 }));
  }
  /* the places round a point for its name, the side away from the picture first */
  const DIR8 = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]].map(d => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; });
  function roundP(P, w, fs, r, off){
    const l = Math.hypot(off[0], off[1]) || 1, a = [off[0] / l, off[1] / l], g0 = r + fs * .24;
    /* the second time round is one row further out: only for a place where every near one is taken */
    return [0, 1].flatMap(k => DIR8.map(d => { const g = g0 + k * fs * 1.1; return { x:P[0] + d[0] * (Math.abs(d[0]) > .9 ? 1 : Math.abs(d[0]) > .1 ? 1.2 : 0) * g + Math.sign(Math.abs(d[0]) > .1 ? d[0] : 0) * w / 2, y:P[1] + d[1] * (Math.abs(d[1]) > .9 ? 1 : 1.2) * (g + fs * .42) + fs * .34, pen:(1 - d[0] * a[0] - d[1] * a[1]) * 5 + k * 30 }; })).sort((p, q) => p.pen - q.pen);
  }
  function ptS(sp, key, F, p, o){
    o = o || {}; const u = G.u, P = F.P(p), r = o.r || u * .34, fs = o.fs || u * 1.02, op = o.o == null ? 1 : o.o, h = o.h != null ? o.h : o.n;
    sp.push(dotS(key, P, o.c || COL.ink, r, { z:o.z || 4, o:op }));
    if(h){ const C = roundP(P, txW(h, fs, o.cls), fs, r + (o.gap || 0), o.off || [0, -1]), t = Object.assign({ fs, c:o.c || COL.ink, o:op * (o.lo == null ? 1 : o.lo), pri:o.pri || 7, alts:C.slice(1), z:4 }, o.cls ? { cls:o.cls } : {}); sp.push(txS(key + "t", C[0].x, C[0].y, h, t)); }
  }
  const intS = (sp, key, F, p, q, o) => sp.push(plS(key, [F.P(p), F.P(q)], (o && o.c) || COL.line, Object.assign({ sw:Math.max(3.6, G.u * .24), z:2 }, o || {})));
  function triS(sp, key, F, p, q, o){
    o = o || {}; const u = G.u, A = F.P(p), B = F.P(q), C = F.P([q[0], p[1]]), c = o.c || COL.step, op = o.o == null ? 1 : o.o, fs = o.fs || u * .98, sw = o.sw || Math.max(2.6, u * .17), w = Math.abs(C[0] - A[0]), h = Math.abs(C[1] - B[1]), oy = C[1] >= B[1] ? 1 : -1, ox = C[0] >= A[0] ? 1 : -1, pri = o.pri || 6, m = Math.min(u * .58, w * .26, h * .26), t = o.t == null ? 1 : o.t, tx = clamp(t / .5, 0, 1), ty = clamp((t - .46) / .46, 0, 1), fx = t < 1 ? { fi:[0, .01] } : {}, lo = (a, b) => op * (t < 1 ? seg(t, a, b) : 1);
    if(o.fill !== false && w > 1 && h > 1) sp.push(Object.assign(pgS(key + "f", [A, C, B], { fill:o.fillc || (c === COL.step ? COL.stepF : c + "20"), o:lo(.85, 1), z:1 }), fx));
    if(w > .5 && tx > 0) sp.push(lnS(key + "x", A, lerp2(A, C, tx), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:Math.min(A[0], C[0]), x1:Math.max(A[0], C[0]), y0:C[1] - 3, y1:C[1] + 3 } }, fx))); if(h > .5 && ty > 0) sp.push(lnS(key + "y", C, lerp2(C, B, ty), c, Object.assign({ sw, o:op, z:2, dash:o.dash, hide:{ x0:C[0] - 3, x1:C[0] + 3, y0:Math.min(C[1], B[1]), y1:Math.max(C[1], B[1]) } }, fx)));
    if(o.mark !== false && m > 3) sp.push(plS(key + "m", [[C[0] - ox * m, C[1]], [C[0] - ox * m, C[1] - oy * m], [C[0], C[1] - oy * m]], c, Object.assign({ sw:1.8, o:lo(.85, 1), z:2, soft:true }, fx)));
    if(o.ax && w > 1){ const x = (A[0] + C[0]) / 2, y0 = C[1] + fs * .34, y = t => y0 + oy * fs * t; sp.push(txS(key + "a", x, y(.78), o.ax, { ...fx, fs, c, o:lo(.34, .5), pri, alts:[{ x, y:y(-.78), pen:4 }, { x, y:y(1.75), pen:3 }, { x:x - ox * w * .25, y:y(.78), pen:3 }, { x:x + ox * w * .25, y:y(.78), pen:3 }, { x, y:y(-1.7), pen:7 }] })); }
    if(o.ay && h > 1){ const W = txW(o.ay, fs), y = (C[1] + B[1]) / 2 + fs * .34, x = t => C[0] + ox * (W / 2 + fs * t); sp.push(txS(key + "b", x(.42), y, o.ay, { ...fx, fs, c, o:lo(.8, .95), pri, alts:[{ x:x(.42), y:y - fs * 1.1, pen:2 }, { x:x(.42), y:y + fs * 1.1, pen:2 }, { x:C[0] - ox * (W / 2 + fs * .42), y, pen:4 }, { x:x(1.3), y, pen:3 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + oy * fs * 1.1, pen:6 }, { x:x(.42), y:y - fs * 2.2, pen:5 }, { x:x(.42), y:y + fs * 2.2, pen:5 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y - fs * 2.2, pen:7 }, { x:C[0] - ox * (W / 2 + fs * .42), y:y + fs * 2.2, pen:7 }, { x:C[0], y:B[1] - oy * fs * .9 + fs * .34, pen:8 }] })); }
  }
  /* something marked on an axis, on a small coloured label: i = 0 the x-axis, 1 the y-axis; opp = on the other side from the numbers; away = which way to step (1 right or down, -1) */
  function chipS(sp, key, F, i, v, tx, c, o){
    o = o || {}; const u = G.u, { ax, ay, fs } = axAt(F), f = fs * 1.06, w = txW(tx, f), P = i ? F.Y(v) : F.X(v);
    if(v === 0){ const z = (F.zero || (F.zero = {})), k = tx + c; if(z[k] && z[k] !== key) return; z[k] = key; }   // both are the origin: one mark is enough
    /* beside the other axis, or where another mark is already, it steps to one side */
    const near = Math.abs(P - (i ? ay : ax)) < u * .9, n = o.away || (o.opp ? -1 : 1), st = i ? u * .7 : w / 2 + u * .32, X = i ? ax + (o.opp ? 1 : -1) * (u * .46 + w / 2) : P, Y = i ? P + f * .35 : o.opp ? ay - u * .52 : ay + fs * 1.2, used = F.used || (F.used = {});
    const at = (near ? [n, -n, 2 * n, -2 * n] : [0, n, -n, 2 * n]).map(z => ({ x:i ? X : X + z * st, y:i ? Y + z * st : Y })).concat([{ x:i ? 2 * ax - X : X, y:i ? Y : o.opp ? ay + fs * 1.2 : ay - u * .52 }]), bx = p => ({ x0:p.x - w / 2 - f * .3, x1:p.x + w / 2 + f * .3, y0:p.y - f * .95, y1:p.y + f * .3 }), c0 = at.find(p => !Object.keys(used).some(q => q !== key && hitB(used[q], bx(p)))) || at[0]; used[key] = bx(c0);
    sp.push(txS(key, c0.x, c0.y, tx, Object.assign({ fs:f, c:"#fff", bg:c, own:true, fix:true, z:4 }, o.s || {})));
  }
  /* the end of a line of gradient m from p, going right (dir 1) or left, at the edge of the plane */
  function rayEnd(F, p, m, dir, pad){
    pad = (pad == null ? G.u * .5 : pad) / F.s; const x = dir > 0 ? F.x1 - pad : F.x0 + pad; let t = Math.abs(x - p[0]); const dy = m * dir, lim = dy > 0 ? F.y1 - pad - p[1] : p[1] - F.y0 - pad; if(Math.abs(dy) > 1e-9) t = Math.min(t, lim / Math.abs(dy)); return [p[0] + dir * t, p[1] + dy * t];
  }
  /* a circle, only the part of it that is on the plane: c the centre, r in units */
  function ringS(sp, key, F, c, r, col, o){
    const N = 180; let h = "", on = false; for(let i = 0; i <= N; i++){ const a = i / N * 2 * Math.PI, x = F.X(c[0] + r * Math.cos(a)), y = F.Y(c[1] + r * Math.sin(a)), z = x > F.x + 2 && x < F.R - 2 && y > F.y + 2 && y < F.B - 2; if(z) h += `${on ? "L" : "M"}${f1(x)} ${f1(y)}`; on = z; }
    if(h) sp.push(rawS(key, `<path d="${h}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 6"/>`, Object.assign({ z:1 }, o || {})));
  }
  const snapP = (F, p, g) => { g = g || 1; return [r6(Math.round(F.ix(p[0]) / g) * g), r6(Math.round(F.iy(p[1]) / g) * g)]; };


  /* ================= relate/lines.js: straight lines, their equations and their steps (shared by the Linear and Non-linear series) =================
     After util.js, bits.js, stage.js, graph.js and plane.js.
     A line is { m, c } for y = mx + c, or { k } for the upright line x = k. m, c and k are fractions from rat().
       LN(m, c) · UP(k) · yOf(L, x) · toR(v) a number as a fraction · sameL(A, B)
       eqH(L, o) its equation as HTML, eqT(L, o) the same for the board.  o = { col: start blue and step orange, flip: c + mx, y:"F", x:"C" }
       subH(L, x) the equation with a number put in for x: 2 × 3 + 1
       readL("y = 2x − 3") → { L } or { err }   also y = 5 − 2x, y = 2/3 x + 1, x = 4, x + y = 10
       clipL(F, L, pad) its two ends on the plot (board points) · lineS(sp, key, F, L, c, o) draws it.  o = { t: how much, from: the x it grows from, x1: the x it stops at, sw, dash, o }
       eqLabS(sp, key, F, L, words, c, o) its equation beside it · stairS(sp, key, F, L, x0, n, o) n steps from x0: across dx, then up.  o = { dx, t, ax, ay words, all: a label on every step }
       crossOf(A, B) where two lines meet, or null */
  const toR = v => typeof v === "object" ? v : rat(v, 1);
  const LN = (m, c) => ({ m:toR(m), c:toR(c) }), UP = k => ({ k:toR(k) });
  const yOf = (L, x) => r6(L.m.v * x + L.c.v), eqR = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;
  const sameL = (A, B) => A.k || B.k ? eqR(A.k, B.k) : eqR(A.m, B.m) && eqR(A.c, B.c);
  const numH = r => r.d === 1 || r.d > 12 || asDec(r) ? decS(Math.abs(r.v)) : FR(vs(Math.abs(r.n)), vs(r.d)), numT = r => ratT(absR(r));
  /* the parts of an equation, written for the board or as HTML */
  function eqParts(L, o, W){
    o = o || {}; const X = W.v(o.x || "x"), Y = W.v(o.y || "y"), st = s => o.col ? W.start(s) : s, sp = s => o.col ? W.step(s) : s, eq = o.eq || " = ";
    if(L.k) return X + eq + st((L.k.n < 0 ? MINUS : "") + W.n(L.k)); const m = L.m, c = L.c, neg = m.n < 0, a = absR(m), mx = (s => a.v === 1 ? s + X : sp(W.n(a)) + X);
    if(m.n === 0) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c));
    const M1 = a.v === 1 ? (o.col && neg ? W.step(MINUS) : neg ? MINUS : "") + X : (o.col ? W.step((neg ? MINUS : "") + W.n(a)) : (neg ? MINUS : "") + W.n(a)) + X;
    if(c.n === 0) return Y + eq + M1;
    if(o.flip) return Y + eq + st((c.n < 0 ? MINUS : "") + W.n(c)) + ` ${neg ? MINUS : "+"} ` + mx("");
    return Y + eq + M1 + (o.col ? W.start(` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`) : ` ${c.n < 0 ? MINUS : "+"} ${W.n(c)}`);
  }
  const WH = { v:t => LV(t), n:numH, start:s => `<span class="cStart">${s}</span>`, step:s => `<span class="cStep">${s}</span>` }, WT = { v:t => `~${t}~`, n:numT, start:s => `[b]${s}[/]`, step:s => `[o]${s}[/]` };
  const eqH = (L, o) => `<span class="nw eqn">${eqParts(L, o, WH)}</span>`, eqT = (L, o) => eqParts(L, o, WT);
  const subH = (L, x, o) => { const v = vs(x), t = x < 0 ? `(${v})` : v, m = L.m, c = L.c; return `<span class="nw">${m.n === 0 ? "" : `${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n < 0 && x < 0 ? t : Math.abs(m.v) === 1 ? v : t}`}${c.n === 0 ? "" : ` ${c.n < 0 ? MINUS : "+"} ${numH(c)}`}</span>`; };
  /* an equation typed by hand: both sides are turned into a·x + b·y + c */
  function readL(t){
    const bad = { err:"Type an equation such as y = 2x − 3." }; let s = String(t).toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×·*]/g, "").replace(/÷/g, "/").replace(/\s+/g, "").replace(/½/g, "1/2").replace(/¼/g, "1/4").replace(/¾/g, "3/4").replace(/⅓/g, "1/3").replace(/⅔/g, "2/3");
    if(!/[=]/.test(s)) s = "y=" + s; const two = s.split("="); if(two.length !== 2 || !two[0] || !two[1]) return bad;
    const side = z => { const T = z.replace(/\(([^()]*)\)/g, "$1").match(/[+-]?[^+-]+/g); if(!T || T.join("") !== z.replace(/[()]/g, "")) return null; const r = [0, 0, 0]; for(const q of T){ const m = q.match(/^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([xy]?)(?:\/(\d+))?$/); if(!m || (!m[2] && !m[4]) || m[2] === "." || (m[3] && !m[2])) return null; const den = (m[3] ? +m[3] : 1) * (m[5] ? +m[5] : 1); if(!den) return null; r[m[4] === "x" ? 0 : m[4] === "y" ? 1 : 2] += (m[1] === "-" ? -1 : 1) * (m[2] ? +m[2] : 1) / den; } return r; };
    const A = side(two[0]), B = side(two[1]); if(!A || !B) return /[a-wz]|\^|²/.test(s) ? { err:"Use x and y only, with no powers." } : bad; const a = A[0] - B[0], b = A[1] - B[1], c = A[2] - B[2], fx = v => { for(let d = 1; d <= 60; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return rat(Math.round(v * d), d); return rat(r6(v), 1); };
    if(Math.abs(b) < 1e-12) return Math.abs(a) < 1e-12 ? bad : { L:{ k:fx(-c / a) } }; return { L:{ m:fx(-a / b), c:fx(-c / b) } };
  }
  function clipL(F, L, pad){
    const p = pad == null ? 4 : pad, x0 = F.x + p, x1 = F.R - p, y0 = F.y + p, y1 = F.B - p;
    if(L.k){ const X = F.X(L.k.v); return X < x0 || X > x1 ? null : [[X, y1], [X, y0]]; }
    const A = [F.X(F.x0), F.Y(L.m.v * F.x0 + L.c.v)], B = [F.X(F.x1), F.Y(L.m.v * F.x1 + L.c.v)], dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1;
    for(const [d, q, lo, hi] of [[dx, A[0], x0, x1], [dy, A[1], y0, y1]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); if(a >= b) return null; }
    return [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]];
  }
  function lineS(sp, key, F, L, c, o){
    o = o || {}; const E = clipL(F, L, o.pad); if(!E) return null; let [p, q] = E; if(o.x1 != null && F.X(o.x1) < Math.max(p[0], q[0])){ const z = F.P([o.x1, yOf(L, o.x1)]); if(q[0] >= p[0]) q = z; else p = z; } const t = o.t == null ? 1 : o.t; if(t <= 0) return E;
    if(t < 1){ const x = o.from == null ? 0 : o.from, m = L.k ? [F.X(L.k.v), F.Y(x)] : F.P([x, L.m.v * x + L.c.v]), g = L.k ? 1 : 0, z = clamp((m[g] - p[g]) / ((q[g] - p[g]) || 1), 0, 1), M = lerp2(p, q, z); p = lerp2(M, p, t); q = lerp2(M, q, t); }
    sp.push(Object.assign(plS(key, [p, q], c || COL.teal, { sw:o.sw || Math.max(3.4, G.u * .23), z:o.z || 2, dash:o.dash, o:o.o == null ? 1 : o.o, soft:o.soft }), t < 1 ? { fi:[0, .01] } : {})); return E;
  }
  /* the words beside a line: near one of its ends first, then further along, on either side of it */
  function eqLabS(sp, key, F, L, h, c, o){
    o = o || {}; const E = clipL(F, L, o.pad == null ? 4 : o.pad); if(!E) return; const u = G.u, fs = o.fs || u * 1.02, w = txW(h, fs), d = dist(E[0], E[1]) || 1, v = [(E[1][0] - E[0][0]) / d, (E[1][1] - E[0][1]) / d], n = [v[1], -v[0]], at = o.at || [.93, .84, .74, .1, .2, .62, .32, .5], C = [];
    at.forEach((z, i) => [1, -1].forEach(s => { const r = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .42, P = lerp2(E[0], E[1], z), x = P[0] + n[0] * s * r, y = P[1] + n[1] * s * r + fs * .33; C.push({ x, y, pen:i * 1.6 + (s === (o.side || 1) ? 0 : .7) + (x - w / 2 < F.x + 4 || x + w / 2 > F.R - 4 || y - fs < F.y || y > F.B - 3 ? 60 : 0) }); }));
    C.sort((a, b) => a.pen - b.pen); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c:c || COL.tealD, pri:o.pri || 5, o:o.o == null ? 1 : o.o, alts:C.slice(1), z:3 }, o.fx || {})));
  }
  function stairS(sp, key, F, L, x0, n, o){
    o = o || {}; const u = G.u, dx = o.dx || 1, t = o.t == null ? 1 : o.t, op = o.o == null ? 1 : o.o, c = o.c || COL.step, sw = o.sw || Math.max(2.2, u * .15), fs = o.fs || u * .92, m = L.m.v, w = 1 / n, fx = t < 1 ? { fi:[0, .01] } : {};
    for(let i = 0; i < n; i++){
      const z = clamp((t - i * w) / w, 0, 1); if(z <= 0) break; const a = x0 + i * dx, y = m * a + L.c.v, P = F.P([a, y]), Q = F.P([a + dx, y]), R = F.P([a + dx, y + m * dx]), p1 = seg(z, 0, .45), p2 = seg(z, .45, .9);
      sp.push(Object.assign(plS(key + i, p2 > 0 ? [P, Q, lerp2(Q, R, p2)] : [P, lerp2(P, Q, p1)], c, { sw, o:op, z:2, soft:true }), fx));
      const up = R[1] <= Q[1], room = Math.abs(R[1] - Q[1]), on = o.all || i === (o.on == null ? 0 : o.on);
      if(on && o.ay && z >= .9){ const W = txW(o.ay, fs), y0 = (Q[1] + R[1]) / 2 + fs * .34, sx = Math.sign(dx) || 1; if(!o.all || room > fs * .8 || i === 0) sp.push(txS(key + "b" + i, Q[0] + sx * (W / 2 + fs * .34), y0, o.ay, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:Q[0] + sx * (W / 2 + fs * .34), y:y0 + (up ? 1 : -1) * fs * .8, pen:2 }, { x:Q[0] - sx * (W / 2 + fs * .34), y:y0, pen:6 }, { x:Q[0] + sx * (W / 2 + fs * .9), y:y0 + (up ? 1 : -1) * fs * 1.3, pen:4 }, { x:Q[0] + sx * (W / 2 + fs * .34), y:y0 - (up ? 1 : -1) * fs, pen:5 }] }, fx))); }
      if(on && o.ax && z >= .45 && (!o.all || i === 0)) sp.push(txS(key + "a" + i, (P[0] + Q[0]) / 2, up ? P[1] + fs * 1.02 : P[1] - fs * .42, o.ax, Object.assign({ fs, c, o:op, pri:o.pri || 6, alts:[{ x:(P[0] + Q[0]) / 2, y:up ? P[1] - fs * .4 : P[1] + fs * 1.02, pen:3 }, { x:(P[0] + Q[0]) / 2, y:up ? P[1] + fs * 2 : P[1] - fs * 1.5, pen:4 }] }, fx)));
    }
  }
  function crossOf(A, B){ if(A.k && B.k) return null; if(A.k) return [A.k.v, yOf(B, A.k.v)]; if(B.k) return [B.k.v, yOf(A, B.k.v)]; if(Math.abs(A.m.v - B.m.v) < 1e-12) return null; const x = (B.c.v - A.c.v) / (A.m.v - B.m.v); return [r6(x), r6(A.m.v * x + A.c.v)]; }


  /* =====================================================================
     THE STEPS
     ===================================================================== */
  function stepsFor(add0, q, R, set){
    /* the right answer isn't always first: mixed up, but in the same order every time for the same question. Choices with an order of their own (rows, letters, yes and no) are left alone */
    const add = (id, t, tip, o) => { if(o && o.ask && o.ask.opts.length > 2 && !o.ask.keep && (!o.ask.hold || q.tab === 2 || q.tab === 3)) o.ask.opts = shufBy(q, o.ask.opts, id); add0(id, t, tip, o); };
    ({ chart:stepsChart, story:stepsEvery, up:stepsStart, down:stepsStart, temp:stepsTemp, read:stepsRead, draw:stepsDraw, table:stepsTable, on:stepsOn, pick:stepsPick, par:stepsPar, perp:stepsPerp, kind:stepsKind, eqn:stepsEqn, plain:q.tab === 2 ? stepsEvery : stepsLift })[q.kind](add, q, R, set);
  }
  const BL = x => `<b class="cStart">${x}</b>`, x_ = LV("x"), y_ = LV("y"), m_ = LV("m"), c_ = LV("c"), ups = v => v < 0 ? "down" : "up", Sm = m => m.n < 0 ? "goes down" : "goes up";
  /* a story's numbers, with their units */
  const YV = (s, v) => s && s.y.$ ? money(v) : vs(v), YU = (s, v) => !s ? vs(v) : s.y.$ ? money(v) : vs(v) + (s.y.s === "%" ? "%" : " " + (s.y.s || s.y.u)), XU = (s, x) => s ? `${vs(x)} ${x === 1 ? s.x.one : s.x.u}` : `${x_} = ${vs(x)}`, unH = (z, a) => `${a && z.a || z.n}${z.$ ? " ($)" : z.u && z.u !== z.n && !z.n.includes(z.u) ? ` (${z.u})` : ""}`;
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
  const rhsH = (L, o) => eqH(L, o).replace('<i class="lv">y</i> = ', "");
  /* the record, with the step between its rows */
  const recL = (rows, o) => recTable(rows, Object.assign({ hx:x_, hy:y_ }, o)), stepB = (r, p) => { const d = r6(r[1] - p[1]); return { h:signed(d).replace(/^(.)/, "$1 "), z:d === 0 }; };

  /* ---------------- tab 1: what stays the same? ---------------- */
  function stepsChart(add, q, R, set){
    const { op, v } = q, o = OPS[op], V = vs(v), one = op === "y" || op === "x", e34 = `${o.sum(3, 4)}`, r34 = vs(o.f(3, 4)), rule = `${o.h} = ${V}`, rows = (op === "prod" ? R.hits : R.hits.filter(p => op === "x" ? p[1] <= 5 : p[0] <= 6)).slice(0, 6);
    const tipC = { sum:`At every point of the grid, write ${o.h}. At (3, 4) that is 3 + 4 = 7.`, diff:`At every point of the grid, write ${o.h}. At (3, 4) that is 4 − 3 = 1.`, quo:`At every point of the grid, write ${o.h}. On the y-axis ${x_} is 0, and we can’t divide by 0, so those places are empty.`, prod:`At every point of the grid, write ${o.h}. It is the times table chart, turned over so that it counts up from the bottom.`, y:`At every point of the grid, write ${y_}: how far up it is, and nothing else. At (3, 4) that is 4.`, x:`At every point of the grid, write ${x_}: how far along it is, and nothing else. At (3, 4) that is 3.` }[op];
    add("chart", "A number at every point", tipC, { dur:2600, say:`At (3, 4)<br>${one ? `${o.h} = ${r34}` : op === "quo" ? `4 ÷ 3 = 1⅓` : `${e34} = ${r34}`}` });
    const P1 = one ? { lev:"a level line", up:"an upright line", sl:"a sloping line" } : { line:"a straight line", curve:"a curve", none:"no pattern" }, okP = op === "y" ? "lev" : op === "x" ? "up" : op === "prod" ? "curve" : "line";
    if(set.pred) add("pred", "Predict", `Think of all the points that say ${V}. Decide before you look for them.`, { ask:{ q:`What will the ${V}s make?`, hold:true, ok:okP, opts:Object.keys(P1).map(k => [k, cap(P1[k])]) } });
    if(set.find) add("find", `Find the ${V}s`, `Click every ${V} you can see. Next shows them all.`, { side:findCard, sideKey:"find", spot:"find" });
    add("all", `All the ${V}s`, "", { dur:1500, tipNow:() => `Every point here fits the same rule: ${rule}.${set.pred ? verdict("pred", P1, okP) : ` They make ${P1[okP]}.`}`, w:[SENT(`What stays the same: <span class="nw">${rule}</span>`), { h:recL(op === "x" ? rows.map(p => [p[1], p[0]]) : rows, op === "x" ? { hx:y_, hy:x_ } : {}), tab:true, until:"step" }] });
    const Q = { sum:["a", { a:"goes down 1", b:"goes up 1", c:"stays the same" }, { a:`Yes: 1 more for ${x_} means 1 less for ${y_}, or the total would change.`, b:`Then the total would go up by 2. It has to stay ${V}.`, c:`Then the total would go up. It has to stay ${V}.` }],
      diff:["a", { a:"goes up 1", b:"goes down 1", c:"stays the same" }, { a:`Yes: they go up together, so the difference stays ${V}.`, b:`Then they would be 2 closer together. The difference has to stay ${V}.`, c:`Then they would be closer together. The difference has to stay ${V}.` }],
      quo:["a", { a:`goes up ${V}`, b:"goes up 1", c:`is multiplied by ${V}` }, { a:`Yes: ${V}, ${2 * v}, ${3 * v}… The ${V} times table goes up ${V} at a time.`, b:`Look at the first two points: (1, ${V}) and (2, ${2 * v}).`, c:`From 1 to 2 it is, but not from 2 to 3: ${2 * v} becomes ${3 * v}. It goes up ${V} each time.` }],
      prod:["a", { a:"goes down, by less each time", b:"goes down by the same amount each time", c:"goes up" }, { a:`Yes: a big drop at first, then smaller and smaller ones. The step keeps changing.`, b:`Look at the sizes of the steps between the rows. They aren’t the same.`, c:`If both went up, ${x_} × ${y_} would be more than ${V}.` }],
      y:["a", { a:"stays the same", b:"goes up 1", c:`goes up ${V}` }, { a:`Yes: up 0 for every 1 across. The gradient is 0.`, b:`Then the points wouldn’t all be at a height of ${V}.`, c:`Then the points wouldn’t all be at a height of ${V}.` }],
      x:["a", { a:"stays the same", b:"goes up 1", c:"goes down 1" }, { a:`Yes: ${x_} is ${V} however far up you go. There is no going across, so the gradient is undefined.`, b:`Then the points wouldn’t all be ${V} along.`, c:`Then the points wouldn’t all be ${V} along.` }] }[op], stT = op === "prod" ? null : stepB;
    add("step", "From one to the next", op === "x" ? "Go up the points one at a time." : op === "prod" ? "Go along the points from left to right." : "Go along the points from left to right, 1 across at a time.", { dur:2200, ask:{ q:op === "x" ? `${y_} goes up 1. What does ${x_} do?` : op === "prod" ? `As ${x_} goes up, what does ${y_} do?` : `${x_} goes up 1. What does ${y_} do?`, ok:Q[0], opts:Object.keys(Q[1]).map(k => [k, "It " + Q[1][k]]), why:Q[2] }, w:[{ h:recL(op === "x" ? rows.map(p => [p[1], p[0]]) : rows, Object.assign(op === "x" ? { hx:y_, hy:x_ } : {}, { st:stepB })), tab:true }] });
    const [a, b] = R.mid, mt = `(${vs(a)}, ${vs(b)})`, ms = op === "y" ? `its height is ${V}` : op === "x" ? `it is ${V} along` : `${o.sum(a, b)} = ${V}`;
    add("join", "In between", `There are points between the grid points as well.`, { dur:1700, ask:{ q:`Does ${mt} fit the rule too?`, ok:"y", opts:[["y", "Yes"], ["n", "No"]], why:{ y:`Yes: ${ms}. So do all the points in between. Join them up.`, n:`Try it: ${ms}. It fits, and so do all the points in between.` } } });
    const eq = R.L ? eqH(R.L, { col:true }) : `<span class="nw eqn">${x_}${y_} = ${V}</span>`, tipE = { sum:`It goes on both ways: 12 + (−${vs(12 - v)}) = ${V} too. The equation is the rule, and its graph is every point that fits the rule.`, diff:`It goes on both ways. The equation is the rule, and its graph is every point that fits the rule.`, quo:`${y_} is always ${V} times ${x_}. Written that way it works at 0 as well: ${V} × 0 = 0, so the line goes through (0, 0).`, prod:`The step keeps changing, so this isn’t a line. It never reaches the axes, because 0 times anything is 0. The curve is called a hyperbola.`, y:`${x_} can be any number, so it isn’t in the equation. The line is level: parallel to the x-axis.`, x:`${y_} can be any number, so it isn’t in the equation. The line is upright: parallel to the y-axis.` }[op];
    add("eq", op === "prod" ? "Its equation" : "The equation of the line", tipE, { dur:2400, say:op === "sum" || op === "diff" ? `<span class="nw eqn">${rule}</span><br>is the same as<br>${eq}` : op === "quo" ? `<span class="nw eqn">${rule}</span><br>becomes<br>${eq}` : eq, w:[{ h:eq, ans:true }].concat(op === "prod" ? [SENT("Not a line: the step changes.")] : op === "x" ? [SENT("An upright line has no start and no step.")] : [SENT(`The ${BL("start")} is ${BL(vs(R.L.c.v))} and the ${`<b class="cStep">step</b>`} is ${O(vs(R.L.m.v))}.`)]) });
    if(set.what){
      const W = { sum:[`${o.h} = ${vs(v - 3)}`, "move", { move:"It moves, and is just as steep", less:"It gets less steep", not:"It isn’t a line any more" }, { move:`Yes: every ${y_} is 3 less, and the step is still −1.`, less:`The step is still −1, so it’s just as steep.`, not:`${y_} still goes down 1 every time, so it is still a line.` }],
        diff:[`${o.h} = 0`, "thru", { thru:"It goes through (0, 0)", lev:"It goes level", not:"There are no points" }, { thru:`Yes: (0, 0), (1, 1), (2, 2)… That is the line ${eqH(LN(1, 0))}. It’s just as steep.`, lev:`The step is still 1. The points are (0, 0), (1, 1), (2, 2)…`, not:`${y_} and ${x_} are the same: (1, 1), (2, 2), (3, 3)…` }],
        quo:[`${o.h} = ${vs(v + 1)}`, "steep", { steep:"It gets steeper", up:"It moves up", right:"It moves right" }, { steep:`Yes: up ${vs(v + 1)} for every 1 across. It still goes through (0, 0).`, up:`It still goes through (0, 0). Now it goes up ${vs(v + 1)} for every 1 across.`, right:`It still goes through (0, 0). Now it goes up ${vs(v + 1)} for every 1 across.` }],
        prod:[`${o.h} = ${vs(v / 2)}`, "in", { in:"A curve like it, closer to the axes", line:"A straight line", same:"The same curve" }, { in:`Yes: every ${y_} is half of what it was.`, line:`The steps still change: it is a curve again.`, same:`${R.hits[0][0]} × ${R.hits[0][1]} is ${V}, not ${vs(v / 2)}, so the points can’t be the same.` }],
        y:[`${y_} = 0`, "ax", { ax:"The x-axis", ay:"The y-axis", not:"There is no such line" }, { ax:`Yes: every point on the x-axis has a height of 0, so its equation is ${eqH(LN(0, 0))}.`, ay:`On the y-axis the height changes: (0, 1), (0, 2)… There it is ${x_} that is always 0.`, not:`Some points have a height of 0: (1, 0), (2, 0), (3, 0)… Where are they?` }],
        x:[`${x_} = 0`, "ay", { ay:"The y-axis", ax:"The x-axis", not:"There is no such line" }, { ay:`Yes: every point on the y-axis is 0 along, so its equation is ${eqH(UP(0))}.`, ax:`On the x-axis, ${x_} changes: (1, 0), (2, 0)… There it is ${y_} that is always 0.`, not:`Some points are 0 along: (0, 1), (0, 2), (0, 3)… Where are they?` }] }[op];
      add("what", "What if…?", one ? "One special line of this kind." : `The same rule with another number.`, { dur:1500, ask:{ q:one ? `Which line is <span class="nw eqn">${W[0]}</span>?` : `What if <span class="nw eqn">${W[0]}</span>?`, ok:W[1], opts:Object.keys(W[2]).map(k => [k, W[2][k]]), why:W[3] } });
    }
    add("live", "Explore", `Choose what stays the same, and its number. Which rules give a straight line? How can you tell?`, { dur:1000, side:chartCard, sideKey:"live" });
  }

  /* ---------------- tab 2: for every ---------------- */
  function stepsEvery(add, q, R, set){
    const s = R.s, m = q.m, a = R.one, y1 = r6(m * a), B = R.big, up = ups(m), M = Math.abs(m), Lh = eqH(R.L, { col:true }), nx = s ? s.x.n : LV("x"), ny = s ? s.y.n : LV("y"), pair = (x, sep) => s ? `${XU(s, x)} ${sep || "↔"} ${YU(s, r6(m * x))}` : `${x_} = ${vs(x)} ${sep || "↔"} ${y_} = ${vs(r6(m * x))}`;
    add("pair", s ? "Two things that go together" : "A double number line", `One line with two scales: ${nx} on one side, and ${ny} on the other. The zeros line up. ${s ? `Then ${XU(s, a)} is opposite ${YU(s, y1)}.` : `Then ${x_} = ${vs(a)} is opposite ${y_} = ${vs(y1)}.`}`, { dur:1800, say:pair(a), w:[{ h:pair(a), until:"step" }] });
    const k = B / a, ok = r6(y1 * k), ad = r6(y1 + (B - a) * (m < 0 ? 1 : 1)), th = a === 1 ? r6(y1 * (k - 1)) : B * 2, F = v => s ? YU(s, v) : vs(v);
    add("more", "Another pair", `Whatever you multiply by on one side, multiply by on the other.`, { dur:1700, ask:{ q:s ? `What goes with ${XU(s, B)}?` : `What is opposite ${x_} = ${vs(B)}?`, ok:"a", opts:[["a", F(ok)], ["b", F(ad)], ["c", F(th)]], why:{ a:`Yes: ${vs(B)} is ${vs(k)} times ${vs(a)}, so it goes with ${vs(k)} times ${F(y1)}.`, b:`That adds ${vs(B - a)} to both numbers. But every ${s ? s.x.one : vs(a)} brings another ${F(y1)}.`, c:a === 1 ? `That is ${vs(k - 1)} times ${F(y1)}. ${vs(B)} is ${vs(k)} times 1.` : `That doubles ${vs(B)}. The ${y_} numbers go up more slowly than the ${x_} numbers.` } }, w:[{ h:pair(B), gate:"more", until:"step" }] });
    const P = { zero:"a line from (0, 0)", high:"a line that starts higher up", curve:"a curve" };
    if(set.pred) add("pred", "Predict", `Next, the ${s ? s.y.a || ny : y_} scale stands up on its end. Each pair will become one point.`, { ask:{ q:"What will the points make?", hold:true, ok:"zero", opts:[["zero", "A line from (0, 0)"], ["high", "A line that starts higher up"], ["curve", "A curve"]] } });
    add("swing", "Stand it up", "", { dur:4200, lin:.03, tipNow:() => `Each pair of numbers is one point now: ${vs(a)} across and ${F(y1).replace(MINUS, "")} ${up}. Equal jumps along go with equal jumps ${up}, so the points are in a line.${verdict("pred", P, "zero")}` });
    if(!s) add("units", "Make the units the same length", `The two scales didn’t have the same units. Now 1 is the same length both ways, and the line shows how steep it really is.`, { dur:2400, say:`${cap(up)} ${O(ratT(absR(R.L.m)))} for every 1 across` });
    const rows = Array.from({ length:Math.min(R.X / a, 5) + 1 }, (_, i) => [i * a, r6(m * i * a)]);
    add("step", s ? `For every ${s.x.one}` : "For every 1 across", s ? `From each point to the next: ${XU(s, 1)} across and ${YU(s, M)} ${up}. The step never changes, so the points make a straight line.` : `From each point to the next: ${vs(a)} across and ${vs(Math.abs(y1))} ${up}. The step never changes, so the points make a straight line.`, { dur:2600, say:s ? `${cap(up)} ${O(YU(s, M))}<br>for every ${s.x.one}` : `${cap(up)} ${O(ratT(absR(R.L.m)))}<br>for every 1 across`, w:[{ h:recL(rows.map(r => [r[0], r[1], null, YV(s, r[1])]), { hx:s ? unH(s.x) : x_, hy:s ? unH(s.y, true) : y_, st:stepB }), tab:true }] });
    const wx = 2 * a, wy = r6(m * wx), add2 = LN(1, m), rv = `<span class="nw eqn">${x_} = ${numW(R.L.m)}${y_}</span>`;
    add("eq", "The equation", `Let ${x_} be ${s ? `the ${nx}` : "the number across"} and ${y_} ${s ? `the ${ny}` : "the number up"}.`, { ask:{ q:"Which equation says it?", ok:"a", opts:[["a", eqH(R.L)], ["b", eqH(add2)], ["c", rv]], why:{ a:`Yes: ${y_} is always ${s ? vs(m) : ratT(R.L.m)} times ${x_}. The number with ${x_} is the step: the gradient.`, b:`Try ${XU(s, wx)}: ${m < 0 ? `${vs(wx)} − ${vs(M)}` : `${vs(wx)} + ${vs(m)}`} = ${vs(r6(wx + m))}, but it goes with ${F(wy)}.`, c:`That says ${s ? `the ${nx} is ${vs(m)} times the ${ny}` : `${x_} is ${ratT(R.L.m)} times ${y_}`}. It is the wrong way round.` } }, w:[{ h:Lh, ans:true, gate:"eq" }, SENT(`${m_} = ${vs(m)} is the gradient${s ? `: ${s.per}` : ""}.`, { gate:"eq" })] });
    const x1 = a === 1 ? (B === 3 ? 2 : 2) : 2, x2 = 2 * x1;
    add("dbl", "Double it", `A question to ask about any relationship.`, { dur:1500, ask:{ q:`Double ${x_}. What happens to ${y_}?`, ok:"a", opts:[["a", "It doubles too"], ["b", "It goes up by 2"], ["c", "It stays the same"]], why:{ a:`Yes: ${s ? `${pair(x1, "is")}, and ${pair(x2, "is")}` : `${pair(x1, "gives")}, and ${pair(x2, "gives")}`}. It works because the line goes through (0, 0). We say that ${y_} is <b>proportional</b> to ${x_}.`, b:`Compare ${pair(x1, "with")} and ${pair(x2, "with")}.`, c:`Compare ${pair(x1, "with")} and ${pair(x2, "with")}.` } }, w:[SENT(`Double ${x_} and ${y_} doubles: ${y_} is proportional to ${x_}.`, { gate:"dbl" })] });
    add("live", "Explore", `Drag the purple marker along. Drag the end of the ${s ? s.y.a || ny : y_} scale to lay it down again and stand it up. What happens to the line when the step changes?`, { side:everyCard, sideKey:"live" });
  }
  const numW = r => r.d === 1 ? vs(r.n) : `${r.n < 0 ? MINUS : ""}${numH(r)}`;

  /* ---------------- tab 3: a start and a step, in a story ---------------- */
  function stepsStart(add, q, R, set){
    const { s, L, m, c, z, X } = R, dn = m < 0, M = Math.abs(m), Lh = eqH(L, { col:true }), F = v => YU(s, v), XY = `Let ${x_} be the ${s.x.n} and ${y_} the ${s.y.n}.`, n = R.n;
    const top = Math.max(c, c + m * X) * 1.12, lineO = (f, id, a) => [id, a, miniGraph({ win:[X, top], lines:[{ f, a:0, b:X, c:"#0d9488" }] })], cl = v => clamp(v, 0, top);
    const nm = { ok:"that one", zero:"the one that starts at 0", other:dn ? "the one that goes up" : "the one that goes down", curve:"the curve" };
    if(set.pred) add("pred", "Sketch it first", `What is it at the start? Then does it go up or down? By the same amount each time?`, { ask:{ q:"Which graph tells the story?", hold:true, ok:"ok", opts:shufBy(q, [lineO(x => cl(dn ? c * (1 - x / X) : c + m * x), "ok", dn ? "starts high and falls in a straight line" : "starts above zero and rises in a straight line"), lineO(x => dn ? c * x / X : (c + m * X) * x / X, "zero", "starts at zero and rises in a straight line"), lineO(x => dn ? cl(c * .35 + c * .55 * x / X) : c + (top * .75 - c) * (1 - x / X) - c * .5 * x / X, "other", dn ? "starts above zero and rises" : "starts high and falls"), lineO(x => dn ? c * Math.pow(1 - x / X, 2.4) : c + m * X * Math.pow(x / X, 2.6), "curve", "a curve")]) } });
    add("start", "The start", `Before any ${s.x.u} at all, ${y_} is ${F(c)}: ${s.start}.`, { dur:1500, say:`When ${x_} = 0,<br>${y_} = ${BL(YV(s, c))}`, w:[{ h:`${x_} = 0: ${y_} = ${BL(YV(s, c))}`, until:"step" }] });
    const rows = Array.from({ length:n + 1 }, (_, i) => [i, r6(c + m * i), null, YV(s, r6(c + m * i))]);
    add("step", "The step", "", { dur:3400, lin:.03, tipNow:() => `Every ${s.x.one} ${dn ? "takes away" : "adds"} ${F(M)}, so the graph goes ${ups(m)} by the same step every time.${verdict("pred", nm, "ok")}`, say:`${cap(ups(m))} ${O(F(M))}<br>for every ${s.x.one}`, w:[{ h:recL(rows, { hx:unH(s.x), hy:unH(s.y, true), st:stepB, start:true }), tab:true }] });
    add("join", "Join the dots?", `What could ${x_} be? Only whole numbers, or anything in between?`, { dur:1300, ask:{ q:"Should we join the dots?", ok:s.joined ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:(s.joined ? "Yes. " : "Not here. ") + s.why, n:(s.joined ? "Here we can. " : "Right. ") + s.why } } });
    const sw = LN(c, m), ad = LN(m + c, 0);
    add("rule", "The equation", `${XY} Begin with the start. Then add the step ${x_} times.`, { ask:{ q:"Which equation says it?", ok:"a", opts:shufBy(q, [["a", eqH(L)], ["b", eqH(sw)], ["c", eqH(dn ? LN(-m, c) : ad)]]), why:{ a:`Yes: the step goes with ${x_}, because it happens ${x_} times. The start is there once.`, b:`This has the start and the step the wrong way round: it would begin at ${YV(s, m)} and go up ${YV(s, c)} every time.`, c:dn ? `This one goes up ${YV(s, M)} every time. Taking away needs a negative step.` : `Try ${x_} = 0. This gives 0, but the start is ${F(c)}. The start only happens once.` } }, w:[{ h:`start + step × ${x_}`, gate:"rule" }, { h:Lh, ans:true, gate:"rule" }, SENT(`${m_} = ${O(vs(m))} is the step: the gradient, in ${s.per}.`, { gate:"rule" }), SENT(`${c_} = ${BL(vs(c))} is the start: the y-intercept.`, { gate:"rule" })] });
    if(!dn){
      add("lift", "What the start does", `Without the start it would be ${eqH(LN(m, 0))}, through (0, 0). The start lifts every point by ${F(c)}. The step is the same, so the line is just as steep.`, { dur:2400, say:`${eqH(LN(m, 0), { col:true })}<br>lifted by ${BL(YV(s, c))} is<br>${Lh}` });
      const a = R.a, y1 = c + m * a, y2 = c + 2 * m * a;
      add("dbl", "Double it?", `The dark part of each bar is the start. The orange part is all the steps.`, { dur:1500, ask:{ q:`${XU(s, a)}: ${F(y1)}. What about ${XU(s, 2 * a)}?`, ok:"a", opts:shufBy(q, [["a", F(y2)], ["b", F(2 * y1)], ["c", F(y1 + a)]]), why:{ a:`Yes: the start is there once, and only the part above it doubles: ${YV(s, c)} + ${YV(s, m * a)} becomes ${YV(s, c)} + ${YV(s, 2 * m * a)}.`, b:`That doubles the start as well. Only the part above the start doubles.`, c:`${XU(s, a)} more adds ${vs(a)} steps of ${F(m)}, not ${vs(a)}.` } }, w:[SENT(`Double ${x_} and only the part above the start doubles, so ${y_} is not proportional to ${x_}.`, { gate:"dbl" })] });
    } else {
      add("zero", "Down to zero", `Where does the line meet the x-axis?`, { dur:1700, ask:{ q:`When is ${y_} = 0?`, ok:"a", opts:shufBy(q, [["a", XU(s, z)], ["b", XU(s, c)], ["c", XU(s, r6(c + m))]].filter((o, i, A) => A.findIndex(p => p[1] === o[1]) === i)), why:{ a:`Yes: ${vs(c)} ÷ ${vs(M)} = ${vs(z)} steps. That is the x-intercept. It means that ${s.zero}.`, b:`${vs(c)} is the start. How many steps of ${vs(M)} does it take to use that up?`, c:`That takes one step away. How many steps until there is nothing left?` } }, w:[{ h:`0 = ${rhsH(L)}`, gate:"zero" }, { h:`${x_} = ${vs(c)} ÷ ${vs(M)} = <span class="cG">${vs(z)}</span>`, gate:"zero" }] });
      add("past", "And after that?", `A model is only good for as long as it matches the story.`, { dur:1200, ask:{ q:`Can the graph go on past ${XU(s, z)}?`, ok:s.below ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]], why:{ y:(s.below ? "Yes. " : "") + s.stop, n:(s.below ? "" : "Right. ") + s.stop } } });
    }
    add("live", "Explore", `Drag the blue start up and down. Drag the orange point to change the step. What changes in the story? What changes in the equation?`, { side:startCard, sideKey:"live" });
  }
  /* the same order every time for the same question */
  function shufBy(q, a, salt){ let h = 7; for(const ch of JSON.stringify([q.id, q.m, q.c, q.L, q.v, q.tab, q.op, salt || 0])) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

  /* ---------------- tab 3: °C and °F ---------------- */
  function stepsTemp(add, q, R, set){
    const Cu = v => `${vs(v)} °C`, Fu = v => `${vs(v)} °F`, C = LV("C"), Fh = LV("F"), eq = eqH(R.L, { col:true, x:"C", y:"F" });
    add("pair", "Two thermometers", `The same temperatures, on two scales. Water freezes at 0 °C, and that is 32 °F.`, { dur:1700, say:`${Cu(0)} ↔ ${BL(Fu(32))}`, w:[{ h:`${Cu(0)} ↔ ${BL(Fu(32))}`, until:"step" }] });
    add("every", "Equal jumps", `Every 10 °C along the bottom is 18 °F along the top. So every 1 °C goes with 1.8 °F.`, { dur:1900, say:`Every ${O("10 °C")} is ${O("18 °F")}`, w:[{ h:tabX([["10 °C", "18 °F", "÷ 10"], ["1 °C", "1.8 °F"]]), until:"step" }] });
    add("twice", "Twice as hot?", `10 °C is 50 °F, and 20 °C is 68 °F.`, { ask:{ q:"Is 20 °C twice as hot as 10 °C?", ok:"n", opts:[["y", "Yes: 20 is twice 10"], ["n", "No"]], why:{ n:`Right: in °F they are 68 and 50, and 68 isn’t twice 50. “Twice” only works when the zeros line up, and these don’t.`, y:`In °F they are 68 and 50, and 68 isn’t twice 50. The answer can’t depend on which thermometer you read.` } }, w:[SENT("The zeros don’t line up, so “twice as much” doesn’t work.", { gate:"twice", until:"ints" })] });
    const P = { zero:"a line from (0, 0)", high:"a line that crosses higher up", curve:"a curve" };
    if(set.pred) add("pred", "Predict", `Next, the °F scale stands up on its end.`, { ask:{ q:"What will the points make?", hold:true, ok:"high", opts:[["zero", "A line through (0, 0)"], ["high", "A line that crosses higher up"], ["curve", "A curve"]] } });
    add("swing", "Stand it up", "", { dur:4400, lin:.03, tipNow:() => `Equal jumps along go with equal jumps up, so it is a straight line. But 0 °C goes with 32 °F, so it crosses the F axis at 32.${verdict("pred", P, "high")}` });
    add("step", "Start and step", `At 0 °C the start is 32. Then up 18 for every 10 across, which is 1.8 for every 1.`, { dur:2400, say:`Start ${BL(32)}<br>Step ${O("1.8")}`, w:[{ h:recL([[0, 32], [10, 50], [20, 68], [30, 86], [40, 104]], { hx:"°C", hy:"°F", st:stepB, start:true }), tab:true }] });
    add("eq", "The equation", `${C} is the temperature in °C and ${Fh} is the same temperature in °F.`, { ask:{ q:"Which equation?", ok:"a", opts:[["b", eqH(LN(32, 1.8), { x:"C", y:"F" })], ["a", eqH(R.L, { x:"C", y:"F" })], ["c", eqH(LN(rat(9, 5), 0), { x:"C", y:"F" })]], why:{ a:`Yes: the step goes with ${C}, and the start is added once.`, b:`This starts at 1.8 and goes up 32 for every degree.`, c:`Try 0 °C: this gives 0 °F, but it should be 32 °F.` } }, w:[{ h:eq, ans:true, gate:"eq" }] });
    add("ints", "Opposite each zero", `Opposite 0 °C is 32 °F: that is the start, on the F axis. Opposite 0 °F is about −18 °C: that is where the line crosses the C axis.`, { dur:1600, say:`The two zeros are 32 °F apart. That gap is the <span class="nw">${BL("+ 32")}.</span>`, w:[SENT(`Crosses the F axis at ${BL("32")} and the C axis at about ${vs(-17.8)}.`)] });
    add("live", "Explore", `Drag the marker along the C axis. Is there a temperature with the same number on both thermometers?`, { side:tempCard, sideKey:"live" });
  }

  /* ---------------- tab 3: what does + c do? ---------------- */
  function stepsLift(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, C = vs(Math.abs(c)), dir = c < 0 ? "down" : "up", mT = ratT(absR(m)), sgn = c < 0 ? MINUS : "+", eq = eqH(L, { col:true, flip:q.flip }), P = { move:`it moves every point ${dir} ${C}`, steep:c < 0 ? "it makes the line less steep" : "it makes the line steeper", side:`it moves every point ${c < 0 ? "left" : "right"} ${C}` };
    add("base", "First, without a start", `${eqH(R.base)} goes through (0, 0), and ${m.n < 0 ? "down" : "up"} ${mT} for every 1 across.`, { dur:1900, say:eqH(R.base, { col:true }), w:[{ h:eqH(R.base, { col:true }), until:"lift" }] });
    if(set.pred) add("pred", "Predict", `Now the equation is ${eqH(L, { flip:q.flip })}.`, { ask:{ q:`What will the ${sgn} ${C} do?`, hold:true, ok:"move", opts:Object.keys(P).map(k => [k, cap(P[k].replace(/^it /, "").replace("moves", "move").replace("makes", "make"))]) } });
    add("lift", c < 0 ? "Down it goes" : "Up it goes", "", { dur:2600, tipNow:() => `Every ${y_} is ${C} ${c < 0 ? "less" : "more"} than it was, so the whole line moves ${dir} ${C}. The step is the same, so it is just as steep.${verdict("pred", P, "move")}`, say:eq, w:[{ h:eq, ans:true }] });
    add("start", "The start", `When ${x_} = 0, ${y_} = ${vs(c)}. That is where the line crosses the y-axis: the y-intercept.`, { say:`start ${BL(vs(c))}<br>step ${O(ratT(m))}`, w:[SENT(`${c_} = ${BL(vs(c))}, the y-intercept. ${m_} = ${O(ratH(m))}, the gradient.`)] });
    const xi = R.xi, xr = rat(-L.c.n * m.d, m.n * L.c.d);
    add("xint", "And the x-axis?", `On the x-axis, ${y_} is 0. So find the ${x_} that makes ${y_} = 0.`, { dur:1300, ask:{ q:"Where does it cross the <span class=\"nw\">x-axis</span>?", ok:"a", opts:shufBy(q, [["a", ratT(xr)], ["b", ratT(rat(-xr.n, xr.d))], ["c", vs(c)]].filter((o, i, A) => A.findIndex(p => p[1] === o[1]) === i)).map(([k, t]) => [k, `${x_} = ${t}`]), why:{ a:`Yes: put ${x_} = ${ratT(xr)} into the equation and ${y_} is 0. That is the x-intercept.`, b:`Try it: ${subH(L, -xi)} isn’t 0. Check the sign.`, c:`${vs(c)} is where it crosses the y-axis.` } }, w:[{ h:`0 = ${rhsH(L, { flip:q.flip })}`, gate:"xint" }, { h:`${x_} = <span class="cG">${ratH(xr)}</span>`, gate:"xint" }] });
    add("live", "Explore", `Drag the blue point to change the start, and the orange point to change the step. Which one changes how steep it is? Which one just moves it?`, { side:lineCard, sideKey:"live" });
  }

  /* ---------------- tab 4: read a graph ---------------- */
  const uniq = o => o.filter((x, i, A) => A.findIndex(y => y[1] === x[1]) === i);
  function stepsRead(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, [px, py] = R.P, run = Math.abs(px), h = Math.abs(m.n), way = m.n < 0 ? "down" : "up", eq = eqH(L, { col:true });
    add("start", "Find the start", `The start is where ${x_} = 0: on the y-axis.`, { ask:{ q:"Where does the line cross the <span class=\"nw\">y-axis</span>?", ok:"a", opts:shufBy(q, uniq([["a", vs(c)], R.xi != null && isInt(R.xi) && R.xi !== c ? ["x", vs(R.xi)] : ["n", vs(c === 0 ? 1 : -c)], ["o", vs(c + (m.v > 0 ? -1 : 1) * (c === 0 ? 2 : 1))]])), why:{ a:`Yes: the line goes through (0, ${vs(c)}). So ${c_} = ${vs(c)}.`, x:`That is where it crosses the x-axis. Look on the y-axis.`, n:`Look at the y-axis again: is it above or below 0?`, o:`Look at the y-axis again, and count up from 0.` } }, w:[{ h:`${c_} = ${BL(vs(c))}`, gate:"start" }] });
    const inv = rat(m.d * Math.sign(m.n), h), ng = rat(-m.n, m.d);
    add("step", "Find the step", m.d === 1 ? `From the start, go 1 ${R.s < 0 ? "back" : "across"}, then see how far ${R.s < 0 ? (m.n < 0 ? "up" : "down") : way} the line goes.` : `The line doesn’t meet a grid point 1 across, so go on to one that it does meet.`, { dur:2000, ask:{ q:"What is the gradient?", ok:"a", opts:shufBy(q, uniq([["a", ratH(m)], ["i", ratH(inv)], ["n", ratH(ng)]].concat(Math.abs(m.v) === 1 ? [["t", ratH(rat(2 * m.n, 1))]] : []))), why:{ a:`Yes: ${FR("rise", "run")} = ${FR(vs(m.n), vs(m.d))}${m.d === 1 ? ` = ${vs(m.n)}` : ""}. It goes ${way} ${ratT(absR(m))} for every 1 across.`, i:`That is run ÷ rise. The gradient is rise ÷ run: how far ${way} for every 1 across.`, n:`Read it from left to right. Does it go up or down?`, t:`Go 1 across from the start. How far does the line go?` } }, w:[{ h:`${m_} = ${FR("rise", "run")} = ${m.d === 1 ? `${FR(vs(m.n), 1)} = ` : ""}${O(ratH(m))}`, gate:"step" }] });
    const bad = m.d === 1 && c !== 0 && Math.abs(m.n) !== Math.abs(c) ? ["s", LN(c, m)] : ["g", LN(ng, c)], b2 = c === 0 ? ["p", LN(m, 1)] : ["c", LN(m, -c)];
    add("eq", "Write the equation", `The step goes with ${x_}, and the start is added on: ${y_} = ${m_}${x_} + ${c_}.`, { ask:{ q:"Which equation?", ok:"a", opts:shufBy(q, [["a", L], bad, b2]).map(([k, l]) => [k, eqH(l)]), why:{ a:`Yes: step ${ratT(m)}, start ${vs(c)}.`, s:`That starts at ${ratT(m)} and steps by ${vs(c)}. The start and the step are the wrong way round.`, g:`That one goes ${m.n < 0 ? "up" : "down"}. This line goes ${way}.`, c:`That one starts at ${vs(-c)}. This line starts at ${vs(c)}.`, p:`That one starts at 1. This line goes through (0, 0).` } }, w:[{ h:eq, ans:true, gate:"eq" }] });
    chkStep(add, q, R, L);
    add("live", "Your own line", `Drag the two points to make a line. Hide the equation, and let the class read it from the graph.`, { side:readCard, sideKey:"live" });
  }
  function chkStep(add, q, R, L){ const [x, y] = R.far; add("chk", "Check with another point", `A point is on the line when its two numbers fit the equation. Put in ${x_} = ${vs(x)} and see whether you get ${y_} = ${vs(y)}.`, { say:`${PT([x, y])}<br>${subH(L, x)} = ${GR(vs(y))} ✓`, w:[{ h:`${x_} = ${vs(x)}: ${subH(L, x)} = ${vs(y)} ✓` }] }); }

  /* ---------------- tab 4: draw a graph ---------------- */
  function stepsDraw(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), eqC = eqH(L, { col:true, flip:q.flip }), way = m.n < 0 ? "down" : "up", h = Math.abs(m.n);
    add("p1", "Put in the start", `Click where ${eq} crosses the y-axis.`, { side:() => clickCard(1), sideKey:"p1", spot:"p1", w:[{ h:eqC }] });
    add("p2", "Use the step", "", { tipNow:() => { const a = S.votes.p1; return `${a ? (eqP(a, [0, c]) ? `Yes, it starts at ${PT([0, c])}.` : `It starts at ${PT([0, c])}, where ${x_} = 0.`) : `It starts at ${PT([0, c])}.`} From there, use the step to find another point. Click it.`; }, side:() => clickCard(2), sideKey:"p2", spot:"p2" });
    add("line", "Draw the line", "", { dur:2600, tipNow:() => { const b = S.votes.p2, fb = b && Math.abs(yOf(L, b[0]) - b[1]) < 1e-9 && b[0] !== 0; return `Start at ${vs(c)}. Then ${vs(m.d)} across, ${vs(h)} ${way}${m.d === 1 ? "" : `: a step of ${ratT(m)}`}.${b ? ` Your point: ${PT(b)}${fb ? " ✓" : b[0] === 0 ? ", but that is on the y-axis" : `. At x = ${vs(b[0])} the line is at ${ratT(rat(m.n * b[0] + c * m.d, m.d))}`}.` : ""}`; }, say:`start ${BL(vs(c))}<br>step ${O(ratT(m))}`, w:[SENT(`Start at ${BL(vs(c))}. For every ${vs(m.d)} across, go ${way} ${O(vs(h))}.`, { ans:true })] });
    chkStep(add, q, R, L);
    add("live", "Make this line", `Drag the two points until your line is the one in the card.`, { side:drawCard, sideKey:"live" });
  }

  /* ---------------- tab 4: from a table ---------------- */
  function stepsTable(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), d = r6(m.v * R.dx), rows = R.rows, n = rows.length, zi = q.xs.indexOf(0), ex = rows[n - 1];
    add("fill", "Fill in the table", `Put each ${x_} into the equation to get its ${y_}. Each row is one point.`, { dur:n * 720, lin:.03, say:`${x_} = ${vs(ex[0])}:<br>${subH(L, ex[0])} = ${GR(vs(ex[1]))}`, w:[{ h:eq }, { h:() => recL(rows, { upto:isS(S.step, "fill") && S.pr < 1 ? Math.floor(S.pr * n * 1.02 + .2) : n }), tab:true, live:true, until:"same" }] });
    add("same", "What stays the same?", `Look down the ${y_} column, from each row to the next.`, { dur:1400, ask:{ q:`What does ${y_} do from row to row?`, ok:"a", opts:shufBy(q, uniq([["a", `goes ${ups(d)} ${vs(Math.abs(d))} every time`], ["b", `goes ${ups(c)} ${vs(Math.abs(c))} every time`], ["c", "is multiplied by the same number"]])).map(([k, t]) => [k, cap(t)]), why:{ a:`Yes: ${rows.slice(0, 4).map(r => vs(r[1])).join(", ")}… The step is always ${vs(d)}${R.dx > 1 ? ` for every ${R.dx} across` : ""}, so the points are in a straight line.`, b:`Work out one of them: from ${vs(rows[0][1])} to ${vs(rows[1][1])}.`, c:`Try it: ${vs(rows[zi][1])} and ${vs(rows[zi + 1][1])}, then ${vs(rows[zi + 1][1])} and ${vs(rows[zi + 2][1])}. It is what you add that stays the same.` } }, w:[{ h:recL(rows, { st:stepB, start:false, on:null }), tab:true, until:"zero" }] });
    add("zero", "Where is the start?", `The start is the ${y_} that goes with ${x_} = 0.`, { ask:{ keep:true, q:"Which row shows the start?", ok:"z", opts:[["f", `${x_} = ${vs(rows[0][0])}`], ["z", `${x_} = 0`], ["l", `${x_} = ${vs(ex[0])}`]], why:{ z:`Yes: (0, ${vs(c)}) is on the y-axis. The start is ${vs(c)}, the number on its own in the equation.`, f:`That is the first row of the table, but the graph starts counting at ${x_} = 0.`, l:`That is the last row of the table. The start is on the y-axis.` } }, w:[{ h:recL(rows, { st:stepB }).replace(/<tr class="">/g, (z => () => `<tr class="${z++ === zi ? "st0" : ""}">`)(0)), tab:true }] });
    add("join", "Join them", `Only ${n} points were worked out. The line shows all the others as well, in between and beyond.`, { dur:1700, say:eqH(L, { col:true, flip:q.flip }), w:[{ h:`${R.dx > 1 ? `${m_} = ${FR(vs(d), vs(R.dx))} = ${O(ratH(m))}` : `${m_} = ${O(ratH(m))}`}, &nbsp;${c_} = ${BL(vs(c))}`, ans:true }] });
    if(set.what){ const g = R.dx * 2, D = r6(m.v * g); add("what", "What if…?", `Another table of the same line.`, { dur:1300, ask:{ q:`Suppose ${x_} goes up by ${g} each time. What does ${y_} do?`, ok:"a", opts:shufBy(q, uniq([["a", `goes ${ups(D)} ${vs(Math.abs(D))}`], ["b", `still goes ${ups(d)} ${vs(Math.abs(d))}`], ["c", `goes ${ups(d)} ${vs(Math.abs(d) + R.dx)}`]])).map(([k, t]) => [k, cap(t)]), why:{ a:`Yes: twice as far across, so twice as far ${ups(d)}. The gradient is still ${ratT(m)}, so divide: ${vs(D)} ÷ ${g}.`, b:`That is for ${R.dx} across. Now each jump is ${g} across.`, c:`It is the same line, so the triangle keeps its shape: twice as far across, twice as far ${ups(d)}.` } }, w:[SENT(`Check how far ${x_} goes. Gradient = change in ${y_} ÷ change in ${x_}.`, { gate:"what" })] }); }
    add("live", "Your own line", `Drag the two points. Watch the table: what stays the same between its rows?`, { side:tableCard, sideKey:"live" });
  }

  /* ---------------- tab 4: is the point on the line? ---------------- */
  function stepsOn(add, q, R, set){
    const L = q.L, [x, y] = q.P, eq = eqH(L, { flip:q.flip }), W = { y:"yes", n:"no" }, d = R.d;
    if(set.pred) add("pred", "What do you think?", `No graph yet. How could you be sure?`, { ask:{ q:`Is P${PT(q.P)} on the line?`, hold:true, ok:R.ok ? "y" : "n", opts:[["y", "Yes"], ["n", "No"]] }, w:[{ h:eq }] });
    add("sub", "Try its numbers", "", { tipNow:() => `Put ${x_} = ${vs(x)} into the equation. It gives ${y_} = ${vs(R.y)}, and P has ${y_} = ${vs(y)}. ${R.ok ? "They match, so P is on the line." : "They don’t match, so P isn’t on the line."}${verdict("pred", W, R.ok ? "y" : "n")}`, say:`${subH(L, x)} = ${R.ok ? GR(vs(R.y)) : `<b class="cM">${vs(R.y)}</b>`}<br>P is at ${vs(y)} ${R.ok ? "✓" : "✗"}`, w:(set.pred ? [] : [{ h:eq }]).concat([{ h:`${x_} = ${vs(x)}: ${subH(L, x)} = ${vs(R.y)}` }, SENT(R.ok ? `P has ${y_} = ${vs(y)} too: it is on the line.` : `P has ${y_} = ${vs(y)}, not ${vs(R.y)}: it isn’t on the line.`, { ans:true })]) });
    add("see", "See it on the graph", R.ok ? `The equation gives the height of the line at every ${x_}. At ${x_} = ${vs(x)} the line is exactly at P.` : `The equation gives the height of the line at every ${x_}. At ${x_} = ${vs(x)} the line is at ${vs(R.y)}, and P is ${vs(Math.abs(d))} ${d > 0 ? "above" : "below"} it.`, { dur:2000, say:R.ok ? "P is on the line." : `P is ${O(vs(Math.abs(d)))} ${d > 0 ? "above" : "below"} the line.` });
    add("live", "Explore", `Drag P. Find some points that are on the line. What do their numbers have in common?`, { side:onCard, sideKey:"live" });
  }

  /* ---------------- tab 4: which line is it? ---------------- */
  function stepsPick(add, q, R, set){
    const L = q.L, m = L.m, c = L.c.v, eq = eqH(L, { flip:q.flip }), let_ = i => "ABCD"[i], W = Object.fromEntries(q.list.map((l, i) => [let_(i), "line " + let_(i)])), n1 = q.list.map((l, i) => [l, let_(i)]).filter(([l]) => l.L.c.v !== c).map(z => z[1]), n2 = q.list.map((l, i) => [l, let_(i)]).filter(([l]) => l.L.c.v === c && l.t !== "ok").map(z => z[1]), bw = q.list.find(l => l.L.c.v === c && l.t !== "ok");
    add("pred", "Which one is it?", `Click the line, or its letter.`, { ask:{ q:`Which line is ${eq}?`, hold:true, board:true, ok:R.ok, opts:q.list.map((l, i) => [let_(i), let_(i)]) }, w:[{ h:eq }] });
    add("start", "Check the start", `It has to cross the y-axis at ${vs(c)}. That rules out ${listAnd(n1)}.`, { dur:1300, say:`start ${BL(vs(c))}`, w:[SENT(`Start ${BL(vs(c))}: not ${listAnd(n1)}.`)] });
    add("step", "Check the step", n2.length ? `It has to go ${m.n < 0 ? "down" : "up"} ${ratT(absR(m))} for every 1 across. ${n2[0]} goes ${bw.L.m.n < 0 ? "down" : "up"} ${ratT(absR(bw.L.m))}.` : `It has to go ${m.n < 0 ? "down" : "up"} ${ratT(absR(m))} for every 1 across, and it does.`, { dur:1800, say:`step ${O(ratT(m))}`, w:[SENT(`Step ${O(ratH(m))}${n2.length ? `: not ${listAnd(n2)}` : ""}.`)] });
    add("eq", `It is line ${R.ok}`, "", { dur:1200, tipNow:() => `Start ${vs(c)} and step ${ratT(m)}: only line ${R.ok} has both.${verdict("pred", W, R.ok)} The other three each have one thing wrong.`, side:pickCard, sideKey:"eq", w:[{ h:`${eqH(L, { col:true, flip:q.flip })}`, ans:true }] });
  }

  /* ---------------- tab 5: parallel ---------------- */
  function stepsPar(add, q, R, set){
    const { A, B, gap } = R, m = A.m, way = m.n < 0 ? "down" : "up", W = { no:"never", r:"yes, a long way to the right", l:"yes, a long way to the left" };
    if(set.pred) add("pred", "Will they ever meet?", `The lines go on for ever in both directions.`, { ask:{ q:"Will these two lines ever meet?", hold:true, ok:"no", opts:[["no", "Never"], ["r", "Yes, a long way to the right"], ["l", "Yes, a long way to the left"]] }, w:[{ h:eqH(A) }, { h:eqH(B) }] });
    add("gap", "Measure the gap", `Straight up from one line to the other, at a few different places.`, { dur:2400, say:`The gap is always ${GR(vs(gap))}`, w:(set.pred ? [] : [{ h:eqH(A) }, { h:eqH(B) }]).concat([{ h:`<table class="grid2"><tr><th>${x_}</th><th>top line</th><th>bottom line</th><th>gap</th></tr>${gapXs(R).map(x => `<tr><td>${vs(x)}</td><td>${ratT(rat(r6(yOf(A, x) * m.d), m.d))}</td><td>${ratT(rat(r6(yOf(B, x) * m.d), m.d))}</td><td class="cG">${vs(gap)}</td></tr>`).join("")}</table>`, tab:true, until:"what" }]) });
    add("same", "Why it never changes", "", { dur:2000, tipNow:() => `Both lines go ${way} ${ratT(absR(m))} for every 1 across, so neither one ever catches up.${verdict("pred", W, "no")} Lines that never meet are parallel.`, say:`The same step: ${O(ratT(m))}`, w:[SENT(`Parallel lines have the same gradient: ${m_} = ${ratH(m)} for both.`, { ans:true })] });
    if(set.what){ const d = .1, far = r6(gap / d); add("what", "Nearly the same", `Change the bottom line’s gradient by just 0.1, to ${vs(r6(m.v + .1))}.`, { dur:1400, ask:{ q:"Will the two lines meet now?", ok:"y", opts:[["y", "Yes, somewhere"], ["n", "No, they still look parallel"]], why:{ y:`Yes: the gap of ${vs(gap)} gets 0.1 smaller for every 1 across. ${vs(gap)} ÷ 0.1 = ${vs(far)}, so they meet at ${x_} = ${vs(far)}.`, n:`They do look it, but the gap of ${vs(gap)} gets 0.1 smaller for every 1 across. They meet at ${x_} = ${vs(far)}. Check the gradients, not the picture.` } }, w:[SENT(`Not parallel unless the gradients are exactly the same.`, { gate:"what" })] }); }
    add("live", "Explore", `Drag the points on the purple line. When do the lines never meet? Where do they meet when they aren’t parallel?`, { side:twoCard, sideKey:"live" });
  }
  const gapXs = R => { const a = [-3, -1, 2, 4]; return a; };

  /* ---------------- tab 5: perpendicular ---------------- */
  function stepsPerp(add, q, R, set){
    const { A, B } = R, m = A.m, m2 = B.m, d = m.d, n = Math.abs(m.n), wA = m.n < 0 ? "down" : "up", wB = m2.n < 0 ? "down" : "up", one = Math.abs(m.v) === 1;
    add("tri", "A triangle on the line", `From ${PT(R.P)}: ${vs(d)} across, ${vs(n)} ${wA}. So the gradient is ${ratT(m)}.`, { dur:1900, say:`${m_}₁ = ${O(ratH(m))}`, w:[{ h:eqH(A) }, { h:`${m_}₁ = ${O(ratH(m))}` }] });
    const opt = uniq([["a", m2], ["r", rat(-m2.n, m2.d)], ["n", rat(-m.n, m.d)], ["s", m]].map(([k, r]) => [k, ratH(r)])), W = Object.fromEntries(opt);
    if(set.pred) add("pred", "Now a quarter turn", `Turn the line, and its triangle, a quarter turn about ${PT(R.P)}. Which way will the triangle’s sides go?`, { ask:{ q:"What will the new gradient be?", hold:true, ok:"a", opts:shufBy({ tab:5, m:m.v, c:A.c.v }, opt) } });
    add("turn", "Turn it", "", { dur:3000, lin:.04, tipNow:() => `What went across now goes up, and what went ${wA} now goes ${m.n < 0 ? "across to the right" : "across to the left"}. So the new line goes ${wB} ${vs(d)} for every ${vs(n)} across.${verdict("pred", W, "a")}`, say:`${m_}₂ = ${PU(ratH(m2))}`, w:[{ h:`${m_}₂ = ${PU(ratH(m2))}` }] });
    add("mult", "Multiply the gradients", one ? `Each one is the other turned upside down, with the sign changed. For 1 and −1, upside down looks the same.` : `The rise and the run swap places, and one of them changes sign. So the two fractions cancel, and what is left is −1.`, { say:`${ratH(m)} × ${m2.n < 0 ? `(${ratH(m2)})` : ratH(m2)} = ${GR("−1")}`, w:[{ h:`${m_}₁ × ${m_}₂ = ${ratH(m)} × ${m2.n < 0 ? `(${ratH(m2)})` : ratH(m2)} = −1`, ans:true }, SENT("Perpendicular lines: the product of the gradients is −1.")] });
    if(set.what) add("what", "One pair is different", `A level line and an upright line are perpendicular too.`, { dur:1500, ask:{ q:"Is the product of their gradients −1?", ok:"n", opts:[["y", "Yes, for every pair"], ["n", "No, not for this pair"]], why:{ n:`Right: the upright line has no gradient, so there is nothing to multiply. The rule is for every other pair.`, y:`The level line has a gradient of 0, but the upright line’s gradient is undefined. There is nothing to multiply.` } } });
    add("live", "Explore", `Drag the end of either line to turn them both. What happens to the two gradients? What stays the same?`, { side:perpCard, sideKey:"live" });
  }

  /* ---------------- tab 5: parallel, perpendicular or neither? ---------------- */
  const KIND = { par:"parallel", perp:"perpendicular", no:"neither" };
  function stepsKind(add, q, R, set){
    const { A, B, p, ok } = R, ea = eqH(A), eb = eqH(B, { flip:q.flipB }), mm = `${ratH(A.m)} × ${B.m.n < 0 ? `(${ratH(B.m)})` : ratH(B.m)}`;
    add("pred", "What do you think?", `No graph yet. Which part of each equation do you need?`, { ask:{ q:"Parallel, perpendicular or neither?", hold:true, ok, opts:[["par", "Parallel"], ["perp", "Perpendicular"], ["no", "Neither"]] }, w:[{ h:ea }, { h:eb }] });
    add("grad", "Read the gradients", q.flipB ? `The gradient is the number with ${x_}, wherever it is written.` : `The gradient is the number with ${x_}. The starts don’t matter here.`, { say:`${m_}₁ = ${O(ratH(A.m))}<br>${m_}₂ = ${PU(ratH(B.m))}`, w:[{ h:`${m_}₁ = ${O(ratH(A.m))}, &nbsp;${m_}₂ = ${PU(ratH(B.m))}` }] });
    const why = ok === "par" ? "The gradients are the same, so the lines are parallel." : ok === "perp" ? "The product is −1, so the lines are perpendicular." : q.t === "flipped" ? "One is the other turned upside down, but the sign has to change as well." : q.t === "minus" ? "Only the sign has changed. One also has to be the other turned upside down." : "The gradients aren’t the same, and their product isn’t −1.";
    add("test", "Test them", "", { tipNow:() => `${why}${verdict("pred", KIND, ok)}`, say:ok === "par" ? "The same gradient" : `${mm} = ${ok === "perp" ? GR("−1") : `<b class="cM">${ratT(rat(r6(A.m.n * B.m.n), A.m.d * B.m.d))}</b>`}`, w:[{ h:ok === "par" ? `${m_}₁ = ${m_}₂` : `${m_}₁ × ${m_}₂ = ${mm} = ${ratH(rat(r6(A.m.n * B.m.n), A.m.d * B.m.d))}` }, SENT(cap(KIND[ok]) + (ok === "no" ? ": they meet, but not at a right angle." : "."), { ans:true })] });
    add("see", "See them on the graph", ok === "par" ? `They go ${ups(A.m.n)} side by side and never meet.` : ok === "perp" ? "They meet at a right angle." : "They meet, but not at a right angle.", { dur:2000, say:cap(KIND[ok]) });
    add("live", "Explore", `Drag the points on the purple line. Make it parallel to the other line. Then make it perpendicular.`, { side:twoCard, sideKey:"live" });
  }

  /* ---------------- tab 5: find the equation ---------------- */
  function stepsEqn(add, q, R, set){
    const { A, B } = R, par = q.rel === "par", rel = par ? "parallel" : "perpendicular", [x, y] = q.P, m = B.m, c = B.c.v, k = Math.abs(x) / m.d, inv = rat(-A.m.d, A.m.n);
    add("see", "What we know", `The new line is ${rel} to ${eqH(A)} and goes through P${PT(q.P)}. A line needs a step and a start.`, { dur:1500, say:`${cap(rel)} to ${eqH(A)}, through P${PT(q.P)}`, w:[{ h:eqH(A), until:"start" }] });
    add("grad", "The step", par ? "Parallel lines have the same gradient." : "Perpendicular: the rise and the run swap places, and one of them changes sign.", { ask:{ q:"What is the new line’s gradient?", ok:"a", opts:shufBy({ tab:5, m:m.v, c:A.c.v, v:x }, uniq([["a", m], ["o", par ? inv : A.m], ["r", par ? rat(-A.m.n, A.m.d) : rat(A.m.d, A.m.n)], ["z", par ? rat(A.m.d, A.m.n) : rat(-A.m.n, A.m.d)]].map(([k, r]) => [k, ratH(r)]))), why:{ a:par ? `Yes: the same as ${eqH(A)}.` : `Yes: ${ratH(A.m)} × ${m.n < 0 ? `(${ratH(m)})` : ratH(m)} = −1.`, o:par ? "That would be perpendicular." : "That would be parallel.", r:par ? `Then one line would go up and the other down.` : `Turned upside down, yes, but the sign has to change too. The product has to be −1.`, z:par ? "Parallel lines have the same gradient. There is nothing to turn upside down." : "Only the sign has changed. Turn it upside down as well." } }, w:[{ h:`${m_} = ${O(ratH(m))}`, gate:"grad" }] });
    add("start", "The start", `From P, step back to the y-axis: ${vs(Math.abs(x))} ${x > 0 ? "back" : "across"} is ${k === 1 ? "one step" : `${vs(k)} steps`} of ${vs(m.d)} across and ${vs(Math.abs(m.n))} ${(m.n < 0) === (x > 0) ? "up" : "down"}.`, { dur:2400, ask:{ q:"Where does the new line cross the <span class=\"nw\">y-axis</span>?", ok:"a", opts:shufBy({ tab:5, m:m.v, c, v:y }, uniq([["a", vs(c)], ["y", vs(y)], ["w", vs(r6(y + m.v * x))]].concat(r6(y + m.v * x) === y ? [["b", vs(A.c.v)]] : []))), why:{ a:`Yes: ${c_} = ${vs(c)}.`, y:`That is P’s height. The start is where ${x_} = 0.`, w:`Check the direction: going ${x > 0 ? "back to the left" : "across to the right"}, does this line go up or down?`, b:"That is where the first line crosses." } }, w:[{ h:`${vs(y)} = ${m.n < 0 ? MINUS : ""}${Math.abs(m.v) === 1 ? "" : numH(m) + " × "}${Math.abs(m.v) === 1 && m.n > 0 ? vs(x) : neg(x)} + ${c_}`, gate:"start" }, { h:`${vs(y)} = ${vs(r6(m.v * x))} + ${c_}`, gate:"start" }, { h:`${c_} = ${BL(vs(c))}`, gate:"start" }] });
    add("eq", "Put them together", `Check with P: ${subH(B, x)} = ${vs(y)} ✓`, { dur:1700, say:eqH(B, { col:true }), w:[{ h:eqH(B, { col:true }), ans:true }] });
    add("live", "Explore", `Drag P. The new line has to stay ${rel}. What changes in its equation, and what doesn’t?`, { side:eqnCard, sideKey:"live" });
  }

  /* =====================================================================
     THE PLANE: the chart (tab 1), and straight lines (tabs 3, 4 and 5)
     ===================================================================== */
  const CA = COL.tealD, CB = COL.times, CS = COL.start, CO = COL.step, CG = COL.ans;
  const liveOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].sideKey === "live"), spotOn = () => !!(S.q && atRest() && ST[S.step] && ST[S.step].spot);
  const ROAM = { x0:-7.6, x1:7.6, y0:-6.3, y1:6.5 }, lw = () => Math.max(3.4, G.u * .23);
  const isDnl = q => q.tab === 2 || q.kind === "temp", isStory = q => q.kind === "up" || q.kind === "down";
  function winFor(k){
    const q = S.q, id = idAt(k);
    if(q.kind === "chart"){
      if(["eq", "what"].includes(id)) return q.op === "sum" || q.op === "prod" ? { x0:-4.5, x1:12.6, y0:-4.2, y1:11.4 } : { x0:-7, x1:8.5, y0:-5.6, y1:9.4 };
      const W = op => ({ x0:-1.45, x1:op === "prod" ? 12.7 : 10.7, y0:-1.4, y1:TOPY(op) + 1.25, ax:0, ay:0 });
      if(id === "live"){ const L = S.live, z = L ? L.z : 0, a = W(L ? L.op : q.op), b = { x0:-7, x1:12, y0:-5.6, y1:9.6 }; return z <= 0 ? a : z >= 1 ? b : Object.assign(mixW(a, b, z), { ax:lerp(0, .5, z), ay:lerp(0, .5, z) }); }
      return W(q.op);
    }
    if(q.kind === "table" && id !== "live") return winOf(S.R.rows, { pad:1.4, min:[9, 8] });
    if(q.kind === "plain" && id === "xint" && Math.abs(S.R.xi) > 7){ const c = Math.max(Math.abs(S.R.xi) * 1.15 + 1, Math.abs(q.L.c.v) + 1.5); return { x0:-c, x1:c, y0:-c * .8, y1:c * .8 }; }
    if(q.kind === "eqn" && S.R.X && Math.abs(S.R.B.c.v) > 6) return Object.assign({}, ROAM, { y0:Math.min(-6.3, S.R.B.c.v - 1.2), y1:Math.max(6.5, S.R.B.c.v + 1.2) });
    if((q.L || q.A) && [q.L, q.A, q.B, S.R.B].some(l => l && !l.k && Math.abs(l.c.v) > 6)){ const c = Math.max(...[q.L, q.A, q.B, S.R.B].map(l => l && !l.k ? Math.abs(l.c.v) : 0)) + 1.5; return { x0:-c, x1:c, y0:-c, y1:c }; }
    return ROAM;
  }
  function planeNow(k){
    const at = j => planeF(boxAt(j), winFor(j)); let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x0 - F.x0) + Math.abs(A.x1 - F.x1) + Math.abs(A.y0 - F.y0) + Math.abs(A.y1 - F.y1) + Math.abs(A.h - F.h) + Math.abs(A.y - F.y) > .01) F = planeMix(A, F, ST[k].lin ? ease(seg(G.e, 0, .12)) : ease(seg(G.e, 0, .7))); }
    G.rc = { x0:F.x + 1, x1:F.R - 1, y0:F.y + 1, y1:F.B - 1 }; return F;
  }
  function planeAt(k){ const e = G.e; G.e = 1; const F = isDnl(S.q) ? dnlF(k) : isStory(S.q) ? storyF(k) : planeNow(k); G.e = e; return F; }

  /* ---------------- tab 1: a number at every point ---------------- */
  const QF = v => { if(!isFinite(v)) return ""; const r = rat(Math.round(v * 60), 60), t = r.d === 1 ? vs(r.n) : r.d <= 4 && r.n < 120 ? ratT(r) : ""; return t; };
  function numsOf(F, op, o){
    o = o || {}; const s = F.s, fs = clamp(s * (s < 24 ? .5 : .42), 7.5, G.u * 1.1), f = OPS[op].f, x0 = Math.max(Math.ceil(F.x0 + .3), o.pos ? 0 : -99), x1 = Math.floor(F.x1 - .3), y0 = Math.max(Math.ceil(F.y0 + .3), o.pos ? 0 : -99), y1 = Math.floor(F.y1 - .3), skip = o.skip || (() => false); let h = "";
    const on = (x, y) => (x === 0 || y === 0) ? `<circle cx="${f1(F.X(x))}" cy="${f1(F.Y(y))}" r="${f1(s * .4)}" fill="#fff"/>` : "";
    for(let x = x0; x <= x1; x++) for(let y = y0; y <= y1; y++){ if(skip(x, y)) continue; const t = op === "quo" ? QF(f(x, y)) : vs(f(x, y)), a = o.t == null ? 1 : seg(o.t, (x + y) / 32, (x + y) / 32 + .16); if(!t || a <= 0) continue; h += on(x, y) + `<text x="${f1(F.X(x))}" y="${f1(F.Y(y) + fs * .35)}" font-size="${f1(fs * (t.length > 2 ? .84 : 1))}" text-anchor="middle" class="mt halo" fill="${COL.muted}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}>${t}</text>`; }
    return rawS("cnum", h, { o:o.o == null ? 1 : o.o, z:1 });
  }
  /* the numbers along the bottom and up the side, in a strip like the edges of a times table chart */
  function edgeS(sp, F, o){
    const s = F.s, fs = clamp(s * .44, 8, G.u * 1.12), a = F.X(-1.28), b = F.X(-.56), c = F.Y(-.56), d = F.Y(-1.24), z = G.u * .3, X = [], Y = [], T = (x, y, t, it) => `<text x="${f1(x)}" y="${f1(y + fs * .35)}" font-size="${f1(it ? fs * 1.15 : fs)}" text-anchor="middle" class="mt${it ? " it" : ""}" fill="#1e3a8a">${t}</text>`, tp = F.Y(Math.floor(F.y1 - .3)) , rt = Math.floor(F.x1 - .35);
    for(let x = 0; x <= rt; x++) X.push(x === rt ? T(F.X(x), (c + d) / 2, "x", true) : T(F.X(x), (c + d) / 2, x)); const top = Math.floor(F.y1 - .35); for(let y = 0; y <= top; y++) Y.push(y === top ? T((a + b) / 2, F.Y(y), "y", true) : T((a + b) / 2, F.Y(y), y));
    sp.push(rawS("edge", `<rect x="${f1(a)}" y="${f1(F.y + z)}" width="${f1(b - a)}" height="${f1(d - F.y - z)}" rx="${f1(z)}" fill="#e0e7ff"/><rect x="${f1(a)}" y="${f1(c)}" width="${f1(F.R - a - z)}" height="${f1(d - c)}" rx="${f1(z)}" fill="#e0e7ff"/>${X.join("")}${Y.join("")}`, { z:1, o:o == null ? 1 : o }));
  }
  /* a point that says the number we are looking for */
  function hitS(sp, F, p, t, o){ o = o || {}; const r = clamp(F.s * .42, 7, G.u * .95), P = F.P(p), k = "hit" + p[0] + "_" + p[1], c = o.c || CG; sp.push(rawS(k, `<circle cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" fill="${c}" stroke="#fff" stroke-width="1.6"/><text x="${f1(P[0])}" y="${f1(P[1] + r * .38)}" font-size="${f1(r * (t.length > 2 ? .84 : 1.06))}" text-anchor="middle" class="mt" fill="#fff">${t}</text>`, { z:3, o:o.o == null ? 1 : o.o })); }
  /* the curve x × y = v, only the part on the plane */
  function curveS(sp, key, F, v, c, o){
    o = o || {}; const p = 4, seg1 = s => { const P = []; for(let i = 0; i <= 90; i++){ const x = s * Math.exp(lerp(Math.log(Math.max(.04, v / 60)), Math.log(60), i / 90)), Q = F.P([x, v / x]); if(Q[0] > F.x + p && Q[0] < F.R - p && Q[1] > F.y + p && Q[1] < F.B - p) P.push(Q); } return P; };
    [1, -1].forEach((s, i) => { const P = seg1(s), n = o.t == null ? P.length : Math.max(2, Math.ceil(P.length * o.t)); if(P.length > 1) sp.push(plS(key + (i ? "n" : ""), P.slice(0, n), c, { sw:o.sw || lw(), z:2, dash:o.dash, soft:true, o:o.o == null ? 1 : o.o })); });
  }
  function ruleS(sp, key, F, op, v, c, o){ if(op === "prod") curveS(sp, key, F, v, c, o); else lineS(sp, key, F, OPS[op].L(v), c, o); }
  const ruleT = (op, v) => op === "prod" ? `~x~~y~ = ${vs(v)}` : eqT(OPS[op].L(v), {});
  function labRule(sp, key, F, op, v, c, o){
    if(op !== "prod"){ eqLabS(sp, key, F, OPS[op].L(v), ruleT(op, v), c, o); return; }
    const fs = G.u * 1.02, h = ruleT(op, v), w = txW(h, fs), C = [1.12, 1.5, .8, 1.9].map(z => { const x = Math.sqrt(v) * z, P = F.P([x, v / x]); return { x:P[0] + w / 2 + G.u * .5, y:P[1] - G.u * .3, pen:0 }; }); sp.push(txS(key, C[0].x, C[0].y, h, Object.assign({ fs, c, pri:5, alts:C.slice(1), z:3 }, (o || {}).fx || {})));
  }
  function sceneChart(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id], V = vs(q.v), op = q.op, H = R.hits.filter(p => p[0] < F.x1 - .2 && p[1] < F.y1 - .2), isH = (x, y) => Math.abs(OPS[op].f(x, y) - q.v) < 1e-9, get = (S.votes.find || {}).got || [];
    const zz = live ? (S.live || needLive()).z : 0, ch = live ? zz < 1 : ["card", "chart", "pred", "find", "all", "step"].includes(id); planeS(sp, F, ch ? { nums:zz > .5, names:zz > .5 } : {}); if(ch) edgeS(sp, F, 1 - seg(zz, 0, .5));
    if(id === "card"){ sp.push(numsOf(F, op, { pos:true })); return sp; }
    if(id === "chart"){
      sp.push(numsOf(F, op, { pos:true, t:e >= 1 ? null : seg(e, 0, .72) * 1.2 })); const t = seg(e, .7, 1);
      if(t > 0){ const a = F.P([0, 0]), b = F.P([3, 0]), c = F.P([3, 4]), r = clamp(F.s * .5, 8, u * 1.1), fx = { fi:[0, .01], soft:true }; sp.push(plS("w34", t < .5 ? [a, lerp2(a, b, t * 2)] : [a, b, lerp2(b, c, t * 2 - 1)], CB, Object.assign({ sw:Math.max(2.6, u * .17), dash:"6 5", z:2 }, fx))); if(t >= 1) sp.push(Object.assign({ t:"cir", k:"c34", x:c[0], y:c[1], r, c:CB, sw:3, z:3, o:1 }, { fi:[0, .01] })); }
      return sp;
    }
    if(id === "pred"){ sp.push(numsOf(F, op, { pos:true })); return sp; }
    if(id === "find"){
      sp.push(numsOf(F, op, { pos:true, skip:(x, y) => get.some(p => p[0] === x && p[1] === y) })); get.forEach(p => hitS(sp, F, p, V)); const w = S.votes.find && S.votes.find.last;
      if(w && !isH(w[0], w[1])){ const P = F.P(w), r = clamp(F.s * .46, 8, u); sp.push({ t:"cir", k:"miss", x:P[0], y:P[1], r, c:COL.red, sw:3, z:3, o:1 }); } return sp;
    }
    const dim = id === "all" ? .5 : id === "step" ? .3 : 0;
    if(dim) sp.push(numsOf(F, op, { pos:true, skip:isH, o:dim }));
    if(id === "all" || id === "step") H.forEach((p, i) => hitS(sp, F, p, V, id === "all" && !get.some(g => eqP(g, p)) ? { o:G.e < 1 ? seg(e, i / (H.length + 3), (i + 3) / (H.length + 3)) : 1 } : {}));
    if(id === "step"){
      const n = Math.min(H.length - 1, op === "quo" ? 4 : 5);
      if(op === "x"){ for(let i = 0; i < n; i++){ const t = seg(e, i / n, (i + 1) / n), a = F.P([q.v, i]), b = F.P([q.v, i + 1]); if(t > 0) sp.push(Object.assign(plS("st" + i, [a, lerp2(a, b, t)], CO, { sw:Math.max(3, u * .2), z:2, soft:true }), { fi:[0, .01] })); } }
      else if(op === "prod") for(let i = 0; i < n; i++){ const t = seg(e, i / n, (i + 1) / n); if(t <= 0) break; const a = H[i], b = H[i + 1], A = F.P(a), C = F.P([b[0], a[1]]), B = F.P(b), d = r6(b[1] - a[1]), fs = u * .92; sp.push(Object.assign(plS("st" + i, t < .5 ? [A, lerp2(A, C, t * 2)] : [A, C, lerp2(C, B, t * 2 - 1)], CO, { sw:Math.max(2.4, u * .16), z:2, soft:true }), { fi:[0, .01] })); if(t >= 1) sp.push(txS("stb" + i, C[0] + txW(vs(d), fs) / 2 + fs * .6, (C[1] + B[1]) / 2 + fs * .34, vs(d), { fs, c:CO, pri:6, alts:[{ x:C[0] + fs * .5, y:C[1] - fs * .5, pen:2 }] })); }
      else stairS(sp, "st", F, R.L, H[0][0], n, { t:e, ay:signed(R.L.m.v), ax:"1", all:F.s > u * 1.7 && op !== "y" });
      return sp;
    }
    if(id === "all") return sp;
    const dots = o => H.forEach(p => sp.push(dotS("d" + p[0] + "_" + p[1], F.P(p), CG, u * .3, { z:3, o:o == null ? 1 : o })));
    if(id === "join"){
      dots(); const M = F.P(R.mid); if(v != null) ruleS(sp, "rule", F, op, q.v, CA, {});
      ptS(sp, "mid", F, R.mid, { h:PT(R.mid), c:CB, off:op === "sum" || op === "prod" ? [1, -1] : op === "y" ? [0, -1] : [-1, -.4], r:u * .36 }); return sp;
    }
    if(id === "eq"){ dots(); ruleS(sp, "rule", F, op, q.v, CA, { t:e < 1 && IDX.join != null ? null : null }); labRule(sp, "lab", F, op, q.v, CA, {}); return sp; }
    if(id === "what"){
      const v2 = { sum:q.v - 3, diff:0, quo:q.v + 1, prod:q.v / 2, y:0, x:0 }[op]; ruleS(sp, "rule", F, op, q.v, v == null ? CA : COL.soft, {}); if(v == null) labRule(sp, "lab", F, op, q.v, CA, {});
      else { ruleS(sp, "rule2", F, op, v2, CB, { sw:lw() * 1.15 }); if(op === "y" || op === "x") eqLabS(sp, "lab2", F, OPS[op].L(0), ruleT(op, 0), CB, { at:[.86, .16, .74, .26], side:op === "y" ? 1 : -1 }); else labRule(sp, "lab2", F, op, v2, CB, {}); }
      return sp;
    }
    /* explore: any rule, any number */
    const L = S.live || needLive(), at = isInt(L.v), no = 1 - seg(L.z, 0, .6), nm = no > 0;
    if(nm) sp.push(numsOf(F, L.op, { pos:true, skip:(x, y) => at && Math.abs(OPS[L.op].f(x, y) - L.v) < 1e-9, o:.62 * no }));
    if(L.op !== "prod" || L.v > 0) ruleS(sp, "rule", F, L.op, L.v, CA, { o:.9 });
    else if(L.v === 0){ lineS(sp, "rule", F, LN(0, 0), CA, {}); lineS(sp, "rulen", F, UP(0), CA, {}); }
    if(at){ const a = []; for(let x = Math.ceil(F.x0 + .3); x < F.x1 - .3; x++) for(let y = Math.ceil(F.y0 + .3); y < F.y1 - .3; y++) if(Math.abs(OPS[L.op].f(x, y) - L.v) < 1e-9) a.push([x, y]); const q1 = p => p[0] >= 0 && p[1] >= 0; if(nm) a.filter(q1).forEach(p => hitS(sp, F, p, vs(L.v))); else a.forEach(p => sp.push(dotS("d" + p[0] + "_" + p[1], F.P(p), CG, u * .28, { z:3 }))); if(!nm && !(L.op === "prod" && L.v <= 0)) labRule(sp, "lab", F, L.op, L.v, CA, {}); /* on the chart the equation is in the card, so nothing covers the numbers */ }
    return sp;
  }

  /* ---------------- straight lines on the plane ---------------- */
  const HR = () => clamp(G.u * .55, 9, 15);
  /* where the orange handle of a line sits: a grid point (or the nearest thing to one) that is on the plane */
  function pOf(m, c, px){ const ok = x => x !== 0 && Math.abs(x) <= 7 && Math.abs(c + m.v * x) <= 6 && isInt((m.n * x) / m.d); if(px != null && ok(px)) return [px, r6(c + m.v * px)]; for(const k of [1, 2, 3, 4, 5, 6, 7]) for(const s of [1, -1]) if(ok(k * m.d * s) && (m.d > 1 || k > 1 || Math.abs(m.v) > 2)) return [k * m.d * s, r6(c + m.v * k * m.d * s)]; for(const s of [1, -1]) if(ok(m.d * s)) return [m.d * s, r6(c + m.n * s)]; const x = Math.abs(m.v) > 0 ? clamp((c > 0 ? -1 : 1) * 3 / m.v, -6, 6) : 3; return [r6(x), r6(c + m.v * x)]; }
  const liveL = () => { const L = needLive(); return { m:L.m, c:toR(L.c) }; };
  /* the start on the y-axis, blue; o.h the words */
  function startS(sp, F, c, o){ o = o || {}; ptS(sp, "S", F, [0, c], { h:o.h === false ? null : o.h || vs(c), c:CS, off:o.off || [-1, -.35], r:G.u * .4, o:o.o == null ? 1 : o.o, z:4, pri:7 }); }
  /* one triangle of the step: d across, n up */
  const stepTri = (sp, key, F, L, x0, o) => { const m = L.m, s = (o && o.s) || 1, a = [x0, yOf(L, x0)], b = [x0 + s * m.d, r6(yOf(L, x0) + s * m.n)], [p, r] = s > 0 ? [a, b] : [b, a]; triS(sp, key, F, p, r, Object.assign({ ax:vs(m.d), ay:vs(m.n), pri:6 }, o || {})); };
  function handlesS(sp, F, L, px, c2){ const c = L.c.v, p = pOf(L.m, c, px); sp.push(hdlS("hc", F.P([0, c]), c2 || CS, HR()), hdlS("hp", F.P(p), c2 || CO, HR())); return p; }
  function spotS(sp, F, key, p, ok, c){ if(!p) return; const P = F.P(p), u = G.u; sp.push({ t:"cir", k:key, x:P[0], y:P[1], r:u * .62, c:ok == null ? COL.unk : ok ? CG : COL.red, sw:3, z:4, o:1 }); if(ok != null) sp.push(txS(key + "t", P[0] + u * 1.15, P[1] - u * .5, ok ? "✓" : "✗", { cls:"ui", fs:u * 1.1, c:ok ? CG : COL.red, pri:2, z:4, alts:[{ x:P[0] - u * 1.15, y:P[1] - u * .5 }, { x:P[0] + u * 1.15, y:P[1] + u * 1.2 }] })); }
  function sceneLine(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id]; planeS(sp, F);
    if(q.kind === "plain"){
      const L = q.L, c = L.c.v, B = R.base;
      if(id === "card") { lineS(sp, "base", F, B, COL.soft, {}); return sp; }
      if(id === "base"){ lineS(sp, "line", F, B, CA, { t:seg(e, .4, 1), from:0 }); stepTri(sp, "T", F, B, 0, { t:seg(e, 0, .6), s:1 }); eqLabS(sp, "lab", F, B, eqT(B, {}), CA, {}); return sp; }
      if(id === "pred"){ lineS(sp, "line", F, B, CA, {}); stepTri(sp, "T", F, B, 0, { o:.5 }); eqLabS(sp, "lab", F, B, eqT(B, {}), CA, {}); return sp; }
      if(id === "lift"){
        const t = ease(seg(e, .12, .9)), N = { m:L.m, c:{ v:c * t } }; lineS(sp, "base", F, B, COL.faint, {}); lineS(sp, "line", F, N, CA, {}); const w = clamp(Math.abs(6 / (L.m.v || 1)), 1.5, 5), xs = [-1, -.5, 0, .5, 1].map(z => r6(Math.round(w * z)));
        [...new Set(xs)].forEach((x, i) => { const a = F.P([x, L.m.v * x]), b = F.P([x, L.m.v * x + c * t]); if(Math.abs(L.m.v * x + c) < 6.4 && Math.abs(L.m.v * x) < 6.4 && dist(a, b) > u) sp.push(linS("up" + x, a, b, CS, { sw:Math.max(2.4, u * .15), z:3 })); });
        if(t >= 1){ const a = F.P([0, 0]), b = F.P([0, c]), fs = u; sp.push(txS("upt", a[0] + u * 1.1, (a[1] + b[1]) / 2 + fs * .34, `${c < 0 ? MINUS : "+"}${vs(Math.abs(c))}`, { fs, c:CS, pri:7, alts:[{ x:a[0] - u * 1.1, y:(a[1] + b[1]) / 2 + fs * .34 }] })); eqLabS(sp, "labB", F, B, eqT(B, {}), COL.muted, { pri:3 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); }
        return sp;
      }
      if(live){ const l = liveL(), L0 = needLive(); lineS(sp, "base", F, L, COL.faint, { dash:"8 7", sw:lw() * .7 }); lineS(sp, "line", F, l, CA, {}); if(l.m.n) stepTri(sp, "T", F, l, 0, { s:pOf(l.m, l.c.v, L0.px)[0] > 0 ? 1 : -1, mark:false }); handlesS(sp, F, l, L0.px); eqLabS(sp, "lab", F, l, eqT(l, {}), CA, {}); return sp; }
      lineS(sp, "line", F, L, CA, {}); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {});
      if(id === "start"){ startS(sp, F, c); stepTri(sp, "T", F, L, 0, { t:e, s:inWin([L.m.d, c + L.m.n]) ? 1 : -1 }); }
      if(id === "xint"){ startS(sp, F, c); const xr = rat(-L.c.n * L.m.d, L.m.n * L.c.d); if(v != null) ptS(sp, "X", F, [R.xi, 0], { h:ratT(xr), c:CG, off:[L.m.v > 0 ? 1 : -1, .8], r:u * .4 }); else { const P = F.P([R.xi, 0]); sp.push(txS("Xq", P[0], P[1] - u * .9, "?", { fs:u * 1.3, c:COL.unk, pri:8, alts:[{ x:P[0] + u, y:P[1] + u * 1.5 }] }), { t:"cir", k:"Xc", x:P[0], y:P[1], r:u * .55, c:COL.unk, sw:3, z:3, o:1 }); } }
      return sp;
    }
    if(q.kind === "read"){
      const L = q.L, c = L.c.v; if(live) return lineLive(sp, F, k);
      lineS(sp, "line", F, L, CA, {}); if(id === "card") return sp;
      if(id === "start"){ if(v != null) startS(sp, F, c, { h:PT([0, c]) }); else { const P = F.P([0, c]); sp.push({ t:"cir", k:"Xc", x:P[0], y:P[1], r:u * .6, c:COL.unk, sw:3, z:3, o:seg(e, .4, .9) }); } return sp; }
      startS(sp, F, c, id === "chk" ? { o:.6 } : {});
      if(id === "step") stepTri(sp, "T", F, L, 0, { t:e, s:R.s }); if(id === "eq"){ stepTri(sp, "T", F, L, 0, { s:R.s }); if(v != null) eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); }
      if(id === "step") ptS(sp, "P2", F, R.P, { c:CO, r:u * .32, o:seg(e, .7, .9) });
      if(id === "chk"){ eqLabS(sp, "lab", F, L, eqT(L, {}), CA, {}); chkS(sp, F, L, R.far, e); }
      return sp;
    }
    if(q.kind === "draw"){
      const L = q.L, c = L.c.v, a = S.votes.p1, b = S.votes.p2; if(live) return makeLive(sp, F, k); if(id === "card") return sp;
      if(id === "p1"){ spotS(sp, F, "g1", a); return sp; } if(id === "p2"){ if(a && !eqP(a, [0, c])) spotS(sp, F, "g1", a); startS(sp, F, L.c.v); spotS(sp, F, "g2", b); return sp; }
      if(id === "line"){ const s0 = seg(e, .05, .2); startS(sp, F, c, { o:s0 }); stepTri(sp, "T", F, L, 0, { t:seg(e, .2, .62), s:R.s }); ptS(sp, "P2", F, R.P, { c:CO, r:u * .32, o:seg(e, .58, .66) }); lineS(sp, "line", F, L, CA, { t:seg(e, .64, 1), from:0 }); if(a) spotS(sp, F, "g1", a, eqP(a, [0, c])); if(b) spotS(sp, F, "g2", b, b[0] !== 0 && Math.abs(yOf(L, b[0]) - b[1]) < 1e-9); return sp; }
      lineS(sp, "line", F, L, CA, {}); startS(sp, F, c, { o:.6 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); chkS(sp, F, L, R.far, e); return sp;
    }
    if(q.kind === "table"){
      const L = q.L, rows = R.rows, n = rows.length; if(live) return lineLive(sp, F, k); if(id === "card") return sp;
      const shown = id === "fill" ? e * n * 1.02 + .2 : 99;
      rows.forEach((r, i) => { const t = clamp(shown - i, 0, 1); if(t <= 0) return; ptS(sp, "r" + i, F, r, { c:id === "zero" && v != null && r[0] === 0 ? CS : CA, r:u * (id === "zero" && v != null && r[0] === 0 ? .44 : .34), h:id === "fill" && (e >= 1 ? i === n - 1 : i === Math.floor(shown)) || id === "zero" && v != null && r[0] === 0 ? PT(r) : null, off:[L.m.v > 0 ? -1 : 1, -.4], o:e < 1 && id === "fill" ? seg(t, 0, .3) : 1 }); });
      if(id === "same"){ rows.slice(1).forEach((r, i) => { const a = rows[i], t = seg(e, i / n, (i + 1) / n), A = F.P(a), C = F.P([r[0], a[1]]), B = F.P(r); if(t > 0) sp.push(Object.assign(plS("st" + i, t < .5 ? [A, lerp2(A, C, t * 2)] : [A, C, lerp2(C, B, t * 2 - 1)], CO, { sw:Math.max(2.4, u * .16), z:1, soft:true }), { fi:[0, .01] })); }); if(e >= 1){ const a = rows[n - 2], r = rows[n - 1], C = F.P([r[0], a[1]]), B = F.P(r), t = signed(r6(r[1] - a[1])), fs = u * .95; if(v != null) sp.push(txS("stb", C[0] + txW(t, fs) / 2 + fs * .4, (C[1] + B[1]) / 2 + fs * .34, t, { fs, c:CO, pri:7 })); sp.push(txS("sta", (F.P(a)[0] + C[0]) / 2, C[1] + (L.m.v > 0 ? fs * 1.05 : -fs * .45), vs(R.dx), { fs, c:CO, pri:6 })); } }
      if(id === "join" || id === "what"){ lineS(sp, "line", F, L, CA, { t:id === "join" ? e : 1, from:0, z:1 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {}); }
      if(id === "what" && v != null){ const g = R.dx * 2, x0 = q.xs[1], D = r6(L.m.v * g); triS(sp, "T2", F, [x0, yOf(L, x0)], [x0 + g, yOf(L, x0 + g)], { ax:vs(g), ay:vs(D), c:CB, pri:8, mark:false }); }
      return sp;
    }
    if(q.kind === "on"){
      const L = q.L, Pq = live ? needLive().P : q.P, y = yOf(L, Pq[0]), on = Math.abs(Pq[1] - y) < 1e-9; if(id === "card" || id === "pred" || id === "sub"){ ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:CB, off:[1, -1], r:u * .4 }); return sp; }
      lineS(sp, "line", F, L, CA, { t:id === "see" ? seg(e, .05, .6) : 1, from:0 }); eqLabS(sp, "lab", F, L, eqT(L, { flip:q.flip }), CA, {});
      if(!on && Math.abs(y) < 9){ const a = F.P([Pq[0], y]), b = F.P(Pq), t = id === "see" ? seg(e, .6, .95) : 1; if(t > 0 && a[1] > F.y && a[1] < F.B){ sp.push(Object.assign(linS("d", a, lerp2(a, b, t), CO, { sw:Math.max(2.8, u * .18), z:3 }), { fi:[0, .01] }), dotS("Q", a, CA, u * .3, { z:4, o:t })); const tx = ratT(rat(Math.abs(r6((Pq[1] - y) * L.m.d)), L.m.d)); sp.push(txS("dt", a[0] + u * .9, (a[1] + b[1]) / 2 + u * .34, tx, { fs:u, c:CO, pri:6, o:t, alts:[{ x:a[0] - u * .9, y:(a[1] + b[1]) / 2 + u * .34 }] })); } }
      if(live){ (needLive().found || []).forEach((p, i) => sp.push(dotS("f" + p, F.P(p), CG, u * .28, { z:3 }))); sp.push(hdlS("hP", F.P(Pq), on ? CG : CB, HR())); const C = roundP(F.P(Pq), txW(PN("P", Pq), u * 1.02), u * 1.02, u * .7, [1, -1]); sp.push(txS("Pt", C[0].x, C[0].y, PN("P", Pq), { fs:u * 1.02, c:on ? CG : CB, pri:8, alts:C.slice(1), z:4 })); } else ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:on ? CG : CB, off:[1, Pq[1] >= y ? -1 : 1], r:u * .4 });
      return sp;
    }
    if(q.kind === "pick"){
      const cs = ["#0f766e", "#6d28d9", "#be185d", "#1d4ed8"], c = q.L.c.v, m = q.L.m, pk = S.votes.pred, out = (l, i) => atS(k, "start") && l.L.c.v !== c || atS(k, "step") && l.t !== "ok";
      if(k === S.step && id === "pred" && !G.card) G.hits = q.list.map((l, i) => ({ v:"ABCD"[i], pts:clipL(F, l.L, 6) })).filter(h => h.pts);
      const ends = []; q.list.forEach((l, i) => { const gone = out(l, i), n = "ABCD"[i], sel = id === "pred" && pk === n; lineS(sp, "L" + i, F, l.L, cs[i], { o:gone ? .18 : 1, sw:lw() * (sel ? 1.6 : 1), pad:6 }); const E = clipL(F, l.L, 6); if(!E) return; const pt = [[E[1], E[0], .1], [E[0], E[1], .1], [E[1], E[0], .22], [E[0], E[1], .22]].map(([a, b, z]) => lerp2(a, b, z)).find(p => !ends.some(z => dist(p, z) < u * 2.4)) || E[1]; ends.push(pt); const r = u * .82; sp.push(rawS("n" + i, `<circle cx="${f1(pt[0])}" cy="${f1(pt[1])}" r="${f1(r)}" fill="${sel ? COL.unk : cs[i]}" stroke="#fff" stroke-width="2"/><text x="${f1(pt[0])}" y="${f1(pt[1] + r * .4)}" font-size="${f1(r * 1.15)}" text-anchor="middle" class="ui" fill="#fff">${n}</text>`, { z:4, o:gone && id !== "eq" ? .35 : 1, keep:{ x0:pt[0] - r, x1:pt[0] + r, y0:pt[1] - r, y1:pt[1] + r } })); });
      if(atS(k, "start") && id !== "eq") startS(sp, F, c, { off:[-1, .2] }); if(id === "step") stepTri(sp, "T", F, q.L, 0, { t:e, s:inWin([m.d, c + m.n]) ? 1 : -1 }); return sp;
    }
    return sp;
  }
  /* a point of the line, checked: up from the x-axis to the line, then across */
  function chkS(sp, F, L, p, e){ const u = G.u, { ax, ay } = axAt(F), X = F.X(p[0]), P = F.P(p), a = seg(e, .1, .5), s = { sw:Math.max(2.4, u * .15), dash:"5 5", z:2, soft:true, fi:[0, .01] }; if(a > 0) sp.push(plS("cu", [[X, ay], lerp2([X, ay], P, a)], CB, s)); chipS(sp, "cx", F, 0, p[0], vs(p[0]), CB, {}); ptS(sp, "C", F, p, { h:PT(p), c:CG, off:[L.m.v > 0 ? 1 : -1, .7], r:u * .4, o:seg(e, .5, .8) }); }
  /* read it, and from a table: a line to make with two points */
  function lineLive(sp, F){ const L0 = needLive(), l = liveL(), p = pOf(l.m, l.c.v, L0.px); lineS(sp, "line", F, l, CA, {}); if(l.m.n && !(S.q.kind === "table")) stepTri(sp, "T", F, l, 0, { s:p[0] > 0 ? 1 : -1, mark:false }); if(S.q.kind === "table") L0.xs.forEach((x, i) => { const y = yOf(l, x); if(Math.abs(y) <= 6.2) sp.push(dotS("t" + i, F.P([x, y]), CA, G.u * .3, { z:3 })); }); handlesS(sp, F, l, L0.px); if(!L0.hide) eqLabS(sp, "lab", F, l, eqT(l, {}), CA, {}); return sp; }
  function makeLive(sp, F){ const L0 = needLive(), l = liveL(), p = pOf(l.m, l.c.v, L0.px), ok = sameL(l, L0.goal); lineS(sp, "line", F, l, ok ? CG : CA, { sw:lw() * (ok ? 1.25 : 1) }); if(l.m.n) stepTri(sp, "T", F, l, 0, { s:p[0] > 0 ? 1 : -1, mark:false }); handlesS(sp, F, l, L0.px); return sp; }

  /* ---------------- two lines ---------------- */
  /* the square in the corner where two lines cross at a right angle */
  function cornerS(sp, F, P, m, o){ const a = F.P(P), v = unit2(a, F.P([P[0] + 1, P[1] + m])), n = [v[1], -v[0]], z = G.u * .8; sp.push(plS("ra", [[a[0] + v[0] * z, a[1] + v[1] * z], [a[0] + (v[0] + n[0]) * z, a[1] + (v[1] + n[1]) * z], [a[0] + n[0] * z, a[1] + n[1] * z]], CG, Object.assign({ sw:Math.max(2.4, G.u * .15), z:3, soft:true }, o || {}))); }
  function scenePair(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = planeNow(k), live = id === "live", v = S.votes[id], A = R.A; planeS(sp, F);
    const la = (o) => eqLabS(sp, "labA", F, A, eqT(A, {}), CA, Object.assign({ at:[.93, .84, .74, .1, .2, .62] }, o || {})), lb = (B, o) => eqLabS(sp, "labB", F, B, eqT(B, o || {}), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1 });
    if(q.kind === "perp") return scenePerp(sp, F, k);
    if(q.kind === "kind" && ["card", "pred", "grad", "test"].includes(id)) return sp;
    if(live && q.kind !== "eqn"){
      const L0 = needLive(), l = liveL(); lineS(sp, "A", F, A, CA, {}); lineS(sp, "B", F, l, CB, {}); const X = crossOf(A, l), pr = r6(A.m.v * l.m.v); handlesS(sp, F, l, L0.px, CB); la(); lb(l);
      if(X && !sameL(A, l)){ const P = F.P(X); if(P[0] > F.x + u && P[0] < F.R - u && P[1] > F.y + u && P[1] < F.B - u){ sp.push(dotS("X", P, Math.abs(pr + 1) < 1e-6 ? CG : COL.unk, u * .36, { z:4 })); if(Math.abs(pr + 1) < 1e-6) cornerS(sp, F, X, A.m.v); } } return sp;
    }
    if(q.kind === "par"){
      const what = id === "what", B = what ? { m:rat(r6((R.B.m.v + .1) * 1000), 1000), c:R.B.c } : R.B; lineS(sp, "A", F, A, CA, {}); if(what) lineS(sp, "B0", F, R.B, COL.faint, { dash:"8 7", sw:lw() * .7 }); lineS(sp, "B", F, what && e < 1 ? { m:{ v:lerp(R.B.m.v, B.m.v, e) }, c:B.c } : B, CB, {});
      if(id === "card") return sp; la(); if(!what) lb(B); else eqLabS(sp, "labB", F, B, `~y~ = ${vs(B.m.v)}~x~ ${B.c.v < 0 ? MINUS : "+"} ${vs(Math.abs(B.c.v))}`.replace(/ \+ 0$/, ""), CB, { at:[.1, .2, .3, .9, .8, .7], side:-1 });
      if(id === "gap"){ const xs = gapXs(R).filter(x => Math.abs(yOf(A, x)) < 6.4 && Math.abs(yOf(B, x)) < 6.4); xs.forEach((x, i) => { const t = seg(e, i / (xs.length + .5), (i + 1) / (xs.length + .5)), a = F.P([x, yOf(B, x)]), b = F.P([x, yOf(A, x)]), fs = u * .95; if(t > 0) sp.push(Object.assign(linS("g" + i, a, lerp2(a, b, t), CG, { h0:true, sw:Math.max(2.8, u * .18), z:3 }), { fi:[0, .01] })); if(t >= 1) sp.push(txS("gt" + i, a[0] + u * .75, (a[1] + b[1]) / 2 + fs * .34, vs(R.gap), { fs, c:CG, pri:6, alts:[{ x:a[0] - u * .75, y:(a[1] + b[1]) / 2 + fs * .34 }, { x:a[0] + u * .75, y:(a[1] + b[1]) / 2 + fs * 1.3 }] })); }); }
      if(id === "same"){ const x0 = triX(A), x1 = triX(B); stepTri(sp, "TA", F, A, x0, { t:seg(e, 0, .6) }); stepTri(sp, "TB", F, B, x1, { t:seg(e, .4, 1) }); }
      return sp;
    }
    if(q.kind === "kind"){ const t = seg(e, 0, .5), z = seg(e, .4, .9); lineS(sp, "A", F, A, CA, { t, from:0 }); lineS(sp, "B", F, R.B, CB, { t:z, from:0 }); la(); lb(R.B, { flip:q.flipB }); if(R.X && R.ok === "perp") cornerS(sp, F, R.X, A.m.v, { o:seg(e, .85, 1) }); return sp; }
    /* find the equation */
    const Pq = live ? needLive().P : q.P, B = live ? eqnLive() : R.B, c = B.c.v; lineS(sp, "A", F, A, CA, {}); la();
    if(live){ lineS(sp, "B", F, B, CB, {}); lb(B); if(Math.abs(c) < 6.4) startS(sp, F, c, {}); sp.push(hdlS("hP", F.P(Pq), CB, HR())); const C = roundP(F.P(Pq), txW(PN("P", Pq), u * 1.02), u * 1.02, u * .7, [1, -1]); sp.push(txS("Pt", C[0].x, C[0].y, PN("P", Pq), { fs:u * 1.02, c:CB, pri:8, alts:C.slice(1), z:4 })); if(q.rel === "perp"){ const X = crossOf(A, B); if(X) cornerS(sp, F, X, A.m.v); } return sp; }
    ptS(sp, "P", F, q.P, { h:PN("P", q.P), c:CB, off:[q.P[0] > 0 ? 1 : -1, -1], r:u * .4 }); if(id === "card" || id === "see") return sp;
    if(id === "grad"){ if(v != null) stepTri(sp, "TB", F, B, q.P[0], { t:1, c:CB, s:inWin([q.P[0] + B.m.d, q.P[1] + B.m.n]) ? 1 : -1 }); return sp; }
    if(id === "start"){ const n = Math.round(Math.abs(q.P[0]) / B.m.d), dir = -Math.sign(q.P[0]); stairS(sp, "bk", F, B, q.P[0], n, { dx:dir * B.m.d, t:e, ax:vs(B.m.d), ay:vs(Math.abs(B.m.n)), on:0 }); if(v != null) startS(sp, F, c, {}); else { const S0 = F.P([0, c]); sp.push({ t:"cir", k:"Xc", x:S0[0], y:S0[1], r:u * .6, c:COL.unk, sw:3, z:3, o:seg(e, .85, 1) }); } return sp; }
    startS(sp, F, c, {}); lineS(sp, "B", F, B, CB, { t:e, from:0 }); lb(B); if(q.rel === "perp" && R.X) cornerS(sp, F, R.X, A.m.v, { o:seg(e, .8, 1) }); return sp;
  }
  /* an x where a triangle of the step sits well inside the plane */
  function triX(L){ const m = L.m, ok = [-1, 0, -2, 1, 2, -3, -4, 3, -5, 4].filter(x => Math.abs(yOf(L, x)) <= 5.6 && Math.abs(yOf(L, x) + m.n) <= 5.6 && x + m.d <= 7 && isInt(yOf(L, x))); return ok.length ? ok[0] : 0; }
  function scenePerp(sp, F, k){
    const q = S.q, R = S.R, id = idAt(k), u = G.u, e = G.e, live = id === "live", v = S.votes[id], { A, B, P } = R, m = A.m;
    if(live){
      const L = needLive(), [x, y] = L.v, up = [-y, x], a = [P[0] + x, P[1] + y], b = [P[0] + up[0], P[1] + up[1]], mk = (dx, dy) => dx === 0 ? UP(P[0]) : LN(rat(dy, dx), rat(P[1] * dx - dy * P[0], dx)), l1 = mk(x, y), l2 = mk(up[0], up[1]);
      lineS(sp, "A", F, l1, CA, {}); lineS(sp, "B", F, l2, CB, {}); if(x && y){ triS(sp, "T1", F, x > 0 ? P : a, x > 0 ? a : P, { ax:vs(Math.abs(x)), ay:vs(x > 0 ? y : -y), c:CA, mark:false }); triS(sp, "T2", F, up[0] > 0 ? P : b, up[0] > 0 ? b : P, { ax:vs(Math.abs(up[0])), ay:vs(up[0] > 0 ? up[1] : -up[1]), c:CB, mark:false }); }
      cornerS(sp, F, P, 0, { o:0 }); rightMark(sp, F, P, a, b, 1); sp.push(dotS("P", F.P(P), COL.ink, u * .32, { z:4 }), hdlS("ha", F.P(a), CA, HR()), hdlS("hb", F.P(b), CB, HR())); return sp;
    }
    lineS(sp, "A", F, A, CA, {}); if(id === "card") return sp; const d = m.d, n = m.n, C0 = [P[0] + d, P[1]], N0 = [P[0] + d, P[1] + n], rot = (p, t) => { const c = Math.cos(t), s = Math.sin(t), x = p[0] - P[0], y = p[1] - P[1]; return [P[0] + x * c - y * s, P[1] + x * s + y * c]; };
    sp.push(dotS("P", F.P(P), COL.ink, u * .34, { z:4 })); triS(sp, "T1", F, P, N0, { ax:vs(d), ay:vs(n), t:id === "tri" ? e : 1, c:CO, o:atS(k, "what") ? .5 : 1 }); if(id === "tri" || id === "pred"){ eqLabS(sp, "labA", F, A, eqT(A, {}), CA, {}); return sp; }
    if(id === "what"){ lineS(sp, "B", F, B, CB, { o:.35 }); if(v != null){ const Z = [P[0] - 4, P[1] < 0 ? P[1] - 3 : P[1] - 3].map(r6), z = [-4, clamp(P[1] > 0 ? -4 : 4, -5, 5)]; lineS(sp, "lev", F, LN(0, z[1]), CG, {}); lineS(sp, "upr", F, UP(z[0]), CG, {}); eqLabS(sp, "levt", F, LN(0, z[1]), eqT(LN(0, z[1]), {}), CG, { at:[.8, .7, .6, .9] }); eqLabS(sp, "uprt", F, UP(z[0]), eqT(UP(z[0]), {}), CG, { at:[.2, .8, .3, .7] }); rightMark(sp, F, z, [z[0] + 1, z[1]], [z[0], z[1] + 1], 1); } return sp; }
    const t = id === "turn" ? ease(seg(e, .08, .92)) * Math.PI / 2 : Math.PI / 2, T = [P, rot(C0, t), rot(N0, t)], col = CB;
    if(id === "turn" && t < Math.PI / 2 - 1e-6){ const a = F.P(P), dir = rot([P[0] + 1, P[1] + m.v], t), z = F.P(dir), w = unit2(a, z), L = Math.max(F.w, F.h) * 1.5, clip = segClip(F, [a[0] - w[0] * L, a[1] - w[1] * L], [a[0] + w[0] * L, a[1] + w[1] * L]); if(clip) sp.push(Object.assign(plS("B", clip, CB, { sw:lw(), z:2 }), { fi:[0, .01] })); }
    else lineS(sp, "B", F, B, CB, {});
    sp.push(Object.assign(pgS("T2f", T.map(p => F.P(p)), { fill:"rgba(109,40,217,.13)", c:CB, sw:Math.max(2.6, u * .17), z:2 }), { fi:[0, .02] }));
    if(t >= Math.PI / 2 - 1e-6){ rightMark(sp, F, P, N0, rot(N0, t), id === "turn" ? .99 : 1); const M = lerp2(F.P(P), F.P(T[1]), .5), Q = lerp2(F.P(T[1]), F.P(T[2]), .5), fs = u * .98, r1 = n > 0 ? 1 : -1; sp.push(txS("t2a", M[0] + r1 * (txW(vs(d), fs) / 2 + fs * .45), M[1] + fs * .34, vs(d), { fs, c:CB, pri:7, alts:[{ x:M[0] - r1 * (txW(vs(d), fs) / 2 + fs * .45), y:M[1] + fs * .34, pen:3 }] }), txS("t2b", Q[0], Q[1] - fs * .45, vs(Math.abs(n)), { fs, c:CB, pri:7, alts:[{ x:Q[0], y:Q[1] + fs * 1.02, pen:3 }] })); eqLabS(sp, "labA", F, A, eqT(A, {}), CA, {}); eqLabS(sp, "labB", F, B, eqT(B, {}), CB, { at:[.9, .1, .8, .2, .7, .3] }); }
    return sp;
  }
  function rightMark(sp, F, P, a, b, o){ const p = F.P(P), v = unit2(p, F.P(a)), w = unit2(p, F.P(b)), z = G.u * .8; sp.push(plS("rm", [[p[0] + v[0] * z, p[1] + v[1] * z], [p[0] + (v[0] + w[0]) * z, p[1] + (v[1] + w[1]) * z], [p[0] + w[0] * z, p[1] + w[1] * z]], CG, { sw:Math.max(2.4, G.u * .15), z:3, soft:true, o })); }
  /* the part of a segment that is on the plane */
  function segClip(F, A, B){ const p = 4, dx = B[0] - A[0], dy = B[1] - A[1]; let a = 0, b = 1; for(const [d, q, lo, hi] of [[dx, A[0], F.x + p, F.R - p], [dy, A[1], F.y + p, F.B - p]]){ if(Math.abs(d) < 1e-9){ if(q < lo || q > hi) return null; continue; } let s = (lo - q) / d, t = (hi - q) / d; if(s > t) [s, t] = [t, s]; a = Math.max(a, s); b = Math.min(b, t); } return a < b ? [[A[0] + dx * a, A[1] + dy * a], [A[0] + dx * b, A[1] + dy * b]] : null; }

  /* =====================================================================
     A DOUBLE NUMBER LINE THAT OPENS INTO A GRAPH (tab 2, and °C and °F)
     One line with two scales, one on each side of it (28 Dec 2026). The y scale turns about its zero, from lying along the x scale to standing up. A pair of numbers stays joined: straight up from the
     bottom line and straight out from the top line meet in one point, and at every moment of the turn those points are in a straight line.
     ===================================================================== */
  /* what is on the lines: x from xa to xb, y = m x + c, a mark at every step of x */
  function dnlP(k){
    const q = S.q, R = S.R, id = idAt(k); if(q.kind === "temp"){ const live = id === "live"; return { m:1.8, c:32, xa:live ? -50 : id === "ints" ? -26 : -10, xb:40, dx:10, nx:"temperature in °C", ny:"temperature in °F", fy:v => vs(v), temp:true, live }; }
    const L = id === "live" ? needLive() : null, m = L ? L.m : R.m, s = R.s; return { m, c:0, xa:0, xb:R.X, dx:R.one, nx:s ? unH(s.x) : "~x~", ny:s ? unH(s.y) : "~y~", fy:v => YV(s, v), s, M0:R.m };
  }
  /* the place and the size of everything at step k: the turn th (0 to 90), ux pixels for 1 across, r how much longer 1 up is drawn than it was, X0, Y0 the zero of the bottom line, gap between the lines */
  function dnlRest(k, kb){   /* kb: another step whose place on the board to use */
    const id = idAt(k), P = dnlP(k), B = boxAt(kb == null ? k : kb), u = G.u, sgn = P.m < 0 ? -1 : 1, up = atS(k, "swing"), ya = Math.min(P.m * P.xa + P.c, P.m * P.xb + P.c, 0), yb = Math.max(P.m * P.xa + P.c, P.m * P.xb + P.c, 0), nW = Math.max(...[ya, yb, P.m * P.dx + P.c, P.m * 2 + P.c, P.m * P.dx * 3 + P.c].map(v => txW(P.fy(r6(Math.round(v * 100) / 100)), u * .84)), ...(id === "live" && !P.temp ? Array.from({ length:Math.round(P.xb * 2) + 1 }, (_, i) => txW(P.fy(r6(P.m * i / 2)), u * .95)) : [])) + u * 1.1;
    if(!up){ const pad = Math.max(nW * .5, u * 1.6), ux = Math.min((B.w - 2 * pad - u * 1.2) / (P.xb - P.xa), P.temp ? 99 : u * 7), W = ux * (P.xb - P.xa), gap = 0; return { th:0, ux, r:1, X0:B.x + (B.w - W) / 2 - P.xa * ux, Y0:B.y + B.h / 2, gap }; }
    const l = P.xa < 0 ? 0 : nW, t = u * 2.3, b = u * 3.1, w = B.w - l - u * 2, h = B.h - t - b, M = Math.abs(P.live || idAt(k) === "live" ? P.M0 || P.m : P.m), same = !P.s && !P.temp && (IDX.units == null || k >= IDX.units), H = yb - ya, kx = Math.max(P.xb, 0) - Math.min(P.xa, 0), r = same ? M : 1, per = r / M;
    const HM = idAt(k) === "live" && !P.temp ? Math.abs(P.M0) * P.xb : H, ux = Math.min(w / kx, h / (HM * per), P.temp || same ? 999 : u * 5.4), W = ux * kx, Hp = ux * per * HM; return { th:90, ux, r, X0:B.x + l + (w - W) / 2 - Math.min(P.xa, 0) * ux + (P.xa < 0 ? u : 0), Y0:sgn > 0 ? B.y + t + (h + Hp) / 2 + (P.temp ? ya * ux * per : 0) : B.y + t + (h - Hp) / 2 + u * .6, gap:0 };
  }
  function dnlG(k){
    const id = idAt(k); let g = dnlRest(k); const e = G.e;
    if(id === "live"){ const L = needLive(), z = clamp(L.th / 90, 0, 1); if(z < 1){ const g0 = dnlRest(IDX.pair, k), ez = sinD(L.th); g = { th:L.th, ux:lerp(g0.ux * (dnlP(IDX.pair).xb - dnlP(IDX.pair).xa) / (dnlP(k).xb - dnlP(k).xa), g.ux, ez), r:1 + (g.r - 1) * (g.r > 1 ? z * z * z : ez * ez), X0:lerp(g0.X0, g.X0, ez), Y0:lerp(g0.Y0, g.Y0, ez), gap:g0.gap * (1 - ez) }; } }
    if(e < 1 && k > 0 && (id !== "live" || S.live == null || S.live.th === 90)){ const a = dnlRest(k - 1), sw = id === "swing", t = ease(seg(e, 0, sw ? .46 : .8)), z = sw ? ease(seg(e, .12, .94)) : t; if(Math.abs(a.ux - g.ux) + Math.abs(a.X0 - g.X0) + Math.abs(a.Y0 - g.Y0) + Math.abs(a.th - g.th) > .02) g = { th:lerp(a.th, g.th, z), ux:lerp(a.ux, g.ux, t), r:lerp(a.r, g.r, z), X0:lerp(a.X0, g.X0, t), Y0:lerp(a.Y0, g.Y0, t), gap:a.gap * (1 - z) }; }
    return g;
  }
  const cosD = a => a === 90 ? 0 : Math.cos(a * Math.PI / 180), sinD = a => Math.sin(a * Math.PI / 180);
  /* the places of a pair: bot on the bottom line, top on the top line, pt where they meet */
  function dnlAt(g, P){
    const s = P.m < 0 ? -1 : 1, k = P.c / P.m, C = cosD(g.th), Z = sinD(g.th), Ox = -k * g.ux * C, Oy = g.gap;
    return { s, O:[g.X0 + Ox, g.Y0 - s * Oy], dir:[C, -s * Z], out:[-Z, -s * C], along:x => { const D = (x + k) * g.r * g.ux; return [g.X0 + Ox + D * C, g.Y0 - s * (Oy + D * Z)]; }, bot:x => [g.X0 + x * g.ux, g.Y0], pt:x => [g.X0 + x * g.ux, g.Y0 - s * (Oy + (g.th < .5 ? 0 : g.ux * (x * (g.r - C) + k * (g.r - C * C)) / Z))] };
  }
  /* the graph as a plot, once the line is standing up */
  function dnlF(k){ const P = dnlP(k), g = dnlG(k), M = Math.abs(P.m), sy = g.r * g.ux / (Math.abs(idAt(k) === "live" ? P.M0 || P.m : P.m)), xa = Math.min(P.xa, 0), a = P.m * P.xa + P.c, b = P.m * P.xb + P.c, ya = Math.min(a, b, 0), yb = Math.max(a, b, 0, idAt(k) === "live" && P.M0 > 0 ? P.M0 * P.xb : 0), F = plotF({ x:g.X0 + xa * g.ux, y:g.Y0 - yb * sy, w:(P.xb - xa) * g.ux, h:Math.max(1, (yb - ya) * sy) }, { x0:xa, x1:P.xb, y0:ya, y1:yb }); F.s = F.sx; return F; }
  function sceneDnl(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, P = dnlP(k), v = S.votes[id], live = id === "live", L = live ? needLive() : null; G.rc = null;
    const g = dnlG(k), A = dnlAt(g, P), st = g.th > 89.9, fs = u * .88, s = A.s, M0 = P.M0 || P.m, k0 = P.c / P.m;
    /* in Explore the numbers up the side stay where they are when the step changes */
    /* Mt: how much y there is in each 1 across, measured along the y line. Standing up it is the step the graph was drawn for, lying down it is the step now, so that every pair is opposite */
    const free = live && !P.temp, Mt = free ? lerp(P.m, M0, sinD(g.th) ** 2) : P.m, odd = free && Math.abs(P.m - M0) > 1e-9, sy = g.r * g.ux / Math.abs(M0), yAt = y => A.along((y - P.c) / Mt);
    const xs = []; for(let x = Math.ceil(P.xa / P.dx - 1e-9) * P.dx; x <= P.xb + 1e-9; x += P.dx) xs.push(r6(x));
    const F = dnlF(k), on = x => id === "card" ? true : id === "pair" ? (q.kind === "temp" ? x === 0 : x === 0 || x === P.dx) : id === "more" ? (x === 0 || x === P.dx || x === R.big) : true, fx = { fi:[0, .01] };
    /* light squares once it is a graph */
    const go = live ? seg(g.th, 60, 90) : atS(k, "swing") ? (id === "swing" ? seg(g.th, 60, 90) : 1) : 0;
    if(go > 0){ let m = ""; xs.forEach(x => { m += `M${f1(F.X(x))} ${f1(F.y)}V${f1(F.B)}`; }); const ys = P.temp ? ticks(F.y0, F.y1, 20) : xs.map(x => r6(M0 * x)); ys.forEach(y => { m += `M${f1(F.x)} ${f1(F.Y(y))}H${f1(F.R)}`; }); sp.push(rawS("sq", `<path d="${m}" stroke="${COL.grid}" stroke-width="1" fill="none"/>`, { z:0, o:go })); }
    /* the two lines */
    const xe = u * .9, b0 = A.bot(Math.min(P.xa, 0)), b1 = A.bot(P.xb), ln = (key, a, b, c, neg) => sp.push(linS(key, neg ? [a[0] - (b[0] - a[0]) / (dist(a, b) || 1) * xe, a[1] - (b[1] - a[1]) / (dist(a, b) || 1) * xe] : a, [b[0] + (b[0] - a[0]) / (dist(a, b) || 1) * xe, b[1] + (b[1] - a[1]) / (dist(a, b) || 1) * xe], c, { h0:!!neg, sw:Math.max(2.6, u * .17), z:2 }));
    ln("lx", b0, b1, COL.line, P.xa < 0); const tA = P.temp ? A.along(lerp(P.xa, Math.min(P.xa, -P.c / P.m), seg(g.th, 72, 90))) : A.O, tB = A.along(P.xb); ln("ly", tA, tB, g.th < .5 ? COL.line : CA, P.temp);
    /* links, points */
    const pick = free ? xs.filter(x => Math.abs(P.m * x) <= Math.abs(Mt * P.xb) + 1e-9) : xs, dotR = seg(g.th, 4, 40), linkO = x => st && id !== "swing" && !live ? .3 : on(x) ? .85 : 0;
    if(!(live && Math.abs(P.m) < 1e-9)) pick.forEach(x => {
      const isOn = on(x) ? 1 : 0; if(!isOn) return; const a = A.bot(x), t = free ? yAt(P.m * x) : A.along(x), p = free ? mixPt(a, t, g.th) : A.pt(x), op = linkO(x), hi = id === "more" && x === R.big || id === "pair" && x === (q.kind === "temp" ? 0 : P.dx), new_ = (id === "pair" || id === "more") && hi ? seg(e, .3, .9) : 1;
      const c = hi ? CO : CA; if(dist(a, p) > 1) sp.push(Object.assign(plS("k" + x, [a, lerp2(a, p, new_)], c, { sw:hi ? Math.max(2.6, u * .17) : 2, dash:"4 5", z:1, soft:true, o:op }), fx)); if(dist(t, p) > 1) sp.push(Object.assign(plS("t" + x, [t, p], c, { sw:hi ? Math.max(2.6, u * .17) : 2, dash:"4 5", z:1, soft:true, o:op }), fx));
      if(dotR > 0) sp.push(dotS("p" + x, p, CA, u * .34 * dotR, { z:4, o:1 }));
    });
    /* lying down, a pair is one mark right across the line */
    if(g.th < 30 && !(live && Math.abs(P.m) < 1e-9)) xs.forEach(x => { const hi = id === "more" && x === R.big || id === "pair" && x === (q.kind === "temp" ? 0 : P.dx); if(!on(x) || id === "card" || live || !(id === "pair" || id === "more" || id === "pred" && (x === 0 || x === P.dx || x === R.big))) return; const a = A.bot(x); sp.push(Object.assign(lnS("pk" + x, [a[0], a[1] - u * .6], [a[0], a[1] + u * .6], hi ? CO : CA, { sw:Math.max(3, u * .2), z:3, o:(hi ? seg(e, .3, .9) : 1) * (1 - seg(g.th, 4, 30)) }), fx)); });
    /* numbers */
    const every = xs.length * 1 > 0 ? Math.max(1, Math.ceil(Math.max(...xs.map(x => txW(vs(x), fs))) * 1.5 / (P.dx * g.ux))) : 1, yv = P.temp ? xs.map(x => r6(P.m * x + P.c)) : xs.map(x => r6(M0 * x)), yPx = Math.abs((P.temp ? P.m : M0) * P.dx) * sy * (P.temp ? 1 : 1), yw = Math.max(...yv.concat(odd ? xs.map(x => r6(P.m * x)) : []).map(y => txW(P.fy(y), fs))), eY = Math.max(1, Math.ceil(lerp(yw * 1.25, fs * 1.35, sinD(g.th)) / Math.max(1, yPx)));
    const lie = u * .42 * (1 - seg(g.th, 0, 45)), xSide = s > 0 ? u * 1.24 + lie : -u * .55 - lie, tick = (key, p, n) => sp.push(lnS(key, [p[0] - n[0] * u * .26, p[1] - n[1] * u * .26], [p[0] + n[0] * u * .26, p[1] + n[1] * u * .26], COL.line, { sw:2, z:2, hide:null }));
    const wide = P.temp && atS(k, "ints"); const tagX = x => id === "dbl" && (x === 2 || x === 4); xs.forEach((x, i) => { if(id === "ints" && x === -20 || tagX(x)) return; if(live && Math.abs(x - L.x) * g.ux < u * (1.5 + String(L.x).length * .22) + txW(vs(x), fs) / 2) return; const p = A.bot(x), off = P.temp && atS(k, "swing") && x === 0; tick("bx" + x, p, [0, 1]); if(Math.round(x / P.dx) % every === 0 && !(live && P.temp && L.x < 0 && x > 0 && Math.abs((P.m * L.x + P.c) * sy) < fs * 2.4 && x * g.ux < txW("−20.2", u) + u * 1.6) && !(id === "pair" && !on(x)) && !(id === "more" && !on(x))) sp.push(txS("bn" + x, p[0] + (off ? -u * .5 : 0), p[1] + xSide, vs(x), { fs, c:on(x) && ["pair", "more"].includes(id) && x !== 0 ? CO : COL.muted, own:true, fix:true, z:2, a:off ? "end" : "middle" })); });
    const tagY = live ? r6(P.m * L.x + P.c) : null, mkP = live && !P.temp ? yAt(tagY) : null, mkW = mkP ? txW(P.fy(tagY), u * .95) : 0, nearMk = (p, w) => !!mkP && dist(p, mkP) < Math.min(((w + mkW) / 2 + u * .7) / Math.max(.01, cosD(g.th)), fs * 1.5 / Math.max(.01, sinD(g.th))), showY = wide ? ticks(Math.ceil(F.y0 / 20) * 20, F.y1, 20).concat([32]).filter((y, i, a) => a.indexOf(y) === i && !(y !== 32 && Math.abs(y - 32) < 13) && (y !== 0)) : yv;
    /* a new step, lying down: its own numbers, one opposite each number below */
    if(odd && g.th < 45) xs.forEach((x, i) => { const y = r6(P.m * x), p = yAt(y), w = txW(P.fy(y), fs), o = 1 - seg(g.th, 10, 40); if(x === 0 || i % eY !== 0 || nearMk(p, w) || Math.abs(x) > P.xb * Math.abs(Mt / P.m) + 1e-6) return; tick("uy" + x, p, A.out); sp[sp.length - 1].o = o; sp.push(txS("un" + x, p[0] + A.out[0] * (u * .5 + w / 2), p[1] + A.out[1] * (u * .72 + lie) + lerp(s > 0 ? 0 : fs * .72, fs * .34, sinD(g.th)), P.fy(y), { fs, c:CO, own:true, fix:true, z:2, o })); });
    showY.forEach((y, i) => {
      if(live && P.temp && Math.abs(y - tagY) * sy < fs * 1.5 || !P.temp && tagX(xs[i])) return; const x = P.temp ? (y - P.c) / P.m : xs[i], flip = P.temp && x < 0 && g.th > 60, fo = !flip ? 1 : st ? (id === "swing" ? seg(e, .94, 1) : 1) : 1 - seg(g.th, 60, 75), sd = flip && st ? -1 : 1, p = P.temp ? A.along(x) : yAt(y), w = txW(P.fy(y), fs), yo2 = odd && y !== 0 ? seg(g.th, 45, 75) : 1, q0 = [p[0] + sd * A.out[0] * (u * .5 + w / 2), p[1] + A.out[1] * (u * .72 + lie) + lerp(s > 0 ? 0 : fs * .72, fs * .34, sinD(g.th))]; if(nearMk(p, w) || !P.temp && y === 0 && st || yo2 <= 0 || odd && Math.abs(y / Mt) > P.xb + 1e-6) return; tick("ty" + y, p, A.out); if(yo2 < 1) sp[sp.length - 1].o = yo2;
      const big = id === "more" && x === R.big, hid = (id === "pair" || id === "more") && !on(x); if(hid || (!P.temp && i % eY !== 0 && !big)) return; const ask = big && v == null, c = ask ? COL.unk : (P.temp && y === 32) ? CS : ["pair", "more"].includes(id) && y !== 0 && on(x) ? CO : COL.muted;
      sp.push(txS("tn" + y, q0[0], q0[1], ask ? "?" : P.fy(y), { fs:ask ? fs * 1.5 : fs, c, own:true, fix:true, z:2, o:big && e < 1 ? seg(e, .7, 1) : fo * yo2 }));
    });
    /* names: along the lines, then where a graph has them */
    const ts = Math.min(u * .92, 18), midB = A.bot(lerp(Math.min(P.xa, 0), P.xb, .5)), nX = wide ? "°C" : P.nx, nY = wide ? "°F" : P.ny, up = g.th > 30, midT = lerp2(tA, tB, .5), nw = txW(nY, ts, P.s || P.temp ? "ui" : "mt"), yN = up ? [Math.max(tB[0], nw / 2 + u * .5), s > 0 ? tB[1] - u * 1.25 : tB[1] + u * 2] : [midT[0], midT[1] - s * u * 1.9 + (s < 0 ? ts * .7 : 0)], yo = st ? 1 : up ? seg(g.th, 50, 72) : 1 - seg(g.th, 1, 14), nameO = { fs:P.s || P.temp ? ts : ts * 1.2, cls:P.s || P.temp ? "ui" : "mt", own:true, fix:true, z:2 };
    const far = (["more", "every"].includes(id) ? u * 3.45 : 0) + lie; if(!up) yN[1] -= s * (far + (live ? u * .95 : 0));
    if(s < 0 && st) yN[0] = Math.max(tB[0], txW(P.ny, ts, "ui") / 2 + u * .5);
    sp.push(txS("nx", wide ? A.bot(P.xb)[0] + u * 1.2 : P.temp && atS(k, "swing") ? A.bot(P.xb)[0] - txW(nX, ts, "ui") / 2 : midB[0], midB[1] + (s > 0 ? u * 2.5 : live ? -u * 2.5 : -u * 1.75) + s * far - (wide ? u * 3.1 : 0), nX, Object.assign({ c:COL.line }, nameO)), txS("ny", yN[0], yN[1], nY, Object.assign({ c:CA, o:yo }, nameO)));
    /* the first pair, and another: the same times above and below the line */
    const arc = (key, line, x0, x1, up, t, tx, c) => { const a = line(x0), b = line(x1), w = Math.abs(b[0] - a[0]), h = clamp(w * .28, u * 1.2, u * 2.4) * (up ? -1 : 1), n = 24, Q = []; for(let i = 0; i <= Math.round(n * t); i++){ const z = i / n; Q.push([lerp(a[0], b[0], z), a[1] + (up ? -1 : 1) * u * 2.5 + h * 4 * z * (1 - z) * .5]); } if(Q.length > 1) sp.push(Object.assign(plS(key, Q, c, { sw:Math.max(2.4, u * .15), z:3, soft:true }), fx)); if(t >= 1){ const z = Q[Q.length - 1], y = Q[Q.length - 3]; const an = Math.atan2(z[1] - y[1], z[0] - y[0]), hl = u * .5; sp.push(rawS(key + "h", `<path d="M${f1(z[0] + Math.cos(an) * hl * .4)} ${f1(z[1] + Math.sin(an) * hl * .4)}L${f1(z[0] - Math.cos(an - .5) * hl)} ${f1(z[1] - Math.sin(an - .5) * hl)}L${f1(z[0] - Math.cos(an + .5) * hl)} ${f1(z[1] - Math.sin(an + .5) * hl)}Z" fill="${c}"/>`, { z:3 }), txS(key + "t", (a[0] + b[0]) / 2, a[1] + (up ? -1 : 1) * u * 2.5 + h * .5 + (up ? -u * .45 : u * 1.05), tx, { fs:u * .95, c, own:true, fix:true, z:3 })); } };
    if(id === "more"){ const ti = `× ${vs(R.big / P.dx)}`, upT = s > 0; arc("a1", A.bot, P.dx, R.big, !upT, seg(e, .05, .55), ti, CB); arc("a2", x => A.along(x), P.dx, R.big, upT, seg(e, .3, .85), ti, CB); }
    if(id === "every"){ arc("a1", A.bot, 10, 20, false, seg(e, .05, .55), "+ 10", CO); arc("a2", x => A.along(x), 10, 20, true, seg(e, .35, .9), "+ 18", CO); }
    if(live) dnlLive(sp, F, A, P, g, free ? yAt : null);
    if(id === "card" || !st) return sp;
    /* it is a graph now */
    const Ln = P.temp ? R.L : live ? LN(rat(r6(P.m), 1), 0) : R.L, lt = id === "swing" ? 0 : 1; if(lt && id !== "swing") lineS(sp, "line", F, Ln, CA, { pad:-u * .3, z:3 });
    if(id === "units") stairS(sp, "st", F, R.L, 0, 1, { dx:P.dx, t:seg(e, .7, 1), ax:vs(P.dx), ay:vs(r6(P.m * P.dx)) });
    if(id === "step" && !P.temp) stairS(sp, "st", F, R.L, 0, Math.min(5, Math.round(P.xb / P.dx)), { dx:P.dx, t:e, ax:vs(P.dx), ay:signed(r6(P.m * P.dx)).replace("+", P.s && P.s.y.$ ? "+$" : "+"), all:true });
    if(id === "step" && P.temp){ const S0 = F.P([0, 32]); sp.push(dotS("S", S0, CS, u * .42, { z:4 })); stairS(sp, "st", F, R.L, 0, 3, { dx:10, t:e, ax:"10", ay:"18", all:true }); }
    if(id === "eq") eqLabS(sp, "lab", F, Ln, v == null ? "?" : q.kind === "temp" ? "~F~ = 1.8~C~ + 32" : P.m === 3.14 ? "~y~ = 3.14~x~" : eqT(Ln, {}), v == null ? COL.unk : CA, { at:[.72, .6, .5, .84], pri:6 });
    if(id === "dbl"){ const x1 = 2, x2 = 4, pr = [x1, x2].filter(x => x <= P.xb), cs = [CO, CB]; pr.forEach((x, i) => { const a = seg(e, i * .4, i * .4 + .5); if(a <= 0) return; const p = F.P([x, r6(P.m * x)]), b = F.P([x, 0]), z = F.P([0, r6(P.m * x)]); sp.push(Object.assign(plS("db" + i, [b, p, z], cs[i], { sw:Math.max(2.6, u * .17), dash:"6 5", z:2, soft:true, o:a }), fx), dotS("dd" + i, p, cs[i], u * .42, { z:4, o:a })); [[vs(x), b[0], b[1] + xSide], [P.fy(r6(P.m * x)), z[0] - u * .5 - txW(P.fy(r6(P.m * x)), fs * 1.08) / 2, z[1] + fs * .34]].forEach(([t, X, Y], j) => sp.push(txS("dt" + i + j, X, Y, t, { fs:fs * 1.08, c:"#fff", bg:cs[i], own:true, fix:true, z:4, o:a }))); }); }
    if(id === "ints"){ ptS(sp, "S", F, [0, 32], { c:CS, r:u * .42 }); const X = F.P([-160 / 9, 0]); sp.push(dotS("X", X, CG, u * .42, { z:4, o:seg(e, .4, .8) }), txS("Xt", X[0] - u * .2, X[1] + u * 1.5, "≈ −17.8", { fs:u * .95, c:CG, pri:8, o:seg(e, .4, .8), alts:[{ x:X[0] - u * 2, y:X[1] - u * .7 }] })); }
    return sp;
  }
  /* where straight up from a and straight out from t meet, when the pair isn't opposite to begin with */
  function mixPt(a, t, th){ const C = cosD(th), Z = sinD(th), s = S.R.m < 0 ? -1 : 1; return Z < .02 ? t : [a[0], t[1] + s * (a[0] - t[0]) / Z * C]; }
  /* the purple pair in Explore: lying down it is a number on each line, standing up it is a point. The same pair at every moment of the turn */
  function dnlLive(sp, F, A, P, g, yAt){
    const u = G.u, L = needLive(), y = r6(P.m * L.x + P.c), b = A.bot(L.x), z = yAt ? yAt(y) : F.P([0, y]), p = yAt ? mixPt(b, z, g.th) : F.P([L.x, y]), t = P.temp ? vs(Math.round(y * 10) / 10) : P.fy(y), fs = u * .95, s = A.s, down = yAt && g.th < 4;
    sp.push(plS("mk", down ? [b, z] : [b, p, z], CB, { sw:Math.max(2.6, u * .17), dash:"6 5", z:2, soft:true }), dotS("mp", p, CB, u * .42, { z:4 }));
    if(Math.abs(L.x) > 1e-9 || P.temp || g.th < 45){ const w = txW(t, fs), sd = P.temp && L.x < 0 ? -1 : 1, O = yAt ? A.out : [-1, 0], lift = yAt ? u * .3 * (1 - sinD(g.th)) : 0; sp.push(txS("my", z[0] + sd * O[0] * (u * .5 + w / 2), z[1] + O[1] * (u * .72 + lift) + lerp(s > 0 ? 0 : fs * .72, fs * .34, yAt ? sinD(g.th) : 1), t, { fs, c:"#fff", bg:CB, own:true, fix:true, z:4 })); }
    pillS(sp, "mx", b[0], b[1], vs(L.x), CB, s < 0); G.pill = { x:b[0], y:b[1] + (s > 0 ? u : -u) * .92 };
  }
  /* =====================================================================
     A STORY WITH A START (tab 3): its graph, with a scale of its own for each quantity
     ===================================================================== */
  function storyWin(k){ const R = S.R, s = R.s, lo = Math.min(0, R.c + R.m * R.X), hi = Math.max(R.c, R.c + R.m * R.X); return { X:R.X, lo:lo < 0 ? lo * 1.04 : 0, hi:hi * (idAt(k) === "live" ? (R.m > 0 ? 1.45 : 1.35) : R.m > 0 ? 1.08 : 1.1) }; }
  function storyF(k){
    const at = j => { const B = boxAt(j), W = storyWin(j), u = G.u, fs = u * .82, st = stepFor(1 / (W.hi - W.lo) * (B.h - u * 5), fs * 1.75), l = Math.max(sideW(W.lo, W.hi, st, v => YV(S.R.s, v), fs) + u * 1.1, txW(YV(S.R.s, S.R.c), u * .92, "ui") + u * 1.6 + (idAt(j) === "live" ? HR() * .7 : 0)), F = plotF({ x:B.x + l, y:B.y + u * 2.3, w:B.w - l - u * 1.9, h:B.h - u * 2.3 - (W.lo < 0 ? u * 2.2 : u * 3) }, { x0:0, x1:W.X, y0:W.lo, y1:W.hi }); F.yl = st; F.s = F.sx; return F; }; let F = at(k);
    if(G.e < 1 && k > 0){ const A = at(k - 1); if(Math.abs(A.x - F.x) + Math.abs(A.y - F.y) + Math.abs(A.w - F.w) + Math.abs(A.h - F.h) > .5){ const yl = F.yl; F = mixF(A, F, ease(seg(G.e, 0, .4))); F.yl = yl; F.s = F.sx; } }
    G.rc = null; return F;
  }
  function sceneStory(k){
    const q = S.q, R = S.R, id = idAt(k), sp = [], u = G.u, e = G.e, F = storyF(k), s = R.s, v = S.votes[id], live = id === "live", { L, m, c, X, z } = R, n = Math.min(X, 10), gx = Math.max(1, stepFor(F.sx, txW("10", u * .82) * 1.6)), yl = F.yl, yg = STEPL.filter(t => t < yl && yl / t <= 5 && Math.abs(yl / t - Math.round(yl / t)) < 1e-6 && t * F.sy > 9).pop() || yl;
    axesS(sp, F, { xg:1, yg:yl, xl:gx, yl, yf:w => YV(s, w), xt:unH(s.x), yt:unH(s.y), ytx:Math.max(u * .4, F.x - u * 2.6), key:"s" });
    if(id === "card") return sp; const all = Array.from({ length:n + 1 }, (_, i) => i).filter(i => i <= X), P0 = F.P([0, c]);
    if(id === "pred"){ return sp; }
    const start = (o, h) => { ynumS(sp, F, c, YV(s, c), CS, { o:o == null ? 1 : o }); sp.push(dotS("S", P0, CS, u * .44, { z:4, o:o == null ? 1 : o })); };
    if(live){
      const l = liveL(), L0 = needLive(), hx = L0.hx, yv = yOf(l, hx); lineS(sp, "base", F, L, COL.faint, { dash:"8 7", sw:lw() * .7, pad:0, x1:z == null || s.below ? X : z }); const z1 = !s.below && l.m.n < 0 ? Math.min(X, -l.c.v / l.m.v) : X; lineS(sp, "line", F, l, CA, { pad:-2, x1:z1, o:s.joined ? 1 : .35, sw:s.joined ? lw() : lw() * .6 }); all.forEach(i => { const y = yOf(l, i); if(i && i <= z1 + 1e-9 && y >= F.y0 - 1e-9 && y <= F.y1 + 1e-9) sp.push(dotS("d" + i, F.P([i, y]), CA, u * (s.joined ? .2 : .32), { z:3 })); });
      if(l.m.n) stairS(sp, "st", F, l, hx - 1 >= 1 ? hx - 1 : 0, 1, { ax:"1", ay:signed(l.m.v), pri:7 }); sp.push(txS("ynum", F.x - u * .66 - HR() * .7 - txW(YV(s, l.c.v), u * .86, "ui") / 2, F.Y(l.c.v) + u * .3, YV(s, l.c.v), { fs:u * .86, c:"#fff", bg:CS, own:true, fix:true, z:4, cls:"ui" }), hdlS("hc", F.P([0, l.c.v]), CS, HR()), hdlS("hp", F.P([hx, yv]), CO, HR())); return sp;
    }
    if(id === "start"){ start(seg(e, .1, .4)); return sp; }
    start();
    const ns = R.n, sees = z == null || live || id === "past" && v != null && s.below ? X : z, segL = (key, x0, x1, c1, o) => sp.push(plS(key, [F.P([x0, yOf(L, x0)]), F.P([x1, yOf(L, x1)])], c1, Object.assign({ sw:lw(), z:3 }, o)));
    const shown = id === "step" ? e * ns : 99, faint = !s.joined;
    all.forEach(i => { if(!i || i > sees + 1e-9) return; const t = id === "step" ? (i <= ns ? seg(shown, i - .15, i + .05) : 0) : 1; if(t > 0 && yOf(L, i) >= F.y0 - 1e-6) sp.push(dotS("d" + i, F.P([i, yOf(L, i)]), CA, u * .32, { z:3, o:t })); });
    if(id === "step"){ stairS(sp, "st", F, L, 0, ns, { t:e, ax:"1", ay:(m < 0 ? MINUS : "+") + (s.y.$ ? "$" : "") + vs(Math.abs(m)), all:true }); return sp; }
    const joined = id === "join" ? v != null : true; if(joined) segL("line", 0, z == null ? X : z, CA, { o:faint ? .35 : 1, sw:faint ? lw() * .6 : lw(), dash:faint ? "3 6" : null });
    if(id === "past" && !(v != null && !s.below)) segL("on", z, X, v == null ? COL.unk : CA, { dash:v == null ? "3 7" : null, soft:v == null, o:v == null ? seg(e, .2, .7) : 1 });
    if(id === "rule" && v != null) eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:s.below ? [.28, .22, .35, .16] : [.6, .5, .7, .4, .8, .3] });
    if(id === "lift"){ const t = ease(seg(e, .15, .9)), B = LN(L.m, 0), N = { m:L.m, c:{ v:c * t } }; lineS(sp, "base", F, B, COL.soft, { pad:-2 }); if(t < 1) lineS(sp, "mv", F, N, CS, { pad:-2, sw:lw() * .8 }); [1, Math.round(X / 2), X - 1].filter((x, i, a) => a.indexOf(x) === i).forEach(x => { const a = F.P([x, m * x]), b = F.P([x, m * x + c * t]); if(dist(a, b) > u * .6) sp.push(linS("up" + x, a, b, CS, { sw:Math.max(2.4, u * .15), z:3 })); }); if(t >= 1){ const x = Math.round(X / 2), a = F.P([x, m * x + c / 2]), tx = "+" + YV(s, c), fs = u * .95; sp.push(txS("upt", a[0] + txW(tx, fs) / 2 + u * .4, a[1] + fs * .34, tx, { fs, c:CS, pri:7, alts:[{ x:a[0] - txW(tx, fs) / 2 - u * .4, y:a[1] + fs * .34 }] })); eqLabS(sp, "labB", F, B, eqT(B, {}), COL.muted, { at:[.9, .8, .7, .6], side:-1, pri:4 }); } eqLabS(sp, "lab", F, L, eqT(L, {}), CA, { at:[.55, .45, .65, .35, .75] }); }
    if(id === "dbl"){ const w = clamp(F.sx * .55, 8, u * 1.7); [R.a, 2 * R.a].forEach((x, i) => { const t = seg(e, i * .4, i * .4 + .55); if(t <= 0) return; const b = F.P([x, 0]), mid = F.P([x, c]), tp = F.P([x, c + m * x * t]), rect = (key, y0, y1, f) => sp.push(Object.assign(pgS(key, [[b[0] - w / 2, y0], [b[0] + w / 2, y0], [b[0] + w / 2, y1], [b[0] - w / 2, y1]], { fill:f, c:"#fff", sw:1.5, z:3 }), { fi:[0, .01] })); rect("bs" + i, b[1], mid[1], "#1e3a8a"); rect("bt" + i, mid[1], tp[1], "#f97316"); if(t >= 1){ const fs = u * .9, tx = YV(s, m * x), hide = i === 1 && v == null; if(!hide) sp.push(txS("bt" + i + "t", b[0] - w / 2 - txW(tx, fs) / 2 - u * .3, (mid[1] + tp[1]) / 2 + fs * .34, tx, { fs, c:CO, pri:8, bg:"#fff7ed", alts:[{ x:b[0] + w / 2 + txW(tx, fs) / 2 + u * .3, y:(mid[1] + tp[1]) / 2 + fs * .34 }] })); if(mid[1] < b[1] - fs * .6) sp.push(txS("bs" + i + "t", b[0] - w / 2 - txW(YV(s, c), fs) / 2 - u * .3, (mid[1] + b[1]) / 2 + fs * .34, YV(s, c), { fs, c:CS, pri:8, bg:"#eff6ff", alts:[{ x:b[0] + w / 2 + txW(YV(s, c), fs) / 2 + u * .3, y:(mid[1] + b[1]) / 2 + fs * .34 }] })); } }); }
    if(id === "zero" || id === "past"){ const p = F.P([z, 0]); if(v != null || id === "past"){ sp.push(dotS("X", p, CG, u * .46, { z:4 }), txS("Xt", p[0], p[1] - u * .95, XUt(s, z), { fs:u, c:CG, pri:8, alts:[{ x:p[0] - u * 2, y:p[1] - u * .9 }, { x:p[0] + u * 2.4, y:p[1] - u * .9 }, { x:p[0], y:p[1] - u * 2 }] })); } else sp.push({ t:"cir", k:"Xc", x:p[0], y:p[1], r:u * .62, c:COL.unk, sw:3, z:4, o:seg(e, .3, .8) }); }
    return sp;
  }
  const XUt = (s, x) => `${vs(x)} ${x === 1 ? s.x.one : s.x.u}`;

  /* =====================================================================
     WHAT CAN BE DRAGGED, AND THE CARDS BESIDE IT
     ===================================================================== */
  const COMES = {
    sum:["Addition by Compensation", TL("stage-3/number/addition-compensation"), "the total stays the same"], diff:["Constant Difference", TL("stage-3/number/constant-difference"), "the difference stays the same"], quo:["the Times Table Chart", TL("stage-3/number/timestable-chart"), "a row of the chart"], prod:["the Times Table Chart", TL("stage-3/number/timestable-chart"), "the same numbers, on a chart that counts down"],
    pat:["Counting Strategies", TL("stage-4/algebra/counting-strategies-linear"), "start at 4, count up by 3s"], dnl:["Unit Conversion", TL("stage-4/measurement-space/unit-conversion-number-line"), "one line with two scales"], tri:["One Triangle, Three Questions", TL("stage-5/algebra/one-triangle-three-questions"), "the same triangle"]
  };
  const met = a => a ? `<div class="met">Met before: <a href="${a[1]}" target="_blank" rel="noopener">${a[0]}</a>${a[2] ? `, ${a[2]}` : ""}</div>` : "";
  const stepr = (act, words, val, lo, hi, d) => `<div class="stepr"><span>${words}</span><button type="button" data-act="${act}" data-v="${-(d || 1)}" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="${d || 1}" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  const gBtn = `<button type="button" class="ovChip" data-act="grapher" data-v="1">On the grapher</button>`;
  function needLive(){
    if(S.live) return S.live; const q = S.q, R = S.R;
    return S.live = q.kind === "chart" ? { op:q.op, v:q.v, z:0 }
      : q.kind === "temp" ? { x:20, th:90, m:1.8 } : q.tab === 2 ? { x:R.one * 2, th:90, m:R.m }
      : isStory(q) ? { m:R.L.m, c:R.c, hx:Math.max(2, Math.min(R.X - 1, Math.round(R.X * .6))) }
      : q.kind === "read" ? { m:q.L.m, c:q.L.c.v, px:null, hide:false } : q.kind === "plain" ? { m:q.L.m, c:q.L.c.v, px:null }
      : q.kind === "draw" ? Object.assign({ m:rat(1, 1), c:0, px:3, done:0 }, { goal:newGoal(q.L) }) : q.kind === "table" ? { m:q.L.m, c:q.L.c.v, px:null, xs:[-2, -1, 0, 1, 2, 3] }
      : q.kind === "on" ? { P:q.P.slice(), found:[] } : q.kind === "perp" ? { v:[q.A.m.d, q.A.m.n] } : q.kind === "eqn" ? { P:q.P.slice() } : q.kind === "par" || q.kind === "kind" ? { m:R.B.m, c:R.B.c.v, px:null } : {};
  }
  function newGoal(not){ for(let i = 0; i < 60; i++){ const L = makeLine({ c:Math.random() < .9 }); if(!sameL(L, not) && !sameL(L, LN(1, 0))) return L; } return LN(-2, 3); }
  const eqnLive = () => { const q = S.q, R = S.R, [x, y] = needLive().P, m = R.B.m; return { m, c:rat(r6(y * m.d - m.n * x), m.d) }; };

  /* ---------------- the cards ---------------- */
  function findCard(){
    const f = S.votes.find || { got:[] }, q = S.q, o = OPS[q.op], all = S.R.hits.length, n = f.got.length, l = f.last, ok = l && Math.abs(o.f(l[0], l[1]) - q.v) < 1e-9, one = q.op === "y" || q.op === "x";
    return `<div class="vHead">Find every ${vs(q.v)}</div><div class="bigN">${n} <small>of ${all}</small></div>${l ? vsay(`At ${PT(l)}: ${one ? `${o.h} = ${vs(o.f(l[0], l[1]))}` : isFinite(o.f(l[0], l[1])) ? `${o.sum(l[0], l[1])} = ${q.op === "quo" ? ratT(rat(l[1], l[0])) : vs(o.f(l[0], l[1]))}` : "we can’t divide by 0"} ${ok ? "✓" : "✗"}`, ok ? "good" : "bad") : vsay("Click a place on the grid.", "ask")}${n >= 3 && n < all ? vsay("What do you notice?", "ask") : ""}`;
  }
  function chartCard(){
    const L = needLive(), o = OPS[L.op], v = Math.round(L.v), ln = L.op !== "prod", l = ln ? o.L(v) : null, eq = ln ? eqH(l, { col:true }) : `<span class="nw eqn">${x_}${y_} = ${vs(v)}</span>`;
    const w = !ln ? (v === 0 ? "Both axes: a product is only 0 when one of the numbers is 0." : "Not a straight line: the step keeps changing.") : L.op === "x" ? (v === 0 ? "This is the y-axis." : "Upright. No step at all: it never goes across.") : L.op === "y" ? (v === 0 ? "This is the x-axis." : "Level: a step of 0.") : `Start ${vs(l.c.v)}, step ${vs(l.m.v)}: a straight line.`;
    return `<div class="tryL" style="margin-top:0">What stays the same?</div><div class="ops ovBtns">${["sum", "diff", "quo", "prod", "y", "x"].map(k => `<button type="button" class="ovChip${L.op === k ? " on" : ""}" data-act="op" data-v="${k}" aria-pressed="${L.op === k}"><span>${OPS[k].h}</span></button>`).join("")}</div>${stepr("val", `${o.h} is always`, vs(v), v <= o.lo, v >= o.hi, L.op === "prod" ? 4 : 1)}<div class="bigN sm">${eq}</div>${vsay(w, ln ? "good" : "ask")}<div class="ovBtns">${chip("view", L.z < .5 ? 1 : 0, L.z < .5 ? "See it as a graph" : "See the chart")}${gBtn}</div>${met(COMES[L.op])}`;
  }
  function everyCard(){
    const L = needLive(), R = S.R, s = R.s, y = r6(L.m * L.x), up = L.th > 89.9, l = LN(rat(r6(L.m), 1), 0), d = evStep(), n = L.x === 0 ? "" : `${y_} ÷ ${x_} = ${vs(L.m)}`;
    return `<div class="bigN sm">${eqH(l, { col:true })}</div>${vsay(up ? `${s ? XU(s, L.x) : `${x_} = ${vs(L.x)}`}: ${s ? YU(s, y) : `${y_} = ${vs(y)}`}${n ? `<br>${n}, wherever you are` : ""}` : "Every pair is one point. At every moment of the turn, the points are in a line.", up ? "" : "ask")}${stepr("rate", s ? `for every ${s.x.one}` : "for every 1", s ? YV(s, L.m) : vs(L.m), R.m > 0 ? L.m - d < 1e-9 : L.m - d < 2.0001 * R.m, R.m > 0 ? L.m + d > R.m * 2.0001 : L.m + d > -1e-9, d)}<div class="ovBtns">${chip("turn", up ? 0 : 90, up ? "Lay it down" : "Stand it up", " go")}${gBtn}</div>${met(s && s.tool ? s.tool : COMES.dnl)}`;
  }
  const evStep = () => { const m = Math.abs(S.R.m); return m >= 50 ? m / 5 : m > 20 ? 5 : m >= 2 ? (m === 3.14 ? .5 : 1) : .25; };
  function startCard(){
    const L = needLive(), R = S.R, s = R.s, l = liveL(), m = l.m.v, c = l.c.v, z = m !== 0 ? r6(-c / m) : null;
    return `<div class="bigN sm">${eqH(l, { col:true })}</div><div class="mean"><b class="cStart">${YV(s, c)}</b><span>${s.start}</span><b class="cStep">${signed(m).replace(/^(.)/, "$1 ").replace("+ ", s.y.$ ? "+ $" : "+ ").replace(`${MINUS} `, s.y.$ ? `${MINUS} $` : `${MINUS} `)}</b><span>for every ${s.x.one}</span></div>${vsay(m === 0 ? `Level: ${y_} never changes.` : z > 0 ? `${y_} is 0 when ${x_} ${isInt(z * 100) ? "=" : "≈"} ${vs(z)}${m < 0 && s.zero ? `: ${s.zero}` : ""}.` : c === 0 ? `Through (0, 0): now ${y_} is proportional to ${x_}.` : `Double ${x_}, and only the part above ${YV(s, c)} doubles.`)}<div class="ovBtns">${chip("back0", 1, "The story again")}${gBtn}</div>${met(s.tool ? s.tool : [COMES.pat[0], COMES.pat[1], `start at ${vs(R.c)}, count ${R.m < 0 ? "down" : "up"} by ${vs(Math.abs(R.m))}s`])}`;
  }
  function tempCard(){ const L = needLive(), F = r6(1.8 * L.x + 32), same = Math.abs(F - L.x) < 1e-6; return `${tiles([tile("°C", vs(L.x), "cTimes"), tile("°F", vs(F, 1), "cT")])}${vsay(same ? "The same number on both thermometers ✓" : L.x === 0 ? "Water freezes." : L.x === 37 ? "About the temperature of your body." : `1.8 × ${neg(L.x)} + 32 = ${vs(F, 1)}`, same ? "good" : "")}<div class="tryL">Go to</div><div class="ovBtns">${[[0, "0 °C"], [20, "20 °C"], [37, "37 °C"], [-40, "?"]].map(([v, t]) => chip("tx", v, t, L.x === v ? " on" : "")).join("")}${gBtn}</div>`; }
  function meanT(l){ return `<div class="mean"><b class="cStart">${vs(l.c.v)}</b><span>the start: the y-intercept</span><b class="cStep">${ratH(l.m)}</b><span>the step: the gradient</span></div>`; }
  function lineCard(){ const l = liveL(), xi = l.m.n ? rat(-l.c.n * l.m.d, l.m.n * l.c.d) : null, same = sameL({ m:l.m, c:l.c }, S.q.L), par = eqR(l.m, S.q.L.m); return `<div class="bigN sm">${eqH(l, { col:true })}</div>${meanT(l)}${vsay(l.m.n === 0 ? "Level: a gradient of 0." : same ? `It crosses the x-axis at ${ratT(xi)}.` : par ? "Just as steep as the dashed line: only the start has changed." : `${Math.abs(l.m.v) > Math.abs(S.q.L.m.v) ? "Steeper than" : Math.abs(l.m.v) < Math.abs(S.q.L.m.v) ? "Less steep than" : "As steep as"} the dashed line${l.m.v * S.q.L.m.v < 0 ? ", going the other way" : ""}.`)}<div class="ovBtns">${chip("back0", 1, "Back to the question")}${gBtn}</div>${met(COMES.pat)}`; }
  function readCard(){ const L = needLive(), l = liveL(); return `${L.hide ? `<div class="vHead">What is its equation?</div>${vsay("Find the start. Then find the step.", "ask")}` : `<div class="bigN sm">${eqH(l, { col:true })}</div>${meanT(l)}`}<div class="ovBtns">${chip("rline", 1, "A new line", " go")}${chip("hide", 1, L.hide ? "Show the equation" : "Hide the equation")}${L.hide ? "" : gBtn}</div>${met(COMES.tri)}`; }
  function clickCard(n){ const q = S.q, p = S.votes["p" + n]; return `<div class="vHead">${eqH(q.L, { flip:q.flip })}</div>${vsay(p ? `Your point: <b class="cUnk">${PT(p)}</b>` : n === 1 ? "Click where it starts." : "Click another point it goes through.", "ask")}`; }
  function drawCard(){
    const L = needLive(), l = liveL(), g = L.goal, ok = sameL(l, g), cs = eqR(l.c, g.c), ms = eqR(l.m, g.m);
    return `<div class="tryL" style="margin-top:0">Make this line</div><div class="bigN sm">${eqH(g)}</div>${vsay(ok ? "That’s it ✓" : cs ? `The start is right. Now the step: yours is ${ratT(l.m)}.` : ms ? `The step is right. Now the start: yours is ${vs(l.c.v)}.` : `Yours is ${eqH(l)}. Which number is easier to put right first?`, ok ? "good" : "")}<div class="ovBtns">${chip("goal", 1, "Another one", ok ? " go" : "")}</div>${L.done ? `<div class="met">${L.done} made</div>` : ""}`;
  }
  function tableCard(){ const l = liveL(), L = needLive(), rows = L.xs.map(x => [x, yOf(l, x), null, ratT(rat(r6(yOf(l, x) * l.m.d), l.m.d))]); return `<div class="bigN sm">${eqH(l, { col:true })}</div><div class="num">${recL(rows, { st:(r, p) => ({ h:(l.m.n < 0 ? `${MINUS} ` : "+ ") + ratT(absR(l.m)), z:l.m.n === 0 }) }).replace(/<tr class="">/g, (z => () => `<tr class="${L.xs[z++] === 0 ? "st0" : ""}">`)(0))}</div><div class="ovBtns">${gBtn}</div>`; }
  function onCard(){ const L = needLive(), q = S.q, [x, y] = L.P, v = yOf(q.L, x), on = Math.abs(v - y) < 1e-9, t = ratT(rat(r6(v * q.L.m.d), q.L.m.d)), d = Math.abs(y - v); return `<div class="lines"><div>P${PT(L.P)}</div><div>${subH(q.L, x)} = ${on ? GR(t) : `<b class="cM">${t}</b>`}</div></div>${vsay(on ? "On the line ✓" : `The line is at ${t} here. P is ${ratT(rat(r6(d * q.L.m.d), q.L.m.d))} ${y > v ? "above" : "below"} it.`, on ? "good" : "")}<div class="tryL">On the line: ${L.found.length}</div><div class="fnd">${L.found.slice(-5).map(p => `<span>${PT(p)}</span>`).join("") || "<i>none yet</i>"}</div>${L.found.length > 2 ? vsay(`Every one of them fits ${eqH(q.L, { flip:q.flip })}.`, "ask") : ""}`; }
  function pickCard(){ const q = S.q, w = { ok:"✓", swap:"start and step swapped", neg:"wrong direction", low:"wrong start" }; return `<table class="grid2">${q.list.map((l, i) => `<tr><td>${"ABCD"[i]}</td><td>${eqH(l.L)}</td></tr><tr><td></td><td style="border-top:none;padding-top:0;font:800 .84em/1.2 var(--uiFont);color:${l.t === "ok" ? "var(--ans)" : "var(--muted)"}">${l.t === "swap" && l.L.m.d !== 1 ? "wrong step" : w[l.t]}</td></tr>`).join("")}</table>`; }
  function twoCard(){
    const l = liveL(), A = S.R.A, same = eqR(A.m, l.m), p = r6(A.m.v * l.m.v), perp = Math.abs(p + 1) < 1e-6, X = crossOf(A, l), wh = X && X.every(v => isInt(v * 100));
    return `<div class="lines"><div class="cT">${eqH(A)}</div><div class="cTimes">${eqH(l)}</div></div>${tiles([tile("gradients", `${ratH(A.m)}, ${ratH(l.m)}`), tile("product", ratT(rat(r6(A.m.n * l.m.n), A.m.d * l.m.d)), perp ? "cG" : "")])}${vsay(same ? (eqR(A.c, l.c) ? "The same line." : `Parallel ✓ The gap is always ${ratT(absR(rat(r6(A.c.v - l.c.v), 1)))}.`) : perp ? "Perpendicular ✓" : `They meet at ${wh ? "" : "about "}(${vs(X[0], 1)}, ${vs(X[1], 1)}).`, same || perp ? "good" : "")}<div class="ovBtns">${chip("make", "par", "Make it parallel")}${chip("make", "perp", "Make it perpendicular")}${gBtn}</div>`;
  }
  function perpCard(){ const [x, y] = needLive().v, up = x === 0, lev = y === 0, a = up ? null : rat(y, x), b = lev ? null : rat(-x, y); return `${tiles([tile("green line", up ? "–" : ratH(a), "cT"), tile("purple line", lev ? "–" : ratH(b), "cTimes")])}${vsay(up || lev ? "One line is upright, so it has no gradient. They are still perpendicular." : `${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)} = −1`, up || lev ? "ask" : "good")}${vsay("The rise of one is the run of the other.")}<div class="ovBtns">${chip("spin", 1, "A quarter turn")}</div>`; }
  function eqnCard(){ const L = needLive(), q = S.q, B = eqnLive(), on = Math.abs(yOf(q.A, L.P[0]) - L.P[1]) < 1e-9; return `<div class="lines"><div class="cT">${eqH(q.A)}</div></div><div class="bigN sm">${eqH(B, { col:true })}</div>${vsay(`P${PT(L.P)}: ${subH(B, L.P[0])} = ${vs(L.P[1])}`)}${vsay(q.rel === "par" ? (on ? "P is on the first line, so it is the same line." : "The gradient stays the same. Only the start changes.") : `The gradient stays at ${ratT(B.m)}. Only the start changes.`, "ask")}<div class="ovBtns">${gBtn}</div>`; }

  /* ---------------- to our own grapher ---------------- */
  const gNum = r => r.d === 1 ? String(r.n) : `(${r.n}/${r.d})`, eqG = (L, y, x) => L.k ? `x = ${gNum(L.k)}` : `y = ${L.m.n === 0 ? "" : `${L.m.n === L.m.d ? "" : L.m.n === -L.m.d ? "-" : (L.m.n < 0 ? "-" : "") + gNum(absR(L.m))}x`}${L.c.n === 0 && L.m.n !== 0 ? "" : L.m.n === 0 ? gNum(L.c) : ` ${L.c.n < 0 ? "-" : "+"} ${gNum(absR(L.c))}`}`;
  function toGrapher(){
    if(!window.MMTBeside) return; const q = S.q, L = needLive(), R = S.R; let rows = [], w = { a:10, b:10 }; const tb = { tb:{ f:"0", s:"1", n:5, m:"+" } };
    if(q.kind === "chart") rows = [L.op === "prod" ? `xy = ${Math.round(L.v)}` : L.op === "sum" ? `x + y = ${Math.round(L.v)}` : L.op === "diff" ? `y - x = ${Math.round(L.v)}` : eqG(OPS[L.op].L(Math.round(L.v)))].map(t => ["e", t, 0, 0, L.op === "x" || L.op === "prod" ? {} : tb]), w = { a:14, b:14 };
    else if(q.kind === "temp"){ rows = [["e", "y = 1.8x + 32", 0, 0, {}], ["e", "y = x", 1, 0, {}]]; w = { a:60, b:120 }; }
    else if(q.tab === 2){ rows = [["e", `y = ${r6(L.m)}x`, 0, 0, tb]]; if(R.s){ const h = R.m * R.X; w = { x:R.X * .45, y:h * .45, a:R.X * .68, b:Math.abs(h) * .68, q:0 }; } else w = { a:R.X * 1.2, b:Math.max(R.X * 1.2, Math.abs(R.m) * R.X * 1.2) }; }
    else if(isStory(q)){ const l = liveL(); rows = [["e", eqG(l), 0, 0, tb]]; const h = Math.max(R.c, R.c + R.m * R.X); w = { x:R.X * .45, y:h * .45, a:R.X * .68, b:h * .68, q:0 }; }
    else if(q.kind === "eqn") rows = [["e", eqG(q.A), 0, 0, {}], ["e", eqG(eqnLive()), 1, 0, {}], ["e", `P(${L.P[0]}, ${L.P[1]})`, 2, 0]];
    else if(q.tab === 5) rows = [["e", eqG(R.A), 0, 0, {}], ["e", eqG(liveL()), 1, 0, {}]];
    else rows = [["e", eqG(liveL()), 0, 0, q.kind === "table" ? tb : { rr:1 }]];
    window.MMTBeside.open("grapher", rows, w);
  }

  /* ---------------- hands on the board ---------------- */
  function snapG(F, p){ const z = snapP(F, p, 1); return [clamp(z[0], Math.ceil(F.x0 + .3), Math.floor(F.x1 - .3)), clamp(z[1], Math.ceil(F.y0 + .3), Math.floor(F.y1 - .3))]; }
  const inBox = (F, p) => p[0] >= F.x && p[0] <= F.R && p[1] >= F.y && p[1] <= F.B;
  /* the end of the standing number line, to lay it down again */
  function topEnd(){ const k = S.step, P = dnlP(k), g = dnlG(k), A = dnlAt(g, P), M0 = P.M0 || P.m, z = P.xb * g.r * g.ux + G.u * .9; return [A.O[0] + z * A.dir[0], A.O[1] + z * A.dir[1]]; }
  function handDown(p){
    if(spotOn()){
      const F = planeAt(S.step), id = ST[S.step].spot; if(!inBox(F, p)) return false;
      if(id === "find"){ const z = snapG(F, p), f = S.votes.find || { got:[] }, ok = Math.abs(OPS[S.q.op].f(z[0], z[1]) - S.q.v) < 1e-9; if(z[0] < 0 || z[1] < 0) return false; S.votes.find = { got:ok && !f.got.some(g => eqP(g, z)) ? f.got.concat([z]) : f.got, last:z }; REST.clear(); S.drag = { k:"none" }; return true; }
      S.drag = { k:"spot", id }; handMove(p); return true;
    }
    if(!liveOn()) return false;
    if(isDnl(S.q)){ if(G.pill && Math.abs(p[0] - G.pill.x) < 46 && Math.abs(p[1] - G.pill.y) < 30){ S.drag = { k:"mx", d:p[0] - G.pill.x }; return true; } if(S.q.tab === 2 && dist(p, topEnd()) < 34){ S.drag = { k:"top" }; return true; } const F = planeAt(S.step); if(needLive().th > 89.9 && inBox(F, p)){ S.drag = { k:"mx", d:0 }; handMove(p); return true; } return false; }
    const h = hitHandle(p); if(!h) return false; S.drag = { k:h.k }; return true;
  }
  function handMove(p){
    const D = S.drag, k = D && D.k, q = S.q, R = S.R; if(!k || k === "none") return; const F = planeAt(S.step);
    if(k === "spot"){ const z = snapG(F, p); S.votes[D.id] = z; REST.clear(); hintKey = ""; return; }
    const L = needLive();
    if(k === "mx"){ const P = dnlP(S.step), g = dnlG(S.step), st = q.kind === "temp" ? 1 : P.dx === 2 ? 1 : .5, x = (p[0] - D.d - g.X0) / g.ux; L.x = r6(clamp(Math.round(x / st) * st, P.xa, P.temp ? P.xb : Math.min(P.xb, Math.floor(Math.abs(P.M0 * P.xb / P.m) / st + 1e-9) * st))); return; }
    if(k === "top"){ const g = dnlG(S.step), P = dnlP(S.step), A = dnlAt(g, P), a = Math.atan2(A.s * (g.Y0 - A.s * g.gap - p[1]), p[0] - g.X0) * 180 / Math.PI; L.th = clamp(a > 180 || a < -90 ? 90 : a, 0, 90); if(L.th > 84) L.th = 90; if(L.th < 5) L.th = 0; return; }
    if(k === "hP"){ const z = snapG(F, p); if(q.kind === "eqn"){ const c = z[1] - R.B.m.v * z[0]; if(Math.abs(c) > 12) return; } L.P = z; return; }
    if(k === "ha" || k === "hb"){ const z = snapG(F, p); let v = [z[0] - R.P[0], z[1] - R.P[1]]; if(!v[0] && !v[1]) return; if(k === "hb") v = [v[1], -v[0]]; const w = [-v[1], v[0]]; if([v, w].some(a => Math.abs(R.P[0] + a[0]) > 7 || Math.abs(R.P[1] + a[1]) > 6)) return; L.v = v; return; }
    if(isStory(q)){
      const s = R.s, cs = stepC(), ms = stepM();
      if(k === "hc"){ const c = clamp(Math.round(F.iy(p[1]) / cs) * cs, 0, Math.floor(F.y1 / cs) * cs); L.c = r6(c); const top = F.y1, y = L.c + L.m.v * L.hx; if(y > top) L.m = toR(r6(Math.floor((top - L.c) / L.hx / ms) * ms)); if(y < F.y0) L.m = toR(r6(Math.ceil((F.y0 - L.c) / L.hx / ms) * ms)); }
      else { const y = clamp(F.iy(p[1]), F.y0, F.y1), m = clamp(Math.round((y - L.c) / L.hx / ms) * ms, Math.ceil((F.y0 - L.c) / L.hx / ms - 1e-9) * ms, Math.floor((F.y1 - L.c) / L.hx / ms + 1e-9) * ms); L.m = toR(r6(m)); }
      return;
    }
    if(k === "hc"){ L.c = clamp(Math.round(F.iy(p[1])), -5, 5); return; }
    if(k === "hp"){ const z = snapG(F, p); z[0] = clamp(z[0], -7, 7); z[1] = clamp(z[1], -6, 6); if(z[0] === 0) return; L.m = rat(z[1] - L.c, z[0]); L.px = z[0]; }
  }
  const stepC = () => { const c = S.R.c; return c >= 1000 ? 100 : c >= 150 ? 20 : c >= 20 ? 5 : 1; }, stepM = () => { const m = Math.abs(S.R.m); return m >= 100 ? 50 : m >= 20 ? 5 : m >= 5 ? 1 : .5; };
  function handUp(){
    const L = S.live, k = S.drag && S.drag.k, q = S.q; if(!L) return;
    if(k === "hP" && q.kind === "on" && Math.abs(yOf(q.L, L.P[0]) - L.P[1]) < 1e-9 && !L.found.some(p => eqP(p, L.P))) L.found.push(L.P.slice());
    if((k === "hc" || k === "hp") && q.kind === "draw" && sameL(liveL(), L.goal) && !L.hit){ L.hit = true; L.done++; }
    if(k === "top" && L.th > 0 && L.th < 90 && L.th > 60) goLive({ th:90 }, 300);
  }
  function handOver(p){ if(spotOn()) return inBox(planeAt(S.step), p) ? "cross" : ""; if(!liveOn()) return ""; if(isDnl(S.q)) return G.pill && Math.abs(p[0] - G.pill.x) < 46 && Math.abs(p[1] - G.pill.y) < 30 || S.q.tab === 2 && dist(p, topEnd()) < 34 ? "grab" : ""; return hitHandle(p) ? "grab" : ""; }
  function onAct(act, v){
    if(!liveOn()) return; const L = needLive(), q = S.q, R = S.R;
    if(act === "op"){ if(L.op === v) return; const o = OPS[v]; L.tv = null; L.op = v; L.v = clamp(Math.round(L.v), o.lo, o.hi); if(v === "prod") L.v = pick([12, 24]); if(v === "quo" && L.v > 4) L.v = 2; if((v === "y" || v === "x") && L.v > 9) L.v = 5; }
    else if(act === "val"){ const o = OPS[L.op]; const w = clamp((L.tv == null ? Math.round(L.v) : L.tv) + +v, o.lo, o.hi); L.tv = w; goLive(w < 0 && (L.op === "y" || L.op === "x") && L.z < 1 ? { v:w, z:1 } : { v:w }, 420); return; }
    else if(act === "view"){ goLive({ z:+v }, 900); return; }
    else if(act === "rate"){ const P = dnlP(S.step), M0 = P.M0, z = Math.abs(v), m0 = L.tm == null ? L.m : L.tm, m = r6(clamp(Math.round((m0 + +v) * 100) / 100, M0 > 0 ? Math.min(m0, z) : 2 * M0, M0 > 0 ? 2 * M0 : -Math.min(-m0, z))); L.tm = m; while(Math.abs(m * L.x) > Math.abs(P.M0 * P.xb) + 1e-9) L.x -= P.dx; goLive({ m }, 420); return; }
    else if(act === "turn"){ goLive({ th:+v }, 1800); return; }
    else if(act === "tx"){ goLive({ x:+v }, 700, () => { L.x = +v; draw(); }); return; }
    else if(act === "back0"){ if(isStory(q)){ L.m = R.L.m; L.c = R.c; } else { L.m = q.L.m; L.c = q.L.c.v; L.px = null; } }
    else if(act === "rline"){ const l = makeLine({ c:Math.random() < .85 }); L.m = l.m; L.c = l.c.v; L.px = null; L.hide = true; } else if(act === "hide") L.hide = !L.hide;
    else if(act === "goal"){ L.goal = newGoal(liveL()); L.hit = false; }
    else if(act === "make"){ L.m = v === "par" ? R.A.m : perpOf(R.A.m); L.px = null; if(v === "par" && L.c === R.A.c.v) L.c = L.c > 0 ? L.c - 3 : L.c + 3; }
    else if(act === "spin"){ const [x, y] = L.v; L.v = [-y, x]; if(Math.abs(R.P[1] + L.v[1]) > 6 || Math.abs(R.P[1] - x) > 6) L.v = [x, y]; }
    else if(act === "grapher"){ toGrapher(); return; }
    draw();
  }
  function dynText(){ return null; }
  function runStep(){ return false; }
  function liveKey(e){
    if(!liveOn()) return false; const d = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0; if(!d) return false; const L = needLive(), q = S.q;
    if(q.kind === "chart"){ onAct("val", d * (L.op === "prod" ? 4 : 1)); return true; } if(isDnl(q)){ const P = dnlP(S.step); L.x = r6(clamp(L.x + d * (P.temp ? 1 : P.dx), P.xa, P.xb)); draw(); return true; }
    if(L.c != null && !isStory(q)){ L.c = clamp(L.c + d, -5, 5); if(q.kind === "draw") handUpKey(); draw(); return true; } if(isStory(q)){ const F = planeAt(S.step); L.c = r6(clamp(L.c + d * stepC(), 0, Math.floor(F.y1 / stepC()) * stepC())); draw(); return true; } return false;
  }
  function handUpKey(){ S.drag = { k:"hc" }; handUp(); S.drag = null; }

  /* ---------------- the scene of a step, and the question card ---------------- */
  function sceneRaw(k){ const q = S.q; G.hits = []; return q.kind === "chart" ? sceneChart(k) : isDnl(q) ? sceneDnl(k) : isStory(q) ? sceneStory(k) : q.tab === 5 ? scenePair(k) : sceneLine(k); }
  function cardParts(){
    const q = S.q, R = S.R, s = R.s, fig = (H, u) => cardFig(innerWidth <= 700 ? 440 : 560, H, u || 15), E = (L, f) => eqH(L, { flip:f });
    if(q.kind === "chart"){ const o = OPS[q.op], w = { sum:"Where do two numbers add to", diff:`Where is ${y_} more than ${x_} by`, quo:`Where is ${y_} ÷ ${x_} always`, prod:"Where do two numbers multiply to make", y:`Where is ${y_} always`, x:`Where is ${x_} always` }[q.op]; return { t:"What stays the same?", s:"A number at every point", slot:`${w} ${vs(q.v)}?`, fig:innerWidth <= 700 ? cardFig(350, 300, 14) : fig(300, 14), note:"What will all those points look like together?" }; }
    if(q.kind === "story") return { t:s.t, s:s.sub, slot:s.say(q.m), fig:fig(210, 15), note:`What would the graph of this look like?` };
    if(q.kind === "plain" && q.tab === 2) return { t:"For every", s:"Numbers only", slot:`${q.m < 1 ? "For every 2 across, 1 up" : `For every 1 across, ${vs(q.m)} up`}: ${E(R.L)}`, fig:fig(210, 15), note:"What will its graph look like?" };
    if(q.kind === "temp") return { t:"°C and °F", s:"Science", slot:"Two thermometers measure the same temperatures. One reads in °C, the other in °F.", fig:fig(210, 15), note:"What is the relationship between them?" };
    if(isStory(q)) return { t:s.t, s:s.sub, slot:s.say(q.m, q.c), note:`What would its graph look like? What would its equation be?` };
    if(q.kind === "plain") return { t:"Add a start", s:"Numbers only", slot:`${E(R.base)} becomes ${E(q.L, q.flip)}.`, fig:fig(280), note:"What changes, and what stays the same?" };
    if(q.kind === "read") return { t:"Read it", s:"From a graph to its equation", slot:"What is the equation of this line?", fig:fig(300), note:"Look for the start. Then look for the step." };
    if(q.kind === "draw") return { t:"Draw it", s:"From an equation to its graph", slot:`Draw ${E(q.L, q.flip)}.`, fig:fig(270), note:"You only need two things: the start and the step." };
    if(q.kind === "table") return { t:"From a table", s:"A table, then a graph", slot:`Make a table for ${E(q.L, q.flip)}, and draw its graph.`, fig:fig(270), note:"What will stay the same from row to row?" };
    if(q.kind === "on") return { t:"Is it on the line?", s:"A point and an equation", slot:`Is P${PT(q.P)} on the line ${E(q.L, q.flip)}?`, fig:fig(270), note:"Can you tell without drawing the line?" };
    if(q.kind === "pick") return { t:"Which line is it?", s:"Four lines", slot:`Which line is ${E(q.L, q.flip)}?`, fig:fig(300), note:"Which lines can you rule out straight away?" };
    if(q.kind === "par") return { t:"Two lines", s:"Side by side", slot:`${E(q.A)} and ${E(q.B)}`, fig:fig(290), note:"Will they ever meet? How could you be sure?" };
    if(q.kind === "perp") return { t:"A quarter turn", s:"Perpendicular lines", slot:`Give ${E(q.A)} a quarter turn. What happens to its gradient?`, fig:fig(290), note:"Perpendicular lines meet at a right angle." };
    if(q.kind === "kind") return { t:"Parallel, perpendicular or neither?", s:"Two equations", slot:`${E(q.A)} and ${E(q.B, q.flipB)}`, note:"Can you tell without drawing them?" };
    return { t:"Find the equation", s:q.rel === "par" ? "A parallel line" : "A perpendicular line", slot:`Find the line through P${PT(q.P)} that is ${q.rel === "par" ? "parallel" : "perpendicular"} to ${E(q.A)}.`, fig:fig(280), note:"A line needs a step and a start. Which do you know already?" };
  }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BL(){ return BL; },
      get CA(){ return CA; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CG(){ return CG; },
      get CO(){ return CO; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COMES(){ return COMES; },
      get CS(){ return CS; },
      get DEC_EXACT(){ return DEC_EXACT; },
      get DEFQ(){ return DEFQ; },
      get DIR8(){ return DIR8; },
      get EVERY(){ return EVERY; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GF(){ return GF; },
      get GR(){ return GR; },
      get GW(){ return GW; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HR(){ return HR; },
      get IDX(){ return IDX; },
      get KIND(){ return KIND; },
      get LN(){ return LN; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O(){ return O; },
      get OPS(){ return OPS; },
      get OVS(){ return OVS; },
      get PG(){ return PG; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QF(){ return QF; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get ROAM(){ return ROAM; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STAGE4(){ return STAGE4; },
      get START(){ return START; },
      get STEPL(){ return STEPL; },
      get STORE(){ return STORE; },
      get Sm(){ return Sm; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TL(){ return TL; },
      get TOPY(){ return TOPY; },
      get TW(){ return TW; },
      get UP(){ return UP; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WT(){ return WT; },
      get XU(){ return XU; },
      get XUt(){ return XUt; },
      get YU(){ return YU; },
      get YV(){ return YV; },
      get absR(){ return absR; },
      get alongF(){ return alongF; },
      get asDec(){ return asDec; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axAt(){ return axAt; },
      get axesS(){ return axesS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get c_(){ return c_; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardFig(){ return cardFig; },
      get cardGraph(){ return cardGraph; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chartCard(){ return chartCard; },
      get chip(){ return chip; },
      get chipS(){ return chipS; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkS(){ return chkS; },
      get chkStep(){ return chkStep; },
      get clamp(){ return clamp; },
      get clickCard(){ return clickCard; },
      get clipL(){ return clipL; },
      get cornerS(){ return cornerS; },
      get cosD(){ return cosD; },
      get crossOf(){ return crossOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decS(){ return decS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dist(){ return dist; },
      get dnlAt(){ return dnlAt; },
      get dnlF(){ return dnlF; },
      get dnlG(){ return dnlG; },
      get dnlLive(){ return dnlLive; },
      get dnlP(){ return dnlP; },
      get dnlRest(){ return dnlRest; },
      get dotS(){ return dotS; },
      get draw(){ return draw; },
      get drawCard(){ return drawCard; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get edgeS(){ return edgeS; },
      get eqG(){ return eqG; },
      get eqH(){ return eqH; },
      get eqLabS(){ return eqLabS; },
      get eqP(){ return eqP; },
      get eqParts(){ return eqParts; },
      get eqR(){ return eqR; },
      get eqT(){ return eqT; },
      get eqnCard(){ return eqnCard; },
      get eqnLive(){ return eqnLive; },
      get esc(){ return esc; },
      get evStep(){ return evStep; },
      get everyCard(){ return everyCard; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get findCard(){ return findCard; },
      get flipOf(){ return flipOf; },
      get frame(){ return frame; },
      get freshS(){ return freshS; },
      get gBtn(){ return gBtn; },
      get gNum(){ return gNum; },
      get gapXs(){ return gapXs; },
      get gcd(){ return gcd; },
      get gradOf(){ return gradOf; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get handUpKey(){ return handUpKey; },
      get handlesS(){ return handlesS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitS(){ return hitS; },
      get hitsOf(){ return hitsOf; },
      get idAt(){ return idAt; },
      get inBox(){ return inBox; },
      get inWin(){ return inWin; },
      get inp(){ return inp; },
      get intS(){ return intS; },
      get isDnl(){ return isDnl; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get isStory(){ return isStory; },
      get labRule(){ return labRule; },
      get lastId(){ return lastId; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineCard(){ return lineCard; },
      get lineLive(){ return lineLive; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get liveKey(){ return liveKey; },
      get liveL(){ return liveL; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get m_(){ return m_; },
      get makeEqn(){ return makeEqn; },
      get makeKind(){ return makeKind; },
      get makeLine(){ return makeLine; },
      get makeLive(){ return makeLive; },
      get makeOn(){ return makeOn; },
      get makePar(){ return makePar; },
      get makePerp(){ return makePerp; },
      get makePick(){ return makePick; },
      get makeQ(){ return makeQ; },
      get makeTable(){ return makeTable; },
      get meanT(){ return meanT; },
      get met(){ return met; },
      get miniGraph(){ return miniGraph; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixPt(){ return mixPt; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newGoal(){ return newGoal; },
      get numH(){ return numH; },
      get numT(){ return numT; },
      get numV(){ return numV; },
      get numW(){ return numW; },
      get numsOf(){ return numsOf; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onCard(){ return onCard; },
      get onLine(){ return onLine; },
      get oneText(){ return oneText; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pOf(){ return pOf; },
      get perpCard(){ return perpCard; },
      get perpOf(){ return perpOf; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickCard(){ return pickCard; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planeAt(){ return planeAt; },
      get planeF(){ return planeF; },
      get planeMix(){ return planeMix; },
      get planeNow(){ return planeNow; },
      get planeS(){ return planeS; },
      get plotF(){ return plotF; },
      get ptS(){ return ptS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rayEnd(){ return rayEnd; },
      get readCard(){ return readCard; },
      get readL(){ return readL; },
      get recL(){ return recL; },
      get recTable(){ return recTable; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rhsH(){ return rhsH; },
      get rightA(){ return rightA; },
      get rightMark(){ return rightMark; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get roundP(){ return roundP; },
      get ruleS(){ return ruleS; },
      get ruleT(){ return ruleT; },
      get runStep(){ return runStep; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneChart(){ return sceneChart; },
      get sceneDnl(){ return sceneDnl; },
      get sceneLine(){ return sceneLine; },
      get scenePair(){ return scenePair; },
      get scenePerp(){ return scenePerp; },
      get sceneRaw(){ return sceneRaw; },
      get sceneStory(){ return sceneStory; },
      get seg(){ return seg; },
      get segClip(){ return segClip; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sg(){ return sg; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideW(){ return sideW; },
      get signed(){ return signed; },
      get sinD(){ return sinD; },
      get snapG(){ return snapG; },
      get snapP(){ return snapP; },
      get spotOn(){ return spotOn; },
      get spotS(){ return spotS; },
      get stairS(){ return stairS; },
      get startCard(){ return startCard; },
      get startS(){ return startS; },
      get stepB(){ return stepB; },
      get stepC(){ return stepC; },
      get stepFor(){ return stepFor; },
      get stepM(){ return stepM; },
      get stepMax(){ return stepMax; },
      get stepS(){ return stepS; },
      get stepTri(){ return stepTri; },
      get stepr(){ return stepr; },
      get stepsChart(){ return stepsChart; },
      get stepsDraw(){ return stepsDraw; },
      get stepsEqn(){ return stepsEqn; },
      get stepsEvery(){ return stepsEvery; },
      get stepsFor(){ return stepsFor; },
      get stepsKind(){ return stepsKind; },
      get stepsLift(){ return stepsLift; },
      get stepsOn(){ return stepsOn; },
      get stepsPar(){ return stepsPar; },
      get stepsPerp(){ return stepsPerp; },
      get stepsPick(){ return stepsPick; },
      get stepsRead(){ return stepsRead; },
      get stepsStart(){ return stepsStart; },
      get stepsTable(){ return stepsTable; },
      get stepsTemp(){ return stepsTemp; },
      get stopLive(){ return stopLive; },
      get storyF(){ return storyF; },
      get storyOf(){ return storyOf; },
      get storyWin(){ return storyWin; },
      get subH(){ return subH; },
      get tabX(){ return tabX; },
      get tableCard(){ return tableCard; },
      get tempCard(){ return tempCard; },
      get ticks(){ return ticks; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get toGrapher(){ return toGrapher; },
      get toR(){ return toR; },
      get tog(){ return tog; },
      get topEnd(){ return topEnd; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get triS(){ return triS; },
      get triX(){ return triX; },
      get tsp(){ return tsp; },
      get twoCard(){ return twoCard; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unH(){ return unH; },
      get uni(){ return uni; },
      get uniq(){ return uniq; },
      get unit2(){ return unit2; },
      get ups(){ return ups; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wake(){ return wake; },
      get winFor(){ return winFor; },
      get winOf(){ return winOf; },
      get x_(){ return x_; },
      get yOf(){ return yOf; },
      get y_(){ return y_; },
      get ynumS(){ return ynumS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
const { miniGraph, cardGraph } = SS || OT || WT;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = plainT(x); if(seen.has(k)) return false; seen.add(k); return true; }); };
const PEOPLE = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const X_ = LV("x"), Y_ = LV("y"), M_ = LV("m"), C_ = LV("c");
const NW = s => `<span class="nw">${s}</span>`;
const inX = L => SS ? SS.eqH(L) : "";
const M = s => `<span class="nw mth">${s}</span>`;
const SOL = (...L) => `<div class="sol">${L.filter(Boolean).map(h => `<div class="solL">${h}</div>`).join("")}</div>`;
const CLAIM = (who, h) => `<span class="claim"><b>${who}:</b> ${h}</span>`;

/* =====================================================================
   THE TOOLS' OWN PICTURES, DRAWN SMALL: the board of one of the tools for
   a question at one step, so the picture on the card is the picture the
   model starts from. Every engine has one state; the pictures are drawn
   when a paper is made, before any model is loaded, and the state is put
   back afterwards.
   ===================================================================== */
let picDirty = false;
const TRANSIENT = { live:null, go:null, run:null, drag:null, tw:null };
function ePic(eng, mq, stepId, o){
  o = o || {};
  const E0 = ENG[eng], S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  S.set.tab = mq.tab; Object.assign(S.set, o.set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
  const W = o.W || 460, H = o.H || 300, keepMQ = MQ; MQ = { settled:false, scn:o.scn || null };
  let out = "";
  try{
    E0.buildSteps(); E0.reset();
    const k = stepId && E0.IDX[stepId] != null ? E0.IDX[stepId] : 0;
    if(o.vote) E0.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
    Object.assign(G, { W, H, u:o.u || 14, wide:false, card:k === 0, e:1 });
    S.step = k; S.pr = 1;
    const sp = k === 0 ? E0.declutter(sceneFor(E0.sceneRaw(0))) : E0.sceneAt(k), L = [[], [], [], [], []];
    E0.setChips(sp);
    sp.forEach(s => { if(s.t === "hdl" && !o.hdl) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__LRQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; E0.reset();
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host); const bb = host.firstChild.getBBox(); host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 6 : o.pad, x0 = Math.max(-14, bb.x - m), y0 = Math.max(-14, bb.y - m); vb = [x0, y0, Math.min(W + 14, bb.x + bb.width + m) - x0, Math.min(H + 14, bb.y + bb.height + m) - y0].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic" viewBox="${vb.join(" ")}" role="img" aria-label="${esc(o.aria || "The picture for this question")}">${out}</svg>`;
}

/* =====================================================================
   A PLANE TO DRAW ON: squares that are square, points that snap to the
   grid. o: win [x0, x1, y0, y1], xg, yg (a square), snap [sx, sy], lines
   [{ L or pts, c, dash }], pts [[x, y, label, colour]], xt, yt, xf, yf
   ===================================================================== */
const PLN = { ink:"#0f172a", axis:"#334155", grid:"#dbe3ee", num:"#64748b", teal:"#0d9488", blue:"#1d4ed8", orange:"#c2410c", purple:"#6d28d9", green:"#15803d", red:"#dc2626" };
function planeGeo(o){
  const [x0, x1, y0, y1] = o.win, xg = o.xg || 1, yg = o.yg || 1, s = o.sq || 24, sy = o.sqy || s, f = o.fs || 12, l = o.yt || x0 === 0 && !o.cross ? Math.max(24, 10 + 7.2 * Math.max(...[y0, y1].map(v => String(o.yf ? o.yf(v) : vs(v)).length))) : 10, t = o.yt ? 26 : 12, r = 16, b = o.xt ? 38 : y0 === 0 ? 22 : 10;
  const w = (x1 - x0) / xg * s, h = (y1 - y0) / yg * sy, X = x => l + (x - x0) / xg * s, Y = y => t + h - (y - y0) / yg * sy;
  return { l, t, w, h, X, Y, W:l + w + r, H:t + h + b, s, sy, f, xg, yg, un:(px, py) => [x0 + (px - l) / s * xg, y0 + (t + h - py) / sy * yg] };
}
function clipLine(L, win){
  const [x0, x1, y0, y1] = win; if(L.k) return L.k.v >= x0 && L.k.v <= x1 ? [[L.k.v, y0], [L.k.v, y1]] : null;
  const m = L.m.v, c = L.c.v, P = []; const add = (x, y) => { if(x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !P.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) P.push([x, y]); };
  add(x0, m * x0 + c); add(x1, m * x1 + c); if(m){ add((y0 - c) / m, y0); add((y1 - c) / m, y1); } P.sort((a, b) => a[0] - b[0]); return P.length > 1 ? [P[0], P[P.length - 1]] : null;
}
function planeSVG(o, inner){
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), tx = (x, y, a, h, c, z, st) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || g.f}" text-anchor="${a}" fill="${c || PLN.num}"${st || ""}>${h}</text>`;
  const oy = clamp(0, x0, x1), ox = clamp(0, y0, y1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), xe = o.xe || 1, ye = o.ye || 1; let d = "", h = "";
  for(let i = 0; i <= nx; i++) d += `M${p1(X(x0 + i * g.xg))} ${p1(Y(y0))}V${p1(Y(y1))}`; for(let i = 0; i <= ny; i++) d += `M${p1(X(x0))} ${p1(Y(y0 + i * g.yg))}H${p1(X(x1))}`;
  h += `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${d}" fill="none" stroke="${PLN.grid}" stroke-width="1"/>`;
  h += `<path d="M${p1(X(x0))} ${p1(Y(ox))}H${p1(X(x1) + 9)}M${p1(X(oy))} ${p1(Y(y0))}V${p1(Y(y1) - 9)}" fill="none" stroke="${PLN.axis}" stroke-width="1.7"/><path d="M${p1(X(x1) + 13)} ${p1(Y(ox))}l-7 -3.6v7.200zM${p1(X(oy))} ${p1(Y(y1) - 13)}l-3.6 7h7.200z" fill="${PLN.axis}"/>`;
  const xf = o.xf || (v => vs(v)), yf = o.yf || (v => vs(v)), both = x0 < 0 && y0 < 0;
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg); if(i % xe || (v === 0 && (both || x0 < 0)) || both && i === 0) continue; h += tx(X(v), Y(ox) + g.f * 1.16, "middle", xf(v)); }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg); if(i % ye || (v === 0 && y0 < 0) || both && i === 0 || v === 0 && x0 === 0 && !o.xt && y0 === 0) continue; h += tx(X(oy) - 5, Y(v) + g.f * .35, "end", yf(v)); }
  if(o.xt) h += tx(X((x0 + x1) / 2), Y(y0) + g.f * 2.7, "middle", o.xt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(x1) + 7, Y(ox) - 7, "middle", "x", PLN.axis, g.f + 3, ' font-style="italic"');
  if(o.yt) h += tx(Math.max(2, X(x0) - g.l + 4), Y(y1) - 14, "start", o.yt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(oy) + 10, Y(y1) - 3, "middle", "y", PLN.axis, g.f + 3, ' font-style="italic"');
  (o.lines || []).forEach(z => { const P = z.pts || clipLine(z.L, o.win); if(!P) return; h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${z.c || PLN.teal}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`;
    if(z.h){ const e = P[z.at || P.length - 1], q = z.dx == null ? 0 : z.dx, w = z.dy == null ? -8 : z.dy; h += `<text x="${p1(clamp(X(e[0]) + q, 14, g.W - 14))}" y="${p1(clamp(Y(e[1]) + w, 14, g.H - 8))}" font-size="${g.f + 3}" text-anchor="${z.a || "middle"}" class="halo" fill="${z.c || PLN.teal}">${z.h}</text>`; } });
  (o.pts || []).forEach(([x, y, lab, c, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="4.6" fill="${c || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -7 : dy))}" font-size="${g.f + 3}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${c || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A grid")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
/* =====================================================================
   READING WHAT IS TYPED — a number: spaces, a comma or a narrow space for
   thousands, an ≈ or = in front, $ or a unit are all fine; a gradient can
   be a fraction (−2/3), a mixed number or a decimal. An equation: any way
   round (y = 5 − 2x, x + y = 7), read by the tool's own reader.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=)\s*/i, "").replace(/^(-?)\s*\$\s*/, "$1");
  if(!s) return { err:"empty" };
  let unit = ""; const um = s.match(UNIT_RE); if(um && um[0] && /\d|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(s.slice(0, -um[0].length))){ unit = um[0]; s = s.slice(0, -unit.length).trim(); }
  s = s.replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1").replace(/^\+\s*/, "").replace(/^-\s+/, "-");
  const vm = s.match(/^(-?\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if(vm){ const [n, d] = VULG[vm[2]], w = vm[1] === "" || vm[1] === "-" ? 0 : Math.abs(parseInt(vm[1], 10)), sg = vm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; }
  const mm = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mm){ const w = Math.abs(parseInt(mm[1], 10)), n = +mm[2], d = +mm[3]; if(d){ const sg = mm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; } }
  const fm = s.match(/^(-?)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?\s*\/\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
  if(fm){ const a = parseFloat(fm[2]) * (fm[1] ? -1 : 1), b = parseFloat(fm[3]); if(b) return { x:a / b, frac:true, fn:a, fd:b, dpW:9, str:s, unit }; return { err:"zero" }; }
  s = s.replace(/\s+/g, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation, like y = 2x + 1." };
/* =====================================================================
   QUESTIONS — an item is { cat, eng, mq (one of the tool's questions, or
   null), start (the step the model opens on), stop (the last step before
   checking), only (the model's only steps), scn (changes to the picture
   until then), stepT (other words for a step until then), after (the
   model only comes after checking), view, q, pic, steps:[one] }.
   A step is
     num    one or more numbers to type (fields; tpl: @0@, @1@ … the boxes),
     eqn    an equation to type,
     mc     a choice (words, or small graphs),
     plot   points to click on a grid,
     cf     several things to sort, a button for each row.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
const early = level => LVN[level] <= 1;
/* a choice: the right one first, shuffled (keep: in the order given). A choice can be a small graph: { svg, name } */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const seen = new Set(), uniq = raw.filter(x => { const k = typeof x.h === "string" ? x.h : x.h.svg; if(seen.has(k)) return false; seen.add(k); return true; });
  const opts = o.keep ? uniq : shuffle(uniq), it = itemOf(o, stepOf(o.cat, "mc", { opts, why:o.why, gph:!!o.gph }));
  const longest = Math.max(...opts.map(x => typeof x.h === "string" ? plainT(x.h).length : 0));
  it.mcRow = !o.gph && !!o.row && longest <= 22; it.mcTwo = !!o.two; return it;
}
/* numbers to type. fields: { ans, unit, post, dp, tol, frac (a fraction is welcome), simp (in simplest form), int, slips:[{ x, msg }], nudges, w } */
const F = (ans, o) => Object.assign({ ans, slips:[], nudges:[] }, o || {});
const NUMQ = (o, fields, tpl) => { const it = itemOf(Object.assign({}, o), stepOf(o.cat, "num", { fields, tpl:tpl || "@0@", vals:fields.map(() => ""), why:o.why, unord:!!o.unord })); it.calc = o.calc !== false; return it; };
/* an equation to type. L: the line; slips: [[line, message]] */
const EQNQ = (o, L, slips) => itemOf(o, stepOf(o.cat, "eqn", { L, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "" }));
/* points to click. plane: what planeSVG takes; n: how many; join: "line" | "path" | null; chk(points) → true or a message; ans: the points of a right answer; done: more to draw once it is checked */
const PLOTQ = (o, plane, n, chk, ans, more) => itemOf(o, stepOf(o.cat, "plot", Object.assign({ plane, n, chk, ans, pts:[], why:o.why }, more || {})));
/* several things to sort. labs: [key, words] for each button; rows: [words, right key] */
const SORTQ = (o, rows, labs) => itemOf(Object.assign({}, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
/* one of the tool's makers with its settings changed for a moment */
function withSet(eng, set, f){ const S = ENG[eng].S, k = Object.assign({}, S.set); Object.assign(S.set, set); try{ return f(); } finally { Object.keys(S.set).forEach(x => delete S.set[x]); Object.assign(S.set, k); } }
/* try a maker of the tool until one of its questions is what this question needs */
function tryQ(make, ok, n){ for(let i = 0; i < (n || 600); i++){ let q = null; try{ q = make(); } catch(e){ q = null; } if(q && ok(q)) return q; } return null; }
/* a sentence with a number in it reads the same for one and for many */
const plur = (n, one, many) => `${vs(n)} ${Math.abs(n) === 1 ? one : many}`;
/* wrong numbers that are different from the right one and from each other */
const wrongs = (ans, list, n) => { const seen = [ans], out = []; list.forEach(([x, w]) => { if(out.length < (n || 3) && x != null && isFinite(x) && !seen.some(y => Math.abs(y - x) < 1e-9)){ seen.push(x); out.push([x, w]); } }); return out; };
const slipL = (ans, list) => wrongs(ans, list, 9).map(([x, msg]) => ({ x, msg }));
/* the steps the tool would show for a question: its own questions, choices and reasons can be asked here */
function toolSteps(eng, mq, set){
  const E0 = ENG[eng], S = E0.S, keep = {}, ks = Object.assign({}, S.set); Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  S.set.tab = mq.tab; Object.assign(S.set, { what:false, form:"frac" }, set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:{} });
  E0.buildSteps(); const st = E0.ST.slice(), R = S.R;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, ks); Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep); picDirty = true;
  return { st, R, get:id => st.find(s => s.id === id) };
}
/* one of the tool's own questions as a choice */
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase()).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   STRAIGHT LINES: what the Start and Step, the Parallel and Perpendicular
   and the mixed papers share. A line is { m, c } or { k } (upright), as in
   the teaching tool.
   ===================================================================== */
const { LN, UP, eqH, sameL, yOf, crossOf, perpOf, readL } = SS;
const VS = { chart:"What stays the same?", every:"For every", start:"A start and a step", temp:"Two thermometers", read:"Read the line", draw:"Draw the line", table:"From a table", on:"Is it on the line?", pick:"Four lines", par:"Two lines", perp:"A quarter turn", kind:"Two lines", eqn:"A line through a point" };
const E_ = (L, o) => eqH(L, o);
/* a line as it could be typed */
const numS = r => (r.n < 0 ? "-" : "") + Math.abs(r.n) + (r.d === 1 ? "" : "/" + r.d);
function eqSay(L){ if(L.k) return "x = " + numS(L.k); const m = L.m, c = L.c; if(!m.n) return "y = " + numS(c); return "y = " + (m.d === 1 && Math.abs(m.n) === 1 ? (m.n < 0 ? "-" : "") : numS(m)) + "x" + (c.n ? (c.n < 0 ? " - " : " + ") + numS({ n:Math.abs(c.n), d:c.d }) : ""); }
/* a line for the level: Sweet goes up in whole steps; Mild can go down; Medium and Spicy have fractions too */
const GRADSET = { sweet:"whole", mild:"whole", medium:"mix", spicy:"mix" };
function lineFor(level, o, ok){
  o = o || {}; const f = level === "spicy" ? .75 : level === "medium" ? .55 : 0;
  return withSet("ss", { grad:GRADSET[level], order:false }, () => tryQ(() => SS.makeLine(Object.assign({ f, no1:level !== "sweet" && Math.random() < .7 }, level === "sweet" ? { c0:0, c1:4 } : {}, o)), L => (level !== "sweet" || L.m.n > 0 && L.c.n > 0) && (!ok || ok(L)))) || LN(2, 1);
}
const LO = (q, o) => Object.assign({ eng:"ss", mq:q, stepT:{} }, o);
/* the usual wrong equations for a line, each with its reason */
function eqSlips(L, more){
  const m = L.m, c = L.c, out = (more || []).slice(), way = m.n < 0 ? "down" : "up";
  if(c.n){ out.push([LN(c, m), "The start and the step are the wrong way round: the step goes with x, because it happens x times."]); out.push([LN(m, -c.v === c.v ? 0 : rat(-c.n, c.d)), `The gradient is right. Check the start: it crosses the y-axis at ${ratT(c)}.`]); out.push([LN(m, 0), "Don’t forget the start: where does it cross the y-axis?"]); }
  if(m.n){ out.push([LN(rat(-m.n, m.d), c), `The start is right. From left to right the line goes ${way}, so the gradient is ${m.n < 0 ? "negative" : "positive"}.`]); out.push([LN(rat(m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); out.push([LN(rat(-m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); }
  const seen = [L], res = []; out.forEach(z => { if(z[0] && !seen.some(s => sameL(s, z[0]))){ seen.push(z[0]); res.push(z); } }); return res;
}
/* y = [ ]x + [ ] : the two numbers in their places */
const boxesQ = (o, L, sl) => { const m = L.m.v, c = L.c.v, neg = c < 0; return NUMQ(Object.assign({ calc:false }, o), [
  F(m, { al:"The gradient", frac:L.m.d > 1, w:"co", slips:slipL(m, [[Math.abs(c), "That is the start. The step goes with x, because it happens x times."], [-m, `Does it go up or down from left to right?`]].concat(sl && sl.m || [])) }),
  F(Math.abs(c), { al:"The start", w:"co", slips:slipL(Math.abs(c), [[m, "That is the step. The start is where x is 0."], [r6(m + c), "That is after one step. The start is where x is 0."]].concat(sl && sl.c || [])) })], `${Y_} = @0@${X_} ${neg ? "−" : "+"} @1@`); };
/* the line through two points, drawn on a grid: any two points of the line will do */
function drawQ(o, L, more){
  more = more || {}; const win = more.win || [-6, 6, -6, 6], from = more.from || null, n = from ? 1 : 2, m = L.m, on = p => L.k ? Math.abs(p[0] - L.k.v) < 1e-9 : Math.abs(yOf(L, p[0]) - p[1]) < 1e-9;
  const chk = ps => { const P = from ? [from].concat(ps) : ps, [a, b] = P; if(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9) return { nudge:"Two different points, please: those two are the same." }; if(P.every(on)) return true;
    const g = more.slip && more.slip(P); if(g) return g; if(L.k || !m.n) return "";
    if(a[0] === b[0]) return "That line stands straight up."; const mm = rat(b[1] - a[1], b[0] - a[0]), c = a[1] - mm.v * a[0]; if(!from && Math.abs(mm.v - m.v) < 1e-9) return `It is just as steep as it should be, but it crosses the y-axis at ${vs(r6(c), 2)}, not at ${ratT(L.c)}.`; if(Math.abs(mm.v + m.v) < 1e-9) return `That line goes ${m.v > 0 ? "down" : "up"} from left to right.`; if(Math.abs(mm.v * m.v - 1) < 1e-9 || Math.abs(mm.v * m.v + 1) < 1e-9) return "That is run ÷ rise. The gradient is rise ÷ run: up or down for every 1 across."; return !from && Math.abs(c - L.c.v) < 1e-9 ? "It starts at the right place. Check the step." : ""; };
  const inW = p => p[0] >= win[0] && p[0] <= win[1] && p[1] >= win[2] && p[1] <= win[3], A = L.k ? [[L.k.v, 0], [L.k.v, 2]] : (() => { const p0 = from || [0, L.c.v], d = m.d, k = [1, -1, 2, -2].find(k => inW([p0[0] + k * d, p0[1] + k * m.n])) || 1; return [p0, [r6(p0[0] + k * d), r6(p0[1] + k * m.n)]]; })();
  return PLOTQ(o, Object.assign({ win, sq:25 }, more.plane), n, chk, from ? [A[1]] : A, { join:"line", from, names:more.names || null, ansDraw:(g, line) => { const z = clipLine(L, win); return z ? line(z, PLN.green, "7 6") : ""; } });
}
/* a small table of values for the question */
const tabQ = (xs, ys, hx, hy) => `<table class="tq"><tr><th>${hx || X_}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${hy || Y_}</th>${ys.map(y => `<td>${vs(y)}</td>`).join("")}</tr></table>`;
/* the tool's stories */
const EV = SS.EVERY, ST0 = SS.START, YUs = (s, v) => SS.YU(s, v), XUs = (s, x) => SS.XU(s, x);
/* a story's two things as they are said: "the distance", "the number of shirts" */
const nmX = s => /^(nights|shirts|serves)$/.test(s.x.n) ? `number of ${s.x.n}` : s.x.n, nmY = s => s.y.n === "savings" ? "amount you have" : /^(pages left|beats)$/.test(s.y.n) ? `number of ${s.y.n}` : s.y.n;
const letXY = s => `Let ${X_} be the ${nmX(s)}${s.x.u && s.x.u !== s.x.n && !s.x.n.includes(s.x.u) ? ` in ${s.x.u}` : ""}, and ${Y_} the ${nmY(s)}${s.y.$ ? " in dollars" : s.y.u && s.y.u !== s.y.n && !s.y.n.includes(s.y.u) && s.y.u !== "%" ? ` in ${s.y.u}` : s.y.u === "%" ? " as a percentage" : ""}.`;
let lastStory = "";
function startQ(dn, ok){ const L = ST0.filter(s => !!s.down === !!dn && s.id !== lastStory && (!ok || ok(s))), s = pick(L), p = s.mc ? pick(s.mc) : [pick(s.m), pick(s.c)], q = { tab:3, kind:dn ? "down" : "up", id:s.id, m:p[0], c:p[1] }; lastStory = s.id; return { q, s, m:q.m, c:q.c, L:LN(q.m, q.c), R:SS.derive(q) }; }
/* =====================================================================
   READING GRAPHS — from Walk the Graph. A walk and its graph, a trip with
   units, what a gradient means, glasses that fill, and the mistakes that
   come from seeing the graph as a picture.
   ===================================================================== */
const VW = { walk:"The street and the graph", trip:"The trip", rate:"What steep means", fill:"The glass and the graph", can:"Can anyone walk it?" };
const gph = L => ({ svg:miniGraph(L) });
/* ---------- which graph? ---------- */
const WKIND = { sweet:["one", "stop"], mild:["back", "stop"], medium:["back", "change"], spicy:["curve"] };
function gWhich(level, kind){
  const k = kind || pick(WKIND[level]), q = Object.assign(tryQ(() => WT.makeWalk(k), q => level !== "sweet" || q.kind !== "stop" || q.parts[2].v > 0 || Math.random() < .3), { tab:1 }), R = WT.derive(q), O = R.opts, ok = O.find(o => o.id === "right"), rest = O.filter(o => o !== ok);
  const kept = [ok].concat(rest.filter(o => o.why).slice(0, 3));
  return MC({ cat:"rg-which", eng:"wt", mq:q, start:"see", stop:"turn", only:["see", "turn", "p0", "p1", "p2", "p3", "say"], view:VW.walk, key:"w" + k + (q.curve || ""), gph:true,
    q:`${R.story} Which graph shows the distance from home as time goes by?`, opts:kept.map(gph), whys:kept.map(o => o.why || null), why:() => walkWhy(q, R) });
}
function walkWhy(q, R){
  if(q.curve) return q.curve === "fast" ? "Faster and faster: every second covers more ground than the one before, so the graph gets steeper." : "Slower and slower: every second covers less ground than the one before, so the graph flattens out.";
  return cap(R.parts.map((p, i) => `${R.parts.length > 1 ? `part ${i + 1} ` : "the line "}${p.v === 0 ? "is flat (still)" : `goes ${p.v > 0 ? "up" : "down"} ${Math.abs(p.v)} m each second`}`).join(", ")) + `. It starts at ${plur(q.s0, "metre", "metres")}.`;
}
/* ---------- finish the graph ---------- */
function gDraw(level){
  const k = { sweet:["stop"], mild:["back", "stop"], medium:["back"], spicy:["back"] }[level];
  const q = Object.assign(tryQ(() => WT.makeWalk(pick(k)), q => q.parts && q.parts.length === (level === "sweet" ? 3 : 3) && (level !== "sweet" || q.parts[2].v > 0) && WT.walkFacts(q).pts.every(p => isInt(p[0]) && isInt(p[1]))), { tab:1 });
  const R = WT.derive(q), P = R.pts, n = level === "sweet" ? 2 : 3, given = P.slice(0, P.length - n), w = R.parts;
  const names = w.slice(-n).map((p, i) => `the end of part ${w.length - n + i + 1}`);
  const chk = pts => { const s = pts.slice().sort((a, b) => a[0] - b[0]); for(let i = 0; i < n; i++){ const A = P[P.length - n + i], B = s[i], p = w[w.length - n + i]; if(Math.hypot(A[0] - B[0], A[1] - B[1]) < 1e-9) continue; return `Look at part ${w.length - n + i + 1}: ${p.v === 0 ? "standing still means the distance stays the same, so the line is flat" : `${plur(p.d, "second", "seconds")} at ${Math.abs(p.v)} m each second is ${Math.abs(p.v) * p.d} m ${p.v > 0 ? "further away" : "closer to home"}`}.`; } return true; };
  return PLOTQ({ cat:"rg-draw", key:"draw", q:`${R.story} ${given.length > 1 ? "The first part is drawn. Finish the graph:" : "Draw the graph:"} click where each part ends.`, why:() => walkWhy(q, R) },
    { win:[0, 10, 0, 10], sq:26, xt:"time (seconds)", yt:"distance from home (metres)", lines:given.length > 1 ? [{ pts:given, c:PLN.teal }] : [], pts:[[given[given.length - 1][0], given[given.length - 1][1], "", PLN.teal]] }, n, chk, P.slice(-n), { join:"path", from:given[given.length - 1], names, ansDraw:(g, line) => line(P, PLN.green, "7 6") });
}
/* ---------- a trip ---------- */
const TW = (R) => { const c = R.c, tm = t => c.tn === "hours" ? plur(t, "hour", "hours") : plur(t, "minute", "minutes"), un = d => `${vs(d)} ${c.dn}`; return { c, tm, un, P:R.lines[0].parts }; };
function trip(level, ok, kind){
  const q = Object.assign(tryQ(() => WT.makeTrip(kind || "one"), q => { const R = WT.tripFacts(q); return (level !== "sweet" || q.ctx !== "bike") && (!ok || ok(R, R.lines[0].parts, q)); }) || { kind:"one", ctx:"walk", who:"Noah", to:["the park", "to play"], pts:[[0, 0], [4, 200], [8, 200], [12, 600], [18, 0]] }, { tab:3 });
  return { q, R:WT.tripFacts(q) };
}
const TRIPO = (q, o) => Object.assign({ eng:"wt", mq:q, start:"axes", view:VW.trip, stepT:{ axes:["Read the axes", "What is one square worth, across and up?"] }, only:["axes"] }, o);
const HEADT = (q, R) => `${q.who} ${R.c.go} to ${q.to[0]} ${q.to[1]}${R.lines[0].pts[R.lines[0].pts.length - 1][1] === 0 ? " and back home" : ""}.`;
function gPart(level, what){
  const { q, R } = trip(level, (R, P) => what === "down" ? P.some(p => p.dir < 0 && p.dd > -1e9) : P.some(p => !p.dir)), { c, tm, un, P } = TW(R), w = q.who;
  if(what === "down"){ const p = P.find(p => p.dir < 0); return MC(TRIPO(q, { cat:"rg-part", stop:"axes", only:["axes", "rd"], extra:[{ id:"rd", t:`Part ${p.n}`, level:p.d1 || null, tip:`From ${un(p.d0)} down to ${un(p.d1)}: closer to home.` }], key:"part-d", q:`${HEADT(q, R)} What is ${w} doing in part ${p.n}?`, opts:[`Coming back towards home`, `${cap(c.ing)} downhill`, "Slowing down", "Going further from home"],
    whys:[null, "The graph isn’t a picture of the road. Down means the distance from home is getting smaller.", "A straight line means a steady speed. Down means the distance from home is getting smaller.", "Further from home would be higher up the graph."], why:() => `In part ${p.n} the distance from home goes from ${un(p.d0)} to ${un(p.d1)}, so ${w} is getting closer to home, at a steady speed.` })); }
  const p = P.find(p => !p.dir);
  return MC(TRIPO(q, { cat:"rg-part", stop:"axes", only:["axes", "still"], key:"part-s", q:`${HEADT(q, R)} What is ${w} doing in part ${p.n}?`, opts:["Stopped", cap(c.flat), `${cap(c.ing)} at a steady speed`, "Back at home"],
    whys:[null, "The graph isn’t a picture of the road. A flat line means the distance from home isn’t changing.", "At a steady speed the distance would change, so the line would slope.", `Home is 0 ${c.dn}, at the bottom of the graph. This is ${un(p.d0)} away.`], why:() => `Time goes by, from ${tm(p.t0)} to ${tm(p.t1)}, but the distance from home stays at ${un(p.d0)}. ${w} has stopped.` }));
}
function gRead(level){
  const { q, R } = trip(level, (R, P) => P.some(p => !p.dir)), { c, tm, un, P } = TW(R), w = q.who, A = WT.axOf(R), still = P.find(p => !p.dir), f = R.lines[0].f, k = pick(level === "sweet" ? ["far", "stop", "when"] : ["mid", "stop", "mid"]);
  if(k === "stop") return NUMQ(TRIPO(q, { cat:"rg-read", stop:"axes", only:["axes", "rd"], extra:[{ id:"rd", t:"The flat part", level:still.d0, tip:`From ${tm(still.t0)} to ${tm(still.t1)} the graph stays at ${un(still.d0)}.` }], key:"r-stop", q:`${HEADT(q, R)} How long does ${w} stop for in part ${still.n}?`, why:() => `Part ${still.n} is flat from ${tm(still.t0)} to ${tm(still.t1)}: ${vs(still.t1)} − ${vs(still.t0)} = ${tm(still.dt)}.` }), [F(still.dt, { unit:c.tn, slips:slipL(still.dt, [[still.t1, `That is when the stop ends. It started at ${tm(still.t0)}.`], [still.t0, "That is when the stop begins. How long does it last?"], [still.d0, "That is how far from home it is. Read the time, along the bottom."]]) })]);
  if(k === "when"){ const top = P.find(p => p.d1 === R.D); return NUMQ(TRIPO(q, { cat:"rg-read", stop:"axes", only:["axes", "rd"], extra:[{ id:"rd", t:"The furthest point", level:R.D, tip:`The graph first reaches ${un(R.D)} at ${tm(top.t1)}.` }], key:"r-when", q:`${HEADT(q, R)} How long does it take ${w} to get to ${q.to[0]}, the furthest point?`, why:() => `The graph first reaches its highest point, ${un(R.D)}, at ${tm(top.t1)}.` }), [F(top.t1, { unit:c.tn, slips:slipL(top.t1, [[R.D, "That is how far away it is. Read the time, along the bottom."], [top.dt, "That is only the last part of the way there. Count the time from the start."], [R.T, "That is the time for the whole trip."]]) })]); }
  const T = []; for(let i = 1; i * A.xg < R.T; i++){ const t = r6(i * A.xg), d = f(t); if(Math.abs(d / A.yg - Math.round(d / A.yg)) < 1e-6 && d > 0) T.push([t, r6(d), P.some(p => Math.abs(p.t0 - t) < 1e-9 || Math.abs(p.t1 - t) < 1e-9)]); }
  const mid = T.filter(x => !x[2]), [t, d] = pick(level === "sweet" || !mid.length ? T : mid);
  return NUMQ(TRIPO(q, { cat:"rg-read", stop:"axes", only:["axes", "rd"], extra:[{ id:"rd", t:"Read it off", level:d, tip:`Along to ${tm(t)}, up to the graph, then across to ${un(d)}.` }], key:"r-far", q:`${HEADT(q, R)} How far from home is ${w} after ${tm(t)}?`, why:() => `Go along to ${tm(t)}, up to the graph, then across: ${un(d)}.` }), [F(d, { unit:c.dn, slips:slipL(d, [[r6(d / A.yg), `Count what each square up is worth: ${un(A.yg)}.`], [t, "That is the time. Read the distance, up the side."]]) })]);
}
function gFast(level){
  const { q, R } = trip(level, (R, P) => P.filter(p => p.dir).length >= 2 && P.length >= (level === "sweet" ? 3 : 4)), { c, tm, un, P } = TW(R), mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], st = P.filter(p => !p.dir), hi = mv.find(p => Math.max(p.d0, p.d1) === R.D), long = mv.slice().sort((a, b) => b.dt - a.dt)[0];
  const all = P.length <= 5 ? P : mv.concat(st.slice(0, 1)), L = [top].concat(all.filter(p => p !== top)).slice(0, 5), order = L.slice().sort((a, b) => a.i - b.i);
  return MC(TRIPO(q, { cat:"rg-fast", stop:"axes", only:["axes", "speed"], key:"fast", q:`${HEADT(q, R)} In which part is ${q.who} going fastest?`, opts:order.map(p => `Part ${p.n}`), right:order.indexOf(top), keep:true, row:true,
    whys:order.map(p => p === top ? null : !p.dir ? `Part ${p.n} is flat: ${q.who} has stopped.` : p === long && p !== hi ? `Part ${p.n} takes the longest time. Fastest means steepest.` : p === hi ? `Part ${p.n} reaches the furthest from home. Fastest means steepest, not highest.` : `Part ${p.n} isn’t as steep.`),
    why:() => `Part ${top.n} is the steepest: ${un(Math.abs(top.dd))} in ${tm(top.dt)}. ${top.dir < 0 ? "Coming home counts too: steep is fast, up or down." : ""}` }));
}
function speedQ(level, q, R, p, extra){
  const { c, tm, un } = TW(R), dd = Math.abs(p.dd), per60 = c.per === 60, one = c.per === 1 && c.tn === "hours" ? "hour" : "minute";
  const rate1 = r6(dd / p.dt), why = () => per60 ? `Part ${p.n}: ${un(dd)} in ${tm(p.dt)}. ${isInt(60 / p.dt) ? `There are ${plur(60 / p.dt, "lot", "lots")} of ${tm(p.dt)} in an hour, so that is ${NW(`${vs(dd)} × ${vs(60 / p.dt)} = ${vs(p.v)} km/h`)}` : `Share it over the ${vs(p.dt)} minutes, then take 60 of them: ${NW(`${vs(dd)} ÷ ${vs(p.dt)} × 60 = ${vs(p.v)} km/h`)}`}.` : `Part ${p.n}: ${un(dd)} in ${tm(p.dt)}. ${NW(`${vs(dd)} ÷ ${vs(p.dt)} = ${vs(p.v)}`)}, so ${vs(p.v)} ${c.su}.`;
  const fld = F(p.v, { unit:c.su, slips:slipL(p.v, [[rate1, per60 ? "That is kilometres for each minute. How far would it be in 60 minutes?" : ""], [r6(p.dt / dd), "That is time ÷ distance. Speed is how far for every 1 " + one + ": distance ÷ time."], [r6(p.d1 / p.t1 * (per60 ? 60 : 1)), "Use only this part: how far it goes, and how long this part takes."], [r6(Math.max(p.d0, p.d1) / p.dt * (per60 ? 60 : 1)), "How far does this part go? Take away where it started."], [dd, `That is how far part ${p.n} goes. How far would it be in 1 ${per60 ? "hour" : one}?`], [-p.v, "Down means coming home. A speed is never negative."]].filter(z => z[1])) });
  return NUMQ(TRIPO(q, Object.assign({ cat:"rg-speed", why }, extra)), [fld]);
}
function gSpeed(level, home){
  const { q, R } = trip(level, (R, P, q) => { const mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], h = P.find(p => p.dir < 0); return home ? h && h !== top : (level === "sweet" || q.ctx === "bike" || level === "medium") && (top.t0 > 0 || level === "sweet"); }), P = R.lines[0].parts, top = P.filter(p => p.dir).sort((a, b) => b.v - a.v)[0], p = home ? P.find(p => p.dir < 0) : top;
  return speedQ(level, q, R, p, { stop:early(level) && !home ? "speed" : "axes", only:home ? ["axes", "home"] : ["axes", "speed"], key:home ? "sp-h" : "sp", q:`${HEADT(q, R)} How fast is ${q.who} going in part ${p.n}${home ? ", on the way home" : ""}?` });
}
function gTotal(level){
  const { q, R } = trip(level, (R, P) => { const e = R.lines[0].pts[R.lines[0].pts.length - 1][1]; return R.total !== e && R.total !== R.D; }), { c, un, P } = TW(R), e = R.lines[0].pts[R.lines[0].pts.length - 1][1], mv = P.filter(p => p.dir);
  return NUMQ(TRIPO(q, { cat:"rg-total", stop:"axes", only:["axes", "far"], key:"total", q:`How far does ${q.who} ${c.vb} altogether, there and back?`.replace(", there and back", e === 0 ? ", there and back" : ""), why:() => `Add every part that goes up or down: ${NW(mv.map(p => vs(Math.abs(p.dd))).join(" + ") + " = " + un(R.total))}.` }),
    [F(R.total, { unit:c.dn, slips:slipL(R.total, [[R.D, `That is the furthest ${q.who} gets from home. Count the way back as well.`], [e, `That is how far from home ${q.who} finishes. How far was travelled?`], [R.T, "That is the time for the trip."]]) })]);
}
function gAvg(level){
  const { q, R } = trip(level, (R, P, q) => { const v = R.total / R.T * R.c.per; return P.some(p => !p.dir) && isInt(v * 10) && v !== P[0].v; }), { c, tm, un, P } = TW(R), v = r6(R.total / R.T * c.per), mv = P.filter(p => p.dir), tmv = mv.reduce((a, p) => a + p.dt, 0), m2 = mv.reduce((a, p) => a + p.v, 0) / mv.length;
  return NUMQ(TRIPO(q, { cat:"rg-avg", set:{ avg:true }, stop:"axes", only:["axes", "far", "avg"], key:"avg", q:`${HEADT(q, R)} What is the average speed for the whole trip, stops included?`, why:() => `Total distance over total time: ${un(R.total)} in ${tm(R.T)}. ${c.per === 60 ? `Share it over the ${vs(R.T)} minutes, then take 60 of them: ${NW(`${vs(R.total)} ÷ ${vs(R.T)} × 60 = ${vs(v)} km/h`)}` : NW(`${vs(R.total)} ÷ ${vs(R.T)} = ${vs(v)} ${c.su}`)}.` }),
    [F(v, { unit:c.su, tol:.0501, slips:slipL(v, [[r6(R.total / tmv * c.per), "The stops are part of the trip, so their time counts too."], [m2, "Don’t average the speeds: the parts don’t all take the same time. Use total distance ÷ total time."], [r6(R.total / R.T), c.per === 60 ? "That is kilometres for each minute. How many in an hour?" : ""], [0, "Average speed uses the distance travelled, not how far from home it ends."]].filter(z => z[1])) })]);
}
function gTimes(level){
  let ts = null, h = null; const { q, R } = trip(level, (R, P, q) => { const st = toolSteps("wt", Object.assign({}, q, { tab:3 })).get("when"); if(!st) return false; h = st.level; ts = WT.whenAt(R.lines[0], h); return ts.length === 2; }), { un, tm } = TW(R);
  h = toolSteps("wt", q).get("when").level; ts = WT.whenAt(R.lines[0], h);
  return NUMQ(TRIPO(q, { cat:"rg-read", stop:"axes", only:["axes", "when"], key:"times", unord:true, q:`${HEADT(q, R)} At which two times is ${q.who} exactly ${un(h)} from home?`, why:() => `A level line at ${un(h)} meets the graph at ${tm(ts[0])} and at ${tm(ts[1])}: once on the way out, and once on the way back.` }), ts.map((t, i) => F(t, { unit:R.c.ta, al:`Time ${i + 1}` })), "@0@ and @1@");
}
/* ---------- two people ---------- */
function pairQ(way){ const q = Object.assign(tryQ(() => WT.makePair(), q => !way || q.way === way), { tab:3 }); return { q, R:WT.tripFacts(q) }; }
const PAIRO = (q, o) => Object.assign({ eng:"wt", mq:q, start:"first", view:"Two trips", stepT:{ first:["Two trips on one graph", "Each line is one person. Where does each one start?"], quick:["Compare the lines", "Look at how steep each line is, not how high it goes."] }, only:["first", "quick", "meet"] }, o);
const PAIRH = q => q.way === "same" ? `${q.who[0]} and ${q.who[1]} go from home to ${q.to[0]}. ${q.who[1]} leaves later.` : `${q.who[0]} goes from home to ${q.to[0]}. ${q.who[1]} comes the other way.`;
function gQuick(level){
  const { q, R } = pairQ(), [a, b] = q.who, L = R.lines, va = L[0].parts[0].v, pb = L[1].parts.find(p => p.dir), vb = pb.v, { c, un, tm } = TW(R), f = va > vb ? a : b, s = va > vb ? b : a;
  return MC(PAIRO(q, { cat:"rg-two", stop:"first", key:"quick", q:`${PAIRH(q)} Who travels faster?`, opts:[f, s, "They go at the same speed"], whys:[null, q.way === "same" ? `${s} ${s === a ? "leaves first" : "leaves later"}, but whose line is steeper?` : `${s}’s line ${s === b ? "starts higher" : "goes up"}, but whose line is steeper?`, "Their lines aren’t equally steep."], why:() => `${f}’s line is steeper: ${vs(Math.max(va, vb))} ${c.su}, against ${vs(Math.min(va, vb))} ${c.su}.${q.way === "meet" && f === b ? " It goes down because it is getting closer to home." : ""}` }));
}
function gMeet(level){
  const { q, R } = pairQ(), X = WT.meetOf(R), { c, un, tm } = TW(R), [a, b] = q.who, B = R.lines[1], pb = B.parts.find(p => p.dir);
  return NUMQ(PAIRO(q, { cat:"rg-two", stop:"quick", key:"meet", q:`${PAIRH(q)} When and where ${q.way === "same" ? `does ${b} catch up with ${a}` : "do they pass each other"}?`, why:() => `The lines cross at (${vs(X[0])}, ${vs(X[1])}): at the same time, ${tm(X[0])}, they are both ${un(X[1])} from home.` }),
    [F(X[0], { unit:c.ta, al:"The time", slips:slipL(X[0], [[X[1], "The time is along the bottom, and the distance is up the side."], [r6(X[0] - pb.t0), `That is counted from when ${b} left. Read the time on the axis.`]]) }), F(X[1], { unit:c.dn, al:"The distance from home", slips:slipL(X[1], [[X[0], "The time is along the bottom, and the distance is up the side."], [q.D, `That is where ${q.to[0]} is. Where do the lines cross?`]]) })], "after @0@|@1@ from home");
}
/* ---------- what a gradient means ---------- */
const rateOf = q => { const R = WT.rateFacts(q); return { R, s:R.s, m:q.m }; };
const RATEO = (q, o) => Object.assign({ eng:"wt", mq:q, start:"axes", view:VW.rate, only:["axes", "tri", "one", "any", "name", "steep"] }, o);
const rateG = ok => Object.assign(tryQ(() => WT.makeRate("one"), q => { const r = rateOf(q); return !ok || ok(r.s, q, r.R); }), { tab:5 });
const HEADR = s => `The graph is about ${s.t.replace(/^A |^An /, m => m.toLowerCase()).replace(/^(Heating|Blocks|Pieces|Buying|Energy)/, m => m.toLowerCase())}: ${s.y.n} against ${s.x.n}.`;
const amt = (s, v) => WT.rateY(s, v, true);
function gRate(level, dn){
  const q = rateG((s, q) => (q.m < 0) === !!dn && !s.pic && (level !== "sweet" || q.m < 50)), { R, s, m } = rateOf(q), M0 = Math.abs(m), n = R.n, u = s.y.$ ? "" : s.y.u === "%" ? "%" : s.y.ul || s.y.u, X2 = R.X, c = R.c, y1 = Math.abs(m * n);
  if(level === "medium" || level === "spicy") return NUMQ(RATEO(q, { cat:"rg-rate", stop:"axes", only:["axes", "tri", "one"], key:"grad" + s.id, q:`${HEADR(s)} What is the gradient of the line?`, why:() => `Go across ${plur(n, s.x.one, s.x.u)}: the line goes ${m < 0 ? "down" : "up"} ${amt(s, y1)}. ${NW(`${m < 0 ? MINUS : ""}${vs(y1)} ÷ ${vs(n)} = ${vs(m)}`)}. That is ${amt(s, M0)}${m < 0 ? " less" : ""} for every ${s.x.one}.` }),
    [F(m, { slips:slipL(m, [[-m, m < 0 ? "The line goes down as you go across, so the gradient is negative." : "The line goes up as you go across, so the gradient is positive."], [r6(1 / m), "That is run ÷ rise. The gradient is rise ÷ run."], [r6((c + m * n) / n), "Use how much it changes, not where it ends up."], [c, "That is where the line starts. The gradient is how much it changes for every 1 across."]]) })], `${M_} = @0@`);
  return NUMQ(RATEO(q, { cat:"rg-rate", stop:"tri", only:["axes", "tri", "one"], key:"rate" + s.id, q:`${HEADR(s)} How much does the ${s.y.n.replace(/ counted$| played$| used$/, "")} go ${m < 0 ? "down" : "up"} for every ${s.x.one}?`, why:() => `Across ${plur(n, s.x.one, s.x.u)}, ${m < 0 ? "down" : "up"} ${amt(s, y1)}. Share it equally: ${NW(`${vs(y1)} ÷ ${vs(n)} = ${vs(M0)}`)}, so ${amt(s, M0)} for every ${s.x.one}.` }),
    [F(M0, { unit:s.y.$ ? "" : u, slips:slipL(M0, [[y1, `That is for ${plur(n, s.x.one, s.x.u)}. How much is it for 1?`], [r6(n / y1), `That is ${s.x.u} ÷ ${s.y.$ ? "dollars" : u}. Turn it round.`], [c, "That is where it starts, not how much it changes."], [Math.abs(c + m * R.X), `That is how much there is at the end of the graph.`]]) })], s.y.$ ? "$ @0@" : "@0@");
}
function gMean(level){
  const q = rateG(s => !s.pic), { R, s, m } = rateOf(q), c = R.c;
  return MC(RATEO(q, { cat:"rg-mean", stop:"one", only:["axes", "tri", "one", "name"], key:"mean" + s.id, q:`${HEADR(s)} The gradient is ${vs(m)}. What does the ${vs(Math.abs(m))} tell us?`, opts:[cap(s.is), cap(s.no[0]), cap(s.no[1])].concat(c ? [`The ${s.y.n} at the start`] : []), whys:[null, "The gradient isn’t a total: it is how much for every 1 across.", "That is read along an axis. The gradient compares the two axes.", `That is where the line meets the side: ${amt(s, c)}.`], why:() => `${vs(m)} is ${WT.perOne(s, m)}: ${s.is}.` }));
}
function gSteeper(level){
  const q = rateG(s => !s.pic), { R, s, m } = rateOf(q), k = level === "medium" ? pick(["steep", "flat"]) : "steep";
  if(k === "flat") return MC(RATEO(q, { cat:"rg-mean", stop:"one", only:["axes", "tri", "one"], key:"flat" + s.id, q:`${HEADR(s)} What would a flat line mean?`, opts:[cap(s.flat), cap(s.up), cap(s.down), cap(s.wx)], whys:[null, "That would change how steep the line is, but not make it flat.", `On a flat line the ${/^(heart)?beats/.test(s.y.n) ? "number of " : ""}${s.y.n} doesn’t change at all.`, "That is another point further along, not a flat line."], why:() => `A flat line has a gradient of 0: as you go across, the ${/^(heart)?beats/.test(s.y.n) ? "number of " : ""}${s.y.n} doesn’t change. Here that means ${s.flat}.` }));
  return MC(RATEO(q, { cat:"rg-mean", stop:"one", key:"steep" + s.id, q:`${HEADR(s)} What would ${m < 0 ? "a line that falls more steeply" : "a steeper line"} mean?`, opts:[cap(s.up), cap(s.wx), cap(s.flat), cap(s.down)], whys:[null, m < 0 && /starts/.test(s.wx) ? "That moves the line, but it is just as steep." : "That goes further along the same line. The line is just as steep.", "That would be a flat line.", `That line would go ${m < 0 ? "up" : "down"}.`], why:() => `Steeper means more for every 1 across: ${s.up}.` }));
}
function gSame(level){
  const q = rateG((s, q) => q.m > 0 && !s.pic && !s.c), { R, s, m } = rateOf(q);
  return MC(RATEO(q, { cat:"rg-same", stop:"tri", only:["axes", "tri", "one", "any"], key:"same" + s.id, q:`${HEADR(s)} What stays the same all the way along this line?`, opts:[`Every ${s.x.one} adds the same amount`, `The ${s.y.n}`, `The ${s.x.n}`, `Nothing: everything changes`], whys:[null, `The ${s.y.n} grows as you go along.`, `The ${s.x.n} grows as you go along.`, "Two things change, but look at how much is added each time."], why:() => `The line is straight because every ${s.x.one} adds the same amount: ${amt(s, m)}. That amount is the gradient.` }));
}
function gDouble(level){
  if(early(level)){ const q = rateG((s, q) => !s.c && q.m > 0 && !s.pic && s.X >= 5), { s, m } = rateOf(q), a = 2, y = m * a;
    return NUMQ(RATEO(q, { cat:"rg-dbl", stop:"axes", only:["axes", "tri", "one"], key:"dbl" + s.id, q:`${HEADR(s)} ${plur(a, s.x.one, s.x.u)} goes with ${amt(s, y)}. What goes with ${plur(2 * a, s.x.one, s.x.u)}?`, why:() => `Twice as many ${s.x.u}, twice as much: ${amt(s, 2 * y)}. That works because the line goes through (0, 0).` }), [F(2 * y, { unit:s.y.$ ? "" : s.y.ul || s.y.u, slips:slipL(2 * y, [[y + 2, `Two more ${s.x.u} add a lot more than 2.`], [y + a, `Two more ${s.x.u} add ${amt(s, y)}, not ${a}.`]]) })], s.y.$ ? "$ @0@" : "@0@"); }
  const q = rateG((s, q) => s.id === "heat" || s.id === "tank"), { R, s, m } = rateOf(q), a = pick([2, 3, 4]), y = R.c + m * a, z = R.c + 2 * m * a;
  if(s.id === "heat" && z > 100) return gDouble(level);
  return NUMQ(RATEO(q, { cat:"rg-dbl", stop:"axes", only:["axes", "tri", "one"], key:"dbl" + s.id, q:`${s.id === "heat" ? `Water starts at 20 °C and warms up steadily.` : `A tank holds 2000 L at the start of a dry spell. The same amount is used every day.`} After ${plur(a, s.x.one, s.x.u)} ${s.id === "heat" ? "it is" : "there are"} ${amt(s, y)}${s.id === "heat" ? "" : " left"}. What about after ${plur(2 * a, s.x.one, s.x.u)}?`,
    why:() => `The start is there only once. ${plur(a, s.x.one, s.x.u)} changed it by ${amt(s, Math.abs(m * a))}, so ${plur(2 * a, s.x.one, s.x.u)} changes it by ${amt(s, Math.abs(2 * m * a))}: ${NW(`${vs(R.c)} ${m < 0 ? MINUS : "+"} ${vs(Math.abs(2 * m * a))} = ${vs(z)}`)}.` }), [F(z, { unit:s.y.ul || s.y.u, slips:slipL(z, [[2 * y, "Doubling the answer doubles the start as well. The start is there only once."], [y / 2, "Halving doesn’t work: the start is there only once."], [2 * Math.abs(m) * a, "That is how much it has changed. Where did it start?"]]) })]);
}
function gTwo(level){
  const q = Object.assign(tryQ(() => WT.makeRate("two"), () => true), { tab:5 }), R = WT.rateFacts(q), s = R.s, st = toolSteps("wt", q);
  /* which panel holds the bigger rate is read from the tool's own answer */
  const ask = st.st.map(x => x.ask).find(x => x && x.opts.some(o => /Graph A|^A$/.test(plainT(o[1])))); if(!ask) return null;
  const okL = plainT(ask.opts.find(o => o[0] === ask.ok)[1]).replace("Graph ", ""), no = okL === "A" ? "B" : "A", mB = Math.max(Math.abs(q.m), Math.abs(q.m2)), mS = Math.min(Math.abs(q.m), Math.abs(q.m2));
  return MC({ cat:"rg-scale", eng:"wt", mq:q, start:"look", stop:early(level) ? "scale" : "look", only:["look", "scale", "each", "same"], view:"Two graphs, two scales", key:"two" + s.id, q:`Both graphs show ${s.y.n} against ${s.x.n}. On which one does the ${s.y.n.replace(/ counted$| played$| used$/, "")} go up more for every ${s.x.one}?`,
    opts:[`Graph ${okL}`, `Graph ${no}`, "They are the same"], whys:[null, `Graph ${no} looks steeper, but look at the numbers up the side: the two graphs have different scales.`, "Work out how much goes with 1 " + s.x.one + " on each graph."], why:() => `Read the scales. Graph ${okL}: ${amt(s, mB)} for every ${s.x.one}. Graph ${no}: only ${amt(s, mS)}. It looks steeper because its scale is stretched.` });
}
function gStop(level){
  const q = rateG((s, q) => (s.id === "phone" && isInt(100 / q.m * -2)) || (s.id === "heat" && isInt(80 / q.m)) || s.id === "tank" && isInt(2000 / q.m * -2)), { R, s, m } = rateOf(q), end = s.id === "heat" ? 100 : 0, x = r6((end - R.c) / m);
  const T = { phone:["When does the line stop telling the truth about the battery?", "the battery can’t go below 0%"], heat:["Water in an open pan can’t get hotter than about 100 °C. When does the line stop telling the truth?", "the water boils, and stays at about 100 °C"], tank:["When does the line stop telling the truth about the tank?", "the tank can’t hold less than nothing"] }[s.id];
  return NUMQ(RATEO(q, { cat:"rg-stop", stop:"axes", only:["axes", "tri", "one"], key:"stop" + s.id, q:`${s.id === "heat" ? `Water starts at 20 °C and gets ${m} °C hotter every minute.` : s.id === "phone" ? `A phone starts at 100% and loses ${-m}% every hour.` : `A tank holds 2000 L and loses ${-m} L every day.`} ${T[0]}`, why:() => `${NW(s.id === "heat" ? `(100 − 20) ÷ ${m} = ${vs(x)}` : `${vs(R.c)} ÷ ${vs(-m)} = ${vs(x)}`)}. After ${plur(x, s.x.one, s.x.u)}, ${T[1]}, so the straight line no longer fits the story.` }),
    [F(x, { unit:s.x.u, slips:slipL(x, (s.id === "heat" ? [[r6(100 / m), "It doesn’t start at 0 °C. How many degrees does it still have to go?"], [r6(120 / m), "It starts at 20 °C already. How many degrees does it still have to go?"]] : [[r6(-m / R.c), "Turn the division round: how many lots of the loss make the whole start?"], [r6(-m), "That is how much it loses each time. How long until there is none left?"]]).concat([[R.X, "That is where the graph was cut off. The line would still make sense for longer."]])) })], "after @0@");
}
/* ---------- the glasses ---------- */
function glassPic(q, g){ if(q.k == null || q.h1 == null || q.g !== g) q = { g, k:3, h1:6 }; const r = WT.GLASS[g].r, W = 134, H = 104, X = v => W / 2 + v * 11.5, Y = h => H - 8 - h * 7.4, L = [], P = []; for(let i = 0; i <= 48; i++){ const h = i / 4, a = r(Math.min(h, 11.999), q), p = i && r(Math.max(0, h - .25), q); if(i && Math.abs(a - p) > .3) P.push([p, h]); P.push([Math.max(.12, a), h]); }
  const pt = (s, a) => a.map(([v, h]) => X(s * v).toFixed(1) + "," + Y(h).toFixed(1)).join(" "); return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${pt(-1, P.slice().reverse())} ${pt(1, P)}" fill="#e0f2fe" stroke="#334155" stroke-width="2.6" stroke-linejoin="round"/></svg>`; }
const FILLO = (q, o) => Object.assign({ eng:"wt", mq:q, view:VW.fill, tips:{} }, o);
function gFill(level, k){
  const q = Object.assign(WT.makeFill(k), { tab:4 }), R = WT.derive(q), O = R.opts, ok = O.find(o => o.id === "right"), L = [ok].concat(O.filter(o => o !== ok));
  return MC(FILLO(q, { cat:"rg-fill", start:"pred", stop:"pred", only:["pred", "fill", "slice", "same", "why"], stepT:{ pred:["The glass", "The tap runs steadily: the same amount of water every second."] }, key:"fill" + q.g, gph:true, q:`Water runs steadily into ${WT.GLASS[q.g].n}. Which graph shows the height of the water as time goes by?`, opts:L.map(gph), whys:L.map(o => o.why || null), why:() => WT.fillWords(q.g) }));
}
function gGlass(level){
  const q = Object.assign(WT.makeFill("which"), { tab:4 }), gs = [q.g].concat(q.opts.filter(g => g !== q.g)), say = { cyl:"That glass is the same width all the way up: its graph is one straight line.", two:"That one is wide, then narrow: gentle, then steep, with a corner between.", owt:"That one is narrow, then wide: steep, then gentle, with a corner between.", cone:"That one gets wider: the graph climbs quickly, then flattens out.", flask:"That one gets narrower: the graph gets steeper.", ball:"That one is narrow, wide, then narrow: steep, gentle, steep.", waist:"That one is wide, narrow, then wide: gentle, steep, gentle.", tulip:"That one has a long, narrow neck: it would end with a steep straight part." };
  return MC(FILLO(q, { cat:"rg-fill", start:"which", stop:"which", only:["which", "fill", "why"], stepT:{ which:["The graph", "Where is it steep? There the water rises quickly."] }, key:"glass" + q.g, gph:true, q:`Water runs steadily into one of these glasses. Which glass gives this graph?`, opts:gs.map(g => ({ svg:glassPic(q, g), name:WT.GLASS[g].s })), whys:gs.map((g, i) => i ? say[g] : null), why:() => WT.fillWords(q.g) }));
}
/* ---------- impossible graphs, mistakes, and tax ---------- */
function gCan(level){
  const q = Object.assign(WT.makeCan(), { tab:2 }), R = WT.derive(q), L = R.L;
  return MC({ cat:"rg-can", eng:"wt", mq:q, start:"can", stop:"can", only:["can", "why", "rule"], view:VW.can, after:true, key:"can", gph:true, keep:true, right:R.bad, q:"Time runs across, and distance from home runs up. Which of these graphs could nobody walk?", opts:L.map(x => gph({ win:[10.4, 10.6], lines:[{ pts:x.pts }] })), whys:L.map((x, i) => i === R.bad ? null : `Someone could: a person who ${x.s}.`),
    why:() => `At ${vs(R.at)} seconds the walker would have to be in more than one place at once. A line straight up from the time axis can only meet the graph once.` });
}
function gMis(level){
  const who = pick(PEOPLE), k = pick(level === "mild" ? ["down", "flat", "high"] : ["down", "high", "start", "flat"]);
  if(k === "start"){ const { q, R } = pairQ("meet"), [a, b] = q.who, va = R.lines[0].parts[0].v, vb = R.lines[1].parts[0].v; if(vb >= va) return gMis(level); const { c } = TW(R);
    return MC(PAIRO(q, { cat:"rg-mis", stop:"first", key:"m-start", q:`${PAIRH(q)} ${CLAIM(who, `“${b} is faster, because that line starts higher up.”`)} What is wrong with that?`, opts:["How steep a line is shows the speed, not how high it starts", `${b}’s line goes down, so ${b} is slowing down`, `Nothing: ${b} is faster`], whys:[null, "A straight line going down is a steady speed towards home.", `${b}’s line starts higher because ${b} starts further from home. Which line is steeper?`], why:() => `${b} starts at ${q.to[0]}, so the line starts high. ${a}’s line is steeper: ${vs(va)} ${c.su}, against ${vs(vb)} ${c.su}.` })); }
  const { q, R } = trip(level, (R, P) => { const mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], hi = mv.filter(p => Math.max(p.d0, p.d1) === R.D && p.dir > 0)[0]; return k === "down" ? P.some(p => p.dir < 0) : k === "flat" ? P.some(p => !p.dir) : hi && hi !== top && mv.length > 2; }), { c, un, tm, P } = TW(R), w = q.who;
  if(k === "down"){ const p = P.find(p => p.dir < 0); return MC(TRIPO(q, { cat:"rg-mis", stop:"axes", only:["axes", "rd"], extra:[{ id:"rd", t:`Part ${p.n}`, level:p.d1 || null, tip:`From ${un(p.d0)} to ${un(p.d1)}: closer to home, at a steady speed.` }], key:"m-down", q:`${HEADT(q, R)} ${CLAIM(who, `“In part ${p.n} the line goes down, so ${w} is slowing down.”`)} What is wrong with that?`, opts:["Down means getting closer to home. The straight line is a steady speed", `Down means going downhill, so ${w} is speeding up`, `Down means ${w} has stopped`, "Nothing: that is right"], whys:[null, "The graph isn’t a picture of the road.", "Stopped is a flat line.", "Slowing down would be a curve that flattens out."], why:() => `In part ${p.n} ${w} goes ${un(Math.abs(p.dd))} in ${tm(p.dt)}, at the same speed all the way, towards home.` })); }
  if(k === "flat"){ const p = P.find(p => !p.dir); return MC(TRIPO(q, { cat:"rg-mis", stop:"axes", only:["axes", "still"], key:"m-flat", q:`${HEADT(q, R)} ${CLAIM(who, `“In part ${p.n} the road is flat.”`)} What is wrong with that?`, opts:[`The graph shows the distance from home, not the road. ${w} has stopped`, `${w} is going at a steady speed there`, `${w} is back at home there`, "Nothing: that is right"], whys:[null, "At a steady speed the distance from home would change.", `Home is at 0 ${c.dn}, at the bottom.`, "The graph isn’t a picture of the road."], why:() => `The distance from home stays at ${un(p.d0)} for ${tm(p.dt)}. That is what a stop looks like.` })); }
  const mv = P.filter(p => p.dir), top = mv.slice().sort((a, b) => b.v - a.v)[0], hi = mv.filter(p => Math.max(p.d0, p.d1) === R.D && p.dir > 0)[0];
  return MC(TRIPO(q, { cat:"rg-mis", stop:"axes", only:["axes", "speed"], key:"m-high", q:`${HEADT(q, R)} ${CLAIM(who, `“${w} is fastest in part ${hi.n}, because it goes the highest.”`)} What is wrong with that?`, opts:["Highest means furthest from home. Fastest means steepest", `Part ${hi.n} is a stop, so the speed is 0`, "Highest means the trip is going uphill", "Nothing: that is right"], whys:[null, `Part ${hi.n} isn’t flat, so it isn’t a stop.`, "The graph isn’t a picture of the road.", "Compare how steep the parts are."], why:() => `The steepest part is ${top.n}: ${un(Math.abs(top.dd))} in ${tm(top.dt)}. Part ${hi.n} only gets the furthest from home.` }));
}
function gTax(level){
  const q = { tab:5, kind:"tax" }, O = { cat:"rg-tax", eng:"wt", mq:q, start:"axes", stop:"axes", only:["axes", "half", "bits"], view:"Tax and income, 2026–27" };
  if(Math.random() < .5){ const [a, b, r] = pick([[50000, 60000, 30], [60000, 100000, 30], [20000, 40000, 15], [80000, 90000, 30]]), d = WT.taxOn(b) - WT.taxOn(a);
    return NUMQ(Object.assign(O, { key:"taxr", q:`The tax on ${money(a)} is ${money(WT.taxOn(a))}, and the tax on ${money(b)} is ${money(WT.taxOn(b))}. In this part of the graph, how many cents of every extra dollar go in tax?`, why:() => `${money(b - a)} more income means ${money(d)} more tax. ${NW(`${money(d)} ÷ ${money(b - a)} = ${vs(r / 100)}`)}: that is the gradient here, ${r} cents for every extra dollar.` }), [F(r, { unit:"cents", nudges:[{ x:r / 100, msg:"That is in dollars. How many cents is it?" }], slips:slipL(r, [[r6(WT.taxOn(b) / b * 100), "That is the tax on the whole income. Use only the extra dollars: how much more tax for how much more income?"], [r6((b - a) / d), "Turn the division round: tax for every dollar of income."]]) })]); }
  const x = pick([50000, 60000, 80000]), who = pick(PEOPLE);
  return MC(Object.assign(O, { key:"taxm", q:`Above $45,000 the gradient of the tax graph is 0.30. ${CLAIM(who, `“I earn ${money(x)}, so I pay 30% of all of it in tax.”`)} What is wrong with that?`, opts:["The 0.30 is only for the dollars above $45,000", "The gradient should be used for the first $45,000 instead", `Nothing: 30% of ${money(x)} is right`, "A gradient can’t be a percentage"], whys:[null, "Below $45,000 the graph is less steep: those dollars are taxed at 15c, and the first $18,200 at nothing.", `Look up from ${money(x)}: the graph says ${money(WT.taxOn(x))}, not ${money(.3 * x)}.`, "0.30 means 30 cents for every dollar, so it can."], why:() => `A gradient says what happens to each extra dollar on that part of the graph. The tax on ${money(x)} is ${money(WT.taxOn(x))}, not ${money(.3 * x)}.` }));
}
/* =====================================================================
   INTERVALS ON THE PLANE — from One Triangle, Three Questions. One
   right-angled triangle answers how steep, where is halfway and how far.
   ===================================================================== */
const VI = { one:"An interval on the plane", two:"Two ramps", mid:"Halfway", back:"One end and the middle", dist:"How far?", city:"A map of the streets", ramp:"An access ramp", roof:"A roof from the end", map:"A hill on a map", sort:"Five intervals", which:"Which is closer?", form:"With formulas" };
const quadOf = level => level === "sweet" ? "first" : "all";
const intQ = (level, kind, tab, o, ok, quad) => withSet("ot", { quad:quad || quadOf(level) }, () => { const q = tryQ(() => Object.assign({ kind, tab }, OT.makeInt(o)), q => !ok || ok(OT.intFacts(q.A, q.B), q)); return q; });
const IO = (q, o) => Object.assign({ eng:"ot", mq:q, start:"plot", view:VI.one, only:["plot"], stepT:{} }, o);
const AB = (q, no) => no ? `${NW(PN("A", q.A))} and ${NW(PN("B", q.B))}` : "AB";
const rNum = r => r.v;                                                /* a gradient as a number to type */
const gradF = (R, o) => F(R.m.v, Object.assign({ frac:true, slips:slipL(R.m.v, [
  [-R.m.v, R.rise < 0 ? "Read it from left to right: it goes down, so the rise is negative." : "Read it from left to right: it goes up, so the gradient is positive."],
  [r6(R.run / R.rise), "That is run ÷ rise. The gradient is rise ÷ run: how far up for every 1 across."], [r6(-R.run / R.rise), "That is run ÷ rise. The gradient is rise ÷ run: how far up for every 1 across."],
  [R.rise, "That is the whole rise. Share it over the run: how much for every 1 across?"], [R.run, "That is the run. The gradient is rise ÷ run."], [r6(R.rise - R.run), "Steepness compares by dividing: rise ÷ run."] ]) }, o || {}));
const wayW = R => R.rise < 0 ? "down" : "up";
const gradW = R => `${NW(`run = ${vs(R.run)}`)}, ${NW(`rise = ${vs(R.rise)}`)}, so ${NW(`${M_} = ${FR(vs(R.rise), vs(R.run))}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}`)}.`;
/* ---------- how steep? ---------- */
function iGrad(level){
  const q = intQ(level, "one", 1, { grad:true, sign:level === "sweet" ? "up" : "mix" }, R => level === "sweet" ? R.m.d <= 2 && R.run <= 6 : level === "mild" ? R.m.d <= 4 : R.m.d > 1 || R.rise < 0), R = OT.intFacts(q.A, q.B);
  return NUMQ(IO(q, { cat:"ip-grad", stop:"tri", only:["plot", "tri", "one", "name"], stepT:{ tri:[`Across, then ${wayW(R)}`, `Go across until you are ${R.rise < 0 ? "above" : "under"} the other point, then straight ${wayW(R)}. Rise ÷ run?`] }, key:"grad" + (R.rise < 0 ? "d" : "u"), q:`What is the gradient of the interval AB?`, why:() => gradW(R) }), [gradF(R)], `${M_} = @0@`);
}
function iSign(level){
  const t = pick(["neg", "zero", "und", "neg", "zero"]), nm = { pos:"Positive", neg:"Negative", zero:"Zero", und:"Undefined" };
  const q = t === "zero" || t === "und" ? withSet("ot", { quad:quadOf(level) }, () => tryQ(() => Object.assign({ kind:"one", tab:1 }, OT.makeLevel({})), q => (q.A[1] === q.B[1]) === (t === "zero"))) : intQ(level, "one", 1, { grad:true, sign:"down" }), R = OT.intFacts(q.A, q.B);
  const say = { pos:"A positive gradient goes up from left to right.", neg:"A negative gradient goes down from left to right.", zero:"A gradient of 0 is level: no rise at all.", und:"A gradient is undefined when the interval stands straight up: there is no run to divide by." };
  const L = ["pos", "neg", "zero", "und"];
  return MC(IO(q, { cat:"ip-sign", stop:"plot", only:["plot", "tri", "name"], key:"sign" + t, q:"Is the gradient of AB positive, negative, zero or undefined?", opts:L.map(x => nm[x]), right:L.indexOf(t), keep:true, two:true, whys:L.map(x => x === t ? null : say[x]),
    why:() => t === "neg" ? `From left to right, AB goes down, so the rise is negative: ${NW(`${M_} = ${FR(vs(R.rise), vs(R.run))}`)}.` : t === "zero" ? `AB is level. The rise is 0, and 0 ÷ ${vs(R.run)} = 0.` : `AB stands straight up. The run is 0, and we can’t divide by 0.` }));
}
function iSort(level){
  const q = withSet("ot", { quad:"all" }, () => Object.assign(OT.makeSort(), { tab:1 })), W = { pos:"up from left to right: positive", neg:"down from left to right: negative", zero:"level: zero", und:"upright: undefined" };
  return SORTQ({ cat:"ip-sign", eng:"ot", mq:q, start:"s0", stop:"s0", only:["s0", "s1", "s2", "s3", "s4"], view:VI.sort, stepT:{ s0:["Five intervals", "Read each one from left to right, the way we read a line of writing."] }, key:"sort", keep:true, q:"Sort the gradients of the five intervals.", nudge:"Read from left to right: up, down, level or upright?", why:() => q.list.map((x, i) => `${"PQRST"[i]} is ${W[x.t]}.`).join(" ") },
    q.list.map((x, i) => [`Interval ${"PQRST"[i]}`, x.t]), [["pos", "Positive"], ["neg", "Negative"], ["zero", "Zero"], ["und", "Undefined"]]);
}
function iRamp2(level){
  const types = level === "sweet" ? ["tall", "same", "plain", "tall"] : ["diff", "same", "diff", "tall"], ty = pick(types), p = pick(OT.TWO[ty]), sw = Math.random() < .5, q = { kind:"two", tab:1, type:ty, a:sw ? p[1] : p[0], b:sw ? p[0] : p[1] }, R = OT.derive(q), [ar, au] = q.a, [br, bu] = q.b, tall = au > bu ? "a" : bu > au ? "b" : "";
  const nm = { a:"Ramp A", b:"Ramp B", s:"They are just as steep" }, L = ["a", "b", "s"];
  const w = v => v === R.ok ? null : v === "s" ? (ar - au === br - bu ? `Each ramp goes up ${vs(ar - au)} m less than it goes across, but steepness compares by dividing, not by taking away.` : "Work out how far each one goes up for every 1 m across.") : v === tall ? `${nm[v]} is taller, but it also goes further across.` : R.ok === "s" ? "Work out how far each one goes up for every 1 m across." : `${nm[v]} ${(v === "a" ? ar : br) > (v === "a" ? br : ar) ? "is longer, but longer isn’t steeper" : "goes up less for every 1 m across"}.`;
  return MC({ cat:"ip-steep", eng:"ot", mq:q, start:"pred", stop:"pred", only:["pred", "cut", "over"], view:VI.two, stepT:{ pred:["Two ramps", "Every square is 1 metre. Look at how far each one goes across, and how far up."] }, key:"two" + ty, q:"Which ramp is steeper?", opts:L.map(x => nm[x]), right:L.indexOf(R.ok), keep:true, whys:L.map(w),
    why:() => `For every 1 m across, A goes up ${NW(`${vs(au)} ÷ ${vs(ar)} ${R.a.d < 9 && isInt(R.a.v * 100) ? "=" : "≈"} ${decS(R.a.v)} m`)} and B goes up ${NW(`${vs(bu)} ÷ ${vs(br)} ${isInt(R.b.v * 100) ? "=" : "≈"} ${decS(R.b.v)} m`)}.` });
}
function iSame(level){
  if(level === "sweet"){
    const q = intQ(level, "one", 1, { grad:true, sign:"up" }, R => R.m.d <= 2 && R.run >= 4 && R.run <= 8), R = OT.intFacts(q.A, q.B);
    return MC(IO(q, { cat:"ip-same", start:"any", stop:"any", only:["plot", "tri", "any"], stepT:{ any:["Two triangles", "Both triangles sit on the same line. Compare their numbers."] }, key:"same", q:"Two different triangles are drawn on the same line. What is the same for both?", opts:["Rise ÷ run", "The rise", "The run", "The length of the sloping side"], whys:[null, "The rises are different. Compare each rise with its own run.", "The runs are different. Compare each run with its own rise.", "One triangle is bigger, so its sloping side is longer."],
      why:() => `Both triangles have the same shape, so rise ÷ run is ${ratT(R.m)} for each of them. That is why a line has only one gradient.` }));
  }
  const q = intQ(level, "one", 1, { grad:true, sign:"mix" }, R => R.m.d >= 2 && R.m.d <= 4 && R.run <= 8), R = OT.intFacts(q.A, q.B), k = pick([3, 4, 5].filter(k => k * R.m.d !== R.run)), r2 = k * R.m.d, u2 = r6(k * Math.abs(R.m.n)), way = wayW(R);
  return NUMQ(IO(q, { cat:"ip-same", stop:"tri", only:["plot", "tri", "one", "any"], key:"same2", q:`Another triangle on the line AB goes ${vs(r2)} across. How far ${way} does it go?`, why:() => `Every triangle on this line has the same shape: ${vs(Math.abs(R.m.n))} ${way} for every ${vs(R.m.d)} across. ${vs(r2)} across is ${k} lots of ${vs(R.m.d)}, so it goes ${NW(`${k} × ${vs(Math.abs(R.m.n))} = ${vs(u2)}`)} ${way}.` }),
    [F(u2, { unit:way, nudges:[{ x:-u2, msg:`The question asks how far ${way}, so just give the distance.` }], slips:slipL(u2, [[r6(R.h + r2 - R.run), `${vs(r2)} is ${vs(Math.abs(r2 - R.run))} ${r2 > R.run ? "more" : "less"} than ${vs(R.run)}, but the shape stays the same by multiplying, not by adding.`], [r6(r2 * R.m.d / Math.abs(R.m.n)), "Turn it round: rise ÷ run is the gradient."], [r2, `That is how far across. The gradient is ${ratT(absR(R.m))}, not 1.`]]) })]);
}
function iPlotGrad(level){
  const M0 = level === "mild" ? [[2, 1], [1, 2], [-1, 1], [-2, 1], [3, 1], [-1, 2]] : [[2, 3], [3, 4], [-2, 3], [-3, 2], [3, 2], [-1, 3]], [n, d] = pick(M0), m = rat(n, d), A = [rnd(-3, 1), n > 0 ? rnd(-4, 0) : rnd(0, 4)], win = [-6, 6, -6, 6];
  const chk = ps => { const p = ps[0], dx = p[0] - A[0], dy = p[1] - A[1]; if(!dx && !dy) return { nudge:"That is A itself. Click a different point for B." }; if(!dx) return "That stands straight up: there is no run, so its gradient is undefined."; const g = dy / dx; if(Math.abs(g - m.v) < 1e-9) return true; if(Math.abs(g + m.v) < 1e-9) return `That interval goes ${m.v > 0 ? "down" : "up"} from left to right.`; if(Math.abs(g * m.v - 1) < 1e-9 || Math.abs(g * m.v + 1) < 1e-9) return "That is run ÷ rise. The gradient is rise ÷ run."; return `Its gradient is ${ratT(rat(dy, dx))}.`; };
  return PLOTQ({ cat:"ip-plot", key:"pg", q:`A is ${NW(PT(A))}. Click a point B so that the interval AB has a gradient of ${ratH(m)}. There is more than one right answer.`, why:() => `From A, go ${vs(d)} across and ${vs(Math.abs(n))} ${n < 0 ? "down" : "up"}, or any number of steps like that, either way.` },
    { win, sq:25, pts:[[A[0], A[1], "A", PLN.blue]] }, 1, chk, [[A[0] + d, A[1] + n]], { join:"path", from:A, names:["where B goes"], ansDraw:(g, line) => line([A, [A[0] + d, A[1] + n]], PLN.green, "7 6") });
}
/* ---------- halfway ---------- */
function midF(R, i, o){
  const a = R.A[i], b = R.B[i], m = R.M[i], half = r6(Math.abs(a - b) / 2);
  return F(m, Object.assign({ al:i ? "The y-coordinate" : "The x-coordinate", neg:true, frac:false, slips:slipL(m, [[half, `That is half the ${i ? "rise" : "run"}: how far to go from one end. Where do you end up?`], [r6(a + b), "That is the two numbers added. Now halve it."], [r6(Math.abs(a - b)), `That is the whole ${i ? "rise" : "run"}. Go half of it from one end.`], [R.M[1 - i], "The first number says how far along, and the second how far up."], [r6((Math.abs(a) + Math.abs(b)) / 2), "Watch the negative number: halfway between a negative and a positive number is closer to 0."]]) }, o || {}));
}
const meanT = (a, b) => `${NW(`(${vs(a)} + ${neg(b)}) ÷ 2 = ${vs(r6((a + b) / 2))}`)}`;
function iMid(level){
  const odd = level === "medium", q = intQ(level, "any", 2, odd ? { odd:true } : { even:true, sign:level === "sweet" ? "up" : "mix" }, R => R.run !== R.h && (level !== "sweet" || R.M[0] !== R.M[1])), R = OT.intFacts(q.A, q.B);
  return NUMQ(IO(q, { cat:"ip-mid", view:VI.mid, stop:"tri", only:["plot", "tri", "half", "shx", "shy"], stepT:{ tri:["One triangle", `The same triangle as for the gradient. How far is half the way across, and half the way ${wayW(R)}?`] }, key:"mid", q:"M is the midpoint of AB. What are its coordinates?", why:() => `Halfway between two numbers is their mean. ${X_}: ${meanT(R.A[0], R.B[0])}. ${Y_}: ${meanT(R.A[1], R.B[1])}.` }), [midF(R, 0), midF(R, 1)], "M = (@0@, @1@)");
}
function iPlotMid(level){
  const q = intQ("sweet", "any", 2, { even:true }, R => R.run >= 4 && R.h >= 2), R = OT.intFacts(q.A, q.B);
  const chk = ps => { const p = ps[0]; if(Math.abs(p[0] - R.M[0]) < 1e-9 && Math.abs(p[1] - R.M[1]) < 1e-9) return true; const on = Math.abs((p[0] - R.L[0]) * R.rise - (p[1] - R.L[1]) * R.run) < 1e-9; return on ? "That is on the interval, but closer to one end." : Math.abs(p[0] - R.M[0]) < 1e-9 ? "That is halfway across, but not halfway up." : "Halfway means half the way across and half the way up or down."; };
  return PLOTQ({ cat:"ip-mid", key:"pm", q:`Click the midpoint of AB: the point halfway from A to B.`, why:() => `From A to B is ${vs(R.w)} across and ${vs(R.h)} ${R.rise < 0 ? "down" : "up"}, reading from the left. Half of that is ${vs(R.w / 2)} across and ${vs(R.h / 2)} ${R.rise < 0 ? "down" : "up"}, which lands on ${NW(PT(R.M))}.` },
    { win:[0, 12, 0, 9], sq:27, lines:[{ pts:[R.A, R.B], c:PLN.teal }], pts:[[R.A[0], R.A[1], "A", PLN.blue, R.A[0] < R.B[0] ? -9 : 9, R.rise > 0 === R.A[0] < R.B[0] ? 14 : -7], [R.B[0], R.B[1], "B", PLN.teal, R.A[0] < R.B[0] ? 9 : -9, R.rise > 0 === R.A[0] < R.B[0] ? -7 : 14]] }, 1, chk, [R.M], { names:["the midpoint"] });
}
function iBack(level){
  const q0 = intQ(level, "any", 2, level === "spicy" ? { odd:true } : { even:true }, R => Math.abs(R.B[0]) <= 7 && Math.abs(R.B[1]) <= 6), q = { kind:"back", tab:2, A:q0.A, M:OT.intFacts(q0.A, q0.B).M }, R = OT.derive(q), dx = r6(q.M[0] - q.A[0]), dy = r6(q.M[1] - q.A[1]), D = [dx, dy];
  const f = i => { const a = q.A[i], m = q.M[i], b = R.B[i]; return F(b, { al:i ? "The y-coordinate of B" : "The x-coordinate of B", neg:true, slips:slipL(b, [[r6((a + m) / 2), "That is halfway from A to M. B is on the other side of M."], [r6(2 * a - m), "That goes the wrong way from A. Go from A to M, then the same again."], [Math.abs(D[i]), "That is the step from A to M. Take the same step again, starting from M."], [D[i], "That is the step from A to M. Take the same step again, starting from M."], [r6(a + m), "M is the mean of A and B, so A and M don’t add to make B."]]) }); };
  const st = (d, a, b) => `${vs(Math.abs(d))} ${d < 0 ? b : a}`;
  return NUMQ({ cat:"ip-back", eng:"ot", mq:q, start:"plot", stop:"half", only:["plot", "half", "again", "shx"], view:VI.back, key:"back", q:"M is the midpoint of AB. Where is B?", why:() => `From A to M is ${st(dx, "right", "left")} and ${st(dy, "up", "down")}. The same step again, from M, lands on ${NW(PT(R.B))}.` }, [f(0), f(1)], "B = (@0@, @1@)");
}
/* ---------- how far? ---------- */
const whole2 = x => isInt(Math.sqrt(x));
function iDist(level, kind){
  const q = intQ(level, "dist", 3, kind === "trip" ? { trip:true, sign:level === "sweet" ? "up" : "mix" } : { root:true }, R => R.w <= 12), R = OT.intFacts(q.A, q.B), d = Math.sqrt(R.d2), wh = whole2(R.d2);
  const why = () => `Across ${vs(R.w)}, ${wayW(R)} ${vs(R.h)}. ${NW(`${SQ(vs(R.w))} + ${SQ(vs(R.h))} = ${vs(R.w * R.w)} + ${vs(R.h * R.h)} = ${vs(R.d2)}`)}, so ${NW(`AB = ${RAD(vs(R.d2))} ${wh ? "=" : "≈"} ${vs(d, 1)}`)}.`;
  const sl = [[R.w + R.h, "That is the way round two sides. The straight line is shorter."], [R.d2, "That is the square of the distance. Take the square root."], [rd(Math.sqrt(Math.abs(R.w * R.w - R.h * R.h)), 1), "Add the two squares: AB is the longest side."], [Math.max(R.w, R.h), "It goes both across and up, so it is longer than either."]];
  const O0 = { cat:"ip-dist", view:VI.dist, stop:level === "sweet" ? "sq" : "tri", only:["plot", "tri", "sq", "dist", "swing"], key:"dist" + kind, why };
  if(level === "spicy") return NUMQ(IO(q, Object.assign(O0, { q:"What is the exact length of AB? Leave it as a square root." })), [F(R.d2, { al:"The number under the square root", slips:slipL(R.d2, [[R.w + R.h, "Square the two sides first, then add."], [r6((R.w + R.h) ** 2), "Square each side first, then add the squares."], [Math.abs(R.w * R.w - R.h * R.h), "Add the two squares: AB is the longest side."], [r6(2 * R.w + 2 * R.h), "Squaring isn’t doubling: 3² is 3 × 3."]]) })], `AB = ${RAD("@0@")}`);
  return NUMQ(IO(q, Object.assign(O0, { q:`How long is AB?${wh ? "" : " Give one decimal place."}` })), [F(wh ? d : rd(d, 1), Object.assign({ unit:"units", slips:slipL(wh ? d : rd(d, 1), sl) }, wh ? {} : { dp:1 }))], "AB = @0@");
}
function iLevel(level){
  const q = withSet("ot", { quad:"all" }, () => tryQ(() => Object.assign({ kind:"dist", tab:3 }, OT.makeLevel({ odd:Math.random() < .5 })), q => { const i = q.A[1] === q.B[1] ? 0 : 1; return q.A[i] * q.B[i] < 0 && Math.abs(q.A[i]) !== Math.abs(q.B[i]); })), i = q.A[1] === q.B[1] ? 0 : 1, a = Math.min(q.A[i], q.B[i]), b = Math.max(q.A[i], q.B[i]), D = b - a;
  return NUMQ(IO(q, { cat:"ip-dist", view:VI.dist, stop:"plot", only:["plot", "dist"], key:"lev", q:"How long is AB?", why:() => `Count from ${vs(a)} to ${vs(b)}: ${vs(-a)} to reach zero, then ${vs(b)} more. ${NW(`${vs(b)} − (${vs(a)}) = ${vs(D)}`)}.` }), [F(D, { unit:"units", slips:slipL(D, [[Math.abs(a + b), `${vs(a)} and ${vs(b)} are on opposite sides of zero: ${vs(-a)} to reach zero, then ${vs(b)} more.`], [-D, "A length is never negative."], [D + 1, "Count the steps between the points, not the points."]]) })], "AB = @0@");
}
function iCity(level){
  const [w, h] = pick([[4, 3], [3, 4], [8, 6], [6, 8], [12, 5]]), up = Math.random() < .6, q = { kind:"city", tab:3, A:[0, up ? 0 : h], B:[w, up ? h : 0], at:pick(OT.CITY) }, d = Math.hypot(w, h), save = w + h - d;
  return NUMQ({ cat:"ip-dist", eng:"ot", mq:q, start:"plot", stop:"tri", only:["plot", "tri", "sq", "dist", "swing"], view:VI.city, stepT:{ tri:["Along the streets", `Any way along the streets, without going back, is ${vs(w)} + ${vs(h)} blocks. The drone flies along the longest side of the triangle.`] }, key:"city", q:`From ${q.at[0]} to ${q.at[1]}, a person walks along the streets. A drone flies straight there. How many blocks shorter is the drone’s trip?`,
    why:() => `Walking: ${NW(`${w} + ${h} = ${w + h} blocks`)}. Flying: ${NW(`${RAD(`${SQ(w)} + ${SQ(h)}`)} = ${vs(d)} blocks`)}. That is ${NW(`${w + h} − ${vs(d)} = ${vs(save)}`)} shorter.` }, [F(save, { unit:"blocks", slips:slipL(save, [[d, "That is how far the drone flies. How much shorter is that than walking?"], [w + h, "That is the walk. How far does the drone fly?"], [Math.abs(w - h), "Find how far the drone flies first: the longest side of the triangle."]]) })]);
}
function iWhich(level){
  const q = withSet("ot", { quad:"all" }, () => tryQ(() => Object.assign(OT.makeWhich(), { tab:3 }), q => true)), R = OT.derive(q), cw = p => Math.abs(p[0]) + Math.abs(p[1]), L = ["P", "Q", "s"], sq = p => NW(`${SQ(vs(Math.abs(p[0])))} + ${SQ(vs(Math.abs(p[1])))} = ${vs(p[0] ** 2 + p[1] ** 2)}`);
  return MC({ cat:"ip-which", eng:"ot", mq:q, start:"plot", stop:"tri", only:["plot", "tri", "dist", "circ"], view:VI.which, key:"which", q:"Which point is closer to the origin, O, in a straight line?", opts:["P", "Q", "They are the same distance away"], right:L.indexOf(R.ok), keep:true, whys:L.map(v => v === R.ok ? null : v === "s" ? "Compare the squares: they aren’t the same." : R.ok === "s" ? "Compare the squares of the two distances." : q[v][0] && q[v][1] && cw(q[v]) < cw(q[v === "P" ? "Q" : "P"]) ? `${v} is fewer steps across and up, but that is the long way round.` : `Work out the longest side of each triangle.`),
    why:() => `OP: ${sq(q.P)}. OQ: ${sq(q.Q)}. ${R.ok === "s" ? "The squares are the same, so the distances are too." : `The smaller square has the shorter side, so ${R.ok} is closer.`}` });
}
/* ---------- ramps, roofs and hills ---------- */
function iRoof(level){
  const q = Object.assign(OT.makeRoof(), { tab:1 }), R = OT.derive(q), w2 = q.w / 2, m = R.m;
  return NUMQ({ cat:"ip-real", eng:"ot", mq:q, start:"scene", stop:"left", only:["scene", "left", "same"], view:VI.roof, stepT:{ left:["The left-hand side", "From the top of the wall to the ridge: across to the middle, then up. Rise ÷ run?"] }, tips:{ same:"Fold one side over onto the other: they are just as steep. The right-hand side goes down, so its gradient is negative." }, key:"roof", q:`The walls are ${vs(q.w)} m apart. The top of the roof is in the middle, ${vs(q.h)} m higher than the walls. What is the gradient of the left-hand side?`,
    why:() => `From the wall to the middle is ${vs(w2)} m across and ${vs(q.h)} m up: ${NW(`${M_} = ${FR(vs(q.h), vs(w2))}${m.d === w2 ? "" : ` = ${ratH(m)}`}`)}.` }, [F(m.v, { frac:true, slips:slipL(m.v, [[r6(q.h / q.w), "The roof only goes up as far as the middle, so the run is half of that."], [r6(w2 / q.h), "That is run ÷ rise. The gradient is rise ÷ run."], [r6(q.w / q.h), "The run is only to the middle, and the gradient is rise ÷ run."], [-m.v, "From left to right this side goes up."]]) })], `${M_} = @0@`);
}
function iRampN(level){
  const q = Object.assign(OT.makeRamp(), { tab:1 }), R = OT.derive(q), n = R.n;
  if(Math.random() < .5) return NUMQ({ cat:"ip-real", eng:"ot", mq:q, start:"scene", stop:"tri", only:["scene", "tri", "in", "rule"], view:VI.ramp, key:"ramp1", q:`A doorway is ${vs(q.rise)} m above the path. The ramp covers ${vs(q.run)} m of ground. Builders say “1 in ?” for a ramp: 1 up for how many across?`, why:() => `How far across for every 1 up? ${NW(`${vs(q.run)} ÷ ${vs(q.rise)} = ${vs(n)}`)}. The ramp is 1 in ${vs(n)}.` },
    [F(n, { slips:slipL(n, [[r6(q.rise / q.run), "That is how far up for 1 across: the gradient. Builders say how far across for 1 up."], [r6(q.run - q.rise), "Compare by dividing, not by taking away."], [q.run, `${vs(q.run)} m across goes with ${vs(q.rise)} m up. How far across for 1 m up?`]]) })], "1 in @0@");
  const need = r6(q.rise * 14);
  return NUMQ({ cat:"ip-real", eng:"ot", mq:q, start:"scene", stop:"tri", only:["scene", "tri", "in", "rule", "fix"], view:VI.ramp, key:"ramp2", q:`A doorway is ${vs(q.rise)} m above the path. The Australian Standard says a long access ramp can be no steeper than 1 in 14. How far across must a ramp of exactly 1 in 14 go?`, why:() => `1 in 14 is 14 across for every 1 up, so for ${vs(q.rise)} m up: ${NW(`14 × ${vs(q.rise)} = ${vs(need)} m`)}.` },
    [F(need, { unit:"m", slips:slipL(need, [[r6(14 / q.rise), "For 1 m up it is 14 m, so for less than 1 m up it is less than 14 m."], [r6(14 + q.rise), "The run is 14 times the rise, not 14 more."], [q.run, "That is how far this ramp goes. How far would 1 in 14 go?"], [14, "14 m across is for 1 m up."]]) })]);
}
function iMap(level){
  const q = Object.assign(OT.makeMap(), { tab:1 }), R = OT.derive(q), k = level === "medium" ? pick(["high", "steep"]) : "n", H = `On this map there is a contour line for every 20 m of height. A is at ${vs(q.hA)} m.`, O1 = { cat:"ip-real", eng:"ot", mq:q, start:"map", stop:"map", view:VI.map, stepT:{ map:["A hill on a map", "A contour line joins places that are the same height above sea level."] } };
  if(k === "high") return NUMQ(Object.assign(O1, { key:"map1", only:["map", "side"], q:`${H} How high is B?`, why:() => `B is ${q.n} lines higher than A: ${NW(`${vs(q.hA)} + ${q.n} × 20 = ${vs(R.hB)} m`)}.` }), [F(R.hB, { unit:"m", slips:slipL(R.hB, [[R.rise, `That is how much higher than A it is. A is at ${vs(q.hA)} m already.`], [q.hA + (q.n - 1) * 20, "Count every line after A, up to the one B is on."], [q.hA + (q.n + 1) * 20, "Count the steps from A’s line to B’s line."], [q.hA + q.n, "Each line is 20 m higher, not 1 m."]]) })]);
  if(k === "steep") return MC(Object.assign(O1, { key:"map2", only:["map", "close", "side"], q:`${H} Going from A to B, where is the hill steepest?`, opts:["Where the lines are closest together", "Where the lines are furthest apart", "It is the same all the way", "At B, because that is the highest"], whys:[null, "There the ground takes a long way to rise 20 m, so it is gentler.", "The rise between the lines is always 20 m, but the run changes.", "Highest isn’t the same as steepest."], why:() => `From one line to the next the ground always rises 20 m. Where the lines are close, it does that in a shorter run, so the gradient is bigger.` }));
  const n = r6(R.run / R.rise);
  return NUMQ(Object.assign(O1, { key:"map3", only:["map", "side", "tri", "name"], q:`${H} Each square is 100 m across. What is the gradient from A to B?`, why:() => `The rise is ${NW(`${q.n} × 20 = ${vs(R.rise)} m`)}. The run is ${NW(`${vs(q.run)} × 100 = ${vs(R.run)} m`)}. ${NW(`${M_} = ${FR(vs(R.rise), vs(R.run))} = ${ratH(R.m)}`)}.` }),
    [F(R.m.v, { frac:true, slips:slipL(R.m.v, [[n, "That is run ÷ rise. The gradient is rise ÷ run."], [r6(R.hB / R.run), `Use how much it rises, not how high B is: B is ${vs(R.rise)} m higher than A.`], [r6(q.n / q.run), "Count metres, not lines and squares: each line is 20 m, and each square is 100 m."], [r6(R.rise / q.run), "Each square is 100 m across."]]) })], `${M_} = @0@`);
}
const SIGN = t => `<svg class="pcPic sgn" viewBox="0 0 200 150" role="img" aria-label="A road sign: a slope, and ${t}"><g transform="translate(100 74)"><rect x="-50" y="-50" width="100" height="100" rx="9" transform="rotate(45)" fill="#facc15" stroke="#0f172a" stroke-width="4"/><path d="M-44 4L44 -26V4Z" fill="#0f172a"/><text x="0" y="33" font-size="25" text-anchor="middle" font-weight="900" fill="#0f172a" font-family="Inter,Arial,sans-serif">${t}</text></g></svg>`;
function iMean(level){
  if(Math.random() < .6){ const p = pick([8, 10, 12, 15]); return MC({ cat:"ip-mean", key:"sign" + p, pic:SIGN(p + "%"), q:`A sign beside a steep road says ${p}%. What does it mean?`, opts:[`For every 100 m across, the road goes up ${p} m`, `The road slopes at an angle of ${p}°`, `The steep part is ${p} m long`, `For every ${p} m across, the road goes up 100 m`], whys:[null, "Degrees measure an angle. A percentage says how much out of every 100.", "It says how steep, not how long.", "That would be almost a cliff. Turn it round: up for every 100 across."], why:() => `${p}% means ${p} out of every 100: a rise of ${p} for a run of 100. The gradient is ${NW(`${FR(p, 100)} = ${vs(p / 100)}`)}.` }); }
  const n = pick([14, 14, 20]);
  return MC({ cat:"ip-mean", key:"onein", q:`An access ramp has a gradient of ${FR(1, n)}. What does that mean?`, opts:[`For every ${n} m across, the ramp goes up 1 m`, `For every 1 m across, the ramp goes up ${n} m`, `The ramp is ${n} m long`, `The ramp is ${n} m high`], whys:[null, "Nobody could use that ramp. Rise ÷ run: the top number is the rise.", "A gradient compares the rise with the run. It isn’t a length.", "A gradient compares the rise with the run. It isn’t a height."], why:() => `The gradient is rise ÷ run: a rise of 1 for a run of ${n}. Builders say “1 in ${n}”.` });
}
/* ---------- double it, move it, swap it ---------- */
function iDbl(level){
  const k = pick(["both", "len", "run", "move", "swap"]), q = intQ("mild", k === "len" || k === "swap" ? "dist" : k === "move" ? "any" : "one", k === "len" || k === "swap" ? 3 : k === "move" ? 2 : 1, k === "move" ? { even:true } : { grad:true, sign:"up" }, R => R.run !== R.h && R.run <= 8), R = OT.intFacts(q.A, q.B);
  const T = {
    both:["The run and the rise are both doubled. What happens to the gradient?", ["It stays the same", "It doubles", "It is 4 times as big", "It halves"], ["It would double if only the rise doubled.", "Both parts double, so they still make the same fraction.", "It would halve if only the run doubled."], `${NW(`${FR(vs(2 * R.rise), vs(2 * R.run))} = ${FR(vs(R.rise), vs(R.run))}`)}. The new triangle is an enlargement: a bigger triangle on the same line.`, ["plot", "tri", "any"]],
    len:["The run and the rise are both doubled. What happens to the length of AB?", ["It doubles", "It stays the same", "It is 4 times as long", "It gets 2 longer"], ["The gradient stays the same, but the interval is longer.", "The square of the length is 4 times as big, so the length is twice as long.", "Doubling multiplies. It doesn’t add 2."], `Every side of the triangle doubles, so it is an enlargement with a scale factor of 2. Two copies of AB, end to end, make the new interval.`, ["plot", "tri", "dist"]],
    run:["The run is doubled, and the rise stays the same. What happens to the gradient?", ["It halves", "It doubles", "It stays the same", "It gets 2 smaller"], ["Going further across for the same rise is less steep.", "It would stay the same if the rise doubled as well.", "Doubling the run divides the gradient by 2. It doesn’t take away 2."], `The same rise is shared over twice the run: ${NW(`${FR(vs(R.rise), vs(2 * R.run))} is half of ${FR(vs(R.rise), vs(R.run))}`)}.`, ["plot", "tri", "one"]],
    move:["B moves 4 to the right, and A stays where it is. What happens to the midpoint?", ["It moves 2 to the right", "It moves 4 to the right", "It stays where it is", "It moves 8 to the right"], ["It would move 4 if both ends moved 4.", "Then it wouldn’t be halfway any more.", "That is further than B moved."], `Only one end moved, so halfway moves half as far.`, ["plot", "tri", "half"]],
    swap:["The run and the rise are swapped. What happens to the length of AB?", ["It stays the same", "It gets longer", "It gets shorter", "It becomes negative"], ["The same two squares are added, in a different order.", "The same two squares are added, in a different order.", "A length is never negative."], `${NW(`${SQ(vs(R.w))} + ${SQ(vs(R.h))}`)} and ${NW(`${SQ(vs(R.h))} + ${SQ(vs(R.w))}`)} are the same. The length stays the same, but the gradient changes.`, ["plot", "tri", "dist"]] }[k];
  return MC(IO(q, { cat:"ip-dbl", stop:"tri", only:T[4], view:k === "move" ? VI.mid : k === "len" || k === "swap" ? VI.dist : VI.one, key:"dbl" + k, q:T[0], opts:T[1], whys:[null].concat(T[2]), why:() => T[3] }));
}
/* ---------- with formulas, and working backwards ---------- */
function iForm(level){
  const K = pick(["m", "M", "d"]);
  if(Math.random() < .5){ const q = intQ("spicy", K, 4, K === "M" ? { even:true } : K === "d" ? { root:true } : { grad:true }), st = toolSteps("ot", q).get("choose"); const it = fromAsk(IO(q, { cat:"ip-form", after:true, only:K === "M" ? ["plot", "name", "mid"] : K === "m" ? ["plot", "name", "sides", "grad"] : ["plot", "name", "sides", "dist"], view:VI.form, key:"form", q:`A is (${X_}<sub>1</sub>, ${Y_}<sub>1</sub>) and B is (${X_}<sub>2</sub>, ${Y_}<sub>2</sub>). Which formula gives ${{ m:"the gradient of AB", M:"the midpoint of AB", d:"the length of AB" }[K]}?` }), st); return it; }
  const q = tryQ(() => { const A = [rnd(-15, 15), rnd(-15, 15)], B = [rnd(-15, 15), rnd(-15, 15)]; return { kind:K, tab:4, A, B }; }, q => { const R = OT.intFacts(q.A, q.B); if(R.run < 6 || R.h < 4 || !(q.A[0] < 0 || q.A[1] < 0)) return false; return K === "m" ? R.m.d <= 5 && Math.abs(R.m.v) <= 4 && Math.abs(R.m.v) >= .25 : K === "M" ? true : whole2(R.d2); }), R = OT.intFacts(q.A, q.B);
  const O1 = { cat:"ip-form", after:true, view:VI.form, key:"formn" };
  if(K === "m") return NUMQ(IO(q, Object.assign(O1, { only:["plot", "name", "sides", "grad"], q:`A is ${NW(PT(q.A))} and B is ${NW(PT(q.B))}. What is the gradient of AB?`, why:() => { const r = r6(q.B[1] - q.A[1]), u = r6(q.B[0] - q.A[0]); return `${NW(`${M_} = ${FR(`${vs(q.B[1])} − ${neg(q.A[1])}`, `${vs(q.B[0])} − ${neg(q.A[0])}`)} = ${FR(vs(r), vs(u))}`)}${R.m.d === u && u > 0 ? "" : NW(` = ${ratH(R.m)}`)}.`; } })), [gradF(R)], `${M_} = @0@`);
  if(K === "M") return NUMQ(IO(q, Object.assign(O1, { only:["plot", "name", "mid"], q:`A is ${NW(PT(q.A))} and B is ${NW(PT(q.B))}. What is the midpoint of AB?`, why:() => `${X_}: ${meanT(R.A[0], R.B[0])}. ${Y_}: ${meanT(R.A[1], R.B[1])}.` })), [midF(R, 0), midF(R, 1)], "M = (@0@, @1@)");
  const d = Math.sqrt(R.d2); return NUMQ(IO(q, Object.assign(O1, { only:["plot", "name", "sides", "dist"], q:`A is ${NW(PT(q.A))} and B is ${NW(PT(q.B))}. How long is AB?`, why:() => `The sides of the triangle are ${vs(R.w)} and ${vs(R.h)}. ${NW(`${RAD(`${SQ(vs(R.w))} + ${SQ(vs(R.h))}`)} = ${RAD(vs(R.d2))} = ${vs(d)}`)}.` })), [F(d, { unit:"units", slips:slipL(d, [[R.w + R.h, "That is the way round two sides. The straight line is shorter."], [R.d2, "That is the square of the distance. Take the square root."]]) })], "AB = @0@");
}
function iUnk(level){
  const q = intQ("spicy", "one", 1, { grad:true }, R => R.m.d <= 4 && R.run >= 3 && Math.abs(R.m.v) !== 1), R = OT.intFacts(q.A, q.B), a = R.A, b = R.B, r = r6(b[0] - a[0]), u = r6(b[1] - a[1]);
  return NUMQ(IO(q, { cat:"ip-unk", after:true, only:["plot", "tri", "one", "name"], key:"unk", q:`A is ${NW(PT(a))} and B is ${NW(`(${vs(b[0])}, ${LV("k")})`)}. The gradient of AB is ${ratH(R.m)}. What is ${LV("k")}?`, why:() => `From A to B is ${vs(Math.abs(r))} ${r > 0 ? "right" : "left"}. With a gradient of ${ratH(R.m)} that is ${vs(Math.abs(u))} ${u > 0 ? "up" : "down"}, from ${vs(a[1])} to ${vs(b[1])}.` }), [F(b[1], { slips:slipL(b[1], [[r6(a[1] - u), "That goes the wrong way: up or down, reading from left to right?"], [u, `That is the rise. It starts at ${vs(a[1])}.`], [r6(a[1] + r / R.m.v), "That uses run ÷ rise. The rise is the gradient × the run."], [r6(R.m.v * b[0]), "Use how far across it is from A to B, not from 0."]]) })], `${LV("k")} = @0@`);
}
function iShape(level){
  if(Math.random() < .5){ const q = intQ("spicy", "dist", 3, { trip:true }, R => isInt(Math.sqrt(R.d2) / 2)), R = OT.intFacts(q.A, q.B), d = Math.sqrt(R.d2);
    return NUMQ(IO(q, { cat:"ip-shape", after:true, view:VI.dist, only:["plot", "tri", "sq", "dist"], key:"circ", q:`${NW(PN("A", q.A))} and ${NW(PN("B", q.B))} are the two ends of a diameter of a circle. How long is the radius?`, why:() => `The diameter is ${NW(`${RAD(`${SQ(vs(R.w))} + ${SQ(vs(R.h))}`)} = ${vs(d)}`)}, so the radius is half of that: ${vs(d / 2)}. The centre is the midpoint, ${NW(PT(R.M))}.` }), [F(d / 2, { unit:"units", slips:slipL(d / 2, [[d, "That is the diameter. The radius is half of it."], [R.w + R.h, "Go straight across the circle, not along two sides."]]) })]); }
  const [A, B, C, t] = pick([[[-3, -1], [3, -1], [0, 4], "iso"], [[-4, 0], [2, 3], [-1, 5], "sca"], [[0, 0], [5, 0], [4, 3], "iso"], [[-2, -2], [4, 1], [1, 4], "iso"], [[-3, 1], [1, 3], [2, -2], "sca"], [[0, 1], [4, 4], [4, -1], "iso"], [[-3, -2], [3, 0], [-1, 3], "sca"], [[-4, 1], [0, 4], [3, 0], "iso"]]);
  const D = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, L = [["AB", D(A, B)], ["BC", D(B, C)], ["AC", D(A, C)]], eq = L[0][1] === L[1][1] ? ["AB", "BC"] : L[1][1] === L[2][1] ? ["BC", "AC"] : L[0][1] === L[2][1] ? ["AB", "AC"] : null, cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3, lab = (p, n) => [p[0], p[1], n, PLN.ink, p[0] < cx ? -9 : 9, p[1] < cy ? 16 : -6];
  const opt = ["Isosceles: two sides are the same length", "Equilateral: all three sides are the same length", "Scalene: all three sides are different lengths"], ok = eq ? 0 : 2;
  return MC({ cat:"ip-shape", key:"tri" + t, pic:planeSVG({ win:[-5, 6, -3, 6], sq:24, lines:[{ pts:[A, B, C, A], c:PLN.teal }], pts:[lab(A, "A"), lab(B, "B"), lab(C, "C")], aria:"A triangle on the plane" }), q:"What kind of triangle is ABC? Work out the side lengths: don’t just look.", opts:opt, right:ok, keep:true, whys:opt.map((o, i) => i === ok ? null : i === 1 ? "Compare all three squares: they aren’t all the same." : i === 0 ? "No two of the squares are the same." : `Two of the sides are the same: ${eq ? eq.join(" and ") : ""}.`),
    why:() => `The squares of the sides: ${L.map(([n, d]) => NW(`${SQ(n)} = ${vs(d)}`)).join(", ")}. ${eq ? `${eq[0]} and ${eq[1]} are the same length.` : "All three are different."}` });
}
function iColl(level){
  const [d, n] = pick([[2, 1], [3, 2], [2, 3], [3, 1], [1, 2]]), s = pick([1, -1]), A = [rnd(-6, -4), s > 0 ? rnd(-5, -3) : rnd(3, 5)], k1 = pick([1, 2]), k2 = d * (k1 + 1) > 8 ? 1 : pick([1, 2]), off = pick([0, 0, 1, -1]), B = [A[0] + d * k1, A[1] + s * n * k1], C = [B[0] + d * k2, B[1] + s * n * k2 + off], m1 = rat(s * n, d), m2 = rat(C[1] - B[1], C[0] - B[0]), on = !off;
  return MC({ cat:"ip-shape", key:"coll", q:`${NW(PN("A", A))}, ${NW(PN("B", B))} and ${NW(PN("C", C))}: are the three points in a straight line?`, opts:["Yes: AB and BC have the same gradient", "Yes: the points go across and up in order", "No: AB and BC have different gradients", "No: AB and BC are different lengths"], right:on ? 0 : 2, keep:true, whys:[on ? null : `They don’t: AB is ${ratT(m1)} and BC is ${ratT(m2)}.`, "Points in order can still bend. Compare how steep each part is.", on ? null : null, "The lengths don’t matter. A line only has to keep the same gradient."].map((w, i) => (on && i === 2) ? `They are the same: both are ${ratT(m1)}.` : w),
    why:() => `The gradient of AB is ${ratH(m1)}, and the gradient of BC is ${ratH(m2)}. ${on ? "They share the point B, so they are parts of one line." : "The path bends at B."}` });
}
/* ---------- spot the mistake ---------- */
function iMis(level){
  const who = pick(PEOPLE), k = pick(level === "mild" ? ["turn", "sign", "und", "half"] : level === "medium" ? ["sign", "order", "half", "round", "und"] : ["order", "size", "half", "round"]), Z = (q, o) => MC(IO(q, Object.assign({ cat:"ip-mis", stop:"tri", key:"m" + k }, o))), end = "What is wrong with that?";
  if(k === "turn"){ const q = intQ("mild", "one", 1, { grad:true, sign:"up" }, R => R.m.v !== 1 && R.run <= 8), R = OT.intFacts(q.A, q.B); return Z(q, { only:["plot", "tri", "one", "name"], q:`${CLAIM(who, `“The run is ${vs(R.run)} and the rise is ${vs(R.rise)}, so the gradient is ${vs(R.run)} ÷ ${vs(R.rise)}.”`)} ${end}`, opts:["It is upside down: the gradient is rise ÷ run", `The run and the rise should be added`, "The gradient should be negative", "Nothing: that is right"], whys:[null, "Steepness compares by dividing.", "It goes up from left to right, so it is positive.", "That is how far across for every 1 up."], why:() => `The gradient says how far up for every 1 across: ${NW(`${vs(R.rise)} ÷ ${vs(R.run)}`)}.` }); }
  if(k === "sign"){ const q = intQ("mild", "one", 1, { grad:true, sign:"down" }), R = OT.intFacts(q.A, q.B), m = ratT(absR(R.m)); return Z(q, { only:["plot", "tri", "name"], q:`${CLAIM(who, `“It is ${vs(R.h)} up and down, and ${vs(R.run)} across, so the gradient is ${m}.”`)} ${end}`, opts:["From left to right it goes down, so the gradient is negative", "It should be run ÷ rise", `The gradient is ${vs(R.h)}`, "Nothing: that is right"], whys:[null, "The gradient is rise ÷ run.", "Share the rise over the run.", "Read it from left to right. Does it go up or down?"], why:() => `The rise is ${vs(R.rise)}, so ${NW(`${M_} = ${ratH(R.m)}`)}. The size says how steep, and the sign says which way.` }); }
  if(k === "und"){ const q = withSet("ot", { quad:"all" }, () => tryQ(() => Object.assign({ kind:"one", tab:1 }, OT.makeLevel({})), q => q.A[0] === q.B[0])), R = OT.intFacts(q.A, q.B); return Z(q, { stop:"plot", only:["plot", "tri", "name"], q:`${CLAIM(who, "“AB doesn’t go across at all, so its gradient is 0.”")} ${end}`, opts:["The run is 0, and we can’t divide by 0: the gradient is undefined", "The gradient is 1, because it goes straight up", `The gradient is ${vs(R.h)}, the length of AB`, "Nothing: that is right"], whys:[null, "A gradient of 1 goes up 1 for every 1 across. This never goes across.", "The gradient is rise ÷ run, not the length.", "A gradient of 0 is level, with no rise. This has no run."], why:() => `A gradient of 0 means a rise of 0: a level interval. AB has a run of 0, so rise ÷ run is ${vs(R.h)} ÷ 0, which has no answer.` }); }
  if(k === "half"){ const q = intQ("mild", "any", 2, { even:true }, R => R.M[0] !== R.run / 2 && R.M[1] !== R.h / 2 && R.L[0] !== 0), R = OT.intFacts(q.A, q.B), h = [R.run / 2, R.h / 2]; return Z(q, { view:VI.mid, only:["plot", "tri", "half"], q:`${CLAIM(who, `“The run is ${vs(R.run)} and the ${R.rise < 0 ? "drop" : "rise"} is ${vs(R.h)}, so the midpoint is ${PT(h)}.”`)} ${end}`, opts:["That is half of the way to go, not where you end up", "The midpoint should be the whole run and the whole rise", "The midpoint isn’t on the interval", "Nothing: that is right"], whys:[null, "That would go from one end to the other.", "It is: right in the middle.", `Check on the grid: is ${PT(h)} halfway?`], why:() => `From ${R.ln}, go ${vs(h[0])} across and ${vs(h[1])} ${wayW(R)}. That lands on ${NW(PT(R.M))}: the mean of the two ends.` }); }
  if(k === "round"){ const q = intQ("mild", "dist", 3, { trip:true }), R = OT.intFacts(q.A, q.B); return Z(q, { view:VI.dist, only:["plot", "tri", "sq", "dist"], q:`${CLAIM(who, `“From A to B is ${vs(R.w)} across and ${vs(R.h)} ${wayW(R)}, so AB is ${vs(R.w + R.h)} units long.”`)} ${end}`, opts:["That is the way round two sides. The straight line is shorter", "It should be the bigger number take away the smaller one", `AB is only as long as the longer side, ${vs(Math.max(R.w, R.h))}`, "Nothing: that is right"], whys:[null, "AB is the longest side of the triangle, so it must be longer than both.", "It goes across and up, so it is longer than either.", "Go straight from A to B: is that as far as going round the corner?"], why:() => `The two sides are part of a right-angled triangle. ${NW(`${SQ(vs(R.w))} + ${SQ(vs(R.h))} = ${vs(R.d2)}`)}, so AB is ${vs(Math.sqrt(R.d2))}.` }); }
  if(k === "size"){ const [a, b] = pick([[-3, 2], [-4, 1], [-5, 3]]); return MC({ cat:"ip-mis", key:"msize", pic:planeSVG({ win:[-5, 5, -5, 5], sq:21, lines:[{ L:{ m:rat(a, 1), c:rat(0, 1) }, c:PLN.purple }, { L:{ m:rat(b, 1), c:rat(0, 1) }, c:PLN.teal }], aria:"Two lines through zero" }), q:`One line has a gradient of ${vs(a)}, and the other has a gradient of ${vs(b)}. ${CLAIM(who, `“${vs(a)} is less than ${vs(b)}, so that line is less steep.”`)} ${end}`, opts:[`The minus sign says it goes down. ${vs(-a)} is more than ${vs(b)}, so it is steeper`, "Steepness only makes sense for lines that go up", "The two lines are just as steep", "Nothing: that is right"], whys:[null, "A road is just as steep going down it as going up it.", `For every 1 across, one goes down ${vs(-a)} and the other goes up ${vs(b)}.`, `For every 1 across, one goes down ${vs(-a)} and the other only goes up ${vs(b)}.`], why:() => `The size of the gradient says how steep: ${vs(-a)} for every 1 across, against ${vs(b)}. The sign says up or down.` }); }
  const q = intQ("spicy", "m", 4, { grad:true }, R => R.L[0] < 0 && R.m.v !== 1 && R.m.v !== -1), R = OT.intFacts(q.A, q.B), a = q.A, b = q.B, bad = rat(b[1] - a[1], a[0] - b[0]);
  return MC(IO(q, { cat:"ip-mis", after:true, view:VI.form, only:["plot", "name", "sides", "grad", "swap"], key:"morder", q:`A is ${NW(PT(a))} and B is ${NW(PT(b))}. ${CLAIM(who, `“The gradient is ${FR(`${vs(b[1])} − ${neg(a[1])}`, `${vs(a[0])} − ${neg(b[0])}`)} = ${ratH(bad)}.”`)} ${end}`, opts:["The top goes from A to B, but the bottom goes from B to A", "It should be run ÷ rise", "The numbers should be added, not taken away", "Nothing: that is right"], whys:[null, "The gradient is rise ÷ run, and the rise is on the top.", "Taking away gives how far from one to the other.", "Look at which point comes first on the top, and which comes first on the bottom."], why:() => `Start from the same point both times: ${NW(`${FR(`${vs(b[1])} − ${neg(a[1])}`, `${vs(b[0])} − ${neg(a[0])}`)} = ${ratH(R.m)}`)}. Swapping the order on only one of them changes the sign.` }));
}
/* =====================================================================
   START AND STEP — from the tool of that name. What stays the same, a
   start and a step in a story, and lines to read, draw and write.
   ===================================================================== */
/* ---------- what stays the same ---------- */
function sChart(level){
  const op = pick(["sum", "sum", "diff", "quo"]), v = pick(SS.OPS[op].vals), q = { tab:1, kind:"chart", op, v }, R = SS.derive(q), H = R.hits.filter(p => p[0] > 0 && p[1] > 0), T = { sum:[`${X_} + ${Y_}`, "+"], diff:[`${Y_} − ${X_}`, "−"], quo:[`${Y_} ÷ ${X_}`, "÷"] }, f = SS.OPS, a = H[0], b = H[1], bad = Object.keys(T).filter(k => k !== op);
  const val = (k, p) => vs(r6(f[k].f(p[0], p[1])), 2), w = k => `Try two of the points. ${T[k][0]} is ${val(k, a)} at ${NW(PT(a))}, but ${val(k, b)} at ${NW(PT(b))}.`;
  return MC(LO(q, { cat:"ss-same", start:"eq", stop:"eq", only:["eq"], only2:["chart", "all", "step", "eq"], view:VS.chart, scn:{ skip:["lab"] }, stepT:{ eq:["Points on a line", "Read a few of the points. What do their two numbers have in common?"] }, key:"ch" + op, q:"What stays the same at every point on this line?", opts:[T[op][0], T[bad[0]][0], T[bad[1]][0], `${Y_}`], whys:[null, w(bad[0]), w(bad[1]), `${Y_} is ${vs(a[1])} at ${NW(PT(a))}, but ${vs(b[1])} at ${NW(PT(b))}.`], two:true,
    why:() => `${T[op][0]} is ${vs(v)} at every point: ${NW(PT(a))}, ${NW(PT(b))}, ${NW(PT(H[2] || H[1]))}… So the equation is ${E_(R.L)}.` }));
}
function sProd(level){
  const v = pick([12, 18, 20, 24]), q = { tab:1, kind:"chart", op:"prod", v }, a = pick([3, 4, 5]);
  return MC(LO(q, { cat:"ss-same", after:true, start:"chart", only:["chart", "all", "step", "eq"], view:VS.chart, key:"prod", q:"Which rule does <b>not</b> give a straight line?", opts:[`${X_} × ${Y_} = ${v}`, `${X_} + ${Y_} = ${v}`, `${Y_} − ${X_} = ${a}`, `${Y_} ÷ ${X_} = ${a}`], whys:[null, `When ${X_} goes up 1, ${Y_} always goes down 1.`, `When ${X_} goes up 1, ${Y_} always goes up 1.`, `When ${X_} goes up 1, ${Y_} always goes up ${a}.`], two:true, why:() => `For a straight line, ${Y_} has to change by the same amount for every 1 across. With ${NW(`${X_} × ${Y_} = ${v}`)} the steps keep changing: ${NW(PT([1, v]))}, ${NW(PT([2, v / 2]))}, ${NW(PT([3, r6(v / 3)]))}…`.replace(PT([3, r6(v / 3)]), v % 3 ? PT([4, v / 4]) : PT([3, v / 3])) }));
}
/* ---------- stories ---------- */
const STO = (z, o) => LO(z.q, Object.assign({ view:VS.start, start:"start", only:["start", "step", "join", "rule"] }, o));
const storyWhy = z => `The start is ${YUs(z.s, z.c)}, and it happens once. The step is ${YUs(z.s, Math.abs(z.m))} ${z.m < 0 ? "less" : "more"} for every ${z.s.x.one}, so it goes with ${X_}: ${E_(z.L)}.`;
function sStory(level){
  const z = startQ(level === "sweet" ? false : level === "mild" ? Math.random() < .5 : Math.random() < .65);
  if(level === "sweet") return boxesQ(STO(z, { cat:"ss-story", stop:"step", key:"st" + z.s.id, q:`${z.s.say(z.m, z.c)} ${letXY(z.s)} Finish the equation.`, why:() => storyWhy(z) }), z.L);
  return EQNQ(STO(z, { cat:"ss-story", stop:"step", key:"st" + z.s.id, q:`${z.s.say(z.m, z.c)} ${letXY(z.s)} What is the equation?`, why:() => storyWhy(z) }), z.L, eqSlips(z.L));
}
function sPair(level){
  const s = pick(EV.filter(s => s.m[0] > 0 && !["pi", "unit"].includes(s.id))), m = pick(s.m), q = { tab:2, kind:"story", id:s.id, m }, n = pick([4, 5, 6, 8]);
  return NUMQ(LO(q, { cat:"ss-pair", start:"pair", stop:"pair", only:["pair", "swing", "step", "eq"], view:VS.every, key:"pr" + s.id, q:`${s.say(m)} What goes with ${XUs(s, n)}?`, why:() => `Every ${s.x.one} brings the same amount, ${YUs(s, m)}: ${NW(`${n} × ${vs(m)} = ${vs(n * m)}`)}.` }), [F(n * m, { unit:s.y.$ ? "" : s.y.s || s.y.u, slips:slipL(n * m, [[n + m, `Each ${s.x.one} brings another ${YUs(s, m)}, so multiply.`], [(n - 1) * m, `Count again: that is ${n - 1} lots.`], [m, `That is for 1 ${s.x.one}.`]]) })], s.y.$ ? "$ @0@" : "@0@");
}
function sGraphS(level){
  const z = startQ(level === "sweet" ? false : Math.random() < .5), st = toolSteps("ss", z.q, { pred:true }).get("pred"), a = st.ask, ok = a.opts.find(o => o[0] === "ok"), rest = a.opts.filter(o => o !== ok), dn = z.m < 0, W = { zero:dn ? "That one starts at 0 and goes up." : `That one starts at 0, but the start is ${YUs(z.s, z.c)}.`, other:dn ? "That one goes up. This story goes down." : "That one goes down. This story goes up.", curve:"That one bends: its steps keep changing. Here every step is the same." };
  const pic = o => ({ svg:/<svg/.test(o[1]) ? o[1] : o[2], name:/<svg/.test(o[1]) ? o[2] || "" : o[1] });
  return MC(STO(z, { cat:"ss-graph", stop:"start", key:"gs" + z.s.id, gph:true, q:`${z.s.say(z.m, z.c)} Which graph tells the story?`, opts:[ok].concat(rest).map(pic), whys:[null].concat(rest.map(o => W[o[0]])), why:() => `It starts at ${YUs(z.s, z.c)}, not at 0. Then it goes ${dn ? "down" : "up"} by the same step for every ${z.s.x.one}: a straight line.` }));
}
function sMeanN(level){
  const dn = level === "sweet" ? false : Math.random() < .6, z = startQ(dn), { s, m, c, L } = z, k = level === "sweet" ? pick(["c", "m"]) : pick(["c", "m", "m"]), M = Math.abs(m), step = `How much the ${nmY(s)} goes ${dn ? "down" : "up"} for every ${s.x.one}`;
  return MC(STO(z, { cat:"ss-mean", start:"step", stop:"step", only:["step"], only2:["start", "step", "rule"], stepT:{ step:["The graph", "Where does it begin? What happens for every 1 across?"] }, key:"mn" + k + s.id, q:`${s.t}: ${E_(L)}. ${X_} is the ${nmX(s)} and ${Y_} is the ${nmY(s)}. What does the ${k === "c" ? vs(c) : vs(m)} tell us?`, opts:k === "c" ? [cap(s.start), step, `The number of ${s.x.u} at the end`, `The most the ${nmY(s)} can go ${dn ? "down" : "up"}`] : [step, cap(s.start), `The ${nmY(s)} after 1 ${s.x.one}`, `The number of ${s.x.u} it takes`],
    whys:k === "c" ? [null, `That is the number with ${X_}: ${vs(m)}.`, `${X_} is the ${nmX(s)}. ${vs(c)} is where the graph meets the side.`, `It is where the graph begins, when ${X_} is 0.`] : [null, `That is the number on its own: ${vs(c)}.`, `After 1 ${s.x.one} it is ${YUs(s, c + m)}: the start and one step.`, `${X_} is the ${nmX(s)}. The ${vs(m)} is multiplied by it.`],
    why:() => k === "c" ? `When ${X_} = 0, ${Y_} = ${vs(c)}: ${s.start}.` : `Each extra ${s.x.one} ${dn ? "takes away" : "adds"} ${YUs(s, M)}: the gradient, in ${s.per}.` }));
}
function sDbl(level){
  if(level === "spicy" || level === "medium" && Math.random() < .5){ const m = pick([2, 3, 4]), c = pick([1, 3, 5]); return MC({ cat:"ss-dbl", key:"dblw", q:`${X_} is doubled. For which of these does ${Y_} always double too?`, opts:[E_(LN(m, 0)), E_(LN(m, c)), E_(LN(1, m)), E_(LN(0, m))], whys:[null, `Try ${X_} = 1 and ${X_} = 2: ${Y_} is ${m + c}, then ${2 * m + c}. The start doesn’t double.`, `Try ${X_} = 1 and ${X_} = 2: ${Y_} is ${m + 1}, then ${m + 2}.`, `${Y_} is always ${m}. It never changes.`], two:true, why:() => `Doubling works when the line goes through (0, 0). In ${E_(LN(m, 0))} there is no start to leave behind, so ${Y_} is proportional to ${X_}.` }); }
  const z = startQ(false), { s, m, c } = z, a = z.R.a, y1 = c + m * a, y2 = c + 2 * m * a;
  return NUMQ(STO(z, { cat:"ss-dbl", stop:"step", only:["start", "step", "rule", "dbl"], key:"dbl" + s.id, q:`${s.say(m, c)} ${s.x.n === "time" ? "After" : "For"} ${XUs(s, a)} the ${nmY(s)} is ${YUs(s, y1)}. What is it ${s.x.n === "time" ? "after" : "for"} ${XUs(s, 2 * a)}?`, why:() => `The start is there only once. The steps double, from ${YUs(s, m * a)} to ${YUs(s, 2 * m * a)}: ${NW(`${vs(c)} + ${vs(2 * m * a)} = ${vs(y2)}`)}.` }),
    [F(y2, { unit:s.y.$ ? "" : s.y.s || s.y.u, slips:slipL(y2, [[2 * y1, "Doubling the answer doubles the start as well. The start is there only once."], [2 * m * a, "That is the steps. Don’t forget the start."], [y1 + a, `${XUs(s, a)} more adds ${a} steps of ${YUs(s, m)}, not ${a}.`]]) })], s.y.$ ? "$ @0@" : "@0@");
}
function sZero(level){
  if(level === "spicy"){ const L = lineFor("mild", { c:true }, L => { const x = -L.c.v / L.m.v; return isInt(x) && Math.abs(x) <= 6 && Math.abs(x) !== Math.abs(L.c.v) && Math.abs(L.m.v) !== 1; }), xi = r6(-L.c.v / L.m.v), q = { tab:3, kind:"plain", L };
    return NUMQ(LO(q, { cat:"ss-zero", after:true, start:"start", only:["start", "xint"], view:VS.read, key:"xint", q:`Where does ${E_(L)} cross the ${X_}-axis?`, why:() => `On the ${X_}-axis, ${Y_} is 0. ${NW(`0 = ${eqH(L).replace(/^.*?= /, "<span>")}`)} when ${X_} = ${vs(xi)}.` }), [F(xi, { slips:slipL(xi, [[-xi, "Put it back into the equation. Is y equal to 0?"], [L.c.v, "That is where it crosses the y-axis, when x is 0."], [r6(L.c.v / L.m.v), "Put it back into the equation. Is y equal to 0?"], [r6(L.m.v / L.c.v), "Turn the division round."]]) })], `${X_} = @0@`); }
  const z = startQ(true, s => !s.below), { s, m, c, R } = z, n = R.z;
  return NUMQ(STO(z, { cat:"ss-zero", stop:"step", only:["start", "step", "rule", "zero", "past"], key:"zero" + s.id, q:`${s.say(m, c)} When does the graph reach 0?`, why:() => `Each ${s.x.one} takes away ${YUs(s, -m)}: ${NW(`${vs(c)} ÷ ${vs(-m)} = ${vs(n)}`)}. After ${XUs(s, n)}, ${s.zero}.` }), [F(n, { unit:n === 1 ? s.x.one : s.x.u, slips:slipL(n, [[c + m, `That is after one ${s.x.one}. How many until there is nothing left?`], [r6(-m / c), "Turn the division round: how many steps fit into the start?"], [-n, "Time goes forwards from 0."]]) })], "after @0@");
}
function sStop(level){
  const z = startQ(true, s => s.id !== "novel"), { s, m, c, L, R } = z, n = R.z, x = n + pick([1, 2]), y = c + m * x;
  const good = s.below ? `It is ${YUs(s, Math.abs(y))} below zero up there: the line still makes sense` : `${cap(s.zero)} at ${XUs(s, n)}, so the line stops telling the truth there`;
  return MC(STO(z, { cat:"ss-stop", after:true, only:["start", "step", "rule", "zero", "past"], key:"stop" + s.id, q:`${s.say(m, c)} The equation is ${E_(L)}. Put in ${X_} = ${vs(x)} and it gives ${Y_} = ${vs(y)}. What does that mean?`, opts:[good, "There must be a mistake in the working", s.below ? "A temperature can’t be negative, so the line stops at 0" : `The ${nmY(s)} really is ${YUs(s, y)}`, "The graph should have been a curve"], whys:[null, `The working is right: ${NW(SS.subH(L, x))} = ${vs(y)}. Does the answer fit the story?`, s.below ? "A temperature can be below 0 °C. That is freezing weather." : `Can the ${nmY(s)} be less than nothing?`, "Every step is the same, so it is a straight line."], why:() => s.stop }));
}
function sJoin(level){
  const z = startQ(Math.random() < .5), { s, m, c } = z;
  return MC(STO(z, { cat:"ss-join", start:"step", stop:"step", only:["step"], only2:["start", "step", "join", "rule"], stepT:{ step:["Dots so far", `One dot for each whole number of ${s.x.u}.`] }, key:"join" + s.id, q:`${s.say(m, c)} Should the dots on the graph be joined?`, opts:[`Yes: ${X_} can be any number in between, like 2½`, `No: only whole numbers of ${s.x.u} make sense`, "Yes: dots on a graph are always joined", "No: dots in a straight line are never joined"], right:s.joined ? 0 : 1, keep:true, whys:[s.joined ? null : `What would 2½ ${s.x.u} mean here?`, s.joined ? `What about 2½ ${s.x.u}?` : null, "It depends on the story: does anything happen in between?", "It depends on the story: does anything happen in between?"], why:() => s.why }));
}
function sTemp(level){
  const q = { tab:3, kind:"temp" }, back = Math.random() < .5, C = back ? pick([5, 15, 25, 30, 35, -5]) : pick([5, 15, 25, 35, -5]), Fv = r6(C * 1.8 + 32), eq = E_(SS.derive(q).L, { x:"C", y:"F" }), O1 = LO(q, { cat:"ss-temp", after:true, start:"pair", only:["pair", "every", "swing", "step", "eq", "ints"], view:VS.temp });
  if(Math.random() < .3) return MC(Object.assign(O1, { only:["pair", "every", "twice", "swing", "eq"], key:"twice", q:"It is 20 °C today, and it was 10 °C yesterday. Is it twice as hot today?", opts:["No: in °F it is 68 against 50, and that isn’t twice", "Yes: 20 is twice 10", "Yes: twice as many degrees is twice the heat", "No: it is 20 times as hot"], whys:[null, "Read the same two days in °F: 50 °F and 68 °F. The answer can’t depend on the thermometer.", "The zeros of the two scales are in different places, so “twice” means nothing here.", "The temperature went up by 10 degrees."], why:() => "“Twice as much” only makes sense when 0 means nothing at all. 0 °C is just where water freezes: 32 °F on the other scale." }));
  if(back) return NUMQ(Object.assign(O1, { key:"tb", q:`${eq} changes °C to °F. It is ${vs(Fv)} °F in New York. What is that in °C?`, why:() => `Undo it: take away 32, then divide by 1.8. ${NW(`${vs(Fv)} − 32 = ${vs(r6(Fv - 32))}`)}, and ${NW(`${vs(r6(Fv - 32))} ÷ 1.8 = ${vs(C)}`)}.` }), [F(C, { unit:"°C", slips:slipL(C, [[r6(Fv * 1.8 + 32), "That changes °C to °F. Go the other way."], [rd(Fv / 1.8, 1), "Take away the 32 first: it was added last."], [rd(Fv / 1.8 - 32, 1), "Take away the 32 first, then divide."], [r6(Fv - 32), "Now divide by 1.8."]]) })]);
  return NUMQ(Object.assign(O1, { key:"tf", q:`${eq} changes °C to °F. What is ${vs(C)} °C in °F?`, why:() => `${NW(`1.8 × ${neg(C)} + 32 = ${vs(r6(1.8 * C))} + 32 = ${vs(Fv)}`)}.` }), [F(Fv, { unit:"°F", slips:slipL(Fv, [[r6(1.8 * C), "Don’t forget the start: add 32."], [r6((C + 32) * 1.8), "Multiply first, then add the 32."], [r6(C + 32), "Every 1 °C is 1.8 °F, so multiply first."]]) })]);
}
/* ---------- read, draw and write a line ---------- */
const readWhy = L => `It crosses the ${Y_}-axis at ${ratT(L.c)}, so ${NW(`${C_} = ${ratT(L.c)}`)}. From there it goes ${L.m.n < 0 ? "down" : "up"} ${vs(Math.abs(L.m.n))} for every ${vs(L.m.d)} across, so ${NW(`${M_} = ${ratH(L.m)}`)}. ${E_(L)}.`;
function sRead(level){
  const L = lineFor(level, { c:level !== "sweet" }), q = { tab:4, kind:"read", L }, o = LO(q, { cat:"ss-read", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, scn:level === "medium" || level === "spicy" ? { skip:["Xc"] } : null, stepT:{ start:["Find the start", `Where does the line cross the ${Y_}-axis?`], step:["Find the step", "From the start, go across and then up or down to a grid point on the line."] }, key:"read" + (L.m.n < 0 ? "d" : "u") + (L.m.d > 1 ? "f" : ""), q:"What is the equation of this line?", why:() => readWhy(L) });
  if(level === "sweet") return boxesQ(o, L); return EQNQ(o, L, eqSlips(L, SS.derive(q).xi != null && isInt(SS.derive(q).xi) ? [[LN(L.m, SS.derive(q).xi), "That is where it crosses the x-axis. The start is on the y-axis."]] : []));
}
function sDraw(level){
  const L = lineFor(level, {}, L => Math.abs(L.c.v) <= 5), flip = level !== "sweet" && L.c.n !== 0 && Math.random() < .5, gen = level === "spicy" && L.m.d <= 3 && Math.random() < .55, sg = v => v < 0 ? "−" : "+";
  /* the same line written another way: ax + by = c */
  const G1 = () => { const a = -L.m.n, b = L.m.d, k = L.c.v * b, s = a < 0 ? -1 : 1, co = (v, t) => (Math.abs(v) === 1 ? "" : vs(Math.abs(v))) + t; return `<span class="nw eqn">${co(a * s, X_)} ${sg(b * s)} ${co(b * s, Y_)} = ${vs(k * s)}</span>`; };
  return drawQ({ cat:"ss-draw", key:"draw" + (gen ? "g" : ""), q:`Draw the line ${gen ? G1() : E_(L, { flip })}: click two points it goes through.`, why:() => gen ? `Find two points that fit, or rearrange it: ${E_(L)}. It starts at ${NW(PT([0, L.c.v]))}, then goes ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}.` : `Start at ${NW(PT([0, L.c.v]))} on the ${Y_}-axis. Then the step: ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${L.m.n < 0 ? "down" : "up"}.` }, L, { slip:P => { const [a, b] = P; if(a[0] === b[0]) return ""; const mm = rat(b[1] - a[1], b[0] - a[0]), c = a[1] - mm.v * a[0]; return L.c.n && Math.abs(mm.v - L.c.v) < 1e-9 && Math.abs(c - L.m.v) < 1e-9 ? "The start and the step are the wrong way round." : ""; } });
}
function sTable(level){
  if(level === "spicy"){ const L = lineFor("medium", { c:true }, L => L.m.d <= 2), d = L.m.d, xs = pick([[1, 3, 4, 7], [2, 3, 5, 8], [1, 2, 5, 6]]).map(x => x * d), ys = xs.map(x => yOf(L, x)); if(ys.some(y => Math.abs(y) > 25)) return sTable(level);
    return EQNQ(LO({ tab:4, kind:"read", L }, { cat:"ss-table", after:true, start:"start", only:["start", "step", "eq"], view:VS.read, key:"tabg", q:`The points in this table are on a straight line. Look carefully at the ${X_} row. What is the equation?${tabQ(xs, ys)}`, why:() => `From the first pair to the last, ${X_} goes up ${vs(xs[3] - xs[0])} and ${Y_} goes ${ys[3] < ys[0] ? "down" : "up"} ${vs(Math.abs(ys[3] - ys[0]))}: ${NW(`${M_} = ${ratH(L.m)}`)}. Go back from ${NW(PT([xs[0], ys[0]]))} to ${X_} = 0 to find the start: ${ratT(L.c)}. ${E_(L)}.` }), L, eqSlips(L, [[LN(rat(ys[1] - ys[0], 1), L.c), "Look at how far x goes up as well: gradient = change in y ÷ change in x."], [LN(L.m, ys[0]), `${vs(ys[0])} goes with x = ${vs(xs[0])}. The start goes with x = 0.`]])); }
  const q = Object.assign(withSet("ss", { grad:level === "medium" ? "frac" : "whole", order:false }, () => tryQ(() => SS.makeTable(), q => level !== "sweet" || q.L.m.n > 0 && q.L.c.n > 0)), { tab:4, flip:false }), R = SS.derive(q), L = q.L, d = r6(L.m.v * R.dx), o = LO(q, { cat:"ss-table", start:"fill", stop:"same", only:["fill", "same", "zero", "join"], view:VS.table, stepT:{ fill:["The points", "Each pair in the table is one point."], same:["From one to the next", `Look at the ${Y_} row. What is it doing? And the ${X_} row?`] }, key:"tab", q:`What is the equation for this table?${tabQ(q.xs, R.rows.map(r => r[1]))}`, why:() => `When ${X_} = 0, ${Y_} = ${vs(L.c.v)}: that is the start. ${Y_} goes ${d < 0 ? "down" : "up"} ${vs(Math.abs(d))} for every ${vs(R.dx)} across, so ${NW(`${M_} = ${ratH(L.m)}`)}. ${E_(L)}.` });
  const sl = [[LN(rat(d, 1), L.c), `${Y_} changes by ${vs(d)}, but ${X_} goes up ${vs(R.dx)} each time. How much is that for every 1 across?`], [LN(L.m, R.rows[0][1]), `${vs(R.rows[0][1])} is the first number in the table, but it goes with x = ${vs(R.rows[0][0])}. The start goes with x = 0.`]];
  return level === "sweet" ? boxesQ(Object.assign(o, { q:o.q.replace("What is the equation for this table?", "Finish the equation for this table.") }), L, { c:[[R.rows[0][1], `That goes with x = ${vs(R.rows[0][0])}. The start goes with x = 0.`]] }) : EQNQ(o, L, eqSlips(L, sl));
}
function sOn(level){
  if(level === "sweet"){ const L = lineFor(level, {}, L => L.m.v > 1), x = pick([3, 4, 5, 6]), y = yOf(L, x); return NUMQ(LO({ tab:4, kind:"on", L, P:[x, y > 6 ? 6 : y] }, { cat:"ss-on", mq:null, key:"on1", q:`The line ${E_(L)} goes through the point ${NW(`(${x}, ?)`)}. What is the missing number?`, why:() => `Put ${X_} = ${x} into the equation: ${SS.subH(L, x)} = ${vs(y)}.` }), [F(y, { slips:slipL(y, [[r6(L.m.v + x + L.c.v), `${E_(L).replace(/<[^>]+>/g, "")}: the number with x is multiplied by it.`], [r6(L.m.v * x), "Don’t forget the start."], [r6((x + L.c.v) * L.m.v), "Multiply first, then add the start."]]) })], `${Y_} = @0@`); }
  const q = Object.assign(withSet("ss", { grad:"mix", order:true }, () => tryQ(() => SS.makeOn(), q => true)), { tab:4 }), R = SS.derive(q), [x, y] = q.P, L = ["y", "a", "b"], ok = R.ok ? "y" : R.d > 0 ? "a" : "b";
  return MC(LO(q, { cat:"ss-on", start:"sub", stop:"sub", only:["sub", "see"], view:VS.on, stepT:{ sub:["The point P", "No line yet. What does the equation give at P’s x?"] }, key:"on" + ok, q:`Is P${NW(PT(q.P))} on the line ${E_(q.L, { flip:q.flip })}?`, opts:["Yes, P is on the line", "No, P is above the line", "No, P is below the line"], right:L.indexOf(ok), keep:true, whys:L.map(k => k === ok ? null : `Put ${X_} = ${vs(x)} into the equation. What does it give for ${Y_}?`),
    why:() => `At ${X_} = ${vs(x)} the line is at ${SS.subH(q.L, x)} = ${vs(R.y)}, and P is at ${vs(y)}. ${R.ok ? "They match." : `So P is ${vs(Math.abs(R.d))} ${R.d > 0 ? "above" : "below"} the line.`}` }));
}
function sPick(level){
  const q = Object.assign(withSet("ss", { grad:level === "mild" ? "whole" : "mix", order:true }, () => SS.makePick()), { tab:4 }), R = SS.derive(q), L = q.L, W = { swap:l => `Line @ starts at ${ratT(l.L.c)}. The start is the number on its own: ${vs(L.c.v)}.`, neg:l => `Line @ starts in the right place, but it goes ${l.L.m.n < 0 ? "down" : "up"}.`, low:l => `Line @ is just as steep, but it starts at ${ratT(l.L.c)}.` };
  const w = (l, i) => { if(l.t === "ok") return null; const t = l.t === "swap" && sameL({ m:l.L.m, c:L.c }, l.L) ? `Line ${"ABCD"[i]} starts in the right place. Check how steep it is.` : W[l.t](l).replace("@", "ABCD"[i]); return t; };
  return MC(LO(q, { cat:"ss-pick", start:"pred", stop:"pred", only:["pred"], only2:["pred", "start", "step", "eq"], view:VS.pick, stepT:{ pred:["Four lines", "Where does each one start? Does it go up or down, and by how much?"] }, key:"pick", q:`Which line is ${E_(L, { flip:q.flip })}?`, opts:["A", "B", "C", "D"], right:"ABCD".indexOf(R.ok), keep:true, row:true, whys:q.list.map(w), why:() => `It has to cross the ${Y_}-axis at ${ratT(L.c)}, then go ${L.m.n < 0 ? "down" : "up"} ${ratT(absR(L.m))} for every 1 across. Only line ${R.ok} does both.` }));
}
function sHV(level){
  const hor = Math.random() < .5, v = level === "sweet" ? pick([2, 3, 4, 5, 6, 7]) : pick([-5, -4, -3, -2, 2, 3, 4, 5]), L = hor ? LN(0, v) : UP(v), other = hor ? UP(v) : LN(0, v), W = hor ? "horizontal" : "vertical";
  const why = () => hor ? `Every point on it has a height of ${vs(v)}, whatever ${X_} is: ${NW(PT([0, v]))}, ${NW(PT([1, v]))}, ${NW(PT([2, v]))}… So it is ${E_(L)}.` : `Every point on it is ${vs(v)} along, whatever ${Y_} is: ${NW(PT([v, 0]))}, ${NW(PT([v, 1]))}, ${NW(PT([v, 2]))}… So it is ${E_(L)}.`;
  const sl = [[other, `Read a few points on the line. Which number stays the same, ${NW("x or y")}?`]].concat(hor ? [[LN(v, 0), "The line doesn’t go up at all."]] : [[LN(v, 0), "That line slopes. This one stands straight up."]]);
  if(level === "sweet"){ const q = { tab:1, kind:"chart", op:hor ? "y" : "x", v }; return MC(LO(q, { cat:"ss-hv", start:"eq", stop:"eq", only:["eq"], only2:["chart", "all", "step", "eq"], scn:{ skip:["lab"] }, view:VS.chart, stepT:{ eq:["Points on a line", "Read a few of the points. Which number stays the same?"] }, key:"hv" + (hor ? "h" : "v"), q:"What is the equation of this line?", opts:[E_(L), E_(other), E_(LN(v, 0)), `<span class="nw eqn">${X_} + ${Y_} = ${v}</span>`], whys:[null, `Every point has the same ${hor ? Y_ : X_}, not the same ${hor ? X_ : Y_}.`, `That line slopes: up ${v} for every 1 across.`, `Try a point: ${NW(PT(hor ? [1, v] : [v, 1]))} adds to ${v + 1}.`], two:true, why })); }
  if(level === "mild" || Math.random() < .4) return EQNQ({ cat:"ss-hv", key:"hve" + (hor ? "h" : "v"), pic:planeSVG({ win:[-6, 6, -6, 6], sq:22, lines:[{ L, c:PLN.teal, sw:3.2 }], aria:`A ${W} line` }), q:"What is the equation of this line?", why }, L, sl);
  const P = hor ? [pick([-4, -3, 3, 4, 6]), v] : [v, pick([-4, -3, 3, 4, 6].filter(z => z !== v))];
  return EQNQ({ cat:"ss-hv", key:"hvp" + (hor ? "h" : "v"), q:`A ${W} line goes through ${NW(PT(P))}. What is its equation?`, why:() => hor ? `A horizontal line keeps the same height. Every point on it has ${Y_} = ${vs(v)}, so it is ${E_(L)}.` : `A vertical line stands straight up. Every point on it has ${X_} = ${vs(v)}, so it is ${E_(L)}.` }, L, [[hor ? UP(P[0]) : LN(0, P[1]), `That line does go through the point, but it is ${hor ? "vertical" : "horizontal"}.`], [other, `Does it go through ${PT(P)}? Which number stays the same on a ${W} line?`]]);
}
function sEqn2(level){
  if(Math.random() < .5){ const S1 = [["A taxi charges a fixed amount to get in, then the same for every kilometre.", "km", "kilometre", [[3, 5], [2, 6], [3, 4]], "to get in"], ["An electrician charges a fee to visit, then the same for every hour.", "hours", "hour", [[80, 60], [90, 70], [95, 85]], "to visit"], ["A printer charges a fixed amount to set up, then the same for every shirt.", "shirts", "shirt", [[8, 30], [6, 45], [12, 40]], "to set up"]], [t, u, one, mc, w] = pick(S1), [m, c] = pick(mc), [a, b] = u === "hours" ? pick([[2, 5], [1, 4], [2, 4]]) : u === "km" ? pick([[4, 9], [5, 12], [6, 10]]) : pick([[10, 25], [5, 20], [10, 30]]), L = LN(m, c), ya = c + m * a, yb = c + m * b;
    return EQNQ({ cat:"ss-pts", calc:true, key:"pts" + one, q:`${t} ${a} ${u} cost${u === "km" ? "s" : u === "hours" ? "" : ""} ${money(ya)}, and ${b} ${u} cost${u === "km" ? "s" : ""} ${money(yb)}. Write an equation for the cost, ${Y_} dollars, of ${X_} ${u}.`, why:() => `${b - a} more ${u} cost ${money(yb - ya)} more: ${NW(`${vs(yb - ya)} ÷ ${b - a} = ${vs(m)}`)} for each ${one}. Take ${a} lots of ${money(m)} from ${money(ya)} and ${money(c)} is left: the cost ${w}. ${E_(L)}.` }, L, eqSlips(L, [[LN(rat(ya, a), 0), `That shares the whole ${money(ya)} over ${a} ${u}, but part of it is the fixed amount.`], [LN(rat(yb, b), 0), `That shares the whole ${money(yb)} over ${b} ${u}, but part of it is the fixed amount.`], [LN(m, ya), `${money(ya)} is for ${a} ${u}. What is the cost before any?`]])); }
  const L = lineFor("medium", { c:true }, L => L.m.d <= 3), xs = pick([[1, 3], [2, 5], [-1, 2], [-2, 1], [1, 4]]).map(x => x * L.m.d), P = xs.map(x => [x, yOf(L, x)]); if(P.some(p => Math.abs(p[1]) > 14)) return sEqn2(level);
  return EQNQ(LO({ tab:4, kind:"read", L }, { cat:"ss-pts", after:true, start:"start", only:["start", "step", "eq", "chk"], view:VS.read, key:"pts", q:`A line goes through ${NW(PT(P[0]))} and ${NW(PT(P[1]))}. What is its equation?`, why:() => `The gradient is ${NW(`${FR(vs(r6(P[1][1] - P[0][1])), vs(r6(P[1][0] - P[0][0])))} = ${ratH(L.m)}`)}. Put ${NW(PT(P[0]))} into ${NW(`${Y_} = ${ratH(L.m)}${X_} + ${C_}`)}: ${C_} is ${ratT(L.c)}. ${E_(L)}.` }), L, eqSlips(L, [[LN(L.m, P[0][1]), `${vs(P[0][1])} goes with x = ${vs(P[0][0])}. The start goes with x = 0.`]]));
}
/* ---------- spot the mistake ---------- */
function sMis(level){
  const who = pick(PEOPLE), k = pick(level === "mild" ? ["swap", "flat", "dbl", "down"] : level === "medium" ? ["swap", "step2", "dbl", "xint", "down"] : ["step2", "xint", "past", "dbl"]), end = "What is wrong with that?";
  if(k === "swap"){ const z = startQ(false, s => s.id === "taxi" || s.id === "plant" || s.id === "save"), { s, m, c, L } = z, B = LN(c, m); return MC(STO(z, { cat:"ss-mis", stop:"step", key:"mswap", q:`${s.say(m, c)} ${CLAIM(who, `“The equation is ${E_(B)}.”`)} ${end}`, opts:["The start and the step are the wrong way round", "It should have a minus sign", "The two numbers should be added together", "Nothing: that is right"], whys:[null, "This story goes up.", `Then every ${s.x.one} would add the start again.`, `Try ${X_} = 0. Does it give ${YUs(s, c)}?`], why:() => `The ${vs(m)} happens for every ${s.x.one}, so it goes with ${X_}. The ${vs(c)} happens once. ${E_(L)}.` })); }
  if(k === "dbl"){ const z = startQ(false), { s, m, c } = z, a = z.R.a, y = c + m * a; return MC(STO(z, { cat:"ss-mis", stop:"step", only:["start", "step", "rule", "dbl"], key:"mdbl", q:`${s.say(m, c)} ${CLAIM(who, `“${XUs(s, a)}: ${YUs(s, y)}. So ${XUs(s, 2 * a)}: ${YUs(s, 2 * y)}.”`)} ${end}`, opts:["That doubles the start as well, and the start is there only once", `It should be ${a} more, not twice as much`, "Doubling only works for lines that go down", "Nothing: that is right"], whys:[null, `Every ${s.x.one} adds ${YUs(s, m)}, not 1.`, "It works when the line goes through (0, 0), up or down.", `Work it out: the start, and ${2 * a} steps of ${YUs(s, m)}.`], why:() => `The start is ${YUs(s, c)} and ${2 * a} steps are ${YUs(s, 2 * a * m)}, so it is ${YUs(s, c + 2 * a * m)}.` })); }
  if(k === "flat"){ const v = pick([3, 4, -2, 5]); return MC({ cat:"ss-mis", key:"mflat", pic:planeSVG({ win:[-6, 6, -6, 6], sq:21, lines:[{ L:UP(v), c:PLN.teal, sw:3.2 }], aria:"A vertical line" }), q:`${CLAIM(who, `“This line is ${E_(LN(0, v))}, because it is a straight up line at ${vs(v)}.”`)} ${end}`, opts:[`Every point on it has ${X_} = ${vs(v)}, so it is ${E_(UP(v))}`, `It should be ${E_(LN(v, 0))}`, "A vertical line has no equation", "Nothing: that is right"], whys:[null, "That line slopes, and goes through (0, 0).", `It has no gradient, but it does have an equation: what is the same at every point?`, `Read two points on the line. Is it ${NW("y")} that stays the same?`], why:() => `Read the points: ${NW(PT([v, 0]))}, ${NW(PT([v, 1]))}, ${NW(PT([v, 2]))}. It is ${X_} that stays the same. ${E_(LN(0, v))} is a horizontal line.` }); }
  if(k === "down"){ const L = lineFor("mild", { c:true }, L => L.m.n < 0 && Math.abs(L.m.v) !== Math.abs(L.c.v)), q = { tab:4, kind:"read", L }; return MC(LO(q, { cat:"ss-mis", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, stepT:{ start:["Find the start", `Where does the line cross the ${Y_}-axis?`], step:["Find the step", "From the start, go across, then to the line."] }, key:"mdown", q:`${CLAIM(who, `“This line is ${E_(LN(-L.m.v, L.c))}.”`)} ${end}`, opts:["The line goes down from left to right, so its gradient is negative", "The start is wrong", "The gradient should be run ÷ rise", "Nothing: that is right"], whys:[null, `It does cross the ${Y_}-axis at ${ratT(L.c)}.`, "The gradient is rise ÷ run.", "Read it from left to right: does it go up?"], why:() => `The start is right. It goes down ${vs(Math.abs(L.m.v))} for every 1 across, so the equation is ${E_(L)}.` })); }
  if(k === "xint"){ const L = lineFor("mild", { c:true }, L => isInt(L.c.v / L.m.v) && Math.abs(L.c.v / L.m.v) <= 5 && Math.abs(L.m.v) !== 1), xi = r6(-L.c.v / L.m.v), q = { tab:4, kind:"read", L }; return MC(LO(q, { cat:"ss-mis", start:"start", stop:"step", only:["start", "step", "eq", "chk"], view:VS.read, scn:{ skip:["Xc"] }, stepT:{ start:["The line", "Which axis is the start on?"], step:["The step", "From the start, go across, then to the line."] }, key:"mxint", q:`${CLAIM(who, `“It crosses at ${vs(xi)} and its gradient is ${vs(L.m.v)}, so it is ${E_(LN(L.m, xi))}.”`)} ${end}`, opts:[`${vs(xi)} is on the ${X_}-axis. The start is on the ${Y_}-axis`, "The gradient has the wrong sign", "The two numbers are the wrong way round", "Nothing: that is right"], whys:[null, "The gradient is right.", `Try ${X_} = 0 in the equation. Where should the line be?`, `Try ${X_} = 0 in the equation. Is the line there?`], why:() => `The start is where ${X_} = 0: at ${vs(L.c.v)} on the ${Y_}-axis. ${E_(L)}.` })); }
  if(k === "past"){ const z = startQ(true, s => !s.below), { s, m, c, L, R } = z; const x = R.z + 2; return MC(STO(z, { cat:"ss-mis", after:true, only:["start", "step", "rule", "zero", "past"], key:"mpast", q:`${s.say(m, c)} ${CLAIM(who, `“${E_(L)}, so after ${XUs(s, x)} the ${nmY(s)} is ${YUs(s, c + m * x)}.”`)} ${end}`, opts:[`The working is right, but the model only lasts until ${XUs(s, R.z)}`, "The equation is wrong", "The working is wrong", "Nothing: that is right"], whys:[null, "The start and the step are both right.", `${NW(SS.subH(L, x))} is ${vs(c + m * x)}. Does it fit the story?`, "Can that happen?"], why:() => `At ${XUs(s, R.z)}, ${s.zero}. ${s.stop}` })); }
  /* step2: the table goes up in 2s */
  const q = Object.assign(withSet("ss", { grad:"frac", order:false }, () => SS.makeTable()), { tab:4, flip:false }), R = SS.derive(q), L = q.L, d = r6(L.m.v * R.dx);
  return MC(LO(q, { cat:"ss-mis", start:"fill", stop:"same", only:["fill", "same", "zero", "join"], view:VS.table, stepT:{ fill:["The points", "Each pair in the table is one point."], same:["From one to the next", "How far across, and how far up or down?"] }, key:"mstep2", q:`${tabQ(q.xs, R.rows.map(r => r[1]))}${CLAIM(who, `“${Y_} goes ${d < 0 ? "down" : "up"} ${vs(Math.abs(d))} each time, so the gradient is ${vs(d)}.”`)} ${end}`, opts:[`${X_} goes up ${R.dx} each time, so share the ${vs(Math.abs(d))} over ${R.dx}`, `The gradient is ${vs(R.rows[0][1])}, the first number in the table`, "The points aren’t on a straight line", "Nothing: that is right"], whys:[null, "The gradient is how much y changes for every 1 across.", "Every step is the same, so they are.", `Look at the ${X_} row as well.`], why:() => `The gradient is for every 1 across: ${NW(`${M_} = ${FR(vs(d), vs(R.dx))}${R.dx === L.m.d ? "" : ` = ${ratH(L.m)}`}`)}.` }));
}
/* =====================================================================
   PARALLEL AND PERPENDICULAR — the same step means the same gap for ever;
   a quarter turn swaps the run and the rise and changes one sign.
   ===================================================================== */
const parQ = (level, ok) => withSet("ss", { grad:GRADSET[level], order:false }, () => tryQ(() => Object.assign(SS.makePar(), { tab:5 }), q => (level !== "sweet" || q.A.m.n > 0) && (!ok || ok(q)))), perpQ = (level, ok) => withSet("ss", { grad:level === "sweet" ? "whole" : "mix" }, () => tryQ(() => Object.assign(SS.makePerp(), { tab:5 }), q => Math.abs(q.A.m.v) !== 1 && (!ok || ok(q)))), kindQ = (level, ok) => withSet("ss", { grad:"mix", order:level !== "sweet" && level !== "mild" }, () => tryQ(() => Object.assign(SS.makeKind(), { tab:5 }), q => !ok || ok(q)));
const invN = m => rat(-m.d * Math.sign(m.n), Math.abs(m.n)), invP = m => rat(m.d * Math.sign(m.n), Math.abs(m.n)), negR = m => rat(-m.n, m.d), mulT = (a, b) => NW(`${ratH(a)} × ${b.n < 0 ? `(${ratH(b)})` : ratH(b)} = ${ratH(rat(a.n * b.n, a.d * b.d))}`);
const PO = (q, o) => LO(q, Object.assign({ view:VS.par }, o));
/* ---------- the gradient of a parallel line, and the gap ---------- */
function pParG(level){
  if(level === "sweet"){ const q = parQ(level), m = q.A.m.v; return NUMQ(PO(q, { cat:"pp-par", calc:false, start:"pred", stop:"pred", only:["pred"], only2:["pred", "gap", "same"], scn:{ skip:["labB"] }, stepT:{ pred:["Two parallel lines", "They never meet, however far they go."] }, key:"parg", q:`The two lines are parallel. The green one is ${E_(q.A)}. What is the gradient of the purple one?`, why:() => `Parallel lines go up by the same step, so they have the same gradient: ${vs(m)}.` }), [F(m, { slips:slipL(m, [[q.A.c.v, `That is where the green line crosses the ${Y_}-axis.`], [q.B.c.v, `That is where the purple line crosses the ${Y_}-axis.`], [-m, "They would cross: one would go up and the other down."], [r6(1 / m), "Count how far up for every 1 across."]]) })], `${M_} = @0@`); }
  const L = lineFor(level === "mild" ? "mild" : "medium", { c:true }, L => Math.abs(L.m.v) !== Math.abs(L.c.v)); return NUMQ({ cat:"pp-par", calc:false, key:"parf", q:`A line is parallel to ${E_(L, { flip:true })}. What is its gradient?`, why:() => `The gradient is the number with ${X_}, wherever it is written: ${ratH(L.m)}. Parallel lines have the same one.` }, [F(L.m.v, { frac:L.m.d > 1, slips:slipL(L.m.v, [[L.c.v, `That is the start: the number on its own. The gradient is the number with x.`], [-L.m.v, "Look at the sign in front of the number with x."], [-1 / L.m.v, "That is the gradient of a perpendicular line."]]) })], `${M_} = @0@`);
}
function pGap(level){
  if(level === "sweet"){ const q = parQ(level); return MC(PO(q, { cat:"pp-gap", start:"pred", stop:"pred", only:["pred"], only2:["pred", "gap", "same"], stepT:{ pred:["Two parallel lines", "Measure straight up from one line to the other. Try it in a few places."] }, key:"gap1", q:`Measure the gap straight up from the purple line to the green one. What happens to the gap as you go to the right?`, opts:["It stays the same", "It gets bigger", "It gets smaller", "It depends how far you go"], whys:[null, "The green line would have to be steeper.", "The green line would have to be less steep.", "Try two places a long way apart."], why:() => `Both lines go up ${ratT(q.A.m)} for every 1 across, so neither one catches up. The gap is always ${vs(q.A.c.v - q.B.c.v)}.` })); }
  if(level === "spicy"){ const m = pick([1, 2, 3]), d = pick([.1, .2]), g = pick([2, 3, 4, 5]), lo = -1, x = r6(g / d); return NUMQ({ cat:"pp-gap", key:"near", q:`${E_(LN(m, lo + g))} and ${E_(LN(r6(m + d), lo)).replace(ratH(rat(m + d, 1)), vs(r6(m + d)))} look parallel, but they aren’t. Where do they meet?`.replace(eqH(LN(r6(m + d), lo)), `<span class="nw eqn">${Y_} = ${vs(r6(m + d))}${X_} − 1</span>`), why:() => `At ${X_} = 0 the gap is ${vs(g)}. Every 1 across closes it by ${vs(d)}: ${NW(`${vs(g)} ÷ ${vs(d)} = ${vs(x)}`)}.` }, [F(x, { slips:slipL(x, [[r6(g * d), "Turn it round: how many lots of the difference fit into the gap?"], [g, "That is the gap at x = 0. How fast does it close?"], [r6((lo + g + lo) / d), "The gap at x = 0 is the difference between the two starts."]]) })], `${X_} = @0@`); }
  const q = parQ(level === "mild" ? "mild" : "medium", q => q.B.c.v < 0 && q.A.c.v > 0 && q.A.c.v !== -q.B.c.v), g = q.A.c.v - q.B.c.v;
  return NUMQ(PO(q, { cat:"pp-gap", start:"pred", stop:"pred", only:["pred"], only2:["pred", "gap", "same"], stepT:{ pred:["Two parallel lines", "Straight up from one line to the other, anywhere you like."] }, key:"gap2", q:`How far is it straight up from the purple line to the green one, at ${X_} = 50?`, why:() => `The gap is the same everywhere, so measure it at ${X_} = 0: from ${vs(q.B.c.v)} up to ${vs(q.A.c.v)} is ${vs(g)}.` }), [F(g, { unit:"units", slips:slipL(g, [[Math.abs(q.A.c.v + q.B.c.v), `From ${vs(q.B.c.v)} up to ${vs(q.A.c.v)} goes through 0: count both parts.`], [r6(g * 50), "Do the lines get further apart?"], [r6(50 * q.A.m.v + q.A.c.v), "That is how high the green line is. How far below it is the purple one?"]]) })]);
}
/* ---------- which line? ---------- */
function pPick(level){
  const perp = level === "mild" && Math.random() < .5, L = lineFor(level === "sweet" ? "sweet" : "mild", { c:true }, L => Math.abs(L.m.v) !== 1 && Math.abs(L.m.v) !== Math.abs(L.c.v)), m = L.m, c = L.c.v, c2 = pick([-5, -3, -1, 2, 4, 6].filter(z => z !== c)), flip = level === "sweet" ? false : Math.random() < .5, e = (l, f) => E_(l, { flip:f && flip });
  if(perp) return MC({ cat:"pp-perp", key:"pickx", q:`Which line is perpendicular to ${E_(L)}?`, opts:[e(LN(perpOf(m), c2), true), e(LN(negR(m), c)), e(LN(invP(m), c2)), e(LN(m, c2))], whys:[null, "Only the sign has changed. Turn the gradient upside down as well.", "It is upside down, but the sign has to change as well.", "The same gradient makes it parallel."], two:true, why:() => `Upside down, with the sign changed: ${mulT(m, perpOf(m))}.` });
  const up = c2 > c, q = { tab:5, kind:"par", A:up ? LN(m, c2) : L, B:up ? L : LN(m, c2) }; return MC(PO(q, { cat:"pp-par", after:true, only:["pred", "gap", "same"], key:"pickp", q:`Which line is parallel to ${E_(L)}?`, opts:[e(LN(m, c2), true), e(LN(negR(m), c2)), e(LN(c, m)), e(LN(perpOf(m), c))], whys:[null, "That one goes the other way, so they cross.", `That one has the same two numbers, but its gradient is ${vs(c)}.`, "The same start only means they cross at that point."], two:true, why:() => `Parallel lines have the same gradient. The number with ${X_} has to be ${vs(m.v)}; the start can be anything else.` }));
}
/* ---------- horizontal and vertical ---------- */
function pHV(level){
  const v = pick([2, 3, 4, 5, -2, -3]), w = pick([1, 6, -1, -4]);
  if(level === "sweet"){ const h = Math.random() < .5, A = h ? LN(0, v) : UP(v), B = h ? LN(0, w) : UP(w); return MC({ cat:"pp-hv", key:"hv1", q:`Which line is parallel to ${E_(A)}?`, opts:[E_(B), E_(h ? UP(v) : LN(0, v)), E_(LN(v, 0)), E_(LN(1, v))], whys:[null, `One of them is horizontal and the other is vertical.`, "That line slopes.", "That line slopes."], two:true, why:() => h ? `${E_(A)} is horizontal: every point is at the same height. So is ${E_(B)}.` : `${E_(A)} is vertical: every point is the same distance along. So is ${E_(B)}.` }); }
  if(level === "mild"){ const k = pick(["perp", "par", "perp"]), a = UP(v), b = k === "perp" ? LN(0, w) : UP(w), L = ["par", "perp", "no"]; return MC({ cat:"pp-hv", key:"hv2" + k, pic:null, q:`Are ${E_(a)} and ${E_(b)} parallel, perpendicular or neither?`, opts:["Parallel", "Perpendicular", "Neither"], right:L.indexOf(k), keep:true, row:true, whys:L.map(z => z === k ? null : "Sketch them. Which one is horizontal, and which one is vertical?"), why:() => k === "perp" ? `${E_(a)} is vertical and ${E_(b)} is horizontal, so they meet at a right angle. A vertical line has no gradient, so there is nothing to multiply here.` : `Both are vertical: every point on one is ${vs(v)} along, and on the other ${vs(w)} along. They never meet.` }); }
  const P = [pick([-4, -2, 3, 5]), pick([-3, 1, 4, 6])], up = Math.random() < .5, A = up ? LN(0, v) : UP(v), rel = pick(["parallel", "perpendicular"]), L = (rel === "parallel") === up ? LN(0, P[1]) : UP(P[0]), oth = (rel === "parallel") === up ? UP(P[0]) : LN(0, P[1]);
  return EQNQ({ cat:"pp-hv", key:"hv3", q:`What is the equation of the line through ${NW(PT(P))} that is ${rel} to ${E_(A)}?`, why:() => `${E_(A)} is ${up ? "horizontal" : "vertical"}, so the new line is ${L.k ? "vertical" : "horizontal"}. Every point on it has ${L.k ? `${X_} = ${vs(P[0])}` : `${Y_} = ${vs(P[1])}`}: ${E_(L)}.` }, L, [[oth, `That line goes through the point, but it is ${rel === "parallel" ? "perpendicular" : "parallel"} to ${plainT(E_(A))}.`], [L.k ? LN(0, P[0]) : UP(P[1]), "Which number stays the same on the new line?"]]);
}
/* ---------- parallel, perpendicular or neither ---------- */
function pKind(level){
  const want = level === "sweet" ? pick(["par", "perp", "no"]) : null, q = kindQ(level, q => { const R = SS.derive(q); return (level !== "sweet" || R.ok === want && Math.abs(q.A.m.v) !== 1 && q.t !== "flipped") && (level !== "sweet" && level !== "mild" || q.A.m.d === 1); }), R = SS.derive(q), L = ["par", "perp", "no"], a = E_(q.A), b = E_(q.B, { flip:q.flipB });
  const why = () => R.ok === "par" ? `Both gradients are ${ratH(q.A.m)}. The same gradient means parallel.` : R.ok === "perp" ? `${mulT(q.A.m, q.B.m)}. A product of −1 means perpendicular.` : `The gradients are ${ratH(q.A.m)} and ${ratH(q.B.m)}. They aren’t the same, and ${mulT(q.A.m, q.B.m)}, not −1.`;
  const w = { par:"Parallel lines have the same gradient. Compare the numbers with x.", perp:q.t === "flipped" ? "One is the other upside down, but the sign has to change as well." : q.t === "minus" ? "Only the sign has changed. One has to be upside down as well." : "Multiply the two gradients. Is it −1?", no:"Compare the two gradients, then multiply them." };
  const O1 = { cat:"pp-kind", view:VS.kind, key:"kind" + R.ok, q:`Are ${a} and ${b} parallel, perpendicular or neither?`, opts:["Parallel", "Perpendicular", "Neither"], right:L.indexOf(R.ok), keep:true, row:true, whys:L.map(z => z === R.ok ? null : w[z]), why };
  return MC(LO(q, Object.assign(O1, level === "sweet" ? { start:"see", stop:"see", only:["see"], only2:["grad", "test", "see"], scn:{ skip:["ra"] }, stepT:{ see:["The two lines", "How far up or down does each one go for every 1 across?"] } } : { after:true, start:"grad", only:["grad", "test", "see"] })));
}
function pSortP(level){
  const A = lineFor(level === "sweet" ? "sweet" : level === "mild" ? "mild" : "medium", { c:true }, L => Math.abs(L.m.v) !== 1 && L.m.d * Math.abs(L.m.n) <= 6), m = A.m, cs = shuffle([-5, -4, -3, -2, 1, 2, 3, 4, 5, 6].filter(z => z !== A.c.v)), fl = level === "sweet" ? () => false : () => Math.random() < .4, R0 = [[LN(m, cs[0]), "par"], [LN(perpOf(m), cs[1]), "perp"], [LN(invP(m), cs[2]), "no"]].concat(level === "sweet" ? [] : [[LN(negR(m), cs[3]), "no"]]);
  return SORTQ({ cat:"pp-sort", key:"sort", q:`Compare each line with ${E_(A)}.`, nudge:"The same gradient is parallel. Upside down with the sign changed is perpendicular.", why:() => `The gradient of the first line is ${ratH(m)}. Parallel: ${ratH(m)} again. Perpendicular: ${ratH(perpOf(m))}, because ${mulT(m, perpOf(m))}. Anything else is neither.` }, R0.map(([l, a]) => [E_(l, { flip:fl() }), a]), [["par", "Parallel"], ["perp", "Perpendicular"], ["no", "Neither"]]);
}
/* ---------- a quarter turn ---------- */
function pTurn(level){
  const q = perpQ("sweet"), R = SS.derive(q), m = q.A.m;
  return MC(LO(q, { cat:"pp-perp", start:"tri", stop:"turn", only:["tri", "turn"], only2:["tri", "turn", "mult"], scn:{ skip:["labB"] }, view:VS.perp, stepT:{ turn:["A quarter turn", "The triangle turns with the line. Where are its two sides now?"] }, key:"turn", q:"The line and its triangle turn a quarter turn. What happens to the run and the rise?", opts:["They swap places, and one of them changes sign", "They swap places, and nothing changes sign", "They stay as they are", "They both change sign"], whys:[null, "Then both lines would go up from left to right.", "The side that went across now goes up.", "Then the gradient would stay the same."], why:() => `What went ${vs(m.d)} across now goes ${vs(m.d)} up, and what went ${vs(Math.abs(m.n))} ${m.n < 0 ? "down" : "up"} now goes across. The gradient ${ratH(m)} becomes ${ratH(R.B.m)}.` }));
}
function pPerpG(level){
  const q = perpQ(level, q => level === "sweet" ? q.A.m.n > 0 : level === "mild" ? q.A.m.d === 1 || Math.abs(q.A.m.n) === 1 : q.A.m.d > 1 && Math.abs(q.A.m.n) > 1), R = SS.derive(q), m = q.A.m, p = R.B.m, sl = slipL(p.v, [[m.v, "The same gradient makes a parallel line."], [-m.v, "The sign has changed. Turn it upside down as well: the rise and the run swap places."], [r6(1 / m.v), "It is upside down. The sign has to change as well."]]);
  if(level === "medium" || level === "spicy") return NUMQ(LO(q, { cat:"pp-perp", after:true, calc:false, only:["tri", "turn", "mult"], view:VS.perp, key:"perpg", q:`A line is perpendicular to ${E_(q.A)}. What is its gradient?`, why:() => `The rise and the run swap places, and one of them changes sign: ${ratH(p)}. Check: ${mulT(m, p)}.` }), [F(p.v, { frac:true, slips:sl })], `${M_} = @0@`);
  return NUMQ(LO(q, { cat:"pp-perp", calc:false, start:"tri", stop:level === "sweet" ? "turn" : "tri", only:["tri", "turn", "mult"], scn:{ skip:["labB"] }, view:VS.perp, stepT:{ tri:["A triangle on the line", `Its gradient is ${ratT(m)}. Now picture a quarter turn.`], turn:["A quarter turn", "What are the rise and the run of the new triangle? Does it go up or down?"] }, key:"perpg", q:`What is the gradient of a line perpendicular to this one?`, why:() => `The rise and the run swap places, and one of them changes sign: ${ratH(p)}. Check: ${mulT(m, p)}.` }), [F(p.v, { frac:true, slips:sl })], `${M_} = @0@`);
}
/* ---------- through a point ---------- */
const drawP = (level, rel) => {
  const A = lineFor(rel === "perp" ? "mild" : level, {}, L => Math.abs(L.m.v) <= 3 && Math.abs(L.m.v) !== (rel === "perp" ? 1 : 0) && Math.abs(L.c.v) <= 4), m = rel === "par" ? A.m : perpOf(A.m), P = tryQ(() => [rnd(-3, 3), rnd(-3, 3)], p => { const off = Math.abs(yOf(A, p[0]) - p[1]); return off >= 2 && [1, -1].some(k => Math.abs(p[0] + k * m.d) <= 6 && Math.abs(p[1] + k * m.n) <= 6); }), L = LN(m, rat(P[1] * m.d - m.n * P[0], m.d)), w = rel === "par" ? "parallel" : "perpendicular";
  return drawQ({ cat:"pp-draw", key:"draw" + rel, q:`Draw the line through P that is ${w} to ${E_(A)}. Click one more point on it.`, why:() => rel === "par" ? `Use the same step: from P, ${vs(m.d)} across and ${vs(Math.abs(m.n))} ${m.n < 0 ? "down" : "up"}.` : `${E_(A)} goes ${vs(A.m.d)} across and ${vs(Math.abs(A.m.n))} ${A.m.n < 0 ? "down" : "up"}. Swap them and change one sign: from P, ${vs(m.d)} across and ${vs(Math.abs(m.n))} ${m.n < 0 ? "down" : "up"}.` }, L, { from:P, names:["one more point"], plane:{ lines:[{ L:A, c:PLN.teal }], pts:[[P[0], P[1], "P", PLN.purple]] }, slip:Z => { const [a, b] = Z; if(a[0] === b[0]) return "That line stands straight up."; const g = (b[1] - a[1]) / (b[0] - a[0]); if(Math.abs(g - A.m.v) < 1e-9) return "That line is parallel to it."; if(Math.abs(g * A.m.v + 1) < 1e-9) return "That line is perpendicular to it."; if(rel === "perp" && Math.abs(g * A.m.v - 1) < 1e-9) return "The run and the rise have swapped. One of them has to change sign as well."; if(Math.abs(g + A.m.v) < 1e-9) return "It is just as steep, but it goes the other way."; return ""; } });
};
const pDrawP = level => drawP(level, "par"), pDrawX = level => drawP(level, "perp");
function eqnQ(level, rel){ return withSet("ss", { grad:"mix", order:false }, () => tryQ(() => Object.assign(SS.makeEqn(), { tab:5 }), q => q.rel === rel && (level !== "mild" || q.A.m.d === 1) && (rel !== "perp" || Math.abs(q.A.m.v) !== 1))); }
function eqnItem(level, rel){
  const q = eqnQ(level, rel), R = SS.derive(q), L = R.B, m = L.m, [x, y] = q.P, w = rel === "par" ? "parallel" : "perpendicular", c = L.c.v, gen = level === "spicy" && rel === "par" && Math.random() < .5;
  const sl = [[q.A, "That is the line you were given. Does it go through P?"], [LN(m, y), `${vs(y)} is P’s height, at x = ${vs(x)}. The start is where x = 0.`], [LN(m, q.A.c), `The gradient is right. But does it go through ${PT(q.P)}?`]].concat(rel === "perp" ? [[LN(q.A.m, r6(y - q.A.m.v * x)), "That line is parallel. It should be perpendicular."], [LN(invP(q.A.m), rat((y - x / q.A.m.v) * q.A.m.n, q.A.m.n)), "The sign of the gradient has to change as well."]] : [[LN(perpOf(q.A.m), rat((y + x / q.A.m.v) * q.A.m.n, q.A.m.n)), "That line is perpendicular. It should be parallel."]]);
  return EQNQ(LO(q, { cat:rel === "par" ? "pp-eqp" : "pp-eqx", start:"see", stop:"start", only:["see", "grad", "start", "eq"], view:VS.eqn, stepT:{ see:["What we know", "A line needs a step and a start. Which one do we know already?"], grad:["The step", rel === "par" ? "Parallel lines have the same gradient." : "Perpendicular: the rise and the run swap places, and one of them changes sign."], start:["The start", `Step from P back to the ${Y_}-axis. How high are you there?`] }, key:"eq" + rel, q:`What is the equation of the line through P${NW(PT(q.P))} that is ${w} to ${E_(q.A)}?`, why:() => `The gradient is ${ratH(m)}. ${NW(`${Y_} = ${Math.abs(m.v) === 1 ? (m.v < 0 ? "−" : "") : ratH(m)}${X_} + ${C_}`)} has to fit ${NW(PT(q.P))}: ${NW(`${vs(y)} = ${m.v < 0 ? "−" : ""}${Math.abs(m.v) === 1 ? "" : ratH(absR(m)) + " × "}${neg(x)} + ${C_}`)}, so ${NW(`${C_} = ${ratT(L.c)}`)}. ${E_(L)}.` }), L, eqSlips(L, sl));
}
function pEqnP(level){
  if(level === "sweet"){ const q = parQ(level, q => q.B.c.v !== 0), L = q.B; return boxesQ(PO(q, { cat:"pp-eqp", start:"pred", stop:"pred", only:["pred"], only2:["pred", "gap", "same"], scn:{ skip:["labB"] }, stepT:{ pred:["Two parallel lines", `The green line is ${E_(q.A)}. Where does the purple one start?`] }, key:"eqs", q:`The purple line is parallel to ${E_(q.A)}. It crosses the ${Y_}-axis at ${vs(L.c.v)}. Finish its equation.`, why:() => `The same step, ${vs(L.m.v)}, and its own start, ${vs(L.c.v)}: ${E_(L)}.` }), L); }
  return eqnItem(level, "par");
}
const pEqnX = level => eqnItem(level, "perp");
/* ---------- shapes ---------- */
const sideM = (a, b) => rat(b[1] - a[1], b[0] - a[0]), mW = r => isFinite(r.v) ? ratH(r) : "undefined";
const shapeSVG = (P, names, lab) => { const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length; return planeSVG({ win:[-6, 6, -6, 6], sq:23, lines:[{ pts:P.concat([P[0]]), c:PLN.teal }], pts:P.map((p, i) => [p[0], p[1], names[i], PLN.ink, p[0] < cx ? -8 : 8, p[1] < cy ? 17 : -6]), aria:lab }); };
function pRight(level){
  const g = tryQ(() => { const u = [rnd(1, 4), rnd(-4, 4)], k = pick([1, 1, 2, -1]) , v = [-u[1] * k, u[0] * k], off = Math.random() < .3, A = [rnd(-4, 4), rnd(-4, 4)], B = [A[0] + u[0], A[1] + u[1]], C = [A[0] + v[0] + (off ? pick([1, -1]) : 0), A[1] + v[1]]; return { P:[A, B, C], off }; }, z => { const [A, B, C] = z.P; if(z.P.some(p => Math.abs(p[0]) > 5 || Math.abs(p[1]) > 5)) return false; const L = [[A, B], [B, C], [A, C]]; if(L.some(([p, q]) => p[0] === q[0] || p[1] === q[1])) return false; const dot = (o, p, q) => (p[0] - o[0]) * (q[0] - o[0]) + (p[1] - o[1]) * (q[1] - o[1]); if(z.off && (dot(A, B, C) === 0 || dot(B, A, C) === 0 || dot(C, A, B) === 0)) return false; const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; return Math.min(d2(A, B), d2(A, C), d2(B, C)) >= 8; });
  const perm = shuffle([0, 1, 2]), P = perm.map(i => g.P[i]), n = ["A", "B", "C"], at = g.off ? 3 : perm.indexOf(0), [A, B, C] = P, ms = [["AB", sideM(A, B)], ["BC", sideM(B, C)], ["AC", sideM(A, C)]], prs = [["AB", "AC"], ["AB", "BC"], ["AC", "BC"]], M1 = Object.fromEntries(ms), pr = i => mulT(M1[prs[i][0]], M1[prs[i][1]]);
  return MC({ cat:"pp-shape", key:"right" + (g.off ? "n" : ""), pic:shapeSVG(P, n, "A triangle on the plane"), q:"Is there a right angle in this triangle? Use the gradients: don’t just look.", opts:["Yes, at A", "Yes, at B", "Yes, at C", "No right angle"], right:at, keep:true, two:true, whys:[0, 1, 2, 3].map(i => i === at ? null : i === 3 ? "Multiply the gradients of the two sides at each corner." : `At ${n[i]}, multiply the gradients of ${prs[i][0]} and ${prs[i][1]}: ${pr(i)}, not −1.`),
    why:() => `The gradients: ${ms.map(([k, m]) => NW(`${k}: ${ratH(m)}`)).join(", ")}. ${g.off ? "No two of them multiply to −1." : `${pr(at)}, so ${prs[at][0]} and ${prs[at][1]} meet at a right angle.`}` });
}
function pQuad(level){
  const t = pick(["rect", "para", "trap"]), z = tryQ(() => { const u = [rnd(2, 5), rnd(-3, 3)], v = t === "rect" ? pick([[-u[1], u[0]], [u[1], -u[0]]]) : [rnd(-3, 3), rnd(2, 5)], A = [rnd(-5, 2), rnd(-5, 2)], B = [A[0] + u[0], A[1] + u[1]], C = [B[0] + v[0], B[1] + v[1]], D = [A[0] + v[0], A[1] + v[1]]; if(t === "trap") return { P:[A, B, C, [C[0] - 2 * u[0], C[1] - 2 * u[1]]], u, v }; return { P:[A, B, C, D], u, v }; }, z => z.u[1] && z.v[0] && z.P.every(p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6) && (t === "rect" || z.u[0] * z.v[0] + z.u[1] * z.v[1] !== 0) && Math.abs(z.u[0] * z.v[1] - z.u[1] * z.v[0]) >= 6 && [[0, 1], [1, 2], [2, 3], [3, 0]].every(([i, j]) => z.P[i][0] !== z.P[j][0]));
  if(!z) return null; const [A, B, C, D] = z.P, g = [["AB", sideM(A, B)], ["DC", sideM(D, C)], ["BC", sideM(B, C)], ["AD", sideM(A, D)]], L = ["rect", "para", "trap"];
  return MC({ cat:"pp-shape", key:"quad" + t, pic:shapeSVG(z.P, ["A", "B", "C", "D"], "A four-sided shape on the plane"), q:"What kind of quadrilateral is ABCD? Use the gradients: don’t just look.", opts:["A rectangle", "A parallelogram, but not a rectangle", "A trapezium: only one pair of sides is parallel"], right:L.indexOf(t), keep:true, whys:L.map(k => k === t ? null : k === "rect" ? t === "para" ? "Opposite sides are parallel, but the corners aren’t right angles: multiply the gradients of AB and BC." : "Only one pair of sides is parallel." : k === "para" ? t === "rect" ? `Look at the corners as well: ${mulT(g[0][1], g[2][1])}.` : "BC and AD have different gradients." : "Both pairs of opposite sides have the same gradient."),
    why:() => `The gradients: ${g.map(([k, m]) => NW(`${k}: ${mW(m)}`)).join(", ")}. ${t === "trap" ? "AB and DC are parallel, but BC and AD aren’t." : `Both pairs of opposite sides are parallel.${t === "rect" ? ` And ${mulT(g[0][1], g[2][1])}, so the corners are right angles.` : ` But ${mulT(g[0][1], g[2][1])}, not −1, so the corners aren’t right angles.`}`}` });
}
function pK(level){
  const rel = pick(["par", "perp"]), A = lineFor("medium", { c:true }, L => Math.abs(L.m.v) !== 1 && Math.abs(L.m.n) <= 3 && L.m.d <= 3), m = rel === "par" ? A.m : perpOf(A.m), C = [rnd(-4, 2), rnd(-4, 4)], x = C[0] + m.d * pick([1, 2, 3]), k = r6(C[1] + m.v * (x - C[0])), w = rel === "par" ? "parallel" : "perpendicular", alt = z => r6(C[1] + z * (x - C[0]));
  return NUMQ({ cat:"pp-k", calc:false, key:"k" + rel, q:`The line through ${NW(PT(C))} and ${NW(`(${vs(x)}, ${LV("k")})`)} is ${w} to ${E_(A)}. What is ${LV("k")}?`, why:() => `Its gradient is ${ratH(m)}. From ${vs(C[0])} to ${vs(x)} is ${vs(x - C[0])} across, so it goes ${m.n < 0 ? "down" : "up"} ${vs(Math.abs(r6(m.v * (x - C[0]))))}: from ${vs(C[1])} to ${vs(k)}.` }, [F(k, { slips:slipL(k, [[alt(rel === "par" ? perpOf(A.m).v : A.m.v), `That makes the lines ${rel === "par" ? "perpendicular" : "parallel"}.`], [alt(-m.v), "Check the sign of the gradient: up or down?"], [r6(m.v * (x - C[0])), `That is how far it goes ${m.n < 0 ? "down" : "up"}. It starts at a height of ${vs(C[1])}.`]]) })], `${LV("k")} = @0@`);
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(PEOPLE), k = pick(level === "mild" ? ["sign", "same", "start"] : level === "medium" ? ["sign", "flip", "look", "start"] : ["flip", "look", "through", "hv"]), end = "What is wrong with that?", [n, d] = pick([[2, 1], [3, 1], [2, 3], [3, 2]]), m = rat(n, level === "mild" ? 1 : d), c1 = pick([1, 2, 3]), c2 = pick([-4, -2, 5]);
  const Z = (o, A, B) => { const q = { tab:5, kind:"kind", t:"minus", A, B, flipB:false }; return MC(LO(q, Object.assign({ cat:"pp-mis", after:true, only:["grad", "test", "see"], view:VS.kind }, o))); };
  if(k === "sign") return Z({ key:"ps", q:`${CLAIM(who, `“${E_(LN(m, c1))} and ${E_(LN(negR(m), c2))} are perpendicular, because one goes up and the other goes down.”`)} ${end}`, opts:["The gradient has to be turned upside down as well", "They are parallel", "Perpendicular lines have the same gradient", "Nothing: that is right"], whys:[null, "Their gradients aren’t the same.", "That is parallel lines.", `Multiply the gradients: ${mulT(m, negR(m))}.`], why:() => `${mulT(m, negR(m))}, not −1. The perpendicular gradient is ${ratH(perpOf(m))}.` }, LN(m, c1), LN(negR(m), c2));
  if(k === "flip") return Z({ key:"pf", q:`${CLAIM(who, `“The gradient is ${ratH(m)}, so the perpendicular gradient is ${ratH(invP(m))}.”`)} ${end}`, opts:["The sign has to change as well", "It shouldn’t be upside down", "It should be the same gradient", "Nothing: that is right"], whys:[null, "The rise and the run do swap places.", "That is a parallel line.", "Both of these lines go up from left to right. Can they meet at a right angle?"], why:() => `A line that goes up turns into a line that goes down. The perpendicular gradient is ${ratH(perpOf(m))}: ${mulT(m, perpOf(m))}.` }, LN(m, c1), LN(invP(m), c2));
  if(k === "same" || k === "start") return Z({ key:"pst", q:`${CLAIM(who, `“${E_(LN(m, c1))} and ${E_(LN(rat(m.n + 1, m.d), c1))} are parallel, because they both have a ${c1}.”`)} ${end}`, opts:["That is the same start. Parallel lines have the same gradient", "They are perpendicular", "Parallel lines have opposite gradients", "Nothing: that is right"], whys:[null, "Their gradients don’t multiply to −1.", "Then one would go up and the other down.", `They both go through (0, ${c1}), so they meet there.`], why:() => `Both lines cross the ${Y_}-axis at ${c1}, so they meet there. Their gradients are ${ratH(m)} and ${ratH(rat(m.n + 1, m.d))}.` }, LN(m, c1), LN(rat(m.n + 1, m.d), c1));
  if(k === "look"){ const M2 = pick([1, 2, 3]); return MC({ cat:"pp-mis", key:"pl", pic:planeSVG({ win:[-6, 6, -6, 6], sq:21, lines:[{ L:LN(M2, 3), c:PLN.teal }, { L:LN(r6(M2 + .1), -1), c:PLN.purple }], aria:"Two lines that look parallel" }), q:`The lines are ${E_(LN(M2, 3))} and <span class="nw eqn">${Y_} = ${vs(r6(M2 + .1))}${X_} − 1</span>. ${CLAIM(who, "“They are parallel. You can see it.”")} ${end}`, opts:["The gradients aren’t the same, so they meet somewhere", "They are perpendicular", "Lines are only parallel if they have the same start", "Nothing: that is right"], whys:[null, "They would have to meet at a right angle.", "Then they would meet at that point.", "Read the gradients. Are they exactly the same?"], why:() => `The gap closes by 0.1 for every 1 across. It is 4 at ${X_} = 0, so the lines meet at ${X_} = 40, a long way off the picture.` }); }
  if(k === "hv") return MC({ cat:"pp-mis", key:"phv", q:`${CLAIM(who, `“${E_(UP(c1 + 1))} and ${E_(LN(0, c1 + 1))} are parallel, because they have the same number.”`)} ${end}`, opts:["One is vertical and the other is horizontal, so they are perpendicular", `They are the same line`, "They never meet, but they aren’t parallel", "Nothing: that is right"], whys:[null, `${NW(PT([c1 + 1, 0]))} is only on one of them.`, `They meet at ${NW(PT([c1 + 1, c1 + 1]))}.`, "Sketch them both."], why:() => `On ${E_(UP(c1 + 1))} every point is ${c1 + 1} along. On ${E_(LN(0, c1 + 1))} every point is ${c1 + 1} up. They meet at a right angle at ${NW(PT([c1 + 1, c1 + 1]))}.` });
  const A = LN(pick([2, 3, -2]), 1), P = [pick([1, 2, 3]), pick([-2, 4, 5])], good = LN(A.m, r6(P[1] - A.m.v * P[0])); if(good.c.v === P[1] || sameL(good, A)) return pMis(level);
  return MC(LO({ tab:5, kind:"eqn", rel:"par", A, P }, { cat:"pp-mis", after:true, only:["see", "grad", "start", "eq"], view:VS.eqn, key:"pth", q:`The line through ${NW(PT(P))}, parallel to ${E_(A)}. ${CLAIM(who, `“The gradient is ${vs(A.m.v)} and the point has a ${vs(P[1])}, so it is ${E_(LN(A.m, P[1]))}.”`)} ${end}`, opts:[`${vs(P[1])} is the height at ${X_} = ${vs(P[0])}. The start is the height at ${X_} = 0`, "The gradient should be upside down", "The gradient should change sign", "Nothing: that is right"], whys:[null, "Parallel lines have the same gradient.", "Parallel lines have the same gradient.", `Put ${X_} = ${vs(P[0])} into it. Does it give ${vs(P[1])}?`], why:() => `Step back from ${NW(PT(P))} to the ${Y_}-axis: the start is ${vs(good.c.v)}. ${E_(good)}.` }));
}
/* =====================================================================
   TWO RELATIONSHIPS AT ONCE — only in the mixed paper: which is cheaper
   and when, which relationship is it, and lines met in other topics
   (wages, simple interest, shadows).
   ===================================================================== */
const DEALS = [
  { id:"bike", t:"Two shops hire out bikes.", n:["Shop A", "Shop B"], u:"hours", one:"hour", xn:"time (hours)", w:(c, m) => c ? `$${c} to start, then $${m} an hour` : `$${m} an hour, with nothing to start`, d:[[0, 6, 10, 4], [0, 8, 12, 5], [5, 5, 15, 3], [4, 6, 12, 4]] },
  { id:"taxi", t:"Two taxi companies.", n:["Company A", "Company B"], u:"kilometres", one:"kilometre", xn:"distance (kilometres)", w:(c, m) => `$${c} to get in, then $${m} a kilometre`, d:[[4, 3, 10, 2], [3, 4, 9, 3], [2, 5, 8, 3]] },
  { id:"gym", t:"Two gyms.", n:["Gym A", "Gym B"], u:"visits", one:"visit", xn:"visits", w:(c, m) => c ? `$${c} to join, then $${m} a visit` : `$${m} a visit, with nothing to join`, d:[[0, 12, 30, 6], [10, 8, 25, 5], [0, 10, 28, 6]] },
  { id:"print", t:"Two printers make T-shirts.", n:["Printer A", "Printer B"], u:"shirts", one:"shirt", xn:"shirts", w:(c, m) => `$${c} to set up, then $${m} a shirt`, d:[[10, 9, 30, 5], [15, 8, 33, 5], [8, 10, 32, 6]] }
];
function dealOf(){ const D = pick(DEALS), [ca, ma, cb, mb] = pick(D.d), x = (cb - ca) / (ma - mb); return { D, A:LN(ma, ca), B:LN(mb, cb), ca, ma, cb, mb, x, y:ca + ma * x }; }
const dealW = z => `${z.D.t} ${z.D.n[0]}: ${z.D.w(z.ca, z.ma)}. ${z.D.n[1]}: ${z.D.w(z.cb, z.mb)}.`;
function dealPic(z){ const X = Math.max(8, Math.ceil(z.x) + 3), top = Math.max(z.ca + z.ma * X, z.cb + z.mb * X), yg = top > 100 ? 20 : top > 45 ? 10 : 5, Y = Math.ceil(top / yg) * yg, at = L => { const x = Math.min(X, (Y - L.c.v) / L.m.v); return [[0, L.c.v], [x, yOf(L, x)]]; };
  return planeSVG({ win:[0, X, 0, Y], yg, sq:X > 9 ? 27 : 32, sqy:Math.min(32, 210 / (Y / yg)), xt:z.D.xn, yt:"cost ($)", lines:[{ pts:at(z.A), c:PLN.teal, h:"A", dx:-14, dy:2 }, { pts:at(z.B), c:PLN.purple, h:"B", dx:-6, dy:22 }], aria:"Two lines on one graph: cost against " + z.D.xn }); }
function mTwo(level){
  const z = dealOf(), W = z.D.n, one = n => plur(n, z.D.one, z.D.u);
  if(level === "medium"){ const n = z.x + pick([2, 4, 5]), a = z.ca + z.ma * n, b = z.cb + z.mb * n; return NUMQ({ cat:"mx-two", key:"two" + z.D.id, q:`${dealW(z)} How much cheaper is ${W[1]} for ${one(n)}?`, why:() => `${W[0]}: ${NW(`${z.ca} + ${n} × ${z.ma} = $${a}`)}. ${W[1]}: ${NW(`${z.cb} + ${n} × ${z.mb} = $${b}`)}. The difference is ${money(a - b)}.` }, [F(a - b, { slips:slipL(a - b, [[b, `That is the cost with ${W[1]}. How much less is it than with ${W[0]}?`], [a, `That is the cost with ${W[0]}. How much less is it with ${W[1]}?`], [n * (z.ma - z.mb), `That compares the steps. ${W[1]} costs more to start with.`]]) })], "$ @0@"); }
  const k = level === "sweet" ? pick(["lo", "hi"]) : pick(["lo", "hi", "at"]), n = k === "at" ? z.x : k === "lo" ? Math.max(1, Math.floor(z.x) - 2) : Math.ceil(z.x) + 2, a = z.ca + z.ma * n, b = z.cb + z.mb * n, ok = a < b ? 0 : a > b ? 1 : 2;
  return MC({ cat:"mx-two", key:"two" + z.D.id, pic:dealPic(z), q:`${dealW(z)} Which is cheaper for ${one(n)}?`, opts:[W[0], W[1], "They cost the same"], right:ok, keep:true, whys:[0, 1, 2].map(i => i === ok ? null : i === 2 ? "Go up from the bottom: do you meet one line before the other?" : ok === 2 ? `At ${one(n)} the two lines are at the same height.` : i === 0 ? `${W[0]} has less to pay at the start, but it goes up faster.` : `${W[1]} goes up more slowly, but it costs more to start with.`), why:() => `For ${one(n)}, ${W[0]} costs ${money(a)} and ${W[1]} costs ${money(b)}. The lower line is the cheaper one, and they cross at ${one(z.x)}.` });
}
function mCross(level){
  const z = dealOf(), W = z.D.n, one = n => plur(n, z.D.one, z.D.u), back = level === "spicy" && Math.random() < .5;
  if(back){ const g = pick([2, 3, 4]) * (z.ma - z.mb), n = z.x + g / (z.ma - z.mb); return NUMQ({ cat:"mx-two", key:"cb" + z.D.id, q:`${dealW(z)} For how many ${z.D.u} is ${W[1]} exactly ${money(g)} cheaper?`, why:() => `They cost the same for ${one(z.x)}. After that ${W[1]} saves ${money(z.ma - z.mb)} more for every ${z.D.one}: ${NW(`${g} ÷ ${z.ma - z.mb} = ${g / (z.ma - z.mb)}`)} more, so ${one(n)}.` }, [F(n, { unit:z.D.u, slips:slipL(n, [[z.x, "That is where they cost the same."], [g / (z.ma - z.mb), `${W[1]} has to catch up first: when do they cost the same?`]]) })]); }
  return NUMQ({ cat:"mx-two", key:"cr" + z.D.id, q:`${dealW(z)} For how many ${z.D.u} do they cost the same?`, why:() => `${W[1]} costs ${money(z.cb - z.ca)} more to start with, and ${W[0]} costs ${money(z.ma - z.mb)} more for every ${z.D.one}: ${NW(`${z.cb - z.ca} ÷ ${z.ma - z.mb} = ${vs(z.x)}`)}. Both cost ${money(z.y)}.` }, [F(z.x, { unit:z.D.u, slips:slipL(z.x, [[z.y, `That is what they both cost. For how many ${z.D.u}?`], [z.cb - z.ca, `That is the difference at the start. How much of it goes with every ${z.D.one}?`], [r6((z.cb + z.ca) / (z.ma + z.mb)), "Compare the two: the difference in the starts, and the difference in the steps."], [r6(z.cb / z.ma), "The difference in the starts, shared by the difference in the steps."]]) })]);
}
/* ---------- which relationship is it? ---------- */
const RELS = { zero:[["Pay, at $26 an hour", "twice the hours, twice the pay"], ["The distance around a circle and the distance across it", "always about 3.14 times"], ["The distance on a map and on the ground", "twice as far on one is twice as far on the other"], ["The cost of petrol, at one price a litre", "no petrol, no cost"], ["Your height and the length of your shadow, at one time of day", "the triangles are similar"]],
  start:[["The cost of a taxi, with a charge to get in", "the charge is there before the taxi moves"], ["A temperature in °C and in °F", "0 °C is 32 °F"], ["The total with simple interest", "it starts at the amount put in, then the same is added every year"], ["The height of a candle as it burns", "it starts tall, then goes down by the same amount every hour"], ["Pay with a fixed part and a commission on sales", "the fixed part is paid even with no sales"]],
  no:[["The area of a square and its side", "side 2 has an area of 4, and side 4 has an area of 16"], ["The total with compound interest", "each year adds more than the year before"], ["The time for a trip and the speed", "twice the speed takes half the time"], ["The height of a ball after it is thrown", "it goes up, slows down, and comes back"]] };
function mWhich(level){
  const T = shuffle(["zero", "start", "no", pick(["zero", "start", "no"])]).map((t, i, a) => t), used = {}, rows = T.map(t => { const L = RELS[t].filter(r => !used[r[0]]), r = pick(L); used[r[0]] = 1; return [r[0], t, r[1]]; });
  return SORTQ({ cat:"mx-which", key:"which", q:"What would the graph of each one look like?", nudge:"Is it 0 when the other one is 0? Does it change by the same amount every time?", why:() => rows.map(r => `${r[0]}: ${r[2]}.`).join(" ") }, rows.map(r => [r[0], r[1]]), [["zero", "Line from (0, 0)"], ["start", "Line with a start"], ["no", "Not a line"]]);
}
/* ---------- lines from other topics ---------- */
function mInt(level){
  const [P, r] = pick([[500, 4], [800, 5], [2000, 3], [400, 5], [600, 3], [1500, 4], [1000, 6]]), I = P * r / 100, L = LN(I, P), q = `${money(P)} earns simple interest at ${r}% a year. ${X_} is the number of years, and ${Y_} is the total in dollars.`, why = () => `${r}% of ${money(P)} is ${money(I)}, and the same is added every year: the step. The start is ${money(P)}. ${E_(L)}.`;
  if(level === "mild" || level === "sweet") return boxesQ({ cat:"mx-int", key:"int", calc:true, q:q + " Finish the equation.", why }, L, { m:[[r, `${r} is the percentage. How many dollars is ${r}% of ${money(P)}?`], [r / 100, `How many dollars is ${r}% of ${money(P)}?`]] });
  if(level === "medium" || Math.random() < .5) return EQNQ({ cat:"mx-int", key:"int", calc:true, q:q + " What is the equation?", why }, L, eqSlips(L, [[LN(r, P), `${r} is the percentage. How many dollars is ${r}% of ${money(P)}?`], [LN(rat(r, 100), P), `That adds ${r} cents a year. How many dollars is ${r}% of ${money(P)}?`]]));
  const n = pick([12, 15, 20]).valueOf(), need = P + I * n; return NUMQ({ cat:"mx-int", key:"intn", q:`${money(P)} earns simple interest at ${r}% a year. After how many years is the total ${money(need)}?`, why:() => `Each year adds ${r}% of ${money(P)}, which is ${money(I)}. It has to grow by ${money(need - P)}: ${NW(`${money(need - P)} ÷ ${money(I)} = ${n}`)}.` }, [F(n, { unit:"years", slips:slipL(n, [[r6(need / I), "Part of the total was there at the start. How much has been added?"], [r6((need - P) / r), `Each year adds ${r}% of ${money(P)}, not ${money(r)}.`]]) })]);
}
function mSim(level){
  if(Math.random() < .6){ const [h, s, S1] = pick([[2, 3, 12], [1.5, 2, 12], [2, 5, 15], [3, 4, 20], [1.6, 2, 15], [1.8, 3, 20]]), H = r6(h / s * S1); return NUMQ({ cat:"mx-sim", key:"shad", q:`A ${vs(h)} m post has a shadow ${vs(s)} m long. At the same time a tree has a shadow ${vs(S1)} m long. How tall is the tree?`, why:() => `The triangles are similar, so height against shadow is a line from (0, 0) with a gradient of ${NW(`${vs(h)} ÷ ${vs(s)} = ${isInt(h / s * 1000) ? vs(r6(h / s), 3) : FR(vs(h), vs(s))}`)}. ${NW(`${vs(S1)} × ${isInt(h / s * 1000) ? vs(r6(h / s), 3) : FR(vs(h), vs(s))} = ${vs(H)} m`)}.` }, [F(H, { unit:"m", slips:slipL(H, [[r6(S1 - (s - h)), "That takes the same amount off both. Similar shapes keep the same shape by multiplying, not by adding."], [r6(S1 * s / h), "Turn it round: is the post taller or shorter than its shadow?"], [r6(S1 + (s - h)), "Similar shapes keep the same shape by multiplying, not by adding."]]) })]); }
  const k = pick([1.5, 2.5, .5, 3]), a = pick([[2, 4, 6], [4, 6, 10], [2, 6, 8]]), b = a.map(x => r6(x * k));
  return NUMQ({ cat:"mx-sim", key:"scale", q:`Shape B is an enlargement of shape A. Here are three pairs of matching sides.${tabQ(a, b, "A (cm)", "B (cm)")}B is graphed against A. What is the gradient of the line?`, why:() => `Up ${vs(b[1] - b[0])} for ${vs(a[1] - a[0])} across: ${NW(`${vs(b[1] - b[0])} ÷ ${vs(a[1] - a[0])} = ${vs(k)}`)}. The gradient is the scale factor.` }, [F(k, { frac:true, slips:slipL(k, [[b[1] - b[0], `That is for ${vs(a[1] - a[0])} across. How much for every 1 cm?`], [r6(1 / k), "That is A ÷ B. B goes up the side, so it is B ÷ A."], [r6(b[0] - a[0]), "An enlargement multiplies. It doesn’t add."]]) })], `${M_} = @0@`);
}
function mBack(level){
  const [t, fact, u, one, m, c, a, b, ask] = pick([["Someone saves the same amount every week.", (n, v) => `After ${n} weeks there is ${money(v)}`, "weeks", "week", 15, 70, 4, 9, "How much was there at the start?"], ["An electrician charges a fee to visit, then the same for every hour.", (n, v) => `A job of ${n} hours costs ${money(v)}`, "hours", "hour", 85, 70, 2, 5, "How much is the fee to visit?"], ["A plant grows the same amount every week.", (n, v) => `After ${n} weeks it is ${v} cm tall`, "weeks", "week", 3, 8, 5, 12, "How tall was it at the start?"], ["A tank empties at a steady rate.", (n, v) => `After ${n} minutes it holds ${v} L`, "minutes", "minute", -20, 400, 5, 12, "How much did it hold at the start?"]]), ya = c + m * a, yb = c + m * b, $1 = /\$/.test(fact(1, 1)), U = $1 ? "" : t.startsWith("A plant") ? "cm" : "L", dn = m < 0;
  return NUMQ({ cat:"mx-back", key:"back" + u + one + c, q:`${t} ${fact(a, ya)}. ${fact(b, yb)}. ${ask}`, why:() => `From ${a} to ${b} ${u} it goes ${dn ? "down" : "up"} ${vs(Math.abs(yb - ya))}: ${NW(`${vs(Math.abs(yb - ya))} ÷ ${b - a} = ${vs(Math.abs(m))}`)} for every ${one}. Go back ${a} ${u} from ${vs(ya)}: ${NW(`${vs(ya)} ${dn ? "+" : "−"} ${a} × ${vs(Math.abs(m))} = ${vs(c)}`)}.` }, [F(c, { unit:U, slips:slipL(c, [[Math.abs(m), `That is how much it changes every ${one}. What was there before that?`], [r6(ya - (yb - ya)), `The change from ${a} to ${b} ${u} is for ${b - a} ${u}, not ${a}.`], [r6(ya - Math.abs(m) * a * (dn ? 1 : -1)), `Going back in time, does it go up or down?`]]) })], $1 ? "$ @0@" : "@0@");
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, one idea on a clear
   picture; Mild, lines that go down, starts that aren't zero, and the
   first mistakes; Medium, read it without the steps, and say what a
   number means; Spicy, where a model stops, two relationships at once,
   and working backwards.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof gWhich === "function") PLANS_Q.rg = {
  sweet:[L_(gWhich, "stop"), gRead, L_(gPart, "still"), gRate, gFast, L_(gWhich, "one"), gSame, gDraw, gMean, gSpeed],
  mild:[L_(gWhich, "back"), gRead, L_(gPart, "down"), gSpeed, gQuick, gDraw, L_(gRate, true), gFast, gSteeper, gMis],
  medium:[L_(gWhich, "change"), gTotal, L_(gSpeed, true), gMeet, L_(gFill, "step"), gTwo, L_(gRate, true), gDraw, ANY(gDouble, gSteeper), gMis],
  spicy:[L_(gWhich, "curve"), gAvg, gMeet, L_(gFill, "curve"), gStop, gTimes, gTax, gGlass, gCan, gMis]
};
if(typeof iGrad === "function") PLANS_Q.ip = {
  sweet:[iGrad, iSign, iMid, L_(iDist, "trip"), iRamp2, iLevel, iSame, iRoof, iPlotMid, iMean],
  mild:[iGrad, iMid, iSort, L_(iDist, "trip"), iRamp2, iPlotGrad, iSame, iCity, iBack, iMis],
  medium:[iGrad, iMid, L_(iDist, "root"), iBack, iRampN, iDbl, iWhich, iMap, iPlotGrad, iMis],
  spicy:[iForm, iUnk, L_(iDist, "root"), iBack, iMap, iShape, iWhich, iDbl, iColl, iMis]
};
if(typeof sTable === "function") PLANS_Q.ss = {
  sweet:[sChart, sStory, sRead, sMeanN, sTable, sHV, sDraw, sPair, sGraphS, sOn],
  mild:[sTable, sStory, sRead, sMeanN, sDraw, sDbl, sPick, sHV, sJoin, sMis],
  medium:[sRead, sStory, sTable, sDbl, sDraw, sZero, sOn, sMeanN, sPick, sMis],
  spicy:[sEqn2, sZero, sRead, sStop, sTable, sHV, sTemp, sDraw, sProd, sMis]
};
if(typeof pKind === "function") PLANS_Q.pp = {
  sweet:[pParG, pGap, pPick, pHV, pKind, pPerpG, pSortP, pDrawP, pEqnP, pTurn],
  mild:[pKind, pPerpG, pEqnP, pHV, pParG, pDrawP, pPick, pGap, pSortP, pMis],
  medium:[pKind, pEqnP, pPerpG, pEqnX, pSortP, pDrawX, pGap, pRight, pHV, pMis],
  spicy:[pEqnX, pKind, pRight, pQuad, pK, pEqnP, pDrawX, pGap, pSortP, pMis]
};
if(typeof mTwo === "function") PLANS_Q.mx = { sweet:[mTwo, mWhich], mild:[mTwo, mWhich, mInt], medium:[mCross, mTwo, mInt, mSim], spicy:[mCross, mSim, mInt, mBack] };
/* the mixed quiz: which paper each question comes from (mx: two relationships at once, only here) */
const MIXPAT = { sweet:["rg", "ip", "ss", "mx", "pp", "rg", "ss", "ip", "mx", "ss"], mild:["ss", "ip", "rg", "mx", "pp", "ss", "ip", "mx", "rg", "pp"], medium:["rg", "ss", "mx", "ip", "pp", "mx", "ss", "rg", "mx", "pp"], spicy:["mx", "ip", "ss", "mx", "pp", "rg", "mx", "ip", "ss", "mx"] };
/* =====================================================================
   PUTTING A PAPER TOGETHER 
   ===================================================================== */
/* no two of a kind in a row, if it can be helped; the first kind of the plan stays first */
function spread(items){
  const out = [], left = items.slice();
  if(left.length) out.push(left.shift());
  while(left.length){
    const prev = out[out.length - 1].cat; let i = left.findIndex(x => x.cat !== prev);
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    const big = Object.keys(cnt).find(k => k !== prev && cnt[k] > Math.ceil(left.length / 2)); if(big) i = left.findIndex(x => x.cat === big);
    if(i < 0) i = 0; out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, nor the same story if there is another */
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "");
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__LRQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = k === "mx" ? PLANS_Q.mx[level].slice() : shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
      if(got){ left[k].splice(got._j, 1); take(got); }
    });
    return items;
  }
  const makers = PLANS_Q[CFG.scope][level];
  makers.forEach((f, i) => { let it = tryMake(f); for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]); take(it); });
  return spread(items);
}
/* =====================================================================
   THE MODEL ON THE BOARD: the teaching tool's engine for the question.
   Before checking it stops short of the answer; after checking, the whole
   story is there, in the tool's own words. The steps that need the class
   (a prediction, a walk, something to drag) aren't part of it.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && it.after);
/* Sweet and Mild: the steps are there to press. Medium: on request. Spicy: only after checking */
const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const i = E.IDX[MQ.stop]; return i == null || i < 1 ? 1 : Math.max(i, startIdx(MQ));
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* a helper step before the check? */
const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };
const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);
function dropSteps(it){
  const st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]); st.forEach((s, i) => { E.IDX[s.id] = i; });
}
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false; MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S; S.set.tab = it.mq.tab; Object.assign(S.set, { what:false, form:"frac" }, it.set || {});
  S.q = it.mq; S.R = E.derive(it.mq); Object.assign(S, TRANSIENT, { votes:{} });
  E.buildSteps();
  if(it.extra) it.extra.forEach(x => { E.IDX[x.id] = E.ST.length; E.ST.push(Object.assign({ w:[], tip:"", dur:1500 }, x)); });
  /* once it is checked, the tool's own questions are answered */
  if(it.settled) E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
  dropSteps(it); E.reset(); hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard();
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function wordsOf(s){
  const it = MQ; if(!it.settled && it.stepT && it.stepT[s.id]) return it.stepT[s.id];
  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}
  if(it.settled && it.tips && it.tips[s.id]) tip = it.tips[s.id];
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase())}`;
  return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];
}
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; if(!s) return ""; const [t, tip] = wordsOf(s); return `<span><b>${i}. ${t}</b> ${tip}${i >= lim && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK : ""}</span>`; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + Q.i + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000"; h.style.minHeight = Math.min(mx, 150) + "px";
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
const HINT_FIG = () => lastStepM() <= 1 ? "" : Q.levelKey === "spicy" || !hasHelp(MQ) ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for the first steps. Your teacher can see when you use it.";
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), fig = has && figOnly(MQ);
  const none = has && (lastStepM() <= 1 || (!MQ.settled && !hasHelp(MQ)));
  $("stepBox").style.visibility = has && !none && !(fig && Q.levelKey === "spicy") ? "" : "hidden";
  if(!has) return;
  $("mBack").style.visibility = fig ? "hidden" : "";
  if(fig){ $("stepCap").innerHTML = "Stuck?"; $("mNext").disabled = false; $("mNext").innerHTML = "Show me &#9656;"; $("mNext").title = "Ask for the model (recorded)"; return; }
  const n = MQ.settled ? lastStepM() : Math.max(limitStep(), 1), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? wordsOf(st)[0] : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && !MQ.settled && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g; $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead(); it.mStep = MS.step;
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
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:Math.min(st && st.dur || 1300, 5200) }; wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(figOnly(MQ)){ if(Q.levelKey !== "medium") return; MQ.modelOpen = true; MQ.modelUsed = true; hintKey = ""; feedback(MQ); }
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()){ paintModel(); return; }
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* =====================================================================
   MARKING — a nudge, and an unreadable or unfinished answer, are free. A
   wrong answer that comes from a known mistake says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "the nearest whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw); if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, a = f.ans;
  if(f.tol != null){ if(Math.abs(x - a) <= f.tol + 1e-9) return { ok:true }; }
  else if(dp != null){
    if(eqv(x, a) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(!eqv(x, a) && eqv(rd(x, dp), a) && r.dpW > dp) return { nudge:`That’s it before rounding. Now round it to ${dpWord(dp)}.` };
    if(r.dpW < dp && eqv(rd(a, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  } else if(eqv(x, a)){
    if(f.simp && r.frac){ const g = gcdQ(r.fn, r.fd); if(g > 1 || r.fd < 0 || Math.abs(r.fd) === 1) return { nudge:`That is the right size. Now write it in simplest form.` }; }
    return { ok:true };
  } else if(f.frac && !r.frac && r.dpW >= 1 && Math.abs(x - a) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. A fraction is exact: write it as a fraction." };
  const near = o => Math.abs(x - o.x) <= (r.frac ? 0 : .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.dpW ? 1 : 0)) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near); if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(near); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
const gcdQ = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a || 1; };
function markStep(it, s){
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = mk.filter(x => !x).length;
    return { ok:!bad, marks:mk, fix:bad ? `${bad === 1 ? "One of them isn’t" : bad === R0.length ? "None of them is" : `${cap(wordN(bad))} of them aren’t`} right. ${s.nudge || "Look again at each one."} Change ${bad === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "num"){
    const n = s.fields.length;
    if(s.vals.some(empty)) return { invalid:n > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    let res = s.fields.map((f, i) => markNum(f, s.vals[i]));
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "eqn"){
    if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
    const r = SS.readL(s.vals[0]); if(r.err) return { invalid:r.err };
    const A = s.L, B = r.L; if(SS.sameL(A, B)) return { ok:true, marks:[true] };
    if(!A.k && !B.k && !(eqv(A.m.v, B.m.v) && eqv(A.c.v, B.c.v)) && Math.abs(A.m.v - B.m.v) < .012 && Math.abs(A.c.v - B.c.v) < .012) return { nudge:"That has been rounded. Use a fraction, like 2/3, to be exact." };
    const sl = s.slips.find(([L]) => SS.sameL(L, B)); let msg = sl ? sl[1] : "";
    if(!msg && !A.k && !B.k){ const gm = eqv(A.m.v, B.m.v), gc = eqv(A.c.v, B.c.v); msg = gm ? "The gradient is right. Check the start: where does it cross the y-axis?" : gc ? "The start is right. Check the gradient: up or down how much for every 1 across?" : ""; }
    return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
  }
  if(s.t === "plot"){
    if(s.pts.length < s.n) return { invalid:s.pts.length ? `Click ${plur(s.n - s.pts.length, "more point", "more points")} on the grid.` : `Click ${s.n === 1 ? "the grid to place your point" : `the grid to place ${wordN(s.n)} points`} first.` };
    const c = s.chk(s.pts); if(c && c.nudge) return { nudge:c.nudge };
    return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
  }
  if(s.sel == null) return { invalid:s.gph ? "Choose a graph first." : "Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
/* =====================================================================
   THE CARD — one question and one answer: numbers in their place, an
   equation, a choice (words or small graphs), points to click on a grid,
   or things to sort.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0], arrow = stacked() ? "↓" : "→";
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt("", "");
    return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> goes one step at a time.</span>`, "hint");
  }
  const why = NB(s.why());
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${why}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${why}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>`, "fixed");
  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");
}
const isDone = s => s.last || s.skipped;
/* ---------- a grid to click on ---------- */
function plotInner(s){
  const g = planeGeo(s.plane), done = isDone(s), bad = s.first !== null && !s.last; let h = "";
  const line = (P, c, d) => `<polyline points="${P.map(p => g.X(p[0]).toFixed(1) + "," + g.Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const through = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 ? { k:rat(p[0], 1) } : { m:rat(q[1] - p[1], q[0] - p[0]), c:{ v:p[1] - (q[1] - p[1]) / (q[0] - p[0]) * p[0] } };
  const c = s.last ? PLN.green : bad ? PLN.red : PLN.purple, from = s.from ? [s.from] : [];
  if(done && s.ansDraw && !s.last) h += s.ansDraw(g, line, through);
  if(s.join === "line" && s.pts.concat(from).length >= 2){ const P = from.concat(s.pts), a = P[0], b = P[1]; if(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9){ const z = clipLine(through(a, b), s.plane.win); if(z) h += line(z, c); } }
  if(s.join === "path"){ const P = from.concat(s.pts); if(P.length > 1) h += line(P, c); }
  if(!s.last && done && s.ans) s.ans.forEach(p => { h += `<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="7" fill="none" stroke="${PLN.green}" stroke-width="2.6"/>`; });
  s.pts.forEach((p, i) => { h += `<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="6.200" fill="${c}" stroke="#fff" stroke-width="2"/>`; });
  if(s.curP && !done) h += `<circle cx="${g.X(s.curP[0])}" cy="${g.Y(s.curP[1])}" r="9" fill="none" stroke="#f59e0b" stroke-width="2.6"/>`;
  return h;
}
function plotHTML(s){
  const done = isDone(s), left = s.n - s.pts.length;
  return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}|${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${s.rows.every(r => plainT(r.h).length <= 16) ? " inl" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const G1 = s.gph;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${G1 ? " gph" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = lock && o.ok ? " right" : "", L = "ABCDEFGH"[i];
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${lock ? " disabled" : ""}${G1 ? ` aria-label="Graph ${L}${o.h.name ? ": " + esc(o.h.name) : ""}"` : ""}><span class="key">${L}</span>${G1 ? o.h.svg : `<span class="mo">${NB(o.h)}</span>`}</button>`;
    }).join("") + `</div>`;
  }
  const box = i => { const f = s.t === "eqn" ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it); bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = 1; }
  fitEqs(); paintModel(); if(fitBoard()) paintModel(); fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
  document.body.classList.remove("tall");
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
  if(!side && body0 && (body0.classList.contains("isMC") && !body0.classList.contains("isGph")) && svg && svg.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);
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
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(isDone(s)){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], ne = allI.slice(allI.indexOf(inp) + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(ne){ ne.focus(); return; } check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
}
/* points that snap to the grid; the same place again takes it away; with every point used, the last one moves */
function bindPlot(s){
  const svg = $("plotS"), o = s.plane, g = planeGeo(o), [sx, sy] = o.snap || [g.xg, g.yg], sn = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));
  const redraw = () => { $("plotG").innerHTML = plotInner(s); $("plotM").innerHTML = plotMsg(s); $("plotX").disabled = !s.pts.length; };
  const put = p => { s.first !== null && (s.pts = s.pts.slice()); const i = s.pts.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9); if(i >= 0) s.pts.splice(i, 1); else { if(s.pts.length >= s.n) s.pts.pop(); s.pts.push(p); } redraw(); };
  const at = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height), px = (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, py = (e.clientY - r.top - (r.height - vb.height * z) / 2) / z, [x, y] = g.un(px, py); return [x, y]; };
  svg.addEventListener("click", e => { const [x, y] = at(e), [x0, x1, y0, y1] = o.win; if(x < x0 - g.xg * .6 || x > x1 + g.xg * .6 || y < y0 - g.yg * .6 || y > y1 + g.yg * .6) return; s.curP = null; put([sn(x, sx, x0, x1), sn(y, sy, y0, y1)]); });
  svg.addEventListener("keydown", e => {
    const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key], [x0, x1, y0, y1] = o.win;
    if(d){ e.preventDefault(); const c = s.curP || [sn(0, sx, x0, x1), sn(0, sy, y0, y1)]; s.curP = [sn(c[0] + d[0] * sx, sx, x0, x1), sn(c[1] + d[1] * sy, sy, y0, y1)]; redraw(); }
    else if((e.key === "Enter" || e.key === " ") && s.curP){ e.preventDefault(); put(s.curP.slice()); }
  });
  $("plotX").addEventListener("click", () => { s.pts = []; redraw(); });
}
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || isDone(s)) return;
  s.sel = i; $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
}
function focusAnswer(){ const el = $("qCard").querySelector("input[data-v]:not([readonly])"); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step; loadModel(it, true);
  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }
  else if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0]; if(isDone(s)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(NB(res.nudge), "warn"); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1; s.marks = res.marks || null; s.last = res.ok; s.fixText = res.fix; s.curP = null;
  if(s.first === null){ s.first = res.ok; settle(it, res.ok); if(res.ok) confetti(1); }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } }
function next(){
  const it = cur();
  if(!it.settled){ it.steps.forEach(skipStep); settle(it, false); }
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
   THIS FAMILY'S WORDS: the kinds of question, and what each level says in
   the level chooser
   ===================================================================== */
const CAT_NAMES = {
  "rg-which":"Which graph tells the story?", "rg-draw":"Draw a distance–time graph", "rg-part":"What is happening in this part?", "rg-read":"Read a value from a graph", "rg-fast":"Which part is fastest?", "rg-speed":"Speed from a graph", "rg-total":"Distance travelled", "rg-avg":"Average speed", "rg-two":"Two people on one graph",
  "rg-rate":"Find the gradient, with its units", "rg-mean":"What does the gradient mean?", "rg-same":"What stays the same? (a graph)", "rg-dbl":"Double it (a graph)", "rg-scale":"Two graphs, two scales", "rg-stop":"When does the graph stop making sense?", "rg-fill":"Glasses that fill", "rg-can":"Graphs nobody could walk", "rg-tax":"Tax and its gradient", "rg-mis":"Spot the mistake (graphs)",
  "ip-grad":"Gradient of an interval", "ip-sign":"Positive, negative, zero or undefined", "ip-steep":"Which is steeper?", "ip-same":"What stays the same? (triangles on a line)", "ip-mid":"Midpoint", "ip-back":"The other end, from the midpoint", "ip-dist":"Distance between two points", "ip-which":"Which point is closer?", "ip-real":"Ramps, roofs and hills", "ip-mean":"What does this gradient mean?", "ip-dbl":"Double it (an interval)", "ip-form":"Use a formula", "ip-unk":"Find a missing coordinate", "ip-shape":"Shapes on the plane", "ip-plot":"Place a point", "ip-mis":"Spot the mistake (intervals)",
  "ss-same":"What stays the same?", "ss-pair":"For every one, the same amount", "ss-story":"An equation for a story", "ss-graph":"Which graph matches the story?", "ss-mean":"What does this number mean?", "ss-table":"From a table to an equation", "ss-read":"Read the equation from a graph", "ss-draw":"Draw a line", "ss-on":"Is the point on the line?", "ss-pick":"Which line is it?", "ss-hv":"Horizontal and vertical lines", "ss-dbl":"Double x, and…?", "ss-zero":"Where it reaches zero", "ss-stop":"When does it stop making sense?", "ss-join":"Join the dots?", "ss-pts":"A line through two points", "ss-temp":"Two temperature scales", "ss-mis":"Spot the mistake (lines)",
  "pp-kind":"Parallel, perpendicular or neither?", "pp-par":"Gradients of parallel lines", "pp-perp":"Gradients of perpendicular lines", "pp-gap":"The gap between parallel lines", "pp-hv":"Horizontal and vertical lines", "pp-sort":"Sort the lines", "pp-draw":"Draw a parallel or perpendicular line", "pp-eqp":"Equation of a parallel line", "pp-eqx":"Equation of a perpendicular line", "pp-shape":"Right angles and parallelograms", "pp-k":"Find the missing number", "pp-mis":"Spot the mistake (parallel and perpendicular)",
  "mx-two":"Which is cheaper, and when?", "mx-which":"Which relationship is it?", "mx-int":"Simple interest as a line", "mx-sim":"Similar figures as a line", "mx-back":"Work backwards"
};
const DESC = {
  rg:{ sweet:`Which graph tells the story, read a trip, and what stays the same along a line. The teaching tool’s board beside.`,
    mild:`Lines that go down, two people on one graph, and what a steeper line would mean. The board beside.`,
    medium:`Total distance, where two trips meet, graphs with different scales, and a glass that fills. The steps on request.`,
    spicy:`Average speed, curves, tax, and where a model stops making sense. The steps come only after you check.` },
  ip:{ sweet:`Gradient, midpoint and length, one triangle at a time. The teaching tool’s board beside.`,
    mild:`Intervals that go down and cross the axes, the other end from the midpoint, and which ramp is steeper. The board beside.`,
    medium:`Lengths that are square roots, ramps and hills, and double the triangle. The steps on request.`,
    spicy:`The formulas, a missing coordinate, three points in a line, and shapes on the plane. The steps come only after you check.` },
  ss:{ sweet:`What stays the same, a start and a step in a story, and read and draw simple lines. The teaching tool’s board beside.`,
    mild:`Steps that go down, tables, and double ${LV("x")}. The board beside.`,
    medium:`Fractions for steps, where a line reaches zero, and what each number means. The steps on request.`,
    spicy:`A line through two points, a table with gaps, where a model stops, and °C to °F. The steps come only after you check.` },
  pp:{ sweet:`The same step, the same gap, and a quarter turn. The teaching tool’s board beside.`,
    mild:`Parallel, perpendicular or neither, and a parallel line through a point. The board beside.`,
    medium:`Equations that need rearranging, and a perpendicular line through a point. The steps on request.`,
    spicy:`Right angles, parallelograms and missing numbers. The steps come only after you check.` },
  mix:{ sweet:`Graphs, intervals and lines, and two prices to compare. The teaching tools’ boards beside.`, mild:`The same mix, with lines that go down and simple interest as a line. The boards beside.`,
    medium:`Two relationships at once, similar figures as a line, and all four papers. The steps on request.`, spicy:`Compare, work backwards, and say where a model stops. The steps come only after you check.` }
};
const SUB = { rg:"Ten questions about graphs that tell a story.", ip:"Ten questions about the gradient, the midpoint and the length of an interval.", ss:"Ten questions about lines: where they start, and how they step.", pp:"Ten questions about lines that never meet, and lines that meet at right angles.", mix:"Ten questions from all four papers, and some that compare two relationships." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.linearQuiz.calc";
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
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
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
  return { build, toggle, paint, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items, score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length, cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none"; if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after && it.stop !== it.start); return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv(), pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b></span>`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const k = CATS.filter(c => s.cats[c]);
  $("certTalk").textContent = k.every(c => s.cats[c][0] === s.cats[c][1]) ? "Every kind of question right first time." : "The list shows which kinds of question to practise next.";
  $("certBreak").innerHTML = k.length ? `<div class="cbCols">${k.map(c => `<div class="cbL"><span>${CAT_NAMES[c]}</span><b class="${s.cats[c][0] === s.cats[c][1] ? "full" : ""}">${s.cats[c][0]} / ${s.cats[c][1]}</b></div>`).join("")}</div>` : "";
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(skipStep); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%"; $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
function buildLevelList(){
  $("lvlSub").innerHTML = SUB[CFG.scope];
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
window.__LRQ__ = { eqSay:typeof eqSay === "function" ? eqSay : null, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
