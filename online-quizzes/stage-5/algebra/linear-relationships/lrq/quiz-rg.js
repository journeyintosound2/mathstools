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
            ask = { q, opts:[[value, words, svg?]], ok, why:{value: words}, hold, board }   hold: the choice is only judged later; board: G.hits on the board answer it too
            w = lines of the working: "html", SENT("a sentence"), { h | sent (or a function), ans, tab, end:show at the end of an even step, gate:"id" show once that question is answered, until:"id" }
            say = "a statement"   side(k, e) → html of a live card   lin: play at an even speed (a walk, a tap)
       sceneRaw(k) → sprites      a pure function of step k and G.e (0 to 1), so Back plays every move in reverse
       cardParts() → { t, s, slot, fig, note, ic }   the question card (ic: its own picture in the corner, 24 × 24 lines)
       onAct(act, value)          a button on a card (votes are handled here)
       liveOn(), handDown(p, e), handMove(p, e), handUp(), handOver(p) → cursor class   hands on the board
       runStep(dt)                while S.run is set, called every frame with the milliseconds gone; return false to stop
       dynText(key) → html        text inside a card that changes while something runs (data-dyn="key")
       canOwn(tab), ownForm(tab) → { title, html, note }, ownWire(tab), ownParse(tab) → { q } or { err }
       paintRows(tab)             which settings show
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
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; ~x~ italic */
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
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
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
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it. */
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
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000;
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
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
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
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : 2; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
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
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : o === v ? (o === a.ok ? " ok" : " no") : o === a.ok ? " ok" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${v === a.ok ? " good" : ""}">${NB(a.why[v])}</div>` : "";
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
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; el.fitId = ""; }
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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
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
