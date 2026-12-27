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
ENG.vd = (function(HOOK){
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
  const STORE = "mmt.venns.v2";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Guess my rules", 2:"Sort it", 3:"Which picture?", 4:"Say it in sets", 5:"Every region" };
  const SET0 = { tab:1, lvl:"a", tp:"mix", cmp:"p", form:"f" };
  const IC = {
    ask:`<circle cx="8.700" cy="12" r="6.200"/><circle cx="15.300" cy="12" r="6.200"/><path d="M10.700 10.400c.200-1.700 2.800-1.600 2.600.200-.100 1-1.300 1.100-1.300 2.200M12 15v.100"/>`,
    hoop:`<circle cx="7" cy="9.500" r="4.700"/><circle cx="17" cy="9.500" r="4.700"/><rect x="9.800" y="16.500" width="4.400" height="4.400" rx="1"/>`,
    pics:`<circle cx="6.300" cy="7" r="3.600"/><circle cx="10.300" cy="7" r="3.600"/><circle cx="17.500" cy="17" r="4.800"/><circle cx="16.400" cy="18.200" r="2.100"/><circle cx="4.600" cy="17.500" r="2.200"/><circle cx="10" cy="17.500" r="2.200"/>`,
    sets:`<path d="M6 19v-8a6 6 0 0 1 12 0v8"/>`,
    every:`<circle cx="9" cy="9" r="5.400"/><circle cx="15" cy="9" r="5.400"/><circle cx="12" cy="14.600" r="5.400"/>`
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


  /* ================= relate/tri.js: triangles, their marks, and every place a corner can go (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js and parts.js. A triangle is P = [[x, y], [x, y], [x, y]], anticlockwise, y up; corner i is opposite side i.
       facts      sidesOf(P), angsOf(P) · kindS(P) "e", "i" or "s" (isosceles is AT LEAST two equal sides, so eqAt(P) is not empty for "e" either) · kindA(P) "a", "r", "o" or "f" (flat: no triangle) · eqAt(P) the corners where two equal sides meet
                  angW(P) the three angles in whole degrees: they add to 180, equal ones stay equal, and only a right angle says 90
       making     triSS(a, b, c) from its sides · triAA(A, B, C, size) from its angles · turnP(p, deg)
       places     locOf(P, i, f) every place for corner i that keeps the fact f true: a line or a circle. f = { t:"eq", v } two equal sides meet at corner v, { t:"ra", v } a right angle at v, or { t:"an", v, d } an angle of d degrees at v
                  onto(l, p) the nearest place on it · meetL(l, m) where two of them cross · snapC(P, i, p, o) where a dragged corner lands: o.hold a fact that stays true, o.facts the ones it can land on, o.tol
       names      sN(i, n) the side opposite corner i, letters in order · aN_(i, n) ∠A · KS, KA the words · fullK(P) "right-angled isosceles"
       drawing    viewIn(b, win) the model in the room b · tiltW(P, deg, m) a window that fits · triS the triangle: letters, tick marks, arcs, the right-angle box, lengths and angle sizes · placeS a line or a circle of places, drawn as far as t and cut off at the room (clipB) · angS an angle with no triangle yet · zoneS the regions by angle · mapW the window for the whole map
     The picture never says more than the marks: a tick, an arc and a box are only drawn when the step gives them. */
  const TRC = { eq:"#6d28d9", ra:"#c2410c", eqL:"#a78bfa", raL:"#fb923c", ac:"#1d4ed8", ob:"#be185d", acF:"#e8f1ff", obF:"#fdeaf3", raF:"#ffedd5", fill:"#f4f7fb", edge:"#1e293b" }, DEG = Math.PI / 180;
  const KS = { e:"equilateral", i:"isosceles", s:"scalene" }, KA = { a:"acute-angled", r:"right-angled", o:"obtuse-angled" }, KC = { a:TRC.ac, r:TRC.ra, o:TRC.ob };
  const sidesOf = P => [dist(P[1], P[2]), dist(P[2], P[0]), dist(P[0], P[1])], midP = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const angsOf = P => P.map((p, i) => { const q = P[(i + 1) % 3], r = P[(i + 2) % 3], a = [q[0] - p[0], q[1] - p[1]], b = [r[0] - p[0], r[1] - p[1]]; return Math.atan2(Math.abs(a[0] * b[1] - a[1] * b[0]), a[0] * b[0] + a[1] * b[1]) / DEG; });
  const sameL = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(a, b);
  const eqAt = P => { const s = sidesOf(P); return [0, 1, 2].filter(i => sameL(s[(i + 1) % 3], s[(i + 2) % 3])); };
  const flatP = P => { const s = sidesOf(P); return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0])) < .012 * Math.max(...s) ** 2; };
  const kindS = P => { const n = eqAt(P).length; return n === 3 ? "e" : n ? "i" : "s"; };
  const bigA = P => { const a = angsOf(P); return a.indexOf(Math.max(...a)); };
  const kindA = P => { if(flatP(P)) return "f"; const m = Math.max(...angsOf(P)); return Math.abs(m - 90) < .02 ? "r" : m > 90 ? "o" : "a"; };
  function angW(P){
    const a = angsOf(P), k = kindA(P), q = eqAt(P), r = a.map(Math.round); if(k === "f") return r;
    if(q.length === 3) return [60, 60, 60];
    if(q.length){ const v = q[0], i = (v + 1) % 3, j = (v + 2) % 3; let z = k === "r" ? Math.round(a[i]) : clamp(Math.round(a[i]), 1, 89); if(k === "a" && 180 - 2 * z >= 90) z = 46; if(k === "o" && 180 - 2 * z <= 90) z = 44; const o = []; o[i] = o[j] = z; o[v] = 180 - 2 * z; return o; }
    const b = a.indexOf(Math.max(...a)); if(k === "r") r[b] = 90; if(k === "o" && r[b] <= 90) r[b] = 91; if(k === "a" && r[b] >= 90) r[b] = 89;
    const [i, j] = [0, 1, 2].filter(x => x !== b).sort((x, y) => a[x] - a[y]); r[i] = Math.max(1, r[i]); r[j] = 180 - r[b] - r[i]; if(r[j] >= 90){ r[j] = 89; r[i] = 180 - r[b] - r[j]; } return r;
  }
  const turnP = (p, d) => { const c = Math.cos(d * DEG), s = Math.sin(d * DEG); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* its middle at (0, 0); AB runs across */
  const centred = P => { const m = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; return P.map(p => [p[0] - m[0], p[1] - m[1]]); };
  const triSS = (a, b, c) => { const x = (b * b + c * c - a * a) / (2 * c); return [[-c / 2, 0], [c / 2, 0], [x - c / 2, Math.sqrt(Math.max(0, b * b - x * x))]]; };
  const triAA = (A, B, C, z) => { const s = [A, B, C].map(d => Math.sin(d * DEG)), k = (z || 10) / Math.max(...s); return triSS(s[0] * k, s[1] * k, s[2] * k); };

  /* ---------------- places ---------------- */
  const dirP = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; }, perpP = d => [-d[1], d[0]];
  function locOf(P, i, f){
    const j = (i + 1) % 3, k = (i + 2) % 3;
    if(f.t === "an"){ if(f.v !== i) return { p:P[f.v], d:dirP(P[f.v], P[i]) }; const m = midP(P[j], P[k]), a = dirP(P[j], P[k]), n = perpP(a), up = (P[i][0] - m[0]) * n[0] + (P[i][1] - m[1]) * n[1] < 0 ? -1 : 1, h = dist(P[j], P[k]) / 2, z = h / Math.tan(f.d * DEG) * up; return { c:[m[0] + n[0] * z, m[1] + n[1] * z], r:h / Math.sin(f.d * DEG) }; }
    if(f.t === "eq"){ if(f.v === i) return { p:midP(P[j], P[k]), d:perpP(dirP(P[j], P[k])) }; const w = f.v === j ? k : j; return { c:P[f.v], r:dist(P[f.v], P[w]) }; }
    if(f.v === i) return { c:midP(P[j], P[k]), r:dist(P[j], P[k]) / 2 }; const w = f.v === j ? k : j; return { p:P[f.v], d:perpP(dirP(P[f.v], P[w])) };
  }
  const onto = (l, p) => { if(l.c){ const d = dist(l.c, p); return d < 1e-9 ? [l.c[0], l.c[1] + l.r] : [l.c[0] + (p[0] - l.c[0]) / d * l.r, l.c[1] + (p[1] - l.c[1]) / d * l.r]; } const t = (p[0] - l.p[0]) * l.d[0] + (p[1] - l.p[1]) * l.d[1]; return [l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]; };
  function meetL(l, m){
    if(l.c && m.c){ const d = dist(l.c, m.c); if(d < 1e-9 || d > l.r + m.r + 1e-9 || d < Math.abs(l.r - m.r) - 1e-9) return []; const a = (l.r * l.r - m.r * m.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.r * l.r - a * a)), u = dirP(l.c, m.c), q = [l.c[0] + u[0] * a, l.c[1] + u[1] * a]; return h < 1e-6 ? [q] : [[q[0] - u[1] * h, q[1] + u[0] * h], [q[0] + u[1] * h, q[1] - u[0] * h]]; }
    if(m.c) return meetL(m, l);
    if(l.c){ const q = onto(m, l.c), d = dist(q, l.c); if(d > l.r + 1e-9) return []; const h = Math.sqrt(Math.max(0, l.r * l.r - d * d)); return h < 1e-6 ? [q] : [[q[0] + m.d[0] * h, q[1] + m.d[1] * h], [q[0] - m.d[0] * h, q[1] - m.d[1] * h]]; }
    const z = l.d[0] * m.d[1] - l.d[1] * m.d[0]; if(Math.abs(z) < 1e-9) return []; const t = ((m.p[0] - l.p[0]) * m.d[1] - (m.p[1] - l.p[1]) * m.d[0]) / z; return [[l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]];
  }
  const EQS = [{ t:"eq", v:0 }, { t:"eq", v:1 }, { t:"eq", v:2 }], RAS = [{ t:"ra", v:0 }, { t:"ra", v:1 }, { t:"ra", v:2 }];
  /* the corner lands on a place that means something when it is close to one, so that "equal" and "90°" are exact */
  function snapC(P, i, p, o){
    const tol = o.tol, near = L => L.map(q => [q, dist(q, p)]).filter(z => z[1] < tol * 1.5).sort((a, b) => a[1] - b[1])[0], put = q => P.map((z, k) => k === i ? q : z), ok = q => !flatP(put(q)), F = (o.facts || []).map(f => locOf(P, i, f));
    if(o.hold){ const H = o.hold.map(f => locOf(P, i, f)); if(H.length > 1) return P[i]; const q = onto(H[0], p), c = [].concat(...F.map(l => meetL(H[0], l))).filter(ok).map(z => [z, dist(z, q)]).filter(z => z[1] < tol * 1.3).sort((a, b) => a[1] - b[1])[0]; return c ? c[0] : q; }
    const X = []; F.forEach((l, a) => F.forEach((m, b) => { if(b > a) X.push(...meetL(l, m)); })); const x = near(X.filter(ok)); if(x) return x[0];
    const c = F.map(l => onto(l, p)).filter(ok).map(q => [q, dist(q, p)]).filter(z => z[1] < tol).sort((a, b) => a[1] - b[1])[0]; return c ? c[0] : p;
  }

  /* ---------------- names ---------------- */
  const sN = (i, n) => [n[1] + n[2], n[0] + n[2], n[0] + n[1]][i], aN_ = (i, n) => `∠${n[i]}`, fullK = P => { const a = kindA(P), s = kindS(P); return s === "e" ? KS.e : `${KA[a]} ${KS[s]}`; };
  const cmT = v => `${vs(v, 1)} cm`;

  /* ---------------- drawing ---------------- */
  function viewIn(b, w){ const s = Math.min(b.w / (w.x1 - w.x0), b.h / (w.y1 - w.y0)), ox = b.x + b.w / 2 - (w.x0 + w.x1) / 2 * s, oy = b.y + b.h / 2 + (w.y0 + w.y1) / 2 * s; return { s, b, pt:p => [ox + p[0] * s, oy - p[1] * s], inv:q => [(q[0] - ox) / s, (oy - q[1]) / s] }; }
  /* a window round some triangles, each turned: m = room round the outside, as a part of the size */
  function tiltW(L, m){ const Q = [].concat(...L.map(([P, d]) => P.map(p => turnP(p, d || 0)))), x = Q.map(q => q[0]), y = Q.map(q => q[1]), W = { x0:Math.min(...x), x1:Math.max(...x), y0:Math.min(...y), y1:Math.max(...y) }, g = Math.max(W.x1 - W.x0, W.y1 - W.y0) * (m == null ? .17 : m); return { x0:W.x0 - g, x1:W.x1 + g, y0:W.y0 - g, y1:W.y1 + g }; }
  const mapW = (L, up) => up ? { x0:-1.56 * L, x1:1.56 * L, y0:-.3 * L, y1:up * L } : { x0:-1.56 * L, x1:1.56 * L, y0:-1.09 * L, y1:1.09 * L };
  const out1 = (q, c) => { const d = dist(q, c); return d < 1e-6 ? [0, -1] : [(q[0] - c[0]) / d, (q[1] - c[1]) / d]; };
  /* q = the corners on the screen. o: n letters · t tick marks on each side · a arcs at each corner · box corners with a right-angle box · sl, al words on the sides and in the angles · sc, ac their colours · hs side to light up · ha angle to light up · fill · o */
  function triS(sp, key, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o, c = [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3], lw_ = Math.max(2.6, u * .19), S3 = [[1, 2], [2, 0], [0, 1]], len = sidesOf(q), mn = Math.min(...len), an = angsOf(q);
    if(o.fill !== "none") sp.push(pgS(key + "f", q, { fill:o.fill || TRC.fill, c:"none", sw:0, o:op * (o.fo == null ? 1 : o.fo), z:o.z || 0 }));
    [0, 1, 2].forEach(i => {
      const p = q[i], a = out1(q[(i + 1) % 3], p), b = out1(q[(i + 2) % 3], p), th = an[i] * DEG, rr = Math.min(u * 1.75, len[(i + 1) % 3] * .42, len[(i + 2) % 3] * .42), box = o.box && o.box.includes(i), n = o.a ? o.a[i] : 0, hot = o.ha === i || o.ac && o.ac[i], col = hot ? (o.ac && o.ac[i]) || TRC.ra : box ? TRC.ra : n ? TRC.eq : COL.muted;
      const arc = r => { const s = [p[0] + a[0] * r, p[1] + a[1] * r], e = [p[0] + b[0] * r, p[1] + b[1] * r], w = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0; return `M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 ${w} ${f1(e[0])} ${f1(e[1])}`; };
      if(hot && an[i] > .5) sp.push(rawS(key + "w" + i, `<path d="${arc(rr)}L${f1(p[0])} ${f1(p[1])}Z" fill="${col}" opacity=".17"/>`, { z:1, o:op }));
      if(box){ const r = Math.min(u * .92, rr * .7), s = [p[0] + a[0] * r, p[1] + a[1] * r], e = [p[0] + b[0] * r, p[1] + b[1] * r]; sp.push(rawS(key + "b" + i, `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + b[0] * r)} ${f1(s[1] + b[1] * r)}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
      else if(n || hot){ let h = ""; const m = Math.max(1, n); for(let j = 0; j < m; j++) h += `<path d="${arc(rr - j * u * .32)}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .78)}"/>`; if(an[i] > .5) sp.push(rawS(key + "a" + i, h, { z:2, o:op })); }
      const al = o.al && o.al[i]; if(al){
        const fs = (o.fs || u) * .98, w = txW(al, fs), w_ = w, hs = Math.min(89, an[i] / 2) * DEG; let d = [a[0] + b[0], a[1] + b[1]]; const dl = Math.hypot(...d); d = dl < .05 ? [-(a[1]), a[0]] : [d[0] / dl, d[1] / dl]; if(dl < .05 && d[1] > 0) d = [-d[0], -d[1]];
        const hw = Math.abs(d[1]) * w / 2 + Math.abs(d[0]) * fs * .42 + fs * .16, hl = Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * fs * .42, r0 = box ? u * 1.25 : (n || hot) ? rr : 0, dd = Math.max(r0 + hl + fs * .28, hl + hw / Math.tan(hs)), at = z => ({ x:p[0] + d[0] * z, y:p[1] + d[1] * z + fs * .35 });
        /* a narrow angle is labelled beside its corner, outside the triangle; a right angle has its box, so its 90° is left out when there is no room */
        const e0 = [[a, b], [b, a]].map(([t, w]) => { let m = [-t[1], t[0]]; if(m[0] * w[0] + m[1] * w[1] > 0) m = [-m[0], -m[1]]; const k = Math.abs(m[1]) * fs * .95 + Math.abs(m[0]) * (w_ / 2 + fs * .45); return { x:p[0] + t[0] * fs * 2.4 + m[0] * k, y:p[1] + t[1] * fs * 2.4 + m[1] * k + fs * .35 }; }), nd = (z, k) => { const c0 = at(z); return { x:c0.x + (b[0] - a[0]) * fs * k, y:c0.y + (b[1] - a[1]) * fs * k }; }, C_ = [at(dd), nd(dd, .22), nd(dd, -.22), at(dd + fs * .5), nd(dd + fs * .5, .3), nd(dd + fs * .5, -.3), at(dd + fs * 1.1)], far = dd > 5.4 * fs || dd > .62 * Math.min(len[(i + 1) % 3], len[(i + 2) % 3]), Z_ = box ? C_ : far ? e0.concat(C_) : C_.concat(e0);
        sp.push(txS(key + "A" + i, Z_[0].x, Z_[0].y, al, { fs, c:hot ? col : box ? TRC.ra : COL.line, o:op, pri:6, z:3, alts:Z_.slice(1), drop:!!box || !!o.dropA }));
      }
    });
    S3.forEach(([a, b], i) => {
      const hot = o.sc && o.sc[i], col = hot || (o.t && o.t[i] ? TRC.eq : TRC.edge); if(!(o.ds === i && flatP(q))) sp.push(lnS(key + "s" + i, q[a], q[b], col, { sw:lw_ * (o.hs === i ? 1.9 : 1), o:op, z:2, dash:o.ds === i ? `${f1(u * .5)} ${f1(u * .42)}` : null }));
      const n = o.t ? o.t[i] : 0, m = midP(q[a], q[b]), d = out1(q[b], q[a]), nr = [-d[1], d[0]];
      if(n && len[i] > 4){ let h = ""; const K = []; for(let j = 0; j < n; j++){ const z = (j - (n - 1) / 2) * u * .36, x = m[0] + d[0] * z, y = m[1] + d[1] * z, L = u * .42; const L_ = L * 1.35; K.push({ x1:x - nr[0] * L_, y1:y - nr[1] * L_, x2:x + nr[0] * L_, y2:y + nr[1] * L_ }); h += `M${f1(x - nr[0] * L)} ${f1(y - nr[1] * L)}L${f1(x + nr[0] * L)} ${f1(y + nr[1] * L)}`; } sp.push(rawS(key + "t" + i, `<path class="tk" d="${h}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .95)}" stroke-linecap="round"/>`, { z:3, o:op, lines:K })); }
      const s = o.sl && o.sl[i]; if(s && len[i] > 4){ const fs = o.fs || u, w = txW(s, fs), v = o.flat ? [0, 1] : (nr[0] * (m[0] - c[0]) + nr[1] * (m[1] - c[1])) < 0 ? [-nr[0], -nr[1]] : nr, off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (n ? .72 : .5), at = (z, t) => ({ x:m[0] + v[0] * off * z + d[0] * t * len[i], y:m[1] + v[1] * off * z + d[1] * t * len[i] + fs * .35 }); const p0 = at(1, 0); sp.push(txS(key + "S" + i, p0.x, p0.y, s, { fs, drop:!!o.dropA, c:hot || COL.ink, o:op, pri:7, z:3, alts:[at(1, .16), at(1, -.16), at(1.35, 0), at(1.35, .2), at(1.35, -.2), Object.assign(at(-1, 0), { pen:4 })] })); }
    });
    if(o.n) [0, 1, 2].forEach(i => {
      const p = q[i], a = out1(q[(i + 1) % 3], p), b = out1(q[(i + 2) % 3], p); let d = [-(a[0] + b[0]), -(a[1] + b[1])]; const dl = Math.hypot(...d); if(dl < .12){ const m = out1(p, c); d = Math.hypot(...m) < .5 ? [0, -1] : m; } else d = [d[0] / dl, d[1] / dl];
      const fs = (o.fs || u) * 1.12, z = o.hd && o.hd.includes(i) ? u * 1.55 : u * .98, at = k => ({ x:p[0] + d[0] * z * k, y:p[1] + d[1] * z * k + fs * .35 }), sd = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(v => ({ x:p[0] + v[0] * z * 1.12, y:p[1] + v[1] * z * 1.12 + fs * .35, pen:2 }));
      sp.push(txS(key + "N" + i, at(1).x, at(1).y, o.n[i], { fs, c:o.nc && o.nc[i] || COL.ink, o:op, pri:8, z:4, alts:[at(1.3)].concat(sd, [at(1.7)]) }));
    });
  }
  /* a line or a circle of places. V the view, l from locOf, t how much of it is drawn: for a line, how far (in model units) from its middle; for a circle, degrees each way from the heading h0 */
  function placeS(sp, key, V, l, t, o){
    o = o || {}; const c = o.c || TRC.eqL, sw = o.sw || Math.max(2.8, G.u * .21), op = o.o == null ? 1 : o.o, b = V.b; if(!(t > 1e-6) || op <= 0) return;
    if(l.c){
      const m = V.pt(l.c), r = l.r * V.s, h = (o.h0 || 0) * DEG, T = Math.min(180, t) * DEG, at = g => [m[0] + r * Math.cos(g), m[1] - r * Math.sin(g)], n = 28, seg_ = []; for(let i = 0; i < n; i++){ const p = at(h - T + 2 * T * i / n), q = at(h - T + 2 * T * (i + 1) / n); seg_.push({ x1:p[0], y1:p[1], x2:q[0], y2:q[1] }); }
      const a = at(h - T), z = at(h), e = at(h + T), over = m[0] - r < b.x - 1 || m[0] + r > b.x + b.w + 1 || m[1] - r < b.y - 1 || m[1] + r > b.y + b.h + 1, id = `cp${[b.x, b.y, b.w, b.h].map(v => Math.round(v)).join("_")}`;
      const p = `<path d="${t >= 180 ? `M${f1(m[0] - r)} ${f1(m[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(m[0] + r)} ${f1(m[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(m[0] - r)} ${f1(m[1])}Z` : `M${f1(a[0])} ${f1(a[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(z[0])} ${f1(z[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}`}" fill="none" stroke="${c}" stroke-width="${f1(sw)}" stroke-linecap="${o.dash ? "butt" : "round"}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
      sp.push(rawS(key, over ? `<defs><clipPath id="${id}"><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}"/></clipPath></defs><g clip-path="url(#${id})">${p}</g>` : p, { z:1, o:op, lines:o.quiet ? null : seg_ }));
    } else {
      const p = V.pt([l.p[0] - l.d[0] * t, l.p[1] - l.d[1] * t]), q = V.pt([l.p[0] + l.d[0] * t, l.p[1] + l.d[1] * t]), k = clipB(p, q, b); if(k) sp.push(lnS(key, k[0], k[1], c, { sw, o:op, z:1, dash:o.dash }));
    }
  }
  /* the part of a line that is inside the room */
  function clipB(p, q, b){ let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1]; for(const [d, s, lo, hi] of [[dx, p[0], b.x, b.x + b.w], [dy, p[1], b.y, b.y + b.h]]){ if(Math.abs(d) < 1e-9){ if(s < lo - .5 || s > hi + .5) return null; continue; } let a = (lo - s) / d, c = (hi - s) / d; if(a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return null; } return [[p[0] + dx * t0, p[1] + dy * t0], [p[0] + dx * t1, p[1] + dy * t1]]; }
  /* an angle on its own at a (screen), from heading h0 turning through d degrees (anticlockwise), with its size. A right angle gets its box */
  function angS(sp, key, a, h0, d, o){
    const u = G.u, r = o.r || u * 1.75, c = o.c || KC[d === 90 ? "r" : d > 90 ? "o" : "a"], at = (g, z) => [a[0] + z * Math.cos(g * DEG), a[1] - z * Math.sin(g * DEG)], s = at(h0, r), e = at(h0 + d, r), op = o.o == null ? 1 : o.o, w = Math.max(2.2, u * .15);
    if(Math.abs(d - 90) < .02){ const z = u * .92, p = at(h0, z), q = at(h0 + 90, z); sp.push(rawS(key, `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(p[0] + q[0] - a[0])} ${f1(p[1] + q[1] - a[1])}L${f1(q[0])} ${f1(q[1])}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
    else sp.push(rawS(key, `<path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}L${f1(a[0])} ${f1(a[1])}Z" fill="${c}" opacity=".15"/><path d="M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${c}" stroke-width="${f1(w)}"/>`, { z:1, o:op }));
    if(o.lab){ const m = h0 + d / 2, n = d < 20, z = Math.max(d === 90 ? u * 2.1 : r + u * 1.2, u * .75 / Math.sin(Math.min(80, d / 2) * DEG)), up = Math.cos(m * DEG) > 0 ? h0 + d : h0, t = at(up, u * 2.6), p = n ? [t[0], t[1] - u * .95] : at(m, z), q = n ? [t[0], t[1] + u * 1.2] : at(m, z * 1.35); sp.push(txS(key + "L", p[0], p[1] + u * .35, o.lab, { c, o:op, pri:6, z:3, alts:[{ x:q[0], y:q[1] + u * .35 }] })); }
  }
  /* which kind of triangle C makes, as colours on the board. L = AB, z = { A, B, C, m } how strong each part is: past the line at A, past the line at B, inside the circle, the rest */
  function zoneS(sp, key, V, L, z, words){
    const b = V.b, xa = clamp(V.pt([-L / 2, 0])[0], b.x, b.x + b.w), xb = clamp(V.pt([L / 2, 0])[0], b.x, b.x + b.w), m = V.pt([0, 0]), r = L / 2 * V.s, u = G.u, rc = (k, x0, x1, c, o) => { if(o > 0 && x1 > x0) sp.push(rawS(key + k, `<rect x="${f1(x0)}" y="${f1(b.y)}" width="${f1(x1 - x0)}" height="${f1(b.h)}" fill="${c}"/>`, { z:0, o })); };
    rc("m", xa, xb, TRC.acF, z.m || 0); rc("A", b.x, xa, TRC.obF, z.A || 0); rc("B", xb, b.x + b.w, TRC.obF, z.B || 0);
    if(z.C > 0) sp.push(rawS(key + "C", `<circle cx="${f1(m[0])}" cy="${f1(m[1])}" r="${f1(r)}" fill="${TRC.obF}"/>`, { z:0, o:z.C }));
    if(words){ const T = (k, x, y, t, c, o, alts) => { if(o > .02) sp.push(txS(key + "w" + k, x, y, t, { cls:"ui", fs:u * .84, c, o, pri:1, drop:true, alts, z:2 })); }, y = b.y + u * 1.5;
      T("A", (b.x + xa) / 2, y, "obtuse", TRC.ob, z.A || 0, [[.8], [.65]].map(([k]) => ({ x:(b.x + xa) / 2, y:b.y + b.h * k }))); T("B", (b.x + b.w + xb) / 2, y, "obtuse", TRC.ob, z.B || 0, [.8, .65].map(k => ({ x:(b.x + b.w + xb) / 2, y:b.y + b.h * k })));
      T("C", m[0], m[1] + r * .62, "obtuse", TRC.ob, z.C || 0, [{ x:m[0], y:m[1] - r * .5 }, { x:m[0] - r * .45, y:m[1] + r * .4 }]); T("m", m[0], y, "acute", TRC.ac, z.m || 0, [{ x:(xa + m[0]) / 2, y }, { x:(xb + m[0]) / 2, y }, { x:m[0], y:b.y + b.h - u * .8 }, { x:(xa + m[0]) / 2, y:b.y + b.h - u * .8 }]); }
  }


  /* ================= relate/four.js: quadrilaterals, their marks, and what stays true when they are pulled (the Properties of Geometrical Figures series, Stage 4) =================
     After stage.js, bits.js, steps.js, parts.js and tri.js. A quadrilateral is P = [[x, y] × 4], anticlockwise, y up. Side 0 is AB, 1 BC, 2 DC, 3 AD, so that AB ∥ DC and AD ∥ BC are written the same way round.
       making     sqQ(a) · reQ(w, h) · rhQ(a, deg) · paQ(a, b, deg) · kiQ(w, down, up) A at the bottom, AB = AD · trQ(a, c, h, x) AB = a, DC = c, starting x along · QD(p, q, r, s, f, g) from its diagonals: AM, BM, CM, DM, the angle AMB and the heading of AC · all with their middle at (0, 0)
       changing   dOf(P) its diagonals (null when they don’t cross inside it) · mixQ(P, Q, t) part of the way from one to the other: equal halves, equal diagonals, a right angle where they cross and AB ∥ DC stay true all the way, if they are true at both ends · turnQ(P, d)
       facts      fxQ(P) → { par:[AB ∥ DC, AD ∥ BC], len, dia, half, ang, eqo, all, adj:[AB = AD, CB = CD, BA = BC, DA = DC], ra, bis:[AC is cut in half, BD is], deq, dpp } · namesQ(P) every name it has · bestQ(P) the one that says the most · shapeQ(P) "c" convex, "n" a corner points in (v: which), "x" two sides cross, "f" a flat corner
       names      INCLUSIVE: a trapezium has at least one pair of parallel sides, a kite two pairs of equal sides next to each other. UPN a name’s own list of names, KIN[name] the kinds inside it
       pulling    pullQ(P, i, T, cons) corner i goes towards T, and the others move only as much as the facts need: ["eq", [0, 1], [0, 3]] two equal lengths · ["par", [0, 1], [3, 2]] · ["ra", i] · ["perp"] · ["mid"] the diagonals bisect each other · ["eqd"] equal diagonals.  CONQ[name] what makes that name true
                  snapQ(P, i, T, cons, tol) the same, landing exactly on a fact that it is close to · resQ(P, cons) how far from true
       drawing    quadS draws only the marks it is given: letters n, ticks t and arrows ar on the sides, arcs a, boxes box, diagonals dg with ticks dt and a box db where they cross, half angles dh, lengths sl, angles al · thumbQ a small one for a choice */
  const mean4 = P => [(P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4], mid0 = P => { const m = mean4(P); return P.map(p => [p[0] - m[0], p[1] - m[1]]); };
  const dir = d => [Math.cos(d * DEG), Math.sin(d * DEG)], add2 = (a, b, k) => [a[0] + b[0] * (k == null ? 1 : k), a[1] + b[1] * (k == null ? 1 : k)], crs = (a, b) => a[0] * b[1] - a[1] * b[0], sb = (a, b) => [a[0] - b[0], a[1] - b[1]], dt2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  const QD = (p, q, r, s, f, g) => mid0([add2([0, 0], dir(g), -p), add2([0, 0], dir(g + 180 + f), q), add2([0, 0], dir(g), r), add2([0, 0], dir(g + f), s)]);
  const reQ = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], sqQ = a => reQ(a, a), paQ = (a, b, d) => { const v = add2([0, 0], dir(d), b); return mid0([[0, 0], [a, 0], [a + v[0], v[1]], v]); }, rhQ = (a, d) => paQ(a, a, d);
  const kiQ = (w, dn, up) => mid0([[0, -dn], [w, 0], [0, up], [-w, 0]]), trQ = (a, c, h, x) => mid0([[0, 0], [a, 0], [x + c, h], [x, h]]);
  const turnQ = (P, d) => P.map(p => turnP(p, d));
  /* the diagonals: where they cross, the four parts, the angle AMB and the heading of AC */
  function dOf(P){
    const a = sb(P[2], P[0]), b = sb(P[3], P[1]), z = crs(a, b); if(Math.abs(z) < 1e-9) return null; const t = crs(sb(P[1], P[0]), b) / z, u = crs(sb(P[1], P[0]), a) / z; if(t <= 1e-6 || t >= 1 - 1e-6 || u <= 1e-6 || u >= 1 - 1e-6) return null;
    const A = Math.hypot(...a), B = Math.hypot(...b), ga = Math.atan2(a[1], a[0]) / DEG, gb = Math.atan2(b[1], b[0]) / DEG; let f = ((gb - ga) % 360 + 360) % 360; return { p:A * t, q:B * u, r:A * (1 - t), s:B * (1 - u), f, g:ga, m:add2(P[0], a, t) };
  }
  function mixQ(P, Q, t){
    if(t <= 0) return P; if(t >= 1) return Q; const a = dOf(P), b = dOf(Q); if(!a || !b) return P.map((p, i) => lerp2(p, Q[i], t));
    const L = (x, y) => lerp(x, y, t), g = a.g + (((b.g - a.g) % 360 + 540) % 360 - 180) * t, on = D => Math.abs(D.r / D.p - D.s / D.q) < 1e-6, p = L(a.p, b.p), q = L(a.q, b.q); let r = L(a.r, b.r), s = L(a.s, b.s); if(on(a) && on(b)){ const z = L(a.r / a.p, b.r / b.p); r = p * z; s = q * z; }
    const m = lerp2(mean4(P), mean4(Q), t); return QD(p, q, r, s, L(a.f, b.f), g).map(z => add2(z, m));
  }
  /* ---------------- what is true ---------------- */
  const same2 = (a, b) => Math.abs(a - b) < 1e-4 * Math.max(a, b), S4 = [[0, 1], [1, 2], [3, 2], [0, 3]], turnA = (P, i) => { const p = P[i], a = sb(P[(i + 1) % 4], p), b = sb(P[(i + 3) % 4], p), d = Math.atan2(crs(a, b), dt2(a, b)) / DEG; return d < 0 ? d + 360 : d; };
  const angsQ = P => [0, 1, 2, 3].map(i => turnA(P, i)), parQ = (P, s, t) => { const a = sb(P[s[1]], P[s[0]]), b = sb(P[t[1]], P[t[0]]); return Math.abs(crs(a, b)) < 2e-5 * Math.hypot(...a) * Math.hypot(...b); };
  function fxQ(P){
    const L = S4.map(([a, b]) => dist(P[a], P[b])), A = angsQ(P), d = dOf(P), D = [dist(P[0], P[2]), dist(P[1], P[3])], par = [parQ(P, S4[0], S4[2]), parQ(P, S4[1], S4[3])], h = d ? [d.p, d.q, d.r, d.s] : null, nA = (x, y) => Math.abs(x - y) < .01;
    return { len:L, ang:A, dia:D, half:h, par, both:par[0] && par[1], eqo:same2(L[0], L[2]) && same2(L[1], L[3]), all:L.every(x => same2(x, L[0])), adj:[same2(L[0], L[3]), same2(L[1], L[2]), same2(L[0], L[1]), same2(L[2], L[3])], opA:[nA(A[0], A[2]), nA(A[1], A[3])], ra:A.map(x => nA(x, 90)), bis:h ? [same2(h[0], h[2]), same2(h[1], h[3])] : [false, false], deq:same2(D[0], D[1]), dpp:!!d && nA(d.f, 90) };
  }
  const QN = ["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], UPN = { square:["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], rectangle:["rectangle", "parallelogram", "trapezium"], rhombus:["rhombus", "parallelogram", "kite", "trapezium"], parallelogram:["parallelogram", "trapezium"], kite:["kite"], trapezium:["trapezium"], quadrilateral:[] };
  const KIN = {}; QN.forEach(n => { KIN[n] = Object.keys(UPN).filter(k => UPN[k].includes(n)); });
  function namesQ(P){ if(shapeQ(P).k !== "c") return []; const f = fxQ(P), R = f.ra.every(x => x), K = f.adj[0] && f.adj[1] || f.adj[2] && f.adj[3], T = { square:R && f.all, rectangle:R, rhombus:f.all, parallelogram:f.both, kite:K, trapezium:f.par[0] || f.par[1] }; return QN.filter(n => T[n]); }
  const bestQ = P => namesQ(P)[0] || "quadrilateral";
  const segX = (a, b, c, d) => { const s = (p, q, r) => crs(sb(q, p), sb(r, p)); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  function shapeQ(P){ if(segX(P[0], P[1], P[2], P[3]) || segX(P[1], P[2], P[3], P[0])) return { k:"x", s:segX(P[0], P[1], P[2], P[3]) ? 0 : 1 }; let A = angsQ(P); const back = A.reduce((a, b) => a + b, 0) > 500; if(back) A = A.map(x => 360 - x); const f = A.findIndex(x => Math.abs(x - 180) < .3); if(f >= 0) return { k:"f", v:f }; const v = A.findIndex(x => x > 180); return v >= 0 ? { k:"n", v, a:A, back } : { k:"c", a:A, back }; }

  /* ---------------- pulling a corner while some facts stay true (least squares, as in Definitions, Properties and Tests) ---------------- */
  const EQa = ["eq", [0, 1], [0, 3]], EQc = ["eq", [2, 1], [2, 3]], PAR1 = ["par", [0, 1], [3, 2]], PAR2 = ["par", [0, 3], [1, 2]];
  const CONQ = { square:[["mid"], ["perp"], ["eqd"]], rectangle:[["mid"], ["eqd"]], rhombus:[["mid"], ["perp"]], parallelogram:[["mid"]], kite:[EQa, EQc], trapezium:[PAR1], quadrilateral:[] };
  function res1(P, c){
    const v = s => sb(P[s[1]], P[s[0]]), n = a => { const z = Math.hypot(...a) || 1e-9; return [a[0] / z, a[1] / z]; }, l = s => dist(P[s[0]], P[s[1]]);
    switch(c[0]){ case "eq": return [l(c[1]) - l(c[2])]; case "par": return [4 * crs(n(v(c[1])), n(v(c[2])))]; case "ra": return [4 * dt2(n(sb(P[(c[1] + 1) % 4], P[c[1]])), n(sb(P[(c[1] + 3) % 4], P[c[1]])))]; case "perp": return [4 * dt2(n(sb(P[2], P[0])), n(sb(P[3], P[1])))]; case "eqd": return [dist(P[0], P[2]) - dist(P[1], P[3])]; case "mid": return [(P[0][0] + P[2][0] - P[1][0] - P[3][0]) / 2, (P[0][1] + P[2][1] - P[1][1] - P[3][1]) / 2]; } return [];
  }
  const resQ = (P, C) => Math.max(0, ...[].concat(...C.map(c => res1(P, c))).map(Math.abs));
  function gaussQ(M, b){ const n = b.length, A = M.map((r, i) => r.concat([b[i]])); for(let c = 0; c < n; c++){ let p = c; for(let r = c + 1; r < n; r++) if(Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if(Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]]; for(let r = 0; r < n; r++){ if(r === c) continue; const f = A[r][c] / A[c][c]; if(f) for(let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; } } return A.map((r, i) => r[n] / r[i]); }
  function lsQ(p0, f, it){
    let p = p0.slice(), r = f(p), e = r.reduce((s, x) => s + x * x, 0), lam = 1e-3;
    for(let k = 0; k < it && e > 1e-24; k++){ const J = p.map((_, j) => { const q = p.slice(); q[j] += 1e-6; return f(q).map((x, i) => (x - r[i]) / 1e-6); }), A = J.map(a => J.map(b => a.reduce((s, x, i) => s + x * b[i], 0))), g = J.map(a => a.reduce((s, x, i) => s + x * r[i], 0)); let mv = false; for(let t = 0; t < 10; t++){ const d = gaussQ(A.map((w, i) => w.map((v, j) => i === j ? v + lam * (v + 1e-9) : v)), g.map(x => -x)); if(d){ const q = p.map((v, i) => v + d[i]), rq = f(q), eq = rq.reduce((s, x) => s + x * x, 0); if(eq < e){ const small = e - eq < 1e-13 * (1 + e); p = q; r = rq; e = eq; lam = Math.max(1e-9, lam / 4); mv = !small; break; } } lam *= 8; } if(!mv) break; }
    return p;
  }
  const un4 = q => [0, 1, 2, 3].map(k => [q[2 * k], q[2 * k + 1]]);
  function pullQ(P, i, T, C){
    if(!C.length) return P.map((p, k) => k === i ? T.slice() : p.slice());
    let p = lsQ(P.flat(), q => { const Q = un4(q), r = [Q[i][0] - T[0], Q[i][1] - T[1]]; for(let k = 0; k < 4; k++) if(k !== i) r.push(.3 * (Q[k][0] - P[k][0]), .3 * (Q[k][1] - P[k][1])); C.forEach(c => res1(Q, c).forEach(x => r.push(40 * x))); return r; }, 24);
    const p1 = p.slice(); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-4 * (v - p1[k]))); return r; }, 18); p = lsQ(p, q => { const Q = un4(q), r = []; C.forEach(c => res1(Q, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-7 * (v - p1[k]))); return r; }, 8);
    const Q = un4(p); return resQ(Q, C) < 1e-6 ? Q : null;
  }
  const XTRA = [["mid"], ["eqd"], ["perp"], PAR1, PAR2, EQa, EQc, ["eq", [1, 0], [1, 2]], ["eq", [3, 0], [3, 2]], ["ra", 0], ["ra", 1], ["ra", 2], ["ra", 3]];
  /* close to a fact is on it: "equal" and "90°" are exact, or clearly not */
  function snapQ(P, i, T, C, tol, no){
    const P1 = pullQ(P, i, T, C); if(!P1) return null; const far = Q => Math.max(...Q.map((p, k) => dist(p, P1[k]))), X = XTRA.filter(c => !(no || []).includes(c[0])).map(c => [c, resQ(P1, [c])]).filter(z => z[1] > 1e-6 && z[1] < tol * 1.6).sort((a, b) => a[1] - b[1]).slice(0, 5); let cur = C.slice(), best = P1;
    X.forEach(([c]) => { if(resQ(best, [c]) < 1e-6) return; const Q = pullQ(best, i, T, cur.concat([c])); if(Q && far(Q) < tol) { best = Q; cur = cur.concat([c]); } }); return best;
  }

  /* ---------------- drawing ---------------- */
  /* a segment’s marks: n short strokes across it, or n arrowheads along it. at: how far along */
  function markS(sp, key, p, q, n, o){
    const u = G.u, L = dist(p, q), d = [(q[0] - p[0]) / (L || 1), (q[1] - p[1]) / (L || 1)], v = [-d[1], d[0]], at = o.at == null ? .5 : o.at, m = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at], w = Math.max(2.2, u * .165), K = []; if(!n || L < u * 1.1) return; let h = "";
    for(let j = 0; j < n; j++){ const z = (j - (n - 1) / 2) * u * (o.arrow ? .5 : .36), x = m[0] + d[0] * z, y = m[1] + d[1] * z, g = u * (o.arrow ? .36 : .42); K.push({ x1:x - v[0] * g * 1.35, y1:y - v[1] * g * 1.35, x2:x + v[0] * g * 1.35, y2:y + v[1] * g * 1.35 }); h += o.arrow ? `M${f1(x - d[0] * g - v[0] * g)} ${f1(y - d[1] * g - v[1] * g)}L${f1(x + d[0] * g * .2)} ${f1(y + d[1] * g * .2)}L${f1(x - d[0] * g + v[0] * g)} ${f1(y - d[1] * g + v[1] * g)}` : `M${f1(x - v[0] * g)} ${f1(y - v[1] * g)}L${f1(x + v[0] * g)} ${f1(y + v[1] * g)}`; }
    sp.push(rawS(key, `<path class="tk" d="${h}" fill="none" stroke="${o.c || TRC.eq}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:3, o:o.o == null ? 1 : o.o, lines:K }));
  }
  const hdS = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) / DEG, onS = (p, g, r) => [p[0] + r * Math.cos(g * DEG), p[1] - r * Math.sin(g * DEG)];
  const arcQ = (p, h, d, r) => { const s = onS(p, h, r), e = onS(p, h + d, r); return `M${f1(s[0])} ${f1(s[1])}A${f1(r)} ${f1(r)} 0 ${d > 180 ? 1 : 0} 0 ${f1(e[0])} ${f1(e[1])}`; };
  const PARC = "#0f766e";
  function quadS(sp, key, q, o){
    const u = G.u, op = o.o == null ? 1 : o.o, lw_ = Math.max(2.6, u * .19), c = mean4(q), len = [0, 1, 2, 3].map(i => dist(q[i], q[(i + 1) % 4])), H = [0, 1, 2, 3].map(i => hdS(q[i], q[(i + 1) % 4])), back = o.back, A = [0, 1, 2, 3].map(i => { const h0 = back ? hdS(q[i], q[(i + 3) % 4]) : H[i], h1 = back ? H[i] : hdS(q[i], q[(i + 3) % 4]); return [h0, ((h1 - h0) % 360 + 360) % 360]; });
    if(o.fill !== "none") sp.push(pgS(key + "f", q, { fill:o.fill || TRC.fill, c:"none", sw:0, o:op * (o.fo == null ? 1 : o.fo), z:0 }));
    const M = o.dg || o.db ? (() => { const a = sb(q[2], q[0]), b = sb(q[3], q[1]), z = crs(a, b); return Math.abs(z) < 1e-6 ? c : add2(q[0], a, crs(sb(q[1], q[0]), b) / z); })() : null;
    if(o.dg) [[0, 2], [1, 3]].forEach(([a, b], i) => { const z = o.dg[i]; if(!(z > 0)) return; const t = o.dgt ? o.dgt[i] : 1; sp.push(lnS(key + "d" + i, q[a], lerp2(q[a], q[b], t), o.dc && o.dc[i] || COL.start, { sw:lw_ * .86 * (o.dsw || 1), dash:o.dd && o.dd[i] ? `${f1(u * .5)} ${f1(u * .4)}` : null, o:op * z, z:1 })); });
    if(o.dt && M) [0, 1, 2, 3].forEach(i => markS(sp, key + "h" + i, q[i], M, o.dt[i], { o:op, c:TRC.eq }));
    if(o.db && M){ const h = hdS(M, q[1]), r = u * .8, d = ((hdS(M, q[2]) - h) % 360 + 360) % 360, s = onS(M, h, r), e = onS(M, h + d, r); sp.push(rawS(key + "db", `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - M[0])} ${f1(s[1] + e[1] - M[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op * (o.db === true ? 1 : o.db), keep:{ x0:Math.min(M[0], s[0], e[0], s[0] + e[0] - M[0]), x1:Math.max(M[0], s[0], e[0], s[0] + e[0] - M[0]), y0:Math.min(M[1], s[1], e[1], s[1] + e[1] - M[1]), y1:Math.max(M[1], s[1], e[1], s[1] + e[1] - M[1]) } })); }
    if(o.m && M) sp.push(txS(key + "M", M[0] + u * 1.15, M[1] + u * .4, o.m, { fs:u * .98, o:op, c:COL.line, pri:5, z:3, alts:[[-1.15, .4], [0, -.75], [0, 1.4], [1.3, 1.1], [-1.3, -.5]].map(([x, y]) => ({ x:M[0] + x * u, y:M[1] + y * u })) }));
    [0, 1, 2, 3].forEach(i => {
      const p = q[i], [h, d] = A[i], rr = Math.min(u * 1.7, len[i] * .4, len[(i + 3) % 4] * .4), box = o.box && o.box.includes(i), n = o.a ? o.a[i] : 0, hot = o.ac && o.ac[i], col = hot || (box ? TRC.ra : TRC.eq);
      if(hot && d > .5) sp.push(rawS(key + "w" + i, `<path d="${arcQ(p, h, d, rr)}L${f1(p[0])} ${f1(p[1])}Z" fill="${hot}" opacity=".16"/>`, { z:1, o:op }));
      if(box){ const r = Math.min(u * .92, rr * .7), s = onS(p, h, r), e = onS(p, h + d, r); sp.push(rawS(key + "b" + i, `<path d="M${f1(s[0])} ${f1(s[1])}L${f1(s[0] + e[0] - p[0])} ${f1(s[1] + e[1] - p[1])}L${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${TRC.ra}" stroke-width="${f1(lw_ * .82)}" stroke-linejoin="round"/>`, { z:2, o:op })); }
      else if(n || hot){ let z = ""; for(let j = 0; j < Math.max(1, n); j++) z += `<path d="${arcQ(p, h, d, rr - j * u * .32)}" fill="none" stroke="${col}" stroke-width="${f1(lw_ * .78)}"/>`; if(d > .5) sp.push(rawS(key + "a" + i, z, { z:2, o:op })); }
      /* the two halves of a corner that a diagonal cuts: the same arcs, one a little larger */
      if(o.dh && o.dh[i]){ const g = hdS(p, q[(i + 2) % 4]), d1 = ((g - h) % 360 + 360) % 360, r = rr * 1.02; let z = ""; for(let j = 0; j < o.dh[i]; j++) z += `<path d="${arcQ(p, h + 1, d1 - 2, r * .84 - j * u * .28)}${arcQ(p, h + d1 + 1, d - d1 - 2, r - j * u * .28)}" fill="none" stroke="${TRC.eq}" stroke-width="${f1(lw_ * .72)}"/>`; sp.push(rawS(key + "dh" + i, z, { z:2, o:op })); }
      const al = o.al && o.al[i]; if(al){ const fs = (o.fs || u) * .98, w = txW(al, fs), hs = Math.min(89, d / 2) * DEG, v = onS([0, 0], h + d / 2, 1), hw = Math.abs(v[1]) * w / 2 + Math.abs(v[0]) * fs * .42 + fs * .16, hl = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .42, r0 = box ? u * 1.25 : n || hot ? rr : 0, dd = Math.max(r0 + hl + fs * .28, d >= 180 ? 0 : hl + hw / Math.tan(hs)), at = (z, k) => ({ x:p[0] + v[0] * z - v[1] * (k || 0) * fs, y:p[1] + v[1] * z + v[0] * (k || 0) * fs + fs * .35 }), z0_ = at(dd); sp.push(txS(key + "A" + i, z0_.x, z0_.y, al, { fs, c:hot || (box ? TRC.ra : COL.line), o:op, pri:6, z:3, alts:(d > 150 ? [at(dd, 1.2), at(dd, -1.2)] : []).concat([at(dd, .25), at(dd, -.25), at(dd + fs * .5), at(dd + fs * .5, .4), at(dd + fs * .5, -.4), at(dd + fs * 1.1)]), drop:!!o.dropA })); }
    });
    [0, 1, 2, 3].forEach(i => {
      const a = q[i], b = q[(i + 1) % 4], hs = o.hs && o.hs.includes(i), t = o.t ? o.t[i] : 0, ar = o.ar ? o.ar[i] : 0, col = o.sc && o.sc[i] || (t ? TRC.eq : TRC.edge), z = o.so == null ? 1 : o.so; if(z <= 0) return; sp.push(lnS(key + "s" + i, a, b, col, { sw:lw_ * (hs ? 1.9 : 1), o:op * z, z:2 }));
      if(t) markS(sp, key + "t" + i, a, b, t, { o:op, c:TRC.eq, at:ar ? .4 : .5 }); if(ar) markS(sp, key + "r" + i, i > 1 ? b : a, i > 1 ? a : b, ar, { o:op, arrow:1, c:PARC, at:t ? (i > 1 ? .4 : .6) : .52 });
      const s = o.sl && o.sl[i]; if(s && len[i] > 4){ const fs = o.fs || u, w = txW(s, fs), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = (H[i] + (back ? 90 : -90)) * DEG, v = [Math.cos(g), -Math.sin(g)], e = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]], off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (t || ar ? .72 : .5), at = (k, j) => ({ x:m[0] + v[0] * off * k + e[0] * j * len[i], y:m[1] + v[1] * off * k + e[1] * j * len[i] + fs * .35 }), p0 = at(1, 0); sp.push(txS(key + "S" + i, p0.x, p0.y, s, { fs, c:o.sc && o.sc[i] || COL.ink, o:op, pri:7, z:3, drop:!!o.dropA, alts:[at(1, .16), at(1, -.16), at(1.35, 0), at(1.35, .2), at(1.35, -.2), at(-1, 0)] })); }
    });
    if(o.dl) [[0, 2, 1], [1, 3, 0]].forEach(([a, b], i) => { const s = o.dl[i]; if(!s) return; const fs = o.fs || u, w = txW(s, fs), e = unit2(q[a], q[b]), v = [-e[1], e[0]], L = dist(q[a], q[b]), off = Math.abs(v[0]) * w / 2 + Math.abs(v[1]) * fs * .45 + fs * (o.dt && (o.dt[a] || o.dt[b]) ? .75 : .4), at = (t, k) => ({ x:q[a][0] + e[0] * L * t + v[0] * off * k, y:q[a][1] + e[1] * L * t + v[1] * off * k + fs * .35 }), p0 = at(i ? .28 : .38, 1); sp.push(txS(key + "D" + i, p0.x, p0.y, s, { fs, c:o.dc && o.dc[i] || COL.start, o:op, pri:6, z:3, drop:!!o.dropA, alts:[at(i ? .28 : .38, -1), at(i ? .38 : .28, 1), at(i ? .38 : .28, -1), at(.72, 1), at(.72, -1), at(.62, 1), at(.62, -1), at(.2, 1), at(.2, -1), at(.8, 1), at(.8, -1)] })); });
    if(o.n) [0, 1, 2, 3].forEach(i => { const p = q[i], [h, d] = A[i], v = onS([0, 0], h + d / 2 + 180, 1), fs = (o.fs || u) * 1.12, z = o.hd && o.hd.includes(i) ? u * 1.55 : u * .98, at = k => ({ x:p[0] + v[0] * z * k, y:p[1] + v[1] * z * k + fs * .35 }), sd = [[1, 0], [-1, 0], [0, -1], [0, 1]].map(w => ({ x:p[0] + w[0] * z * 1.12, y:p[1] + w[1] * z * 1.12 + fs * .35, pen:2 })); sp.push(txS(key + "N" + i, at(1).x, at(1).y, o.n[i], { fs, c:o.nc && o.nc[i] || COL.ink, o:op * (o.no == null ? 1 : o.no), pri:8, z:4, alts:[at(1.3)].concat(sd, [at(1.7)]) })); });
    return M;
  }
  /* a small picture for a choice */
  function thumbQ(P, o, m){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = ""; Object.assign(G, { W:150, H:112, u:16, wide:false, card:true, e:1, rc:null });
    try { const sp = [], V = viewIn({ x:16, y:5, w:118, h:102 }, tiltW([[P, 0]], m == null ? .2 : m)), L = [[], [], [], [], []]; quadS(sp, "t", P.map(V.pt), o); declutter(sp).forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg viewBox="0 0 150 112" class="thb" role="img" aria-label="${esc(o.alt || "A quadrilateral with marks")}">${out}</svg>`;
  }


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


  /* ================= chance/decks.js: cards to sort, and the rules they can be sorted by (the Probability series; Venn diagrams) =================
     After relate/util, bits, stage, steps, parts, tri and four, and chance/chance.js.
       TOPICS [[id, name] …] fm factors and multiples · pp primes and powers · fd fractions and decimals · qu quadrilaterals · gr lines and parabolas · ex expressions
       cards      IT(topic, key) one card { k its key, h its words for the board, nm its name as HTML, … } · itN(n) a whole number · deckOf(topic, [from, to] or a list of keys) a list of cards (all of the topic’s own when nothing is said) · DOM(topic) every card the rules are checked against, when a claim is about all of them
       rules      RU(id) → { id, lab the words on a circle, vp “is even”, vn “isn’t even”, pp “are even”, t(card) does it fit?, y(card), n(card) why it does, or why it doesn’t } · whyR(r, card) the reason either way · labH(r) the words as HTML
                  ids: m:3 multiple of 3 · f:24 factor of 24 · g:10 greater than · l:10 less than · even odd prime sq cube p2 d:3 (exactly 3 factors) · and the named ones below for each of the other topics
       codeOf(rules, card) which region: 1 for the first circle + 2 for the second + 4 for the third · relOf(a, b, topic) "x" they overlap, "apart", "ab" a is inside b, "ba", "same"
       drawing    sizeC(card, o) → { w, h } in units of the text · faceC(card, fs, o) the card’s words or picture, with its middle at (0, 0) · svgC(card) one on its own, for a choice
     Quadrilateral names are inclusive (a square is a rectangle; a trapezium has at least one pair of parallel sides). 1 is a power of 2 (2⁰).
     ================= */
  const TOPICS = [["fm", "Factors and multiples"], ["pp", "Primes and powers"], ["fd", "Fractions and decimals"], ["qu", "Quadrilaterals"], ["gr", "Lines and parabolas"], ["ex", "Expressions"]];
  const THING = { fm:["number", "numbers"], pp:["number", "numbers"], fd:["number", "numbers"], qu:["shape", "shapes"], gr:["graph", "graphs"], ex:["expression", "expressions"] };
  /* board words → HTML: ~x~ a pronumeral, ^{2} an index */
  const cdH = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => `<sup>${a}</sup>`).replace(/~([^~]*)~-axis/g, (m, a) => `<span class="nw"><i class="lv">${a}</i>‑axis</span>`).replace(/~([^~]*)~/g, (m, a) => `<i class="lv">${a}</i>`);
  const divs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; }, isPr = n => n > 1 && divs(n).length === 2, rtI = (n, p) => Math.round(Math.pow(n, 1 / p)), isPw = (n, p) => Math.pow(rtI(n, p), p) === n, sup = n => `<sup>${n}</sup>`, tms = (a, b) => `${a} × ${b}`;

  /* ---------------- the cards ---------------- */
  const itN = n => ({ k:String(n), tp:"n", v:n, h:vs(n), nm:vs(n) });
  /* fractions, decimals and percentages: the way it is written, and its exact value */
  const itF = k => { const p = k.endsWith("%"), f = k.includes("/"), z = p ? rat(+k.slice(0, -1), 100) : f ? rat(...k.split("/").map(Number)) : rat(+k, 1), [a, b] = f ? k.split("/") : []; return { k, tp:"f", n:z.n, d:z.d, v:z.n / z.d, a, b, h:f ? "" : k, nm:f ? FR(a, b) : k }; };
  /* quadrilaterals: a shape turned a little, its facts, and a letter for a name */
  const QSH = {
    P:[() => sqQ(3), 0], Q:[() => reQ(4.6, 2.4), 0], R:[() => reQ(2.2, 4), 24], S:[() => rhQ(3.1, 58), 0], T:[() => kiQ(1.35, 2.3, 2.3), 0], U:[() => paQ(4.2, 2.5, 60), 0], V:[() => paQ(3.4, 2.4, 118), 12], W:[() => kiQ(1.6, 2.9, 1.2), 0],
    X:[() => trQ(4.8, 2.4, 2.4, 1.2), 0], Y:[() => trQ(4.4, 2.3, 2.7, 0), 0], Z:[() => trQ(4.8, 1.9, 2.4, 1.9), 0], K:[() => mid0([[0, 0], [4.4, .5], [3.6, 3.2], [.7, 2.5]]), 0], L:[() => mid0([[0, 0], [3.9, 0], [4.5, 2.4], [0, 3.3]]), 0], M:[() => sqQ(2.7), 45], N:[() => kiQ(2, 4, 1), 0], J:[() => trQ(4.4, 2.4, 3.4, 1), 0], G:[() => kiQ(2, 2.9, 1.1), 0], H:[() => QD(1.1, 1.5, 2.3, 2.5, 90, 24), 0]
  };
  const QIT = new Map(), QFX = P => { const f = fxQ(P), nm = namesQ(P), iso = f.par.some((p, i) => p) && !f.both && f.deq; return Object.assign(f, { nm, sl:nm.includes("rectangle") || nm.includes("kite") || iso, sr:f.both, nra:f.ra.filter(Boolean).length }); };
  const itQ = k => { let z = QIT.get(k); if(!z){ const [f, d] = QSH[k], P0 = f(), P = turnQ(P0, d); z = { k, tp:"q", P, fx:QFX(P0), h:k, nm:`shape ${k}` }; QIT.set(k, z); } return z; };
  /* graphs: “l m c” a line, “v x” an upright line, “p a b c” a parabola */
  const itG = k => { const [t, ...z] = k.split(" "), n = z.map(Number); if(t === "l") return { k, tp:"g", s:"l", m:n[0], c:n[1], f:x => n[0] * x + n[1], h:eqL(n[0], n[1]) }; if(t === "v") return { k, tp:"g", s:"v", x:n[0], h:`~x~ = ${vs(n[0])}` }; return { k, tp:"g", s:"p", a:n[0], b:n[1], c:n[2], f:x => n[0] * x * x + n[1] * x + n[2], h:`~y~ = ${polyC([n[0], n[1], n[2]])}` }; };
  const cfC = (a, v, first) => { const s = a < 0 ? (first ? MINUS : ` ${MINUS} `) : first ? "" : " + ", b = Math.abs(a), F = { .5:"½", 1.5:"1½" }[b]; return s + (v && b === 1 ? "" : F || vs(b)) + v; };
  const polyC = A => { const V = ["~x~^{2}", "~x~", ""].slice(3 - A.length); let s = ""; A.forEach((a, i) => { if(a) s += cfC(a, V[i], !s); }); return s || "0"; }, eqL = (m, c) => `~y~ = ${polyC([m, c])}`;
  /* expressions: the way it is written, and [x², x, number] when it is expanded */
  const EXS = { "2x+6":[0, 2, 6], "2(x+3)":[0, 2, 6], "x²+3x":[1, 3, 0], "x(x+3)":[1, 3, 0], "5x":[0, 5, 0], "4x":[0, 4, 0], "6x−2":[0, 6, -2], "x²+6":[1, 0, 6], "3x+4":[0, 3, 4], "x+8":[0, 1, 8], "x+3":[0, 1, 3], "2x²+4x":[2, 4, 0], "2x²+2":[2, 0, 2], "x²":[1, 0, 0], "3x²":[3, 0, 0], "x²+x":[1, 1, 0], "4x+2":[0, 4, 2], "3x+9":[0, 3, 9], "x²−9":[1, 0, -9], "x(x−1)":[1, -1, 0], "7x−4":[0, 7, -4], "4(x−1)":[0, 4, -4], "3x":[0, 3, 0], "x²−x+2":[1, -1, 2], "(x+1)²":[1, 2, 1], "x²−4":[1, 0, -4], "8x−6":[0, 8, -6], "x²+2x":[1, 2, 0], "8x+4":[0, 8, 4], "12x":[0, 12, 0], "5x−10":[0, 5, -10], "x²+x+4":[1, 1, 4], "4x²+8":[4, 0, 8], "x−2":[0, 1, -2], "7":[0, 0, 7] };
  const itE = k => { const A = EXS[k]; return { k, tp:"e", A, at:x => A[0] * x * x + A[1] * x + A[2], h:k.replace(/x/g, "~x~").replace(/²/g, "^{2}").replace(/([+−])/g, " $1 ") }; };
  const itP = A => ({ k:"·" + A, tp:"e", A, at:x => A[0] * x * x + A[1] * x + A[2], h:polyC(A) });
  const nameIt = z => { if(z.nm == null) z.nm = `<span class="nw">${cdH(z.h)}</span>`; return z; };
  const IT = (tp, k) => { const z = tp === "fd" ? itF(k) : tp === "qu" ? itQ(k) : tp === "gr" ? itG(k) : tp === "ex" ? itE(k) : itN(+k); return nameIt(z); };
  const DECK = {
    fd:["1/2", "0.2", "3/4", "1/3", "5/4", "0.6", "2/3", "0.9", "1/8", "150%", "5/6", "1.1", "4/3", "1/4"],
    qu:["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "K", "L", "N"],
    gr:["l 2 3", "l 2 0", "l -1 3", "l 1 0", "p 1 0 0", "p 1 0 3", "p -1 0 3", "l 0 3", "v 2", "p 1 -2 0", "p 1 0 -4", "l -3 0", "l 2 -1", "p -1 2 0"],
    ex:["2x+6", "5x", "x²+6", "4x", "x²+3x", "3x+4", "6x−2", "2x²+2", "x+8", "3x²", "2x²+4x", "x+3", "x²−9", "7x−4"]
  };
  const deckOf = (tp, d) => Array.isArray(d) && d.length === 2 && typeof d[0] === "number" ? [...Array(d[1] - d[0] + 1).keys()].map(i => IT(tp, d[0] + i)) : (d || DECK[tp]).map(k => IT(tp, k));
  /* what “every number” or “every shape” is checked against */
  const DOMS = {};
  function DOM(tp){
    const z = tp === "pp" ? "fm" : tp; if(DOMS[z]) return DOMS[z]; let L = [];
    if(z === "fm") for(let i = 1; i <= 3000; i++) L.push(itN(i));
    if(z === "fd") for(let d = 1; d <= 40; d++) for(let n = 1; n <= 3 * d; n++) if(gcd(n, d) === 1) L.push(itF(d === 1 ? String(n) : n + "/" + d));
    if(z === "qu") L = Object.keys(QSH).map(itQ).concat([trQ(4, 2, 3, 1), trQ(4, 2, 3, .5), QD(1, 2, 2, 1, 70, 0), QD(1, 1, 2, 1.4, 90, 0), QD(1.6, 1, 1.6, 2, 70, 0), QD(1, 1.5, 2, 1.5, 80, 0), QD(1, 1, 2, 2, 60, 0), QD(1, 1, 2, 2, 90, 0), QD(1, 1.4, 2, 2.8, 90, 0), QD(1, 1, 1, 2, 90, 0), QD(1, Math.SQRT2, 2, Math.SQRT2, 90, 0), mid0([[0, 0], [4, 0], [3.4, 2], [0, 2.6]]), QD(1, 1.7, 2, 1.3, 77, 0)].map((P, i) => ({ k:"q" + i, tp:"q", P, fx:QFX(P) })));
    if(z === "gr"){ for(const m of [-3, -2, -1, -.5, 0, .5, 1, 2, 3]) for(let c = -4; c <= 4; c++) L.push(itG(`l ${m} ${c}`)); for(let x = -3; x <= 3; x++) L.push(itG(`v ${x}`)); for(const a of [-2, -1, 1, 2, 3]) for(let b = -5; b <= 5; b++) for(let c = -5; c <= 5; c++) L.push(itG(`p ${a} ${b} ${c}`)); }
    if(z === "ex") for(let a = -3; a <= 3; a++) for(let b = -9; b <= 9; b++) for(let c = -9; c <= 14; c++) if(a || b || c) L.push(itP([a, b, c]));
    return DOMS[z] = L.map(nameIt);
  }

  /* ---------------- the rules ---------------- */
  const PC = x => x.tp === "f", dec = x => vs(x.v, 6), stopsD = x => ends10(x), recD = x => { let r = x.n % x.d, s = Math.floor(x.n / x.d) + "."; for(let i = 0; i < 3; i++){ r *= 10; s += Math.floor(r / x.d); r %= x.d; } return s + "…"; }, dcF = x => stopsD(x) ? dec(x) : recD(x);
  const asD = x => x.k === dec(x) ? "" : `${x.nm} = ${dcF(x)}`, cmpF = (v, w) => x => { const a = asD(x), c = x.v > v ? "more than" : x.v < v ? "less than" : "equal to"; return a ? `${a}, ${c} ${w}` : `${x.nm} is ${c} ${w}`; };
  const partF = (d, one, many) => x => { const q = x.v * d; return isInt(r6(q)) ? `${x.nm} is ${vs(q)} ${q === 1 ? one : many}` : `${x.nm} × ${d} = ${stopsD(rat(x.n * d, x.d)) ? vs(q, 4) : dcF({ n:x.n * d / gcd(x.n * d, x.d), d:x.d / gcd(x.n * d, x.d), v:q })}, not a whole number`; };
  const hasQ = n => x => x.fx.nm.includes(n), subX = (x, v) => { const y = x.f(v); return `when ~x~ = ${vs(v)}, ~y~ = ${vs(y)}`; };
  const thru = (a, b) => x => x.s === "v" ? x.x === a : Math.abs(x.f(a) - b) < 1e-9, thruY = (a, b) => x => cdH(x.s === "v" ? x.x === a ? `every point on ~x~ = ${vs(a)} is allowed, so (${vs(a)}, ${vs(b)}) is on it` : `it only goes through points with ~x~ = ${vs(x.x)}` : subX(x, a));
  const rtsG = x => { if(x.s === "v") return 1; if(x.s === "l") return x.m ? 1 : x.c ? 0 : Infinity; const D = x.b * x.b - 4 * x.a * x.c; return D > 0 ? 2 : D === 0 ? 1 : 0; };
  const subE = (x, v) => { const y = x.at(v); return cdH(`when ~x~ = ${vs(v)}, it is ${vs(y)}`); }, gcA = A => A.reduce((a, b) => gcd(a, b), 0), dv = (A, k) => cdH(`${k === "x" ? "~x~" : k}(${polyC(k === "x" ? [A[0], A[1]] : A.map(v => v / k))})`);
  const RUL = {
    even:{ lab:"Even", vp:"is even", vn:"isn’t even", pp:"are even", t:x => x.v % 2 === 0, y:x => `${x.nm} = ${tms(2, vs(x.v / 2))}`, n:x => `${x.nm} is odd` },
    odd:{ lab:"Odd", vp:"is odd", vn:"isn’t odd", pp:"are odd", t:x => x.v % 2 === 1, y:x => `${x.nm} ÷ 2 leaves 1 over`, n:x => `${x.nm} is even` },
    prime:{ lab:"Prime", vp:"is prime", vn:"isn’t prime", pp:"are prime", t:x => isPr(x.v), y:x => `${x.nm} has exactly two factors, 1 and ${x.nm}`, n:x => x.v === 1 ? "1 has only one factor" : `${x.nm} = ${tms(divs(x.v)[1], vs(x.v / divs(x.v)[1]))}` },
    sq:{ lab:"Square number", vp:"is a square number", vn:"isn’t a square number", pp:"are square numbers", t:x => isPw(x.v, 2), y:x => `${x.nm} = ${tms(rtI(x.v, 2), rtI(x.v, 2))}`, n:x => { const r = Math.floor(Math.sqrt(x.v)); return `${x.nm} is between ${tms(r, r)} and ${tms(r + 1, r + 1)}`; } },
    cube:{ lab:"Cube number", vp:"is a cube number", vn:"isn’t a cube number", pp:"are cube numbers", t:x => isPw(x.v, 3), y:x => `${x.nm} = ${rtI(x.v, 3)}${sup(3)}`, n:x => { const r = Math.floor(Math.cbrt(x.v) + 1e-9); return `${x.nm} is between ${r}${sup(3)} and ${r + 1}${sup(3)}`; } },
    p2:{ lab:"Power of 2", vp:"is a power of 2", vn:"isn’t a power of 2", pp:"are powers of 2", t:x => Number.isInteger(Math.log2(x.v)), y:x => `${x.nm} = 2${sup(Math.log2(x.v))}`, n:x => { let v = x.v; while(v % 2 === 0) v /= 2; return `${divs(v)[1]} is a factor of ${x.nm}`; } },
    m:k => ({ lab:`Multiple of ${k}`, vp:`is a multiple of ${k}`, vn:`isn’t a multiple of ${k}`, pp:`are multiples of ${k}`, t:x => x.v % k === 0, y:x => `${x.nm} = ${tms(k, vs(x.v / k))}`, n:x => x.v < k ? `${x.nm} is less than ${k}` : `${x.nm} ÷ ${k} leaves ${x.v % k} over` }),
    f:k => ({ lab:`Factor of ${k}`, vp:`is a factor of ${k}`, vn:`isn’t a factor of ${k}`, pp:`are factors of ${k}`, t:x => k % x.v === 0, y:x => `${k} = ${tms(x.nm, k / x.v)}`, n:x => x.v > k ? `${x.nm} is bigger than ${k}` : `${k} ÷ ${x.nm} leaves ${k % x.v} over` }),
    d:k => ({ lab:`Exactly ${k} factors`, vp:`has exactly ${k} factors`, vn:`doesn’t have exactly ${k} factors`, pp:`have exactly ${k} factors`, t:x => divs(x.v).length === k, y:x => `${x.nm} has the factors ${listAnd(divs(x.v))}`, n:x => { const D = divs(x.v); return D.length === 1 ? "1 has only one factor" : `${x.nm} has ${D.length} factors: ${listAnd(D)}`; } }),
    g:k => ({ lab:`Greater than ${k}`, vp:`is greater than ${k}`, vn:`isn’t greater than ${k}`, pp:`are greater than ${k}`, t:x => x.v > k, y:x => `${x.nm} &gt; ${k}`, n:x => x.v === k ? `${k} isn’t greater than itself` : `${x.nm} &lt; ${k}` }),
    l:k => ({ lab:`Less than ${k}`, vp:`is less than ${k}`, vn:`isn’t less than ${k}`, pp:`are less than ${k}`, t:x => x.v < k, y:x => `${x.nm} &lt; ${k}`, n:x => x.v === k ? `${k} isn’t less than itself` : `${x.nm} &gt; ${k}` }),
    /* fractions, decimals and percentages */
    gh:{ lab:"Greater than ½", vp:"is greater than ½", vn:"isn’t greater than ½", pp:"are greater than ½", t:x => 2 * x.n > x.d, y:cmpF(.5, "0.5"), n:cmpF(.5, "0.5") },
    l1:{ lab:"Less than 1", vp:"is less than 1", vn:"isn’t less than 1", pp:"are less than 1", t:x => x.n < x.d, y:cmpF(1, "1"), n:cmpF(1, "1") },
    g1:{ lab:"Greater than 1", vp:"is greater than 1", vn:"isn’t greater than 1", pp:"are greater than 1", t:x => x.n > x.d, y:cmpF(1, "1"), n:cmpF(1, "1") },
    st:{ lab:"Its decimal stops", vp:"has a decimal that stops", vn:"has a decimal that goes on forever", pp:"have decimals that stop", t:stopsD, y:x => asD(x) || `${x.nm} has ${x.k.split(".")[1].length} decimal place${x.k.split(".")[1].length === 1 ? "" : "s"}`, n:x => `${x.nm} = ${recD(x)}, and it never stops` },
    q4:{ lab:"Whole number of quarters", vp:"is a whole number of quarters", vn:"isn’t a whole number of quarters", pp:"are a whole number of quarters", t:x => 4 % x.d === 0, y:partF(4, "quarter", "quarters"), n:partF(4) },
    t10:{ lab:"Whole number of tenths", vp:"is a whole number of tenths", vn:"isn’t a whole number of tenths", pp:"are a whole number of tenths", t:x => 10 % x.d === 0, y:partF(10, "tenth", "tenths"), n:partF(10) },
    s6:{ lab:"Whole number of sixths", vp:"is a whole number of sixths", vn:"isn’t a whole number of sixths", pp:"are a whole number of sixths", t:x => 6 % x.d === 0, y:partF(6, "sixth", "sixths"), n:partF(6) },
    bt:{ lab:"Between ¼ and ¾", vp:"is between ¼ and ¾", vn:"isn’t between ¼ and ¾", pp:"are between ¼ and ¾", t:x => 4 * x.n > x.d && 4 * x.n < 3 * x.d, y:x => `${asD(x) || x.nm}, between 0.25 and 0.75`.replace(/^([^=]*), between/, "$1 is between"), n:x => x.v === .25 || x.v === .75 ? `${x.nm} is on the end, not between` : cmpF(x.v < .5 ? .25 : .75, x.v < .5 ? "0.25" : "0.75")(x) },
    /* quadrilaterals */
    a4:{ lab:"4 right angles", vp:"has 4 right angles", vn:"doesn’t have 4 right angles", pp:"have 4 right angles", t:x => x.fx.nra === 4, y:() => "all four corners are marked as right angles", n:x => x.fx.nra ? `only ${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}` : "none of its corners is a right angle" },
    ra:{ lab:"A right angle", vp:"has a right angle", vn:"has no right angles", pp:"have a right angle", t:x => x.fx.nra > 0, y:x => x.fx.nra === 4 ? "all four corners are right angles" : `${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}`, n:() => "none of its corners is a right angle" },
    s4:{ lab:"4 equal sides", vp:"has 4 equal sides", vn:"doesn’t have 4 equal sides", pp:"have 4 equal sides", t:x => x.fx.all, y:() => "all four sides have the same tick mark", n:() => "its four sides aren’t all equal" },
    n1:{ lab:"Parallel sides", vp:"has a pair of parallel sides", vn:"has no parallel sides", pp:"have a pair of parallel sides", t:x => x.fx.par.some(Boolean), y:x => x.fx.both ? "both pairs of opposite sides are parallel" : "the arrows show one pair of parallel sides", n:() => "no two of its sides are parallel" },
    n0:{ lab:"No parallel sides", vp:"has no parallel sides", vn:"has parallel sides", pp:"have no parallel sides", t:x => !x.fx.par.some(Boolean), y:() => "no two of its sides are parallel", n:x => x.fx.both ? "both pairs of opposite sides are parallel" : "the arrows show one pair of parallel sides" },
    n2:{ lab:"2 pairs of parallel sides", vp:"has 2 pairs of parallel sides", vn:"doesn’t have 2 pairs of parallel sides", pp:"have 2 pairs of parallel sides", t:x => x.fx.both, y:() => "both pairs of opposite sides are parallel", n:x => x.fx.par.some(Boolean) ? "only one pair of its sides is parallel" : "no two of its sides are parallel" },
    sl:{ lab:"Line symmetry", vp:"has line symmetry", vn:"has no line symmetry", pp:"have line symmetry", t:x => x.fx.sl, y:() => "you can fold it so that the halves match", n:() => "no fold makes the halves match" },
    sr:{ lab:"Rotational symmetry", vp:"has rotational symmetry", vn:"has no rotational symmetry", pp:"have rotational symmetry", t:x => x.fx.sr, y:() => "it looks the same after half a turn", n:() => "it only looks the same after a full turn" },
    dq:{ lab:"Equal diagonals", vp:"has equal diagonals", vn:"doesn’t have equal diagonals", pp:"have equal diagonals", t:x => x.fx.deq, y:() => "its diagonals are the same length", n:() => "one diagonal is longer than the other" },
    dp:{ flat:true, lab:"Diagonals at right angles", vp:"has diagonals that cross at right angles", vn:"has diagonals that don’t cross at right angles", pp:"have diagonals that cross at right angles", t:x => x.fx.dpp, y:() => "its diagonals cross at right angles", n:() => "its diagonals don’t cross at right angles" },
    sqr:{ lab:"Square", vp:"is a square", vn:"isn’t a square", pp:"are squares", t:hasQ("square"), y:() => "4 equal sides and 4 right angles", n:x => x.fx.all ? "its corners aren’t right angles" : "its sides aren’t all equal" },
    rec:{ lab:"Rectangle", vp:"is a rectangle", vn:"isn’t a rectangle", pp:"are rectangles", t:hasQ("rectangle"), y:() => "it has 4 right angles", n:x => x.fx.nra ? `only ${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}` : "none of its corners is a right angle" },
    rho:{ lab:"Rhombus", vp:"is a rhombus", vn:"isn’t a rhombus", pp:"are rhombuses", t:hasQ("rhombus"), y:() => "it has 4 equal sides", n:() => "its four sides aren’t all equal" },
    par:{ lab:"Parallelogram", vp:"is a parallelogram", vn:"isn’t a parallelogram", pp:"are parallelograms", t:hasQ("parallelogram"), y:() => "both pairs of opposite sides are parallel", n:x => x.fx.par.some(Boolean) ? "only one pair of its sides is parallel" : "no two of its sides are parallel" },
    kit:{ lab:"Kite", vp:"is a kite", vn:"isn’t a kite", pp:"are kites", t:hasQ("kite"), y:() => "it has two pairs of equal sides next to each other", n:() => "it doesn’t have two pairs of equal sides next to each other" },
    tra:{ lab:"Trapezium", vp:"is a trapezium", vn:"isn’t a trapezium", pp:"are trapeziums", t:hasQ("trapezium"), y:x => x.fx.both ? "it has at least one pair of parallel sides (it has two)" : "it has a pair of parallel sides", n:() => "no two of its sides are parallel" },
    /* graphs */
    ln:{ lab:"Straight line", vp:"is a straight line", vn:"isn’t a straight line", pp:"are straight lines", t:x => x.s !== "p", y:x => cdH(x.s === "v" ? "it is a vertical line" : "there is no ~x~^{2} in it"), n:() => cdH("the ~x~^{2} bends it into a parabola") },
    pb:{ lab:"Parabola", vp:"is a parabola", vn:"isn’t a parabola", pp:"are parabolas", t:x => x.s === "p", y:() => cdH("the ~x~^{2} bends it into a parabola"), n:x => cdH(x.s === "v" ? "it is a vertical line" : "there is no ~x~^{2}, so it is straight") },
    o0:{ lab:"Through (0, 0)", vp:"passes through (0, 0)", vn:"doesn’t pass through (0, 0)", pp:"pass through (0, 0)", t:thru(0, 0), y:thruY(0, 0), n:thruY(0, 0) },
    y3:{ lab:"Through (0, 3)", vp:"passes through (0, 3)", vn:"doesn’t pass through (0, 3)", pp:"pass through (0, 3)", t:thru(0, 3), y:thruY(0, 3), n:thruY(0, 3) },
    p11:{ lab:"Through (1, 1)", vp:"passes through (1, 1)", vn:"doesn’t pass through (1, 1)", pp:"pass through (1, 1)", t:thru(1, 1), y:thruY(1, 1), n:thruY(1, 1) },
    gp:{ lab:"Positive gradient", vp:"is a line with a positive gradient", vn:"isn’t a line with a positive gradient", pp:"are lines with a positive gradient", t:x => x.s === "l" && x.m > 0, y:x => `its gradient is ${vs(x.m)}`, n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    gn:{ lab:"Negative gradient", vp:"is a line with a negative gradient", vn:"isn’t a line with a negative gradient", pp:"are lines with a negative gradient", t:x => x.s === "l" && x.m < 0, y:x => `its gradient is ${vs(x.m)}`, n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    g2:{ lab:"Gradient of 2", vp:"is a line with a gradient of 2", vn:"isn’t a line with a gradient of 2", pp:"are lines with a gradient of 2", t:x => x.s === "l" && x.m === 2, y:() => "it goes up 2 for every 1 across", n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    up:{ lab:"Parabola that opens up", vp:"is a parabola that opens up", vn:"isn’t a parabola that opens up", pp:"are parabolas that open up", t:x => x.s === "p" && x.a > 0, y:x => cdH(`the coefficient of ~x~^{2} is ${vs(x.a)}, and that is positive`), n:x => x.s === "p" ? cdH(`the coefficient of ~x~^{2} is ${vs(x.a)}, so it opens down`) : "it is a straight line" },
    x2:{ lab:"~x~-axis twice", vp:"crosses the <i class=\"lv\">x</i>‑axis twice", vn:"doesn’t cross the <i class=\"lv\">x</i>‑axis twice", pp:"cross the <i class=\"lv\">x</i>‑axis twice", t:x => rtsG(x) === 2, y:x => { const D = Math.sqrt(x.b * x.b - 4 * x.a * x.c), r = [(-x.b - D) / 2 / x.a, (-x.b + D) / 2 / x.a].sort((a, b) => a - b); return cdH(`~y~ = 0 at ~x~ = ${vs(r[0])} and ~x~ = ${vs(r[1])}`); }, n:x => { const r = rtsG(x); return cdH(r === Infinity ? "it lies along the ~x~-axis" : r === 1 ? x.s === "p" ? "it touches the ~x~-axis once" : "a straight line can cross the ~x~-axis only once" : "it never reaches the ~x~-axis"); } },
    sy:{ lab:"Symmetrical about the ~y~-axis", vp:"is symmetrical about the <i class=\"lv\">y</i>‑axis", vn:"isn’t symmetrical about the <i class=\"lv\">y</i>‑axis", pp:"are symmetrical about the <i class=\"lv\">y</i>‑axis", t:x => x.s === "p" ? x.b === 0 : x.s === "l" ? x.m === 0 : x.x === 0, y:() => cdH("the two sides of the ~y~-axis match"), n:() => cdH("the two sides of the ~y~-axis don’t match") },
    /* expressions */
    e10:{ lab:"10 when ~x~ = 2", vp:"is 10 when <i class=\"lv\">x</i> = 2", vn:"isn’t 10 when <i class=\"lv\">x</i> = 2", pp:"are 10 when <i class=\"lv\">x</i> = 2", t:x => x.at(2) === 10, y:x => subE(x, 2), n:x => subE(x, 2) },
    e0:{ lab:"0 when ~x~ = 0", vp:"is 0 when <i class=\"lv\">x</i> = 0", vn:"isn’t 0 when <i class=\"lv\">x</i> = 0", pp:"are 0 when <i class=\"lv\">x</i> = 0", t:x => x.A[2] === 0, y:x => subE(x, 0), n:x => subE(x, 0) },
    e3:{ lab:`0 when ~x~ = ${MINUS}3`, vp:`is 0 when <i class="lv">x</i> = ${MINUS}3`, vn:`isn’t 0 when <i class="lv">x</i> = ${MINUS}3`, pp:`are 0 when <i class="lv">x</i> = ${MINUS}3`, t:x => x.at(-3) === 0, y:x => subE(x, -3), n:x => subE(x, -3) },
    fx:{ lab:"~x~ is a factor", vp:"has <i class=\"lv\">x</i> as a factor", vn:"doesn’t have <i class=\"lv\">x</i> as a factor", pp:"have <i class=\"lv\">x</i> as a factor", t:x => x.A[2] === 0, y:x => x.A[0] ? `it is ${dv(x.A, "x")}` : cdH(`it is ${tms(vs(x.A[1]), "~x~")}`), n:x => cdH(`the ${vs(Math.abs(x.A[2]))} has no ~x~ in it`) },
    f2:{ lab:"2 is a factor", vp:"has 2 as a factor", vn:"doesn’t have 2 as a factor", pp:"have 2 as a factor", t:x => x.A.every(a => a % 2 === 0), y:x => `it is ${dv(x.A, 2)}`, n:x => { const V = ["~x~^{2}", "~x~", ""], i = x.A.findIndex(a => a % 2); return cdH(V[i] ? `the number of ${i ? "~x~s" : "~x~^{2}s"} is ${vs(x.A[i])}, and that is odd` : `the number at the end is ${vs(Math.abs(x.A[2]))}, and that is odd`); } },
    f4:{ lab:"4 is a factor", vp:"has 4 as a factor", vn:"doesn’t have 4 as a factor", pp:"have 4 as a factor", t:x => x.A.every(a => a % 4 === 0), y:x => `it is ${dv(x.A, 4)}`, n:x => { const i = x.A.findIndex(a => a % 4), V = ["~x~^{2}s", "~x~s", ""][i]; return cdH(V ? `4 doesn’t divide evenly into its ${vs(Math.abs(x.A[i]))} ${Math.abs(x.A[i]) === 1 ? V.replace(/s$/, "") : V}` : `4 doesn’t divide evenly into the ${vs(Math.abs(x.A[2]))} at the end`); } },
    z2:{ lab:"0 when ~x~ = 2", vp:"is 0 when <i class=\"lv\">x</i> = 2", vn:"isn’t 0 when <i class=\"lv\">x</i> = 2", pp:"are 0 when <i class=\"lv\">x</i> = 2", t:x => x.at(2) === 0, y:x => subE(x, 2), n:x => subE(x, 2) },
    qd:{ lab:"Quadratic", vp:"is quadratic", vn:"isn’t quadratic", pp:"are quadratic", t:x => x.A[0] !== 0, y:() => cdH("its highest power of ~x~ is ~x~^{2}"), n:() => cdH("there is no ~x~^{2} in it") },
    li:{ lab:"Linear", vp:"is linear", vn:"isn’t linear", pp:"are linear", t:x => x.A[0] === 0 && x.A[1] !== 0, y:() => cdH("its highest power of ~x~ is ~x~"), n:x => cdH(x.A[0] ? "it has an ~x~^{2} in it" : "it has no ~x~ in it") },
    ev:{ lab:"Even for every whole ~x~", vp:"is even for every whole number <i class=\"lv\">x</i>", vn:"isn’t even for every whole number <i class=\"lv\">x</i>", pp:"are even for every whole number <i class=\"lv\">x</i>", t:x => x.at(0) % 2 === 0 && x.at(1) % 2 === 0, y:x => x.A.every(a => a % 2 === 0) ? `it is ${dv(x.A, 2)}` : cdH("the odd parts always add up to an even number"), n:x => subE(x, x.at(1) % 2 ? 1 : 0) }
  };
  const RUC = new Map(), RU = id => { let r = RUC.get(id); if(!r){ const [a, k] = id.split(":"), z = k ? RUL[a](+k) : RUL[a]; r = Object.assign({ id }, z); RUC.set(id, r); } return r; };
  const whyR = (r, x) => r.t(x) ? r.y(x) : r.n(x), labH = r => cdH(r.lab), codeOf = (L, x) => L.reduce((a, r, i) => a + (r.t(x) ? 1 << i : 0), 0);
  /* which regions can be filled at all, checked against every card of the topic */
  const CAN = new Map(), canFill = (L, tp) => { const key = tp + L.map(r => r.id); let s = CAN.get(key); if(!s){ s = new Map(); DOM(tp).forEach(x => { const c = codeOf(L, x); if(!s.has(c)) s.set(c, x); }); CAN.set(key, s); } return s; };
  const relOf = (a, b, tp) => { const s = canFill([a, b], tp); return !s.has(3) ? "apart" : !s.has(1) && !s.has(2) ? "same" : !s.has(1) ? "ab" : !s.has(2) ? "ba" : "x"; };

  /* ---------------- drawing a card ---------------- */
  /* the marks that say what is true of a quadrilateral: equal sides, parallel sides and right angles */
  function mkQ(x, dg){
    const f = x.fx, t = [0, 0, 0, 0], ar = [0, 0, 0, 0]; let n = 0; if(f.all) t.fill(1); else for(let i = 0; i < 4; i++) if(!t[i]) for(let j = i + 1; j < 4; j++) if(same2(f.len[i], f.len[j])){ if(!t[i]) t[i] = ++n; t[j] = t[i]; }
    if(f.par[0]) ar[0] = ar[2] = 1; if(f.par[1]) ar[1] = ar[3] = f.par[0] ? 2 : 1; const o = { t, ar, box:f.ra.map((r, i) => r ? i : -1).filter(i => i >= 0), fill:"#eef2ff" };
    if(dg) Object.assign(o, { dg:[1, 1], db:f.dpp, dt:(h => h ? [1, f.deq ? 1 : 2, f.bis[0] ? 1 : 0, f.bis[1] ? f.deq ? 1 : 2 : 0].map((v, i) => f.bis[0] && f.bis[1] ? v : 0) : null)(f.half) }); return o;
  }
  const THQ = new Map(), inQ = (x, dg) => { const key = x.k + (dg ? "d" : ""); let s = THQ.get(key); if(!s){ s = thumbQ(x.P, mkQ(x, dg), .12).replace(/^<svg[^>]*>|<\/svg>$/g, ""); THQ.set(key, s); } return s; };
  /* a small graph on its axes, 9 squares across */
  function miniG(x, s){
    const R = 4.6, k = s / (2 * R), X = v => v * k, Y = v => -v * k, id = `<path d="M${f1(-s / 2)} 0H${f1(s / 2)}M0 ${f1(-s / 2)}V${f1(s / 2)}" stroke="#94a3b8" stroke-width="1.3"/>`; let g = ""; for(let i = -4; i <= 4; i++) if(i) g += `M${f1(X(i))} ${f1(-s / 2)}V${f1(s / 2)}M${f1(-s / 2)} ${f1(Y(i))}H${f1(s / 2)}`;
    let d = ""; if(x.s === "v") d = `M${f1(X(x.x))} ${f1(-s / 2)}V${f1(s / 2)}`; else { const P = []; for(let v = -R; v <= R + 1e-9; v += .05){ const y = x.f(v); P.push(Math.abs(y) <= R ? [X(v), Y(y)] : null); } let on = false; P.forEach(p => { if(!p){ on = false; return; } d += `${on ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; on = true; }); }
    return `<rect x="${f1(-s / 2)}" y="${f1(-s / 2)}" width="${f1(s)}" height="${f1(s)}" fill="#fff"/><path d="${g}" stroke="#e8edf4" stroke-width="1"/>${id}<path d="${d}" fill="none" stroke="#7c3aed" stroke-width="${f1(Math.max(2.2, s * .035))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  /* o.pic: a graph is drawn, with its equation under it · o.dg: the diagonals of a quadrilateral */
  function sizeC(x, o){ o = o || {}; if(x.tp === "n") return { w:Math.max(2, txW(x.h, 1.25) + .8), h:2 }; if(x.tp === "f") return x.b ? { w:2.1, h:2.6 } : { w:txW(x.h, 1.15) + .8, h:2.1 }; if(x.tp === "q") return { w:4.5, h:3.5 }; if(x.tp === "g" && o.pic) return { w:Math.max(4.8, txW(x.h, 1.06) + .4), h:5.8 }; return { w:txW(x.h, 1.12) + 1, h:2.05 }; }
  function faceC(x, u, o){
    o = o || {}; const T = (s, y, fs, cls, c) => oneText(0, y, s, fs, "middle", cls || "mt", c || COL.ink, 1, false);
    if(x.tp === "n") return T(x.h, u * .44, u * 1.25);
    if(x.tp === "f"){ if(!x.b) return T(x.h, u * .4, u * 1.15); const w = u * .62; return `${T(x.a, -u * .26, u * 1.02)}<line x1="${f1(-w)}" x2="${f1(w)}" y1="0" y2="0" stroke="${COL.ink}" stroke-width="${f1(Math.max(1.6, u * .1))}" stroke-linecap="round"/>${T(x.b, u * .98, u * 1.02)}`; }
    if(x.tp === "q"){ const k = u * 3.9 / 150; return `<g transform="scale(${k.toFixed(4)}) translate(-75 -56)">${inQ(x, o.dg)}</g>${oneText(-u * 1.88, -u * .92, x.k, u * .86, "middle", "ui", COL.muted, 1, false)}`; }
    if(x.tp === "g" && o.pic) return `<g transform="translate(0 ${f1(-u * .55)})">${miniG(x, u * 4.1)}</g>${T(x.h, u * 2.46, u * 1.06)}`;
    return T(x.h, u * .39, u * 1.12);
  }
  const svgC = (x, o) => { const s = sizeC(x, o), u = 20; return `<svg viewBox="${f1(-s.w * u / 2)} ${f1(-s.h * u / 2)} ${f1(s.w * u)} ${f1(s.h * u)}" class="cdSv" aria-hidden="true">${faceC(x, u, o)}</svg>`; };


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


  /* ---------------- the questions ---------------- */
  /* rules to guess from, on each topic and level; every one can be told from every other with the cards on the board */
  const CL = {
    fm:{ a:["even", "m:3", "m:5", "f:12", "g:10", "odd"], b:["even", "m:3", "m:4", "m:5", "m:6", "f:24", "g:15", "odd"], c:["m:3", "m:4", "m:6", "m:8", "m:12", "f:24", "f:36", "f:30"] },
    pp:{ a:["prime", "sq", "even", "odd", "g:10", "p2"], b:["prime", "sq", "cube", "p2", "odd", "even", "m:3", "g:10"], c:["prime", "sq", "cube", "p2", "d:3", "d:4", "odd", "m:3"] },
    fd:{ a:["gh", "l1", "g1", "q4", "t10", "st"], b:["gh", "l1", "g1", "q4", "t10", "st", "bt", "s6"], c:["gh", "l1", "g1", "q4", "t10", "st", "bt", "s6"] },
    qu:{ a:["a4", "s4", "n1", "n2", "ra", "sl"], b:["rec", "rho", "par", "kit", "tra", "sl", "ra"], c:["dq", "dp", "rec", "rho", "kit", "tra", "sr", "sl"] },
    gr:{ a:["ln", "pb", "o0", "y3", "gp", "p11"], b:["ln", "pb", "o0", "y3", "gp", "g2", "p11", "x2"], c:["gp", "g2", "y3", "p11", "sy", "x2", "up", "o0"] },
    ex:{ a:["e10", "fx", "f2", "f4", "qd", "z2"], b:["e10", "fx", "f2", "f4", "qd", "z2", "e3"], c:["e10", "e3", "fx", "f2", "f4", "ev", "qd", "z2"] }
  };
  const D1 = { fm:{ a:[1, 20], b:[1, 30], c:[1, 36] }, pp:{ a:[1, 20], b:[1, 30], c:[1, 36] }, fd:{}, qu:{ b:["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "K", "L", "N"], c:["P", "Q", "R", "S", "T", "U", "W", "X", "Y", "Z", "K", "H", "G", "L"] }, gr:{ a:["l 2 3", "l 2 0", "l -1 3", "l 1 0", "p 1 0 0", "p 1 0 3", "l 0 3", "v 2", "p 1 -2 0", "p 1 0 -4", "l -3 0", "l 2 -1"] }, ex:{ a:["2x+6", "5x", "x²+6", "4x", "x²+3x", "3x+4", "8x+4", "2x²+2", "x+3", "x²−4", "x²", "x−2"], b:["2x+6", "5x", "x²+6", "4x", "x²+3x", "3x+4", "8x+4", "2x²+2", "x+3", "4x²+8", "x²−4", "3x+9", "x²−9", "x−2"], c:["2x+6", "5x", "x²+x+4", "4x", "x²+3x", "3x+4", "3x+9", "x²−9", "x²+x", "4x²+8", "x²−4", "5x−10", "x²−x+2", "8x−6"] } };
  /* first pairs, for the question a tab opens with */
  const P1 = { fm:{ a:["even", "m:3"], b:["m:4", "f:24"], c:["m:6", "f:36"] }, pp:{ a:["prime", "odd"], b:["sq", "even"], c:["d:4", "odd"] }, fd:{ a:["l1", "q4"], b:["st", "gh"], c:["t10", "bt"] }, qu:{ a:["n2", "sl"], b:["rec", "kit"], c:["dq", "tra"] }, gr:{ a:["ln", "o0"], b:["gp", "y3"], c:["sy", "x2"] }, ex:{ a:["f2", "qd"], b:["fx", "f4"], c:["ev", "e10"] } };
  /* sort it: the two rules, the cards, and one more question about the overlap or a region (on: which one lights up) */
  const Q2 = {
    fm:{ a:[
      { a:"m:3", b:"even", d:[12, 9, 8, 6, 15, 7, 14, 24, 11], g:{ q:"What is true of every number that could go in the overlap?", L:[["It is a multiple of 6", Yes("it has both 3 and 2 as factors.")], ["It is a multiple of 12", "6 is in the overlap, and it isn’t a multiple of 12."], ["It ends in 2, 4 or 6", "18 and 30 go there too."]] } },
      { a:"even", b:"m:5", d:[20, 6, 15, 9, 12, 35, 30, 7, 10], g:{ q:"What is true of every number that could go in the overlap?", L:[["It ends in 0", Yes("an even multiple of 5 is a multiple of 10.")], ["It ends in 5", "15 ends in 5, and it isn’t even."], ["It is a multiple of 20", "10 and 30 are in the overlap."]] } }],
      b:[
      { a:"m:4", b:"m:6", d:[12, 8, 18, 24, 10, 36, 20, 30, 9], g:{ q:"What is true of every number that could go in the overlap?", L:[["It is a multiple of 12", Yes("12 is the lowest common multiple of 4 and 6.")], ["It is a multiple of 24", "12 and 36 are in there, and they aren’t multiples of 24."], ["It is a multiple of 8", "12 isn’t a multiple of 8."]] } },
      { a:"f:24", b:"f:36", d:[6, 8, 9, 12, 5, 4, 18, 24, 3, 10], g:{ q:"What is the biggest number that could ever go in the overlap?", L:[["12", Yes("it is the highest common factor of 24 and 36.")], ["24", "24 isn’t a factor of 36."], ["6", "12 is bigger, and it is a factor of both."]] } }],
      c:[
      { a:"m:6", b:"m:8", d:[24, 12, 16, 48, 18, 32, 20, 72, 30], g:{ q:"What is true of every number that could go in the overlap?", L:[["It is a multiple of 24", Yes("24 is the lowest common multiple of 6 and 8.")], ["It is a multiple of 48", "24 and 72 are in there. 6 × 8 is a common multiple, but not the lowest."], ["It is a multiple of 12, and any multiple of 12 will do", "12 isn’t a multiple of 8."]] } },
      { a:"f:60", b:"m:4", d:[12, 4, 8, 15, 20, 24, 60, 7, 10, 16], g:{ q:"How many numbers could ever go in the overlap?", L:[["4: they are 4, 12, 20 and 60", Yes("each one is 4 × a factor of 15.")], ["As many as you like", "The factors of 60 stop at 60."], ["12: 60 has 12 factors", "Only the ones that are multiples of 4 count."]] } }] },
    pp:{ a:[
      { a:"sq", b:"even", d:[16, 9, 4, 10, 25, 6, 36, 15, 8], g:{ q:"What is true of every number that could go in the overlap?", L:[["It is a multiple of 4", Yes("an even square number is an even number times itself, so 2 × 2 goes into it.")], ["It is a multiple of 8", "4 and 36 aren’t multiples of 8."], ["It is a power of 2", "36 isn’t a power of 2."]] } },
      { a:"prime", b:"odd", d:[7, 2, 9, 11, 4, 3, 15, 12, 5], on:1, g:{ q:"Which is the only number that can ever go in ‘Prime’ but not in ‘Odd’?", L:[["2", Yes("every other even number has 2 as an extra factor.")], ["1", "1 isn’t prime. It has only one factor."], ["9", "9 = 3 × 3, and it is odd."]] } }],
      b:[
      { a:"p2", b:"sq", d:[16, 8, 4, 9, 2, 64, 25, 12, 32, 20], g:{ q:"When is a power of 2 also a square number?", L:[["When its index is even", Yes("2<sup>6</sup> = 2<sup>3</sup> × 2<sup>3</sup>, so 64 = 8 × 8.")], ["When its index is odd", "8 = 2<sup>3</sup>, and it isn’t a square number."], ["Always", "8 is a power of 2, and it isn’t a square number."]] } },
      { a:"sq", b:"cube", d:[64, 4, 27, 10, 1, 8, 9, 16, 20], g:{ q:"64 is 2 to some power. Which index makes it a square number and a cube number?", L:[["6", Yes("2<sup>6</sup> = (2<sup>3</sup>)<sup>2</sup> and 2<sup>6</sup> = (2<sup>2</sup>)<sup>3</sup>.")], ["5", "2<sup>5</sup> = 32. That is neither."], ["4", "2<sup>4</sup> = 16. That is a square number, but not a cube number."]] } }],
      c:[
      { a:"cube", b:"p2", d:[64, 8, 27, 4, 1, 125, 16, 32, 12], g:{ q:"When is a power of 2 also a cube number?", L:[["When its index is a multiple of 3", Yes("2<sup>6</sup> = (2<sup>2</sup>)<sup>3</sup>.")], ["When its index is odd", "2<sup>5</sup> = 32, and it isn’t a cube number."], ["When it is bigger than 8", "16 and 32 aren’t cube numbers."]] } },
      { a:"d:3", b:"odd", d:[9, 4, 25, 15, 49, 8, 7, 12, 27], g:{ q:"Which numbers have exactly 3 factors?", L:[["The squares of prime numbers", Yes("the factors of 5 × 5 are 1, 5 and 25.")], ["All the square numbers", "16 has 5 factors: 1, 2, 4, 8 and 16."], ["The multiples of 3", "15 has 4 factors, and 4 has exactly 3."]] } }] },
    fd:{ a:[
      { a:"gh", b:"l1", d:["3/4", "0.2", "5/4", "0.6", "1/3", "150%", "0.9", "1/8", "2/3"], g:{ q:"Which of these goes in the overlap too?", L:[[FR(5, 9), Yes("half of 9 is 4.5, so it is more than ½ and less than 1.")], [FR(4, 9), "Half of 9 is 4.5, so it is less than ½."], [FR(9, 8), "That is more than 1."]] } },
      { a:"q4", b:"g1", d:["5/4", "3/4", "1.1", "0.2", "3/2", "1/4", "4/3", "0.9", "7/4"], g:{ q:"Which of these goes in the overlap too?", L:[["2.25", Yes("it is 9 quarters.")], ["1.2", "1.2 × 4 = 4.8, not a whole number of quarters."], ["0.5", "It is 2 quarters, but it isn’t greater than 1."]] } }],
      b:[
      { a:"st", b:"l1", d:["1/8", "2/3", "5/4", "0.35", "5/6", "150%", "1/4", "4/3", "1/3"], g:{ q:"A fraction is in simplest form. When does its decimal stop?", L:[["When 2 and 5 are the only prime factors of the denominator", Yes("then it can be written over 10, 100, 1000 and so on.")], ["When the denominator is even", "5 ÷ 6 = 0.8333… goes on forever."], ["When it is less than 1", "1 ÷ 3 = 0.333… goes on forever."]] } },
      { a:"t10", b:"bt", d:["1/2", "0.2", "1/3", "0.6", "1.1", "1/8", "0.9", "3/8", "0.7"], g:{ q:"How many numbers could ever go in the overlap?", L:[["5: from 3 tenths to 7 tenths", Yes("0.3, 0.4, 0.5, 0.6 and 0.7.")], ["7: from 2 tenths to 8 tenths", "0.2 is less than ¼, and 0.8 is more than ¾."], ["As many as you like", "There are only so many tenths between ¼ and ¾."]] } }],
      c:[
      { a:"q4", b:"t10", d:["1/2", "1/4", "0.2", "3/2", "0.7", "3/4", "2/3", "0.35", "1.1"], g:{ q:"What is true of every number that could go in the overlap?", L:[["It is a whole number of halves", Yes("½ is the only size of step that both quarters and tenths can make.")], ["It is a whole number", "½ is in there."], ["It is less than 2", "2 and 2½ go there too."]] } },
      { a:"s6", b:"st", d:["1/2", "1/6", "1/4", "3/2", "0.2", "2/3", "5/6", "1/9", "0.35"], g:{ q:"Which sixths have a decimal that stops?", L:[["The ones that simplify to halves or whole numbers", Yes("then the 3 in the denominator has gone.")], ["All of them", "1 ÷ 6 = 0.1666… goes on forever."], ["The ones less than 1", "1 ÷ 6 and 5 ÷ 6 go on forever."]] } }] },
    qu:{ a:[
      { a:"a4", b:"s4", d:["P", "Q", "S", "U", "X", "M", "R", "K", "W"], g:{ q:"What is the name that says the most about every shape in the overlap?", L:[["Square", Yes("4 right angles and 4 equal sides.")], ["Rectangle", "It is a rectangle, but its sides are all equal too."], ["Rhombus", "It is a rhombus, but its angles are all right angles too."]] } },
      { a:"n1", b:"ra", d:["Q", "U", "N", "X", "K", "Y", "S", "P", "W"], g:{ q:"Which of these shapes always goes in the overlap?", L:[["A rectangle", Yes("4 right angles, and that makes the opposite sides parallel.")], ["A trapezium", "It has parallel sides, but it doesn’t have to have a right angle."], ["A kite", "A kite doesn’t have to have parallel sides or a right angle."]] } }],
      b:[
      { a:"n2", b:"sl", d:["Q", "U", "W", "S", "X", "K", "P", "V", "L"], on:1, g:{ q:"Which shapes have 2 pairs of parallel sides but no line symmetry?", L:[["Parallelograms that aren’t rectangles or rhombuses", Yes("a rectangle and a rhombus can both be folded in half exactly.")], ["Every parallelogram", "Rectangles and rhombuses are parallelograms, and they have line symmetry."], ["Kites", "A kite has line symmetry."]] } },
      { a:"rec", b:"kit", d:["P", "Q", "W", "U", "R", "T", "M", "S", "Z"], g:{ q:"What is the name that says the most about every shape in the overlap?", L:[["Square", Yes("4 right angles, and equal sides next to each other.")], ["Rhombus", "It is a rhombus, but it has 4 right angles too."], ["Rectangle", "It is a rectangle, but it is a kite as well."]] } }],
      c:[
      { a:"dq", b:"dp", d:["G", "Q", "S", "P", "X", "U", "W", "K", "Z"], g:{ q:"Equal diagonals that cross at right angles: does that make it a square?", L:[["No: they have to cut each other in half as well", Yes("shape G has both, and it isn’t a square.")], ["Yes: that is what makes a square", "Look at shape G. Its diagonals do both, and its sides aren’t all equal."], ["No: a square’s diagonals aren’t at right angles", "They are. Look at shape P."]] } },
      { a:"sl", b:"sr", d:["S", "X", "U", "Q", "W", "K", "P", "V", "Y"], on:2, g:{ q:"Which shapes have rotational symmetry but no line symmetry?", L:[["Parallelograms that aren’t rectangles or rhombuses", Yes("half a turn works, but no fold does.")], ["Kites", "Every kite has line symmetry."], ["Rectangles", "Every rectangle has line symmetry."]] } }] },
    gr:{ a:[
      { a:"ln", b:"o0", d:["l 2 0", "l 2 3", "p 1 0 0", "p 1 0 3", "l 1 0", "l 0 3", "p 1 -2 0", "v 2"], g:{ q:"Which of these goes in the overlap too?", L:[[cdH("~y~ = 7~x~"), Yes("it is straight, and when <i class=\"lv\">x</i> = 0, <i class=\"lv\">y</i> = 0.")], [cdH("~y~ = 7~x~ + 1"), "It is straight, but it passes through (0, 1)."], [cdH("~y~ = 7~x~^{2}"), "It passes through (0, 0), but it is a parabola."]] } },
      { a:"pb", b:"y3", d:["p 1 0 3", "p 1 0 0", "l 2 3", "l 1 0", "p -1 0 3", "p 1 0 -4", "l 0 3", "v 2"], g:{ q:"Which of these goes in the overlap too?", L:[[cdH("~y~ = 2~x~^{2} + ~x~ + 3"), Yes("it is a parabola, and when <i class=\"lv\">x</i> = 0, <i class=\"lv\">y</i> = 3.")], [cdH("~y~ = 3~x~^{2}"), "When <i class=\"lv\">x</i> = 0, <i class=\"lv\">y</i> = 0."], [cdH("~y~ = 5~x~ + 3"), "It passes through (0, 3), but it is straight."]] } }],
      b:[
      { a:"gp", b:"y3", d:["l 2 3", "l -1 3", "l 2 -1", "p 1 0 3", "l 1 0", "l 0 3", "v 2", "l .5 3", "p 1 0 0"], g:{ q:"Which of these goes in the overlap too?", L:[[cdH("~y~ = 3 + 5~x~"), Yes("its gradient is 5, and it crosses the <i class=\"lv\">y</i>‑axis at 3.")], [cdH("~y~ = 3 − 5~x~"), "Its gradient is −5."], [cdH("~y~ = 3~x~ + 5"), "It crosses the <i class=\"lv\">y</i>‑axis at 5."]] } },
      { a:"o0", b:"p11", d:["l 1 0", "l 2 0", "l 2 -1", "p 1 0 0", "p 1 -2 0", "l 0 3", "p 1 0 3", "l -1 2", "l -3 0"], g:{ q:"Which straight lines go in the overlap?", L:[[cdH("Only ~y~ = ~x~"), Yes("two points fix a straight line.")], [cdH("Every line of the form ~y~ = ~m~~x~"), "They all pass through (0, 0), but only one passes through (1, 1)."], ["None of them", cdH("~y~ = ~x~ goes through both points.")]] } }],
      c:[
      { a:"sy", b:"x2", d:["p 1 0 -4", "p 1 0 3", "p 1 -2 0", "p -1 0 3", "l 0 3", "l 2 -1", "p 1 0 0", "p -1 2 0", "l 1 0"], g:{ q:cdH("When does ~y~ = ~x~^{2} + ~k~ go in the overlap?"), L:[[cdH("When ~k~ is negative"), Yes("then it dips below the <i class=\"lv\">x</i>‑axis, and crosses it on both sides.")], [cdH("When ~k~ is positive"), "Then it never reaches the <i class=\"lv\">x</i>‑axis."], [cdH("When ~k~ = 0"), "Then it touches the <i class=\"lv\">x</i>‑axis once."]] } },
      { a:"up", b:"p11", d:["p 1 0 0", "p 1 0 3", "l 2 -1", "p -1 2 0", "p 1 -2 0", "p 2 0 -1", "l 1 0", "l 0 3", "p 1 0 -4"], g:{ q:cdH("~y~ = ~a~~x~^{2} + ~c~ passes through (1, 1). What must be true?"), L:[[cdH("~a~ + ~c~ = 1"), Yes("when <i class=\"lv\">x</i> = 1, <i class=\"lv\">y</i> = <i class=\"lv\">a</i> + <i class=\"lv\">c</i>.")], [cdH("~a~ = 1 and ~c~ = 1"), "Then <i class=\"lv\">y</i> = 2 when <i class=\"lv\">x</i> = 1."], [cdH("~a~ = 1"), cdH("~y~ = 2~x~^{2} − 1 passes through it too.")]] } }] },
    ex:{ a:[
      { a:"e10", b:"f2", d:["2x+6", "5x", "4x", "x+3", "6x−2", "3x+4", "2x²+2", "7x−4", "x+8"], g:{ q:cdH("~x~ + 8 is 10 when ~x~ = 2. Is 2 a factor of ~x~ + 8?"), L:[[cdH("No: when ~x~ = 1, it is 9"), Yes("a factor has to work for every whole number <i class=\"lv\">x</i>.")], ["Yes: 10 is even", "It is even for that one value. Try <i class=\"lv\">x</i> = 1."], ["Yes: 8 is even", "The <i class=\"lv\">x</i> isn’t a multiple of 2."]] } },
      { a:"fx", b:"qd", d:["x²+3x", "5x", "x²+6", "x+3", "x²", "4x", "2x²+2", "2x²+4x", "3x+4"], g:{ q:"Which of these goes in the overlap too?", L:[[cdH("5~x~^{2} − ~x~"), Yes(cdH("it is ~x~(5~x~ − 1), and it has an ~x~^{2}."))], [cdH("5~x~^{2} − 1"), cdH("The 1 has no ~x~ in it.")], [cdH("5~x~ − ~x~"), cdH("That is 4~x~. There is no ~x~^{2}.")]] } }],
      b:[
      { a:"fx", b:"f2", d:["2x²+4x", "5x", "2x+6", "4x", "x²+3x", "x²+6", "2x²+2", "3x+4", "8x−6"], g:{ q:"What is a factor of every expression that could go in the overlap?", L:[[cdH("2~x~"), Yes(cdH("both 2 and ~x~ divide into every term."))], ["4", cdH("2~x~^{2} + 6~x~ goes there, and 4 isn’t a factor.")], [cdH("~x~ + 2"), cdH("4~x~ is in there, and ~x~ + 2 isn’t a factor of it.")]] } },
      { a:"z2", b:"qd", d:["x²−4", "5x−10", "x²+6", "3x+4", "x²", "x−2", "4x²+8", "2x+6", "x²+2x"], g:{ q:cdH("~x~^{2} − 4 is 0 when ~x~ = 2. What must be a factor of it?"), L:[[cdH("~x~ − 2"), Yes(cdH("~x~^{2} − 4 = (~x~ − 2)(~x~ + 2)."))], [cdH("~x~ − 4"), cdH("When ~x~ = 4, it is 12, not 0.")], ["2", cdH("When ~x~ = 1, it is −3. That is odd.")]] } }],
      c:[
      { a:"e3", b:"fx", d:["x²+3x", "2x+6", "5x", "x²−9", "3x+9", "2x²+4x", "x²", "7x−4", "x²+6"], g:{ q:cdH("An expression is 0 when ~x~ = −3. What must be a factor of it?"), L:[[cdH("~x~ + 3"), Yes(cdH("~x~ + 3 is 0 when ~x~ = −3. Look at ~x~(~x~ + 3)."))], [cdH("~x~ − 3"), cdH("2~x~ + 6 = 2(~x~ + 3). There is no ~x~ − 3 in it.")], ["−3", cdH("2~x~ + 6 is 0 when ~x~ = −3, and 3 isn’t a factor of it.")]] } },
      { a:"ev", b:"qd", d:["x²+x", "4x", "2x+6", "3x+4", "x²−x+2", "8x−6", "x²+6", "x²", "x+3"], g:{ q:cdH("2 isn’t a factor of ~x~^{2} + ~x~. Why is it always even when ~x~ is a whole number?"), L:[[cdH("It is ~x~(~x~ + 1), and one of those two is even"), Yes("they are whole numbers next to each other.")], ["Two odd numbers always add up to an even number", cdH("~x~ can be even. Then neither part is odd.")], [cdH("~x~^{2} is always even"), cdH("When ~x~ = 3, ~x~^{2} = 9.")]] } }] }
  };
  /* which picture: y is a reason, for the ones that never share, or where one is inside the other. The first choice is the right one */
  const Q3 = {
    fm:{ a:[
      { a:"m:4", b:"even", y:{ q:"Why can’t a multiple of 4 be odd?", L:[["4 is 2 × 2, so 2 is a factor of every multiple of 4", Yes("4 × 5 = 2 × 10, and it works the same way for all of them.")], ["We tried a lot of numbers, and none of them was", "That is evidence. It isn’t a reason."], ["4 ends in an even digit", "14 ends in 4 too, and it isn’t a multiple of 4."]] } },
      { a:"m:3", b:"even" },
      { a:"even", b:"odd", y:{ q:"Why can’t a number be both even and odd?", L:[["Divide by 2: either 0 is left over or 1 is", Yes("it can’t be both.")], ["We tried a lot of numbers, and none of them was", "That is evidence. It isn’t a reason."], ["Even numbers are bigger", "7 is odd, and it is bigger than 6."]] } }],
      b:[
      { a:"f:12", b:"m:5", y:{ q:"Why can’t a factor of 12 be a multiple of 5?", L:[["Then 5 would be a factor of 12 as well", Yes("anything that goes into 12 brings its own factors with it.")], ["12 is too small", "10 is less than 12, and it is a multiple of 5."], ["12 is even", "10 is even, and it is a multiple of 5."]] } },
      { a:"f:12", b:"f:36", y:{ q:"Why is every factor of 12 a factor of 36?", L:[["12 is a factor of 36", Yes("36 = 12 × 3, so anything that goes into 12 goes into 36.")], ["36 is bigger than 12", "20 is bigger than 12 too, and 3 isn’t a factor of 20."], ["Both numbers are even", "12 and 8 are both even, and 3 isn’t a factor of 8."]] } },
      { a:"m:4", b:"m:6", d:[1, 24] }],
      c:[
      { a:"f:20", b:"f:9", d:[1, 20] },
      { a:"m:12", b:"f:30", d:[1, 2, 3, 5, 6, 10, 12, 15, 24, 30, 36, 48, 7, 60], y:{ q:"Why can’t a multiple of 12 be a factor of 30?", L:[["Then 12 would be a factor of 30 as well", Yes("30 ÷ 12 leaves 6 over.")], ["Multiples of 12 are all bigger than 30", "12 and 24 are less than 30."], ["12 and 30 share no factors", "They share 1, 2, 3 and 6."]] } },
      { a:"f:18", b:"f:72", d:[1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72, 5, 10], y:{ q:"Why is every factor of 18 a factor of 72?", L:[["18 is a factor of 72", Yes("72 = 18 × 4, so anything that goes into 18 goes into 72.")], ["72 has more factors than 18", "So does 40, and 9 isn’t a factor of 40."], ["Both numbers are even", "So are 18 and 20, and 9 isn’t a factor of 20."]] } }] },
    pp:{ a:[
      { a:"prime", b:"sq", y:{ q:"Why can’t a square number be prime?", L:[["It is a number times itself, so it has an extra factor", Yes("49 = 7 × 7. And 1 isn’t prime either.")], ["Square numbers are all even", "9 and 25 are odd."], ["We tried a lot of numbers, and none of them was", "That is evidence. It isn’t a reason."]] } },
      { a:"prime", b:"odd" }, { a:"sq", b:"g:10", d:[1, 25] }],
      b:[
      { a:"prime", b:"even" },
      { a:"cube", b:"prime", d:[1, 27], y:{ q:"Why can’t a cube number be prime?", L:[["It is a number times its square, so it has an extra factor", Yes("27 = 3 × 9. And 1 isn’t prime either.")], ["Cube numbers are too big", "8 is a cube number, and 11 is prime."], ["Cube numbers are all odd", "8 and 64 are even."]] } },
      { a:"d:3", b:"sq", d:[1, 25], y:{ q:"Why must a number with exactly 3 factors be a square number?", L:[["Factors come in pairs, unless one is multiplied by itself", Yes("an odd number of factors means one of them has no partner.")], ["3 is a factor of it", "4 has exactly 3 factors, and 3 isn’t one of them."], ["Square numbers always have 3 factors", "16 has 5 factors."]] } }],
      c:[
      { a:"p2", b:"even", d:[1, 2, 3, 4, 6, 8, 9, 12, 15, 16, 20, 32, 7, 10] },
      { a:"p2", b:"m:3", d:[1, 2, 3, 4, 6, 8, 9, 12, 15, 16, 24, 32, 5, 7], y:{ q:"Why is 3 never a factor of a power of 2?", L:[["It is made only of 2s multiplied together", Yes("so 2 is its only prime factor.")], ["Powers of 2 are even", "6 is even, and 3 is a factor of 6."], ["Powers of 2 get big too quickly", "Size doesn’t matter. 3 is a factor of 3000."]] } },
      { a:"sq", b:"cube", d:[1, 4, 8, 9, 16, 25, 27, 36, 49, 64, 10, 20, 30, 50] }] },
    fd:{ a:[
      { a:"g1", b:"gh", y:{ q:"Why is every number greater than 1 also greater than ½?", L:[["1 is already greater than ½", Yes("so anything past 1 is past ½ as well.")], ["Numbers greater than 1 are whole numbers", "1.1 is greater than 1."], ["Because the numerator is bigger", "The numerator of ¾ isn’t bigger, and ¾ is greater than ½."]] } },
      { a:"l1", b:"g1", d:["1/2", "0.2", "3/4", "1/3", "5/4", "0.6", "1", "2/3", "0.9", "1/8", "150%", "1.1", "4/3", "5/6"], y:{ q:"Why can’t a number be less than 1 and greater than 1?", L:[["They are on opposite sides of 1 on the number line", Yes("and 1 itself is in neither.")], ["We didn’t find one", "That is evidence. It isn’t a reason."], ["Fractions are always less than 1", "5/4 is a fraction, and it is greater than 1."]] } },
      { a:"l1", b:"gh" }],
      b:[
      { a:"t10", b:"st", y:{ q:"Why does every whole number of tenths have a decimal that stops?", L:[["The first decimal place is tenths, so one place is enough", Yes("7 tenths is 0.7.")], ["Tenths are less than 1", "13 tenths is 1.3."], ["10 is an even number", "6 is even, and 1 ÷ 6 goes on forever."]] } },
      { a:"bt", b:"l1", y:{ q:"Why is every number between ¼ and ¾ less than 1?", L:[["¾ is already less than 1", Yes("so anything below ¾ is below 1 as well.")], ["Decimals are always less than 1", "1.1 is greater than 1."], ["¼ is less than 1", "5/4 is greater than ¼ as well, and it isn’t less than 1."]] } },
      { a:"q4", b:"t10", d:["1/2", "0.2", "3/4", "1/3", "5/4", "0.6", "2/3", "0.9", "1/8", "150%", "5/6", "1/4"] }],
      c:[
      { a:"q4", b:"st", y:{ q:"Why does every whole number of quarters have a decimal that stops?", L:[["A quarter is 25 hundredths, so two decimal places are enough", Yes("¾ is 0.75.")], ["4 is a small number", "3 is smaller, and 1 ÷ 3 goes on forever."], ["Quarters are less than 1", "7/4 is a whole number of quarters."]] } },
      { a:"s6", b:"st", d:["1/2", "0.2", "3/4", "1/3", "5/4", "0.6", "2/3", "1/6", "1/8", "150%", "5/6", "2/9"] },
      { a:"bt", b:"g1", y:{ q:"Why can’t a number between ¼ and ¾ be greater than 1?", L:[["It is less than ¾, and ¾ is less than 1", Yes("so it can’t have reached 1.")], ["We didn’t find one", "That is evidence. It isn’t a reason."], ["Its numerator is 1, 2 or 3", "0.6 is between them as well."]] } }] },
    qu:{ a:[
      { a:"a4", b:"n2", y:{ q:"Why do 4 right angles make 2 pairs of parallel sides?", L:[["Two sides at right angles to the same side are parallel", Yes("and that works for both pairs.")], ["The sides are all equal", "A rectangle’s sides don’t have to be equal."], ["We tried all our shapes, and it worked", "That is evidence. It isn’t a reason."]] } },
      { a:"rec", b:"rho" },
      { a:"n0", b:"par", y:{ q:"Why can’t a shape with no parallel sides be a parallelogram?", L:[["A parallelogram has 2 pairs of parallel sides", Yes("that is what the name means.")], ["A parallelogram is slanted", "A rectangle is a parallelogram, and it isn’t slanted."], ["It has no right angles", "Parallelograms don’t need right angles."]] } }],
      b:[
      { a:"rho", b:"kit", y:{ q:"Why is every rhombus a kite?", L:[["4 equal sides make two pairs of equal sides next to each other", Yes("and that is all a kite needs.")], ["They are both diamond shapes", "The name comes from what is true about the sides."], ["Every kite is a rhombus", "That is the other way round, and it isn’t true."]] } },
      { a:"n2", b:"sl" },
      { a:"n0", b:"rec", y:{ q:"Why can’t a shape with no parallel sides be a rectangle?", L:[["4 right angles make the opposite sides parallel", Yes("so a rectangle always has parallel sides.")], ["A rectangle is longer than it is wide", "A square is a rectangle too."], ["We tried all our shapes, and none worked", "That is evidence. It isn’t a reason."]] } }],
      c:[
      { a:"par", b:"sr", y:{ q:"Why does half a turn work for every parallelogram?", L:[["Each side lands on the side opposite, which is parallel and equal", Yes("and only shapes like that can do it.")], ["Every parallelogram has a fold line", "Shape U has no fold line."], ["Its diagonals are equal", "Shape U’s diagonals aren’t equal."]] } },
      { a:"rec", b:"dq", d:["P", "Q", "R", "S", "T", "U", "W", "X", "Y", "Z", "K", "G"], y:{ q:"Why does every rectangle have equal diagonals?", L:[["Each diagonal cuts it into two right-angled triangles, and all of them are congruent", Yes("so the diagonals match as well.")], ["Its opposite sides are equal", "So are a parallelogram’s, and its diagonals don’t have to be equal."], ["Its diagonals cut each other in half", "So do a rhombus’s, and they don’t have to be equal."]] } },
      { a:"sl", b:"sr" }] },
    gr:{ a:[
      { a:"ln", b:"pb", d:["l 2 3", "p 1 0 0", "l -1 3", "p 1 0 -4", "l 0 3", "p -1 0 3", "v 2", "p 1 -2 0"], y:{ q:"Why can’t a graph be a straight line and a parabola?", L:[["A straight line never bends, and a parabola bends everywhere", Yes("no part of a parabola is straight.")], ["We didn’t find one", "That is evidence. It isn’t a reason."], [cdH("They both have ~x~ in them"), cdH("That is something they share.")]] } },
      { a:"gp", b:"ln", d:["l 2 3", "p 1 0 0", "l -1 3", "l 1 0", "p -1 0 3", "l 0 3", "l 2 -1", "v 2", "p 1 0 -4"], y:{ q:"Why must a graph with a gradient of its own be a straight line?", L:[["A curve’s steepness keeps changing, so it hasn’t got just one gradient", Yes("only a straight line has the same gradient all the way.")], ["A positive gradient makes it straight", "The number doesn’t. Staying the same does."], ["Every line has a positive gradient", cdH("~y~ = −3~x~ is a line too.")]] } },
      { a:"pb", b:"o0", d:["p 1 0 0", "l 2 3", "p 1 0 3", "l 2 0", "p 1 -2 0", "l 1 0", "p 1 0 -4", "v 2", "p -1 2 0"] }],
      b:[
      { a:"g2", b:"gp", y:{ q:"Why must a gradient of 2 be a positive gradient?", L:[["2 is a positive number", Yes("so the line goes up as you go across.")], ["Every line goes up", cdH("~y~ = −3~x~ goes down.")], ["We tried all our graphs, and it worked", "That is evidence. It isn’t a reason."]] } },
      { a:"gp", b:"gn", y:{ q:"Why can’t a line have a positive gradient and a negative one?", L:[["A straight line has only one gradient", Yes("it can’t go up and down.")], ["Gradients are never negative", cdH("The gradient of ~y~ = −3~x~ is −3.")], ["The two would cancel out to 0", "A line has one gradient. There is nothing to cancel."]] } },
      { a:"gp", b:"y3" }],
      c:[
      { a:"x2", b:"pb", y:{ q:cdH("Why must a graph that crosses the ~x~-axis exactly twice be one of our parabolas?"), L:[["A straight line can cross it only once", Yes("or it lies along it, or it never meets it.")], ["Every parabola crosses it twice", cdH("~y~ = ~x~^{2} + 3 never reaches it.")], [cdH("Every parabola has an ~x~^{2}"), "That is true, but it doesn’t rule out the lines."]] } },
      { a:"y3", b:"o0", d:["l 2 3", "l 2 0", "v 0", "l -1 3", "l 1 0", "p 1 0 0", "p 1 0 3", "p -1 0 3", "v 2", "p 1 -2 0", "p 1 0 -4", "l -3 0"] },
      { a:"sy", b:"gp", y:{ q:cdH("Why can’t a line with a positive gradient be symmetrical about the ~y~-axis?"), L:[["Its reflection would slope down", Yes("so the two sides can’t match.")], [cdH("It doesn’t cross the ~y~-axis"), cdH("It does: ~y~ = 2~x~ crosses it at (0, 0).")], ["Only parabolas have symmetry", cdH("~y~ = 3 is a line, and its two sides match.")]] } }] },
    ex:{ a:[
      { a:"f4", b:"f2", y:{ q:"Why does an expression with 4 as a factor also have 2 as a factor?", L:[["4 = 2 × 2", Yes("so 4 lots of anything is 2 lots of 2 lots of it.")], ["4 is bigger than 2", "5 is bigger than 2 as well."], ["We tried all our expressions, and it worked", "That is evidence. It isn’t a reason."]] } },
      { a:"li", b:"qd", d:["2x+6", "5x", "x²+6", "4x", "x²+3x", "3x+4", "7", "2x²+2", "x+8", "3x²", "x²−9", "x+3"], y:{ q:"Why can’t an expression be both linear and quadratic?", L:[[cdH("The highest power is either ~x~ or ~x~^{2}, not both"), Yes("and the highest power is what decides the name.")], [cdH("A quadratic has no ~x~ in it"), cdH("~x~^{2} + 3~x~ has one.")], ["We didn’t find one", "That is evidence. It isn’t a reason."]] } },
      { a:"fx", b:"qd" }],
      b:[
      { a:"e10", b:"z2", d:["2x+6", "5x", "x²−4", "4x", "x²+3x", "3x+4", "x−2", "2x²+2", "x+8", "5x−10", "x²+6", "x+3"], y:{ q:cdH("Why can’t an expression be 10 and 0 when ~x~ = 2?"), L:[["Substituting one number gives only one answer", Yes("the same sum can’t come to 10 and to 0.")], ["10 and 0 are both even", "That doesn’t stop anything."], ["We didn’t find one", "That is evidence. It isn’t a reason."]] } },
      { a:"f4", b:"f2", d:["8x+4", "2x+6", "4x", "5x", "4x²+8", "x²+6", "2x²+2", "x+3", "12x", "8x−6", "x²+3x", "3x+4"], y:{ q:"Why does an expression with 4 as a factor also have 2 as a factor?", L:[["4 = 2 × 2", Yes("so 4 lots of anything is 2 lots of 2 lots of it.")], ["4 is bigger than 2", "5 is bigger than 2 as well."], ["Every even number has 4 as a factor", "6 is even, and 4 isn’t a factor of it."]] } },
      { a:"e10", b:"f2" }],
      c:[
      { a:"fx", b:"e0", y:{ q:cdH("Why is an expression with ~x~ as a factor always 0 when ~x~ = 0?"), L:[["It is 0 times something, and that is 0", Yes("and the other way as well: if it comes to 0, there is no number on its own.")], [cdH("~x~ is a small number"), cdH("~x~ can be any number.")], [cdH("Every expression is 0 when ~x~ = 0"), cdH("~x~ + 3 is 3.")]] } },
      { a:"f2", b:"ev", d:["4x", "x²+x", "2x+6", "3x+4", "x²−x+2", "8x−6", "x²+6", "x²+x+4", "x+3", "5x", "2x²+4x", "3x+9"], y:{ q:"Why is an expression with 2 as a factor always even?", L:[["It is 2 times a whole number", Yes(cdH("whatever whole number ~x~ is."))], ["Its numbers are all bigger than 1", cdH("3~x~ + 9 has bigger numbers, and it is 9 when ~x~ = 0.")], ["We tried a few values, and it worked", "That is evidence. It isn’t a reason."]] } },
      { a:"e3", b:"e0", d:["x²+3x", "2x+6", "5x", "x²−9", "3x+9", "2x²+4x", "x²", "7x−4", "x²+6", "x+3", "4x", "3x+4"] }] }
  };
  /* say it in sets: the cards, the two sets, and which chance to ask for */
  const Q4 = {
    fm:{ a:[{ a:"even", b:"m:3", d:[1, 12], p:"or" }, { a:"m:3", b:"g:5", d:[1, 10], p:"and" }], b:[{ a:"f:12", b:"even", d:[1, 12], p:"not" }, { a:"m:3", b:"f:24", d:[1, 15], p:"or" }], c:[{ a:"m:4", b:"m:3", d:[1, 20], p:"nor" }, { a:"m:6", b:"m:3", d:[1, 20], p:"bnota" }] },
    pp:{ a:[{ a:"prime", b:"odd", d:[1, 12], p:"and" }, { a:"sq", b:"even", d:[1, 10], p:"or" }], b:[{ a:"prime", b:"sq", d:[1, 12], p:"or" }, { a:"p2", b:"sq", d:[1, 16], p:"not" }], c:[{ a:"prime", b:"p2", d:[1, 20], p:"nor" }, { a:"d:4", b:"odd", d:[1, 20], p:"nand" }] },
    fd:{ a:[{ a:"gh", b:"l1", d:["3/4", "0.2", "5/4", "0.6", "1/3", "150%", "0.9", "1/8", "7/4", "2/3"], p:"and" }], b:[{ a:"st", b:"l1", d:["1/8", "2/3", "5/4", "0.35", "5/6", "150%", "1/4", "4/3", "1/3", "0.9"], p:"or" }], c:[{ a:"q4", b:"t10", d:["1/2", "1/4", "0.2", "3/2", "0.7", "3/4", "2/3", "1/3", "1.1", "1/8"], p:"nor" }] },
    qu:{ a:[{ a:"a4", b:"s4", d:["P", "Q", "S", "U", "X", "M", "R", "K", "W", "V"], p:"or" }], b:[{ a:"rec", b:"kit", d:["P", "Q", "W", "U", "R", "T", "M", "S", "Z", "X"], p:"not" }], c:[{ a:"sl", b:"sr", d:["S", "X", "U", "Q", "W", "K", "P", "V", "Y", "Z"], p:"nand" }] },
    gr:{ a:[{ a:"ln", b:"o0", d:["l 2 0", "l 2 3", "p 1 0 0", "p 1 0 3", "l 1 0", "l 0 3", "p 1 -2 0", "v 2", "l 2 -1", "p 1 0 -4"], p:"and" }], b:[{ a:"gp", b:"y3", d:["l 2 3", "l -1 3", "l 2 -1", "p 1 0 3", "l 1 0", "l 0 3", "v 2", "l .5 3", "p 1 0 0", "l 2 0"], p:"or" }], c:[{ a:"sy", b:"x2", d:["p 1 0 -4", "p 1 0 3", "p 1 -2 0", "p -1 0 3", "l 0 3", "l 2 -1", "p 1 0 0", "p -1 2 0", "l 1 0", "l -1 3"], p:"nor" }] },
    ex:{ a:[{ a:"fx", b:"qd", d:["x²+3x", "5x", "x²+6", "x+3", "x²", "4x", "2x²+2", "2x²+4x", "3x+4", "2x+6"], p:"or" }], b:[{ a:"fx", b:"f2", d:["2x²+4x", "5x", "2x+6", "4x", "x²+3x", "x²+6", "2x²+2", "3x+4", "8x−6", "x+3"], p:"not" }], c:[{ a:"e3", b:"fx", d:["x²+3x", "2x+6", "5x", "x²−9", "3x+9", "2x²+4x", "x²", "7x−4", "x²+6", "x+3"], p:"nand" }] }
  };
  /* one for every region: g is a question about it. on: the region it is about */
  const Q5 = {
    fm:{ a:[
      { r:["even", "m:5"], on:3, g:{ q:"What is the smallest number that can go in the middle?", L:[["10", Yes("it is the lowest common multiple of 2 and 5.")], ["20", "It fits, but there is a smaller one."], ["5", "5 isn’t even."]] } },
      { r:["m:6", "m:3"], on:1, g:{ q:"Why can’t a number go in ‘Multiple of 6’ but not in ‘Multiple of 3’?", L:[["6 is a multiple of 3, so every multiple of 6 is too", Yes("so one circle should be inside the other.")], ["We haven’t found one yet", "There isn’t one to find."], ["6 is bigger than 3", "7 is bigger than 3, and 7 isn’t a multiple of 3."]] } }],
      b:[
      { r:["f:24", "m:3"], on:3, g:{ q:"How many different numbers can go in the middle?", L:[["4: they are 3, 6, 12 and 24", Yes("each one is 3 × a factor of 8.")], ["As many as you like", "The factors of 24 stop at 24."], ["8: 24 has 8 factors", "1, 2, 4 and 8 aren’t multiples of 3."]] } },
      { r:["even", "m:3", "m:5"], on:7, g:{ q:"What is the smallest number that can go in all three circles?", L:[["30", Yes("2 × 3 × 5 = 30.")], ["60", "It fits, but there is a smaller one."], ["15", "15 isn’t even."]] } }],
      c:[
      { r:["even", "f:30", "g:10"], on:7, g:{ q:"How many different numbers can go in all three circles?", L:[["1: only 30", Yes("the factors of 30 above 10 are 15 and 30, and 15 is odd.")], ["2: 15 and 30", "15 isn’t even."], ["3: 10, 15 and 30", "10 isn’t greater than 10, and 15 isn’t even."]] } },
      { r:["m:4", "m:6", "even"], on:3, g:{ q:"3 regions can never be filled. What do they have in common?", L:[["They are inside ‘Multiple of 4’ or ‘Multiple of 6’, but outside ‘Even’", Yes("every multiple of 4 or 6 is even, so those two circles belong inside the third.")], ["They are all in the middle", "12 fits all three rules."], ["They need numbers that are too big", "No size would do it. Multiples of 4 and 6 are always even."]] } }] },
    pp:{ a:[
      { r:["prime", "even"], on:3, g:{ q:"How many different numbers can go in the middle?", L:[["1: only 2", Yes("every other even number has 2 as an extra factor.")], ["None: prime numbers are odd", "2 is prime, and it is even."], ["As many as you like", "4, 6, 8 and the rest all have 2 as an extra factor."]] } },
      { r:["sq", "odd"], on:3, g:{ q:"Which of these can go in the middle?", L:[["81", Yes("81 = 9 × 9, and it is odd.")], ["64", "64 = 8 × 8, but it is even."], ["27", "27 is odd, but it isn’t a square number."]] } }],
      b:[
      { r:["prime", "even", "g:10"], on:7, g:{ q:"Why can’t a number go in all three circles?", L:[["2 is the only even prime number, and it isn’t greater than 10", Yes("bigger even numbers all have 2 as an extra factor.")], ["There are no prime numbers greater than 10", "11 and 13 are prime."], ["We haven’t tried big enough numbers", "However big an even number is, 2 is an extra factor of it."]] } },
      { r:["p2", "sq"], on:1, g:{ q:"Which of these goes in ‘Power of 2’ but not in ‘Square number’?", L:[["32", Yes("32 = 2<sup>5</sup>, and it is between 5 × 5 and 6 × 6.")], ["64", "64 = 8 × 8, so it goes in the middle."], ["48", "48 = 16 × 3. It isn’t a power of 2."]] } }],
      c:[
      { r:["sq", "cube", "even"], on:7, g:{ q:"What is the smallest number that can go in all three circles?", L:[["64", Yes("64 = 8 × 8 = 4 × 4 × 4, and it is even.")], ["1", "1 is a square number and a cube number, but it is odd."], ["8", "8 = 2 × 2 × 2, but it isn’t a square number."]] } },
      { r:["sq", "m:3", "f:36"], on:7, g:{ q:"How many different numbers can go in all three circles?", L:[["2: they are 9 and 36", Yes("1 and 4 are square factors of 36 too, but they aren’t multiples of 3.")], ["4: they are 1, 4, 9 and 36", "1 and 4 aren’t multiples of 3."], ["1: only 36", "9 = 3 × 3, and 36 = 9 × 4."]] } }] },
    fd:{ a:[
      { r:["gh", "l1"], on:0, g:{ q:"Why can’t a number go outside both circles?", L:[["If it isn’t greater than ½, it is ½ or less, so it is less than 1", Yes("the two rules cover the whole number line between them.")], ["We haven’t found one yet", "There isn’t one to find."], ["Every fraction is less than 1", "5/4 is greater than 1. It goes in ‘Greater than ½’."]] } },
      { r:["q4", "l1"], on:3, g:{ q:"How many different numbers greater than 0 can go in the middle?", L:[["3: they are ¼, ½ and ¾", Yes("4 quarters is 1, and that isn’t less than 1.")], ["4: they are ¼, ½, ¾ and 1", "1 isn’t less than 1."], ["As many as you like", "There are only so many quarters below 1."]] } }],
      b:[
      { r:["st", "l1"], on:1, g:{ q:"Which of these goes in ‘Its decimal stops’ but not in ‘Less than 1’?", L:[[FR(9, 8), Yes("9 ÷ 8 = 1.125.")], [FR(9, 7), "9 ÷ 7 goes on forever."], [FR(7, 8), "7 ÷ 8 = 0.875. That is less than 1, so it goes in the middle."]] } },
      { r:["t10", "s6"], on:3, g:{ q:"Which of these goes in the middle?", L:[[FR(1, 2), Yes("it is 5 tenths, and it is 3 sixths.")], [FR(1, 5), "It is 2 tenths, but 6 ÷ 5 isn’t a whole number."], [FR(1, 3), "It is 2 sixths, but 10 ÷ 3 isn’t a whole number."]] } }],
      c:[
      { r:["q4", "t10", "l1"], on:7, g:{ q:"How many different numbers greater than 0 can go in all three circles?", L:[["1: only ½", Yes("it is 2 quarters, 5 tenths, and less than 1.")], ["3: they are ¼, ½ and ¾", "¼ is 2.5 tenths. That isn’t a whole number of tenths."], ["9: every tenth below 1", "0.3 isn’t a whole number of quarters."]] } },
      { r:["gh", "st", "l1"], on:0, g:{ q:"2 regions can never be filled. What do they have in common?", L:[["They are outside ‘Greater than ½’ and outside ‘Less than 1’", Yes("every number is in at least one of those two.")], ["They need a decimal that goes on forever", "1/3 fits ‘Less than 1’, and it goes on forever."], ["They are inside all three circles", "¾ fits all three rules."]] } }] },
    qu:{ a:[
      { r:["a4", "s4"], on:1, g:{ q:"Which shape goes in ‘4 right angles’ but not in ‘4 equal sides’?", L:[["A rectangle that isn’t a square", Yes("4 right angles, but its sides aren’t all equal.")], ["A square", "Its 4 sides are equal too, so it goes in the middle."], ["A rhombus that isn’t a square", "It has 4 equal sides, but no right angles."]] } },
      { r:["rec", "n2"], on:1, g:{ q:"Why can’t a rectangle go outside ‘2 pairs of parallel sides’?", L:[["4 right angles make both pairs of opposite sides parallel", Yes("so one circle should be inside the other.")], ["We haven’t got enough shapes", "No rectangle would do it."], ["Rectangles are long and thin", "A square is a rectangle too."]] } }],
      b:[
      { r:["rec", "kit"], on:3, g:{ q:"Which shapes go in the middle?", L:[["Only squares", Yes("4 right angles, and equal sides next to each other.")], ["None", "A square is a rectangle and a kite."], ["Every rhombus", "A rhombus is a kite, but it doesn’t have to have right angles."]] } },
      { r:["sl", "ra", "n1"], on:7, g:{ q:"Which shape goes in all three circles?", L:[["A rectangle", Yes("it folds in half, it has right angles, and its opposite sides are parallel.")], ["A rhombus with no right angles", "It has line symmetry and parallel sides, but no right angles."], ["A kite with no right angles", "It has line symmetry, but no right angles."]] } }],
      c:[
      { r:["sl", "sr", "ra"], on:6, g:{ q:"Rotational symmetry and a right angle, but no line symmetry. Why can’t we find one?", L:[["Rotational symmetry makes it a parallelogram, and one right angle makes that a rectangle", Yes("and a rectangle has line symmetry.")], ["We need more shapes to try", "No quadrilateral would do it."], ["Half a turn changes the angles", "Turning a shape never changes its angles."]] } },
      { r:["rec", "rho", "tra"], on:1, g:{ q:"3 regions can never be filled. What do they have in common?", L:[["They are inside ‘Rectangle’ or ‘Rhombus’, but outside ‘Trapezium’", Yes("rectangles and rhombuses have parallel sides, so they are trapeziums too.")], ["They need a square", "A square fits all three rules, so it goes in the middle."], ["They need a shape with no parallel sides", "That goes outside all three."]] } }] },
    gr:{ a:[
      { r:["ln", "o0"], dk:["l 2 0", "p 1 0 0", "l 2 3", "p 1 0 3", "l 0 3", "p 1 -2 0", "v 2", "p 1 0 -4"], on:2, g:{ q:"Which of these goes in ‘Through (0, 0)’ but not in ‘Straight line’?", L:[[cdH("~y~ = 5~x~^{2}"), Yes("it is a parabola, and when <i class=\"lv\">x</i> = 0, <i class=\"lv\">y</i> = 0.")], [cdH("~y~ = 5~x~"), "That is straight, so it goes in the middle."], [cdH("~y~ = 5~x~^{2} + 1"), "When <i class=\"lv\">x</i> = 0, <i class=\"lv\">y</i> = 1."]] } },
      { r:["gp", "ln"], dk:["l 2 0", "p 1 0 0", "l -1 3", "p 1 0 3", "l 0 3", "l 1 0", "v 2", "p -1 0 3"], on:1, g:{ q:"Why can’t a graph go in ‘Positive gradient’ but not in ‘Straight line’?", L:[["Only a straight line has one gradient all the way along", Yes("so one circle should be inside the other.")], ["Every line has a positive gradient", cdH("~y~ = −3~x~ is a line, and its gradient is negative.")], ["Parabolas have no steepness", "They do, but it keeps changing."]] } }],
      b:[
      { r:["ln", "o0", "y3"], on:6, g:{ q:"Why can’t one of our parabolas pass through (0, 0) and (0, 3)?", L:[[cdH("~y~ has only one value when ~x~ = 0"), Yes(cdH("only the vertical line ~x~ = 0 passes through both."))], ["Parabolas only pass through (0, 0)", cdH("~y~ = ~x~^{2} + 3 doesn’t.")], ["The points are too close together", "It doesn’t matter how close they are."]] } },
      { r:["gp", "y3"], on:2, g:{ q:"Which of these goes in ‘Through (0, 3)’ but not in ‘Positive gradient’?", L:[[cdH("~y~ = 3 − 4~x~"), Yes("its gradient is −4, and it crosses the <i class=\"lv\">y</i>‑axis at 3.")], [cdH("~y~ = 4~x~ + 3"), "Its gradient is 4, so it goes in the middle."], [cdH("~y~ = 3~x~"), "It passes through (0, 0)."]] } }],
      c:[
      { r:["up", "o0", "x2"], on:7, g:{ q:"Which of these goes in all three circles?", L:[[cdH("~y~ = ~x~^{2} − 6~x~"), Yes(cdH("it opens up, and it is ~x~(~x~ − 6), so it crosses at 0 and 6."))], [cdH("~y~ = 5~x~^{2}"), cdH("It opens up from (0, 0), so it touches the ~x~-axis only once.")], [cdH("~y~ = 6~x~ − ~x~^{2}"), "It opens down."]] } },
      { r:["sy", "x2", "o0"], dk:["l 2 0", "l 2 3", "p 1 0 0", "p 1 0 3", "l 0 3", "l 1 0", "p 1 -2 0", "v 0", "v 2", "p -1 0 3", "p 1 0 -4", "l -1 3", "l 2 -1", "p -1 0 0", "p -1 2 0", "p 1 -2 2", "p 1 -4 3"], on:7, g:{ q:cdH("Why can’t one of our graphs go in all three circles?"), L:[[cdH("If it crosses at 0 and is symmetrical, any other crossing comes with a partner. That makes 1 or 3, not 2"), Yes(cdH("the parabolas that do both are ~y~ = ~a~~x~^{2}, and they touch the axis once."))], [cdH("No parabola passes through (0, 0)"), cdH("~y~ = ~x~^{2} does.")], [cdH("Symmetrical graphs never cross the ~x~-axis"), cdH("~y~ = ~x~^{2} − 4 crosses it twice.")]] } }] },
    ex:{ a:[
      { r:["fx", "qd"], on:1, g:{ q:cdH("Which of these goes in ‘~x~ is a factor’ but not in ‘Quadratic’?"), L:[[cdH("7~x~"), Yes(cdH("it is 7 × ~x~, and there is no ~x~^{2}."))], [cdH("7~x~^{2}"), "It is quadratic as well, so it goes in the middle."], [cdH("~x~ + 7"), cdH("The 7 has no ~x~ in it.")]] } },
      { r:["f4", "f2"], on:1, g:{ q:"Why can’t an expression go in ‘4 is a factor’ but not in ‘2 is a factor’?", L:[["4 = 2 × 2, so 2 comes with it", Yes("so one circle should be inside the other.")], ["We haven’t found one yet", "There isn’t one to find."], ["4 is bigger than 2", "5 is bigger than 2 too, and 5 can be a factor without 2."]] } }],
      b:[
      { r:["fx", "f2", "qd"], on:7, g:{ q:"Which of these goes in all three circles?", L:[[cdH("6~x~^{2} + 2~x~"), Yes(cdH("it is 2~x~(3~x~ + 1), and it has an ~x~^{2}."))], [cdH("6~x~^{2} + 2"), cdH("The 2 has no ~x~ in it.")], [cdH("6~x~^{2} + ~x~"), cdH("The number of ~x~s is 1, and that is odd.")]] } },
      { r:["e10", "z2"], on:3, g:{ q:"Why can’t anything go in the middle?", L:[[cdH("When ~x~ = 2, an expression has only one value"), Yes("so the circles belong apart.")], ["We haven’t found one yet", "There isn’t one to find."], [cdH("~x~ can’t be 2"), cdH("~x~ can be any number we like.")]] } }],
      c:[
      { r:["e10", "fx", "ev"], on:7, g:{ q:"Which of these goes in all three circles?", L:[[cdH("~x~^{2} + 3~x~"), Yes(cdH("it is ~x~(~x~ + 3), it is 4 + 6 when ~x~ = 2, and one of ~x~ and ~x~ + 3 is always even."))], [cdH("5~x~"), cdH("When ~x~ = 1, it is 5. That is odd.")], [cdH("4~x~ + 2"), cdH("The 2 has no ~x~ in it.")]] } },
      { r:["f2", "ev", "qd"], on:1, g:{ q:cdH("Why can’t an expression go in ‘2 is a factor’ but outside ‘Even for every whole ~x~’?"), L:[["It is 2 times a whole number, and that is always even", Yes("so one circle belongs inside the other. What about the third empty region?")], [cdH("It would need an ~x~^{2} as well"), cdH("2~x~ + 6 has no ~x~^{2}, and it is even every time.")], ["Even numbers don’t have 2 as a factor", "Every even number has 2 as a factor."]] } }] }
  };
  /* the cards to choose from when they can’t be typed */
  const DK5 = {
    fd:["1/2", "1/4", "0.2", "3/2", "5/4", "1.1", "1/3", "4/3", "0.9", "1/8", "5/6", "2/3", "150%", "9/7", "0.35", "7/4"].filter((k, i, a) => k !== "150%"),
    qu:["P", "Q", "R", "S", "T", "U", "W", "X", "Y", "Z", "K", "L", "N", "V"],
    gr:["l 2 0", "l 2 3", "p 1 0 0", "p 1 0 3", "l 0 3", "l 1 0", "p 1 -2 0", "v 0", "v 2", "p -1 0 3", "p 1 0 -4", "l -1 3", "l 2 -1", "p -1 0 0", "p -1 2 0", "p 1 -2 2"],
    ex:["x²+3x", "5x", "2x+6", "4x", "2x²+4x", "3x+4", "x+3", "x²+6", "2x²+2", "3x", "4x+2", "5x−10", "8x+4", "x²+x", "x²−4", "x+8"]
  };
  /* rules to choose from, for your own questions and for Explore */
  const ALLR = { fm:["even", "odd", "m:3", "m:4", "m:5", "m:6", "m:7", "m:8", "m:9", "m:10", "m:12", "f:12", "f:18", "f:20", "f:24", "f:30", "f:36", "f:60", "g:5", "g:10", "g:20", "l:10", "l:20"], pp:["prime", "sq", "cube", "p2", "d:3", "d:4", "even", "odd", "m:3", "m:5", "g:10", "l:20"], fd:["gh", "l1", "g1", "st", "q4", "t10", "s6", "bt"], qu:["a4", "s4", "n0", "n1", "n2", "ra", "sl", "sr", "dq", "dp", "sqr", "rec", "rho", "par", "kit", "tra"], gr:["ln", "pb", "o0", "y3", "p11", "gp", "gn", "g2", "up", "x2", "sy"], ex:["e10", "e0", "e3", "z2", "fx", "f2", "f4", "li", "qd", "ev"] };

  /* ---------------- words that every tab uses ---------------- */
  const thW = q => THING[q.tp][0], thsW = q => THING[q.tp][1], anW = q => `${q.tp === "ex" ? "an" : "a"} ${thW(q)}`, CN = ["blue", "orange", "purple"], cW = i => `<b class="c${i + 1}">${CN[i]}</b>`;
  const SRCH = q => q.tp === "fm" || q.tp === "pp";
  /* where a card has landed, in words; a sentence for two circles or three */
  const inW = (n, c) => n === 2 ? ["outside both circles", `in ${cW(0)} only`, `in ${cW(1)} only`, "in both circles"][c] : c === 0 ? "outside all three circles" : c === 7 ? "in all three circles" : (a => a.length === 1 ? `in ${a[0]} only` : `in ${a.join(" and ")}, but not ${cW([0, 1, 2].find(i => !(c >> i & 1)))}`)([0, 1, 2].filter(i => c >> i & 1).map(cW));
  const sayR = (r, x) => `${x.nm} ${r.t(x) ? r.vp : r.vn}${r.flat ? "" : ": " + whyR(r, x)}`, upS = s => s.replace(/^((?:<[^>]+>)*)([a-z])/, (m, a, b) => /class="lv"/.test(a) ? m : a + b.toUpperCase());
  const why2 = (x, L) => { const W = L.map(r => whyR(r, x)).filter((s, i, a) => a.indexOf(s) === i).slice(0, 2), t = W.join(", and "); return `${W[0].startsWith(x.nm) || W[0].includes("× " + x.nm) || x.tp === "n" ? "" : x.nm + ": "}${t}`; };
  const DGR = ["dq", "dp"], picO = (q, L) => ({ pics:q.tp === "gr" && q.l === "a", get pic(){ return this.pics && G.wide && G.W - G.cw >= 500; }, dg:q.tp === "qu" && L.some(r => DGR.includes(r)) });
  const sizeL = (L, o) => L.reduce((m, x) => { const s = sizeC(x, o); return { w:Math.max(m.w, s.w), h:Math.max(m.h, s.h) }; }, { w:0, h:0 });
  /* the room its cards need: worked out as it is asked for, because a small screen shows graphs as equations */
  const withSz = (R, d) => Object.defineProperty(R, "sz", { get(){ return d || sizeL(this.it, this.o); } });
  /* a card as a choice: its picture when it has one */
  const opC = (x, why, o) => x.tp === "q" ? [`Shape ${x.k}`, why, svgC(x, o)] : x.tp === "g" && o && o.pics ? [plain(x.h).replace(/\^\{2\}/g, "²"), why, svgC(x, { pic:true })] : [x.nm, why];
  const countC = codes => codes.reduce((m, c) => { m[c] = (m[c] || 0) + 1; return m; }, {}), rng = q => sRng(hashS(qSig(q))), mixR = (r, a) => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const boxT = q => SRCH(q) && Array.isArray(q.d) && typeof q.d[0] === "number" && q.d.length === 2 ? `Numbers ${q.d[0]} to ${q.d[1]}` : "";
  const labO = (...L) => L.map(r => r.lab);
  /* your own rules: one more card for each region that can be filled and has none (every shape needs a letter) */
  const topUp = (q, it, rs, can) => { if(!q.own) return it; const o = it.slice(); can.forEach((x, c) => { if(!it.some(y => codeOf(rs, y) === c) && (x.tp !== "q" || QSH[x.k])) o.push(x); }); return o; };
  /* a card at rest, or on its way from one place to another */
  function putC(sp, key, F, x, p, o){ cardS(sp, key, F, p[0], p[1], s => faceC(x, s, o), o); }

  /* ---------------- the tray: cards waiting to be used ---------------- */
  function trayV(b, n, sz, mh){ const u = G.u, g = u * .32; let best = null; for(let s = 1; s > .38; s -= .04){ const w = sz.w * u * s, h = sz.h * u * s, per = Math.max(1, Math.floor((b.w + g) / (w + g))), rows = Math.ceil(n / per), H = rows * (h + g) - g; if(H <= mh || s < .43){ best = { s, w, h, per:Math.ceil(n / rows), rows, H }; break; } } const T = best, y0 = b.y + b.h - T.H; T.y = y0; T.at = i => { const r = Math.floor(i / T.per), m = Math.min(T.per, n - r * T.per); return [b.x + b.w / 2 + (i % T.per - (m - 1) / 2) * (T.w + g), y0 + r * (T.h + g) + T.h / 2]; }; return T; }
  /* the same, in columns down the right-hand side: for three circles, which need the height */
  function trayR(b, n, sz, W){ const u = G.u, g = u * .32; let best = null; for(let s = 1; s > .38; s -= .04){ const w = sz.w * u * s, h = sz.h * u * s, per = Math.floor((W + g) / (w + g)), rows = Math.ceil(n / Math.max(1, per)), H = rows * (h + g) - g; if(per >= 1 && H <= b.h || s < .43){ best = { s, w, h, per:Math.max(1, per), rows, H, x:b.x + b.w - W, y:b.y }; break; } } const T = best, y0 = b.y + Math.max(0, (b.h - T.H) / 2), W1 = T.per * (T.w + g) - g; T.at = i => { const r = Math.floor(i / T.per); return [b.x + b.w - W1 + (i % T.per) * (T.w + g) + T.w / 2, y0 + r * (T.h + g) + T.h / 2]; }; T.W = W1; return T; }
  /* the picture and its tray in the room there is. F.s is the size of a card in the picture, T.s in the tray */
  function sceneV(b, kind, o){ const u = G.u; if(o.tray && kind === "tri" && b.w > b.h * 1.2){ const T = trayR({ x:b.x, y:b.y + u * .3, w:b.w - 2, h:b.h - u * .3 - 2 }, o.tray, o.size, clamp(b.w - b.h * 1.04, b.w * .2, b.w * .42)); return { F:fitV({ x:b.x + 2, y:b.y + u * .3, w:b.w - 4 - T.W - u * .7, h:b.h - u * .3 - 2 }, kind, o), T }; } const T = o.tray ? trayV({ x:b.x + 2, y:b.y, w:b.w - 4, h:b.h - 2 }, o.tray, o.size, b.h * (o.mh || .3)) : null, v = { x:b.x + 2, y:b.y + u * (o.title ? .7 : .3), w:b.w - 4, h:(T ? T.y - u * .55 : b.y + b.h - 2) - b.y - u * (o.title ? .7 : .3) }; /* on a tall screen the box is no taller than it needs to be */ const cap = v.w * (kind === "x" || kind === "apart" ? .92 : 1.06), sp = v.h - cap; if(sp > 0){ v.h = cap; v.y += sp / 2; if(T){ const at = T.at; T.at = i => { const p = at(i); return [p[0], p[1] - sp / 2]; }; } } return { F:fitV(v, kind, o), T }; }
  const deckS = (sp, T, L, used, o) => L.forEach((x, i) => { const p = T.at(i), gone = used(i); if(gone) sp.push(rawS("ty" + i, `<rect x="${f1(p[0] - T.w / 2)}" y="${f1(p[1] - T.h / 2)}" width="${f1(T.w)}" height="${f1(T.h)}" rx="${f1(Math.min(8, T.h * .24))}" fill="#f1f5f9" stroke="#e2e8f0" stroke-width="1.4"/>`, { z:0 })); else cardS(sp, "ty" + i, { s:T.s, cw:T.w, ch:T.h }, p[0], p[1], s => faceC(x, s, o), Object.assign({ z:2 }, o && o.sel === i ? { c:"#ca8a04", sw:3.4, f:"#fef9c3" } : { c:"#94a3b8" })); });
  const hitT = (p, T, n, used) => { for(let i = 0; i < n; i++){ if(used(i)) continue; const q = T.at(i); if(Math.abs(p[0] - q[0]) <= Math.max(T.w / 2 + 2, 13) && Math.abs(p[1] - q[1]) <= Math.max(T.h / 2 + 2, 13)) return i; } return null; };
  /* cards on the move: L.fly = the ones that set off together, each from where it was */
  const flyC = (L, L2, o) => { L.fly = L2; goRun("fly", 0, L2.length, Object.assign({ one:620, gap:70, len:620, all:1500 }, o || {})); }, flyT = (L, i) => { const r = runOf("fly"); if(!r || !L.fly) return [1, null]; const n = L.fly.findIndex(z => z.i === i); return n < 0 ? [1, null] : [ease(clamp((r.t - n * r.gap) / r.len, 0, 1)), L.fly[n].p]; };
  const along = (p, q, t) => t >= 1 || !p ? q : [lerp(p[0], q[0], t), lerp(p[1], q[1], t) - Math.sin(t * Math.PI) * G.u * 1.6];
  /* when the picture changes shape, each card goes to the nearest free place in its region: { card: which place } */
  const NEARM = new WeakMap(), nearV = (F, F2, codes, seats) => { const c0 = NEARM.get(F2); if(c0 && c0.F === F && c0.codes === codes) return c0.m; const m = {}; [0, 1, 2, 3].forEach(c => { const I = codes.map((x, i) => i).filter(i => codes[i] === c), P = I.map(i => slotV(F, c, seats[i])), Q = I.map((x, k) => slotV(F2, c, k)), E = []; P.forEach((p, a) => Q.forEach((q, b) => E.push([dist(p, q), a, b]))); E.sort((x, y) => x[0] - y[0]); const ua = new Set(), ub = new Set(); E.forEach(([, a, b]) => { if(ua.has(a) || ub.has(b)) return; ua.add(a); ub.add(b); m[I[a]] = b; }); }); NEARM.set(F2, { F, codes, m }); return m; };
  /* in what order the cards of each region sit */
  const seatN = (codes, L) => { const n = {}, m = {}; L.forEach(i => { const c = codes[i]; m[i] = n[c] = (n[c] == null ? -1 : n[c]) + 1; }); return m; };
  const dragS = (sp, T, L, o) => { const D = S.drag; if(D && D.k === "card" && D.on) cardS(sp, "drag", { s:T.s * 1.12, cw:T.w * 1.12, ch:T.h * 1.12 }, D.p[0], D.p[1], s => faceC(L[D.i], s, o), { z:4, up:true, c:"#334155" }); };
  /* a card picked up: pressed and let go again is a tap */
  const HD = { move:(p, D) => { D.p = p; if(dist(p, D.p0) > 7) D.on = true; }, card:(i, p, T) => { const q = T.at(i); return { k:"card", i, p0:p, p, at:q, on:false, drag:true }; } };

  /* a rule to choose: the words, and an arrow each side */
  const ruleB = (act, i, r, dis) => `<div class="rlb r${i + 1}"><button type="button" data-act="${act}" data-v="${i},-1" aria-label="the rule before"${dis ? " disabled" : ""}>‹</button><b>${labH(r)}</b><button type="button" data-act="${act}" data-v="${i},1" aria-label="the next rule"${dis ? " disabled" : ""}>›</button></div>`;
  const turnR = (L, v, all) => { const [i, d] = v.split(",").map(Number), n = all.length; let j = all.indexOf(L.r[i]); do j = (j + d + n) % n; while(L.r.some((r, k) => k !== i && r === all[j])); L.r = L.r.map((r, k) => k === i ? all[j] : r); };
  const rulesOf = q => { const A = q.l === "own" ? ALLR[q.tp] : CL[q.tp][q.l].slice(); [].concat(q.a || [], q.b || [], q.r || []).forEach(r => { if(!A.includes(r)) A.push(r); }); return A; };
  /* only the challenges that some pair of these rules can meet */
  const nextC = (L, C, all, ok) => { const was = L.ch ? L.ch.h : "", a = shuffle(C).filter(c => c.h !== was && !ok(c, L.r) && someR(all, L.r.length, r => ok(c, r))); L.ch = a[0] || null; }, someR = (A, n, f) => A.some((x, i) => A.some((y, j) => i !== j && (n < 3 ? f([x, y]) : A.some((z, k) => k !== i && k !== j && f([x, y, z])))));

  /* ================= tab 1: guess my rules ================= */
  const good1 = (tp, l) => { const L = deckOf(tp, D1[tp][l]), C = CL[tp][l], o = []; C.forEach(a => C.forEach(b => { if(a === b) return; const n = countC(L.map(x => codeOf([RU(a), RU(b)], x))), A = (n[1] || 0) + (n[3] || 0), B = (n[2] || 0) + (n[3] || 0); if(!(n[0] > 0) || A < 2 || B < 2 || A + B === 0) return; if(l === "a" && !(n[1] && n[2] && n[3] && A > 2 && B > 2)) return; if(!(n[1] || n[2])) return; o.push([a, b]); })); return o; };
  const pairs1 = (R, T) => { const f = b => R.cand.filter(r => T.every(i => r.t(R.it[i]) === !!(R.code[i] >> b & 1))), a = f(0), b = f(1), P = []; a.forEach(x => b.forEach(y => { if(x !== y) P.push([x, y]); })); return { a, b, P }; };
  /* on average, how many pairs of rules are left after card i, if every pair that still fits is equally likely */
  const left1 = (R, P, i) => { const m = {}; P.forEach(([x, y]) => { const c = codeOf([x, y], R.it[i]); m[c] = (m[c] || 0) + 1; }); return Object.values(m).reduce((s, n) => s + n * n, 0) / P.length; };
  const nextBest = (R, T) => { const { P } = pairs1(R, T); let b = -1, v = 1e9; R.it.forEach((x, i) => { if(T.includes(i)) return; const e = left1(R, P, i); if(e < v - 1e-9){ v = e; b = i; } }); return b; };
  const finish1 = (R, T0) => { const T = T0.slice(); while(pairs1(R, T).P.length > 1 && T.length < R.it.length) T.push(nextBest(R, T)); return T; };
  function derive1(q){
    const it = deckOf(q.tp, D1[q.tp][q.l === "own" ? "b" : q.l]), A = RU(q.a), B = RU(q.b), code = it.map(x => codeOf([A, B], x)), base = q.l === "own" ? CL[q.tp].b.slice() : CL[q.tp][q.l].slice(); [q.a, q.b].forEach(z => { if(!base.includes(z)){ const i = base.findIndex(w => w !== q.a && w !== q.b && it.every(x => RU(w).t(x) === RU(z).t(x))); if(i >= 0) base.splice(i, 1); base.push(z); } });
    const r = rng(q), cand = base.map(RU), R = { it, A, B, code, cand, o:picO(q, base), n:cand.length }; withSz(R); const ix = mixR(r, it.map((x, i) => i)), ord = [3, 1, 2, 0].flatMap(c => ix.filter(i => code[i] === c)), sides = r() < .5 ? [0, 1] : [1, 0];
    /* the first card, two ideas that both still fit, and a card that tells them apart */
    for(const f of ord){ let ok = false; for(const s of sides){ const tru = s ? B : A, fit = cand.filter(z => z.t(it[f]) === tru.t(it[f])), prs = []; fit.forEach((x, i) => fit.forEach((y, j) => { if(i < j && ix.some(k => k !== f && x.t(it[k]) !== y.t(it[k]))) prs.push([x, y]); })); if(!prs.length) continue; const want = r() < .55 ? prs.filter(p => p.includes(tru)) : prs.filter(p => !p.includes(tru)), P = mixR(r, want.length ? want : prs)[0], [x, y] = r() < .5 ? P : [P[1], P[0]], U = ix.filter(k => k !== f), sp = U.filter(k => x.t(it[k]) !== y.t(it[k])), both = U.filter(k => x.t(it[k]) && y.t(it[k])), nei = U.filter(k => !x.t(it[k]) && !y.t(it[k])); if(both.length + nei.length < 2) continue; R.first = f; R.side = s; R.idea = [x, y]; R.two = sp[0]; R.no = both.length && nei.length ? [both[0], nei[0]] : (both.length ? both : nei).slice(0, 2); ok = true; break; } if(ok) break; }
    /* the best first card, before anything is known */
    const all = pairs1(R, []).P, E = it.map((x, i) => left1(R, all, i)), fit = i => cand.filter(z => z.t(it[i])).length, by = ix.slice().sort((a, b) => E[a] - E[b]), lo = ix.filter(i => E[i] > E[by[0]] * 1.15).sort((a, b) => E[b] - E[a]); R.best = by[0]; R.bad = [lo[0], lo.find(i => i !== lo[0] && fit(i) !== fit(lo[0])) || lo[1]].filter(i => i != null); R.fit = fit; R.E = E; R.all = all.length;
    R.path = finish1(R, [R.first, R.two]); return R;
  }
  const used1 = L => L.P.T.length;
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), W = thsW(q), w1 = thW(q), x = R.it[R.first], c = R.code[R.first], y = R.it[R.two], [r1, r2] = R.idea, s = cW(R.side), nums = [3, 5, 8, 12], cw = { a:"about 3", b:"about 5", c:"about 8", d:"about 12" };
    add("call", "Call it", `Each circle holds the ${W} that fit its rule. ${upS(anW(q))} that fits neither stays outside.`, { dur:800, ask:{ q:`How many ${W} will you need before you know both rules?`, opts:nums.map((n, i) => ["abcd"[i], `About ${n}`]), ok:"b", hold:true, keep:true, words:cw } });
    const both = c === 3, nei = c === 0, cc = c === 1 ? 0 : 1;
    add("one", "What do we know?", `The first ${w1} is free.`, { dur:1300, ask:askD(`${upS(x.nm)} lands <b>${inW(2, c)}</b>. What does that tell us?`, both ? [["It fits both rules", Yes(`so any rule that ${x.nm} doesn’t fit is out, for either circle.`)], ["It fits one of the rules, but we can’t tell which", "Then it would be inside one circle only."], ["The two rules are the same", `Another ${w1} might fit only one of them.`]]
      : nei ? [["It fits neither rule", Yes(`so any rule that ${x.nm} does fit is out.`)], ["Nothing: it missed", "Missing is news too. It crosses out every rule that it fits."], ["It fits both rules", "Then it would be in the middle."]]
      : [[`It fits the ${CN[cc]} rule, but not the ${CN[1 - cc]} one`, Yes(`that is two facts from one ${w1}.`)], [`It fits the ${CN[1 - cc]} rule, but not the ${CN[cc]} one`, `It is inside the ${CN[cc]} circle.`], ["It fits both rules", "Then it would be in the middle."]]), w:[SENT(`${upS(x.nm)} is ${inW(2, c)}.`, { gate:"one" })] });
    const res = codeOf([R.A, R.B], y), hit = !!(res >> R.side & 1), win = r1.t(y) === hit ? ["Ava", r1, "Ben"] : ["Ben", r2, "Ava"];
    add("two", "Which one settles it?", "", { dur:900, tipNow:() => told("two") ? `${upS(y.nm)} lands ${inW(2, res)}, so ${win[2]} is wrong. ${win[0]}’s rule still fits. That doesn’t prove it.` : `A good test is one where they expect different things.`, tip:`${upS(y.nm)} lands ${inW(2, res)}, so ${win[2]} is wrong. ${win[0]}’s rule still fits. That doesn’t prove it.`,
      ask:askD(`Ava thinks ${s} is <b>‘${labH(r1)}’</b>. Ben thinks it’s <b>‘${labH(r2)}’</b>. Which ${w1} would settle it?`, [opC(y, Yes(r1.t(y) ? "it fits Ava’s rule, but not Ben’s." : "it fits Ben’s rule, but not Ava’s."), R.o), ...R.no.map(i => opC(R.it[i], r1.t(R.it[i]) ? "It fits both of their rules, so it can’t tell them apart." : "It fits neither of their rules, so it can’t tell them apart.", R.o))], { ms:1500 }), w:[SENT(`${upS(y.nm)} is ${inW(2, res)}. ${win[2]}’s idea is out.`, { gate:"two" })] });
    add("play", "Work out the rules", `Press ${anW(q)}, or drag it into the picture.`, { dur:700, side:play1Card, sideKey:"play", hands:true, w:[SENT(() => { const L = needLive().P; return L.win ? `Solved with ${L.T.length} ${W}: <b class="c1">${labH(R.A)}</b> and <b class="c2">${labH(R.B)}</b>.` : `${L.T.length} ${W} used so far.`; }, { live:true })] });
    const f = R.fit(R.best), z = R.it[R.best], n = R.n, wy = i => { const k = R.fit(i); return k === 0 ? `It fits none of the ${n} rules, so it can only land outside.` : k <= n * .3 ? `It fits only ${k} of the ${n} rules, so it would probably land outside. That rules out very little.` : k >= n * .7 ? `It fits ${k} of the ${n} rules, so it would probably land in the middle. That rules out very little.` : `It fits ${k} of the ${n}, but it leaves more pairs of rules possible than ${z.nm} does.`; };
    add("best", "Which was worth the most?", "", { dur:1200, back:calledBack("call", cw, "?"), tipNow:() => { const L = needLive().P; return told("best") ? `Aim for ${anW(q)} that about half of the rules would let in.${callV1(L, cw)}` : `Each bar is the number of pairs of rules that still fit.`; }, tip:`Aim for ${anW(q)} that about half of the rules would let in. You said about 12. You used 12.`,
      ask:askD(`Before you know anything, which of these is the best ${w1} to try first?`, [opC(z, Yes(`it fits ${f} of the ${n} rules, so wherever it lands it crosses a lot of them out.`), R.o), ...R.bad.map(i => opC(R.it[i], wy(i), R.o))], { ms:1400 }), w:[SENT(`The best first ${w1} fits about <b>half</b> of the rules.`, { gate:"best", ans:true })] });
    add("live", "Explore", `New rules every time. The team that uses fewer ${W} wins.`, liveD());
  }
  const callV1 = (L, cw) => { const v = S.votes.call; return v == null ? "" : ` You said ${cw[v]}.${L.win ? ` You used ${L.T.length}.` : ""}`; };

  /* ---------------- playing it ---------------- */
  const new1 = (q, R, T) => ({ q, R, T:T.slice(), g:[null, null], x:false, win:0, msg:"", good:0 });
  const live1 = () => ({ P:new1(S.q, S.R, [S.R.first, S.R.two]), E:null, sc:[[], []], who:0 });
  const fresh1 = q => { const t = q.l === "own" ? "b" : q.l, G1 = good1(q.tp, t), p = pick(G1); const z = { tab:1, tp:q.tp, l:t, a:p[0], b:p[1], z:Math.floor(Math.random() * 1e6) }; return new1(z, derive1(z), []); };
  const st1 = id => { const L = needLive(); if(id === "live"){ if(!L.E) L.E = fresh1(S.q); return L.E; } return L.P; };
  function drop1(L, i, p){ if(L.win || L.T.includes(i)) return; L.T.push(i); const c = L.R.code[i]; L.msg = `${upS(L.R.it[i].nm)} lands ${inW(2, c)}.`; L.good = 0; flyC(L, [{ i, p }]); }
  function check1(L, all){
    const [a, b] = L.g.map(RU), R = L.R, bad = L.T.find(i => a.t(R.it[i]) !== !!(R.code[i] & 1) || b.t(R.it[i]) !== !!(R.code[i] & 2)); L.good = 0;
    if(bad != null){ const k = a.t(R.it[bad]) !== !!(R.code[bad] & 1) ? 0 : 1, r = k ? b : a; L.msg = `Look at ${R.it[bad].nm}. It ${r.t(R.it[bad]) ? r.vp : r.vn}, but it is ${R.code[bad] >> k & 1 ? "inside" : "outside"} the ${cW(k)} circle.`; return; }
    if(a === R.A && b === R.B){ L.win = 1; L.good = 1; L.msg = `Yes! ${upS(wN(L.T.length))} ${L.T.length === 1 ? thW(L.q) : thsW(L.q)}.`; if(all){ all.sc[all.who].push(L.T.length); } return; }
    /* it fits everything so far, and it is still wrong: here is a card that shows it */
    const U = R.it.map((x, i) => i).filter(i => !L.T.includes(i) && codeOf([a, b], R.it[i]) !== R.code[i]), i = pick(U.filter(i => R.code[i]).length ? U.filter(i => R.code[i]) : U); L.T.push(i); flyC(L, [{ i, p:null }]); const k = a.t(R.it[i]) !== !!(R.code[i] & 1) ? 0 : 1; L.msg = `That fitted everything so far. But here is ${R.it[i].nm}: look at ${cW(k)}.`; L.g[k] = null;
  }
  function card1(L, head, foot){
    const R = L.R, still = L.x && !L.win ? pairs1(R, L.T) : null, dot = (r, b) => { const no = still && !still[b ? "b" : "a"].includes(r), on = L.g[b] === r.id; return `<button type="button" class="gd g${b + 1}${on ? " on" : ""}${no ? " no" : ""}" data-act="g1" data-v="${b},${r.id}" aria-pressed="${on}" aria-label="${CN[b]}: ${esc(plain(r.lab))}"${L.win ? " disabled" : ""}>${on ? "✓" : no ? "×" : ""}</button>`; };
    return `${head}<div class="gtb"><div class="gr gh"><b class="c1">blue</b><span></span><b class="c2">orange</b></div>${R.cand.map(r => `<div class="gr">${dot(r, 0)}<span class="${still && !still.a.includes(r) && !still.b.includes(r) ? "out" : ""}">${labH(r)}</span>${dot(r, 1)}</div>`).join("")}</div>${L.win ? "" : `<div class="ovBtns">${chip("ck1", 1, "Check our rules", L.g[0] && L.g[1] ? " go" : "", !(L.g[0] && L.g[1]))}${tog("x1", L.x, "Cross out")}</div>`}${foot || ""}${L.msg ? vsay(L.msg, L.good ? "good" : "ask") : ""}`;
  }
  function play1Card(){ const L = st1("play"); return card1(L, `<div class="vHead">${L.T.length} ${thsW(L.q)} used</div>`); }
  function live1Card(){ const A = needLive(), L = st1("live"), t = i => A.sc[i].reduce((a, b) => a + b, 0); return card1(L, `<div class="vHead">Team ${A.who + 1}: ${L.T.length} used</div>${tiles([tile(`team 1, ${A.sc[0].length} done`, A.sc[0].length ? t(0) : "–"), tile(`team 2, ${A.sc[1].length} done`, A.sc[1].length ? t(1) : "–")])}`, L.win ? `<div class="ovBtns">${chip("nx1", 1, `Team ${2 - A.who}’s turn`, " go")}</div>` : ""); }
  const ACT1 = { g1:(A, v) => { const L = st1(curId()), [b, id] = [+v[0], v.slice(2)]; L.g[b] = L.g[b] === id ? null : id; if(L.g[1 - b] === id && L.g[b]) L.g[1 - b] = null; }, x1:() => { const L = st1(curId()); L.x = !L.x; }, ck1:A => check1(st1(curId()), curId() === "live" ? A : null), nx1:A => { A.who = 1 - A.who; A.E = fresh1(S.q); } };
  const HAND1 = { at:p => { const L = st1(curId()), V = G.vw; if(!V || !V.T || L.win) return null; const i = hitT(p, V.T, L.R.it.length, j => L.T.includes(j)); return i == null ? null : HD.card(i, p, V.T); }, down:() => true, move:HD.move, up:D => { const L = st1(curId()), V = G.vw, c = codeAt(V.F, D.p); if(!D.on) drop1(L, D.i, D.at); else if(c != null) drop1(L, D.i, D.p); } };
  function board1(sp, b, L, T, o){
    const R = L.R, V = sceneV(b, "x", { tray:R.it.length, size:R.sz, mh:G.wide ? .3 : .34, need:{ 0:4, 1:3, 2:3, 3:3 }, labs:labO(R.A, R.B), title:boxT({ tp:L.q.tp, d:D1[L.q.tp][L.q.l === "own" ? "b" : L.q.l] }) }), F = V.F; if(o.live) G.vw = V; vennS(sp, "v", F, { hid:L.win && o.win ? null : [true, true] }); const S1 = seatN(R.code, T.map(z => z.i)); deckS(sp, V.T, R.it, i => T.some(z => z.i === i && z.t > 0) || o.live && S.drag && S.drag.on && S.drag.i === i, R.o);
    T.forEach(({ i, t, p }) => { if(t <= 0) return; const q = slotV(F, R.code[i], S1[i]), a = along(p || V.T.at(i), q, t); putC(sp, "c" + i, F, R.it[i], a, Object.assign({ c:o.hot === i ? "#ca8a04" : "#334155", sw:o.hot === i ? 3 : 1.9, z:t < 1 ? 4 : 2 }, R.o)); }); if(o.live) dragS(sp, V.T, R.it, R.o); return V;
  }
  function scene1(k){
    const sp = [], u = G.u, R = S.R; if(G.card){ const F = fitV({ x:G.W * .14, y:u * .4, w:G.W * .72, h:G.H - u * .8 }, "x", { labs:["?", "?"], size:{ w:2, h:2 }, need:{ 0:2 } }); vennS(sp, "v", F, { hid:[true, true] }); [[F.box.x + u * 1.6, F.box.y + F.box.h - u * 1.6], [F.box.x + F.box.w - u * 1.6, F.box.y + F.box.h * .42]].forEach((p, i) => { cardS(sp, "q" + i, F, p[0], p[1], s => oneText(0, s * .42, "?", s * 1.2, "middle", "mt", COL.muted, 1, false), {}); }); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "best"){ best1S(sp, b, k); return sp; }
    const L = st1(id), live = k === S.step && liveOn(), e = G.e; let T;
    if(id === "call") T = []; else if(id === "one") T = [{ i:R.first, t:seg(e, .1, .95) }]; else if(id === "two") T = [{ i:R.first, t:1 }, { i:R.two, t:got(k, "two") }]; else T = L.T.map(i => { const [t, p] = flyT(L, i); return { i, t, p }; });
    board1(sp, b, L, T, { live, win:id === "play" || id === "live", hot:id === "one" ? R.first : id === "two" ? R.two : L.win ? null : L.T[L.T.length - 1] }); return sp;
  }
  /* how many pairs of rules were left after each card, and which rules each choice would fit */
  function best1S(sp, b, k){
    const u = G.u, R = S.R, L = needLive().P, own = L.win || L.T.length > 3, T = own ? L.T : R.path, N = [R.all].concat(T.map((x, i) => pairs1(R, T.slice(0, i + 1)).P.length)), g = got(k, "best"), side = G.wide, n = N.length, e = isS(k, "best") ? G.e : 1, A = side ? { x:b.x, y:b.y, w:b.w * .5 - u * .6, h:b.h } : { x:b.x, y:b.y, w:b.w, h:b.h * .5 }, B = side ? { x:b.x + b.w * .5 + u * .4, y:b.y, w:b.w * .5 - u * .4, h:b.h } : { x:b.x, y:b.y + b.h * .52, w:b.w, h:b.h * .48 };
    const t1 = own ? `Pairs of rules left after each ${thW(S.q)}` : "One way: the pairs of rules left"; sp.push(txS("bt", A.x + A.w / 2, A.y + u * 1.2, t1, { cls:"ui", fs:Math.min(ft(1.05), A.w / txW(t1, 1, "ui")), c:COL.line, fix:true, own:true }));
    const rh = Math.min((A.h - u * 2.2) / n, u * (R.sz.h + .5)), bw = sizeL(T.map(i => R.it[i]), R.o).w, sc = Math.min(1, rh * .86 / (R.sz.h * u), A.w * .3 / (bw * u)), cw = bw * u * sc, x0 = A.x + cw + u * .8, W = A.w - cw - u * 3.4;
    N.forEach((v, i) => { const y = A.y + u * 2 + (i + .5) * rh, a = seg(e, i / n * .7, i / n * .7 + .3), w = Math.max(3, W * v / R.all) * a, h = Math.min(rh * .62, u * 1.5); if(i) cardS(sp, "bc" + i, { s:sc, cw, ch:R.sz.h * u * sc }, A.x + cw / 2 + 2, y, s => faceC(R.it[T[i - 1]], s, R.o), { o:a }); else { const s0 = "start"; sp.push(txS("bc0", A.x + cw / 2 + 2, y + u * .3, s0, { cls:"ui", fs:Math.min(ft(.9), (cw + u) / txW(s0, 1, "ui")), c:COL.muted, fix:true, own:true, o:a })); } sp.push(rawS("bb" + i, `<rect x="${f1(x0)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="4" fill="${v === 1 ? "#22c55e" : "#93c5fd"}"/>`, { z:1 }), txS("bn" + i, x0 + w + u * .5, y + u * .36, String(v), { fs:Math.min(ft(1.1), rh * .8), a:"start", c:v === 1 ? COL.ans : COL.line, fix:true, own:true, o:a })); });
    /* the table: a tick for each rule that a choice fits */
    if(g <= 0) return; const C = [R.best].concat(R.bad), m = R.cand.length, kw = sizeL(C.map(i => R.it[i]), R.o).w, lw = B.w * .46, cw2 = (B.w - lw) / C.length, zig = kw * u > cw2 * 1.1, sz = Math.min(1, u * 3.4 / (R.sz.h * u), (zig ? 1.45 : .92) * cw2 / (kw * u)), ch = R.sz.h * u * sz, top = B.y + u * 2 + ch + u * .4 + (zig ? ch + u * .3 : 0), r2 = Math.min((B.h - (top - B.y) - u * 1.9) / m, u * 1.75), t2 = "Which rules would each one fit?"; sp.push(txS("bt2", B.x + B.w / 2, B.y + u * 1.2, t2, { cls:"ui", fs:Math.min(ft(1.05), B.w / txW(t2, 1, "ui")), c:COL.line, fix:true, own:true, o:g }));
    C.forEach((i, j) => { const x = B.x + lw + (j + .5) * cw2, wi = zig ? sizeC(R.it[i], R.o).w * u * sz : kw * u * sz, up = zig && j !== 1; if(up) sp.push(rawS("bv" + j, `<line x1="${f1(x)}" x2="${f1(x)}" y1="${f1(B.y + u * 2 + ch)}" y2="${f1(top)}" stroke="#cbd5e1" stroke-width="1.6"/>`, { o:g, z:0 })); cardS(sp, "bk" + j, { s:sz, cw:wi, ch }, clamp(x, B.x + wi / 2 + 2, B.x + B.w - wi / 2 - 2), B.y + u * 2 + ch / 2 + (zig && !up ? ch + u * .3 : 0), s => faceC(R.it[i], s, R.o), { o:g, c:j ? "#94a3b8" : "#16a34a", sw:j ? 1.7 : 3 }); let s = ""; R.cand.forEach((r, a) => { if(r.t(R.it[i])) s += `<circle cx="${f1(x)}" cy="${f1(top + (a + .5) * r2)}" r="${f1(Math.min(r2 * .3, u * .42))}" fill="${j ? "#64748b" : "#16a34a"}"/>`; }); sp.push(rawS("bd" + j, s, { o:g, z:2 }), txS("bs" + j, x, top + m * r2 + u * 1.15, `${R.fit(i)} of ${m}`, { cls:"ui", fs:Math.min(ft(.95), cw2 * .78 / txW("8 of 8", 1, "ui")), c:j ? COL.muted : COL.ans, fix:true, own:true, o:g })); });
    sp.push(rawS("bl", R.cand.map((r, a) => `<line x1="${f1(B.x)}" x2="${f1(B.x + B.w)}" y1="${f1(top + a * r2)}" y2="${f1(top + a * r2)}" stroke="#e2e8f0" stroke-width="1.4"/>`).join(""), { o:g, z:0 })); R.cand.forEach((r, a) => { const f0 = Math.min(ft(.92), r2 * .72), L = txW(r.lab, f0, "ui") > (lw - 8) * 1.22 ? lineUp(r.lab, lw - 8, f0) : [r.lab], fs = Math.min(f0, L.length > 1 ? r2 * .47 : 99, ...L.map(t => (lw - 8) / txW(t, 1, "ui"))); L.forEach((t, i) => sp.push(txS("br" + a + "_" + i, B.x + 4, top + (a + .5) * r2 + fs * .35 + (i - (L.length - 1) / 2) * fs * 1.05, t, { cls:"ui", a:"start", fs, c:COL.line, fix:true, own:true, o:g }))); });
  }

  /* ================= tab 2: sort it ================= */
  function derive2(q){
    const it = deckOf(q.tp, q.d), A = RU(q.a), B = RU(q.b), code = it.map(x => codeOf([A, B], x)), o = picO(q, [q.a, q.b]), r = rng(q), at = c => mixR(r, it.map((x, i) => i).filter(i => code[i] === c)), bad = code.indexOf(3), n = countC(code); return withSz({ it, A, B, code, o, bad, n, nA:(n[1] || 0) + (n[3] || 0), nB:(n[2] || 0) + (n[3] || 0), opt:[at(1)[0], at(2)[0], at(0)[0]].filter(i => i != null), seat:seatN(code, [bad].concat(it.map((x, i) => i).filter(i => i !== bad))) });
  }
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), W = thsW(q), w1 = thW(q), x = R.it[R.bad], { A, B } = R, wh = i => { const c = R.code[i], z = R.it[i]; return c === 1 ? `It goes in ${cW(0)}. ${upS(sayR(B, z))}.` : c === 2 ? `It goes in ${cW(1)}. ${upS(sayR(A, z))}.` : `It fits neither, so it stays outside. That is no trouble.`; };
    add("call", "Find the trouble", `Try it with two hoops on the floor.`, { dur:900, ask:askD(`Every ${w1} goes in the hoop it fits. Which one will be trouble?`, [opC(x, Yes(`${why2(x, [A, B])}. It belongs in both hoops.`), R.o), ...R.opt.map(i => opC(R.it[i], wh(i), R.o))], { n:4, ms:1300 }), w:[SENT(`${upS(x.nm)} ${A.vp}, and it ${B.vp}.`, { gate:"call" })] });
    add("fix", "Fix it", "", { dur:800, tipNow:() => told("fix") ? `The hoops have changed into a <b>Venn diagram</b>.` : `${upS(x.nm)} can’t be in two places at once.`, tip:`The hoops have changed into a <b>Venn diagram</b>.`, ask:askD(`How can ${x.nm} be in both hoops at once?`, [["Slide the hoops together until they overlap", Yes("the shared part is for everything that fits both rules.")], ["Make a copy, one for each hoop", `There is only one of it. A set lists each thing once.`], ["Leave it outside", "That would say that it fits neither rule."]], { ms:1900 }), w:[SENT(`The overlap is for ${W} that fit <b>both</b> rules.`, { gate:"fix" })] });
    add("do", "Sort the rest", `Drag each ${w1} to its place. Or press it, then press the place.`, { dur:700, side:do2Card, sideKey:"do", hands:true, w:[SENT(() => { const L = needLive(), n = Object.keys(L.pl).length; return `${n} of ${R.it.length} in place, ${L.ok} of them right first time.`; }, { live:true })] });
    const nA = R.nA, cr = nA - (R.n[3] || 0), un = nA + R.nB - (R.n[3] || 0);
    add("read", "Read it", `The ${cW(0)} circle is the whole circle.`, { dur:900, ask:askN(`How many of these ${W} ${A.pp}?`, [[nA, Yes(`count everything in the ${CN[0]} circle, and that includes the overlap.`)], [cr, `That leaves out the overlap. The ${W} in there ${A.pp} as well.`], [un, "That counts everything inside either circle."], [R.it.length - nA, `That is how many don’t fit.`]], v => String(v)), w:[LINE(`${NUM(cr)} + ${NUM(R.n[3] || 0)} = ${NUM(nA)} in ${cW(0)}`, { gate:"read" })] });
    if(q.g) add("mid", "What do they share?", "", { dur:900, tipNow:() => told("mid") ? "The diagram sorted them. The reason comes from the maths." : `Think past the ${W} on the board.`, tip:"The diagram sorted them. The reason comes from the maths.", ask:askD(q.g.q, q.g.L), w:[SENT(q.g.q, { gate:"mid", qn:true }), SENT(`${q.g.L[0][0]}.`.replace(/\.\.$/, "."), { gate:"mid", ans:true })] });
    add("live", "Explore", `Change a rule, and see which ${W} move.`, liveD());
  }
  const live2 = () => ({ pl:{ [S.R.bad]:1 }, miss:{}, ok:0, sel:null, msg:"", good:0, r:[S.q.a, S.q.b], from:null, ch:null });
  function try2(L, i, c, p){
    const R = S.R, x = R.it[i], t = R.code[i]; L.sel = null; if(c === t){ L.pl[i] = 1; if(!L.miss[i]) L.ok++; L.good = 1; L.msg = `Yes: ${t === 3 ? "it fits both rules." : t === 0 ? "it fits neither rule." : `it fits ${cW(t - 1)} only.`}`; flyC(L, [{ i, p }]); return; }
    L.miss[i] = 1; L.good = 0; const k = (t & 1) !== (c & 1) ? 0 : 1; L.msg = `${upS(sayR(k ? R.B : R.A, x))}.`; flyC(L, []);
  }
  const rest2 = (L, one) => { const R = S.R, U = R.it.map((x, i) => i).filter(i => !L.pl[i]), g = one ? U.slice(0, 1) : U; g.forEach(i => { L.pl[i] = 1; L.miss[i] = 1; }); L.sel = null; L.msg = one && g.length ? `${upS(sayR(R.A, R.it[g[0]]))}.` : ""; L.good = 0; flyC(L, g.map(i => ({ i, p:null }))); };
  function do2Card(){ const L = needLive(), R = S.R, n = Object.keys(L.pl).length, N = R.it.length, end = n === N; return `<div class="vHead">${end ? "All sorted" : L.sel != null ? `Where does ${R.it[L.sel].nm} go?` : `Which ${thW(S.q)} next?`}</div>${tiles([tile("in place", `${n} of ${N}`), tile("right first time", L.ok)])}<div class="ovBtns">${chip("one2", 1, "Show me one", "", end)}${chip("all2", 1, "Do the rest", "", end)}</div>${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : vsay(end ? "One place each, and nothing left over." : `${upS(R.it[R.bad].nm)} is in the overlap already.`, "ask")}`; }
  /* Explore: the same cards, and rules that change */
  const code2 = r => S.R.it.map(x => codeOf(r.map(RU), x)), cnt2 = r => countC(code2(r));
  const CH2 = [{ h:"Empty the overlap.", ok:n => !n[3] }, { h:"Leave nothing outside the circles.", ok:n => !n[0] }, { h:"Put exactly 3 in the overlap.", ok:n => n[3] === 3 }, { h:"Make everything in blue go in orange too.", ok:n => !n[1] && n[3] > 0 }, { h:"Put more than half of the cards in the overlap.", ok:n => (n[3] || 0) > S.R.it.length / 2 }, { h:"Put at least one card in every region.", ok:n => n[0] && n[1] && n[2] && n[3] }, { h:"Get the same number in blue only and in orange only.", ok:n => (n[1] || 0) === (n[2] || 0) && n[1] > 0 }], ok2 = (c, r) => !!c.ok(cnt2(r));
  function live2Card(){ const L = needLive(), n = cnt2(L.r), c = L.ch, done = c && ok2(c, L.r); return `${ruleB("r2", 0, RU(L.r[0]))}${ruleB("r2", 1, RU(L.r[1]))}${tiles([tile("blue only", n[1] || 0), tile("both", n[3] || 0), tile("orange only", n[2] || 0)])}${vsay(`${upS(wN(n[0] || 0))} outside. ${n[3] ? `Fits both: ${listAnd(S.R.it.filter(x => codeOf(L.r.map(RU), x) === 3).slice(0, 4).map(x => x.nm.replace("shape ", "")))}${n[3] > 4 ? ", …" : ""}.` : "Nothing here fits both."}`)}${chalB(L, c && c.h, done)}`; }
  const ACT2 = { one2:L => rest2(L, true), all2:L => rest2(L, false), r2:(L, v) => { L.from = L.r.slice(); turnR(L, v, rulesOf(S.q)); goRun("mv", 0, 1, { one:800 }); }, chal:L => nextC(L, CH2, rulesOf(S.q), ok2) };
  const HAND2 = { at:p => { const L = needLive(), V = G.vw; if(curId() !== "do" || !V || !V.T) return null; const i = hitT(p, V.T, S.R.it.length, j => !!L.pl[j]); if(i != null) return HD.card(i, p, V.T); const c = codeAt(V.F, p); return L.sel != null && c != null ? { k:"reg", c } : null; }, down:(z, L) => { if(z.k === "card") return true; try2(L, L.sel, z.c, G.vw.T.at(L.sel)); return false; }, move:HD.move, up:D => { const L = needLive(), c = codeAt(G.vw.F, D.p); if(!D.on) L.sel = L.sel === D.i ? null : D.i; else if(c != null) try2(L, D.i, c, D.p); } };
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const F = fitV({ x:G.W * .1, y:u * .2, w:G.W * .8, h:G.H - u * .4 }, "apart", { labs:labO(R.A, R.B), size:{ w:2, h:2 }, need:{} }); vennS(sp, "v", F, {}); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), N = R.it.length, live = k === S.step && liveOn(), all = labO(R.A, R.B), ex = id === "live";
    if(ex){ const r = L.r.map(RU), C = code2(L.r), V = sceneV(b, "x", { size:R.sz, need:Object.assign({}, countC(C)), labs:labO(...r) }), run = runOf("mv"), t = run ? ease(clamp(run.t / run.len, 0, 1)) : 1, s1 = seatN(C, C.map((c, i) => i)); let F = V.F, P0 = null; if(t < 1 && L.from){ const C0 = code2(L.from), F0 = sceneV(b, "x", { size:R.sz, need:Object.assign({}, countC(C0)), labs:labO(...L.from.map(RU)) }).F, s0 = seatN(C0, C0.map((c, i) => i)); P0 = i => slotV(F0, C0[i], s0[i]); F = Object.assign({}, F, { s:lerp(F0.s, F.s, t), cw:lerp(F0.cw, F.cw, t), ch:lerp(F0.ch, F.ch, t) }); } vennS(sp, "v", V.F, {}); R.it.forEach((x, i) => { const p = slotV(V.F, C[i], s1[i]); putC(sp, "c" + i, F, x, P0 ? along(P0(i), p, t) : p, R.o); }); return sp; }
    const g = got(k, "fix"), o = { tray:N, size:R.sz, mh:G.wide ? .27 : .34, need:R.n, labs:all }, V0 = sceneV(b, "apart", Object.assign({}, o, { need:{} })), V1 = sceneV(b, "x", o), F1 = V1.F, F0 = Object.assign({}, V0.F, { s:F1.s, cw:F1.cw, ch:F1.ch }), F = mixF(F0, F1, ease(g)), T = V1.T; if(live) G.vw = { F:F1, T };
    const sh = {}; if(id === "read" && got(k, "read") > 0){ sh[1] = sh[3] = `rgba(253,224,71,${(.5 * got(k, "read")).toFixed(2)})`; } if(id === "mid"){ const m = got(k, "mid"); sh[q.on == null ? 3 : q.on] = `rgba(253,224,71,${(.25 + .3 * m).toFixed(2)})`; } vennS(sp, "v", F, { shade:sh });
    const stuck = got(k, "call"), P = []; const mid0_ = [(F0.C[0].x + F0.C[1].x) / 2, F0.C[0].y];
    R.it.forEach((x, i) => { const s1 = slotV(F1, R.code[i], R.seat[i]); if(i === R.bad){ if(id === "call" || id === "fix"){ if(stuck > 0) P.push([i, along(along(T.at(i), mid0_, stuck), s1, ease(g)), g < 1]); return; } P.push([i, s1]); return; } if(id === "do"){ if(!L.pl[i]) return; const [t, p] = flyT(L, i); P.push([i, along(p || T.at(i), s1, t), t < 1]); return; } if(k > IDX.do){ const t = L.pl[i] || !isS(k, "read") ? 1 : ease(seg(G.e, 0, .7)); P.push([i, along(T.at(i), s1, t), t < 1]); } });
    const on = new Set(P.map(z => z[0])), left = k > IDX.do ? 1 - (isS(k, "read") ? seg(G.e, 0, .5) : 1) : 1; if(left > 0){ const n0 = sp.length; deckS(sp, T, R.it, i => on.has(i) || live && S.drag && S.drag.on && S.drag.i === i, Object.assign({ sel:id === "do" ? L.sel : null }, R.o)); for(let j = n0; j < sp.length; j++) sp[j].o = left; }
    P.forEach(([i, p, up]) => putC(sp, "c" + i, F, R.it[i], p, Object.assign({ z:up ? 4 : 2, c:i === R.bad && g < 1 ? "#be123c" : "#475569", sw:i === R.bad && g < 1 ? 3 : 1.8 }, R.o))); if(live) dragS(sp, T, R.it, R.o); return sp;
  }

  /* ================= tab 3: which picture tells the truth? ================= */
  const KD3 = { x:"They overlap", apart:"They are apart", ab:"Blue is inside orange", ba:"Orange is inside blue", same:"They are the same circle" };
  function derive3(q){
    const D = q.d || (SRCH(q) ? [1, 20] : DECK[q.tp]), A = RU(q.a), B = RU(q.b), can = canFill([A, B], q.tp), it = topUp(q, deckOf(q.tp, D), [A, B], can), code = it.map(x => codeOf([A, B], x)), rel = relOf(A, B, q.tp), o = picO(q, [q.a, q.b]), n = countC(code), ex = c => { const i = code.indexOf(c); return i < 0 ? null : it[i]; }; return withSz({ it, A, B, code, rel, can, o, n, ex, no:[0, 1, 2, 3].filter(c => !n[c]), kinds:q.l === "a" ? ["x", "apart", "ab", "ba"] : ["x", "apart", "ab", "ba", "same"] });
  }
  /* a rule that only a few numbers fit (the factors of 12, less than 10): when all of them are on the board, trying them is a proof */
  const few3 = (R, bare) => { const all = r => /^[fl]:/.test(r.id) ? Array.from({ length:200 }, (z, i) => itN(i + 1)).filter(x => r.t(x)) : null; for(const [r, bit] of [[R.A, 1], [R.B, 2]]){ const L = all(r); if(L && bare.every(c => c & bit) && L.every(x => R.it.some(y => y.k === x.k))) return { r, n:L.length }; } return null; };
  const pic3 = (R, k) => vennPic(k, null, {});
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), W = thsW(q), w1 = thW(q), { A, B, rel, ex } = R, e0 = ex(0), e1 = ex(1), e2 = ex(2), e3 = ex(3), cw = Object.fromEntries(Object.entries(KD3).map(([a, b]) => [a, `“${b}”`])), nm = z => z.nm, la = `‘${labH(A)}’`, lb = `‘${labH(B)}’`;
    add("call", "Call it", `${upS(cW(0))} is ${la}. ${upS(cW(1))} is ${lb}.`, { dur:800, ask:{ q:"Which picture tells the truth about these two rules?", opts:R.kinds.map(k => [k, KD3[k]]), ok:rel, hold:true, keep:true, words:cw } });
    add("hunt", "Try to fill every region", `Press ${anW(q)}. Can you get something into all four regions?`, { dur:900, side:hunt3Card, sideKey:"hunt", hands:true, w:[SENT(() => { const L = needLive(), m = countC(L.T.map(i => R.code[i])), e = [0, 1, 2, 3].filter(c => !m[c]).length; return `${L.T.length} ${L.T.length === 1 ? w1 : W} tried. ${e ? `${upS(wN(e))} ${e === 1 ? "region is" : "regions are"} still empty.` : "Every region has something in it."}`; }, { live:true })] });
    const bare = R.no.filter(c => c), N = R.it.length, few = bare.length ? few3(R, bare) : null, nothing = bare.length === 1 ? inW(2, bare[0]) : `${inW(2, 1)} or ${inW(2, 2)}`.replace(/ only or in/, " only, or in");
    if(few) add("sure", "Is that proof?", `All ${N} are on the board now.`, { dur:1200, ask:askD(`We have tried ${N} ${W}, and nothing is ${nothing}. Does that prove nothing ever will be?`, [[`Yes: only ${wN(few.n)} ${W} fit ‘${labH(few.r)}’, and we have tried them all`, Yes("checking is a proof when you can check every single one. A reason is still worth finding: it tells you why.")], [`Yes: ${N} is always plenty`, "It wouldn’t be enough for the even numbers. There is no end to them."], ["No: trying things never proves anything", "It does when there are only a few, and you try every one."]]), w:[SENT(`Only ${wN(few.n)} ${W} fit ‘${labH(few.r)}’, and we tried them <b>all</b>. That is a proof.`, { gate:"sure" })] });
    else
    if(bare.length || !e3) add("sure", "Is that proof?", `All ${N} are on the board now.`, { dur:1200, ask:askD(`We have tried ${N} ${W}, and nothing is ${nothing}. Does that prove nothing ever will be?`, [["No, but it makes us suspect it. We need a reason", Yes(`one ${w1} can prove a claim wrong. Trying them can’t prove it right, because there is always another one to try.`)], [`Yes: ${N} is plenty`, `There are ${W} we haven’t tried.`], ["No, so something is sure to turn up", "We can’t be sure of that either."]]), w:[SENT("Trying cards can prove a claim <b>wrong</b>. It takes a reason to prove it right.", { gate:"sure" })] });
    else add("sure", "How much proof do we need?", `All ${N} are on the board now.`, { dur:1200, ask:askD(`${upS(nm(e3))} is in both circles. What does that one ${w1} prove?`, [["That the circles have to overlap", Yes("one is enough. If they were apart, there would be nowhere to put it.")], ["Nothing: one is never enough", "If the circles were apart, there would be nowhere to put it."], ["That one circle is inside the other", `${upS(nm(e1))} is ${inW(2, 1)}, and ${nm(e2)} is ${inW(2, 2)}.`]]), w:[SENT(`${upS(nm(e3))} fits both, so the circles <b>overlap</b>.`, { gate:"sure" })] });
    const nameR = { x:"These two are <b>not</b> mutually exclusive: both can be true at once.", apart:"Both can’t be true at once. We say they are <b>mutually exclusive</b>.", ab:"One set inside another is called a <b>subset</b>.", ba:"One set inside another is called a <b>subset</b>.", same:"Two rules, one set." }[rel], tn = { dur:1300, back:calledBack("call", cw, rel), tipNow:() => told("why") ? `${nameR}${verdict("call", cw, rel)}` : "A picture has to be true for every one, not only for the ones we tried.", tip:`${nameR} You said “They are the same circle”. Look again.` };
    if(rel === "x" && e1 && e2 && e3) add("why", "Which picture is it?", "", Object.assign(tn, { ask:askD("Which two prove that neither circle is inside the other?", [[upS(`${nm(e1)} and ${nm(e2)}`), Yes(`one is ${inW(2, 1)}, and the other is ${inW(2, 2)}.`)], [upS(`${nm(e3)} and ${nm(e1)}`), `Neither of those is ${inW(2, 2)}. Orange could still be inside blue.`], e0 ? [upS(`${nm(e3)} and ${nm(e0)}`), "Those two could be in any picture where the circles share something."] : [upS(`${nm(e3)} on its own`), "That shows that they share something. One could still be inside the other."]], { ms:1300 }), w:[SENT(nameR, { gate:"why", ans:true })] }));
    else if(q.y) add("why", "Find the reason", "", Object.assign(tn, { ask:askD(q.y.q, q.y.L, { ms:1800 }), w:[SENT(`${q.y.L[0][0]}.`, { gate:"why" }), SENT(nameR, { gate:"why", ans:true })] }));
    else add("why", "Find the reason", "", Object.assign(tn, { ask:askD(`We checked every ${w1} we have. Which picture is true?`, [[KD3[rel], Yes("now say why it has to be. Your reason matters more than the picture."), pic3(R, rel)], ...["x", "apart", "ab"].filter(z => z !== rel).slice(0, 2).map(z => [KD3[z], "Look at which regions are empty.", pic3(R, z)])], { ms:1800 }), w:[SENT(nameR, { gate:"why", ans:true })] }));
    const [P, Q, ix, iy] = rel === "ba" ? [B, A, e1, e3] : [A, B, e2, e3], it_ = "it";
    if(rel === "ab" || rel === "ba") add("turn", "Turn it round", "“If … then” only goes one way, unless you can show the other way too.", { dur:900, ask:askD(`“If it ${P.vp}, then it ${Q.vp}.” That is true. Is it true the other way round?`, [[`No: ${ix.nm} ${Q.vp}, but it ${P.vn}`, Yes(`one ${w1} is enough to break it.`)], ["Yes: it works both ways", "Then the two circles would be the same circle."], ["We can’t tell", `Look for something that is ${rel === "ab" ? "in orange, but not in blue" : "in blue, but not in orange"}.`]]), w:[SENT(`If it ${P.vp}, then it ${Q.vp}. <b>Not</b> the other way round.`, { gate:"turn", ans:true })] });
    else if(rel === "apart") add("turn", "What do you know?", "Knowing one thing can rule another out.", { dur:900, ask:askD(`${upS(anW(q))} is picked. You are told that it ${A.vp}. What do you know straight away?`, [[`It ${B.vn}`, Yes("the two circles share nothing.")], [`Perhaps it ${B.vp} as well`, "Then the circles would have to overlap."], ["Nothing else, until you see it", `The picture rules out the whole of the ${cW(1)} circle.`]]), w:[SENT(`If it ${A.vp}, then it ${B.vn}.`, { gate:"turn", ans:true })] });
    else if(rel === "same") add("turn", "Turn it round", "This is rare, and it’s worth knowing.", { dur:900, ask:askD("Two different rules make the same circle. What does that mean?", [["If one is true, so is the other, both ways round", Yes("so you can check whichever is easier.")], ["One of the rules must be wrong", "Both are true, for exactly the same ones."], ["They only agree on the ones we tried", "The reason works for all of them."]]), w:[SENT(`It ${A.vp} exactly when it ${B.vp}.`, { gate:"turn", ans:true })] });
    else if(e1 && e3) add("turn", "Always, sometimes or never?", `One ${w1} for, and one against.`, { dur:900, ask:askD(`“If it ${A.vp}, then it ${B.vp}.” Is that true?`, [[`Sometimes: ${nm(e3)} does both, but ${nm(e1)} doesn’t`, Yes("so knowing one of them doesn’t settle the other.")], ["Always", `${upS(nm(e1))} ${A.vp}, but it ${B.vn}.`], ["Never", `${upS(nm(e3))} fits both.`]]), w:[SENT(`Some ${W} that ${A.pp} fit ${lb} as well, and some <b>don’t</b>.`, { gate:"turn", ans:true })] });
    add("live", "Explore", "Choose any two rules. The picture changes to fit the truth.", liveD());
  }
  const live3 = () => ({ T:[], r:[S.q.a, S.q.b], from:null, ch:null });
  function put3(L, i, p){ if(L.T.includes(i)) return; L.T.push(i); flyC(L, [{ i, p }]); }
  function hunt3Card(){ const L = needLive(), R = S.R, m = countC(L.T.map(i => R.code[i])), end = L.T.length === R.it.length, row = c => `<div class="vRow${m[c] ? " got" : ""}"><span>${upS(inW(2, c))}</span><span>${m[c] ? `${m[c]} ✓` : "empty"}</span></div>`; return `<div class="vHead">${L.T.length ? "So far" : "Four regions to fill"}</div>${[3, 1, 2, 0].map(row).join("")}<div class="ovBtns">${chip("all3", 1, "Try them all", "", end)}</div>${L.T.length ? (i => vsay(`${upS(why2(R.it[i], [R.A, R.B]))}.`, "ask"))(L.T[L.T.length - 1]) : ""}`; }
  const rel3 = r => relOf(RU(r[0]), RU(r[1]), S.q.tp), CH3 = [{ h:"Find two rules that are mutually exclusive.", ok:k => k === "apart" }, { h:"Find a rule that fits inside another one.", ok:k => k === "ab" || k === "ba" }, { h:"Find two rules that make the same circle.", ok:k => k === "same" }, { h:"Find two rules that overlap, with neither one inside the other.", ok:k => k === "x" }, { h:"Put the blue circle inside the orange one.", ok:k => k === "ab" }], ok3 = (c, r) => c.ok(rel3(r));
  function live3Card(){ const L = needLive(), k = rel3(L.r), [A, B] = L.r.map(RU), c = L.ch, done = c && ok3(c, L.r), can = canFill([A, B], S.q.tp), ex = z => can.get(z), nx = (z, f) => z.tp === "q" && !QSH[z.k] ? "" : f; const t = k === "apart" ? `Nothing fits both. They are <b>mutually exclusive</b>.` : k === "ab" ? `If it ${A.vp}, then it ${B.vp}.` : k === "ba" ? `If it ${B.vp}, then it ${A.vp}.` : k === "same" ? `It ${A.vp} exactly when it ${B.vp}.` : nx(ex(3), `${upS(ex(3).nm)} fits both.`) || "Some fit both, and some fit only one."; return `<div class="vHead">${KD3[k]}</div>${ruleB("r3", 0, A)}${ruleB("r3", 1, B)}${vsay(t)}${vsay("Why does it have to be like that?", "ask")}${chalB(L, c && c.h, done)}`; }
  const ACT3 = { all3:L => { const U = S.R.it.map((x, i) => i).filter(i => !L.T.includes(i)); L.T.push(...U); flyC(L, U.map(i => ({ i, p:null })), { gap:90 }); }, r3:(L, v) => { L.from = L.r.slice(); turnR(L, v, rulesOf(S.q)); goRun("mv", 0, 1, { one:900 }); }, chal:L => nextC(L, CH3, rulesOf(S.q), ok3) };
  const HAND3 = { at:p => { const L = needLive(), V = G.vw; if(curId() !== "hunt" || !V || !V.T) return null; const i = hitT(p, V.T, S.R.it.length, j => L.T.includes(j)); return i == null ? null : HD.card(i, p, V.T); }, down:() => true, move:HD.move, up:D => { const L = needLive(), c = codeAt(G.vw.F, D.p); if(!D.on) put3(L, D.i, D.at); else if(c != null) put3(L, D.i, D.p); } };
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const w = G.W / 4; ["x", "apart", "ab", "ba"].forEach((z, i) => sp.push(rawS("p" + i, `<g transform="translate(${f1(i * w + w * .04)} ${f1((G.H - w * .92 * 92 / 150) / 2)}) scale(${(w * .92 / 150).toFixed(4)})">${pic3(R, z).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`, { z:1 }))); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(), labs = labO(R.A, R.B), N = R.it.length;
    if(id === "live"){ const run = runOf("mv"), t = run ? ease(clamp(run.t / run.len, 0, 1)) : 1, at = r => { const C = R.it.map(x => codeOf(r.map(RU), x)); return { C, s:seatN(C, C.map((c, i) => i)), F:sceneV(b, rel3(r), { size:R.sz, need:countC(C), labs:labO(...r.map(RU)) }).F }; }, Z = at(L.r); let F = Z.F, P = (x, i) => slotV(Z.F, Z.C[i], Z.s[i]); if(t < 1 && L.from){ const Y = at(L.from); F = mixF(Y.F, Z.F, t); P = (x, i) => along(slotV(Y.F, Y.C[i], Y.s[i]), slotV(Z.F, Z.C[i], Z.s[i]), t); } vennS(sp, "v", F, {}); R.it.forEach((x, i) => putC(sp, "c" + i, F, x, P(x, i), R.o)); return sp; }
    if(id === "call"){ const m = R.kinds.length, cols = 2, rows = Math.ceil(m / cols), cap_ = u * 1.7, W = Math.min(b.w * .47, ((b.h - u * .6) / rows - cap_ - u * .5) * 150 / 92), H = W * 92 / 150; R.kinds.forEach((z, i) => { const v = S.votes.call === z, r = Math.floor(i / cols), last = m % 2 && i === m - 1, x = b.x + b.w / 2 + (last ? 0 : (i % 2 - .5) * (W + u * 1.2)) - W / 2, y = b.y + (b.h - rows * (H + cap_ + u * .5)) / 2 + r * (H + cap_ + u * .5); sp.push(txS("kt" + z, x + W / 2, y + H + u * 1.25, KD3[z], { cls:"ui", fs:Math.min(ft(1), W / txW(KD3[z], 1, "ui")), c:v ? COL.unk : COL.line, fix:true, own:true }), rawS("k" + z, `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(W / 150).toFixed(4)})">${pic3(R, z).replace(/^<svg[^>]*>|<\/svg>$/g, "")}${v ? `<rect x="0" y="0" width="150" height="92" rx="9" fill="none" stroke="${COL.unk}" stroke-width="3.4"/>` : ""}</g>`, { z:1 })); }); return sp; }
    const o = { tray:N, size:R.sz, mh:G.wide ? .27 : .34, need:R.n, labs }, V = sceneV(b, "x", o), g = k >= IDX.why ? got(k, "why") : 0, S1 = seatN(R.code, R.it.map((x, i) => i)), lift = id === "hunt" ? 0 : k === IDX.sure ? seg(G.e, .1, .7) : 1; if(live) G.vw = V;
    /* with every card used, the tray goes and the picture has the whole board */
    const Vb = sceneV(b, "x", Object.assign({}, o, { tray:0 })), Vt = sceneV(b, R.rel, Object.assign({}, o, { tray:0 })), Fa = id === "hunt" ? V.F : mixF(V.F, Vb.F, ease(lift)), F = g > 0 && R.rel !== "x" ? mixF(Vb.F, Vt.F, ease(g)) : Fa; vennS(sp, "v", F, { imp:g < 1 && k >= IDX.sure ? Object.fromEntries(R.no.filter(c => c).map(c => [c, got(k, "sure") > 0 && g < .3])) : {} });
    const NS = g > 0 && R.rel !== "x" ? nearV(Vb.F, Vt.F, R.code, S1) : null, at = i => g > 0 && R.rel !== "x" ? lerp2(slotV(Vb.F, R.code[i], S1[i]), slotV(Vt.F, R.code[i], NS[i]), ease(g)) : id === "hunt" ? slotV(V.F, R.code[i], S1[i]) : lerp2(slotV(V.F, R.code[i], S1[i]), slotV(Vb.F, R.code[i], S1[i]), ease(lift));
    if(id === "hunt") deckS(sp, V.T, R.it, i => L.T.includes(i) || live && S.drag && S.drag.on && S.drag.i === i, R.o); else if(lift < 1){ const n0 = sp.length; deckS(sp, V.T, R.it, i => L.T.includes(i) || lift > .05, R.o); for(let j = n0; j < sp.length; j++) sp[j].o = 1 - lift; }
    const hot = id === "turn" || id === "why" && R.rel === "x" ? new Set([R.ex(1), R.ex(2), R.ex(3)].filter(Boolean).map(x => R.it.indexOf(x))) : new Set(), gh = id === "why" ? got(k, "why") : id === "turn" ? got(k, "turn") : 0;
    R.it.forEach((x, i) => { let p, t = 1; if(id === "hunt"){ if(!L.T.includes(i)) return; const z = flyT(L, i); t = z[0]; p = along(z[1] || V.T.at(i), at(i), t); } else { t = L.T.includes(i) || k > IDX.sure ? 1 : ease(seg(G.e, 0, .6)); p = along(V.T.at(i), at(i), t); } const h = hot.has(i) && gh > .5 && (id === "turn" ? R.rel !== "apart" && R.rel !== "same" : true); putC(sp, "c" + i, F, x, p, Object.assign({ z:t < 1 ? 4 : 2, c:h ? "#ca8a04" : "#475569", sw:h ? 3.2 : 1.8, f:h ? "#fef9c3" : "#fff" }, R.o)); }); if(live) dragS(sp, V.T, R.it, R.o); return sp;
  }

  /* ================= tab 4: say it in sets ================= */
  /* A′, Ā or Aᶜ, as chosen in the settings. In a statement, ~ goes before what is left out: “~A”, “~(AuB)”, “An~B” */
  const cmpH = t => { const one = /^[AB]$/.test(t), m = S.set.cmp; return m === "b" ? `<span class="ovl">${one ? t : t.slice(1, -1)}</span>` : `${t}${m === "c" ? "<sup>c</sup>" : "′"}`; };
  const setH = s => `<span class="setS">${s.replace(/~(\([^)]*\)|[AB])/g, (m, t) => cmpH(t)).replace(/n(?=[AB(<])/g, " ∩ ").replace(/u(?=[AB(<])/g, " ∪ ")}</span>`;
  const STS = { A:[c => c & 1, "in A"], B:[c => c & 2, "in B"], AnB:[c => c === 3, "in A and in B"], AuB:[c => c > 0, "in A or in B, or in both"], "~A":[c => !(c & 1), "not in A"], "~B":[c => !(c & 2), "not in B"], "An~B":[c => c === 1, "in A, but not in B"], "~AnB":[c => c === 2, "in B, but not in A"], "~(AuB)":[c => c === 0, "in neither A nor B"], "~(AnB)":[c => c !== 3, "not in both of them"], "~An~B":[c => c === 0, "not in A, and not in B"], "~Au~B":[c => c !== 3, "not in A, or not in B"], "~AuB":[c => c !== 1, "not in A, or in B"] };
  const inS = (s, c) => !!STS[s][0](c), PN4 = { a:["AnB", "AuB", "~A", "B", "~B"], b:["AuB", "~A", "An~B", "~(AuB)", "~AnB", "~(AnB)"], c:["An~B", "~(AuB)", "~(AnB)", "~An~B", "~Au~B", "~AuB"] }, AK4 = { and:"AnB", or:"AuB", not:"~A", nor:"~(AuB)", nand:"~(AnB)", bnota:"~AnB" };
  function derive4(q){
    const it = deckOf(q.tp, q.d), A = RU(q.a), B = RU(q.b), code = it.map(x => codeOf([A, B], x)), o = picO(q, [q.a, q.b]), n = countC(code), kind = !n[3] ? "apart" : !n[1] && !n[2] ? "same" : !n[1] ? "ab" : !n[2] ? "ba" : "x", nm = x => x.tp === "q" ? x.k : x.nm, reg = [0, 1, 2, 3].filter(c => kind === "x" || c === 0 || (kind === "apart" ? c !== 3 : kind === "ab" ? c !== 1 : kind === "ba" ? c !== 2 : c === 3));
    return withSz({ it, A, B, code, o, n, kind, reg, N:it.length, nm, seat:seatN(code, it.map((x, i) => i)), list:s => it.filter((x, i) => inS(s, code[i])).map(nm), num:s => code.filter(c => inS(s, c)).length, sts:PN4[q.l === "own" ? "b" : q.l], ask:AK4[q.p || "or"] });
  }
  const setL = L => L.length ? `<span class="setL">{${L.join(", ")}}</span>` : "∅", setW = (s, R) => ({ A:R.A.pp, B:R.B.pp }[s]);
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), W = thsW(q), w1 = thW(q), a = R.num("A"), b = R.num("B"), m = R.num("AnB"), u_ = R.num("AuB"), LA = R.list("A"), LI = R.list("AnB"), LO = R.list("An~B"), LU = R.list("AuB"), p = s => rat(R.num(s), R.N);
    const lead = `A is the set of ${W} here that ${R.A.pp}. B is the set that ${R.B.pp}.`.replace(/that are /g, "that are ");
    add("list", "List a set", `Curly brackets hold a set. The order doesn’t matter.`, { dur:900, ask:askD(`Which of these is set A, the ${W} here that ${R.A.pp}?`, [[setL(LA), Yes(`everything inside circle A${m && R.kind !== "ab" ? ", and that includes the overlap" : ""}, once each.`)], LI.length && LO.length ? [setL(LO), `That leaves out ${listAnd(LI)}. ${LI.length === 1 ? "It is" : "They are"} inside circle A too.`] : [setL(LA.slice(0, -1)), `Where has ${LA[LA.length - 1]} gone?`], LI.length && LO.length ? [setL(LA.concat(LI)), `A set lists each thing once, even if it is in B as well.`] : [setL(LU), `That lists B’s as well.`]]), w:[["A", LA], ["B", R.list("B")]].map(([n, L]) => (plain(L.join("")).length > 17 ? SENT : LINE)(`${n} = ${setL(L)}`, { gate:"list" })) });
    const pics = R.kind === "x" ? [["AnB", "A ∩ B"], ["AuB", ""], ["A", ""]] : [["AnB"], ["AuB"], ["A"]], vp = s => vennPic("x", [0, 1, 2, 3].filter(c => inS(s, c)), { labs:["A", "B"] });
    add("and", "∩ and ∪", "The new symbols say in one mark what takes us a sentence.", { dur:900, ask:askD(`${setH("AnB")} means <b>in A and in B</b>. Which picture is it?`, [["The overlap", Yes("“and” means both have to be true."), vp("AnB")], ["Everything in either circle", `That is ${setH("AuB")}: in A or in B, or in both.`, vp("AuB")], ["The whole of circle A", "That is just A. Part of it isn’t in B.", vp("A")]]), w:[SENT(`${setH("AnB")}: in A <b>and</b> in B.`, { gate:"and" }), SENT(`${setH("AuB")}: in A <b>or</b> in B, or in both.`, { gate:"and" }), SENT(`${setH("~A")}: <b>not</b> in A.`, { gate:"and" })] });
    add("paint", "Paint it", `Press the regions that belong, then check.`, { dur:700, side:paint4Card, sideKey:"paint", hands:true, w:[SENT(() => { const L = needLive(); return `${L.ok} of ${R.sts.length} painted right first time.`; }, { live:true })] });
    if(R.kind === "x") add("count", "Count it", "Count each one once.", { dur:900, ask:askN(`There are ${a} ${W} in A and ${b} in B. How many are in ${setH("AuB")}?`, [[u_, Yes(`${a} + ${b} counts the ${m === 1 ? "one" : wN(m)} in the overlap twice.`)], [a + b, `Count them. The ${m === 1 ? "one" : wN(m)} in the overlap ${m === 1 ? "has" : "have"} been counted twice.`], [m, `That is ${setH("AnB")}, the ones in both.`], [u_ - m, "That leaves out the overlap. “Or” includes the ones in both."]], v => String(v)), w:[LINE(`${a} + ${b} − ${m} = ${NUM(u_)}`, { gate:"count" })] });
    else if(R.kind === "apart") add("count", "Count it", "These two sets share nothing: they are mutually exclusive.", { dur:900, ask:askN(`There are ${a} ${W} in A and ${b} in B. How many are in ${setH("AuB")}?`, [[a + b, Yes("nothing is in both, so nothing is counted twice.")], [a + b - 1, "That would be right if one of them were in both sets."], [R.N, `That is every one of them. ${upS(wN(R.num("~(AuB)")))} ${R.num("~(AuB)") === 1 ? "is" : "are"} in neither.`], [Math.max(a, b), "That is only one of the sets."]], v => String(v)), w:[LINE(`${a} + ${b} = ${NUM(a + b)}`, { gate:"count" })] });
    else { const [i, o] = R.kind === "ba" ? ["B", "A"] : ["A", "B"]; add("count", "Count it", `${i} is a subset of ${o}.`, { dur:900, ask:askN(`There are ${a} ${W} in A and ${b} in B. How many are in ${setH("AuB")}?`, [[u_, Yes(`everything in ${i} is in ${o} already.`)], [a + b, `That counts everything in ${i} twice.`], [m, `That is ${setH("AnB")}, the ones in both.`], [R.N, "Some are in neither."]], v => String(v)), w:[LINE(`${setH("AuB")} is ${o}: ${NUM(u_)}`, { gate:"count" })] }); }
    const s = R.ask, P = p(s), W2 = [["AuB", "AnB", "~(AuB)", "~(AnB)", "~A", "A", "B", "An~B"].filter(z => z !== s && R.num(z) !== R.num(s) && R.num(z) > 0)][0], pk = { AnB:["AuB", "A"], AuB:["AnB", "~(AuB)"], "~A":["A", "An~B"], "~(AuB)":["~(AnB)", "AuB"], "~(AnB)":["~(AuB)", "AnB"], "~AnB":["B", "~A"] }[s].filter(z => W2.includes(z)).concat(W2).filter((z, i, A) => A.findIndex(y => R.num(y) === R.num(z)) === i).slice(0, 2), CU = n => cU(n, R.N), sum = s === "AuB" && m && a + b < R.N ? a + b : 0;
    add("chance", "The chance of it", `Every one of the ${R.N} is equally likely.`, { dur:900, ask:askD(`One of these ${R.N} ${W} is picked at random. What is P(${setH(s)})?`, [[CU(R.num(s)), Yes(`${R.num(s)} of the ${R.N} are ${STS[s][1]}.`)], ...(sum ? [[CU(sum), "That counts the overlap twice."]] : []), ...pk.map(z => [CU(R.num(z)), `That is P(${setH(z)}).`])], { n:3 }), w:[LINE(`P(${setH(s)}) = ${CU(R.num(s))}${cU(R.num(s), R.N) !== cH(P) && P.n ? ` = ${cH(P)}` : ""}`, { gate:"chance", ans:true })] });
    add("live", "Explore", "Choose a statement. See its region, its list and its chance.", liveD()); void lead; void pics; void w1;
  }
  const live4 = () => ({ i:0, on:{}, ok:0, tried:0, done:0, msg:"", good:0, s:"AnB", ch:null });
  const say4 = c => c.length === 0 ? "nothing" : (s => s ? setH(s) : "something with no short name")(Object.keys(STS).find(s => S.R.reg.every(r => inS(s, r) === c.includes(r))));
  function paint4Card(){
    const L = needLive(), R = S.R, n = R.sts.length, end = L.i >= n, s = R.sts[Math.min(L.i, n - 1)]; if(end) return `<div class="vHead">All ${wN(n)} painted</div>${tiles([tile("right first time", `${L.ok} of ${n}`)])}<div class="ovBtns">${chip("pa0", 1, "Start again")}</div>`;
    return `<div class="vHead">Paint ${L.i + 1} of ${n}</div><div class="bigS">${setH(s)}</div>${L.hint || L.done ? vsay(upS(STS[s][1]) + "."): ""}<div class="ovBtns">${L.done ? chip("pn4", 1, "Next one", " go") : chip("pc4", 1, "Check", Object.values(L.on).some(Boolean) ? " go" : "", !Object.values(L.on).some(Boolean))}${L.done ? "" : chip("ph4", 1, "Say it in words", "", !!L.hint)}</div>${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : ""}`;
  }
  const ACT4 = { pc4:L => { const R = S.R, s = R.sts[L.i], on = R.reg.filter(c => L.on[c]); if(R.reg.every(c => inS(s, c) === !!L.on[c])){ if(!L.tried) L.ok++; L.done = 1; L.good = 1; L.msg = `Yes: ${setL(R.list(s))}`; } else { L.tried = 1; L.good = 0; const miss = R.reg.find(c => inS(s, c) && !L.on[c]), x = R.reg.find(c => !inS(s, c) && L.on[c]); L.msg = `You have painted ${say4(on)}. ${miss != null ? `Something is missing.` : `There is too much.`}`; void x; } }, pn4:L => { L.i++; L.on = {}; L.tried = L.done = L.hint = L.good = 0; L.msg = ""; }, pa0:L => { Object.assign(L, live4(), { key:L.key }); }, ph4:L => { L.hint = 1; }, s4:(L, v) => { L.s = v; }, chal:L => { const was = L.ch ? L.ch.h : "", a = shuffle(CH4()).filter(c => c.h !== was && !c.ok(L.s) && EX4().some(s => c.ok(s))); L.ch = a[0] || null; } };
  const EX4 = () => S.set.lvl === "a" || S.q.l === "a" ? ["A", "B", "AnB", "AuB", "~A", "~B", "~(AuB)"] : ["A", "B", "AnB", "AuB", "~A", "~B", "An~B", "~AnB", "~(AuB)", "~(AnB)", "~An~B", "~Au~B", "~AuB"];
  const CH4 = () => { const R = S.R, h = R.N / 2, k = Object.keys(countC(EX4().map(s => R.num(s)))).map(Number).filter(n => n > 0 && n < R.N); return [{ h:"Find a statement with a chance of more than ½.", ok:s => R.num(s) > h }, { h:"Find a statement with a chance of less than ¼.", ok:s => R.num(s) < R.N / 4 && R.num(s) > 0 }, ...k.slice(0, 5).map(n => ({ h:`Find a statement that ${n === 1 ? "exactly one" : `exactly ${wN(n)}`} of these fit${n === 1 ? "s" : ""}.`, ok:s => R.num(s) === n }))].concat(S.q.l === "a" ? [] : [{ h:`Find another way to say ${"~(AuB)" && setH("~(AuB)")}.`, ok:s => s === "~An~B" }, { h:`Find another way to say ${setH("~(AnB)")}.`, ok:s => s === "~Au~B" }]); };
  function live4Card(){ const L = needLive(), R = S.R, c = L.ch, done = c && c.ok(L.s), n = R.num(L.s), P = rat(n, R.N); return `<div class="stG">${EX4().map(s => chip("s4", s, setH(s), L.s === s ? " on" : "")).join("")}</div>${vsay(upS(STS[L.s][1]) + ".")}<div class="vRow wr"><span>${setL(R.list(L.s))}</span></div>${tiles([tile("how many", `${n} of ${R.N}`), tile("the chance", n ? cH(P) : "0")])}${chalB(L, c && c.h, done)}`; }
  const HAND4 = { at:p => { const L = needLive(), V = G.vw; if(curId() !== "paint" || !V || L.done || L.i >= S.R.sts.length) return null; const c = codeAt(V.F, p); return c == null || !S.R.reg.includes(c) ? null : { k:"reg", c }; }, down:(z, L) => { L.on = Object.assign({}, L.on, { [z.c]:!L.on[z.c] }); L.msg = ""; return false; }, move(){}, up(){} };
  function scene4(k){
    const sp = [], u = G.u, R = S.R; if(G.card){ const F = fitV({ x:G.W * .16, y:u * .3, w:G.W * .68, h:G.H - u * .6 }, "x", { labs:["A", "B"], size:{ w:2, h:2 }, need:{} }); vennS(sp, "v", F, { shade:{ 3:"#fde68a" } }); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), labs = [`A: ${R.A.lab}`, `B: ${R.B.lab}`], V = sceneV(b, R.kind, { size:R.sz, need:R.n, labs, title:boxT(S.q) }), F = V.F, sh = {}, Y = a => `rgba(253,224,71,${(.62 * a).toFixed(2)})`, fill = (s, a) => R.reg.forEach(c => { if(inS(s, c)) sh[c] = Y(a); }); if(k === S.step && liveOn()) G.vw = V;
    if(id === "list") fill("A", got(k, "list")); if(id === "and") fill("AnB", got(k, "and")); if(id === "paint"){ R.reg.forEach(c => { if(L.on[c]) sh[c] = L.done ? "rgba(74,222,128,.5)" : Y(1); }); } if(id === "count") fill("AuB", got(k, "count")); if(id === "chance") fill(R.ask, got(k, "chance")); if(id === "live") fill(L.s, 1); vennS(sp, "v", F, { shade:sh });
    const two = id === "count" && R.kind === "x" ? got(k, "count") : 0; R.it.forEach((x, i) => { const p = slotV(F, R.code[i], R.seat[i]), h = two > .5 && R.code[i] === 3; putC(sp, "c" + i, F, x, p, Object.assign(h ? { c:"#ca8a04", sw:3.2 } : {}, R.o)); }); return sp;
  }

  /* ================= tab 5: one for every region ================= */
  const nR = q => q.r.length, ALLC = q => nR(q) === 3 ? [7, 3, 5, 6, 1, 2, 4, 0] : [3, 1, 2, 0];
  function derive5(q){ const r = q.r.map(RU), can = canFill(r, q.tp), all = ALLC(q), ok = all.filter(c => can.has(c)), typed = SRCH(q), it = typed ? [] : topUp(q, deckOf(q.tp, q.dk || DK5[q.tp]), r, can), o = picO(q, q.r); const eg = c => typed ? can.get(c) : it.find(x => codeOf(r, x) === c) || can.get(c), wd = typed ? null : Object.fromEntries(all.map(c => { const W = it.filter(x => codeOf(r, x) === c).map(x => sizeC(x, o).w); return [c, W.length ? Math.max(...W) : 4]; })); return withSz({ r, can, all, ok, no:all.filter(c => !can.has(c)), typed, it, code:it.map(x => codeOf(r, x)), o, wd:q.tp === "gr" || q.tp === "ex" ? wd : null, eg }, typed ? { w:3, h:2 } : null); }
  const why5 = (c, x, r) => { const k = r.findIndex((z, i) => z.t(x) !== !!(c >> i & 1)); return k < 0 ? "" : `${upS(sayR(r[k], x))}.`; };
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), W = thsW(q), w1 = thW(q), M = R.all.length, n = R.ok.length, L0 = [n, M, M - 1, M - 2, M - 3, M - 4].filter((v, i, a) => v > 1 && a.indexOf(v) === i).slice(0, 4), call = askN(`One ${w1} for each of the ${wN(M)} regions. How many of them can be filled?`, L0.map(v => [v]), v => v === M ? `All ${wN(M)}` : `${upS(wN(v))} of them`, { n:4, hold:true }), cw = Object.fromEntries(call.opts.map(o => [o[0], o[1].toLowerCase()]));
    add("call", "Call it", "“Outside” is a region too.", { dur:800, ask:call });
    add("fill", "Fill every region", R.typed ? "Press a region. Then type a number that belongs there." : `Press a region. Then press ${anW(q)} that belongs there.`, { dur:800, side:fill5Card, sideKey:"fill", hands:true, w:[SENT(() => { const L = needLive(), f = Object.keys(L.F).length, x = Object.keys(L.no).length; return `${upS(wN(f))} filled${x ? `, and ${wN(x)} that can’t be` : ""}.`; }, { live:true })] });
    add("ask", "Look at one region", "", { dur:1300, back:calledBack("call", cw, call.ok), tipNow:() => told("ask") ? `${R.no.length ? `${upS(wN(R.no.length))} can never be filled, so ${wN(n)} can.` : `All ${wN(M)} can be filled.`}${verdict("call", cw, call.ok)}` : R.no.length ? "The hatched regions stay empty for ever." : "Here is one way to fill them all.", tip:`${R.no.length ? `${upS(wN(R.no.length))} can never be filled, so ${wN(n)} can.` : `All ${wN(M)} can be filled.`} You said all eight. Look again.`, ask:askD(q.g.q, q.g.L, { ms:1200 }), w:[SENT(n === M ? `All ${wN(M)} regions can be filled.` : `${upS(wN(n))} of the ${wN(M)} regions can be filled.`, { gate:"ask", ans:true })] });
    add("live", "Explore", "Choose the rules. How many regions could be filled?", liveD());
  }
  const live5 = () => ({ aim:S.R.all[0], F:{}, no:{}, typ:"", tries:0, hit:0, msg:"", good:0, r:S.q.r.slice(), show:0, ch:null });
  const next5 = L => { L.aim = S.R.all.find(c => !L.F[c] && !L.no[c]); }, full5 = L => S.R.all.every(c => L.F[c] || L.no[c]);
  function give5(L, x, p){
    const R = S.R, c = codeOf(R.r, x); L.tries++; L.typ = ""; if(c === L.aim){ L.F[c] = x; L.hit++; L.good = 1; L.msg = `Yes: ${why2(x, R.r)}.`; flyC(L, [{ i:c, p }]); next5(L); return; }
    L.good = 0; const w = `${upS(x.nm)} goes ${inW(R.r.length, c)}. ${why5(L.aim, x, R.r)}`; if(!L.F[c] && !L.no[c]){ L.F[c] = x; flyC(L, [{ i:c, p }]); L.msg = `${w} That one is filled now.`; } else { L.msg = w; flyC(L, []); }
  }
  function fill5Card(){
    const L = needLive(), R = S.R, end = full5(L), n = R.r.length; if(end) return `<div class="vHead">Every region is done</div>${tiles([tile("filled", Object.keys(L.F).length), tile("can’t be", Object.keys(L.no).length), tile("tries", L.tries)])}${vsay(L.msg, L.good ? "good" : "ask")}<div class="ovBtns">${chip("st5", 1, "Start again")}</div>`;
    const kp = R.typed ? `<div class="kpD" aria-live="polite">${L.typ || "&nbsp;"}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" data-act="kd" data-v="${d}">${d}</button>`).join("")}<button type="button" data-act="kd" data-v="x" aria-label="delete">⌫</button><button type="button" data-act="kd" data-v="0">0</button><button type="button" class="go" data-act="kd" data-v="ok"${L.typ ? "" : " disabled"}>OK</button></div>` : "";
    return `<div class="vHead">${R.typed ? "A number" : `${upS(anW(S.q))}`} that is ${inW(n, L.aim)}</div>${kp}<div class="ovBtns">${chip("no5", 1, "It can’t be filled")}${chip("eg5", 1, "Show me")}</div>${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : ""}`;
  }
  const kd5 = (L, v) => { if(v === "x") L.typ = L.typ.slice(0, -1); else if(v === "ok"){ if(L.typ && +L.typ > 0) give5(L, itN(+L.typ), null); else L.typ = ""; } else if(L.typ.length < 4 && !(v === "0" && !L.typ)) L.typ += v; };
  /* Explore */
  const can5 = r => canFill(r.map(RU), S.q.tp), n5 = r => can5(r).size, CH5 = q => (nR(q) === 3 ? [[8, "Choose three rules so that every region can be filled."], [7, "Choose three rules so that exactly 1 region can never be filled."], [6, "Choose three rules so that exactly 2 regions can never be filled."], [5, "Choose three rules so that exactly 3 regions can never be filled."], [4, "Choose three rules so that only 4 regions can be filled."]] : [[4, "Choose two rules so that every region can be filled."], [3, "Choose two rules so that exactly 1 region can never be filled."], [2, "Choose two rules so that only 2 regions can be filled."]]).map(([n, h]) => ({ n, h, ok:r => n5(r) === n })), ok5 = (c, r) => c.ok(r);
  function live5Card(){ const L = needLive(), M = 1 << L.r.length, n = n5(L.r), c = L.ch, done = c && L.show && ok5(c, L.r); return `${L.r.map((r, i) => ruleB("r5", i, RU(r))).join("")}<div class="ovBtns">${chip("sh5", 1, L.show ? "Hide it" : "How many can be filled?", L.show ? "" : " go")}</div>${L.show ? tiles([tile("can be filled", `${n} of ${M}`), tile("never", M - n)]) : vsay("Make your call first.", "ask")}${chalB(L, c && c.h, done)}`; }
  const ACT5 = { kd:(L, v) => kd5(L, v), no5:L => { const R = S.R, c = L.aim; L.tries++; if(!R.can.has(c)){ L.no[c] = 1; L.hit++; L.good = 1; L.msg = "Right: nothing can ever go there. Can you say why?"; next5(L); } else { L.good = 0; L.msg = "It can be filled. Keep looking."; } }, eg5:L => { const R = S.R, c = L.aim, x = R.can.has(c) ? R.eg(c) : null; L.tries++; L.good = 0; if(x){ L.F[c] = x; L.msg = `${upS(why2(x, R.r))}.`; flyC(L, [{ i:c, p:null }]); } else { L.no[c] = 1; L.msg = "Nothing can ever go there. Can you say why?"; } next5(L); }, st5:L => { Object.assign(L, live5(), { key:L.key }); }, r5:(L, v) => { turnR(L, v, rulesOf(S.q)); L.show = 0; }, sh5:L => { L.show = 1 - L.show; }, chal:L => { nextC(L, CH5(S.q), rulesOf(S.q), ok5); L.show = 0; } };
  const HAND5 = { at:p => { const L = needLive(), V = G.vw; if(curId() !== "fill" || !V || full5(L)) return null; if(V.T){ const i = hitT(p, V.T, S.R.it.length, j => Object.values(L.F).includes(S.R.it[j])); if(i != null) return HD.card(i, p, V.T); } const c = codeAt(V.F, p); return c == null || L.F[c] || L.no[c] ? null : { k:"reg", c }; }, down:(z, L) => { if(z.k === "card") return true; L.aim = z.c; L.msg = ""; return false; }, move:HD.move, up:D => { const L = needLive(), c = codeAt(G.vw.F, D.p), x = S.R.it[D.i]; if(D.on && c == null) return; if(D.on && !L.F[c] && !L.no[c]) L.aim = c; give5(L, x, D.on ? D.p : D.at); } };
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, n = nR(q), kind = n === 3 ? "tri" : "x", labs = labO(...R.r); if(G.card){ const F = fitV({ x:G.W * (n === 3 ? .1 : .16), y:u * .2, w:G.W * (n === 3 ? .8 : .68), h:G.H - u * .4 }, kind, { labs:n === 3 ? labs.map(() => "") : labs, size:{ w:2, h:2 }, need:{} }); if(n === 3) F.pills = []; vennS(sp, "v", F, {}); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(), need = Object.fromEntries(R.all.map(c => [c, 1])), tray = !R.typed && id === "fill" ? R.it.length : 0, V = sceneV(b, kind, { size:R.sz, need, wd:R.wd, each:true, labs, tray, mh:G.wide ? .27 : .34 }), F = V.F, wO = (c, x, F1) => { const s = (F1 || F).ss[c]; return { s, w:(R.wd ? (x ? sizeC(x, R.o).w : R.wd[c]) : R.sz.w) * u * s, h:R.sz.h * u * s }; }; if(live) G.vw = V;
    if(id === "live"){ const r = L.r.map(RU), can = can5(L.r), eg = {}, imp = {}; can.forEach((x, c) => { eg[c] = R.typed ? x : R.it.find(z => codeOf(r, z) === c); }); const V2 = sceneV(b, kind, { size:R.sz, need, each:true, wd:R.wd ? Object.fromEntries(R.all.map(c => [c, eg[c] ? sizeC(eg[c], R.o).w : 3])) : null, labs:labO(...r) }); if(L.show) R.all.forEach(c => { if(!can.has(c)) imp[c] = true; }); vennS(sp, "v", V2.F, { imp }); if(L.show) can.forEach((x, c) => { const y = eg[c], p = slotV(V2.F, c, 0); if(y) putC(sp, "e" + c, V2.F, y, p, Object.assign({}, R.o, wO(c, y, V2.F))); else cardS(sp, "e" + c, V2.F, p[0], p[1], s => oneText(0, s * .4, "✓", s * 1.2, "middle", "ui", COL.ans, 1, false), { s:V2.F.ss[c], w:u * 2.4 * V2.F.ss[c], h:u * 2 * V2.F.ss[c] }); }); return sp; }
    if(id === "call"){ vennS(sp, "v", F, {}); R.all.forEach(c => { const p = slotV(F, c, 0); cardS(sp, "q" + c, F, p[0], p[1], s => oneText(0, s * .42, "?", s * 1.2, "middle", "mt", COL.muted, 1, false), Object.assign({ c:"#cbd5e1" }, wO(c))); }); return sp; }
    if(id === "fill"){ const imp = Object.fromEntries(Object.keys(L.no).map(c => [c, true])), end = full5(L); vennS(sp, "v", F, { on:end ? null : L.aim, imp }); if(V.T) deckS(sp, V.T, R.it, i => Object.values(L.F).includes(R.it[i]) || live && S.drag && S.drag.on && S.drag.i === i, R.o); R.all.forEach(c => { const p = slotV(F, c, 0), x = L.F[c]; if(!x) return; const [t, p0] = flyT(L, c); putC(sp, "f" + c, F, x, along(p0 || (V.T ? V.T.at(Math.max(0, R.it.indexOf(x))) : [F.box.x + F.box.w, F.box.y + F.box.h * .5]), p, t), Object.assign({ z:t < 1 ? 4 : 2 }, R.o, wO(c, x))); }); if(live && V.T) dragS(sp, V.T, R.it, R.o); return sp; }
    const imp = {}; R.no.forEach(c => { imp[c] = true; }); const a = got(k, "ask"), on = q.on; vennS(sp, "v", F, { imp, on:a > .5 && on != null ? on : null }); R.ok.forEach(c => { const x = L.F[c] || R.eg(c), p = slotV(F, c, 0); putC(sp, "f" + c, F, x, p, Object.assign({ fi:[.2, .8] }, R.o, wO(c, x))); }); return sp;
  }

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEAL = ["one", "two", "best", "call", "fix", "read", "mid", "sure", "why", "turn", "list", "and", "count", "chance", "ask"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4, 5:HAND5 }, LISTS = { 2:Q2, 3:Q3, 4:Q4, 5:Q5 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 };
  const TPS = () => S.set.tp === "mix" ? TOPICS.map(z => z[0]) : [S.set.tp];
  const listOf = (t, l, tp) => (tp ? [tp] : TPS()).flatMap(z => t === 1 ? [P1[z][l]].concat(good1(z, l).filter(p => p + "" !== P1[z][l] + "")).map(([a, b]) => () => ({ tab:1, l, tp:z, a, b, z:0 })) : LISTS[t][z][l].map(w => () => Object.assign({ tab:t, l, tp:z }, w)));
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ const z = pick(TPS()), q = pick(listOf(t, set.lvl, z))(); if(t === 1) q.z = Math.floor(Math.random() * 1e6); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl, TPS()[0])[0](); });
  const okQ = q => q.tab === 1 && derive1(q).first == null ? { ok:false, msg:"Those two rules can’t be worked out from these cards. Try another pair." } : { ok:true };
  function qSig(q){ return JSON.stringify([q.tab, q.tp, q.l, q.a, q.b, q.r, q.d, q.z]); }

  /* ---------------- the question card ---------------- */
  const CP = {
    1:(q, R) => ({ t:"Guess my rules", s:TPN(q), ic:"ask", slot:`I have two secret rules, one for each circle.<br>Give me ${anW(q)}, and I’ll put it where it belongs.`, note:`What are my rules? Use as few ${thsW(q)} as you can.` }),
    2:(q, R) => ({ t:"Sort it", s:TPN(q), ic:"hoop", slot:`Two hoops: <b class="c1">${labH(R.A)}</b> and <b class="c2">${labH(R.B)}</b>.<br>Every ${thW(q)} goes in the hoop it fits. One of them is going to cause trouble.`, note:"Which one, and why?" }),
    3:(q, R) => ({ t:"Which picture?", s:TPN(q), ic:"pics", slot:`Two rules: <b class="c1">${labH(R.A)}</b> and <b class="c2">${labH(R.B)}</b>.<br>Should the circles overlap, sit apart, or go one inside the other?`, note:"The picture has to be true for every one, not only for the ones you try." }),
    4:(q, R) => ({ t:"Say it in sets", s:TPN(q), ic:"sets", slot:`${boxT(q) ? `The ${boxT(q).toLowerCase()}` : `${upS(wN(R.N))} ${thsW(q)}`}, sorted into two sets.<br>How do we say “in both”, “in either” and “not in A” in symbols?`, note:"Paint each statement, then find its chance." }),
    5:(q, R) => ({ t:"Every region", s:TPN(q), ic:"every", slot:`${R.r.map((r, i) => `<b class="c${i + 1}">${labH(r)}</b>`).join(R.r.length === 3 ? ", " : " and ").replace(/, ([^,]*)$/, " and $1")}.<br>Find one ${thW(q)} for every region. Can it be done?`, note:"If a region can’t be filled, say why." })
  }, TPN = q => TOPICS.find(z => z[0] === q.tp)[1];
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span><span class="lvlRow">Topic <select class="tpS" data-tp aria-label="Topic">${[["mix", "A mix of topics"]].concat(TOPICS).map(z => `<option value="${z[0]}"${S.set.tp === z[0] ? " selected" : ""}>${z[1]}</option>`).join("")}</select></span>`;
  function cardParts(){ document.documentElement.classList.toggle("tqu", S.q.tp === "qu" || S.q.tab === 4); const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 150, 17), note:`${o.note}<br>${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });
  HOOK.on("change", e => { const b = e.target.closest("[data-tp]"); if(!b) return; const el = $("tpSel"); el.value = b.value; el.dispatchEvent(new Event("change")); const n = document.querySelector("[data-tp]"); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; topSig = ""; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); f(needLive(), v); workFit = ""; REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } workFit = ""; REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D) HAND[S.q.tab].move(p, D, needLive()); }
  function handUp(){ const D = S.drag; if(!D) return; S.drag = null; HAND[S.q.tab].up(D); workFit = ""; topSig = ""; REST.clear(); }
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }

  /* ---------------- your own: a topic, and any two (or three) of its rules ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get ACT5(){ return ACT5; },
      get AK4(){ return AK4; },
      get ALLC(){ return ALLC; },
      get ALLR(){ return ALLR; },
      get CAN(){ return CAN; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH2(){ return CH2; },
      get CH3(){ return CH3; },
      get CH4(){ return CH4; },
      get CH5(){ return CH5; },
      get CL(){ return CL; },
      get CN(){ return CN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONQ(){ return CONQ; },
      get CP(){ return CP; },
      get D1(){ return D1; },
      get DECK(){ return DECK; },
      get DEFQ(){ return DEFQ; },
      get DEG(){ return DEG; },
      get DER(){ return DER; },
      get DGR(){ return DGR; },
      get DK5(){ return DK5; },
      get DN(){ return DN; },
      get DOM(){ return DOM; },
      get DOMS(){ return DOMS; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQS(){ return EQS; },
      get EQa(){ return EQa; },
      get EQc(){ return EQc; },
      get EX4(){ return EX4; },
      get EXS(){ return EXS; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HAND5(){ return HAND5; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HD(){ return HD; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get IT(){ return IT; },
      get KA(){ return KA; },
      get KC(){ return KC; },
      get KD3(){ return KD3; },
      get KEPT(){ return KEPT; },
      get KIN(){ return KIN; },
      get KS(){ return KS; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LISTS(){ return LISTS; },
      get LIVE0(){ return LIVE0; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NEARM(){ return NEARM; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P1(){ return P1; },
      get PAR1(){ return PAR1; },
      get PAR2(){ return PAR2; },
      get PARC(){ return PARC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PN4(){ return PN4; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q2(){ return Q2; },
      get Q3(){ return Q3; },
      get Q4(){ return Q4; },
      get Q5(){ return Q5; },
      get QD(){ return QD; },
      get QFX(){ return QFX; },
      get QIT(){ return QIT; },
      get QN(){ return QN; },
      get QSH(){ return QSH; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get RAS(){ return RAS; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RU(){ return RU; },
      get RUC(){ return RUC; },
      get RUL(){ return RUL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S4(){ return S4; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SRCH(){ return SRCH; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get STS(){ return STS; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get THING(){ return THING; },
      get THQ(){ return THQ; },
      get TOPICS(){ return TOPICS; },
      get TPS(){ return TPS; },
      get TRC(){ return TRC; },
      get TW(){ return TW; },
      get UPN(){ return UPN; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VFIT(){ return VFIT; },
      get WL(){ return WL; },
      get XTRA(){ return XTRA; },
      get Yes(){ return Yes; },
      get aN_(){ return aN_; },
      get absR(){ return absR; },
      get add2(){ return add2; },
      get along(){ return along; },
      get an(){ return an; },
      get anW(){ return anW; },
      get angS(){ return angS; },
      get angW(){ return angW; },
      get angsOf(){ return angsOf; },
      get angsQ(){ return angsQ; },
      get arcQ(){ return arcQ; },
      get asD(){ return asD; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get barP(){ return barP; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get best1S(){ return best1S; },
      get bestQ(){ return bestQ; },
      get bigA(){ return bigA; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get board1(){ return board1; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxT(){ return boxT; },
      get buildSteps(){ return buildSteps; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get cW(){ return cW; },
      get callV1(){ return callV1; },
      get calledBack(){ return calledBack; },
      get can5(){ return can5; },
      get canFill(){ return canFill; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get card1(){ return card1; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cdH(){ return cdH; },
      get centred(){ return centred; },
      get cfC(){ return cfC; },
      get chalB(){ return chalB; },
      get check1(){ return check1; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clipB(){ return clipB; },
      get clrV(){ return clrV; },
      get cmT(){ return cmT; },
      get cmpF(){ return cmpF; },
      get cmpH(){ return cmpH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt2(){ return cnt2; },
      get code2(){ return code2; },
      get codeAt(){ return codeAt; },
      get codeOf(){ return codeOf; },
      get codeXY(){ return codeXY; },
      get countC(){ return countC; },
      get countM(){ return countM; },
      get crs(){ return crs; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dOf(){ return dOf; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dcF(){ return dcF; },
      get dec(){ return dec; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get deckOf(){ return deckOf; },
      get deckS(){ return deckS; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get derive5(){ return derive5; },
      get dir(){ return dir; },
      get dirP(){ return dirP; },
      get dist(){ return dist; },
      get divs(){ return divs; },
      get do2Card(){ return do2Card; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dragS(){ return dragS; },
      get draw(){ return draw; },
      get drop1(){ return drop1; },
      get dt2(){ return dt2; },
      get dtS(){ return dtS; },
      get dv(){ return dv; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get eqAt(){ return eqAt; },
      get eqL(){ return eqL; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get faceC(){ return faceC; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get few3(){ return few3; },
      get fill5Card(){ return fill5Card; },
      get finish1(){ return finish1; },
      get fitV(){ return fitV; },
      get flatP(){ return flatP; },
      get flyC(){ return flyC; },
      get flyT(){ return flyT; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fresh1(){ return fresh1; },
      get ft(){ return ft; },
      get full5(){ return full5; },
      get fullK(){ return fullK; },
      get fxQ(){ return fxQ; },
      get gBtn(){ return gBtn; },
      get gaussQ(){ return gaussQ; },
      get gcA(){ return gcA; },
      get gcd(){ return gcd; },
      get give5(){ return give5; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get good1(){ return good1; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hasQ(){ return hasQ; },
      get hashS(){ return hashS; },
      get hdS(){ return hdS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitT(){ return hitT; },
      get hunt3Card(){ return hunt3Card; },
      get idAt(){ return idAt; },
      get in100(){ return in100; },
      get inC(){ return inC; },
      get inP(){ return inP; },
      get inQ(){ return inQ; },
      get inS(){ return inS; },
      get inW(){ return inW; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPr(){ return isPr; },
      get isPw(){ return isPw; },
      get isS(){ return isS; },
      get itE(){ return itE; },
      get itF(){ return itF; },
      get itG(){ return itG; },
      get itN(){ return itN; },
      get itP(){ return itP; },
      get itQ(){ return itQ; },
      get kOf(){ return kOf; },
      get kd5(){ return kd5; },
      get kept(){ return kept; },
      get kiQ(){ return kiQ; },
      get kindA(){ return kindA; },
      get kindS(){ return kindS; },
      get kn(){ return kn; },
      get labH(){ return labH; },
      get labO(){ return labO; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get left1(){ return left1; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineG(){ return lineG; },
      get lineUp(){ return lineUp; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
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
      get locOf(){ return locOf; },
      get lsQ(){ return lsQ; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mapW(){ return mapW; },
      get markS(){ return markS; },
      get mean4(){ return mean4; },
      get meanL(){ return meanL; },
      get meetL(){ return meetL; },
      get met(){ return met; },
      get mid0(){ return mid0; },
      get midP(){ return midP; },
      get midV(){ return midV; },
      get miniG(){ return miniG; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixQ(){ return mixQ; },
      get mixR(){ return mixR; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkQ(){ return mkQ; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n5(){ return n5; },
      get nR(){ return nR; },
      get nameIt(){ return nameIt; },
      get namesQ(){ return namesQ; },
      get nearV(){ return nearV; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get new1(){ return new1; },
      get next5(){ return next5; },
      get nextBest(){ return nextBest; },
      get nextC(){ return nextC; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get ofN(){ return ofN; },
      get ok2(){ return ok2; },
      get ok3(){ return ok3; },
      get ok5(){ return ok5; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onS(){ return onS; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get onto(){ return onto; },
      get opC(){ return opC; },
      get optsL(){ return optsL; },
      get out1(){ return out1; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pN(){ return pN; },
      get paQ(){ return paQ; },
      get paint4Card(){ return paint4Card; },
      get pairs1(){ return pairs1; },
      get parQ(){ return parQ; },
      get partF(){ return partF; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get perpP(){ return perpP; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pic3(){ return pic3; },
      get picO(){ return picO; },
      get pick(){ return pick; },
      get pillV(){ return pillV; },
      get pinS2(){ return pinS2; },
      get plS(){ return plS; },
      get placeS(){ return placeS; },
      get plain(){ return plain; },
      get play1Card(){ return play1Card; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get polyC(){ return polyC; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pullQ(){ return pullQ; },
      get put3(){ return put3; },
      get putC(){ return putC; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get quadS(){ return quadS; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get reQ(){ return reQ; },
      get readNum(){ return readNum; },
      get recD(){ return recD; },
      get reduceMotion(){ return reduceMotion; },
      get regD(){ return regD; },
      get rel3(){ return rel3; },
      get relOf(){ return relOf; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get res1(){ return res1; },
      get resFor(){ return resFor; },
      get resQ(){ return resQ; },
      get rest2(){ return rest2; },
      get rhQ(){ return rhQ; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rng(){ return rng; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rtI(){ return rtI; },
      get rtsG(){ return rtsG; },
      get ruleB(){ return ruleB; },
      get rulesOf(){ return rulesOf; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sN(){ return sN; },
      get sRng(){ return sRng; },
      get same2(){ return same2; },
      get sameL(){ return sameL; },
      get save(){ return save; },
      get say4(){ return say4; },
      get sayIt(){ return sayIt; },
      get sayR(){ return sayR; },
      get sb(){ return sb; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sceneV(){ return sceneV; },
      get seatN(){ return seatN; },
      get seg(){ return seg; },
      get segX(){ return segX; },
      get setChips(){ return setChips; },
      get setH(){ return setH; },
      get setL(){ return setL; },
      get setTab(){ return setTab; },
      get setW(){ return setW; },
      get shapeQ(){ return shapeQ; },
      get shapeV(){ return shapeV; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sidesOf(){ return sidesOf; },
      get signed(){ return signed; },
      get sizeC(){ return sizeC; },
      get sizeL(){ return sizeL; },
      get slotV(){ return slotV; },
      get slotsOf(){ return slotsOf; },
      get snapC(){ return snapC; },
      get snapQ(){ return snapQ; },
      get someR(){ return someR; },
      get sqQ(){ return sqQ; },
      get st1(){ return st1; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get stopsD(){ return stopsD; },
      get subE(){ return subE; },
      get subX(){ return subX; },
      get sumS(){ return sumS; },
      get sup(){ return sup; },
      get svgC(){ return svgC; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get thW(){ return thW; },
      get thru(){ return thru; },
      get thruY(){ return thruY; },
      get thsW(){ return thsW; },
      get thumbQ(){ return thumbQ; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tiltW(){ return tiltW; },
      get tipOf(){ return tipOf; },
      get tms(){ return tms; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topUp(){ return topUp; },
      get trQ(){ return trQ; },
      get trayP(){ return trayP; },
      get trayR(){ return trayR; },
      get trayS(){ return trayS; },
      get trayV(){ return trayV; },
      get triAA(){ return triAA; },
      get triS(){ return triS; },
      get triSS(){ return triSS; },
      get try2(){ return try2; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
      get turnP(){ return turnP; },
      get turnQ(){ return turnQ; },
      get turnR(){ return turnR; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get un4(){ return un4; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upS(){ return upS; },
      get used1(){ return used1; },
      get vennPic(){ return vennPic; },
      get vennS(){ return vennS; },
      get verdict(){ return verdict; },
      get viewIn(){ return viewIn; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get why2(){ return why2; },
      get why5(){ return why5; },
      get whyR(){ return whyR; },
      get withSz(){ return withSz; },
      get zoneS(){ return zoneS; }
  };
})(HOOK);
ENG.sp = (function(HOOK){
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
  const STORE = "mmt.twopics.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Too many hands", 2:"Two pictures", 3:"Fewest clues", 4:"Which is quicker?", 5:"Can it be right?" };
  const SET0 = { tab:1, lvl:"a", cr:"mix", form:"f", cls:null };
  const IC = {
    hands:`<path d="M3 8.500h11M10 15.500h11"/><path d="M10 5v14M14 5v14" stroke-dasharray="2 2.400"/>`,
    two:`<circle cx="6" cy="8" r="4"/><circle cx="10" cy="8" r="4"/><rect x="13" y="13" width="8.500" height="8" rx="1"/><path d="M17.250 13v8M13 17h8.500"/>`,
    clue:`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16M3 9.300h18M3 14.700h18"/>`,
    race:`<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.700 1.800M9.500 2.500h5M12 2.500V6"/>`,
    right:`<path d="M6 3h9l4 4v14H6z"/><path d="M9.800 11.200c.200-2.400 4.300-2.300 4.100.200-.100 1.400-1.900 1.500-1.900 3M12 17.500v.100"/>`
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


  /* ---------------- the questions: a few to start with, and as many more as we like ---------------- */
  const PAIRS = () => S.set.cr === "fair" ? FAIR : S.set.cr === "class" ? HANDS_UP : FAIR.concat(HANDS_UP);
  const L1 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:17, m:9 }, { th:["whi", "jug"], N:25, a:16, b:11, m:7 }, { th:["pop", "whl"], N:28, a:19, b:13, m:8 }, { th:["oli", "pin"], N:26, a:12, b:18, m:9 }],
    b:[{ th:["ins", "tea"], N:30, a:11, b:14, m:4 }, { th:["pop", "flo"], N:100, a:58, b:67, m:36 }, { th:["whi", "ton"], N:28, a:15, b:20, m:11 }, { th:["whl", "dod"], N:80, a:34, b:41, m:15 }],
    c:[{ k:"x", th:["hat", "bal"], N:40, a:22, b:25, m:13 }, { k:"p", pct:1, th:["oli", "pin"], N:100, a:60, b:70, m:48 }, { k:"x", th:["ins", "tea"], N:120, a:64, b:73, m:38 }, { k:"p", pct:1, th:["whl", "dod"], N:100, a:55, b:80, m:42 }]
  };
  const L2 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:17, m:9 }, { th:["whi", "jug"], N:26, a:15, b:10, m:4, d:"vt" }, { th:["pop", "whl"], N:22, a:13, b:11, m:5 }, { th:["ins", "tea"], N:28, a:11, b:20, m:8, d:"vt" }],
    b:[{ th:["whl", "dod"], N:80, a:48, b:39, m:21 }, { th:["pop", "flo"], N:100, a:61, b:45, m:27, d:"vt" }, { th:["oli", "pin"], N:60, a:23, b:38, m:14 }, { th:["whi", "ton"], N:75, a:32, b:54, m:25, d:"vt" }],
    c:[{ th:["hat", "dod"], N:100, pct:1, a:62, b:45, m:28 }, { th:["ins", "tea"], N:100, pct:1, a:35, b:58, m:17, d:"vt" }, { th:["mor", "thu"], N:240, a:96, b:150, m:54 }, { th:["pop", "whl"], N:360, a:216, b:180, m:126, d:"vt" }]
  };
  const L3 = {
    a:[{ v:"t", th:["hat", "bal"], N:24, a:14, b:17, m:9 }, { v:"t", th:["whi", "jug"], N:30, a:19, b:12, m:5 }, { v:"t", th:["pop", "whl"], N:36, a:15, b:22, m:8 }, { v:"t", th:["oli", "pin"], N:28, a:16, b:18, m:11 }],
    b:[{ v:"v", th:["ins", "tea"], N:80, a:37, b:52, m:23 }, { v:"t", th:["whl", "dod"], N:100, a:63, b:41, m:24 }, { v:"v", th:["pop", "flo"], N:96, a:58, b:45, m:27 }, { v:"t", th:["whi", "ton"], N:120, a:47, b:86, m:31 }],
    c:[{ v:"r", th:["hat"], M:[[18, 25, 9], [14, 31, 43]], ct:0 }, { v:"v", pct:1, th:["oli", "pin"], N:100, a:54, b:63, m:32 }, { v:"r", th:["pop"], M:[[27, 16, 38], [12, 45, 22]], ct:1 }, { v:"t", pct:1, th:["mor", "thu"], N:100, a:38, b:57, m:21 }]
  };
  const L4 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:17, m:9, r:["A", "or"], g:["b", 2, "a"], p:3 }, { th:["whi", "jug"], N:30, a:18, b:11, m:7, r:["B", "or"], g:["a", 1, "b"], p:0 }, { th:["pop", "whl"], N:40, a:22, b:25, m:12, r:["A", "or"], g:[3, "b", "B"], p:2 }],
    b:[{ th:["ins", "tea"], N:80, a:35, b:52, m:20, r:["b", "or"], g:["x", "a", "or"], p:"or" }, { th:["whl", "dod"], N:100, a:62, b:45, m:27, r:["a", "or"], g:["B", "x", "or"], p:"a" }, { th:["oli", "pin"], N:60, a:27, b:36, m:15, r:["B", "or"], g:["x", "or", "b"], p:"x" }],
    c:[{ pct:1, th:["mor", "thu"], N:100, a:42, b:65, m:25, r:["b", "x"], g:["or", "a", "x"], p:"or" }, { th:["pop", "flo"], N:250, a:140, b:115, m:65, r:["a", "x"], g:["or", "b", "x"], p:"x" }, { pct:1, th:["whi", "ton"], N:100, a:30, b:72, m:18, r:["A", "x"], g:["x", "b", "or"], p:"a" }]
  };
  const L5 = {
    a:[{ k:"cl", th:["hat", "bal"], N:30, a:18, b:20, m:5 }, { k:"vn", th:["whi", "jug"], N:24, a:13, b:16, m:8, w:1 }, { k:"cl", th:["pop", "whl"], N:25, a:16, b:14, m:7 }, { k:"vn", th:["oli", "pin"], N:30, a:17, b:15, m:6, w:0 }],
    b:[{ k:"dt", th:["ins", "tea"], N:80, a:37, b:52, m:23, w:[0, 1], e:6 }, { k:"cl", th:["whl", "dod"], N:100, a:64, b:71, m:32 }, { k:"vn", th:["pop", "flo"], N:90, a:52, b:47, m:25, w:1 }, { k:"dt", th:["whi", "ton"], N:120, a:47, b:86, m:31, w:[1, 0], e:-4 }],
    c:[{ k:"cl", pct:1, th:["mor", "thu"], N:100, a:75, b:60, m:30 }, { k:"dt", th:["hat"], M:[[18, 25, 9], [14, 31, 43]], ct:0, w:[1, 1], e:3 }, { k:"cl", pct:1, th:["ins", "tea"], N:100, a:45, b:38, m:42 }, { k:"dt", th:["pop"], M:[[27, 16, 38], [12, 45, 22]], ct:1, w:[0, 3], e:-9 }]
  };
  const CTS = [["Under 12", "12 to 17", "18 and over"], ["Walked", "By bus", "By car"], ["Morning", "Midday", "Afternoon"]], CTW = ["age", "how they came", "when they came"];
  const mkM = (lo, hi) => { for(;;){ const M = [0, 1].map(() => [0, 1, 2].map(() => rnd(lo, hi))), L = M.flat().concat(M.map(r => r.reduce((a, b) => a + b, 0)), [0, 1, 2].map(j => M[0][j] + M[1][j])); if(new Set(L).size === L.length) return M; } };
  /* a new question of each kind */
  function gen(t, l){
    const th = pick(PAIRS()), q = { tab:t, l, th };
    if(t === 1){ if(l === "a") return Object.assign(q, mkC(22, 30, 1, { over:true })); if(l === "b") return Object.assign(q, pick([() => mkC(24, 32, 1, { over:false }), () => mkC(50, 100, 10, {}), () => mkC(26, 40, 1, { over:true })])()); return Math.random() < .5 ? Object.assign(q, { k:"x" }, mkC(40, 120, 1, { min:4 })) : Object.assign(q, { k:"p", pct:1 }, mkC(100, 100, 1, { min:4, over:true })); }
    if(t === 2){ q.d = Math.random() < .5 ? "vt" : "tv"; if(l === "a") return Object.assign(q, mkC(20, 30, 1)); if(l === "b") return Object.assign(q, mkC(50, 100, 1, { min:4 })); return Math.random() < .5 ? Object.assign(q, { pct:1 }, mkC(100, 100, 1, { min:4 })) : Object.assign(q, mkC(200, 400, 2, { min:6 })); }
    if(t === 3){ if(l === "a") return Object.assign(q, { v:"t" }, mkC(24, 40, 1)); if(l === "b") return Object.assign(q, { v:pick(["t", "v"]) }, mkC(60, 120, 1, { min:4 })); const v = pick(["r", "t", "v"]); return v === "r" ? Object.assign(q, { v, th:[pick(["hat", "pop"])], M:mkM(5, 48), ct:rnd(0, 2) }) : Object.assign(q, { v, pct:1 }, mkC(100, 100, 1, { min:4 })); }
    if(t === 4){ const s = l === "a" ? { r:[pick(["A", "B"]), "or"], g:shuffle(["a", "b", 1, 2, 3]).slice(0, 3), p:pick([0, 1, 2, 3]) } : l === "b" ? { r:[pick(["a", "b", "A", "B"]), "or"], g:shuffle(["a", "b", "x", "or", "A"]).slice(0, 3), p:pick(["or", "a", "b", "x"]) } : { r:[pick(["a", "b"]), "x"], g:shuffle(["or", "a", "x", "b"]).slice(0, 3), p:pick(["or", "x", "a", "b"]) }; return Object.assign(q, s, l === "a" ? mkC(24, 40, 1) : l === "b" ? mkC(50, 100, 1, { min:4 }) : Math.random() < .6 ? Object.assign({ pct:1 }, mkC(100, 100, 1, { min:5 })) : mkC(200, 300, 5, { min:3 })); }
    const k = l === "a" ? pick(["cl", "vn"]) : l === "b" ? pick(["dt", "cl", "vn"]) : pick(["dt", "cl"]);
    if(k === "dt"){ if(l === "c"){ const M = mkM(6, 48), w = pick([[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [0, 3], [1, 3], [2, 0], [2, 1], [2, 2]]); return Object.assign(q, { k, th:[pick(["hat", "pop"])], M, ct:rnd(0, 2), w, e:pick([3, 4, 6, -2, -3, -4]) }); } return Object.assign(q, { k, w:pick([[0, 0], [0, 1], [1, 0], [1, 1], [0, 2], [2, 1]]), e:pick([3, 4, 6, -2, -3]) }, mkC(60, 120, 1, { min:6 })); }
    if(k === "vn") return Object.assign(q, { k, w:rnd(0, 1) }, l === "a" ? mkC(22, 32, 1) : mkC(60, 100, 1, { min:4 }));
    for(;;){ const N = l === "a" ? rnd(24, 36) : 100, a = rnd(Math.ceil(N * .35), Math.floor(N * .8)), b = rnd(Math.ceil(N * .35), Math.floor(N * .8)), m = rnd(2, Math.floor(N * .55)), z = N - a - b + m, big = m > Math.min(a, b); if(a === b || z === 0 || m === Math.min(a, b) || new Set([N, a, b, m]).size < 4) continue; if(big && (l === "a" || z < 0)) continue; if(Math.abs(z) < 2 || !big && a + b <= N) continue; if(z > 0 && Math.random() < .45) continue; return Object.assign(q, { k, N, a, b, m }, l === "c" ? { pct:1 } : {}); }
  }
  const LISTS = { 1:L1, 2:L2, 3:L3, 4:L4, 5:L5 };
  const listOf = (t, l) => { const L = LISTS[t][l], C = S.set.cr, ok = L.filter(w => C === "mix" || (C === "fair") === isF(w.th)); return (ok.length ? ok : L).map(w => () => Object.assign({ tab:t, l }, w)); };

  /* ================= small things every tab uses ================= */
  /* maths that may go over two lines */
  const MQ = t => `<span class="mq">${t}</span>`;
  /* the number pad */
  const padH = (L, o) => `<div class="kpD" aria-live="polite">${L.v === "" ? "&nbsp;" : L.v}${o.P && L.v !== "" ? "%" : ""}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" data-act="kd" data-v="${d}">${d}</button>`).join("")}<button type="button" data-act="kd" data-v="x" aria-label="delete">⌫</button><button type="button" data-act="kd" data-v="0">0</button><button type="button" class="go" data-act="kd" data-v="ok"${L.v === "" ? " disabled" : ""} aria-label="check">✓</button></div>`;
  const typeN = (L, v) => { if(v === "x") L.v = L.v.slice(0, -1); else if(L.v.length < 4) L.v = L.v === "0" ? v : L.v + v; };
  const kd2 = v => /^[0-9]$/.test(v) ? v : null;

  /* ================= tab 1: too many hands ================= */
  /* everyone in one line. The blue ribbon covers those who said yes to the first question, the orange one those who said yes to the second. Slide the orange one: the overlap is both */
  function lineF(b, N, a, bb, ext){
    const u = G.u, M = Math.max(N, ext || 0), wd = Math.min((b.w - u * .8) / M, u * 2.1), ppl = N <= 40, h = ppl ? Math.min(wd / MANW * 1.02, u * 3) : u * 1.5, rh = Math.max(u * 2, 22), g = u * .45, H = rh * 2 + h + g * 2 + u * 4.4, x0 = b.x + (b.w - wd * M) / 2, y0 = b.y + u * 1.9 + Math.max(0, (b.h - H) * midY());
    return { N, a, b:bb, wd, ppl, h, rh, x0, y1:y0, y2:y0 + rh + g, y3:y0 + rh + g + h + g, y4:y0 + rh * 2 + h + g * 2 + u * 1.7, X:i => x0 + i * wd, bot:y0 + H, H, M };
  }
  const ovl = (L, s) => Math.max(0, Math.min(L.a, s + L.b) - Math.max(0, s)), gAt = (L, s, i) => (i < L.a ? 1 : 0) + (i >= s && i < s + L.b ? 2 : 0);
  const cntL = (L, s) => { const m = ovl(L, s); return [L.N - L.a - L.b + m, L.a - m, L.b - m, m]; };
  /* s: where the orange ribbon starts · o.cnt: 0 to 1, the number in each part · o.ppl: false to leave the people to someone else */
  function lineS(sp, key, L, R, s, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op <= .003) return; const m0 = Math.max(0, s), m1 = Math.min(L.a, s + L.b), fs = Math.min(ft(.95), L.rh * .56);
    const y0 = L.y1 - u * .25, y1 = L.y3 + L.rh + u * .25; if(m1 > m0 && o.band !== 0) sp.push(rawS(key + "y", `<rect x="${f1(L.X(m0))}" y="${f1(y0)}" width="${f1((m1 - m0) * L.wd)}" height="${f1(y1 - y0)}" fill="${TWC.hot}" opacity=".55"/>`, { z:0, o:op * (o.band == null ? 1 : o.band) }));
    if(L.ppl){ if(o.ppl !== false){ let h = ""; for(let i = 0; i < L.N; i++) h += manH(L.X(i + .5), L.y2 + L.h / 2, L.h * .95, o.plain ? 0 : gAt(L, Math.round(s), i)); sp.push(rawS(key + "p", h, { z:1, o:op })); } }
    else { let t = ""; for(let i = 0; i <= 10; i++) t += `M${f1(L.X(i * L.N / 10))} ${f1(L.y2)}V${f1(L.y2 + L.h)}`; sp.push(rawS(key + "p", `<rect x="${f1(L.X(0))}" y="${f1(L.y2)}" width="${f1(L.N * L.wd)}" height="${f1(L.h)}" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.8"/><path d="${t}" stroke="#cbd5e1" stroke-width="1.4"/>`, { z:1, o:op })); }
    { const f = ft(.95), t = R.who === "100%" ? "Everyone: 100%" : R.who, w = txW(t, f, "ui") + u * .8, x = L.X(0), x2 = L.X(L.N), y = L.y1 - u * .95, c = (x + x2) / 2; sp.push(rawS(key + "br", `<path d="M${f1(x)} ${f1(y + u * .45)}V${f1(y - u * .45)}M${f1(x)} ${f1(y)}H${f1(c - w / 2)}M${f1(c + w / 2)} ${f1(y)}H${f1(x2)}M${f1(x2)} ${f1(y + u * .45)}V${f1(y - u * .45)}" stroke="${COL.soft}" stroke-width="2" fill="none"/>${oneText(c, y + f * .35, t, f, "middle", "ui", COL.line, 1, false)}`, { z:2, o:op })); }
    const rib = (k, x, n, y, c, w, lab) => { let t = `${lab}: ${R.f(n)}`, f = fs; const mx = w - u * .5; if(txW(t, f, "ui") > mx) t = R.f(n); sp.push(rawS(key + k, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(L.rh)}" rx="${f1(u * .35)}" fill="${c}"/>${k === "b" && o.grip ? [-.2, 0, .2].map(z => `<path d="M${f1(x + w - u * 1.1 + z * u * 1.4)} ${f1(y + L.rh * .3)}v${f1(L.rh * .4)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`).join("") : ""}${oneText(x + w / 2 - (k === "b" && o.grip ? u * .5 : 0), y + L.rh / 2 + f * .35, t, f, "middle", "ui", "#fff", 1, false)}`, { z:2, o:op })); };
    rib("a", L.X(0), L.a, L.y1, TWC.a, L.a * L.wd, R.labs.a); rib("b", L.X(s), L.b, L.y3, TWC.b, L.b * L.wd, R.labs.b);
    if(o.extra > 0 && s + L.b > L.N + .01){ const x = L.X(L.N), x2 = L.X(s + L.b), f = ft(.95); sp.push(rawS(key + "x", `<path d="M${f1(x)} ${f1(L.y1 - u * .2)}V${f1(L.y3 + L.rh + u * .3)}" stroke="${COL.red}" stroke-width="2.4" stroke-dasharray="6 5"/>`, { z:2, o:op * o.extra })); const t = `${R.f(R6(s + L.b - L.N))} too many`; sp.push(txS(key + "xt", Math.min((x + x2) / 2, L.X(L.M) - txW(t, f, "ui") / 2), L.y3 + L.rh + u * 1.5, t, { cls:"ui", fs:f, c:COL.red, fix:true, own:true, o:op * o.extra })); }
    if(o.cnt > 0){ const c = cntL(L, Math.round(s)), P = [[1, 0, Math.max(0, Math.min(L.a, s))], [3, m0, Math.max(m0, m1)], [2, Math.max(L.a, s), Math.min(L.N, s + L.b)], [0, s + L.b, L.N]]; if(s > L.a) P[3] = c[0] ? [0, Math.max(s + L.b, 0), L.N] : [0, 0, 0]; const f = ft(1.35), cc = { 1:TWC.ad, 2:TWC.bd, 3:"#854d0e", 0:COL.muted };
      const T = P.filter(z => c[z[0]] > 0 && z[2] > z[1]).map(z => ({ c:z[0], x:L.X((z[1] + z[2]) / 2), t:R.f(c[z[0]]) })).sort((p, q) => p.x - q.x); if(s > L.a && c[0]){ const z0 = T.find(z => z.c === 0); const l1 = s - L.a, l2 = L.N - s - L.b; if(z0){ if(l1 >= l2) z0.x = L.X(L.a + l1 / 2); if(l1 > 0 && l2 > 0){ z0.t = R.f(l1); T.push({ c:0, x:L.X(L.N - l2 / 2), t:R.f(l2), k:"z" }); z0.x = L.X(L.a + l1 / 2); } } } T.sort((p, q) => p.x - q.x);
      for(let i = 1; i < T.length; i++){ const d = (txW(T[i].t, f) + txW(T[i - 1].t, f)) / 2 + u * .5; if(T[i].x - T[i - 1].x < d) T[i].x = T[i - 1].x + d; } T.forEach(z => sp.push(txS(key + "c" + z.c + (z.k || ""), z.x, L.y4 + (o.extra ? u * .2 : 0), z.t, { fs:f, c:cc[z.c], fix:true, own:true, o:op * o.cnt }))); }
  }
  const R6 = v => Math.round(v);
  function derive1(q){ return Object.assign(crowdR(q), { q }); }
  const sEnd = R => Math.max(0, R.N - R.b), sMost = R => R.b >= R.a ? 0 : R.a - R.b, sOf = (R, m) => R.a - m;   // where the ribbon starts: least in both, most in both, and m in both
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, s = R.say, more = R.over > 0, small = R.a <= R.b, few = small ? s.A : s.B, W = bA(R.labs.A), X = bB(R.labs.B);
    add("twice", "Count the hands", `${f(R.a)} ${s.A}. ${f(R.b)} ${s.B}.`, { dur:1200, ask:more
      ? askD(`${f(R.a)} + ${f(R.b)} = ${f(R.a + R.b)}, but there ${R.P ? "is only 100%" : `are only ${kn(R.N)} ${R.ppl}`}. How can that be?`, [["Some people were counted twice", Yes(`anyone who said yes to both questions is in both counts.`)], ["Somebody counted wrong", `Both counts can be right. Nobody said that one ${R.one} gets only one yes.`], [R.P ? "Percentages can go past 100" : `${f(R.over)} more ${R.ppl} turned up`, R.P ? "A part of the crowd can’t be more than the whole crowd." : `The crowd is still ${kn(R.N)}.`]])
      : askD(`${f(R.a)} + ${f(R.b)} = ${f(R.a + R.b)}, and there are ${kn(R.N)} ${R.ppl}. So is nobody in both?`, [["We can’t tell yet", Yes("there is room for nobody in both, but that doesn’t make it true.")], [`Right: ${f(R.a + R.b)} is less than ${kn(R.N)}`, `That shows it could be nobody. Some could still have said yes twice.`], [`Right, and ${f(R.N - R.a - R.b)} weren’t asked`, `Everyone was asked. Those ${f(R.N - R.a - R.b)} could have said no twice.`]]), w:[SENT(more ? `${f(R.a)} + ${f(R.b)} = ${f(R.a + R.b)}. That is ${f(R.over)} too many.` : `${f(R.a)} + ${f(R.b)} = ${f(R.a + R.b)}. That is less than ${f(R.N)}.`, { gate:"twice" })] });
    if(q.k === "x"){
      add("x1", "Give it a letter", "The middle is a mystery, so call it ~x~.".replace(/~x~/g, LV("x")), { dur:1500, ask:askD(`${LV("x")} ${s[3]}. ${R.hm} ${s[1]}?`, [[`${f(R.a)} − ${LV("x")}`, Yes(`the ${f(R.a)} includes the ones in the middle, so take them out.`)], [`${f(R.a)}`, `That is everyone who ${R.say1.A}. ${LV("x")} of them are in the middle.`], [`${f(R.a)} + ${LV("x")}`, `The ones in the middle are already in the ${f(R.a)}.`]]), w:[SENT(`${R.hm} ${s[1]}?`, { gate:"x1" }), LINE(`${f(R.a)} − ${LV("x")}`, { gate:"x1" })] });
      add("x2", "Count everyone once", `${f(R.n[0])} ${s[0]}.`, { dur:1000, ask:askD(`Which one counts everyone exactly once?`, [[MQ(`(${f(R.a)} − ${LV("x")}) + ${LV("x")} + (${f(R.b)} − ${LV("x")}) + ${f(R.n[0])} = ${f(R.N)}`), Yes("the four groups together are the whole crowd.")], [MQ(`${f(R.a)} + ${f(R.b)} + ${f(R.n[0])} = ${f(R.N)}`), "That counts the middle twice."], [MQ(`${f(R.a)} + ${LV("x")} + ${f(R.b)} + ${f(R.n[0])} = ${f(R.N)}`), "That counts the middle three times."]]), w:[LINE(EQ(`${f(R.a)} + ${f(R.b)} + ${f(R.n[0])} − ${LV("x")} = ${f(R.N)}`), { gate:"x2" })] });
      add("x3", "Solve it", "Tidy it up, then find ~x~.".replace(/~x~/g, LV("x")), { dur:900, ask:askZ(`What is ${LV("x")}?`, [[R.m, Yes(`${f(R.a + R.b + R.n[0])} − ${f(R.N)} = ${f(R.m)}.`)], [R.over, `That leaves out the ${f(R.n[0])} outside both circles.`], [R.N - R.n[0], "That is everyone inside the circles."], [R.n[1], `That is how many ${s[1]}.`]], f), w:[LINE(EQ(`${f(R.a + R.b + R.n[0])} − ${LV("x")} = ${f(R.N)}`), { gate:"x3" }), LINE(EQ(`${LV("x")} = ${f(R.m)}`), { gate:"x3", ans:true })] });
      add("live", "Explore", "Slide the orange ribbon. Change the counts.", liveD()); return;
    }
    add("least", "The fewest", "The orange ribbon has to fit on the crowd.", { dur:900, ask:askZ("What is the fewest that could be in both?", more ? [[R.over, Yes(`${f(R.a + R.b)} − ${f(R.N)} = ${f(R.over)}. That many have to be counted twice.`)], [0, `Then we would need ${f(R.a + R.b)} ${R.P ? "of the people" : R.ppl}.`], [Math.abs(R.b - R.a), "That is the difference between the two counts."], [R.N - Math.max(R.a, R.b), `That is how many ${R.a > R.b ? s.a : s.b}.`]] : [[0, Yes("the two ribbons fit side by side with room to spare.")], [R.N - R.a - R.b, "That is how many would be in neither."], [Math.min(R.a, R.b), "That is the most, not the fewest."]], f), w:[SENT("The fewest in both?", { gate:"least" }), LINE(more ? `${f(R.a + R.b)} − ${f(R.N)} = ${f(R.over)}` : "0", { gate:"least" })] });
    add("slide", "Slide it", "Drag the orange ribbon. Find the fewest and the most that could be in both.", { dur:600, side:slideCard, sideKey:"slide", hands:true });
    add("most", "The most", "Slide it until one ribbon covers the other.", { dur:900, ask:askZ("What is the most that could be in both?", [[R.hi, Yes(`every one of the ${f(R.hi)} who ${few} would be in both.`)], [Math.max(R.a, R.b), `Only ${f(R.hi)} ${few}.`], [R.N, `Then everyone would have said yes twice.`], [Math.floor((Math.max(0, R.over) + R.hi) / 2), "It can go further: keep sliding."]], f), w:[SENT("The most in both?", { gate:"most" }), LINE(f(R.hi), { gate:"most" })] });
    add("both", "One more question", `Now we ask who said yes to both: ${R.m ? f(R.m) : "nobody"}.`, { dur:2600, ask:askZ(`${R.m ? `${f(R.m)} ${s[3]}` : `Nobody ${R.say1[3]}`}. ${R.hm} ${s[1]}?`, [[R.n[1], Yes(`${f(R.a)} − ${f(R.m)} = ${f(R.n[1])}.`)], [R.a, `That is everyone who ${R.say1.A}. ${f(R.m)} of them are in the middle.`], [R.a + R.m, `The ${f(R.m)} in the middle are already in the ${f(R.a)}.`], [R.N - R.a, `Those ${s.a}.`], [R.m, "Those are the ones in the middle."], [R.N, "That is everyone who was asked."]], f), w:[SENT(`${R.hm} ${s[1]}?`, { gate:"both" }), LINE(`${f(R.a)} − ${f(R.m)} = ${f(R.n[1])}`, { gate:"both" })] });
    add("left", "Who is left?", `The blue circle holds ${f(R.a)} and the orange one holds ${f(R.b)}.`, { dur:900, ask:askZ(`${R.hm} ${s[0]}?`, [[R.n[0], Yes(`${sumT([R.n[1], R.m, R.n[2]], f)} = ${f(R.V.or)} are inside, and ${f(R.N)} − ${f(R.V.or)} = ${f(R.n[0])}.`)], [R.N - R.a, `Those ${s.a}, but ${f(R.n[2])} of them ${s.B}.`], [R.N - R.m, "That is everyone who isn’t in the middle."], [R.N - R.b, `Those ${s.b}, but ${f(R.n[1])} of them ${s.A}.`], [R.V.or, "Those are the people inside a circle."], [R.n[0] > 1 ? R.n[0] - 1 : R.n[0] + 1, "Check the taking away."], [R.N, "That is everyone who was asked."], [0, "Then everyone would be inside a circle."]], f), w:[SENT(`${R.hm} ${s[0]}?`, { gate:"left" }), LINE(`${f(R.N)} − (${sumT([R.n[1], R.m, R.n[2]], f)}) = ${f(R.n[0])}`, { gate:"left", ans:true })] });
    add("live", "Explore", "Slide the orange ribbon. Change the counts.", liveD());
  }
  const live1 = () => { const R = S.R, o = { N:R.N, a:R.a, b:R.b }; return Object.assign({ s:R.over > 0 ? sEnd(R) : R.a, lo:R.lo, hi:R.lo, ch:null, X:Object.assign({ s:sOf(R, R.m) }, o) }, o); }, cur1 = L => curId() === "live" ? L.X : L;
  const say4 = (R, c) => [3, 1, 2, 0].map(g => `<div class="vRow${g === 3 ? " mid" : ""}"><span>${g === 3 ? "Both" : g === 1 ? `${R.labs.a} only` : g === 2 ? `${R.labs.b} only` : "Neither"}</span><span>${R.f(c[g])}</span></div>`).join("");
  const seen1 = L => { const m = ovl(L, L.s); L.lo = L.lo == null ? m : Math.min(L.lo, m); L.hi = L.hi == null ? m : Math.max(L.hi, m); };
  function slideCard(){ const L = needLive(), R = S.R; const c = cntL(L, L.s); return `${say4(R, c)}<div class="tiles">${tile("Fewest so far", L.lo == null ? "–" : R.f(L.lo))}${tile("Most so far", L.hi == null ? "–" : R.f(L.hi))}</div><div class="ovBtns">${chip("sl", -1, "◀ slide", "", L.s <= 0)}${chip("sl", 1, "slide ▶", "", L.s >= sEnd(L))}</div>${L.lo === R.lo && L.hi === R.hi ? vsay("That’s both ends. Why can’t it go any further?", "good") : ""}`; }
  const CH1 = [{ h:"Make nobody in both.", ok:L => ovl(L, L.s) === 0 }, { h:"Make nobody left over.", ok:L => cntL(L, L.s)[0] === 0 }, { h:"Make sure that someone has to be in both, wherever the ribbon goes.", ok:L => L.a + L.b > L.N }, { h:"Make one ribbon cover the other.", ok:L => ovl(L, L.s) === Math.min(L.a, L.b) }, { h:"Put as many in the middle as there are left over.", ok:L => { const c = cntL(L, L.s); return c[0] === c[3] && c[0] > 0; } }, { h:"Make it impossible to slide the orange ribbon.", ok:L => L.b === L.N, lvl:["b", "c"] }, { h:"Make all four groups the same size.", ok:L => { const c = cntL(L, L.s); return c.every(v => v === c[0]); }, lvl:["b", "c"] }];
  function live1Card(){ const L0 = needLive(), L = L0.X, R = S.R, c = cntL(L, L.s), st = L.N > 40 ? 5 : 1, d = L0.ch && L0.ch.ok(); return `${say4(R, c)}${stepr("nA", R.labs.a, R.f(L.a), L.a - st < st, L.a + st > L.N)}${stepr("nB", R.labs.b, R.f(L.b), L.b - st < st, L.b + st > L.N)}${stepr("sl", "In both", R.f(c[3]), ovl(L, L.s) <= Math.max(0, L.a + L.b - L.N), ovl(L, L.s) >= Math.min(L.a, L.b))}${chalB(L0, L0.ch && L0.ch.h, d)}`; }
  const setS = (L, s) => { L.s = clamp(Math.round(s), 0, sEnd(L)); }, setM = (L, m) => { m = clamp(m, Math.max(0, L.a + L.b - L.N), Math.min(L.a, L.b)); if(m === 0){ if(ovl(L, L.s) !== 0) setS(L, L.a); return; } setS(L, L.a - m); };
  const ACT1 = {
    sl:(L0, v) => { const L = cur1(L0), st = L.N > 40 ? 5 : 1; if(L !== L0){ let m = ovl(L, L.s) + st * +v; if(st > 1) m = Math.round(m / st) * st; setM(L, m); } else { setS(L, L.s + +v * st); seen1(L); } },
    nA:(L0, v) => { const L = L0.X, m = ovl(L, L.s); L.a += (L.N > 40 ? 5 : 1) * v; setM(L, m); }, nB:(L0, v) => { const L = L0.X, m = ovl(L, L.s); L.b += (L.N > 40 ? 5 : 1) * v; setM(L, m); }, chal:L0 => nextCh(L0, CH1.map(c => Object.assign({}, c, { ok:() => c.ok(L0.X), t:c.ok })))
  };
  const HAND1 = { at:p => { const F = G.vw && G.vw.L; if(!F) return null; const L = cur1(needLive()), x = F.X(L.s), y = F.y3; return p[0] >= x - 8 && p[0] <= x + L.b * F.wd + 8 && p[1] >= y - 14 && p[1] <= y + F.rh + 14 ? { k:"rib", x0:p[0], s0:L.s, drag:true } : null; }, down:() => true, move:(p, D, L0) => { const F = G.vw.L, L = cur1(L0); setS(L, D.s0 + (p[0] - D.x0) / F.wd); if(L === L0) seen1(L); }, up:() => {} };
  const vR = (R, L) => { const c = cntL(L, L.s); return crowdR(Object.assign({}, S.q, { N:L.N, a:L.a, b:L.b, m:c[3] })); };
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ const b = { x:u, y:0, w:G.W - 2 * u, h:G.H }; const L = lineF(b, R.N, R.a, R.b, Math.max(R.N, R.a + R.b)); lineS(sp, "l", L, R, R.a, { plain:true, band:0 }); return sp; }
    const b = roomK(k), id = idAt(k), LV1 = needLive(), ext = Math.max(R.N, R.a + R.b), live = k === S.step && liveOn(), base = () => lineF(b, R.N, R.a, R.b, ext); G.vw = live ? {} : G.vw;
    if(id === "live"){ const L = LV1.X, tall = b.h > b.w * 1.05, hh = Math.max(Math.min(u * 11.5, b.h * .44), lineF(b, L.N, L.a, L.b).H), F = lineF({ x:b.x, y:b.y, w:b.w, h:hh }, L.N, L.a, L.b), R2 = vR(R, L), b2 = { x:b.x, y:b.y + hh + u * .3, w:b.w, h:b.h - hh - u * .3 }; if(live) G.vw.L = F; lineS(sp, "l", F, R2, L.s, { cnt:1, grip:true }); twoS(sp, "v", twoP(b2, twoO(R2, null, { noT:1 })), 0, { num:numsOf(R2, ["0", "1", "2", "3"]) }); return sp; }
    if(id === "twice"){ const a = got(k, "twice"); lineS(sp, "l", base(), R, R.a, { plain:true, band:0, extra:R.over > 0 ? 1 : 0 }); return sp; }
    if(id === "least"){ const a = got(k, "least"), s = R.over > 0 ? lerp(R.a, sEnd(R), ease(seg(a, 0, .75))) : R.a; lineS(sp, "l", base(), R, s, { plain:a < .75, extra:R.over > 0 ? 1 - seg(a, .3, .7) : 0, cnt:seg(a, .75, 1), band:seg(a, .5, .8) }); return sp; }
    if(id === "slide"){ const F = base(); if(live) G.vw.L = F; lineS(sp, "l", F, R, LV1.s, { cnt:1, grip:true }); return sp; }
    if(id === "most"){ const a = got(k, "most"), s0 = LV1.s, s = lerp(s0, sMost(R), ease(seg(a, 0, .8))); lineS(sp, "l", base(), R, s, { cnt:a >= 1 ? 1 : 1 - seg(a, 0, .15) + seg(a, .85, 1), band:1 }); return sp; }
    /* from the line into the Venn */
    const F = twoP(b, twoO(R, R.N <= 40 ? R.n : null)), num = {}, e = id === "both" || id === "x1" ? G.e : 1, x = q.k === "x"; num.A = R.f(R.a); num.B = R.f(R.b);
    if(x){ const a1 = got(k, "x1"), a3 = got(k, "x3"), t = z => a3 > .5 ? R.f(z) : null; const LS = id === "x1" ? 1 - seg(e, 0, .4) : 0; if(LS > 0) lineS(sp, "l", base(), R, R.a, { plain:true, band:0, extra:R.over > 0 ? 1 : 0, o:LS }); num[3] = t(R.m) || "~x~"; if(a1 > .5) num[1] = t(R.n[1]) || `${R.f(R.a)} − ~x~`; if(a1 > .5) num[2] = t(R.n[2]) || `${R.f(R.b)} − ~x~`; if(IDX.x2 != null && k >= IDX.x2) num[0] = R.f(R.n[0]); twoS(sp, "v", F, 0, { num, o:seg(e, .35, .85), col:a3 > .5 ? { 3:COL.ans } : { 3:COL.unk, 1:COL.unk, 2:COL.unk }, no:{ 1:seg(a1, .5, 1), 2:seg(a1, .5, 1), 0:1 }, fs:a3 > .5 ? null : ft(1.45) }); return sp; }
    const sm = sOf(R, R.m), LF = base(), lo = id === "both" ? 1 - seg(e, .2, .5) : 0, a = got(k, "both"), z = got(k, "left"); if(lo > 0) lineS(sp, "l", LF, R, lerp(sMost(R), sm, ease(seg(e, 0, .3))), { o:lo, ppl:LF.ppl && !F.o.n, band:1 });
    num[3] = R.f(R.m); if(a > 0) num[1] = R.f(R.n[1]); if(id === "left") num[2] = R.f(R.n[2]); if(z > 0) num[0] = R.f(R.n[0]);
    twoS(sp, "v", F, 0, { num, o:id === "both" ? seg(e, .3, .7) : 1, no:{ 1:seg(a, .3, 1), 2:id === "left" ? 1 : 0, 0:seg(z, .3, 1) }, on:id === "both" && a > 0 ? [1] : id === "left" && z > 0 ? [0] : null, onO:id === "both" ? seg(a, 0, .6) : seg(z, 0, .6) });
    if(F.o.n){ const st = [sm + R.b, 0, R.a, sm]; pplS(sp, "lp", F, 0, R.n, { from:id === "both" && e < 1 ? (c, i) => { const g = st[c] + i; return { x:LF.X(g + .5), y:LF.y2 + LF.h / 2, h:LF.h * .95, t:late(seg(e, .15, 1), g, R.N, .35), c:gAt(LF, sMost(R), g) }; } : null }); }
    return sp;
  }

  /* ================= tab 2: two pictures ================= */
  const POSW = { 3:"Top left", 2:"Top right", 1:"Bottom left", 0:"Bottom right" };
  const derive2 = q => Object.assign(crowdR(q), { q, d:q.d || "tv", ppl:!q.pct && q.N <= 100 });
  /* the box that gets read: “yes to the second only”, or the empty group when a class has one */
  const says2 = R => { const z = R.n.indexOf(0); return z >= 0 ? z : 2; }, DO = (p, no) => p.v === "can" ? no ? "can’t" : "can" : p.v === "had" || p.v === "rode" ? no ? "didn’t" : "did" : no ? "don’t" : "do";
  function steps2(add0, q, R){
    const c2 = says2(R), nc = R.n[c2], add = mixAdd(add0, q), f = R.f, s = R.say, s1 = R.say1, tv = R.d === "tv", pic = R.ppl;
    add("sort", "Find your place", `Yes to the first question: stand in the blue circle. Yes to the second: stand in the orange one.`, { dur:900, ask:askD(`Someone ${s1[2]}. Where do they stand?`, [["In orange, outside blue", Yes("in orange for the yes, and out of blue for the no.")], ["In the middle", `The middle is for someone who ${s1[3]}.`], ["Outside both circles", `That is for someone who ${s1[0]}.`]], { ms:2400 }) });
    add("pred", "Square it up", "The blue circle becomes the left column. The orange circle becomes the top row.", { dur:700, ask:askD("Where will the people in the middle go?", [["Top left", Yes("the left column and the top row cross there."), tabPic([[0, 0]])], ["Top right", "That is in the top row, but outside the left column.", tabPic([[0, 1]])], ["Bottom left", "That is in the left column, but outside the top row.", tabPic([[1, 0]])]], { ms:3200 }), w:[SENT("Where does the middle of the Venn go?", { gate:"pred" }), LINE("Top left: yes and yes", { gate:"pred" })] });
    add("says", "Read one box", "Same people. New picture.", { dur:700, ask:askD(`What does the ${f(nc)} tell us?`, [[`${f(nc)} ${s[c2]}`, Yes("read the row, then read the column.")], [`${f(nc)} ${c2 & 2 ? s.B : s.b}`, `More than that ${DO(R.B, !(c2 & 2))}: ${f(R.n[c2 ^ 1])} of them are in the box beside it.`], [`${f(nc)} ${c2 & 1 ? s.A : s.a}`, `More than that ${DO(R.A, !(c2 & 1))}: the ${f(R.n[c2 ^ 2])} ${c2 & 2 ? "below" : "above"} are in that column as well.`]]), w:[SENT(`${f(nc)} ${s[c2]}.`, { gate:"says" })] });
    add("whole", "Find the whole circle", "The totals go around the edge.", { dur:700, ask:askZ(`${R.hm} ${s.A}?`, [[R.a, Yes(`${f(R.n[3])} + ${f(R.n[1])} = ${f(R.a)}. The whole blue circle is now a whole column.`)], [R.n[1], `That leaves out the ${f(R.n[3])} at the top of the column.`], [R.n[3], `That leaves out the ${f(R.n[1])} below them.`], [R.b, `That is the top row: how many ${s.B}.`], [R.N, "That is everyone who was asked."]], f), w:[SENT(`${R.hm} ${s.A}?`, { gate:"whole" }), LINE(`${f(R.n[3])} + ${f(R.n[1])} = ${f(R.a)}`, { gate:"whole", ans:true })] });
    if(tv) add("fill", "Table to Venn", "New numbers. Press a number in the table, then press where it goes.", { dur:900, side:fillCard, sideKey:"fill", hands:true, w:[SENT(() => { const n = Object.keys(needLive().F).length; return n || curId() === "fill" ? `${n} of the 4 are in place.` : ""; }, { live:true })] });
    else add("fill", "Venn to table", "New numbers. Press a box in the table, then type its number.", { dur:900, side:fillCard, sideKey:"fill", hands:true, w:[SENT(() => { const n = Object.keys(needLive().F).length; return n || curId() === "fill" ? `${n} of the 9 boxes are filled.` : ""; }, { live:true })] });
    add("live", "Explore", "Drag the slider. Press a group to light it up.", liveD());
  }
  /* the numbers for the hands-on step: a second crowd that answered the same questions */
  const crowd2 = q => { const r = sRng(hashS(qSig(q) + "two")), P = !!q.pct, st = q.l === "c" && !P ? 2 : 1; for(let i = 0; i < 4000; i++){ const N = P ? 100 : Math.max(16, Math.round(q.N * (.8 + r() * .5) / st) * st), g = f => Math.max(1, Math.round(N * f / st)) * st, a = g(.3 + r() * .4), b = g(.3 + r() * .4), m = g(.1 + r() * .3), n = [N - a - b + m, a - m, b - m, m], L = n.concat(a, b, N - a, N - b, N); if(n.some(v => v < 2) || new Set(L).size < 9) continue; return { th:q.th, pct:q.pct, N, a, b, m }; } return { th:q.th, pct:q.pct, N:P ? 100 : 30, a:P ? 58 : 17, b:P ? 47 : 13, m:P ? 26 : 6 }; };
  const live2 = () => ({ F:{}, sel:null, v:"", msg:"", good:0, C:crowdR(crowd2(S.q)), t:0, on:[], side:false, ch:null, hist:0 });
  const ORDT = ["3", "2", "B", "1", "0", "b", "A", "a", "N"], isFull2 = L => Object.keys(L.F).length === (S.R.d === "tv" ? 4 : 9), nmB = (R, id) => ({ 3:`${R.labs.A}, ${lcF(R.labs.B)}`, 1:`${R.labs.A}, ${lcF(R.labs.nB)}`, 2:`${R.labs.nA}, ${lcF(R.labs.B)}`, 0:`${R.labs.nA}, ${lcF(R.labs.nB)}`, A:`${R.labs.A}: total`, a:`${R.labs.nA}: total`, B:`${R.labs.B}: total`, b:`${R.labs.nB}: total`, N:"Everyone" })[id];
  function fillCard(){
    const L = needLive(), R = S.R, C = L.C, f = C.f, tv = R.d === "tv", full = isFull2(L);
    if(full) return `<div class="vSay good">${tv ? "Four numbers from the table are enough for the Venn. The other five are totals." : "Nine numbers, and the Venn only needed four."}</div><div class="ovBtns">${chip("again2", 1, "Another one", " go")}</div>`;
    if(tv) return `<div class="vHead">${L.sel == null ? "Press a number in the table" : `Where does the ${f(C.V[L.sel])} go?`}</div>${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : vsay(L.sel == null ? "Only four of them are needed." : "Press a place in the Venn.")}<div class="ovBtns">${chip("show2", 1, "Show me one")}</div>`;
    return `<div class="vHead">${L.sel == null ? "Press a box in the table" : nmB(C, L.sel)}</div>${L.sel == null ? "" : padH(L, { P:C.P })}${L.msg ? vsay(L.msg, L.good ? "good" : "bad") : ""}<div class="ovBtns">${chip("show2", 1, "Show me one")}</div>`;
  }
  /* why a number from the table can’t go in a region of the Venn */
  function why2(C, id, c){ const f = C.f, v = f(C.V[id]); if(id === "N") return `${v} is everyone.`; if(/[AaBb]/.test(id)){ const g = GRP[id]; return `${v} is a total: ${f(C.n[g[0]])} and ${f(C.n[g[1]])} together. ${g.includes(c) ? `Only some of them go here.` : `Nobody in it goes here.`}`; } return `The ${v} ${C.say[id]}.`; }
  function put2(L, c){ const C = L.C, id = L.sel, ok = String(id) === String(c); if(L.F[c]){ L.msg = "That place is taken."; L.good = 0; return; } if(ok){ L.F[c] = 1; L.sel = null; L.good = 1; L.msg = `Yes: ${C.f(C.V[c])} ${C.say[c]}.`; } else { L.good = 0; L.msg = why2(C, id, c); } }
  function type2(L){ const C = L.C, id = L.sel, v = +L.v, r = C.V[id], f = C.f; if(v === r){ L.F[id] = 1; L.good = 1; L.msg = `Yes: ${f(r)}.`; L.sel = null; const n = ORDT.find(z => !L.F[z]); L.v = ""; if(n) L.sel = n; } else { L.good = 0; const g = GRP[id], hit = Object.keys(GRP).find(z => C.V[z] === v); L.msg = g.length === 1 ? hit ? `${f(v)} is ‘${nmB(C, hit)}’.` : `Not ${f(v)}. Find the people who ${C.say[id]}.` : g.length === 2 ? `Add the two boxes: ${f(C.n[g[0]])} and ${f(C.n[g[1]])}.` : `Add up everyone.`; L.v = ""; } }
  const ACT2 = {
    show2:L => { const ids = S.R.d === "tv" ? ["3", "1", "2", "0"] : ORDT, id = L.sel != null && !L.F[L.sel] && /[0-3]/.test(L.sel) ? L.sel : ids.find(z => !L.F[z]); if(id == null) return; L.F[id] = 1; L.sel = null; L.v = ""; L.good = 1; const C = L.C, g = GRP[id]; L.msg = `${C.f(C.V[id])}: ${g.length === 1 ? C.say[id] : g.length === 2 ? `${C.f(C.n[g[0]])} + ${C.f(C.n[g[1]])}` : "everyone"}.`; },
    again2:L => { L.hist++; L.C = crowdR(crowd2(Object.assign({}, S.q, { z:L.hist }))); L.F = {}; L.sel = null; L.v = ""; L.msg = ""; }, kd:(L, v) => { if(L.sel == null) return; if(v === "ok"){ if(L.v !== "") type2(L); } else typeN(L, v); },
    sb:L => { L.side = !L.side; }, tt:(L, v) => { L.side = false; const z = +v; if(reduceMotion){ L.t = z; return; } S.run = { kind:"tt", f(dt){ L.t = clamp(L.t + (z ? 1 : -1) * dt / 2200, 0, 1); return L.t > 0 && L.t < 1; } }; wake(); }, clr2:L => { L.on = []; }, chal:L => { nextCh(L, CH2()); L.on = []; }
  };
  const TG2 = ["b", "a", "x", "or", 3, 0, 1, 2, "A", "B"], CH2 = () => { const R = S.R; return TG2.map(id => ({ h:`Light up everyone who ${R.say1[id]}.`, ok:L => sameS(L.on, ASK[id]), lvl:id === "x" || id === "or" ? ["b", "c"] : null })); }, sameS = (a, b) => a.length === b.length && b.every(c => a.includes(c));
  const setN = (R, on) => { const k = ["3", "1", "2", "0", "A", "a", "B", "b", "N", "or", "x"].find(id => sameS(on, ASK[id])); return k; };
  function live2Card(){
    const L = needLive(), R = S.R, n = L.on.reduce((a, c) => a + R.n[c], 0), id = setN(R, L.on), done = L.ch && L.ch.ok(L);
    const say = !L.on.length ? "Press a group in either picture. In the table you can press a total." : `<b>${R.f(n)}</b> ${id === "N" ? "is everyone." : id ? `${R.say[id]}.` : `${L.on.length} groups together.`}`;
    return `<div class="seg2">${["Venn", "Table"].map((t, i) => `<button type="button" class="ovChip${!L.side && Math.round(L.t) === i ? " on" : ""}" data-act="tt" data-v="${i}" aria-pressed="${!L.side && Math.round(L.t) === i}">${t}</button>`).join("")}<button type="button" class="ovChip${L.side ? " on" : ""}" data-act="sb" data-v="1" aria-pressed="${!!L.side}">Both</button></div>${vsay(say)}${L.on.length ? `<div class="ovBtns">${chip("clr2", 1, "Clear")}</div>` : ""}${chalB(L, L.ch && L.ch.h, done)}`;
  }
  /* the slider under the picture */
  const sldF = b => { const u = G.u, w = Math.min(b.w * .7, u * 22), y = b.y + b.h - u * 1.1; return { x0:b.x + (b.w - w) / 2, x1:b.x + (b.w + w) / 2, y }; };
  function sldS(sp, F, t){ const u = G.u, x = lerp(F.x0, F.x1, t), f = ft(.9); sp.push(rawS("sl", `<line x1="${f1(F.x0)}" y1="${f1(F.y)}" x2="${f1(F.x1)}" y2="${f1(F.y)}" stroke="#cbd5e1" stroke-width="${f1(u * .42)}" stroke-linecap="round"/><line x1="${f1(F.x0)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y)}" stroke="#7c3aed" stroke-width="${f1(u * .42)}" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(F.y)}" r="${f1(u * .85)}" fill="#fff" stroke="#7c3aed" stroke-width="3.4"/>`, { z:3 })); sp.push(txS("sl0", F.x0 - u * 1.4, F.y + f * .35, "Venn", { a:"end", cls:"ui", fs:f, c:COL.muted, fix:true, own:true }), txS("sl1", F.x1 + u * 1.4, F.y + f * .35, "Table", { a:"start", cls:"ui", fs:f, c:COL.muted, fix:true, own:true })); }
  const HAND2 = { at:p => { const V = G.vw; if(!V) return null; const L = needLive(), id = curId(); if(id === "live"){ if(V.sl && Math.abs(p[1] - V.sl.y) < G.u * 1.5 && p[0] > V.sl.x0 - G.u * 1.5 && p[0] < V.sl.x1 + G.u * 1.5) return { k:"sl", drag:true }; if(V.T){ const z = idAtT(V.T, p); if(z) return { k:"g", g:GRP[z] }; } if(V.F){ if(L.t >= 1 && !L.side){ const z = idAtT(V.F.T, p); return z ? { k:"g", g:GRP[z] } : null; } const c = codeP(V.F, L.side ? 0 : L.t, p); return c == null ? null : { k:"g", g:[c] }; } return null; }
      if(isFull2(L)) return null; if(V.T){ const z = idAtT(V.T, p); if(z && (S.R.d === "tv" ? true : !L.F[z])) return { k:"t", id:z }; } if(S.R.d === "tv" && L.sel != null && V.F){ const c = codeP(V.F, 0, p); return c == null ? null : { k:"v", c }; } return null; },
    down:(z, L) => { if(z.k === "sl") return true; if(z.k === "g"){ const all = z.g.every(c => L.on.includes(c)); L.on = all ? L.on.filter(c => !z.g.includes(c)) : L.on.concat(z.g.filter(c => !L.on.includes(c))); } if(z.k === "t"){ L.msg = ""; if(S.R.d === "tv" && /[0-3]/.test(z.id) && L.F[z.id]){ L.msg = "That one is in the Venn already."; L.good = 1; L.sel = null; } else { L.sel = z.id; L.v = ""; } } if(z.k === "v") put2(L, z.c); return false; },
    move:(p, D, L) => { const F = G.vw.sl; L.t = clamp((p[0] - F.x0) / (F.x1 - F.x0), 0, 1); L.side = false; }, up:() => { const L = needLive(); if(L.t < .06) L.t = 0; if(L.t > .94) L.t = 1; } };
  function scene2(k){
    const sp = [], u = G.u, R = S.R, all = ["0", "1", "2", "3", "A", "B", "a", "b", "N"];
    if(G.card){ const [x, y] = halves({ x:u, y:0, w:G.W - 2 * u, h:G.H }, .5), O = twoO(R); twoS(sp, "v", twoP(x, O), 0, {}); tabS(sp, "t", tabP({ x:y.x, y:y.y + 4, w:y.w, h:y.h - 8 }, { R:[O.B, O.nB], C:[O.A, O.nA], noTot:true }), { tint:true }); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(), O = twoO(R, R.ppl ? R.n : null); if(live) G.vw = {};
    if(id === "fill" || id === "live" && L.side){
      const C = id === "fill" ? L.C : R, [x, y] = halves(b), O2 = twoO(C, null, { noT:id === "fill" }), F = twoP(under(x), O2), T = tabP(under(y), { R:[O2.B, O2.nB], C:[O2.A, O2.nA] }), tv = R.d === "tv"; if(live) G.vw = { F, T }; tit2(sp, F, T, "Venn", "Table");
      if(id === "live"){ twoS(sp, "v", F, 0, { num:numsOf(C, ["0", "1", "2", "3", "A", "B"]), on:L.on }); tabS(sp, "t", T, { tint:true, val:(i, j) => ({ h:C.f(C.V[ORDT[i * 3 + j]]), f:grpAt(i, j).every(c => L.on.includes(c)) && L.on.length ? "#fef08a" : null }) }); return sp; }
      const num = {}; [0, 1, 2, 3].forEach(c => { num[c] = !tv || L.F[c] ? C.f(C.V[c]) : ""; }); twoS(sp, "v", F, 0, { num, col:tv ? { 0:COL.ans, 1:COL.ans, 2:COL.ans, 3:COL.ans } : {} });
      if(tv) [0, 1, 2, 3].forEach(c => { if(!L.F[c]){ const q = F.V.num[c], w = u * 2.4, h = u * 1.7; sp.push(rawS("sk" + c, `<rect x="${f1(q[0] - w / 2)}" y="${f1(q[1] - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .35)}" fill="#fff" stroke="${L.sel != null ? "#ca8a04" : "#94a3b8"}" stroke-width="2" stroke-dasharray="5 4"/>`, { z:2 })); } });
      tabS(sp, "t", T, { tint:true, val:(i, j) => { const z = ORDT[i * 3 + j], got1 = !!L.F[z], sel = L.sel === z; if(tv) return { h:C.f(C.V[z]), c:got1 ? COL.ans : null, f:sel ? "#fef9c3" : got1 ? "#dcfce7" : null, st:sel ? "#ca8a04" : null }; return got1 ? { h:C.f(C.V[z]), c:COL.ans, f:"#dcfce7" } : { h:"?", c:COL.soft, f:sel ? "#fef9c3" : "#fff", st:sel ? "#ca8a04" : null, sw:3 }; } }); return sp;
    }
    if(id === "live"){ const sl = sldF(b), F = twoP({ x:b.x, y:b.y, w:b.w, h:b.h - u * 2.6 }, O); if(live) G.vw = { F, sl }; twoS(sp, "v", F, L.t, { num:numsOf(R, all), on:L.on }); if(F.o.n) pplS(sp, "vp", F, L.t, R.n, { dim:L.on.length ? L.on : null }); sldS(sp, sl, L.t); return sp; }
    const F = twoP(b, O), a1 = got(k, "sort"), a2 = got(k, "pred"), aw = got(k, "whole"), as = got(k, "says"), t = id === "sort" ? 0 : a2, nums = numsOf(R, ["0", "1", "2", "3"]);
    if(id === "whole" && aw > 0) Object.assign(nums, numsOf(R, all)); 
    const on = id === "sort" && a1 >= 1 ? [2] : id === "says" ? [says2(R)] : id === "whole" && aw > 0 ? [1, 3] : id === "pred" && a2 > 0 ? [3] : null, no = { 0:seg(a1, .8, 1), 1:seg(a1, .8, 1), 2:seg(a1, .8, 1), 3:seg(a1, .8, 1) };
    twoS(sp, "v", F, t, { num:nums, on, onO:id === "whole" ? aw : id === "pred" ? seg(a2, 0, .2) : 1, no, o:id === "sort" ? seg(a1, 0, .3) : 1, tots:id === "whole" ? aw : 0 });
    if(F.o.n) pplS(sp, "vp", F, t, R.n, { from:id === "sort" && a1 < 1 ? millF(F, R, a1) : null }); else if(id === "sort" && a1 <= 0) sp.push(txS("wait", b.x + b.w / 2, b.y + b.h / 2, R.who === "100%" ? "Everyone has answered" : `${R.who} have answered`, { cls:"ui", fs:ft(1.25), c:COL.muted, fix:true, own:true }));
    return sp;
  }
  /* before they are sorted: a crowd in no order at all */
  const MILL = new Map();
  function millF(F, R, a){
    const key = qKey + "|" + [F.V.box.x, F.V.box.y, F.V.box.w, F.V.p].map(v => v.toFixed(1)).join(); let P = MILL.get(key);
    if(!P){ const b = F.V.box, N = R.N, r = sRng(hashS(qSig(S.q))), B = blockIn({ x:b.x + 6, y:b.y + 6, w:b.w - 12, h:b.h - 12 }, N, {}), h = Math.min(F.V.p, B.p * .92), S0 = mixR(r, [...Array(N).keys()]).map(i => { const z = seat(B, i); return [z.x + (r() - .5) * (B.p - h * MANW) * .8, z.y + (r() - .5) * (B.p - h) * .8]; }); let n = 0; P = {}; [0, 1, 2, 3].forEach(c => { P[c] = []; for(let i = 0; i < R.n[c]; i++) P[c].push({ x:S0[n][0], y:S0[n++][1], h:h * .95 }); }); if(MILL.size > 20) MILL.clear(); MILL.set(key, P); }
    return (c, i) => Object.assign({}, P[c][i], { t:late(a, i, R.n[c], .35) });
  }

  /* ================= tab 3: fewest clues ================= */
  /* a board of covered boxes. Each box counts some of the groups; vec says which. Some boxes together settle another one when its groups can be made by adding and taking away theirs */
  function bdOf(q){
    const P = !!q.pct, f = v => P ? `${vs(v)}%` : kn(v);
    if(q.v === "v"){
      const R = crowdR(q), ids = ["3", "1", "2", "0", "A", "B", "N"], vec = {}, val = {}; ids.forEach(id => { vec[id] = [0, 1, 2, 3].map(c => GRP[id].includes(c) ? 1 : 0); val[id] = R.V[id]; }); const A = R.labs.A, B = R.labs.B;
      return { v:"v", R, P, f, ids, vec, val, g:4, who:R.ppl, name:id => ({ 3:"The middle", 1:`${A} only`, 2:`${B} only`, 0:"Outside both", A:`The whole ‘${A}’ circle`, B:`The whole ‘${B}’ circle`, N:"Everyone" })[id], lines:[{ t:"A", p:["1", "3"], w:"the blue circle" }, { t:"B", p:["2", "3"], w:"the orange circle" }, { t:"N", p:["1", "3", "2", "0"], w:"the four groups" }, { t:"N", p:["A", "2", "0"], w:"the blue circle and what is left" }, { t:"N", p:["B", "1", "0"], w:"the orange circle and what is left" }] };
    }
    let M, Rw, Cw, R; if(q.v === "r"){ const A = PR[q.th[0]]; M = q.M; Rw = [A.lab, A.no]; Cw = CTS[q.ct]; } else { R = crowdR(q); M = [[R.n[3], R.n[2]], [R.n[1], R.n[0]]]; Rw = [R.labs.B, R.labs.nB]; Cw = [R.labs.A, R.labs.nA]; }
    const nr = M.length, nc = M[0].length, ids = [], vec = {}, val = {}; for(let i = 0; i <= nr; i++) for(let j = 0; j <= nc; j++){ const id = `${i}_${j}`, w = []; let s = 0; for(let a = 0; a < nr; a++) for(let b = 0; b < nc; b++){ const on = (i === nr || i === a) && (j === nc || j === b); w.push(on ? 1 : 0); if(on) s += M[a][b]; } ids.push(id); vec[id] = w; val[id] = s; }
    const J = [...Array(nc).keys()], I = [...Array(nr).keys()], lines = []; for(let i = 0; i <= nr; i++) lines.push({ t:`${i}_${nc}`, p:J.map(j => `${i}_${j}`), w:i === nr ? "the bottom row" : `the ‘${Rw[i]}’ row` }); for(let j = 0; j <= nc; j++) lines.push({ t:`${nr}_${j}`, p:I.map(i => `${i}_${j}`), w:j === nc ? "the last column" : `the ‘${Cw[j]}’ column` });
    return { v:q.v, R, P, f, ids, vec, val, g:nr * nc, M, nr, nc, Rw, Cw, tint:q.v !== "r", who:"people", name:id => { const [i, j] = id.split("_").map(Number); return i === nr && j === nc ? "Everyone" : i === nr ? `${Cw[j]}: total` : j === nc ? `${Rw[i]}: total` : q.v === "r" ? `${Rw[i]}, ${lcF(Cw[j])}` : `${Cw[j]}, ${lcF(Rw[i])}`; }, lines };
  }
  const redV = (B, v) => { v = v.slice(); B.forEach(([p, b]) => { const f = v[p]; if(Math.abs(f) > 1e-9) for(let i = 0; i < v.length; i++) v[i] -= f * b[i]; }); return v; }, basV = L => { const B = []; L.forEach(w => { const v = redV(B, w), p = v.findIndex(x => Math.abs(x) > 1e-9); if(p < 0) return; const d = v[p]; B.push([p, v.map(x => x / d)]); }); return B; };
  /* the boxes that can be worked out from the ones in K */
  const freeB = (D, K) => { const B = basV(K.map(id => D.vec[id])); return D.ids.filter(id => !K.includes(id) && redV(B, D.vec[id]).every(x => Math.abs(x) < 1e-9)); }, rankB = (D, K) => basV(K.map(id => D.vec[id])).length;
  /* one line that is missing only this box: “17 − 9 = 8” */
  function howB(D, K, id){
    const f = D.f, val = z => f(D.val[z]); for(const l of D.lines){ const all = l.p.concat(l.t); if(!all.includes(id) || all.some(z => z !== id && !K.includes(z))) continue; return { w:l.w, s:l.t === id ? `${l.p.map(val).join(" + ")} = ${val(id)}` : `${val(l.t)} − ${l.p.filter(z => z !== id).map(val).join(" − ")} = ${val(id)}` }; }
    if(D.v === "v"){ const has = z => K.includes(z); if(id === "3" && ["A", "B", "N", "0"].every(has)) return { w:"both circles: the middle is counted twice", s:`${val("A")} + ${val("B")} + ${val("0")} − ${val("N")} = ${val("3")}` }; if(id === "0" && ["A", "B", "N", "3"].every(has)) return { w:"both circles: the middle is counted twice", s:`${val("N")} − (${val("A")} + ${val("B")} − ${val("3")}) = ${val("0")}` }; if(id === "N" && ["A", "B", "0", "3"].every(has)) return { w:"both circles: the middle is counted twice", s:`${val("A")} + ${val("B")} − ${val("3")} + ${val("0")} = ${val("N")}` }; }
    return null;
  }
  const easyB = (D, K) => { const F = freeB(D, K); const id = F.find(z => howB(D, K, z)); return id == null ? null : { id, h:howB(D, K, id) }; };
  const newP = (D, two) => ({ D, op:{}, cost:0, bad:0, sel:null, v:"", msg:"", good:0, two:!!two, turn:0, pts:[0, 0], log:[] });
  const known3 = P => Object.keys(P.op), done3 = P => known3(P).length === P.D.ids.length, paid = n => `$${n}`;
  const derive3 = q => { const D = bdOf(q), r = sRng(hashS(qSig(q))); /* the first example: two boxes on one line are open */
    const L0 = D.v === "v" ? [{ k:["B", "3"], f:"2" }, { k:["A", "3"], f:"1" }] : D.lines.filter(l => l.p.length === 2 || D.v === "r").slice(0, D.v === "r" ? 2 : 4).map(l => { const all = l.p.concat(l.t), f = l.p[Math.floor(r() * l.p.length)]; return { k:all.filter(z => z !== f), f }; }), z = L0[Math.floor(r() * L0.length)], rest = mixR(r, D.ids.filter(id => !z.k.includes(id) && id !== z.f && !freeB(D, z.k).includes(id))); return Object.assign({ q, D, ex:z, no:rest.slice(0, 2) }, D.R || {}); };
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), D = R.D, nB = D.ids.length, g = D.g, pic = D.v === "v" ? "Venn" : "table", W = { a:String(g - 1), b:String(g), c:String(g + 2) };
    add("call", "Call it", `Every number in this ${pic} is covered. Opening a box costs $1 of play money. Working one out is free.`, { dur:900, ask:{ q:`How many of the ${nB} boxes will you have to open?`, opts:[["a", W.a], ["b", W.b], ["c", W.c]], ok:"b", hold:true, keep:true, words:W } });
    const how = howB(D, R.ex.k, R.ex.f), LB = [R.ex.f, ...R.no], ltr = mixR(sRng(hashS(qSig(q) + "l")), LB.slice()); R.ltr = {}; ltr.forEach((id, i) => { R.ltr[id] = "PQR"[i]; });
    add("line", "Something for nothing", `${uw(wN(R.ex.k.length))} boxes are open.`, { dur:900, ask:askD("Which box can we fill in without paying?", [[`Box ${R.ltr[R.ex.f]}`, Yes(`look along ${how.w}: ${how.s}.`)], ...R.no.map(id => [`Box ${R.ltr[id]}`, D.v === "v" ? "Every sum that uses it has another box missing." : "Its row and its column each have another box missing."])]), w:[SENT(`Box ${R.ltr[R.ex.f]} is free.`, { gate:"line" }), LINE(how.s, { gate:"line" })] });
    add("play", "Fill the lot", `Press a box. Type its number if you can work it out, or pay $1 to open it.`, { dur:900, side:play3Card, sideKey:"play", hands:true, w:[SENT(() => { const P = needLive().P; return done3(P) ? `Finished for ${paid(P.cost)}.` : P.cost || curId() === "play" ? `${paid(P.cost)} so far.` : ""; }, { live:true })] });
    add("why", "What is the fewest?", "", { dur:700, back:calledBack("call", W, "b"), tipNow:() => told("why") ? `${uw(wN(g))} is enough if none of them is wasted.${callV3(W)}` : `Think about how many groups of ${D.who} there are.`, tip:`${uw(wN(g))} is enough if none of them is wasted. You said ${W.a}, and you paid $12.`, ask:askD(`Why can’t it be done with fewer than ${wN(g)}?`, [[`There are ${wN(g)} groups, and we don’t know how big any of them is`, Yes(`${wN(g)} unknown numbers need ${wN(g)} facts.`)], [`There are ${wN(nB)} boxes, and ${wN(g - 1)} is less than half`, `It isn’t about half. Each box we open tells us one thing.`], ["It can, if you are lucky", `Try any ${wN(g - 1)}. Something is always still hidden.`]]), w:[SENT(`${uw(wN(g))} groups, so ${wN(g)} clues.`, { gate:"why", ans:true })] });
    if(D.v !== "v"){ const S3 = R.sets = sets3(D, q), pc = L => tabPic(L.map(id => id.split("_").map(Number)), { nr:D.nr, nc:D.nc, tot:true, plain:true, dot:true, f:"#ffedd5" }); add("which", "Spend it well", `Each picture shows ${wN(g)} boxes to open.`, { dur:700, ask:askD(`Which ${wN(g)} are enough to find the rest?`, S3.map((z, i) => ["ABC"[i], i ? z.t ? "The two row totals add to everyone. With one column total, the other one was free." : `${uw(z.w)} has every box open. The last one was free, so $1 is wasted.` : Yes(`none of the ${wN(g)} could be worked out from the others.`), pc(z.k)])), w:[SENT("Never open a box that you could work out.", { gate:"which", ans:true })] }); }
    add("live", "Explore", "A new board every time. Play it alone, or two teams take turns.", liveD());
  }
  const callV3 = W => { const v = S.votes.call, P = needLive().P; return v == null ? "" : ` You said ${W[v]}${done3(P) ? `, and you paid ${paid(P.cost)}` : ""}.`; };
  /* three ways to spend the money: one that works, and two that waste a clue */
  function sets3(D, q){
    const r = sRng(hashS(qSig(q) + "s")), g = D.g, full = k => D.lines.find(l => l.p.concat(l.t).every(z => k.includes(z))), out = [], used = new Set(); let good = null; if(D.v === "t" && q.l !== "a") out.push({ k:["0_2", "1_2", "2_0", "2_1"], t:1, w:"totals" });
    for(let i = 0; i < 4000 && (!good || out.length < 2); i++){ const k = mixR(r, D.ids).slice(0, g), key = k.slice().sort().join(); if(used.has(key)) continue; const rk = rankB(D, k), l = full(k); if(!good && rk === g && k.some(z => /^\d_\d$/.test(z) && (z.startsWith(`${D.nr}_`) || z.endsWith(`_${D.nc}`)))){ good = { k }; used.add(key); } else if(out.length < 2 && l && !out.some(z => z.w === l.w)){ out.push({ k, w:l.w }); used.add(key); } } return [good, ...out];
  }
  const live3 = () => ({ P:newP(S.R.D), P2:null, two:false, ch:null });
  const cur3 = L => curId() === "live" ? L.P2 || (L.P2 = newP(bdOf(gen(3, S.set.lvl)), L.two)) : L.P;
  function score3(P){ return P.two ? `<div class="tiles">${tile("Team Blue", paid(P.pts[0]), P.turn === 0 && !done3(P) ? "cStep" : "")}${tile("Team Orange", paid(P.pts[1]), P.turn === 1 && !done3(P) ? "cStep" : "")}</div>` : `<div class="tiles">${tile("Paid", paid(P.cost))}${tile("Still covered", P.D.ids.length - known3(P).length)}</div>`; }
  function play3Card(){ return card3(needLive().P, false); }
  function card3(P, live){
    const D = P.D, full = done3(P); let h = score3(P);
    if(full){ const best = D.g; h += vsay(P.two ? P.pts[0] === P.pts[1] ? "A draw. Which box should nobody have opened?" : `Team ${P.pts[0] > P.pts[1] ? "Blue" : "Orange"} wins. Where did the money change hands?` : P.cost <= best ? `${paid(P.cost)}: nobody can do it for less.` : `${paid(P.cost)}. It can be done for ${paid(best)}. Which $1 was wasted?`, P.two || P.cost <= best ? "good" : ""); return h + `<div class="ovBtns">${chip("re3", 1, "Same board again")}${live ? chip("nb3", 1, "New board", " go") : ""}</div>` + (live ? modes3(P) : ""); }
    const who = P.two ? `<b class="${P.turn ? "c2" : "c1"}">Team ${P.turn ? "Orange" : "Blue"}</b>: ` : "";
    h += `<div class="vHead">${who}${P.sel == null ? P.two ? "work out all you can, then open one" : "Press a box" : D.name(P.sel)}</div>`; if(P.sel != null) h += padH(P, { P:D.P }) + `<div class="ovBtns">${chip("op3", 1, P.two ? "Open it: end of turn" : "Open it for $1")}</div>`;
    if(P.msg) h += vsay(P.msg, P.good ? "good" : "bad"); h += P.sel == null ? `<div class="ovBtns">${chip("hint3", 1, "Is one free?")}</div>` : ""; return h + (live && P.sel == null ? modes3(P) : "");
  }
  const modes3 = P => `<div class="seg2 tw"><button type="button" class="ovChip${P.two ? "" : " on"}" data-act="md3" data-v="1" aria-pressed="${!P.two}">One team</button><button type="button" class="ovChip${P.two ? " on" : ""}" data-act="md3" data-v="2" aria-pressed="${P.two}">Two teams</button></div>`;
  const live3Card = () => card3(cur3(needLive()), true);
  function check3(P){
    const D = P.D, id = P.sel, v = +P.v, K = known3(P), can = freeB(D, K).includes(id); if(P.v === "") return;
    if(v === D.val[id] && can){ const h = howB(D, K, id); P.op[id] = 2; P.good = 1; P.msg = h ? `Yes: ${h.s}.` : `Yes: ${D.f(v)}.`; if(P.two){ P.pts[P.turn]++; P.msg += " That’s $1."; } P.sel = null; P.v = ""; return; }
    P.v = ""; P.good = 0; P.bad++; if(!P.two) P.cost++; const pen = P.two ? " The turn passes over." : " That costs $1."; P.msg = (can ? `Not ${D.f(v)}. Look for a line with only this box missing.` : `We can’t know that one yet.`) + pen; if(P.two){ P.turn = 1 - P.turn; P.sel = null; }
  }
  const ACT3 = {
    kd:(L, v) => { const P = cur3(L); if(P.sel == null) return; if(v === "ok") check3(P); else typeN(P, v); },
    op3:L => { const P = cur3(L), D = P.D, id = P.sel; if(id == null) return; const free = freeB(D, known3(P)).includes(id); P.op[id] = 1; P.cost++; P.log.push(id); P.sel = null; P.v = ""; P.good = free ? 0 : 1; P.msg = free ? P.two ? `${D.f(D.val[id])}. That one could have been worked out for $1.` : `${D.f(D.val[id])}. That one was free: it could have been worked out.` : `${D.name(id)}: ${D.f(D.val[id])}.`; if(P.two) P.turn = 1 - P.turn; },
    hint3:L => { const P = cur3(L), D = P.D, K = known3(P), e = easyB(D, K); P.good = 1; P.msg = !e ? freeB(D, K).length ? "Yes, but it takes more than one step." : "No. The next one has to be opened." : S.set.lvl === "a" ? `Yes. Look along ${e.h.w}.` : "Yes, there is one."; },
    re3:L => { const P = cur3(L), N = newP(P.D, P.two); if(curId() === "live") L.P2 = N; else L.P = N; }, nb3:L => { L.P2 = newP(bdOf(gen(3, S.set.lvl)), L.two); }, md3:(L, v) => { L.two = v === "2"; L.P2 = newP(L.P2 ? L.P2.D : bdOf(gen(3, S.set.lvl)), L.two); }
  };
  const HAND3 = { at:p => { const L = needLive(), P = cur3(L), V = G.vw; if(!V || !V.hit || done3(P)) return null; const id = V.hit(p); return id == null || P.op[id] ? null : { k:"bx", id }; }, down:(z, L) => { const P = cur3(L); P.sel = P.sel === z.id ? null : z.id; P.v = ""; P.msg = ""; return false; }, move:() => {}, up:() => {} };
  /* the board: st(id) = { h, c, f, st } for each box */
  function drawB(sp, D, b, st){
    const u = G.u; if(D.v === "v"){
      const R = D.R, F = twoP({ x:b.x, y:b.y, w:b.w, h:b.h - u * .7 }, twoO(R, null, { N:"" })); twoS(sp, "v", F, 0, { num:{ A:"", B:"" } });
      const bx = {}; ["0", "1", "2", "3"].forEach(id => { const q = F.V.num[id], w = Math.min(u * 3.6, F.V.r * .74), h = u * 2.5; bx[id] = { x:q[0] - w / 2, y:q[1] - h / 2, w, h }; }); ["A", "B"].forEach((id, i) => { const p = F.V.pills[i], h = Math.max(p.h, u * 1.75); bx[id] = { x:p.tx - p.tw / 2, y:p.y - h / 2, w:p.tw, h }; }); const nb = F.V.box, f = ft(.92), wT = txW("Everyone", f, "ui"), hN = u * 2, yN = nb.y + nb.h; bx[0].x = nb.x + nb.w - bx[0].w - u * .5; bx[0].y = nb.y + nb.h - bx[0].h - u * .5; bx.N = { x:nb.x + u * 1.3 + wT + u * .5, y:yN - hN / 2, w:u * 3.4, h:hN };
      sp.push(rawS("evb", rrH({ x:nb.x + u * .8, y:yN - hN / 2, w:wT + u * 4.9, h:hN, rx:u * .45 }, `fill="#fff" stroke="#94a3b8" stroke-width="2"`) + oneText(nb.x + u * 1.3 + wT / 2, yN + f * .35, "Everyone", f, "middle", "ui", COL.line, 1, false), { z:1 }));
      D.ids.forEach(id => { const z = st(id); numS(sp, "bx" + id, bx[id], Object.assign({ fs:Math.min(ft(/[ABN]/.test(id) ? 1.15 : 1.45), bx[id].h * .66, bx[id].w * (D.P ? .36 : .44)) }, z, z.st || /[ABN]/.test(id) ? {} : { st:"#94a3b8", sw:1.6 })); });
      return { hit:p => { for(const id of ["A", "B", "N"]) if(inR(bx[id], p, 5)) return id; for(const id of ["3", "1", "2", "0"]) if(inR(bx[id], p, 4)) return id; const c = codeP(F, 0, p); return c == null ? null : String(c); }, bx };
    }
    const T = tabP(b, { R:D.Rw, C:D.Cw, big:D.v === "r" ? 6.6 : 8.4 }); tabS(sp, "t", T, { tint:D.tint, val:(i, j) => st(`${i}_${j}`) }); return { hit:p => { const z = hitTab(T, p); return z ? `${z[0]}_${z[1]}` : null; }, T };
  }
  const COVER = { h:"?", c:"#64748b", f:"#dbe3ee" }, OPENB = { f:"#ffedd5", c:"#9a3412" }, FREEB = { f:"#dcfce7", c:"#166534" };
  const st3 = P => id => { const o = P.op[id], D = P.D, s = P.sel === id; return o ? Object.assign({ h:D.f(D.val[id]) }, o === 1 ? OPENB : FREEB) : Object.assign({}, COVER, s ? { f:"#fef9c3", st:"#ca8a04", sw:3 } : {}); };
  function scene3(k){
    const sp = [], u = G.u, R = S.R, D = R.D; if(G.card){ drawB(sp, D, { x:u * 2, y:2, w:G.W - 4 * u, h:G.H - 4 }, () => COVER); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(); if(live) G.vw = {};
    if(id === "play" || id === "live"){ const P = id === "play" ? L.P : cur3(L), V = drawB(sp, P.D, b, st3(P)); if(live) G.vw = V; return sp; }
    if(id === "line"){ const a = got(k, "line"); drawB(sp, D, b, z => R.ex.k.includes(z) ? Object.assign({ h:D.f(D.val[z]) }, OPENB) : R.ltr[z] ? z === R.ex.f && a > .5 ? Object.assign({ h:D.f(D.val[z]) }, FREEB) : { h:R.ltr[z], c:COL.times, f:"#ede9fe" } : COVER); return sp; }
    if(id === "call"){ drawB(sp, D, b, () => COVER); return sp; }
    drawB(sp, D, b, st3(done3(L.P) ? L.P : { op:D.ids.reduce((m, z) => { m[z] = 2; return m; }, {}), D })); return sp;
  }

  /* ================= tab 4: which is quicker? ================= */
  const VN4 = ["3", "1", "2", "0", "N"], TN4 = ["3", "2", "B", "1", "0", "b", "A", "a", "N"], vec4 = id => [0, 1, 2, 3].map(c => GRP[id].includes(c) ? 1 : 0), tot4 = S0 => S0.reduce((v, [id, s]) => v.map((x, i) => x + s * vec4(id)[i]), [0, 0, 0, 0]);
  /* the fewest numbers that make a group, on one picture; only sums that count each person once or not at all */
  const BEST4 = {}; function best4(pic, id){
    const key = pic + id; if(BEST4[key]) return BEST4[key]; const ids = pic === "v" ? VN4 : TN4, want = [0, 1, 2, 3].map(c => ASK[id].includes(c) ? 1 : 0), eq = S0 => tot4(S0).every((x, i) => x === want[i]), out = []; const go = (from, S0, n) => { if(S0.length === n){ if(S0[0] && eq(S0)) out.push(S0); return; } for(let i = from; i < ids.length; i++) for(const s of [1, -1]) go(i + 1, S0.concat([[ids[i], s]]), n); };
    for(let n = 1; n <= 4 && !out.length; n++) go(0, [], n); out.forEach(o => o.sort((a, b) => b[1] - a[1])); out.sort((a, b) => a.filter(z => z[1] < 0).length - b.filter(z => z[1] < 0).length); return BEST4[key] = out;
  }
  const line4 = (R, S0) => S0.map(([id, s], i) => (i ? s < 0 ? " − " : " + " : s < 0 ? "−" : "") + R.f(R.V[id])).join(""), nm4 = n => `${wN(n)} number${n === 1 ? "" : "s"}`;
  const derive4 = q => Object.assign(crowdR(q), { q });
  const wrong4 = (R, id) => { const f = R.f, s = R.say, n = R.n; return { A:[[n[1], `That leaves out the ${f(n[3])} in the middle.`], [R.N - R.a, `Those ${s.a}.`], [n[3], `That leaves out the ${f(n[1])} who ${s[1]}.`]], B:[[n[2], `That leaves out the ${f(n[3])} in the middle.`], [R.N - R.b, `Those ${s.b}.`], [n[3], `That leaves out the ${f(n[2])} who ${s[2]}.`]], a:[[n[0], `That leaves out the ${f(n[2])} who ${s[2]}.`], [R.a, `Those ${s.A}.`], [n[2], `That leaves out the ${f(n[0])} outside both circles.`]], b:[[n[0], `That leaves out the ${f(n[1])} who ${s[1]}.`], [R.b, `Those ${s.B}.`], [n[1], `That leaves out the ${f(n[0])} outside both circles.`]], or:[[R.a + R.b, "That counts the people in the middle twice."], [n[1] + n[2], `That leaves out the ${f(n[3])} in the middle. They count too.`], [n[3], "That is only the people in the middle."]], x:[[R.V.or, `That includes the ${f(n[3])} in the middle, who said yes twice.`], [R.a + R.b, "That counts the people in the middle twice, and we don’t want them at all."], [n[3], "Those are the ones we don’t want."]] }[id].concat([[R.N, "That is everyone who was asked."]]); };
  const how4 = (R, id) => { const v = best4("v", id)[0], t = best4("t", id)[0], nv = v.length, nt = t.length, sm = (z, S0) => S0.length === 1 ? `just the ${line4(R, S0)}` : line4(R, S0); return nv === nt ? `${uw(nm4(nv))} on either picture: ${line4(R, v)}.` : `Table: ${nm4(nt)}, ${sm(0, t)}. Venn: ${nm4(nv)}, ${line4(R, v)}.`; };
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, s = R.say, W = { a:"the Venn", b:"the table", c:"it depends" }, [r1, r2] = q.r, P = q.p, col = 2;
    add("call", "Pick a side", "Both pictures hold the same people. The picture that needs fewer numbers wins.", { dur:900, ask:{ q:"Which picture will be quicker to read?", opts:[["a", "The Venn"], ["b", "The table"], ["c", "It depends on the question"]], ok:"c", hold:true, keep:true, words:W } });
    [["r1", r1, "Round one"], ["r2", r2, "Round two"]].forEach(([id, g, t]) => add(id, t, "", { dur:700, tipNow:() => told(id) ? how4(R, g) : "Read it from whichever picture you like.", tip:how4(R, g), ask:askZ(`${R.hm} ${s[g]}?`, [[R.V[g], Yes(g === "or" ? `${f(R.n[1])} + ${f(R.n[3])} + ${f(R.n[2])} = ${f(R.V.or)}. Quicker: ${f(R.N)} − ${f(R.n[0])}.` : `${line4(R, best4("v", g)[0])} = ${f(R.V[g])}.`.replace(/^([\d,.%\u202f]+) = \1\.$/, "$1."))], ...wrong4(R, g)], f), w:[SENT(`${R.hm} ${s[g]}?`, { gate:id }), LINE(`${line4(R, best4("v", g)[0])} = ${f(R.V[g])}`.replace(/^([\d,.%\u202f]+) = \1$/, "$1"), { gate:id })] }));
    add("race", "The race", "Press the numbers you need. Use − to take one away.", { dur:700, side:race4Card, sideKey:"race", hands:true, w:[SENT(() => { const L = needLive().Q; return L.pts.v || L.pts.t || curId() === "race" ? `Venn ${L.pts.v}, table ${L.pts.t}.` : ""; }, { live:true })] });
    const c = rat(R.V[P], R.N), bot = [3, 0, 1, 2].includes(P) ? P === 3 ? R.a : P === 1 ? R.a : P === 2 ? R.b : R.N - R.a : P === "or" ? R.a + R.b : R.V.or, w2 = [0, 1, 2, 3].includes(P) ? `That is a share of ${f(bot)}, not of everyone.` : P === "or" ? "The bottom should be everyone, counted once." : "The bottom should be everyone, not only the people inside the circles.";
    add("chance", "Pick one person", `One ${R.one} is picked at random from ${R.P ? "the whole crowd" : `all ${kn(R.N)}`}.`, { dur:700, ask:R.P ? askD(`What is the chance that they ${s[P]}?`, [[f(R.V[P]), Yes(`${f(R.V[P])} of the crowd is a chance of ${f(R.V[P])}.`)], ...wrong4(R, P).filter(z => z[0] !== R.V[P] && z[0] <= 100).slice(0, 2).map(z => [f(z[0]), z[1]])]) : askD(`What is the chance that they ${s[P]}?`, [[FR(R.V[P], R.N), Yes(`${f(R.V[P])} out of ${f(R.N)}${eqv4(c, R) ? `, which is ${eqv4(c, R)}` : ""}.`)], bot !== R.N && bot > R.V[P] ? [FR(R.V[P], bot), w2] : null, [FR(R.V[P], R.N - R.V[P]), "That compares them with everyone else. A chance compares them with the whole crowd."], [FR(1, 4), "There are four groups, but they aren’t the same size."]]), w:[SENT(`The chance that they ${s[P]}?`, { gate:"chance" }), LINE(R.P ? f(R.V[P]) : `${FR(R.V[P], R.N)}${eqv4(c, R) ? ` = ${eqv4(c, R)}` : ""}`, { gate:"chance", ans:true })] });
    add("why", "Which one for the job?", "", { dur:900, back:calledBack("call", W, "c"), tipNow:() => told("why") ? `A table can have as many columns as it needs.${verdict("call", W, "c")}` : "A circle only knows two answers: in or out.", tip:`A table can have as many columns as it needs. You said it depends. Look again.`, ask:askD("Which of these needs a table, not two circles?", [[`${R.labs.A} or not, by age: under 12, 12 to 17, 18 and over`, Yes("age has three answers here, and a circle can only say in or out.")], [`${R.labs.A} or not, ${lcF(R.labs.B)} or not`, "That is two yes or no questions: one circle for each."], [`${R.labs.A} or not, under 12 or not`, "‘Under 12’ is a yes or no question, so a circle can show it."]]) });
    add("live", "Explore", "Team Venn against Team Table. New crowd, new questions.", liveD());
  }
  const newR = (R, ids) => ({ R, ids, i:0, sel:{ v:[], t:[] }, sg:1, ok:{}, msg:"", good:0, pts:{ v:0, t:0 }, who:null });
  const live4 = () => ({ Q:newR(S.R, S.q.g), Q2:null }), qGen = () => { const l = S.set.lvl, w = l === "a" ? ["A", "B", "a", "b", 0, 1, 2, 3, "or"] : ["A", "B", "a", "b", "or", "x", 3, 1]; return shuffle(w).slice(0, 5); };
  const cur4 = L => curId() === "live" ? L.Q2 || (L.Q2 = newR(crowdR(gen(4, S.set.lvl)), qGen())) : L.Q, end4 = Q => Q.i >= Q.ids.length;
  /* what has been counted so far, in words */
  function say4x(R, S0, id){ const v = tot4(S0), want = [0, 1, 2, 3].map(c => ASK[id].includes(c) ? 1 : 0); if(v.some(x => x < 0)) return "That takes away people who weren’t there."; const tw = [3, 1, 2, 0].find(c => v[c] > 1); if(tw != null) return `The ${R.f(R.n[tw])} who ${R.say[tw]} are counted ${v[tw] === 2 ? "twice" : `${wN(v[tw])} times`}.`; const miss = [3, 1, 2, 0].find(c => want[c] && !v[c]), ex = [3, 1, 2, 0].find(c => !want[c] && v[c]); if(miss != null) return `The ${R.f(R.n[miss])} who ${R.say[miss]} are missing.`; return `The ${R.f(R.n[ex])} who ${R.say[ex]} shouldn’t be in it.`; }
  function race4Card(){ return card4(cur4(needLive()), false); }
  const live4Card = () => card4(cur4(needLive()), true);
  function card4(Q, live){
    const R = Q.R, sc = `<div class="tiles">${tile("Team Venn", Q.pts.v)}${tile("Team Table", Q.pts.t)}</div>`; if(end4(Q)) return `${sc}${vsay(Q.pts.v === Q.pts.t ? "A draw." : `Team ${Q.pts.v > Q.pts.t ? "Venn" : "Table"} wins. What sort of question suits it?`, "good")}<div class="ovBtns">${live ? chip("nx4", "new", "New crowd", " go") : chip("nx4", "again", "Play it again")}</div>`;
    const id = Q.ids[Q.i], both = Q.ok.v && Q.ok.t, row = p => { const S0 = Q.sel[p], ok = Q.ok[p]; return `<div class="rw4${ok ? " ok" : ""}"><small>${p === "v" ? "Venn" : "Table"}</small><b>${S0.length ? line4(R, S0) + (ok && S0.length > 1 ? ` = ${R.f(R.V[id])}` : "") : `<em>press its numbers</em>`}</b>${ok ? `<i>${S0.length}</i>` : ""}</div>`; };
    let h = `${sc}<div class="vHead">${R.hm} ${R.say[id]}?</div>${row("v")}${row("t")}`; if(both){ const nv = Q.sel.v.length, nt = Q.sel.t.length, bv = best4("v", id)[0].length, bt = best4("t", id)[0].length; h += vsay(nv === nt ? "A tie: one point each." : `The ${nv < nt ? "Venn" : "table"} wins this round.`, "good") + (nv > bv || nt > bt ? vsay(`${nv > bv ? `Venn: it can be done with ${bv}, ${line4(R, best4("v", id)[0])}.` : ""}${nv > bv && nt > bt ? " " : ""}${nt > bt ? `Table: it can be done with ${bt}, ${line4(R, best4("t", id)[0])}.` : ""}`) : "") + `<div class="ovBtns">${chip("nx4", "next", Q.i + 1 < Q.ids.length ? "Next question" : "Who won?", " go")}</div>`; return h; }
    h += (Q.msg ? vsay(Q.msg, Q.good ? "good" : "bad") : "") + `<div class="ovBtns"><button type="button" class="ovChip${Q.sg > 0 ? " on" : ""}" data-act="sg4" data-v="1" aria-pressed="${Q.sg > 0}">+ add</button><button type="button" class="ovChip${Q.sg < 0 ? " on" : ""}" data-act="sg4" data-v="-1" aria-pressed="${Q.sg < 0}">− take away</button>${chip("ck4", 1, "Check", " go", !(Q.sel.v.length && !Q.ok.v) && !(Q.sel.t.length && !Q.ok.t))}</div>`; return h;
  }
  const same4 = (S0, id) => { const v = tot4(S0); return [0, 1, 2, 3].every(c => v[c] === (ASK[id].includes(c) ? 1 : 0)); };
  const ACT4 = {
    sg4:(L, v) => { cur4(L).sg = +v; }, ck4:L => { const Q = cur4(L), id = Q.ids[Q.i], R = Q.R, M = []; ["v", "t"].forEach(p => { if(Q.ok[p] || !Q.sel[p].length) return; if(same4(Q.sel[p], id)){ Q.ok[p] = true; M.push([1, `${p === "v" ? "Venn" : "Table"}: yes.`]); } else M.push([0, `${p === "v" ? "Venn" : "Table"}: not yet. ${say4x(R, Q.sel[p], id)}`]); }); Q.sg = 1; Q.good = M.every(z => z[0]) ? 1 : 0; Q.msg = M.sort((a, b) => a[0] - b[0]).slice(0, M.some(z => !z[0]) ? M.filter(z => !z[0]).length : 1).map(z => z[1]).join(" "); if(Q.ok.v && Q.ok.t){ const a = Q.sel.v.length, b = Q.sel.t.length; if(a <= b) Q.pts.v++; if(b <= a) Q.pts.t++; } else if(Q.good) Q.msg += Q.ok.v ? " Now the table." : " Now the Venn."; },
    nx4:(L, v) => { const Q = cur4(L); if(v === "new"){ L.Q2 = null; return; } if(v === "again"){ L.Q = newR(Q.R, Q.ids); return; } Q.i++; Q.sel = { v:[], t:[] }; Q.ok = {}; Q.msg = ""; Q.sg = 1; }
  };
  const HAND4 = { at:p => { const V = G.vw; if(!V || !V.F) return null; const Q = cur4(needLive()); if(end4(Q)) return null; if(!Q.ok.t){ const z = idAtT(V.T, p); if(z) return { k:"t", id:z }; } if(!Q.ok.v){ if(inR(V.nb, p, 5)) return { k:"v", id:"N" }; const c = codeP(V.F, 0, p); if(c != null) return { k:"v", id:String(c) }; } return null; }, down:(z, L) => { const Q = cur4(L), S0 = Q.sel[z.k], i = S0.findIndex(x => x[0] === z.id); Q.msg = ""; if(i >= 0 && S0[i][1] === Q.sg) S0.splice(i, 1); else if(i >= 0) S0[i][1] = Q.sg; else S0.push([z.id, Q.sg]); return false; }, move:() => {}, up:() => {} };
  function pairS(sp, b, R, o){
    const u = G.u, [x, y] = halves(b), O = twoO(R, null, { noT:true }), F = twoP(under(x), O), T = tabP(under(y), { R:[O.B, O.nB], C:[O.A, O.nA] }), sel = o.sel || { v:[], t:[] }, hl = o.hl || {}, tone = (p, id) => { const z = sel[p].find(q => q[0] === id); return z ? z[1] > 0 ? { f:"#fef08a", st:"#ca8a04" } : { f:"#fecaca", st:"#dc2626" } : (hl[p] || []).includes(id) ? { f:"#fef08a", st:"#ca8a04" } : null; };
    tit2(sp, F, T, "Venn", "Table");
    const nb = F.V.box, ti = F.V.title, tf = ft(.9), NB2 = { x:nb.x + u * .9, y:nb.y + nb.h - tf * .8, w:txW(ti, tf, "ui") + u * .7, h:tf * 1.6 }, nt = tone("v", "N");
    twoS(sp, "v", F, 0, { num:numsOf(R, ["0", "1", "2", "3"]), titF:nt ? nt.f : null }); if(nt) sp.push(rawS("vnN", rrH(Object.assign({ rx:5 }, NB2), `fill="none" stroke="${nt.st}" stroke-width="2.6"`), { z:3 }));
    [0, 1, 2, 3].forEach(c => { const z = tone("v", String(c)); if(!z) return; const q = F.V.num[c], w = u * 3, h = u * 2; sp.push(rawS("vn" + c, rrH({ x:q[0] - w / 2, y:q[1] - h / 2, w, h, rx:u * .35 }, `fill="${z.f}" stroke="${z.st}" stroke-width="2.6"`), { z:2 })); });
    tabS(sp, "t", T, { tint:true, val:(i, j) => { const id = TN4[i * 3 + j], z = tone("t", id); return Object.assign({ h:R.f(R.V[id]) }, z || {}); } }); return { F, T, nb:NB2 };
  }
  /* the same crowd by age: made up, but the totals are the ones in the question */
  const split4 = R => { const r = sRng(hashS(qSig(S.q) + "age")), cut = n => { const x = Math.max(1, Math.round(n * (.2 + r() * .2))), y = Math.max(1, Math.round(n * (.25 + r() * .2))); return [x, y, n - x - y, n]; }, a = cut(R.a), b = cut(R.N - R.a); return [a, b, a.map((v, i) => v + b[i])]; };
  function scene4(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ const [x, y] = halves({ x:u, y:0, w:G.W - 2 * u, h:G.H }, .5), O = twoO(R); twoS(sp, "v", twoP(x, O), 0, { num:numsOf(R, ["0", "1", "2", "3"]) }); tabS(sp, "t", tabP({ x:y.x, y:y.y + 4, w:y.w, h:y.h - 8 }, { R:[O.B, O.nB], C:[O.A, O.nA] }), { tint:true, val:(i, j) => ({ h:R.f(R.V[TN4[i * 3 + j]]) }) }); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(); if(live) G.vw = {};
    if(id === "race" || id === "live"){ const Q = id === "race" ? L.Q : cur4(L), V = pairS(sp, b, Q.R, { sel:Q.sel }); if(live) G.vw = V; return sp; }
    if(id === "why" && got(k, "why") >= .5){ const a = got(k, "why"), T = tabP(b, { R:[R.labs.A, R.labs.nA], C:CTS[0], big:6.6 }), M = split4(R); tabS(sp, "t3", T, { o:seg(a, .5, 1), val:(i, j) => ({ h:R.f(M[i][j]) }) }); return sp; }
    const g = id === "r1" ? q.r[0] : id === "r2" ? q.r[1] : null, a = g == null ? 0 : got(k, id), ids = p => best4(p, g)[0].map(z => z[0]); pairS(sp, b, R, a > .3 ? { sel:{ v:best4("v", g)[0], t:best4("t", g)[0] } } : id === "chance" && got(k, "chance") > .3 ? { hl:{ v:ASK[q.p].map(String).concat("N"), t:ASK[q.p].map(String).concat("N") } } : {});
    return sp;
  }

  /* ================= tab 5: can it be right? ================= */
  const NAMES = ["Ava", "Ben", "Mia", "Leo", "Zoe", "Sam", "Ivy", "Max"], nameQ = q => NAMES[hashS(qSig(q)) % NAMES.length];
  /* a table with one wrong number: where it is, and what each line adds to */
  function badT(q){ const D = bdOf(q.M ? Object.assign({ v:"r" }, q) : Object.assign({}, q, { v:"t" })), wid = q.w.join("_"), show = Object.assign({}, D.val); show[wid] += q.e; if(show[wid] < 1) show[wid] = D.val[wid] + Math.abs(q.e); const chk = l => ({ sum:l.p.reduce((a, z) => a + show[z], 0), tot:show[l.t], l }), rows = D.lines.slice(0, D.nr + 1).map(chk), cols = D.lines.slice(D.nr + 1).map(chk), ok = c => c.sum === c.tot; return { D, wid, show, rows, cols, ok, badR:rows.findIndex(c => !ok(c)), badC:cols.findIndex(c => !ok(c)) }; }
  const okC = q => q.m <= Math.min(q.a, q.b) && q.a + q.b - q.m <= q.N;
  function derive5(q){
    if(q.k === "dt") return Object.assign({ q, nm:nameQ(q) }, badT(q)); const R = Object.assign(crowdR(q), { q, nm:nameQ(q), ok:okC(q), need:q.a + q.b - q.m, big:q.m > Math.min(q.a, q.b) });
    if(q.k === "vn"){ R.sh = q.w ? { 3:R.n[3], 1:R.a, 2:R.b, 0:R.n[0] } : { 3:R.n[3], 1:R.n[1], 2:R.n[2] }; R.sum = Object.values(R.sh).reduce((a, b) => a + b, 0); } return R;
  }
  const chkS = (c, D) => { const f = D.f, s = c.l.p.length; return { s:c.sum, t:c.tot, h:R => `${c.l.p.map(z => f(R.show[z])).join(" + ")} = ${f(c.sum)}${c.sum === c.tot ? "" : `, not ${f(c.tot)}`}` }; };
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), W = { a:"yes", b:"no", c:"we can’t tell" };
    if(q.k === "dt"){
      const D = R.D, f = D.f, L = (c, i) => { const z = chkS(c, D); return [uw(c.l.w), R.ok(c) ? `It adds up: ${z.h(R)}.` : Yes(`${z.h(R)}.`)]; }, br = R.badR, bc = R.badC, rO = [L(R.rows[br])].concat(R.rows.filter((c, i) => i !== br).map(c => L(c))), cO = [L(R.cols[bc])].concat(R.cols.filter((c, i) => i !== bc).map(c => L(c))), v = R.show[R.wid], t = D.val[R.wid], sr = D.lines[br].p.concat(D.lines[br].t).filter(z => z !== R.wid), sc = D.lines[D.nr + 1 + bc].p.concat(D.lines[D.nr + 1 + bc].t).filter(z => z !== R.wid), r = sRng(hashS(qSig(q))), x1 = sr[Math.floor(r() * sr.length)], x2 = sc[Math.floor(r() * sc.length)], how = howB(D, D.ids.filter(z => z !== R.wid), R.wid);
      add("row", "Check the rows", `${R.nm} typed this table. One number is wrong.`, { dur:900, ask:askD("Which row doesn’t add up?", rO, { ms:900 }), w:[SENT("The row that is wrong?", { gate:"row" }), LINE(chkS(R.rows[br], D).h(R), { gate:"row" })] });
      add("col", "Check the columns", "The wrong number is somewhere in that row.", { dur:700, ask:askD("Which column doesn’t add up?", cO, { ms:900, n:4 }), w:[SENT("The column that is wrong?", { gate:"col" }), LINE(chkS(R.cols[bc], D).h(R), { gate:"col" })] });
      add("cross", "Where they cross", "A wrong number spoils its row and its column.", { dur:700, ask:askD("Which number is wrong?", [[f(v), Yes("it is the only one in both of them.")], [f(R.show[x1]), "Its row is wrong, but its column adds up."], R.show[x2] === R.show[x1] || R.show[x2] === v ? null : [f(R.show[x2]), "Its column is wrong, but its row adds up."]]), w:[SENT(`The mistake is the ${f(v)}, where they cross.`, { gate:"cross" })] });
      add("fix", "Put it right", "Everything else in the table is correct.", { dur:700, ask:askZ(`What should the ${f(v)} be?`, [[t, Yes(`${how.s}.`)], [2 * v - t, "That moves it the wrong way."], [Math.abs(v - t), "That is how far out it is."]], f), w:[SENT("It should be:", { gate:"fix" }), LINE(how.s, { gate:"fix", ans:true })] });
      add("live", "Explore", "A new table every time. Find the wrong number, or judge a report.", liveD()); return;
    }
    const f = R.f, s = R.say;
    if(q.k === "vn"){
      const w = q.w, V = R.sh, wr = [[R.sum, Yes(w ? `there are only ${kn(R.N)} ${R.ppl}, so that is ${f(R.sum - R.N)} too many.` : `there are ${kn(R.N)} ${R.ppl}, so ${f(R.N - R.sum)} are missing.`)], [R.N, `That is what it should come to. Add the ${w ? "four" : "three"} numbers in the Venn.`], [R.a + R.b, `That is the two circles in the table. Add the numbers in the Venn.`], [R.sum - R.m, "The middle has been left out."]];
      add("sum", "Add it up", `${R.nm} made this Venn from the table.`, { dur:900, ask:askZ(`How many people are in ${R.nm}’s Venn?`, wr, f), w:[SENT(`${R.nm}’s Venn adds to:`, { gate:"sum" }), LINE(`${[1, 3, 2, 0].filter(c => V[c] != null).map(c => f(V[c])).join(" + ")} = ${f(R.sum)}`, { gate:"sum" })] });
      add("find", "What went wrong?", w ? "Too many people." : "Too few people.", { dur:700, ask:askD("What went wrong?", w ? [["The whole circle is written where ‘only’ goes", Yes(`the ${f(R.a)} and the ${f(R.b)} are totals. The middle is already in both.`)], ["Somebody was left out", "That would give too few, not too many."], ["The middle is wrong", `The middle is ${f(R.m)} in the table as well.`]] : [["The people outside both circles were left out", Yes(`the ${f(R.n[0])} who ${s[0]} still belong in the box.`)], ["The whole circle is written where ‘only’ goes", "That would give too many, not too few."], ["The middle was counted twice", "That would give too many, not too few."]]), w:[SENT(w ? "Totals were written in the ‘only’ places." : "The group outside was left out.", { gate:"find" })] });
      add("fix", "Put it right", "Check it: the four groups should come to everyone.", { dur:700, ask:w ? askZ(`What goes in ‘${R.labs.A}’ only?`, [[R.n[1], Yes(`${f(R.a)} − ${f(R.m)} = ${f(R.n[1])}.`)], [R.a, "That is the whole circle again."], [R.a + R.m, "The middle is already in the total."], [R.m, "That is the middle."]], f) : askZ("What goes outside the circles?", [[R.n[0], Yes(`${f(R.N)} − ${f(R.sum)} = ${f(R.n[0])}.`)], [R.N - R.a, `Those ${s.a}. ${f(R.n[2])} of them are in the orange circle.`], [0, "Then some people are nowhere at all."]], f), w:[SENT("The four groups:", { gate:"fix" }), LINE(`${[1, 3, 2, 0].map(c => f(R.n[c])).join(" + ")} = ${f(R.N)}`, { gate:"fix", ans:true })] });
      add("live", "Explore", "A new table every time. Find the wrong number, or judge a report.", liveD()); return;
    }
    add("call", "Call it", `${f(R.a)} ${s.A}, ${f(R.b)} ${s.B}, and ${f(R.m)} ${s[3]}.`, { dur:900, ask:{ q:`${R.P ? "" : `${kn(R.N)} ${R.ppl} were asked. `}Can this report be right?`, opts:[["a", "Yes"], ["b", "No"], ["c", "We can’t tell"]], ok:R.ok ? "a" : "b", hold:true, keep:true, words:W } });
    const vd = () => verdict("call", W, R.ok ? "a" : "b"), sm = R.a < R.b ? "A" : "B", lo = R.lo;
    if(R.big){
      add("only", "Fill it in", `Start with the middle: ${f(R.m)}.`, { dur:900, back:calledBack("call", W, "b"), tipNow:() => told("only") ? `The middle can’t be bigger than the circle it is in.${vd()}` : `Then take it from each circle.`, tip:"The middle can’t be bigger than the circle it is in. You said we can’t tell. Look again.", ask:askD(`${f(R.V[sm])} ${s[sm]}, and ${f(R.m)} ${s[3]}. What does that say?`, [["It can’t be right", Yes(`everyone in the middle is also in that circle, so the circle has to hold at least ${f(R.m)}.`)], [`${f(R.m - R.V[sm])} ${s[sm === "A" ? 1 : 2]}`, `That would need ${f(R.V[sm])} − ${f(R.m)}, and it goes below zero.`], ["The two circles are the same", "Then all three numbers would be the same."]]), w:[SENT(`The middle, ${f(R.m)}, is bigger than the circle, ${f(R.V[sm])}.`, { gate:"only" })] });
      add("least", "Fix the report", "The two totals are right. Only the middle is wrong.", { dur:700, ask:askZ("What is the most that could be in both?", [[R.hi, Yes(`everyone who ${R.say1[sm]}.`)], [Math.max(R.a, R.b), `Only ${f(R.hi)} ${s[sm]}.`], [R.m - 1, "It is still bigger than the smaller circle."]], f), w:[SENT("The most in both?", { gate:"least" }), LINE(f(R.hi), { gate:"least", ans:true })] });
    } else {
      add("only", "Fill it in", `Start with the middle: ${f(R.m)}.`, { dur:900, ask:askZ(`${R.hm} ${s[1]}?`, [[R.n[1], Yes(`${f(R.a)} − ${f(R.m)} = ${f(R.n[1])}.`)], [R.a, `That is the whole circle. ${f(R.m)} of them are in the middle.`], [R.a + R.m, `The middle is already in the ${f(R.a)}.`], [R.b - R.m, `Those ${s[2]}.`]], f), w:[SENT(`${R.hm} ${s[1]}?`, { gate:"only" }), LINE(`${f(R.a)} − ${f(R.m)} = ${f(R.n[1])}`, { gate:"only" })] });
      add("sum", "Count everyone inside", "Add the three groups inside the circles.", { dur:700, back:calledBack("call", W, R.ok ? "a" : "b"), tipNow:() => told("sum") ? `${R.ok ? `${f(R.need)} fits inside ${f(R.N)}, with ${f(R.n[0])} left for the outside.` : `${f(R.need)} is more than ${f(R.N)}, so the report can’t be right.`}${vd()}` : "Add the three groups inside the circles.", tip:`${f(R.need)} is more than ${f(R.N)}, so the report can’t be right. You said we can’t tell. Look again.`, ask:askZ(`How many is that inside the circles altogether?`, [[R.need, Yes(`${f(R.n[1])} + ${f(R.m)} + ${f(R.n[2])} = ${f(R.need)}. ${R.ok ? `That is fewer than ${f(R.N)}, so it can be right.` : `But there ${R.P ? "is only 100%" : `are only ${kn(R.N)} ${R.ppl}`}.`}`)], [R.a + R.b, "That counts the middle twice."], [R.a + R.b + R.m, "That counts the middle three times."], [R.N, "Add the three groups and see."]], f), w:[SENT("Inside the circles:", { gate:"sum" }), LINE(`${f(R.n[1])} + ${f(R.m)} + ${f(R.n[2])} = ${f(R.need)}`, { gate:"sum" }), SENT(R.ok ? `It can be right, with ${f(R.n[0])} outside.` : `It can’t be right: that is ${f(R.need - R.N)} too many.`, { gate:"sum" })] });
      add("least", R.ok ? "How far could it go?" : "Fix the report", R.ok ? "The two totals stay the same." : "The two totals are right. Only the middle is wrong.", { dur:700, ask:askZ("What is the fewest that could be in both?", [[lo, Yes(lo > 0 ? `${f(R.a)} + ${f(R.b)} = ${f(R.a + R.b)}, and that is ${f(lo)} more than ${f(R.N)}.` : "the two circles fit side by side.")], R.ok ? [R.m - 1 > lo ? R.m - 1 : null, "It can go lower than that."] : [R.m + 1, `Then the circles would still hold ${f(R.need - 1)}.`], [R.ok ? 0 : R.m, R.ok ? `Then the circles would hold ${f(R.a + R.b)}.` : "That is the report we have."], [R.hi, "That is the most, not the fewest."]], f), w:[SENT("The fewest in both?", { gate:"least" }), LINE(lo > 0 ? `${f(R.a)} + ${f(R.b)} − ${f(R.N)} = ${f(lo)}` : "0", { gate:"least", ans:true })] });
    }
    add("live", "Explore", "Judge a report, or find the one wrong number in a table.", liveD());
  }
  /* Explore: tables with one wrong number, or reports to judge */
  const newD5 = () => { const l = S.set.lvl, q = Object.assign({ tab:5 }, l === "c" && Math.random() < .6 ? { k:"dt", th:[pick(["hat", "pop"])], M:mkM(6, 48), ct:rnd(0, 2) } : Object.assign({ k:"dt", th:pick(PAIRS()) }, mkC(l === "a" ? 24 : 60, l === "a" ? 40 : 120, 1, { min:3 }))), nc = q.M ? 3 : 2; q.w = [rnd(0, 2), rnd(0, nc)]; q.e = pick([2, 3, 4, 5, -2, -3]); const B = badT(q); return Object.assign(B, { done:false, msg:"", good:0, aim:null }); };
  const newC5 = () => { let q; do q = gen(5, S.set.lvl); while(q.k !== "cl"); return { q, R:derive5(Object.assign(q, { tab:5 })), done:null }; };
  const live5 = () => ({ md:S.q.k === "dt" || S.q.k === "vn" ? "t" : "c", D:null, C:null, run:0, best:0 }), D5 = L => L.D || (L.D = newD5()), C5 = L => L.C || (L.C = newC5());
  function live5Card(){
    const L = needLive(), hd = `<div class="seg2 tw"><button type="button" class="ovChip${L.md === "t" ? " on" : ""}" data-act="md5" data-v="t" aria-pressed="${L.md === "t"}">Tables</button><button type="button" class="ovChip${L.md === "c" ? " on" : ""}" data-act="md5" data-v="c" aria-pressed="${L.md === "c"}">Reports</button></div><div class="tiles">${tile("Right in a row", L.run)}${tile("Best run", L.best)}</div>`;
    if(L.md === "t"){ const B = D5(L); return `${hd}<div class="vHead">One number is wrong. Press it.</div>${B.msg ? vsay(B.msg, B.good ? "good" : "bad") : ""}<div class="ovBtns">${chip("nd5", 1, B.done ? "Next table" : "Skip", B.done ? " go" : "")}</div>`; }
    const C = C5(L), R = C.R, f = R.f, s = R.say; let m = ""; if(C.done != null){ const right = C.done === R.ok; m = vsay((right ? "Right. " : "Look again. ") + (R.ok ? `It can be right: ${f(R.need)} inside the circles and ${f(R.N - R.need)} outside.` : R.big ? `The middle can’t be bigger than a whole circle.` : `It can’t be right: ${f(R.a)} + ${f(R.b)} − ${f(R.m)} = ${f(R.need)}, and that is more than ${f(R.N)}.`), right ? "good" : "bad"); }
    return `${hd}<div class="rep5">${R.P ? "" : `${kn(R.N)} ${R.ppl} were asked. `}<b class="c1">${f(R.a)} ${s.A}</b>, <b class="c2">${f(R.b)} ${s.B}</b>, and <b>${f(R.m)} ${s[3]}</b>.</div>${m}<div class="ovBtns">${C.done == null ? chip("jd5", 1, "It could be right") + chip("jd5", 0, "It can’t be right") : chip("nc5", 1, "Next report", " go")}</div>`;
  }
  const score5 = (L, ok) => { L.run = ok ? L.run + 1 : 0; L.best = Math.max(L.best, L.run); };
  const ACT5 = { md5:(L, v) => { L.md = v; }, nd5:L => { L.D = newD5(); }, nc5:L => { L.C = newC5(); }, jd5:(L, v) => { const C = C5(L); C.done = v === "1"; score5(L, C.done === C.R.ok); } };
  const HAND5 = { at:p => { const L = needLive(), V = G.vw; if(curId() !== "live" || L.md !== "t" || !V || !V.T || D5(L).done) return null; const z = hitTab(V.T, p); return z ? { k:"b", id:z.join("_") } : null; }, down:(z, L) => { const B = D5(L), D = B.D, f = D.f, [i, j] = z.id.split("_").map(Number); B.aim = z.id; if(z.id === B.wid){ B.done = true; B.good = 1; score5(L, true); B.msg = `Yes: ${uw(B.rows[B.badR].l.w)} and ${B.cols[B.badC].l.w} are both out, and they cross here. It should be ${f(D.val[z.id])}.`; } else { score5(L, false); B.good = 0; const a = B.ok(B.rows[i]), c = B.ok(B.cols[j]); B.msg = a && c ? "Its row adds up, and so does its column." : a ? "Its column is out, but its row adds up." : "Its row is out, but its column adds up."; } return false; }, move:() => {}, up:() => {} };
  function badS(sp, b, R, o){
    const D = R.D, T = tabP(b, { R:D.Rw, C:D.Cw, big:D.nc === 3 ? 6.6 : 8.4 }), rc = o.r || 0, cc = o.c || 0, fx = o.fix || 0; const band = (key, r, op) => { if(op > 0) sp.push(rawS(key, rrH({ x:r.x + 3, y:r.y + 3, w:r.w - 6, h:r.h - 6, rx:G.u * .4 }, `fill="#fecaca" fill-opacity=".5" stroke="${COL.red}" stroke-width="3"`), { z:1, o:op })); }; const r0 = T.at(R.badR, 0), r1 = T.at(R.badR, D.nc), c0 = T.at(0, R.badC), c1 = T.at(D.nr, R.badC);
    tabS(sp, "t", T, { tint:D.tint, val:(i, j) => { const id = `${i}_${j}`, me = id === R.wid; return { h:me && fx > .5 ? D.f(D.val[id]) : D.f(R.show[id]), c:me && fx > .5 ? COL.ans : me && o.hit > .5 ? COL.red : null, f:me && fx > .5 ? "#dcfce7" : o.aim === id && !me ? "#fef9c3" : null, st:o.aim === id && !me ? "#ca8a04" : null }; } });
    band("br", { x:r0.x, y:r0.y, w:r1.x + r1.w - r0.x, h:r0.h }, rc * (1 - seg(fx, .4, 1))); band("bc", { x:c0.x, y:c0.y, w:c0.w, h:c1.y + c1.h - c0.y }, cc * (1 - seg(fx, .4, 1))); return T;
  }
  const claimS = (sp, b, R, o) => { const F = twoP(b, twoO(R)), num = {}, col = {}, no = o.no || {}; if(o.A !== 0){ num.A = R.f(R.a); num.B = R.f(R.b); } if(o.m !== 0) num[3] = R.f(R.m); if(o.p > 0){ [1, 2].forEach(c => { num[c] = R.f(R.n[c]); no[c] = o.p; if(R.n[c] < 0) col[c] = COL.red; }); if(o.g) [0, 1, 2, 3].forEach(c => { col[c] = COL.ans; }); } if(o.z > 0){ num[0] = R.f(R.n[0]); no[0] = o.z; if(R.n[0] < 0) col[0] = COL.red; } twoS(sp, "v", F, 0, { num, col, no }); return F; };
  function scene5(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ const b = { x:u * 2, y:2, w:G.W - 4 * u, h:G.H - 4 }; if(q.k === "dt") badS(sp, b, R, {}); else if(q.k === "vn"){ const [x, y] = halves(b), O = twoO(R); tabS(sp, "t", tabP(x, { R:[O.B, O.nB], C:[O.A, O.nA] }), { tint:true, val:(i, j) => ({ h:R.f(R.V[TN4[i * 3 + j]]) }) }); twoS(sp, "v", twoP(y, O), 0, { num:Object.keys(R.sh).reduce((m, c) => { m[c] = R.f(R.sh[c]); return m; }, {}) }); } else claimS(sp, b, R, {}); return sp; }
    const b = roomK(k), id = idAt(k), L = needLive(), live = k === S.step && liveOn(); if(live) G.vw = {};
    if(id === "live"){ if(L.md === "t"){ const B = D5(L), T = badS(sp, b, B, { r:B.done ? 1 : 0, c:B.done ? 1 : 0, hit:B.done ? 1 : 0, aim:B.aim }); if(live) G.vw = { T }; } else { const C = C5(L); claimS(sp, b, C.R, { p:C.done == null ? 0 : 1, z:C.done == null ? 0 : 1 }); } return sp; }
    if(q.k === "dt"){ badS(sp, b, R, { r:got(k, "row"), c:got(k, "col"), hit:got(k, "cross"), fix:got(k, "fix") }); return sp; }
    if(q.k === "vn"){ const [x, y] = halves(b), O = twoO(R, null, { noT:true }), T = tabP(under(x), { R:[O.B, O.nB], C:[O.A, O.nA] }), F = twoP(under(y), O), a = got(k, "find"), z = got(k, "fix"), num = {}, col = {}; tit2(sp, F, T, `${R.nm}’s Venn`, "The table"); [0, 1, 2, 3].forEach(c => { const v = z > .5 ? R.n[c] : R.sh[c]; if(v != null) num[c] = R.f(v); if(z > .5 && R.sh[c] !== R.n[c]) col[c] = COL.ans; else if(a > .3 && R.sh[c] != null && R.sh[c] !== R.n[c]) col[c] = COL.red; }); if(a > .3 && z <= .5 && !q.w) { num[0] = "?"; col[0] = COL.red; } tabS(sp, "t", T, { tint:true, val:(i, j) => ({ h:R.f(R.V[TN4[i * 3 + j]]), f:a > .3 && z <= .5 && (q.w ? ["A", "B"] : ["0"]).includes(TN4[i * 3 + j]) ? "#fef08a" : null }) }); twoS(sp, "v", F, 0, { num, col }); return sp; }
    const a = got(k, "only"), z = got(k, "sum"), y = got(k, "least"), R2 = y > .5 ? crowdR(Object.assign({}, q, { m:R.big ? R.hi : R.lo })) : null; if(R2){ claimS(sp, b, R2, { p:1, z:1, g:1 }); return sp; } claimS(sp, b, R, { p:R.big ? seg(a, .3, 1) : seg(a, .3, 1), z:R.big ? 0 : seg(z, .4, 1) }); return sp;
  }

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEAL = ["twice", "least", "most", "both", "left", "x1", "x2", "x3", "sort", "pred", "says", "whole", "line", "why", "which", "r1", "r2", "chance", "row", "col", "cross", "fix", "sum", "find", "only"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4, 5:HAND5 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ const l = set.lvl; return Math.random() < .3 ? pick(listOf(t, l))() : gen(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.k, q.v, q.l, q.th, q.N, q.a, q.b, q.m, q.M, q.ct, q.d, q.r, q.g, q.p, q.w, q.e, q.z, q.pct]); }

  /* ---------------- the question card ---------------- */
  const thN = q => q.v === "r" || q.M ? `${PR[q.th[0]].lab}, and ${CTW[q.ct]}` : isF(q.th) ? "People at the fair" : "A hands-up survey", askW = q => { const s = sayG(PR[q.th[0]], PR[q.th[1]] || PR.bal, false); return s; };
  const CP = {
    1:(q, R) => ({ t:"Too many hands", s:thN(q), ic:"hands", slot:`${R.P ? "" : `${kn(R.N)} ${R.ppl}. `}${bA(`${R.f(R.a)} ${R.say.A}`)} and ${bB(`${R.f(R.b)} ${R.say.B}`)}.<br>${R.over > 0 ? "That’s too many. What’s going on?" : "Is anybody in both?"}`, note:"Do it with your own class: press Your own." }),
    2:(q, R) => ({ t:"Two pictures", s:thN(q), ic:"two", slot:`Two yes or no questions. ${R.P ? "Everyone" : uw(R.who)} answered both.<br>First a Venn. Then the same people in a table.`, note:pickN(R) }),
    3:(q, R) => ({ t:"Fewest clues", s:thN(q), ic:"clue", slot:`${uw(wN(R.D.ids.length))} hidden numbers. Every one you open costs $1.<br>Fill in the rest by reasoning.`, note:"Play money. Who can finish for the least?", W:470, H:170 }),
    4:(q, R) => ({ t:"Which is quicker?", s:thN(q), ic:"race", slot:"The same people in two pictures.<br>Which one answers the question with fewer numbers?", note:"Half the class is Team Venn. The other half is Team Table." }),
    5:(q, R) => q.k === "dt" ? { t:"Can it be right?", s:thN(q), ic:"right", slot:`${R.nm} typed this table. One number is wrong.<br>Can we find it without counting anyone again?`, note:"Every row and column should add up.", W:470, H:170 } : q.k === "vn" ? { t:"Can it be right?", s:thN(q), ic:"right", slot:`${R.nm} made a Venn from this table.<br>Something has gone wrong. What is it?`, note:"" } : { t:"Can it be right?", s:"A report", ic:"right", slot:`${R.P ? "" : `${kn(R.N)} ${R.ppl} were asked. `}${bA(`${R.f(R.a)} ${R.say.A}`)}, ${bB(`${R.f(R.b)} ${R.say.B}`)}, and ${R.f(R.m)} ${R.say[3]}.<br>Can this be right?`, note:"" }
  };
  const pickN = R => R.ppl ? R.q.th[0] === "hat" && R.q.th[1] === "bal" ? "" : `In the picture, a blue hat means yes to ‘${lcF(R.labs.A)}’, and an orange balloon means yes to ‘${lcF(R.labs.B)}’.` : "";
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

  /* ---------------- your own: counts from your class, or any four numbers ---------------- */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get ACT5(){ return ACT5; },
      get ASK(){ return ASK; },
      get BEST4(){ return BEST4; },
      get BXT(){ return BXT; },
      get C5(){ return C5; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH2(){ return CH2; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COVER(){ return COVER; },
      get CP(){ return CP; },
      get CTS(){ return CTS; },
      get CTW(){ return CTW; },
      get D5(){ return D5; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DO(){ return DO; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FAIR(){ return FAIR; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FREEB(){ return FREEB; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GRP(){ return GRP; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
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
      get MANW(){ return MANW; },
      get MC(){ return MC; },
      get MILL(){ return MILL; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MQ(){ return MQ; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPENB(){ return OPENB; },
      get ORD(){ return ORD; },
      get ORDT(){ return ORDT; },
      get OVS(){ return OVS; },
      get PAIRS(){ return PAIRS; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PN(){ return PN; },
      get POSW(){ return POSW; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get R6(){ return R6; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SURV(){ return SURV; },
      get TABC(){ return TABC; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TG2(){ return TG2; },
      get TN4(){ return TN4; },
      get TW(){ return TW; },
      get TWC(){ return TWC; },
      get TWP(){ return TWP; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VFIT(){ return VFIT; },
      get VN4(){ return VN4; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get askW(){ return askW; },
      get askZ(){ return askZ; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get bA(){ return bA; },
      get bB(){ return bB; },
      get badS(){ return badS; },
      get badT(){ return badT; },
      get barP(){ return barP; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get basV(){ return basV; },
      get bdOf(){ return bdOf; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get buildSteps(){ return buildSteps; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get callV3(){ return callV3; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get card3(){ return card3; },
      get card4(){ return card4; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellOf(){ return cellOf; },
      get chalB(){ return chalB; },
      get check3(){ return check3; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkS(){ return chkS; },
      get claimS(){ return claimS; },
      get clamp(){ return clamp; },
      get clrV(){ return clrV; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntL(){ return cntL; },
      get codeAt(){ return codeAt; },
      get codeC(){ return codeC; },
      get codeP(){ return codeP; },
      get codeXY(){ return codeXY; },
      get countM(){ return countM; },
      get crowd2(){ return crowd2; },
      get crowdR(){ return crowdR; },
      get crowdS(){ return crowdS; },
      get cur1(){ return cur1; },
      get cur3(){ return cur3; },
      get cur4(){ return cur4; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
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
      get dist(){ return dist; },
      get done3(){ return done3; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawB(){ return drawB; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get easyB(){ return easyB; },
      get end4(){ return end4; },
      get ends10(){ return ends10; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqv4(){ return eqv4; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get fillCard(){ return fillCard; },
      get fitV(){ return fitV; },
      get fitW(){ return fitW; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get freeB(){ return freeB; },
      get ft(){ return ft; },
      get gAt(){ return gAt; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gen(){ return gen; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get grpAt(){ return grpAt; },
      get halves(){ return halves; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hitTab(){ return hitTab; },
      get how4(){ return how4; },
      get howB(){ return howB; },
      get idAt(){ return idAt; },
      get idAtT(){ return idAtT; },
      get in100(){ return in100; },
      get inC(){ return inC; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inRR(){ return inRR; },
      get inp(){ return inp; },
      get isF(){ return isF; },
      get isFull2(){ return isFull2; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kd2(){ return kd2; },
      get kept(){ return kept; },
      get kn(){ return kn; },
      get known3(){ return known3; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcF(){ return lcF; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get line4(){ return line4; },
      get lineF(){ return lineF; },
      get lineG(){ return lineG; },
      get lineS(){ return lineS; },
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
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get manH(){ return manH; },
      get meanL(){ return meanL; },
      get met(){ return met; },
      get midB(){ return midB; },
      get midR(){ return midR; },
      get midV(){ return midV; },
      get midY(){ return midY; },
      get millF(){ return millF; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixF(){ return mixF; },
      get mixR(){ return mixR; },
      get mixR2(){ return mixR2; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkC(){ return mkC; },
      get mkM(){ return mkM; },
      get modes3(){ return modes3; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get nameQ(){ return nameQ; },
      get neat4(){ return neat4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newC5(){ return newC5; },
      get newD5(){ return newD5; },
      get newP(){ return newP; },
      get newR(){ return newR; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nm4(){ return nm4; },
      get nmB(){ return nmB; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numAt(){ return numAt; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get numsOf(){ return numsOf; },
      get ofN(){ return ofN; },
      get okC(){ return okC; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ovl(){ return ovl; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pN(){ return pN; },
      get packV(){ return packV; },
      get padH(){ return padH; },
      get paid(){ return paid; },
      get pairS(){ return pairS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickN(){ return pickN; },
      get pillS(){ return pillS; },
      get pillV(){ return pillV; },
      get pinS2(){ return pinS2; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get play3Card(){ return play3Card; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pplS(){ return pplS; },
      get put2(){ return put2; },
      get qGen(){ return qGen; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get race4Card(){ return race4Card; },
      get rankB(){ return rankB; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get redV(){ return redV; },
      get reduceMotion(){ return reduceMotion; },
      get regD(){ return regD; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rrH(){ return rrH; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sEnd(){ return sEnd; },
      get sMost(){ return sMost; },
      get sOf(){ return sOf; },
      get sRng(){ return sRng; },
      get same4(){ return same4; },
      get sameS(){ return sameS; },
      get save(){ return save; },
      get say4(){ return say4; },
      get say4x(){ return say4x; },
      get sayG(){ return sayG; },
      get sayIt(){ return sayIt; },
      get says2(){ return says2; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get score3(){ return score3; },
      get score5(){ return score5; },
      get seat(){ return seat; },
      get seen1(){ return seen1; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setM(){ return setM; },
      get setN(){ return setN; },
      get setS(){ return setS; },
      get setTab(){ return setTab; },
      get sets3(){ return sets3; },
      get shapeV(){ return shapeV; },
      get shapesP(){ return shapesP; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sldF(){ return sldF; },
      get sldS(){ return sldS; },
      get slideCard(){ return slideCard; },
      get slotV(){ return slotV; },
      get slotsOf(){ return slotsOf; },
      get split4(){ return split4; },
      get squareG(){ return squareG; },
      get st3(){ return st3; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get tabP(){ return tabP; },
      get tabPic(){ return tabPic; },
      get tabS(){ return tabS; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get thN(){ return thN; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tit2(){ return tit2; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tot4(){ return tot4; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get twoO(){ return twoO; },
      get twoP(){ return twoP; },
      get twoS(){ return twoS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get type2(){ return type2; },
      get typeN(){ return typeN; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get uw(){ return uw; },
      get vR(){ return vR; },
      get valS(){ return valS; },
      get vec4(){ return vec4; },
      get vennP(){ return vennP; },
      get vennPic(){ return vennPic; },
      get vennS(){ return vennS; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get wd1(){ return wd1; },
      get wholeS(){ return wholeS; },
      get why2(){ return why2; },
      get wrong4(){ return wrong4; }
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
   VENN DIAGRAMS AND SETS (vn) — one place for everything: a card stands
   in exactly one region, and the whole circle counts, overlap and all.
   The rules review other maths: factors, primes, shapes, expressions.
   ===================================================================== */
const LVA = { sweet:"a", mild:"b", medium:"b", spicy:"c" }, { RU, IT, deckOf, relOf, codeOf, whyR, cdH, svgC, canFill, divs, THING } = VD;
const labS = r => String(r.lab).replace(/~([^~]*)~/g, '<tspan font-style="italic">$1</tspan>').replace(/\^\{2\}/g, "²"), labQ = r => `‘${cdH(r.lab)}’`, itS = x => cdH(x.h), fitsW = (r, x) => `${cap(x.nm)} ${r.t(x) ? r.vp : r.vn}: ${whyR(r, x)}.`;
/* pairs of rules the class meets in the tool, with their cards */
const vdL = (tab, tp, l) => VD["Q" + tab][tp][l].map(z => Object.assign({ tp }, z)), vdAny = (tps, l) => { const tp = pick(tps), ls = l === "b" ? ["a", "b", "b"] : [l]; return pick([2, 4].flatMap(t => ls.flatMap(k => vdL(t, tp, k)))); };
const RPN = {
  sweet:[["even", "m:3"], ["even", "m:5"], ["m:3", "g:10"], ["odd", "g:10"], ["f:12", "even"], ["m:5", "g:8"], ["even", "l:10"], ["odd", "m:3"], ["f:20", "even"], ["m:4", "g:9"]],
  mild:[["prime", "odd"], ["sq", "even"], ["f:24", "m:4"], ["m:3", "m:4"], ["f:18", "even"], ["prime", "l:14"], ["sq", "odd"], ["f:30", "m:3"], ["f:30", "prime"], ["m:3", "f:24"]],
  medium:[["m:4", "m:6"], ["sq", "m:3"], ["f:36", "sq"], ["f:42", "prime"], ["d:3", "odd"], ["m:6", "f:48"], ["m:5", "sq"], ["f:40", "m:4"], ["prime", "g:20"]],
  spicy:[["d:3", "even"], ["p2", "sq"], ["cube", "even"], ["d:4", "odd"], ["cube", "sq"], ["d:4", "even"], ["p2", "f:48"], ["sq", "f:36"], ["m:6", "m:9"]]
}, TOPN = { sweet:20, mild:30, medium:48, spicy:64 };
const mixN = L => L.slice().sort((a, b) => a.v - b.v);
/* whole numbers that show every region: at least one in each */
function cardsN(level, o){
  o = o || {}; for(let i = 0; i < 300; i++){ const [a, b] = shuffle(pick(RPN[level])).map(RU), N = TOPN[level], G = [[], [], [], []]; upTo(N).forEach(k => { const x = IT("fm", k + 1); G[codeOf([a, b], x)].push(x); }); if(G.some(g => !g.length)) continue; const L = G.map((g, c) => shuffle(g).slice(0, Math.min(g.length, c === 3 ? rnd(1, 3) : rnd(1, 3)))), n = L.flat().length; if(n < (o.lo || 7) || n > (o.hi || 9)) continue; return { a, b, G:L, all:mixN(L.flat()), tp:"fm", ids:[a.id, b.id] }; } return cardsN(level === "spicy" ? "medium" : "mild", o);
}
const vdM = (z, d, o) => vdQ({ tab:4, tp:z.tp || "fm", a:z.ids[0], b:z.ids[1], d, p:"or" }, o), GDUM = { q:"", L:[["a", "Yes: "], ["b", ""], ["c", ""]] };
const REGN = ["neither circle", "blue only", "orange only", "both circles"];
/* ---------- where does it go? ---------- */
function vnPlace(level){
  const tps = { sweet:["fm", "pp", "qu"], mild:["fm", "pp", "qu", "ex", "fd"], medium:["qu", "ex", "gr", "fd", "pp"], spicy:["qu", "ex", "gr", "pp"] }[level], z = vdAny(tps, LVA[level]), a = RU(z.a), b = RU(z.b), D = deckOf(z.tp, z.d); let x = pick(D); if(half()) x = pick(D.filter(t => codeOf([a, b], t) === 3)) || x; const c = codeOf([a, b], x), pc = x.tp === "q" || x.tp === "g", num = !pc;
  return PKQ({ cat:"vn-place", key:"pl" + z.tp, q:`Where does ${num ? `<b>${x.nm}</b>` : pc && x.tp === "g" ? `the graph of <b>${x.nm}</b>` : "this shape"} go? Tap the region.`, pic:pc ? `<span class="oneC">${svgC(x, { pic:true })}</span>` : "", why:() => `${fitsW(a, x)} ${fitsW(b, x)} So it goes in ${REGN[c] === "both circles" ? "both circles: the overlap" : REGN[c] === "neither circle" ? "neither circle: outside" : REGN[c]}.` },
    { G:vennPk({ labs:[labS(a), labS(b)] }), sol:[c], what:["region", "regions"], how:"Tap one region. Outside is a region too.", chk:on => on.length > 1 ? { nudge:"It can only be in one region. Choose one." } : on[0] === c ? true : ((on[0] ^ c) & 1) ? `Look at ${labQ(a)} again.` : `Look at ${labQ(b)} again.` });
}
/* ---------- sort a few ---------- */
function vnSort(level){
  const z = cardsN(level, { lo:4, hi:9 }), n = level === "sweet" ? 3 : 4, L = shuffle(z.G.map(g => g[0])).slice(0, n), LB = [["1", "Blue only"], ["2", "Orange only"], ["3", "Both"], ["0", "Neither"]];
  return SORTQ({ cat:"vn-place", key:"sort", q:`Where does each number go?`, pic:vennQ({ labs:[labS(z.a), labS(z.b)], sm:true, r:62, W:360 }), nudge:"Test each number twice: once for blue, once for orange.", why:() => L.map(x => `${x.nm} ${z.a.t(x) ? z.a.vp : z.a.vn} and ${z.b.t(x) ? z.b.vp : z.b.vn}.`).join(" ") }, L.map(x => [`<b>${x.nm}</b>`, String(codeOf([z.a, z.b], x))]), LB);
}
/* ---------- the whole circle ---------- */
function vnWhole(level){
  const z = cardsN(level, { lo:7, hi:9 }), w = pick(level === "sweet" ? ["A", "B", "AnB"] : ["A", "B", "AuB", "~A", "~B"]), T = SETR[w], N = z.all, C = N.map(x => codeOf([z.a, z.b], x)), sol = C.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0), W = { A:"in the blue circle", B:"in the orange circle", AnB:"in both circles", AuB:"in at least one circle", "~A":"outside the blue circle", "~B":"outside the orange circle" }[w];
  return PKQ({ cat:"vn-region", key:"wh" + w, q:`Tap every number that is <b>${W}</b>.`, pic:vennQ({ labs:[labS(z.a), labS(z.b)], els:Object.fromEntries(z.G.map((g, i) => [i, g.map(x => x.k)])) }), why:() => `${w === "A" || w === "B" ? "The overlap is part of the circle, so its numbers count too. " : w === "~A" || w === "~B" ? `Outside the ${w === "~A" ? "blue" : "orange"} circle means ${w === "~A" ? "orange" : "blue"} only, and neither. ` : ""}They are ${listAnd(sol.map(i => N[i].k))}.` },
    { G:rowPk(N.map(x => x.k), { w:44, h:42, per:N.length > 7 ? Math.ceil(N.length / 2) : N.length }), sol, what:["number", "numbers"], how:"Tap the numbers.", chk:onlyC(sol, ["number", "numbers"], "", w === "A" || w === "B" ? "Is the overlap part of the circle?" : "") });
}
/* ---------- how many? ---------- */
const slipsR = (R, id, o) => ["A", "B", "a", "b", "3", "1", "2", "0", "N"].map(k => [R.V[k], k === "N" ? "That is everybody." : `That is ${R.P ? "the percentage" : "how many"} who ${R.say[k]}.`]).filter((z, i, L) => L[i][0] !== R.V[id]).concat(o && o.sum === false ? [] : [[R.a + R.b, "That counts the people in both twice."]]);
const hmS = (R, id) => `${R.hm} <b>${R.say[id]}</b>?`, SUMR = { A:[1, 3], B:[2, 3], a:[2, 0], b:[1, 0], or:[1, 3, 2], x:[1, 2] }, sumW = (R, id) => `${NW(sumL(SUMR[id].map(c => vs(R.n[c]))))} = ${PCF(R)(R.V[id])}`;
function vnCount(level){
  const R = level === "spicy" || level === "medium" && half() ? crwP() : crw(level), id = pick(level === "sweet" ? ["A", "B", "3", "1", "2"] : level === "mild" ? ["A", "B", "a", "b", "or"] : ["a", "b", "or", "x"]);
  return NUMQ({ cat:"vn-region", key:"cnt" + id, q:hmS(R, id), pic:vennQ(vnR(R)), why:() => SUMR[id] ? `${sumW(R, id)}. ${/^[AB]$/.test(id) ? "The overlap is part of the circle." : id === "x" ? "Leave out the overlap." : id === "or" ? "Everything inside the circles." : "Everything outside that circle."}` : `Read one region: ${PCF(R)(R.V[id])}.` },
    [Fn(R.V[id], R.P ? { unit:"%" } : {}, slipsR(R, id))], "@0@");
}
/* ---------- fill it in ---------- */
function vnFill(level){
  const R = level === "spicy" ? crwP() : crw(level), bx = level === "sweet" ? [1, 2] : level === "mild" ? [1, 2, 0] : [3, 1, 2, 0], hid = level === "spicy", val = Object.fromEntries([0, 1, 2, 3].map(c => [c, bx.includes(c) ? { box:1 } : PCF(R)(R.n[c])])), P = vnOv(vnR(R, val), "A Venn diagram to fill in"), m = P.F.mid;
  const W = { 1:"That circle, but not the overlap", 2:"That circle, but not the overlap", 3:"Both", 0:"Neither" }, th = hid ? `${PCF(R)(R.a)} ${R.say.A}, ${PCF(R)(R.b)} ${R.say.B}, and ${PCF(R)(R.n[0])} ${R.say[0]}.` : `${R.N} ${R.ppl}: ${R.a} ${R.say.A}, ${R.b} ${R.say.B}, and ${R.m} ${R.say[3]}.`;
  return OVQ({ cat:"vn-fill", key:"fill", q:`${th} Fill in the Venn diagram.`, ...spQ(mqR(R, { tab:1 }), { after:hid, start:"both", stop:"both", only:["both", "left"], land:"left" }), calc:R.P || level === "medium", why:() => hid ? `${NW(`100 − ${R.n[0]}`)} = ${100 - R.n[0]} are inside the circles, but ${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}. So ${R.m} were counted twice: that is the overlap. Then ${NW(`${R.a} − ${R.m}`)} = ${R.n[1]} and ${NW(`${R.b} − ${R.m}`)} = ${R.n[2]}.` : `Start in the middle: ${R.m}. ${NW(`${R.a} − ${R.m}`)} = ${R.n[1]}, and ${NW(`${R.b} − ${R.m}`)} = ${R.n[2]}.${bx.includes(0) ? ` Then ${NW(`${R.N} − ${R.n[1] + R.n[2] + R.m}`)} = ${R.n[0]} are outside.` : ""}` },
    bx.map(c => Fn(R.n[c], { al:W[c], w:"sm" }, (c === 1 || c === 2 ? [[c === 1 ? R.a : R.b, "That is the whole circle. Take away the overlap."]] : c === 0 ? [[R.N - R.a - R.b, "The people in both have been taken away twice."], [R.n[3], "Those are the ones in both."]] : [[Math.abs(R.a - R.b), "Compare the two circles together with the number of people inside them."]]).concat(slipsR(R, c, { sum:false })))), P, bx.map(c => m[c]));
}
/* ---------- which picture tells the truth? ---------- */
const RELC = { x:[[56, 58, 38], [104, 58, 38]], apart:[[42, 58, 33], [118, 58, 33]], ab:[[88, 62, 22], [80, 56, 46]], ba:[[80, 56, 46], [88, 62, 22]] }, RELN = { x:"They overlap", apart:"They are apart", ab:"Blue is inside orange", ba:"Orange is inside blue" };
const relM = k => ({ svg:svgQ(160, 116, `<rect x="3" y="3" width="154" height="110" rx="9" fill="#fff" stroke="${COLF.line}" stroke-width="2"/>` + RELC[k].map(([x, y, r], i) => [`<circle cx="${x}" cy="${y}" r="${r}" fill="${[KA, KB][i][0]}" fill-opacity=".14" stroke="${[KA, KB][i][0]}" stroke-width="3"/>`, r]).sort((a, b) => b[1] - a[1]).map(z => z[0]).join(""), "relP", RELN[k]), name:RELN[k] });
const HAS_ = { have:"has", make:"makes", work:"works" };
/* the reason in the deck answers a question. Here the question is turned into what it asks about, and the reason follows it */
const saidQ = q => { let m, t = q.replace(/\?$/, "").replace(/^Why /, "");
  if(m = /^can’t (.+?) (be|have) (.+)$/.exec(t)) t = `${m[1]} can’t ${m[2]} ${m[3]}`;
  else if(m = /^must (.+) be (.+)$/.exec(t)) t = `${m[1]} must be ${m[2]}`;
  else if(m = /^is (.+?) (never|always|also|less|a (?=factor of 3|factor of 7|kite)) ?(.+)$/.exec(t)) t = `${m[1]} is ${m[2].trim()} ${m[3]}`;
  else if(m = /^does (.+?) (also have|have|make|work) (.+)$/.exec(t)) t = `${m[1]} ${m[2] === "also have" ? "also has" : HAS_[m[2]]} ${m[3]}`;
  else t = t.replace(/^do /, "");
  return cap(t); };
const whyRel = y => `${saidQ(y.q)}. ${y.L[0][0].replace(/^Then (\S+) would/, "If it were, $1 would").replace(/^It is made only/, "A power of 2 is made only")}${/^(Or|Whatever) /.test(noYes(y.L[0][1])) ? ", " + noYes(y.L[0][1]).replace(/^./, c => c.toLowerCase()) : ". " + noYes(y.L[0][1])}`;
function vnPic(level){
  const tp = pick({ sweet:["fm", "pp", "qu"], mild:["fm", "pp", "qu", "ex"], medium:["fd", "qu", "gr", "ex", "fm"], spicy:["qu", "gr", "ex", "pp", "fd"] }[level]), z = pick(VD.Q3[tp][LVA[level]]), a = RU(z.a), b = RU(z.b), k = relOf(a, b, tp), S = canFill([a, b], tp), ex = c => S.get(c), T = THING[tp][1]; if(k === "same") return null;
  const no = { x:{ 1:`Nothing can be in blue only.`, 2:`Nothing can be in orange only.`, 3:"Nothing can be in both circles." }, need:{ x:[1, 2, 3], apart:[1, 2], ab:[2, 3], ba:[1, 3] } }, whyN = w => { const miss = [1, 2, 3].find(c => ex(c) && !no.need[w].includes(c)), ext = [1, 2, 3].find(c => !ex(c) && no.need[w].includes(c)); return miss ? `Where would ${tp === "qu" ? "a " + ex(miss).fx.nm[0] : ex(miss).nm} go? It fits ${miss === 3 ? "both rules" : miss === 1 ? "blue, but not orange" : "orange, but not blue"}.` : no.x[ext]; }, exW = c => tp === "qu" ? an1(ex(c).fx.nm[0]) : ex(c).nm;
  return MC({ cat:"vn-pic", key:"rel" + k + tp, q:`Blue is ${labQ(a)}. Orange is ${labQ(b)}. Which picture is right for <b>every</b> ${THING[tp][0]}?`, gph:true, two:true, opts:[k].concat(["x", "apart", "ab", "ba"].filter(w => w !== k)).map(relM), whys:[null].concat(["x", "apart", "ab", "ba"].filter(w => w !== k).map(whyN)), ...vdQ(Object.assign({ tab:3, tp, l:LVA[level] }, z), { after:true, only:["sure", "why", "turn"], start:"sure", land:"why" }), why:() => k === "x" ? `${cap(exW(3))} fits both, ${exW(1)} fits blue only, and ${exW(2)} fits orange only. So the circles overlap.` : whyRel(z.y) });
}
const an1 = t => `${/^[aeiou]/.test(t) ? "an" : "a"} ${t}`;
/* ---------- in symbols ---------- */
const SYML = { sweet:["AnB", "AuB"], mild:["AnB", "AuB", "~A"], medium:["AuB", "~A", "~B", "An~B", "~AnB", "~(AuB)"], spicy:["~(AuB)", "~(AnB)", "~AnB", "An~B", "~Au~B", "~An~B"] };
const SYMW = `<span class="symK">∩ and · ∪ or · ′ not</span>`;
function vnTapS(level){
  const w = pick(SYML[level]), T = SETR[w], low = lowL(level);
  return PKQ({ cat:"vn-sym", key:"ts" + w, q:`Tap every region that belongs to <b>${setW(w)}</b>.${low ? SYMW : ""}`, why:() => `${setW(w)} means ${SETT[w]}.${w === "~Au~B" ? " Only the overlap is left out." : w === "~An~B" ? " That is outside both circles." : ""}` },
    { G:vennPk({ labs:["A", "B"], big:true }), sol:T, what:["region", "regions"], how:"Tap the regions. There are four.", chk:onlyC(T, ["region", "regions"], w.includes("u") ? "∪ means in A or in B, or in both." : w.includes("n") ? "∩ means in A and in B, both at once." : "", w === "~A" || w === "~B" ? "Outside is a region too." : "") });
}
function vnSym(level){
  const w = pick(SYML[level]), T = SETR[w], B = Object.keys(SETR).filter(k => !sameL(SETR[k], T) && (level === "sweet" ? !k.includes("~") : true)), near = shuffle(B).sort((x, y) => Math.abs(SETR[x].length - T.length) - Math.abs(SETR[y].length - T.length)), L = []; near.forEach(k => { if(L.length < 3 && !L.some(j => sameL(SETR[j], SETR[k]))) L.push(k); });
  return CH({ cat:"vn-sym", key:"sy" + w, q:"Which one is shaded?", pic:vennQ({ labs:["A", "B"], big:true, shade:T }, "A Venn diagram with some of its regions shaded"), row:true, why:() => `The shaded part is ${SETT[w]}: ${setW(w)}.` }, [[setW(w)]].concat(L.map(k => [setW(k), `That is everything ${SETT[k]}.`])), 4);
}
/* ---------- sets of numbers ---------- */
function vnList(level){
  const z = cardsN(level, { lo:4, hi:9 }), N = level === "sweet" ? 10 : level === "mild" ? 12 : 15, w = pick(level === "mild" ? ["AnB", "AuB", "~A"] : ["AuB", "An~B", "~AnB", "~(AuB)", "~B"]), T = SETR[w], C = upTo(N).map(i => codeOf([z.a, z.b], IT("fm", i + 1))), sol = C.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0); if(sol.length < 2 || sol.length > 10 || !C.includes(3)) return null;
  return PKQ({ cat:"vn-sym", key:"ls" + w, q:`Use the numbers 1 to ${N}. A is the set of numbers that ${z.a.pp}. B is the set of numbers that ${z.b.pp}. Tap every number in <b>${setW(w)}</b>.${level === "mild" ? SYMW : ""}`, why:() => `A = ${setB(C.map((c, i) => c & 1 ? i + 1 : 0).filter(Boolean))}, and B = ${setB(C.map((c, i) => c & 2 ? i + 1 : 0).filter(Boolean))}. ${setW(w)} = ${setB(sol.map(i => i + 1))}.` },
    { G:rowPk(upTo(N).map(i => i + 1), { w:44, h:42, per:N === 15 ? 5 : N === 12 ? 6 : 5 }), sol, what:["number", "numbers"], how:"Tap the numbers.", chk:onlyC(sol, ["number", "numbers"]) });
}
const WRD = ["BANANA", "COFFEE", "KANGAROO", "PARRAMATTA", "PROBABILITY", "STATISTICS", "CHOCOLATE", "BALLOON", "WOOLLOOMOOLOO", "TASMANIA", "POPCORN"], WR2 = [["BONDI", "BEACH"], ["VENN", "TABLE"], ["TREE", "TABLE"], ["EMU", "MAGPIE"], ["PERTH", "HOBART"], ["DARWIN", "CAIRNS"], ["WAGGA", "MUDGEE"], ["RATIO", "TRIAL"], ["KOALA", "ALPACA"], ["SYDNEY", "DUBBO"]], uniqL = t => [...new Set(t)];
function vnWord(level){
  if(level === "mild" || level === "sweet"){ const t = pick(WRD), L = uniqL(t); return NUMQ({ cat:"vn-sym", key:"wd1", q:`A set lists each thing once. How many letters are in the set of letters in the word <b class="wrdS">${t}</b>?`, why:() => `Each letter is listed once: ${setB(L)}. That is ${L.length}.` }, [Fn(L.length, { int:true }, [[t.length, "That counts a letter each time it is written. In a set, each one counts once."]])], "@0@"); }
  const [p, q] = shuffle(pick(WR2)), A = uniqL(p), B = uniqL(q), I = A.filter(x => B.includes(x)), U = uniqL(p + q), w = pick(["u", "u", "n"]), k = w === "u" ? U : I;
  return NUMQ({ cat:"vn-sym", key:"wd2" + w, q:`A is the set of letters in <b class="wrdS">${p}</b>. B is the set of letters in <b class="wrdS">${q}</b>. How many letters are in <b>${setW(w === "u" ? "AuB" : "AnB")}</b>?`, why:() => `A = ${setB(A)}, B = ${setB(B)}. ${setW(w === "u" ? "AuB" : "AnB")} = ${setB(k)}: ${k.length}.` }, [Fn(k.length, { int:true }, [[p.length + q.length, "That counts every letter, even the ones that are repeated."], [A.length + B.length, "The letters in both words have been counted twice."], w === "u" ? [I.length, "That is A ∩ B: in both words."] : [U.length, "That is A ∪ B: in either word."]])], "@0@");
}
/* ---------- counted twice ---------- */
function vnUn(level){
  const R = crw(level), rev = !lowL(level) && half(), w = rev ? "m" : level === "mild" || level === "sweet" ? "or" : pick(["or", "0"]), or = R.V.or;
  const q = rev ? `${R.a} ${R.ppl} ${R.say.A}, and ${R.b} ${R.say.B}. Altogether, ${or} different ${R.ppl} said yes to at least one of the two. How many said yes to <b>both</b>?` : `Of ${R.N} ${R.ppl}, ${R.a} ${R.say.A}, ${R.b} ${R.say.B}, and ${R.m} said yes to both. How many said yes to <b>${w === "or" ? "at least one" : "neither"}</b>?`;
  return NUMQ({ cat:"vn-fill", key:"un" + w, q, ...(rev ? {} : spQ(mqR(R, { tab:1 }), { start:"both", stop:"both", only:["both", "left"], land:"left" })), why:() => rev ? `${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}, which is ${R.a + R.b - or} more than ${or}. Those ${R.m} were counted twice, so they are in both.` : `${NW(`${R.a} + ${R.b}`)} counts the ${R.m} in both twice: ${NW(`${R.a} + ${R.b} − ${R.m}`)} = ${or}.${w === "0" ? ` So ${NW(`${R.N} − ${or}`)} = ${R.n[0]} said yes to neither.` : ""}` },
    [Fn(w === "or" ? or : w === "0" ? R.n[0] : R.m, {}, [[R.a + R.b, "That counts the people in both twice."], [R.V.x, "That leaves out the people in both."], w === "0" ? [or, "That is at least one. Now take it from everyone."] : 0, w === "0" && R.N - R.a - R.b > 0 ? [R.N - R.a - R.b, "The people in both have been taken away twice."] : 0, [R.a + R.b + R.m, "The people in both are already in each number. Take them away once."]])], "@0@");
}
/* ---------- the chance ---------- */
function vnCh(level){
  const as = level === "medium" ? pick(["f", "p"]) : "f", R = as === "p" ? crowdR(Object.assign({ th:THS(level) }, mkC(40, 40, 2, { min:1 }))) : crw(level), id = pick(level === "sweet" ? ["A", "B", "3", "1"] : level === "mild" ? ["A", "b", "or", "2"] : ["or", "x", "a", "0"]), k = R.V[id], p = rat(k, R.N);
  return NUMQ({ cat:"vn-chance", key:"ch" + id, q:`One ${R.one} is picked at random from all ${R.N}. What is the chance that they <b>${R.say[id]}</b>?`, pic:vennQ(vnR(R)), calc:as === "p", why:() => `${SUMR[id] ? `${sumW(R, id)} of` : `${k} of`} the ${R.N} ${R.ppl}: ${cntF(k, R.N)}${as === "p" ? ` = ${pcT(p)}` : ""}.` },
    [chF(p, as, slipsR(R, id).filter(z => z[0] !== R.N && z[0] < R.N).map(z => [rat(z[0], R.N), z[1]]).concat(k < R.N - k ? [[rat(k, R.N - k), `Out of everyone: all ${R.N}, not just the others.`]] : [], [[rat(k, Math.max(k + 1, R.V.or)), `Out of everyone: the ${R.n[0]} outside the circles are here too.`]]))], "@0@");
}
/* ---------- guess the rule ---------- */
const RALL = { sweet:["even", "odd", "m:3", "m:5", "m:4", "g:10", "l:10", "f:12", "f:20"], mild:["even", "odd", "prime", "sq", "m:3", "m:4", "f:24", "f:18", "f:30", "l:14"], medium:["prime", "sq", "m:4", "m:6", "m:3", "f:36", "f:48", "d:3", "odd", "even", "m:5"], spicy:["sq", "cube", "p2", "d:3", "d:4", "even", "odd", "m:6", "m:9", "f:48", "f:36"] };
function vnGuess(level){
  const z = cardsN(level, { lo:7, hi:9 }), B = half(), r = B ? z.b : z.a, bit = B ? 2 : 1, bad = s => z.all.find(x => s.t(x) !== r.t(x)), L = shuffle(RALL[level].map(RU).filter(s => s.id !== r.id && bad(s))).sort((s, t) => z.all.filter(x => s.t(x) !== r.t(x)).length - z.all.filter(x => t.t(x) !== r.t(x)).length).slice(0, 3); if(L.length < 3) return null;
  const labs = B ? [labS(z.a), "?"] : ["?", labS(z.b)];
  return CH({ cat:"vn-rule", key:"gr", q:`What could the rule be for the <b>${B ? "orange" : "blue"}</b> circle?`, pic:vennQ({ labs, els:Object.fromEntries(z.G.map((g, i) => [i, g.map(x => x.k)])) }), row:true, why:() => `${cap(cdH(r.lab))} fits every number inside, and none of the numbers outside.` }, [[cdH(r.lab)]].concat(L.map(s => { const x = bad(s); return [cdH(s.lab), `${x.nm} is ${r.t(x) ? "inside" : "outside"}, but it ${s.t(x) ? s.vp : s.vn}.`]; })), 4); void bit;
}
/* ---------- three circles ---------- */
const TRI3 = { medium:[["even", "m:3", "g:10"], ["odd", "m:3", "l:20"], ["even", "m:5", "g:15"], ["f:24", "even", "g:3"], ["prime", "odd", "l:15"]], spicy:[["even", "sq", "g:20"], ["m:3", "sq", "even"], ["f:36", "sq", "even"], ["odd", "d:4", "g:20"], ["f:48", "m:4", "sq"]] };
function vnTri(level){
  const L = shuffle(pick(TRI3[level === "spicy" ? "spicy" : "medium"])).map(RU), N = level === "spicy" ? 50 : 30, G = {}; upTo(N).forEach(i => { const x = IT("fm", i + 1), c = codeOf(L, x); (G[c] = G[c] || []).push(x); }); const c = +pick(Object.keys(G).filter(k => +k !== 0 || half())), x = pick(G[c]);
  return PKQ({ cat:"vn-place", key:"tri", q:`Three rules, three circles. Where does <b>${x.nm}</b> go? Tap the region.`, why:() => L.map(r => fitsW(r, x)).join(" ") }, { G:vennPk({ labs:L.map(labS), W:410 }), sol:[c], what:["region", "regions"], how:"Tap one of the eight regions.", big:1, chk:on => on.length > 1 ? { nudge:"It can only be in one region. Choose one." } : on[0] === c ? true : `Look at ${labQ(L[[0, 1, 2].find(i => (on[0] ^ c) >> i & 1)])} again.` });
}
/* ---------- find one that fits ---------- */
function vnMake(level){
  const [a, b] = shuffle(pick(RPN[level])).map(RU), N = TOPN[level], G = [[], [], [], []]; upTo(N).forEach(i => { const x = IT("fm", i + 1); G[codeOf([a, b], x)].push(x); }); const bx = level === "sweet" ? [pick([1, 2, 3])] : level === "mild" ? shuffle([1, 2, 3]).slice(0, 2) : [1, 3, 2]; if(bx.some(c => !G[c].length)) return null;
  const P = vnOv({ labs:[labS(a), labS(b)] }, "A Venn diagram to fill in"), m = P.F.mid, val = r => Number.isInteger(r.x) && r.x >= 1 && r.x <= 2000;
  const it = OVQ({ cat:"vn-make", key:"mk" + bx.length, q:`Find ${bx.length === 1 ? "a whole number that belongs" : `${wordN(bx.length)} whole numbers that belong`} in the ${bx.length === 1 ? "box" : "boxes"}.`, calc:false, why:() => `These work: ${listAnd(bx.map(c => `${G[c][0].nm} in ${c === 3 ? "the overlap" : REGN[c]}`))}.` }, bx.map(c => Fn(G[c][0].v, { al:c === 3 ? "A number for the overlap" : `A number for ${REGN[c]}`, int:true })), P, bx.map(c => m[c]));
  it.steps[0].chk = V => { if(V.some(r => !val(r))) return "Use whole numbers from 1 up."; for(let i = 0; i < V.length; i++){ const x = IT("fm", V[i].x), c = codeOf([a, b], x); if(c !== bx[i]){ const r = (c ^ bx[i]) & 1 ? a : b; return `${x.nm} ${r.t(x) ? r.vp : r.vn}, so it belongs in ${REGN[c]}.`; } } return true; }; return it;
}
/* ---------- the fewest and the most ---------- */
function vnLeast(level){
  const R = level === "medium" && half() ? crwP({ over:true }) : crw(level, { k:{ over:true } }), lo = R.lo, hi = R.hi, u = R.P ? "%" : "";
  return FORMQ({ cat:"vn-least", key:"lm", q:`Of ${R.P ? "everyone here" : `${R.N} ${R.ppl}`}, ${PCF(R)(R.a)} ${R.say.A} and ${PCF(R)(R.b)} ${R.say.B}. We don’t know who said yes to both.`, ...spQ(mqR(R, { tab:1 }), { after:true, start:"twice", stop:"twice", only:["twice", "least", "most"], land:"most" }), calc:R.P, why:() => `${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}, which is ${lo} more than ${R.N}. So at least ${lo}${u} said yes to both. The most is ${hi}${u}: the smaller circle, all inside the bigger one.` },
    [rowF("The fewest in both", Fn(lo, R.P ? { unit:"%" } : {}, [[0, `Then there would be ${R.a + R.b}${u}, and there ${R.P ? "is only 100%" : `are only ${R.N}`}.`], [hi, "That is the most."], [R.N - R.a, "Add the two numbers. How far past everyone do they go?"], [R.N - R.b, "Add the two numbers. How far past everyone do they go?"]])), rowF("The most in both", Fn(hi, R.P ? { unit:"%" } : {}, [[Math.max(R.a, R.b), `Only ${hi}${u} ${R.a < R.b ? R.say.A : R.say.B}.`], [R.N, "Both can’t be more than either one."], [lo, "That is the fewest."]]))]);
}
/* ---------- what went wrong? ---------- */
const VNM = {
  whole:l => { const R = crw(l); return { q:`“${R.n[1]} ${R.say.A}.”`, pic:vennQ(vnR(R)), L:[["The overlap is part of the circle"], ["The people outside should count too", `They don’t: they ${R.say[0]}.`], ["The number in the overlap is wrong", "Nothing says so. Look at what was left out."]], w:`Everyone in the blue circle counts: ${sumW(R, "A")}.` }; },
  sum:l => { const R = crw(l); return { q:`“${R.a} ${R.say.A} and ${R.b} ${R.say.B}, so that is ${R.a + R.b} people.”`, L:[["Some people might be in both, and they were counted twice"], ["The two numbers should be multiplied", "That is for one thing and then another."], ["You can only add people who are in both", "It is the other way round: those are the ones to watch."]], w:`Take away the ones in both, so that everyone is counted once.` }; },
  trouble:l => { const x = pick([["12", "Even", "Multiple of 3"], ["15", "Multiple of 3", "Multiple of 5"], ["20", "Multiple of 4", "Multiple of 5"]]); return { q:`“${x[0]} fits both rules, so I wrote it twice: once in ‘${x[1]}’ only, and once in ‘${x[2]}’ only.”`, L:[["It goes once, in the overlap"], ["It should go outside both circles", "Outside is for numbers that fit neither rule."], [`It only fits ‘${x[1]}’`, "It fits both rules. Test it."]], w:"The overlap is for things that fit both rules. Everything is written once." }; },
  empty:l => { const p = pick([["prime", "Prime", "Multiple of 4", "every multiple of 4 has 2 as a factor"], ["odd", "Odd", "Multiple of 6", "every multiple of 6 is even"]]); return { q:`“I tried ten numbers for ‘${p[1]}’ and ‘${p[2]}’. None went in the overlap, and that proves it is always empty.”`, L:[["Ten numbers can’t prove it: it needs a reason"], ["The overlap is never empty", "Sometimes it is. Then the two rules are mutually exclusive."], ["Ten is enough, but not nine", "However many you try, there are more."]], w:`It is always empty, and here is the reason: ${p[3]}.` }; },
  un:l => ({ q:`“${setW("AuB")} is only the overlap.”`, L:[["∪ is everything in A or in B, or in both"], ["∪ is everything outside the circles", "That is the complement of A ∪ B."], ["∪ is A without the overlap", `That is ${setW("An~B")}.`]], w:`The overlap is ${setW("AnB")}: in A and in B.` }),
  comp:l => ({ q:`“${setW("~A")} is the part of B that isn’t in A.”`, L:[["It leaves out everything that is in neither circle"], ["It should leave out the outside", "Outside is not in A, so it belongs."], ["It should include the overlap", "The overlap is in A."]], w:`${setW("~A")} is everything that isn’t in A: B only, and outside both circles.` })
};
const vnMis = misQ("vn-mis", VNM, { sweet:["whole", "trouble"], mild:["whole", "sum", "trouble"], medium:["sum", "empty", "un", "comp"], spicy:["empty", "comp", "un"] });
const VNA = [
  ["Something in the overlap fits both rules.", "a", "That is what the overlap is for."], ["Something outside both circles fits one of the rules.", "n", "Outside is for things that fit neither."], ["The overlap has fewer things in it than either whole circle.", "s", "If blue is inside orange, the overlap is all of blue."], ["The two circles of a Venn diagram overlap.", "s", "They are apart when nothing can fit both rules."], ["The number in A ∪ B is the number in A plus the number in B.", "s", "Only when nothing is in both."],
  ["Everything in A ∩ B is also in A.", "a", "It is in A and in B."], ["The number in A and the number not in A add to everybody.", "a", "Everyone is in one of them, and nobody is in both."], ["There are more things in A ∩ B than in A ∪ B.", "n", "Everything in A ∩ B is in A ∪ B too."], ["If blue is inside orange, there is something in blue only.", "n", "All of blue is in orange."], ["A square goes in the overlap of ‘Rectangle’ and ‘Rhombus’.", "a", "It has 4 right angles and 4 equal sides."]
];
const vnAsn = level => asnQ({ cat:"vn-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Sketch two circles, and try some numbers." }, VNA, 3);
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
