/* =====================================================================
   PROBABILITY B — STUDENT QUIZZES (2026-12-28)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/probability-b-quiz/parts/*.js, the card, the marking and
   the page of the Multistage Probability family (tools/probability-a-quiz,
   which has them from tools/fractions-quiz and tools/linear-quiz), the
   shared calculator (tools/quiz-frame/calc), and the engines of the
   teaching tools Venn Diagrams: Guess My Rules (ENG.vd), Same People, Two
   Pictures (ENG.sp), This, That or Both? (ENG.to), Who Is It? (ENG.wi) and
   Says Who? (ENG.sw), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/chance or tools/relate), then re-run
   tools/probability-b-quiz/build.py.

   Five pages, one engine (window.PBQ.scope): Venn Diagrams and Sets (vn) ·
   Two-way Tables (tw) · And, Or, Not (ao) · Given That (gv) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions. Stage 5 Path: MA5-PRO-P-01.

   Many answers are MADE: regions are tapped, boxes are painted, a diagram
   or a table is filled in where its numbers go. Any right answer is right:
   the answer is tested, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   The calculator (the MMT-100AU) is there from Medium, on the questions
   that need it (it.calc).

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed or tapped
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"venn-diagrams-tables-and-claims-mixed-student-quiz", title:"Venn Diagrams, Tables and Claims: Mixed", short:"Mixed", mastery:"venn-diagrams-tables-and-claims-mixed" }, window.PBQ || {});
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
/* what every teaching tool is told before one of its questions is loaded: its extra questions are there too */
const SETQ = { what:false, tem:false, lev:"mix" };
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
ENG.to = (function(HOOK){
  "use strict";
  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };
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


  /* ---------------- this tool ---------------- */
  const STORE = "mmt.andor.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Come on up", 2:"Paint it", 3:"Just add?", 4:"Best two rules", 5:"How many things?" };
  const SET0 = { tab:1, lvl:"a", cr:"mix", form:"f", cmp:"", cls:null };
  const IC = {
    mic:`<path d="M4 9.500H8L17 5V19L8 14.500H4Z"/><path d="M6 14.500L7.500 19.500H10.500L9 14.500"/><path d="M20 9.500Q21.500 12 20 14.500"/>`,
    paint:`<path d="M4 4H17V10H4Z"/><path d="M17 7H20V13H11V16"/><path d="M9.500 16H12.500V21H9.500Z"/>`,
    add:`<circle cx="8.500" cy="9" r="5"/><circle cx="15.500" cy="9" r="5"/><path d="M12 17v5M9.500 19.500h5"/>`,
    best:`<rect x="3" y="5" width="8" height="11" rx="1.500"/><rect x="13" y="5" width="8" height="11" rx="1.500"/><path d="M5 20.500h14M7 9.500v2M17 9.500v2"/>`,
    many:`<path d="M4 20V16M10 20V12M16 20V8M22 20V4"/><path d="M1.500 21.500h22"/>`
  };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA5-PRO-P-01", "Solves problems involving Venn diagrams, 2-way tables and conditional probability", true];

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


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · calledBack(id, words, ok) the short form for a narrow board, as a step’s back · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
  const calledBack = (id, words, ok) => long => { const v = S.votes[id], far = Object.values(words).reduce((a, b) => String(b).length > String(a).length ? b : a, ""); return long ? ` Your call: ${far}.` : v == null || !words[v] ? "" : v === ok ? " You called it." : ` Your call: ${words[v]}.`; };
  const EQ = t => `<span class="nw eqn">${t}</span>`;
  /* two or more columns side by side: [head, class] and rows of words */
  const cmpT = (heads, rows, on) => `<table class="cmp"><tr>${heads.map(h => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr>${rows.map((r, i) => `<tr class="${i === on ? "on" : ""}">${r.map((v, j) => `<td class="${heads[j][1] || ""}">${v}</td>`).join("")}</tr>`).join("")}</table>`;
  /* a table in the record that gets longer: once a step has finished, its rows are there. L = [[step, rows], …] */
  const told = id => S.step > IDX[id] || S.step === IDX[id] && S.votes[id] != null && (RV.id !== id || RV.t >= 1);   /* that question has been answered, and its answer has arrived */
  const doneS = id => IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && S.pr >= .97), grows = (L, f) => () => f((L.filter(x => x[0] === "" || doneS(x[0])).pop() || L[0])[1]);
  function onStepDone(){ workFit = ""; }
  const liveOn = () => !!(S.q && atRest() && ST[S.step] && (ST[S.step].sideKey === "live" || ST[S.step].hands)), lw = () => Math.max(3, G.u * .21);
  /* an answer that has just been given moves in; when a step is seen again it is there at once */
  let RV = { id:"", key:-1, t:1 };
  const rv = (k, id) => { const i = IDX[id]; if(i == null || k < i) return 0; if(k > i) return 1; if(S.votes[id] == null) return 0; return RV.id === id && RV.key === qKey ? ease(RV.t) : 1; };
  function onVote(id, v, first){ workFit = ""; if(!first || reduceMotion || !REVEAL.includes(id)) return; RV = { id, key:qKey, t:0 }; S.run = { rv:true }; wake(); }
  function runStep(dt){ if(S.run && S.run.rv){ RV.t = Math.min(1, RV.t + dt / (ST[IDX[RV.id]].ask.ms || 1100)); REST.clear(); if(RV.t >= 1) workFit = ""; return RV.t < 1; } return false; }
  /* the room for the graph on step k. o = { top, bot rows kept free (in units of the text), l room for the numbers up the side } */
  function plotAt(k, win, o){
    const b = o.box || boxAt(k), u = G.u, T = (o.top == null ? 2.2 : o.top) * u, D = (o.bot == null ? 3 : o.bot) * u, F = plotF({ x:b.x + o.l, y:b.y + T, w:Math.max(70, b.w - o.l - u * 1.5), h:Math.max(60, b.h - T - D) }, win);
    G.rc = { x0:F.x - o.l, x1:F.R + u * 1.4, y0:b.y, y1:b.y + b.h }; return F;
  }
  /* wide enough for every number up the side, at every scale this question uses, so the graph never jumps sideways */
  const LM = new Map();
  function leftM(tops, yf, tag){ const u = G.u, key = [qKey, tag || "", u.toFixed(2), tops.length].join("|"); let v = LM.get(key); if(v == null){ const h = G.H * .6; v = Math.max(...tops.map(y1 => { const st = nice(h / y1, Math.max(30, u * 2.3)); return Math.max(txW(yf(Math.floor(y1 / st) * st), u * .82), txW(yf(st), u * .82)); })) + u * .95; if(LM.size > 80) LM.clear(); LM.set(key, v); } return v; }
  const curveS = (sp, key, F, f, a, b, c, o) => { const n = 72, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n), y = f(x); if(y <= F.y1 * 1.002 && y >= F.y0 - 1e-9 && x >= F.x0 - 1e-6 && x <= F.x1 + 1e-6) P.push([F.X(x), F.Y(y)]); } if(P.length > 1) sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true }, o || {}))); };
  const met = (...a) => `<div class="met">See also: ${a.map(m => `<a href="${m[1]}" target="_blank" rel="noopener">${m[0]}</a>${m[2] ? ` (${m[2]})` : ""}`).join(", ")}</div>`;
  const stepr = (act, words, val, lo, hi) => `<div class="stepr"><span>${words}</span><button type="button" data-act="${act}" data-v="-1" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="1" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  const gBtn = `<button type="button" class="ovChip" data-act="grapher" data-v="1">On the grapher</button>`;


  /* ================= relate/parts.js: fractions, decimals and percentages as pictures (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js and steps.js. Not with net.js or poly.js (they have their own askD).
       numbers    a number is { k, … } with its value kept exactly in q = { n, d, v }: FN(3, 4) a fraction as it is written · MN(1, 1, 2) a mixed number (MN(…, true) below zero) · DN("0.45") a decimal · RN("0.1", "6") recurring · PCN("45") a percentage
                  nmH(x) as HTML, nmS(sp, key, x, y, z, o) on the board, nmW its width · decOf(q) its decimal, exact or with a dot over what repeats · readNum(text) reads one that was typed, or says what is wrong
                  partN(8, 3) eighths, pN(3, 8) 3 eighths, an(8) an · lcm, HC (highest common factor), facs (factors), cmpQ(a, b) (−1, 0, 1), mxH(n, d) an improper fraction as a mixed number, fH(n, d) a fraction as it is written (4/6 stays 4/6)
       pictures   fracS a stacked fraction on the board · barP a bar cut into parts, with more cuts (m, mt) or parts joined into groups (g, gt) · rodS lengths laid end to end, and what is left over · nlS a number line, with X(v) · sumS a row such as 3/4 = 15/20, its parts arriving in turn
       questions  askD(q, [[words, reason], …]) the first is right · Yes · mixAdd(add, q) wraps the kit's add: the choices are mixed
       steps      LINE(html, o) a line of working · liveD the last step, Explore (the tool has liveCard and needLive) · liveAt(k) its state while the board shows it · capS words on the board · wholeS "one whole" above a bar · chalB a challenge and its button
       room       roomK(k) the room for the picture on step k; it glides when a card comes or goes · pg(k, id, a, b) how far step id has gone
     ================= */
  const lcm = (a, b) => a / gcd(a, b) * b, HC = (a, b) => gcd(a, b), facs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; };
  const wN = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  /* the names of the parts: 3 quarters, 1 tenth, 5 twenty-firsts */
  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"], TENS = ["", "", "twent", "thirt", "fort", "fift", "sixt", "sevent", "eight", "ninet"];
  const partW = d => d === 2 ? "half" : d === 4 ? "quarter" : d === 100 ? "hundredth" : d === 1000 ? "thousandth" : d === 10000 ? "ten-thousandth" : d < 20 ? ORD[d] : d < 100 ? TENS[Math.floor(d / 10)] + (d % 10 ? `y-${ORD[d % 10]}` : "ieth") : `${d}th`;
  const partN = (d, n) => n === 1 ? partW(d) : d === 2 ? "halves" : partW(d) + "s", pN = (n, d) => `${n} ${partN(d, n)}`, an = d => /^(8|11|18|8\d)$/.test(String(d)) ? "an" : "a";
  const cmpQ = (a, b) => Math.sign(a.n * b.d - b.n * a.d), eqQ = (a, b) => cmpQ(a, b) === 0;
  const fH = (n, d) => n < 0 ? `<span class="nw">${MINUS}${FR(vs(-n), vs(d))}</span>` : FR(vs(n), vs(d));
  const mxH = (n, d) => { const a = Math.abs(n), w = Math.floor(a / d), r = a % d, s = n < 0 ? MINUS : ""; return r === 0 ? s + vs(w) : w ? `${s}${vs(w)}${FR(r, d)}` : s + FR(r, d); };

  /* ---------------- numbers, as they are written ---------------- */
  const FN = (n, d) => ({ k:"f", n, d, q:rat(n, d) });
  const MN = (w, n, d, neg) => ({ k:"m", w, n, d, neg:!!neg, q:rat((neg ? -1 : 1) * (w * d + n), d) });
  function DN(s){ s = String(s); const neg = /^[-\u2212]/.test(s), t = s.replace(/^[-\u2212]/, ""), dp = (t.split(".")[1] || "").length, p = Math.pow(10, dp), n = Math.round(+t * p); return { k:"d", s:t, neg, dp, q:rat((neg ? -1 : 1) * n, p) }; }
  /* RN("0.1", "6") is 0.1666… */
  function RN(a, rep, neg){ const dp = (a.split(".")[1] || "").length, p = Math.pow(10, dp), m = Math.pow(10, rep.length) - 1, n = Math.round(+a * p) * m + +rep; return { k:"r", a:/\./.test(a) ? a : a + ".", rep, neg:!!neg, q:rat((neg ? -1 : 1) * n, p * m) }; }
  function PCN(s){ const D = DN(s); return { k:"p", s:D.s, neg:D.neg, q:rat(D.q.n, D.q.d * 100) }; }
  /* the digits that repeat have a dot over the first and the last. In a string that dot is the character U+0307 after its digit;
     dotH makes the HTML (parts.css draws the dot, so it never depends on the font) and dtS the board */
  const DOT = "\u0307", noDot = s => String(s).split(DOT).join(""), dotH = s => String(s).replace(/(\d)\u0307/g, `<span class="rd">$1</span>`);
  function dtS(sp, key, x, y, s, fs, o){
    const t = noDot(s), w = txW(t, fs), x0 = o && o.a === "start" ? x : x - w / 2; sp.push(txS(key, x0, y, t, Object.assign({ fs, a:"start", fix:true, own:true }, o, { a:"start" })));
    let i = 0; for(const ch of String(s)){ if(ch === DOT){ const c = x0 + txW(t.slice(0, i - 1), fs) + txW(t[i - 1], fs) / 2; sp.push(rawS(key + "d" + i, `<circle cx="${f1(c)}" cy="${f1(y - fs * .82)}" r="${f1(fs * .085)}" fill="${(o && o.c) || COL.ink}"/>`, { o:!o || o.o == null ? 1 : o.o, z:!o || o.z == null ? 3 : o.z })); } else i++; }
    return w;
  }
  const dots = r => r.length === 1 ? r + DOT : r[0] + DOT + r.slice(1, -1) + r[r.length - 1] + DOT;
  function nmT(x){ const s = x.neg || x.k === "f" && x.n < 0 ? MINUS : ""; return x.k === "d" ? s + x.s : x.k === "r" ? s + x.a + dots(x.rep) : x.k === "p" ? s + x.s + "%" : x.k === "m" ? `${s}${x.w} ${x.n}/${x.d}` : `${s}${Math.abs(x.n)}/${x.d}`; }
  const nmH = x => x.k === "f" ? fH(x.n, x.d) : x.k === "m" ? `<span class="nw">${x.neg ? MINUS : ""}${x.w}${FR(x.n, x.d)}</span>` : `<span class="nw">${dotH(nmT(x))}</span>`;
  /* the decimal for an exact value: { s, rep } */
  function decOf(q){
    const neg = q.n < 0, a = Math.abs(q.n), w = Math.floor(a / q.d); let r = a % q.d, s = ""; const seen = new Map();
    while(r && !seen.has(r) && s.length < 40){ seen.set(r, s.length); r *= 10; s += Math.floor(r / q.d); r %= q.d; }
    const i = r ? seen.get(r) : null; return { neg, w, s:i == null ? s : s.slice(0, i), rep:i == null ? "" : s.slice(i) };
  }
  const decT = q => { const D = decOf(q); return (D.neg ? MINUS : "") + D.w + (D.s || D.rep ? "." + D.s + (D.rep ? dots(D.rep) : "") : ""); };
  const pctT = q => { const D = decT(rat(q.n * 100, q.d)); return D + "%"; };
  const N_ = t => readNum(t).x;   /* a number from the way it is written */
  /* what someone typed: 3/4, 1 1/2, -0.35, 45%, 0.(3) or 0.3... for recurring */
  function readNum(t){
    let s = String(t).trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/,/g, "."); if(!s) return { err:"Type a number, such as 3/4, 0.35 or 45%." };
    const neg = s[0] === "-"; if(neg) s = s.slice(1).trim(); let m, x = null;
    if(m = /^(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[2] === 0) return { err:"You can’t have 0 on the bottom: you can’t cut a whole into no parts." }; x = FN((neg ? -1 : 1) * +m[1], +m[2]); }
    else if(m = /^(\d{1,3})\s+(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[3] === 0) return { err:"You can’t have 0 on the bottom." }; if(+m[2] >= +m[3]) return { err:"In a mixed number the fraction part is less than 1." }; x = MN(+m[1], +m[2], +m[3], neg); }
    else if(m = /^(\d{1,3}(?:\.\d{1,3})?)\s*%$/.exec(s)) x = PCN((neg ? "-" : "") + m[1]);
    else if(m = /^(\d{1,3})?\.(\d{0,3})\((\d{1,3})\)$/.exec(s)){ if(/^(0+|9+)$/.test(m[3])) return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.${m[2]}`, m[3], neg); }
    else if(m = /^(\d{1,3})?\.(\d)(\2{1,8})\.\.\.?$/.exec(s) || /^(\d{1,3})?\.(\d)()\.\.\.$/.exec(s)){ if(m[2] === "0" || m[2] === "9") return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.`, m[2], neg); }
    else if(/^(\d{1,3}(\.\d{1,4})?|\.\d{1,4})$/.test(s)) x = DN((neg ? "-" : "") + (s[0] === "." ? "0" + s : s));
    return x ? { x } : { err:`I can’t read “${esc(String(t).trim())}”. Type 3/4, 1 1/2, 0.35, 45%, or 0.(3) for a recurring decimal.` };
  }

  /* ---------------- on the board ---------------- */
  /* a stacked fraction with its middle at (x, y). o = { fs, c, o, a:"start" | "middle" } → its box */
  function fracS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, N = String(n), D = String(d), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3, x0 = o.a === "start" ? x : x - w / 2, xm = x0 + w / 2, T = { fs, c, o:op, fix:true, own:true, halo:o.halo === false ? false : undefined, z:o.z == null ? 3 : o.z };
    sp.push(txS(key + "n", xm, y - fs * .28, N, T), txS(key + "d", xm, y + fs * .98, D, T), lnS(key + "l", [x0 + 1, y], [x0 + w - 1, y], c, { sw:Math.max(1.5, fs * .085), o:op, z:T.z }));
    return { x0, x1:x0 + w, y0:y - fs * 1.05, y1:y + fs * 1.05, w };
  }
  const fracW = (n, d, fs) => Math.max(txW(String(n), fs), txW(String(d), fs)) + fs * .3;
  function nmW(x, fs){ const s = x.neg || x.k === "f" && x.n < 0 ? txW(MINUS, fs) : 0; return x.k === "f" ? s + fracW(Math.abs(x.n), x.d, fs * .82) : x.k === "m" ? s + txW(String(x.w), fs) + fs * .06 + fracW(x.n, x.d, fs * .74) : txW(noDot(nmT(x)), fs); }
  /* a number as it is written, middle at (x, y) */
  function nmS(sp, key, x, y, z, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, W = nmW(z, fs), T = { fs, c, o:op, fix:true, own:true, halo:false, z:o.z == null ? 3 : o.z }, neg = z.neg || z.k === "f" && z.n < 0; let x0 = x - W / 2;
    if(z.k === "f" || z.k === "m"){
      if(neg){ sp.push(txS(key + "s", x0, y + fs * .34, MINUS, Object.assign({}, T, { a:"start" }))); x0 += txW(MINUS, fs); }
      if(z.k === "m"){ sp.push(txS(key + "w", x0, y + fs * .34, String(z.w), Object.assign({}, T, { a:"start" }))); x0 += txW(String(z.w), fs) + fs * .06; }
      fracS(sp, key, x0, y, Math.abs(z.n), z.d, { fs:fs * (z.k === "m" ? .74 : .82), c, o:op, a:"start", z:T.z, halo:false });
    } else dtS(sp, key + "t", x, y + fs * .34, nmT(z), fs, { c, o:op, halo:false, z:T.z });
    return { x0:x - W / 2, x1:x + W / 2, w:W };
  }
  /* a bar cut into parts. F = { x, y, w (one whole), h }. o = { n of d shaded, W wholes drawn, c colour, f its pale colour, show how much of the shading is there (0 to 1), cut how much of the cuts,
       m each part cut into m more, mt how far those cuts have come · g parts joined into groups of g, gt how far · thin no heavy lines · hat [from, to, colour] hatched · flat the wholes not marked } */
  function barP(sp, key, F, o){
    const W = o.W || 1, d = o.d, m = o.m || 1, mt = o.mt == null ? 0 : o.mt, g = o.g || 1, gt = o.gt == null ? 0 : o.gt, cut = o.cut == null ? 1 : o.cut, show = o.show == null ? 1 : o.show, c = o.c || COL.start, f = o.f || "#bfdbfe", x1 = F.x + F.w * W, r = Math.min(7, F.h * .16); let s = "";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="#fff"/>`;
    const id = `cp${key}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id})">`;
    const nx = o.n / d * F.w * show; if(nx > .2) s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(nx)}" height="${f1(F.h)}" fill="${f}"/>`;
    if(o.hat){ const [a, b, hc] = o.hat, xa = F.x + a * F.w, xb = F.x + b * F.w; s += `<rect x="${f1(xa)}" y="${f1(F.y)}" width="${f1(xb - xa)}" height="${f1(F.h)}" fill="${hc}" opacity=".16"/>`; for(let x = xa - F.h; x < xb; x += 9) s += `<line x1="${f1(Math.max(x, xa))}" y1="${f1(F.y + F.h - Math.max(0, xa - x))}" x2="${f1(Math.min(x + F.h, xb))}" y2="${f1(F.y + F.h - (Math.min(x + F.h, xb) - x))}" stroke="${hc}" stroke-width="1.6" opacity=".7"/>`; }
    const px = F.w / d; let L = "";
    if(cut > .01) for(let i = 1, fine = px < 3.2 && d % 10 === 0; i < d * W - 1e-9; i++){ if(fine && i % 10) continue; const keep = i % d === 0 || g === 1 || i % g === 0, a = keep ? 1 : 1 - gt; if(a < .02) continue; const x = F.x + i * px, wh = i % d === 0 && !o.flat; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * (wh ? 1 : cut))}" stroke="${wh ? COL.ink : c}" stroke-width="${wh ? 2.6 : px < 9 ? 1 : px < 18 ? 1.4 : 2}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}/>`; }
    if(m > 1 && mt > .01 && px / m >= 3.2){ const pm = px / m; for(let i = 0; i < d * W - 1e-9; i++) for(let j = 1; j < m; j++){ const x = F.x + i * px + j * pm; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * mt)}" stroke="${COL.times}" stroke-width="${pm < 5 ? .7 : pm < 9 ? 1 : 1.5}"${pm < 5 ? ` opacity=".7"` : ""}/>`; } }
    s += L + "</g>";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="none" stroke="${o.ed || COL.line}" stroke-width="2.4"/>`;
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o, keep:o.keep === false ? undefined : { x0:F.x, x1, y0:F.y, y1:F.y + F.h } }));
  }
  /* rods of length r laid along a length T, F = { x, y, s (one unit), h }: whole rods, then what is left over */
  function rodS(sp, key, F, T, r, o){
    o = o || {}; const n = Math.floor(T / r + 1e-9), left = r6(T - n * r), upto = o.t == null ? 1 : o.t, c = o.c || COL.tealD; let s = "", shown = upto * (n + (left > 0 ? 1 : 0));
    for(let i = 0; i < n; i++){ const a = clamp(shown - i, 0, 1); if(a <= 0) break; const x = F.x + i * r * F.s; s += `<rect x="${f1(x + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, r * F.s - 1.6))}" height="${f1(F.h)}" rx="${f1(Math.min(5, F.h * .2, r * F.s * .3))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${c}" stroke-width="1.5" opacity="${a.toFixed(2)}"/>`; }
    if(left > 0){ const a = clamp(shown - n, 0, 1), xa = F.x + n * r * F.s, xb = F.x + T * F.s; if(a > 0){ s += `<g opacity="${a.toFixed(2)}"><rect x="${f1(xa + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, xb - xa - 1.6))}" height="${f1(F.h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.5" stroke-dasharray="4 3"/></g>`; } }
    sp.push(rawS(key, s, { z:1, o:o.o == null ? 1 : o.o }));
    const fs = Math.min(G.u * .86, F.h * .62), lab = String(r); if(upto >= 1 && r * F.s > txW(lab, fs) + 5) for(let i = 0; i < n; i++) if(n < 13 || i % 2 === 0) sp.push(txS(key + "n" + i, F.x + (i + .5) * r * F.s, F.y + F.h / 2 + fs * .34, lab, { fs, c:"#115e59", fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    if(left > 0 && upto >= 1 && left * F.s > txW(vs(left), fs) + 3) sp.push(txS(key + "L", F.x + (n * r + left / 2) * F.s, F.y + F.h / 2 + fs * .34, vs(left), { fs, c:COL.red, fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    return { n, left };
  }
  /* a number line. F = { x0, x1, y, a, b }: a and b are the numbers at its ends */
  const nlF = (x0, x1, y, a, b) => ({ x0, x1, y, a, b, X:v => x0 + (v - a) / (b - a) * (x1 - x0), V:x => a + (x - x0) / (x1 - x0) * (b - a) });
  /* o = { big:[values with a number], lab(v), small: a mark every so often } */
  function nlS(sp, key, F, o){
    const u = G.u; let s = `<line x1="${f1(F.x0 - u * .5)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .5)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`;
    if(o.small){ const px = o.small / (F.b - F.a) * (F.x1 - F.x0); if(px > 4) for(let i = Math.ceil(F.a / o.small - 1e-6); i * o.small <= F.b + 1e-6; i++){ const x = F.X(i * o.small); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .28)}" x2="${f1(x)}" y2="${f1(F.y + u * .28)}" stroke="${COL.soft}" stroke-width="1.5"/>`; } }
    const B = o.big.filter(v => v >= F.a - 1e-9 && v <= F.b + 1e-9); B.forEach(v => { const x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .5)}" x2="${f1(x)}" y2="${f1(F.y + u * .5)}" stroke="${COL.line}" stroke-width="2.6"/>`; });
    sp.push(rawS(key, s, { z:0, o:o.o == null ? 1 : o.o, lines:[{ x1:F.x0, y1:F.y, x2:F.x1, y2:F.y }] }));
    B.forEach((v, i) => sp.push(txS(key + "b" + r6(v), F.X(v), F.y + u * 1.6, o.lab ? o.lab(v) : vs(v, 3), { fs:u * .92, c:COL.muted, fix:true, own:true, z:2, o:o.o == null ? 1 : o.o })));
  }
  /* a row of numbers and signs with its middle at x. L = [["f", n, d, colour, from], ["x", number, colour, from], ["t", "=", colour, from], …]; from: when it arrives, on the scale of t */
  function sumS(sp, key, x, y, L, fs, t){
    const ws = L.map(z => z[0] === "f" ? fracW(z[1], z[2], fs) : z[0] === "x" ? nmW(z[1], fs * 1.1) : txW(z[1], fs * 1.05) + (z[1].length < 2 ? fs * .5 : fs * .24)), on = L.map(z => { const f = z[0] === "f" ? z[4] : z[3]; return f == null ? 1 : clamp((t == null ? 9 : t) - f, 0, 1); }), tot = ws.reduce((a, w, i) => a + w * on[i], 0); let cx = x - tot / 2;
    L.forEach((z, i) => { const w = ws[i] * on[i], o = seg(on[i], .35, 1); if(o > 0){ if(z[0] === "f") fracS(sp, key + i, cx + w / 2, y, z[1], z[2], { fs, c:z[3], o }); else if(z[0] === "x") nmS(sp, key + i, cx + w / 2, y, z[1], { fs:fs * 1.1, c:z[2], o }); else sp.push(txS(key + i, cx + w / 2, y + fs * .36, z[1], { fs:fs * 1.05, c:z[2] || COL.ink, fix:true, own:true, o })); } cx += w; });
    return tot;
  }

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a full stop after a fraction never starts the next line */
  const F1 = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, STOP = new RegExp(`((?:<span class="nw">(?:[^<]|${F1}|<span class="rd">[^<]*</span>)*</span>)|${F1})([.,?;:])`, "g"), noOrph = s => typeof s === "string" ? s.replace(/…\./g, "…").replace(STOP, `<span class="nw">$1$2</span>`) : s;
  function mixAdd(add0, q){
    return (id, t, tip, o) => {
      if(o && o.ask){ const a = o.ask; if(!a.keep) a.opts = shufBy(q, a.opts, id); a.q = noOrph(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = noOrph(a.why[k]); }); a.opts = a.opts.map(z => [z[0], noOrph(z[1]), ...z.slice(2)]); }
      if(o && typeof o.say === "string") o.say = noOrph(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = noOrph(x.sent); }); add0(id, t, noOrph(tip), o);
    };
  }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){
    let b;
    if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
    else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7)));
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b;
  }
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };

  /* ---------------- steps, words on the board and challenges ---------------- */
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const LINE = (h, o) => Object.assign({ h }, o || {});
  const liveAt = k => isS(k, "live") && !G.card ? needLive() : null, capS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.muted, fix:true, own:true }, o || {})));
  /* one whole, shown above a bar */
  function wholeS(sp, F, o){ const u = G.u, y = F.y - u * .75, op = o == null ? 1 : o; sp.push(rawS("wh1", `<path d="M${f1(F.x)} ${f1(y - u * .3)}V${f1(y + u * .3)}M${f1(F.x)} ${f1(y)}H${f1(F.x + F.w)}M${f1(F.x + F.w)} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.soft}" stroke-width="1.8" fill="none"/>`, { z:0, o:op })); capS(sp, "wh1t", F.x + F.w / 2, y - u * .5, "one whole", { fs:u * .84, o:op }); }
  const chalB = (L, text, done, go) => `${text ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ ${text}` : text}</div>` : ""}<div class="ovBtns">${chip("chal", 1, text ? done ? "Another one" : "Skip this one" : "Give me a challenge", text && done ? " go" : "")}${go || ""}</div>`;


  /* ================= chance/chance.js: chances as exact fractions, and real random goes (the Probability series) =================
     After relate/util, bits, stage, steps and parts. S.set.form says how a chance is written: "f" a fraction, "d" a decimal, "p" a percentage. One with no exact decimal (1/3) is always a fraction.
       qx a × b · qp a + b · qn 1 − a                                       (all rat(n, d) from bits.js, exact and in lowest terms)
       cT(q) as text · cH(q) as HTML · cS(sp, key, x, y, q, o) on the board, on its own white plate, middle at (x, y) → { w, h }
       cEq(q) 4/25 = 16% (its other name) · ft(k) the size of small words on the board · ofN(n, N) "16 of 100"
       sRng(seed) a random number maker that always gives the same numbers for one seed (where people stand) · luck() a real random number · tally(n, p) how many of n goes come off, each with chance p
       askN(right, [[value, reason], …], word, o) a question whose choices are numbers, smallest first; the first value is right
       kept(q, salt, n) the numbers 0 to n − 1 in a mixed order that stays the same for one question
     ================= */
  const qx = (a, b) => rat(a.n * b.n, a.d * b.d), qp = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), qn = a => rat(a.d - a.n, a.d), Qr = a => rat(a[0], a[1]);
  const ends10 = q => { let d = q.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
  const formOf = q => S.set.form === "f" || !ends10(q) ? "f" : S.set.form;
  const cT = (q, f) => { f = f || formOf(q); return f === "p" ? vs(q.v * 100, 4) + "%" : q.d === 1 ? String(q.n) : f === "d" ? vs(q.v, 6) : `${q.n}/${q.d}`; };
  const cH = (q, f) => { f = f || formOf(q); return f === "f" && q.d !== 1 ? FR(q.n, q.d) : `<span class="nw">${cT(q, f)}</span>`; };
  /* the same chance written another way */
  const cEq = q => { const f = formOf(q) === "f" ? "p" : "f"; return ends10(q) || f === "f" ? cH(q, f) : ""; };
  const ofN = (n, N) => `<span class="nw">${vs(n)} of ${vs(N)}</span>`;
  /* the size of small words and chances on the board: k times the text size, and never too small to read on a phone */
  const ft = k => Math.max(G.u * k, G.card ? 0 : 11.6);
  function cS(sp, key, x, y, q, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, z = o.z == null ? 3 : o.z, f = formOf(q) === "f" && q.d !== 1, w = f ? fracW(q.n, q.d, fs * .9) : txW(cT(q), fs) + fs * .3, h = f ? fs * 2 : fs * 1.2;
    if(o.bg !== false) sp.push(rawS(key + "p", `<rect x="${f1(x - w / 2 - fs * .12)}" y="${f1(y - h / 2)}" width="${f1(w + fs * .24)}" height="${f1(h)}" rx="${f1(fs * .3)}" fill="${o.bg || "#fff"}"/>`, { z:z - 1, o:op }));
    if(f) fracS(sp, key, x, y, q.n, q.d, { fs:fs * .9, c, o:op, halo:false, z }); else sp.push(txS(key + "t", x, y + fs * .35, cT(q), { fs, c, o:op, fix:true, own:true, halo:false, z }));
    return { w, h };
  }
  const sRng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hashS = s => { let h = 2166136261; for(const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const luck = () => Math.random();
  const tally = (n, p) => { let k = 0; for(let i = 0; i < n; i++) if(luck() < p) k++; return k; };
  const KEPT = new Map();
  function kept(q, salt, n){ const key = qSig(q) + "|" + salt + "|" + n; let a = KEPT.get(key); if(!a){ const r = sRng(hashS(key)); a = [...Array(n).keys()]; for(let i = n - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if(KEPT.size > 60) KEPT.clear(); KEPT.set(key, a); } return a; }
  /* numbers to choose from, smallest first. L[0] is the right one; the rest are dropped if they are the same as one before, not positive, or not worth telling apart */
  function askN(q, L, word, o){
    const w = word || (v => vs(v)), seen = [], keep = []; L.forEach(z => { if(!z || !(z[0] > 0) || seen.some(v => Math.abs(v - z[0]) < 1e-9) || keep.length >= ((o && o.n) || 3)) return; seen.push(z[0]); keep.push(z); });
    const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}, ids = s.map((z, i) => "abcdef"[i]); s.forEach((z, i) => { why[ids[i]] = z[1]; });
    return Object.assign({ q, opts:s.map((z, i) => [ids[i], w(z[0])]), ok:ids[s.indexOf(keep[0])], why, words:s.reduce((m, z, i) => { m[ids[i]] = w(z[0]); return m; }, {}), keep:true, ms:1600 }, o || {});
  }


  /* ================= chance/crowd.js: a crowd of people who show what happened to them (the Probability series) =================
     After chance.js. A chance is a share of a crowd: the same people walk from one picture to the next, so students can follow them.
     One person is cut into strips, one for each go: the left strip is the first go, the next strip the second. A strip is grey before that go, full colour when it comes off
     (first blue, second orange, third purple) and white when it doesn't. So blue and orange is both, all white is none.
       figH(x, y, h, looks, o) one person as SVG, h tall, middle at (x, y) · look(v, j, t) how strip j looks: v = 0 not yet, 1 came off, 2 didn't; t from 0 to 1 while it changes
       crowdS(sp, key, [{ x, y, h, L:[looks], o }], o) all of them as one picture
       seat(F, i) seat i in a block F = { x, y, cols, p } (p: the space for one person) · blockIn(box, n, o) the biggest block of n that fits in a box · walk(a, b, t) between two seats
       treeG(box, sizes, o) a tree with the crowd at its ends: sizes = [[n], [in, out], [in in, in out, out in, out out], …] → { p, cols, node:[[{ x, y, w, n }]…], leaf:[{ x, y, w, h, cy, n, cols, p }], right }
       pillS a number on the tree · branchS a branch · squareG(box, C, R) the square cut across and down · braceS a bracket with its words
     ================= */
  const PC = ["#2563eb", "#f97316", "#8b5cf6"], PTX = [COL.start, COL.step, COL.times], PWAIT = "#cbd5e1", PEDGE = "#94a3b8";
  /* the outline of one person, 100 tall, cut into 1, 2 or 3 strips */
  (function(){
    const head = [], body = [], w = 36; for(let i = 0; i < 28; i++){ const a = i / 28 * 2 * Math.PI; head.push([20 * Math.cos(a), -28 + 20 * Math.sin(a)]); }
    body.push([-w, 42]); for(let i = 0; i <= 18; i++){ const a = Math.PI + i / 18 * Math.PI; body.push([w * Math.cos(a), 21 + 27 * Math.sin(a)]); } body.push([w, 42], [w - 2.2, 47], [w - 7, 49], [-w + 7, 49], [-w + 2.2, 47]);
    const cut = (P, x0, x1) => { const half = (Q, f, x) => { const o = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], ia = f(a[0]), ib = f(b[0]); if(ia) o.push(a); if(ia !== ib){ const t = (x - a[0]) / (b[0] - a[0]); o.push([x, a[1] + t * (b[1] - a[1])]); } }); return o; }; return half(half(P, v => v >= x0, x0), v => v <= x1, x1); };
    const d = P => P.length < 3 ? "" : "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z"; let s = "";
    [[-99, 99], [-99, 0, 99], [-99, -12, 12, 99]].forEach((X, m) => { for(let i = 0; i <= m; i++) s += `<path id="fg${m + 1}_${i}" d="${d(cut(head, X[i], X[i + 1]))}${d(cut(body, X[i], X[i + 1]))}"/>`; });
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute"; e.innerHTML = `<defs>${s}</defs>`; document.body.appendChild(e);
  })();
  const LK0 = [PWAIT, PWAIT], LK2 = ["#ffffff", PEDGE], LK1 = PC.map(c => [c, c]);
  function look(v, j, t){ if(!v || t <= 0) return LK0; const b = v === 1 ? LK1[j] : LK2; return t == null || t >= 1 ? b : [mixC(PWAIT, b[0], t), mixC(PWAIT, b[1], t)]; }
  function figH(x, y, h, L, o){ return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}>${L.map((c, i) => `<use href="#fg${L.length}_${i}" fill="${c[0]}" stroke="${c[1]}" stroke-width="5"/>`).join("")}</g>`; }
  const crowdS = (sp, key, P, o) => sp.push(rawS(key, P.filter(p => p && (p.o == null || p.o > .01)).map(p => figH(p.x, p.y, p.h, p.L, p.o)).join(""), Object.assign({ z:2 }, o || {})));
  const seat = (F, i) => ({ x:F.x + (i % F.cols + .5) * F.p, y:F.y + (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .94 });
  function blockIn(b, n, o){
    o = o || {}; let best = null; const cs = o.cols ? [o.cols] : [...Array(n).keys()].map(i => i + 1);
    cs.forEach(c => { const r = Math.ceil(n / c), p = Math.min(b.w / c, b.h / r, o.max || 1e9); if(!best || p > best.p + 1e-6) best = { cols:c, rows:r, p }; });
    const w = best.cols * best.p, h = best.rows * best.p; return Object.assign(best, { n, w, h, x:o.left ? b.x : b.x + (b.w - w) / 2, y:o.top ? b.y : b.y + (b.h - h) / 2 });
  }
  /* people walk: a small bob on the way, and those nearer the front leave first */
  const late = (e, i, n, lag) => ease(clamp((e - (n > 1 ? i / (n - 1) : 0) * lag) / (1 - lag), 0, 1));
  function walk(a, b, t){ const d = Math.hypot(b.x - a.x, b.y - a.y), h = lerp(a.h, b.h, t); return { x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t) - (t > 0 && t < 1 && d > h ? Math.abs(Math.sin(t * Math.PI * clamp(d / h / 1.6, 1, 9))) * h * .1 : 0), h }; }

  /* ---------------- the tree ----------------
     o = { lab: room for the words beside the ends, pw: how wide a number is, gap: the least a branch may be (all in units of the text), minH: the least room for one end, max: the most room for one person } */
  function treeG(b, sizes, o){
    const u = G.u, m = sizes.length - 1, L = sizes[m], lab = o.lab * u, pw = o.pw * u, gap = o.gap * u, g1 = u * (o.g1 == null ? .55 : o.g1), g2 = u * (o.g2 == null ? 1.3 : o.g2), minH = u * (o.minH || 2), wA = Math.max(u * 4, b.w - lab - m * (pw + gap)), nG = L.length, gaps = [...Array(nG - 1).keys()].map(i => i % 2 ? g2 : g1), gT = gaps.reduce((a, x) => a + x, 0);
    let best = null; for(let c = 2; c <= 16; c++){ let lo = 2, hi = Math.min(wA / c, u * (o.max || 1.7)); const need = p => L.reduce((a, n) => a + Math.max(Math.ceil(n / c) * p, minH), 0) + gT; if(need(lo) > b.h) continue; if(need(hi) > b.h) for(let i = 0; i < 22; i++){ const q = (lo + hi) / 2; if(need(q) > b.h) hi = q; else lo = q; } else lo = hi; if(!best || lo > best.p + .05) best = { cols:c, p:lo }; }
    if(!best) best = { cols:10, p:Math.max(4, b.h / 30) };
    const { cols, p } = best, wL = cols * p, spare = Math.max(0, b.w - lab - wL - m * (pw + gap)), gp = gap + Math.min(spare / m, u * 3.4), x0 = b.x + Math.max(0, b.w - lab - wL - m * (pw + gp)) / 2, H = L.map(n => Math.max(Math.ceil(n / cols) * p, minH)), tot = H.reduce((a, h) => a + h, 0) + gT; let y = b.y + Math.max(0, (b.h - tot) / 2);
    const xL = x0 + m * (pw + gp), leaf = L.map((n, i) => { const r = Math.ceil(n / cols), F = { n, cols, p, x:xL, w:wL, h:H[i], top:y, cy:y + H[i] / 2, y:y + (H[i] - r * p) / 2, bot:y + H[i] }; y += H[i] + (gaps[i] || 0); return F; });
    const node = []; for(let l = m - 1; l >= 0; l--){ const kids = l === m - 1 ? leaf : node[l + 1]; node[l] = sizes[l].map((n, i) => ({ n, w:pw, h:u * 1.75, x:x0 + l * (pw + gp), cy:(kids[2 * i].cy + kids[2 * i + 1].cy) / 2, top:kids[2 * i].top, bot:kids[2 * i + 1].bot })); }
    return { p, cols, node, leaf, gp, xLab:xL + wL + u * .5, right:xL + wL + lab, x0, m };
  }
  /* people waiting beside a number on the tree, in the room their two branches will need */
  function waitB(T, nd, right){ const u = G.u, x = nd.x + nd.w + u * .45, h = nd.bot - nd.top, w = right - x; let c = 1; while(c < 40 && (Math.ceil(nd.n / c) * T.p > h || Math.ceil(nd.n / c) > c * 1.15) && (c + 1) * T.p <= w) c++; const r = Math.ceil(nd.n / c), H = r * T.p; return { n:nd.n, cols:c, p:T.p, x, y:Math.max(nd.top, Math.min(nd.bot - H, nd.cy - H / 2)), w:c * T.p, h:H }; }
  function pillS(sp, key, nd, t, o){ o = o || {}; const u = G.u, c = o.c || COL.line, fs = o.fs || u * 1.02; sp.push(rawS(key + "r", `<rect x="${f1(nd.x)}" y="${f1(nd.cy - nd.h / 2)}" width="${f1(nd.w)}" height="${f1(nd.h)}" rx="${f1(nd.h * .34)}" fill="${o.f || "#fff"}" stroke="${c}" stroke-width="2"/>`, { z:2, o:o.o })); sp.push(txS(key + "t", nd.x + nd.w / 2, nd.cy + fs * .35, t, { fs, c, fix:true, own:true, halo:false, o:o.o })); }
  /* a branch grows from its number to its end; on = a branch where the go came off */
  function branchS(sp, key, a, b, t, o){ o = o || {}; if(t <= 0) return; const p = [a.x + a.w, a.cy], q = [b.x - G.u * (o.short == null ? .3 : o.short), b.cy]; sp.push(lnS(key, p, lerp2(p, q, t), o.c || COL.soft, { sw:o.sw || 2.6, z:0, o:o.o, dash:o.dash })); }
  const midB = (a, b, t, short) => lerp2([a.x + a.w, a.cy], [b.x - G.u * (short == null ? .3 : short), b.cy], t == null ? .5 : t);

  /* ---------------- the square: across for the first go, down for the second ---------------- */
  function squareG(b, C, R, o){ o = o || {}; const u = G.u, L = u * (o.left == null ? 4.6 : o.left), T = u * (o.top == null ? 2.9 : o.top), p = Math.min((b.w - L - u * .4) / C, (b.h - T - u * (o.bot == null ? .4 : o.bot)) / R), w = C * p, h = R * p; return { rt:b.x + b.w, p, C, R, w, h, x:b.x + L + (b.w - L - u * .4 - w) / 2, y:b.y + T + Math.max(0, (b.h - T - u * (o.bot == null ? .4 : o.bot) - h) / 2) }; }
  /* a bracket: along the top (dir "t") or down the left (dir "l"), from a to b, with words */
  function braceS(sp, key, dir, at, a, b, o){
    const u = G.u, g = u * .42, c = o.c || COL.line, r = Math.min(g, (b - a) / 2); if(b - a < 2) return;
    const d = dir === "t" ? `M${f1(a + 1)} ${f1(at)}v${f1(-r)}H${f1(b - 1)}v${f1(r)}` : `M${f1(at)} ${f1(a + 1)}h${f1(-r)}V${f1(b - 1)}h${f1(r)}`; sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`, { z:1, o:o.o }));
  }


  /* ================= chance/play.js: trying it by hand, and could it be luck? (the Probability series) =================
     After crowd.js. Two Shots has its own copies of some of these, so don't include this file there.
       got(k, id) from 0 to 1: how far the answer to question id has moved in on step k (1 on every later step)
       goRun(kind, from, m, o) m goes one after another, the first being number `from`; o = { one: how long a single go takes, gap, len: for many } → S.run · runOf(kind) that run while it plays · stopRun()
       trayP(box, caps, words, colours, o) trays side by side that hold pairs or people: o = { k: how wide one is for its height, max } · inP(F, i) where number i sits · trayS draws them
       binP(N, p) the exact chance of 0, 1, … N · farW(share) how often luck does that, in words
     ================= */
  const got = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k === i ? rv(k, id) : k === i + 1 && S.votes[id] == null ? ease(seg(G.e, 0, .4)) : 1; };
  const stopRun = () => { if(S.run && S.run.f) S.run = null; }, runOf = kind => S.run && S.run.kind === kind ? S.run : null;
  function goRun(kind, from, m, o){
    if(reduceMotion){ draw(); return; } const one = m === 1, gap = one ? 0 : Math.min(o.gap, (o.all || 1e9) / m), len = one ? o.one : o.len;
    S.run = { kind, t:0, from, m, one, gap, len, shown:from, f(dt){ this.t += dt; this.shown = from + (one ? (this.t >= len ? 1 : 0) : clamp(Math.floor((this.t - len) / gap) + 1, 0, m)); return this.t < len + gap * (m - 1); } }; wake();
  }
  { const rs0 = runStep; runStep = dt => { const r = S.run; return r && r.f ? r.f(dt) : rs0(dt); }; }
  const ppl = n => n === 1 ? "person" : "people";
  function trayP(b, caps, words, cols, o){
    o = o || {}; const u = G.u, n = caps.length, g = u * (o.g || .7), w = (b.w - g * (n - 1)) / n, k = o.k || 1, W = w - u * .5, H = b.h - u * .45; let p = Math.min(o.max || u * 1.7, H, W / k);
    caps.forEach(c => { let q = p; for(let i = 0; i < 200; i++){ const m = Math.max(1, Math.floor(W / (q * k) + 1e-6)); if(Math.ceil(c / m) * q <= H) break; q *= .97; } p = Math.min(p, q); });
    return words.map((word, i) => { const m = Math.max(1, Math.floor(W / (p * k) + 1e-6)), x = b.x + i * (w + g); return { x, y:b.y, w, h:b.h, i, word, c:cols[i], p, k, cols:m, x0:x + (w - m * p * k) / 2, yb:b.y + b.h - u * .22 }; });
  }
  const inP = (F, i) => ({ x:F.x0 + (i % F.cols + .5) * F.p * F.k, y:F.yb - (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .9 });
  function trayS(sp, key, F, n, o){
    o = o || {}; const u = G.u; F.forEach((f, i) => { sp.push(rawS(key + i, `<path d="M${f1(f.x)} ${f1(f.y)}V${f1(f.y + f.h - 6)}a6 6 0 0 0 6 6H${f1(f.x + f.w - 6)}a6 6 0 0 0 6 -6V${f1(f.y)}" fill="${o.f ? o.f[i] : "#f8fafc"}" stroke="${f.c}" stroke-width="2.4" stroke-linecap="round"/>`, { z:0, o:o.o })); sp.push(txS(key + "w" + i, f.x + f.w / 2, f.y + f.h + u * 1.15, f.word, { cls:"ui", fs:Math.min(ft(.86), f.w / txW(f.word, 1, "ui")), c:f.c, fix:true, own:true, o:o.o })); if(n) sp.push(txS(key + "n" + i, f.x + f.w / 2, f.y - u * .4, vs(n[i]), { fs:u * 1.2, c:f.c, fix:true, own:true, cnt:true, o:o.o })); });
  }
  function binP(N, p){ const o = [Math.pow(1 - p, N)]; for(let k = 1; k <= N; k++) o.push(p >= 1 ? 0 : o[k - 1] * (N - k + 1) / k * p / (1 - p)); return o; }
  const farW = f => f >= .2 ? "often" : f >= .05 ? "sometimes" : "rarely", in100 = f => { const c = Math.round(f * 100); return c >= 95 ? "Nearly all of the pretend classes have" : f < .01 ? "Fewer than 1 in 100 pretend classes have" : `About ${c} in 100 pretend classes have`; };


  /* ================= chance/share.js: small helpers that every later tool in the Probability series needs =================
     After chance.js, crowd.js, luck.js and play.js. At Least One has its own older copies of most of these, so don't include this file there.
     The tool has set LIVE0 = { tab: () => what its Explore step starts with }.
       cU(n, d) a chance as it is counted, 4/6 and not 2/3 · p1n / p1c / p1e a percentage, exact or to one decimal place with “about” or ≈ · cP a chance and its percentage
       needLive() what the hands-on steps and Explore keep for this question · nextCh(L, list) another challenge · kn, kOf, plural, gosW (3 goes), goesW (three goes), powH counts, words and powers
       gridF(box, M, o) a graph with a whole number across and a chance up the side · axesG(sp, F, across, up) its axes · tagG a label beside a point that stays on the graph
       runS(sp, key, F, list, o) the share so far after each go, as a line that settles · barsF(box, lo, hi, top) and barsS2 how many goes gave each number, as columns
     ================= */
  const cU = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? FR(n, d) : cH(rat(n, d));
  const exact1 = p => isInt(r6((p.v == null ? p : p.v) * 1e4)), p1n = p => `${vs((p.v == null ? p : p.v) * 100, exact1(p) ? 2 : 1)}%`, p1c = p => `${exact1(p) ? "" : "about "}${p1n(p)}`, p1e = p => `${exact1(p) ? "=" : "≈"} ${p1n(p)}`;
  const p0n = p => `${vs((p.v == null ? p : p.v) * 100, 0)}%`;
  const cP = p => formOf(p) === "p" ? cH(p) : `${cH(p)} ${p1e(p)}`;
  const needLive = () => { const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey }, LIVE0[S.q.tab]()); };
  /* a count, written 1,000 and not 1000 · kOf(16, 1000) “16 of 1,000” */
  const kn = n => n >= 1000 ? String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",") : vs(n), kOf = (n, N) => `<span class="nw">${kn(n)} of ${kn(N)}</span>`;
  const plural = (n, w) => `${kn(n)} ${w}${n === 1 ? "" : "s"}`, gosW = n => `${kn(n)} go${n === 1 ? "" : "es"}`, goesW = n => `${wN(n)} go${n === 1 ? "" : "es"}`;
  function nextCh(L, C){ const was = L.ch ? L.ch.h : "", a = shuffle(C).filter(c => c.h !== was && !c.ok(L) && (!c.lvl || c.lvl.includes(S.set.lvl))); L.ch = a[0] || null; }
  const powH = (a, n) => n === 1 ? a : /class="fr"/.test(a) ? `<span class="nw pwf"><i class="bp">(</i>${a}<i class="bp">)</i><sup>${n}</sup></span>` : `<span class="nw">${a}<sup>${n}</sup></span>`;
  /* a sum: how many of n goes come off, exactly k, or at least k */
  const atLeast = (n, p, k) => binP(n, p).reduce((a, v, i) => a + (i >= k ? v : 0), 0);

  /* ---------------- a graph: a number of goes across, a chance up the side ---------------- */
  function gridF(b, M, o){ o = o || {}; const u = G.u, l = u * 3.7, x = b.x + l, w = b.w - l - u * .9, y = b.y + b.h - u * 3, h = b.h - u * 4.7; return { M, x, w, y, h, X:n => x + w * n / M, Y:p => y - h * p, N:px => clamp(Math.round((px - x) / w * M), o.lo == null ? 0 : o.lo, M) }; }
  function axesG(sp, F, xl, yl, o){
    o = o || {}; const u = G.u, L = [], X = []; let s = ""; [0, .25, .5, .75, 1].forEach(v => { s += `<line x1="${f1(F.x)}" y1="${f1(F.Y(v))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(v))}" stroke="#e2e8f0" stroke-width="1.4"/>`; L.push({ x:F.x - u * .5, y:F.Y(v) + u * .3, h:S.set.form === "d" ? vs(v) : `${v * 100}%`, a:"end" }); });
    const st = F.M <= 12 ? (F.w / F.M < u * 1.1 ? 2 : 1) : niceT(F.M, Math.max(3, Math.floor(F.w / (u * 3.4)))); for(let n = 0; n <= F.M + 1e-9; n += st) X.push({ x:F.X(n), y:F.y + u * 1.25, h:kn(n), a:"middle" }); s += `<path d="M${f1(F.x)} ${f1(F.y - F.h)}V${f1(F.y)}H${f1(F.x + F.w)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>`;
    const fw = (t, k, w) => Math.min(ft(k), w / txW(t, 1, "ui")); sp.push(rawS("ax", s, { z:0, o:o.o }), { t:"nums", k:"axl", list:L, fs:u * .82, o:o.o == null ? 1 : o.o, z:1 }, { t:"nums", k:"axm", list:X, fs:u * .82, o:o.o == null ? 1 : o.o, z:1 }, txS("axr", F.x + F.w / 2, F.y + u * 2.65, xl, { cls:"ui", fs:fw(xl, .9, F.w + u * 4), c:COL.muted, fix:true, own:true, o:o.o }), txS("axy", F.x - u * 2.4, F.y - F.h - u * .75, yl, { a:"start", cls:"ui", fs:fw(yl, .9, F.w + u * 3), c:COL.muted, fix:true, own:true, o:o.o }));
  }
  function tagG(sp, key, F, x, y, t, c, up){ const u = G.u, fs = ft(.98), w = txW(t, fs, "ui") + u * .9, h = u * 1.65, X = clamp(x, F.x + w / 2 + 4, F.x + F.w - w / 2 - 2); let Y = up ? y - u * 1.7 : y + u * 1.7; Y = clamp(Y, F.y - F.h + h / 2 + 2, F.y - h / 2 - 3); sp.push(rawS(key + "r", `<rect x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .45)}" fill="#fff" stroke="${c}" stroke-width="2"/>`, { z:4 }), txS(key, X, Y + fs * .35, t, { cls:"ui", fs, c, fix:true, own:true, halo:false, z:5 })); }
  /* a dashed line right across a graph */
  const lineG = (sp, key, F, p, c, o) => sp.push(rawS(key, `<line x1="${f1(F.x)}" y1="${f1(F.Y(p))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(p))}" stroke="${c}" stroke-width="3" stroke-dasharray="8 5"/>`, { z:2, o }));
  /* L: 1 or 0 for each go; n of them are shown */
  function runS(sp, key, F, L, n, o){
    o = o || {}; let c = 0, d = "", s = ""; const st = Math.max(1, Math.ceil(n / 240)); for(let i = 1; i <= n; i++){ c += L[i - 1]; if(i <= 20 || i % st === 0 || i === n) d += `${d ? "L" : "M"}${f1(F.X(i))} ${f1(F.Y(c / i))}`; if(n <= 40) s += `<circle cx="${f1(F.X(i))}" cy="${f1(F.Y(c / i))}" r="${f1(Math.max(2.6, G.u * .2))}"/>`; }
    if(d) sp.push(rawS(key, `<path d="${d}" fill="none" stroke="${o.c || "#2563eb"}" stroke-width="3" stroke-linejoin="round"/><g fill="${o.c || "#2563eb"}">${s}</g><circle cx="${f1(F.X(n))}" cy="${f1(F.Y(c / n))}" r="${f1(G.u * .34)}" fill="${o.c || "#2563eb"}" stroke="#fff" stroke-width="2"/>`, { z:3, o:o.o })); return n ? c / n : 0;
  }
  /* ---------------- columns: how many goes gave each number ---------------- */
  function barsF(b, lo, hi, top){ const u = G.u, w = b.w / (hi - lo + 1), y = b.y + b.h - u * 2.9, h = y - b.y - u * .4; return { lo, hi, w, y, h, top, X:v => b.x + (v - lo + .5) * w, H:c => h * c / top, x:b.x, W:b.w }; }
  /* C: Map from a number to how many; o = { on(v): is it picked out?, t from 0 to 1, xl words under the axis } */
  function barsS2(sp, key, F, C, o){
    const u = G.u, t = o.t == null ? 1 : o.t, L = []; let s = ""; C.forEach((c, v) => { if(v > F.hi || v < F.lo) return; const on = o.on && o.on(v), h = F.H(c) * t; if(h > .2) s += `<rect x="${f1(F.X(v) - F.w * .43)}" y="${f1(F.y - h)}" width="${f1(F.w * .86)}" height="${f1(h)}" fill="${on ? mixC("#93c5fd", o.onC || "#4ade80", o.m == null ? 1 : o.m) : o.c || "#93c5fd"}" stroke="${on ? mixC("#2563eb", o.onE || COL.ans, o.m == null ? 1 : o.m) : o.e || "#2563eb"}" stroke-width="${F.w > 9 ? 1.2 : .5}"/>`; });
    s += `<line x1="${f1(F.x)}" y1="${f1(F.y)}" x2="${f1(F.x + F.W)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="2.4"/>`; const st = Math.max(1, niceT(F.hi - F.lo + 1, Math.max(3, Math.floor(F.W / (u * 2.4))))); for(let v = Math.ceil(F.lo / st) * st; v <= F.hi; v += st) L.push({ x:F.X(v), y:F.y + u * 1.15, h:vs(v), a:"middle" });
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:o.nf || u * .84, o:o.o == null ? 1 : o.o, z:1 }); if(o.xl) sp.push(txS(key + "l", F.x + F.W / 2, F.y + u * 2.5, o.xl, { cls:"ui", fs:Math.min(ft(.9), F.W / txW(o.xl, 1, "ui")), c:COL.muted, fix:true, own:true, o:o.o }));
  }
  const countM = L => { const m = new Map(); L.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; }, meanL = L => L.length ? L.reduce((a, v) => a + v, 0) / L.length : 0;
  /* a small triangle under an axis, pointing at a value */
  const pinS2 = (sp, key, x, y, t, c, o) => { const u = G.u; o = o || {}; sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y)}l${f1(u * .5)} ${f1(u * .8)}h${f1(-u)}z" fill="${c}"/>`, { z:4, o:o.o })); if(t) sp.push(txS(key + "t", o.tx == null ? x : o.tx, y + u * 1.75, t, { cls:"ui", fs:ft(.95), c, fix:true, own:true, o:o.o, cnt:true })); };


  /* ================= chance/venn.js: Venn diagrams that change to fit the truth (the Probability series) =================
     After relate/util, bits, stage, steps, parts and chance/chance.js. A region is a number: 1 inside the first circle, 2 the second, 4 the third, added up (0 is outside them all).
       fitV(box, kind, o) the diagram in the room it has, and the size of its cards → F. kind: "one", "x" overlapping, "apart", "ab" the first inside the second, "ba", "same", "tri" three circles.
            o = { need:{ region: how many cards }, size:{ w, h } of a card in units of the text, wd:{ region: the width of its own cards }, each: a size of its own for each region (F.ss), labs:[the words on each circle], title }
       mixF(F, F2, t) part of the way from one to another · slotV(F, region, i) where card i of a region sits (cards already there never move) · codeAt(F, p) the region under a point, or null outside the box
       vennS(sp, key, F, o) draws it: o = { shade:{ region: colour }, hid:[true…] “?” in place of the words, on: a region to ring, imp:{ region: true } hatched: it can’t be filled, o }
       cardS(sp, key, F, x, y, face, o) one card · regD(C, region, box) a region as a path · vennPic(kind, shade, o) a small one, for a choice
     ================= */
  const VC = { c:["#2563eb", "#ea580c", "#7c3aed"], d:["#1d4ed8", "#c2410c", "#6d28d9"], f:["#3b82f6", "#fb923c", "#a78bfa"], pale:["#eff6ff", "#fff7ed", "#f5f3ff"], hot:"#fde047" };
  const inC = (c, x, y) => (x - c.x) ** 2 + (y - c.y) ** 2 < c.r * c.r, codeXY = (C, x, y) => C.reduce((a, c, i) => a + (inC(c, x, y) ? 1 << i : 0), 0);
  function codeAt(F, p){ const b = F.box; return p[0] < b.x || p[0] > b.x + b.w || p[1] < b.y || p[1] > b.y + b.h ? null : codeXY(F.C, p[0], p[1]); }

  /* ---------------- a region, as a path: the pieces of each circle that border it, joined end to end ---------------- */
  function regD(C, code, box){
    const T = Math.PI * 2, A = [], at = (c, a) => [c.x + c.r * Math.cos(a), c.y + c.r * Math.sin(a)];
    C.forEach((c, i) => {
      const cut = []; C.forEach((d, j) => { if(j === i) return; const D = Math.hypot(d.x - c.x, d.y - c.y); if(D >= c.r + d.r || D <= Math.abs(c.r - d.r) || D < 1e-9) return; const a = Math.atan2(d.y - c.y, d.x - c.x), h = Math.acos(clamp((D * D + c.r * c.r - d.r * d.r) / (2 * D * c.r), -1, 1)); cut.push(a - h, a + h); });
      const K = cut.map(a => (a % T + T) % T).sort((x, y) => x - y), L = K.length ? K.map((a, n) => [a, n + 1 < K.length ? K[n + 1] : K[0] + T]) : [[0, T]];
      L.forEach(([a, b]) => { if(b - a < 1e-6) return; const m = at(c, (a + b) / 2); if(C.every((d, j) => j === i || inC(d, m[0], m[1]) === !!(code >> j & 1))) A.push({ c, a, b, p:at(c, a), q:at(c, b), full:!K.length }); });
    });
    const P = q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`, arc = (z, back) => { const r = z.c.r.toFixed(1), m = at(z.c, (z.a + z.b) / 2), s = back ? 0 : 1; return `A${r} ${r} 0 0 ${s} ${P(m)}A${r} ${r} 0 0 ${s} ${P(back ? z.p : z.q)}`; };
    const br = box && box.rx || 0, Q = (x, y) => br ? `A${f1(br)} ${f1(br)} 0 0 1 ${f1(x)} ${f1(y)}` : ""; let d = code === 0 && box ? `M${f1(box.x + br)} ${f1(box.y)}H${f1(box.x + box.w - br)}${Q(box.x + box.w, box.y + br)}V${f1(box.y + box.h - br)}${Q(box.x + box.w - br, box.y + box.h)}H${f1(box.x + br)}${Q(box.x, box.y + box.h - br)}V${f1(box.y + br)}${Q(box.x + br, box.y)}Z` : ""; const left = A.slice(), near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5;
    while(left.length){ const z = left.shift(); d += `M${P(z.p)}${arc(z)}`; let e = z.q; if(!z.full) for(;;){ if(near(e, z.p) && e !== z.q) break; const i = left.findIndex(w => !w.full && (near(w.p, e) || near(w.q, e))); if(i < 0) break; const w = left.splice(i, 1)[0], back = !near(w.p, e); d += arc(w, back); e = back ? w.p : w.q; } d += "Z"; }
    return d;
  }

  /* ---------------- where everything goes ---------------- */
  function lineUp(t, w1, fs){ const all = txW(t, fs, "ui"); if(all <= w1) return [t]; const W = t.split(" "); let best = null; for(let i = 1; i < W.length; i++){ const a = W.slice(0, i).join(" "), b = W.slice(i).join(" "), m = Math.max(txW(a, fs, "ui"), txW(b, fs, "ui")); if((a.match(/~/g) || []).length % 2) continue; if(!best || m < best[0]) best = [m, [a, b]]; } return best ? best[1] : [t]; }
  function pillV(t, x, y, w1, b){ const u = G.u; let fs = ft(1.02), L = lineUp(t, w1, fs), w = Math.max(...L.map(z => txW(z, fs, "ui"))); if(w > w1){ fs = Math.max(fs * w1 / w, G.card ? 6 : 10); w = Math.max(...L.map(z => txW(z, fs, "ui"))); } const W = w + u * .95, H = L.length * fs * 1.2 + u * .42; return { x:clamp(x, b.x + W / 2 + 2, Math.max(b.x + W / 2 + 2, b.x + b.w - W / 2 - 2)), y, w:W, h:H, L, fs }; }
  function shapeV(b, kind, q, o){
    const u = G.u, n = kind === "tri" ? 3 : kind === "one" ? 1 : 2, labs = o.labs || [], P = labs.length ? labs.slice(0, n).map(t => pillV(t, 0, 0, 1e4, b)) : [], two = labs.length && Math.max(...labs.slice(0, n).map(t => t.length)) > 15, ph = labs.length ? (two ? 2.9 : 1.75) * u : 0, top = Math.max(ph / 2 + u * .5, u * .9), bot = kind === "tri" ? ph / 2 + u * .5 : u * .7, ih = b.h - top - bot, iw = b.w - u * 1.4, cx = b.x + b.w / 2, cy = b.y + top + ih / 2; let C = [], at = [], mw = [];
    if(kind === "one"){ const r = Math.min(ih, iw) / 2 * q; C = [{ x:cx, y:cy, r }]; at = [[cx, cy - r]]; mw = [r * 1.8]; }
    if(kind === "x"){ const r = Math.min(ih / 2, iw / 3.12) * q, d = r * .56; C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }]; at = [[cx - d - r * .3, cy - r * .955], [cx + d + r * .3, cy - r * .955]]; mw = [r * 1.42, r * 1.42]; }
    if(kind === "apart"){ const r = Math.min(ih / 2, iw / 4.4) * q, d = r * 1.18; C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }]; at = [[cx - d, cy - r], [cx + d, cy - r]]; mw = [r * 1.95, r * 1.95]; }
    if(kind === "ab" || kind === "ba"){ const R = Math.min(ih, iw) / 2 * q, r = R * .57, big = { x:cx, y:cy, r:R }, sm = { x:cx - R * .22, y:cy + R * .24, r }, a = kind === "ab"; C = a ? [sm, big] : [big, sm]; const p = [[sm.x, sm.y - r], [cx, cy - R]], m = [r * 1.75, R * 1.6]; at = a ? p : p.slice().reverse(); mw = a ? m : m.slice().reverse(); }
    if(kind === "same"){ const r = Math.min(ih, iw) / 2 * q; C = [{ x:cx, y:cy, r }, { x:cx, y:cy, r:r - Math.max(4, u * .32) }]; at = [[cx - r * .62, cy - r * .8], [cx + r * .62, cy - r * .8]]; mw = [r * 1.15, r * 1.15]; }
    if(kind === "tri"){ const r = Math.min(ih / 2.96, iw / 3.1) * q, d = r * .55, h = r * .48; C = [{ x:cx - d, y:cy - h, r }, { x:cx + d, y:cy - h, r }, { x:cx, y:cy + h, r }]; at = [[cx - d - r * .32, cy - h - r * .945], [cx + d + r * .32, cy - h - r * .945], [cx, cy + h + r]]; mw = [r * 1.4, r * 1.4, r * 1.8]; }
    const pills = labs.slice(0, n).map((t, i) => pillV(t, at[i][0], at[i][1], mw[i] - u * .95, b)); return { kind, box:b, C, pills, title:o.title || "", n };
  }
  /* how far a point is inside a region, and the point that is furthest in */
  const clrV = (F, code) => (x, y) => Math.min(...F.C.map((c, i) => { const d = Math.hypot(x - c.x, y - c.y); return code >> i & 1 ? c.r - d : d - c.r; }), 1e9);
  function midV(F, code){ const b = F.box, clr = clrV(F, code); let H = [b.x + b.w / 2, b.y + b.h / 2], best = -1e9; for(let i = 1; i < 40; i++) for(let j = 1; j < 40; j++){ const x = b.x + b.w * i / 40, y = b.y + b.h * j / 40, v = clr(x, y) - Math.abs(y - (b.y + b.h / 2)) * 1e-3; if(v > best){ best = v; H = [x, y]; } } return H; }
  /* rows of cards through a region, the middle of it first; the outside fills from its corners */
  function slotsOf(F, code, cw, ch){
    const u = G.u, b = F.box, m = u * .26, g = u * .3, hit = (x, y) => { const X0 = x - cw / 2, X1 = x + cw / 2, Y0 = y - ch / 2, Y1 = y + ch / 2; if(X0 < b.x + m || X1 > b.x + b.w - m || Y0 < b.y + m + (F.title && X0 < b.x + u + txW(F.title, ft(.86), "ui") ? u * .5 : 0) || Y1 > b.y + b.h - m) return false;
      for(let i = 0; i < F.C.length; i++){ const c = F.C[i]; if(code >> i & 1){ const dx = Math.max(Math.abs(X0 - c.x), Math.abs(X1 - c.x)), dy = Math.max(Math.abs(Y0 - c.y), Math.abs(Y1 - c.y)); if(dx * dx + dy * dy > (c.r - m) ** 2) return false; } else { const dx = c.x - clamp(c.x, X0, X1), dy = c.y - clamp(c.y, Y0, Y1); if(dx * dx + dy * dy < (c.r + m) ** 2) return false; } }
      return F.pills.every(p => X1 < p.x - p.w / 2 - 2 || X0 > p.x + p.w / 2 + 2 || Y1 < p.y - p.h / 2 - 2 || Y0 > p.y + p.h / 2 + 2); };
    const clr = clrV(F, code); let H; if(code){ H = midV(F, code); if(clr(...H) <= 0) return []; } else H = [b.x + b.w / 2, b.y + b.h - ch / 2 - m - 1];
    const out = [], px = cw + g, py = ch + g, row = y => { const I = []; let a = null; for(let x = b.x; x <= b.x + b.w + 3; x += 3){ const ok = x <= b.x + b.w && hit(x, y); if(ok && a == null) a = x; if(!ok && a != null){ I.push([a, x - 3]); a = null; } } I.forEach(([p, q]) => { const n = Math.floor((q - p) / px + 1e-6) + 1, c = code ? (p + q) / 2 : null; for(let i = 0; i < n; i++) out.push(code ? [c + (i - (n - 1) / 2) * px, y] : (p + q) / 2 < b.x + b.w / 2 ? [p + i * px, y] : [q - i * px, y]); }); };
    for(let j = 0; j < 40; j++){ const y1 = H[1] - j * py, y2 = H[1] + j * py; if(y1 > b.y) row(y1); if(j && y2 < b.y + b.h) row(y2); if(y1 < b.y && y2 > b.y + b.h) break; }
    return code ? out.sort((p, q) => Math.hypot((p[0] - H[0]) * .8, p[1] - H[1]) - Math.hypot((q[0] - H[0]) * .8, q[1] - H[1])) : out.sort((p, q) => clr(q[0], q[1]) - clr(p[0], p[1]));
  }
  const VFIT = new Map();
  function fitV(b, kind, o){
    o = o || {}; const u = G.u, need = o.need || {}, sz = o.size || { w:2, h:2 }, key = [b.x, b.y, b.w, b.h, u].map(v => v.toFixed(1)).join() + kind + JSON.stringify([need, sz, o.wd, o.each, o.labs, o.title, o.max]); let F = VFIT.get(key); if(F) return F;
    const wd = c => o.wd && o.wd[c] || sz.w, K = Object.keys(need).map(Number).filter(c => need[c] > 0); let top = null;
    if(o.each){ top = Object.assign(shapeV(b, kind, 1, o), { ss:{}, sl:{}, s:.44 }); K.forEach(c => { for(let s = 1; s > .4; s -= .04){ const L = slotsOf(top, c, wd(c) * u * s, sz.h * u * s); if(L.length >= need[c]){ top.ss[c] = s; top.sl[c] = L; break; } } if(!top.ss[c]) top.ss[c] = .44; top.s = Math.max(top.s, top.ss[c]); }); Object.assign(top, { cw:sz.w * u * top.s, ch:sz.h * u * top.s, wd:o.wd }); if(VFIT.size > 160) VFIT.clear(); VFIT.set(key, top); return top; } const Q = kind === "one" ? [1] : [1, .94, .88, .82, .76];
    for(const s of [1, .93, .86, .8, .74, .68, .62, .56, .5, .44, .38]){ for(const q of Q){ const T = shapeV(b, kind, q, o), v = s * 1.5 + q; if(top && v <= top.v) continue; T.sl = {}; if(K.every(c => (T.sl[c] = slotsOf(T, c, wd(c) * u * s, sz.h * u * s)).length >= need[c])){ top = Object.assign(T, { v, s, cw:sz.w * u * s, ch:sz.h * u * s }); break; } } if(top && top.v > (s - .06) * 1.5 + 1) break; }
    if(!top){ top = shapeV(b, kind, 1, o); Object.assign(top, { s:.44, cw:sz.w * u * .44, ch:sz.h * u * .44, sl:{}, tight:true }); } top.wd = o.wd; if(VFIT.size > 160) VFIT.clear(); VFIT.set(key, top); return top;
  }
  function slotV(F, code, i){ if(F.mix) return lerp2(slotV(F.mix[0], code, i), slotV(F.mix[1], code, i), F.mix[2]); if(!F.sl[code]) F.sl[code] = slotsOf(F, code, F.wd && F.wd[code] ? F.wd[code] * G.u * F.s : F.cw, F.ch); const L = F.sl[code]; if(!L.length){ const h = midV(F, code); return [h[0] + (i % 4) * G.u * .5, h[1] + (i % 4) * G.u * .5]; } const p = L[i % L.length], k = Math.floor(i / L.length); return [p[0] + k * G.u * .35, p[1] + k * G.u * .35]; }
  function mixF(A, B, t){ if(t <= 0) return A; if(t >= 1) return B; const M = (p, q) => { const o = Object.assign({}, q); ["x", "y", "r", "w", "h", "fs"].forEach(z => { if(typeof p[z] === "number" && typeof q[z] === "number") o[z] = lerp(p[z], q[z], t); }); return o; }; return Object.assign({}, B, { box:M(A.box, B.box), C:B.C.map((c, i) => A.C[i] ? M(A.C[i], c) : c), pills:B.pills.map((p, i) => A.pills[i] ? M(A.pills[i], Object.assign({}, p, { L:t < .5 ? A.pills[i].L : p.L })) : p), s:lerp(A.s, B.s, t), cw:lerp(A.cw, B.cw, t), ch:lerp(A.ch, B.ch, t), mix:[A, B, t] }); }

  /* ---------------- drawing it ---------------- */
  function vennS(sp, key, F, o){
    o = o || {}; const u = G.u, b = Object.assign({ rx:G.u * .7 }, F.box), op = o.o == null ? 1 : o.o, C = F.C, sw = Math.max(2.6, u * .19), id = "vh" + key;
    if(o.box !== false) sp.push(rawS(key + "b", `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" rx="${f1(u * .7)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>`, { z:0, o:op }));
    const sh = o.shade || {}, imp = o.imp || {}; let s = ""; Object.keys(sh).forEach(c => { if(sh[c]) s += `<path d="${regD(C, +c, b)}" fill="${sh[c]}" fill-rule="evenodd"/>`; });
    if(Object.values(imp).some(Boolean)){ s += `<defs><pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f1f5f9"/><path d="M0 0V9" stroke="#94a3b8" stroke-width="3.4"/></pattern></defs>`; Object.keys(imp).forEach(c => { if(imp[c]) s += `<path d="${regD(C, +c, b)}" fill="url(#${id})" fill-rule="evenodd"/>`; }); }
    /* the tints, then what is shaded, then the edges on top */
    const ring = (f, e) => C.map((c, i) => `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(c.r)}" fill="${f ? VC.f[i] : "none"}"${f ? ` fill-opacity=".13"` : ""} stroke="${e ? VC.c[i] : "none"}" stroke-width="${f1(sw)}"/>`).join(""); sp.push(rawS(key + "f", ring(1, 0), { z:0, o:op }));
    if(s) sp.push(rawS(key + "s", s, { z:0, o:op })); sp.push(rawS(key + "c", ring(0, 1), { z:1, o:op }));
    if(o.on != null) sp.push(rawS(key + "o", `<path d="${regD(C, o.on, { x:b.x + 3, y:b.y + 3, w:b.w - 6, h:b.h - 6, rx:u * .6 })}" fill="${VC.hot}" fill-opacity=".34" stroke="#ca8a04" stroke-width="${f1(sw * 1.1)}" stroke-dasharray="9 6" stroke-linejoin="round" fill-rule="evenodd"/>`, { z:1, o:op }));
    F.pills.forEach((p, i) => { const h = o.hid && o.hid[i], L = h ? ["?"] : p.L, fs = h ? Math.max(p.fs, ft(1.25)) : p.fs, w = h ? u * 2.6 : p.w, hh = h ? u * 1.9 : p.h; sp.push(rawS(key + "p" + i, `<rect x="${f1(p.x - w / 2)}" y="${f1(p.y - hh / 2)}" width="${f1(w)}" height="${f1(hh)}" rx="${f1(Math.min(hh / 2, u * .85))}" fill="${VC.c[i]}"/>${L.map((t, j) => oneText(p.x, p.y + fs * .35 + (j - (L.length - 1) / 2) * fs * 1.18, t, fs, "middle", "ui", "#fff", 1, false)).join("")}`, { z:3, o:op })); });
    if(F.title){ const fs = ft(.86), w = txW(F.title, fs, "ui") + u * .8; sp.push(rawS(key + "t", `<rect x="${f1(b.x + u * .9)}" y="${f1(b.y - fs * .75)}" width="${f1(w)}" height="${f1(fs * 1.5)}" fill="#fff"/>${oneText(b.x + u * .9 + w / 2, b.y + fs * .34, F.title, fs, "middle", "ui", COL.muted, 1, false)}`, { z:1, o:op })); }
  }
  /* one card: its words or its picture (a function of the size of the text) on a white plate */
  function cardS(sp, key, F, x, y, face, o){
    o = o || {}; const w = o.w || F.cw, h = o.h || F.ch, s = o.s || F.s, u = G.u, r = Math.min(u * .5 * s + 1, h * .3); if(o.o === 0) return;
    sp.push(rawS(key, `<g transform="translate(${f1(x)} ${f1(y)})">${o.up ? `<rect x="${f1(-w / 2 + 2)}" y="${f1(-h / 2 + 5)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="#0f172a" opacity=".16"/>` : ""}<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${o.f || "#fff"}" stroke="${o.c || "#64748b"}" stroke-width="${o.sw || 1.7}"/>${typeof face === "function" ? face(u * s) : face}</g>`, { z:o.z == null ? 2 : o.z, o:o.o, fi:o.fi, fo:o.fo }));
  }

  /* ---------------- a small one, for a choice or a card ---------------- */
  function vennPic(kind, shade, o){
    o = o || {}; const W = o.W || 150, H = o.H || 92, cy = H / 2, cx = W / 2, S0 = { x:[[-19, 0, 34], [19, 0, 34]], apart:[[-35, 0, 29], [35, 0, 29]], ab:[[-9, 8, 19], [0, 0, 39]], ba:[[0, 0, 39], [-9, 8, 19]], same:[[0, 0, 37], [0, 0, 32]], one:[[0, 0, 37]] }[kind], C = S0.map(c => ({ x:cx + c[0], y:cy + c[1], r:c[2] })), b = { x:2, y:2, w:W - 4, h:H - 4, rx:8 }, D = VC.d;
    const s = (shade || []).map(c => `<path d="${regD(C, c, b)}" fill="${o.fill || "#fcd34d"}" fill-rule="evenodd"/>`).join(""), T = o.labs ? C.map((c, i) => { const p = { x:[[-34, -20], [34, -20]], apart:[[-35, -10], [35, -10]], ab:[[-9, 13], [19, -20]], ba:[[19, -20], [-9, 13]] }[kind][i]; return `<text x="${cx + p[0]}" y="${cy + p[1]}" font-size="15" text-anchor="middle" class="ui" font-weight="850" fill="${D[i]}">${o.labs[i]}</text>`; }).join("") : "";
    return `<svg viewBox="0 0 ${W} ${H}" class="vnp" aria-hidden="true"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.6"/>${s}${C.map((c, i) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${VC.f[i]}" fill-opacity="${shade ? 0 : .16}" stroke="${VC.c[i]}" stroke-width="3"/>`).join("")}${T}</svg>`;
  }


  /* ================= chance/twopics.js: the same people in a Venn diagram and in a two-way table (the Probability series) =================
     After relate/util, bits, stage, steps, parts, and chance/chance.js, crowd.js, venn.js.
     Two yes or no questions sort any crowd into four groups. A group is a number: 1 yes to the first question only, 2 yes to the second only, 3 yes to both, 0 no to both.
     The blue circle squares up into the first column of the table and the orange circle into the top row, so the middle of the Venn is the corner where they cross. The people walk with them.
       manH(x, y, h, group, o) one person: a blue hat is yes to the first question, an orange balloon is yes to the second
       cellOf(group) → [row, column] · grpAt(row, column) the groups counted in one box of the table (row 2 and column 2 are the totals) · BXV, BXT the names of the numbers in each picture
       tabP(box, o) a table with any number of rows and columns → T: T.at(row, column) is one box; row −1 and column −1 are its headings, and the last ones its totals. o = { R, C: the words, ppl: people in the cells, noTot }
       tabS(sp, key, T, o) draws it. o = { val(row, column) → { h, c, f, st, o } or null, tint: the first column blue and the top row orange, o }
       twoP(box, o) both pictures in one room → F = { V, T, p, seat }. o = { A, B, nA, nB: the words (a, b: shorter ones for a small picture), wt: the widest number, w0: the number outside the circles, noT: no totals on the circles, n: [the most people in each group] or null for numbers only, N: the words on the box }
       twoS(sp, key, F, t, o) draws them part of the way (t = 0 the Venn, 1 the table). o = { num: { name: number or words }, col: { name: colour }, on: groups to light up, tots: 0 to 1, grid }
       pplS(sp, key, F, t, n, o) the people, n in each group · numAt(F, name, t) where a number sits · codeP(F, t, p) which group a point is in
     ================= */
  const TWC = { a:"#2563eb", b:"#ea580c", ad:"#1d4ed8", bd:"#c2410c", hot:"#fde047", cov:"#e2e8f0" };
  (function(){
    const body = `<path d="M-31 49V31A27 23 0 0 1 23 31V49Z" fill="#dbe4ef" stroke="#64748b" stroke-width="4" stroke-linejoin="round"/><circle cx="-4" cy="-7" r="15.500" fill="#dbe4ef" stroke="#64748b" stroke-width="4"/>`;
    const hat = `<path d="M-21 -15L-6.500 -47Q-4 -51 -1.500 -47L13 -15Q-4 -8.500 -21 -15Z" fill="${TWC.a}" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>`;
    const bal = `<path d="M32 -13Q35 8 20 27" fill="none" stroke="#7c2d12" stroke-width="3"/><ellipse cx="32" cy="-31" rx="15" ry="17.500" fill="#f97316" stroke="#9a3412" stroke-width="3"/><path d="M26 -39Q28 -43 33 -43" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute";
    e.innerHTML = `<defs>${[0, 1, 2, 3].map(c => `<g id="mn${c}">${c & 2 ? bal : ""}${body}${c & 1 ? hat : ""}</g>`).join("")}</defs>`; document.body.appendChild(e);
  })();
  const MANW = .8, manH = (x, y, h, c, o) => `<use href="#mn${c}" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}/>`;
  const cellOf = c => [c & 2 ? 0 : 1, c & 1 ? 0 : 1], codeC = (i, j) => (i === 0 ? 2 : 0) + (j === 0 ? 1 : 0);
  /* the groups counted in a box: a cell is one group, a total is two, and the corner is everyone */
  const grpAt = (i, j) => [0, 1].filter(r => i === 2 || r === i).flatMap(r => [0, 1].filter(s => j === 2 || s === j).map(s => codeC(r, s)));
  /* the names of the numbers: "0" to "3" the groups, A everyone in the blue circle, a everyone outside it, B and b the same for orange, N everyone */
  const BXT = { 3:[0, 0], 2:[0, 1], 1:[1, 0], 0:[1, 1], A:[2, 0], a:[2, 1], B:[0, 2], b:[1, 2], N:[2, 2] }, GRP = Object.keys(BXT).reduce((m, k) => { m[k] = grpAt(...BXT[k]).sort(); return m; }, {});

  /* on a tall narrow board a picture sits nearer the question than the bottom */
  const midY = () => G.wide || G.card ? .5 : .2;
  /* ---------------- a table ---------------- */
  const TABC = new Map();
  /* words in a box: in one line or two, smaller if they have to be */
  function fitW(t, w, fs, min){ let f = fs, L = lineUp(t, w, f), m = Math.max(...L.map(z => txW(z, f, "ui"))); if(m > w){ f = Math.max(min || (G.card ? 6 : 9.6), f * w / m); L = lineUp(t, w, f); } return { L, fs:f, w:Math.max(...L.map(z => txW(z, f, "ui"))) }; }
  function tabP(b, o){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u, midY(), o.R, o.C, o.ppl, o.noTot, o.big].map(v => typeof v === "number" ? +v.toFixed(1) : v)); let T = TABC.get(key); if(T) return T;
    const nr = o.R.length, nc = o.C.length, k = o.noTot ? 0 : 1, fs = ft(.98), tw0 = txW("Total", fs, "ui") + u * .8, ws = o.R.concat(k ? ["Total"] : []);
    let hd = Math.min(b.w * .3, Math.max(...ws.map(t => fitW(t, Math.max(b.w * .17, u * 4.4), fs).w)) + u * .9), W = b.w - hd, tw = k ? o.ppl ? Math.max(tw0, u * 3.2) : W / (nc + 1) : 0, cw = (W - tw) / nc;
    const cap = o.big || 7.6; if(!o.ppl && cw > u * cap){ cw = u * cap; tw = k ? cw : 0; }
    let heads = o.C.map(t => fitW(t, cw - u * .5, fs)), ht = Math.max(...heads.map(z => z.L.length)) * fs * 1.2 + u * .75, th = k ? o.ppl ? u * 2.1 : (b.h - ht) / (nr + 1) : 0, ch = (b.h - ht - th) / nr;
    if(o.ppl){ if(cw > ch * 1.9){ cw = ch * 1.9; } if(ch > cw * 1.15) ch = cw * 1.15; } else if(ch > Math.min(u * cap * .56, cw * .82)){ ch = Math.min(u * cap * .56, cw * .82); th = k ? ch : 0; }
    /* every heading in one size: the smallest that any of them needs */
    const f1s = Math.min(...o.C.map(t => fitW(t, cw - u * .5, fs).fs), ...o.R.map(t => fitW(t, hd - u * .7, fs).fs)); heads = o.C.map(t => fitW(t, cw - u * .5, f1s)); const w = hd + nc * cw + tw, h = ht + nr * ch + th, x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) * midY(), X = j => x + hd + j * cw, Y = i => y + ht + i * ch;
    T = { x, y, w, h, hd, ht, cw, ch, tw, th, nr, nc, k, fs, C:heads, R:o.R.map(t => fitW(t, hd - u * .7, f1s)), Tw:fitW("Total", Math.min(hd - u * .5, tw - u * .3 || 1e3), f1s),
      at:(i, j) => ({ x:j < 0 ? x : X(j), y:i < 0 ? y : Y(i), w:j < 0 ? hd : j === nc ? tw : cw, h:i < 0 ? ht : i === nr ? th : ch }), in:{ x:X(0), y:Y(0), w:nc * cw, h:nr * ch } };
    if(TABC.size > 120) TABC.clear(); TABC.set(key, T); return T;
  }
  const midR = r => [r.x + r.w / 2, r.y + r.h / 2], inR = (r, p, m) => p[0] >= r.x - (m || 0) && p[0] <= r.x + r.w + (m || 0) && p[1] >= r.y - (m || 0) && p[1] <= r.y + r.h + (m || 0);
  const linesS = (W, x, y, c) => W.L.map((t, j) => oneText(x, y + W.fs * .35 + (j - (W.L.length - 1) / 2) * W.fs * 1.18, t, W.fs, "middle", "ui", c, 1, false)).join("");
  function tabS(sp, key, T, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, { nr, nc, k } = T; if(op <= .003) return; const X1 = T.x + T.w, Y1 = T.y + T.h, r = u * .5, sw = 1.8;
    let s = `<path d="M${f1(T.x + T.hd)} ${f1(T.y)}H${f1(X1 - r)}Q${f1(X1)} ${f1(T.y)} ${f1(X1)} ${f1(T.y + r)}V${f1(Y1 - r)}Q${f1(X1)} ${f1(Y1)} ${f1(X1 - r)} ${f1(Y1)}H${f1(T.x + r)}Q${f1(T.x)} ${f1(Y1)} ${f1(T.x)} ${f1(Y1 - r)}V${f1(T.y + T.ht)}H${f1(T.x + T.hd)}Z" fill="#fff" stroke="none"/>`;
    s += `<rect x="${f1(T.x + T.hd)}" y="${f1(T.y)}" width="${f1(T.w - T.hd)}" height="${f1(T.ht)}" fill="#f1f5f9"/><rect x="${f1(T.x)}" y="${f1(T.y + T.ht)}" width="${f1(T.hd)}" height="${f1(T.h - T.ht)}" fill="#f1f5f9"/>`;
    if(k) s += `<rect x="${f1(X1 - T.tw)}" y="${f1(T.y + T.ht)}" width="${f1(T.tw)}" height="${f1(T.h - T.ht)}" fill="#f8fafc"/><rect x="${f1(T.x + T.hd)}" y="${f1(Y1 - T.th)}" width="${f1(T.w - T.hd)}" height="${f1(T.th)}" fill="#f8fafc"/>`;
    sp.push(rawS(key + "g", s, { z:0, o:op }));
    if(o.tint){ const a = T.at(0, 0), i0 = T.in; sp.push(rawS(key + "n", `<rect x="${f1(a.x)}" y="${f1(a.y)}" width="${f1(a.w)}" height="${f1(i0.h)}" fill="#3b82f6" fill-opacity=".13"/><rect x="${f1(a.x)}" y="${f1(a.y)}" width="${f1(i0.w)}" height="${f1(a.h)}" fill="#fb923c" fill-opacity=".13"/>`, { z:0, o:op })); }
    let l = ""; for(let i = 0; i <= nr + k; i++){ const y = T.y + T.ht + (i <= nr ? i * T.ch : nr * T.ch + T.th); l += `M${f1(T.x)} ${f1(y)}H${f1(X1)}`; } for(let j = 0; j <= nc + k; j++){ const x = T.x + T.hd + (j <= nc ? j * T.cw : nc * T.cw + T.tw); l += `M${f1(x)} ${f1(T.y)}V${f1(Y1)}`; } l += `M${f1(T.x + T.hd)} ${f1(T.y)}H${f1(X1)}M${f1(T.x)} ${f1(T.y + T.ht)}V${f1(Y1)}`;
    sp.push(rawS(key + "l", `<path d="${l}" stroke="#94a3b8" stroke-width="${sw}" fill="none" stroke-linecap="square"/>`, { z:0, o:op }));
    let w = ""; T.C.forEach((W, j) => { const r0 = T.at(-1, j), first = o.tint && j === 0; if(o.skip && j === 0) return; if(first) w += `<rect x="${f1(r0.x)}" y="${f1(r0.y)}" width="${f1(r0.w)}" height="${f1(r0.h)}" fill="${TWC.a}"/>`; w += linesS(W, ...midR(r0), first ? "#fff" : COL.line); }); T.R.forEach((W, i) => { const r0 = T.at(i, -1), first = o.tint && i === 0; if(o.skip && i === 0) return; if(first) w += `<rect x="${f1(r0.x)}" y="${f1(r0.y)}" width="${f1(r0.w)}" height="${f1(r0.h)}" fill="${TWC.b}"/>`; w += linesS(W, ...midR(r0), first ? "#fff" : COL.line); });
    if(k) w += linesS(T.Tw, ...midR(T.at(-1, nc)), COL.muted) + linesS(T.Tw, ...midR(T.at(nr, -1)), COL.muted); sp.push(rawS(key + "w", w, { z:1, o:op }));
    if(o.val) for(let i = 0; i < nr + k; i++) for(let j = 0; j < nc + k; j++){ const v = o.val(i, j); if(v) numS(sp, key + i + "_" + j, T.at(i, j), v, op); }
  }
  /* one number in its box: v = { h: what it says, c: its colour, f: the box behind it, st: its edge, fs, o } */
  function numS(sp, key, r, v, op){ const m = 2.2, o = (op == null ? 1 : op) * (v.o == null ? 1 : v.o); if(o <= .003) return; if(v.f || v.st) sp.push(rawS(key + "f", `<rect x="${f1(r.x + m)}" y="${f1(r.y + m)}" width="${f1(r.w - 2 * m)}" height="${f1(r.h - 2 * m)}" rx="${f1(Math.min(G.u * .35, r.h * .2))}" fill="${v.f || "none"}" stroke="${v.st || "none"}" stroke-width="${v.sw || 3}"/>`, { z:1, o })); if(v.h !== "" && v.h != null) valS(sp, key + "t", r.x + r.w / 2, r.y + r.h / 2, v.h, { fs:Math.min(v.fs || Math.min(ft(1.5), r.h * .62), r.w * .8 / wd1(v.h)), c:v.c, o, halo:!v.f }); }
  const wd1 = h => typeof h === "object" ? 1.2 : Math.max(.3, txW(typeof h === "number" ? kn(h) : String(h), 1));
  /* a number, or a chance as a fraction, with its middle at (x, y) */
  function valS(sp, key, x, y, h, o){ if(h && h.d != null){ if(formOf(h) === "f" && h.d !== 1){ fracS(sp, key, x, y, h.n, h.d, { fs:o.fs * .72, c:o.c || COL.ink, o:o.o }); return; } h = cT(h); } sp.push(txS(key, x, y + o.fs * .35, typeof h === "number" ? kn(h) : String(h), { fs:o.fs, c:o.c || COL.ink, fix:true, own:true, halo:o.halo !== false, o:o.o, z:o.z == null ? 3 : o.z, cls:o.cls || "mt" })); }

  /* ---------------- the Venn, with room for its people ---------------- */
  function vennP(b, o){
    const u = G.u, small = Math.min(b.w / 3.12, b.h / 2.6) < u * 7.4 && o.a, L = small ? [o.a, o.b] : [o.A, o.B], fs = ft(1), big = Math.max(...L.map(t => t.length)) > 13, tg = o.noT ? 0 : Math.max(u * 2.5, txW(o.wt || "100", ft(1.12)) + u * .9), nx = Math.max(u * 1.7, txW(o.wt || "10", ft(1.8)) / 2 + u * .5), ph = (big ? 2.75 : 1.75) * u, top = Math.max(ph / 2 + u * .35, u * .9), bot = u * .7, iw = b.w - u * 1.4, cx = b.x + b.w / 2;
    const make = (q, hs) => {
      const ih = b.h - top - bot - (hs || 0), R0 = Math.min(ih / 2, iw / 3.12), cy = b.y + top + ih / 2, r = R0 * q, d = r * .56, C = [{ x:cx - d, y:cy, r }, { x:cx + d, y:cy, r }], mw = r * 1.46 - tg, w0 = Math.max(mw, u * 3) - u * .8, f0 = Math.min(...L.map(t => fitW(t, w0, fs).fs)), pills = L.map((t, i) => { const W = fitW(t, w0, f0), w = W.w + u * .95, h = W.L.length * W.fs * 1.2 + u * .42, s = i ? 1 : -1, all = w + tg; let x = cx + s * (d + r * .3); x = clamp(x, b.x + all / 2 + 2, b.x + b.w - all / 2 - 2); const y = cy - r * .955; return { L:W.L, fs:W.fs, x:x - s * tg / 2, y, w, h, tx:x + s * (all / 2 - tg / 2), tw:tg }; });
      const num = { 1:[cx - r, cy], 2:[cx + r, cy], 3:[cx, cy], 0:[b.x + b.w - (o.n ? u * 1.7 : nx), b.y + b.h - u * 1.4] };
      /* the number outside goes into the corner, and gets smaller if it would touch the orange circle */
      let fz = ft(1.8); if(!o.n){ const w = wd1(o.w0 || o.wt || "100"), at = z => [b.x + b.w - u * .55 - w * z / 2, b.y + b.h - u * .5 - z * .37]; while(fz > ft(.9) && Math.hypot(at(fz)[0] - w * fz / 2 - C[1].x, at(fz)[1] - fz * .37 - C[1].y) < r + u * .25) fz *= .96; num[0] = at(fz); }
      return { box:b, C, pills, r, d, num, f0:fz, title:o.N || "" };
    };
    if(!o.n) return Object.assign(make(1), { p:0 });
    /* the people outside both circles stand together, near their number, unless there are too many of them */
    let best = null; const many = o.n[0] > (o.n[1] + o.n[2] + o.n[3]) * .5; for(const hs of [0, 1.4, 2.2, 3]) for(const q of [1, .92, .84]){ const V = make(q, hs * u); V.low = many ? null : V.C[0].y; let lo = 4, hi = u * 3; const fit = p => [3, 1, 2, 0].every(c => !o.n[c] || packV(V, c, p, u).length >= o.n[c]); if(best && !fit(best.p * 1.04)) continue; if(!fit(lo)) continue; for(let i = 0; i < 12; i++){ const m = (lo + hi) / 2; if(fit(m)) lo = m; else hi = m; } if(!best || lo > best.p) best = Object.assign(V, { p:lo }); }
    if(!best) best = Object.assign(make(1), { p:u * .6, tight:true }); best.sl = {}; [0, 1, 2, 3].forEach(c => { best.sl[c] = packV(best, c, best.p, u); }); return best;
  }
  /* places for people of height p in one region, nearest to its number first */
  function packV(V, code, p, u){
    const b = V.box, w = p * MANW, m = Math.max(2, p * .1), nw = u * 1.25, nh = u * .92, obs = Object.keys(V.num).map(c => ({ x0:V.num[c][0] - nw, x1:V.num[c][0] + nw, y0:V.num[c][1] - nh, y1:V.num[c][1] + nh })).concat(V.pills.map(q => ({ x0:Math.min(q.x - q.w / 2, q.tx - q.tw / 2) - 2, x1:Math.max(q.x + q.w / 2, q.tx + q.tw / 2) + 2, y0:q.y - q.h / 2 - 2, y1:q.y + q.h / 2 + 2 })), V.title ? [{ x0:b.x, x1:b.x + u * 1.6 + txW(V.title, ft(.9), "ui"), y0:b.y + b.h - u * .6, y1:b.y + b.h }] : []);
    const ok = (x, y) => { const X0 = x - w / 2, X1 = x + w / 2, Y0 = y - p / 2, Y1 = y + p / 2; if(X0 < b.x + m || X1 > b.x + b.w - m || Y0 < b.y + m || Y1 > b.y + b.h - m || !code && V.low != null && Y0 < V.low) return false;
      for(let i = 0; i < 2; i++){ const c = V.C[i]; if(code >> i & 1){ const dx = Math.max(Math.abs(X0 - c.x), Math.abs(X1 - c.x)), dy = Math.max(Math.abs(Y0 - c.y), Math.abs(Y1 - c.y)); if(dx * dx + dy * dy > (c.r - m * .4) ** 2) return false; } else { const dx = c.x - clamp(c.x, X0, X1), dy = c.y - clamp(c.y, Y0, Y1); if(dx * dx + dy * dy < (c.r + m * .6) ** 2) return false; } }
      return obs.every(q => X1 <= q.x0 || X0 >= q.x1 || Y1 <= q.y0 || Y0 >= q.y1); };
    const out = [], st = Math.max(1.5, p * .1), gap = w * 1.03, H = V.num[code], x0 = code ? (code & 1 ? V.C[0].x - V.r : V.C[1].x - V.r) : b.x, x1 = code ? (code & 2 ? V.C[1].x + V.r : V.C[0].x + V.r) : b.x + b.w;
    const row = y => { let a = null; for(let x = x0; x <= x1 + st; x += st){ const g = x <= x1 && ok(x, y); if(g && a == null) a = x; if(!g && a != null){ const e = x - st, n = Math.floor((e - a) / gap + 1e-6) + 1, c = (a + e) / 2; for(let i = 0; i < n; i++) out.push([c + (i - (n - 1) / 2) * gap, y]); a = null; } } };
    if(code) for(let j = 0; j < 60; j++){ const y1 = H[1] - j * p, y2 = H[1] + j * p; if(y1 < H[1] - V.r) break; row(y1); if(j) row(y2); } else for(let y = b.y + b.h - m - p / 2; y > b.y; y -= p) row(y);
    return out.sort((q, z) => Math.hypot(q[0] - H[0], (q[1] - H[1]) * 1.1) - Math.hypot(z[0] - H[0], (z[1] - H[1]) * 1.1));
  }

  /* ---------------- both, in one room ---------------- */
  const TWP = new Map();
  function twoP(b, o){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([o.A, o.B, o.nA, o.nB, o.n, o.N, o.cap, o.noT, o.wt, o.w0, o.a])); let F = TWP.get(key); if(F) return F;
    const cap = o.cap || (o.n ? 2.1 : 2.3), vb = Object.assign({}, b); vb.y += u * .3; vb.h -= u * .3 + u * .45; if(vb.w > vb.h * cap){ const w = vb.h * cap; vb.x += (vb.w - w) / 2; vb.w = w; } if(vb.h > vb.w * .86){ const h = vb.w * .86; vb.y += (vb.h - h) * midY(); vb.h = h; }
    const V = vennP(vb, o), T = tabP({ x:b.x + 2, y:b.y + 2, w:b.w - 4, h:b.h - 4 }, { R:[o.B, o.nB], C:[o.A, o.nA], ppl:!!o.n, big:o.big }); F = { V, T, o };
    if(o.n){ const nz = u * 2.3, room = c => { const r = T.at(...cellOf(c)), g = u * .55; return { x:r.x + g, y:r.y + g, w:r.w - nz - g, h:r.h - 2 * g }; }, col = (r, p) => Math.floor(r.w / (p * MANW) + 1e-6), fits = p => [0, 1, 2, 3].every(c => { if(!o.n[c]) return true; const r = room(c), k = col(r, p); return k > 0 && Math.ceil(o.n[c] / k) * p <= r.h; });
      let lo = 3, hi = V.tight ? u * 3 : Math.min(u * 3, V.p * 1.35); for(let i = 0; i < 14; i++){ const m = (lo + hi) / 2; if(fits(m)) lo = m; else hi = m; } T.p = lo;
      F.tseat = c => { const r = room(c), n = o.n[c], k = Math.max(1, Math.min(col(r, lo), Math.max(1, Math.round(Math.sqrt(n / MANW * r.w / r.h * MANW)) || 1))); let kk = k; while(Math.ceil(n / kk) * lo > r.h && kk < col(r, lo)) kk++; const rows = Math.ceil(n / kk), x0 = r.x + (r.w - kk * lo * MANW) / 2, y0 = r.y + (r.h - rows * lo) / 2; return [...Array(n).keys()].map(i => [x0 + (i % kk + .5) * lo * MANW, y0 + (Math.floor(i / kk) + .5) * lo]); };
      /* who goes where: those on the left stay on the left */
      F.seat = {}; [0, 1, 2, 3].forEach(c => { const sl = V.sl[c], a = [...Array(o.n[c]).keys()].map(i => sl[i] || sl[i % Math.max(1, sl.length)] || [V.box.x + V.box.w / 2, V.box.y + V.box.h / 2]), z = F.tseat(c), k = q => q[0] + q[1] * .45, ia = a.map((q, i) => i).sort((i, j) => k(a[i]) - k(a[j])), iz = z.map((q, i) => i).sort((i, j) => k(z[i]) - k(z[j])); F.seat[c] = []; ia.forEach((i, n) => { F.seat[c][i] = [a[i], z[iz[n]]]; }); }); }
    F.tn = c => { const r = T.at(...cellOf(c)); return o.n ? [r.x + r.w - u * 1.25, r.y + r.h / 2] : midR(r); };
    if(TWP.size > 60) TWP.clear(); TWP.set(key, F); return F;
  }
  const mixR2 = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t), rx:lerp(a.rx || 0, b.rx || 0, t) });
  /* the outlines, t of the way: the box, the blue shape and the orange shape */
  function shapesP(F, t){
    const { V, T } = F, a = T.at(0, 0), i0 = T.in, u = G.u, C = V.C.map(c => ({ x:c.x - c.r, y:c.y - c.r, w:2 * c.r, h:2 * c.r, rx:c.r })), k = u * .14, j = u * .34;
    return { box:mixR2(Object.assign({ rx:u * .7 }, V.box), Object.assign({ rx:0 }, i0), t), a:mixR2(C[0], { x:a.x + k, y:a.y + k, w:a.w - 2 * k, h:i0.h - 2 * k, rx:u * .3 }, t), b:mixR2(C[1], { x:i0.x + j, y:i0.y + j, w:i0.w - 2 * j, h:a.h - 2 * j, rx:u * .3 }, t) };
  }
  const inRR = (r, p) => { if(!inR(r, p)) return false; const dx = Math.max(r.x + r.rx - p[0], p[0] - (r.x + r.w - r.rx), 0), dy = Math.max(r.y + r.rx - p[1], p[1] - (r.y + r.h - r.rx), 0); return dx * dx + dy * dy <= r.rx * r.rx + 1e-6; };
  const codeP = (F, t, p) => { const Z = shapesP(F, t); if(t >= 1){ for(const c of [0, 1, 2, 3]) if(inR(F.T.at(...cellOf(c)), p)) return c; return null; } return !inR(Z.box, p) ? null : (inRR(Z.a, p) ? 1 : 0) + (inRR(Z.b, p) ? 2 : 0); };
  const rrH = (r, at) => `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(Math.max(0, r.w))}" height="${f1(Math.max(0, r.h))}" rx="${f1(r.rx || 0)}" ${at || ""}/>`;
  /* one group, or several, lit up: worked out from the outlines, so it is right at every moment of the change */
  function litS(sp, key, F, t, codes, o){
    o = o || {}; if(!codes || !codes.length) return; const Z = shapesP(F, t), id = "lt" + key, fl = o.f || TWC.hot, big = rrH(Z.box, `fill="${fl}"`), cells = t >= 1; let s = "";
    if(cells) s = codes.map(c => rrH(F.T.at(...cellOf(c)), `fill="${fl}"`)).join(""); else { s = `<defs><clipPath id="${id}a">${rrH(Z.a)}</clipPath><clipPath id="${id}b">${rrH(Z.b)}</clipPath><mask id="${id}na" maskUnits="userSpaceOnUse" x="0" y="0" width="${f1(G.W)}" height="${f1(G.H)}">${rrH(Z.box, `fill="#fff"`)}${rrH(Z.a, `fill="#000"`)}</mask><mask id="${id}nb" maskUnits="userSpaceOnUse" x="0" y="0" width="${f1(G.W)}" height="${f1(G.H)}">${rrH(Z.box, `fill="#fff"`)}${rrH(Z.b, `fill="#000"`)}</mask></defs>`;
      codes.forEach(c => { s += `<g ${c & 1 ? `clip-path="url(#${id}a)"` : `mask="url(#${id}na)"`}><g ${c & 2 ? `clip-path="url(#${id}b)"` : `mask="url(#${id}nb)"`}>${big}</g></g>`; }); }
    sp.push(rawS(key, s, { z:0, o:(o.o == null ? 1 : o.o) * .55 }));
  }
  const numAt = (F, id, t) => { const { V, T } = F, u = G.u, r = T.at(...BXT[id]); if(/[0-3]/.test(id)) return lerp2(V.num[id], F.tn(+id), t); if(id === "A" || id === "B"){ const p = V.pills[id === "A" ? 0 : 1]; return lerp2([p.tx, p.y], midR(r), t); } return id === "N" ? lerp2([V.box.x + u * .9 + txW(V.title, ft(.9), "ui") / 2, V.box.y + V.box.h], midR(r), t) : midR(r); };
  /* o.num: what each number says; a name that is missing shows nothing. o.fs the size of the four in the middle */
  function twoS(sp, key, F, t, o){
    o = o || {}; const u = G.u, { V, T } = F, op = o.o == null ? 1 : o.o, Z = shapesP(F, t), gt = seg(t, .5, 1), sw = Math.max(2.6, u * .19), tots = o.tots == null ? 1 : o.tots, num = o.num || {}, col = o.col || {};
    if(gt > 0 && o.grid !== false) tabS(sp, key + "T", T, { o:op * gt, skip:true });
    sp.push(rawS(key + "b", rrH(Z.box, `fill="${gt > 0 ? "none" : "#fff"}" stroke="#94a3b8" stroke-width="2"`), { z:0, o:op }));
    sp.push(rawS(key + "f", rrH(Z.a, `fill="#3b82f6" fill-opacity=".13"`) + rrH(Z.b, `fill="#fb923c" fill-opacity=".13"`), { z:0, o:op })); litS(sp, key + "on", F, t, o.on, { o:op * (o.onO == null ? 1 : o.onO), f:o.onC }); sp.push(rawS(key + "e", rrH(Z.a, `fill="none" stroke="${TWC.a}" stroke-width="${f1(sw)}"`) + rrH(Z.b, `fill="none" stroke="${TWC.b}" stroke-width="${f1(sw)}"`), { z:1, o:op }));
    [["A", 0, -1, 0, T.C[0]], ["B", 1, 0, -1, T.R[0]]].forEach(([id, i, r, c, W]) => {
      const p = V.pills[i], q = T.at(r, c), z = { x:lerp(p.x, q.x + q.w / 2, t), y:lerp(p.y, q.y + q.h / 2, t), w:lerp(p.w, q.w, t), h:lerp(p.h, q.h, t) }, L = t < .5 ? p.L : W.L, fs = lerp(p.fs, W.fs, t), v = num[id], cc = i ? TWC.b : TWC.a, cd = i ? TWC.bd : TWC.ad; let po = 1;
      /* the orange words would have to cross the crowd to get to their row, so they fade out on the circle and come back at the end of the row */
      if(i && t > 0 && t < 1){ if(t < .5){ const c = V.C[1], B = Z.b; z.x = B.x + B.w * (p.x - c.x + c.r) / (2 * c.r); z.y = B.y + (p.y - c.y + c.r) * (1 - t); z.w = p.w; z.h = p.h; po = 1 - seg(t, .12, .4); } else { z.x = q.x + q.w / 2; z.y = q.y + q.h / 2; z.w = q.w; z.h = q.h; po = seg(t, .62, .95); } }
      if(v != null && tots > 0 && p.tw){ const e = numAt(F, id, t), hh = Math.min(z.h, p.h), tt = 1 - seg(t, .45, .9); sp.push(rawS(key + "q" + id, `<rect x="${f1(e[0] - p.tw / 2)}" y="${f1(e[1] - hh / 2)}" width="${f1(p.tw)}" height="${f1(hh)}" rx="${f1(Math.min(hh / 2, u * .5))}" fill="#fff" stroke="${cc}" stroke-width="2.4"/>`, { z:2, o:op * tots * tt })); valS(sp, key + "v" + id, e[0], e[1], v, { fs:lerp(Math.min(ft(1.12), typeof v === "object" ? u * 1.3 : 99), ft(1.4), t), c:col[id] || cd, o:op * tots, halo:t > .5 }); }
      sp.push(rawS(key + "p" + id, `<rect x="${f1(z.x - z.w / 2)}" y="${f1(z.y - z.h / 2)}" width="${f1(z.w)}" height="${f1(z.h)}" rx="${f1(lerp(Math.min(p.h / 2, u * .8), 0, i ? (t < .5 ? 0 : 1) : t))}" fill="${cc}"/>${linesS({ L, fs:i ? (t < .5 ? p.fs : W.fs) : fs }, z.x, z.y, "#fff")}`, { z:2, o:op * po }));
    });
    if(V.title && t < .5) sp.push(rawS(key + "t", `<rect x="${f1(V.box.x + u * .9)}" y="${f1(V.box.y + V.box.h - ft(.9) * .8)}" width="${f1(txW(V.title, ft(.9), "ui") + u * .7)}" height="${f1(ft(.9) * 1.6)}" rx="5" fill="${o.titF || "#fff"}"/>${oneText(V.box.x + u * 1.25 + txW(V.title, ft(.9), "ui") / 2, V.box.y + V.box.h + ft(.9) * .34, V.title, ft(.9), "middle", "ui", COL.line, 1, false)}`, { z:2, o:op * (1 - seg(t, 0, .35)) }));
    ["a", "b", "N"].forEach(id => { if(num[id] == null) return; const e = midR(T.at(...BXT[id])); valS(sp, key + "v" + id, e[0], e[1], num[id], { fs:ft(1.4), c:col[id] || COL.ink, o:op * tots * gt }); });
    [0, 1, 2, 3].forEach(c => { if(num[c] == null) return; const e = numAt(F, String(c), t), f = o.fs || ft(F.o.n ? 1.5 : 1.8); let f0 = Math.min(f, V.r * (c === 3 ? .72 : .92) / wd1(num[c]));
      if(!c && !F.o.n) f0 = Math.min(f0, V.f0 * (num[c].d != null ? .8 : 1));
      valS(sp, key + "v" + c, e[0], e[1], num[c], { fs:lerp(f0, Math.min(f, T.cw * .8 / wd1(num[c])), t), c:col[c] || COL.ink, o:op * (o.no && o.no[c] != null ? o.no[c] : 1) }); });
  }
  /* the people: n = [how many in each group]; those nearest their number set off first */
  function pplS(sp, key, F, t, n, o){
    o = o || {}; const { V, T } = F, M = []; [0, 1, 2, 3].forEach(c => { for(let i = 0; i < n[c]; i++){ const z = F.seat[c] && F.seat[c][i] || [V.sl[c][i % Math.max(1, V.sl[c].length)], null], a = z[0], b = z[1] || a, e = t <= 0 ? 0 : t >= 1 ? 1 : late(t, i, n[c], .3), h0 = lerp(V.p, T.p || V.p, e) * .95; let p = { x:lerp(a[0], b[0], e), y:lerp(a[1], b[1], e), h:h0 }; if(e > 0 && e < 1) p = walk({ x:a[0], y:a[1], h:h0 }, { x:b[0], y:b[1], h:h0 }, e); M.push({ x:p.x, y:p.y, h:h0, c, o:o.dim && !o.dim.includes(c) ? o.dimO == null ? .22 : o.dimO : 1, i }); } });
    if(o.from) M.forEach(m => { const z = o.from(m.c, m.i); if(z){ const e = z.t == null ? 1 : z.t, q = walk(z, m, e); m.x = q.x; m.y = q.y; m.h = q.h; if(z.c != null && e < .5) m.c = z.c; } });
    M.sort((a, b) => a.y - b.y); sp.push(rawS(key, M.map(m => manH(m.x, m.y, m.h, m.c, m.o)).join(""), { z:1, o:o.o }));
  }


  /* ================= chance/survey.js: two yes or no questions, a crowd, and how to say who is who (the Probability series) =================
     After relate/util, bits, stage, steps, parts, and chance/chance.js, crowd.js, venn.js, twopics.js. The tool may set S.set.form (how a chance is written). Moved out of Same People, Two Pictures (27 December 2026).
       PR the questions, with every word they need · FAIR and HANDS_UP the pairs that go together · isF(th) is this pair about the fair? · sayG(A, B, one) every group in words (1, 2, 3, 0, A, a, B, b, or, x) · ASK the groups that a question can be about, and who is in them
       crowdR({ th, N, a, b, m, pct }) → R: a crowd. R.n people in each group, R.V how many for each name, R.say and R.say1 the words, R.f a number as it is written (28 or 28%), R.labs the words on the pictures · mkC(lo, hi, step, o) a crowd whose numbers can’t be mixed up with each other
       askZ(q, [[value, reason], …], f) a question whose choices are numbers, smallest first; nought is allowed · uw a capital first, lcF a small letter first · bA, bB blue and orange words · mixR(random, list) · sumT, listOr
       twoO(R, n) the options that twoP needs · numsOf(R, names) · halves(box, k) room for two pictures · under(box, k) · tit2 a heading above each of two pictures · tabPic(boxes, o) a small table for a choice · hitTab, idAtT which box a point is in · eqv4(chance, R) another way to write a chance
     ================= */
  /* ================= the two questions, and how to say them =================
     lab and no: the words on the pictures · sh: one or two words, for a small place · v and o: “have” “a hat” · nv: “don’t have” · v1, nv1: for one person · x: “no hat”, when that is how we say it */
  const PR = {
    hat:{ sh:"Hat", lab:"Hat", no:"No hat", v:"have", o:"a hat", nv:"don’t have", v1:"has", nv1:"doesn’t have", x:"no hat" },
    bal:{ sh:"Balloon", lab:"Balloon", no:"No balloon", v:"have", o:"a balloon", nv:"don’t have", v1:"has", nv1:"doesn’t have", x:"no balloon" },
    pop:{ sh:"Popcorn", lab:"Popcorn", no:"No popcorn", v:"had", o:"popcorn", nv:"didn’t have", v1:"had", nv1:"didn’t have", x:"no popcorn" },
    flo:{ sh:"Fairy floss", lab:"Fairy floss", no:"No fairy floss", v:"had", o:"fairy floss", nv:"didn’t have", v1:"had", nv1:"didn’t have", x:"no fairy floss" },
    whl:{ sh:"Big wheel", lab:"Big wheel", no:"Not the wheel", v:"rode", o:"the big wheel", nv:"didn’t ride", v1:"rode", nv1:"didn’t ride" },
    dod:{ sh:"Dodgems", lab:"Dodgems", no:"Not the dodgems", v:"rode", o:"the dodgems", nv:"didn’t ride", v1:"rode", nv1:"didn’t ride" },
    whi:{ sh:"Whistle", lab:"Can whistle", no:"Can’t whistle", v:"can", o:"whistle", nv:"can’t", v1:"can", nv1:"can’t" },
    jug:{ sh:"Juggle", lab:"Can juggle", no:"Can’t juggle", v:"can", o:"juggle", nv:"can’t", v1:"can", nv1:"can’t" },
    ton:{ sh:"Tongue roll", lab:"Can roll their tongue", no:"Can’t roll their tongue", v:"can", o:"roll their tongue", nv:"can’t", v1:"can", nv1:"can’t" },
    abc:{ sh:"Alphabet", lab:"Alphabet backwards", no:"Not backwards", v:"can", o:"say the alphabet backwards", nv:"can’t", v1:"can", nv1:"can’t" },
    oli:{ sh:"Olives", lab:"Likes olives", no:"Not olives", v:"like", o:"olives", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    pin:{ sh:"Pineapple", lab:"Likes pineapple", no:"Not pineapple", v:"like", o:"pineapple on pizza", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    mor:{ sh:"Mornings", lab:"Likes mornings", no:"Not mornings", v:"like", o:"mornings", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    thu:{ sh:"Storms", lab:"Likes storms", no:"Not storms", v:"like", o:"thunderstorms", nv:"don’t like", v1:"likes", nv1:"doesn’t like" },
    ins:{ sh:"Instrument", lab:"Plays an instrument", no:"No instrument", v:"play", o:"an instrument", nv:"don’t play", v1:"plays", nv1:"doesn’t play" },
    tea:{ sh:"Team sport", lab:"Plays a team sport", no:"No team sport", v:"play", o:"a team sport", nv:"don’t play", v1:"plays", nv1:"doesn’t play" },
    che:{ sh:"Chess", lab:"Plays chess", no:"Not chess", v:"play", o:"chess", nv:"don’t play", v1:"plays", nv1:"doesn’t play" }
  };
  const FAIR = [["hat", "bal"], ["pop", "flo"], ["whl", "dod"], ["pop", "whl"], ["hat", "dod"]], HANDS_UP = [["whi", "jug"], ["oli", "pin"], ["ins", "tea"], ["whi", "ton"], ["mor", "thu"], ["che", "ins"], ["oli", "whi"], ["jug", "ton"]], SURV = ["whi", "jug", "ton", "abc", "oli", "pin", "mor", "thu", "ins", "tea", "che"];
  const isF = th => FAIR.some(p => p.includes(th[0])) && !SURV.includes(th[0]);
  /* every group in words. one: “has a hat but no balloon”; many: “have a hat but no balloon” */
  function sayG(A, B, one){
    const v = p => one ? p.v1 : p.v, nv = p => one ? p.nv1 : p.nv, s = p => `${v(p)} ${p.o}`, n = p => `${nv(p)} ${p.o}`, same = A.v === B.v, but = (p, q) => same ? `${s(p)} but ${q.x || (p.v === "rode" ? "not " : "not ") + q.o}` : `${s(p)} but ${n(q)}`;
    return { A:s(A), a:n(A), B:s(B), b:n(B), 3:same ? `${s(A)} and ${B.o}` : `${s(A)} and ${s(B)}`, 1:but(A, B), 2:but(B, A), 0:same ? A.x && B.x ? `${v(A)} ${A.x} and ${B.x}` : `${v(A)} neither ${A.o} nor ${B.o}` : `${n(A)} and ${n(B)}`, or:same ? `${s(A)} or ${B.o}, or both` : `${s(A)} or ${s(B)}, or both`, x:same ? `${s(A)} or ${B.o}, but not both` : `${s(A)} or ${s(B)}, but not both`, N:"are here" };
  }
  /* the groups that a question can be about, and who is in them */
  const ASK = Object.assign({}, GRP, { or:[1, 2, 3], x:[1, 2] });
  /* a crowd: { th: the two questions, N, a: yes to the first, b: yes to the second, m: yes to both } */
  function crowdR(q){
    const A = PR[q.th[0]], B = PR[q.th[1]], n = [q.N - q.a - q.b + q.m, q.a - q.m, q.b - q.m, q.m], fair = isF(q.th), P = !!q.pct, f = v => P ? `${vs(v)}%` : kn(v), ppl = P ? "the people" : fair ? "people" : "students";
    const V = { A:q.a, B:q.b, a:q.N - q.a, b:q.N - q.b, N:q.N, or:q.N - n[0], x:n[1] + n[2] }; [0, 1, 2, 3].forEach(c => { V[c] = n[c]; });
    return { A, B, n, N:q.N, a:q.a, b:q.b, m:q.m, V, f, P, fair, ppl, one:fair ? "person" : "student", say:sayG(A, B), say1:sayG(A, B, true), lo:Math.max(0, q.a + q.b - q.N), hi:Math.min(q.a, q.b), over:q.a + q.b - q.N, hm:P ? "What percentage" : "How many", who:P ? "100%" : `${kn(q.N)} ${ppl}`, labs:{ A:A.lab, B:B.lab, nA:A.no, nB:B.no, a:A.sh, b:B.sh } };
  }
  const uw = s => s.replace(/^((?:<[^>]+>)*)([a-z])/, (m, a, b) => a + b.toUpperCase()), bA = t => `<b class="c1">${t}</b>`, bB = t => `<b class="c2">${t}</b>`;
  const mixR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* numbers that can’t be mixed up with each other: every group has someone in it, and no two of the numbers in the table are the same */
  function mkC(lo, hi, st, o){
    o = o || {}; for(let i = 0; i < 4000; i++){ const N = rnd(lo / st, hi / st) * st, a = rnd(Math.ceil(N * .28 / st), Math.floor(N * .76 / st)) * st, b = rnd(Math.ceil(N * .28 / st), Math.floor(N * .76 / st)) * st, m = rnd(1, Math.floor(Math.min(a, b) / st)) * st, z = N - a - b + m, L = [z, a - m, b - m, m, a, b, N - a, N - b, N]; if(L.some(v => v < (o.min || 2) * st) || new Set(L).size < 9) continue; if(o.over === true && a + b <= N || o.over === false && a + b > N) continue; if(o.max && Math.max(z, a - m, b - m, m) > o.max) continue; if(o.ok && !o.ok({ N, a, b, m, z })) continue; return { N, a, b, m }; } return { N:24, a:14, b:17, m:9 };
  }
  /* choices that are numbers, smallest first; the first is right, and nought is allowed */
  function askZ(q, L, f, o){
    const seen = [], keep = []; L.forEach(z => { if(!z || z[0] == null || z[0] < 0 || seen.includes(z[0]) || keep.length >= 3) return; seen.push(z[0]); keep.push(z); });
    const s = keep.slice().sort((a, b) => a[0] - b[0]), why = {}, ids = s.map((z, i) => "abc"[i]); s.forEach((z, i) => { why[ids[i]] = z[1]; });
    return Object.assign({ q, opts:s.map((z, i) => [ids[i], (f || kn)(z[0])]), ok:ids[s.indexOf(keep[0])], why, words:s.reduce((m, z, i) => { m[ids[i]] = (f || kn)(z[0]); return m; }, {}), keep:true, ms:1500 }, o || {});
  }
  const sumT = (L, f) => L.map(f).join(" + "), listOr = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " or " + a[a.length - 1];
  /* room for two pictures: side by side, or one above the other */
  function halves(b, k){ const g = G.u * 1.1, side = b.w > b.h * 1.12; if(side){ const w = (b.w - g) * (k || .5); return [{ x:b.x, y:b.y, w, h:b.h }, { x:b.x + w + g, y:b.y, w:b.w - w - g, h:b.h }]; } const h = (b.h - g) * (k || .5); return [{ x:b.x, y:b.y, w:b.w, h }, { x:b.x, y:b.y + h + g, w:b.w, h:b.h - h - g }]; }
  /* a heading just above each of two pictures, at the same height */
  function tit2(sp, F, T, t1, t2, c1, c2){ const u = G.u, y1 = F.V.box.y - u * .1 - (F.V.pills[0] ? Math.max(0, F.V.box.y - F.V.pills[0].y + F.V.pills[0].h / 2) : 0), same = T.x >= F.V.box.x + F.V.box.w - 1 || F.V.box.x >= T.x + T.w - 1, y = same ? Math.min(y1, T.y) : null; const put = (k, x, yy, t, c) => sp.push(txS(k, x, Math.max(ft(.95), yy - u * .55), t, { cls:"ui", fs:ft(1.02), c:c || COL.line, fix:true, own:true, halo:false })); put("h1", F.V.box.x + F.V.box.w / 2, y == null ? y1 : y, t1, c1); put("h2", T.x + T.w / 2, y == null ? T.y : y, t2, c2); }
  const under = (b, k) => ({ x:b.x, y:b.y + G.u * (k || 1.7), w:b.w, h:b.h - G.u * (k || 1.7) });
  const twoO = (R, n, o) => Object.assign({ A:R.labs.A, B:R.labs.B, a:R.labs.a, b:R.labs.b, nA:R.labs.nA, nB:R.labs.nB, n:n || null, N:R.who, wt:R.P ? "88%" : R.f(R.N), w0:R.f(R.n[0]) }, o || {});
  const numsOf = (R, ids) => ids.reduce((m, id) => { m[id] = R.f(R.V[id]); return m; }, {});
  /* a small table with some of its boxes filled in, for a choice */
  function tabPic(on, o){ o = o || {}; const nr = o.nr || 2, nc = o.nc || 2, k = o.tot ? 1 : 0, W = 34 + (nc + k) * 34, H = 22 + (nr + k) * 26; let s = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="5" fill="#fff"/><rect x="34" y="1" width="${nc * 34 + k * 34 - 1}" height="21" fill="#f1f5f9"/><rect x="1" y="22" width="33" height="${(nr + k) * 26 - 1}" fill="#f1f5f9"/>`;
    if(!o.plain) s += `<rect x="34" y="1" width="34" height="21" fill="${TWC.a}"/><rect x="1" y="22" width="33" height="26" fill="${TWC.b}"/>`; on.forEach(([i, j]) => { s += `<rect x="${34 + j * 34}" y="${22 + i * 26}" width="34" height="26" fill="${o.f || "#fde047"}"/>${o.dot ? `<circle cx="${51 + j * 34}" cy="${35 + i * 26}" r="7" fill="${COL.step}"/>` : ""}`; });
    let d = ""; for(let i = 0; i <= nr + k; i++) d += `M1 ${22 + i * 26 - (i === nr + k ? 1 : 0)}H${W - 1}`; for(let j = 0; j <= nc + k; j++) d += `M${34 + j * 34 - (j === nc + k ? 1 : 0)} 1V${H - 1}`; return `<svg viewBox="0 0 ${W} ${H}" class="vnp tbp" aria-hidden="true">${s}<path d="${d}M34 1H${W - 1}M1 22V${H - 1}" stroke="#94a3b8" stroke-width="1.6" fill="none"/></svg>`; }
  const hitTab = (T, p) => { for(let i = 0; i < T.nr + T.k; i++) for(let j = 0; j < T.nc + T.k; j++) if(inR(T.at(i, j), p)) return [i, j]; return null; }, idAtT = (T, p) => { const z = hitTab(T, p); return z ? Object.keys(BXT).find(id => BXT[id][0] === z[0] && BXT[id][1] === z[1]) : null; };
  const lcF = t => t.charAt(0).toLowerCase() + t.slice(1);
  const neat4 = c => c.n * 1000 % c.d === 0;   /* a percentage with at most one decimal place */
  const eqv4 = (c, R) => { const f = S.set.form; if(neat4(c) && f !== "f") return cH(c); if(c.d < R.N) return FR(c.n, c.d); return neat4(c) ? cH(c, "p") : ""; };


  /* ================= chance/andor.js: and, or, not (the Probability series) =================
     After survey.js and what it needs. A sentence with and, or, not picks out a piece of the crowd, so a sentence is a list of groups (1 yes to the first question only, 2 yes to the second only, 3 both, 0 neither).
     In maths, or means one, the other, or both. “But not both” is said when it is meant.
       sentences  a built one is { na, op:"and" | "or" | "x", nb, not }: na and nb say no to a part, x is “or, but not both”, not turns the whole thing round. grB(b) its groups · sayB(A, B, b, one) its words after “you” (one: after “who”)
                  SNT the ones with a name: and, or, x, A, B, a, b (not), 1, 2 (… but not …), nor, noand, noor, nand, stay · sntG(name) its groups · sayN(R, name, one) its words · callT(R, name) what the announcer says · RULE what makes someone fit, in a few words
                  setN(name) in set notation, setH as HTML (S.set.cmp: how a complement is written) · hiS and hiH pick out the little words that matter
       wrongG(R, T, L) wrong answers for “how many”, each with its reason, from other lists of groups · diffG(R, T, C) who is missing or should not be there
       pictures   bubS the announcer and what is said · stF, stageS, stPplS a stage with four columns of people under it, who walk up (upN how many have got there) · manT one person with up to three things: 1 a hat, 2 a balloon, 4 a scarf
                  tickH a ticket with a number · RL the rules a ticket can fit
     ================= */
  const clA = (p, no, one) => no ? `${one ? p.nv1 : p.nv} ${p.o}` : `${one ? p.v1 : p.v} ${p.o}`;
  const evB = (b, c) => { const p = !!(c & 1) !== !!b.na, q = !!(c & 2) !== !!b.nb; return (b.op === "and" ? p && q : b.op === "or" ? p || q : p !== q) !== !!b.not; }, grB = b => [0, 1, 2, 3].filter(c => evB(b, c));
  function sayB(A, B, b, one){
    const same = A.v === B.v, xs = same && A.x && B.x, v = one ? A.v1 : A.v, first = b.na ? xs ? `${v} ${A.x}` : clA(A, 1, one) : clA(A, 0, one), second = same && !b.na && !b.nb ? B.o : xs ? b.nb ? B.x : B.o : clA(B, b.nb, one);
    return `${first} ${b.op === "and" ? "and" : "or"} ${second}${b.op === "x" ? ", but not both" : ""}`;
  }
  const SNT = { and:{ op:"and" }, or:{ op:"or" }, x:{ op:"x" }, noor:{ op:"or", na:1, nb:1 }, noand:{ op:"and", na:1, nb:1 }, 1:{ op:"and", nb:1 }, 2:{ op:"and", na:1 }, nor:{ op:"or", not:1 }, nand:{ op:"and", not:1 }, stay:{ op:"or", not:1 } };
  const sntG = id => SNT[id] ? grB(SNT[id]) : GRP[id];
  function sayN(R, id, one){
    const A = R.A, B = R.B, s = one ? R.say1 : R.say, same = A.v === B.v; if(/^[ABab]$/.test(id)) return s[id]; if(id === "1" || id === 1) return s[1]; if(id === "2" || id === 2) return s[2];
    if(id === "nor") return same ? `${one ? A.v1 : A.v} neither ${A.o} nor ${B.o}` : sayB(A, B, SNT.noand, one); if(id === "nand") return same ? `${one ? A.nv1 : A.nv} both ${A.o} and ${B.o}` : sayB(A, B, SNT.noor, one); return sayB(A, B, SNT[id], one);
  }
  const yourT = t => t.replace("their tongue", "your tongue"), callB = (R, b) => yourT(b.not ? `Stay down if you ${sayB(R.A, R.B, Object.assign({}, b, { not:0 }))}. Everyone else, come up.` : `Come up if you ${sayB(R.A, R.B, b)}.`), callT = (R, id) => id === "stay" ? callB(R, SNT.stay) : yourT(`Come up if you ${sayN(R, id)}.`);
  const RULE = { and:"‘And’ means both have to be true.", or:"‘Or’ means one, the other, or both.", x:"‘But not both’ leaves out anyone with the two together.", noor:"No to this, or no to that: one no is enough.", noand:"No to this, and no to that: it takes two noes.", nor:"‘Neither, nor’ takes two noes.", nand:"‘Not both’ only leaves out anyone with the two together.", 1:"Both parts have to be true: yes to the first, and no to the second.", 2:"Both parts have to be true: yes to the second, and no to the first.", A:"The other question doesn’t matter.", B:"The other question doesn’t matter.", a:"‘Not’ turns it round. The other question doesn’t matter.", b:"‘Not’ turns it round. The other question doesn’t matter.", stay:"‘Stay down if … or …’: one yes is enough to stay down." };
  /* in sets: ~ goes before what is left out, n is ∩ and u is ∪ */
  const SETN = { and:"AnB", or:"AuB", x:"(AuB)n~(AnB)", noor:"~Au~B", noand:"~An~B", nor:"~(AuB)", stay:"~(AuB)", nand:"~(AnB)", 1:"An~B", 2:"~AnB", A:"A", B:"B", a:"~A", b:"~B" };
  const cmpH = t => { const one = /^[AB]$/.test(t), m = S.set.cmp; return m === "b" ? `<span class="ovl">${one ? t : t.slice(1, -1)}</span>` : `${t}${m === "c" ? "<sup>c</sup>" : "′"}`; }, setH = s => `<span class="setS">${s.replace(/~(\([^)]*\)|[AB])/g, (m, t) => cmpH(t)).replace(/n(?=[AB(<])/g, " ∩ ").replace(/u(?=[AB(<])/g, " ∪ ")}</span>`;
  const setB = b => { const p = `${b.na ? "~" : ""}A`, q = `${b.nb ? "~" : ""}B`; if(b.op === "x") return null; const t = `${p}${b.op === "and" ? "n" : "u"}${q}`; return !b.not ? t : b.na || b.nb ? null : `~(${t})`; };
  /* the little words that decide everything */
  const hiS = t => t.replace(/but not both/g, "[p]but[/] [p]not[/] [p]both[/]").replace(/(^|\s)(and|or|nor|neither|no|not|don’t|doesn’t|can’t|didn’t|at least|at most|exactly|more than|fewer than|Stay down)(?=[\s,.]|$)/g, (m, a, w) => a + w.split(" ").map(z => `[p]${z}[/]`).join(" "));
  const hiH = t => t.replace(/(^|[\s‘])(but not both|and|or|nor|neither|no|not|don’t|doesn’t|can’t|didn’t|at least|at most|exactly|more than|fewer than|Stay down)(?=[\s,.’]|$)/g, `$1<b class="c3">$2</b>`);

  /* ---------------- how many, and what goes wrong ---------------- */
  const cntG = (R, L) => L.reduce((a, c) => a + R.n[c], 0), sameG = (a, b) => a.length === b.length && b.every(c => a.includes(c));
  const ORDG = [3, 1, 2, 0];
  function diffG(R, T, C){ const mis = ORDG.find(c => T.includes(c) && !C.includes(c) && R.n[c]), ex = ORDG.find(c => C.includes(c) && !T.includes(c) && R.n[c]); return mis != null ? `That leaves out the ${R.f(R.n[mis])} who ${R.say[mis]}.` : ex != null ? `That includes the ${R.f(R.n[ex])} who ${R.say[ex]}.` : ""; }
  const wrongG = (R, T, L) => L.filter(C => !sameG(C, T)).map(C => [cntG(R, C), diffG(R, T, C)]).filter(z => z[1]);

  /* ---------------- the announcer ---------------- */
  /* what is said, in one or two lines beside a megaphone. The box is always the same height, so nothing under it moves */
  const bubH = b => G.u * (b.w < G.u * 26 ? 4.5 : 3.7);
  function bubS(sp, key, b, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, H = o.h || bubH(b), mw = u * 3.1, x = b.x + mw, w = b.w - mw - 2, y = b.y + u * .2, h = H - u * .4, my = y + h * .56, s = u / 16; let fs = ft(1.6), L = lineUp(t, w - u * 1.6, fs), m = Math.max(...L.map(z => txW(z, fs, "ui")));
    while((m > w - u * 1.4 || L.length * fs * 1.25 > h - u * .3) && fs > 9){ fs *= .96; L = lineUp(t, w - u * 1.6, fs); m = Math.max(...L.map(z => txW(z, fs, "ui"))); }
    sp.push(rawS(key + "b", `<path d="M${f1(x + u * .2)} ${f1(my - u * .5)}L${f1(x - u * .55)} ${f1(my)}L${f1(x + u * .2)} ${f1(my + u * .5)}Z" fill="#7c3aed"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="#fff" stroke="#7c3aed" stroke-width="2.6"/><path d="M${f1(x + 1.4)} ${f1(my - u * .42)}V${f1(my + u * .42)}" stroke="#fff" stroke-width="3.4"/>
      <g transform="translate(${f1(b.x + u * 1.2)} ${f1(my)}) scale(${(s * 1.12).toFixed(3)})"><path d="M-13 -5H-6L9 -14V14L-6 5H-13Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M-11 6L-8.500 15H-4L-6 6" fill="#a78bfa" stroke="#4c1d95" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 -6Q16 0 13 6" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/></g>`, { z:2, o:op }));
    for(let i = 0; i < 2; i++){ const z = L[i]; if(z) sp.push(txS(`${key}t${i}_${t}`, x + w / 2, y + h / 2 + fs * .35 + (L.length > 1 ? (i - .5) * fs * 1.24 : 0), z || "", { cls:"ui", fs, c:COL.ink, fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    return H;
  }

  /* ---------------- the stage, and four columns of people ---------------- */
  (function(){ const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("width", "0"); e.setAttribute("height", "0"); e.setAttribute("aria-hidden", "true"); e.style.position = "absolute"; e.innerHTML = `<defs><g id="mnS"><path d="M-1 17L11 15L16 41L4 44Z" fill="#a78bfa" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/><path d="M-21 7Q-4 19 13 7L16 15Q-4 30 -24 15Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="3" stroke-linejoin="round"/></g></defs>`; document.body.appendChild(e); })();
  const manT = (x, y, h, c, o) => manH(x, y, h, c & 3, o) + (c & 4 ? `<use href="#mnS" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(4)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}/>` : "");
  const STFC = new Map();
  /* C: the columns, each { n: how many people }. Everyone is the same height. o = { top: room above, tags: two lines of words under each column } */
  function stF(b, C, o){
    o = o || {}; const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([C.map(c => c.n), o.top, o.tags, o.max])); let F = STFC.get(key); if(F) return F;
    const top = o.top || 0, k = C.length, hd = u * 1.9, fp = u * 1.75, lab = (o.tags ? 2.75 : 1.6) * u, gap = u * .7, all = b.h - top, hg = Math.max(u * 2.4, (all - hd - fp - lab - gap - u * 1.1) / 2), W = Math.min(b.w, hg * 1.5 * k, u * 44), cw = (W - u * .8) / k, x0 = b.x + (b.w - W) / 2;
    let p = Math.min(o.max || u * 7.4, hg); C.forEach(c => { if(c.n) p = Math.min(p, blockIn({ x:0, y:0, w:(cw - u * .7) / MANW, h:hg }, c.n, { max:p }).p); });
    const hu = Math.min(hg, Math.max(...C.map(c => { const m = Math.max(1, Math.floor((cw - u * .7) / (p * MANW) + 1e-6)); return Math.ceil(Math.max(1, c.n) / m) * p; })) + u * .3), tot = hd + hu + u * .5 + fp + gap + hu + lab, y0 = b.y + top + Math.max(0, (all - tot) * midY()), yF = y0 + hd + hu + u * .5, yG = yF + fp + gap + hu;
    const m = Math.max(1, Math.floor((cw - u * .7) / (p * MANW) + 1e-6)), cols = C.map(c => Math.min(m, Math.max(1, Math.ceil(c.n / Math.max(1, Math.floor((hu + 1e-6) / p))))));
    F = { b, x0, W, cw, k, p, hd, hu, fp, lab, y0, yF, yG, X:i => x0 + u * .4 + (i + .5) * cw, seat:(i, j, up) => { const n = C[i].n, q = cols[i], r = Math.floor(j / q), inR0 = Math.min(q, n - r * q); return { x:x0 + u * .4 + (i + .5) * cw + (j % q - (inR0 - 1) / 2) * p * MANW, y:(up ? yF : yG) - p * .49 - r * p, h:p * .96 }; }, hit:pt => { if(pt[0] < x0 || pt[0] > x0 + W || pt[1] < y0 || pt[1] > yG + lab + u * .4) return null; return clamp(Math.floor((pt[0] - x0 - u * .4) / cw), 0, k - 1); } };
    if(STFC.size > 60) STFC.clear(); STFC.set(key, F); return F;
  }
  /* o = { sign: words over the stage, lit: 0 to 1, on: columns that have been chosen, T: how far up each column is, lab: [first line, second line] for each column, o } */
  function stageS(sp, key, F, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, x = F.x0, W = F.W, y1 = F.y0 + F.hd, h = F.yF - y1, n = 9, a = W / n, lit = o.lit || 0; let s = `<rect x="${f1(x)}" y="${f1(y1)}" width="${f1(W)}" height="${f1(h)}" fill="#ede9fe"/>`;
    for(let i = 1; i < n * 2; i++) if(i % 2) s += `<rect x="${f1(x + i * a / 2)}" y="${f1(y1)}" width="${f1(a / 2)}" height="${f1(h)}" fill="#ddd6fe" opacity=".55"/>`;
    if(lit > 0) [.18, .5, .82].forEach((k, i) => { const cx = x + W * k, w = W * .16; s += `<path d="M${f1(cx - u * .3)} ${f1(y1)}L${f1(cx - w)} ${f1(F.yF)}H${f1(cx + w)}L${f1(cx + u * .3)} ${f1(y1)}Z" fill="#fef08a" opacity="${(lit * .55).toFixed(2)}"/>`; });
    const cu = Math.min(u * 1.5, W * .035); [0, 1].forEach(z => { const X = z ? x + W : x, d = z ? -1 : 1; s += `<path d="M${f1(X)} ${f1(y1)}H${f1(X + d * cu * 1.5)}Q${f1(X + d * cu * .5)} ${f1(y1 + h * .55)} ${f1(X + d * cu * .7)} ${f1(F.yF)}H${f1(X)}Z" fill="#7c3aed"/>`; });
    s += `<rect x="${f1(x - u * .3)}" y="${f1(F.y0)}" width="${f1(W + u * .6)}" height="${f1(F.hd)}" rx="${f1(u * .4)}" fill="#5b21b6"/>`; for(let i = 0; i < n * 2; i++){ const X = x + i * a / 2, c = ["#facc15", "#38bdf8", "#fb923c", "#4ade80"][i % 4]; s += `<path d="M${f1(X)} ${f1(y1)}h${f1(a / 2)}l${f1(-a / 4)} ${f1(Math.min(u * .75, a * .4))}Z" fill="${c}"/>`; }
    s += `<rect x="${f1(x - u * .3)}" y="${f1(F.yF)}" width="${f1(W + u * .6)}" height="${f1(u * .38)}" fill="#fbbf24"/><rect x="${f1(x - u * .3)}" y="${f1(F.yF + u * .38)}" width="${f1(W + u * .6)}" height="${f1(F.fp - u * .38)}" fill="#92400e"/><path d="M${f1(x - u * .3)} ${f1(F.yG)}H${f1(x + W + u * .3)}" stroke="#86efac" stroke-width="${f1(u * .3)}" stroke-linecap="round"/>`;
    sp.push(rawS(key + "g", s, { z:0, o:op }));
    (o.on || []).forEach(i => { const X = F.X(i), w = F.cw - u * .3; sp.push(rawS(key + "on" + i, `<rect x="${f1(X - w / 2)}" y="${f1(F.yG - F.hu - u * .3)}" width="${f1(w)}" height="${f1(F.hu + F.lab + u * .5)}" rx="${f1(u * .5)}" fill="#fef9c3" stroke="#ca8a04" stroke-width="3"/>`, { z:0, o:op })); });
    if(o.sign){ const f = Math.min(ft(1.08), F.hd * .62); sp.push(txS(`${key}s_${o.sign}`, x + W / 2, F.y0 + F.hd / 2 + f * .35, o.sign, { cls:"ui", fs:Math.min(f, (W - u) / Math.max(1, txW(o.sign, 1, "ui"))), c:"#fff", fix:true, own:true, halo:false, o:op, fo:[0, .3], fi:[.35, .8] })); }
    /* the name goes with the people: under their feet on the ground, or on the front of the stage */
    (o.lab || []).forEach((L, i) => { const t = o.T ? o.T[i] : 0, X = F.X(i), y = lerp(F.yG + u * 1.35, F.yF + F.fp * .5 + u * .55, t), w = F.cw - u * .4, f0 = Math.min(ft(1.08), w / Math.max(1e-6, txW(L[0], 1, "ui"))); sp.push(txS(`${key}l${i}_${L[0]}`, X, y, L[0], { cls:"ui", fs:f0, c:mixC(COL.ink, "#ffffff", seg(t, .4, .7)), fix:true, own:true, halo:false, o:op })); if(L[1]) sp.push(txS(`${key}m${i}_${L[1]}`, X, F.yG + u * 2.55, L[1], { cls:"ui", fs:Math.min(ft(.92), w / Math.max(1e-6, txW(L[1], 1, "ui"))), c:COL.muted, fix:true, own:true, halo:false, o:op * (1 - seg(t, 0, .4) * .55) })); });
  }
  /* how many of n people are up there when their column is T of the way */
  const upN = (T, n) => T <= 0 ? 0 : T >= 1 ? n : [...Array(n).keys()].filter(j => late(T, j, n, .3) > .97).length;
  /* the people in those columns. P[i] = [what each one has], T[i] how far column i has walked up; from(i, j) where someone comes from, with t how far they have come */
  function stPplS(sp, key, F, P, T, o){
    o = o || {}; const M = []; P.forEach((L, i) => L.forEach((c, j) => { const t = T[i], e = t <= 0 ? 0 : t >= 1 ? 1 : late(t, j, L.length, .3), a = F.seat(i, j, 0), z = F.seat(i, j, 1); let q = e <= 0 ? a : e >= 1 ? z : walk(a, z, e); if(o.from){ const f = o.from(i, j); if(f && f.t < 1) q = walk(f, q, f.t); } M.push({ x:q.x, y:q.y, h:q.h, c }); })); M.sort((a, b) => a.y - b.y); sp.push(rawS(key, M.map(m => manT(m.x, m.y, m.h, m.c)).join(""), { z:2, o:o.o }));
  }

  /* ---------------- numbered tickets, and the rules they can fit ---------------- */
  const sqrQ = v => isInt(Math.sqrt(v)), primeQ = v => { if(v < 2) return false; for(let i = 2; i * i <= v; i++) if(v % i === 0) return false; return true; };
  const RL = (function(){
    const o = { ev:{ t:v => v % 2 === 0, lab:"Even", w:"an even number", s:"even", pl:"even" }, od:{ t:v => v % 2 === 1, lab:"Odd", w:"an odd number", s:"odd", pl:"odd" }, sq:{ t:sqrQ, lab:"Square", w:"a square number", s:"square", pl:"square" }, pr:{ t:primeQ, lab:"Prime", w:"a prime number", s:"prime", pl:"prime" } };
    [3, 4, 5, 6, 7, 10].forEach(k => { o["m" + k] = { t:v => v % k === 0, lab:`Multiple of ${k}`, w:`a multiple of ${k}`, s:`a multiple of ${k}`, pl:`multiples of ${k}` }; }); [12, 15, 18, 20, 24, 30].forEach(k => { o["f" + k] = { t:v => k % v === 0, lab:`Factor of ${k}`, w:`a factor of ${k}`, s:`a factor of ${k}`, pl:`factors of ${k}` }; });
    for(let k = 2; k <= 28; k++){ o["g" + k] = { t:v => v > k, lab:`More than ${k}`, w:`more than ${k}`, s:`more than ${k}`, pl:`more than ${k}` }; o["l" + k] = { t:v => v < k, lab:`Less than ${k}`, w:`less than ${k}`, s:`less than ${k}`, pl:`less than ${k}` }; } return o;
  })();
  const tix = n => [...Array(n).keys()].map(i => i + 1), fitsR = (id, n) => tix(n).filter(RL[id].t), codeT = (a, b, v) => (RL[a].t(v) ? 1 : 0) + (RL[b].t(v) ? 2 : 0);
  /* a ticket with its middle at (x, y). o = { a, b: 0 to 1, how blue and how orange (ca, cb: two other colours), f: the whole of it, c: its edge, sw, o, fs, m: a mark under the number } */
  function tickH(x, y, w, h, t, o){
    o = o || {}; const r = h * .13, W2 = w / 2, H2 = h / 2, d = `M${f1(-W2)} ${f1(-H2)}H${f1(W2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(W2)} ${f1(r)}V${f1(H2)}H${f1(-W2)}V${f1(r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(-W2)} ${f1(-r)}Z`, a = o.a || 0, b = o.b || 0, both = Math.min(a, b), fs = Math.min(h * .56, o.fs || 99, w * .8 / Math.max(.5, txW(String(t), 1, "ui")));
    const up = `M${f1(W2)} ${f1(-H2)}H${f1(-W2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(-W2)} ${f1(r)}V${f1(H2)}Z`, dn = `M${f1(W2)} ${f1(-H2)}V${f1(-r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(W2)} ${f1(r)}V${f1(H2)}H${f1(-W2)}Z`;
    let s = `<path d="${d}" fill="${o.f || "#fff"}"/>`; if(!o.f && a) s += `<path d="${both > 0 ? up : d}" fill="${o.ca || "#93c5fd"}" opacity="${(a * .8).toFixed(2)}"/>${both > 0 && both < 1 ? `<path d="${dn}" fill="${o.ca || "#93c5fd"}" opacity="${(a * .8 * (1 - both)).toFixed(2)}"/>` : ""}`; if(!o.f && b) s += `<path d="${both > 0 ? dn : d}" fill="${o.cb || "#fdba74"}" opacity="${(b * .85).toFixed(2)}"/>`;
    return `<g transform="translate(${f1(x)} ${f1(y)})"${o.o != null && o.o < 1 ? ` opacity="${o.o.toFixed(2)}"` : ""}>${s}<path d="${d}" fill="none" stroke="${o.c || "#64748b"}" stroke-width="${o.sw || 1.7}" stroke-linejoin="round"/><text x="0" y="${f1(fs * .35)}" font-size="${f1(fs)}" text-anchor="middle" class="ui" fill="${o.tc || COL.ink}">${esc(String(t))}</text></g>`;
  }
  /* a tidy block of tickets */
  const TIXF = new Map();
  function tixF(b, n, o){ o = o || {}; const key = [b.x, b.y, b.w, b.h].map(v => v.toFixed(1)).join() + n + (o.max || ""); let F = TIXF.get(key); if(F) return F; let best = null; for(let c = 1; c <= n; c++){ const r = Math.ceil(n / c), w = Math.min(b.w / c, b.h / r * 1.35, o.max || G.u * 5), h = w / 1.35; if(n % c && c > 3 && c !== Math.ceil(n / r)) continue; const v = w * (n % c ? .97 : 1), sq = -Math.abs(Math.log(c * w / (r * h) * b.h / b.w)); if(!best || v > best.v * 1.03 || v > best.v * .97 && sq > best.sq) best = { v:Math.max(v, best ? best.v : 0), sq, w, h, c, r }; } const x0 = b.x + (b.w - best.c * best.w) / 2, y0 = b.y + (b.h - best.r * best.h) * (o.top ? 0 : midY()); F = { w:best.w * .9, h:best.h * .86, at:i => [x0 + (i % best.c + .5) * best.w, y0 + (Math.floor(i / best.c) + .5) * best.h], x:x0, y:y0, W:best.c * best.w, H:best.r * best.h }; if(TIXF.size > 60) TIXF.clear(); TIXF.set(key, F); return F; }


  /* ================= the questions: a few to start with, and as many more as we like ================= */
  /* only pairs that share a verb: “have a hat or a balloon”, “can whistle or juggle” */
  const oneV = p => PR[p[0]].v === PR[p[1]].v, FAIR1 = FAIR.filter(oneV), HAND1U = HANDS_UP.filter(oneV), PAIRS = () => S.set.cr === "fair" ? FAIR1 : S.set.cr === "class" ? HAND1U : FAIR1.concat(HAND1U);
  /* the signs at the fair. Each says “or”; e means only one of the two, i still works when both are true */
  const SIGN = { e:[["Your burger comes with chips or salad.", "you get one side, not both."], ["The winner gets a teddy or a ball.", "the winner gets one prize, not two."], ["This ticket is for the big wheel or the dodgems.", "it is one ticket, for one ride."]],
    i:[["Free entry if you are under 5 or you came by bus.", "A 4-year-old who came by bus gets in free too."], ["The big wheel stops if it rains or it gets too windy.", "If it rains and it’s windy, the wheel still stops."], ["Tell a helper if you feel sick or dizzy.", "If you feel sick and dizzy, you still tell a helper."], ["No entry if you are wet or muddy.", "If you are wet and muddy, you still can’t go in."]] };
  const L1 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:17, m:9, o:[1, 2, 3, 0], p:["and", "b", "or", "x"], cs:"or", sg:[0, 0, 1] }, { th:["whi", "jug"], N:26, a:16, b:11, m:7, o:[3, 1, 0, 2], p:["and", "a", "or", "x"], cs:"x", sg:[1, 1, 2] }, { th:["pop", "flo"], N:28, a:17, b:13, m:8, o:[2, 0, 1, 3], p:["and", "b", "or", "x"], cs:"or", sg:[2, 3, 0] }, { th:["ins", "tea"], N:25, a:9, b:14, m:4, o:[0, 3, 2, 1], p:["and", "a", "or", "x"], cs:"x", sg:[0, 2, 3] }],
    b:[{ th:["whl", "dod"], N:32, a:18, b:15, m:7, o:[1, 0, 3, 2], p:["1", "nor", "or", "x"], cs:"nand", sg:[2, 1, 0] }, { th:["hat", "bal"], N:30, a:16, b:19, m:10, o:[2, 3, 1, 0], p:["2", "nand", "or", "x"], cs:"nor", sg:[1, 0, 2] }, { th:["oli", "pin"], N:34, a:15, b:20, m:9, o:[3, 0, 2, 1], p:["1", "nor", "or", "x"], cs:"nand", sg:[0, 3, 1] }],
    c:[{ th:["hat", "bal"], N:36, a:19, b:22, m:12, o:[1, 3, 2, 0], p:["noor", "stay", "x"], cs:"noor" }, { th:["whi", "ton"], N:40, a:21, b:26, m:14, o:[0, 2, 3, 1], p:["noor", "stay", "x"], cs:"x" }, { th:["pop", "flo"], N:38, a:23, b:18, m:11, o:[3, 2, 0, 1], p:["noor", "stay", "x"], cs:"noor" }]
  };
  const L2 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:17, m:9, s1:"or", s2:"x" }, { th:["whi", "jug"], N:30, a:18, b:11, m:6, s1:"1", s2:"nor" }, { th:["pop", "flo"], N:28, a:17, b:13, m:8, s1:"x", s2:"or" }, { th:["ins", "tea"], N:40, a:17, b:22, m:10, s1:"or", s2:"2" }],
    b:[{ th:["whl", "dod"], N:80, a:48, b:39, m:21, s1:"x", s2:"nand", w2:"n" }, { th:["oli", "pin"], N:60, a:23, b:38, m:14, s1:"nor", s2:"or", w2:"n" }, { th:["hat", "bal"], N:100, a:62, b:45, m:28, s1:"nand", s2:"x", w2:"n" }],
    c:[{ th:["whi", "ton"], N:100, pct:1, a:62, b:45, m:27, s1:"noor", s2:"nor", w2:"s" }, { th:["mor", "thu"], N:240, a:96, b:150, m:54, s1:"stay", s2:"nand", w2:"s" }, { th:["pop", "flo"], N:100, pct:1, a:35, b:58, m:17, s1:"noand", s2:"nand", w2:"n" }]
  };
  const L3 = {
    a:[{ k:"tk", n:20, A:"ev", B:"m5", C:"f15" }, { k:"tk", n:20, A:"g15", B:"m4", C:"l5" }, { k:"tk", n:20, A:"m3", B:"ev", C:"f20" }, { k:"tk", n:20, A:"od", B:"sq", C:"m4" }],
    b:[{ k:"tb", th:["hat"], M:[[18, 25, 9], [14, 31, 43]], ct:1, j:1, j2:0 }, { k:"tk", n:30, A:"m3", B:"m5", C:"f20" }, { k:"tb", th:["pop"], M:[[16, 22, 12], [24, 15, 31]], ct:0, j:2, j2:1 }, { k:"tk", n:30, A:"pr", B:"l12", C:"m4" }],
    c:[{ k:"pr", th:["hat", "bal"], pA:60, pB:50, pU:80, e:[30, 25, 55] }, { k:"tk", n:30, A:"m3", B:"f30", C:"f20" }, { k:"pr", th:["whi", "jug"], pA:70, pB:45, pU:85, e:[35, 40, 75] }, { k:"tb", pct:1, th:["pop"], M:[[14, 21, 8], [17, 9, 31]], ct:2, j:0, j2:2 }]
  };
  const L4 = {
    a:[{ n:20, g:"or", K:["ev", "g10", "pr", "m4", "f15"] }, { n:20, g:"or", K:["pr", "od", "f20", "l6", "m10"] }, { n:20, g:"or", K:["m3", "f15", "ev", "l6", "m4"] }],
    b:[{ n:24, g:"or", K:["od", "f24", "pr", "m6", "f15"] }, { n:30, g:"x", K:["m4", "l14", "od", "m3", "sq"] }, { n:30, g:"x", K:["pr", "g15", "f30", "l9", "f12"] }],
    c:[{ n:30, g:"and", K:["f12", "ev", "m5", "f30", "m4"] }, { n:30, g:"x", K:["l14", "pr", "f12", "m4", "f30"] }, { n:24, g:"and", K:["m4", "od", "f15", "pr", "m3"] }]
  };
  /* n: how many people have each set of things (1 a hat, 2 a balloon, 4 a scarf, added up) · w: what the announcer says, [word, number] */
  const L5 = {
    a:[{ n:[4, 5, 6, 3, 2, 4, 3, 3], w:[["most", 2], ["least", 2]] }, { n:[5, 3, 4, 2, 6, 3, 4, 2], w:[["most", 1], ["least", 1]] }, { n:[3, 4, 2, 5, 3, 2, 4, 5], w:[["least", 2], ["most", 2]] }],
    b:[{ n:[6, 5, 4, 3, 7, 2, 4, 5], w:[["most", 1], ["more", 1]] }, { n:[4, 6, 3, 5, 5, 4, 7, 2], w:[["fewer", 3], ["least", 2]] }, { n:[7, 4, 5, 6, 2, 3, 5, 4], w:[["least", 1], ["most", 1]] }],
    c:[{ pct:1, n:[12, 15, 11, 14, 9, 13, 18, 8], w:[["most", 1], ["most", 2]] }, { pct:1, n:[8, 21, 14, 10, 16, 12, 13, 6], w:[["fewer", 2], ["fewer", 3]] }, { pct:1, n:[16, 9, 13, 17, 12, 10, 8, 15], w:[["most", 1], ["most", 2]] }]
  };
  const CTS = [["Under 12", "12 to 17", "18 and over"], ["Walked", "By bus", "By car"], ["Morning", "Midday", "Afternoon"]], CTW = ["age", "how they came", "when they came"], CTV = [["are under 12", "are 12 to 17", "are 18 or over"], ["walked", "came by bus", "came by car"], ["came in the morning", "came at midday", "came in the afternoon"]], CTV1 = [["is under 12", "is 12 to 17", "is 18 or over"], CTV[1], CTV[2]];
  const mkM = (lo, hi) => { for(;;){ const M = [0, 1].map(() => [0, 1, 2].map(() => rnd(lo, hi))), L = M.flat().concat(M.map(r => r.reduce((a, b) => a + b, 0)), [0, 1, 2].map(j => M[0][j] + M[1][j])); if(new Set(L).size === L.length) return M; } };
  const mk100 = k => { for(;;){ const c = [...Array(k - 1).keys()].map(() => rnd(1, 99)).sort((a, b) => a - b), L = [0, ...c, 100].map((v, i, A) => i ? v - A[i - 1] : null).slice(1); if(L.every(v => v >= 5) && new Set(L).size === k) return L; } };
  /* two rules for the tickets: some tickets fit both, some fit only one, and some fit neither */
  const RPOOL = n => ["ev", "od", "sq", "pr", "m3", "m4", "m5", n >= 24 ? "m6" : "m10", n === 20 ? "f20" : n === 24 ? "f24" : "f30", "f15", "f12", `g${Math.round(n * .75)}`, `g${Math.round(n * .5)}`, `l${Math.round(n * .3)}`, `l${Math.round(n * .45)}`], cntR = (id, n) => fitsR(id, n).length, bothR = (a, b, n) => tix(n).filter(v => RL[a].t(v) && RL[b].t(v)), eithR = (a, b, n) => tix(n).filter(v => RL[a].t(v) || RL[b].t(v)), pairsOf = L => L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b])), alike = (a, b) => a === b || a[0] === b[0] && /[gl]/.test(a[0]);
  const MEx = n => pairsOf(RPOOL(n)).filter(([a, b]) => !alike(a, b) && !bothR(a, b, n).length), OVx = n => pairsOf(RPOOL(n)).filter(([a, b]) => { const m = bothR(a, b, n).length; return !alike(a, b) && m > 0 && m < cntR(a, n) && m < cntR(b, n) && eithR(a, b, n).length < n; });
  function mkTk(n, big){ for(;;){ let [A, B] = pick(OVx(n)); if(Math.random() < .5) [A, B] = [B, A]; const m = bothR(A, B, n).length; if(m > (big ? 4 : 3)) continue; const C = shuffle(MEx(n).filter(p => p.includes(A)).map(p => p[0] === A ? p[1] : p[0])).filter(c => cntR(c, n) >= 2 && cntR(A, n) + cntR(c, n) < n)[0]; if(C) return { k:"tk", n, A, B, C }; } }
  /* the pairs of rules, from the best to the worst */
  const winT = (g, a, b, n) => tix(n).filter(v => { const p = RL[a].t(v), q = RL[b].t(v); return g === "or" ? p || q : g === "x" ? p !== q : p && q; }), rankP = (g, K, n) => pairsOf(K).map(p => ({ p, w:winT(g, p[0], p[1], n).length })).sort((x, y) => g === "and" ? (x.w || 1e3) - (y.w || 1e3) : y.w - x.w);
  /* a set of rules is worth playing with if the best pair is not the obvious one, nobody else is as good, and the obvious one is clear: the third card is not as big as the second */
  function okK(g, K, n){ const Z = rankP(g, K, n), s = K.map(z => cntR(z, n)); if(Z[0].w === Z[1].w && (g !== "and" || Z[1].w)) return false; if(new Set(s).size < 4) return false; const S2 = s.slice().sort((x, y) => g === "and" ? x - y : y - x); if(S2[1] === S2[2]) return false; const o = obvK(g, K, n); return !sameP(o, Z[0].p) && winT(g, o[0], o[1], n).length !== Z[0].w && (g === "and" ? Z.some(z => !z.w) : true); }
  const sameP = (a, b) => a.includes(b[0]) && a.includes(b[1]);
  /* the obvious pair: the two that fit the most tickets, or for “both” the two that fit the fewest */
  const obvK = (g, K, n) => { const s = K.slice().sort((a, b) => (g === "and" ? 1 : -1) * (cntR(a, n) - cntR(b, n)) || K.indexOf(a) - K.indexOf(b)); return [s[0], s[1]]; };
  function mkK(g, n){ const P = RPOOL(n); for(let i = 0; i < 4000; i++){ const K = shuffle(P).slice(0, 5); if(K.some((a, x) => K.some((b, y) => x < y && alike(a, b)))) continue; if(okK(g, K, n)) return K; } return ["ev", "m4", "m3", "l6", "g10"]; }
  const GOALS = { a:["or"], b:["or", "x"], c:["and", "x", "or"] };
  /* a new question of each kind */
  function gen(t, l){
    const th = pick(PAIRS()), q = { tab:t, l, th };
    if(t === 1){ const o = shuffle([0, 1, 2, 3]), sg = [rnd(0, 2), ...shuffle([0, 1, 2, 3]).slice(0, 2)]; if(l === "a") return Object.assign(q, mkC(22, 30, 1), { o, p:["and", pick(["a", "b"]), "or", "x"], cs:pick(["or", "x"]), sg }); if(l === "b") return Object.assign(q, mkC(26, 36, 1), { o, p:[pick(["1", "2"]), pick(["nor", "nand"]), "or", "x"], cs:pick(["nand", "nor", "1", "2"]), sg }); return Object.assign(q, mkC(30, 40, 1), { o, p:["noor", "stay", "x"], cs:pick(["noor", "x"]) }); }
    if(t === 2){ const c = l === "a" ? mkC(22, 40, 1) : l === "b" ? mkC(50, 100, 1, { min:4 }) : Math.random() < .5 ? Object.assign({ pct:1 }, mkC(100, 100, 1, { min:4 })) : mkC(200, 400, 2, { min:6 }), s1 = pick({ a:["or", "x", "1", "2"], b:["x", "nor", "nand"], c:["noor", "stay", "noand"] }[l]), s2 = pick({ a:["or", "x", "nor", "1", "2"], b:["or", "x", "nand", "nor"], c:["or", "nor", "nand", "x"] }[l].filter(z => !sameG(sntG(z), sntG(s1)))); return Object.assign(q, c, { s1, s2 }, l === "a" ? {} : { w2:l === "b" ? "n" : pick(["n", "s"]) }); }
    if(t === 3){ const k = l === "a" ? "tk" : l === "b" ? pick(["tk", "tb"]) : pick(["pr", "pr", "tk", "tb"]); if(k === "tk") return Object.assign({ tab:t, l }, mkTk(l === "a" ? 20 : l === "b" ? pick([24, 30]) : 30, l !== "a")); if(k === "tb"){ const [j, j2] = shuffle([0, 1, 2]), P = l === "c"; let M; if(P){ const v = mk100(6); M = [v.slice(0, 3), v.slice(3)]; } else M = mkM(6, 45); return Object.assign({ tab:t, l, k, th:[pick(["hat", "pop"])], M, ct:rnd(0, 2), j, j2 }, P ? { pct:1 } : {}); }
      for(;;){ const pA = rnd(7, 15) * 5, pB = rnd(7, 15) * 5, lo = Math.max(pA, pB) + 5, hi = Math.min(95, pA + pB - 10); if(pA === pB || pA + pB <= 100 || lo > hi) continue; const pU = rnd(Math.ceil(lo / 5), Math.floor(hi / 5)) * 5, a = rnd(3, 10) * 5, b = rnd(3, 10) * 5; if(a === b || a + b > 90) continue; const m = pA + pB - pU, L = [m, pA - m, pB - m, 100 - pU, pA, pB, pU]; if(new Set(L).size < 7) continue; return Object.assign(q, { k, pA, pB, pU, e:[a, b, Math.random() < .5 ? a + b : a + b - 5] }); } }
    if(t === 4){ const g = pick(GOALS[l]), n = l === "a" ? 20 : pick([24, 30]); return { tab:t, l, n, g, K:mkK(g, n) }; }
    const w = l === "a" ? pick([[["most", 2], ["least", 2]], [["most", 1], ["least", 1]], [["most", 2], ["least", 1]]]) : l === "b" ? pick([[["most", 1], ["more", 1]], [["fewer", 3], ["least", 2]], [["fewer", 2], ["least", 2]], [["least", 1], ["most", 1]]]) : pick([[["most", 1], ["most", 2]], [["fewer", 2], ["fewer", 3]], [["fewer", 2], ["most", 2]]]);
    if(l === "c") return { tab:t, l, pct:1, n:mk100(8), w }; for(;;){ const n = [...Array(8).keys()].map(() => rnd(2, 7)), c = colN(n); if(new Set(c).size === 4 && (l === "a" ? n.reduce((a, b) => a + b, 0) <= 32 : true)) return { tab:t, l, n, w }; }
  }
  const thgs = c => (c & 1) + (c >> 1 & 1) + (c >> 2 & 1), colN = n => [0, 1, 2, 3].map(k => n.reduce((a, v, c) => a + (thgs(c) === k ? v : 0), 0));
  const LISTS = { 1:L1, 2:L2, 3:L3, 4:L4, 5:L5 };
  const listOf = (t, l) => { const L = LISTS[t][l], C = S.set.cr, ok = L.filter(w => C === "mix" || t > 3 || !w.th || (C === "fair") === isF(w.th)); return (ok.length ? ok : L).map(w => () => Object.assign({ tab:t, l }, w)); };

  /* ================= small things every tab uses ================= */
  const LV_ = l => S.q && S.q.l === l, sw = (L, id, d) => L.P[id] || (L.P[id] = Object.assign({ on:[], ok:0, msg:"", good:0, tries:0 }, d || {}));
  /* choose, check, or be shown: the card beside a picture that is pressed */
  const chkB = (P, o) => `<div class="ovBtns">${chip("ck", 1, o && o.ck || "Check", " go", !P.on.length && !(o && o.none))}${chip("shw", 1, "Show me")}</div>`;
  const capV = b => b.h > b.w * 1.08 ? Object.assign({}, b, { h:b.w * 1.08 }) : b;   /* a Venn on a tall, narrow board: no taller than it needs to be */
  const Rt = t => `That’s right: ${t}`;   /* for an answer that is a yes or a no itself */
  const idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k);   /* behind the question card we see the first step */
  const setLine = id => S.set.cmp && SETN[id] ? LINE(setH(SETN[id])) : null;

  /* ================= tab 1: come on up ================= */
  /* four people, one from each group. Later each of them brings everybody who is like them */
  const NM = ["Ash", "Bo", "Cam", "Dee"];
  function derive1(q){ const R = crowdR(q); return Object.assign(R, { q, o:q.o, nm:c => NM[q.o.indexOf(c)], tag:c => c === 3 ? "both" : c === 0 ? "neither" : lcF(c === 1 ? R.labs.a : R.labs.b) }); }
  const pTxt = { and:["And", "The announcer calls people up on stage."], a:["Not", "One question only, turned round."], b:["Not", "One question only, turned round."], or:["Or, in maths", ""], x:["But not both", "To leave out the people with both, we have to say so."], 1:["But not", "Two parts. Both have to be true."], 2:["But not", "Two parts. Both have to be true."], nor:["Neither, nor", "Two noes."], nand:["Not both", "This one is only about the people with both."], noor:["One no is enough", "Read it slowly. It isn’t the same as ‘neither’."], stay:["Stay down", "This time the words say who stays."] };
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, s = R.say, s1 = R.say1, c0 = q.l === "c" ? 1 : 3, id0 = q.l === "c" ? "noor" : "or", who = R.nm(c0), W = { a:`${who} goes up`, b:`${who} stays down`, c:"the words don’t say" };
    add("call", "Does this one go up?", "Everyone is waiting for the announcer.", { dur:900, ask:{ q:`${who} ${s1[c0]}. Does ${who} go up?`, opts:[["a", "Yes"], ["b", "No"], ["c", "The words don’t say"]], ok:"a", hold:true, keep:true, words:W } });
    const press = (id, i) => add("p" + i, pTxt[id][0], pTxt[id][1], { dur:900, side:press1Card, sideKey:"p" + i, hands:true, tipNow:id === id0 ? () => `${id === "or" ? "In maths, ‘or’ always means one, the other, or both." : pTxt[id][1]}${needLive().P["p" + i] && needLive().P["p" + i].ok ? verdict("call", W, "a") : ""}` : null, back:id === id0 ? calledBack("call", W, "a") : null, tip:id === "or" ? "In maths, ‘or’ always means one, the other, or both. You said the words don’t say. Look again." : pTxt[id][1], w:[SENT(() => { const P = needLive().P["p" + i]; return P && P.ok ? RULE[id] : ""; }, { live:true }), setLine(id)].filter(Boolean) });
    const L = q.p; if(q.l === "c"){ press(L[0], 1); press(L[1], 2);
      add("same", "Say it another way", "Stay down turns the whole sentence round.", { dur:900, ask:askD(`‘${callT(R, "stay")}’ Which says the same?`, [[yourT(`Come up if you ${sayB(R.A, R.B, SNT.noand)}.`), Yes("to get past an ‘or’, it takes two noes.")], [yourT(`Come up if you ${sayB(R.A, R.B, SNT.noor)}.`), `That calls up ${R.nm(1)}, who ${s1[1]}.`], [yourT(`Come up if you ${sayB(R.A, R.B, SNT.x)}.`), `That calls up ${R.nm(2)}, who ${s1[2]}.`]]), w:[SENT("Not (this or that) = not this, and not that.", { gate:"same" }), S.set.cmp ? LINE(`${setH("~(AuB)")} = ${setH("~An~B")}`, { gate:"same" }) : null].filter(Boolean) }); press(L[2], 3); }
    else { press(L[0], 1); press(L[1], 2); const E = SIGN.e[q.sg[0]], I = [SIGN.i[q.sg[1]], SIGN.i[q.sg[2]]];
      add("sign", "Signs at the fair", "Out in the world, ‘or’ has two meanings.", { dur:900, ask:askD("Which sign means one or the other, but not both?", [[E[0], Yes(E[1])], [I[0][0], I[0][1]], [I[1][0], I[1][1]]]), w:[SENT("‘Or’ can mean one of them only, or one, the other, or both.", { gate:"sign" })] }); press("or", 3); press("x", 4); }
    const T = sntG(q.cs), t = cntG(R, T), pl = `${R.hm} go up?`;
    const wr = wrongG(R, T, { or:[[1, 2], [3]], x:[[1, 2, 3], [3], [1]], nand:[[0], [1, 2], [3]], nor:[[0, 1, 2], [0, 2], [0, 1]], noor:[[0], [1, 2], [0, 1]], 1:[[1, 3], [0, 1], [2]], 2:[[2, 3], [0, 2], [1]] }[q.cs]); if(q.cs === "or") wr.unshift([R.a + R.b, `That counts the ${f(R.m)} with both twice.`]);
    add("crowd", "Bring your friends", `Now each of them brings everyone who is like them: ${kn(R.N)} ${R.ppl} in all.`, { dur:1500, ask:askZ(pl, [[t, Yes(T.length === 3 ? `everyone but the ${f(R.N - t)} like ${R.nm([0, 1, 2, 3].find(c => !T.includes(c)))}: ${f(R.N)} − ${f(R.N - t)}.` : T.length === 1 ? `only the ${f(t)} like ${R.nm(T[0])}.` : `${T.map(c => f(R.n[c])).join(" + ")} = ${f(t)}.`)], ...wr, [R.N, "That is everyone."]], f, { ms:2300 }), w:[SENT(`${R.hm} go up?`, { gate:"crowd" }), LINE(T.length > 1 ? `${T.map(c => f(R.n[c])).join(" + ")} = ${f(t)}` : f(t), { gate:"crowd", ans:true })] });
    add("live", "Explore", "You have the microphone. Build a sentence, then say it.", liveD());
  }
  const pId = id => /^p\d$/.test(id) ? S.q.p[+id[1] - 1] : null;   /* the sentence on a step where people are pressed */
  const live1 = () => ({ P:{}, B:{ na:0, op:"or", nb:0, not:0 }, up:null, said:null, was:[], ch:null });
  /* why a person should or shouldn’t have been chosen */
  function why1(R, id, on, nm, tail){ const T = sntG(id), c = ORDG.find(z => T.includes(z) !== on.includes(z)); return c == null ? "" : `${nm(c)} ${R.say1[c]}. ${RULE[id]}${tail ? "" : ""}`; }
  function press1Card(){
    const L = needLive(), R = S.R, sid = curId(), id = pId(sid), P = sw(L, sid), T = sntG(id); if(P.ok) return `<div class="vHead">Up they go</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re1", 1, "Try it again")}</div>`;
    return `<div class="vHead">Who goes up?</div>${P.msg ? vsay(P.msg, "bad") : vsay("Press everyone who fits. Then check.")}${chkB(P)}`;
  }
  const goUp = (L, from, to) => { L.was = from; goRun("up", 0, 1, { one:1500 }); };
  /* the parts of a sentence, to choose from */
  const cwB = (p, no) => p.x ? no ? p.x : p.o : clA(p, no);
  function bldH(B, R, o){ const sg = (act, L, cur, cls) => `<div class="seg2 ${cls}">${L.map(([v, t]) => `<button type="button" class="ovChip${String(cur) === String(v) ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${String(cur) === String(v)}"${/[a-z]{12,}/.test(t) ? ` style="font-size:.74em"` : ""}>${t}</button>`).join("")}</div>`; return `<div class="bld">${o && o.not ? sg("bn", [[0, "Come up"], [1, "Stay down"]], B.not, "tw") : ""}${sg("ba", [[0, cwB(R.A, 0)], [1, cwB(R.A, 1)]], B.na, "tw")}${sg("bo", [["and", "and"], ["or", "or"], ["x", "or, but not both"]], B.op, "")}${sg("bb", [[0, cwB(R.B, 0)], [1, cwB(R.B, 1)]], B.nb, "tw")}</div>`; }
  const ALLB = l => [0, 1].flatMap(na => ["and", "or", "x"].flatMap(op => [0, 1].flatMap(nb => (l === "a" ? [0] : [0, 1]).map(not => ({ na, op, nb, not })))));
  function CH1(){ const R = S.R, l = S.set.lvl, M = ALLB(l).map(grB), cn = [...new Set(M.map(g => cntG(R, g)))].sort((a, b) => a - b), up = L => L.up ? cntG(R, L.up) : -1, lone = [0, 1, 2, 3].map(c => ({ h:`Leave only the people like ${R.nm(c)} on the ground.`, ok:L => L.up && sameG(L.up, [0, 1, 2, 3].filter(z => z !== c)) })), solo = [1, 2, 3, 0].map(c => ({ h:`Call up only the people like ${R.nm(c)}.`, ok:L => L.up && sameG(L.up, [c]) })), num = cn.slice(1, -1).map(v => ({ h:`Get exactly ${v} people on the stage.`, ok:L => up(L) === v }));
    const two = [["or", SNT.or, "or"], ["noor", SNT.noor, "or"], ["noand", SNT.noand, "and"]].map(([id, b, w]) => ({ h:`Call up the same people as ‘${callB(R, b)}’ without using ‘${w}’.`, ok:L => L.up && sameG(L.up, grB(b)) && !new RegExp(`\\b${w}\\b`).test(L.said || ""), lvl:["b", "c"] })); return [...lone, ...solo, ...num, { h:"Call up as many people as you can.", ok:L => up(L) === cn[cn.length - 1] }, { h:"Call up as few people as you can, but not nobody.", ok:L => up(L) === cn.find(v => v > 0) }, ...two]; }
  function live1Card(){ const L = needLive(), R = S.R, d = L.ch && L.ch.ok(L), t = L.up ? cntG(R, L.up) : 0, c = rat(t, R.N); return `${bldH(L.B, R, { not:S.set.lvl !== "a" })}<div class="ovBtns">${chip("say", 1, "Say it", " go")}</div>${L.up ? vsay(`<b>${kn(t)}</b> of the ${kn(R.N)} go up. The chance that one person picked at random goes up is ${t ? cU(t, R.N) : "0"}${t && S.set.form === "f" && c.d < R.N ? ` = ${cH(c)}` : ""}.`) : ""}${chalB(L, L.ch && L.ch.h, d)}`; }
  const ACT1 = {
    ck:L => { const R = S.R, sid = curId(), id = pId(sid); if(!id) return; const P = sw(L, sid), T = sntG(id); P.tries++; if(sameG(P.on, T)){ P.ok = 1; P.msg = `${RULE[id]} ${listAnd(NM.filter((n, i) => T.includes(R.o[i])))} ${T.length === 1 ? "goes" : "go"} up.`; goUp(L, [], T); } else P.msg = why1(R, id, P.on, R.nm); },
    shw:L => { const sid = curId(), id = pId(sid); if(!id) return; const P = sw(L, sid); P.on = sntG(id).slice(); ACT1.ck(L); }, re1:L => { const P = L.P[curId()]; if(P){ const T = P.on; P.ok = 0; P.on = []; P.msg = ""; goUp(L, T, []); } },
    ba:(L, v) => { L.B.na = +v; }, bb:(L, v) => { L.B.nb = +v; }, bo:(L, v) => { L.B.op = v; }, bn:(L, v) => { L.B.not = +v; }, say:L => { const a = L.up || []; L.up = grB(L.B); L.said = callB(S.R, L.B); goUp(L, a, L.up); }, chal:L => nextCh(L, CH1())
  };
  const HAND1 = { at:p => { const V = G.vw; if(!V || !V.F || !pId(curId())) return null; const P = needLive().P[curId()]; if(P && P.ok) return null; const i = V.F.hit(p); return i == null ? null : { k:"p", i }; }, down:(z, L) => { const P = sw(L, curId()), c = S.R.o[z.i]; P.on = P.on.includes(c) ? P.on.filter(x => x !== c) : P.on.concat(c); P.msg = ""; return false; }, move:() => {}, up:() => {} };
  /* who is on the stage when step k is over */
  const upAt1 = k => { const id = idC(k), L = needLive(), q = S.q, p = pId(id); return p ? L.P[id] && L.P[id].ok ? sntG(p) : [] : id === "crowd" ? sntG(q.cs) : id === "live" ? L.up || [] : []; };
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R, four = q.o.map(c => ({ n:1, c })), many = q.o.map(c => ({ n:R.n[c], c })), lab = C => C.map((z, i) => [z.n > 1 || C === many ? `${kn(R.n[z.c])} like ${NM[i]}` : NM[i], uw(R.tag(z.c))]);
    if(G.card){ const b = { x:u * .4, y:2, w:G.W - u * .8, h:G.H - 4 }, F = stF(b, four, { max:u * 5 }); stageS(sp, "s", F, { sign:"Who goes up?" }); stPplS(sp, "p", F, four.map(z => [z.c]), [0, 0, 0, 0]); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), big = id === "crowd" || id === "live", C = big ? many : four, H = bubH(b), F = stF(b, C, { top:H + u * .3, tags:true }), p = pId(id), e = G.e; if(live) G.vw = { F };
    const say = id === "call" ? callT(R, q.l === "c" ? "noor" : "or") : p ? callT(R, p) : id === "sign" ? "What does ‘or’ mean?" : id === "same" ? callT(R, "stay") : id === "crowd" ? callT(R, q.cs) : L.said || "Say something! They’re listening."; bubS(sp, "b", b, hiS(say));
    const a = upAt1(k - 1), z = upAt1(k), run = k === S.step ? runOf("up") : null, got1 = id === "crowd" ? got(k, "crowd") : 1; const T = q.o.map(c => { const to = z.includes(c) ? got1 : 0; if(run && (p || id === "live")) return lerp(L.was.includes(c) ? 1 : 0, to, clamp(run.t / run.len, 0, 1)); return e < 1 ? lerp(a.includes(c) ? 1 : 0, to, ease(seg(e, 0, .8))) : to; });
    const P = L.P[id], on = p && P && !P.ok ? P.on.map(c => q.o.indexOf(c)) : [], t = q.o.reduce((s, c, i) => s + upN(T[i], C[i].n), 0), done = T.some(v => v > 0) && !(id === "crowd" && !got1);
    stageS(sp, "s", F, { sign:big ? done ? `${kn(t)} of ${kn(R.N)} on stage` : `${kn(R.N)} ${R.ppl}` : "Who goes up?", on, T, lit:Math.max(...T), lab:lab(C) });
    stPplS(sp, "p", F, C.map(z => Array(z.n).fill(z.c)), T, { from:id === "crowd" && e < 1 ? (i, j) => Object.assign(stF(b, four, { top:H + u * .3, tags:true }).seat(i, 0, a.includes(q.o[i])), { t:late(e, j, C[i].n, .4) }) : null }); return sp;
  }

  /* ================= tab 2: paint it ================= */
  const nG = L => `${wN(L.length)} of the four`, everyT = (R, id) => id === "stay" ? `Everyone but the ${R.ppl.replace(/^(of )?the /, "")} who ${sayB(R.A, R.B, SNT.or)}` : `Everyone who ${sayN(R, id, 1)}`;
  /* other ways to say the same region */
  const YES_ = { or:"said yes to at least one of the questions", x:"said yes to exactly one of the questions", nand:"said yes to at most one of the questions", nor:"said no to both questions" };
  const phr = (R, id, w) => w === "n" && YES_[id] ? YES_[id] : sayN(R, id, 1);
  function derive2(q){ return Object.assign(crowdR(q), { q, T1:sntG(q.s1), T2:sntG(q.s2) }); }
  /* why some words don’t fit a painting: somebody who is painted and shouldn’t be, or the other way round */
  function whyW(R, T, C){ const mis = ORDG.find(c => T.includes(c) && !C.includes(c)), ex = ORDG.find(c => C.includes(c) && !T.includes(c)); return mis != null ? `Someone who ${R.say1[mis]} is painted, but those words leave them out.` : `Someone who ${R.say1[ex]} would fit those words, but isn’t painted.`; }
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, T = R.T1, n = T.length, t = cntG(R, T), W = { a:"1", b:"2", c:"3" }, ok = "abc"[n - 1], sl = setLine(q.s1);
    add("call", "Call it", "Two teams, the same words. Team Venn paints the circles. Team Table paints the boxes.", { dur:900, ask:{ q:"There are four groups of people. How many of them will be painted?", opts:[["a", "1"], ["b", "2"], ["c", "3"]], ok, hold:true, keep:true, words:W } });
    add("paint", "Paint it", "Press the parts that belong. Press again to clean one.", { dur:900, side:paint2Card, sideKey:"paint", hands:true, w:[SENT(() => { const P = needLive().P.paint; return P && P.ok ? `${everyT(R, q.s1)}: ${nG(T)} groups.` : ""; }, { live:true }), sl].filter(Boolean) });
    const all = [[3], [1], [2], [0], [1, 2], [1, 2, 3], [0, 1, 2], [1, 3], [2, 3], [0, 1], [0, 2]], near = all.filter(C => !sameG(C, T)).sort((a, b) => dG(a, T) - dG(b, T)), wr = wrongG(R, T, near); if(sameG(T, [1, 2, 3])) wr.unshift([R.a + R.b, `That counts the ${f(R.m)} in the middle twice.`]);
    add("count", "Count it", "The numbers go in. They are the same in both pictures.", { dur:1100, back:calledBack("call", W, ok), tipNow:() => `The numbers go in. They are the same in both pictures.${verdict("call", W, ok).replace(" You said", " You called")}`, tip:"The numbers go in. They are the same in both pictures. You called 3. Look again.", ask:askZ(R.P ? "What percentage of the people is that?" : "How many people is that?", [[t, Yes(n === 3 ? `${f(R.N)} − ${f(R.N - t)} is the quick way.` : n === 1 ? "just the one group." : `${[1, 3, 2, 0].filter(c => T.includes(c)).map(c => f(R.n[c])).join(" + ")} = ${f(t)}.`)], ...wr, [R.N, "That is everyone."]], f), w:[LINE(n > 1 ? `${[1, 3, 2, 0].filter(c => T.includes(c)).map(c => f(R.n[c])).join(" + ")} = ${f(t)}` : f(t), { gate:"count" })] });
    const c = rat(t, R.N), oth = cntG(R, [0, 1, 2, 3].filter(z => !T.includes(z))), ins = cntG(R, [1, 2, 3]), cir = [[R.a, "That is only the blue circle."], [R.b, "That is only the orange circle."]].filter(z => z[0] !== t);
    add("chance", "Pick one person", `One ${R.one} is picked at random from ${R.P ? "the whole crowd" : `all ${kn(R.N)}`}.`, { dur:700, ask:R.P ? askD("What is the chance that they are in the paint?", [[f(t), Yes(`${f(t)} of the crowd is a chance of ${f(t)}.`)], ...wr.concat(cir).filter((z, i, L) => z[0] !== t && z[0] <= 100 && z[0] > 0 && L.findIndex(y => y[0] === z[0]) === i).slice(0, 2).map(z => [f(z[0]), z[1]])]) : askD("What is the chance that they are in the paint?", [[cU(t, R.N), Yes(`${f(t)} out of ${f(R.N)}${eqv4(c, R) && S.set.form === "f" ? `, which is ${eqv4(c, R)}` : ""}.`)], t < oth ? [cU(t, oth), "That compares them with everyone else. A chance compares them with the whole crowd."] : [cU(oth, R.N), "That is the chance of not being in the paint."], T.includes(0) || ins === t ? null : [cU(t, ins), "That leaves out the people outside both circles. They could be picked too."], n * R.N === 4 * t ? null : [FR(n, 4), "There are four groups, but they aren’t the same size."], 2 * t !== R.N && 4 * t !== n * R.N ? null : T.length === 1 && T[0] === 3 ? [cU(R.n[0], R.N), "That is the chance of neither."] : [cU(R.n[3], R.N), "That is the chance of both."], ...cir.map(z => [cU(z[0], R.N), z[1]])]), w:[SENT(`The chance that a ${R.one} ${sayN(R, q.s1 === "stay" ? "nor" : q.s1, 1)}?`, { gate:"chance" }), LINE(R.P ? f(t) : `${FR(kn(t), kn(R.N))}${eqv4(c, R) ? ` = ${eqv4(c, R)}` : ""}`, { gate:"chance", ans:true })] });
    const T2 = R.T2, w = q.w2, ids = ["or", "x", "nand", "nor", "and", "1", "2", "noor", "a", "b", "A", "B"].filter(z => !sameG(sntG(z), T2)).sort((a, b) => dG(sntG(a), T2) - dG(sntG(b), T2)), used = [], bad = []; ids.forEach(z => { const g = sntG(z), key = g.slice().sort().join(); if(bad.length < 2 && !used.includes(key) && (w !== "n" || YES_[z]) && (w !== "s" || SETN[z] && z !== "x")){ used.push(key); bad.push(z); } });
    const say2 = z => w === "s" ? setH(SETN[z]) : phr(R, z, w);
    add("name", "What are the words?", w === "s" ? `A is the people who ${R.say.A}. B is the people who ${R.say.B}.` : "Now the other way round: a painting that needs its words.", { dur:900, ask:askD(w === "s" ? "Which set is painted?" : "Who is painted? Everyone who…", [[say2(q.s2), Yes(`that is ${T2.length === 1 ? "one group" : `${wN(T2.length)} groups`}: ${listAnd(ORDG.filter(c => T2.includes(c)).map(c => grpW(R, c)))}.`)], ...bad.map(z => [say2(z), whyW(R, T2, sntG(z))])]), w:[SENT(w === "s" ? `${say2(q.s2)}: everyone who ${sayN(R, q.s2, 1)}.` : `Everyone who ${say2(q.s2)}.`, { gate:"name", ans:true }), w === "s" ? null : setLine(q.s2) && Object.assign(setLine(q.s2), { gate:"name" })].filter(Boolean) });
    add("live", "Explore", "Paint the words, or find words for the paint.", liveD());
  }
  const dG = (a, b) => [0, 1, 2, 3].filter(c => a.includes(c) !== b.includes(c)).length, grpW = (R, c) => c === 3 ? "both" : c === 0 ? "neither" : `${lcF(c === 1 ? R.labs.a : R.labs.b)} only`;
  const newP2 = () => ({ v:[], t:[], on:[1], ok:0, okv:0, okt:0, msg:"", good:0, tries:0 });
  const WORDS2 = l => ({ a:["and", "or", "x", "1", "2", "nor", "a", "b"], b:["or", "x", "nor", "nand", "1", "2", "noor", "a", "b"], c:["x", "nor", "nand", "noor", "noand", "stay", "1", "2"] })[l] || ["or", "x", "nor", "1"];
  const ROUNDS = 5, live2 = () => ({ P:{ paint:newP2() }, md:"p", g:null, w:null });
  const newG2 = () => { const L = shuffle(WORDS2(S.set.lvl)).slice(0, ROUNDS); return { ids:L, i:0, P:newP2(), pts:{ v:0, t:0 }, one:{ v:0, t:0 } }; }, newW2 = L => { const M = [...new Set(ALLB(S.set.lvl === "a" ? "a" : "b").map(b => grB(b).join()))].filter(z => !L || z !== L.g.join()), g = pick(M).split(",").map(Number); return { g, B:{ na:0, op:"and", nb:0, not:0 }, F:[], msg:"", good:0 }; };
  const cur2 = L => curId() === "live" ? L.md === "p" ? (L.g || (L.g = newG2())).P : null : L.P.paint, id2 = L => curId() === "live" ? L.g.ids[Math.min(L.g.i, ROUNDS - 1)] : S.q.s1, over2 = L => curId() === "live" && L.md === "p" && L.g && L.g.i >= ROUNDS;
  /* one team’s painting, checked: a person who is missing, or who shouldn’t be there */
  const paintW = (R, id, on) => { const T = sntG(id), c = ORDG.find(z => T.includes(z) !== on.includes(z)); return c == null ? "" : `Someone who ${R.say1[c]}: ${T.includes(c) ? "do they fit the words?" : "should they be painted?"}`; };
  function check2(L){
    const R = S.R, P = cur2(L), id = id2(L), T = sntG(id); P.tries++; const v = sameG(P.v, T), t = sameG(P.t, T), G2 = curId() === "live" ? L.g : null; if(G2){ if(v && !P.okv && !P.missv){ G2.pts.v++; P.firv = 1; } if(t && !P.okt && !P.misst){ G2.pts.t++; P.firt = 1; } if(!v) P.missv = 1; if(!t) P.misst = 1; } P.okv = v; P.okt = t;
    if(v && t){ P.ok = 1; P.good = 1; P.msg = `Both right. ${RULE[id]}`; return; } P.good = 0;
    P.msg = v !== t ? `${v ? "Team Table" : "Team Venn"}, look again. ${paintW(R, id, v ? P.t : P.v)}` : sameG(P.v, P.t) ? `The two paintings match, but look again. ${paintW(R, id, P.v)}` : `The two paintings show different people. ${paintW(R, id, P.v)}`;
  }
  const pBtn = P => `<div class="ovBtns">${chip("ck2", 1, "Check both", " go", !P.v.length || !P.t.length)}${chip("shw2", 1, "Show me")}</div>`;
  function paint2Card(){ const L = needLive(), P = L.P.paint; return `<div class="vHead">${P.ok ? "The same people, twice" : "Both teams paint"}</div>${P.msg ? vsay(P.msg, P.ok ? "good" : "bad") : vsay("Team Venn: press the circles. Team Table: press the boxes.")}${P.ok ? `<div class="ovBtns">${chip("re2", 1, "Paint it again")}</div>` : pBtn(P)}`; }
  function live2Card(){
    const L = needLive(), R = S.R, md = `<div class="seg2 tw" style="margin:0 0 .5em">${[["p", "Paint the words"], ["w", "Say the picture"]].map(([v, t]) => `<button type="button" class="ovChip${L.md === v ? " on" : ""}" data-act="md2" data-v="${v}" aria-pressed="${L.md === v}">${t}</button>`).join("")}</div>`;
    if(L.md === "w"){ const w = L.w || (L.w = newW2()), n = w.F.length; return `${md}<div class="said">Everyone who ${hiH(callW(R, w.B, 1))}</div>${bldH(w.B, R, { not:S.set.lvl !== "a" }).replace(">Come up<", ">who…<").replace(">Stay down<", ">who doesn’t…<")}${w.msg ? vsay(w.msg, w.good ? "good" : "bad") : ""}<div class="ovBtns">${chip("ck3", 1, "Does it fit?", " go")}${chip("nw2", 1, "New painting", n ? " go" : "")}</div>${n ? `<div class="vRow"><span>Ways found</span><span>${n}</span></div>` : ""}`; }
    const g = L.g || (L.g = newG2()), P = g.P, sc = `<div class="tiles">${tile("Team Venn", g.pts.v)}${tile("Team Table", g.pts.t)}</div>`;
    if(g.i >= ROUNDS){ const d = g.pts.v - g.pts.t; return `${md}${sc}${vsay(d === 0 ? g.pts.v === ROUNDS ? "Full marks to both teams." : "A draw. Which words caught both teams?" : `Team ${d > 0 ? "Venn" : "Table"} wins. Which words made the difference?`, "good")}<div class="ovBtns">${chip("ng2", 1, "Play again", " go")}</div>`; }
    return `${md}${sc}<div class="vHead">Round ${g.i + 1} of ${ROUNDS}</div>${P.msg ? vsay(P.msg, P.ok ? "good" : "bad") : vsay("Right first time scores a point.")}${P.ok ? `<div class="ovBtns">${chip("nr2", 1, g.i + 1 < ROUNDS ? "Next words" : "Who won?", " go")}</div>` : pBtn(P)}`;
  }
  const callW = (R, b, one) => b.not ? `doesn’t fit ‘${sayB(R.A, R.B, Object.assign({}, b, { not:0 }), one)}’` : sayB(R.A, R.B, b, one);
  const ACT2 = {
    ck2:L => check2(L), shw2:L => { const P = cur2(L), T = sntG(id2(L)); if(!P) return; P.v = T.slice(); P.t = T.slice(); P.missv = P.misst = 1; check2(L); }, re2:L => { L.P.paint = newP2(); }, md2:(L, v) => { L.md = v; }, nr2:L => { L.g.i++; L.g.P = newP2(); }, ng2:L => { L.g = newG2(); }, nw2:L => { L.w = newW2(L.w); },
    ba:(L, v) => { L.w.B.na = +v; L.w.msg = ""; }, bb:(L, v) => { L.w.B.nb = +v; L.w.msg = ""; }, bo:(L, v) => { L.w.B.op = v; L.w.msg = ""; }, bn:(L, v) => { L.w.B.not = +v; L.w.msg = ""; },
    ck3:L => { const w = L.w, R = S.R, g = grB(w.B), t = callW(R, w.B, 1); if(sameG(g, w.g)){ const old = w.F.includes(t); if(!old) w.F.push(t); w.good = 1; w.msg = old ? "That one again. Can you say it another way?" : `Yes. ${w.F.length === 1 ? "Can you say it another way?" : "The same people, in different words."}`; } else { w.good = 0; w.msg = whyW(R, w.g, g); } }
  };
  const HAND2 = { at:p => { const V = G.vw; if(!V || !V.F) return null; const L = needLive(), P = cur2(L); if(!P || P.ok || over2(L)) return null; const z = hitTab(V.T, p); if(z) return z[0] < 2 && z[1] < 2 ? { k:"t", c:codeC(...z) } : null; const c = codeP(V.F, 0, p); return c == null ? null : { k:"v", c }; }, down:(z, L) => { const P = cur2(L); P[z.k] = P[z.k].includes(z.c) ? P[z.k].filter(c => c !== z.c) : P[z.k].concat(z.c); P.msg = ""; return false; }, move:() => {}, up:() => {} };
  /* both pictures, with the words over them */
  const shW = p => p.lab.length > 12 ? p.sh : p.lab, noW = p => p.no.length > 16 ? `No ${lcF(p.sh)}` : p.no, two2 = (R, o) => twoO(R, null, Object.assign({ A:shW(R.A), nA:noW(R.A), B:shW(R.B), nB:noW(R.B) }, o));   /* short names, so that the table can be read from the back of the room */
  function pics2(sp, b, R, v, t, o){
    o = o || {}; const u = G.u, H = bubH(b); bubS(sp, "b", b, hiS(o.say)); const [x, y] = halves({ x:b.x, y:b.y + H + u * .2, w:b.w, h:b.h - H - u * .2 }), O = two2(R, { noT:true }), F = twoP(under(x), O), T = tabP(under(y), { R:[O.B, O.nB], C:[O.A, O.nA], noTot:true, big:8.4 }); tit2(sp, F, T, "Team Venn", "Team Table"); const num = o.num ? numsOf(R, ["0", "1", "2", "3"]) : {};
    twoS(sp, "v", F, 0, { num }); litS(sp, "lt" + (o.k || ""), F, 0, v, { f:"#fde047", o:1.8 }); tabS(sp, "t", T, { tint:true, val:(i, j) => { const c = codeC(i, j); return { h:o.num ? R.f(R.n[c]) : "", f:t.includes(c) ? "#fde047" : null }; } }); return { F, T };
  }
  function scene2(k){
    const sp = [], R = S.R, q = S.q; if(G.card){ const u = G.u, [x, y] = halves({ x:u, y:0, w:G.W - 2 * u, h:G.H }, .5), O = two2(R); twoS(sp, "v", twoP(x, O), 0, {}); tabS(sp, "t", tabP({ x:y.x, y:y.y + 4, w:y.w, h:y.h - 8 }, { R:[O.B, O.nB], C:[O.A, O.nA], noTot:true }), { tint:true, val:() => ({ h:"?", c:COL.soft }) }); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), w1 = everyT(R, q.s1); let V;
    if(id === "call") V = pics2(sp, b, R, [], [], { say:w1 });
    else if(id === "paint"){ const P = L.P.paint; V = pics2(sp, b, R, P.v, P.t, { say:w1 }); }
    else if(id === "count" || id === "chance") V = pics2(sp, b, R, R.T1, R.T1, { say:w1, num:1 });
    else if(id === "name")V = pics2(sp, b, R, R.T2, R.T2, { k:"n", say:told("name") ? `Everyone who ${sayN(R, q.s2, 1)}` : "Everyone who … ?" });
    else if(L.md === "w"){ const w = L.w || (L.w = newW2()); V = pics2(sp, b, R, w.g, w.g, { say:w.good ? `Everyone who ${callW(R, w.B, 1)}` : "Everyone who … ?" }); }
    else { const g = L.g || (L.g = newG2()), P = g.P, end = g.i >= ROUNDS; V = pics2(sp, b, R, end ? [] : P.v, end ? [] : P.t, { say:end ? "That’s five rounds." : everyT(R, g.ids[g.i]) }); }
    if(live) G.vw = V; return sp;
  }

  /* ================= tab 3: just add? ================= */
  const rlN = (id, n) => n === 1 ? RL[id].s : RL[id].pl, EX3 = "Mutually exclusive: they can’t both happen.";
  const tN = n => `${n} ticket${n === 1 ? "" : "s"}`, F3 = v => S.set.form === "p" ? `${vs(v)}%` : vs(v / 100), lsT = L => L.length > 4 ? `${L.slice(0, 3).join(", ")} and more` : listAnd(L);
  function derive3(q){
    if(q.k === "tk"){ const n = q.n, A = fitsR(q.A, n), B = fitsR(q.B, n), C = fitsR(q.C, n), D = bothR(q.A, q.B, n), a = A.length, b = B.length, c = C.length, m = D.length; return { q, k:"tk", n, A, B, C, D, a, b, c, m, u:a + b - m, RA:RL[q.A], RB:RL[q.B], RC:RL[q.C], PP:pairs3(q) }; }
    if(q.k === "tb"){ const M = q.M, P = !!q.pct, H = PR[q.th[0]], r = M.map(z => z.reduce((x, y) => x + y, 0)), co = [0, 1, 2].map(j => M[0][j] + M[1][j]), N = r[0] + r[1], f = v => P ? `${vs(v)}%` : kn(v); return { q, k:"tb", M, P, f, H, r, co, N, a:r[0], b:co[q.j], c:co[q.j2], m:M[0][q.j], u:r[0] + co[q.j] - M[0][q.j], Rw:[H.lab, H.no], Cw:CTS[q.ct], V:CTV[q.ct], V1:CTV1[q.ct], ppl:P ? "of the people" : "people" }; }
    const R = crowdR({ th:q.th, N:100, a:q.pA, b:q.pB, m:q.pA + q.pB - q.pU, pct:1 }); return Object.assign(R, { q, k:"pr", u:q.pU, live:{ n:20, A:"ev", B:"m5" } });
  }
  /* three pairs of rules, one of them mutually exclusive, chosen the same way each time for one question */
  function pairs3(q){ const n = q.n, r = sRng(hashS(qSig(q) + "p")), ok = mixR(r, MEx(n)).find(p => !sameP(p, [q.A, q.C]) && !(p.includes("ev") && p.includes("od")) && cntR(p[0], n) > 1 && cntR(p[1], n) > 1), no = [], O = mixR(r, OVx(n)); for(const p of O){ if(no.length >= 2) break; if(bothR(p[0], p[1], n).length > 3 || p.includes(q.A) && p.includes(q.B) || no.some(z => z[0] === p[0] && z[1] === p[1])) continue; no.push(p); } return { ok:ok || ["ev", "od"], no, me2:mixR(r, MEx(n)).find(p => eithR(p[0], p[1], n).length < n - 2 && !(ok && sameP(ok, p))) || ["ev", "f15"], cp:Math.round(n * (.3 + r() * .4)) }; }
  const pW = p => `${RL[p[0]].w}, and ${RL[p[1]].w}`;
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), W = { a:"yes", b:"no, it’s fewer", c:"no, it’s more" };
    if(R.k === "pr") return steps3p(add, q, R); const tk = R.k === "tk", f = tk ? kn : R.f, a = R.a, b = R.b, m = R.m, c = R.c, u = R.u, N = tk ? R.n : R.N, th = tk ? "tickets" : R.ppl, hv = tk ? "" : `${R.H.v} ${R.H.o}`, nm1 = tk ? rlN(q.A, a) : `${R.H.v} ${R.H.o}`, nm2 = tk ? rlN(q.B, b) : R.V[q.j], nm3 = tk ? rlN(q.C, c) : R.V[q.j2];
    add("call", "Just add?", tk ? `${N} tickets go in the barrel. One is drawn.` : `Read the totals. ${R.P ? "Everyone" : `All ${kn(N)} people`} can be found in this table.`, { dur:900, ask:{ q:tk ? `${tN(a)} ${a === 1 ? "is" : "are"} ${nm1}. ${tN(b)} ${b === 1 ? "is" : "are"} ${nm2}. So do ${a} + ${b} = ${a + b} tickets win?` : `${f(a)} ${R.ppl} ${hv}. ${f(b)} ${nm2}. ${R.P ? "What percentage" : "How many"} ${hv} or ${nm2}? Is it ${f(a)} + ${f(b)} = ${f(a + b)}?`, opts:[["a", "Yes"], ["b", "No, fewer"], ["c", "No, more"]], ok:"b", hold:true, keep:true, words:W } });
    add("both", "Counted twice", tk ? `‘${RL[q.A].lab}’ is blue. Which of those tickets fit the other rule too?` : "One row and one column. One box is in both.", { dur:900, side:both3Card, sideKey:"both", hands:true, w:[SENT(() => { const P = needLive().P.both; return P && P.ok ? tk ? `In both: ${lsT(R.D)}.` : `In both: ${f(m)}.` : ""; }, { live:true })] });
    add("count", "Count each one once", tk ? "Sort the tickets into two circles." : "Take the box in the corner away once.", { dur:1700, back:calledBack("call", W, "b"), tipNow:() => `${tk ? "Sort the tickets into two circles." : "Count everyone in the row and the column."}${verdict("call", W, "b")}`, tip:"Count everyone in the row and the column. You said no, it’s fewer. Look again.", ask:askZ(tk ? "How many tickets win?" : `How many ${hv} or ${nm2}?`.replace("How many", R.P ? "What percentage" : "How many people"), [[u, Yes(`${f(a)} + ${f(b)} counts ${tk ? tN(m) : f(m)} twice, so take ${m === 1 ? "it" : "them"} away once.`)], [a + b, `That counts ${tk ? lsT(R.D) : `the ${f(m)}`} twice.`], [a + b - 2 * m, `That takes ${tk ? m === 1 ? "it" : "them" : `the ${f(m)}`} away twice. ${tk ? m === 1 ? "It still wins" : "They still win" : "They still count"}, once.`], [m, "That is only the ones in both."]], f), w:[LINE(`${f(a)} + ${f(b)} − ${f(m)} = ${f(u)}`, { gate:"count" })] });
    const cc = rat(u, N), fr = v => R.P ? f(v) : FR(kn(v), kn(N));
    add("chance", "The chance", tk ? "Every ticket is equally likely." : `One person is picked at random${R.P ? "" : ` from all ${kn(N)}`}.`, { dur:700, ask:askD(tk ? "What is the chance of winning?" : `What is the chance that they ${tk ? "" : `${R.H.v1 === "has" ? "have" : R.H.v} ${R.H.o}`} or ${nm2}?`, [[R.P ? f(u) : cU(u, N), Yes(R.P ? `${f(u)} of everyone.` : `${f(u)} out of ${f(N)}${eqv4(cc, { N }) && S.set.form === "f" ? `, which is ${eqv4(cc, { N })}` : ""}.`)], a + b < N ? [R.P ? f(a + b) : cU(a + b, N), `That counts ${tk ? tN(m) : f(m)} twice.`] : null, [R.P ? f(m) : cU(m, N), `That is the chance of both.`], [R.P ? f(N - u) : cU(N - u, N), `That is the chance of neither.`], u + m > N || a === u ? null : [R.P ? f(a) : cU(a, N), "That is only the first one."]].filter((z, i, A) => z && A.findIndex(y => y && y[0] === z[0]) === i).slice(0, 4)), w:[SENT(tk ? `P(${RL[q.A].s} or ${RL[q.B].s})` : `P(${R.H.v1} ${R.H.o} or ${nm2})`, { gate:"chance" }), LINE(`${fr(a)} + ${fr(b)} − ${fr(m)} = ${fr(u)}`, { gate:"chance", ans:true })] });
    add("swap", "A new second rule", tk ? "The tickets go back in the barrel. The first rule stays." : "This time, two columns.", { dur:1500, ask:askD(tk ? `${tN(a)} ${a === 1 ? "is" : "are"} ${nm1}. ${tN(c)} ${c === 1 ? "is" : "are"} ${nm3}. Can we just add?` : `${f(b)} ${nm2}. ${f(c)} ${nm3}. Can we just add?`, [["Yes, nothing is counted twice", Yes(tk ? `no ticket is both, so ${a} + ${c} = ${a + c} tickets win.` : `nobody is in two columns, so it’s ${f(b)} + ${f(c)} = ${f(b + c)}.`)], ["No, take some away", tk ? `Which ticket is both? Try to find one.` : "Which box is in both columns? There isn’t one."], [tk ? "Not without seeing the tickets" : "Not without seeing the people", tk ? "The rules are enough. Think of a number that fits both." : "The headings are enough: one answer each."]], { ms:2200 }), w:[SENT(EX3, { gate:"swap" }), LINE(tk ? `${a} + ${c} = ${a + c}` : `${f(b)} + ${f(c)} = ${f(b + c)}`, { gate:"swap" })] });
    if(tk){ const P = R.PP, sh = p => { const L = bothR(p[0], p[1], N); return `${lsT(L)} ${L.length === 1 ? "is" : "are"} both.`; };
      add("which", "Mutually exclusive", "They can’t both happen on the one draw.", { dur:700, ask:askD(`One ticket is drawn from 1 to ${N}. Which two are mutually exclusive?`, [[uw(pW(P.ok)), Yes(`no ticket from 1 to ${N} is both.`)], ...P.no.map(p => [uw(pW(p)), sh(p)])]), w:[SENT("If they’re mutually exclusive, just add. If not, take away the ones counted twice.", { gate:"which", ans:true })] });
      if(q.l !== "a") add("comp", "And nobody left out", "Mutually exclusive, and one of them must happen: that is complementary.", { dur:700, ask:askD("Which two are complementary?", [[`Less than ${P.cp + 1}, and more than ${P.cp}`, Yes("every ticket is one or the other, and never both. The chances add to 1.")], [uw(pW(P.me2)), `They can’t both happen, but ${tix(N).filter(v => !eithR(P.me2[0], P.me2[1], N).includes(v))[0]} is neither.`], [uw(pW(P.no[0])), sh(P.no[0])]]), w:[SENT("Complementary: mutually exclusive, and nothing is left out.", { gate:"comp" })] }); }
    else { const j3 = [0, 1, 2].find(j => j !== q.j && j !== q.j2), hd = t => `‘${t}’`; add("which", "Mutually exclusive", "They can’t both be true of the one person.", { dur:700, ask:askD("One person is picked. Which two are mutually exclusive?", [[`${hd(R.Cw[q.j])} and ${hd(R.Cw[j3])}`, Yes("nobody can be in two columns.")], [`${hd(R.Rw[0])} and ${hd(R.Cw[j3])}`, `${f(R.M[0][j3])} ${R.ppl} are both.`], [`${hd(R.Rw[1])} and ${hd(R.Cw[q.j2])}`, `${f(R.M[1][q.j2])} ${R.ppl} are both.`]]), w:[SENT("Two columns: just add. A row and a column: the corner was counted twice.", { gate:"which", ans:true })] }); }
    add("live", "Explore", tk ? "Choose any two rules. Will the circles meet?" : "Press two headings. Can you just add them?", liveD());
  }
  /* chances only: nobody to count */
  function steps3p(add, q, R){
    const f = F3, s = R.say1, A = q.pA, B = q.pB, U_ = q.pU, m = R.m, one = S.set.form === "p" ? "100%" : "1", or = sayN(R, "or", 1), [e1, e2, e3] = q.e, same = e1 + e2 === e3, PA = `P(${s.A})`, PB = `P(${s.B})`, inf = t => t;
    add("can", "Only the chances", `One ${R.one} is picked. We know two chances, and nothing else.`, { dur:900, ask:askD(`Could ‘${s.A}’ and ‘${s.B}’ be mutually exclusive?`, [["No", Rt(`${f(A)} + ${f(B)} = ${f(A + B)}, and a chance is never more than ${one}. Some people must be both.`)], ["Yes", `Then the chance of one or the other would be ${f(A)} + ${f(B)} = ${f(A + B)}.`], ["We can’t tell", "We can. Try adding them."]]), w:[SENT("Can we just add?", { gate:"can" }), LINE(`${f(A)} + ${f(B)} = ${f(A + B)}`, { gate:"can" })] });
    add("mid", "How much was counted twice?", `Now we find out that P(${or}) = ${f(U_)}.`, { dur:900, ask:askZ("What is the chance of both?", [[m, Yes(`${f(A + B)} − ${f(U_)} = ${f(m)}. That much was counted twice.`)], [100 - U_, "That is the chance of neither."], [U_ - Math.max(A, B), `That is the part of the smaller circle outside the bigger one.`], [Math.abs(A - B), "That is only the difference between the two."], [Math.round(A * B / 100), "Multiplying works when neither one changes the other. We don’t know that here."]], f), w:[LINE(`${f(A)} + ${f(B)} − ${f(m)} = ${f(U_)}`, { gate:"mid" })] });
    add("only", "This, but not that", "Each circle includes the middle.", { dur:700, ask:askZ(`What is the chance that they ${R.say[1]}?`, [[A - m, Yes(`${f(A)} − ${f(m)} = ${f(A - m)}.`)], [A, `That is the whole blue circle. ${f(m)} of it is in the middle.`], [U_ - m, "That is one or the other, but not both."], [B - m, `That is the other way round: ${s[2]}.`]], f), w:[SENT(`P(${s[1]})`, { gate:"only" }), LINE(`${f(A)} − ${f(m)} = ${f(A - m)}`, { gate:"only" })] });
    add("none", "Neither", "Who is left?", { dur:700, ask:askZ(`What is the chance that they ${R.say[0]}?`, [[100 - U_, Yes(`${one} − ${f(U_)} = ${f(100 - U_)}.`)], [100 - m, "That is everything outside the middle."], [100 - A, `That is everyone who ${s.a}. Some of them ${R.say.B}.`], [m, "That is both, not neither."]], f), w:[SENT(`P(${s[0]})`, { gate:"none" }), LINE(`${one} − ${f(U_)} = ${f(100 - U_)}`, { gate:"none", ans:true })] });
    add("prove", "Prove it", "Two other events, C and D.", { dur:900, ask:askD(`P(C) = ${f(e1)}, P(D) = ${f(e2)} and P(C or D) = ${f(e3)}. Are C and D mutually exclusive?`, [[same ? "Yes" : "No", (same ? Yes : Rt)(same ? `${f(e1)} + ${f(e2)} = ${f(e3)}. Just adding was enough, so nothing was counted twice.` : `${f(e1)} + ${f(e2)} = ${f(e1 + e2)}, but P(C or D) is ${f(e3)}. ${f(e1 + e2 - e3)} was counted twice.`)], [same ? "No" : "Yes", same ? `Then something would have to be taken away from ${f(e1)} + ${f(e2)}.` : `Then P(C or D) would be ${f(e1)} + ${f(e2)} = ${f(e1 + e2)}.`], ["We can’t tell", "We can. Compare the sum with P(C or D)."]]), w:[SENT("P(C or D) = P(C) + P(D) − P(both)", { gate:"prove" })] });
    add("live", "Explore", "Back to the tickets. Choose any two rules. Will the circles meet?", liveD()); void PA; void PB; void inf;
  }
  /* ---------------- hands on ---------------- */
  const relT = (a, b, n) => { const m = bothR(a, b, n).length, x = cntR(a, n), y = cntR(b, n); return !m ? "apart" : m === x && m === y ? "same" : m === x ? "ab" : m === y ? "ba" : "x"; };
  const live3 = () => { const R = S.R; return { P:{}, n:R.k === "tk" ? R.n : 20, a:R.k === "tk" ? S.q.A : "ev", b:R.k === "tk" ? S.q.B : "m5", was:null, h:[], ch:null }; };
  function both3Card(){
    const L = needLive(), R = S.R, P = sw(L, "both"), tk = R.k === "tk"; if(P.ok) return `<div class="vHead">Counted twice</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re3", 1, "Try it again")}</div>`;
    return `<div class="vHead">${tk ? `Which are ${RL[S.q.B].pl} as well?` : "Which box is counted twice?"}</div>${P.msg ? vsay(P.msg, "bad") : vsay(tk ? "Press the tickets that fit both rules." : "Press one box in the table.")}${chkB(P)}`;
  }
  function chk3(L){ const R = S.R, q = S.q, P = sw(L, "both"); if(R.k === "tb"){ const [i, j] = P.on[0] || [-1, -1]; if(i === 0 && j === q.j){ P.ok = 1; P.msg = `Those ${R.f(R.m)} are in the ${R.f(R.a)} and in the ${R.f(R.b)}.`; } else P.msg = i === 0 ? `That box is in the ‘${R.Rw[0]}’ row, but not in the ‘${R.Cw[q.j]}’ column.` : j === q.j ? `That box is in the ‘${R.Cw[q.j]}’ column, but not in the ‘${R.Rw[0]}’ row.` : "That box isn’t in either of them."; return; }
    const bad = P.on.find(v => !R.D.includes(v)), mis = R.D.find(v => !P.on.includes(v)); if(bad != null) P.msg = `${bad} isn’t ${!R.A.includes(bad) ? R.RA.s : R.RB.s}.`; else if(mis != null) P.msg = `There ${R.D.length - P.on.length === 1 ? "is one more" : `are ${wN(R.D.length - P.on.length)} more`}.`; else { P.ok = 1; P.msg = `${lsT(R.D)} ${R.m === 1 ? "is" : "are"} in the ${R.a} and in the ${R.b}.`; } }
  const RULES3 = n => ["ev", "od", "m3", "m4", "m5", "m6", "m10", "sq", "pr", "f12", "f15", n === 20 ? "f20" : n === 24 ? "f24" : "f30", `g${Math.round(n * .5)}`, `g${Math.round(n * .75)}`, `l${Math.round(n * .3)}`, `l${Math.round(n * .5) + 1}`];
  const CH3 = [{ h:"Choose two rules that are mutually exclusive.", ok:L => relT(L.a, L.b, L.n) === "apart" }, { h:"Make one circle sit inside the other.", ok:L => /^(ab|ba)$/.test(relT(L.a, L.b, L.n)) }, { h:"Make every ticket win.", ok:L => eithR(L.a, L.b, L.n).length === L.n }, { h:"Count exactly one ticket twice.", ok:L => bothR(L.a, L.b, L.n).length === 1 }, { h:"Count exactly three tickets twice.", ok:L => bothR(L.a, L.b, L.n).length === 3 && L.a !== L.b }, { h:"Two rules that are complementary.", ok:L => relT(L.a, L.b, L.n) === "apart" && eithR(L.a, L.b, L.n).length === L.n, lvl:["b", "c"] }, { h:"Make exactly half of the tickets win, with two rules that overlap.", ok:L => relT(L.a, L.b, L.n) === "x" && eithR(L.a, L.b, L.n).length * 2 === L.n, lvl:["b", "c"] }];
  const CH3B = [{ h:"Choose two that are mutually exclusive.", ok:L => L.h.length === 2 && L.h[0][0] === L.h[1][0] }, { h:"Choose two where you have to take some away.", ok:L => L.h.length === 2 && L.h[0][0] !== L.h[1][0] }, { h:"Choose two that leave nobody out.", ok:L => L.h.length === 2 && L.h.every(z => z[0] === "r") }, { h:"Choose two whose totals add to more than everyone.", ok:L => L.h.length === 2 && L.h.reduce((s, z) => s + tot3(z), 0) > S.R.N }].map(z => z);
  const tot3 = z => z[0] === "r" ? S.R.r[+z[1]] : S.R.co[+z[1]], hdW = z => z[0] === "r" ? S.R.Rw[+z[1]] : S.R.Cw[+z[1]];
  function live3Card(){
    const L = needLive(), R = S.R; if(R.k === "tb"){ const f = R.f, h = L.h, d = L.ch && L.ch.ok(L); let t = vsay("Press a heading at the top or at the side. Then press another."); if(h.length === 1) t = vsay(`‘${hdW(h[0])}’: ${f(tot3(h[0]))}. Now another one.`); if(h.length === 2){ const [x, y] = h, X = x[0] !== y[0], m = X ? R.M[+(x[0] === "r" ? x : y)[1]][+(x[0] === "c" ? x : y)[1]] : 0, a = tot3(x), b = tot3(y); t = `<div class="vHead">‘${hdW(x)}’ or ‘${hdW(y)}’</div><div class="sumL">${f(a)} + ${f(b)}${X ? ` − ${f(m)}` : ""} = ${f(a + b - m)}</div>${vsay(X ? `Not mutually exclusive: ${f(m)} ${R.ppl} are both.` : "Mutually exclusive: just add.", X ? "" : "good")}`; } return `${t}${chalB(L, L.ch && L.ch.h, d)}`; }
    const n = L.n, a = cntR(L.a, n), b = cntR(L.b, n), m = bothR(L.a, L.b, n).length, r = relT(L.a, L.b, n), d = L.ch && L.ch.ok(L), row = (act, id, c) => `<div class="ruleRow"><button type="button" data-act="${act}" data-v="-1" aria-label="the rule before">◀</button><b class="${c}">${RL[id].lab}</b><button type="button" data-act="${act}" data-v="1" aria-label="the next rule">▶</button></div>`;
    return `${row("ra", L.a, "ra")}${row("rb", L.b, "rb")}<div class="sumL">${a} + ${b}${m ? ` − ${m}` : ""} = ${a + b - m}</div>${vsay(L.a === L.b ? "The same rule twice: every ticket was counted twice." : r === "apart" ? a + b === n ? "Mutually exclusive, and nothing left out: complementary." : "Mutually exclusive: just add." : `${m === 1 ? "One ticket was" : `${uw(wN(m))} tickets were`} counted twice.`, r === "apart" ? "good" : "")}${chalB(L, L.ch && L.ch.h, d)}`;
  }
  const mv3 = (L, k, v) => { const X = RULES3(L.n); L.was = { a:L.a, b:L.b }; if(!X.includes(L[k])) X.push(L[k]); L[k] = X[(X.indexOf(L[k]) + +v + X.length) % X.length]; goRun("mv", 0, 1, { one:900 }); };
  const ACT3 = { ck:L => chk3(L), shw:L => { const P = sw(L, "both"); P.on = S.R.k === "tb" ? [[0, S.q.j]] : S.R.D.slice(); chk3(L); }, re3:L => { L.P.both = null; delete L.P.both; }, ra:(L, v) => mv3(L, "a", v), rb:(L, v) => mv3(L, "b", v), chal:L => nextCh(L, S.R.k === "tb" ? CH3B : CH3) };
  const HAND3 = { at:p => { const V = G.vw, R = S.R, L = needLive(); if(!V) return null; if(curId() === "both"){ const P = sw(L, "both"); if(P.ok) return null; if(R.k === "tb"){ const z = V.T && hitTab(V.T, p); return z && z[0] < 2 && z[1] < 3 ? { k:"b", i:z[0], j:z[1] } : null; } if(V.at) for(const v of tix(R.n)){ const c = V.at(v - 1); if(Math.abs(p[0] - c[0]) < V.w / 2 + 3 && Math.abs(p[1] - c[1]) < V.h / 2 + 3) return { k:"t", v }; } return null; }
      if(curId() === "live" && R.k === "tb" && V.T){ for(let i = 0; i < 2; i++) if(inR(V.T.at(i, -1), p)) return { k:"h", id:`r${i}` }; for(let j = 0; j < 3; j++) if(inR(V.T.at(-1, j), p)) return { k:"h", id:`c${j}` }; } return null; },
    down:(z, L) => { if(z.k === "h"){ L.h = L.h.includes(z.id) ? L.h.filter(x => x !== z.id) : L.h.length > 1 ? [z.id] : L.h.concat(z.id); return false; } const P = sw(L, "both"); P.msg = ""; if(z.k === "b") P.on = P.on.length && P.on[0][0] === z.i && P.on[0][1] === z.j ? [] : [[z.i, z.j]]; else P.on = P.on.includes(z.v) ? P.on.filter(v => v !== z.v) : P.on.concat(z.v); return false; }, move:() => {}, up:() => {} };
  /* ---------------- the board ---------------- */
  /* counts in a row, over the picture. v: 0 to 1, how much of a count is there; the others make room for it as it comes */
  function pilR(sp, key, b, L){
    const u = G.u; L = L.filter(z => z && z.v !== 0); let fs = ft(1.02); const w1 = z => txW(z.t, fs, "ui") + u * 1.1, V = z => z.v == null ? 1 : z.v, wd = () => L.reduce((s, z) => s + w1(z) + u * .5, -u * .5); while(wd() > b.w && fs > 8) fs *= .96;
    let x = b.x + (b.w - L.reduce((s, z) => s + (w1(z) + u * .5) * V(z), -u * .5)) / 2; L.forEach(z => { const w = w1(z), o = seg(V(z), .55, 1); if(o > 0) sp.push(rawS(key + z.k, `<rect x="${f1(x)}" y="${f1(b.y)}" width="${f1(w)}" height="${f1(u * 1.75)}" rx="${f1(u * .87)}" fill="${z.f}" stroke="${z.c || "none"}" stroke-width="2"/>${oneText(x + w / 2, b.y + u * .875 + fs * .35, z.t, fs, "middle", "ui", z.tc || "#fff", 1, false)}`, { z:2, o })); x += (w + u * .5) * V(z); });
  }
  const venT = (b0, a, bb, n) => { const b = capV(b0), code = tix(n).map(v => codeT(a, bb, v)), need = {}; code.forEach(c => { need[c] = (need[c] || 0) + 1; }); const seen = {}, F = fitV(b, relT(a, bb, n), { need, size:{ w:2.9, h:2.1 }, labs:[RL[a].lab, RL[bb].lab], max:1 }); return { F, code, at:tix(n).map(v => { const c = code[v - 1], i = seen[c] = (seen[c] == null ? -1 : seen[c]) + 1; return slotV(F, c, i); }), w:F.cw, h:F.ch }; };
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(R.k === "pr") return scene3p(k); if(R.k === "tb") return scene3t(k); const n = R.n;
    const put = (v, p, w, h, o) => sp.push(rawS("k" + v, tickH(p[0], p[1], w, h, v, o), { z:o && o.z || 2 }));
    if(G.card){ const F = tixF({ x:u, y:u * .3, w:G.W - 2 * u, h:G.H - u * .6 }, n, {}); tix(n).forEach(v => put(v, F.at(v - 1), F.w, F.h, {})); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), H = bubH(b), e = G.e, sw3 = id === "swap" ? got(k, "swap") : 1, B2 = ["swap", "which", "comp"].includes(id) ? q.C : q.B, la = id === "live" ? L.a : q.A, lb = id === "live" ? L.b : B2;
    bubS(sp, "b", b, hiS(id === "which" || id === "comp" ? id === "which" ? "Can they both happen on one draw?" : "Does one of them have to happen?" : `You win with ${RL[la].w} or ${RL[lb].w}.`));
    const pb = { x:b.x, y:b.y + H + u * .15, w:b.w }, box = { x:b.x, y:b.y + H + u * 2.5, w:b.w, h:b.h - H - u * 2.5 }, GR_ = tixF({ x:box.x, y:box.y, w:box.w, h:box.h }, n, {}), g = { at:tix(n).map(v => GR_.at(v - 1)), w:GR_.w, h:GR_.h };
    const X = venT(box, q.A, q.B, n), A = venT(box, q.A, q.C, n), LV3 = () => venT(box, L.a, L.b, n), aft = k0 => { const i = idAt(k0); return i === "call" || i === "both" || !i || i === "card" ? g : i === "count" || i === "chance" ? X : i === "swap" ? told("swap") || k0 < S.step && S.votes.swap != null ? A : g : i === "live" ? LV3() : A; };
    /* the counts over the picture: both is known once it has been found, the winners once they have been counted. A new second rule puts those two away */
    const cA = cntR(la, n), cB = cntR(lb, n), bp = L.P.both, was = id === "swap" && e < 1 ? 1 - seg(e, 0, .5) : 0, C1 = cntR(q.B, n), m0 = bothR(q.A, q.B, n).length, m = was ? m0 : bothR(la, lb, n).length, vm = was || (id === "both" ? bp && bp.ok ? 1 : 0 : id === "count" && !(bp && bp.ok) ? seg(e, .5, 1) : ["count", "chance", "live"].includes(id) ? 1 : 0), vw = was || (id === "count" ? got(k, "count") : id === "swap" ? sw3 : ["call", "both"].includes(id) ? 0 : 1);
    pilR(sp, "pl", pb, [{ k:"a", t:`${RL[la].lab}: ${cA}`, f:TWC.a }, was ? { k:"b", t:`${RL[q.B].lab}: ${C1}`, f:TWC.bd } : { k:"b", t:`${RL[lb].lab}: ${cB}`, f:TWC.bd }, m ? { k:"m", t:`Both: ${m}`, f:"#fef08a", c:"#ca8a04", tc:"#713f12", v:vm } : null, { k:"w", t:`Winners: ${was ? cA + C1 - m0 : cA + cB - m}`, f:"#15803d", v:vw }]);
    if(id === "call" || id === "both"){ if(live) G.vw = { at:GR_.at, w:GR_.w, h:GR_.h }; const P = id === "both" ? bp : null, ok = P && P.ok ? 1 : 0; tix(n).forEach(v => { const a = R.A.includes(v), bb = R.B.includes(v), on = P && P.on.includes(v); put(v, g.at[v - 1], g.w, g.h, id === "call" ? {} : { a:a ? seg(e, 0, .8) : 0, b:ok && bb ? 1 : 0, c:on ? "#ca8a04" : "#64748b", sw:on ? 4 : 1.7 }); }); return sp; }
    /* where each ticket was, and where it goes */
    const from = e < 1 ? aft(k - 1) : null, run = id === "live" && k === S.step ? runOf("mv") : null; let to = id === "swap" ? sw3 >= 1 ? A : g : aft(k), T = { p:v => to.at[v - 1], w:to.w, h:to.h }; const vo = id === "count" ? seg(e, .25, .7) : 1;
    if(id === "swap" && sw3 > 0 && sw3 < 1) T = { p:v => lerp2(g.at[v - 1], A.at[v - 1], late(sw3, v, n, .3)), w:lerp(g.w, A.w, sw3), h:lerp(g.h, A.h, sw3) };
    if(run && L.was){ const O = venT(box, L.was.a, L.was.b, n), t = ease(clamp(run.t / run.len, 0, 1)); T = { p:v => lerp2(O.at[v - 1], to.at[v - 1], t), w:lerp(O.w, to.w, t), h:lerp(O.h, to.h, t) }; vennS(sp, "v", mixF(O.F, to.F, t), {}); } else if(id === "swap"){ if(e < 1) vennS(sp, "v0", X.F, { o:1 - seg(e, 0, .5) }); if(sw3 > 0) vennS(sp, "v", A.F, { o:seg(sw3, .1, .6) }); } else if(from && from.F && to.F) vennS(sp, "v", mixF(from.F, to.F, ease(seg(e, 0, .8))), {}); else vennS(sp, "v", to.F, { o:vo });
    tix(n).forEach(v => { let p = T.p(v), w = T.w, h = T.h; if(from && from !== to){ const t = late(e, v, n, .3); p = lerp2(from.at[v - 1], p, t); w = lerp(from.w, w, t); h = lerp(from.h, h, t); } const a = RL[la].t(v), bb = RL[lb].t(v), plainB = id === "swap" && sw3 < .5 && G.e >= 1; put(v, p, w, h, { a:a ? 1 : 0, b:bb && !plainB ? id === "swap" ? sw3 : 1 : 0, c:a && bb && !plainB ? "#ca8a04" : "#64748b", sw:a && bb && !plainB ? 3 : 1.7 }); });
    return sp;
  }
  function scene3t(k){
    const sp = [], u = G.u, q = S.q, R = S.R, f = R.f, j = q.j; if(G.card){ const T = tabP({ x:u, y:2, w:G.W - 2 * u, h:G.H - 4 }, { R:R.Rw, C:R.Cw, big:6.6 }); tabS(sp, "t", T, { val:(i, c) => ({ h:f(i < 2 ? c < 3 ? R.M[i][c] : R.r[i] : c < 3 ? R.co[c] : R.N), c:i > 1 || c > 2 ? COL.muted : COL.ink }) }); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), H = bubH(b), P = L.P.both, two = id === "swap" || id === "which", s3 = id === "swap" ? got(k, "swap") : 1, H1 = R.H;
    let ax = two ? [`c${j}`, `c${q.j2}`] : ["r0", `c${j}`]; if(id === "live") ax = L.h; const say = id === "which" ? "Can one person be both?" : id === "live" ? ax.length === 2 ? `‘${hdW(ax[0])}’ or ‘${hdW(ax[1])}’` : "Choose two headings." : two ? `Everyone who ${R.V1[j]} or ${R.V1[q.j2]}` : `Everyone who ${H1.v1} ${H1.o} or ${R.V1[j]}`; bubS(sp, "b", b, hiS(say));
    const T = tabP({ x:b.x + 2, y:b.y + H + u * .5, w:b.w - 4, h:b.h - H - u * .7 }, { R:R.Rw, C:R.Cw, big:7.6 }); if(live) G.vw = { T }; const inA = (z, i, c) => z && (z[0] === "r" ? i === +z[1] : c === +z[1]), show = id === "which" ? [] : ax, stg = id === "call" ? 0 : id === "both" && !(P && P.ok) ? 1 : 2, hot = id === "both" ? P && P.ok : id === "count" || id === "chance" || id === "live" && ax.length === 2;
    tabS(sp, "t", T, { val:(i, c) => { const cell = i < 2 && c < 3, v = i < 2 ? c < 3 ? R.M[i][c] : R.r[i] : c < 3 ? R.co[c] : R.N, a = inA(show[0], i, c) && (cell || true), bb = inA(show[1], i, c), sel = id === "both" && P && P.on.length && P.on[0][0] === i && P.on[0][1] === c, bth = cell && a && bb; let fl = null, st = null; const hid = cell && (stg === 0 || stg === 1 && !a); if(hid) fl = null; else if(bth && stg === 2) fl = hot ? "#fde047" : "#e9d5ff"; else if(a && (cell || show[0][0] === "r" && c === 3 || show[0][0] === "c" && i === 2)) fl = "#dbeafe"; else if(bb && (cell || show[1][0] === "r" && c === 3 || show[1][0] === "c" && i === 2)) fl = "#ffedd5"; if(sel){ st = "#ca8a04"; } return { h:f(v), f:fl, st, sw:4, c:i > 1 || c > 2 ? fl ? COL.ink : COL.muted : COL.ink }; } });
    if(live && id === "live") sp.push(rawS("hd", ["r0", "r1", "c0", "c1", "c2"].map(z => { const r = z[0] === "r" ? T.at(+z[1], -1) : T.at(-1, +z[1]), on = L.h.indexOf(z); return `<rect x="${f1(r.x + 2)}" y="${f1(r.y + 2)}" width="${f1(r.w - 4)}" height="${f1(r.h - 4)}" rx="5" fill="none" stroke="${on < 0 ? "#94a3b8" : on ? TWC.b : TWC.a}" stroke-width="${on < 0 ? 1.6 : 4}"${on < 0 ? ` stroke-dasharray="4 4"` : ""}/>`; }).join(""), { z:2 })); return sp;
  }
  function scene3p(k){
    const sp = [], u = G.u, q = S.q, R = S.R, f = F3; if(G.card){ const F = twoP({ x:u, y:0, w:G.W - 2 * u, h:G.H - 2 }, twoO(R, null, { wt:"0.88", N:"Everyone: " + (S.set.form === "p" ? "100%" : "1") })); twoS(sp, "v", F, 0, { num:{ A:f(q.pA), B:f(q.pB), 3:"?" } }); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b); if(id === "live"){ return scene3L(sp, b, k, L); }
    const at = (z, i0) => IDX[z] != null && k > IDX[z] ? 1 : id === z ? got(k, z) : 0, box = capV({ x:b.x, y:b.y + H + u * .3, w:b.w, h:b.h - H - u * .3 });
    if(id === "prove"){ const [e1, e2, e3] = q.e, g = got(k, "prove"), m = e1 + e2 - e3, ap = !m; bubS(sp, "b", b, hiS(`P(C or D) = ${f(e3)}`)); const nm = g > .3 ? { need:{}, size:{ w:3, h:1.8 }, labs:[`C: ${f(e1)}`, `D: ${f(e2)}`] } : { need:{}, size:{ w:3, h:1.8 }, labs:[`C: ${f(e1)}`, `D: ${f(e2)}`] }, F = fitV(box, g > 0 && ap ? "apart" : "x", nm), F0 = fitV(box, "x", nm), M = ap && g > 0 && g < 1 ? mixF(F0, F, g) : F; vennS(sp, "w", M, {}); if(g > .5){ const c = midV(F, 3); sp.push(txS("wm", ap ? box.x + box.w / 2 : c[0], ap ? F.C[0].y : c[1], ap ? "" : f(m), { fs:ft(1.8), c:COL.ans, fix:true, own:true, o:seg(g, .5, 1) })); } else { const c = midV(F0, 3); sp.push(txS("wm", c[0], c[1] + ft(.6), "?", { fs:ft(2), c:COL.unk, fix:true, own:true })); } return sp; }
    const s1 = R.say1; bubS(sp, "b", b, hiS(id === "can" ? `P(${s1.A}) = ${f(q.pA)} and P(${s1.B}) = ${f(q.pB)}` : `P(${sayN(R, "or", 1)}) = ${f(q.pU)}`));
    const F = twoP(box, twoO(R, null, { wt:"0.88", N:"Everyone: " + (S.set.form === "p" ? "100%" : "1"), w0:"0.88" })), num = { A:f(q.pA), B:f(q.pB) }, col = {}; if(at("mid") > .3) num[3] = f(R.m); else { num[3] = "?"; col[3] = COL.unk; } if(at("only") > .3){ num[1] = f(R.n[1]); num[2] = f(R.n[2]); } if(at("none") > .3) num[0] = f(R.n[0]); const cur = { mid:3, only:1, none:0 }[id]; if(cur != null && at(id) > .3) col[cur] = COL.ans; twoS(sp, "v", F, 0, { num, col, on:cur != null && at(id) > 0 ? [cur] : null, onO:cur != null ? at(id) * 1.8 : 1, onC:"#fde047" }); return sp;
  }
  /* the tickets, when a question had none of its own */
  function scene3L(sp, b, k, L){ const u = G.u, n = L.n, H = bubH(b), box = { x:b.x, y:b.y + H + u * 2.5, w:b.w, h:b.h - H - u * 2.5 }, run = k === S.step ? runOf("mv") : null, to = venT(box, L.a, L.b, n), O = run && L.was ? venT(box, L.was.a, L.was.b, n) : to, t = run ? ease(clamp(run.t / run.len, 0, 1)) : 1, a0 = cntR(L.a, n), b0 = cntR(L.b, n), m = bothR(L.a, L.b, n).length; bubS(sp, "b", b, hiS(`You win with ${RL[L.a].w} or ${RL[L.b].w}.`)); pilR(sp, "pl", { x:b.x, y:b.y + H + u * .15, w:b.w }, [{ k:"a", t:`${RL[L.a].lab}: ${a0}`, f:TWC.a }, { k:"b", t:`${RL[L.b].lab}: ${b0}`, f:TWC.bd }, m ? { k:"m", t:`Both: ${m}`, f:"#fef08a", c:"#ca8a04", tc:"#713f12" } : null, { k:"w", t:`Winners: ${a0 + b0 - m}`, f:"#15803d" }]); vennS(sp, "tv", t < 1 ? mixF(O.F, to.F, t) : to.F, {}); tix(n).forEach(v => { const p = lerp2(O.at[v - 1], to.at[v - 1], t), a = RL[L.a].t(v), bb = RL[L.b].t(v); sp.push(rawS("k" + v, tickH(p[0], p[1], lerp(O.w, to.w, t), lerp(O.h, to.h, t), v, { a:a ? 1 : 0, b:bb ? 1 : 0, c:a && bb ? "#ca8a04" : "#64748b", sw:a && bb ? 3 : 1.7 }), { z:2 })); }); return sp; }

  /* ================= tab 4: best two rules ================= */
  const GT = { or:"Your ticket wins if it fits one of your two rules, or both.", x:"Your ticket wins if it fits one of your two rules, but not both.", and:"You run the stall. To win, a ticket has to fit both rules. Make it hard, but not impossible." }, GW = { or:"either rule, or both", x:"one rule, but not both", and:"both rules" }, TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"];
  const pQ = p => `‘${RL[p[0]].lab}’ and ‘${RL[p[1]].lab}’`, winN = (g, p, n) => winT(g, p[0], p[1], n).length, sumW = (g, p, n) => { const a = cntR(p[0], n), b = cntR(p[1], n), m = bothR(p[0], p[1], n).length; return g === "and" ? `${m === 0 ? "no ticket fits" : m === 1 ? "one ticket fits" : `${wN(m)} tickets fit`} both` : g === "or" ? m ? `${a} + ${b} − ${m} = ${a + b - m}` : `${a} + ${b} = ${a + b}` : m ? `${a} + ${b}, without the ${m} in both (each counted twice), is ${a + b - 2 * m}` : `${a} + ${b} = ${a + b}`; };
  function derive4(q){
    const Z = rankP(q.g, q.K, q.n), best = Z[0].p, ob = obvK(q.g, q.K, q.n), w = p => winN(q.g, p, q.n), out = [best]; if(w(ob) !== w(best)) out.push(ob); for(const z of Z) if(out.length < 3 && !out.some(p => w(p) === z.w)) out.push(z.p); return { q, n:q.n, g:q.g, K:q.K, Z, best, ob, opt:out, w, obB:sameP(ob, best) };
  }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), g = q.g, n = q.n, own = g === "and", ord = shufBy(q, R.opt, "o"), W = {}, ID = ["a", "b", "c"]; ord.forEach((p, i) => { W[ID[i]] = pQ(p); }); const okI = ID[ord.indexOf(R.best)], O = p => ord.map((z, i) => [ID[i], W[ID[i]]]), big = own ? "the two smallest" : "the two biggest";
    add("call", "Choose two", own ? "Your stall, your rules. Each card says how many tickets fit it." : "Each card says how many tickets fit that rule.", { dur:900, ask:{ q:own ? "Which pair makes the hardest game that somebody can still win?" : "Which pair gives you the best chance?", opts:O(), ok:okI, hold:true, keep:true, words:W } });
    const ob = R.ob, a = cntR(ob[0], n), b = cntR(ob[1], n), m = bothR(ob[0], ob[1], n).length, t = R.w(ob), cand = own ? [[t, Yes(t ? `${lsT(winT(g, ...ob, n))} ${t === 1 ? "fits" : "fit"} both.` : "no ticket fits both. Nobody can ever win.")], [Math.min(a, b), "That is how many fit the smaller rule. They have to fit the other one too."], [t ? 0 : 1, t ? `Try ${winT(g, ...ob, n)[0]}.` : "Which one? Try to find it."], [t + 1, "Look for tickets that fit both."], [a + b, "That adds them up. A ticket has to fit both."]] : [[t, Yes(`${sumW(g, ob, n)}.`)], [a + b, m ? `${lsT(bothR(ob[0], ob[1], n))} ${m === 1 ? "was" : "were"} counted twice.` : ""], g === "x" ? [a + b - m, `That still has ${lsT(bothR(ob[0], ob[1], n))} in it. ${m === 1 ? "It fits" : "They fit"} both rules, so ${m === 1 ? "it loses" : "they lose"}.`] : [a + b - 2 * m, `That takes the ${m} in both away twice. ${m === 1 ? "It still wins" : "They still win"}.`], [Math.max(a, b), "That is only one of the rules."], [t > 1 ? t - 1 : t + 1, "Check the counting."]].filter(z => z[1]);
    add("big", `Start with ${big}`, "Work it out from the rules. Then the tickets light up.", { dur:700, ask:askZ(`${pQ(ob)}. How many tickets win?`, cand, kn, { ms:1800 }), w:own ? [SENT(`${pQ(ob)}: ${t ? tN(t) : "no tickets"}.`, { gate:"big" })] : [SENT(`${pQ(ob)}:`, { gate:"big" }), LINE(g === "x" ? `${a} + ${b}${m ? ` − 2 × ${m}` : ""} = ${t}` : `${a} + ${b}${m ? ` − ${m}` : ""} = ${t}`, { gate:"big" })] });
    add("best", "Can you do better?", "Now the three pairs from the start.", { dur:700, back:calledBack("call", W, okI), tipNow:() => told("best") ? `The better pick wins, not the luckier one.${verdict("call", W, okI)}` : "Work out all three before you choose.", tip:`The better pick wins, not the luckier one. You said ${Object.values(W).reduce((x, y) => y.length > x.length ? y : x, "")}. Look again.`, ask:Object.assign({ q:own ? "Which pair is the hardest to win, but not impossible?" : "Which pair wins with the most tickets?", opts:O(), ok:okI, keep:true, ms:1500, why:{} }, { why:ord.reduce((o, p, i) => { const w = R.w(p); o[ID[i]] = p === R.best ? Yes(`${sumW(g, p, n)}.`) : own ? w ? `Not the hardest: ${sumW(g, p, n)}.` : "Nobody can win: no ticket fits both. That isn’t a game." : `${uw(sumW(g, p, n))}. Another pair does better.`; return o; }, {}) }), w:[SENT(`${pQ(R.best)}: ${tN(R.w(R.best))}.`, { gate:"best", ans:true })] });
    const zero = own ? R.Z.find(z => !z.w) : R.Z.slice().reverse().find(z => !bothR(z.p[0], z.p[1], n).length && z.w < R.w(R.best));
    add("why", "What makes a good pair?", own ? "And: every ticket has to pass two tests." : "Or: a ticket that fits both rules is only one ticket.", { dur:700, ask:askD("Which advice would you give?", own ? [["Two rules that share very few tickets, but at least one", Yes("both means the overlap, so make it small.")], ["Always the two smallest rules", R.obB ? "It worked here. If they share a lot of tickets, it won’t." : `Here that was ${pQ(ob)}, and ${t ? `${wN(t)} fit both` : "nobody could win"}.`], ["Two rules that share nothing", zero ? `Try ${pQ(zero.p)}. Nobody could ever win.` : "Then nobody could ever win."]] : [["Two big rules that share as few tickets as they can", Yes(g === "or" ? "a shared ticket is only counted once." : "a shared ticket doesn’t win at all.")], ["Always the two biggest rules", R.obB ? "It worked here. If they share a lot of tickets, it won’t." : `Here that was ${pQ(ob)}: only ${t} win.`], ["Any two that share nothing", zero ? `${pQ(zero.p)} share nothing, but only ${zero.w} win.` : "That helps, but small rules still don’t win much."]]), w:[SENT(own ? "Both rules: only the overlap wins." : "Big rules, small overlap.", { gate:"why" })] });
    add("live", "Explore", "Two teams, five rounds. The better pick scores.", liveD());
  }
  const live4 = () => ({ g:null });
  const newG4 = () => { const l = S.set.lvl, L = GOALS[l]; return { rd:[...Array(5).keys()].map(i => { const g = L[i % L.length], n = l === "a" ? 20 : pick([24, 30]); return { g, n, K:mkK(g, n) }; }), i:0, tn:0, sel:[], pk:[null, null], pts:[0, 0], dr:null, msg:"" }; };
  const cur4 = L => L.g || (L.g = newG4()), who4 = g => (g.i + g.tn) % 2, end4 = g => g.i >= g.rd.length, done4 = g => g.pk[0] && g.pk[1];
  const scr4 = (g, t) => { const r = g.rd[g.i], w = winN(r.g, g.pk[t], r.n); return r.g === "and" ? w ? -w : -1e3 : w; };
  function live4Card(){
    const L = needLive(), g = cur4(L), sc = `<div class="tiles">${tile(`${TMK[0]} Star`, g.pts[0], "tm0")}${tile(`${TMK[1]} Moon`, g.pts[1], "tm1")}</div>`; if(end4(g)){ const d = g.pts[0] - g.pts[1]; return `${sc}${vsay(d ? `${TEAM[d > 0 ? 0 : 1]} wins.` : "A draw.", "good")}<div class="ovBtns">${chip("ng4", 1, "Play again", " go")}</div>`; }
    const r = g.rd[g.i], t = who4(g), hd = `<div class="vHead">Round ${g.i + 1} of 5: ${GW[r.g]}</div>`;
    if(done4(g)){ const w = [0, 1].map(z => winN(r.g, g.pk[z], r.n)), s = [0, 1].map(z => scr4(g, z)), B = rankP(r.g, r.K, r.n)[0], bi = sameP(g.pk[0], B.p) || sameP(g.pk[1], B.p), ln = z => `<div class="vRow"><span><b class="tm${z}">${TMK[z]}</b> ${RL[g.pk[z][0]].lab}, ${lcF(RL[g.pk[z][1]].lab)}</span><span>${w[z]}</span></div>`; return `${sc}${hd}${ln(0)}${ln(1)}${vsay(r.g === "and" && !w[0] && !w[1] ? "Nobody could win either game. No points." : s[0] === s[1] ? "The same chance. A point each." : `${TEAM[s[0] > s[1] ? 0 : 1]} made the better pick.${r.g === "and" && !w[s[0] > s[1] ? 1 : 0] ? " The other game can’t be won." : ""}`, "good")}${bi ? "" : vsay(`Even better: ${pQ(B.p)}, with ${B.w}.`)}${g.dr ? vsay(`20 draws: Star won ${g.dr[0]}, Moon won ${g.dr[1]}. That part is luck.`) : ""}<div class="ovBtns">${chip("dr4", 1, "Draw 20 tickets")}${chip("nr4", 1, g.i < 4 ? "Next round" : "Who won?", " go")}</div>`; }
    return `${sc}${hd}<div class="vHead"><b class="tm${t}">${TMK[t]} ${TEAM[t]}</b>: ${g.sel.length < 2 ? "press two cards" : "happy with that?"}</div>${g.msg ? vsay(g.msg, "bad") : ""}<div class="ovBtns">${chip("lk4", 1, "Lock it in", " go", g.sel.length < 2)}</div>`;
  }
  const ACT4 = {
    lk4:L => { const g = cur4(L), t = who4(g); if(g.sel.length < 2 || done4(g)) return; if(g.pk[1 - t] && sameP(g.pk[1 - t], g.sel)){ g.msg = "That pair is taken. Change one."; return; } g.pk[t] = g.sel.slice(); g.sel = []; g.msg = ""; g.tn++; if(done4(g)){ const r = g.rd[g.i], s = [0, 1].map(z => scr4(g, z)); if(s[0] === s[1]){ if(s[0] > -1e3){ g.pts[0]++; g.pts[1]++; } } else g.pts[s[0] > s[1] ? 0 : 1]++; void r; } },
    dr4:L => { const g = cur4(L), r = g.rd[g.i]; if(!done4(g)) return; const A = [0, 1].map(z => winT(r.g, ...g.pk[z], r.n)), D = [0, 0]; for(let i = 0; i < 20; i++){ const v = 1 + Math.floor(luck() * r.n); [0, 1].forEach(z => { if(A[z].includes(v)) D[z]++; }); } g.dr = D; },
    nr4:L => { const g = cur4(L); if(!done4(g)) return; g.i++; g.tn = 0; g.pk = [null, null]; g.sel = []; g.dr = null; }, ng4:L => { L.g = newG4(); }
  };
  const HAND4 = { at:p => { const V = G.vw, L = needLive(); if(!V || !V.R || curId() !== "live") return null; const g = cur4(L); if(end4(g) || done4(g)) return null; const i = V.R.findIndex(r => inR(r, p)); return i < 0 ? null : { k:"r", id:g.rd[g.i].K[i] }; }, down:(z, L) => { const g = cur4(L); g.msg = ""; g.sel = g.sel.includes(z.id) ? g.sel.filter(x => x !== z.id) : g.sel.concat(z.id).slice(-2); return false; }, move:() => {}, up:() => {} };
  /* the rule cards beside the tickets, or above them on a narrow board */
  function layF4(b, m){ const u = G.u, side = b.w > b.h * 1.15 && b.w > u * 26, R = []; if(side){ const w = Math.min(b.w * .36, u * 14), gp = u * .55, h = Math.min((b.h - gp * (m - 1)) / m, u * 4.6), y0 = b.y + (b.h - h * m - gp * (m - 1)) / 2; for(let i = 0; i < m; i++) R.push({ x:b.x + 3, y:y0 + i * (h + gp), w, h }); return { R, T:{ x:b.x + w + u * 1.6, y:b.y, w:b.w - w - u * 1.6, h:b.h } }; }
    const c = 3, rows = Math.ceil(m / c), gp = u * .5, w = (b.w - gp * (c - 1) - 6) / c, h = Math.min(u * 4.1, b.h * .2); for(let i = 0; i < m; i++){ const r = Math.floor(i / c), k = r === rows - 1 ? m - r * c : c, x0 = b.x + (b.w - k * w - (k - 1) * gp) / 2; R.push({ x:x0 + (i % c) * (w + gp), y:b.y + 3 + r * (h + gp), w, h }); } const y = b.y + rows * (h + gp) + u * .5; return { R, T:{ x:b.x, y, w:b.w, h:b.y + b.h - y } }; }
  function rCard(sp, key, r, id, n, o){ o = o || {}; const u = G.u, w = r.w - u * .9, W = fitW(RL[id].lab, w, Math.min(ft(1.15), r.h * .34)), fs = W.fs, s2 = Math.min(ft(.92), r.h * .25), y0 = r.y + r.h / 2 - (s2 * 1.25) / 2; sp.push(rawS(key, `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .55)}" fill="${o.f || "#fff"}" stroke="${o.c || "#94a3b8"}" stroke-width="${o.sw || 2}"/>${W.L.map((t, j) => oneText(r.x + r.w / 2, y0 + fs * .35 + (j - (W.L.length - 1) / 2) * fs * 1.12, t, fs, "middle", "ui", o.tc || COL.ink, 1, false)).join("")}${oneText(r.x + r.w / 2, r.y + r.h - s2 * .62, tN(cntR(id, n)), s2, "middle", "ui", o.tc || COL.muted, 1, false)}${(o.mk || []).map((z, i) => `<circle cx="${f1(r.x + r.w - u * .95 - i * u * 1.75)}" cy="${f1(r.y + 2)}" r="${f1(u * .85)}" fill="${z ? "#0f766e" : "#6d28d9"}" stroke="#fff" stroke-width="2"/>${oneText(r.x + r.w - u * .95 - i * u * 1.75, r.y + 2 + u * .38, TMK[z], u * 1.05, "middle", "ui", "#fff", 1, false)}`).join("")}`, { z:2 })); }
  function scene4(k){
    const sp = [], u = G.u, R = S.R; if(G.card){ const h = G.H - 8, w = Math.min(u * 6.2, (G.W - u * 2) / 5 - u * .5), x0 = (G.W - 5 * w - 4 * u * .5) / 2; R.K.forEach((id, i) => rCard(sp, "r" + i, { x:x0 + i * (w + u * .5), y:h * .14, w, h:h * .72 }, id, R.n, {})); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), H = bubH(b), g = id === "live" ? cur4(L) : null, over = g && end4(g), r = g ? g.rd[Math.min(g.i, 4)] : { g:R.g, n:R.n, K:R.K }, F = layF4({ x:b.x, y:b.y + H + u * 1.1, w:b.w, h:b.h - H - u * 1.3 }, r.K.length), T = tixF(F.T, r.n, { max:u * 5.4 }); bubS(sp, "b", b, hiS(over ? "That’s five rounds." : GT[r.g])); if(live) G.vw = { R:F.R };
    let pa = null, a1 = 1; if(id === "big") pa = R.ob, a1 = got(k, "big"); if(id === "best"){ a1 = got(k, "best"); pa = a1 > 0 ? R.best : null; } if(id === "why") pa = R.best; const fin = g && done4(g) ? [0, 1].map(z => winT(r.g, ...g.pk[z], r.n)) : null;
    r.K.forEach((z, i) => { const on = pa ? pa.indexOf(z) : -1, s = g ? g.sel.includes(z) : false, mk = g ? [0, 1].filter(t => g.pk[t] && g.pk[t].includes(z)) : []; rCard(sp, `r${g ? g.i + "_" : ""}${i}`, F.R[i], z, r.n, on >= 0 ? { f:on ? "#ffedd5" : "#dbeafe", c:on ? TWC.b : TWC.a, sw:4 } : s ? { f:"#fef9c3", c:"#ca8a04", sw:4, mk } : { mk }); });
    tix(r.n).forEach((v, i) => { const p = T.at(i); let o = {}; if(fin) o = { a:fin[0].includes(v) ? 1 : 0, b:fin[1].includes(v) ? 1 : 0, ca:"#c4b5fd", cb:"#5eead4" }; else if(pa && a1 > 0){ const x = RL[pa[0]].t(v), y = RL[pa[1]].t(v), win = winT(r.g, pa[0], pa[1], r.n).includes(v), t = late(a1, i, r.n, .5); o = { a:x ? t : 0, b:y ? t : 0, c:win && t > .9 ? "#15803d" : "#64748b", sw:win && t > .9 ? 4 : 1.7, o:win || t < .5 ? 1 : .55 }; } sp.push(rawS("k" + v, tickH(p[0], p[1], T.w, T.h, v, o), { z:2 })); }); return sp;
  }

  /* ================= tab 5: how many things? ================= */
  const TH3 = ["hat", "balloon", "scarf"], KW5 = { least:"at least", most:"at most", more:"more than", fewer:"fewer than", exact:"exactly" }, NW5 = ["zero", "one", "two", "three", "four"], thW = k => k === 1 ? "thing" : "things", say5 = (w, one) => `${KW5[w[0]]} ${NW5[w[1]]} ${thW(w[1])}`, in5 = (w, k) => w[0] === "least" ? k >= w[1] : w[0] === "most" ? k <= w[1] : w[0] === "more" ? k > w[1] : w[0] === "fewer" ? k < w[1] : k === w[1], set5 = w => [0, 1, 2, 3].filter(k => in5(w, k)), reg5 = w => [...Array(8).keys()].filter(c => in5(w, thgs(c)));
  const kW = k => k === 0 ? "nothing" : k === 1 ? "one thing" : `${NW5[k]} things`, mean5 = w => { const [z, n] = w, N1 = NW5[n]; return `‘${uw(KW5[z])} ${N1}’ means ${z === "least" ? n === 3 ? "all three" : `${N1} or more` : z === "most" ? n === 0 ? "none" : `${N1} or fewer, and none counts too` : z === "more" ? n === 2 ? "all three" : `${NW5[n + 1]} or more` : z === "fewer" ? n === 1 ? "none" : n === 2 ? "one or none" : `${NW5[n - 1]} or fewer, and none counts too` : `${N1}, no more and no fewer`}.`; };
  const circ5 = w => { const L = set5(w).map(k => ["outside every circle", "inside one circle", "inside two circles", "inside all three"][k]); return `In the Venn, that is ${L.length > 2 ? `${L.slice(0, -1).join(", ")}` : L.slice(0, -1).join("")}${L.length > 1 ? " or " : ""}${L[L.length - 1]}.`; };
  /* another way to say the same thing */
  const twin5 = w => w[0] === "least" ? ["more", w[1] - 1] : w[0] === "more" ? ["least", w[1] + 1] : w[0] === "most" ? ["fewer", w[1] + 1] : ["most", w[1] - 1], opp5 = w => w[0] === "least" ? ["most", w[1] - 1] : w[0] === "more" ? ["most", w[1]] : w[0] === "most" ? ["least", w[1] + 1] : ["least", w[1]];
  function derive5(q){ const P = !!q.pct, n = q.n, col = colN(n), N = n.reduce((a, b) => a + b, 0), f = v => P ? `${vs(v)}%` : kn(v), L = [[], [], [], []]; if(!P){ const r = sRng(hashS(qSig(q))); n.forEach((v, c) => { for(let i = 0; i < v; i++) L[thgs(c)].push(c); }); [0, 1, 2, 3].forEach(k => { L[k] = mixR(r, L[k]); }); } return { q, P, n, col, N, f, L, ppl:P ? "of the people" : "people", V:!q.own, cnt:w => set5(w).reduce((a, k) => a + col[k], 0) }; }
  const cS5 = L => `${L.length === 1 ? kW(L[0]) : L.map(kW).join(" or ")}`;
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, [w1, w2] = q.w, l = q.l, C = R.col, vn = l === "b", num = l === "c";
    const press = (id, w, t, tip) => add(id, t, tip, { dur:id === "v" ? 1800 : 900, side:press5Card, sideKey:id, hands:true, w:[SENT(() => { const P = needLive().P[id]; return P && P.ok ? id === "v" ? circ5(w) : mean5(w) : ""; }, { live:true })] });
    press("p1", w1, uw(KW5[w1[0]]), num ? "Each number is a part of the crowd. Press the parts that fit." : "A hat, a balloon, a scarf: up to three things each."); press("p2", w2, uw(KW5[w2[0]]), num ? "The same circles, new words." : "The same people, new words.");
    if(vn) press("v", w2, "Three circles", "Same people, new picture. One circle for each thing.");
    const tw = twin5(w2), op = opp5(w2), T = say5(w2), t = R.cnt(w2);
    if(!num) add("same", "Say it another way", "Two sentences can call up the same people.", { dur:700, ask:askD(`Which says the same as ‘${T}’?`, [[uw(say5(tw)), Yes(`they both mean ${cS5(set5(w2))}.`)], ...[[{ least:"more", more:"least", most:"fewer", fewer:"most" }[w2[0]], w2[1]], ["exact", w2[1]], [w2[0], w2[1] + 1], [w2[0], w2[1] - 1]].filter((w, i, A) => w[1] >= 0 && w[1] <= 3 && set5(w).join() !== set5(w2).join() && set5(w).length && set5(w).length < 4 && A.findIndex(z => set5(z).join() === set5(w).join()) === i).slice(0, 2).map(w => { const a = set5(w), k = [0, 1, 2, 3].find(z => a.includes(z) !== in5(w2, z)); return [uw(say5(w)), a.includes(k) ? `That calls up people with ${kW(k)} too.` : `That leaves out the people with ${kW(k)}.`]; })]), w:[SENT(`${uw(T)} = ${say5(tw)}.`, { gate:"same" })] });
    add("opp", "The other half", "Everyone is in one of the two, and nobody is in both.", { dur:700, ask:askD(`Who is left out by ‘${T}’?`, [[`Everyone with ${say5(op)}`, Yes(`that is ${cS5(set5(op))}. Together, the two sentences are everybody.`)], ...[[op[0], w2[1]], [op[0], op[1] + 1], ["exact", op[1]], [op[0], op[1] - 1], ["exact", 0], ["exact", 1], ["exact", 3]].filter((w, i, A) => w[1] >= 0 && w[1] <= 3 && set5(w).join() !== set5(op).join() && set5(w).length && A.findIndex(z => set5(z).join() === set5(w).join()) === i).slice(0, 2).map(w => { const a = set5(w), x = a.find(k => in5(w2, k)), m = set5(op).find(k => !a.includes(k)); return [`Everyone with ${say5(w)}`, x != null ? `Someone with ${kW(x)} would be in both.` : `Then nobody counts the people with ${kW(m)}.`]; })]), w:[SENT(`Not ‘${T}’ is ‘${say5(op)}’.`, { gate:"opp" })] });
    if(num || vn){ const s2 = set5(w2), s3 = set5(op), quick = s3.length < s2.length || s3.length === 1; add("chance", quick ? "The quick way" : "The chance", `One person is picked at random${R.P ? "" : ` from all ${kn(R.N)}`}.`, { dur:700, ask:askD(`What is the chance that they have ${T}?`, ((V => [[V(t), Yes(num ? `${s3.length === 1 && s3[0] === 3 ? `only the ${f(C[3])} in the middle ${C[3] === 1 ? "is" : "are"} left out: 100% − ${f(C[3])} = ${f(t)}` : `${s2.map(k => f(C[k])).join(" + ")} = ${f(t)}`}.` : `${s2.map(k => f(C[k])).join(" + ")} = ${f(t)}, out of ${f(R.N)}.`)], ...[[R.cnt(op), `That is the chance of ${say5(op)}.`], [C[w2[1]], `That is exactly ${NW5[w2[1]]}.`], [R.cnt([w2[0] === "least" || w2[0] === "more" ? "more" : "fewer", w2[1]]), "Check which ones are included."], [R.N - C[0], "That is everyone with something."]].filter(z => z[0] !== t && z[0] > 0 && z[0] < R.N).filter((z, i, A) => A.findIndex(y => y[0] === z[0]) === i).slice(0, 2).map(z => [V(z[0]), z[1]])])(v => R.P ? f(v) : cU(v, R.N)))), w:[SENT(`P(${T})`, { gate:"chance" }), LINE(R.P ? s3.length === 1 ? `100% − ${f(R.cnt(op))} = ${f(t)}` : `${s2.map(k => f(C[k])).join(" + ")} = ${f(t)}` : `${FR(kn(t), kn(R.N))}${eqv4(rat(t, R.N), R) ? ` = ${eqv4(rat(t, R.N), R)}` : ""}`, { gate:"chance", ans:true })] }); }
    else { const c = R.N - C[0]; add("count", "The quick way", `There are ${kn(R.N)} people here.`, { dur:700, ask:askZ("How many have at least one thing?", [[c, Yes(`only the people with nothing are left out: ${R.N} − ${C[0]} = ${c}.`)], [C[1], "That is exactly one. Two and three count as well."], [C[0], "Those are the ones left out."], [C[2] + C[3], "That leaves out the people with one thing."], [R.N, `${C[0]} ${C[0] === 1 ? "person has" : "people have"} nothing.`], [c - 1 || 2, "Count again."]], kn), w:[SENT("At least one?", { gate:"count" }), LINE(`${R.N} − ${C[0]} = ${c}`, { gate:"count", ans:true })] }); }
    add("live", "Explore", "Your turn to announce. Choose the words and a number.", liveD());
  }
  const w5 = id => id === "p1" ? S.q.w[0] : id === "p2" || id === "v" ? S.q.w[1] : null, onV5 = id => S.q.l === "c" ? id === "p1" || id === "p2" : id === "v";
  const live5 = () => ({ P:{}, w:["least", 1], up:null, said:null, was:[], pic:S.q.l === "c" ? "v" : "s", ch:null });
  const want5 = id => onV5(id) ? reg5(w5(id)) : set5(w5(id));
  function press5Card(){ const L = needLive(), id = curId(), P = sw(L, id), v = onV5(id); if(P.ok) return `<div class="vHead">${v ? "All of it" : "Up they go"}</div>${vsay(P.msg, "good")}<div class="ovBtns">${chip("re5", 1, "Try it again")}</div>`; return `<div class="vHead">${v ? "Which parts fit?" : "Who goes up?"}</div>${P.msg ? vsay(P.msg, "bad") : vsay(v ? "Press every part of the picture that fits. Then check." : "Press the columns that fit. Then check.")}${chkB(P)}`; }
  const nmR = c => c === 0 ? "outside every circle" : c === 7 ? "in all three circles" : `in ${listAnd(TH3.filter((t, i) => c >> i & 1))}${thgs(c) === 1 ? " only" : `, not ${TH3.find((t, i) => !(c >> i & 1))}`}`;
  function chk5(L){ const id = curId(), P = sw(L, id), T = want5(id), w = w5(id), v = onV5(id), miss = T.find(z => !P.on.includes(z)), ex = P.on.find(z => !T.includes(z)); if(ex != null){ const k = v ? thgs(ex) : ex; P.msg = `Someone ${v ? `${nmR(ex)} has ${kW(k)}` : `with ${kW(k)} doesn’t fit`}. ${mean5(w)}`; } else if(miss != null){ const k = v ? thgs(miss) : miss; P.msg = `Someone is missing: ${v ? nmR(miss) : `with ${kW(k)}`}. ${mean5(w)}`; } else { P.ok = 1; P.msg = id === "v" ? circ5(w) : mean5(w); if(!v) goUp(L, [], T); } }
  const CH5 = () => { const s = L => L.up && L.up.join(), no = (L, w) => !(L.said || "").includes(w); return [{ h:"Call up everybody.", ok:L => s(L) === "0,1,2,3" }, { h:"Say something that nobody fits.", ok:L => L.up && !L.up.length }, { h:"Call up everyone with two or three things, without saying ‘at least’.", ok:L => s(L) === "2,3" && no(L, "at least") }, { h:"Call up everyone with one thing or nothing, without saying ‘at most’.", ok:L => s(L) === "0,1" && no(L, "at most") }, { h:"Call up only the people with nothing.", ok:L => s(L) === "0" }, { h:"Call up the people that ‘at most two’ leaves out.", ok:L => s(L) === "3" }, { h:"Call up the people that ‘at least one’ leaves out, without using ‘zero’.", ok:L => s(L) === "0" && no(L, "zero"), lvl:["b", "c"] }, { h:"Leave out only the people with all three.", ok:L => s(L) === "0,1,2" }]; };
  function live5Card(){ const L = needLive(), R = S.R, w = L.w, t = L.up ? L.up.reduce((a, k) => a + R.col[k], 0) : 0, d = L.ch && L.ch.ok(L), c = rat(t, R.N), b = (z, x) => `<button type="button" class="ovChip${w[0] === z ? " on" : ""}" data-act="wk" data-v="${z}" aria-pressed="${w[0] === z}">${x}</button>`; return `<div class="bld"><div class="seg2 tw">${b("least", "at least")}${b("most", "at most")}</div><div class="seg2 ev">${b("more", "more than")}${b("fewer", "fewer than")}${b("exact", "exactly")}</div></div>${stepr("wn", "How many?", NW5[w[1]], w[1] <= 0, w[1] >= 3)}<div class="ovBtns">${chip("say", 1, "Say it", " go")}${R.V && !R.P ? chip("pc", L.pic === "s" ? "v" : "s", L.pic === "s" ? "See the circles" : "See the stage") : ""}</div>${L.up ? vsay(R.P ? `<b>${R.f(t)}</b> of the people fit. That is the chance.` : `<b>${kn(t)}</b> of the ${kn(R.N)} fit. The chance is ${t ? cU(t, R.N) : "0"}${t && S.set.form === "f" && c.d < R.N ? ` = ${cH(c)}` : ""}.`) : ""}${chalB(L, L.ch && L.ch.h, d)}`; }
  const ACT5 = { ck:L => { if(w5(curId())) chk5(L); }, shw:L => { const id = curId(); if(!w5(id)) return; const P = sw(L, id); P.on = want5(id).slice(); chk5(L); }, re5:L => { const id = curId(), P = L.P[id]; if(P){ const T = P.on; P.ok = 0; P.on = []; P.msg = ""; if(!onV5(id)) goUp(L, T, []); } }, wk:(L, v) => { L.w = [v, L.w[1]]; }, wn:(L, v) => { L.w = [L.w[0], clamp(L.w[1] + +v, 0, 3)]; }, say:L => { const a = L.up || []; L.up = set5(L.w); L.said = say5(L.w); if(L.pic === "s") goUp(L, a, L.up); }, pc:(L, v) => { L.pic = v; }, chal:L => nextCh(L, CH5()) };
  const HAND5 = { at:p => { const V = G.vw, id = curId(); if(!V || !w5(id)) return null; const P = needLive().P[id]; if(P && P.ok) return null; if(V.C){ const c = codeAt(V.C, p); return c == null ? null : { k:"c", i:c }; } const i = V.F ? V.F.hit(p) : null; return i == null ? null : { k:"c", i }; }, down:(z, L) => { const P = sw(L, curId()); P.on = P.on.includes(z.i) ? P.on.filter(x => x !== z.i) : P.on.concat(z.i); P.msg = ""; return false; }, move:() => {}, up:() => {} };
  const upAt5 = k => { const id = idC(k), L = needLive(), w = w5(id); return w && !onV5(id) ? L.P[id] && L.P[id].ok ? set5(w) : [] : id === "live" ? L.up || [] : id === "same" || id === "opp" ? set5(S.q.w[1]) : id === "count" ? told("count") ? [1, 2, 3] : [] : []; };
  function ven5(sp, b, R, o){ const u = G.u, F = fitV(b, "tri", { need:{}, size:{ w:2, h:1.4 }, labs:TH3.map(uw) }), sh = {}; (o.on || []).forEach(c => { sh[c] = "#fde047"; }); vennS(sp, "c3", F, { shade:sh, o:o.o }); for(let c = 0; c < 8; c++){ const p = c ? midV(F, c) : [b.x + b.w - u * 2.1, b.y + b.h - u * 1.3], fs = Math.min(ft(1.6), F.C[0].r * .3); sp.push(txS("n" + c, p[0], p[1] + fs * .35, R.f(R.n[c]), { fs, c:COL.ink, fix:true, own:true, o:o.no == null ? 1 : o.no })); } return F; }
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, C = R.col.map(n => ({ n }));
    if(G.card){ const n = 8, h = Math.min(G.H * .8, G.W / 9), P = [0, 1, 2, 4, 3, 5, 6, 7]; sp.push(rawS("p", P.map((c, i) => manT(G.W / 2 + (i - 3.5) * h * 1.02, G.H / 2, h, c)).join(""), { z:1 })); void n; return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), live = k === S.step && liveOn(), H = bubH(b), e = G.e, w = w5(id), vn = z => q.l === "c" ? z !== "live" || L.pic === "v" : q.l === "b" ? ["v", "same", "opp", "chance"].includes(z) || z === "live" && L.pic === "v" : z === "live" && L.pic === "v", V = vn(id);
    const txt = w ? `Come up if you have ${say5(w)}.` : id === "live" ? L.said ? `Come up if you have ${L.said}.` : "Say something! They’re listening." : id === "count" ? "Come up if you have at least one thing." : `Come up if you have ${say5(q.w[1])}.`; bubS(sp, "b", b, hiS(R.P || V ? txt.replace("Come up if you have", "Everyone with").replace(/\.$/, "") : txt));
    const F = R.P ? null : stF(b, C, { top:H + u * .3, tags:true }), bx = capV({ x:b.x, y:b.y + H + u * .4, w:b.w, h:b.h - H - u * .6 }), P = L.P[id];
    if(V){ const on = w ? P ? P.on : [] : id === "live" ? L.up ? reg5L(L.up) : [] : reg5(q.w[1]), was = k > 0 && !vn(idAt(k - 1)) && F, m = was && e < 1 ? e : 1, X = ven5(sp, bx, R, { on, o:was ? seg(m, 0, .5) : 1, no:was ? seg(m, .75, 1) : 1 }); if(live) G.vw = { C:X }; if(m < 1){ const up = upAt5(k - 1), M = []; R.L.forEach((A, i) => A.forEach((c, j) => { const s = F.seat(i, j, up.includes(i)), z = c ? midV(X, c) : [bx.x + bx.w - u * 2.1, bx.y + bx.h - u * 1.3], t = late(seg(m, .1, .9), j, A.length, .4), p = walk(s, { x:z[0], y:z[1], h:s.h * .6 }, t); M.push(manT(p.x, p.y, p.h, c, 1 - seg(t, .8, 1))); })); sp.push(rawS("p", M.join(""), { z:2, fo:[.98, 1] })); } return sp; }
    if(live) G.vw = { F }; const a = k > 0 && !vn(idAt(k - 1)) ? upAt5(k - 1) : [], z = upAt5(k), run = k === S.step ? runOf("up") : null, g1 = id === "count" ? got(k, "count") : 1, T = [0, 1, 2, 3].map(i => { const to = z.includes(i) ? g1 : 0; if(run) return lerp(L.was.includes(i) ? 1 : 0, to, clamp(run.t / run.len, 0, 1)); return e < 1 ? lerp(a.includes(i) ? 1 : 0, to, ease(seg(e, 0, .8))) : to; }), t = [0, 1, 2, 3].reduce((s, i) => s + upN(T[i], R.col[i]), 0);
    stageS(sp, "s", F, { sign:T.some(v => v > 0) ? `${kn(t)} of ${kn(R.N)} on stage` : `${kn(R.N)} people`, on:w && P && !P.ok ? P.on : [], T, lit:Math.max(...T), lab:[0, 1, 2, 3].map(i => [i === 0 ? "Nothing" : `${i} ${thW(i)}`, `${kn(R.col[i])} ${R.col[i] === 1 ? "person" : "people"}`]) }); stPplS(sp, "p", F, R.L, T); return sp;
  }
  const reg5L = up => [...Array(8).keys()].filter(c => up.includes(thgs(c)));

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEAL = ["sign", "same", "crowd", "count", "chance", "name", "swap", "which", "comp", "can", "mid", "only", "none", "prove", "big", "best", "why", "opp"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4, 5:HAND5 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ const l = set.lvl; return Math.random() < .3 ? pick(listOf(t, l))() : gen(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.k, q.l, q.th, q.N, q.a, q.b, q.m, q.pct, q.o, q.p, q.cs, q.sg, q.s1, q.s2, q.w2, q.n, q.A, q.B, q.C, q.M, q.ct, q.j, q.j2, q.pA, q.pB, q.pU, q.e, q.g, q.K, q.w]); }

  /* ---------------- the question card ---------------- */
  const thN = q => isF(q.th) ? "At the school fair" : "A hands-up survey", keyN = R => R.q.th[0] === "hat" && R.q.th[1] === "bal" ? "" : `A blue hat means ‘${lcF(R.labs.A)}’, and an orange balloon means ‘${lcF(R.labs.B)}’.`;
  const CP = {
    1:(q, R) => ({ t:"Come on up", s:thN(q), ic:"mic", slot:`‘${hiH(callT(R, q.l === "c" ? "noor" : "or"))}’<br>Ash, Bo, Cam and Dee are listening. Who goes up?`, note:keyN(R) }),
    2:(q, R) => ({ t:"Paint it", s:thN(q), ic:"paint", slot:`${hiH(everyT(R, q.s1))}.<br>Paint them in a Venn, and paint them in a table.`, note:"Half the class is Team Venn. The other half is Team Table." }),
    3:(q, R) => q.k === "tk" ? { t:"Just add?", s:"One ticket is drawn", ic:"add", slot:`Tickets 1 to ${q.n}. You win with ${bA(RL[q.A].w)} or ${bB(RL[q.B].w)}.<br>How many tickets win?`, note:"", H:190 } : q.k === "tb" ? { t:"Just add?", s:`${PR[q.th[0]].lab}, and ${CTW[q.ct]}`, ic:"add", slot:`${hiH(`Everyone who ${R.H.v1} ${R.H.o} or ${R.V1[q.j]}`)}.<br>Can we just add the two totals?`, note:"", W:470, H:170 } : { t:"Just add?", s:"Chances, and no counts", ic:"add", slot:`One person is picked. ${bA(`P(${R.say1.A}) = ${F3(q.pA)}`)} and ${bB(`P(${R.say1.B}) = ${F3(q.pB)}`)}.<br>What else can we work out?`, note:"" },
    4:(q, R) => ({ t:"Best two rules", s:`Tickets 1 to ${q.n}`, ic:"best", slot:`${{ or:"Choose two rules. Your ticket wins if it fits either one, or both.", x:"Choose two rules. Your ticket wins if it fits one, but not both.", and:"You run the stall. To win, a ticket has to fit both rules." }[q.g]}<br>${q.g === "and" ? "Which two make the hardest game that can still be won?" : "Which two give you the best chance?"}`, note:"The better pick wins, not the luckier one.", H:130 }),
    5:(q, R) => ({ t:"How many things?", s:q.own ? "Your own count" : "At the school fair", ic:"many", slot:`Everyone has up to three things${q.own ? "" : ": a hat, a balloon, a scarf"}.<br>${hiH(`‘Come up if you have ${say5(q.w[0])}.’`)}`, note:"" })
  };
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 160, 16), note:`${o.note ? o.note + "<br>" : ""}${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); f(needLive(), v); workFit = ""; REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } workFit = ""; REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D) HAND[S.q.tab].move(p, D, needLive()); }
  function handUp(){ const D = S.drag; if(!D) return; S.drag = null; HAND[S.q.tab].up(D); workFit = ""; topSig = ""; REST.clear(); }
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }

  /* ---------------- your own: counts from your class, or your own rules ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get ACT5(){ return ACT5; },
      get ALLB(){ return ALLB; },
      get ASK(){ return ASK; },
      get BXT(){ return BXT; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH3(){ return CH3; },
      get CH3B(){ return CH3B; },
      get CH5(){ return CH5; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CTS(){ return CTS; },
      get CTV(){ return CTV; },
      get CTV1(){ return CTV1; },
      get CTW(){ return CTW; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EX3(){ return EX3; },
      get F1(){ return F1; },
      get F3(){ return F3; },
      get FAIR(){ return FAIR; },
      get FAIR1(){ return FAIR1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOALS(){ return GOALS; },
      get GR(){ return GR; },
      get GRP(){ return GRP; },
      get GT(){ return GT; },
      get GW(){ return GW; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND1U(){ return HAND1U; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HAND5(){ return HAND5; },
      get HANDS(){ return HANDS; },
      get HANDS_UP(){ return HANDS_UP; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get KEPT(){ return KEPT; },
      get KW5(){ return KW5; },
      get L1(){ return L1; },
      get L2(){ return L2; },
      get L3(){ return L3; },
      get L4(){ return L4; },
      get L5(){ return L5; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LISTS(){ return LISTS; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get LV_(){ return LV_; },
      get MANW(){ return MANW; },
      get MC(){ return MC; },
      get MEx(){ return MEx; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NM(){ return NM; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get NW5(){ return NW5; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORDG(){ return ORDG; },
      get OVS(){ return OVS; },
      get OVx(){ return OVx; },
      get PAIRS(){ return PAIRS; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PN(){ return PN; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RN(){ return RN; },
      get ROUNDS(){ return ROUNDS; },
      get RPOOL(){ return RPOOL; },
      get RULE(){ return RULE; },
      get RULES3(){ return RULES3; },
      get RV(){ return RV; },
      get Rt(){ return Rt; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETN(){ return SETN; },
      get SIGN(){ return SIGN; },
      get SNT(){ return SNT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STFC(){ return STFC; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SURV(){ return SURV; },
      get TABC(){ return TABC; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TH3(){ return TH3; },
      get TIXF(){ return TIXF; },
      get TMK(){ return TMK; },
      get TW(){ return TW; },
      get TWC(){ return TWC; },
      get TWP(){ return TWP; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VFIT(){ return VFIT; },
      get WL(){ return WL; },
      get WORDS2(){ return WORDS2; },
      get YES_(){ return YES_; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get alike(){ return alike; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get askZ(){ return askZ; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get bA(){ return bA; },
      get bB(){ return bB; },
      get barP(){ return barP; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get binP(){ return binP; },
      get bldH(){ return bldH; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get both3Card(){ return both3Card; },
      get bothR(){ return bothR; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get bubH(){ return bubH; },
      get bubS(){ return bubS; },
      get buildSteps(){ return buildSteps; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cS5(){ return cS5; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get callB(){ return callB; },
      get callT(){ return callT; },
      get callW(){ return callW; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get capV(){ return capV; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellOf(){ return cellOf; },
      get chalB(){ return chalB; },
      get check2(){ return check2; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chk3(){ return chk3; },
      get chk5(){ return chk5; },
      get chkB(){ return chkB; },
      get circ5(){ return circ5; },
      get clA(){ return clA; },
      get clamp(){ return clamp; },
      get clrV(){ return clrV; },
      get cmpH(){ return cmpH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntG(){ return cntG; },
      get cntR(){ return cntR; },
      get codeAt(){ return codeAt; },
      get codeC(){ return codeC; },
      get codeP(){ return codeP; },
      get codeT(){ return codeT; },
      get codeXY(){ return codeXY; },
      get colN(){ return colN; },
      get countM(){ return countM; },
      get crowdR(){ return crowdR; },
      get crowdS(){ return crowdS; },
      get cur2(){ return cur2; },
      get cur4(){ return cur4; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cwB(){ return cwB; },
      get dG(){ return dG; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get derive5(){ return derive5; },
      get diffG(){ return diffG; },
      get dist(){ return dist; },
      get done4(){ return done4; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eithR(){ return eithR; },
      get end4(){ return end4; },
      get ends10(){ return ends10; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqv4(){ return eqv4; },
      get esc(){ return esc; },
      get evB(){ return evB; },
      get everyT(){ return everyT; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get fitV(){ return fitV; },
      get fitW(){ return fitW; },
      get fitsR(){ return fitsR; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gen(){ return gen; },
      get goRun(){ return goRun; },
      get goUp(){ return goUp; },
      get goesW(){ return goesW; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get grB(){ return grB; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get grpAt(){ return grpAt; },
      get grpW(){ return grpW; },
      get halves(){ return halves; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdW(){ return hdW; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiH(){ return hiH; },
      get hiS(){ return hiS; },
      get hitB(){ return hitB; },
      get hitTab(){ return hitTab; },
      get id2(){ return id2; },
      get idAt(){ return idAt; },
      get idAtT(){ return idAtT; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get in5(){ return in5; },
      get inC(){ return inC; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inRR(){ return inRR; },
      get inp(){ return inp; },
      get isF(){ return isF; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kW(){ return kW; },
      get kept(){ return kept; },
      get keyN(){ return keyN; },
      get kn(){ return kn; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layF4(){ return layF4; },
      get layoutBoard(){ return layoutBoard; },
      get lcF(){ return lcF; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineG(){ return lineG; },
      get lineUp(){ return lineUp; },
      get linesS(){ return linesS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get listOr(){ return listOr; },
      get litS(){ return litS; },
      get live1(){ return live1; },
      get live1Card(){ return live1Card; },
      get live2(){ return live2; },
      get live2Card(){ return live2Card; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live5(){ return live5; },
      get live5Card(){ return live5Card; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get look(){ return look; },
      get lsT(){ return lsT; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get manH(){ return manH; },
      get manT(){ return manT; },
      get mean5(){ return mean5; },
      get meanL(){ return meanL; },
      get met(){ return met; },
      get midB(){ return midB; },
      get midR(){ return midR; },
      get midV(){ return midV; },
      get midY(){ return midY; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixR(){ return mixR; },
      get mixR2(){ return mixR2; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk100(){ return mk100; },
      get mkC(){ return mkC; },
      get mkK(){ return mkK; },
      get mkM(){ return mkM; },
      get mkTk(){ return mkTk; },
      get money(){ return money; },
      get mv3(){ return mv3; },
      get mxH(){ return mxH; },
      get nG(){ return nG; },
      get neat4(){ return neat4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newG2(){ return newG2; },
      get newG4(){ return newG4; },
      get newP2(){ return newP2; },
      get newW2(){ return newW2; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmR(){ return nmR; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noW(){ return noW; },
      get numAt(){ return numAt; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get numsOf(){ return numsOf; },
      get obvK(){ return obvK; },
      get ofN(){ return ofN; },
      get okK(){ return okK; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onV5(){ return onV5; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get oneV(){ return oneV; },
      get opp5(){ return opp5; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get over2(){ return over2; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pBtn(){ return pBtn; },
      get pId(){ return pId; },
      get pN(){ return pN; },
      get pQ(){ return pQ; },
      get pTxt(){ return pTxt; },
      get pW(){ return pW; },
      get packV(){ return packV; },
      get paint2Card(){ return paint2Card; },
      get paintW(){ return paintW; },
      get pairs3(){ return pairs3; },
      get pairsOf(){ return pairsOf; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get phr(){ return phr; },
      get pick(){ return pick; },
      get pics2(){ return pics2; },
      get pilR(){ return pilR; },
      get pillS(){ return pillS; },
      get pillV(){ return pillV; },
      get pinS2(){ return pinS2; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pplS(){ return pplS; },
      get press1Card(){ return press1Card; },
      get press5Card(){ return press5Card; },
      get primeQ(){ return primeQ; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rCard(){ return rCard; },
      get rankP(){ return rankP; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get reg5(){ return reg5; },
      get reg5L(){ return reg5L; },
      get regD(){ return regD; },
      get relT(){ return relT; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rlN(){ return rlN; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rrH(){ return rrH; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get sameG(){ return sameG; },
      get sameP(){ return sameP; },
      get save(){ return save; },
      get say5(){ return say5; },
      get sayB(){ return sayB; },
      get sayG(){ return sayG; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene3L(){ return scene3L; },
      get scene3p(){ return scene3p; },
      get scene3t(){ return scene3t; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scr4(){ return scr4; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get set5(){ return set5; },
      get setB(){ return setB; },
      get setChips(){ return setChips; },
      get setH(){ return setH; },
      get setLine(){ return setLine; },
      get setTab(){ return setTab; },
      get shW(){ return shW; },
      get shapeV(){ return shapeV; },
      get shapesP(){ return shapesP; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get slotV(){ return slotV; },
      get slotsOf(){ return slotsOf; },
      get sntG(){ return sntG; },
      get sqrQ(){ return sqrQ; },
      get squareG(){ return squareG; },
      get stF(){ return stF; },
      get stPplS(){ return stPplS; },
      get stageS(){ return stageS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps3p(){ return steps3p; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get sumW(){ return sumW; },
      get sw(){ return sw; },
      get tN(){ return tN; },
      get tabP(){ return tabP; },
      get tabPic(){ return tabPic; },
      get tabS(){ return tabS; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get thN(){ return thN; },
      get thW(){ return thW; },
      get thgs(){ return thgs; },
      get tickH(){ return tickH; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tit2(){ return tit2; },
      get tix(){ return tix; },
      get tixF(){ return tixF; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tot3(){ return tot3; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get twin5(){ return twin5; },
      get two2(){ return two2; },
      get twoO(){ return twoO; },
      get twoP(){ return twoP; },
      get twoS(){ return twoS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upAt1(){ return upAt1; },
      get upAt5(){ return upAt5; },
      get upN(){ return upN; },
      get uw(){ return uw; },
      get valS(){ return valS; },
      get ven5(){ return ven5; },
      get venT(){ return venT; },
      get vennP(){ return vennP; },
      get vennPic(){ return vennPic; },
      get vennS(){ return vennS; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get w5(){ return w5; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get want5(){ return want5; },
      get wd1(){ return wd1; },
      get who4(){ return who4; },
      get wholeS(){ return wholeS; },
      get why1(){ return why1; },
      get whyW(){ return whyW; },
      get winN(){ return winN; },
      get winT(){ return winT; },
      get wrongG(){ return wrongG; },
      get yourT(){ return yourT; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const VD = ENG.vd, SP = ENG.sp, TO = ENG.to, WI = ENG.wi, SW = ENG.sw, CHX = SP || TO || WI || SW || VD;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => glueP(NB0(String(t))).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, "");   /* 1/5, not 15 */
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = plainT(x); if(seen.has(k)) return false; seen.add(k); return true; }); };
const PEOPLE = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const X_ = LV("x"), Y_ = LV("y"), M_ = LV("m"), C_ = LV("c");
const NW = s => `<span class="nw">${s}</span>`;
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
  S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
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
  } catch(e){ if(window.__PBQ_DEBUG__) console.error(e); out = ""; }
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation." };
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
  S.set.tab = mq.tab; Object.assign(S.set, SETQ, set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:{} });
  E0.buildSteps(); const st = E0.ST.slice(), R = S.R;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, ks); Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep); picDirty = true;
  return { st, R, get:id => st.find(s => s.id === id) };
}
/* one of the tool's own questions as a choice */
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => c.toUpperCase()).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: exact numbers, the pictures on a card (a
   bar cut into parts, a number line, a rectangle on squares), and the
   words. A number is { k, …, q:{ n, d, v } }, kept the way it is written
   (tools/relate/parts.js): FN(3, 4) · MN(1, 1, 2) · DN("0.45") · PCN("45")
   · RN("0.", "3").
   ===================================================================== */
const FX = CHX;
const { lcm, HC, facs, partN, pN, an, cmpQ, fH, mxH, FN, MN, DN, RN, PCN, nmT, nmH, decOf, decT, dotH, N_ } = FX, gcdF = ENG.bits.gcd;
const COLF = { a:"#1d4ed8", aF:"#bfdbfe", b:"#c2410c", bF:"#fed7aa", t:"#0f766e", tF:"#99f6e4", p:"#6d28d9", pF:"#ddd6fe", ok:"#15803d", okF:"#bbf7d0", bad:"#dc2626", badF:"#fecaca", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569", grid:"#cbd5e1" };
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = () => Math.random() < .5;
/* exact arithmetic */
const Rq = (n, d) => rat(n, d == null ? 1 : d), rAdd = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d), rSub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d), rMul = (a, b) => rat(a.n * b.n, a.d * b.d), rDiv = (a, b) => rat(a.n * b.d, a.d * b.n), floQ = r => Math.floor(r.n / r.d + 1e-12), frcQ = r => rSub(r, Rq(floQ(r))), sameQ = (a, b) => a.n === b.n && a.d === b.d, qOf = t => N_(t).q, prop = (n, d) => gcdF(n, d) === 1;
/* a full stop, a comma or a question mark stays on the line of the fraction before it */
const FRP = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, FRSTOP = new RegExp(`((?:<span class="nw">(?:[^<]|${FRP}|<span class="rd">[^<]*</span>)*</span>)|${FRP})([.,?;:]+)`, "g");
function glueP(s){ return String(s).replace(FRSTOP, '<span class="nb">$1$2</span>'); }
/* a value as a whole number, a fraction or a mixed number · as a decimal */
const vH = r => { const h = mxH(r.n, r.d); return r.d > 1 && Math.abs(r.n) > r.d ? `<span class="nw">${h}</span>` : h; }, dH = r => `<span class="nw">${dotH(decT(r))}</span>`, wH = (w, n, d) => n ? `<span class="nw">${w ? vs(w) : ""}${FR(n, d)}</span>` : vs(w), wS = (w, n, d) => n ? w ? `${w} ${n}/${d}` : `${n}/${d}` : String(w), nH = t => nmH(N_(t));
const j3 = (a, op, b) => `<span class="nw">${a} ${op} ${b}</span>`, decOK = (r, k) => { const D = decOf(r); return !D.rep && D.s.length <= (k || 3); };
/* a proper fraction in its simplest form */
const frR = (lo, hi, ok) => { for(let i = 0; i < 4000; i++){ const d = rnd(lo, hi), n = rnd(1, d - 1); if(prop(n, d) && (!ok || ok(n, d))) return [n, d]; } return [1, 2]; };
/* words */
const plainM = h => plainT(String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^")).replace(/\s/g, "");
const listOr = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " or " + L[L.length - 1], partsW = d => partN(d, 2), isA = n => n === 1 ? "is" : "are", SAYS = (who, h) => `${who} says: “${h}”`;
/* a fraction with a box in it, for the words of an answer */
const FRB = (top, bot) => `<span class="fr frT0"><span class="fn">${top}</span><span class="fd">${bot}</span></span>`;

/* ---------- fields and choices ---------- */
/* a fraction, a mixed number or a whole number, in three boxes. ans: an exact value. o: den (it has to be in these parts), mixd (as a mixed number), simp (in simplest form), slips [[value, message], …] */
const Fq = (ans, o) => { o = o || {}; const z = Object.assign({ fr:true, al:"Your answer" }, o); z.slips = (o.slips || []).filter(Boolean).map(([x, m]) => ({ x:typeof x === "number" ? x : x.v, msg:m })).filter(s => isFinite(s.x) && Math.abs(s.x - ans.v) > 1e-9); return F(ans.v, z); };
/* a number; slips as [[value, message], …] */
const Fn = (ans, o, L) => F(ans, Object.assign({ al:"Your answer", slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
/* a line of a form: a choice, the right one first · yes or no · a number · a fraction */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
/* choices that keep their order: L = [[words, why not]…], ok which one is right */
const rowOrd = (lab, L, ok) => ({ lab, opts:L.map((z, i) => ["abcdef"[i], z[0]]), ans:"abcdef"[ok], whys:Object.fromEntries(L.map((z, i) => ["abcdef"[i], z[1] || null])) });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* somebody says something that isn’t right: what went wrong? z: { q, L:[[right reason], [wrong, why]…], w, pic, mq… } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; return MC(Object.assign({ cat, key:"m" + k, q:`${CLAIM(pick(PEOPLE), z.q)}That isn’t right. What went wrong?`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* statements: is it always true, sometimes true or never true? B[l] = [[words, "a" | "s" | "n"], …] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers of your own." }, o), L.map(z => [z[0], z[1]]), AS_N); };

/* ---------- a number written in a picture: its middle at (x, y) ---------- */
const chW = (t, fs) => [...String(t)].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === "%" ? .85 : c === " " ? .28 : /[−+=<>×÷]/.test(c) ? .62 : /[ilj]/.test(c) ? .3 : /[mwMW]/.test(c) ? .86 : .56), 0) * fs;
const txG = (x, y, t, fs, c, a, cls) => `<text x="${f1n(x)}" y="${f1n(y)}" font-size="${f1n(fs)}" text-anchor="${a || "middle"}" fill="${c || COLF.ink}"${cls ? ` class="${cls}"` : ""}>${t}</text>`;
function numW(z, fs){ if(z.k === "t") return chW(z.t, fs * .8); const s = z.neg || z.k === "f" && z.n < 0 ? chW(MINUS, fs) : 0, fw = (n, d, f) => Math.max(chW(n, f), chW(d, f)) + f * .3; return z.k === "f" ? s + fw(Math.abs(z.n), z.d, fs * .82) : z.k === "m" ? s + chW(z.w, fs) + fs * .08 + fw(z.n, z.d, fs * .74) : chW(nmT(z).replace(/\u0307/g, ""), fs); }
function numG(x, y, z, fs, c, halo){
  if(z.k === "t") return txG(x, y + fs * .28, z.t, fs * .8, c, "middle", "ui");
  const W = numW(z, fs), neg = z.neg || z.k === "f" && z.n < 0, H = halo ? "halo" : ""; let x0 = x - W / 2, h = "";
  const stack = (xa, n, d, f) => { const w = Math.max(chW(n, f), chW(d, f)) + f * .3, m = xa + w / 2; return txG(m, y - f * .28, n, f, c, "middle", H) + txG(m, y + f * .98, d, f, c, "middle", H) + `<line x1="${f1n(xa + 1)}" x2="${f1n(xa + w - 1)}" y1="${f1n(y)}" y2="${f1n(y)}" stroke="${c || COLF.ink}" stroke-width="${f1n(Math.max(1.4, f * .085))}"/>`; };
  if(z.k === "f" || z.k === "m"){ if(neg){ h += txG(x0, y + fs * .34, MINUS, fs, c, "start", H); x0 += chW(MINUS, fs); } if(z.k === "m"){ h += txG(x0, y + fs * .34, z.w, fs, c, "start", H); x0 += chW(z.w, fs) + fs * .08; } return h + stack(x0, Math.abs(z.n), z.d, fs * (z.k === "m" ? .74 : .82)); }
  const t = nmT(z), clean = t.replace(/\u0307/g, ""); h += txG(x, y + fs * .34, clean, fs, c, "middle", H); let i = 0; for(const ch of t){ if(ch === "\u0307"){ const cx = x - W / 2 + chW(clean.slice(0, i - 1), fs) + chW(clean[i - 1], fs) / 2; h += `<circle cx="${f1n(cx)}" cy="${f1n(y - fs * .5)}" r="${f1n(fs * .075)}" fill="${c || COLF.ink}"/>`; } else i++; } return h;
}
const svgQ = (W, H, h, cls, aria, a) => `<svg class="pcPic fqP ${cls || ""}" viewBox="0 0 ${f1n(W)} ${f1n(H)}" role="img" aria-label="${esc(aria || "A picture for this question")}"${a || ""}>${h}</svg>`;

/* ---------- bars. Each: { n of d shaded, W wholes, c, f colours, lab (a number or words in front), g groups of g marked, no: not shaded, on: [parts shaded] } ---------- */
let CLIP = 0;
function barG(x, y, w, h, b){
  const W = b.W || 1, gap = W > 1 ? Math.min(14, w * .025) : 0, uw = (w - gap * (W - 1)) / W, pw = uw / b.d, c = b.c || COLF.a, f = b.f || COLF.aF; let s = "";
  for(let k = 0; k < W; k++){ const X = x + k * (uw + gap); s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="#fff"/>`;
    const a = b.on ? null : Math.max(0, Math.min(b.d, b.n - k * b.d)); if(b.on) upTo(b.d).forEach(i => { if(b.on.includes(k * b.d + i)) s += `<rect x="${f1n(X + i * pw)}" y="${f1n(y)}" width="${f1n(pw)}" height="${f1n(h)}" fill="${f}"/>`; }); else if(!b.no && a) s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(a * pw)}" height="${f1n(h)}" fill="${f}"/>`;
    for(let i = 1; i < b.d; i++){ const g = b.g && i % b.g === 0; s += `<line x1="${f1n(X + i * pw)}" x2="${f1n(X + i * pw)}" y1="${f1n(y)}" y2="${f1n(y + h)}" stroke="${g ? COLF.ink : c}" stroke-width="${g ? 2.6 : pw < 9 ? .9 : 1.5}"/>`; }
    s += `<rect x="${f1n(X)}" y="${f1n(y)}" width="${f1n(uw)}" height="${f1n(h)}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; }
  return s;
}
function barsQ(L, o){
  o = o || {}; const W = o.W || 440, h = o.h || (L.length > 2 ? 34 : L.length > 1 ? 44 : 54), gy = o.gap || 16, lw = o.lw != null ? o.lw : L.some(b => b.lab) ? Math.max(...L.map(b => b.lab ? typeof b.lab === "string" ? chW(b.lab, 15) + 14 : numW(b.lab, 22) + 16 : 0)) : 4; let y = 8, s = "";
  L.forEach(b => { if(b.lab) s += typeof b.lab === "string" ? txG(lw - 10, y + h / 2 + 5, b.lab, 15, COLF.mut, "end", "ui") : numG(lw / 2 - 2, y + h / 2, b.lab, 22, b.c || COLF.ink); s += barG(lw, y, W - lw - 4, h, b); if(b.under) s += txG(lw + (W - lw) / 2, y + h + 17, b.under, 14, COLF.mut, "middle", "ui"); y += h + gy + (b.under ? 14 : 0); });
  return svgQ(W, y - gy + 8, s, "barsP", o.aria);
}
/* ---------- a number line. o: { a, b, small, big:[values], lab(v), at:[[value, words or a number, colour]], arrow:[value] } ---------- */
function lineG(o, W, y){
  const x0 = 22, x1 = W - 22, X = v => x0 + (v - o.a) / (o.b - o.a) * (x1 - x0), V = x => o.a + (x - x0) / (x1 - x0) * (o.b - o.a); let s = `<line x1="${x0 - 12}" x2="${x1 + 12}" y1="${y}" y2="${y}" stroke="${COLF.line}" stroke-width="3" stroke-linecap="round"/>`;
  if(o.small) for(let i = Math.ceil(o.a / o.small - 1e-6); i * o.small <= o.b + 1e-6; i++) s += `<line x1="${f1n(X(i * o.small))}" x2="${f1n(X(i * o.small))}" y1="${y - 7}" y2="${y + 7}" stroke="${COLF.mut}" stroke-width="1.6"/>`;
  (o.big || upTo(Math.round(o.b - o.a) + 1).map(i => o.a + i)).forEach(v => { s += `<line x1="${f1n(X(v))}" x2="${f1n(X(v))}" y1="${y - 11}" y2="${y + 11}" stroke="${COLF.line}" stroke-width="2.8"/>`; const t = o.lab ? o.lab(v) : vs(v, 3); s += typeof t === "string" ? txG(X(v), y + 30, t, 17, COLF.mut) : numG(X(v), y + 33, t, 17, COLF.mut); });
  return { X, V, s };
}
function lineQ(o){
  const W = o.W || 460, up = (o.at || []).length ? 62 : o.arrow ? 46 : 18, y = up, g = lineG(o, W, y); let s = g.s;
  (o.arrow || []).forEach((v, i) => { const x = g.X(v), c = i ? COLF.b : COLF.p; s += `<path d="M${f1n(x)} ${y - 10}l-8 -13h5v-17h6v17h5z" fill="${c}"/>`; });
  (o.at || []).forEach(([v, t, c]) => { const x = g.X(v); s += `<line x1="${f1n(x)}" x2="${f1n(x)}" y1="${y - 4}" y2="${y - 26}" stroke="${c || COLF.a}" stroke-width="2.4"/><circle cx="${f1n(x)}" cy="${y}" r="5.5" fill="${c || COLF.a}" stroke="#fff" stroke-width="1.6"/>` + (typeof t === "string" ? txG(x, y - 32, t, 18, c || COLF.a) : numG(x, y - 42, t, 19, c || COLF.a)); });
  return svgQ(W, y + 46, s, "lineP", o.aria || "A number line");
}
/* ---------- a rectangle on squares: da rows and db columns in one whole square, H whole squares down and V across, na rows of nb shaded. o.cut: cut at the whole numbers; o.lab: [down, across]; o.hot: [a, b], pink from row a and column b on ---------- */
function rectG(o, x, y, u){
  const { da, db, na, nb } = o, H = o.H || Math.ceil(na / da), V = o.V || Math.ceil(nb / db), w = V * u, h = H * u, px = u / db, py = u / da; let s = `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${f1n(h)}" fill="#fff"/>`;
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="${COLF.aF}"/>`;
  if(o.hot){ const [a0, b0] = o.hot; s += `<rect x="${f1n(x + b0 * px)}" y="${f1n(y + a0 * py)}" width="${f1n((nb - b0) * px)}" height="${f1n((na - a0) * py)}" fill="#fbcfe8"/>`; }
  const L = (x1, y1, x2, y2, c, k, d) => `<line x1="${f1n(x1)}" y1="${f1n(y1)}" x2="${f1n(x2)}" y2="${f1n(y2)}" stroke="${c}" stroke-width="${k}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  if(!o.bare){ for(let i = 1; i < V * db; i++) if(i % db) s += L(x + i * px, y, x + i * px, y + h, "#93a4ba", px < 9 ? .7 : 1.1); for(let j = 1; j < H * da; j++) if(j % da) s += L(x, y + j * py, x + w, y + j * py, "#93a4ba", py < 9 ? .7 : 1.1); }
  for(let i = 0; i <= V; i++) s += L(x + i * u, y, x + i * u, y + h, COLF.line, 2.2, o.bare && i && i < V ? "6 4" : ""); for(let j = 0; j <= H; j++) s += L(x, y + j * u, x + w, y + j * u, COLF.line, 2.2, o.bare && j && j < H ? "6 4" : "");
  if(!o.no) s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(nb * px)}" height="${f1n(na * py)}" fill="none" stroke="${COLF.a}" stroke-width="3"/>`;
  return { s, w, h };
}
function rectQ(o){
  const H = o.H || Math.ceil(o.na / o.da), V = o.V || Math.ceil(o.nb / o.db), u = o.u || Math.min(190, 380 / V, 230 / H), lx = o.lab ? 54 : 6, ly = o.lab ? 40 : 6, g = rectG(Object.assign({}, o, { H, V }), lx, ly, u); let s = g.s;
  if(o.lab){ const [a, b] = o.lab, sa = a.q.v * u, sb = b.q.v * u; s += numG(lx - 24, ly + sa / 2, a, 21, COLF.a) + numG(lx + sb / 2, ly - 20, b, 21, COLF.a); }
  if(o.in) o.in.forEach(([a, b, t, c]) => { s += typeof t === "string" ? txG(lx + b * u, ly + a * u + 7, t, 21, c || COLF.p) : numG(lx + b * u, ly + a * u, t, 19, c || COLF.p); });
  return svgQ(lx + g.w + 8, ly + g.h + 8, s, "rectP", o.aria || "A rectangle on squares");
}
/* ---------- a hundred square with so many hundredths shaded, a column at a time ---------- */
function hundQ(L){ const u = 150, gap = 40; let s = ""; L.forEach((z, k) => { const x = 6 + k * (u + gap), c = u / 10; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="#fff"/>`; const full = Math.floor(z.n / 10), r = z.n % 10; if(full) s += `<rect x="${x}" y="6" width="${full * c}" height="${u}" fill="${z.f || COLF.aF}"/>`; if(r) s += `<rect x="${x + full * c}" y="6" width="${c}" height="${r * c}" fill="${z.f || COLF.aF}"/>`; for(let i = 1; i < 10; i++) s += `<path d="M${x + i * c} 6v${u}M${x} ${6 + i * c}h${u}" stroke="#93a4ba" stroke-width="1"/>`; s += `<rect x="${x}" y="6" width="${u}" height="${u}" fill="none" stroke="${COLF.line}" stroke-width="2.2"/>`; if(z.lab) s += txG(x + u / 2, u + 26, z.lab, 16, COLF.mut, "middle", "ui"); }); return svgQ(12 + L.length * u + (L.length - 1) * gap, u + 34, s, "hundP", "Squares cut into hundredths"); }
/* ---------- an addition pyramid: each brick is the sum of the two under it. rows from the top, null for an empty brick, "?" for the one to find ---------- */
function pyrQ(R){ const bw = 104, bh = 52, W = R.length * (bw + 6) + 10; let s = ""; R.forEach((r, i) => { const x0 = (W - r.length * (bw + 6) + 6) / 2, y = 6 + i * (bh + 6); r.forEach((z, j) => { const x = x0 + j * (bw + 6), qm = z === "?"; s += `<rect x="${f1n(x)}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${qm ? "#fdf2f8" : z ? "#eff6ff" : "#fff"}" stroke="${qm ? "#db2777" : COLF.soft}" stroke-width="${qm ? 2.6 : 1.8}"${z || qm ? "" : ' stroke-dasharray="6 4"'}/>` + (qm ? txG(x + bw / 2, y + bh / 2 + 9, "?", 27, "#db2777") : z ? numG(x + bw / 2, y + bh / 2, z, 24, COLF.ink) : ""); }); }); return svgQ(W, 6 + R.length * (bh + 6) + 2, s, "pyrP", "A pyramid of bricks"); }
/* what a calculator shows */
const calcScr = (top, res) => `<span class="cscr"><span>${top}</span><b>${res}</b></span>`;
/* the boards of the four tools, in the parts a question uses */
/* the four teaching tools, as the model’s panel names them */
const VIEW = {};
/* =====================================================================
   A FRACTION IN ITS OWN BOXES: the whole number, the top and the bottom.
   What is typed is kept as one string, "2 3/4", and read by readNum. A
   whole answer can be typed in the first box as well (2 3/4, 2.75).
   ===================================================================== */
const frOf = raw => { const t = String(raw == null ? "" : raw), m = /^(.*?)(?:\s|^)([^\s/]*)\/([^\s/]*)$/.exec(t); return m ? { w:m[1].trim(), n:m[2], d:m[3] } : { w:t, n:"", d:"" }; };
const frJ = p => p.n || p.d ? `${p.w} ${p.n}/${p.d}`.trim() : p.w;
function frBox(s, i, lock, m){
  const f = s.fields[i], v = frOf(s.vals[i]), al = esc(f.al || "Your answer"), one = (k, x, c, lab) => `<input class="cell ans ${c}${m || ""}" data-fr="${i}" data-p="${k}" inputmode="${k === "w" ? "decimal" : "numeric"}" maxlength="${k === "w" ? 9 : 4}" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(x)}"${lock ? " readonly" : ""} aria-label="${al}: ${lab}">`;
  return `<span class="frI${lock ? " done" : ""}">${f.noW ? "" : one("w", v.w, "frW", "the whole number")}<span class="frS">${one("n", v.n, "frN", "the top number")}<i class="frL"></i>${one("d", v.d, "frD", "the bottom number")}</span></span>`;
}
function bindFr(card, it, s){
  const sel = i => [...card.querySelectorAll(`[data-fr="${i}"]`)], put = i => { const p = { w:"", n:"", d:"" }; sel(i).forEach(e => { p[e.dataset.p] = e.value.trim(); }); s.vals[i] = frJ(p); };
  card.querySelectorAll("[data-fr]:not([readonly])").forEach(inp => {
    const i = +inp.dataset.fr, k = inp.dataset.p, go = z => { const e = sel(i).find(x => x.dataset.p === z); if(e){ e.focus(); e.select(); } return !!e; };
    inp.addEventListener("focus", () => { lastInput = sel(i)[0]; Calc.paint(); if(inp.classList.contains("wrong")) setTimeout(() => { if(document.activeElement === inp) inp.select(); }, 0); });
    inp.addEventListener("input", () => { put(i); sel(i).forEach(e => e.classList.remove("right", "wrong")); });
    inp.addEventListener("keydown", e => {
      const a0 = inp.selectionStart === 0 && inp.selectionEnd === 0, aZ = inp.selectionStart === inp.value.length;
      if(e.key === "/" && k === "n" || e.key === "ArrowDown" && k === "n" || e.key === " " && k === "n"){ e.preventDefault(); go("d"); }
      else if(e.key === "ArrowUp" && k === "d"){ e.preventDefault(); go("n"); }
      else if((e.key === " " || e.key === "ArrowRight" && aZ) && k === "w"){ e.preventDefault(); go("n"); }
      else if(e.key === "/" && k === "w"){ e.preventDefault(); const t = inp.value.trim().split(/\s+/), n = sel(i).find(x => x.dataset.p === "n"); if(n && !n.value){ n.value = t.pop() || ""; inp.value = t.join(" "); put(i); } go("d"); }
      else if(e.key === "ArrowLeft" && a0 && k !== "w"){ e.preventDefault(); go("w"); }
      else if(e.key === "Backspace" && !inp.value && k !== "w"){ e.preventDefault(); go(k === "d" ? "n" : "w"); }
      else if(e.key === "Enter"){ e.preventDefault(); if(isDone(s)){ next(); return; } if(k === "n" && inp.value && !(sel(i).find(x => x.dataset.p === "d") || {}).value){ go("d"); return; } nextBox(card, s, inp); }
    });
  });
}
/* Enter: on to the next empty box, or check */
function nextBox(card, s, inp){ const A = [...card.querySelectorAll("input:not([readonly])")], ix = e => +(e.dataset.fr != null ? e.dataset.fr : e.dataset.v), me = ix(inp), ne = A.slice(A.indexOf(inp) + 1).find(e => ix(e) !== me && empty(s.vals[ix(e)])); if(ne) ne.focus(); else check(); }
/* =====================================================================
   MARKING A FRACTION. The same amount written another way is right, unless
   the question says how to write it; then it is a nudge, which is free.
   ===================================================================== */
function markF(f, raw){
  if(!f.fr && !f.test) return markNum(f, raw);
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const t = String(raw).trim(); if(/(^|\s)\//.test(t) || /\/$/.test(t)) return { invalid:"A fraction needs a number on the top and one on the bottom." };
  const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0: you can’t cut a whole into no parts." : f.fr ? "Type a whole number, a top and a bottom. Leave out what you don’t need." : PARSE_MSG[r.err] || PARSE_MSG.num };
  const two = /\s\d+\/\d+$/.test(t), pt = two ? +t.match(/\s(\d+)\/(\d+)$/)[1] / +t.match(/\/(\d+)$/)[1] : 0;
  if(f.test){ const z = f.test(r, t); if(z === true) return { ok:true }; return z && z.nudge ? { nudge:z.nudge } : z && z.invalid ? { invalid:z.invalid } : { ok:false, why:z || null }; }
  if(eqv(r.x, f.ans)){
    if(f.den && !(r.frac && r.fd === f.den)) return { nudge:f.denN || `That is the same amount. Now write it in ${partsW(f.den)}.` };
    if(two && pt >= 1) return { nudge:"That is the right amount, but the fraction part makes another whole. Put it with the wholes." };
    if(f.mixd && r.frac && !two && Math.abs(r.fn) > r.fd) return { nudge:"That is the same amount. Now write it as a mixed number." };
    if(f.imp && !(r.frac && !two)) return { nudge:"That is the same amount. Now write it with no whole number in front." };
    if(f.simp && r.frac && (gcdQ(r.fn, r.fd) > 1)) return { nudge:"That is the same amount. Now write it in its simplest form." };
    return { ok:true };
  }
  if(!r.frac && r.dpW >= 1 && Math.abs(r.x - f.ans) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. A fraction is exact: write it as a fraction." };
  const sl = (f.slips || []).find(o => Math.abs(r.x - o.x) <= 1e-6 * Math.max(1, Math.abs(o.x))); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
/* numbers that a student finds: they are tested together. chk([{ x, frac, fn, fd, raw }]) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const t = String(raw).trim(); if(f.fr && (/(^|\s)\//.test(t) || /\/$/.test(t))) return { invalid:"A fraction needs a number on the top and one on the bottom." }; const r = readNum(t); if(r.err) return { invalid:r.err === "zero" ? "The bottom of a fraction can’t be 0." : "Type a number in every box." }; return Object.assign({ raw:t, two:/\s\d+\/\d+$/.test(t) }, r); });
  const bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* =====================================================================
   AN ANSWER THAT IS MADE (bd): one board, four ways
     bar   shade the parts of a bar: click them, or press and slide
     line  put numbers on a number line
     ord   click cards in order, the smallest first
     rect  drag the corner of a rectangle on squares
   What is made is tested (chk), never compared with ours. sol is one that
   works, shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"", W:460 }, z))), s = it.steps[0]; if(s.mode === "bar") s.on = (s.on0 || []).slice(); if(s.mode === "line") s.at = fixAt(s); if(s.mode === "ord") s.seq = []; if(s.mode === "rect") s.R = s.R0 ? s.R0.slice() : [1, 1]; s.sel1 = null; it.calc = false; return it; };
/* numbers that are on the line already, and stay there (fix) */
const fixAt = s => s.X.map((z, i) => s.fix && s.fix[i] != null ? s.fix[i] : null), isFx = (s, i) => !!(s.fix && s.fix[i] != null), nT = z => z.k === "t" ? z.t : nmT(z);
const barB = s => { const W = s.wh || 1, gap = W > 1 ? 14 : 0, x = 8, w = (s.W - 16 - gap * (W - 1)) / W, N = s.d * W, rows = 1; return { W, gap, x, y:14, w, h:74, pw:w / s.d, N, H:102, xy:i => { const k = Math.floor(i / s.d); return [x + k * (w + gap) + (i % s.d) * (w / s.d), 14]; }, rows }; };
const lineB = s => { const y = 150, H = 196, x0 = 30, x1 = s.W - 30, X = v => x0 + (v - s.a) / (s.b - s.a) * (x1 - x0), V = x => s.a + (x - x0) / (x1 - x0) * (s.b - s.a); return { y, H, x0, x1, X, V, tray:i => [s.W * (i + 1) / (s.X.length + 1), 30] }; };
/* where the labels stand: on the line under their numbers, and higher when they would cover each other */
function lineSpots(s, at){ const g = lineB(s), P = s.X.map((z, i) => ({ i, on:at[i] != null, x:at[i] == null ? g.tray(i)[0] : g.X(at[i]), y:30, w:numW(z, 21) + 18 })), L = P.filter(p => p.on).sort((a, b) => a.x - b.x), rows = [[], []]; L.forEach(p => { const cx = clamp(p.x, p.w / 2 + 3, s.W - p.w / 2 - 3); let r = rows.findIndex(R => R.every(q => Math.abs(q.cx - cx) > (q.w + p.w) / 2 + 4)); if(r < 0) r = 1; p.cx = cx; p.y = r ? 78 - 21 : 110 - 5; p.r = r; rows[r].push(p); }); P.forEach(p => { if(!p.on) p.cx = p.x; }); return P; }
const pillG = (p, z, c, sel, fx) => `<g${fx ? "" : ` class="bdH" data-h="${p.i}" tabindex="0" role="slider"`} aria-label="${esc(nT(z))}" transform="translate(${f1n(p.cx)} ${f1n(p.y)})"><rect x="${f1n(-p.w / 2)}" y="-20" width="${f1n(p.w)}" height="40" rx="11" fill="${c[1]}" stroke="${c[0]}" stroke-width="${sel ? 3.4 : 2.2}"/>${numG(0, 0, z, 21, c[0])}</g>`;
const GCOL = ["#475569", "#f1f5f9"], PCOL = [["#1d4ed8", "#eff6ff"], ["#c2410c", "#fff7ed"], ["#6d28d9", "#f5f3ff"], ["#0f766e", "#f0fdfa"]];
function bdG(s){
  const done = isDone(s), ok = !!s.last; let h = "";
  if(s.mode === "bar"){ const g = barB(s), on = done && !ok ? s.sol : s.on, c = done ? [COLF.ok, COLF.okF] : s.mk ? [COLF.bad, COLF.badF] : [COLF.a, COLF.aF];
    for(let k = 0; k < g.W; k++) h += `<rect x="${f1n(g.x + k * (g.w + g.gap))}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" fill="#fff"/>`;
    upTo(g.N).forEach(i => { const [x, y] = g.xy(i); h += `<rect class="bdP" data-i="${i}" x="${f1n(x)}" y="${y}" width="${f1n(g.pw)}" height="${g.h}" fill="${on.includes(i) ? c[1] : "#fff"}"/>`; });
    for(let k = 0; k < g.W; k++){ const X = g.x + k * (g.w + g.gap); for(let i = 1; i < s.d; i++){ const G2 = s.g && i % s.g === 0; h += `<line x1="${f1n(X + i * g.pw)}" x2="${f1n(X + i * g.pw)}" y1="${g.y}" y2="${g.y + g.h}" stroke="${G2 ? COLF.ink : c[0]}" stroke-width="${G2 ? 3 : 1.5}"/>`; } h += `<rect x="${f1n(X)}" y="${g.y}" width="${f1n(g.w)}" height="${g.h}" rx="3" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`; }
    if(s.cur != null && !done){ const [x, y] = g.xy(s.cur); h += `<rect x="${f1n(x + 2)}" y="${y + 2}" width="${f1n(g.pw - 4)}" height="${g.h - 4}" fill="none" stroke="#f59e0b" stroke-width="3"/>`; }
    return h; }
  if(s.mode === "line"){ const g = lineB(s), at = done && !ok ? s.X.map(z => z.q.v) : s.at; h += lineG({ a:s.a, b:s.b, small:s.small, big:s.big, lab:s.lab }, s.W, g.y).s.replace(/^/, "");
    lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false, c = done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4]; if(p.on) h += `<line x1="${f1n(p.x)}" x2="${f1n(p.x)}" y1="${f1n(p.y + 20)}" y2="${g.y}" stroke="${c[0]}" stroke-width="2.2"/><circle cx="${f1n(p.x)}" cy="${g.y}" r="6" fill="${c[0]}" stroke="#fff" stroke-width="1.8"/>`; }); lineSpots(s, at).forEach(p => { const z = s.X[p.i], bad = !done && s.mk && s.mk[p.i] === false; h += pillG(p, z, done ? [COLF.ok, "#f0fdf4"] : bad ? [COLF.bad, "#fef2f2"] : isFx(s, p.i) ? GCOL : PCOL[p.i % 4], s.sel1 === p.i, isFx(s, p.i)); });
    return h; }
  /* a rectangle */
  const u = rectB(s).u, R = done && !ok ? s.sol : s.R, B = rectB(s), g = rectG({ da:s.da, db:s.db, na:R[0], nb:R[1], H:s.H, V:s.V }, B.x, B.y, u); h += done || s.mk ? g.s.split(COLF.aF).join(done ? COLF.okF : COLF.badF).split(`stroke="${COLF.a}"`).join(`stroke="${done ? COLF.ok : COLF.bad}"`) : g.s;
  const L = [DN(dT3(R[0] / s.da)), DN(dT3(R[1] / s.db))], fm = s.fr ? [xq(rat(R[0], s.da)), xq(rat(R[1], s.db))] : L, cx = B.x + R[1] / s.db * u, cy = B.y + R[0] / s.da * u; h += numG(B.x - 27, B.y + (cy - B.y) / 2, fm[0], 19, done ? COLF.ok : COLF.a) + numG(B.x + (cx - B.x) / 2, B.y - (s.fr ? 27 : 18), fm[1], 19, done ? COLF.ok : COLF.a);
  if(!done) h += `<g class="bdH" data-h="0" tabindex="0" role="slider" aria-label="The corner of the rectangle. Use the arrow keys."><circle cx="${f1n(cx)}" cy="${f1n(cy)}" r="12" fill="${COLF.a}" stroke="#fff" stroke-width="3"/><path d="M${f1n(cx - 5)} ${f1n(cy + 1)}l5 5l5 -5M${f1n(cx + 1)} ${f1n(cy - 5)}l5 5" fill="none" stroke="#fff" stroke-width="0"/></g>`;
  return h;
}
const dT3 = v => String(r6(v)), xq = r => { const w = floQ(r), n = r.n - w * r.d; return r.d === 1 ? DN(String(r.n)) : w ? MN(w, n, r.d) : FN(r.n, r.d); };
const rectB = s => { const u = Math.min((s.W - 80) / s.V, 250 / s.H), w = u * s.V; return { u, x:Math.max(56, (s.W - w) / 2 + 16), y:s.fr ? 54 : 40, w, h:u * s.H, Ht:(s.fr ? 64 : 50) + u * s.H + 8 }; };
const bdH = s => s.mode === "bar" ? barB(s).H : s.mode === "line" ? lineB(s).H : rectB(s).Ht;
function bdMsg(s){
  if(s.say) return `<b class="nSay">${s.say}</b>`;
  if(s.mode === "bar") return s.on.length ? `<b>${s.on.length}</b> of the ${s.d * (s.wh || 1)} parts ${isA(s.on.length)} shaded.` : "Click the parts, or press and slide.";
  if(s.mode === "line"){ const k = s.at.filter(v => v == null).length; return k ? s.X.length === 1 || s.fix ? "Drag it onto the line." : `Drag ${k === s.X.length ? "each one" : k === 1 ? "the last one" : `the other ${wordN(k)}`} onto the line.` : "Drag one again to move it."; }
  if(s.mode === "rect") return s.ask || "Drag the corner.";
  return "";
}
/* cards in order: the ones not used yet, then the row they make */
function ordHTML(s){
  const done = isDone(s), ok = !!s.last, seq = done && !ok ? s.L.map((z, i) => i).sort((a, b) => s.L[a].q.v - s.L[b].q.v) : s.seq, C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(nmT(s.L[i]))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${nmH(s.L[i])}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${nmH(z)}</span>` : C(i)).join("")}</div>`}<div class="oR">${s.L.map((z, k) => (k ? `<span class="oS">${k < seq.length && sameQ(s.L[seq[k]].q, s.L[seq[k - 1]].q) && done ? "=" : "&lt;"}</span>` : "") + (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}</span>`)).join("")}</div>`;
}
const bdHTML = (it, s) => { const done = isDone(s); if(s.mode === "ord") return `<div class="plotQ ordQ${done ? " done" : ""}" id="ordQ">${ordHTML(s)}</div>`;
  return `<div class="plotQ bdQ m-${s.mode}${done ? " done" : ""}"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${s.W} ${f1n(bdH(s))}" role="group"${s.mode === "bar" && !done ? ' tabindex="0"' : ""} aria-label="${esc({ bar:"A bar to shade. Use the arrow keys and the space bar.", line:"A number line. Drag each number onto it, or use the arrow keys.", rect:"Squares. Drag the corner of the rectangle, or use the arrow keys." }[s.mode])}"><g id="bdG">${bdG(s)}</g>${done ? "" : `<rect id="bdHit" width="${s.W}" height="${f1n(bdH(s))}" fill="transparent"/>`}</svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${bdMsg(s)}</span>${s.mode === "rect" ? "" : `<button type="button" class="plotX" id="bdC">Clear</button>`}</div>`}</div>`; };
function bindBd(s){
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const svg = $("bdS"), G1 = $("bdG"), Ht = bdH(s); let D = null;
  const draw = keep => { G1.innerHTML = bdG(s); $("bdM").innerHTML = bdMsg(s); if(keep != null){ const e = G1.querySelector(`[data-h="${keep}"]`); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.W, r.height / Ht); return [(e.clientX - r.left - (r.width - s.W * z) / 2) / z, (e.clientY - r.top - (r.height - Ht * z) / 2) / z]; };
  const partAt = p => { const g = barB(s); if(p[1] < g.y - 6 || p[1] > g.y + g.h + 6) return null; for(let i = 0; i < g.N; i++){ const [x] = g.xy(i); if(p[0] >= x && p[0] < x + g.pw) return i; } return null; };
  const pillAt = p => { let b = null; lineSpots(s, s.at).forEach(q => { if(isFx(s, q.i)) return; const dx = Math.max(Math.abs(p[0] - q.cx) - q.w / 2, 0), dy = Math.max(Math.abs(p[1] - q.y) - 20, 0), d = Math.hypot(dx, dy); if(d < 14 && (!b || d < b[1])) b = [q.i, d]; if(q.on){ const e = Math.hypot(p[0] - q.x, p[1] - lineB(s).y); if(e < 18 && (!b || e < b[1])) b = [q.i, e]; } }); return b ? b[0] : null; };
  const corner = () => { const B = rectB(s); return [B.x + s.R[1] / s.db * B.u, B.y + s.R[0] / s.da * B.u]; };
  const snapV = v => { const z = s.snap ? Math.round(v / s.snap) * s.snap : v; return r6(clamp(z, s.a, s.b)); };
  const setPart = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0) s.on.push(i); if(!on && k >= 0) s.on.splice(k, 1); };
  const grab = p => s.mode === "bar" ? partAt(p) : s.mode === "line" ? pillAt(p) : Math.hypot(p[0] - corner()[0], p[1] - corner()[1]) < 34 || inRect(p) ? 0 : null;
  const inRect = p => { const B = rectB(s); return p[0] > B.x - 4 && p[0] < B.x + B.w + 14 && p[1] > B.y - 4 && p[1] < B.y + B.h + 14; };
  svg.addEventListener("pointerdown", e => {
    if(e.button) return; const p = at(e), h = grab(p); if(h == null){ if(s.mode === "line" && s.sel1 != null && Math.abs(p[1] - lineB(s).y) < 46){ s.at[s.sel1] = snapV(lineB(s).V(p[0])); s.sel1 = null; s.mk = null; s.say = ""; draw(); } return; }
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} s.mk = null; s.say = "";
    if(s.mode === "bar"){ D = { on:!s.on.includes(h), last:h }; setPart(h, D.on); s.cur = null; draw(); }
    else if(s.mode === "line"){ const q = lineSpots(s, s.at)[h]; D = { h, dx:(s.at[h] == null ? q.cx : q.x) - p[0], from:p, mv:false }; svg.classList.add("drag"); }
    else { D = { h:0 }; svg.classList.add("drag"); toR(p); }
  });
  const toR = p => { const B = rectB(s), nb = clamp(Math.round((p[0] - B.x) / B.u * s.db), 1, s.V * s.db), na = clamp(Math.round((p[1] - B.y) / B.u * s.da), 1, s.H * s.da); if(na !== s.R[0] || nb !== s.R[1]){ s.R = [na, nb]; draw(); } };
  svg.addEventListener("pointermove", e => {
    const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = grab(p) != null ? s.mode === "bar" ? "pointer" : "grab" : ""; return; }
    if(s.mode === "bar"){ const i = partAt(p); if(i != null && i !== D.last){ const a = Math.min(i, D.last), b = Math.max(i, D.last); for(let k = a; k <= b; k++) setPart(k, D.on); D.last = i; draw(); } }
    else if(s.mode === "rect") toR(p);
    else { if(!D.mv && Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) < 6) return; D.mv = true; s.sel1 = null; const v = snapV(lineB(s).V(p[0] + D.dx)); if(v !== s.at[D.h]){ s.at[D.h] = v; draw(); } }
  });
  const up = () => { const d = D; D = null; svg.classList.remove("drag"); if(d && s.mode === "line" && !d.mv){ s.sel1 = s.sel1 === d.h ? null : d.h; s.say = s.sel1 == null ? "" : "Now click where it goes on the line."; draw(); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on something to move works the picture; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && grab(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => {
    const dir = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-1, ArrowDown:1 }[e.key]; s.say = "";
    if(s.mode === "bar"){ const N = s.d * (s.wh || 1); if(dir){ e.preventDefault(); s.cur = clamp((s.cur == null ? (dir > 0 ? -1 : 1) : s.cur) + dir, 0, N - 1); draw(); } else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; setPart(s.cur, !s.on.includes(s.cur)); draw(); } return; }
    const h = e.target.closest && e.target.closest("[data-h]"); if(!h || !dir) return; e.preventDefault(); s.mk = null;
    if(s.mode === "line"){ const i = +h.dataset.h; s.at[i] = snapV((s.at[i] == null ? (s.snap ? s.a : (s.a + s.b) / 2) : s.at[i]) + dir * (s.snap || (s.b - s.a) / 100)); draw(i); }
    else { const v = e.key === "ArrowUp" || e.key === "ArrowDown"; s.R = [clamp(s.R[0] + (v ? dir : 0), 1, s.H * s.da), clamp(s.R[1] + (v ? 0 : dir), 1, s.V * s.db)]; draw(0); }
  });
  if($("bdC")) $("bdC").addEventListener("click", () => { if(s.mode === "bar") s.on = []; else s.at = fixAt(s); s.sel1 = null; s.mk = null; s.say = ""; s.cur = null; draw(); });
}
function markBd(it, s){
  const bad = m => ({ ok:false, fix:`${m ? m + " " : ""}${s.why()}` });
  if(s.mode === "bar"){ if(!s.on.length) return { invalid:"Shade some parts first." }; const c = s.chk(s.on.length, s.on); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c); }
  if(s.mode === "line"){ if(s.at.some(v => v == null)) return { invalid:s.X.length === 1 || s.fix ? "Drag the marker onto the line first." : "Put every number on the line first." };
    const tol = s.tol || 1e-6, mk = s.X.map((z, i) => Math.abs(s.at[i] - z.q.v) <= tol + 1e-9), w = mk.indexOf(false); if(w < 0) return { ok:true }; s.mk = mk; const z = s.X[w], v = s.at[w]; return bad(s.whyX && s.whyX(w, v) || `${nmH(z)} is further to the ${v < z.q.v ? "right" : "left"}.`); }
  if(s.mode === "ord"){ if(s.seq.length < s.L.length) return { invalid:"Click every card, the smallest first." }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && cmpQ(sq[i - 1].q, z.q) > 0); if(k < 0) return { ok:true };
    const rv = sq.every((z, i) => !i || cmpQ(sq[i - 1].q, z.q) >= 0); if(rv) return { nudge:"That is from the largest to the smallest. Turn it round: the smallest goes first." }; s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`); }
  const [a, b] = s.R, c = s.chk(a, b); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; s.mk = 1; return bad(c);
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field && !r.field.fr) && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span>${f.fr ? frBox({ fields:s.rows.map(z => z.field), vals:s.vals }, i, lock, m) : `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="${f.neg ? "text" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">`}${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 18 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markF(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   PROBABILITY: what the papers share. A chance is an exact fraction, rat(n, d).
   Stage colours are the tools': the first go is blue, the second orange,
   the third purple. What wins is green.
   ===================================================================== */
const { coinH, dieH, figH } = CHX;
const KS = [["#1d4ed8", "#dbeafe"], ["#c2410c", "#ffedd5"], ["#6d28d9", "#ede9fe"]], KOK = ["#15803d", "#bbf7d0"], KBAD = ["#dc2626", "#fecaca"], KRED = ["#b91c1c", "#fca5a5"], KBLU = ["#1d4ed8", "#93c5fd"], KGRN = ["#15803d", "#86efac"], KGRY = ["#475569", "#f1f5f9"], KYEL = ["#a16207", "#fde68a"];
Object.assign(VIEW, { tw:"Two Shots", dr:"Does It Remember?", al:"At Least One", sn:"Stand-In" });
const P1 = rat(1, 1), nQ = a => rSub(P1, a), prodQ = L => L.reduce((a, b) => rMul(a, b), P1), sumQ = L => L.reduce((a, b) => rAdd(a, b), rat(0, 1)), powQ = (a, n) => prodQ(upTo(n).map(() => a));
/* a chance in words: f a fraction, d a decimal, p a percentage · cU2 as it is counted, 4/6 and not 2/3 */
const pcV = p => r6(p.v * 100), pcT = p => `${vs(pcV(p), 2)}%`, chT = (p, as) => as === "p" ? `<span class="nw">${pcT(p)}</span>` : as === "d" ? `<span class="nw">${vs(r6(p.v), 4)}</span>` : p.d === 1 ? String(p.n) : FR(p.n, p.d), chN = (p, as) => as === "p" ? PCN(vs(pcV(p), 2)) : as === "d" ? DN(String(r6(p.v))) : FN(p.n, p.d);
const cntF = (n, d) => { const p = rat(n, d); return `${FR(n, d)}${p.d !== d ? ` = ${p.d === 1 ? p.n : FR(p.n, p.d)}` : ""}`; }, abP = (v, k) => `${vs(rd(v * 100, k == null ? 1 : k), k == null ? 1 : k)}%`, exP = v => isInt(r6(v * 1000)), abD = v => `${(r6(v * 100) + 1e-9).toFixed(1)}%`, eqP = v => exP(v) ? `= ${NW(abP(v))}` : `≈ ${NW(abD(v))}`;
const ofS = (p, N) => `${chT(p)} of ${N}`, xL = L => NW(L.join(" × ")), aL = L => NW(L.join(" + ")), pplW = n => n === 1 ? "person" : "people", gosN = n => `${wordN(n)} go${n === 1 ? "" : "es"}`;
/* a chance to type. as: "f" in its boxes · "d" a decimal · "p" a percentage. dp: rounded to so many places. L: slips */
const slipQ = L => (L || []).filter(z => z && z[0] != null).map(z => [typeof z[0] === "number" ? z[0] : z[0].v, z[1]]);
function chF(p, as, L, o){
  const S = slipQ(L).filter(z => isFinite(z[0]) && Math.abs(z[0] - p.v) > 1e-9); o = o || {};
  if(as === "f") return Fq(p, Object.assign({ noW:true, slips:S, ch:true, al:"The chance" }, o));
  const k = as === "p" ? 100 : 1, dp = o.dp, right = dp == null ? r6(p.v * k) : rd(p.v * k, dp);
  return F(right, Object.assign({ al:as === "p" ? "The chance as a percentage" : "The chance", neg:true, slips:[], test:(r, raw) => {
    const pct = /%/.test(raw), v = pct ? r.x / 100 : as === "p" ? (r.frac ? r.x : r.x / 100) : r.x, off = r.frac ? 1e-9 : .5 * Math.pow(10, -(r.dpW + (pct || as === "p" ? 2 : 0))) + 1e-9;
    if(as === "p" && !pct && !r.frac && r.x <= 1 && Math.abs(r.x - p.v) < 5e-4 && p.v > .02) return { nudge:"That is the decimal. How many out of 100 is that?" };
    if(as === "d" && !pct && !r.frac && r.x > 1 && Math.abs(r.x / 100 - p.v) < 5e-3) return { nudge:"That is out of 100. Put a % sign after it, or write a decimal." };
    if(Math.abs(v - p.v) < 1e-9) return true;
    if(dp != null){ const w = pct || as === "p" ? v * 100 : v, q = pct && as !== "p" ? Math.max(0, dp - 2) : !pct && as === "p" && r.frac ? 9 : dp; const t = rd(p.v * (pct || as === "p" ? 100 : 1), q); if(Math.abs(w - t) < 1e-9 || Math.abs(rd(w, q) - t) < 1e-9 && r.dpW >= q) return true; if(Math.abs(v - p.v) <= off && r.dpW < q) return { nudge:`Nearly: give it to ${dpWord(q)}.` }; }
    else if(!r.frac && Math.abs(v - p.v) <= off && r.dpW) return { nudge:"That has been rounded. Give the exact chance." };
    const s = S.find(z => Math.abs(z[0] - v) <= Math.max(off, 1e-6)); if(s) return s[1]; return v > 1 + 1e-9 ? "A chance can’t be more than 1, or more than 100%." : null; } }, as === "p" ? { unit:"%" } : {}, o));
}
const rowCh = (lab, p, as, L, o, r) => rowF(lab, chF(p, as, L, o), r);

/* =====================================================================
   PICTURES
   ===================================================================== */
const plateG = (x, y, z, fs, c) => { const w = numW(z, fs) + 9, h = z.k === "f" ? fs * 2.1 : fs * 1.25; return `<rect x="${f1n(x - w / 2)}" y="${f1n(y - h / 2)}" width="${f1n(w)}" height="${f1n(h)}" rx="7" fill="#fff"/>${numG(x, y, z, fs, c)}`; };
const pillT = (x, y, t, K, fs, w) => { const W = Math.max(w || 0, chW(t, fs) + fs * 1.1), h = fs * 1.72; return `<rect x="${f1n(x - W / 2)}" y="${f1n(y - h / 2)}" width="${f1n(W)}" height="${f1n(h)}" rx="${f1n(h * .36)}" fill="${K[1]}" stroke="${K[0]}" stroke-width="2"/>${txG(x, y + fs * .35, t, fs, K[0], "middle", "ui")}`; };
const ctrG = (x, y, r, K, t) => `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${f1n(r)}" fill="${K[1]}" stroke="${K[0]}" stroke-width="2.4"/>${t == null || t === "" ? "" : txG(x, y + r * .37, t, r * (String(t).length > 1 ? .92 : 1.1), K[0], "middle", "ui")}`;
/* one thing at the head of a row or a column of a grid */
const artG = (k, x, y, s, v, c) => k === "coin" ? coinH(x, y, s / 2, v) : k === "die" ? dieH(x, y, s, v, c) : k === "ctr" ? ctrG(x, y, s / 2, v[0], v[1]) : k === "w" ? txG(x, y + 5, v, 15, c, "middle", "ui") : `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${f1n(s / 2)}" fill="#fff" stroke="${c}" stroke-width="2.2"/>${txG(x, y + s * .2, v, s * .56, c)}`;
/* ---------- the grid of every outcome. z = { A, B (what heads each row and column), art:[row, column], cell(i, j) → words, cw, ch, gone(i, j), hot(i, j), ax:[row words, column words] } ---------- */
function gridF2(z){ const w = z.cw || 54, h = z.ch || 40, l = z.l || (z.ax ? 74 : 52), t = z.ax ? 74 : 50; return { w, h, l, t, W:l + w * z.B.length + 8, H:t + h * z.A.length + 8, X:j => l + (j + .5) * w, Y:i => t + (i + .5) * h }; }
function gridHd(z){
  const g = gridF2(z), sA = Math.min(34, g.h * .84), sB = Math.min(34, g.w * .8); let s = "";
  z.A.forEach((v, i) => { s += artG(z.art[0], g.l - 26, g.Y(i), sA, v, KS[0][0]); }); z.B.forEach((v, j) => { s += artG(z.art[1], g.X(j), g.t - 25, sB, v, KS[1][0]); });
  if(z.ax){ s += `<text transform="translate(17 ${f1n(g.t + g.h * z.A.length / 2)}) rotate(-90)" font-size="15" text-anchor="middle" class="ui" fill="${KS[0][0]}">${z.ax[0]}</text>` + txG(g.l + g.w * z.B.length / 2, 17, z.ax[1], 15, KS[1][0], "middle", "ui"); }
  return s;
}
function gridS2(z){
  const g = gridF2(z); let s = gridHd(z); z.A.forEach((a, i) => z.B.forEach((b, j) => { const hot = z.hot && z.hot(i, j), gone = z.gone && z.gone(i, j), t = z.cell ? z.cell(i, j) : ""; s += `<rect x="${f1n(g.X(j) - g.w / 2)}" y="${f1n(g.Y(i) - g.h / 2)}" width="${g.w}" height="${g.h}" fill="${gone ? "#e2e8f0" : hot ? KOK[1] : z.fill ? z.fill(i, j) : "#fff"}" stroke="#94a3b8" stroke-width="1.2"/>${gone ? `<path d="M${f1n(g.X(j) - 7)} ${f1n(g.Y(i) - 7)}l14 14m0 -14l-14 14" stroke="#94a3b8" stroke-width="2.4"/>` : t === "" ? "" : typeof t === "string" ? txG(g.X(j), g.Y(i) + 6, t, String(t).length > 3 ? 14 : 17, hot ? KOK[0] : COLF.ink) : t.s(g.X(j), g.Y(i))}`; }));
  return { g, s:s + `<rect x="${g.l}" y="${g.t}" width="${g.w * z.B.length}" height="${g.h * z.A.length}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>` };
}
const gridQ = (z, aria) => { const r = gridS2(z); return svgQ(r.g.W, r.g.H, r.s, "gridP", aria || `A grid with ${z.A.length} rows and ${z.B.length} columns: one square for each outcome`); };
/* ---------- a tree. z = { br:[how many branches at each stage], node(k, i) → [word, colours], ch:[[a chance (a number of parts.js), { q:"A" } for a letter, or null], …], ends:[words], n:[[people]], hot:[ends], W, gap, xs } ---------- */
function trF(z){
  const m = z.br.length, L = z.br.reduce((a, b) => a * b, 1), gap = z.gap || (m > 2 ? 40 : L > 4 ? 44 : 66), top = z.top == null ? 14 : z.top, pw0 = Math.max(z.pw || 46, ...(z.node ? upTo(L).map(i => chW(z.node(m - 1, i)[0], z.fs || 16) + (z.fs || 16) * 1.1) : [0])), eT = z.ends ? Math.max(0, ...z.ends.map(t => typeof t === "string" ? chW(t, 15) * 1.06 + pw0 / 2 + 14 : 0)) : 0, e0 = z.endW == null ? 74 : z.endW, endW = Math.max(e0, eT), W = (z.W || 440) + endW - e0, H = top * 2 + gap * L, x0 = 16, xE = W - endW, xs = z.xs || upTo(m).map(k => x0 + (xE - x0 - 16) * (k + 1) / m), node = []; let kids = upTo(L).map(i => top + gap * (i + .5));
  for(let k = m - 1; k >= 0; k--){ node[k] = kids; const b = z.br[k]; kids = upTo(kids.length / b).map(i => upTo(b).reduce((a, j) => a + kids[i * b + j], 0) / b); }
  const root = [x0, kids[0]], from = (k, i) => k ? [xs[k - 1], node[k - 1][Math.floor(i / z.br[k])]] : root, pw = Math.max(z.pw || 46, ...(z.node ? node.flatMap((R, k) => R.map((_, i) => chW(z.node(k, i)[0], z.fs || 16) + (z.fs || 16) * 1.1)) : [0])), mid = (k, i, t) => { const a = from(k, i), b = [xs[k], node[k][i]], xa = a[0] + (k ? pw / 2 : 0), xb = b[0] - pw / 2; t = t == null ? (m > 2 ? .6 : k ? .68 : .52) : t; return [xa + (xb - xa) * t, a[1] + (b[1] - a[1]) * t]; };
  return { m, L, W, H, xs, node, root, from, mid, xE, pw };
}
function trS(z){
  const g = trF(z), fs = z.fs || 16, hotA = new Set(); (z.hot || []).forEach(e => { let i = e; for(let k = g.m - 1; k >= 0; k--){ hotA.add(k + "|" + i); i = Math.floor(i / z.br[k]); } }); let a = "", b = "";
  for(let k = 0; k < g.m; k++) g.node[k].forEach((y, i) => {
    const p = g.from(k, i), on = hotA.has(k + "|" + i), [t, K] = z.node(k, i), x = g.xs[k];
    a += `<line x1="${f1n(p[0])}" y1="${f1n(p[1])}" x2="${f1n(x)}" y2="${f1n(y)}" stroke="${on ? KOK[0] : "#94a3b8"}" stroke-width="${on ? 4 : 2.4}" stroke-linecap="round"/>`;
    b += pillT(x, y, t, K, fs, g.pw); const c = z.ch && z.ch[k] && z.ch[k][i]; if(c && !c.box){ const [mx, my] = g.mid(k, i, z.at && k ? z.at : null); b += c.q && !c.k ? `<rect x="${f1n(mx - 15)}" y="${f1n(my - 15)}" width="30" height="30" rx="7" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(mx, my + 7, c.q, 19, "#db2777")}` : plateG(mx, my, c, z.fc || (c.k === "f" ? 18 : 16), KS[k][0]); }
    if(z.n && z.n[k] && z.n[k][i] != null && !z.n[k][i].box) b += txG(x, y + 31, z.n[k][i], 16, COLF.mut);
  });
  b += `<circle cx="${g.root[0]}" cy="${f1n(g.root[1])}" r="6" fill="${COLF.line}"/>`; if(z.root) b += txG(g.root[0] - 6, g.root[1] + (z.rootY || 27), z.root, 15, COLF.mut, "start", "ui");
  if(z.ends) z.ends.forEach((t, i) => { if(t == null) return; const on = (z.hot || []).includes(i); b += typeof t === "string" ? txG(g.xs[g.m - 1] + g.pw / 2 + 9, g.node[g.m - 1][i] + 5.500, t, 15, on ? KOK[0] : COLF.mut, "start", "ui") : numG(g.xs[g.m - 1] + g.pw / 2 + 24, g.node[g.m - 1][i], t, 19, COLF.ink); });
  return { g, s:a + b };
}
const treeQ = (z, aria, cls) => { const r = trS(z); return svgQ(r.g.W, r.g.H, r.s, "treeP " + (cls || ""), aria || "A tree diagram"); };
/* what the tools' stalls and other things are called */
const INDC = {
  hoop:{ two:n => `${n} takes two shots at the hoop.`, thr:n => `${n} takes three shots at the hoop.`, each:p => `Each shot goes in with a chance of ${p}`, it:"shot", its:"shots", y:"in", x:"out", both:"both go in", one:"exactly one goes in", none:"both miss", any:"at least one goes in", all:"all three go in", f:"goes in", nf:"misses" },
  bin:{ two:n => `${n} throws two paper balls at the bin.`, thr:n => `${n} throws three paper balls at the bin.`, each:p => `Each throw goes in with a chance of ${p}`, it:"throw", its:"throws", y:"in", x:"out", both:"both go in", one:"exactly one goes in", none:"both miss", any:"at least one goes in", all:"all three go in", f:"goes in", nf:"misses" },
  ring:{ two:n => `${n} throws two rings at a bottle.`, thr:n => `${n} throws three rings at a bottle.`, each:p => `Each ring lands on the bottle with a chance of ${p}`, it:"ring", its:"rings", y:"on", x:"off", both:"both land on the bottle", one:"exactly one lands on the bottle", none:"both miss", any:"at least one lands on the bottle", all:"all three land on the bottle", f:"lands on the bottle", nf:"misses" },
  seed:{ two:n => `${n} plants two seeds.`, thr:n => `${n} plants three seeds.`, each:p => `Each seed grows with a chance of ${p}`, it:"seed", its:"seeds", y:"grows", x:"doesn’t", both:"both grow", one:"exactly one grows", none:"neither grows", any:"at least one grows", all:"all three grow", f:"grows", nf:"doesn’t grow" },
  light:{ two:n => `${n} rides through two sets of traffic lights.`, thr:n => `${n} rides through three sets of traffic lights.`, each:p => `Each set is green with a chance of ${p}`, it:"set of lights", its:"sets of lights", y:"green", x:"red", both:"both are green", one:"exactly one is green", none:"neither is green", any:"at least one is green", all:"all three are green", f:"is green", nf:"isn’t green" }
};
const nmI = () => pick(PEOPLE), D6 = [1, 2, 3, 4, 5, 6], D4 = [1, 2, 3, 4];
/* what stands on the branches, and at the ends, of a tree */
const NDI = c => (k, i) => i % 2 ? [c.x, KGRY] : [c.y, KS[k]], NDC = (a, b) => (k, i) => (i % 2 ? [b || "B", KBLU] : [a || "R", KRED]);
const ENDI = c => [`${c.y}, ${c.y}`, `${c.y}, ${c.x}`, `${c.x}, ${c.y}`, `${c.x}, ${c.x}`];
const ORD_ = ["first", "second", "third", "fourth"], NOCH = "One doesn’t change the next.";
/* ---------- a bag of counters: r red, b blue (and g green). out: [colour index] one already taken ---------- */
const bagW = (r, b, g) => listAnd([`${r} red`, `${b} blue`].concat(g ? [`${g} green`] : [])) ;
function bagP(L, o){
  o = o || {}; const n = L.reduce((a, z) => a + z[0], 0), K = [KRED, KBLU, KGRN], all = []; L.forEach((z, i) => { for(let k = 0; k < z[0]; k++) all.push(z[1] || K[i]); }); const cols = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols), r = 15, p = 36, w = cols * p + 44, h = rows * p + 34; let s = `<path d="M${w * .3} 12C${w * .1} 26 5 ${h * .5} 8 ${h - 6}Q9 ${h + 4} 22 ${h + 4}H${w - 22}Q${w - 9} ${h + 4} ${w - 8} ${h - 6}C${w - 5} ${h * .5} ${w * .9} 26 ${w * .7} 12Z" fill="#f8fafc" stroke="#64748b" stroke-width="2.6"/><path d="M${w * .27} 12q${w * .23} 9 ${w * .46} 0" fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>`;
  all.forEach((k, i) => { const row = Math.floor(i / cols), m = Math.min(cols, n - row * cols), x = w / 2 + (i % cols - (m - 1) / 2) * p, y = 40 + row * p; s += (o.out || []).includes(i) ? `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r - 1}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>` : ctrG(x, y, r, k, o.num ? i + 1 : k === KRED ? "R" : k === KBLU ? "B" : "G"); });
  return { s, w, h:h + 8 };
}
const bagQ = (L, o) => { const g = bagP(L, o); return svgQ(g.w, g.h, g.s, "bagQ", `A bag with ${L.map((z, i) => `${z[0]} ${["red", "blue", "green"][i]}`).join(" and ")} counters`); };
/* ---------- a spinner: parts = [[words, how many equal parts, colours]] ---------- */
const PALS = [KRED, KBLU, KGRN, KYEL, KS[2]];
function spinG(x, y, r, P, o){
  o = o || {}; const T = P.reduce((a, z) => a + z[1], 0), A = v => (v / T * 2 - .5) * Math.PI; let v = 0, s = ""; P.forEach((z, i) => { const a = A(v), b = A(v + z[1]), m = (a + b) / 2, K = z[2] || PALS[i]; s += (z[1] === T ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${K[1]}" stroke="#334155" stroke-width="2"/>` : `<path d="M${f1n(x)} ${f1n(y)}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z" fill="${K[1]}" stroke="#334155" stroke-width="2"/>`) + ""; if(o.cut) for(let k = 1; k < z[1]; k++){ const c = A(v + k); s += `<line x1="${f1n(x)}" y1="${f1n(y)}" x2="${f1n(x + r * Math.cos(c))}" y2="${f1n(y + r * Math.sin(c))}" stroke="#334155" stroke-width="1.6" stroke-dasharray="5 4"/>`; } if(z[0] !== "") s += `<g stroke="${K[1]}" stroke-width="5" stroke-linejoin="round" style="paint-order:stroke">${txG(x + r * (z[1] === T ? .62 : .7) * Math.cos(m), y + r * (z[1] === T ? .62 : .7) * Math.sin(m) + 6, z[0], o.fs || 16, K[0], "middle", "ui")}</g>`; v += z[1]; });
  return s + `<path d="M${f1n(x + r * .27)} ${f1n(y - r * .4)}L${f1n(x - 5)} ${f1n(y - 3)}L${f1n(x + 5)} ${f1n(y + 4)}Z" fill="#0f172a"/><circle cx="${x}" cy="${y}" r="6" fill="#0f172a"/>`;
}
const spinQ2 = (L, o) => { const r = 62, g = 34; let s = ""; L.forEach((P, i) => { s += spinG(r + 8 + i * (2 * r + g), r + 8, r, P, o); }); return svgQ(L.length * (2 * r + g) - g + 16, 2 * r + 16, s, "spinP2" + (L.length > 1 ? " two" : ""), L.map(P => `A spinner with ${listAnd(P.map(z => `${z[0]} ${z[1]} part${z[1] === 1 ? "" : "s"}`))}`).join(". ")); };
/* ---------- a crowd: groups of people in blocks. G = [[how many, colours of the strips, words under]] ---------- */
function crowdQ(G, o){
  o = o || {}; const p = o.p || 17, gap = o.gap || 26, H0 = o.rows || 10; let x = 8, s = "", mxh = 0; const L = G.map(([n, K, t]) => { const c = Math.max(1, Math.ceil(n / H0)), r = Math.min(n, H0); return { n, K, t, c, r, w:Math.max(c * p, t ? chW(t, 14) : 0) }; }); mxh = Math.max(...L.map(z => z.r)) * p;
  L.forEach(z => { for(let i = 0; i < z.n; i++){ const cx = x + (z.w - z.c * p) / 2 + (Math.floor(i / H0) + .5) * p, cy = 8 + mxh - (i % H0 + .5) * p; s += figH(cx, cy, p * .95, z.K); } if(z.t) s += txG(x + z.w / 2, mxh + 27, z.t, 14, COLF.mut, "middle", "ui"); s += txG(x + z.w / 2, mxh + 48, z.n, 18, COLF.ink); x += z.w + gap; });
  return svgQ(x - gap + 8, mxh + 56, s, "crowdP", G.map(z => `${z[0]} ${z[2] || "people"}`).join(", "));
}
const FG = { on:k => [["#2563eb", "#1d4ed8"], ["#f97316", "#c2410c"], ["#8b5cf6", "#6d28d9"]][k], off:["#ffffff", "#94a3b8"], wait:["#cbd5e1", "#94a3b8"] };
/* ---------- random digits in goes: [[digits], …], ok(digit) painted ---------- */
const digH = (L, o) => { o = o || {}; return `<span class="digR${o.wrap ? " wrap" : ""}">${L.map(g => `<span class="digG">${g.map(d => `<i${o.ok && o.ok(d) ? ' class="on"' : ""}>${o.two ? String(d).padStart(2, "0") : d}</i>`).join("")}</span>`).join("")}</span>`; };
const seq0 = n => upTo(n).join(", ");

/* =====================================================================
   AN ANSWER THAT IS TAPPED (pk): squares of a grid, ends of a tree, faces
   to paint. G = { W, H, bg, C:[{ x, y, w, h, al, r }], top(i) } · chk(on) →
   true, a message, or { nudge } · sol: one that works
   ===================================================================== */
const PKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "pk", Object.assign({ why:o.why, on:[], say:"", what:["square", "squares"] }, z))); it.steps[0].on = (z.on0 || []).slice(); it.calc = false; return it; };
/* just these, and no others */
const onlyC = (sol, w, extra, miss) => on => { const S = new Set(sol), x = on.filter(i => !S.has(i)).length, m = sol.filter(i => !on.includes(i)).length; if(!x && !m) return true; const a = x ? `${cap(wordN(x))} of the ${w[1]} you chose ${x === 1 ? "doesn’t" : "don’t"} count.` : "", b = m ? `${x ? "And there" : "There"} ${m === 1 ? "is one more" : `are ${wordN(m)} more`} to find.` : ""; return `${a} ${b} ${x && extra ? extra : m && miss ? miss : ""}`.replace(/\s+/g, " ").trim(); };
const gridPk = z => { const g = gridF2(z), C = []; z.A.forEach((a, i) => z.B.forEach((b, j) => C.push({ x:g.X(j) - g.w / 2, y:g.Y(i) - g.h / 2, w:g.w, h:g.h, al:z.al ? z.al(i, j) : `${a} and ${b}`, i, j }))); return { W:g.W, H:g.H, bg:gridHd(z), C, top:k => { const c = C[k], t = z.cell ? z.cell(c.i, c.j) : ""; return t === "" ? "" : typeof t === "string" ? txG(c.x + c.w / 2, c.y + c.h / 2 + 6, t, t.length > 3 ? 14 : 17, COLF.ink) : t.s(c.x + c.w / 2, c.y + c.h / 2); }, frame:[g.l, g.t, g.w * z.B.length, g.h * z.A.length] }; };
const treePk = z => { const r = trS(Object.assign({}, z, { ends:null })), g = r.g, x = g.xs[g.m - 1] + g.pw / 2 + 6, w = g.W - x - 4; return { W:g.W, H:g.H, bg:r.s, C:g.node[g.m - 1].map((y, i) => ({ x, y:y - 16, w, h:32, r:9, al:z.ends[i] })), top:i => txG(x + w / 2, g.node[g.m - 1][i] + 5.500, z.ends[i], 16, COLF.ink, "middle", "ui") }; };
/* a row of things to paint: T = words on them */
const rowPk = (T, o) => { o = o || {}; const w = o.w || 40, h = o.h || 46, g = o.g == null ? 6 : o.g, per = o.per || T.length, R = Math.ceil(T.length / per), W = per * (w + g) - g + 12, C = T.map((t, i) => ({ x:6 + (i % per) * (w + g) + (Math.floor(i / per) === R - 1 && T.length % per ? (per - T.length % per) * (w + g) / 2 : 0), y:6 + Math.floor(i / per) * (h + g), w, h, r:9, al:String(t) })); return { W, H:R * (h + g) - g + 12, bg:"", C, top:i => o.art ? o.art(C[i].x + w / 2, C[i].y + h / 2, i) : txG(C[i].x + w / 2, C[i].y + h / 2 + 7, T[i], o.fs || 21, COLF.ink) }; };
/* the parts of a spinner to paint */
const spinPk = n => { const r = 92, x = 104, y = 104, A = v => (v / n * 2 - .5) * Math.PI; return { W:208, H:208, bg:"", C:upTo(n).map(i => { const a = A(i), b = A(i + 1), m = (a + b) / 2; return { x:x + r * .64 * Math.cos(m) - 1, y:y + r * .64 * Math.sin(m) - 1, w:2, h:2, al:`part ${i + 1}`, d:`M${x} ${y}L${f1n(x + r * Math.cos(a))} ${f1n(y + r * Math.sin(a))}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1n(x + r * Math.cos(b))} ${f1n(y + r * Math.sin(b))}Z`, hit:(px, py) => { const D = Math.hypot(px - x, py - y); if(D > r) return false; let t = (Math.atan2(py - y, px - x) / Math.PI / 2 + .25 + 1) % 1; return Math.floor(t * n) === i; } }; }), top:() => "" }; };
function pkG(s){
  const G = s.G, done = isDone(s), ok = !!s.last, on = new Set(s.on), sol = new Set(done && !ok ? s.sol : s.on); let h = G.bg, t = "";
  G.C.forEach((c, i) => { const O = on.has(i), z = sol.has(i), st = done ? z ? 2 : O ? 3 : 0 : O ? s.mk && s.mk.has(i) ? 3 : 1 : 0, K = [["#94a3b8", "#fff"], [COLF.a, COLF.aF], KOK, KBAD][st], a = `fill="${K[1]}" stroke="${K[0]}" stroke-width="${st ? 3 : 1.4}"`; h += c.d ? `<path d="${c.d}" ${a} stroke-linejoin="round"/>` : `<rect x="${f1n(c.x + (st ? 1.5 : 0))}" y="${f1n(c.y + (st ? 1.5 : 0))}" width="${f1n(c.w - (st ? 3 : 0))}" height="${f1n(c.h - (st ? 3 : 0))}" rx="${c.r || 0}" ${a}/>`;
    if(st && c.w > 26) t += `<path d="${st === 3 ? `M${f1n(c.x + c.w - 13)} ${f1n(c.y + 5)}l7 7m0 -7l-7 7` : `M${f1n(c.x + c.w - 14)} ${f1n(c.y + 9)}l3 3.500 5.500 -7`}" fill="none" stroke="${K[0]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`; });
  if(G.frame) h += `<rect x="${G.frame[0]}" y="${G.frame[1]}" width="${G.frame[2]}" height="${G.frame[3]}" fill="none" stroke="${COLF.line}" stroke-width="2.6"/>`;
  G.C.forEach((c, i) => { t += G.top(i); }); if(s.cur != null && !done){ const c = G.C[s.cur]; t += c.d ? `<path d="${c.d}" fill="none" stroke="#f59e0b" stroke-width="4.500"/>` : `<rect x="${f1n(c.x + 2)}" y="${f1n(c.y + 2)}" width="${f1n(c.w - 4)}" height="${f1n(c.h - 4)}" rx="${c.r || 0}" fill="none" stroke="#f59e0b" stroke-width="3.400"/>`; }
  return h + t;
}
const pkMsg = s => s.on.length ? `<b>${s.on.length}</b> ${s.on.length === 1 ? s.what[0] : s.what[1]} chosen.` : s.how || "Tap to choose. Tap again to take it back.";
const pkHTML = (it, s) => { const done = isDone(s); return `<div class="plotQ bdQ m-pk${done ? " done" : ""}" style="--pkW:${Math.round(s.G.W * (s.big || 1.16))}px"><svg class="pcPic fqP bdS" id="bdS" viewBox="0 0 ${f1n(s.G.W)} ${f1n(s.G.H)}" role="group"${done ? "" : ' tabindex="0"'} aria-label="${esc(s.aria || "Things to choose. Use the arrow keys to move and the space bar to choose.")}"><g id="bdG">${pkG(s)}</g></svg>${done ? "" : `<div class="plotF bdF"><span id="bdM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" id="bdC">Clear</button></div>`}</div>`; };
function bindPk(s){
  const svg = $("bdS"), G1 = $("bdG"), C = s.G.C, draw = () => { G1.innerHTML = pkG(s); $("bdM").innerHTML = pkMsg(s) + (s.cur != null ? `<span class="srO"> ${esc(C[s.cur].al)}${s.on.includes(s.cur) ? ", chosen" : ""}</span>` : ""); }; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / s.G.W, r.height / s.G.H), x = (e.clientX - r.left - (r.width - s.G.W * z) / 2) / z, y = (e.clientY - r.top - (r.height - s.G.H * z) / 2) / z; const i = C.findIndex(c => c.hit ? c.hit(x, y) : x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h); return i < 0 ? null : i; };
  const set = (i, on) => { const k = s.on.indexOf(i); if(on && k < 0) s.on.push(i); if(!on && k >= 0) s.on.splice(k, 1); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const i = at(e); if(i == null) return; if(e.pointerType === "mouse"){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} } s.mk = null; s.cur = null; D = { on:!s.on.includes(i), last:i, id:i, touch:e.pointerType !== "mouse", x:e.clientX, y:e.clientY }; if(!D.touch){ set(i, D.on); draw(); } });
  svg.addEventListener("pointermove", e => { if(!D){ if(e.pointerType === "mouse") svg.style.cursor = at(e) != null ? "pointer" : ""; return; } if(D.touch) return; const i = at(e); if(i != null && i !== D.last){ set(i, D.on); D.last = i; draw(); } });
  /* a finger taps; when it moves it scrolls the page */
  svg.addEventListener("pointerup", e => { if(D && D.touch && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 12){ set(D.id, D.on); draw(); } D = null; }); svg.addEventListener("pointercancel", () => { D = null; });
  svg.addEventListener("keydown", e => {
    const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
    if(d){ e.preventDefault(); if(s.cur == null) s.cur = 0; else { const a = C[s.cur], ax = a.x + a.w / 2, ay = a.y + a.h / 2; let b = null; C.forEach((c, i) => { if(i === s.cur) return; const dx = c.x + c.w / 2 - ax, dy = c.y + c.h / 2 - ay, f = dx * d[0] + dy * d[1], o = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if(f < 3) return; const v = f + o * 3; if(!b || v < b[1]) b = [i, v]; }); if(b) s.cur = b[0]; } draw(); }
    else if((e.key === " " || e.key === "Enter") && s.cur != null){ e.preventDefault(); e.stopPropagation(); s.mk = null; set(s.cur, !s.on.includes(s.cur)); draw(); }
  });
  $("bdC").addEventListener("click", () => { s.on = []; s.mk = null; s.cur = null; draw(); });
}
function markPk(it, s){
  if(!s.on.length) return { invalid:s.none || `Choose at least one ${s.what[0]} first.` }; const c = s.chk(s.on.slice().sort((a, b) => a - b)); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge };
  s.mk = s.uniq === false ? null : new Set(s.on.filter(i => !s.sol.includes(i))); return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   NUMBERS TYPED WHERE THEY GO: boxes that stand on a picture (over). at:
   the middle of each box, in the picture's own measure
   ===================================================================== */
const OVQ = (o, fields, P, at) => { const it = NUMQ(o, fields, "@0@"); it.steps[0].over = { P, at }; it.calc = !!o.calc; return it; };
const overH = (s, box) => { const { P, at } = s.over; return `<div class="ovq" style="--ow:${Math.round(P.W * 1.12)}px">${svgQ(P.W, P.H, P.s, "ovP", P.aria)}${at.map(([x, y], i) => `<span class="ovB${s.fields[i].fr ? " fr1" : ""}" style="left:${(x / P.W * 100).toFixed(2)}%;top:${(y / P.H * 100).toFixed(2)}%">${box(i)}</span>`).join("")}</div>`; };
/* a tree that is typed on: narrower and taller on a small screen, so the boxes keep their size and still clear each other */
const trOv = (z, aria) => { const w = typeof OPTS === "undefined" ? window.innerWidth : 1400; if(w < 1200) z = Object.assign({}, z, { W:w < 700 ? 350 : 400 }, w < 700 ? z.sm : z.md); const r = trS(z); return { W:r.g.W, H:r.g.H, s:r.s, aria, g:r.g }; };
/* the tools' own boards for a question */
const twQ = (mq, o) => mqOf("tw", Object.assign({ l:"b", cx:"hoop", C:10, D:10, k:"two" }, mq), Object.assign({ view:VIEW.tw }, o)), drQ = (mq, o) => mqOf("dr", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.dr }, o)), alQ = (mq, o) => mqOf("al", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.al }, o)), snQ = (mq, o) => mqOf("sn", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sn }, o));
/* a crowd that splits into whole people: [across, down] for two shares */
const crowdFor = (a, b) => [[10, 10], [12, 8], [12, 10], [8, 6], [12, 9], [9, 8], [6, 5], [10, 6], [15, 6], [10, 9]].find(([C, D]) => isInt(r6(C * a.v)) && isInt(r6(D * b.v))) || null;
/* =====================================================================
   TWO QUESTIONS, ONE CROWD: what the papers of Probability B share. The
   first question is blue, the second orange, and what is asked for is
   green. A group is a number, as in the tools: 1 yes to the first only,
   2 yes to the second only, 3 both, 0 neither.
   ===================================================================== */
const { PR, FAIR, HANDS_UP, isF, sayG, crowdR, mkC, ASK, GRP } = CHX, AOX = TO || WI || SW;
Object.assign(VIEW, { vd:"Venn Diagrams", sp:"Same People, Two Pictures", to:"This, That or Both?", wi:"Who Is It?", sw:"Says Who?" });
const KA = ["#1d4ed8", "#dbeafe"], KB = ["#c2410c", "#ffedd5"], KC = ["#6d28d9", "#ede9fe"], KHOT = "#bbf7d0", KIN = "#fde68a", wdN = n => n <= 10 ? wordN(n) : String(n);
/* ---------- circles. C = [[x, y, r], …] → the path of any region, and the region a point is in ---------- */
function circG(C){
  const T2 = Math.PI * 2, A = [], ins = (p, j) => Math.hypot(p[0] - C[j][0], p[1] - C[j][1]) < C[j][2]; C.forEach(([x, y, r], i) => { const P = []; C.forEach(([u, v, q], j) => { if(i === j) return; const dx = u - x, dy = v - y, D = Math.hypot(dx, dy); if(D >= r + q || D <= Math.abs(r - q)) return; const a = Math.atan2(dy, dx), t = Math.acos((D * D + r * r - q * q) / (2 * D * r)); P.push(a - t, a + t); });
    const at = a => [x + r * Math.cos(a), y + r * Math.sin(a)], S = P.map(a => (a % T2 + T2) % T2).sort((a, b) => a - b), oth = p => C.reduce((s, c, j) => s | (j !== i && ins(p, j) ? 1 << j : 0), 0); if(!S.length){ A.push({ i, full:true, oth:oth(at(0)) }); return; } S.forEach((a, k) => { let b = S[(k + 1) % S.length]; if(b <= a) b += T2; A.push({ i, a, b, r, p:at(a), q:at(b), oth:oth(at((a + b) / 2)) }); }); });
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .01, f = v => v.toFixed(2);
  return { at:p => C.reduce((s, c, j) => s | (ins(p, j) ? 1 << j : 0), 0), path(code){
    let L = A.filter(z => z.oth === (code & ~(1 << z.i))), d = ""; L.filter(z => z.full).forEach(z => { const [x, y, r] = C[z.i]; d += `M${f(x - r)} ${f(y)}A${r} ${r} 0 1 0 ${f(x + r)} ${f(y)}A${r} ${r} 0 1 0 ${f(x - r)} ${f(y)}Z`; }); L = L.filter(z => !z.full);
    while(L.length){ let z = L.shift(), end = z.q; const st = z.p; d += `M${f(st[0])} ${f(st[1])}`; const go = (z, back) => { const e = back ? z.p : z.q; d += `A${z.r} ${z.r} 0 ${z.b - z.a > Math.PI ? 1 : 0} ${back ? 0 : 1} ${f(e[0])} ${f(e[1])}`; return e; }; end = go(z, false); for(let g = 0; g < 9 && !near(end, st); g++){ const k = L.findIndex(w => near(w.p, end) || near(w.q, end)); if(k < 0) break; const w = L.splice(k, 1)[0]; end = go(w, !near(w.p, end)); } d += "Z"; }
    return d; } };
}
/* ---------- a Venn diagram. z = { labs:[names], C, val:{ region: a number, words, { box:1 } }, els:{ region:[words] }, shade:[regions], sc (a colour), n: the words on the box, lt: light circles } ---------- */
const vnSize = z => { const three = z.labs.length > 2, sm = z.sm, r = z.r || (three ? sm ? 78 : 84 : sm ? 82 : 90), W = z.W || (three ? sm ? 330 : 390 : sm ? 344 : 440), top = 38, ex = z.els && z.els[0] && z.els[0].length > 3 ? 26 : 0; if(three){ const d = r * .58, y = top + r + 4; return { W, H:y + d * 1.62 + r + 16 + ex, r, C:[[W / 2 - d, y, r], [W / 2 + d, y, r], [W / 2, y + d * 1.62, r]] }; } const d = r * (z.apart ? 1.1 : sm ? .52 : .56), y = top + r + 6; return { W, H:y + r + 18 + ex, r, C:[[W / 2 - d, y, r], [W / 2 + d, y, r]] }; };
function vennF(z){
  const g = Object.assign(vnSize(z), z.C ? { C:z.C } : {}), G = circG(g.C), m = g.C.length, box = [3, 3, g.W - 6, g.H - 6], three = m > 2, [c0, c1, c2] = g.C, r = g.r, cx = g.W / 2;
  const mid = three ? { 1:[c0[0] - r * .42, c0[1] - r * .2], 2:[c1[0] + r * .42, c1[1] - r * .2], 4:[c2[0], c2[1] + r * .44], 3:[cx, c0[1] - r * .42], 5:[cx - r * .56, c0[1] + r * .56], 6:[cx + r * .56, c0[1] + r * .56], 7:[cx, c0[1] + r * .32], 0:[g.W - 32, c2[1] + 18] } : { 1:[c0[0] - r * (z.apart ? 0 : .42), c0[1]], 2:[c1[0] + r * (z.apart ? 0 : .42), c1[1]], 3:[cx, c0[1]], 0:[g.W - 34, g.H - 24] };
  const K = [KA, KB, KC], lab = three ? [[c0[0] - r * .5, 27], [c1[0] + r * .5, 27], [c2[0] + r * .74, g.H - 14 - (z.els && z.els[0] && z.els[0].length > 3 ? 22 : 0), "start"]] : [[c0[0] - r * .22, 27], [c1[0] + r * .22, 27]];
  return { g, G, mid, box, lab, K, m };
}
const plS = t => String(t).replace(/<[^>]+>/g, "");
const fitT = (t, fs, w) => Math.min(fs, fs * w / Math.max(1, chW(plS(t), fs)));
/* how many in all, in the bottom corner: on two lines if one line would touch a circle */
const nLn = (z, g) => { const w = chW(z.n, 14), m = /^(\S+) (\S+)$/.exec(z.n), near = (x, y) => Math.min(...g.C.map(([u, v, r]) => Math.hypot(x - u, y - v) - r)); return m && near(14 + w, g.H - 25) < 6 ? [m[1], m[2]] : [z.n]; };
function vennS(z){
  const F0 = vennF(z), { g, G, mid, box, lab, K, m } = F0, all = 1 << m, fr = `<rect x="${box[0]}" y="${box[1]}" width="${f1n(box[2])}" height="${f1n(box[3])}" rx="10"`; let s = "", t = "";
  const sh = z.shade || [], sc = z.sc || KHOT; s += `${fr} fill="${sh.includes(0) ? sc : "#fff"}" stroke="none"/>`;
  g.C.forEach(([x, y, r]) => { s += `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r}" fill="#fff"/>`; }); for(let c = 1; c < all; c++) if(sh.includes(c)) s += `<path d="${G.path(c)}" fill="${sc}"/>`;
  g.C.forEach(([x, y, r], i) => { s += `<circle cx="${f1n(x)}" cy="${f1n(y)}" r="${r}" fill="${K[i][0]}" fill-opacity="${sh.length ? .04 : .1}" stroke="${K[i][0]}" stroke-width="2.8"/>`; }); s += `${fr} fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`;
  z.labs.forEach((a, i) => { const w = m > 2 ? i === 2 ? g.W - lab[i][0] - 10 : g.W / 2 - 14 : g.W / 2 - 12, fs = fitT(a, z.big ? 24 : 16.500, w), hw = chW(plS(a), fs) / 2, x = lab[i][2] ? lab[i][0] : i ? clamp(Math.max(lab[i][0], g.W / 2 + 7 + hw), hw + 10, g.W - hw - 10) : clamp(Math.min(lab[i][0], g.W / 2 - 7 - hw), hw + 10, g.W - hw - 10); t += txG(x, lab[i][1], a, fs, K[i][0], lab[i][2] || "middle", z.big ? "" : "ui"); });
  if(z.n) nLn(z, g).forEach((w, i, L) => { t += txG(14, g.H - 14 - 16 * (L.length - 1 - i), w, 14, COLF.mut, "start", "ui"); });
  Object.keys(z.val || {}).forEach(c => { const v = z.val[c], [x, y] = mid[c]; if(v == null || v.box) return; if(typeof v === "object") t += numG(x, y, v, 21, COLF.ink); else if(v === "?") t += `<rect x="${f1n(x - 16)}" y="${f1n(y - 17)}" width="32" height="34" rx="8" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(x, y + 8, "?", 22, "#db2777")}`; else t += /[a-zA-Z<]/.test(v) ? txG(x, y + 7, v, fitT(v, 21, 74), COLF.ink) : txG(x, y + 7.500, v, fitT(v, 23, 62), COLF.ink); });
  if(z.els) t += elsS(z, F0);
  return { g, F:F0, s:s + t };
}
/* things written inside their region: each one goes to the free place nearest the middle */
function elsS(z, F0){
  const { g, G, mid, lab, m } = F0, fs = z.fs || 18; let s = ""; const used = z.labs.map((a, i) => { const w = chW(plS(a), 16.500) / 2 + 6; return lab[i][2] ? [lab[i][0] - 4, lab[i][1] - 16, 2 * w, 24] : [lab[i][0] - w, lab[i][1] - 16, 2 * w, 24]; }); if(z.n){ const L = nLn(z, g); used.push([8, g.H - 14 - 16 * L.length, Math.max(...L.map(w => chW(w, 14))) + 12, 8 + 16 * L.length]); }
  const put = {}; Object.keys(z.els).map(Number).sort((a, b) => b - a).forEach(c => { put[c] = []; z.els[c].forEach(e => { const w = chW(plS(e), fs) + 9, h = fs * 1.18; let best = null; for(let y = 14; y < g.H - 12; y += 4) for(let x = 12; x < g.W - 10; x += 4){ const b = [x - w / 2, y - h / 2, w, h]; if(b[0] < 9 || b[1] < 9 || b[0] + w > g.W - 9 || b[1] + h > g.H - 9) continue; const P = [[b[0], b[1]], [b[0] + w, b[1]], [b[0], b[1] + h], [b[0] + w, b[1] + h], [x, b[1]], [x, b[1] + h], [b[0], y], [b[0] + w, y]]; if(!P.every(p => G.at(p) === c)) continue; if(!g.C.every(([u, v, r]) => { const D = P.map(p => Math.abs(Math.hypot(p[0] - u, p[1] - v) - r)); return Math.min(...D) > 3; })) continue; if(used.some(q => b[0] < q[0] + q[2] && b[0] + w > q[0] && b[1] < q[1] + q[3] && b[1] + h > q[1])) continue; const [mx, my] = mid[c], d = c ? Math.hypot(x - mx, (y - my) * 1.15) : Math.min(Math.hypot(x - mx, y - my), Math.hypot(x - 34, y - my) + 40); if(!best || d < best[0]) best = [d, x, y, b]; } if(!best){ z.tight = true; return; } used.push([best[3][0] - 1, best[3][1] - 1, w + 2, h + 2]); put[c].push(e); s += txG(best[1], best[2] + fs * .35, e, fs, COLF.ink); }); }); z.put = put; return s;
}
const vennQ = (z, aria, cls) => { const r = vennS(z); return svgQ(r.g.W, r.g.H, r.s, `vennP${z.labs.length > 2 ? " v3" : ""} ${cls || ""}`, aria || `A Venn diagram: ${z.labs.join(" and ")}`); };
/* a small one with no words, for a choice */
const vennM = (shade, o) => { o = o || {}; const z = Object.assign({ labs:o.labs || ["A", "B"], shade, big:true, r:62, W:o.three ? 270 : 262 }, o); const r = vennS(z); return svgQ(r.g.W, r.g.H, r.s, "vennP mini", "A Venn diagram"); };
/* the regions to tap */
const REGW = R => c => ({ 1:`${R[0]} only`, 2:`${R[1]} only`, 3:"both", 0:"neither" })[c], REG3 = R => c => c ? `${listAnd(R.filter((a, i) => c >> i & 1))}${c === 7 ? "" : " only"}` : "outside every circle";
function vennPk(z){
  const F0 = vennF(z), { g, G, mid, box, m } = F0, n = 1 << m, nm = m > 2 ? REG3(z.labs) : REGW(z.labs), C = upTo(n).map(c => ({ x:mid[c][0] - 21, y:mid[c][1] - 17, w:42, h:34, al:nm(c), d:c ? G.path(c) : ((x, y, X, Y) => `M${x + 10} ${y}H${X - 10}a10 10 0 0 1 10 10V${f1n(Y - 10)}a10 10 0 0 1 -10 10H${x + 10}a10 10 0 0 1 -10 -10V${y + 10}a10 10 0 0 1 10 -10Z`)(box[0], box[1], box[0] + box[2], box[1] + box[3]), hit:(x, y) => x > 0 && y > 0 && x < g.W && y < g.H && G.at([x, y]) === c }));
  const T = vennS(Object.assign({}, z, { shade:[] })), over = T.s.replace(/<rect [^>]*stroke="none"\/>/, "").replace(/<circle [^>]*fill="#fff"\/>/g, "").replace(/fill-opacity="[^"]*"/g, 'fill-opacity="0"');
  return { W:g.W, H:g.H, bg:"", C, top:i => i === n - 1 ? over : "" };
}
/* ---------- a two-way table. z = { R:[rows], C:[columns], v(i, j) → a number, words, { box:1 } or null, noTot, hot:[[i, j]], sc, tint } · row R.length and column C.length are the totals ---------- */
const lines2 = (t, fs, w) => { if(chW(t, fs) <= w) return [t]; const W = t.split(" "); let best = [t]; for(let k = 1; k < W.length; k++){ const L = [W.slice(0, k).join(" "), W.slice(k).join(" ")], v = Math.max(...L.map(x => chW(x, fs))); if(!best.v || v < best.v){ best = L; best.v = v; } } return best; };
function tabF2(z){
  const sm = z.sm, fs = z.fs || (sm ? 13 : 15), nr = z.R.length, nc = z.C.length, k = z.noTot ? 0 : 1, lw = Math.max(...z.R.concat(k ? ["Total"] : []).map(t => Math.max(...lines2(t, fs, sm ? 84 : 118).map(x => chW(x, fs))))) + 16, cw = z.cw || (sm ? 66 : 86), hh = z.C.some(t => lines2(t, fs, cw - 10).length > 1) ? 44 : 32, wide = Math.max(cw, ...z.C.map(t => Math.max(...lines2(t, fs, cw - 10).map(x => chW(x, fs))) + 12)), ch = z.ch || (sm ? 44 : 42), W = 6 + lw + wide * nc + (k ? cw : 0), H = 6 + hh + ch * (nr + k);
  return { fs, nr, nc, k, lw, cw:wide, tw:cw, hh, ch, W, H, X:j => 3 + lw + (j < nc ? (j + .5) * wide : nc * wide + cw / 2), Y:i => 3 + hh + (i + .5) * ch, wd:j => j < nc ? wide : cw };
}
function tabS2(z){
  const g = tabF2(z), x0 = 3, y0 = 3, X1 = g.W - 3, Y1 = g.H - 3, hot = z.hot || [], tint = z.tint !== false && g.nr === 2 && g.nc === 2; let s = `<rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${f1n(Y1 - y0)}" fill="#fff"/><rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${g.hh}" fill="#f1f5f9"/><rect x="${x0}" y="${y0}" width="${f1n(g.lw)}" height="${f1n(Y1 - y0)}" fill="#f1f5f9"/>`, t = "";
  const cell = (i, j) => [g.X(j) - g.wd(j) / 2, g.Y(i) - g.ch / 2, g.wd(j), g.ch]; if(tint){ const a = cell(-0, 0); s += `<rect x="${f1n(a[0])}" y="${y0}" width="${f1n(a[2])}" height="${g.hh}" fill="${KA[1]}"/><rect x="${x0}" y="${f1n(a[1])}" width="${f1n(g.lw)}" height="${g.ch}" fill="${KB[1]}"/>`; }
  hot.forEach(([i, j]) => { const [x, y, w, h] = cell(i, j); s += `<rect x="${f1n(x)}" y="${f1n(y)}" width="${f1n(w)}" height="${h}" fill="${z.sc || KHOT}"/>`; });
  let l = ""; for(let i = 0; i <= g.nr + g.k; i++) l += `M${x0} ${f1n(3 + g.hh + i * g.ch)}H${f1n(X1)}`; for(let j = 0; j <= g.nc + g.k; j++) l += `M${f1n(3 + g.lw + (j <= g.nc ? j * g.cw : g.nc * g.cw + g.tw))} ${y0}V${f1n(Y1)}`; s += `<path d="${l}" stroke="#94a3b8" stroke-width="1.5" fill="none"/><rect x="${x0}" y="${y0}" width="${f1n(X1 - x0)}" height="${f1n(Y1 - y0)}" fill="none" stroke="${COLF.line}" stroke-width="2.4"/>`; if(g.k) s += `<path d="M${x0} ${f1n(3 + g.hh + g.nr * g.ch)}H${f1n(X1)}M${f1n(3 + g.lw + g.nc * g.cw)} ${y0}V${f1n(Y1)}" stroke="${COLF.line}" stroke-width="2.2"/>`;
  const wr = (x, y, w, txt, c) => { const L = lines2(txt, g.fs, w - 8), f = Math.min(g.fs, ...L.map(q => fitT(q, g.fs, w - 8))); L.forEach((q, i) => { t += txG(x, y + f * .36 + (i - (L.length - 1) / 2) * f * 1.14, q, f, c, "middle", "ui"); }); };
  z.C.concat(g.k ? ["Total"] : []).forEach((a, j) => wr(g.X(j), 3 + g.hh / 2, g.wd(j), a, tint && !j ? KA[0] : COLF.line)); z.R.concat(g.k ? ["Total"] : []).forEach((a, i) => wr(3 + g.lw / 2, g.Y(i), g.lw, a, tint && !i ? KB[0] : COLF.line));
  for(let i = 0; i < g.nr + g.k; i++) for(let j = 0; j < g.nc + g.k; j++){ const v = z.v ? z.v(i, j) : null; if(v == null || v.box) continue; const x = g.X(j), y = g.Y(i); if(v === "?") t += `<rect x="${f1n(x - 15)}" y="${f1n(y - 16)}" width="30" height="32" rx="8" fill="#fdf2f8" stroke="#db2777" stroke-width="2.4"/>${txG(x, y + 7.500, "?", 21, "#db2777")}`; else t += typeof v === "object" ? numG(x, y, v, 20, COLF.ink) : txG(x, y + 7, v, fitT(v, 21, g.wd(j) - 12), i === g.nr || j === g.nc ? COLF.mut : COLF.ink); }
  return { g, s:s + t, cell };
}
const tabQ = (z, aria) => { const r = tabS2(z); return svgQ(r.g.W, r.g.H, r.s, "tabP", aria || `A two-way table: ${z.R.join(", ")} by ${z.C.join(", ")}`); };
const tabPk = z => { const r = tabS2(Object.assign({}, z, { v:null })), g = r.g, C = []; for(let i = 0; i < g.nr + (z.tapTot ? g.k : 0); i++) for(let j = 0; j < g.nc + (z.tapTot ? g.k : 0); j++){ const [x, y, w, h] = r.cell(i, j); C.push({ x, y, w, h, al:`${i < g.nr ? z.R[i] : "Total"}, ${j < g.nc ? z.C[j] : "Total"}`, i, j }); } return { W:g.W, H:g.H, bg:r.s, C, top:k => { const c = C[k], v = z.v(c.i, c.j); return v == null ? "" : typeof v === "object" ? numG(c.x + c.w / 2, c.y + c.h / 2, v, 20, COLF.ink) : txG(c.x + c.w / 2, c.y + c.h / 2 + 7, v, 21, COLF.ink); } }; };
/* what is typed on: narrower on a small screen, so the boxes keep their size and still clear each other */
const isPh = () => typeof OPTS === "undefined" && window.innerWidth < 700, vnOv = (z, aria) => { const r = vennS(Object.assign({ sm:isPh() }, z)); return { W:r.g.W, H:r.g.H, s:r.s, aria, F:r.F }; }, tbOv = (z, aria) => { const r = tabS2(Object.assign({ sm:isPh() }, z)); return { W:r.g.W, H:r.g.H, s:r.s, aria, g:r.g }; };

/* =====================================================================
   A CROWD, AND ITS WORDS. R = crowdR(...) of the kit: R.n people in each
   group, R.V how many for each name (A, B, a, b, or, x, N), R.say its words
   ===================================================================== */
const THS = level => pick((level === "sweet" ? FAIR.concat(HANDS_UP.slice(0, 6)) : FAIR.concat(HANDS_UP)).map(th => half() || th.includes("hat") || th.includes("bal") ? th : th.slice().reverse()));
const SZ = { sweet:[20, 34, 1, {}], mild:[36, 64, 1, { min:3 }], medium:[60, 100, 1, { min:4 }], spicy:[120, 360, 2, { min:3 }] };
const crw = (level, o) => { const [lo, hi, st, z] = SZ[level], c = mkC(lo, hi, st, Object.assign({}, z, o && o.k)); return crowdR(Object.assign({ th:o && o.th || THS(level) }, c)); };
const crwP = o => crowdR(Object.assign({ th:THS("medium"), pct:1 }, mkC(100, 100, 5, Object.assign({ min:1 }, o || {}))));
/* the four groups in a table: “yes” to the first is the first column, “yes” to the second the top row */
const RCI = { 3:[0, 0], 2:[0, 1], B:[0, 2], 1:[1, 0], 0:[1, 1], b:[1, 2], A:[2, 0], a:[2, 1], N:[2, 2] };                  /* where each group stands in a table: row, column */
const cOf = (i, j) => (i === 0 ? 2 : 0) + (j === 0 ? 1 : 0), idAt = (i, j) => i < 2 && j < 2 ? String(cOf(i, j)) : i < 2 ? (i ? "b" : "B") : j < 2 ? (j ? "a" : "A") : "N", VA = (R, id) => R.V[id], PCF = R => v => R.P ? `${v}%` : String(v);
const tabR = (R, f, o) => Object.assign({ R:[R.B.lab, R.B.no], C:[R.A.lab, R.A.no], v:(i, j) => { const id = idAt(i, j), v = f ? f(id, i, j) : undefined; return v === undefined ? PCF(R)(R.V[id]) : v; } }, o), vnR = (R, val, o) => Object.assign({ labs:[R.A.lab, R.B.lab], val:val || Object.fromEntries([0, 1, 2, 3].map(c => [c, PCF(R)(R.n[c])])), n:R.P ? "100%" : `${R.N} ${R.ppl}` }, o);
const pplR = R => R.ppl, whoR = R => R.fair ? `${R.N} people at the fair` : `${R.N} students`, cs = R => R.fair ? "person" : "student", mqR = (R, x) => Object.assign({ th:[Object.keys(PR).find(k => PR[k] === R.A), Object.keys(PR).find(k => PR[k] === R.B)], N:R.N, a:R.a, b:R.b, m:R.m }, R.P ? { pct:1 } : {}, x);
const whyN = L => L.map((t, i) => `<span class="whyN">${i + 1}. ${t}</span>`).join("");       /* one reason for each row, in the same order */
const alsoS = w => /^can /.test(w) ? "can also " + w.slice(4) : "also " + w;
const says = (R, n, id) => `${n} ${n === 1 ? R.say1[id] : R.say[id]}`, sumL = L => L.join(" + "), MC4 = 4;
/* the clues that settle a crowd, as sentences */
const clue = (R, ids) => listAnd(ids.map(id => says(R, R.V[id], id)));
const rowS = (L, n) => L.slice(0, n || 9);
/* the tools' own boards */
const vdQ = (mq, o) => mqOf("vd", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.vd }, o)), spQ = (mq, o) => mqOf("sp", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sp }, o)), toQ = (mq, o) => mqOf("to", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.to }, o)), wiQ = (mq, o) => mqOf("wi", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.wi }, o)), swQ = (mq, o) => mqOf("sw", Object.assign({ l:"b" }, mq), Object.assign({ view:VIEW.sw }, o));
/* sets, written as in the tool: ~ goes before what is left out, n is ∩ and u is ∪ */
const setW = s => `<span class="setS">${s.replace(/~(\([^)]*\)|[ABC])/g, "$1′").replace(/n(?=[ABC(])/g, " ∩ ").replace(/u(?=[ABC(])/g, " ∪ ")}</span>`, setB = L => `<span class="setS">{${L.join(", ")}}</span>`, PRB = s => `<span class="nw">P(${s})</span>`;
const SETR = { A:[1, 3], B:[2, 3], AnB:[3], AuB:[1, 2, 3], "~A":[0, 2], "~B":[0, 1], "An~B":[1], "~AnB":[2], "~(AuB)":[0], "~(AnB)":[0, 1, 2], "~An~B":[0], "~Au~B":[0, 1, 2] }, SETT = { A:"in A", B:"in B", AnB:"in A and in B", AuB:"in A or in B, or in both", "~A":"not in A", "~B":"not in B", "An~B":"in A, but not in B", "~AnB":"in B, but not in A", "~(AuB)":"in neither A nor B", "~(AnB)":"not in both of them", "~An~B":"not in A, and not in B", "~Au~B":"not in A, or not in B" };
const sameL = (a, b) => a.length === b.length && a.every(x => b.includes(x)), cntL = (R, L) => L.reduce((a, c) => a + R.n[c], 0), partS = (R, L) => L.length > 1 ? `${sumL(L.map(c => R.n[c]))} = ${cntL(R, L)}` : String(cntL(R, L));
/* which statements about the four groups are right: tapped on a Venn diagram or a table */
const tapSay = (w, x) => onlyC(w, ["part", "parts"], x);
/* =====================================================================
   AND, OR, NOT (ao) — the little words say who counts. ‘Or’ means one, the
   other, or both. Add the two groups, and take away anyone who was
   counted twice; when nobody can be in both, just add.
   ===================================================================== */
const { sntG, sayN, RULE, RL, SNT, callT, hiH } = AOX;
const SNL = { sweet:["and", "or", "1", "2", "x"], mild:["or", "x", "nor", "1", "a", "b"], medium:["nor", "nand", "x", "noor", "or", "2"], spicy:["noor", "nand", "noand", "stay", "x"] };
const sayO = (R, id) => id === "stay" ? null : sayN(R, id, 0), grpW = (R, T) => ["3", "1", "2", "0"].filter(c => T.includes(+c)).map(c => vs(R.n[c])), sumG = (R, T) => T.length > 1 ? `${NW(sumL(grpW(R, T)))} = ${cntL(R, T)}` : String(cntL(R, T));
/* wrong counts, each with who is missing or who should not be there */
const slipG = (R, T) => [[3], [1], [2], [0], [1, 3], [2, 3], [0, 2], [0, 1], [1, 2], [1, 2, 3], [0, 1, 2], [0, 1, 2, 3], [0, 3]].filter(C => !sameL(C, T)).map(C => [cntL(R, C), AOX.diffG(R, T, C)]).filter(z => z[1]);
/* ---------- who belongs? ---------- */
function aoTap(level){
  const R = crw(level), id = pick(SNL[level]), T = sntG(id), tab = !lowL(level) && half(), W = id === "stay" ? callT(R, "stay") : "", o = { cat:"ao-tap", key:"tp" + id + tab, why:() => `${RULE[id]} That is ${T.length === 1 ? "one group" : `${wordN(T.length)} groups`}: ${listAnd(T.map(c => `the ones who ${R.say[c]}`))}.` };
  const chk = onlyC(T, ["group", "groups"], id === "x" ? "‘But not both’ leaves some people out." : id === "or" ? "In maths, ‘or’ means one, the other, or both." : "Test one person from each group.", id === "or" ? "In maths, ‘or’ means one, the other, or both." : "Test one person from each group.");
  if(tab){ const G = tabPk(tabR(R, () => null, { noTot:true })), m = G.C.map(c => cOf(c.i, c.j)), sol = m.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0); return PKQ(Object.assign(o, { q:id === "stay" ? `“${W}” Tap every group that <b>comes up</b>.` : `Tap every box where people ${hiH(sayO(R, id))}.` }), { G, sol, what:["box", "boxes"], how:"Tap the boxes. There are four.", chk:on => chk(on.map(i => m[i])) }); }
  return PKQ(Object.assign(o, { q:id === "stay" ? `“${W}” Tap every group that <b>comes up</b>.` : `Tap every region where people ${hiH(sayO(R, id))}.` }), { G:vennPk({ labs:[R.A.lab, R.B.lab] }), sol:T, what:["region", "regions"], how:"Tap the regions. Outside is a region too.", chk });
}
/* ---------- which words? ---------- */
function aoName(level){
  const R = crw(level), S = { sweet:["and", "or", "x", "1", "2"], mild:["or", "x", "nor", "and", "a", "1"], medium:["nor", "nand", "x", "or", "noor", "b"], spicy:["noor", "nor", "x", "nand", "1"] }[level], id = pick(S), T = sntG(id), pool = ["and", "or", "x", "nor", "nand", "noor", "1", "2", "a", "b", "A", "B"].filter(k => !sameL(sntG(k), T)), near = shuffle(pool).sort((a, b) => Math.abs(sntG(a).length - T.length) - Math.abs(sntG(b).length - T.length)), L = []; near.forEach(k => { if(L.length < 3 && !L.some(j => sameL(sntG(j), sntG(k)))) L.push(k); });
  const tab = !lowL(level) && half(), pic = tab ? tabQ(tabR(R, () => null, { noTot:true, hot:T.map(c => RCI[c]).slice() })) : vennQ({ labs:[R.A.lab, R.B.lab], shade:T }, "A Venn diagram with some of its regions shaded"), ex = k => { const mis = [3, 1, 2, 0].find(c => T.includes(c) && !sntG(k).includes(c)), x = [3, 1, 2, 0].find(c => !T.includes(c) && sntG(k).includes(c)); return mis != null ? `That leaves out the ones who ${R.say[mis]}, and they are green.` : `That lets in the ones who ${R.say[x]}, and they aren’t green.`; };
  return CH({ cat:"ao-tap", key:"nm" + id + tab, q:"Who is green? The people who…", pic, why:() => `Green: ${listAnd(T.map(c => `the ones who ${R.say[c]}`))}. In words: the people who ${sayO(R, id)}.` }, [[`${sayO(R, id)}`]].concat(L.map(k => [`${sayO(R, k)}`, ex(k)])), 4);
}
/* ---------- does this one go up? ---------- */
const UPN = ["Ash", "Bo", "Sam", "Kai"];
function aoUp(level){
  const th = level === "sweet" ? pick([["hat", "bal"], ["pop", "flo"], ["whl", "dod"]]) : pick(FAIR.concat(HANDS_UP)), R = crowdR(Object.assign({ th }, mkC(20, 34, 1))), id = pick(level === "sweet" ? ["and", "or", "x"] : level === "mild" ? ["or", "x", "nor", "1", "nand"] : ["noor", "stay", "nand", "nor"]), T = sntG(id), G = shuffle([3, 1, 2, 0]), nm = shuffle(UPN);
  return SORTQ({ cat:"ao-up", key:"up" + id, q:`The announcer says: “${hiH(callT(R, id))}” Who goes up?`, keep:true, ...(id === "and" ? {} : toQ(mqR(R, { tab:1, o:[0, 3, 2, 1], p:["1", "nor", "or", "x"], cs:id === "stay" ? "nor" : id, sg:[0, 1, 2] }), { after:true, only:["crowd"], start:"crowd", land:"crowd" })), nudge:id === "or" ? "In maths, ‘or’ means one, the other, or both." : "Read the little words again: and, or, not.", why:() => RULE[id] }, G.map((c, i) => [`${nm[i]} ${R.say1[c]}`, T.includes(c) ? "u" : "s"]), [["u", "Goes up"], ["s", "Stays down"]]);
}
/* ---------- how many? ---------- */
function aoCount(level){
  const R = !lowL(level) && half() ? crwP() : crw(level), id = pick(level === "sweet" ? ["or", "x", "1", "and"] : level === "mild" ? ["or", "nor", "x", "nand", "a"] : ["nand", "noor", "x", "or"]), T = sntG(id), tab = half();
  return NUMQ({ cat:"ao-count", key:"ct" + id + tab, q:`${R.hm} ${hiH(sayO(R, id))}?`, pic:tab ? tabQ(tabR(R)) : vennQ(vnR(R)), calc:R.P, why:() => `${RULE[id]} ${T.length > 1 ? `${sumG(R, T)}${T.length === 3 ? `, or ${NW(`${R.N} − ${R.n[[0, 1, 2, 3].find(c => !T.includes(c))]}`)}` : ""}.` : `Just one group: ${cntL(R, T)}.`}` }, [Fn(cntL(R, T), R.P ? { unit:"%" } : {}, [[R.a + R.b, "That counts the ones with both twice."]].concat(slipG(R, T)))], "@0@");
}
/* ---------- say it the other way round ---------- */
function aoOpp(level){
  const R = crw(level), Z = { or:["nor", "noor", "x", "and"], and:["nand", "nor", "x", "1"], x:null, nor:["or", "and", "x", "nand"], nand:["and", "nor", "x", "or"] }, id = pick(level === "sweet" ? ["or", "and"] : level === "mild" ? ["or", "and", "nor"] : ["and", "nand", "or"]), W = k => sayO(R, k), [ok, ...no] = Z[id];
  const why = { nor:"Then nobody from either group is left in.", noor:"One no is enough for that, so it still lets some of them in.", x:"That leaves out some people who belong, or lets in some who don’t.", and:"Test someone who only said yes once.", 1:"What about the ones who said no to both?", nand:"Test someone who only said yes once.", or:"Test someone who only said yes once." };
  const bad = k => { const T = [0, 1, 2, 3].filter(c => !sntG(id).includes(c)), m = T.find(c => !sntG(k).includes(c)), x = sntG(k).find(c => !T.includes(c)); return m != null ? `It leaves out the ones who ${R.say[m]}.` : `It lets in the ones who ${R.say[x]}, and they are in the first group.`; }; void why;
  return CH({ cat:"ao-opp", key:"op" + id, q:`One group is the people who ${hiH(W(id))}. Who is in the <b>other</b> group: everybody else?`, pic:lowL(level) ? vennQ({ labs:[R.A.lab, R.B.lab], shade:sntG(id) }, "A Venn diagram with the first group shaded") : "", why:() => `Everybody else is ${listAnd([0, 1, 2, 3].filter(c => !sntG(id).includes(c)).map(c => `the ones who ${R.say[c]}`))}. ${RULE[ok]}` }, [[`People who ${W(ok)}`]].concat(no.filter(k => !sameL(sntG(k), sntG(ok))).map(k => [`People who ${W(k)}`, bad(k)])), 3);
}
/* ---------- can they both happen? ---------- */
const EXC = [
  ["Roll a die once: a 6, and an odd number", 1, "6 is even."], ["Roll a die once: a 6, and an even number", 0, "A 6 is both."], ["Roll a die once: less than 3, and more than 4", 1, "No number is less than 3 and more than 4."], ["Roll a die once: a prime number, and an even number", 0, "2 is both."], ["Pick one person: has a hat, and has a balloon", 0, "One person can have both."], ["Pick one person: aged under 12, and aged over 15", 1, "Nobody is two ages at once."], ["Draw one ticket: a multiple of 5, and a multiple of 2", 0, "10 is both."], ["Flip a coin once: heads, and tails", 1, "It can’t land both ways."], ["Pick one day: a Monday, and a school day", 0, "Most Mondays are both."], ["Pick one day: a Monday, and in July", 0, "Some Mondays are in July."], ["Pick one shape: a square, and a rectangle", 0, "Every square is a rectangle."], ["Pick one shape: a triangle, and has parallel sides", 1, "Every two sides of a triangle meet."],
  ["Take one counter: it is red, and it is blue", 1, "Each counter is one colour."], ["Draw one ticket: a square number, and a prime number", 1, "No square number is prime: 4 = 2 × 2, 9 = 3 × 3, and 1 isn’t prime either."], ["Draw one ticket: more than 10, and less than 20", 0, "12 is both."]
];
function aoExc(level){ const n = level === "sweet" ? 3 : 4, Y = shuffle(EXC.filter(z => z[1])), X = shuffle(EXC.filter(z => !z[1])), L = shuffle([Y[0], X[0]].concat(shuffle([Y[1], X[1]]).slice(0, n - 2)));
  return SORTQ({ cat:"ao-exc", key:"ex", q:level === "sweet" ? "Can both of these happen <b>at once</b>?" : "Is each pair <b>mutually exclusive</b>: can they never both happen at once?", keep:true, nudge:"Try to find one thing that is both.", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1] ? "n" : "y"]), level === "sweet" ? [["y", "Yes"], ["n", "No, never"]] : [["n", "Mutually exclusive"], ["y", "Can both happen"]]); }
/* ---------- complementary, mutually exclusive, or neither ---------- */
const CMP = [
  ["Roll a die: even, and odd", "c", "One of them must happen, and never both."], ["Roll a die: a 1, and a 6", "m", "It could be a 3: neither."], ["Roll a die: more than 4, and less than 5", "c", "Every number is one or the other."], ["Roll a die: more than 3, and even", "o", "4 and 6 are both."], ["Two coins: two heads, and two tails", "m", "It could be one of each: neither."], ["Two coins: at least one head, and two tails", "c", "Every result is one or the other."], ["Two coins: at least one head, and at least one tail", "o", "A head and a tail is both."], ["Pick a person: has a hat, and doesn’t have a hat", "c", "Everyone is one or the other."], ["Pick a person: has a hat, and has a balloon", "o", "Someone can have both."], ["Pick a day: a Saturday, and a Sunday", "m", "It could be a Tuesday: neither."], ["Pick a number from 1 to 20: prime, and square", "m", "It could be 6: neither."], ["Pick a number from 1 to 20: less than 8, and at least 8", "c", "Every number is one or the other."]
];
function aoCmp(level){ const G3 = ["c", "m", "o"].map(k => shuffle(CMP.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]]); void level;
  return SORTQ({ cat:"ao-exc", key:"cp", q:"<b>Complementary</b> events are mutually exclusive, and one of them must happen. Which are these?", keep:true, nudge:"Ask two things. Can both happen? Can neither happen?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["c", "Complementary"], ["m", "Only mutually exclusive"], ["o", "Can both happen"]]); }
/* ---------- tickets ---------- */
const TKP = { sweet:[["m5", "ev"], ["sq", "ev"], ["m3", "ev"], ["f12", "od"], ["g15", "ev"], ["l6", "m3"]], mild:[["m5", "pr"], ["m3", "f12"], ["sq", "ev"], ["f20", "ev"], ["g15", "m4"], ["m3", "sq"], ["f12", "l5"]], medium:[["m3", "f30"], ["pr", "od"], ["m4", "m6"], ["f24", "ev"], ["sq", "f20"], ["m5", "m3"]], spicy:[["m4", "m6"], ["pr", "f30"], ["m6", "f24"], ["sq", "f12"], ["m7", "od"], ["m5", "f30"]] };
const fitN = (id, n) => upTo(n).map(i => i + 1).filter(RL[id].t), plR = id => /^[gl]\d/.test(id) || RL[id].pl === RL[id].s ? RL[id].pl : RL[id].pl;
function tkP(level, ok){ for(let i = 0; i < 400; i++){ const n = level === "sweet" ? 20 : pick([20, 24, 30]), [a, b] = shuffle(pick(TKP[level])), A = fitN(a, n), B = fitN(b, n), M = A.filter(v => B.includes(v)); if(!A.length || !B.length || A.length === B.length || !ok(M.length, A.length, B.length, n)) continue; return { n, a, b, A, B, M, u:A.length + B.length - M.length }; } return null; }
const tkIt = (z, only, start, stop, land) => toQ({ tab:3, k:"tk", n:z.n, A:z.a, B:z.b, C:"g19" }, { start, stop, only, land });
function aoJust(level){
  const ex = half(), z = ex ? (() => { for(let i = 0; i < 300; i++){ const n = pick([20, 24, 30]), L = Object.keys(RL).filter(k => !/^[gl]/.test(k)), [a, b] = shuffle(L), A = fitN(a, n), B = fitN(b, n); if(A.length < 2 || B.length < 2 || A.length + B.length > n - 2 || A.some(v => B.includes(v)) || a === "ev" && b === "od" || a === "od" && b === "ev") continue; return { n, a, b, A, B, M:[], u:A.length + B.length }; } return null; })() : tkP(level, (m, x, y) => m > 0 && m < Math.min(x, y)); if(!z) return null;
  return FORMQ({ cat:"ao-add", key:"ju" + ex, q:`Tickets are numbered 1 to ${z.n}, and one is drawn. ${z.A.length} of them are <b>${plR(z.a)}</b>, and ${z.B.length} are <b>${plR(z.b)}</b>. You win with either.`, ...(z.M.length ? tkIt(z, ["both", "count"], "both", "both", "count") : {}), why:() => z.M.length ? `${listAnd(z.M)} ${z.M.length === 1 ? "fits" : "fit"} both rules, so ${z.M.length === 1 ? "it has" : "they have"} been counted twice. ${NW(`${z.A.length} + ${z.B.length} − ${z.M.length}`)} = ${z.u}.` : `No ticket fits both rules: they are mutually exclusive. So just add: ${NW(`${z.A.length} + ${z.B.length}`)} = ${z.u}.` },
    [rowF("Tickets that fit both rules", Fn(z.M.length, {}, [[z.u, "That is how many win."]])), rowF("Tickets that win", Fn(z.u, {}, [[z.A.length + z.B.length, "Some tickets fit both rules, and they have been counted twice."], [z.u - z.M.length, "A ticket that fits both rules is still a winner."], [z.A.length + z.B.length - 1, "Check how many tickets fit both."]]))]);
}
function aoTix(level){
  const z = tkP(level, (m, x, y, n) => m > 0 && x + y - m < n), p = rat(z ? z.u : 1, z ? z.n : 2); if(!z) return null; const G = rowPk(upTo(z.n).map(i => i + 1), { w:42, h:38, per:z.n === 24 ? 8 : z.n === 30 ? 10 : 10, g:4, fs:18 }), tap = level === "sweet" || level === "mild" && half(), inU = v => z.A.includes(v) || z.B.includes(v), sol = upTo(z.n).filter(i => inU(i + 1));
  if(tap) return PKQ({ cat:"ao-tix", key:"tt", q:`One of these tickets is drawn. You win if it is <b>${RL[z.a].s} or ${RL[z.b].s}</b>. Tap every ticket that wins.`, why:() => `${listAnd(z.A)} ${z.A.length === 1 ? "is" : "are"} ${plR(z.a)}. ${listAnd(z.B)} are ${plR(z.b)}. ${listAnd(z.M)} ${z.M.length === 1 ? "is" : "are"} in both lists, and ${z.M.length === 1 ? "it wins" : "they win"} too. That is ${z.u} tickets.` }, { G, sol, what:["ticket", "tickets"], how:"Tap the tickets.", big:1.05, chk:onlyC(sol, ["ticket", "tickets"], "", "‘Or’ means one, the other, or both.") });
  return NUMQ({ cat:"ao-tix", key:"tc", q:`Tickets are numbered 1 to ${z.n}, and one is drawn at random. What is the chance that it is <b>${RL[z.a].s} or ${RL[z.b].s}</b>?`, ...tkIt(z, ["both", "count", "chance"], "both", "both", "chance"), calc:false, why:() => `${z.A.length} are ${plR(z.a)} and ${z.B.length} are ${plR(z.b)}, but ${listAnd(z.M)} ${z.M.length === 1 ? "is" : "are"} both. ${NW(`${z.A.length} + ${z.B.length} − ${z.M.length}`)} = ${z.u}, so the chance is ${cntF(z.u, z.n)}.` }, [chF(p, "f", [[rat(z.A.length + z.B.length, z.n), `${listAnd(z.M)} ${z.M.length === 1 ? "has" : "have"} been counted twice.`], [rat(z.M.length, z.n), "That is ‘and’: both at once."], [rat(z.u - z.M.length, z.n), "A ticket that fits both rules is still a winner."], [rat(z.n - z.u, z.n), "That is the chance of losing."], [rat(z.A.length, z.n), "The other rule wins too."], [rat(z.B.length, z.n), "The other rule wins too."]])], "@0@");
}
/* ---------- from the chances alone ---------- */
const pp = (v, as) => as === "p" ? `${vs(v)}%` : `${vs(r6(v / 100))}`;
function aoAdd(level){
  for(let i = 0; i < 400; i++){ const st = level === "sweet" || level === "mild" ? 10 : 5, a = rnd(2, 7 * 10 / st) * st, b = rnd(2, 7 * 10 / st) * st, ex = level === "sweet" ? true : level === "mild" ? half() : Math.random() < .25, m = ex ? 0 : rnd(1, Math.min(a, b) / st - 1) * st, u = a + b - m; if(u > 95 || a === b || a > 80 || b > 80 || !ex && (m >= a || m >= b)) continue; const as = pick(["p", "d"]), w = level === "medium" && !ex ? pick(["u", "m", "u"]) : level === "spicy" && !ex ? pick(["m", "b", "n"]) : "u", P1 = v => pp(v, as), v = { u, m, b, n:100 - u }[w], p = rat(v, 100);
    const th = ex ? null : THS(level), R = th ? { s:sayG(PR[th[0]], PR[th[1]], 1) } : null, cx = ex ? pick([["the wheel stops on red", "it stops on blue", "The wheel can’t stop on both."], ["a ticket wins first prize", "it wins second prize", "One ticket can only win one prize here."], ["a counter is green", "it is yellow", "One counter is only one colour."]]) : null;
    const q = ex ? `The chance that ${cx[0]} is ${P1(a)}, and the chance that ${cx[1]} is ${P1(b)}. ${cx[2]} What is the chance of <b>one or the other</b>?` : w === "u" ? `One person is picked at random. The chance that they ${th && sayG(PR[th[0]], PR[th[1]]).A} is ${P1(a)}. The chance that they ${sayG(PR[th[0]], PR[th[1]]).B} is ${P1(b)}, and the chance of both is ${P1(m)}. What is the chance of <b>one or the other, or both</b>?` : `One person is picked at random. The chance that they ${sayG(PR[th[0]], PR[th[1]]).A} is ${P1(a)}. ${w === "b" ? `The chance of both is ${P1(m)}, and the chance of one or the other, or both, is ${P1(u)}. What is the chance that they <b>${sayG(PR[th[0]], PR[th[1]]).B}</b>?` : w === "m" ? `The chance that they ${sayG(PR[th[0]], PR[th[1]]).B} is ${P1(b)}, and the chance of one or the other, or both, is ${P1(u)}. What is the chance of <b>both</b>?` : `The chance that they ${sayG(PR[th[0]], PR[th[1]]).B} is ${P1(b)}, and the chance of both is ${P1(m)}. What is the chance of <b>neither</b>?`}`; void R;
    if(new Set([a, b, m, u]).size < 4 && !ex) continue;
    return NUMQ({ cat:"ao-add", key:"ad" + w + ex, q, calc:!lowL(level), why:() => ex ? `They can’t both happen, so just add: ${NW(`${P1(a)} + ${P1(b)}`)} = ${P1(u)}.` : w === "u" ? `Add, then take away the part that was counted twice: ${NW(`${P1(a)} + ${P1(b)} − ${P1(m)}`)} = ${P1(u)}.` : w === "m" ? `${NW(`${P1(a)} + ${P1(b)}`)} = ${as === "p" ? `${a + b}%` : vs(r6((a + b) / 100))}. That is ${P1(a + b - u)} more than ${P1(u)}, and the extra is the part that was counted twice.` : w === "b" ? `Take the first group away from the whole lot, and that leaves the ones who only said yes to the second: ${NW(`${P1(u)} − ${P1(a)}`)} = ${P1(u - a)}. Add the ones with both: ${NW(`${P1(u - a)} + ${P1(m)}`)} = ${P1(b)}.` : `One or the other, or both: ${NW(`${P1(a)} + ${P1(b)} − ${P1(m)}`)} = ${P1(u)}. Neither is the rest: ${P1(100 - u)}.` },
      [chF(p, as, (ex ? [[a * b / 1e4, "Multiplying is for one thing and then another. Here it is one or the other."], [(100 - u) / 100, "That is the chance of neither."]] : [[(a + b) / 100 <= 1 ? (a + b) / 100 : -1, "The people with both have been counted twice."], [(a + b - 2 * m) / 100, "That leaves out the people with both."], [a * b / 1e4, "Multiplying gives the chance of both only when the events are independent."], [(a + b + m) / 100 <= 1 ? (a + b + m) / 100 : -1, "Take the ones with both away, because they were counted twice."], w === "b" ? [(u - a) / 100, "That is the second one only. The ones with both said yes to it too."] : 0, w === "m" ? [Math.abs(a - b) / 100, "Compare the two together with one or the other, or both."] : 0, w === "n" ? [u / 100, "That is the chance of at least one. Neither is the rest."] : 0, w === "n" && a + b < 100 ? [(100 - a - b) / 100, "The people with both have been taken away twice."] : 0]).filter(z => z && z[0] >= 0))], "@0@"); }
  return null;
}
/* ---------- how big could it be? ---------- */
function aoMost(level){
  const a = pick([30, 35, 40, 45, 55, 60, 65, 70]), as = pick(["p", "d"]), P1 = v => pp(v, as), cmp = level === "medium" && half(), c = 100 - a;
  return NUMQ({ cat:"ao-exc", key:"mo" + cmp, q:cmp ? `Two events are <b>complementary</b>. One has a chance of ${P1(a)}. What is the chance of the other?` : `Two events are <b>mutually exclusive</b>. One has a chance of ${P1(a)}. What is the <b>most</b> that the chance of the other could be?`, calc:false, why:() => cmp ? `One of them must happen, so the chances add to ${as === "p" ? "100%" : "1"}: ${P1(c)}.` : `They can’t both happen, so the two chances add. That can’t go past ${as === "p" ? "100%" : "1"}, so the most is ${P1(c)}. It could be less.` }, [chF(rat(c, 100), as, [[a / 100, "That is the first event’s chance."], [1, "Then there would be no room for the first event."]])], "@0@");
}
/* ---------- at least, at most ---------- */
const THGS = [["a hat", "a balloon", "a scarf"], ["popcorn", "fairy floss", "a drink"], ["a map", "a cap", "a water bottle"]];
function aoLeast(level){
  const pc = level === "spicy", T3 = pick(THGS); let n; for(let i = 0; i < 500; i++){ n = upTo(8).map(() => rnd(2, pc ? 22 : level === "medium" ? 15 : 9)); if(pc){ const s = n.reduce((a, b) => a + b, 0); n[0] += 100 - s; if(n[0] < 4 || n[0] > 40) continue; } const K = [0, 1, 2, 3].map(k => n.reduce((a, v, c) => a + (bits3(c) === k ? v : 0), 0)); if(new Set([K[0], K[1], K[2], K[3], K[2] + K[3], K[1] + K[2] + K[3], K[0] + K[1], K[0] + K[1] + K[2]]).size === 8) break; }
  const K = [0, 1, 2, 3].map(k => n.reduce((a, v, c) => a + (bits3(c) === k ? v : 0), 0)), N = n.reduce((a, b) => a + b, 0), S = { l2:["at least two", [2, 3]], l1:["at least one", [1, 2, 3]], m1:["at most one", [0, 1]], x2:["exactly two", [2]], m2:["at most two", [0, 1, 2]], f2:["fewer than two", [0, 1]], g1:["more than one", [2, 3]] }, id = pick(level === "mild" || level === "sweet" ? ["l2", "x2", "m1", "l1"] : ["m2", "m1", "l2", "f2", "g1"]), T = S[id][1], v = T.reduce((a, k) => a + K[k], 0), u = pc ? "%" : "", f = L => L.reduce((a, k) => a + K[k], 0);
  return NUMQ({ cat:"ao-least", key:"al" + id, q:`Each person could have ${listOr(T3)}, or more than one of them. ${pc ? "What percentage" : "How many"} have <b>${S[id][0]}</b> of the three?`, pic:vennQ({ labs:T3.map(cap), val:Object.fromEntries(n.map((x, c) => [c, `${x}`])), W:380, n:pc ? "100%" : `${N} people` }), calc:pc, why:() => `${cap(S[id][0])} means ${listOr(T.map(k => k === 0 ? "none" : wordN(k)))}. None: ${K[0]}. One: ${K[1]}. Two: ${K[2]}. All three: ${K[3]}. ${T.length > 1 ? `${NW(sumL(T.map(k => K[k])))} = ${v}${u}.` : `So ${v}${u}.`}` },
    [Fn(v, pc ? { unit:"%" } : {}, [[f([2]), "That is exactly two. Do the ones with all three count?"], [f([2, 3]), "That is two or more."], [f([1, 2, 3]), "That is one or more."], [f([0, 1]), "That is none or one."], [f([1]), "That is exactly one. Do the ones with none count?"], [f([1, 2]), "Do the ones with none count? They are outside the circles."], [f([3]), "That is all three only."], [f([0, 1, 2]), "That leaves out only the ones with all three."], [n[3], "Two things can go together in three ways."]])], "@0@");
}
const bits3 = c => (c & 1) + (c >> 1 & 1) + (c >> 2 & 1);
/* ---------- say it the same way ---------- */
const SAM3 = [["at least two", "more than one", [["more than two", "Exactly two should count."], ["exactly two", "Three should count too."], ["at most two", "That lets in none and one."]]], ["at most two", "fewer than three", [["fewer than two", "Exactly two should count."], ["at least two", "That is two or more."], ["exactly two", "None and one should count too."]]], ["more than two", "at least three", [["at least two", "Exactly two shouldn’t count."], ["at most three", "That lets in none, one and two."], ["exactly three", "Four, five and so on should count too."]]], ["fewer than two", "at most one", [["at most two", "Exactly two shouldn’t count."], ["exactly one", "None should count too."], ["at least one", "That is one or more."]]]], OPP3 = [["at least two", "at most one", [["at most two", "Exactly two is in both."], ["exactly one", "What about none?"], ["fewer than one", "What about exactly one?"]]], ["at most two", "at least three", [["at least two", "Exactly two is in both."], ["exactly three", "What about four?"], ["fewer than two", "That is part of the first group."]]], ["none", "at least one", [["exactly one", "What about two?"], ["at most one", "None is in that too."], ["more than one", "What about exactly one?"]]], ["more than one", "at most one", [["exactly one", "What about none?"], ["at least one", "Two is in both."], ["fewer than one", "What about exactly one?"]]]];
function aoSame(level){ const op = level !== "sweet" && half(), [a, ok, no] = pick(op ? OPP3 : SAM3), it = pick(["prizes", "tickets", "goes", "balloons", "wins"]);
  return CH({ cat:"ao-opp", key:"sm" + op, q:op ? `One group has <b>${a}</b> ${it}. The other group is everybody else. How many ${it} do they have?` : `Which says the same as <b>${a}</b> ${it}?`, row:true, why:() => op ? `Count up: none, one, two, three and so on. Everyone who isn’t in ‘${a}’ has ${ok}.` : `Try the numbers one at a time: none, one, two, three. They count in both, or in neither.` }, [[cap(ok)]].concat(no.map(z => [cap(z[0]), z[1]])), 4); }
/* ---------- exclusive isn't independent ---------- */
const TRIW = [
  ["Roll one die: a 2, and a 5", "m", "If it is a 2, it can’t be a 5."], ["Flip a coin and roll a die: a head, and a 6", "i", "The coin doesn’t change the die."], ["Roll two dice: a 6 on the red one, and a 6 on the blue one", "i", "One die doesn’t change the other."], ["Draw one ticket: number 7, and number 12", "m", "One ticket has one number."], ["Take two counters and keep them: the first is red, and the second is red", "d", "Both can happen, but the first one changes the bag."], ["Draw two raffle tickets, and keep both: the first is mine, and the second is mine", "d", "Both can happen, but there is one of mine fewer for the second."], ["Spin one spinner once: red, and green", "m", "It stops in one place."], ["Spin two spinners: red on one, and red on the other", "i", "One spinner doesn’t change the other."], ["Choose two students for two jobs: the first is Ava, and the second is Leo", "d", "Both can happen, and choosing Ava leaves fewer to choose from."]
];
function aoInd(level){ const G3 = ["m", "i", "d"].map(k => shuffle(TRIW.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]]); void level;
  return SORTQ({ cat:"ao-ind", key:"in", q:"Can the two happen together? If they can, does the first one change the chance of the second?", keep:true, nudge:"Say the first one has happened. Is the second one still possible? Is it still as likely?", why:() => whyN(L.map(z => z[2])) }, L.map(z => [z[0], z[1]]), [["m", "Mutually exclusive"], ["i", "Independent"], ["d", "Both can happen, but dependent"]]); }
/* ---------- make a pair ---------- */
function aoMake(level){
  const n = pick([20, 24, 30]), a = pick(["m3", "m5", "sq", "pr", "m4"]), A = fitN(a, n), k = pick([2, 3]), sol = shuffle(upTo(n).map(i => i + 1).filter(v => !A.includes(v))).slice(0, k).sort((x, y) => x - y), N0 = [A[0], A[1]], m = level === "spicy" ? pick([1, 2]) : 0, S0 = m ? A.slice(0, m).concat(sol.slice(0, k)) : sol;
  return PKQ({ cat:"ao-make", key:"mk" + m, q:`Tickets are numbered 1 to ${n}. You win if the ticket is <b>${RL[a].s}</b>, or if it is one of your own. Choose your own tickets so that <b>exactly ${A.length + k}</b> tickets win${m ? `, and ${m === 1 ? "one of yours is" : "two of yours are"} already ${m === 1 ? RL[a].s : RL[a].pl}` : ", and your event and theirs are <b>mutually exclusive</b>"}.`, why:() => `${A.length} tickets are ${RL[a].pl}: ${listAnd(A)}. ${m ? `You need ${k} new ones, and ${m} that ${m === 1 ? "is" : "are"} already there: ${k + m} tickets in all. Like ${listAnd(S0.slice().sort((x, y) => x - y))}.` : `So choose any ${k} of the others, like ${listAnd(sol)}. Nothing is counted twice.`}` },
    { G:rowPk(upTo(n).map(i => i + 1), { w:42, h:38, per:n === 24 ? 8 : 10, g:4, fs:18 }), sol:S0.map(v => v - 1), uniq:false, what:["ticket", "tickets"], how:"Tap your own tickets.", big:1.05, chk:on => { const V = on.map(i => i + 1), x = V.filter(v => A.includes(v)).length, y = V.length - x; return x === m && y === k ? true : !m && x ? `${listAnd(V.filter(v => A.includes(v)))} ${x === 1 ? "is" : "are"} already ${x === 1 ? RL[a].s : RL[a].pl}, so the two events can both happen.` : m && x !== m ? `${x ? cap(wordN(x)) : "None"} of yours ${x === 1 ? "is" : "are"} already ${x === 1 ? RL[a].s : RL[a].pl}. It should be ${wordN(m)}.` : `That makes ${A.length + y} winning tickets, not ${A.length + k}.`; } }); void N0;
}
/* ---------- what went wrong? ---------- */
const AOM = {
  or:l => { const R = crw(l); return { q:`“${callT(R, "or")} I ${R.say[3]}, so I stay down.”`, L:[["In maths, ‘or’ means one, the other, or both"], ["‘Or’ means neither of them", "Then the wrong people would go up."], ["Only people with both should go up", "That is ‘and’."]], w:"To leave out the people with both, the announcer has to say ‘but not both’." }; },
  add:l => { const z = tkP(l === "sweet" ? "sweet" : "mild", (m, x, y) => m > 0 && m < Math.min(x, y)); if(!z) return null; return { q:`“Tickets 1 to ${z.n}. ${z.A.length} are ${plR(z.a)} and ${z.B.length} are ${plR(z.b)}, so ${NW(`${z.A.length} + ${z.B.length}`)} = ${z.A.length + z.B.length} tickets win with either rule.”`, L:[["Some tickets fit both rules, and they were counted twice"], ["It should be multiplied", "Multiplying is for one thing and then another."], ["Tickets that fit both rules don’t win", "‘Or’ lets them in. They win once."]], w:`${listAnd(z.M)} ${z.M.length === 1 ? "fits" : "fit"} both rules. So ${NW(`${z.A.length} + ${z.B.length} − ${z.M.length}`)} = ${z.u}.` }; },
  not:l => { const R = crw(l), t = sayN(R, "nor", 0); return { q:`“The opposite of ‘${sayN(R, "and", 0)}’ is ‘${t}’.”`, L:[["Someone with only one of them isn’t in either group"], ["They are both the same group", "One has the two together, and the other has none."], ["Opposites don’t need to cover everybody", "They do: everyone is in one group or the other."]], w:`The opposite of both is ‘not both’: one no is enough.` }; },
  exc:l => ({ q:`“A red counter and a blue counter are mutually exclusive, so they are independent.”`, L:[["If it is red, it can’t be blue. So one changes the other’s chance"], ["They aren’t mutually exclusive", "One counter is only one colour, so they are."], ["Independent events can never both happen", "They can. One just doesn’t change the other."]], w:"Once you know it is red, the chance of blue drops to 0. That is as dependent as it gets." }),
  comp:l => { const p = pick([["1", "6", "a 3"], ["2", "5", "a 4"]]); return { q:`“On a die, a ${p[0]} and a ${p[1]} are complementary, because they can’t both happen.”`, L:[[`It could be ${p[2]}: neither of them`], ["They can both happen", "Not on one roll."], ["The chances are different", `Each one is ${FR(1, 6)}.`]], w:"Complementary events are mutually exclusive, and one of them must happen. These are only mutually exclusive." }; },
  prod:l => ({ q:`“60% like olives and 50% like pineapple on pizza. So exactly 30% like both.”`, L:[["Multiplying only works if one doesn’t change the other"], ["It should be 110%", "A percentage of a crowd can’t go past 100%."], ["It should be 10%", "That is the fewest it could be. It could be anywhere from 10% to 50%."]], w:"We aren’t told that liking olives and liking pineapple are independent. All we can say is from 10% to 50%." })
};
const aoMis = misQ("ao-mis", AOM, { sweet:["or", "add"], mild:["or", "add", "not", "comp"], medium:["not", "add", "comp", "exc"], spicy:["exc", "prod", "not"] });
const AOA = [
  ["If two events are mutually exclusive, the chance of both is 0.", "a", "They can’t both happen."], ["If two events are mutually exclusive, their chances add to 1.", "s", "Only when one of them must happen."], ["P(A or B) = P(A) + P(B)", "s", "Only when they can’t both happen."], ["P(A or B) is more than 1.", "n", "No chance is more than 1."], ["If P(A) + P(B) is more than 1, then A and B can both happen.", "a", "There isn’t enough room for them to be apart."],
  ["Complementary events are mutually exclusive.", "a", "And one of them must happen."], ["Mutually exclusive events are complementary.", "s", "Only when nothing else can happen."], ["P(A or B) is less than P(A).", "n", "Everything in A is in ‘A or B’."], ["P(A and B) = P(A) × P(B)", "s", "Only when they are independent."], ["Two events that can each happen, and are mutually exclusive, are independent.", "n", "If one happens, the other’s chance drops to 0."]
];
const aoAsn = level => asnQ({ cat:"ao-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try rolling one die, with events like ‘even’ and ‘less than 3’." }, AOA, 3);
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it.
   Medium: say it exactly, and find what is missing. Spicy: work
   backwards, make one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  vn:typeof vnPlace === "undefined" ? null : {
    sweet:[vnPlace, vnCount, vnSort, vnFill, vnPic, vnWhole, vnGuess, vnMake, vnCh, vnMis],
    mild:[vnPlace, vnFill, vnTapS, vnCount, vnPic, vnGuess, vnUn, vnCh, vnMake, or2(vnMis, vnList)],
    medium:[vnTapS, vnFill, vnPic, vnTri, vnLeast, vnSym, vnUn, vnCh, or2(vnList, vnWord), or2(vnMis, vnAsn)],
    spicy:[vnTri, vnFill, vnMake, vnSym, vnPic, vnUn, vnLeast, vnAsn, or2(vnTapS, vnList), or2(vnGuess, vnMis)] },
  tw:typeof twRead === "undefined" ? null : {
    sweet:[twPeople, twRead, twTap, twFill, twWhere, twCh, twMis, twWrong, twBuild, twRead],
    mild:[twFill, twTap, twVenn, twBuild, twRead, twWrong, twTab, twCh, twAge, or2(twMis, twClue)],
    medium:[twFill, twAge, twVenn, twReport, twCh, twWrong, twClue, twBuild, twMis, or2(twLeast, twTab)],
    spicy:[twMake, twFill, twReport, twAge, twClue, twAsn, twCh, twLeast, twMis, or2(twWrong, twBuild)] },
  ao:typeof aoTap === "undefined" ? null : {
    sweet:[aoUp, aoTap, aoCount, aoTix, aoExc, aoName, aoSame, aoAdd, aoMis, aoOpp],
    mild:[aoTap, aoJust, aoUp, aoExc, aoCount, aoTix, aoOpp, aoLeast, aoAdd, or2(aoMis, aoName)],
    medium:[aoName, aoAdd, aoCmp, aoLeast, aoTix, aoInd, aoOpp, aoMost, aoMis, or2(aoCount, aoTap)],
    spicy:[aoMake, aoAdd, aoInd, aoLeast, aoTap, aoAsn, aoMost, aoJust, aoMis, or2(aoCmp, aoCount)] },
  gv:typeof gvTap === "undefined" ? null : {
    sweet:[gvTap, gvCh, gvWho, gvTurn, gvSort, gvNum, gvSame, gvCh, gvMis, gvMiss],
    mild:[gvTap, gvWay, gvCh, gvSame, gvWhy, gvBig, gvTurn, gvNum, gvInd, or2(gvMis, gvMiss)],
    medium:[gvCh, gvInd, gvWay, gvSpT, gvWhy, gvTree, gvPct, gvSpC, gvMis, or2(gvSort, gvTurn)],
    spicy:[gvMake, gvSpC, gvTree, gvPct, gvAsn, gvMk, gvWhy, gvCh, gvMis, or2(gvSort, gvTurn)] },
  mx:typeof mxPic === "undefined" ? null : { sweet:[mxPic], mild:[mxPic], medium:[mxAlg, mxInd, mxPic], spicy:[mxAlg, mxInd, mxAlg] }
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["vn", "tw", "ao", "gv", "vn", "tw", "mx", "ao", "gv", "tw"], mild:["tw", "vn", "ao", "gv", "tw", "mx", "ao", "gv", "vn", "gv"], medium:["vn", "gv", "tw", "ao", "mx", "gv", "vn", "ao", "tw", "gv"], spicy:["gv", "mx", "ao", "tw", "vn", "gv", "mx", "ao", "gv", "vn"] };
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
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.steps[0].mode ? JSON.stringify([it.steps[0].L, it.steps[0].X, it.steps[0].d, it.steps[0].sol]) : (it.steps[0].tpl || "") + (it.steps[0].rows || []).map(r => r.lab || r.h).join("/")) + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__PBQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (dup(got) && !dup(it))) got = Object.assign(it, { _j:j }); if(!dup(it)) break; }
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
const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number
const startIdx = it => it && it.start && atIx(it.start) || 1;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const i = atIx(MQ.stop); return i == null || i < 1 ? 1 : Math.max(i, startIdx(MQ));
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* a helper step before the check? */
const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };
const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);
function dropSteps(it){
  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]); st.forEach((s, i) => { E.IDX[s.id] = i; });
  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */
  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });
}
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false; MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S; S.set.tab = it.mq.tab; Object.assign(S.set, SETQ, it.set || {});
  S.q = it.mq; S.R = E.derive(it.mq); Object.assign(S, TRANSIENT, { votes:{} });
  E.buildSteps();
  if(it.extra) it.extra.forEach(x => { E.IDX[x.id] = E.ST.length; E.ST.push(Object.assign({ w:[], tip:"", dur:1500 }, x)); });
  /* once it is checked, the tool's own questions are answered */
  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });
  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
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
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => c.toUpperCase())}`;
  return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];
}
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; if(!s) return ""; const [t, tip] = wordsOf(s); return `<span><b>${i}. ${t}</b> ${tip}${i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK : ""}</span>`; };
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
  const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";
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
  if(s.t === "num" && s.chk) return markMake(it, s);
  if(s.t === "num"){
    const n = s.fields.length;
    if(s.vals.some(empty)) return { invalid:n > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    let res = s.fields.map((f, i) => markF(f, s.vals[i]));
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "form") return markForm(it, s);
  if(s.t === "bd") return markBd(it, s);
  if(s.t === "pk") return markPk(it, s);
  if(false){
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
  if(s.sel == null) return { invalid:"Choose an answer first." };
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
  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");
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
  if(s.t === "form") return formHTML(it, s);
  if(s.t === "bd") return bdHTML(it, s);
  if(s.t === "pk") return pkHTML(it, s);
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}|${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${s.rows.every(r => plainT(r.h).length <= 16) ? " inl" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const G1 = s.gph;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${G1 ? " gph" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = lock && o.ok ? " right" : "", L = "ABCDEFGH"[i];
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${lock ? " disabled" : ""}${G1 ? ` aria-label="Choice ${L}${o.h.name ? ": " + esc(o.h.name) : ""}"` : ""}><span class="key">${L}</span>${G1 ? o.h.svg : `<span class="mo">${NB(o.h)}</span>`}</button>`;
    }).join("") + `</div>`;
  }
  const box = i => { if(s.t === "num" && s.fields[i].fr) return frBox(s, i, lock, s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "") + (s.fields[i].unit ? `<span class="unitS">${s.fields[i].unit}</span>` : ""); const f = s.t === "eqn" ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = false, tf = s.fields.some(f => f.fr) && !lock;
  if(s.over) return overH(s, box);
  return s.tpl.split("|").map(L => L.includes("<") ? L : L.replace(/[A-Za-z][A-Za-z ]{2,}/g, m => m.replace(/^(.*?)( *)$/, '<span class="uw">$1</span>$2'))).map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" || s.t === "pk" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "pk" ? " isBd m-pk" : s.over ? " isOv" : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  if(body0) body0.style.zoom = "";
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
  /* a long form with its explanation: a little smaller, before the page may scroll */
  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);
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
  lastInput = card.querySelector("input:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(isDone(s)){ next(); return; }
      nextBox(card, s, inp);
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(s.t === "bd" && !isDone(s)) bindBd(s);
  if(s.t === "pk" && !isDone(s)) bindPk(s);
  bindFr(card, it, s);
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
function focusAnswer(){ const el = $("qCard").querySelector("input:not([readonly])"); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
/* a message that the explanation says again is said once */
function once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\.$/, ""); return m && w.includes(m) ? w : t; }
const EXTRA = new Set(["same", "ball", "also", "circ", "lone", "less", "gal", "lesson", "lim"]);
function landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step; loadModel(it, true);
  if(it.after){ MS.step = landM(it); MS.pr = 1; }
  else if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = landM(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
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
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "vn-place":"Placing something in a Venn diagram", "vn-region":"Reading a Venn diagram", "vn-fill":"Filling in a Venn diagram", "vn-pic":"Which picture tells the truth?", "vn-sym":"Sets and their symbols", "vn-chance":"A chance from a Venn diagram", "vn-rule":"Finding the rule", "vn-make":"Finding something that fits", "vn-least":"The fewest and the most in both", "vn-mis":"Explaining what is true about Venn diagrams",
  "tw-read":"Reading a two-way table", "tw-fill":"Filling in a two-way table", "tw-venn":"Between a table and a Venn diagram", "tw-clue":"Which clue is worth having?", "tw-right":"Finding what can’t be right", "tw-chance":"A chance from a two-way table", "tw-least":"The fewest in one box", "tw-mis":"Explaining what is true about tables",
  "ao-tap":"Who fits the words?", "ao-up":"Following and, or, not", "ao-count":"Counting who fits", "ao-opp":"The opposite, and saying it another way", "ao-exc":"Mutually exclusive and complementary", "ao-add":"Counted twice?", "ao-tix":"One rule or another", "ao-least":"At least, at most and exactly", "ao-ind":"Mutually exclusive or independent?", "ao-make":"Choosing tickets that fit", "ao-mis":"Explaining mistakes with and, or, not",
  "gv-group":"Who is still in?", "gv-ch":"A chance when we know something", "gv-way":"The other way round", "gv-turn":"If, then, turned round", "gv-ind":"Does the clue change the chance?", "gv-base":"A small share of a big group", "gv-tree":"Given, on a tree", "gv-pct":"Shares of a group", "gv-claim":"Valid, not valid, or can’t tell", "gv-make":"Making a crowd that fits", "gv-mis":"Explaining mistakes with given",
  "mx-way":"Choosing the way in", "mx-alg":"Algebra in a Venn diagram or a table"
};
const SUB = {
  vn:"Ten questions on Venn diagrams. Everything has one place, and the whole circle counts.",
  tw:"Ten questions on two-way tables. Every row and every column adds up.",
  ao:"Ten questions on three little words. Who counts, and who was counted twice?",
  gv:"Ten questions on what we already know. Who is still in?",
  mix:"Ten questions from the whole topic: Venn diagrams, tables, and, or, not, conditions and claims."
};
const DESC = {
  vn:{ sweet:"Where does it go? How many are in the circle?", mild:"Fill in the regions, and meet ∩, ∪ and ′.", medium:"Fewest and most, three circles, and the picture that is always true.", spicy:"Work backwards, and find numbers that fit." },
  tw:{ sweet:"Read a box or a total, and count the people yourself.", mild:"Fill in the gaps. Change a table into a Venn diagram.", medium:"Percentages, three columns, and a report that can’t be right.", spicy:"Choose the clue that is worth having, and make a table of your own." },
  ao:{ sweet:"Who goes up? Tap the ones that fit the words.", mild:"Tickets with two rules. Which ones were counted twice?", medium:"Mutually exclusive, complementary, at least and at most.", spicy:"Work backwards from the chances, and choose your own tickets." },
  gv:{ sweet:"We know something now. Who is still in?", mild:"The same words, the other way round. Is the claim valid?", medium:"Does the clue change the chance? Emails that say FREE.", spicy:"Conditions on a tree, and a crowd of your own." },
  mix:{ sweet:"Pictures and people from the whole topic.", mild:"Diagrams, tables, tickets and claims.", medium:"Choose the way in. Percentages and chances.", spicy:"Work backwards, use algebra, and judge a claim." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
/* =====================================================================
   THE CALCULATOR: the site's MMT-100AU, docked.
   Written from tools/quiz-frame/calc/dock.js, the one source: change it
   there, then build the quizzes again (README beside it).
   o = { key:  where "open or closed" is remembered (localStorage),
         input: () => the answer box used last (or null),
         put:   (box, text, value) => puts the result in that box, false if it can't,
         opened: () => runs when a student opens it,
         stats: true: the Statistics results can be tapped to put one in the answer
                (n, Σx, Σx², x̄, σx, sx; the quartiles and the median are left out: they are what the quiz asks for),
         statPut: () => runs when a statistic is put in }
   ===================================================================== */
const MMT_DOCK = o => {
  const id = x => document.getElementById(x), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  let open = false, pos = null;
  const frame = () => id("calcFrame");
  const win = () => { try{ return frame().contentWindow || null; } catch(e){ return null; } };
  const api = () => { try{ return win().MMTCalc || null; } catch(e){ return null; } };
  const box = () => { const b = o.input(); return b && !b.readOnly && !b.disabled && document.contains(b) ? b : null; };
  function size(){
    const el = id("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const room = innerHeight - (el.offsetHeight - frame().offsetHeight) - 24;
    const h = Math.round(Math.min(room, lim(small ? innerHeight * .62 : innerHeight - 150, 360, 640)));
    el.style.setProperty("--ch", h + "px"); el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = id("calc"); if(!pos){ el.style.left = el.style.top = el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = lim(pos.x, 6, innerWidth - r.width - 6); pos.y = lim(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){ if(allowed) id("calcPut").disabled = !box(); }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open) o.opened();
    id("calc").hidden = !open;
    const b = id("calcBtn"); b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(open)); b.classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", "/calculator/?embed=1");
    if(!quiet){ try{ localStorage.setItem(o.key, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); if(!quiet) focusIt(); }
  }
  /* with a keyboard and a mouse, what is typed next goes to the calculator */
  function focusIt(){ if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return; try{ win().focus(); } catch(e){} }
  const shake = () => { const b = id("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); };
  /* as few digits as it needs: 1016.5, not 1016.4999999999999 */
  const plain = v => String(+v.toPrecision(11));
  function put(v){
    const b = box(); if(!b) return false;
    if(v == null || !isFinite(v)){ shake(); return false; }
    if(o.put(b, plain(v), v) === false) return false;
    b.classList.remove("right", "wrong"); b.focus({ preventScroll:true });
    const cell = b.closest(".cell") || b; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
    return true;
  }
  /* the frame has loaded: Escape closes it, and a Statistics result can be tapped */
  function ready(){
    const w = win(), d = w && w.document; if(!d || !w.MMTCalc) return;
    d.addEventListener("keydown", e => { if(e.key === "Escape"){ toggle(false); const b = box(); if(b) b.focus({ preventScroll:true }); } });
    if(open && document.activeElement === frame()) focusIt();
    const tab = o.stats && d.getElementById("statResTable"); if(!tab) return;
    const st = d.createElement("style");
    st.textContent = "#statResTable tr:nth-child(n+7){display:none}#statResTable tr{cursor:pointer}#statResTable tr:hover td{background:rgba(22,163,74,.16)}"
      + "#statResTable td:last-child::after{content:' ↵';opacity:.55}.mmtTap{margin:.5em 0 0;font-size:4.4cqw;font-weight:700;text-align:center}";
    d.head.append(st);
    const p = d.createElement("p"); p.className = "mmtTap"; p.textContent = "Tap a result to put it in your answer."; tab.after(p);
    tab.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      const v = parseFloat(tr.cells[1].textContent.replace(/−/g, "-").replace(/[\s\u00a0\u202f]/g, ""));
      if(isFinite(v) && put(v) && o.statPut) o.statPut();
    });
  }
  function build(){
    if(!allowed){ id("calcBtn").hidden = true; id("calc").hidden = true; return; }
    frame().addEventListener("load", ready);
    id("calcBtn").addEventListener("click", () => toggle());
    id("calcClose").addEventListener("click", () => toggle(false));
    id("calcPut").addEventListener("mousedown", e => e.preventDefault());
    id("calcPut").addEventListener("click", () => { const c = api(); if(c) put(c.value); });
    /* a new question, or another box: can the result go anywhere? */
    if(id("qCard")) new MutationObserver(paint).observe(id("qCard"), { childList:true, subtree:true });
    document.addEventListener("focusin", paint);
    const head = id("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = id("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    const stop = () => { dg = null; }; head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    document.addEventListener("keydown", e => {
      if(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target && e.target.isContentEditable) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !id("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(o.key); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, put, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
};
const Calc = (() => {
  let may = false;
  const D = MMT_DOCK({ key:"mmt.probabilityQuiz.calc", input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
    put:(inp, t) => { const it = cur(); if(!it) return false; const s = it.steps[0]; if(inp.dataset.fr != null){ const A = [...$("qCard").querySelectorAll(`[data-fr="${inp.dataset.fr}"]`)]; A.forEach(e => { e.value = ""; }); A[0].value = t; s.vals[+inp.dataset.fr] = t; lastInput = A[0]; } else { inp.value = t; s.vals[+inp.dataset.v] = t; } } });
  const atLevel = () => D.allowed && !!Q.levelKey && !lowL(Q.levelKey), no = () => { const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Fractions are quicker here.", "warn"); };
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(D.open && !may) D.toggle(false, true); }
  function build(){
    /* the dock's own button and C key wait for these two */
    $("calcBtn").addEventListener("click", e => { if(!may && !D.open){ e.stopImmediatePropagation(); no(); } }, true);
    document.addEventListener("keydown", e => { if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !may && !D.open && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || "")){ e.stopImmediatePropagation(); no(); } }, true);
    D.build(); if(D.open) D.toggle(false, true); $("calcBtn").hidden = true;
  }
  return { build, toggle:on => { if(on && !may) return no(); D.toggle(on); }, paint:D.paint, allowed:D.allowed, sync, atLevel, keepOnScreen:D.keepOnScreen, get open(){ return D.open; }, get api(){ return D.api; } };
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
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed || lowL(Q.levelKey) ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"statistics-probability", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
window.__PBQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, chF, rowPk, vennPk, tabPk, vennQ, tabQ, circG, crw, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
