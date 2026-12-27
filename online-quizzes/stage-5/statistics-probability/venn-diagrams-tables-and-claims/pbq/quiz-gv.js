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
ENG.wi = (function(HOOK){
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
  const STORE = "mmt.whoisit.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Who is it?", 2:"Which way round?", 3:"Who’s still in?", 4:"Which clue helps?", 5:"Spam or not?" };
  const SET0 = { tab:1, lvl:"a", cr:"mix", form:"f", cmp:"", sym:"", cls:null };
  const IC = {
    who:`<circle cx="12" cy="7.500" r="3.800"/><path d="M4.500 20.500C5 15.500 8 13.500 12 13.500S19 15.500 19.500 20.500"/><path d="M19 3.500v3M19 9v.1"/>`,
    way:`<path d="M4 8.500H19M15 4.500L19 8.500L15 12.500"/><path d="M20 16H5M9 12.500L5 16L9 20"/>`,
    words:`<path d="M4 5H20V16H11L6.500 20V16H4Z"/><path d="M8 9h8M8 12h5"/>`,
    clue:`<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15L20.500 20.500"/><path d="M8 10.500h5M10.500 8v5"/>`,
    mail:`<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3.500 7L12 13.500L20.500 7"/>`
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


  /* ================= chance/given.js: only these count now (the Probability series) =================
     After survey.js and andor.js and what they need. “Given” says who is still in. Everyone else steps back, and the chance is a share of the people who are left.
     Yellow is always the whole (who is still in) and green is always the part we are counting.
       labF(sp, key, x, y, n, d, tn, td, o) a fraction with its words: n of them (tn) out of d (td). o = { a: 0 to 1, the bottom comes first and then the top, w: the room it has, fs, o }
       placeP(box, L, Z) where everyone stands: L what each person has, Z = { id, in: who is still in, sp: who goes in the first group (or null) } · fieldS(sp, key, A, B, t, L, o) them on their way from one to the other
       chLine(sp, key, box, title, M) a line from 0 to 1 with a chance on it, and where it was before: M = [{ n, d, o, old }]
       onlyP(sp, key, F, t, whole, part, o) the yellow and the green, on a Venn (t = 0) or a table (t = 1)
       panF, panO, panS two groups side by side, each with its share as a bar of the same length · shareB one such bar
       mailF, mailS emails in a square: spam on the left, those that say a word at the bottom, and then only those · treeS its tree
       giv(R, g, x, form) a sentence about the chance of x when we only look at g: of, given, if, know, pick · hiG and hiGH pick out the little words that say who is still in
     ================= */
  const GVC = { w:"#fde047", wl:"#fef9c3", wd:"#a16207", p:"#4ade80", pl:"#dcfce7", pd:"#166534" };
  const chV = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? null : cT(rat(n, d));   /* a chance as a decimal or a percentage, when that is what is wanted */

  /* ---------------- a fraction that says what its two numbers are ---------------- */
  function labF(sp, key, x, y, n, d, tn, td, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, a = o.a == null ? 1 : o.a, fs = o.fs || ft(1.3), N = typeof n === "string" ? n : kn(n), D = typeof d === "string" ? d : kn(d), bw = Math.max(txW(N, fs), txW(D, fs)) + u * .9, h = fs * 1.36, room = Math.max(u * 2, (o.w || 1e3) - bw - u * .5), A = fitW(tn, room, ft(1)), B = fitW(td, room, ft(1)), f = Math.min(A.fs, B.fs, h / Math.max(A.L.length, B.L.length) / 1.1); A.fs = B.fs = f; const ww = Math.min(room, Math.max(...A.L.concat(B.L).map(t => txW(t, f, "ui")))), W = bw + u * .5 + ww, x0 = x - W / 2, g = Math.max(1.6, u * .12);
    const half = (id, T, y0, c, cd, t, L, z) => { if(t <= .003) return; sp.push(rawS(key + id, `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(bw)}" height="${f1(h)}" rx="${f1(u * .32)}" fill="${c}"/>${L.L.map((w, i) => oneText(x0 + bw + u * .5, y0 + h / 2 + f * .35 + (i - (L.L.length - 1) / 2) * f * 1.08, w, f, "start", "ui", cd, 1, false)).join("")}`, { z:3, o:op * t })); sp.push(txS(key + id + "t", x0 + bw / 2, y0 + h / 2 + fs * .35, T, { fs, c:COL.ink, fix:true, own:true, halo:false, o:op * t, z:3 })); void z; };
    half("n", N, y - h - g, GVC.p, GVC.pd, seg(a, .5, 1), A); half("d", D, y + g, GVC.w, "#713f12", seg(a, 0, .5), B); if(a > .3) sp.push(lnS(key + "l", [x0, y], [x0 + bw, y], COL.ink, { sw:Math.max(1.8, u * .13), z:3, o:op * seg(a, .3, .6) })); return { w:W, h:2 * h };
  }
  const labH = () => ft(1.3) * 1.36 * 2 + G.u * .6;   /* the room it needs */

  /* ---------------- people who step back ---------------- */
  const PLC = new Map();
  function placeP(b, L, Z){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([Z.id, L.join(""), Z.lw || 0, midY()])); let F = PLC.get(key); if(F) return F;
    const I = L.map((c, i) => i), In = I.filter(i => Z.in(L[i])), Out = I.filter(i => !Z.in(L[i])), all = !Z.back, hb = all ? 0 : Math.min(b.h * .27, u * 6.2), fy = b.y + (all ? 0 : hb + u * .5), f = { x:b.x + 2, y:fy, w:b.w - 4, h:b.y + b.h - fy - 2 }, bk = { x:b.x + 2, y:b.y + 2, w:b.w - 4, h:all ? 0 : hb - 2 };
    const hd = u * 1.75, lab = Z.sp ? u * 2.1 : u * .5, inn = { x:f.x + u * .5, y:f.y + hd, w:f.w - u, h:f.h - hd - lab }, B = Z.sp ? [In.filter(i => Z.sp(L[i])), In.filter(i => !Z.sp(L[i]))] : [In], lw = Z.sp ? Math.min(Z.lw || u * 8, (inn.w - u * 1.2) / 2) : 0, gap = Z.sp ? u * 1.4 : 0;
    let best = null; const mx = u * 6.4; for(let r = 1; r <= Math.max(1, In.length); r++){ const c = B.map(z => Math.ceil(z.length / r)), sc = c.reduce((a, v) => a + v, 0) || 1; let p = Math.min(inn.h / r, mx, (inn.w - gap) / (sc * MANW)); const fit = q => c.reduce((a, v) => a + Math.max(v * q * MANW, lw), 0) + gap <= inn.w + .5; while(p > 3 && !fit(p)) p *= .97; if(!best || p > best.p * 1.02) best = { r, c, p }; }
    const { c, p } = best, ws = c.map(v => Math.max(v * p * MANW, lw)), W = ws.reduce((a, v) => a + v, 0) + gap, P = [], S2 = [], R = Math.max(1, ...B.map((z, i) => c[i] ? Math.ceil(z.length / c[i]) : 0)); let x = inn.x + (inn.w - W) / 2; const y0 = inn.y + (inn.h - R * p) * .5;
    B.forEach((z, k) => { const cx = x + ws[k] / 2, m = c[k], rr = m ? Math.ceil(z.length / m) : 0; z.forEach((i, j) => { const row = Math.floor(j / m), n = Math.min(m, z.length - row * m); void rr; P[i] = { x:cx + (j - row * m - (n - 1) / 2) * p * MANW, y:y0 + (row + .5) * p, h:p * .95, o:1 }; }); S2.push({ x:cx, w:ws[k], n:z.length, y:y0 + R * p }); x += ws[k] + gap; });
    if(Out.length && !all){ const q = blockIn({ x:0, y:0, w:(bk.w - u * 1.2) / MANW, h:bk.h - u * 1.75 }, Out.length, { max:u * 3 }), w = q.cols * q.p * MANW, yy = bk.y + u * 1.55 + (bk.h - u * 1.75 - q.rows * q.p) / 2; Out.forEach((i, j) => { const row = Math.floor(j / q.cols), n = Math.min(q.cols, Out.length - row * q.cols); P[i] = { x:bk.x + bk.w / 2 + (j - row * q.cols - (n - 1) / 2) * q.p * MANW, y:yy + (row + .5) * q.p, h:q.p * .95, o:.42 }; }); void w; }
    F = { b, P, f, bk, S:S2, all, nIn:In.length, nOut:Out.length, sp:!!Z.sp, id:Z.id, yl:f.y + f.h - lab + u * 1.35 }; if(PLC.size > 80) PLC.clear(); PLC.set(key, F); return F;
  }
  /* o = { lab: [yes(n), no(n)] the words under the two groups, labO: 0 to 1, t1: the words on the front, star: the person who was picked, seen: is it known who } */
  function fieldS(sp, key, A, B, t, L, o){
    o = o || {}; const u = G.u, fr = mixR2(A.f, B.f, t), ob = A.all && B.all ? 0 : A.all ? seg(t, .1, .5) : B.all ? 1 - seg(t, .4, .8) : 1, bk = B.all ? A.bk : B.bk, tx = (k, x, y, s, f, c, q, a) => { if(q > .003) sp.push(txS(k + "_" + s, x, y, s, { cls:"ui", fs:f, c, a, fix:true, own:true, halo:false, o:q, z:2 })); };
    if(ob > 0){ sp.push(rawS(key + "k", `<rect x="${f1(bk.x)}" y="${f1(bk.y)}" width="${f1(bk.w)}" height="${f1(bk.h)}" rx="${f1(u * .6)}" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.6"/>`, { z:0, o:ob })); const w = (F, q) => F.all ? 0 : tx(key + "kt", bk.x + bk.w / 2, bk.y + u * 1.2, `Stepped back: ${kn(F.nOut)}`, ft(.95), COL.muted, q * ob, "middle"); if(A.nOut === B.nOut && !A.all) w(B, 1); else { w(A, 1 - seg(t, 0, .35)); w(B, seg(t, .6, .95)); } }
    sp.push(rawS(key + "f", `<rect x="${f1(fr.x)}" y="${f1(fr.y)}" width="${f1(fr.w)}" height="${f1(fr.h)}" rx="${f1(u * .7)}" fill="${GVC.wl}" stroke="#eab308" stroke-width="2.4"/>`, { z:0 }));
    const tt = F => o.t1 && F.all ? o.t1 : `Still in: ${kn(F.nIn)}`, ta = tt(A), tb = tt(B), ty = fr.y + u * 1.35, fz = ft(1.12); if(ta === tb) tx(key + "ft", fr.x + fr.w / 2, ty, tb, fz, "#713f12", 1, "middle"); else { tx(key + "ft", fr.x + fr.w / 2, ty, ta, fz, "#713f12", 1 - seg(t, 0, .35), "middle"); tx(key + "ft", fr.x + fr.w / 2, ty, tb, fz, "#713f12", seg(t, .6, .95), "middle"); }
    const lb = (F, q) => { if(F.sp && o.lab && q > 0) F.S.forEach((s, i) => { const z = o.lab[i](s.n), f = Math.min(ft(1.05), (s.w + u * .9) / Math.max(1e-6, txW(z, 1, "ui"))), w = txW(z, f, "ui") + u * .9; sp.push(rawS(`${key}lr${F.id}${i}`, `<rect x="${f1(s.x - w / 2)}" y="${f1(F.yl - u * 1.15)}" width="${f1(w)}" height="${f1(u * 1.75)}" rx="${f1(u * .5)}" fill="${i ? "#fff" : GVC.p}" stroke="${i ? "#cbd5e1" : "#22c55e"}" stroke-width="1.6"/>`, { z:1, o:q })); tx(`${key}lb${F.id}${i}`, s.x, F.yl, z, f, i ? COL.line : GVC.pd, q, "middle"); }); }, lo = o.labO == null ? 1 : o.labO; if(A.id === B.id) lb(B, lo); else { lb(A, (1 - seg(t, 0, .3)) * (o.labA == null ? 1 : o.labA)); lb(B, seg(t, .75, 1) * lo); }
    const M = L.map((c, i) => { const a = A.P[i], z = B.P[i]; if(t <= 0) return Object.assign({ c, i }, a); if(t >= 1) return Object.assign({ c, i }, z); const e = late(t, i, L.length, .3), q = walk(a, z, e); return { x:q.x, y:q.y, h:q.h, o:lerp(a.o, z.o, e), c, i }; }); M.sort((a, z) => a.y - z.y); if(M.length) sp.push(rawS(key + "p", M.map(m => manT(m.x, m.y, m.h, m.c, m.o)).join(""), { z:2 }));
    if(o.star != null){ const m = M.find(z => z.i === o.star); if(m) sp.push(rawS(key + "st", `<circle cx="${f1(m.x)}" cy="${f1(m.y)}" r="${f1(m.h * .6)}" fill="none" stroke="#db2777" stroke-width="${f1(Math.max(3, u * .22))}"/>`, { z:3 })); }
  }

  /* ---------------- a chance on a line from 0 to 1 ---------------- */
  const chH = () => G.u * 5.1;
  function chLine(sp, key, b, title, M, up){   /* up: the title goes above the line, when the line is short */
    const u = G.u, W = fitW(title, up ? b.w - u : Math.min(u * 7.4, b.w * .25), ft(1)), x0 = up ? b.x + u * 1.2 : b.x + W.w + u * 1.3, x1 = b.x + b.w - u * 1.4, y = b.y + b.h - u * 1.65, X = v => lerp(x0, x1, v), sw = u * .42; let s = `<rect x="${f1(x0)}" y="${f1(y - sw / 2)}" width="${f1(x1 - x0)}" height="${f1(sw)}" rx="${f1(sw / 2)}" fill="#e2e8f0"/>`; [0, .5, 1].forEach(v => { s += `<line x1="${f1(X(v))}" y1="${f1(y - u * .42)}" x2="${f1(X(v))}" y2="${f1(y + u * .42)}" stroke="#94a3b8" stroke-width="2"/>`; });
    sp.push(rawS(key + "g", s, { z:0 }), rawS(key + "w", linesS(W, up ? b.x + b.w / 2 : b.x + W.w / 2 + u * .2, up ? b.y - u * .9 : y - u * .2, COL.line), { z:1 }), txS(key + "a0", X(0), y + u * 1.4, "0", { fs:ft(.92), c:COL.muted, fix:true, own:true }), txS(key + "a5", X(.5), y + u * 1.4, S.set.form === "p" ? "50%" : S.set.form === "d" ? "0.5" : "½", { fs:ft(.92), c:COL.muted, fix:true, own:true }), txS(key + "a1", X(1), y + u * 1.4, S.set.form === "p" ? "100%" : "1", { fs:ft(.92), c:COL.muted, fix:true, own:true }));
    M.forEach((m, i) => { const op = m.o == null ? 1 : m.o; if(op <= .003) return; const v = m.v == null ? m.n / m.d : m.v, x = X(v); sp.push(rawS(key + "d" + (m.k || i), `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(m.old ? u * .42 : u * .62)}" fill="${m.old ? "#fff" : m.c || "#7c3aed"}" stroke="${m.old ? "#a78bfa" : "#fff"}" stroke-width="2.4"/>`, { z:m.old ? 2 : 3, o:op })); if(m.old || m.n == null) return; const T = m.t || chV(m.n, m.d), yy = y - u * 2.35, fs = ft(1.15); if(T || m.n === 0 || m.n === m.d) sp.push(txS(key + "v" + (m.k || i) + "_" + (T || m.n), clamp(x, x0, x1), yy + fs * .5, T || (m.n ? "1" : "0"), { fs:fs * 1.1, c:"#5b21b6", fix:true, own:true, o:op * (m.vo == null ? 1 : m.vo) })); else fracS(sp, key + "v" + (m.k || i) + "_" + m.n + "_" + m.d, x, yy, m.n, m.d, { fs, c:"#5b21b6", o:op * (m.vo == null ? 1 : m.vo) }); });
  }

  /* ---------------- the whole and the part, on a Venn or a table ---------------- */
  function onlyP(sp, key, F, t, whole, part, o){ o = o || {}; const wo = o.wo == null ? 1 : o.wo, po = o.po == null ? 1 : o.po, W = whole.filter(c => !part.includes(c) || po < 1); if(W.length && wo > 0) litS(sp, key + "w", F, t, W, { f:GVC.w, o:wo * 1.05 }); if(part.length && po > 0) litS(sp, key + "p", F, t, part, { f:GVC.p, o:po * 1.6 }); }

  /* ---------------- two groups side by side, and their shares ---------------- */
  /* a bar of the whole panel’s length: how much of this group is green */
  function shareB(sp, key, x, y, w, h, v, o){ o = o || {}; const op = o.o == null ? 1 : o.o, r = h * .28, g = o.g == null ? 1 : o.g, cp = key + (G.card ? "cc" : "cp"); sp.push(rawS(key, `<clipPath id="${cp}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}"/></clipPath><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="#fef9c3"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w * v * g)}" height="${f1(h)}" fill="${GVC.p}" clip-path="url(#${cp})"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="none" stroke="#a16207" stroke-width="1.8"/>`, { z:1, o:op })); }
  /* D = { L: [what each person on the left has, and on the right] or null, n, h: how many there are and how many we count, on each side, t: the two headings, w: [words after the number we count, for one and for more], t2 and w2: shorter ones for a small panel, hit(code), id } */
  const PANC = new Map();
  function panF(b, D){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([D.id, D.n, D.h, !!D.L])); let F = PANC.get(key); if(F) return F; const tall = b.h > b.w * 1.05, bb = tall ? Object.assign({}, b, { h:Math.min(b.h, b.w * 1.02) }) : b, gp = u * (tall ? .6 : 1.1), hw = (bb.w - gp) / 2, x = { x:bb.x, y:bb.y, w:hw, h:bb.h }, y = { x:bb.x + hw + gp, y:bb.y, w:hw, h:bb.h }, hd = u * 1.9, bar = u * (D.L ? 1.5 : 2.6), bot = bar + u * (D.L ? 2.5 : 3.2), R = [x, y].map(r => ({ x:r.x + 1, y:r.y, w:r.w - 2, h:r.h })), inn = R.map(r => ({ x:r.x + u * .5, y:r.y + hd, w:r.w - u, h:Math.max(u, r.h - hd - bot) })); let p = u * 5;
    if(D.L) inn.forEach((r, i) => { if(D.n[i]) p = Math.min(p, blockIn({ x:0, y:0, w:r.w / MANW, h:r.h }, D.n[i], { max:p }).p); }); if(!D.L && R[0].h > u * 9){ const h = u * 9; R.forEach(r => { r.y += (r.h - h) * midY(); r.h = h; }); inn.forEach((r, i) => { r.y = R[i].y + hd; r.h = h - hd - bot; }); }
    const cols = inn.map((r, i) => { const n = D.n[i], cm = Math.max(1, Math.floor(r.w / (p * MANW) + 1e-6)), need = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(r.h / p + 1e-6)))); return Math.min(cm, Math.max(need, Math.min(n || 1, Math.ceil(Math.sqrt(n * r.w / r.h / MANW))))); });
    F = { R, inn, p, bar, hd, bot, seat:(i, j) => { const r = inn[i], n = D.n[i], c = cols[i], rr = Math.ceil(n / c), row = Math.floor(j / c), m = Math.min(c, n - row * c); void m; return { x:r.x + r.w / 2 + (j % c - (c - 1) / 2) * p * MANW, y:r.y + (r.h - rr * p) / 2 + (row + .5) * p, h:p * .95 }; } }; if(PANC.size > 60) PANC.clear(); PANC.set(key, F); return F;
  }
  /* where each person of L goes: P[i] = [side, place on that side], those we count first */
  function panO(L, side, hit){ const P = [], c = [0, 0]; [true, false].forEach(h => L.forEach((z, i) => { if(!!hit(z) === h){ const s = side(z) ? 0 : 1; P[i] = [s, c[s]++]; } })); return P; }
  /* o = { cnt: [0 to 1, 0 to 1] the words and the bar on each side, o, sum: [words under each side] or null } */
  function panS(sp, key, F, D, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, tx = (k, x, y, s, f, c, q) => { if(q > .003) sp.push(txS(k + "_" + s, x, y, s, { cls:"ui", fs:f, c, fix:true, own:true, halo:false, o:q, z:2 })); };
    F.R.forEach((r, i) => { const q = o.cnt ? o.cnt[i] : 1, by = r.y + r.h - F.bar - u * .5, cx = r.x + r.w / 2, small = (t, w, f) => w / Math.max(1e-6, txW(t, 1, "ui")) < Math.max(ft(f) * .62, 10.5), hd = D.t2 && small(D.t[i], r.w - u * .6, 1.1) ? D.t2[i] : D.t[i], tw = f => Math.min(ft(f), (r.w - u * .6) / Math.max(1e-6, txW(hd, 1, "ui"))); sp.push(rawS(`${key}p${i}`, `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .7)}" fill="${GVC.wl}" stroke="#eab308" stroke-width="2.2"/>`, { z:0, o:op })); tx(`${key}t${i}`, cx, r.y + u * 1.3, hd, tw(1.1), "#713f12", op);
      const say = w => D.h[i] === 0 ? `Nobody ${w[0]}` : `${kn(D.h[i])} of the ${kn(D.n[i])} ${w[D.h[i] === 1 ? 0 : 1]}`, T = o.sum ? o.sum[i] : D.w2 && small(say(D.w), r.w - u * .8, 1.05) ? say(D.w2) : say(D.w); tx(`${key}w${i}`, cx, by - u * (D.L ? .6 : 1), T, Math.min(ft(D.L ? 1.05 : 1.25), (r.w - u * .8) / Math.max(1e-6, txW(T, 1, "ui"))), GVC.pd, op * q); const bw = r.w - u * 5, bx = r.x + u * .7, v = D.n[i] ? D.h[i] / D.n[i] : 0; shareB(sp, `${key}b${i}`, bx, by, bw, F.bar, v, { o:op, g:q });
      if(q > 0){ const c = rat(D.h[i], D.n[i]), X = r.x + r.w - u * 2.15, Y = by + F.bar / 2; if(S.set.form !== "f" && ends10(c) || c.d === 1) sp.push(txS(`${key}v${i}`, X, Y + u * .4, cT(c), { fs:ft(1.15), c:GVC.pd, fix:true, own:true, halo:false, o:op * q })); else fracS(sp, `${key}v${i}`, X, Y, c.n, c.d, { fs:ft(1.02), c:GVC.pd, o:op * q }); } });
  }

  /* ---------------- emails ---------------- */
  /* an envelope: a red edge and a red flap for spam, yellow when it says the word */
  const envH = (x, y, w, spam, say, o) => { const h = w * .68, a = w / 2, c = spam ? "#dc2626" : "#475569"; return `<g transform="translate(${f1(x)} ${f1(y)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}><rect x="${f1(-a)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * .08)}" fill="${say ? GVC.w : "#fff"}" stroke="${c}" stroke-width="${f1(Math.max(1.3, w * .07))}"/><path d="M${f1(-a)} ${f1(-h / 2 + w * .05)}L0 ${f1(h * .1)}L${f1(a)} ${f1(-h / 2 + w * .05)}" fill="${spam ? "#fecaca" : "none"}" stroke="${c}" stroke-width="${f1(Math.max(1.2, w * .06))}" stroke-linejoin="round"/></g>`; };
  /* D = { s: how many in 100 are spam, f: how many in 100 of those say the word, g: the same for the others, N: how many emails, w: the word }. The square is cut across by spam and up by the word, so an area is a number of emails */
  const mlN = D => { const S0 = D.N * D.s / 100, a = S0 * D.f / 100, b = (D.N - S0) * D.g / 100; return { S:S0, G:D.N - S0, a:Math.round(a), b:Math.round(b), t:Math.round(a) + Math.round(b) }; };
  function mailF(b, D){ const u = G.u, sd = Math.min(u * 6.6, b.w * .2), top = u * 2.3, H = b.h - top - u * .6, W = Math.min(b.w - 2 * sd, H * 1.7), x = b.x + (b.w - W) / 2, y = b.y + top + (b.h - top - u * .6 - Math.min(H, W * 1.05)) * midY(), h = Math.min(H, W * 1.05); return { b, x, y, w:W, h, sd, sw:W * D.s / 100 }; }
  /* o = { ts, tg: 0 to 1, the word is on the spam and on the others, ga: 0 to 1, only those with the word, lbS, lbG, lbN: 0 to 1, their labels } */
  function mailS(sp, key, F, D, o){
    o = o || {}; const u = G.u, n = mlN(D), ts = o.ts || 0, tg = o.tg || 0, ga = o.ga || 0, b = F.b, off = 1 - seg(ga, 0, .35), tag = (k, x, y, t, c, q, a, f) => { if(q > .003) sp.push(txS(k + "_" + t, x, y, t, { cls:"ui", fs:f || ft(1.02), c, a, fix:true, own:true, halo:false, o:q, z:3 })); };
    const T1 = `Spam: ${kn(n.S)}`, T2 = `Not spam: ${kn(n.G)}`, w1 = txW(T1, ft(1.02), "ui"), w2 = txW(T2, ft(1.02), "ui"), x2 = Math.min(b.x + b.w - w2 / 2 - 2, Math.max(F.x + F.sw + (F.w - F.sw) / 2, F.x + F.sw + w2 / 2 + u * .3)), x1 = Math.max(b.x + w1 / 2 + 2, Math.min(F.x + F.sw / 2, x2 - w2 / 2 - u * .9 - w1 / 2)); tag(key + "h1", x1, F.y - u * .85, T1, "#b91c1c", off, "middle"); tag(key + "h2", x2, F.y - u * .85, T2, COL.line, off, "middle");
    /* the labels beside the two parts that say the word */
    const say = (k, x, y, a, c, q) => { const L = [kn(c), "say", D.w]; if(q > .003) sp.push(rawS(key + k, `${oneText(x, y - u * .5, `${L[0]} say`, ft(1.02), a, "ui", "#713f12", 1, false)}${oneText(x, y + u * .8, D.w, ft(1.02), a, "ui", "#713f12", 1, false)}`, { z:3, o:q })); };
    say("ls", F.x - u * .5, F.y + F.h * (1 - D.f / 200), "end", n.a, off * (o.lbS || 0)); say("lg", F.x + F.w + u * .5, Math.min(F.y + F.h - u * 1.1, F.y + F.h * (1 - D.g / 200)), "start", n.b, off * (o.lbG || 0));
    if(D.N === 100){
      const cw = F.w / 10, ch = F.h / 10, ew = Math.min(cw * .84, ch * .84 / .68), cs = D.s / 10, M = [], gh = b.h - u * 5.4, r = (() => { let best = [1, 0]; for(let k = 1; k <= 10; k++){ const c = Math.ceil(n.t / k), w = Math.min((b.w - u) / c / 1.14, gh / k / .82, u * 4.2); if(w > best[1] * 1.02) best = [k, w]; } return best; })(), gw = r[1], cc = Math.ceil(n.t / r[0]), gx = b.x + b.w / 2 - cc * gw * 1.14 / 2, gy = b.y + u * 2.4 + (gh - r[0] * gw * .82) / 2; let js = 0, jg = n.a;
      for(let c = 0; c < 10; c++) for(let k = 0; k < 10; k++){ const spam = c < cs, sy = k < (spam ? D.f : D.g) / 10, q = spam ? ts : tg, tt = sy ? late(q, spam ? k : (c - cs) * 10 + k, 100, .5) : 0, x = F.x + (c + .5) * cw, y = F.y + F.h - (k + .5) * ch; if(!sy){ if(off > 0) M.push(envH(x, y, ew, spam, false, off)); continue; } const j = spam ? js++ : jg++; if(ga <= 0){ M.push(envH(x, y, ew, spam, tt > .5)); continue; } const e = ga >= 1 ? 1 : late(seg(ga, .2, 1), j, n.t, .25), X = gx + (Math.floor(j / r[0]) + .5) * gw * 1.14, Y = gy + (j % r[0] + .5) * gw * .82; M.push(envH(lerp(x, X, e), lerp(y, Y, e), lerp(ew, gw, e), spam, true)); }
      sp.push(rawS(key + "e", M.join(""), { z:2 })); const q = seg(ga, .75, 1); if(q > 0){ tag(key + "g0", b.x + b.w / 2, b.y + u * 1.4, `Still in: the ${kn(n.t)} emails that say ${D.w}`, "#713f12", q, "middle", ft(1.1)); pillsM(sp, key, b, gy + r[0] * gw * .82 + u * 1.5, n, q * (o.lbN == null ? 1 : o.lbN)); } return;
    }
    /* many emails: areas */
    const bx = b.x + b.w * .05, bw = b.w * .9, bh = Math.min(u * 5, b.h * .3), by = G.wide ? b.y + (b.h - bh) * .46 : Math.min(b.y + (b.h - bh) * .46, b.y + u * 6), A0 = { x:F.x, y:F.y + F.h * (1 - D.f / 100), w:F.sw, h:F.h * D.f / 100 }, B0 = { x:F.x + F.sw, y:F.y + F.h * (1 - D.g / 100), w:F.w - F.sw, h:F.h * D.g / 100 }, k = n.t ? n.a / n.t : 0, A1 = { x:bx, y:by, w:bw * k, h:bh }, B1 = { x:bx + bw * k, y:by, w:bw * (1 - k), h:bh }, e = ease(seg(ga, .2, 1)), R = (r, f, c, sw) => rrH(r, `fill="${f}" stroke="${c}" stroke-width="${sw}"`);
    if(off > 0) sp.push(rawS(key + "sq", R({ x:F.x, y:F.y, w:F.sw, h:F.h }, "#fee2e2", "#dc2626", 2.6) + R({ x:F.x + F.sw, y:F.y, w:F.w - F.sw, h:F.h }, "#f8fafc", "#475569", 2.6), { z:0, o:off }));
    const gr = (r, q) => ({ x:r.x, y:r.y + r.h * (1 - q), w:r.w, h:r.h * q }); if(ts > 0) sp.push(rawS(key + "a", R(mixR2(gr(A0, ga > 0 ? 1 : ease(ts)), A1, e), GVC.w, "#dc2626", 3), { z:1 })); if(tg > 0) sp.push(rawS(key + "b", R(mixR2(gr(B0, ga > 0 ? 1 : ease(tg)), B1, e), GVC.w, "#475569", 3), { z:1 }));
    const q = seg(ga, .75, 1); if(q > 0){ tag(key + "g0", b.x + b.w / 2, by - u * 1.1, `Still in: the ${kn(n.t)} emails that say ${D.w}`, "#713f12", q, "middle", ft(1.1)); pillsM(sp, key, b, by + bh + u * 1.6, n, q * (o.lbN == null ? 1 : o.lbN), bx, bw, k); }
  }
  function pillsM(sp, key, b, y, n, q, bx, bw, k){ if(q <= .003) return; const u = G.u, f = ft(1.05), L = [[`${kn(n.a)} spam`, "#fee2e2", "#dc2626", "#991b1b"], [`${kn(n.b)} not spam`, "#f1f5f9", "#475569", "#334155"]], W = L.map(z => txW(z[0], f, "ui") + u * 1.1), T = W[0] + W[1] + u * .9; let c = [b.x + b.w / 2 - T / 2 + W[0] / 2, b.x + b.w / 2 + T / 2 - W[1] / 2]; if(bw){ c = [Math.max(b.x + W[0] / 2 + 2, bx + bw * k / 2), Math.min(b.x + b.w - W[1] / 2 - 2, bx + bw * (1 + k) / 2)]; const gp = c[1] - c[0] - (W[0] + W[1]) / 2; if(gp < u * .5){ const d = (u * .5 - gp); if(c[0] - W[0] / 2 - d / 2 < b.x + 2) c[1] += d; else if(c[1] + W[1] / 2 + d / 2 > b.x + b.w - 2) c[0] -= d; else { c[0] -= d / 2; c[1] += d / 2; } } } L.forEach((z, i) => sp.push(rawS(key + "pl" + i, `<rect x="${f1(c[i] - W[i] / 2)}" y="${f1(y - u * .95)}" width="${f1(W[i])}" height="${f1(u * 1.9)}" rx="${f1(u * .55)}" fill="${z[1]}" stroke="${z[2]}" stroke-width="2"/>${oneText(c[i], y + f * .35, z[0], f, "middle", "ui", z[3], 1, false)}`, { z:3, o:q }))); }
  /* the same facts on a tree. lit: the top path */
  function treeS(sp, key, b, D, o){
    o = o || {}; const u = G.u, X = [b.x + u * .4, b.x + b.w * .4, b.x + b.w * .76], ys = [0, 1, 2, 3].map(i => b.y + b.h * (.12 + i * .25)), ym = [(ys[0] + ys[1]) / 2, (ys[2] + ys[3]) / 2], y0 = (ym[0] + ym[1]) / 2, f = ft(1.05), node = (k, x, y, t, c, bg) => { const W = fitW(t, Math.min(b.w * .22, u * 8), f), w = W.w + u * .9, h = W.L.length * W.fs * 1.2 + u * .6; sp.push(rawS(key + k, `<rect x="${f1(x)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .45)}" fill="${bg || "#fff"}" stroke="${c}" stroke-width="2.2"/>${linesS(W, x + w / 2, y, c)}`, { z:2 })); return x + w; };
    const r0 = node("n0", X[0], y0, "An email", COL.line), r1 = node("n1", X[1], ym[0], "Spam", "#b91c1c", "#fee2e2"), r2 = node("n2", X[1], ym[1], "Not spam", "#475569", "#f1f5f9"), br = (k, x1, y1, x2, y2, t, on) => { sp.push(lnS(key + k, [x1, y1], [x2, y2], on ? GVC.wd : COL.soft, { sw:on ? 5 : 2.6, z:0 })); const mx = lerp(x1, x2, .55), my = lerp(y1, y2, .55), w = txW(t, ft(1.1)) + u * .5; sp.push(rawS(key + k + "p", `<rect x="${f1(mx - w / 2)}" y="${f1(my - u * .8)}" width="${f1(w)}" height="${f1(u * 1.6)}" rx="4" fill="#fff"/>`, { z:1 })); sp.push(txS(key + k + "t", mx, my + ft(1.1) * .35, t, { fs:ft(1.1), c:on ? GVC.wd : COL.line, fix:true, own:true, halo:false, z:2 })); };
    const say = `Says ${D.w}`, not = `Doesn’t`; ["a", "b", "c", "d"].forEach((k, i) => node("l" + k, X[2], ys[i], i % 2 ? not : say, i % 2 ? COL.muted : "#713f12", i % 2 ? "#fff" : GVC.w));
    br("b1", r0, y0, X[1], ym[0], `${vs(D.s)}%`, o.lit); br("b2", r0, y0, X[1], ym[1], `${vs(100 - D.s)}%`); br("b3", r1, ym[0], X[2], ys[0], `${vs(D.f)}%`, o.lit); br("b4", r1, ym[0], X[2], ys[1], `${vs(100 - D.f)}%`); br("b5", r2, ym[1], X[2], ys[2], `${vs(D.g)}%`); br("b6", r2, ym[1], X[2], ys[3], `${vs(100 - D.g)}%`);
  }

  /* ---------------- sentences: who are we looking at, and who are we counting? ----------------
     g: a name from GRP (A, B, a, b) or "N" for everyone · x: what we are counting, a name from GRP, or 3 for both */
  const plG = R => R.fair || R.P ? "people" : "students", inG = g => g === "N" ? [0, 1, 2, 3] : GRP[g].slice(), hitG = (g, x) => inG(g).filter(c => (x === "3" || x === 3 ? [3] : GRP[x]).includes(c));
  function giv(R, g, x, form){
    const a = R.one, s = R.say, s1 = R.say1, P = plG(R); if(g === "N") return x === "3" || x === 3 ? `The chance that a ${a} ${sayN(R, "and", 1)}` : `The chance that a ${a} ${s1[x]}`;
    return { of:`Of the ${P} who ${s[g]}, the fraction who ${s[x]}`, given:`The chance that a ${a} ${s1[x]}, given that they ${s[g]}`, if:`If a ${a} ${s1[g]}, then the chance that they ${s[x]}`, know:`Knowing that a ${a} ${s1[g]}, the chance that they ${s[x]}`, pick:`The chance that one of the ${P} who ${s[g]}${x === String(x).toUpperCase() ? " also" : ""} ${s1[x]}` }[form];
  }
  const GW = "Of the|given that|If|then|Knowing that|one of the", GN = "and|not|don’t|doesn’t|can’t|didn’t";
  const hiG = t => t.replace(new RegExp(`(^|[\\s,])(${GW})(?=\\s)`, "g"), (m, a, w) => a + w.split(" ").map(z => `[p]${z}[/]`).join(" ")), hiGH = t => t.replace(new RegExp(`(^|[\\s,‘])(${GW})(?=\\s)`, "g"), `$1<b class="c3">$2</b>`); void GN;


  /* ================= the questions: a few to start with, and as many more as we like ================= */
  /* three things a person can have: 1 a hat, 2 a balloon, 4 a scarf, added up. n in a question is how many people have each set of things */
  const TH = ["hat", "balloon", "scarf"], hasI = (c, i) => c >> i & 1, sumN = (n, f) => n.reduce((a, v, c) => a + (f(c) ? v : 0), 0);
  /* what somebody has, in words: “have a hat”, “doesn’t have a scarf”. A class’s own question has its own words */
  const hv = (q, i, y, one) => q.th && q.own ? clA(PR[q.th[i]], !y, one) : `${one ? y ? "has" : "doesn’t have" : y ? "have" : "don’t have"} a ${TH[i]}`;
  /* the question itself: “do they have a hat”, “can they whistle”, “did they ride the big wheel” */
  const doQ = (q, i) => { if(!(q.th && q.own)) return `do they have a ${TH[i]}`; const p = PR[q.th[i]], b = p.nv.split(" "); return p.v === "can" ? `can they ${p.o}` : `${b[0] === "didn’t" ? "did" : "do"} they ${b[1]} ${p.o}`; };
  const yesV = (q, i, one) => { const v = q.th && q.own ? PR[q.th[i]].v : "have"; return v === "can" ? v : v === "had" || v === "rode" ? "did" : one ? "does" : "do"; };   /* “31 can”, when there is no room for the rest */
  const noV = (q, i, one) => q.th && q.own ? (one ? PR[q.th[i]].nv1 : PR[q.th[i]].nv).split(" ")[0] : one ? "doesn’t" : "don’t";
  const fitsC = (c, cl) => cl.every(([i, y]) => hasI(c, i) === y), stC = (n, t, cl) => ({ n:sumN(n, c => fitsC(c, cl)), h:sumN(n, c => fitsC(c, cl) && hasI(c, t)) });
  const oneV = p => PR[p[0]].v === PR[p[1]].v, FAIR1 = FAIR.filter(oneV), HAND1U = HANDS_UP.filter(oneV), PAIRS = () => S.set.cr === "fair" ? FAIR1 : S.set.cr === "class" ? HAND1U : FAIR1.concat(HAND1U);
  /* t: the thing we want to know about · c: the clues, [thing, 1 yes or 0 no] */
  const L1 = {
    a:[{ n:[7, 1, 1, 4, 5, 1, 3, 2], t:0, c:[[1, 1], [2, 1]] }, { n:[5, 6, 1, 3, 3, 2, 3, 1], t:1, c:[[0, 1], [2, 1]] }, { n:[2, 5, 2, 1, 6, 2, 3, 6], t:2, c:[[1, 1], [0, 1]] }],
    b:[{ n:[1, 7, 3, 5, 6, 4, 7, 3], t:0, c:[[2, 0], [1, 1]] }, { n:[5, 2, 3, 5, 2, 3, 7, 6], t:1, c:[[2, 0], [0, 0]] }, { n:[3, 2, 6, 6, 6, 7, 1, 6], t:2, c:[[1, 1], [0, 0]] }],
    c:[{ pct:1, n:[14, 5, 7, 15, 12, 9, 32, 6], t:0, c:[[2, 0], [1, 1]] }, { pct:1, n:[21, 5, 12, 7, 6, 9, 29, 11], t:1, c:[[2, 1], [0, 1]] }, { pct:1, n:[14, 9, 33, 6, 16, 7, 5, 10], t:2, c:[[0, 1], [1, 0]] }]
  };
  const L2 = {
    a:[{ th:["hat", "bal"], N:24, a:6, b:12, m:4 }, { th:["whi", "jug"], N:26, a:15, b:7, m:5 }, { th:["pop", "flo"], N:28, a:8, b:14, m:6 }, { th:["ins", "tea"], N:25, a:9, b:16, m:6 }],
    b:[{ th:["whl", "dod"], N:80, a:45, b:24, m:18 }, { th:["oli", "pin"], N:60, a:20, b:35, m:14 }, { th:["hat", "bal"], N:90, a:25, b:48, m:16 }],
    c:[{ th:["hat", "bal"], N:100, pct:1, a:60, b:25, m:20 }, { th:["whi", "ton"], N:100, pct:1, a:36, b:75, m:27 }, { th:["pop", "flo"], N:100, pct:1, a:70, b:40, m:28 }]
  };
  /* the sentences of tab 3: [who is still in, who we are counting, how it is said] */
  const L3 = {
    a:[{ th:["hat", "bal"], N:24, a:14, b:12, m:8, S:[["B", "A", "of"], ["A", "B", "given"], ["N", 3, "and"]], sm:["B", "A", "given"] }, { th:["whi", "jug"], N:26, a:15, b:9, m:6, S:[["A", "B", "of"], ["B", "A", "given"], ["N", 3, "and"]], sm:["A", "B", "given"] }, { th:["pop", "flo"], N:28, a:12, b:17, m:7, S:[["B", "A", "of"], ["A", "B", "given"], ["N", 3, "and"]], sm:["A", "B", "of"] }],
    b:[{ th:["whl", "dod"], N:80, a:46, b:35, m:21, S:[["A", "B", "if"], ["b", "A", "know"]], sm:["B", "A", "if"], re:0 }, { th:["oli", "pin"], N:60, a:26, b:37, m:15, S:[["B", "A", "know"], ["a", "B", "if"]], sm:["A", "B", "know"], re:2 }, { th:["hat", "bal"], N:90, a:52, b:41, m:23, S:[["B", "A", "if"], ["a", "B", "given"]], sm:["A", "B", "if"], re:1 }],
    c:[{ th:["whi", "ton"], N:100, pct:1, a:62, b:45, m:27, S:[["a", "B", "given"], ["B", "a", "pick"]], sm:["a", "B", "pick"], re:3 }, { th:["mor", "thu"], N:240, a:96, b:150, m:54, S:[["b", "A", "pick"], ["A", "b", "know"]], sm:["b", "A", "know"], re:4 }, { th:["pop", "flo"], N:100, pct:1, a:35, b:58, m:17, S:[["b", "a", "given"], ["A", "b", "if"]], sm:["A", "b", "pick"], re:2 }]
  };
  /* every … is …: what it does and doesn’t tell us. s the fact, in and out the two groups (one inside the other), ok what follows, no: the same thing turned round, and the same mistake made with two noes */
  const REAL = [
    { s:"Every prize winner had a ticket.", in:"Won a prize", out:"Had a ticket", ok:"If someone won a prize, then they had a ticket", no:[["If someone had a ticket, then they won a prize", "That turns it round. Plenty of people had a ticket and won nothing."], ["If someone didn’t win, then they had no ticket", "Plenty of people had a ticket and didn’t win."]] },
    { s:"Every square is a rectangle.", in:"Squares", out:"Rectangles", ok:"If a shape is a square, then it is a rectangle", no:[["If a shape is a rectangle, then it is a square", "That turns it round. A 3 by 5 rectangle isn’t a square."], ["If a shape isn’t a square, then it isn’t a rectangle", "A 3 by 5 rectangle isn’t a square, but it is a rectangle."]] },
    { s:"The big wheel always stops when it rains.", in:"It is raining", out:"The wheel has stopped", ok:"If it is raining, then the wheel has stopped", no:[["If the wheel has stopped, then it is raining", "That turns it round. It could have stopped because of the wind."], ["If it isn’t raining, then the wheel is going", "It could have stopped because of the wind."]] },
    { s:"Every helper at the fair wears a yellow vest.", in:"Helpers", out:"Yellow vests", ok:"If someone is a helper, then they wear a yellow vest", no:[["If someone wears a yellow vest, then they are a helper", "That turns it round. A bike rider might wear one too."], ["If someone isn’t a helper, then they don’t wear a yellow vest", "A bike rider might wear one too."]] },
    { s:"Every multiple of 10 is even.", in:"Multiples of 10", out:"Even numbers", ok:"If a number is a multiple of 10, then it is even", no:[["If a number is even, then it is a multiple of 10", "That turns it round. 4 is even."], ["If a number isn’t a multiple of 10, then it isn’t even", "4 isn’t a multiple of 10, but it is even."]] }
  ];
  /* tab 4: t what we want to know, h the clue that helps, u the one that doesn’t */
  const L4 = {
    a:[{ n:[4, 2, 2, 2, 8, 1, 1, 5], t:0, h:1, u:2 }, { n:[1, 2, 2, 5, 5, 7, 2, 1], t:1, h:2, u:0 }, { n:[1, 5, 3, 6, 3, 1, 5, 1], t:2, h:0, u:1 }],
    b:[{ n:[2, 1, 7, 2, 2, 5, 1, 10], t:0, h:2, u:1 }, { n:[1, 11, 7, 1, 1, 5, 3, 1], t:1, h:0, u:2 }, { n:[6, 5, 2, 1, 1, 3, 11, 6], t:2, h:1, u:0 }],
    c:[{ n:[68, 11, 12, 109, 8, 8, 12, 22], t:0, h:1, u:2 }, { n:[188, 12, 37, 13, 37, 83, 7, 23], t:2, h:0, u:1 }, { n:[60, 52, 41, 10, 40, 8, 109, 80], t:1, h:2, u:0 }]
  };
  /* tab 5: s how many in 100 are spam, f how many in 100 of those say the word, g the same for the rest; w2, f2, g2: another word */
  const L5 = {
    a:[{ N:100, s:10, f:80, g:20, w:"FREE", w2:"WINNER", f2:50, g2:0 }, { N:100, s:20, f:90, g:50, w:"FREE", w2:"URGENT", f2:60, g2:10 }, { N:100, s:10, f:90, g:30, w:"WINNER", w2:"BONUS", f2:60, g2:10 }],
    b:[{ N:1000, s:10, f:70, g:15, w:"FREE", w2:"WINNER", f2:40, g2:1 }, { N:1000, s:20, f:70, g:25, w:"PRIZE", w2:"URGENT", f2:35, g2:5 }, { N:1000, s:30, f:60, g:25, w:"FREE", w2:"BONUS", f2:20, g2:2 }],
    c:[{ N:10000, s:5, f:90, g:8, w:"FREE", w2:"WINNER", f2:60, g2:1 }, { N:10000, s:2, f:95, g:5, w:"PRIZE", w2:"URGENT", f2:50, g2:1 }, { N:10000, s:4, f:75, g:6, w:"FREE", w2:"BONUS", f2:45, g2:2 }]
  };
  const WD5 = ["FREE", "WINNER", "PRIZE", "URGENT", "BONUS"];
  const mk100 = k => { for(;;){ const c = [...Array(k - 1).keys()].map(() => rnd(1, 99)).sort((a, b) => a - b), L = [0, ...c, 100].map((v, i, A) => i ? v - A[i - 1] : null).slice(1); if(L.every(v => v >= 5) && new Set(L).size === k) return L; } };
  /* a crowd where each clue leaves enough people, and changes the chance by enough to see (or not at all) */
  function ok1(n, t, c, l){
    const N = sumN(n, () => 1), s = [[], [c[0]], c].map(z => stC(n, t, z)), p = s.map(z => z.h / z.n), far = (a, b) => Math.abs(a - b) < 1e-9 || Math.abs(a - b) >= .09; if(p[0] < .2 || p[0] > .72) return false; if(s[1].n < (l === "c" ? 25 : 8) || s[1].n > N * .62 || s[1].h < 2 || s[1].n - s[1].h < 2) return false; if(s[2].n < (l === "c" ? 12 : 3) || s[2].n > s[1].n - 2 || s[2].h < 1 || s[2].h === s[2].n) return false;
    return far(p[0], p[1]) && far(p[1], p[2]) && s[1].n - s[1].h !== s[1].h;
  }
  function mk1(l){ for(;;){ const [t, i, j] = shuffle([0, 1, 2]), n = l === "c" ? mk100(8) : [...Array(8).keys()].map(() => rnd(0, l === "a" ? 6 : 7)), N = sumN(n, () => 1), c = [[i, l === "a" ? 1 : rnd(0, 1)], [j, l === "a" ? 1 : rnd(0, 1)]]; if(l === "a" && (N < 22 || N > 28) || l === "b" && (N < 28 || N > 38 || c[0][1] && c[1][1]) || !ok1(n, t, c, l)) continue; return Object.assign({ n, t, c }, l === "c" ? { pct:1 } : {}); } }
  /* one clue helps a lot, and the other doesn’t change the chance at all: the share with t is exactly the same with it and without it */
  const shN = (n, t, i, y) => ({ n:sumN(n, c => hasI(c, i) === y), h:sumN(n, c => hasI(c, i) === y && hasI(c, t)) }), ritN = (n, t, i) => [0, 1].reduce((a, y) => { const z = shN(n, t, i, y); return a + Math.max(z.h, z.n - z.h); }, 0);
  function ok4(q){ const { n, t, h, u } = q, N = sumN(n, () => 1), T = sumN(n, c => hasI(c, t)), Y = shN(n, t, h, 1), Z = shN(n, t, h, 0), U = shN(n, t, u, 1), W = shN(n, t, u, 0); if(!U.n || !W.n || !Y.n || !Z.n || U.h * W.n !== W.h * U.n || U.n === W.n || Y.n === Z.n) return false; return Math.abs(Y.h / Y.n - Z.h / Z.n) >= .4 && Z.h > 0 && Y.h < Y.n && Y.h > 0 && Z.h < Z.n && ritN(n, t, h) >= ritN(n, t, u) + N * .15 && T !== N - T && U.h >= 1 && W.h >= 1; }
  function mk4(l){
    for(;;){ const [t, h, u] = shuffle([0, 1, 2]), big = l === "c", [pn, pd] = pick([[1, 3], [2, 3], [2, 5], [3, 5], [1, 4], [3, 8]]), k = big ? pick([10, 20]) : 1, a = pd * rnd(1, 4) * k, b = pd * rnd(1, 5) * k, N = a + b; if(a === b || (big ? N < 200 || N > 400 : N < (l === "a" ? 20 : 26) || N > (l === "a" ? 28 : 38))) continue;
      const T1 = a * pn / pd, T0 = b * pn / pd, F1 = a - T1, F0 = b - T0; if(![T1, T0, F1, F0].every(isInt)) continue; const x = rnd(0, T1), y = rnd(0, T0), z = rnd(0, F1), w = rnd(0, F0), n = Array(8).fill(0), put = (tt, hh, uu, v) => { n[(tt << t) + (hh << h) + (uu << u)] += v; }; put(1, 1, 1, x); put(1, 0, 1, T1 - x); put(1, 1, 0, y); put(1, 0, 0, T0 - y); put(0, 1, 1, z); put(0, 0, 1, F1 - z); put(0, 1, 0, w); put(0, 0, 0, F0 - w); const q = { n, t, h, u }; if(ok4(q)) return q; }
  }
  /* both ways round, and clearly different */
  function mk2(l){ for(;;){ const c = l === "a" ? mkC(22, 30, 1) : l === "b" ? mkC(50, 100, 1, { min:4 }) : Object.assign({ pct:1 }, mkC(100, 100, 1, { min:4 })); if(c.m >= 3 && Math.abs(c.m / c.a - c.m / c.b) >= .12 && c.a - c.m !== c.m && c.b - c.m !== c.m) return c; } }
  const oddP = p => p > .44 && p < .47 || p > .53 && p < .56;   /* too close to “about half” to argue about */
  function mk5(l){ for(;;){ const N = l === "a" ? 100 : l === "b" ? 1000 : 10000, r = (a, b, k) => rnd(a / k, b / k) * k, [w, w2] = shuffle(WD5), q = l === "a" ? { s:r(10, 30, 10), f:r(60, 90, 10), g:r(10, 60, 10), f2:r(20, 60, 10), g2:r(0, 20, 10) } : l === "b" ? { s:r(10, 40, 10), f:r(50, 90, 10), g:r(5, 40, 5), f2:r(10, 50, 5), g2:r(1, 5, 1) } : { s:rnd(1, 9), f:r(60, 95, 5), g:rnd(2, 12), f2:r(20, 60, 5), g2:rnd(1, 3) }; Object.assign(q, { N, w, w2 });
      const A = mlN(q), B = mlN(Object.assign({}, q, { f:q.f2, g:q.g2 })), p = A.a / A.t, p2 = B.a / B.t; if([A.S * q.f, A.G * q.g, A.S * q.f2, A.G * q.g2].some(v => v % 100) || oddP(p) || p > .7 || p2 - p < .15 || A.b === A.a || q.g > q.f / 2 || p > q.f / 100 - .1 || B.b === 0 && l !== "a" || l === "a" && A.t > 60) continue; return q; } }
  function gen(t, l){
    if(t === 1) return Object.assign({ tab:t, l }, mk1(l)); if(t === 4) return Object.assign({ tab:t, l }, mk4(l)); if(t === 5) return Object.assign({ tab:t, l }, mk5(l)); const th = pick(PAIRS()); if(t === 2) return Object.assign({ tab:t, l, th }, mk2(l));
    const c = l === "a" ? mkC(22, 32, 1) : l === "b" ? mkC(50, 100, 1, { min:4 }) : Math.random() < .5 ? Object.assign({ pct:1 }, mkC(100, 100, 1, { min:4 })) : mkC(200, 400, 2, { min:6 }), F = { a:["of", "given"], b:["if", "know", "given", "of"], c:["given", "pick", "know", "if"] }[l], [f1, f2, f3] = shuffle(F.concat(F)), g = pick(["A", "B"]), o = g === "A" ? "B" : "A", nt = z => z.toLowerCase();
    if(l === "a") return Object.assign({ tab:t, l, th }, c, { S:[[g, o, "of"], [o, g, "given"], ["N", 3, "and"]], sm:pick([[g, o, "given"], [o, g, "of"]]) }); if(l === "b") return Object.assign({ tab:t, l, th }, c, { S:[[g, o, f1], [pick([nt(o), nt(g)]), null, f2]].map(z => z[1] ? z : [z[0], z[0] === nt(g) ? o : g, z[2]]), sm:[g, o, f3], re:rnd(0, REAL.length - 1) });
    const a = nt(g); return Object.assign({ tab:t, l, th }, c, { S:[[a, pick([o, nt(o)]), f1], [o, a, f2]], sm:pick([[a, o, f3], [o, a, f3]]), re:rnd(0, REAL.length - 1) });
  }
  const LISTS = { 1:L1, 2:L2, 3:L3, 4:L4, 5:L5 };
  const listOf = (t, l) => { const L = LISTS[t][l], C = S.set.cr, ok = L.filter(w => C === "mix" || !w.th || (C === "fair") === isF(w.th)); return (ok.length ? ok : L).map(w => () => Object.assign({ tab:t, l }, w)); };

  /* ================= small things every tab uses ================= */
  const sw = (L, id, d) => L.P[id] || (L.P[id] = Object.assign({ on:[], ok:0, msg:"", good:0, tries:0 }, d || {}));
  const capV = b => b.h > b.w * 1.08 ? Object.assign({}, b, { h:b.w * 1.08 }) : b;
  const Rt = t => `That’s right: ${t}`, idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k), only = t => `<b class="c3">${t}</b>`;
  /* a chance as counted, and its shorter name if it has one: 6/10 = 3/5 */
  const cU2 = (n, d, f) => { const c = rat(n, d), a = f ? FR(f(n), f(d)) : S.set.form === "f" || !ends10(c) ? FR(kn(n), kn(d)) : cH(c); return n === 0 ? "0" : `${a}${f || S.set.form === "f" ? c.d < d || f ? ` = ${f && ends10(c) && (S.set.form === "p" || S.set.form !== "d" && 100 * c.n % c.d === 0) ? cT(c, "p") : cH(c)}` : "" : ""}`; };
  const symN = (R, z) => z === 3 ? `${lcF(R.labs.a)} and ${lcF(R.labs.b)}` : { A:lcF(R.labs.a), B:lcF(R.labs.b), a:lcF(R.labs.nA), b:lcF(R.labs.nB) }[z], symL = (R, g, x, n, d, o) => S.set.sym ? LINE(g === "N" ? `P(${symN(R, x)}) = ${n === 0 ? 0 : FR(kn(n), kn(d))}` : `P(${symN(R, x)} | ${symN(R, g)}) = ${n === 0 ? 0 : FR(kn(n), kn(d))}`, o) : null;
  const shW = p => p.lab.length > 12 ? p.sh : p.lab, noW = p => p.no.length > 16 ? `No ${lcF(p.sh)}` : p.no, two2 = (R, o) => twoO(R, null, Object.assign({ A:shW(R.A), nA:noW(R.A), B:shW(R.B), nB:noW(R.B) }, o));   /* short names, so that the picture can be read from the back of the room */
  const TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"], tmT = P => `<div class="tiles">${tile(`${TMK[0]} Star`, P[0], "tm0")}${tile(`${TMK[1]} Moon`, P[1], "tm1")}</div>`, tmW = P => { const d = P[0] - P[1]; return d ? `${TEAM[d > 0 ? 0 : 1]} wins.` : "A draw."; };
  /* the value of a choice (a fraction, a decimal or a percentage), and a question whose choices are all different in value: 6/12 and 1/2 are never both there */
  const valH = h => { const t = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "").replace(/,(?=\d{3})/g, "").split("=")[0].trim(); let m = t.match(/^([\d.]+)(%?)\/([\d.]+)%?$/); if(m) return +m[1] / +m[3]; m = t.match(/^([\d.]+)(%?)$/); return m ? +m[1] / (m[2] ? 100 : 1) : null; };
  const askF = (q, L, o) => { const V = []; return askD(q, L.filter(z => { if(!z) return false; const v = valH(z[0]); if(v == null) return true; if(!isFinite(v) || V.some(w => Math.abs(w - v) < 1e-9)) return false; V.push(v); return true; }), o); };

  /* ================= tab 1: who is it? ================= */
  /* who fits a list of clues, in words: “have a balloon and a scarf”, “have a scarf but no hat” */
  function clW(q, cl, one){
    if(!cl.length) return ""; if(q.own) return cl.map(([i, y]) => hv(q, i, y, one)).join(" and "); const Y = cl.filter(z => z[1]).map(z => "a " + TH[z[0]]), W = cl.filter(z => !z[1]).map(z => TH[z[0]]), h = one ? "has" : "have", d = one ? "doesn’t have" : "don’t have";
    return Y.length ? `${h} ${Y.join(" and ")}${W.length ? ` but no ${W.join(" or ")}` : ""}` : `${d} ${W.map(z => "a " + z).join(" or ")}`;
  }
  const nmQ = (q, i, y) => q.own ? lcF(y === 0 ? PR[q.th[i]].no : PR[q.th[i]].sh) : `${y === 0 ? "no " : ""}${TH[i]}`, ofT = q => q.own ? `Chance: ${nmQ(q, q.t)}` : `Chance of a ${TH[q.t]}`;
  function derive1(q){
    const N = sumN(q.n, () => 1), P = !!q.pct, own = !!q.own, c1 = [q.c[0]], c2 = own ? [[q.c[0][0], 1 - q.c[0][1]]] : q.c, r = sRng(hashS(q.n.join() + q.t)), L = P ? null : mixR(r, q.n.flatMap((v, c) => Array(v).fill(c)));
    const s = [stC(q.n, q.t, []), stC(q.n, q.t, c1), stC(q.n, q.t, c2)], f = v => P ? `${v}%` : kn(v), one = own ? isF(q.th) ? "person" : "student" : "person", pp = own && !isF(q.th) ? "students" : "people";
    return { q, N, P, own, L, c1, c2, s, f, one, pp, other:(own ? [0, 1] : [0, 1, 2]).filter(i => i !== q.t), ye:hv(q, q.t, 1), y1:hv(q, q.t, 1, 1), fr:z => P ? cU2(z.h, z.n, f) : cU2(z.h, z.n), hm:P ? "of the crowd" : "" };
  }
  const symP = (q, cl, z) => S.set.sym ? LINE(`P(${nmQ(q, q.t)}${cl.length ? ` | ${cl.map(c => nmQ(q, c[0], c[1])).join(" and ")}` : ""}) = ${FR(z.h, z.n)}`) : null;
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, [A, B, C] = R.s, ye = R.ye, y1 = R.y1, P = R.P, all = `the ${kn(R.N)}`, dir = (a, b) => Math.abs(a.h / a.n - b.h / b.n) < 1e-9 ? "c" : b.h / b.n > a.h / a.n ? "a" : "b", W = { a:"it goes up", b:"it goes down", c:"it stays the same" }, went = { a:"It went up.", b:"It went down.", c:"It didn’t change." };
    const w1 = clW(q, R.c1), w11 = clW(q, R.c1, 1), only1 = q.n[1 << q.t], gt = (z, i) => ({ gate:i, ans:!!z });
    add("start", "Somebody has been picked", `One ${R.one} was picked at random, in secret. We know nothing about them yet.`, { dur:900, ask:askF(`What is the chance that they ${ye}?`, [[P ? f(A.h) : R.fr(A), Yes(P ? `add up everyone who ${y1}: ${q.n.map((v, c) => hasI(c, q.t) ? v : 0).filter(v => v).join(" + ")} = ${A.h}.` : `${kn(A.h)} of ${all} ${ye}.`)], P ? [f(only1), `That is only the people who ${ye} and nothing else.`] : [cU(A.h, A.n - A.h), `That compares them with the people who ${noV(q, q.t)}. A chance compares them with everyone.`], [P ? f(100 - A.h) : cU(A.n - A.h, A.n), `That is the chance that they ${noV(q, q.t)}.`], P ? [f(A.h - q.n[7]), "That leaves out the people in the very middle."] : [cU(1, A.n), "That is the chance of one person. Any of them could have been picked."], P ? [f(100), "Not everyone does."] : [cU(A.h - 1, A.n), "Count again."]]), w:[SENT(`The chance that a ${R.one} ${y1}`, { gate:"start" }), LINE(P ? f(A.h) : R.fr(A), { gate:"start" }), S.set.sym ? Object.assign(symP(q, [], A), { gate:"start" }) : null].filter(Boolean) });
    add("clue", "The first clue", `They ${w1}.`, { dur:700, ask:{ q:`What happens to the chance that they ${ye}?`, opts:[["a", "It goes up"], ["b", "It goes down"], ["c", "It stays the same"]], ok:dir(A, B), hold:true, keep:true, words:W } });
    add("back", "Who is still in?", "We know something now, so some people can’t be the one.", { dur:700, ask:askD("Who steps back?", [[`Everyone who ${q.own ? hv(q, q.c[0][0], !q.c[0][1], 1) : `${q.c[0][1] ? "doesn’t have" : "has"} a ${TH[q.c[0][0]]}`}`, Yes("it can’t be them.")], [`Everyone who ${hv(q, q.t, 0, 1)}`, `It could still be them. We know nothing about ${q.own ? "that" : `the ${TH[q.t]}`} yet.`], ["Nobody", "We know something about this person now, so it can’t be just anyone."]]), w:[SENT(`${uw(only("Only these"))} count now: the ${f(B.n)} who ${w1}.`, { gate:"back" })] });
    add("now", "The chance now", `The clue: they ${w1}.`, { dur:500, back:calledBack("clue", W, dir(A, B)), tipNow:() => told("now") ? `${went[dir(A, B)]}${verdict("clue", W, dir(A, B))}` : `The clue: they ${w1}.`, tip:`${went.c} You said it stays the same. Look again.`, ask:askF(`What is the chance that they ${ye}?`, [[R.fr(B), Yes(`${f(B.h)} of the ${f(B.n)} who are still in.`)], P ? [f(B.h), `That is a share of the whole crowd. Look only at the ${f(B.n)}.`] : [cU(B.h, R.N), `That is still out of everyone. Only ${kn(B.n)} are still in.`], [P ? FR(f(B.n - B.h), f(B.n)) : cU(B.n - B.h, B.n), `That is the chance that they ${noV(q, q.t)}.`], [P ? FR(f(B.h), f(A.h)) : cU(B.h, A.h), `That looks at everyone who ${y1}. Look at who is still in.`], [P ? f(A.h) : R.fr(A), "That was before the clue."], P ? null : [cU(B.h + 1, B.n + 1), "Count again."]]), w:[SENT(`${hiGH(`The chance that a ${R.one} ${y1}, given that they ${w1}`)}`, { gate:"now" }), LINE(R.fr(B), { gate:"now" }), S.set.sym ? Object.assign(symP(q, R.c1, B), { gate:"now" }) : null].filter(Boolean) });
    const w2 = clW(q, R.c2), n2 = q.own ? null : q.c[1], more = q.own ? "" : n2[1] ? `they have a ${TH[n2[0]]} too` : `they don’t have a ${TH[n2[0]]}`;
    add("two", q.own ? "What if it’s the other answer?" : "Another clue", q.own ? `Start again. This time they ${w2}.` : q.l === "a" ? `Now we know that ${more}.` : `Now we know that ${more}. Who is still in?`, { dur:1300, ask:askF(`What is the chance now that they ${ye}?`, [[R.fr(C), Yes(`${f(C.h)} of the ${f(C.n)} who are still in.`)], P ? [f(C.h), `That is a share of the whole crowd. Look only at the ${f(C.n)}.`] : [cU(C.h, q.own ? R.N : B.n), q.own ? `That is out of everyone. Only ${kn(C.n)} are still in.` : `That is out of the ${kn(B.n)} from before. More people have stepped back.`], [P ? FR(f(C.n - C.h), f(C.n)) : cU(C.n - C.h, C.n), `That is the chance that they ${noV(q, q.t)}.`], [P ? FR(f(C.h), f(B.h)) : cU(C.h, A.h), `That looks at everyone who ${y1}. Look at who is still in.`], [R.fr(B), q.own ? "That was the other answer." : "That was before the second clue."], P ? null : [cU(C.h, R.N), `That is out of everyone. Only ${kn(C.n)} are still in.`], P ? null : [cU(C.h + 1, C.n + 1), "Count again."]]), w:[SENT(hiGH(`Given that they ${w2}`), { gate:"two" }), LINE(R.fr(C), { gate:"two", ans:true }), S.set.sym ? Object.assign(symP(q, R.c2, C), { gate:"two" }) : null].filter(Boolean) });
    const th = q.own ? null : TH[q.t];
    add("why", "Why did it change?", `The same ${P ? "crowd" : `${kn(R.N)} ${R.pp}`} the whole time.`, { dur:500, ask:askD(`${th ? `Nobody ever swapped a ${th}.` : "Nobody ever changed their answer."} So why did the chance change?`, [["We only look at the people who are still in", Yes("a clue changes who we are looking at.")], [th ? `The clues changed who has a ${th}` : "The clue changed what people can do or like", th ? `Look at the crowd: every ${th} is where it was.` : "Look at the crowd: everybody is the same as before."], ["A different person was picked", "It’s the same person all along. We just know more about them."]]), w:[SENT(`${only("Given")} tells us who is still in. ${only("Only these")} count.`, { gate:"why" })] });
    add("live", "Explore", "Somebody is picked in secret. Ask, and then call it.", liveD());
  }
  const live1 = () => ({ P:{}, who:null, cl:[], was:[], call:null, n:0, bet:0, hit:0 });
  const WHO1 = R => { const q = R.q; if(R.L) return { i:Math.floor(luck() * R.N), get c(){ return R.L[this.i]; } }; let v = luck() * R.N, c = 0; while(c < 7 && (v -= q.n[c]) >= 0) c++; return { i:null, c }; };
  const go1 = L => { goRun("ask", 0, 1, { one:1400 }); void L; };
  function live1Card(){
    const L = needLive(), R = S.R, q = S.q, T = `<div class="tiles three">${tile("People", L.n)}${tile("Better calls", L.bet)}${tile("Right", L.hit)}</div>`; if(!L.who) L.who = WHO1(R); const z = stC(q.n, q.t, L.cl), y = z.h / z.n, left = R.other.filter(i => !L.cl.some(c => c[0] === i)), say = L.cl.length ? vsay(`They ${clW(q, L.cl)}.`) : vsay("Nobody knows who it is. What will you ask?");
    if(L.call != null){ const has = hasI(L.who.c, q.t), ok = has === L.call, best = Math.abs(y - .5) < 1e-9 ? null : y > .5 ? 1 : 0, bt = best == null ? "It was half and half, so either call was as good." : best === L.call ? `That was the better call: ${R.f(best ? z.h : z.n - z.h)} of the ${R.f(z.n)}.` : `The better call was ‘${best ? "yes" : "no"}’: ${R.f(best ? z.h : z.n - z.h)} of the ${R.f(z.n)}.`; return `${T}${say}${vsay(`They ${hv(q, q.t, has)}. ${bt} ${best == null || best === L.call ? ok ? "And you were right." : "Just unlucky this time." : ok ? "You got lucky." : ""}`, best == null || best === L.call ? "good" : "bad")}<div class="ovBtns">${chip("nx1", 1, "Next person", " go")}</div>`; }
    return `${T}${say}${left.length ? `<div class="vHead">Ask a question</div><div class="ovBtns">${left.map(i => chip("ask", i, q.own ? `${uw(PR[q.th[i]].v === "have" || PR[q.th[i]].v === "had" ? PR[q.th[i]].o : `${PR[q.th[i]].v} ${PR[q.th[i]].o}`)}?` : `A ${TH[i]}?`)).join("")}</div>` : ""}<div class="vHead">Call it: ${doQ(q, q.t)}?</div><div class="two2">${chip("cal", 1, "Yes", " go")}${chip("cal", 0, "No", " go")}</div>`;
  }
  const ACT1 = {
    ask:(L, v) => { const i = +v; if(!L.who || L.call != null || L.cl.some(c => c[0] === i)) return; L.was = L.cl; L.cl = L.cl.concat([[i, hasI(L.who.c, i)]]); go1(L); },
    cal:(L, v) => { if(!L.who || L.call != null) return; const q = S.q, z = stC(q.n, q.t, L.cl), y = z.h / z.n, c = +v; L.call = c; L.n++; if(Math.abs(y - .5) < 1e-9 || y > .5 === !!c) L.bet++; if(hasI(L.who.c, q.t) === c) L.hit++; },
    nx1:L => { L.was = L.cl; L.cl = []; L.call = null; L.who = WHO1(S.R); if(L.was.length) go1(L); }
  };
  const HAND1 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  const zOf = (q, cl) => ({ id:cl.map(c => c.join("")).join("-") || "all", in:c => fitsC(c, cl), sp:c => !!hasI(c, q.t), back:cl.length > 0 });
  /* the step’s clues before and after, how far the change has gone, the numbers under the groups, and the chances on the line */
  function st1(k){
    const id = idC(k), R = S.R, q = S.q, a = q.l === "a" || q.own, L = needLive(), [A, B, C] = R.s, g = i => got(k, i), M = (z, o) => ({ n:z.h, d:z.n, v:z.h / z.n, o, t:R.P && z.n === 100 ? `${z.h}%` : null }), run = k === S.step ? runOf("ask") : null;
    if(id === "live"){ const t = run ? clamp(run.t / run.len, 0, 1) : 1, z0 = stC(q.n, q.t, L.was), z1 = stC(q.n, q.t, L.cl); return { a:L.was, b:L.cl, t, lab:1, M:L.cl.length || L.was.length ? [Object.assign(M(A, 1), { old:1, k:"o" }), Object.assign(M(z1, 1), { v:lerp(z0.h / z0.n, z1.h / z1.n, ease(t)), vo:seg(t, .8, 1) })] : [M(A, 1)], fr:t >= 1 ? z1 : null, cl:L.cl }; }
    if(id === "start") return { a:[], b:[], t:1, lab:a ? 1 : g("start"), M:g("start") > 0 ? [M(A, g("start"))] : [], fr:g("start") >= 1 ? A : null, cl:[] };
    if(id === "clue") return { a:[], b:[], t:1, lab:1, M:[M(A, 1)], fr:A, cl:[] };
    if(id === "back") return { a:[], b:R.c1, t:g("back"), lab:a ? 1 : 0, M:[M(A, 1)], fr:null, cl:R.c1 };
    if(id === "now"){ const e = g("now"); return { a:R.c1, b:R.c1, t:1, lab:a ? 1 : e, M:[Object.assign(M(A, 1), { old:1, k:"o" }), Object.assign(M(B, e > 0 ? 1 : 0), { v:lerp(A.h / A.n, B.h / B.n, e), vo:seg(e, .75, 1) })], fr:e >= 1 ? B : null, cl:R.c1 }; }
    const e = id === "two" ? g("two") : 1, mv = id === "two" ? a ? ease(G.e) : e : 1; return { a:R.c1, b:R.c2, t:mv, lab:a ? 1 : e, M:[Object.assign(M(A, 1), { old:1, k:"o" }), Object.assign(M(B, 1), { old:1, k:"o2" }), Object.assign(M(C, e > 0 ? 1 : 0), { v:lerp(B.h / B.n, C.h / C.n, e), vo:seg(e, .75, 1) })], fr:e >= 1 ? C : null, cl:R.c2 };
  }
  /* three circles with percentages: yellow for everyone still in, green for those we are counting */
  function ven1(sp, b, R, st){
    const u = G.u, q = R.q, cb = capV(b), F = fitV(cb, "tri", { labs:["Hat", "Balloon", "Scarf"], size:{ w:3, h:2 } }), col = (cl, c) => !cl.length ? hasI(c, q.t) && st.lab > 0 ? 2 : 0 : fitsC(c, cl) ? hasI(c, q.t) ? 2 : 1 : -1; vennS(sp, "v", F, {});
    for(let c = 0; c < 8; c++){ const x = col(st.a, c), y = col(st.b, c), e = seg(st.t, .15, .85), dr = (z, o) => { if(z < 1 || o <= .003) return; const lab = z === 2 && st.lab < 1 ? st.lab : 1; if(z === 2 && lab < 1 && (st.a.length || st.b.length)) sp.push(rawS(`sy${c}`, `<path d="${regD(F.C, c, F.box)}" fill="${GVC.w}" fill-rule="evenodd"/>`, { z:0, o:o * .5 * (1 - lab) })); sp.push(rawS(`s${c}_${z}`, `<path d="${regD(F.C, c, F.box)}" fill="${z === 2 ? GVC.p : GVC.w}" fill-rule="evenodd"/>`, { z:0, o:o * lab * (z === 2 ? .85 : .55) })); }; if(x === y) dr(y, 1); else { dr(x, 1 - e); dr(y, e); }
      const off = (x < 0 ? 1 - e : 0) + (y < 0 ? e : 0), m = G.card ? null : c ? midV(F, c) : [F.box.x + F.box.w - u * 1.8, F.box.y + F.box.h - u * 1.2], fs = Math.min(ft(c === 7 ? 1.15 : 1.35), F.C[0].r * (c === 7 ? .3 : .36)); if(m) sp.push(txS("n" + c, m[0], m[1] + fs * .35, `${q.n[c]}%`, { fs, c:COL.ink, fix:true, own:true, halo:false, o:1 - Math.min(1, off) * .72 })); }
    return F;
  }
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ if(R.P){ ven1(sp, { x:4, y:2, w:G.W - 8, h:G.H - 4 }, R, { a:[], b:[], t:1, lab:0 }); return sp; } const F = blockIn({ x:0, y:0, w:(G.W - 20) / MANW, h:G.H - 16 }, R.N, { max:u * 3.6 }), x0 = G.W / 2 - F.cols * F.p * MANW / 2, y0 = (G.H - F.rows * F.p) / 2; sp.push(rawS("p", R.L.map((c, i) => manT(x0 + (i % F.cols + .5) * F.p * MANW, y0 + (Math.floor(i / F.cols) + .5) * F.p, F.p * .95, c)).join(""), { z:1 })); return sp; }
    const b = roomK(k), st = st1(k), id = idC(k), L = needLive(), H = bubH(b), hl = chH(), wide = b.w > u * 34, live = id === "live"; if(k === S.step && liveOn()) G.vw = {};
    const say = live ? L.call != null ? `They ${hv(q, q.t, hasI(L.who.c, q.t))}!` : L.cl.length ? `They ${clW(q, L.cl)}. ${uw(doQ(q, q.t))}?` : `Who is it? ${uw(doQ(q, q.t))}?` : id === "start" ? `Who is it? ${uw(doQ(q, q.t))}?` : id === "clue" ? `Clue: they ${clW(q, R.c1)}.` : id === "why" ? "Why did the chance change?" : `Clue: they ${clW(q, st.cl)}.`; bubS(sp, "b", b, say);
    let up = false; const tall = b.h > b.w * 1.05, fb = { x:b.x, y:b.y + H + u * .2 + (tall ? hl + u * .75 : 0), w:b.w, h:b.h - H - hl - u * (tall ? .95 : .5) }, lb = { x:b.x, y:tall ? b.y + H + u * .35 : b.y + b.h - hl, w:b.w, h:hl }; if(tall) fb.h = Math.min(fb.h, b.w * 1.04); if(R.P && !tall && fb.h < u * 13 && b.w > u * 20){ Object.assign(fb, { w:b.w * .54, h:b.h - H - u * .4 }); Object.assign(lb, { x:b.x + b.w * .54 + u * .4, w:b.w * .46 - u * .4, y:fb.y + (fb.h - hl) / 2 + u * .8 }); up = true; }   /* on a tall board the line goes above the crowd, where it can be seen */
    if(R.P){ const F = ven1(sp, fb, R, st); if(live && L.call != null && k === S.step){ const c = L.who.c, d = regD(F.C, c, F.box); sp.push(rawS("on", `<path d="${d}" fill="none" stroke="#db2777" stroke-width="5" stroke-linejoin="round"/>`, { z:2 })); } }
    else { const thin = txW(`${kn(R.N)} ${hv(q, q.t, 1)}`, ft(.95), "ui") > fb.w * .5, lab = [n => `${kn(n)} ${thin ? yesV(q, q.t, n === 1) : hv(q, q.t, 1, n === 1)}`, n => `${kn(n)} ${noV(q, q.t, n === 1)}`], lw = Math.max(...[R.s[0].h, 10].map(n => txW(lab[0](n), ft(1.05), "ui"))) + u * 1.4, za = Object.assign(zOf(q, st.a), { lw }), zb = Object.assign(zOf(q, st.b), { lw }); fieldS(sp, "f", placeP(fb, R.L, za), placeP(fb, R.L, zb), st.t, R.L, { lab, labO:st.lab, labA:1, t1:`${kn(R.N)} ${R.pp}`, star:live && L.call != null && k === S.step ? L.who.i : null }); }
    /* the fraction in words, and the line */
    const W = wide ? Math.min(u * 15, b.w * .36) : 0; if(wide && st.fr){ const z = st.fr; labF(sp, "lf" + z.h + "_" + z.n, lb.x + W / 2, lb.y + lb.h / 2, R.f(z.h), R.f(z.n), `${hv(q, q.t, 1, !R.P && z.h === 1)}`, st.cl.length ? clW(q, st.cl, !R.P && z.n === 1) : R.P ? "everyone" : `${R.pp} in all`, { w:W, fs:ft(1.2) }); }
    chLine(sp, "c", { x:lb.x + (wide ? W + u * .4 : 0), y:lb.y, w:lb.w - (wide ? W + u * .4 : 0), h:lb.h }, ofT(q), st.M.filter(m => m.o > 0), up); return sp;
  }

  /* ================= tab 2: which way round? ================= */
  const F2 = R => ({ one:[R.m, R.b], two:[R.m, R.a], and:[R.m, R.N] }), frR = (R, z) => R.P ? cU2(z[0], z[1], R.f) : cU2(z[0], z[1]);
  function derive2(q){ return Object.assign(crowdR(q), { q, people:!q.pct && q.N <= 40 }); }
  const thatP = (R, g) => `the ${plG(R)} who ${R.say[g]}`;
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, [x, y] = [R.m / R.b, R.m / R.a], ok = Math.abs(x - y) < 1e-9 ? "c" : x > y ? "a" : "b", W = { a:"the first is bigger", b:"the second is bigger", c:"they are the same" }, G1 = giv(R, "B", "A", "given"), G2 = giv(R, "A", "B", "given"), z = F2(R);
    add("call", "Are they the same?", "The same people, and the same two things. The words are the other way round.", { dur:900, ask:{ q:`1: ${hiGH(G1.replace("The chance that a", "A"))}.<br>2: ${hiGH(G2.replace("The chance that a", "A"))}.<br>Which is the bigger chance?`, opts:[["a", "The first"], ["b", "The second"], ["c", "They are the same"]], ok, hold:true, keep:true, words:W } });
    const only2 = (g, n) => `${uw(only("only these"))}: the ${f(n)} who ${R.say[g]}.`;
    add("one", "The first way", "‘Given’ says who is still in.", { dur:700, ask:askF(`${hiGH(G1)}?`, [[frR(R, z.one), Yes(`${f(R.m)} of the ${f(R.b)} who ${R.say.B}.`)], [frR(R, z.two), `That is out of ${thatP(R, "A")}. The words after ‘given’ are: they ${R.say.B}.`], [R.P ? f(R.m) : cU(R.m, R.N), `That is out of everyone. Only the ${f(R.b)} who ${R.say.B} are still in.`], [R.P ? FR(f(R.b - R.m), f(R.b)) : cU(R.b - R.m, R.b), `That is the chance that they ${R.say.a}.`], [R.P ? f(R.b) : cU(R.b, R.N), `That is the chance that they ${R.say.B}.`], [R.P ? FR(f(R.m), f(R.a + R.b - R.m)) : cU(R.m, R.a + R.b - R.m), `That is out of everyone who ${R.say.or}.`]]), w:[SENT(`${hiGH(G1)}`, { gate:"one" }), LINE(frR(R, z.one), { gate:"one" }), symL(R, "B", "A", R.m, R.b, { gate:"one" })].filter(Boolean) });
    add("two", "The other way round", "Now somebody else is still in.", { dur:700, back:calledBack("call", W, ok), tipNow:() => "Now somebody else is still in.", tip:"The second is bigger. You said the second is bigger. Look again.", ask:askF(`${hiGH(G2)}?`, [[frR(R, z.two), Yes(`${f(R.m)} of the ${f(R.a)} who ${R.say.A}.`)], ok === "c" ? null : [frR(R, z.one), `That was the first way: out of ${thatP(R, "B")}.`], [R.P ? f(R.m) : cU(R.m, R.N), `That is out of everyone. Only the ${f(R.a)} who ${R.say.A} are still in.`], [R.P ? FR(f(R.a - R.m), f(R.a)) : cU(R.a - R.m, R.a), `That is the chance that they ${R.say.b}.`], [R.P ? f(R.a) : cU(R.a, R.N), `That is the chance that they ${R.say.A}.`], [R.P ? FR(f(R.m), f(R.a + R.b - R.m)) : cU(R.m, R.a + R.b - R.m), `That is out of everyone who ${R.say.or}.`]]), w:[SENT(`${hiGH(G2)}`, { gate:"two" }), LINE(frR(R, z.two), { gate:"two" }), symL(R, "A", "B", R.m, R.a, { gate:"two" })].filter(Boolean) });
    if(ok === "c") add("why", "Why the same?", `The top number is ${f(R.m)} both times.`, { dur:500, ask:askD("So why are these two chances the same?", [["The two groups are the same size", Yes(`${f(R.b)} one way, and ${f(R.a)} the other.`)], ["The way round never matters", "It does as soon as the two groups are different sizes."], ["Nobody stepped back", `They did: everyone who ${R.say.b} the first time, and everyone who ${R.say.a} the second time.`]]), w:[SENT("The same people on top, and two groups of the same size.", { gate:"why" })] });
    else add("why", "What changed?", `The top number is ${f(R.m)} both times.`, { dur:500, ask:askD("So what makes the two chances different?", [["Who is still in", Yes(`${f(R.b)} one way, and ${f(R.a)} the other.`)], ["Who has both", R.m === 1 && !R.P ? `The same person ${R.say1[3]}, both ways.` : `The same ${f(R.m)} people ${R.say[3]}, both ways.`.replace(/^The same (\d+)% people/, "The same $1% of people")], ["Which one happened first", "Nothing happens first here. It is only about who we look at."]]), w:[SENT("The same people on top. A different group underneath.", { gate:"why" })] });
    add("and", "And ‘and’?", "No ‘given’ this time.", { dur:700, ask:askF(`${giv(R, "N", 3)}?`, [[R.P ? f(R.m) : frR(R, z.and), Yes("nobody steps back, so it is out of everyone.")], [frR(R, z.one), `That is only right if we know that they ${R.say.B}.`], [frR(R, z.two), `That is only right if we know that they ${R.say.A}.`], [R.P ? f(R.a) : cU(R.a, R.N), `That is everyone who ${R.say1.A}. Some of them ${R.say.b}.`], [R.P ? f(R.b) : cU(R.b, R.N), `That is everyone who ${R.say1.B}. Some of them ${R.say.a}.`], [R.P ? FR(f(R.m), f(R.a + R.b - R.m)) : cU(R.m, R.a + R.b - R.m), `That is out of everyone who ${R.say.or}.`]]), w:[SENT(giv(R, "N", 3), { gate:"and" }), LINE(R.P ? f(R.m) : frR(R, z.and), { gate:"and", ans:q.l !== "c" }), symL(R, "N", 3, R.m, R.N, { gate:"and" })].filter(Boolean) });
    if(q.l === "c") add("rule", "Without counting", "Suppose we only know the percentages.", { dur:500, ask:askD(`${f(R.m)} ${R.say[3]}, and ${f(R.b)} ${R.say.B}. ${hiGH(G1)}?`, [[`${f(R.m)} ÷ ${f(R.b)}`, Yes(`it is ${vs(R.m / R.b * 100, 1)}%. And ${f(R.b)} × ${vs(R.m / R.b * 100, 1)}% takes us back to ${f(R.m)}.`)], [`${f(R.m)} × ${f(R.b)}`, `That is a share of a share, and it is smaller still. We want the ${f(R.m)} as a share of the ${f(R.b)}.`], [`${f(R.m)} ÷ ${f(R.a)}`, `That is out of ${thatP(R, "A")}. The words after ‘given’ are: they ${R.say.B}.`]]), w:[SENT("Given = both ÷ the ones still in", { gate:"rule" }), LINE(`${f(R.m)} ÷ ${f(R.b)} = ${vs(R.m / R.b * 100, 1)}%`, { gate:"rule", ans:true }), S.set.sym ? LINE(`P(${symN(R, "A")} | ${symN(R, "B")}) = ${FR(`P(${symN(R, 3)})`, `P(${symN(R, "B")})`)}`, { gate:"rule" }) : null].filter(Boolean) });
    add("live", "Explore", "Change the crowd. Watch both chances.", liveD());
  }
  const live2 = () => { const R = S.R; return { P:{}, v:[R.a - R.m, R.m, R.b - R.m], ch:null }; };
  const st2 = R => R.people ? 1 : 5, mx2 = R => R.P ? 100 : R.people ? 36 : 120, qL2 = L => { const R = S.R, [x, m, y] = L.v, s = x + m + y, N = R.P ? 100 : Math.max(s + R.n[0], 1); return { N, a:x + m, b:m + y, m, z:N - s }; };
  const sh2 = (n, d) => d ? n / d : null, CH2 = () => { const R = S.R, A = R.say.A, B = R.say.B, w = L => { const c = qL2(L); return [sh2(c.m, c.b), sh2(c.m, c.a), c]; }; return [
    { h:"Make the two chances the same, but not 0.", ok:L => { const [p, r] = w(L); return p != null && r != null && p > 0 && Math.abs(p - r) < 1e-9; } }, { h:"Make both chances 0, with people in both circles.", ok:L => { const [p, r] = w(L); return p === 0 && r === 0; } },
    { h:"Make the first one certain, and the second one not certain.", ok:L => { const [p, r] = w(L); return p === 1 && r != null && r < 1; } }, { h:"Make the second one certain, and the first one not certain.", ok:L => { const [p, r] = w(L); return r === 1 && p != null && p < 1; } }, { h:"Make both chances certain.", ok:L => { const [p, r] = w(L); return p === 1 && r === 1; } },
    { h:"Make the first one exactly ½.", ok:L => w(L)[0] === .5 }, { h:"Make the second one more than ½, and the first one less than ½.", ok:L => { const [p, r] = w(L); return p != null && r != null && r > .5 && p < .5; } }, { h:"Make the first one twice as big as the second.", ok:L => { const [p, r] = w(L); return p > 0 && r != null && Math.abs(p - 2 * r) < 1e-9; } }].map(z => (void A, void B, z)); };
  function live2Card(){
    const L = needLive(), R = S.R, c = qL2(L), s = L.v[0] + L.v[1] + L.v[2], full = s >= mx2(R), d = L.ch && L.ch.ok(L), f = R.f, bar = (n, D, g, x, i) => `<div class="vRow"><span>${i}: ${hiGH(giv(R, g, x, "given").replace("The chance that a", "A"))}</span><span>${D ? n === 0 ? "0" : n === D ? "1" : cU(n, D) : "–"}</span></div>`;
    return `<div class="vHead">Who is in the crowd?</div>${[[0, `${R.labs.a} only`], [1, "Both"], [2, `${R.labs.b} only`]].map(([i, t]) => stepr("v" + i, t, R.P ? `<i class="pv">${f(L.v[i])}</i>` : f(L.v[i]), L.v[i] <= 0, full)).join("")}${bar(c.m, c.b, "B", "A", 1)}${bar(c.m, c.a, "A", "B", 2)}${c.a && c.b ? "" : vsay("Nobody is still in, so there is no chance to work out.")}${chalB(L, L.ch && L.ch.h, d)}`;
  }
  const chV2 = (L, i, d) => { const R = S.R, s = st2(R), v = L.v[i], to = d > 0 ? (Math.floor(v / s + 1e-9) + 1) * s : (Math.ceil(v / s - 1e-9) - 1) * s, o = L.v.reduce((a, z, j) => a + (j === i ? 0 : z), 0); L.v[i] = clamp(to, 0, mx2(R) - o); };
  const ACT2 = { v0:(L, d) => chV2(L, 0, +d), v1:(L, d) => chV2(L, 1, +d), v2:(L, d) => chV2(L, 2, +d), chal:L => nextCh(L, CH2()) };
  const HAND2 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  /* the picture, and beside it (or under it) up to three fractions that say what they are */
  function lay2(b, H, m){ const u = G.u, y = b.y + H + u * .3, h = b.h - H - u * .3; if(b.w > u * 31 || h < b.w * .62 && b.w > u * 20){ const w = Math.min(b.w * .36, u * 14); return { P:{ x:b.x, y, w:b.w - w - u, h }, S:[0, 1, 2].map(i => ({ x:b.x + b.w - w, y:y + h * i / 3, w, h:h / 3 })) }; } const s = labH() + u * .6, ph = Math.min(h - s - u * .5, b.w * .9); void m; return { P:{ x:b.x, y, w:b.w, h:ph }, S:[0, 1, 2].map(i => ({ x:b.x + b.w * i / 3 + 2, y:Math.min(y + h - s, y + ph + u * .7), w:b.w / 3 - 4, h:s })) }; }
  const lab2 = (sp, key, r, R, n, d, g, o) => { if(o <= 0) return; labF(sp, key, r.x + r.w / 2, r.y + r.h / 2, R.f(n), R.f(d), "both", r.w < G.u * 11 ? g === "N" ? R.P ? "everyone" : "in all" : lcF(g === "A" ? R.labs.a : R.labs.b) : g === "N" ? R.P ? "everyone" : `${plG(R)} in all` : R.say[g], { w:r.w, a:o, fs:Math.min(ft(1.25), r.h * .34) }); };
  function scene2(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ twoS(sp, "v", twoP({ x:10, y:2, w:G.W - 20, h:G.H - 4 }, two2(R, { noT:true })), 0, {}); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b), y = lay2(b, H), live = id === "live", c = live ? qL2(L) : null, V = live ? crowdR({ th:q.th, N:c.N, a:c.a, b:c.b, m:c.m, pct:q.pct }) : R, t = R.people ? 1 : 0; if(k === S.step && liveOn()) G.vw = {};
    const F = twoP(y.P, two2(V, R.people ? { n:live ? [V.n[0], 1, 1, 1].map((z, i) => i ? Math.max(1, V.n[i]) : z) : R.n, wt:"88" } : { noT:false })), names = R.P && !live ? ["A", "B", "3"] : ["0", "1", "2", "3"].concat(R.people ? ["A", "B", "a", "b", "N"] : ["A", "B"]), e = i => got(k, i), num = numsOf(V, names);
    const say = { one:giv(R, "B", "A", "given") + "?", two:giv(R, "A", "B", "given") + "?", and:giv(R, "N", 3) + "?", why:R.a === R.b ? "The same people on top. Why are they equal?" : "The same people on top. So what changed?", rule:giv(R, "B", "A", "given") + "?", call:"Two sentences, and the same people. Are the chances the same?", live:"Change the crowd. What happens to each chance?" }[id]; bubS(sp, "b", b, hiG(say));
    twoS(sp, "v", F, t, { num });
    if(R.people) pplS(sp, "p", F, 1, live ? V.n : R.n, {});
    /* yellow for who is still in, green for the ones we count */
    const lit = (key, w, x) => { if(x > 0) onlyP(sp, key, F, t, GRP[w], [3], { wo:seg(x, 0, .5), po:seg(x, .5, 1) }); };
    if(id === "one") lit("l1", "B", e("one")); if(id === "two"){ const x = e("two"); if(x <= 0) lit("l1", "B", 1 - ease(seg(G.e, 0, .4))); lit("l2", "A", x); } if(id === "why") lit("l2", "A", 1); if(id === "and"){ const x = e("and"); if(x <= 0 && G.e < 1) lit("l2", "A", 1 - ease(seg(G.e, 0, .4))); if(x > 0) onlyP(sp, "l3", F, t, [0, 1, 2, 3], [3], { wo:seg(x, 0, .5), po:seg(x, .5, 1) }); } if(id === "rule") lit("l1", "B", 1); if(id === "live") onlyP(sp, "l0", F, t, [3], [3], {});
    const on = i => IDX[i] == null ? 0 : live ? 1 : e(i), Z = live ? [[c.m, c.b], [c.m, c.a], [c.m, c.N]] : [[R.m, R.b], [R.m, R.a], [R.m, R.N]]; [["one", "B"], ["two", "A"], ["and", "N"]].forEach(([i, g], j) => { if(Z[j][1]) lab2(sp, `f${j}${live ? "_" + Z[j].join("_") : ""}`, y.S[j], R, Z[j][0], Z[j][1], g, id === "call" ? 0 : on(i)); }); return sp;
  }

  /* ================= tab 3: who’s still in? ================= */
  /* one sentence: who we are looking at (g), who we are counting (x), and how it is said */
  const senT = (R, s) => giv(R, s[0], s[1], s[2]), whN = (R, g) => sumW3(R, inG(g)), sumW3 = (R, L) => L.reduce((a, c) => a + R.n[c], 0), hitN = (R, s) => sumW3(R, hitG(s[0], s[1]));
  const OTH = { of:"given", given:"of", if:"of", know:"of", pick:"given" }, FLIP = { of:"given", given:"of" };
  const grpT = (R, g) => g === "N" ? "everyone" : `the ${plG(R)} who ${R.say[g]}`, xT = (R, x) => x === 3 ? R.say[3] : R.say[x];
  function derive3(q){ const R = crowdR(q); return Object.assign(R, { q, people:!q.pct && q.N <= 40, S3:q.S.map(s => ({ s, w:inG(s[0]), p:hitG(s[0], s[1]) })) }); }
  /* why a press is wrong, for the whole and then for the part */
  const quo = (R, s) => ({ of:`‘Of the ${plG(R)} who ${R.say[s[0]]}’`, given:`‘Given that they ${R.say[s[0]]}’`, if:`‘If a ${R.one} ${R.say1[s[0]]}’`, know:`‘Knowing that a ${R.one} ${R.say1[s[0]]}’`, pick:`‘One of the ${plG(R)} who ${R.say[s[0]]}’` })[s[2]];
  function why3(R, s, on, ph){
    const T = ph ? hitG(s[0], s[1]) : inG(s[0]); if(!ph && s[0] === "N") return `There is no ‘given’ in this one. Has anybody stepped back?`; if(ph){ const out = on.find(c => !inG(s[0]).includes(c)); if(out != null) return "That part has stepped back already. Look inside the yellow."; }
    const mis = T.find(c => !on.includes(c)), ex = on.find(c => !T.includes(c)), h = ph ? "" : `${quo(R, s)}. `; if(ex != null && (ph || mis == null)) return ph ? `Someone who ${R.say1[ex]}: that isn’t ‘${xT(R, s[1])}’.` : `${h}Someone who ${R.say1[ex]}: are they still in?`; return ph ? `You missed someone who ${R.say1[mis]}. That is ‘${xT(R, s[1])}’ too.` : `${h}You missed someone who ${R.say1[mis]}. Are they still in?`;
  }
  const FTIP = { of:"‘Of the …’ tells us who to look at.", given:"The words after ‘given’ tell us who is still in.", if:"The words after ‘if’ tell us who is still in.", know:"What we know tells us who is still in.", pick:"The pick is made from one group, not from everyone.", and:"Read this one slowly." }, FNM = { of:"Of", given:"Given", if:"If … then", know:"Knowing that", pick:"One of the …", and:"And" };
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), f = R.f, [g, x, fm] = q.sm;
    q.S.forEach((s, i) => { const id = "f" + (i + 1); add(id, FNM[s[2]], FTIP[s[2]], { dur:900, side:press3Card, sideKey:id, hands:true, w:[SENT(() => { const P = needLive().P[id]; return P && P.ph > 1 ? hiGH(senT(R, s)) : ""; }, { live:true }), SENT(() => { const P = needLive().P[id]; return P && P.ph > 1 ? frA(R, hitN(R, s), whN(R, s[0])) : ""; }, { live:true }), S.set.sym ? SENT(() => { const P = needLive().P[id]; return P && P.ph > 1 ? symL(R, s[0], s[1], hitN(R, s), whN(R, s[0])).h : ""; }, { live:true }) : null].filter(Boolean) }); });
    const rt = OTH[fm], c = hitG(g, x)[0];
    const same = () => add("same", "Say it another way", "Different words, but the same people still in.", { dur:900, ask:askD(`‘${hiGH(senT(R, q.sm))}.’ Which says the same?`, [[`${giv(R, g, x, rt)}.`, Yes(`we are still looking at ${grpT(R, g)}.`)], [`${giv(R, x, g, FLIP[rt])}.`, `That looks at ${grpT(R, x)}. The first one looks at ${grpT(R, g)}.`], [`The chance that a ${R.one} ${c === 3 ? sayN(R, "and", 1) : R.say1[c]}.`, "That one looks at everyone. Nobody has stepped back."]]), w:[SENT(hiGH(giv(R, g, x, rt)), { gate:"same" }), LINE(frA(R, hitN(R, q.sm), whN(R, g)), { gate:"same", ans:q.l === "a" })] });
    const real = () => { const Z = REAL[q.re]; add("real", "If … then", "Out in the world, ‘if … then’ gets turned round all the time.", { dur:900, ask:askD(`‘${Z.s}’ What does that tell us?`, [[`${Z.ok}.`, Yes("the small circle is all inside the big one.")], ...Z.no.map(z => [`${z[0]}.`, z[1]])]), w:[SENT(`${Z.ok}.`, { gate:"real" }), SENT("Turned round, it can be wrong.", { gate:"real", ans:q.l !== "a" })] }); };
    if(q.re != null && q.l === "c"){ real(); same(); } else { same(); if(q.re != null) real(); }
    add("live", "Explore", "Six sentences, two teams. Right first time scores.", liveD());
  }
  const frA = (R, n, d) => n === 0 ? "0" : n === d ? "1" : R.P ? cU2(n, d, d === 100 ? null : R.f) : cU2(n, d);
  const newP3 = () => ({ ph:0, on:[], w:[], p:[], msg:"", good:0, m0:0, m1:0 }), FORMS3 = { a:["of", "given", "given", "N"], b:["of", "given", "if", "know", "N"], c:["given", "if", "know", "pick", "N"] };
  /* six sentences, and never two about everyone in a row: at the first level there is only one of those, so it would be the same sentence twice */
  const six3 = F => { let A = [], i = 0; do { A = shuffle([...F, ...F]).slice(0, 6); } while(A.some((f, j) => j && f === "N" && A[j - 1] === "N") && ++i < 200); return A.map((f, j) => f === "N" && A[j - 1] === "N" ? F[0] : f); };
  const live3 = () => ({ P:{}, g:null }), newG3 = () => { const l = S.set.lvl, F = six3(FORMS3[l]), G3 = l === "a" ? ["A", "B"] : ["A", "B", "a", "b"]; let was = ""; const L = F.map(f => { for(;;){ const g = f === "N" ? "N" : pick(G3), x = f === "N" ? pick(l === "a" ? [3] : [3, "A", "B"]) : /a/i.test(g) ? pick(l === "c" ? ["B", "b"] : ["B"]) : pick(l === "c" ? ["A", "a"] : ["A"]), s = [g, x, f === "N" ? "and" : f], k = s.join(); if(k !== was){ was = k; return s; } } }); return { L, i:0, P:newP3(), pts:[0, 0] }; };
  const cur3 = L => { const id = curId(); return id === "live" ? (L.g || (L.g = newG3())).P : /^f\d$/.test(id) ? L.P[id] || (L.P[id] = newP3()) : null; }, sen3 = L => curId() === "live" ? L.g.L[Math.min(L.g.i, 5)] : S.q.S[+curId()[1] - 1] || S.q.S[0], who3 = g => g.i % 2, end3 = L => curId() === "live" && L.g && L.g.i >= 6;
  function ck3(L){
    const R = S.R, P = cur3(L), s = sen3(L), T = P.ph ? hitG(s[0], s[1]) : inG(s[0]), G2 = curId() === "live" ? L.g : null; if(P.ph > 1) return; if(sameG(P.on, T)){ if(G2 && !P["m" + P.ph]) G2.pts[who3(G2)]++; if(!P.ph){ P.w = T.slice(); P.on = []; P.ph = 1; P.good = 1; P.msg = s[0] === "N" ? `Yes: nobody has stepped back. That is ${R.P ? "all 100%" : `all ${kn(R.N)}`}.` : `Yes: ${only("only these")}. That is ${R.f(whN(R, s[0]))}${R.P ? " of the crowd" : ` ${plG(R)}`}.`; } else { P.p = T.slice(); P.on = []; P.ph = 2; P.good = 1; const n = hitN(R, s), d = whN(R, s[0]); P.msg = `Yes: ${R.f(n)} out of ${R.f(d)}${rat(n, d).d < d || S.set.form !== "f" && ends10(rat(n, d)) ? `, or ${cH(rat(n, d))}` : ""}.`; } goRun("lit", 0, 1, { one:900 }); } else { P.good = 0; P["m" + P.ph] = 1; P.msg = why3(R, s, P.on, P.ph); }
  }
  function body3(P, L){
    const R = S.R; if(P.ph > 1) return vsay(P.msg, "good"); const s = L.g && P === L.g.P ? L.g.L[Math.min(L.g.i, 5)] : S.q.S[+curId()[1] - 1] || S.q.S[0]; const h = P.ph ? `Now, who are we counting? Press the part of them who ${xT(R, s[1])}.` : "Who are we looking at? Press everyone who is still in.";
    return `<div class="key"><i class="${P.ph ? "g" : ""}"></i><span>${h}</span></div>${P.msg ? vsay(P.msg, P.good ? "good" : "bad") : ""}<div class="ovBtns">${P.ph ? "" : chip("all3", 1, "Everyone")}${chip("ck3", 1, "Check", " go", !P.on.length)}${chip("shw3", 1, "Show me")}</div>`;
  }
  function press3Card(){ const L = needLive(), P = (curId() === "live" ? null : cur3(L)) || newP3(); return `<div class="vHead">${P.ph > 1 ? "Only these count" : P.ph ? "2. Count" : "1. Look"}</div>${body3(P, L)}${P.ph > 1 ? `<div class="ovBtns">${chip("re3", 1, "Try it again")}</div>` : ""}`; }
  function live3Card(){
    const L = needLive(), g = L.g || (L.g = newG3()); if(g.i >= 6) return `${tmT(g.pts)}${vsay(`${tmW(g.pts)} Which words told you who was still in?`, "good")}<div class="ovBtns">${chip("ng3", 1, "Play again", " go")}</div>`; const t = who3(g), P = g.P;
    return `${tmT(g.pts)}<div class="vHead">Sentence ${g.i + 1} of 6: <b class="tm${t}">${TMK[t]} ${TEAM[t]}</b></div>${body3(P, L)}${P.ph > 1 ? `<div class="ovBtns">${chip("nr3", 1, g.i < 5 ? "Next sentence" : "Who won?", " go")}</div>` : ""}`;
  }
  const ACT3 = { ck3:L => { if(cur3(L) && !end3(L)) ck3(L); }, all3:L => { const P = cur3(L); if(P && !P.ph){ P.on = [0, 1, 2, 3]; P.msg = ""; } }, shw3:L => { const P = cur3(L); if(!P || end3(L) || P.ph > 1) return; const s = sen3(L); P["m" + P.ph] = 1; P.on = (P.ph ? hitG(s[0], s[1]) : inG(s[0])).slice(); ck3(L); }, re3:L => { const id = curId(); if(L.P[id]) L.P[id] = newP3(); }, nr3:L => { if(L.g && L.g.P.ph > 1){ L.g.i++; L.g.P = newP3(); } }, ng3:L => { L.g = newG3(); } };
  const HAND3 = { at:p => { const V = G.vw, L = needLive(); if(!V || !V.F) return null; const P = cur3(L); if(!P || P.ph > 1 || end3(L)) return null; const c = codeP(V.F, V.t, p); return c == null ? null : { k:"r", c }; }, down:(z, L) => { const P = cur3(L); P.on = P.on.includes(z.c) ? P.on.filter(c => c !== z.c) : P.on.concat(z.c); P.msg = ""; return false; }, move:() => {}, up:() => {} };
  function real3(sp, b, Z, on){ const u = G.u, F = fitV(capV(b), "ab", { labs:[Z.in, Z.out], size:{ w:2, h:2 } }); vennS(sp, "rv", F, { shade:on > 0 ? { 3:GVC.pl, 2:GVC.wl } : {} }); const c = F.C[1], s = F.C[0]; if(on > 0){ const t = fitW("In the big one, but not the small one", c.r * .8, ft(.95)); void t; const m = midV(F, 2); sp.push(txS("rq", m[0], m[1] + u * .5, "?", { fs:ft(1.9), c:GVC.wd, fix:true, own:true, halo:false, o:on })); void s; } }
  function scene3(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ twoS(sp, "v", twoP({ x:10, y:2, w:G.W - 20, h:G.H - 4 }, two2(R, { noT:true })), 0, {}); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b), here = k === S.step && liveOn(), pr = /^f\d$/.test(id) || id === "live", t = q.l === "b" ? 1 : 0, sv = curId(); void sv;
    if(id === "real"){ const Z = REAL[q.re]; bubS(sp, "b", b, Z.s); real3(sp, { x:b.x, y:b.y + H + u * .4, w:b.w, h:b.h - H - u * .5 }, Z, got(k, "real")); return sp; }
    let P = null, s = null; if(id === "live"){ const g = L.g || (L.g = newG3()); P = g.P; s = g.L[Math.min(g.i, 5)]; } else if(pr){ P = L.P[id] || newP3(); s = q.S[+id[1] - 1]; } else s = q.sm; const over = id === "live" && L.g.i >= 6;
    bubS(sp, "b", b, over ? "That’s six sentences." : `${hiG(senT(R, s))}.`); const lh = labH() + u * .5, wide = b.w > u * 34 || b.h - H < b.w * .62 && b.w > u * 20, W = wide ? Math.min(u * 13.5, b.w * .32) : 0, vb = { x:b.x, y:b.y + H + u * .3, w:b.w - (wide ? W + u * .8 : 0), h:b.h - H - u * .3 - (wide ? 0 : lh) }; if(b.h > b.w * 1.05) vb.h = Math.min(vb.h, b.w * .9);
    const F = twoP(vb, two2(R, R.people ? { n:R.n, wt:"88" } : {})), names = ["0", "1", "2", "3"].concat(["A", "B"], t ? ["a", "b", "N"] : []); if(here && pr) G.vw = { F, t }; twoS(sp, "v", F, t, { num:numsOf(R, names) }); if(R.people) pplS(sp, "p", F, t, R.n, {});
    const run = k === S.step ? runOf("lit") : null, e = run ? clamp(run.t / run.len, 0, 1) : 1, key = `${id}${id === "live" ? L.g.i : ""}`; let fr = 0; if(P && !over){ if(P.ph > 1){ onlyP(sp, key + "q", F, t, P.w, P.p, { po:ease(e) }); fr = seg(e, .3, 1); } else { if(P.ph) litS(sp, key + "w", F, t, P.w, { f:GVC.w, o:1 }); if(P.on.length) litS(sp, key + "o", F, t, P.on, { f:P.ph ? GVC.p : GVC.w, o:P.ph ? 1.6 : 1 }); } } else if(id === "same"){ const x = got(k, "same"); if(x > 0) onlyP(sp, "sm", F, t, inG(s[0]), hitG(s[0], s[1]), { wo:seg(x, 0, .5), po:seg(x, .5, 1) }); fr = x; }
    if(fr > 0){ const n = hitN(R, s), d = whN(R, s[0]), r = wide ? { x:b.x + b.w - W, y:vb.y, w:W, h:vb.h } : { x:b.x, y:Math.min(b.y + b.h - lh, (t ? F.T.y + F.T.h : F.V.box.y + F.V.box.h) + u * .5), w:b.w, h:lh }; labF(sp, `fr${key}`, r.x + r.w / 2, r.y + r.h / 2, R.f(n), R.f(d), xT(R, s[1]), s[0] === "N" ? R.P ? "everyone" : `${plG(R)} in all` : R.say[s[0]], { w:r.w, a:fr, fs:Math.min(ft(1.4), r.h * .33) }); } return sp;
  }

  /* ================= tab 4: which clue helps? ================= */
  const thA = (q, i) => q.own ? lcF(PR[q.th[i]].sh) : `the ${TH[i]}`, haveQ = (q, i) => `${doQ(q, i)}?`;
  const hdT = (q, i, y) => q.own ? uw(y ? hv(q, i, 1) : hv(q, i, 0)) : `${y ? "With" : "Without"} a ${TH[i]}`;
  function derive4(q){
    const { n, t, h, u } = q, N = sumN(n, () => 1), T = sumN(n, c => hasI(c, t)), Y = shN(n, t, h, 1), Z = shN(n, t, h, 0), U = u == null ? null : shN(n, t, u, 1), W = u == null ? null : shN(n, t, u, 0), L = N <= 60 ? mixR(sRng(hashS(n.join() + t)), n.flatMap((v, c) => Array(v).fill(c))) : null;
    const D = (i, a, b) => ({ id:"d" + i, L, n:[a.n, b.n], h:[a.h, b.h], t:[hdT(q, i, 1), hdT(q, i, 0)], w:[hv(q, t, 1, 1), hv(q, t, 1)], t2:q.own ? ["Said yes", "Said no"] : null, w2:[yesV(q, t, 1), yesV(q, t)] }), side = i => z => !!hasI(z, i), ht = z => !!hasI(z, t); return { q, N, T, Y, Z, U, W, L, Dh:D(h, Y, Z), Du:u == null ? null : D(u, U, W), Oh:L ? panO(L, side(h), ht) : null, Ou:L && u != null ? panO(L, side(u), ht) : null, right:ritN(n, t, h), rightU:u == null ? null : ritN(n, t, u), pp:q.own && !isF(q.th) ? "students" : "people", one:q.own && !isF(q.th) ? "student" : "person", big:!L };
  }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { Y, Z, U, W, N, T } = R, t = q.t, h = q.h, u = q.u, ht = hv(q, t, 1), no = noV(q, t), H = q.own ? "" : TH[h], Un = q.own ? "" : TH[u], Tn = q.own ? "" : TH[t], c4 = z => cU2(z.h, z.n), call = z => z.h * 2 > z.n ? 1 : z.h * 2 === z.n ? null : 0, CW = z => call(z) == null ? "either" : call(z) ? "yes" : "no";
    if(q.own){ const d = Math.abs(Y.h / Y.n - Z.h / Z.n), ok = d < 1e-9 ? "a" : d <= .1 + 1e-9 ? "b" : "c", X = { a:"no difference", b:"a small difference", c:"a big difference" };
      add("call", "Does this clue help?", `Somebody is picked. You have to call it: ${haveQ(q, t)}`, { dur:900, ask:{ q:`First you can ask: ${haveQ(q, h)} Will the answer make a difference?`, opts:[["a", "No difference"], ["b", "A small difference"], ["c", "A big difference"]], ok, hold:true, keep:true, words:X } });
      sideS("c1", h, Y, Z, `Ask: ${haveQ(q, h)}`);
      add("ind", "Independent?", "Compare the two shares, not the two numbers.", { dur:700, back:calledBack("call", X, ok), ask:askD(`${c4(Y)} with a yes, and ${c4(Z)} with a no. Are they independent?`, [[["Yes: the share is exactly the same", "Nearly: the two shares are close", "No: the two shares are far apart"]["abc".indexOf(ok)], Yes(ok === "a" ? "the answer tells us nothing new." : ok === "b" ? "the answer hardly helps. In a real class, exactly equal is rare." : "the answer changes the chance a lot.")], ...["Yes: the share is exactly the same", "Nearly: the two shares are close", "No: the two shares are far apart"].filter((z, i) => i !== "abc".indexOf(ok)).map(z => [z, `Look at the two bars: ${Math.round(Y.h / Y.n * 100)}% and ${Math.round(Z.h / Z.n * 100)}%.`])]), w:[SENT("Independent: the same share, yes or no.", { gate:"ind" })] });
      rightS(); add("live", "Explore", "Two teams, five rounds. Choose the clue that helps the most.", liveD()); return; }
    const X = { a:thA(q, h), b:thA(q, u), c:"either one" }, sw2 = hashS(q.n.join()) % 2, O = [["a", uw(X.a)], ["b", uw(X.b)]]; if(sw2) O.reverse();
    add("call", "Which clue would you like?", `Somebody is picked. You have to call it: ${haveQ(q, t)}`, { dur:900, ask:{ q:"First, you can ask about one other thing. Which one?", opts:[...O, ["c", "Either one: they help the same"]], ok:"a", hold:true, keep:true, words:X } });
    function sideS(id, i, a, b, title){ add(id, title, q.own ? "The same people, sorted by their answer." : id === "c1" ? `The same ${R.pp}, sorted by ${thA(q, i)}.` : `Now sort them by ${thA(q, i)} instead.`, { dur:1300, ask:askF(`${kn(a.h)} of the ${kn(a.n)} ${q.own ? `who ${hv(q, i, 1)}` : `with a ${TH[i]}`} ${hv(q, t, 1, a.h === 1)}. What share of the others ${q.own ? ht : `have a ${TH[t]}`}?`, [[c4(b), Yes(`${kn(b.h)} of the ${kn(b.n)}.`)], [cU(b.h, N), `That is out of everyone. Look at the ${kn(b.n)} ${q.own ? `who ${hv(q, i, 0)}` : `without a ${TH[i]}`}.`], b.h * a.n === a.h * b.n ? null : [c4(a), `That is the ${q.own ? `people who ${hv(q, i, 1)}` : `people with a ${TH[i]}`}.`], [cU(b.n - b.h, b.n), `That is the share who ${no}.`], [cU(b.h, T), "Look at who is in this group."], [cU(b.h + 1, b.n + 1), "Count again."]]), w:(q.own ? [SENT(hiGH(`Given that they ${hv(q, i, 1)}: `) + c4(a), { gate:id }), SENT(hiGH(`Given that they ${hv(q, i, 0)}: `) + c4(b), { gate:id })] : [SENT(`${only("Given")} a ${TH[i]}: ${c4(a)}`, { gate:id }), SENT(`${only("Given")} no ${TH[i]}: ${c4(b)}`, { gate:id })]) }); }
    sideS("c1", h, Y, Z, `Ask about ${thA(q, h)}`);
    if(!q.own) add("c2", `Ask about ${thA(q, u)}`, `The same ${R.pp}, sorted by ${thA(q, u)}.`, { dur:1500, ask:askD(`${kn(U.h)} of the ${kn(U.n)} with a ${Un} have a ${Tn}, and ${kn(W.h)} of the ${kn(W.n)} without. Does this clue help?`, [[`No. It’s ${cH(rat(U.h, U.n))} either way`, Yes("the answer changes nothing.")], [`Yes. More people ${W.h > U.h ? "without" : "with"} a ${Un} have a ${Tn}`, W.h === U.h ? "It is the same number." : `More people, but the same share: ${cU(U.h, U.n)} and ${cU(W.h, W.n)} are both ${cH(rat(U.h, U.n))}.`], ["We can’t tell: the groups are different sizes", "That is why we compare shares. Work out each one."]]), w:[SENT(`${only("Given")} a ${Un}: ${c4(U)}`, { gate:"c2" }), SENT(`${only("Given")} no ${Un}: ${c4(W)}`, { gate:"c2" })] });
    const both = sumN(q.n, c => hasI(c, t) && hasI(c, u)), nU = U.n;
    add("ind", "Independent", `The ${Tn} and the ${Un} are independent.`, { dur:500, back:calledBack("call", X, "a"), tipNow:() => `The ${Tn} and the ${Un} are independent.${verdict("call", X, "a")}`, tip:`The ${Tn} and the ${Un} are independent. You said ${X.c}. Look again.`, ask:askD("What does ‘independent’ mean?", [["Knowing one tells you nothing about the other", Yes(`the chance of a ${Tn} stays ${cH(rat(T, N))}, ${Un} or no ${Un}.`)], ["Nobody has both", both ? `${uw(both === 1 ? "one person has" : `${kn(both)} people have`)} both.` : "That isn’t what it means."], T !== nU ? ["The same number of people have each", `${kn(T)} have a ${Tn}, and ${kn(nU)} have a ${Un}.`] : ["Everyone has one or the other", "Some people have neither."]]), w:[SENT(`Independent: the chance of a ${Tn} is ${cH(rat(T, N))} with a ${Un}, without a ${Un}, and for everyone.`, { gate:"ind" }), S.set.sym ? LINE(`P(${Tn} | ${Un}) = P(${Tn})`, { gate:"ind" }) : null].filter(Boolean) });
    function rightS(){ const a = Math.max(Y.h, Y.n - Y.h), b = Math.max(Z.h, Z.n - Z.h), base = Math.max(T, N - T); add("right", "Make the call", `Ask, and then make the better call for each of the ${kn(N)} ${R.pp}.`, { dur:700, ask:askZ(`If you always ask ${q.own ? "first" : `about ${thA(q, h)}`}, how many ${R.pp} would you get right?`, [[a + b, Yes(`${kn(a)} + ${kn(b)}. Without asking, the best you can do is ${kn(base)}${q.own ? "" : `, and asking about ${thA(q, u)} gets you ${kn(R.rightU)}`}.`)], [Math.max(a, b), "That is only one of the two groups."], a + b === N ? null : [N, "Not everyone: some people don’t match the call."], [N - a - b, "Those are the ones you would get wrong."], [T, `That is how many ${ht}.`]], kn, { ms:1800 }), w:[SENT(`${uw(hdT(q, h, 1))}: call ‘${CW(Y)}’. ${uw(hdT(q, h, 0))}: call ‘${CW(Z)}’. Out of ${kn(N)}, we get this many right:`, { gate:"right" }), LINE(`${kn(a)} + ${kn(b)} = ${kn(a + b)}`, { gate:"right", ans:q.l === "a" || q.own })] }); }
    rightS();
    if(q.l !== "a") add("excl", "Not the same thing", "A new crowd: nobody has both.", { dur:700, ask:askD(`Suppose nobody has both a ${Tn} and a ${H}. Are the ${Tn} and the ${H} independent?`, [[`No. If I see a ${H}, I know there is no ${Tn}`, Yes("that clue tells us everything.")], ["Yes. They have nothing to do with each other", `Look at the picture: with a ${H}, the chance of a ${Tn} is 0.`], ["We can’t tell without the numbers", `We can: with a ${H}, the chance of a ${Tn} has to be 0.`]]), w:[SENT(`Never both: one rules out the other. So they are not independent.`, { gate:"excl", ans:true })] });
    add("live", "Explore", "Two teams, five rounds. Choose the clue that helps the most.", liveD());
  }
  /* ---------------- two teams, three clues ---------------- */
  const CLU = ["a balloon", "a scarf", "a bag", "a drink", "a ticket", "a flag", "an umbrella", "a camera"], CT = ["a hat", "a hat", "a prize", "popcorn", "a hat"];
  function mkR4(l, last){
    for(;;){ const N = l === "a" ? 20 : l === "b" ? pick([24, 30, 40]) : pick([50, 60, 80, 100]), T = rnd(Math.round(N * .35), Math.round(N * .65)), ct = pick([...new Set(CT)].filter(c => c !== last)); if(T * 2 === N) continue; const base = Math.max(T, N - T), mk = kind => { for(let i = 0; i < 900; i++){ const n = rnd(Math.round(N * .2), Math.round(N * .8)), lo = Math.max(0, n - N + T), hi = Math.min(n, T), h = rnd(lo, hi), w = N - n, v = T - h; if(n * 2 === N && false || h === 0 && v === 0) continue; const r = Math.max(h, n - h) + Math.max(v, w - v), eq = h * w === v * n; if(kind === "i" ? eq : kind === "g" ? r >= base + Math.ceil(N * .2) && r < N : r >= base && r <= base + Math.ceil(N * .1) && !eq) return { n, h, w, v, r }; } return null; };
      const K = [mk("g"), mk("i"), mk(Math.random() < .5 ? "g" : "m")]; if(K.some(z => !z)) continue; const s = K.map(z => z.r).sort((a, b) => b - a); if(s[0] - s[1] < Math.max(1, Math.round(N * .05))) continue; const nm = shuffle(CLU.filter(c => c !== ct)).slice(0, 3); return { N, T, ct, K:shuffle(K).map((z, i) => Object.assign(z, { nm:nm[i] })) }; }
  }
  const live4 = () => ({ P:{}, g:null }), newG4 = () => { const l = S.set.lvl, R = []; for(let i = 0; i < 5; i++) R.push(mkR4(l, i ? R[i - 1].ct : "")); return { rd:R, i:0, tn:0, sel:null, pk:[null, null], pts:[0, 0], tr:null }; };
  const cur4 = L => L.g || (L.g = newG4()), who4 = g => (g.i + g.tn) % 2, end4 = g => g.i >= 5, done4 = g => g.pk[0] != null && g.pk[1] != null, best4 = r => r.K.reduce((a, z, i) => z.r > r.K[a].r ? i : a, 0);
  function live4Card(){
    const L = needLive(), g = cur4(L); if(end4(g)) return `${tmT(g.pts)}${vsay(tmW(g.pts), "good")}<div class="ovBtns">${chip("ng4", 1, "Play again", " go")}</div>`; const r = g.rd[g.i], t = who4(g), hd = `<div class="vHead">Round ${g.i + 1} of 5: ${r.ct === "popcorn" ? "popcorn" : r.ct}, or not?</div>`;
    if(done4(g)){ const B = best4(r), a = g.pk.map(i => r.K[i].r), ln = z => `<div class="vRow"><span><b class="tm${z}">${TMK[z]}</b> ${uw(r.K[g.pk[z]].nm)}</span><span>${a[z]} of ${r.N}</span></div>`, in0 = r.K.find(z => z.h * z.w === z.v * z.n); return `${tmT(g.pts)}${hd}<div class="vHead">Better calls you would get right</div>${ln(0)}${ln(1)}${vsay(a[0] === a[1] ? "Just as good as each other. A point each." : `${TEAM[a[0] > a[1] ? 0 : 1]} chose the better clue.`, "good")}${g.pk.includes(B) ? "" : vsay(`Even better: ${r.K[B].nm}, with ${r.K[B].r}.`)}${in0 ? vsay(`${uw(in0.nm)}: the same share both ways. Independent, so no help.`) : ""}${g.tr ? vsay(`20 people: Star got ${g.tr[0]} right, and Moon got ${g.tr[1]}. That part is luck.`) : ""}<div class="ovBtns">${chip("tr4", 1, "Try 20 people")}${chip("nr4", 1, g.i < 4 ? "Next round" : "Who won?", " go")}</div>`; }
    return `${tmT(g.pts)}${hd}${vsay(`${r.T} of the ${r.N} people have ${r.ct}: they are the green part. You may ask about one other thing first.`)}<div class="vHead"><b class="tm${t}">${TMK[t]} ${TEAM[t]}</b>: ${g.sel == null ? "press the clue you want" : "happy with that?"}</div><div class="ovBtns">${chip("lk4", 1, "Lock it in", " go", g.sel == null)}</div>`;
  }
  const ACT4 = {
    lk4:L => { const g = cur4(L); if(g.sel == null || end4(g) || done4(g)) return; g.pk[who4(g)] = g.sel; g.sel = null; g.tn++; if(done4(g)){ const r = g.rd[g.i], a = g.pk.map(i => r.K[i].r); if(a[0] === a[1]){ g.pts[0]++; g.pts[1]++; } else g.pts[a[0] > a[1] ? 0 : 1]++; goRun("shw", 0, 1, { one:1100 }); } },
    tr4:L => { const g = cur4(L); if(end4(g) || !done4(g)) return; const r = g.rd[g.i]; g.tr = g.pk.map(i => tally(20, r.K[i].r / r.N)); }, nr4:L => { const g = cur4(L); if(!done4(g)) return; g.i++; g.tn = 0; g.sel = null; g.pk = [null, null]; g.tr = null; }, ng4:L => { L.g = newG4(); }
  };
  const HAND4 = { at:p => { const V = G.vw, L = needLive(); if(!V || !V.K || curId() !== "live") return null; const g = cur4(L); if(end4(g) || done4(g)) return null; const i = V.K.findIndex(r => inR(r, p)); return i < 0 ? null : { k:"c", i }; }, down:(z, L) => { const g = cur4(L); g.sel = g.sel === z.i ? null : z.i; return false; }, move:() => {}, up:() => {} };
  /* a clue, with what each answer would tell you */
  function clueC(sp, key, r, z, ct, o){
    const u = G.u, pad = u * .6, ty = r.y + u * 1.5, f0 = ft(1.15), W = { fs:Math.min(f0, (r.w - pad * 2) / Math.max(1e-6, txW(`${uw(z.nm)}?`, 1, "ui"))) }, y0 = r.y + u * 2.4, hh = (r.h - u * 3) / 2, x0 = r.x + pad, w = r.w - 2 * pad; sp.push(rawS(key + "b", `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .7)}" fill="${o.on ? "#fef9c3" : "#fff"}" stroke="${o.on ? "#ca8a04" : o.best ? "#15803d" : "#94a3b8"}" stroke-width="${o.on || o.best ? 4 : 2}"/>`, { z:0 }), rawS(key + "t", oneText(r.x + r.w / 2, ty + W.fs * .2, `${uw(z.nm)}?`, W.fs, "middle", "ui", COL.ink, 1, false), { z:2 }));
    [["Yes", z.n, z.h], ["No", z.w, z.v]].forEach(([a, n, h], i) => { const y = y0 + i * hh, s = `${a}: ${h} of ${n}`, f = Math.min(ft(1.15), w / Math.max(1e-6, txW(s, 1, "ui"))); sp.push(rawS(`${key}w${i}`, oneText(x0, y + u * .95, s, f, "start", "ui", COL.line, 1, false), { z:2 })); shareB(sp, `${key}s${i}`, x0, y + u * 1.4, w, Math.min(u * 1.2, hh - u * 1.8), n ? h / n : 0, {}); });
    (o.mk || []).forEach((t, i) => { const cx = r.x + r.w - u * 1.1 - i * u * 1.9, cy = r.y + u * .2; sp.push(rawS(`${key}m${t}`, `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(u * .9)}" fill="${t ? "#0f766e" : "#6d28d9"}" stroke="#fff" stroke-width="2"/>${oneText(cx, cy + u * .4, TMK[t], u * 1.1, "middle", "ui", "#fff", 1, false)}`, { z:3 })); });
  }
  const layC = b => { const u = G.u, g = u * .8; if(b.w > b.h * 1.25 && b.w > u * 27 || (b.h - u * .8 - 2 * g) / 3 < u * 6.4 && b.w > u * 17){ const w = (b.w - 2 * g) / 3, h = Math.min(b.h - u, u * 12), y = b.y + u * .8 + (b.h - u - h) * .4; return [0, 1, 2].map(i => ({ x:b.x + i * (w + g), y, w, h })); } const h = Math.min((b.h - u * .8 - 2 * g) / 3, u * 8.4), y0 = b.y + u * .8; return [0, 1, 2].map(i => ({ x:b.x + 2, y:y0 + i * (h + g), w:b.w - 4, h })); };
  /* everyone, as one bar */
  function oneB(sp, r, R, q){ const u = G.u, w = Math.min(r.w * .84, u * 34), h = u * 3, x = r.x + (r.w - w) / 2, y = r.y + r.h * (G.card ? .5 : .42), s = `${kn(R.T)} of the ${kn(R.N)} ${R.pp} ${hv(q, q.t, 1)}`; shareB(sp, "sb", x, y, w, h, R.T / R.N, {}); sp.push(txS("st", r.x + r.w / 2, y - u * 1.1, s, { cls:"ui", fs:Math.min(ft(1.4), r.w * .94 / txW(s, 1, "ui")), c:COL.ink, fix:true, own:true, halo:false })); }
  function scene4(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ if(!R.L){ oneB(sp, { x:4, y:0, w:G.W - 8, h:G.H }, R, q); return sp; } const F = blockIn({ x:0, y:0, w:(G.W - 20) / MANW, h:G.H - 16 }, R.N, { max:u * 3.6 }), x0 = G.W / 2 - F.cols * F.p * MANW / 2, y0 = (G.H - F.rows * F.p) / 2; sp.push(rawS("p", R.L.map((c, i) => manT(x0 + (i % F.cols + .5) * F.p * MANW, y0 + (Math.floor(i / F.cols) + .5) * F.p, F.p * .95, c)).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b), here = k === S.step && liveOn(), fb = { x:b.x, y:b.y + H + u * .3, w:b.w, h:b.h - H - u * .3 };
    if(id === "live"){ const g = cur4(L), r = g.rd[Math.min(g.i, 4)], K = layC(fb), ov = end4(g), fin = !ov && done4(g); if(here) G.vw = { K }; bubS(sp, "b", b, ov ? "That’s five rounds." : `Somebody is picked. Do they have ${r.ct}? Ask one thing first.`); r.K.forEach((z, i) => clueC(sp, `c${g.i}_${i}`, K[i], z, r.ct, { on:g.sel === i, mk:[0, 1].filter(t => g.pk[t] === i), best:fin && best4(r) === i })); return sp; }
    if(id === "excl"){ bubS(sp, "b", b, `Nobody has both a ${TH[q.t]} and a ${TH[q.h]}.`); const F = fitV(capV(fb), "apart", { labs:[uw(TH[q.t]), uw(TH[q.h])], size:{ w:2, h:2 } }), e = got(k, "excl"); vennS(sp, "v", F, { shade:e > 0 ? { 2:GVC.wl } : {} }); if(e > 0){ const m = midV(F, 2); sp.push(txS("e0", m[0], m[1] - u * .2, `no ${TH[q.t]}s`, { cls:"ui", fs:ft(1.3), c:"#713f12", fix:true, own:true, halo:false, o:e }), txS("e1", m[0], m[1] + u * 1.5, "in here", { cls:"ui", fs:ft(1.3), c:"#713f12", fix:true, own:true, halo:false, o:e })); } return sp; }
    const say = { call:`Somebody is picked. ${uw(doQ(q, q.t))}?`, c1:`Ask first: ${haveQ(q, q.h)}`, c2:q.own ? "" : `Ask first: ${haveQ(q, q.u)}`, ind:q.own ? "Does the answer make a difference?" : `The ${TH[q.t]} and the ${TH[q.u]} are independent.`, right:"Make the better call every time." }[id]; bubS(sp, "b", b, say);
    const seq = { call:null, c1:"h", c2:"u", ind:q.own ? "h" : "u", right:"h" }, at = seq[id], prev = k > 0 ? seq[idC(k - 1)] : null, e = k > 0 ? G.e : 1, tt = R.L ? null : null; void tt; const DD = z => z === "h" ? R.Dh : R.Du, OO = z => z === "h" ? R.Oh : R.Ou, cnt = i => id === i ? [1, got(k, i)] : [1, 1], F = z => panF(fb, DD(z)), A0 = R.L ? placeP(fb, R.L, { id:"mix", in:() => true, sp:null, back:false }) : null;
    const pos = (z, i) => z ? F(z).seat(...OO(z)[i]) : Object.assign({}, A0.P[i]);
    if(!at){ if(R.L) fieldS(sp, "f", A0, A0, 1, R.L, { t1:`${kn(R.N)} ${R.pp}` }); else oneB(sp, fb, R, q); return sp; }
    const D = DD(at), mv = prev !== at && e < 1, fd = mv ? seg(e, .45, .9) : 1, sum = id === "right" && got(k, "right") > .5 ? [0, 1].map(i => { const h = D.h[i], n = D.n[i]; return h * 2 === n ? `Call either: ${kn(h)} right` : h * 2 > n ? `Call ‘yes’: ${kn(h)} right` : `Call ‘no’: ${kn(n - h)} right`; }) : null; if(mv && prev) panS(sp, "p" + prev, F(prev), DD(prev), { o:1 - seg(e, 0, .4) }); if(mv && !prev && R.L){ const n0 = sp.length; fieldS(sp, "f", A0, A0, 1, [], { t1:`${kn(R.N)} ${R.pp}` }); sp.slice(n0).forEach(z => { z.o = (z.o == null ? 1 : z.o) * (1 - seg(e, 0, .45)); }); }
    panS(sp, "p" + at, F(at), D, { cnt:cnt(id), o:fd, sum });
    if(R.L){ const dim = sum ? seg(got(k, "right"), .5, 1) : 0, M = R.L.map((c, i) => { const z = pos(at, i), a = mv ? pos(prev, i) : z, q2 = mv ? walk(a, z, late(seg(e, .1, 1), i, R.L.length, .3)) : z, s = OO(at)[i][0], call = D.h[s] * 2 >= D.n[s] ? 1 : 0; return { x:q2.x, y:q2.y, h:q2.h, c, o:hasI(c, q.t) === call || !dim ? 1 : 1 - .75 * dim }; }); M.sort((x, y) => x.y - y.y); sp.push(rawS("fp", M.map(m => manT(m.x, m.y, m.h, m.c, m.o)).join(""), { z:2 })); } return sp;
  }

  /* ================= tab 5: spam or not? ================= */
  const pct5 = v => `${vs(v)}%`, cap5 = (q, i) => `<b class="wd5">${i === 2 ? q.w2 : q.w}</b>`, side5 = (a, t) => a / t > .56 ? "a" : a / t < .44 ? "c" : "b";
  const lowS = q => { const m = mlN(q); return q.s < 50 && m.a / m.t < q.f / 100 - .03; };   /* is it lower than the share of spam that says the word, because there is so much more of the rest? */
  function derive5(q){ return { q, n:mlN(q), n2:q.w2 ? mlN(Object.assign({}, q, { f:q.f2, g:q.g2, w:q.w2 })) : null, D:{ N:q.N, s:q.s, f:q.f, g:q.g, w:q.w }, D2:q.w2 ? { N:q.N, s:q.s, f:q.f2, g:q.g2, w:q.w2 } : null }; }
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), n = R.n, w = q.w, X = { a:"spam", b:"about half and half", c:"not spam" }, ok = side5(n.a, n.t), c4 = (a, t) => cU2(a, t), sayS = `says ${w}`;
    add("call", `This email says ${w}`, `${pct5(q.f)} of spam says ${w}. Only ${pct5(q.g)} of other emails do.`.replace("Only", q.g < q.f ? "Only" : "And"), { dur:900, ask:{ q:"So is it spam?", opts:[["a", "More likely to be spam"], ["b", "About half and half"], ["c", "More likely not to be spam"]], ok, hold:true, keep:true, words:X } });
    add("cnt", "Count some emails", `Picture ${kn(q.N)} emails: ${kn(n.S)} spam and ${kn(n.G)} not. ${kn(n.a)} of the spam ${n.a === 1 ? "says" : "say"} ${w}.`, { dur:1300, ask:askZ(`How many of the ${kn(n.G)} other emails say ${w}?`, [[n.b, Yes(`${pct5(q.g)} of ${kn(n.G)}.`)], [q.N * q.g / 100, `That is ${pct5(q.g)} of all ${kn(q.N)}. Only ${kn(n.G)} are not spam.`], [n.a, "That is the spam that says it."], [n.G - n.b, `Those are the ones that don’t say ${w}.`], [n.t, `That is every email that says ${w}, and the spam is in it.`]], v => kn(Math.round(v * 100) / 100), { ms:1600 }), w:[SENT(`Spam that ${sayS}: ${pct5(q.f)} of ${kn(n.S)} = ${kn(n.a)}.`), SENT(`Others that say ${w}: ${pct5(q.g)} of ${kn(n.G)} = ${kn(n.b)}.`, { gate:"cnt" })] });
    add("given", `Given that it says ${w}`, "Every other email steps back.", { dur:700, back:calledBack("call", X, ok), tipNow:() => told("given") ? `${{ a:"More likely to be spam.", b:"About half and half.", c:"More likely not to be spam." }[ok]}${verdict("call", X, ok)}` : "Every other email steps back.", tip:`More likely not to be spam. You said ${X.b}. Look again.`, ask:askF(`${hiGH(`What is the chance that it’s spam, given that it says ${w}`)}?`, [[c4(n.a, n.t), Yes(`${kn(n.a)} of the ${kn(n.t)} emails that say ${w}.`)], [c4(n.a, n.S), `That looks at the spam. We are looking at the emails that say ${w}.`], [c4(n.a, q.N), `That is out of every email. Only ${kn(n.t)} say ${w}.`], [c4(n.b, n.t), "That is the chance that it isn’t spam."]]), w:[SENT(hiGH(`The chance that it’s spam, given that it says ${w}`), { gate:"given" }), LINE(`${c4(n.a, n.t)}${S.set.form === "f" ? ` ≈ ${Math.round(n.a / n.t * 100)}%` : ""}`, { gate:"given" }), S.set.sym ? LINE(`P(spam | ${w}) = ${FR(kn(n.a), kn(n.t))}`, { gate:"given" }) : null].filter(Boolean) });
    add("way", "Which way round?", `${pct5(q.f)} and ${Math.round(n.a / n.t * 100)}%: the same emails on top.`, { dur:500, ask:askD(`What is the ${pct5(q.f)} the chance of?`, [[`Saying ${w}, given that it’s spam`, Yes("it only looks at the spam.")], [`Being spam, given that it says ${w}`, `That is ${kn(n.a)} of ${kn(n.t)}. The ${pct5(q.f)} looks at the spam.`], [`Being spam, and saying ${w}`, `That is out of every email: ${kn(n.a)} of ${kn(q.N)}.`]]), w:[SENT(`Out of the spam: ${kn(n.a)} of ${kn(n.S)} = ${pct5(q.f)}.`, { gate:"way" }), SENT(`Out of the emails that say ${w}: ${kn(n.a)} of ${kn(n.t)}.`, { gate:"way", ans:!!q.own && !lowS(q) })] });
    if(q.l === "c") add("tree", "The same facts on a tree", "The first branches split the emails. The second ones split each part.", { dur:900, ask:askD(`What does the ${pct5(q.f)} on the second branch tell us?`, [[`The chance that it says ${w}, given that it’s spam`, Yes("a second branch is always a ‘given’ chance.")], [`The chance that it’s spam, given that it says ${w}`, "The tree goes the other way: spam first, and then the word."], [`The chance that it’s spam and says ${w}`, `For that, multiply along: ${pct5(q.s)} × ${pct5(q.f)} = ${vs(q.s * q.f / 100, 2)}%.`]]), w:[SENT("Along the branches: this, and then that, given this.", { gate:"tree" }), LINE(`${pct5(q.s)} × ${pct5(q.f)} = ${vs(q.s * q.f / 100, 2)}%`, { gate:"tree" })] });
    if(!q.own || lowS(q)) add("why", "Why isn’t it higher?", `${pct5(q.f)} of spam says ${w}. But only ${Math.round(n.a / n.t * 100)}% of the emails that say ${w} are spam.`, { dur:700, ask:askD("Why?", [[`There are ${q.s <= 35 ? "far more" : "more"} emails that aren’t spam`, Yes(`a small share of ${kn(n.G)} is still a lot of emails: ${kn(n.b)}.`)], [`Most spam doesn’t say ${w}`, `It does: ${pct5(q.f)} of it.`], [`Other emails are more likely to say ${w}`, `They are less likely to: ${pct5(q.g)}, not ${pct5(q.f)}.`]]), w:[SENT(`A small share of a big group: ${pct5(q.g)} of ${kn(n.G)}. A big share of a small group: ${pct5(q.f)} of ${kn(n.S)}.`, { gate:"why", ans:q.l === "a" || !!q.own })] });
    if(R.n2 && q.l !== "a"){ const m = R.n2; add("sign", "A better sign", `${q.w2}: ${pct5(q.f2)} of spam, and ${pct5(q.g2)} of the others.`, { dur:900, ask:askD("Which word is the stronger sign of spam?", [[q.w2, Yes(`${kn(m.a)} of the ${kn(m.t)} emails that say it are spam.`)], [w, `More spam says it, but so do far more of the others: only ${kn(n.a)} of ${kn(n.t)} are spam.`], ["They are just as strong", `Compare ${kn(n.a)} of ${kn(n.t)} with ${kn(m.a)} of ${kn(m.t)}.`]]), w:[SENT(`${w}: ${kn(n.a)} of ${kn(n.t)} are spam. ${q.w2}: ${kn(m.a)} of ${kn(m.t)}.`, { gate:"sign" }), SENT("A strong sign is one that the others hardly ever show.", { gate:"sign", ans:true })] }); }
    add("live", "Explore", "Change the numbers. What makes a word a strong sign?", liveD());
  }
  const live5 = () => { const D = S.R.D; return { P:{}, v:[D.s, D.f, D.g], op:0, ch:null }; };
  const NLV = q => q.N === 100 ? { N:100, st:[10, 10, 10], lo:[10, 0, 0], hi:[90, 100, 100] } : q.N === 1000 ? { N:1000, st:[10, 5, 5], lo:[10, 0, 0], hi:[90, 100, 100] } : { N:10000, st:[1, 5, 1], lo:[1, 0, 0], hi:[99, 100, 100] };
  const D5 = L => ({ N:NLV(S.q).N, s:L.v[0], f:L.v[1], g:L.v[2], w:S.q.w }), sh5 = L => { const m = mlN(D5(L)); return m.t ? m.a / m.t : null; };
  const CH5 = () => { const w = S.q.w; return [{ h:`Make an email that says ${w} more likely than not to be spam.`, ok:L => sh5(L) > .5 }, { h:`Make it certain: every email that says ${w} is spam.`, ok:L => sh5(L) === 1 }, { h:`Make ${w} no help at all: the same chance as before you read it.`, ok:L => { const p = sh5(L); return p != null && Math.abs(p - L.v[0] / 100) < 1e-9; } }, { h:`All of the spam says ${w}, but the chance is still under ½.`, ok:L => L.v[1] === 100 && sh5(L) < .5 }, { h:"Make it exactly half and half.", ok:L => sh5(L) === .5 }, { h:`Get the chance above 90%, but not certain.`, ok:L => { const p = sh5(L); return p > .9 && p < 1; } }]; };
  function live5Card(){
    const L = needLive(), q = S.q, C = NLV(q), m = mlN(D5(L)), d = L.ch && L.ch.ok(L), p = sh5(L), T = [`Emails that are spam`, `Spam that says ${q.w}`, `Others that say ${q.w}`];
    return `${T.map((t, i) => stepr("m" + i, t, `<i class="pv">${pct5(L.v[i])}</i>`, L.v[i] <= C.lo[i], L.v[i] >= C.hi[i])).join("")}<div class="seg2 tw" style="margin:.4em 0">${[[0, "All the emails"], [1, `Only ‘${q.w}’`]].map(([v, t]) => `<button type="button" class="ovChip${L.op === v ? " on" : ""}" data-act="op5" data-v="${v}" aria-pressed="${L.op === v}">${t}</button>`).join("")}</div>${p == null ? vsay(`No email says ${q.w}, so nobody is still in.`) : vsay(`${kn(m.a)} of the ${kn(m.t)} emails that say ${q.w} are spam: ${Math.abs(p * 100 - Math.round(p * 100)) < 1e-9 ? "" : "about "}<b>${Math.round(p * 100)}%</b>.`)}${chalB(L, L.ch && L.ch.h, d)}`;
  }
  const mv5 = (L, i, d) => { const C = NLV(S.q), s = C.st[i], v = L.v[i]; L.v[i] = clamp(d > 0 ? (Math.floor(v / s + 1e-9) + 1) * s : (Math.ceil(v / s - 1e-9) - 1) * s, C.lo[i], C.hi[i]); };
  const ACT5 = { m0:(L, d) => mv5(L, 0, +d), m1:(L, d) => mv5(L, 1, +d), m2:(L, d) => mv5(L, 2, +d), op5:(L, v) => { if(L.op === +v) return; L.op = +v; goRun("op", 0, 1, { one:1300 }); }, chal:L => nextCh(L, CH5()) };
  const HAND5 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  function scene5(k){
    const sp = [], u = G.u, R = S.R, q = S.q, D = R.D; if(G.card){ const n = 11, w = Math.min((G.W - 20) / n, 46), sp5 = Math.max(1, Math.round(n * 3 * q.s / 100)); sp.push(rawS("m", [...Array(n * 3).keys()].map(i => envH(G.W / 2 + (i % n - (n - 1) / 2) * w * 1.06, G.H / 2 + (Math.floor(i / n) - 1) * w * .84, w * .86, (i % n) * 3 + Math.floor(i / n) < sp5, false)).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b), fb = { x:b.x, y:b.y + H + u * .3, w:b.w, h:b.h - H - u * .3 }, g = i => got(k, i); if(k === S.step && liveOn()) G.vw = {};
    const say = { call:`This email says ${q.w}. Is it spam?`, cnt:`Which emails say ${q.w}?`, given:`Only the emails that say ${q.w}. How many are spam?`, way:`What does the ${pct5(q.f)} tell us?`, tree:"The same facts on a tree.", why:`Only ${Math.round(R.n.a / R.n.t * 100)}% of these are spam. Why?`, sign:`Which is the stronger sign: ${q.w} or ${q.w2}?`, live:`What makes ${q.w} a strong sign of spam?` }[id]; bubS(sp, "b", b, say);
    if(id === "tree"){ const h = Math.min(fb.h, u * 22), a = { x:fb.x, y:fb.y + (fb.h - h) * midY(), w:fb.w, h }; treeS(sp, "t", a, D, { lit:g("tree") > .5 }); return sp; }
    if(id === "sign"){ const [x, y] = halves(fb.h > fb.w * 1.05 ? Object.assign({}, fb, { h:Math.min(fb.h, u * 23) }) : fb), e = g("sign"), bar = (key, r, w, n, on) => { const c = fb.w > u * 30, hh = u * 2.4, yy = r.y + r.h * .5, x0 = r.x + u * .6, bw = r.w - u * 1.2; sp.push(rawS(key + "b", `<rect x="${f1(r.x + 1)}" y="${f1(yy - u * 5.2)}" width="${f1(r.w - 2)}" height="${f1(u * 10.2)}" rx="${f1(u * .7)}" fill="${on ? GVC.wl : "#fff"}" stroke="${on ? "#ca8a04" : "#94a3b8"}" stroke-width="${on ? 4 : 2}"/>${oneText(r.x + r.w / 2, yy - u * 3, w, ft(1.7), "middle", "ui", COL.ink, 1, false)}`, { z:0 })); void c; const s = `${kn(n.t)} emails say it`, s2 = `${kn(n.a)} are spam`; sp.push(rawS(key + "w", `${oneText(r.x + r.w / 2, yy - u * 1.2, s, Math.min(ft(1.1), bw / txW(s, 1, "ui")), "middle", "ui", COL.line, 1, false)}`, { z:1 })); sp.push(rawS(key + "s", `<rect x="${f1(x0)}" y="${f1(yy)}" width="${f1(bw)}" height="${f1(hh)}" rx="6" fill="#f1f5f9" stroke="#475569" stroke-width="2"/><rect x="${f1(x0)}" y="${f1(yy)}" width="${f1(bw * n.a / n.t * e)}" height="${f1(hh)}" rx="6" fill="#fecaca" stroke="#dc2626" stroke-width="2"/>`, { z:1 })); if(e > 0) sp.push(rawS(key + "z", oneText(r.x + r.w / 2, yy + hh + u * 1.5, s2, ft(1.15), "middle", "ui", "#991b1b", 1, false), { z:2, o:e })); }; bar("s1", x, q.w, R.n, false); bar("s2", y, q.w2, R.n2, e > .5); return sp; }
    if(id === "live"){ const X = D5(L), F = mailF(fb, X), run = k === S.step ? runOf("op") : null, t = run ? clamp(run.t / run.len, 0, 1) : 1; mailS(sp, "m", F, X, { ts:1, tg:1, ga:L.op ? t : 1 - t, lbS:1, lbG:1 }); return sp; }
    const F = mailF(fb, D); if(id === "call") mailS(sp, "m", F, D, {}); else if(id === "cnt") mailS(sp, "m", F, D, { ts:G.e, tg:g("cnt"), lbS:seg(G.e, .7, 1), lbG:seg(g("cnt"), .7, 1) }); else if(id === "given") mailS(sp, "m", F, D, { ts:1, tg:1, ga:g("given"), lbS:1, lbG:1 }); else if(id === "way") mailS(sp, "m", F, D, { ts:1, tg:1, ga:1 - ease(G.e), lbS:1, lbG:1 }); else mailS(sp, "m", F, D, { ts:1, tg:1, lbS:1, lbG:1 }); return sp;
  }

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEAL = ["start", "back", "now", "two", "one", "and", "same", "real", "c1", "c2", "right", "excl", "cnt", "given", "tree", "sign"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4, 5:HAND5 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ const l = set.lvl; return Math.random() < .3 ? pick(listOf(t, l))() : gen(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.l, q.th, q.N, q.a, q.b, q.m, q.pct, q.n, q.t, q.c, q.h, q.u, q.S, q.sm, q.re, q.s, q.f, q.g, q.w, q.w2, q.f2, q.g2]); }

  /* ---------------- the question card ---------------- */
  const thN = q => isF(q.th) ? "At the school fair" : "A hands-up survey", keyN = q => q.own && !(q.th[0] === "hat" && q.th[1] === "bal") ? `A blue hat means ‘${lcF(PR[q.th[0]].lab)}’, and an orange balloon means ‘${lcF(PR[q.th[1]].lab)}’.` : "";
  const CP = {
    1:(q, R) => ({ t:"Who is it?", s:q.own ? thN(q) : "At the school fair", ic:"who", slot:`One of these ${R.P ? "people" : `${kn(R.N)} ${R.pp}`} has been picked in secret.<br>${uw(doQ(q, q.t))}? A clue will help.`, note:R.L ? keyN(q) : "" }),
    2:(q, R) => ({ t:"Which way round?", s:thN(q), ic:"way", slot:`${hiGH(giv(R, "B", "A", "given"))}.<br>${hiGH(giv(R, "A", "B", "given"))}.<br>Are they the same?`, note:"", H:140 }),
    3:(q, R) => ({ t:"Who’s still in?", s:thN(q), ic:"words", slot:`‘${hiGH(senT(R, q.S[0]))}.’<br>Who are we looking at?`, note:"" }),
    4:(q, R) => ({ t:"Which clue helps?", s:q.own ? thN(q) : "At the school fair", ic:"clue", slot:q.own ? `Somebody is picked. ${uw(doQ(q, q.t))}?<br>Would it help to ask: ${haveQ(q, q.h)}` : `Somebody is picked. ${uw(doQ(q, q.t))}?<br>First, you can ask about ${thA(q, q.h)} or ${thA(q, q.u)}.`, note:R.L ? keyN(q) : "" }),
    5:(q, R) => ({ t:"Spam or not?", s:q.own ? "Your own numbers" : "Made-up numbers", ic:"mail", slot:`An email says ${q.w}. ${pct5(q.f)} of spam says ${q.w}.<br>So is this email spam?`, note:`${pct5(q.s)} of these emails are spam.` })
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

  /* ---------------- your own: counts from your class, or your own emails ---------------- */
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
      get BXT(){ return BXT; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH2(){ return CH2; },
      get CH5(){ return CH5; },
      get CLU(){ return CLU; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get D5(){ return D5; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get F2(){ return F2; },
      get FAIR(){ return FAIR; },
      get FAIR1(){ return FAIR1; },
      get FLIP(){ return FLIP; },
      get FN(){ return FN; },
      get FNM(){ return FNM; },
      get FONTS(){ return FONTS; },
      get FORMS3(){ return FORMS3; },
      get FR(){ return FR; },
      get FTIP(){ return FTIP; },
      get G(){ return G; },
      get GN(){ return GN; },
      get GR(){ return GR; },
      get GRP(){ return GRP; },
      get GVC(){ return GVC; },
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
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NLV(){ return NLV; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORDG(){ return ORDG; },
      get OTH(){ return OTH; },
      get OVS(){ return OVS; },
      get PAIRS(){ return PAIRS; },
      get PANC(){ return PANC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PLC(){ return PLC; },
      get PN(){ return PN; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REAL(){ return REAL; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RN(){ return RN; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get Rt(){ return Rt; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETN(){ return SETN; },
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
      get TH(){ return TH; },
      get TIXF(){ return TIXF; },
      get TMK(){ return TMK; },
      get TW(){ return TW; },
      get TWC(){ return TWC; },
      get TWP(){ return TWP; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VFIT(){ return VFIT; },
      get WD5(){ return WD5; },
      get WHO1(){ return WHO1; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askF(){ return askF; },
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
      get best4(){ return best4; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get body3(){ return body3; },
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
      get cT(){ return cT; },
      get cU(){ return cU; },
      get cU2(){ return cU2; },
      get callB(){ return callB; },
      get callT(){ return callT; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap5(){ return cap5; },
      get capS(){ return capS; },
      get capV(){ return capV; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellOf(){ return cellOf; },
      get chH(){ return chH; },
      get chLine(){ return chLine; },
      get chV(){ return chV; },
      get chV2(){ return chV2; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get ck3(){ return ck3; },
      get clA(){ return clA; },
      get clW(){ return clW; },
      get clamp(){ return clamp; },
      get clrV(){ return clrV; },
      get clueC(){ return clueC; },
      get cmpH(){ return cmpH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cntG(){ return cntG; },
      get codeAt(){ return codeAt; },
      get codeC(){ return codeC; },
      get codeP(){ return codeP; },
      get codeT(){ return codeT; },
      get codeXY(){ return codeXY; },
      get countM(){ return countM; },
      get crowdR(){ return crowdR; },
      get crowdS(){ return crowdS; },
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
      get diffG(){ return diffG; },
      get dist(){ return dist; },
      get doQ(){ return doQ; },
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
      get end3(){ return end3; },
      get end4(){ return end4; },
      get ends10(){ return ends10; },
      get envH(){ return envH; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqv4(){ return eqv4; },
      get esc(){ return esc; },
      get evB(){ return evB; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get fieldS(){ return fieldS; },
      get figH(){ return figH; },
      get fitV(){ return fitV; },
      get fitW(){ return fitW; },
      get fitsC(){ return fitsC; },
      get fitsR(){ return fitsR; },
      get formOf(){ return formOf; },
      get frA(){ return frA; },
      get frR(){ return frR; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gen(){ return gen; },
      get giv(){ return giv; },
      get go1(){ return go1; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get grB(){ return grB; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get grpAt(){ return grpAt; },
      get grpT(){ return grpT; },
      get halves(){ return halves; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hasI(){ return hasI; },
      get hashS(){ return hashS; },
      get haveQ(){ return haveQ; },
      get hdT(){ return hdT; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiG(){ return hiG; },
      get hiGH(){ return hiGH; },
      get hiH(){ return hiH; },
      get hiS(){ return hiS; },
      get hitB(){ return hitB; },
      get hitG(){ return hitG; },
      get hitN(){ return hitN; },
      get hitTab(){ return hitTab; },
      get hv(){ return hv; },
      get idAt(){ return idAt; },
      get idAtT(){ return idAtT; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get inC(){ return inC; },
      get inG(){ return inG; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inRR(){ return inRR; },
      get inp(){ return inp; },
      get isF(){ return isF; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kept(){ return kept; },
      get keyN(){ return keyN; },
      get kn(){ return kn; },
      get lab2(){ return lab2; },
      get labF(){ return labF; },
      get labH(){ return labH; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get lay2(){ return lay2; },
      get layC(){ return layC; },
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
      get lowS(){ return lowS; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mailF(){ return mailF; },
      get mailS(){ return mailS; },
      get makeQ(){ return makeQ; },
      get manH(){ return manH; },
      get manT(){ return manT; },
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
      get mk1(){ return mk1; },
      get mk100(){ return mk100; },
      get mk2(){ return mk2; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get mkC(){ return mkC; },
      get mkR4(){ return mkR4; },
      get mlN(){ return mlN; },
      get money(){ return money; },
      get mv5(){ return mv5; },
      get mx2(){ return mx2; },
      get mxH(){ return mxH; },
      get neat4(){ return neat4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newG3(){ return newG3; },
      get newG4(){ return newG4; },
      get newP3(){ return newP3; },
      get nextCh(){ return nextCh; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmQ(){ return nmQ; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get noV(){ return noV; },
      get noW(){ return noW; },
      get numAt(){ return numAt; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get numsOf(){ return numsOf; },
      get oddP(){ return oddP; },
      get ofN(){ return ofN; },
      get ofT(){ return ofT; },
      get ok1(){ return ok1; },
      get ok4(){ return ok4; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneB(){ return oneB; },
      get oneText(){ return oneText; },
      get oneV(){ return oneV; },
      get only(){ return only; },
      get onlyP(){ return onlyP; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pN(){ return pN; },
      get packV(){ return packV; },
      get panF(){ return panF; },
      get panO(){ return panO; },
      get panS(){ return panS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pct5(){ return pct5; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pillV(){ return pillV; },
      get pillsM(){ return pillsM; },
      get pinS2(){ return pinS2; },
      get plG(){ return plG; },
      get plS(){ return plS; },
      get placeP(){ return placeP; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pplS(){ return pplS; },
      get press3Card(){ return press3Card; },
      get primeQ(){ return primeQ; },
      get qL2(){ return qL2; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get quo(){ return quo; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get real3(){ return real3; },
      get reduceMotion(){ return reduceMotion; },
      get regD(){ return regD; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ritN(){ return ritN; },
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
      get save(){ return save; },
      get sayB(){ return sayB; },
      get sayG(){ return sayG; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get sen3(){ return sen3; },
      get senT(){ return senT; },
      get setB(){ return setB; },
      get setChips(){ return setChips; },
      get setH(){ return setH; },
      get setTab(){ return setTab; },
      get sh2(){ return sh2; },
      get sh5(){ return sh5; },
      get shN(){ return shN; },
      get shW(){ return shW; },
      get shapeV(){ return shapeV; },
      get shapesP(){ return shapesP; },
      get shareB(){ return shareB; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get side5(){ return side5; },
      get signed(){ return signed; },
      get six3(){ return six3; },
      get slotV(){ return slotV; },
      get slotsOf(){ return slotsOf; },
      get sntG(){ return sntG; },
      get sqrQ(){ return sqrQ; },
      get squareG(){ return squareG; },
      get st1(){ return st1; },
      get st2(){ return st2; },
      get stC(){ return stC; },
      get stF(){ return stF; },
      get stPplS(){ return stPplS; },
      get stageS(){ return stageS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get sumN(){ return sumN; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get sumW3(){ return sumW3; },
      get sw(){ return sw; },
      get symL(){ return symL; },
      get symN(){ return symN; },
      get symP(){ return symP; },
      get tabP(){ return tabP; },
      get tabPic(){ return tabPic; },
      get tabS(){ return tabS; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get thA(){ return thA; },
      get thN(){ return thN; },
      get thatP(){ return thatP; },
      get tickH(){ return tickH; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tit2(){ return tit2; },
      get tix(){ return tix; },
      get tixF(){ return tixF; },
      get tmT(){ return tmT; },
      get tmW(){ return tmW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get treeS(){ return treeS; },
      get tsp(){ return tsp; },
      get two2(){ return two2; },
      get twoO(){ return twoO; },
      get twoP(){ return twoP; },
      get twoS(){ return twoS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upN(){ return upN; },
      get uw(){ return uw; },
      get valH(){ return valH; },
      get valS(){ return valS; },
      get ven1(){ return ven1; },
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
      get whN(){ return whN; },
      get who3(){ return who3; },
      get who4(){ return who4; },
      get wholeS(){ return wholeS; },
      get why3(){ return why3; },
      get wrongG(){ return wrongG; },
      get xT(){ return xT; },
      get yesV(){ return yesV; },
      get yourT(){ return yourT; },
      get zOf(){ return zOf; }
  };
})(HOOK);
ENG.sw = (function(HOOK){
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
  const STORE = "mmt.sayswho.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Is it due?", 2:"Made up?", 3:"Fifty-fifty?", 4:"What’s missing?", 5:"Says who?" };
  const SET0 = { tab:1, lvl:"a", form:"f", sym:"" };
  const IC = {
    due:`<circle cx="5" cy="12" r="2.600"/><circle cx="12" cy="12" r="2.600"/><path d="M17 9.500C17 6.500 21.500 6.700 21.500 9.500C21.500 11.500 19.200 11.500 19.200 13.700M19.200 17v.1"/>`,
    made:`<circle cx="8" cy="8" r="4.500"/><circle cx="16" cy="16" r="4.500"/><path d="M6.700 6.200v3.600M9.300 6.200v3.600M6.700 8h2.600M14.400 14.300h3.200M16 14.300v3.500"/>`,
    half:`<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500V12L19.400 16.200M12 12L4.600 16.200"/>`,
    miss:`<path d="M4 4.500H17V11M4 4.500V20H11"/><path d="M7 8.500h7M7 12h4"/><circle cx="16" cy="16" r="3.800"/><path d="M19 19L21.500 21.500"/>`,
    says:`<path d="M4 10V14H8L16 19V5L8 10Z"/><path d="M19 9.500Q20.500 12 19 14.500"/>`
  };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = q => q && q.tab < 4 ? ["MA5-PRO-C-01", "Solves problems involving probabilities in multistage chance experiments and simulations", false] : ["MA5-PRO-P-01", "Solves problems involving Venn diagrams, 2-way tables and conditional probability", true];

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


  /* ================= chance/things.js: the things at the fair, drawn as SVG (the Probability series) =================
     After stage.js. Each one is a string of SVG with its middle at (x, y); s is its size. All drawn here: nothing copies a real product, coin or brand.
       hoopH, binH, ringsH the three targets (TARGET[kind]; the ball goes in at goIn[kind]) · standT(kind, x, ground, height) where to draw one that stands on the ground → { x, y, s, w } · ballH(kind, x, y, r, turn) · stallH a stall with an awning and a sign · signH a price sign
       coinH(x, y, r, "H") · dieH(x, y, s, 1 to 6) · spinH(x, y, r, [labels], [colours], turn)
     ================= */
  const inkS = "#334155";
  const hoopH = (x, y, s) => { const w = s * .46, r = s * .2; let n = ""; for(let i = 0; i <= 4; i++){ const a = -1 + i / 2; n += `M${f1(x + a * r)} ${f1(y + s * .12)}L${f1(x + a * r * .56)} ${f1(y + s * .42)}`; } n += `M${f1(x - r * .85)} ${f1(y + s * .22)}Q${f1(x)} ${f1(y + s * .27)} ${f1(x + r * .85)} ${f1(y + s * .22)}M${f1(x - r * .7)} ${f1(y + s * .32)}Q${f1(x)} ${f1(y + s * .37)} ${f1(x + r * .7)} ${f1(y + s * .32)}`;
    return `<rect x="${f1(x - s * .035)}" y="${f1(y)}" width="${f1(s * .07)}" height="${f1(s * .98)}" rx="3" fill="#cbd5e1"/><rect x="${f1(x - w)}" y="${f1(y - s * .46)}" width="${f1(w * 2)}" height="${f1(s * .56)}" rx="${f1(s * .04)}" fill="#fff" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .022))}"/><rect x="${f1(x - s * .13)}" y="${f1(y - s * .2)}" width="${f1(s * .26)}" height="${f1(s * .22)}" fill="none" stroke="#f97316" stroke-width="${f1(Math.max(1.4, s * .018))}"/><path d="${n}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(1.1, s * .013))}"/><ellipse cx="${f1(x)}" cy="${f1(y + s * .11)}" rx="${f1(r)}" ry="${f1(s * .045)}" fill="none" stroke="#ea580c" stroke-width="${f1(Math.max(2, s * .03))}"/>`; };
  const binH = (x, y, s) => { const a = s * .26, b = s * .19, t = y + s * .08, h = s * .52; let n = ""; [-.5, 0, .5].forEach(k => { n += `M${f1(x + a * k * 1.1)} ${f1(t + s * .08)}L${f1(x + b * k * 1.1)} ${f1(t + h - s * .05)}`; }); return `<path d="M${f1(x - a)} ${f1(t)}L${f1(x - b)} ${f1(t + h)}Q${f1(x)} ${f1(t + h + s * .05)} ${f1(x + b)} ${f1(t + h)}L${f1(x + a)} ${f1(t)}Z" fill="#64748b" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .02))}" stroke-linejoin="round"/><path d="${n}" stroke="#94a3b8" stroke-width="${f1(Math.max(1.4, s * .02))}" fill="none"/><ellipse cx="${f1(x)}" cy="${f1(t)}" rx="${f1(a)}" ry="${f1(s * .06)}" fill="#1e293b" stroke="${inkS}" stroke-width="${f1(Math.max(1.6, s * .022))}"/>`; };
  const ringsH = (x, y, s) => `<path d="M${f1(x - s * .035)} ${f1(y - s * .1)}V${f1(y + s * .1)}Q${f1(x - s * .13)} ${f1(y + s * .18)} ${f1(x - s * .13)} ${f1(y + s * .3)}V${f1(y + s * .58)}Q${f1(x)} ${f1(y + s * .64)} ${f1(x + s * .13)} ${f1(y + s * .58)}V${f1(y + s * .3)}Q${f1(x + s * .13)} ${f1(y + s * .18)} ${f1(x + s * .035)} ${f1(y + s * .1)}V${f1(y - s * .1)}Z" fill="#86efac" stroke="#15803d" stroke-width="${f1(Math.max(1.6, s * .022))}" stroke-linejoin="round"/><rect x="${f1(x - s * .13)}" y="${f1(y + s * .34)}" width="${f1(s * .26)}" height="${f1(s * .15)}" fill="#fff" stroke="#15803d" stroke-width="${f1(Math.max(1, s * .012))}"/><rect x="${f1(x - s * .34)}" y="${f1(y + s * .6)}" width="${f1(s * .68)}" height="${f1(s * .07)}" rx="3" fill="#a16207"/>`;
  /* how far each one reaches above and below its middle; standT puts one on the ground at gy, h tall */
  const REACH = { hoop:[.48, .98], bin:[0, .63], ring:[.12, .68] }, standT = (kind, x, gy, h) => { const [a, b] = REACH[kind], s = h / (a + b); return { x, y:gy - b * s, s, w:s * (kind === "hoop" ? .92 : kind === "bin" ? .54 : .7) }; };
  const TARGET = { hoop:hoopH, bin:binH, ring:ringsH }, goIn = { hoop:[0, .11, .5], bin:[0, .08, .5], ring:[0, -.1, .44] };
  function ballH(kind, x, y, r, turn){
    const g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(turn || 0)})">`;
    if(kind === "hoop") return `${g}<circle r="${f1(r)}" fill="#fb923c" stroke="#9a3412" stroke-width="${f1(Math.max(1.2, r * .11))}"/><path d="M${f1(-r)} 0H${f1(r)}M0 ${f1(-r)}V${f1(r)}M${f1(-r * .72)} ${f1(-r * .7)}Q${f1(-r * .1)} 0 ${f1(-r * .72)} ${f1(r * .7)}M${f1(r * .72)} ${f1(-r * .7)}Q${f1(r * .1)} 0 ${f1(r * .72)} ${f1(r * .7)}" fill="none" stroke="#9a3412" stroke-width="${f1(Math.max(1, r * .1))}"/></g>`;
    if(kind === "ring") return `${g}<ellipse rx="${f1(r * 1.35)}" ry="${f1(r * .5)}" fill="none" stroke="#dc2626" stroke-width="${f1(Math.max(2.4, r * .34))}"/></g>`;
    const P = [1, .82, .97, .8, 1, .86, .95, .78, 1, .84].map((k, i) => { const a = i / 10 * 2 * Math.PI; return `${f1(k * r * Math.cos(a))} ${f1(k * r * Math.sin(a))}`; }).join("L"); return `${g}<path d="M${P}Z" fill="#f1f5f9" stroke="#64748b" stroke-width="${f1(Math.max(1.1, r * .1))}" stroke-linejoin="round"/><path d="M${f1(-r * .5)} ${f1(-r * .2)}L${f1(0)} ${f1(r * .1)}L${f1(r * .5)} ${f1(-r * .35)}M0 ${f1(r * .1)}L${f1(-r * .1)} ${f1(r * .6)}" fill="none" stroke="#94a3b8" stroke-width="${f1(Math.max(1, r * .08))}"/></g>`;
  }
  /* a stall: x, y the top left; w wide, h tall; c the colour of the awning */
  function stallH(x, y, w, h, c, pale){
    const n = 7, a = w / n, t = h * .24, sw = Math.max(1.6, h * .012); let s = `<rect x="${f1(x + w * .06)}" y="${f1(y + t * .8)}" width="${f1(w * .035)}" height="${f1(h - t * .8)}" fill="#94a3b8"/><rect x="${f1(x + w * .905)}" y="${f1(y + t * .8)}" width="${f1(w * .035)}" height="${f1(h - t * .8)}" fill="#94a3b8"/><rect x="${f1(x + w * .02)}" y="${f1(y + h * .7)}" width="${f1(w * .96)}" height="${f1(h * .3)}" rx="4" fill="${pale}" stroke="${c}" stroke-width="${f1(sw)}"/><rect x="${f1(x - w * .01)}" y="${f1(y + h * .66)}" width="${f1(w * 1.02)}" height="${f1(h * .065)}" rx="3" fill="${c}"/>`;
    for(let i = 0; i < n; i++){ const X = x + i * a, f = i % 2 ? "#ffffff" : c; s += `<path d="M${f1(X + a * .5 - (a * .5) * .86 + (x + w / 2 - X - a / 2) * .06)} ${f1(y)}H${f1(X + a * .5 + (a * .5) * .86 + (x + w / 2 - X - a / 2) * .06)}L${f1(X + a)} ${f1(y + t)}a${f1(a / 2)} ${f1(t * .34)} 0 0 1 ${f1(-a)} 0Z" fill="${f}" stroke="${c}" stroke-width="${f1(sw)}" stroke-linejoin="round"/>`; }
    return s;
  }
  const coinH = (x, y, r, t) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${t === "H" ? "#fde68a" : "#e2e8f0"}" stroke="${t === "H" ? "#b45309" : "#475569"}" stroke-width="${f1(Math.max(1.4, r * .1))}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .8)}" fill="none" stroke="${t === "H" ? "#d97706" : "#94a3b8"}" stroke-width="${f1(Math.max(.8, r * .04))}"/><text x="${f1(x)}" y="${f1(y + r * .36)}" font-size="${f1(r * 1.05)}" text-anchor="middle" class="ui" fill="${t === "H" ? "#92400e" : "#334155"}">${t}</text>`;
  const PIP = { 1:[[0, 0]], 2:[[-1, -1], [1, 1]], 3:[[-1, -1], [0, 0], [1, 1]], 4:[[-1, -1], [1, -1], [-1, 1], [1, 1]], 5:[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6:[[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const dieH = (x, y, s, n, c, turn) => `<g transform="translate(${f1(x)} ${f1(y)})${turn ? ` rotate(${f1(turn)})` : ""}"><rect x="${f1(-s / 2)}" y="${f1(-s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="#fff" stroke="${c || inkS}" stroke-width="${f1(Math.max(1.4, s * .06))}"/>${(PIP[n] || []).map(p => `<circle cx="${f1(p[0] * s * .26)}" cy="${f1(p[1] * s * .26)}" r="${f1(s * .092)}" fill="${c || inkS}"/>`).join("")}</g>`;
  function spinH(x, y, r, L, F, turn){
    const n = L.length, A = i => (i / n * 2 - .5) * Math.PI; let s = ""; for(let i = 0; i < n; i++){ const a = A(i), b = A(i + 1), m = (a + b) / 2; s += `<path d="M${f1(x)} ${f1(y)}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}A${f1(r)} ${f1(r)} 0 ${b - a > Math.PI ? 1 : 0} 1 ${f1(x + r * Math.cos(b))} ${f1(y + r * Math.sin(b))}Z" fill="${F[i % F.length]}" stroke="#fff" stroke-width="${f1(Math.max(1.4, r * .04))}"/><text x="${f1(x + r * .62 * Math.cos(m))}" y="${f1(y + r * .62 * Math.sin(m) + r * .14)}" font-size="${f1(r * .4)}" text-anchor="middle" class="ui" fill="#0f172a">${esc(L[i])}</text>`; }
    if(turn != null){ const q = (turn - 90) * Math.PI / 180, ex = x + r * .92 * Math.cos(q), ey = y + r * .92 * Math.sin(q), nx = -Math.sin(q) * r * .07, ny = Math.cos(q) * r * .07; s += `<path d="M${f1(ex)} ${f1(ey)}L${f1(x + nx)} ${f1(y + ny)}L${f1(x - nx)} ${f1(y - ny)}Z" fill="#0f172a"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .1)}" fill="#0f172a"/>`; }
    return s;
  }


  /* ================= chance/luck.js: what many goes look like (the Probability series) =================
     After chance.js. One dot is one day, or one pretend class, so students see the spread as well as the average.
       dotsF(box, [lists of values], o) the scale for one or more dot plots: { lo, hi, bin, X(v), d, cols }. o = { h: room for the dots, step: the gap between two possible values, at: [where each list starts counting], lo, hi: always on the scale, fixed: exactly lo to hi }
       dotsS(sp, key, F, values, o) the dots, side by side when there are many of the same value; a row that isn’t full is centred on its value. o = { y the line they stand on, at, t how many have landed (0 to 1), c colour }
       axisS(sp, key, F, y, o) the line under them, o = { lab(v), tick } · niceT(span, n) a round number to count in
     ================= */
  function niceT(span, n){ const r = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 && p >= 10 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function dotsF(b, lists, o){
    const all = [].concat(...lists, o.lo == null ? [] : [o.lo], o.hi == null ? [] : [o.hi]), l0 = o.fixed ? o.lo : Math.min(...all), h0 = o.fixed ? o.hi : Math.max(...all), pad = o.fixed ? 0 : Math.max((h0 - l0) * .04, (o.step || 0) * .8, 1e-6), lo = l0 - pad, hi = h0 + pad, sc = b.w / (hi - lo), X = v => b.x + (v - lo) * sc, s0 = o.step || niceT(hi - lo, 50); let bin = s0; while(bin * sc < 6) bin += s0;
    const top = Math.max(1, ...lists.map((L, i) => { const m = new Map(); let t = 0; L.forEach(v => { const q = Math.round((v - (o.at ? o.at[i] : 0)) / bin), n = (m.get(q) || 0) + 1; m.set(q, n); t = Math.max(t, n); }); return t; })), w = bin * sc * .9; let d = Math.min(w, G.u * .95), cols = 1; for(let i = 0; i < 200 && d > 2; i++){ cols = Math.max(1, Math.floor(w / d + 1e-6)); if(Math.ceil(top / cols) * d <= o.h) break; d *= .97; }
    return { lo, hi, bin, X, d, cols };
  }
  function dotsS(sp, key, F, L, o){
    const n = L.length, t = o.t == null ? 1 : o.t, m = new Map(), all = new Map(), at = o.at || 0, B = L.map(v => Math.round((v - at) / F.bin)); B.forEach(q => all.set(q, (all.get(q) || 0) + 1)); let s = ""; for(let i = 0; i < n; i++){ const a = clamp(t * (n + 14) / 14 - i / 14, 0, 1); if(a <= 0) break; const q = B[i], h = m.get(q) || 0, c = Math.min(F.cols, all.get(q) - h + h % F.cols); m.set(q, h + 1); s += `<circle cx="${f1(clamp(F.X(at + q * F.bin), F.X(F.lo), F.X(F.hi)) + (h % F.cols - (c - 1) / 2) * F.d)}" cy="${f1(o.y - (Math.floor(h / F.cols) + .5) * F.d - (1 - a) * (1 - a) * G.u * 4)}" r="${f1(F.d * .45)}" opacity="${Math.min(1, a * 2).toFixed(2)}"/>`; }
    sp.push(rawS(key, `<g fill="${o.c}">${s}</g>`, { z:2, o:o.o }));
  }
  function axisS(sp, key, F, y, o){
    const u = G.u, tk = o.tick || niceT(F.hi - F.lo, Math.max(3, Math.floor((F.X(F.hi) - F.X(F.lo)) / (u * 4.4)))); let s = `<line x1="${f1(F.X(F.lo))}" y1="${f1(y)}" x2="${f1(F.X(F.hi))}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`; const L = [];
    for(let i = Math.ceil(F.lo / tk - 1e-9); i * tk <= F.hi + 1e-9; i++){ const v = r6(i * tk), x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y + u * .4)}" stroke="${COL.line}" stroke-width="2"/>`; L.push({ x, y:y + u * 1.35, h:o.lab ? o.lab(v) : vs(v), a:"middle" }); }
    sp.push(rawS(key, s, { z:1, o:o.o }), { t:"nums", k:key + "n", list:L, fs:u * .8, o:o.o == null ? 1 : o.o, z:1 });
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


  /* ================= chance/bag.js: bags, counters, socks and lollies, and what happens when you keep one (the Probability series) =================
     After crowd.js. A thing is red (R) or blue (B); for prizes, W is a prize and L is not. Keeping what you took changes the bag, so the second chance depends on the first.
       CL colours · lookC(c, t) how one strip of a person looks: person = figH(x, y, h, [lookC(first), lookC(second)]) · bagOf(r, b) the things in a bag, reds first, numbered
       thingH(kind, x, y, s, c, number) a counter, sock or lolly, s tall · bagS(sp, key, box, things, kind, o) the bag, drawer or jar they are in (a thing with out: true is an empty place) · pairH two counters side by side
       pairF(box, n, o) · pairG(sp, key, F, items, o) the grid of every pair: first down the side, second along the top. o = { win(i, j), g how much is filled in, s how strongly the winners are marked, d how far the diagonal has dropped out }
       stepF(box, C, D) · stepS(sp, F, c1, y1, y2, o) the square cut down for the first and across for the second: a straight cut if the second chance is always the same, a step if it isn’t
     ================= */
  const CL = { R:["#dc2626", "#991b1b", "#fee2e2", "red"], B:["#2563eb", "#1e40af", "#dbeafe", "blue"], W:["#22c55e", "#15803d", "#dcfce7", "prize"], L:["#ffffff", "#94a3b8", "#f8fafc", "nothing"] };
  const lookC = (c, t) => { if(!c || t != null && t <= 0) return LK0; const f = CL[c][0], e = c === "L" ? PEDGE : f; return t == null || t >= 1 ? [f, e] : [mixC(PWAIT, f, t), mixC(PWAIT, e, t)]; };
  const bagOf = (r, b) => [...Array(r + b).keys()].map(i => ({ c:i < r ? "R" : "B", t:i + 1 }));
  const gO = o => o != null && o < 1 ? ` opacity="${Math.max(0, o).toFixed(2)}"` : "";
  function counterH(x, y, s, c, t, o){ const r = s / 2, C = CL[c]; return `<g${gO(o)}><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .94)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${f1(Math.max(.8, r * .12))}"/>${r > 5 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .7)}" fill="none" stroke="${c === "L" ? "#cbd5e1" : "#fff"}" stroke-opacity=".5" stroke-width="${f1(Math.max(.7, r * .07))}"/>` : ""}${t != null && r >= 6.4 ? `<text x="${f1(x)}" y="${f1(y + r * .38)}" font-size="${f1(r * 1.08)}" text-anchor="middle" class="ui" fill="${c === "L" ? "#475569" : "#fff"}">${t}</text>` : ""}</g>`; }
  const sockH = (x, y, s, c, t, o) => { const C = CL[c]; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o)}><path d="M-22 -46H14V6Q14 14 21 17L34 23Q47 30 42 41Q37 50 24 46L-10 33Q-22 28 -22 14Z" fill="${C[0]}" stroke="${C[1]}" stroke-width="5" stroke-linejoin="round"/><path d="M-22 -32H14M-22 -20H14" stroke="#fff" stroke-width="6" stroke-opacity=".75"/><path d="M30 22Q24 32 29 47" stroke="#fff" stroke-width="4.500" stroke-opacity=".6" fill="none"/></g>`; };
  const lollyH = (x, y, s, c, t, o) => { const C = CL[c]; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"${gO(o)}><path d="M-24 0L-47 -19L-43 0L-47 19ZM24 0L47 -19L43 0L47 19Z" fill="${C[2]}" stroke="${C[1]}" stroke-width="5" stroke-linejoin="round"/><circle r="29" fill="${C[0]}" stroke="${C[1]}" stroke-width="5"/><path d="M-15 9Q-17 -13 5 -15" stroke="#fff" stroke-width="6" stroke-opacity=".7" stroke-linecap="round" fill="none"/></g>`; };
  const THING = { bag:counterH, sock:sockH, lolly:lollyH }, thingH = (kind, ...a) => THING[kind](...a);
  const goneH = (x, y, s) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .42)}" fill="#fff" fill-opacity=".6" stroke="#94a3b8" stroke-width="${f1(Math.max(1, s * .05))}" stroke-dasharray="${f1(s * .14)} ${f1(s * .1)}"/>`;
  /* what holds them; the room inside is in(b) */
  const HOLD_ = {
    bag:{ in:b => ({ x:b.x + b.w * .13, y:b.y + b.h * .27, w:b.w * .74, h:b.h * .64 }), h:b => { const { x, y, w, h } = b, X = k => f1(x + w * k), Y = k => f1(y + h * k); return `<path d="M${X(.34)} ${Y(.16)}C${X(.1)} ${Y(.3)} ${X(-.02)} ${Y(.6)} ${X(.06)} ${Y(.84)}Q${X(.12)} ${Y(.99)} ${X(.5)} ${Y(.99)}Q${X(.88)} ${Y(.99)} ${X(.94)} ${Y(.84)}C${X(1.02)} ${Y(.6)} ${X(.9)} ${Y(.3)} ${X(.66)} ${Y(.16)}Z" fill="#fef3c7" fill-opacity=".75" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(.34)} ${Y(.16)}Q${X(.22)} ${Y(.02)} ${X(.3)} ${Y(.01)}Q${X(.5)} ${Y(.07)} ${X(.7)} ${Y(.01)}Q${X(.78)} ${Y(.02)} ${X(.66)} ${Y(.16)}Z" fill="#fde68a" stroke="#b45309" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(.3)} ${Y(.17)}H${X(.7)}" stroke="#7c2d12" stroke-width="3.4" stroke-linecap="round"/>`; } },
    sock:{ in:b => ({ x:b.x + b.w * .08, y:b.y + b.h * .06, w:b.w * .84, h:b.h * .66 }), h:b => `<rect x="${f1(b.x + b.w * .03)}" y="${f1(b.y)}" width="${f1(b.w * .94)}" height="${f1(b.h * .8)}" fill="#fff7ed" stroke="#b45309" stroke-width="2.4"/><rect x="${f1(b.x)}" y="${f1(b.y + b.h * .76)}" width="${f1(b.w)}" height="${f1(b.h * .23)}" rx="4" fill="#fdba74" stroke="#b45309" stroke-width="2.4"/><rect x="${f1(b.x + b.w * .42)}" y="${f1(b.y + b.h * .84)}" width="${f1(b.w * .16)}" height="${f1(b.h * .06)}" rx="3" fill="#7c2d12"/>` },
    lolly:{ in:b => ({ x:b.x + b.w * .1, y:b.y + b.h * .24, w:b.w * .8, h:b.h * .69 }), h:b => `<rect x="${f1(b.x + b.w * .04)}" y="${f1(b.y + b.h * .15)}" width="${f1(b.w * .92)}" height="${f1(b.h * .84)}" rx="${f1(Math.min(b.w, b.h) * .16)}" fill="#f0f9ff" stroke="#0284c7" stroke-width="2.4"/><rect x="${f1(b.x + b.w * .14)}" y="${f1(b.y)}" width="${f1(b.w * .72)}" height="${f1(b.h * .15)}" rx="4" fill="#7dd3fc" stroke="#0284c7" stroke-width="2.4"/>` }
  };
  /* where each thing sits inside; the same size for bags drawn side by side if o.n says how many places to allow for */
  function bagF(b, n, kind){ const I = HOLD_[kind].in(b), F = blockIn(I, n, { max:Math.min(I.h, I.w) * .5 }); return Object.assign(F, { at:i => { const s = seat(F, i); return { x:s.x, y:s.y, s:F.p * .92 }; } }); }
  function bagS(sp, key, b, items, kind, o){ o = o || {}; const F = bagF(b, o.n || items.length, kind); sp.push(rawS(key + "h", HOLD_[kind].h(b), { z:o.z == null ? 0 : o.z, o:o.o }), rawS(key + "i", items.map((t, i) => { const p = F.at(i); return t.out ? goneH(p.x, p.y, p.s) : thingH(kind, p.x, p.y, p.s, t.c, o.num ? t.t : null, t.o); }).join(""), { z:(o.z == null ? 0 : o.z) + 1, o:o.o })); return F; }
  /* two things side by side, h tall in all, middle at (x, y) */
  const pairH = (kind, x, y, h, a, b, o, num) => thingH(kind, x - h * .5, y, h, a.c, num ? a.t : null, o) + thingH(kind, x + h * .5, y, h, b.c, num ? b.t : null, o);

  /* ---------------- every pair ---------------- */
  function pairF(b, n, o){ o = o || {}; const u = G.u, l = u * 3.3, t = u * 3.1, h = Math.min((b.h - t - u * .3) / n, u * (o.max || 4)), w = Math.min((b.w - l - u * .3) / n, h * 1.7), W = l + w * n, H = t + h * n, x = b.x + (b.w - W) / 2 + l, y = b.y + (b.h - H) / 2 + t; return { n, x, y, w, h, W:w * n, H:h * n, X:j => x + (j + .5) * w, Y:i => y + (i + .5) * h, l, t }; }
  function pairG(sp, key, F, T, o){
    const u = G.u, n = T.length, s = Math.min(F.h * .74, F.w * .43), hs = Math.min(F.h * .84, F.w * .84, u * 1.9), num = s >= 13; let head = "", c = "", e = "";
    T.forEach((a, i) => { head += thingH(o.kind, F.x - u * .35 - hs / 2, F.Y(i), hs, a.c, a.t) + thingH(o.kind, F.X(i), F.y - u * .35 - hs / 2, hs, a.c, a.t); });
    sp.push(rawS(key + "h", head, { z:1, o:o.ho }), txS(key + "s", F.x + F.W / 2, F.y - u * .8 - hs, "second counter", { cls:"ui", fs:ft(.84), c:COL.muted, fix:true, own:true, o:o.ho }), txS(key + "f", F.x - u * .85 - hs, F.y + F.H / 2, "first counter", { cls:"ui", fs:ft(.84), c:COL.muted, fix:true, own:true, rot:-90, o:o.ho, drop:true }));
    T.forEach((a, i) => T.forEach((b, j) => {
      const g = i === 0 ? 1 : o.g == null ? 1 : seg(o.g, (i - 1) / n * .7 + j * .02, (i - 1) / n * .7 + .28 + j * .02), dg = i === j, d = dg ? o.d || 0 : 0; if(g <= 0) return; const win = o.win(i, j), m = win ? (o.s || 0) * (dg && o.d === 1 ? 0 : 1) : 0, x = F.X(j), y = F.Y(i);
      if(dg && d > 0) e += `<rect x="${f1(x - F.w / 2 + 2)}" y="${f1(y - F.h / 2 + 2)}" width="${f1(F.w - 4)}" height="${f1(F.h - 4)}" rx="5" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4 4" opacity="${d.toFixed(2)}"/>`; if(d >= 1) return;
      c += `<g transform="translate(${f1(x + d * d * F.w * .3)} ${f1(y + d * d * F.h * 1.3)}) rotate(${f1(d * 24)})" opacity="${(g * (1 - seg(d, .2, .62)) * (o.dim ? o.dim(i, j) : 1)).toFixed(2)}"><rect x="${f1(-F.w / 2 + 1)}" y="${f1(-F.h / 2 + 1)}" width="${f1(F.w - 2)}" height="${f1(F.h - 2)}" rx="${f1(Math.min(6, F.h * .2))}" fill="${mixC("#ffffff", "#bbf7d0", m)}" stroke="${mixC("#94a3b8", "#15803d", m)}" stroke-width="1.4"/>${pairH(o.kind, 0, 0, s, a, b, null, num)}</g>`;
    }));
    sp.push(rawS(key + "e", e, { z:1 }), rawS(key + "c", c, { z:2 }));
  }

  /* ---------------- the square with a step ---------------- */
  function stepF(b, C, D, o){ o = o || {}; const u = G.u, side = u * (o.side || 4.9), T = u * 2.9, W0 = b.w - side * 2, H0 = b.h - T - u * (o.bot || .5), p = Math.min(W0 / C, H0 / D), w = C * p, h = D * p; return { p, C, D, w, h, side, x:b.x + side + (W0 - w) / 2, y:b.y + T + Math.max(0, (H0 - h) / 2) }; }
  /* c1: how far across (0 to 1) the first cut is; y1 and y2: how far down (0 to 1) the second cut is on each side.
     o = { q:[first, second on the left, second on the right], each [how many, out of how many] as it is counted, c:["R", "B"], words:[top left, top right, sides], o, so how strongly the two side labels show } */
  const cntW = (a, fs) => { const p = rat(a[0], a[1]); return S.set.form === "f" || !ends10(p) ? fracW(vs(a[0]), vs(a[1]), fs * .9) : txW(cT(p), fs) + fs * .3; };
  function cntS(sp, key, x, y, a, o){ const p = rat(a[0], a[1]), fs = o.fs; if(S.set.form === "f" || !ends10(p)) fracS(sp, key, x, y, vs(a[0]), vs(a[1]), { fs:fs * .9, c:o.c, o:o.o, halo:false }); else sp.push(txS(key + "t", x, y + fs * .35, cT(p), { fs, c:o.c, o:o.o, fix:true, own:true, halo:false })); }
  function stepS(sp, F, c1, y1, y2, o){
    const u = G.u, op = o.o == null ? 1 : o.o, so = op * (o.so == null ? 1 : o.so), X = F.x + F.w * c1, x1 = F.x + F.w, yb = F.y + F.h, Y1 = F.y + F.h * y1, Y2 = F.y + F.h * y2, dk = c => c === "L" ? [CL.L[0], COL.muted, CL.L[2]] : CL[c], A = dk(o.c[0]), B = dk(o.c[1]), R = (x, y, a, b, f) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, a - x))}" height="${f1(Math.max(0, b - y))}" fill="${f}"/>`; if(op <= 0) return;
    sp.push(rawS("sqf", R(F.x, F.y, X, Y1, A[2]) + R(X, F.y, x1, Y2, A[2]) + R(F.x, Y1, X, yb, B[2]) + R(X, Y2, x1, yb, B[2]), { z:0, o:op }));
    sp.push(rawS("sqe", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/><line x1="${f1(X)}" y1="${f1(F.y)}" x2="${f1(X)}" y2="${f1(yb)}" stroke="${COL.line}" stroke-width="2.8"/><path d="M${f1(F.x - u * .3)} ${f1(Y1)}H${f1(X)}V${f1(Y2)}H${f1(x1 + u * .3)}" fill="none" stroke="${COL.times}" stroke-width="4.6" stroke-linejoin="round"/>`, { z:3, o:op }));
    /* the first chance, along the top: each label over its own side, moved apart when they would touch */
    const fT = ft(.9), LB = [[F.x, X, o.q[0], o.words[0], A[1]], [X, x1, [o.q[0][1] - o.q[0][0], o.q[0][1]], o.words[1], B[1]]].map(([p, r, v, w, cl]) => { const ww = txW(w, ft(.82), "ui"), fw = cntW(v, fT); return { p, r, v, w, cl, ww, fw, tot:ww + u * .35 + fw, m:(p + r) / 2, on:r - p > 3 }; }), lo = F.x - F.side + 2, hi = x1 + F.side - 2; LB.forEach(z => { z.x = clamp(z.m - z.tot / 2, lo, hi - z.tot); }); if(LB[0].on && LB[1].on){ const g = LB[0].x + LB[0].tot + u - LB[1].x; if(g > 0){ LB[0].x = Math.max(lo, LB[0].x - g / 2); LB[1].x = Math.min(hi - LB[1].tot, Math.max(LB[1].x, LB[0].x + LB[0].tot + u)); LB[0].x = Math.max(lo, Math.min(LB[0].x, LB[1].x - u - LB[0].tot)); } }
    LB.forEach((z, i) => { if(!z.on) return; braceS(sp, "sbt" + i, "t", F.y - u * .38, z.p, z.r, { c:z.cl, o:op }); sp.push(txS("swt" + i, z.x, F.y - u * 1.5, z.w, { a:"start", cls:"ui", fs:ft(.82), c:z.cl, fix:true, own:true, o:op })); cntS(sp, "sct" + i, z.x + z.ww + u * .35 + z.fw / 2, F.y - u * 1.78, z.v, { fs:fT, c:z.cl, o:op }); });
    /* the second chance, down each side */
    [[F.x, Y1, o.q[1], -1], [x1, Y2, o.q[2], 1]].forEach(([x, y, v, d], i) => { if(!LB[i].on) return; const X0 = x + d * u * .4, r = Math.min(u * .42, Math.max(0, y - F.y) / 2); if(y - F.y > 3) sp.push(rawS("sbs" + i, `<path d="M${f1(X0)} ${f1(F.y + 1)}h${f1(d * r)}V${f1(y - 1)}h${f1(-d * r)}" fill="none" stroke="${A[1]}" stroke-width="2.4" stroke-linejoin="round"/>`, { z:1, o:op })); const cx = x + d * (F.side + u * .85) / 2, m = clamp((F.y + y) / 2, F.y + u * 1.1, yb - u * 1.8), fw = F.side - u * 1.1; sp.push(txS("sws" + i, cx, m - u * .6, o.words[2], { cls:"ui", fs:Math.min(ft(.82), fw / txW(o.words[2], 1, "ui")), c:A[1], fix:true, own:true, o:so })); cntS(sp, "scs" + i, cx, m + u * .75, v, { fs:Math.min(ft(1.04), ft(1.04) * fw / cntW(v, ft(1.04))), c:A[1], o:so }); });
  }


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


  /* ================= chance/given.js: only these count now (the Probability series) =================
     After survey.js and andor.js and what they need. “Given” says who is still in. Everyone else steps back, and the chance is a share of the people who are left.
     Yellow is always the whole (who is still in) and green is always the part we are counting.
       labF(sp, key, x, y, n, d, tn, td, o) a fraction with its words: n of them (tn) out of d (td). o = { a: 0 to 1, the bottom comes first and then the top, w: the room it has, fs, o }
       placeP(box, L, Z) where everyone stands: L what each person has, Z = { id, in: who is still in, sp: who goes in the first group (or null) } · fieldS(sp, key, A, B, t, L, o) them on their way from one to the other
       chLine(sp, key, box, title, M) a line from 0 to 1 with a chance on it, and where it was before: M = [{ n, d, o, old }]
       onlyP(sp, key, F, t, whole, part, o) the yellow and the green, on a Venn (t = 0) or a table (t = 1)
       panF, panO, panS two groups side by side, each with its share as a bar of the same length · shareB one such bar
       mailF, mailS emails in a square: spam on the left, those that say a word at the bottom, and then only those · treeS its tree
       giv(R, g, x, form) a sentence about the chance of x when we only look at g: of, given, if, know, pick · hiG and hiGH pick out the little words that say who is still in
     ================= */
  const GVC = { w:"#fde047", wl:"#fef9c3", wd:"#a16207", p:"#4ade80", pl:"#dcfce7", pd:"#166534" };
  const chV = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? null : cT(rat(n, d));   /* a chance as a decimal or a percentage, when that is what is wanted */

  /* ---------------- a fraction that says what its two numbers are ---------------- */
  function labF(sp, key, x, y, n, d, tn, td, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, a = o.a == null ? 1 : o.a, fs = o.fs || ft(1.3), N = typeof n === "string" ? n : kn(n), D = typeof d === "string" ? d : kn(d), bw = Math.max(txW(N, fs), txW(D, fs)) + u * .9, h = fs * 1.36, room = Math.max(u * 2, (o.w || 1e3) - bw - u * .5), A = fitW(tn, room, ft(1)), B = fitW(td, room, ft(1)), f = Math.min(A.fs, B.fs, h / Math.max(A.L.length, B.L.length) / 1.1); A.fs = B.fs = f; const ww = Math.min(room, Math.max(...A.L.concat(B.L).map(t => txW(t, f, "ui")))), W = bw + u * .5 + ww, x0 = x - W / 2, g = Math.max(1.6, u * .12);
    const half = (id, T, y0, c, cd, t, L, z) => { if(t <= .003) return; sp.push(rawS(key + id, `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(bw)}" height="${f1(h)}" rx="${f1(u * .32)}" fill="${c}"/>${L.L.map((w, i) => oneText(x0 + bw + u * .5, y0 + h / 2 + f * .35 + (i - (L.L.length - 1) / 2) * f * 1.08, w, f, "start", "ui", cd, 1, false)).join("")}`, { z:3, o:op * t })); sp.push(txS(key + id + "t", x0 + bw / 2, y0 + h / 2 + fs * .35, T, { fs, c:COL.ink, fix:true, own:true, halo:false, o:op * t, z:3 })); void z; };
    half("n", N, y - h - g, GVC.p, GVC.pd, seg(a, .5, 1), A); half("d", D, y + g, GVC.w, "#713f12", seg(a, 0, .5), B); if(a > .3) sp.push(lnS(key + "l", [x0, y], [x0 + bw, y], COL.ink, { sw:Math.max(1.8, u * .13), z:3, o:op * seg(a, .3, .6) })); return { w:W, h:2 * h };
  }
  const labH = () => ft(1.3) * 1.36 * 2 + G.u * .6;   /* the room it needs */

  /* ---------------- people who step back ---------------- */
  const PLC = new Map();
  function placeP(b, L, Z){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([Z.id, L.join(""), Z.lw || 0, midY()])); let F = PLC.get(key); if(F) return F;
    const I = L.map((c, i) => i), In = I.filter(i => Z.in(L[i])), Out = I.filter(i => !Z.in(L[i])), all = !Z.back, hb = all ? 0 : Math.min(b.h * .27, u * 6.2), fy = b.y + (all ? 0 : hb + u * .5), f = { x:b.x + 2, y:fy, w:b.w - 4, h:b.y + b.h - fy - 2 }, bk = { x:b.x + 2, y:b.y + 2, w:b.w - 4, h:all ? 0 : hb - 2 };
    const hd = u * 1.75, lab = Z.sp ? u * 2.1 : u * .5, inn = { x:f.x + u * .5, y:f.y + hd, w:f.w - u, h:f.h - hd - lab }, B = Z.sp ? [In.filter(i => Z.sp(L[i])), In.filter(i => !Z.sp(L[i]))] : [In], lw = Z.sp ? Math.min(Z.lw || u * 8, (inn.w - u * 1.2) / 2) : 0, gap = Z.sp ? u * 1.4 : 0;
    let best = null; const mx = u * 6.4; for(let r = 1; r <= Math.max(1, In.length); r++){ const c = B.map(z => Math.ceil(z.length / r)), sc = c.reduce((a, v) => a + v, 0) || 1; let p = Math.min(inn.h / r, mx, (inn.w - gap) / (sc * MANW)); const fit = q => c.reduce((a, v) => a + Math.max(v * q * MANW, lw), 0) + gap <= inn.w + .5; while(p > 3 && !fit(p)) p *= .97; if(!best || p > best.p * 1.02) best = { r, c, p }; }
    const { c, p } = best, ws = c.map(v => Math.max(v * p * MANW, lw)), W = ws.reduce((a, v) => a + v, 0) + gap, P = [], S2 = [], R = Math.max(1, ...B.map((z, i) => c[i] ? Math.ceil(z.length / c[i]) : 0)); let x = inn.x + (inn.w - W) / 2; const y0 = inn.y + (inn.h - R * p) * .5;
    B.forEach((z, k) => { const cx = x + ws[k] / 2, m = c[k], rr = m ? Math.ceil(z.length / m) : 0; z.forEach((i, j) => { const row = Math.floor(j / m), n = Math.min(m, z.length - row * m); void rr; P[i] = { x:cx + (j - row * m - (n - 1) / 2) * p * MANW, y:y0 + (row + .5) * p, h:p * .95, o:1 }; }); S2.push({ x:cx, w:ws[k], n:z.length, y:y0 + R * p }); x += ws[k] + gap; });
    if(Out.length && !all){ const q = blockIn({ x:0, y:0, w:(bk.w - u * 1.2) / MANW, h:bk.h - u * 1.75 }, Out.length, { max:u * 3 }), w = q.cols * q.p * MANW, yy = bk.y + u * 1.55 + (bk.h - u * 1.75 - q.rows * q.p) / 2; Out.forEach((i, j) => { const row = Math.floor(j / q.cols), n = Math.min(q.cols, Out.length - row * q.cols); P[i] = { x:bk.x + bk.w / 2 + (j - row * q.cols - (n - 1) / 2) * q.p * MANW, y:yy + (row + .5) * q.p, h:q.p * .95, o:.42 }; }); void w; }
    F = { b, P, f, bk, S:S2, all, nIn:In.length, nOut:Out.length, sp:!!Z.sp, id:Z.id, yl:f.y + f.h - lab + u * 1.35 }; if(PLC.size > 80) PLC.clear(); PLC.set(key, F); return F;
  }
  /* o = { lab: [yes(n), no(n)] the words under the two groups, labO: 0 to 1, t1: the words on the front, star: the person who was picked, seen: is it known who } */
  function fieldS(sp, key, A, B, t, L, o){
    o = o || {}; const u = G.u, fr = mixR2(A.f, B.f, t), ob = A.all && B.all ? 0 : A.all ? seg(t, .1, .5) : B.all ? 1 - seg(t, .4, .8) : 1, bk = B.all ? A.bk : B.bk, tx = (k, x, y, s, f, c, q, a) => { if(q > .003) sp.push(txS(k + "_" + s, x, y, s, { cls:"ui", fs:f, c, a, fix:true, own:true, halo:false, o:q, z:2 })); };
    if(ob > 0){ sp.push(rawS(key + "k", `<rect x="${f1(bk.x)}" y="${f1(bk.y)}" width="${f1(bk.w)}" height="${f1(bk.h)}" rx="${f1(u * .6)}" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.6"/>`, { z:0, o:ob })); const w = (F, q) => F.all ? 0 : tx(key + "kt", bk.x + bk.w / 2, bk.y + u * 1.2, `Stepped back: ${kn(F.nOut)}`, ft(.95), COL.muted, q * ob, "middle"); if(A.nOut === B.nOut && !A.all) w(B, 1); else { w(A, 1 - seg(t, 0, .35)); w(B, seg(t, .6, .95)); } }
    sp.push(rawS(key + "f", `<rect x="${f1(fr.x)}" y="${f1(fr.y)}" width="${f1(fr.w)}" height="${f1(fr.h)}" rx="${f1(u * .7)}" fill="${GVC.wl}" stroke="#eab308" stroke-width="2.4"/>`, { z:0 }));
    const tt = F => o.t1 && F.all ? o.t1 : `Still in: ${kn(F.nIn)}`, ta = tt(A), tb = tt(B), ty = fr.y + u * 1.35, fz = ft(1.12); if(ta === tb) tx(key + "ft", fr.x + fr.w / 2, ty, tb, fz, "#713f12", 1, "middle"); else { tx(key + "ft", fr.x + fr.w / 2, ty, ta, fz, "#713f12", 1 - seg(t, 0, .35), "middle"); tx(key + "ft", fr.x + fr.w / 2, ty, tb, fz, "#713f12", seg(t, .6, .95), "middle"); }
    const lb = (F, q) => { if(F.sp && o.lab && q > 0) F.S.forEach((s, i) => { const z = o.lab[i](s.n), f = Math.min(ft(1.05), (s.w + u * .9) / Math.max(1e-6, txW(z, 1, "ui"))), w = txW(z, f, "ui") + u * .9; sp.push(rawS(`${key}lr${F.id}${i}`, `<rect x="${f1(s.x - w / 2)}" y="${f1(F.yl - u * 1.15)}" width="${f1(w)}" height="${f1(u * 1.75)}" rx="${f1(u * .5)}" fill="${i ? "#fff" : GVC.p}" stroke="${i ? "#cbd5e1" : "#22c55e"}" stroke-width="1.6"/>`, { z:1, o:q })); tx(`${key}lb${F.id}${i}`, s.x, F.yl, z, f, i ? COL.line : GVC.pd, q, "middle"); }); }, lo = o.labO == null ? 1 : o.labO; if(A.id === B.id) lb(B, lo); else { lb(A, (1 - seg(t, 0, .3)) * (o.labA == null ? 1 : o.labA)); lb(B, seg(t, .75, 1) * lo); }
    const M = L.map((c, i) => { const a = A.P[i], z = B.P[i]; if(t <= 0) return Object.assign({ c, i }, a); if(t >= 1) return Object.assign({ c, i }, z); const e = late(t, i, L.length, .3), q = walk(a, z, e); return { x:q.x, y:q.y, h:q.h, o:lerp(a.o, z.o, e), c, i }; }); M.sort((a, z) => a.y - z.y); if(M.length) sp.push(rawS(key + "p", M.map(m => manT(m.x, m.y, m.h, m.c, m.o)).join(""), { z:2 }));
    if(o.star != null){ const m = M.find(z => z.i === o.star); if(m) sp.push(rawS(key + "st", `<circle cx="${f1(m.x)}" cy="${f1(m.y)}" r="${f1(m.h * .6)}" fill="none" stroke="#db2777" stroke-width="${f1(Math.max(3, u * .22))}"/>`, { z:3 })); }
  }

  /* ---------------- a chance on a line from 0 to 1 ---------------- */
  const chH = () => G.u * 5.1;
  function chLine(sp, key, b, title, M, up){   /* up: the title goes above the line, when the line is short */
    const u = G.u, W = fitW(title, up ? b.w - u : Math.min(u * 7.4, b.w * .25), ft(1)), x0 = up ? b.x + u * 1.2 : b.x + W.w + u * 1.3, x1 = b.x + b.w - u * 1.4, y = b.y + b.h - u * 1.65, X = v => lerp(x0, x1, v), sw = u * .42; let s = `<rect x="${f1(x0)}" y="${f1(y - sw / 2)}" width="${f1(x1 - x0)}" height="${f1(sw)}" rx="${f1(sw / 2)}" fill="#e2e8f0"/>`; [0, .5, 1].forEach(v => { s += `<line x1="${f1(X(v))}" y1="${f1(y - u * .42)}" x2="${f1(X(v))}" y2="${f1(y + u * .42)}" stroke="#94a3b8" stroke-width="2"/>`; });
    sp.push(rawS(key + "g", s, { z:0 }), rawS(key + "w", linesS(W, up ? b.x + b.w / 2 : b.x + W.w / 2 + u * .2, up ? b.y - u * .9 : y - u * .2, COL.line), { z:1 }), txS(key + "a0", X(0), y + u * 1.4, "0", { fs:ft(.92), c:COL.muted, fix:true, own:true }), txS(key + "a5", X(.5), y + u * 1.4, S.set.form === "p" ? "50%" : S.set.form === "d" ? "0.5" : "½", { fs:ft(.92), c:COL.muted, fix:true, own:true }), txS(key + "a1", X(1), y + u * 1.4, S.set.form === "p" ? "100%" : "1", { fs:ft(.92), c:COL.muted, fix:true, own:true }));
    M.forEach((m, i) => { const op = m.o == null ? 1 : m.o; if(op <= .003) return; const v = m.v == null ? m.n / m.d : m.v, x = X(v); sp.push(rawS(key + "d" + (m.k || i), `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(m.old ? u * .42 : u * .62)}" fill="${m.old ? "#fff" : m.c || "#7c3aed"}" stroke="${m.old ? "#a78bfa" : "#fff"}" stroke-width="2.4"/>`, { z:m.old ? 2 : 3, o:op })); if(m.old || m.n == null) return; const T = m.t || chV(m.n, m.d), yy = y - u * 2.35, fs = ft(1.15); if(T || m.n === 0 || m.n === m.d) sp.push(txS(key + "v" + (m.k || i) + "_" + (T || m.n), clamp(x, x0, x1), yy + fs * .5, T || (m.n ? "1" : "0"), { fs:fs * 1.1, c:"#5b21b6", fix:true, own:true, o:op * (m.vo == null ? 1 : m.vo) })); else fracS(sp, key + "v" + (m.k || i) + "_" + m.n + "_" + m.d, x, yy, m.n, m.d, { fs, c:"#5b21b6", o:op * (m.vo == null ? 1 : m.vo) }); });
  }

  /* ---------------- the whole and the part, on a Venn or a table ---------------- */
  function onlyP(sp, key, F, t, whole, part, o){ o = o || {}; const wo = o.wo == null ? 1 : o.wo, po = o.po == null ? 1 : o.po, W = whole.filter(c => !part.includes(c) || po < 1); if(W.length && wo > 0) litS(sp, key + "w", F, t, W, { f:GVC.w, o:wo * 1.05 }); if(part.length && po > 0) litS(sp, key + "p", F, t, part, { f:GVC.p, o:po * 1.6 }); }

  /* ---------------- two groups side by side, and their shares ---------------- */
  /* a bar of the whole panel’s length: how much of this group is green */
  function shareB(sp, key, x, y, w, h, v, o){ o = o || {}; const op = o.o == null ? 1 : o.o, r = h * .28, g = o.g == null ? 1 : o.g, cp = key + (G.card ? "cc" : "cp"); sp.push(rawS(key, `<clipPath id="${cp}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}"/></clipPath><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="#fef9c3"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w * v * g)}" height="${f1(h)}" fill="${GVC.p}" clip-path="url(#${cp})"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="none" stroke="#a16207" stroke-width="1.8"/>`, { z:1, o:op })); }
  /* D = { L: [what each person on the left has, and on the right] or null, n, h: how many there are and how many we count, on each side, t: the two headings, w: [words after the number we count, for one and for more], t2 and w2: shorter ones for a small panel, hit(code), id } */
  const PANC = new Map();
  function panF(b, D){
    const u = G.u, key = JSON.stringify([b.x, b.y, b.w, b.h, u].map(v => +v.toFixed(1)).concat([D.id, D.n, D.h, !!D.L])); let F = PANC.get(key); if(F) return F; const tall = b.h > b.w * 1.05, bb = tall ? Object.assign({}, b, { h:Math.min(b.h, b.w * 1.02) }) : b, gp = u * (tall ? .6 : 1.1), hw = (bb.w - gp) / 2, x = { x:bb.x, y:bb.y, w:hw, h:bb.h }, y = { x:bb.x + hw + gp, y:bb.y, w:hw, h:bb.h }, hd = u * 1.9, bar = u * (D.L ? 1.5 : 2.6), bot = bar + u * (D.L ? 2.5 : 3.2), R = [x, y].map(r => ({ x:r.x + 1, y:r.y, w:r.w - 2, h:r.h })), inn = R.map(r => ({ x:r.x + u * .5, y:r.y + hd, w:r.w - u, h:Math.max(u, r.h - hd - bot) })); let p = u * 5;
    if(D.L) inn.forEach((r, i) => { if(D.n[i]) p = Math.min(p, blockIn({ x:0, y:0, w:r.w / MANW, h:r.h }, D.n[i], { max:p }).p); }); if(!D.L && R[0].h > u * 9){ const h = u * 9; R.forEach(r => { r.y += (r.h - h) * midY(); r.h = h; }); inn.forEach((r, i) => { r.y = R[i].y + hd; r.h = h - hd - bot; }); }
    const cols = inn.map((r, i) => { const n = D.n[i], cm = Math.max(1, Math.floor(r.w / (p * MANW) + 1e-6)), need = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(r.h / p + 1e-6)))); return Math.min(cm, Math.max(need, Math.min(n || 1, Math.ceil(Math.sqrt(n * r.w / r.h / MANW))))); });
    F = { R, inn, p, bar, hd, bot, seat:(i, j) => { const r = inn[i], n = D.n[i], c = cols[i], rr = Math.ceil(n / c), row = Math.floor(j / c), m = Math.min(c, n - row * c); void m; return { x:r.x + r.w / 2 + (j % c - (c - 1) / 2) * p * MANW, y:r.y + (r.h - rr * p) / 2 + (row + .5) * p, h:p * .95 }; } }; if(PANC.size > 60) PANC.clear(); PANC.set(key, F); return F;
  }
  /* where each person of L goes: P[i] = [side, place on that side], those we count first */
  function panO(L, side, hit){ const P = [], c = [0, 0]; [true, false].forEach(h => L.forEach((z, i) => { if(!!hit(z) === h){ const s = side(z) ? 0 : 1; P[i] = [s, c[s]++]; } })); return P; }
  /* o = { cnt: [0 to 1, 0 to 1] the words and the bar on each side, o, sum: [words under each side] or null } */
  function panS(sp, key, F, D, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, tx = (k, x, y, s, f, c, q) => { if(q > .003) sp.push(txS(k + "_" + s, x, y, s, { cls:"ui", fs:f, c, fix:true, own:true, halo:false, o:q, z:2 })); };
    F.R.forEach((r, i) => { const q = o.cnt ? o.cnt[i] : 1, by = r.y + r.h - F.bar - u * .5, cx = r.x + r.w / 2, small = (t, w, f) => w / Math.max(1e-6, txW(t, 1, "ui")) < Math.max(ft(f) * .62, 10.5), hd = D.t2 && small(D.t[i], r.w - u * .6, 1.1) ? D.t2[i] : D.t[i], tw = f => Math.min(ft(f), (r.w - u * .6) / Math.max(1e-6, txW(hd, 1, "ui"))); sp.push(rawS(`${key}p${i}`, `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(r.w)}" height="${f1(r.h)}" rx="${f1(u * .7)}" fill="${GVC.wl}" stroke="#eab308" stroke-width="2.2"/>`, { z:0, o:op })); tx(`${key}t${i}`, cx, r.y + u * 1.3, hd, tw(1.1), "#713f12", op);
      const say = w => D.h[i] === 0 ? `Nobody ${w[0]}` : `${kn(D.h[i])} of the ${kn(D.n[i])} ${w[D.h[i] === 1 ? 0 : 1]}`, T = o.sum ? o.sum[i] : D.w2 && small(say(D.w), r.w - u * .8, 1.05) ? say(D.w2) : say(D.w); tx(`${key}w${i}`, cx, by - u * (D.L ? .6 : 1), T, Math.min(ft(D.L ? 1.05 : 1.25), (r.w - u * .8) / Math.max(1e-6, txW(T, 1, "ui"))), GVC.pd, op * q); const bw = r.w - u * 5, bx = r.x + u * .7, v = D.n[i] ? D.h[i] / D.n[i] : 0; shareB(sp, `${key}b${i}`, bx, by, bw, F.bar, v, { o:op, g:q });
      if(q > 0){ const c = rat(D.h[i], D.n[i]), X = r.x + r.w - u * 2.15, Y = by + F.bar / 2; if(S.set.form !== "f" && ends10(c) || c.d === 1) sp.push(txS(`${key}v${i}`, X, Y + u * .4, cT(c), { fs:ft(1.15), c:GVC.pd, fix:true, own:true, halo:false, o:op * q })); else fracS(sp, `${key}v${i}`, X, Y, c.n, c.d, { fs:ft(1.02), c:GVC.pd, o:op * q }); } });
  }

  /* ---------------- emails ---------------- */
  /* an envelope: a red edge and a red flap for spam, yellow when it says the word */
  const envH = (x, y, w, spam, say, o) => { const h = w * .68, a = w / 2, c = spam ? "#dc2626" : "#475569"; return `<g transform="translate(${f1(x)} ${f1(y)})"${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}><rect x="${f1(-a)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(w * .08)}" fill="${say ? GVC.w : "#fff"}" stroke="${c}" stroke-width="${f1(Math.max(1.3, w * .07))}"/><path d="M${f1(-a)} ${f1(-h / 2 + w * .05)}L0 ${f1(h * .1)}L${f1(a)} ${f1(-h / 2 + w * .05)}" fill="${spam ? "#fecaca" : "none"}" stroke="${c}" stroke-width="${f1(Math.max(1.2, w * .06))}" stroke-linejoin="round"/></g>`; };
  /* D = { s: how many in 100 are spam, f: how many in 100 of those say the word, g: the same for the others, N: how many emails, w: the word }. The square is cut across by spam and up by the word, so an area is a number of emails */
  const mlN = D => { const S0 = D.N * D.s / 100, a = S0 * D.f / 100, b = (D.N - S0) * D.g / 100; return { S:S0, G:D.N - S0, a:Math.round(a), b:Math.round(b), t:Math.round(a) + Math.round(b) }; };
  function mailF(b, D){ const u = G.u, sd = Math.min(u * 6.6, b.w * .2), top = u * 2.3, H = b.h - top - u * .6, W = Math.min(b.w - 2 * sd, H * 1.7), x = b.x + (b.w - W) / 2, y = b.y + top + (b.h - top - u * .6 - Math.min(H, W * 1.05)) * midY(), h = Math.min(H, W * 1.05); return { b, x, y, w:W, h, sd, sw:W * D.s / 100 }; }
  /* o = { ts, tg: 0 to 1, the word is on the spam and on the others, ga: 0 to 1, only those with the word, lbS, lbG, lbN: 0 to 1, their labels } */
  function mailS(sp, key, F, D, o){
    o = o || {}; const u = G.u, n = mlN(D), ts = o.ts || 0, tg = o.tg || 0, ga = o.ga || 0, b = F.b, off = 1 - seg(ga, 0, .35), tag = (k, x, y, t, c, q, a, f) => { if(q > .003) sp.push(txS(k + "_" + t, x, y, t, { cls:"ui", fs:f || ft(1.02), c, a, fix:true, own:true, halo:false, o:q, z:3 })); };
    const T1 = `Spam: ${kn(n.S)}`, T2 = `Not spam: ${kn(n.G)}`, w1 = txW(T1, ft(1.02), "ui"), w2 = txW(T2, ft(1.02), "ui"), x2 = Math.min(b.x + b.w - w2 / 2 - 2, Math.max(F.x + F.sw + (F.w - F.sw) / 2, F.x + F.sw + w2 / 2 + u * .3)), x1 = Math.max(b.x + w1 / 2 + 2, Math.min(F.x + F.sw / 2, x2 - w2 / 2 - u * .9 - w1 / 2)); tag(key + "h1", x1, F.y - u * .85, T1, "#b91c1c", off, "middle"); tag(key + "h2", x2, F.y - u * .85, T2, COL.line, off, "middle");
    /* the labels beside the two parts that say the word */
    const say = (k, x, y, a, c, q) => { const L = [kn(c), "say", D.w]; if(q > .003) sp.push(rawS(key + k, `${oneText(x, y - u * .5, `${L[0]} say`, ft(1.02), a, "ui", "#713f12", 1, false)}${oneText(x, y + u * .8, D.w, ft(1.02), a, "ui", "#713f12", 1, false)}`, { z:3, o:q })); };
    say("ls", F.x - u * .5, F.y + F.h * (1 - D.f / 200), "end", n.a, off * (o.lbS || 0)); say("lg", F.x + F.w + u * .5, Math.min(F.y + F.h - u * 1.1, F.y + F.h * (1 - D.g / 200)), "start", n.b, off * (o.lbG || 0));
    if(D.N === 100){
      const cw = F.w / 10, ch = F.h / 10, ew = Math.min(cw * .84, ch * .84 / .68), cs = D.s / 10, M = [], gh = b.h - u * 5.4, r = (() => { let best = [1, 0]; for(let k = 1; k <= 10; k++){ const c = Math.ceil(n.t / k), w = Math.min((b.w - u) / c / 1.14, gh / k / .82, u * 4.2); if(w > best[1] * 1.02) best = [k, w]; } return best; })(), gw = r[1], cc = Math.ceil(n.t / r[0]), gx = b.x + b.w / 2 - cc * gw * 1.14 / 2, gy = b.y + u * 2.4 + (gh - r[0] * gw * .82) / 2; let js = 0, jg = n.a;
      for(let c = 0; c < 10; c++) for(let k = 0; k < 10; k++){ const spam = c < cs, sy = k < (spam ? D.f : D.g) / 10, q = spam ? ts : tg, tt = sy ? late(q, spam ? k : (c - cs) * 10 + k, 100, .5) : 0, x = F.x + (c + .5) * cw, y = F.y + F.h - (k + .5) * ch; if(!sy){ if(off > 0) M.push(envH(x, y, ew, spam, false, off)); continue; } const j = spam ? js++ : jg++; if(ga <= 0){ M.push(envH(x, y, ew, spam, tt > .5)); continue; } const e = ga >= 1 ? 1 : late(seg(ga, .2, 1), j, n.t, .25), X = gx + (Math.floor(j / r[0]) + .5) * gw * 1.14, Y = gy + (j % r[0] + .5) * gw * .82; M.push(envH(lerp(x, X, e), lerp(y, Y, e), lerp(ew, gw, e), spam, true)); }
      sp.push(rawS(key + "e", M.join(""), { z:2 })); const q = seg(ga, .75, 1); if(q > 0){ tag(key + "g0", b.x + b.w / 2, b.y + u * 1.4, `Still in: the ${kn(n.t)} emails that say ${D.w}`, "#713f12", q, "middle", ft(1.1)); pillsM(sp, key, b, gy + r[0] * gw * .82 + u * 1.5, n, q * (o.lbN == null ? 1 : o.lbN)); } return;
    }
    /* many emails: areas */
    const bx = b.x + b.w * .05, bw = b.w * .9, bh = Math.min(u * 5, b.h * .3), by = G.wide ? b.y + (b.h - bh) * .46 : Math.min(b.y + (b.h - bh) * .46, b.y + u * 6), A0 = { x:F.x, y:F.y + F.h * (1 - D.f / 100), w:F.sw, h:F.h * D.f / 100 }, B0 = { x:F.x + F.sw, y:F.y + F.h * (1 - D.g / 100), w:F.w - F.sw, h:F.h * D.g / 100 }, k = n.t ? n.a / n.t : 0, A1 = { x:bx, y:by, w:bw * k, h:bh }, B1 = { x:bx + bw * k, y:by, w:bw * (1 - k), h:bh }, e = ease(seg(ga, .2, 1)), R = (r, f, c, sw) => rrH(r, `fill="${f}" stroke="${c}" stroke-width="${sw}"`);
    if(off > 0) sp.push(rawS(key + "sq", R({ x:F.x, y:F.y, w:F.sw, h:F.h }, "#fee2e2", "#dc2626", 2.6) + R({ x:F.x + F.sw, y:F.y, w:F.w - F.sw, h:F.h }, "#f8fafc", "#475569", 2.6), { z:0, o:off }));
    const gr = (r, q) => ({ x:r.x, y:r.y + r.h * (1 - q), w:r.w, h:r.h * q }); if(ts > 0) sp.push(rawS(key + "a", R(mixR2(gr(A0, ga > 0 ? 1 : ease(ts)), A1, e), GVC.w, "#dc2626", 3), { z:1 })); if(tg > 0) sp.push(rawS(key + "b", R(mixR2(gr(B0, ga > 0 ? 1 : ease(tg)), B1, e), GVC.w, "#475569", 3), { z:1 }));
    const q = seg(ga, .75, 1); if(q > 0){ tag(key + "g0", b.x + b.w / 2, by - u * 1.1, `Still in: the ${kn(n.t)} emails that say ${D.w}`, "#713f12", q, "middle", ft(1.1)); pillsM(sp, key, b, by + bh + u * 1.6, n, q * (o.lbN == null ? 1 : o.lbN), bx, bw, k); }
  }
  function pillsM(sp, key, b, y, n, q, bx, bw, k){ if(q <= .003) return; const u = G.u, f = ft(1.05), L = [[`${kn(n.a)} spam`, "#fee2e2", "#dc2626", "#991b1b"], [`${kn(n.b)} not spam`, "#f1f5f9", "#475569", "#334155"]], W = L.map(z => txW(z[0], f, "ui") + u * 1.1), T = W[0] + W[1] + u * .9; let c = [b.x + b.w / 2 - T / 2 + W[0] / 2, b.x + b.w / 2 + T / 2 - W[1] / 2]; if(bw){ c = [Math.max(b.x + W[0] / 2 + 2, bx + bw * k / 2), Math.min(b.x + b.w - W[1] / 2 - 2, bx + bw * (1 + k) / 2)]; const gp = c[1] - c[0] - (W[0] + W[1]) / 2; if(gp < u * .5){ const d = (u * .5 - gp); if(c[0] - W[0] / 2 - d / 2 < b.x + 2) c[1] += d; else if(c[1] + W[1] / 2 + d / 2 > b.x + b.w - 2) c[0] -= d; else { c[0] -= d / 2; c[1] += d / 2; } } } L.forEach((z, i) => sp.push(rawS(key + "pl" + i, `<rect x="${f1(c[i] - W[i] / 2)}" y="${f1(y - u * .95)}" width="${f1(W[i])}" height="${f1(u * 1.9)}" rx="${f1(u * .55)}" fill="${z[1]}" stroke="${z[2]}" stroke-width="2"/>${oneText(c[i], y + f * .35, z[0], f, "middle", "ui", z[3], 1, false)}`, { z:3, o:q }))); }
  /* the same facts on a tree. lit: the top path */
  function treeS(sp, key, b, D, o){
    o = o || {}; const u = G.u, X = [b.x + u * .4, b.x + b.w * .4, b.x + b.w * .76], ys = [0, 1, 2, 3].map(i => b.y + b.h * (.12 + i * .25)), ym = [(ys[0] + ys[1]) / 2, (ys[2] + ys[3]) / 2], y0 = (ym[0] + ym[1]) / 2, f = ft(1.05), node = (k, x, y, t, c, bg) => { const W = fitW(t, Math.min(b.w * .22, u * 8), f), w = W.w + u * .9, h = W.L.length * W.fs * 1.2 + u * .6; sp.push(rawS(key + k, `<rect x="${f1(x)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .45)}" fill="${bg || "#fff"}" stroke="${c}" stroke-width="2.2"/>${linesS(W, x + w / 2, y, c)}`, { z:2 })); return x + w; };
    const r0 = node("n0", X[0], y0, "An email", COL.line), r1 = node("n1", X[1], ym[0], "Spam", "#b91c1c", "#fee2e2"), r2 = node("n2", X[1], ym[1], "Not spam", "#475569", "#f1f5f9"), br = (k, x1, y1, x2, y2, t, on) => { sp.push(lnS(key + k, [x1, y1], [x2, y2], on ? GVC.wd : COL.soft, { sw:on ? 5 : 2.6, z:0 })); const mx = lerp(x1, x2, .55), my = lerp(y1, y2, .55), w = txW(t, ft(1.1)) + u * .5; sp.push(rawS(key + k + "p", `<rect x="${f1(mx - w / 2)}" y="${f1(my - u * .8)}" width="${f1(w)}" height="${f1(u * 1.6)}" rx="4" fill="#fff"/>`, { z:1 })); sp.push(txS(key + k + "t", mx, my + ft(1.1) * .35, t, { fs:ft(1.1), c:on ? GVC.wd : COL.line, fix:true, own:true, halo:false, z:2 })); };
    const say = `Says ${D.w}`, not = `Doesn’t`; ["a", "b", "c", "d"].forEach((k, i) => node("l" + k, X[2], ys[i], i % 2 ? not : say, i % 2 ? COL.muted : "#713f12", i % 2 ? "#fff" : GVC.w));
    br("b1", r0, y0, X[1], ym[0], `${vs(D.s)}%`, o.lit); br("b2", r0, y0, X[1], ym[1], `${vs(100 - D.s)}%`); br("b3", r1, ym[0], X[2], ys[0], `${vs(D.f)}%`, o.lit); br("b4", r1, ym[0], X[2], ys[1], `${vs(100 - D.f)}%`); br("b5", r2, ym[1], X[2], ys[2], `${vs(D.g)}%`); br("b6", r2, ym[1], X[2], ys[3], `${vs(100 - D.g)}%`);
  }

  /* ---------------- sentences: who are we looking at, and who are we counting? ----------------
     g: a name from GRP (A, B, a, b) or "N" for everyone · x: what we are counting, a name from GRP, or 3 for both */
  const plG = R => R.fair || R.P ? "people" : "students", inG = g => g === "N" ? [0, 1, 2, 3] : GRP[g].slice(), hitG = (g, x) => inG(g).filter(c => (x === "3" || x === 3 ? [3] : GRP[x]).includes(c));
  function giv(R, g, x, form){
    const a = R.one, s = R.say, s1 = R.say1, P = plG(R); if(g === "N") return x === "3" || x === 3 ? `The chance that a ${a} ${sayN(R, "and", 1)}` : `The chance that a ${a} ${s1[x]}`;
    return { of:`Of the ${P} who ${s[g]}, the fraction who ${s[x]}`, given:`The chance that a ${a} ${s1[x]}, given that they ${s[g]}`, if:`If a ${a} ${s1[g]}, then the chance that they ${s[x]}`, know:`Knowing that a ${a} ${s1[g]}, the chance that they ${s[x]}`, pick:`The chance that one of the ${P} who ${s[g]}${x === String(x).toUpperCase() ? " also" : ""} ${s1[x]}` }[form];
  }
  const GW = "Of the|given that|If|then|Knowing that|one of the", GN = "and|not|don’t|doesn’t|can’t|didn’t";
  const hiG = t => t.replace(new RegExp(`(^|[\\s,])(${GW})(?=\\s)`, "g"), (m, a, w) => a + w.split(" ").map(z => `[p]${z}[/]`).join(" ")), hiGH = t => t.replace(new RegExp(`(^|[\\s,‘])(${GW})(?=\\s)`, "g"), `$1<b class="c3">$2</b>`); void GN;


  /* ================= chance/claims.js: claims about chance, and pictures that test them (the Probability series) =================
     After twopics.js. A claim is { s: who says it, t: the words }: "say" a person, "msg" a message, "news" a headline, "ad" an advertisement. News and ads are made up, and say so.
       clmP(box, claim, o) → { x, y, w, h, … } how much room it needs · clmS(sp, key, P, o) the card; o.st = { v: "v" | "n" | "c", t } stamps it VALID, NOT VALID or CAN’T TELL · STAMP the three stamps · clmB(box, P) the room left under it
       rowsP(box, rows) · rowsS(sp, key, F, o) one bar for each row: k of n, and what the claim says (c), or q: a bar we don’t know yet. o = { t from 0 to 1, or tn: one for each row, tc }
       funP(box, N) · funS(sp, key, F, o) a crowd that gets smaller with every go: N = [everyone, still in after 1, …], last = [red, blue] the next go of those who are left, stretched to the full width
       stripP(box, n, o) · stripS(sp, key, F, S, o) a strip of results; o = { run: mark the longest run, chg: mark every change, n: how many are shown }
       maxRun(S), runAt(S) the longest run and where it is · chgs(S) how often it changes · runLe(n, m) the exact chance that no run in n flips is longer than m
     ================= */
  const STAMP = { v:["VALID", "#15803d", "#dcfce7"], n:["NOT VALID", "#b91c1c", "#fee2e2"], c:["CAN’T TELL", "#a16207", "#fef9c3"] }, SRC = { say:0, msg:0, news:1.55, ad:1.55 };
  /* words in as many lines as they need */
  function wrapT(t, w, fs, cut){ cut = cut || w; const L = []; let a = ""; const W = []; String(t).split(" ").forEach(z => { while(z.length > 4 && txW(z, fs, "ui") > cut){ let n = z.length - 1; while(n > 3 && txW(z.slice(0, n), fs, "ui") > cut) n--; W.push(z.slice(0, n)); z = z.slice(n); } W.push(z); }); W.forEach(z => { const s = a ? a + " " + z : z; if(a && txW(s, fs, "ui") > w){ L.push(a); a = z; } else a = s; }); if(a) L.push(a); return L; }
  /* the last line is never one short word on its own */
  function wrapB(t, w, fs){ const L = wrapT(t, w, fs); if(L.length < 2) return L; let lo = w * .5, hi = w; for(let i = 0; i < 9; i++){ const m = (lo + hi) / 2; if(wrapT(t, m, fs, w).length > L.length) lo = m; else hi = m; } return wrapT(t, hi, fs, w); }
  const CLC = new Map();
  function clmP(b, c, o){
    o = o || {}; const u = G.u, k = [c.s, c.t, b.x, b.y, b.w, u, o.fs, o.max, o.mh].map(v => typeof v === "number" ? v.toFixed(1) : v).join("|"); let P = CLC.get(k); if(P) return P;
    const wide = b.w > u * 26, av = SRC[c.s] ? 0 : u * (wide ? 3.5 : 2.7), pad = u * .85, w0 = b.w - 3 - av, hd = SRC[c.s] * u; let fs = ft(o.fs || 1.5), L = wrapB(c.t, w0 - pad * 2, fs); const mx = o.max || (wide ? 2 : 3); while((L.length > mx || o.mh && L.length * fs * 1.24 + (hd || 0) + u * 1.2 > o.mh) && fs > ft(1.02)){ fs *= .97; L = wrapB(c.t, w0 - pad * 2, fs); }
    const tw = Math.max(...L.map(z => txW(z, fs, "ui"))), w = SRC[c.s] ? w0 : Math.min(w0, tw + pad * 2 + 2), h = hd + L.length * fs * 1.24 + u * (hd ? 1.15 : 1.25), H = Math.max(h, av ? u * 2.9 : 0); P = { x:b.x + 1 + av + (SRC[c.s] ? 0 : Math.max(0, (w0 - w) / 2)), y:b.y + u * .15, w, h:H, L, fs, av, hd, s:c.s, u };
    if(CLC.size > 160) CLC.clear(); CLC.set(k, P); return P;
  }
  const clmB = (b, P) => { const y = P.y + P.h + G.u * 1.8; return { x:b.x, y, w:b.w, h:b.y + b.h - y }; };
  function clmS(sp, key, P, o){
    o = o || {}; const u = P.u, { x, y, w, h, s } = P, m = y + h / 2; let g = "";
    if(s === "say" || s === "msg"){
      const f = s === "say" ? "#fff" : "#dcfce7", c = s === "say" ? "#334155" : "#15803d", ax = x - P.av * .56, r = u * .8; g += `<path d="M${f1(x + 1)} ${f1(m - u * .55)}L${f1(x - u * .75)} ${f1(m + u * .1)}L${f1(x + 1)} ${f1(m + u * .5)}Z" fill="${c}"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${f}" stroke="${c}" stroke-width="2.6"/><path d="M${f1(x + 1.4)} ${f1(m - u * .42)}V${f1(m + u * .38)}" stroke="${f}" stroke-width="3.6"/>`;
      if(s === "say") g += manH(ax, m, Math.min(h * 1.02, u * 3.3), 0); else g += `<g transform="translate(${f1(ax)} ${f1(m)}) scale(${(u / 16).toFixed(3)})"><rect x="-13" y="-23" width="26" height="46" rx="5" fill="#334155"/><rect x="-10" y="-17.500" width="20" height="32" rx="1.500" fill="#dcfce7"/><circle cx="0" cy="18.800" r="2" fill="#cbd5e1"/><path d="M-6 -11H6M-6 -5H3M-6 1H5" stroke="#15803d" stroke-width="2.200" stroke-linecap="round"/></g>`;
    } else {
      const nw = s === "news", hs = Math.min(ft(.95), P.hd * .72), hy = y + P.hd * .5 + hs * .36, tg = nw ? "Made-up news" : "Made-up ad", hdT = nw ? "THE FAIR NEWS" : "★ BEST AT THE FAIR ★"; g += nw ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#fffdf7" stroke="#1f2937" stroke-width="2.4"/><path d="M${f1(x + u * .6)} ${f1(y + P.hd)}H${f1(x + w - u * .6)}M${f1(x + u * .6)} ${f1(y + P.hd + 3.4)}H${f1(x + w - u * .6)}" stroke="#1f2937" stroke-width="1.4"/>` : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="#fef08a" stroke="#c2410c" stroke-width="3"/><path d="M${f1(x + u * .7)} ${f1(y + 1.5)}H${f1(x + w - u * .7)}Q${f1(x + w - 1.5)} ${f1(y + 1.5)} ${f1(x + w - 1.5)} ${f1(y + u * .7)}V${f1(y + P.hd)}H${f1(x + 1.5)}V${f1(y + u * .7)}Q${f1(x + 1.5)} ${f1(y + 1.5)} ${f1(x + u * .7)} ${f1(y + 1.5)}Z" fill="#ea580c"/>`;
      const both = txW(hdT, hs, "ui") + txW(tg, hs, "ui") + u * 2.4 < w; if(both) g += oneText(x + u * .8, hy, hdT, hs, "start", "ui", nw ? "#1f2937" : "#fff", 1, false); g += oneText(both ? x + w - u * .8 : x + w / 2, hy, tg, hs, both ? "end" : "middle", "ui", nw ? "#b91c1c" : "#fff", 1, false);
    }
    const y0 = y + P.hd + (h - P.hd) / 2 + (P.hd ? u * .08 : 0); P.L.forEach((t, i) => { g += oneText(x + w / 2, y0 + P.fs * .35 + (i - (P.L.length - 1) / 2) * P.fs * 1.24, t, P.fs, "middle", "ui", s === "ad" ? "#7c2d12" : COL.ink, 1, false); }); sp.push(rawS(key, g, { z:1, o:o.o }));
    if(o.st && o.st.t > .02) stmpS(sp, key + "z", x + w - u * .3, y + h + u * .62, o.st);
  }
  /* the stamp lands on the corner of the card */
  function stmpS(sp, key, x1, y, st){ const u = G.u, [t, c, f] = STAMP[st.v], fs = ft(1.12), w = txW(t, fs, "ui") + u * 1.5, h = fs * 1.75, e = clamp(st.t, 0, 1), k = 1 + (1 - ease(Math.min(1, e * 1.6))) * .8; sp.push(rawS(key, `<g transform="translate(${f1(x1 - w / 2)} ${f1(y)}) rotate(-4) scale(${k.toFixed(3)})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .35)}" fill="${f}" stroke="${c}" stroke-width="3.2"/><rect x="${f1(-w / 2 + 3.5)}" y="${f1(-h / 2 + 3.5)}" width="${f1(w - 7)}" height="${f1(h - 7)}" rx="${f1(u * .2)}" fill="none" stroke="${c}" stroke-width="1.2"/>${oneText(0, fs * .36, t, fs, "middle", "ui", c, 1, false)}</g>`, { z:6, o:clamp(e * 2.5, 0, 1) })); }

  /* ---------------- bars that test a claim ---------------- */
  function rowsP(b, R, o){ o = o || {}; const u = G.u, n = R.length, cl = R.some(r => r.c != null), hr = Math.min((b.h - u * .3) / n, u * (o.max || 7.4)), k = clamp(hr / (ft(1.1) * 1.5 + u * 1.4 + (cl ? u * .9 + ft(.98) * 1.15 : u * .3)), .66, 1), up = Math.max(ft(1.1) * k, 11) * 1.5, w = Math.min(b.w - 4, u * 46), x = b.x + (b.w - w) / 2, y = b.y + (b.h - hr * n) * (o.mid == null ? midY() * .84 : o.mid), bh = clamp(hr - up - u * (cl ? .9 : .5) - (cl ? ft(.98) * k * 1.15 : u * .3), u * 1.1, u * 2.5); return { x, w, hr, y, bh, R, cl, k, at:i => y + i * hr + up + (cl ? u * .1 : 0) }; }
  function rowsS(sp, key, F, o){
    o = o || {}; const u = G.u, ff = q => Math.max(ft(q) * F.k, 11), t = o.t == null ? 1 : o.t; F.R.forEach((r, i) => {
      const y = F.at(i); if(r.q){ sp.push(rawS(key + "b" + i, `${oneText(F.x, y - u * .5, r.lab, ff(1.12), "start", "ui", COL.ink, 1, false)}<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(F.bh)}" rx="6" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="7 5"/>${oneText(F.x + F.w / 2, y + F.bh / 2 + ff(1.4) * .36, "?", ff(1.4), "middle", "ui", "#6d28d9", 1, false)}`, { z:1, o:o.o })); return; } const e = ease(o.tn ? o.tn[i] : clamp(t * (F.R.length + .6) / 1.6 - i / 1.6, 0, 1)), v = r.n ? r.k / r.n : 0, w = F.w * v * e, f = r.f || ["#86efac", "#15803d"], L = fitW(r.lab, F.w, ff(1.12)), id = `cr${key}${i}`; let s = L.L.map((z, j) => oneText(F.x, y - u * .5 - (L.L.length - 1 - j) * L.fs * 1.1, z, L.fs, "start", "ui", COL.ink, 1, false)).join("");
      s += `<clipPath id="${id}"><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(F.bh)}" rx="6"/></clipPath><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(F.bh)}" rx="6" fill="${r.g || "#f1f5f9"}"/>${w > .3 ? `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(w, 2.4))}" height="${f1(F.bh)}" fill="${f[0]}" clip-path="url(#${id})"/><line x1="${f1(F.x + Math.max(w, 2.4))}" y1="${f1(y)}" x2="${f1(F.x + Math.max(w, 2.4))}" y2="${f1(y + F.bh)}" stroke="${f[1]}" stroke-width="2.400"/>` : ""}<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(F.w)}" height="${f1(F.bh)}" rx="6" fill="none" stroke="#475569" stroke-width="2.2"/>`; sp.push(rawS(key + "b" + i, s, { z:1, o:o.o }));
      const a = seg(e, .8, 1), fs = Math.min(ff(1.15), F.bh * .62), yes = `${kn(r.k)} ${r.yes}`, no = r.no ? `${kn(r.n - r.k)} ${r.no}` : "", wy = txW(yes, fs, "ui"), wn = no ? txW(no, fs, "ui") : 0, ty = y + F.bh / 2 + fs * .36, X = F.x + F.w * v; if(a > 0){ let z = ""; const bk = (x, w0, c) => r.c != null && Math.abs(F.x + F.w * r.c - x) < w0 / 2 + 3 ? `<rect x="${f1(x - w0 / 2 - 3)}" y="${f1(y + F.bh / 2 - fs * .55)}" width="${f1(w0 + 6)}" height="${f1(fs * 1.1)}" fill="${c}"/>` : ""; const inY = wy + u * .9 < F.w * v, sy = inY ? F.x + F.w * v / 2 : X + u * .6 + wy / 2, okY = inY || X + u * 1 + wy < F.x + F.w; if(okY) z += bk(sy, wy, inY ? f[0] : r.g || "#f1f5f9") + oneText(sy, ty, yes, fs, "middle", "ui", inY ? f[1] : COL.ink, 1, false); const x0 = inY ? X : X + u * 1.2 + wy; if(no && r.k < r.n && wn + u * .9 < F.x + F.w - x0) z += bk((x0 + F.x + F.w) / 2, wn, r.g || "#f1f5f9") + oneText((x0 + F.x + F.w) / 2, ty, no, fs, "middle", "ui", COL.line, 1, false); sp.push(rawS(key + "w" + i, z, { z:4, o:a * (o.o == null ? 1 : o.o) })); }
      if(r.c != null && (o.tc == null ? 1 : o.tc) > 0){ const cx = F.x + F.w * r.c, lab = r.cl || "the claim", lf = ff(.98), lw = txW(lab, lf, "ui"), lx = clamp(cx, F.x + lw / 2, F.x + F.w - lw / 2); sp.push(rawS(key + "c" + i, `<path d="M${f1(cx)} ${f1(y - 3)}V${f1(y + F.bh + u * .35)}" stroke="#7c3aed" stroke-width="3.2" stroke-dasharray="6 4"/><path d="M${f1(cx)} ${f1(y + F.bh + 2)}l${f1(u * .4)} ${f1(u * .6)}h${f1(-u * .8)}z" fill="#7c3aed"/>${oneText(lx, y + F.bh + u * .75 + lf * .85, lab, lf, "middle", "ui", "#6d28d9", 1, false)}`, { z:3, o:(o.tc == null ? 1 : o.tc) * (o.o == null ? 1 : o.o) })); }
    });
  }

  /* ---------------- a crowd that gets smaller with every go ---------------- */
  function funP(b, m){ const u = G.u, l = u * (b.w > u * 26 ? 5.2 : 3.4), z = Math.min(u * 3.6, b.h * .24), gap = Math.min(u * 1.7, b.h * .1), h = Math.min(u * 2.3, (b.h - z - gap - Math.min(u * 1.7, b.h * .08)) / m), H = h * m + gap + z + u * 1.5, y = b.y + Math.max(0, (b.h - H) * midY() * .8), w = Math.min(b.w - l - u * .4, u * 46), x = b.x + l + (b.w - l - u * .4 - w) / 2; return { x, y, w, h, l, zy:y + h * m + gap, zh:z - u * .2, m, b }; }
  /* o = { N, last:[a, b], t: how many bars are there (0 to m), z: how far the last go has been stretched out, s: how far it has been split, w:[first words, second words], c:[colours], lab(i) } */
  function funS(sp, key, F, o){
    const u = G.u, A = o.c[0], B = o.c[1], X = n => F.w * n / o.N[0], fs = Math.min(ft(1.05), F.h * .62); let s = ""; const T = [];
    for(let i = 0; i < F.m; i++){ const e = clamp(o.t - i, 0, 1); if(e <= 0) break; const y = F.y + i * F.h, W = X(o.N[i]), R = X(o.N[i + 1]), h = F.h - 3, d = ease(e); s += `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(h)}" fill="${B[2]}" stroke="${B[1]}" stroke-width="1.6"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(1.5, lerp(W, R, d)))}" height="${f1(h)}" fill="${A[2]}" stroke="${A[1]}" stroke-width="1.8"/>`; T.push([F.x - u * .5, y + h / 2 + ft(.92) * .35, o.lab(i), ft(.92), "end", COL.muted]); const n = kn(o.N[i + 1]), tn = txW(n, fs, "ui"); if(e >= 1){ if(tn + 6 < R) T.push([F.x + R / 2, y + h / 2 + fs * .36, n, fs, "middle", A[1]]); else { const t = `${n} ${o.still || "still in"}`, tw = txW(t, fs, "ui"); T.push([W + u * .5 + tw > F.w && tw + u < W - R ? F.x + R + u * .5 : F.x + W + u * .5, y + h / 2 + fs * .36, t, fs, "start", A[1]]); } const q = kn(o.N[i] - o.N[i + 1]), qw = txW(q, fs, "ui"); if(qw + 6 < W - R && tn + 6 < R) T.push([F.x + (R + W) / 2, y + h / 2 + fs * .36, q, fs, "middle", B[1]]); } }
    sp.push(rawS(key, s + T.map(z => oneText(z[0], z[1], z[2], z[3], z[4], "ui", z[5], 1, false)).join(""), { z:1, o:o.o }));
    if(o.z > 0){ const e = ease(o.z), y0 = F.y + F.m * F.h - 3, W0 = X(o.N[F.m]), y = lerp(y0, F.zy, e), w = lerp(W0, F.w, e), h = lerp(4, F.zh, e), v = o.last[0] / (o.last[0] + o.last[1]), d = ease(o.s || 0), f2 = Math.min(ft(1.25), F.zh * .5); let g = `<path d="M${f1(F.x)} ${f1(y0)}L${f1(F.x)} ${f1(y)}H${f1(F.x + w)}L${f1(F.x + W0)} ${f1(y0)}Z" fill="${A[2]}" opacity=".45"/><path d="M${f1(F.x)} ${f1(y0)}V${f1(y)}M${f1(F.x + W0)} ${f1(y0)}L${f1(F.x + w)} ${f1(y)}" stroke="${A[1]}" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/><rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${d > 0 ? B[2] : "#fff"}" stroke="${d > 0 ? B[1] : "#475569"}" stroke-width="2.4"/>`; if(d > 0) g += `<rect x="${f1(F.x)}" y="${f1(y)}" width="${f1(Math.max(1.5, lerp(w, w * v, d)))}" height="${f1(h)}" fill="${A[2]}" stroke="${A[1]}" stroke-width="2.4"/>`; sp.push(rawS(key + "z", g, { z:1, o:o.o }));
      if(e >= 1){ const K = []; if(d <= 0) K.push([F.x + F.w / 2, `${kn(o.N[F.m])} ${o.left || "people left"}`, COL.ink]); else if(d >= 1){ const a = `${kn(o.last[0])} ${o.w[0]}`, c = `${kn(o.last[1])} ${o.w[1]}`, put = (t, x0, x1, cc) => { const f = Math.min(f2, (x1 - x0 - 6) / Math.max(1e-6, txW(t, 1, "ui"))), t1 = t.split(" ")[0]; if(!o.last[cc]) return; if((x1 - x0 - 4) / Math.max(1e-6, txW(t1, 1, "ui")) < 10){ sp.push(rawS(key + "u" + cc, oneText(cc ? x1 : x0, F.zy + F.zh + ft(.95) * 1.15, t, ft(.95), cc ? "end" : "start", "ui", cc ? B[1] : A[1], 1, false), { z:2, o:o.o })); return; } K.push([(x0 + x1) / 2, f < 9 ? t.split(" ")[0] : t, cc ? B[1] : A[1], Math.min(f2, f < 9 ? (x1 - x0 - 4) / Math.max(1e-6, txW(t.split(" ")[0], 1, "ui")) : f)]); }; put(a, F.x, F.x + F.w * v, 0); put(c, F.x + F.w * v, F.x + F.w, 1); } sp.push(rawS(key + "k", K.map(z => oneText(z[0], F.zy + F.zh / 2 + (z[3] || f2) * .36, z[1], z[3] || f2, "middle", "ui", z[2], 1, false)).join(""), { z:2, o:o.o })); if(o.nx) sp.push(txS(key + "n", F.x - u * .5, F.zy + F.zh / 2 + ft(.92) * .35, o.nx, { cls:"ui", a:"end", fs:ft(.92), c:COL.muted, fix:true, own:true, halo:false })); } }
  }

  /* ---------------- a strip of results ---------------- */
  const runsOf = S => { const R = []; S.forEach((v, i) => { const l = R[R.length - 1]; if(l && l.v === v) l.n++; else R.push({ v, i, n:1 }); }); return R; }, runAt = S => runsOf(S).reduce((a, r) => !a || r.n > a.n ? r : a, null), maxRun = S => S.length ? runAt(S).n : 0, chgs = S => S.reduce((a, v, i) => a + (i && v !== S[i - 1] ? 1 : 0), 0);
  const runLe = (n, m) => { if(m < 1) return n ? 0 : 1; const c = [1]; for(let i = 1; i <= n; i++){ let s = 0; for(let j = 1; j <= Math.min(m, i); j++) s += c[i - j]; c.push(s); } return 2 * c[n] / Math.pow(2, n); };
  function stripP(b, n, o){ o = o || {}; const u = G.u, one = Math.min(b.w / n, b.h / 1.5, u * (o.max || 2.6)); let cols = n, p = one; [2, 3].forEach(r => { const c = Math.ceil(n / r), q = Math.min(b.w / c, b.h / (r * 1.4), u * (o.max || 2.6)); if(q > p * 1.16){ p = q; cols = c; } }); const rows = Math.ceil(n / cols), w = cols * p, h = rows * p * 1.4; return { n, cols, rows, p, w, h, x:o.left ? b.x : b.x + (b.w - w) / 2, y:b.y + (b.h - h) * (o.mid == null ? midY() : o.mid), at(i){ return [this.x + (i % cols + .5) * p, this.y + (Math.floor(i / cols) + .5) * p * 1.4]; } }; }
  const faceR = (kind, x, y, s, v) => kind === "coin" ? coinH(x, y, s * .48, v ? "T" : "H") : counterH(x, y, s, v ? "B" : "R", s > 15 ? v ? "B" : "R" : null);
  function stripS(sp, key, F, S, o){
    o = o || {}; const n = o.n == null ? S.length : o.n, k = o.kind || "coin"; let a = "", s = ""; if(o.run > 0){ const r = runAt(S.slice(0, Math.floor(n))); if(r) for(let i = r.i; i < r.i + r.n;){ const row = Math.floor(i / F.cols), e = Math.min(r.i + r.n, (row + 1) * F.cols), [x0, y0] = F.at(i), [x1] = F.at(e - 1); a += `<rect x="${f1(x0 - F.p * .56)}" y="${f1(y0 - F.p * .62)}" width="${f1(x1 - x0 + F.p * 1.12)}" height="${f1(F.p * 1.24)}" rx="${f1(F.p * .5)}" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.8"/>`; i = e; } sp.push(rawS(key + "r", a, { z:0, o:o.run * (o.o == null ? 1 : o.o) })); }
    for(let i = 0; i < Math.min(S.length, Math.ceil(n)); i++){ const [x, y] = F.at(i), e = clamp(n - i, 0, 1), d = (1 - ease(e)) * F.p * .8; s += e < 1 ? `<g opacity="${e.toFixed(2)}">${faceR(k, x, y - d, F.p * .9, S[i])}</g>` : faceR(k, x, y, F.p * .9, S[i]); } sp.push(rawS(key, s, { z:1, o:o.o }));
    if(o.chg > 0){ let c = ""; S.forEach((v, i) => { if(i && v !== S[i - 1]){ const [x, y] = F.at(i), X = i % F.cols ? x - F.p / 2 : x - F.p * .5; c += `<path d="M${f1(X)} ${f1(y + F.p * .5)}v${f1(F.p * .24)}" stroke="#ea580c" stroke-width="${f1(Math.max(2.4, F.p * .11))}" stroke-linecap="round"/>`; } }); sp.push(rawS(key + "c", c, { z:2, o:o.chg * (o.o == null ? 1 : o.o) })); }
  }


  /* ================= chance/claimdeck.js: claims to argue about (the Probability series) =================
     After claims.js. All made up. v is the verdict: "v" valid (the maths backs it), "n" not valid (the maths says no), "c" can’t tell (we would need to know more).
       s who says it · t the claim · y why, in one or two sentences · h a hint for a wrong call · R the bars that test it: k of n, yes and no the words after the two numbers, c what the claim says
       For “can’t tell”, R is always two stories that both fit what we were told: the claim would be right in one of them, and wrong in the other.
       k is worked out exactly; ab: it has been rounded to a whole person
     ================= */
  const DECK = [
    /* ---- getting started ---- */
    { id:"a1", l:"a", s:"say", t:"I’ve flipped three heads in a row. The next one has to be tails!", v:"n", y:"The coin doesn’t remember. After three heads, the chance of tails is still ½.", h:"Does the coin know what it did last time?", R:[{ lab:"1,000 people who have just flipped three heads", k:500, n:1000, yes:"get tails", no:"get heads", c:1 }] },
    { id:"a2", l:"a", s:"say", t:"There are 100 tickets in the raffle, and I have one. I win or I don’t, so it’s 50-50.", v:"n", y:"Any of the 100 tickets could win, and only 1 is mine: a 1 in 100 chance.", h:"Count the tickets that could win, not the results.", R:[{ lab:"1,000 raffles like this one", k:10, n:1000, yes:"wins", no:"don’t win", c:.5 }] },
    { id:"a3", l:"a", s:"say", t:"With a fair die, a 1 is just as likely as a 6.", v:"v", y:"Every side has the same chance: 1 in 6.", h:"Is there anything about a 6 that makes it harder to roll?", R:[{ lab:"1,200 rolls: how many are a 1?", k:200, n:1200, yes:"land on 1", no:"" }, { lab:"How many are a 6?", k:200, n:1200, yes:"land on 6", no:"" }] },
    { id:"a4", l:"a", s:"ad", t:"8 out of 10 winners wore a Lucky Duck cap. Wear one, and you’re more likely to win!", v:"c", y:"How many of everyone wore one? If that’s 8 out of 10 too, the cap makes no difference.", h:"What do we know about the people who didn’t win?", R:[{ lab:"It could be this: 8 in 10 of everyone wore a cap", k:800, n:1000, yes:"wore one", no:"didn’t" }, { lab:"Or this: only 2 in 10 of everyone wore a cap", k:200, n:1000, yes:"wore one", no:"didn’t" }] },
    { id:"a5", l:"a", s:"msg", t:"I have two tickets in the raffle, and you have one. So I’m twice as likely to win as you are.", v:"v", y:"Every ticket has the same chance, and two is twice as many as one.", h:"Does one ticket have a better chance than another?", R:[{ lab:"1,000 raffles with two of the 50 tickets", k:40, n:1000, yes:"wins", no:"" }, { lab:"1,000 raffles with one of the 50 tickets", k:20, n:1000, yes:"wins", no:"" }] },
    { id:"a6", l:"a", s:"say", t:"There are red counters and blue counters in this bag. So the chance of red is ½.", v:"c", y:"We don’t know how many there are of each colour.", h:"What exactly is in the bag?", R:[{ lab:"It could be this: 5 reds and 5 blues", k:500, n:1000, yes:"get red", no:"get blue", c:.5 }, { lab:"Or this: 1 red and 9 blues", k:100, n:1000, yes:"get red", no:"get blue", c:.5 }] },
    { id:"a7", l:"a", s:"news", t:"Nine in ten people at the fair love the big wheel! We asked ten people in its queue.", v:"c", y:"Ten people in that queue can’t speak for everyone at the fair.", h:"Who did they ask, and how many?", R:[{ lab:"If we asked 1,000 people, it could be this", k:900, n:1000, yes:"love it", no:"don’t", c:.9 }, { lab:"Or this", k:300, n:1000, yes:"love it", no:"don’t", c:.9 }] },
    { id:"a8", l:"a", s:"say", t:"Every ticket wins a prize. I have a ticket, so I’ll win a prize.", v:"v", y:"If every ticket wins, then this one does too.", h:"Look at the word ‘every’.", R:[{ lab:"1,000 people with a ticket", k:1000, n:1000, yes:"win a prize", no:"" }] },
    { id:"a9", l:"a", s:"say", t:"There are 1,000 tickets and 20 prizes. Every winner has a ticket, and so do I, so I’m sure to win!", v:"n", y:"That turns it round. Every winner has a ticket, but only 20 of the 1,000 tickets win.", h:"Does everyone with a ticket win?", R:[{ lab:"The 1,000 people with a ticket", k:20, n:1000, yes:"win", no:"don’t win", c:1 }] },
    { id:"a10", l:"a", s:"ad", t:"Half of our lucky dips have a toy inside. Buy two, and you’re sure to get a toy!", v:"n", y:"Both of them could be empty. The chance of at least one toy is ¾.", h:"What if there’s no toy in the first one?", R:[{ lab:"1,000 people who buy two", k:750, n:1000, yes:"get a toy", no:"get no toy", c:1 }] },
    { id:"a11", l:"a", s:"say", t:"This spinner has 3 equal parts: red, blue and green. So the chance of red is 1 in 3.", v:"v", y:"The parts are the same size, so each one has the same chance.", h:"Are the three parts the same size?", R:[{ lab:"900 spins", k:300, n:900, yes:"land on red", no:"don’t", c:1 / 3 }] },
    { id:"a12", l:"a", s:"say", t:"This spinner is half red and half blue. It has landed on red four times, so red is more likely next.", v:"n", y:"The spinner hasn’t changed, so the chance hasn’t either. It’s still ½.", h:"What is different about the spinner now?", R:[{ lab:"1,000 people who have just spun four reds", k:500, n:1000, yes:"get red", no:"get blue", c:.5, cl:"half" }] },
    /* ---- core ---- */
    { id:"b1", l:"b", s:"say", t:"This bag had 4 reds and 4 blues. We took out 3 reds and kept them. So blue is more likely now.", v:"v", y:"1 red and 4 blues are left. The chance of blue has gone from ½ to ⅘.", h:"What is left in the bag?", R:[{ lab:"The first counter, out of a full bag", k:500, n:1000, yes:"get blue", no:"get red" }, { lab:"The next one, now that 3 reds have gone", k:800, n:1000, yes:"get blue", no:"get red" }] },
    { id:"b2", l:"b", s:"say", t:"The chance of a six is 1 in 6. So if I roll a die six times, I’m sure to get a six.", v:"n", y:"You could miss every time. The chance of at least one six is about 67%.", h:"What could go wrong?", R:[{ lab:"1,000 people who roll a die six times", k:665, n:1000, ab:1, yes:"get a six", no:"don’t", c:1 }] },
    { id:"b3", l:"b", s:"say", t:"Two coins land as two heads, two tails or one of each. So each of those has a 1 in 3 chance.", v:"n", y:"One of each can happen in two ways: a head then a tail, or a tail then a head.", h:"How many ways are there to get one of each?", R:[{ lab:"1,000 people who flip two coins", k:500, n:1000, yes:"get one of each", no:"don’t", c:1 / 3 }] },
    { id:"b4", l:"b", s:"say", t:"Flip two coins, and they’re just as likely to match as not.", v:"v", y:"HH and TT match. HT and TH don’t. That’s 2 ways of the 4.", h:"List the four ways that two coins can land.", R:[{ lab:"1,000 people who flip two coins", k:500, n:1000, yes:"get a match", no:"don’t", c:.5 }] },
    { id:"b5", l:"b", s:"msg", t:"The forecast said a 70% chance of rain, and it stayed dry. So 70% can’t have been right.", v:"n", y:"It could have been. When the chance of rain is 70%, it should still stay dry on about 3 days in 10.", h:"If the chance really is 70%, how often should it stay dry?", R:[{ lab:"100 days with a 70% chance of rain", k:30, n:100, yes:"stay dry", no:"have rain" }] },
    { id:"b6", l:"b", s:"ad", t:"A gold ticket doubles your chance of winning. So with a gold ticket, you’ll probably win!", v:"c", y:"Double what? From 1% to 2% is double, and it’s still a small chance.", h:"What was the chance before it doubled?", R:[{ lab:"It could be from 1% up to 2%", k:20, n:1000, yes:"win", no:"don’t win", c:.5, cl:"half" }, { lab:"Or from 40% up to 80%", k:800, n:1000, yes:"win", no:"don’t win", c:.5, cl:"half" }] },
    { id:"b7", l:"b", s:"news", t:"The bus makes you late! 6 out of 10 late students came by bus.", v:"c", y:"How many of everyone come by bus? If that’s 6 out of 10 too, the bus makes no difference.", h:"What do we know about the students who were on time?", R:[{ lab:"It could be this: 6 in 10 of everyone come by bus", k:600, n:1000, yes:"come by bus", no:"don’t" }, { lab:"Or this: only 2 in 10 of everyone do", k:200, n:1000, yes:"come by bus", no:"don’t" }] },
    { id:"b8", l:"b", s:"say", t:"Every multiple of 10 is even. So every even number is a multiple of 10.", v:"n", y:"That turns it round. 4 is even, and it isn’t a multiple of 10.", h:"Can you think of an even number that isn’t a multiple of 10?", R:[{ lab:"The 500 even numbers up to 1,000", k:100, n:500, yes:"are multiples of 10", no:"aren’t", c:1 }] },
    { id:"b9", l:"b", s:"say", t:"The chance of a prize is 30%. So the chance of no prize is 70%.", v:"v", y:"You get a prize or you don’t, so the two chances add up to 100%.", h:"What else could happen?", R:[{ lab:"1,000 goes", k:300, n:1000, yes:"win a prize", no:"win no prize", c:.3 }] },
    { id:"b10", l:"b", s:"say", t:"Each shot has a 40% chance. So with two shots, I have an 80% chance of getting at least one in.", v:"n", y:"Adding counts the people who get both in twice. 36% get none in, so 64% get at least one.", h:"What happens to the people who get both in?", R:[{ lab:"1,000 people who take two shots", k:640, n:1000, yes:"get at least one in", no:"get none in", c:.8 }] },
    { id:"b11", l:"b", s:"ad", t:"3 out of 4 people choose Fizzy Frog over water! (We asked 4 people.)", v:"c", y:"Four people are too few to tell us about everyone.", h:"How many people did they ask?", R:[{ lab:"If we asked 1,000 people, it could be this", k:750, n:1000, yes:"choose it", no:"choose water", c:.75 }, { lab:"Or this", k:350, n:1000, yes:"choose it", no:"choose water", c:.75 }] },
    { id:"b12", l:"b", s:"say", t:"Five of us each take an envelope, and only one has a prize. I’m last, so I have the smallest chance.", v:"n", y:"The prize is as likely to be in the last envelope as in any other: 1 in 5.", h:"Nobody has looked yet. Which envelope is the prize in?", R:[{ lab:"1,000 games: the first person", k:200, n:1000, yes:"win", no:"don’t win" }, { lab:"1,000 games: the last person", k:200, n:1000, yes:"win", no:"don’t win" }] },
    /* ---- going further ---- */
    { id:"c1", l:"c", s:"news", t:"Helmets are dangerous! 7 out of 10 people hurt at the skate park wore one.", v:"c", y:"How many of everyone wear one? If it’s 9 out of 10, people without a helmet get hurt far more often.", h:"What do we know about the people who weren’t hurt?", R:[{ lab:"It could be this: 9 in 10 of everyone wear a helmet", k:900, n:1000, yes:"wear one", no:"don’t", c:.7, cl:"of those who were hurt" }, { lab:"Or this: 5 in 10 of everyone do", k:500, n:1000, yes:"wear one", no:"don’t", c:.7, cl:"of those who were hurt" }] },
    { id:"c2", l:"c", s:"say", t:"Flipping H H H H H H is less likely than flipping H T T H T H, in that order.", v:"n", y:"Each one is a single order out of 64, so they have the same chance: 1 in 64.", h:"In how many ways can each of them happen?", R:[{ lab:"6,400 people flip six coins: H H H H H H", k:100, n:6400, yes:"get it", no:"" }, { lab:"H T T H T H, in that order", k:100, n:6400, yes:"get it", no:"" }] },
    { id:"c3", l:"c", s:"say", t:"With six coins, three heads and three tails in any order is more likely than six heads.", v:"v", y:"20 of the 64 orders have three heads and three tails. Only 1 has six heads.", h:"In how many ways can each of them happen?", R:[{ lab:"6,400 people flip six coins: three of each, in any order", k:2000, n:6400, yes:"get it", no:"" }, { lab:"Six heads", k:100, n:6400, yes:"get it", no:"" }] },
    { id:"c4", l:"c", s:"say", t:"Two sixes in a row is a 1 in 36 chance. I’ve just rolled a six, so the chance of another one is 1 in 36.", v:"n", y:"The first six has already happened. The chance now is just one more roll: 1 in 6.", h:"What still has to happen?", R:[{ lab:"3,600 people who have just rolled a six", k:600, n:3600, yes:"roll another", no:"don’t", c:1 / 36 }] },
    { id:"c5", l:"c", s:"say", t:"If I roll a die four times, I’m more likely than not to get at least one six.", v:"v", y:"The chance of no six in four rolls is about 48%. So the chance of at least one is about 52%.", h:"Work out the chance of no sixes first.", R:[{ lab:"1,000 people who roll a die four times", k:518, n:1000, ab:1, yes:"get a six", no:"don’t", c:.5, cl:"half" }] },
    { id:"c6", l:"c", s:"ad", t:"The chance of a prize was 10%. It has gone up by 50%, so now it’s 60%!", v:"n", y:"50% of 10% is 5%. So the chance is 15% now.", h:"50% of what?", R:[{ lab:"1,000 goes, before", k:100, n:1000, yes:"win", no:"don’t win" }, { lab:"1,000 goes, now", k:150, n:1000, yes:"win", no:"don’t win", c:.6 }] },
    { id:"c7", l:"c", s:"say", t:"One ticket can’t win first prize and second prize. So winning first prize and winning second prize are independent.", v:"n", y:"If your ticket has won first prize, its chance of second prize is 0. That changes the chance, so they’re dependent.", h:"Say your ticket has won first prize. What is its chance of second prize now?", R:[{ lab:"1,000 raffles with one of the 20 tickets: second prize", k:50, n:1000, yes:"win it", no:"" }, { lab:"Given that the ticket has won first prize", k:0, n:50, yes:"win it", no:"" }] },
    { id:"c8", l:"c", s:"say", t:"A bag has 3 reds and 3 blues. If I take two and keep them, they’re more likely to be different than to match.", v:"v", y:"Once the first one is out, 3 of the other 5 are the other colour.", h:"The first one is out. What is left in the bag?", R:[{ lab:"1,000 people who take two", k:600, n:1000, yes:"get one of each", no:"get a match", c:.5, cl:"half" }] },
    { id:"c9", l:"c", s:"say", t:"90% of spam says FREE. This email says FREE, so there’s a 90% chance that it’s spam.", v:"c", y:"That turns it round. We’d need to know how much spam there is, and how often other emails say FREE.", h:"What do we know about the emails that aren’t spam?", R:[{ lab:"Emails that say FREE, if 1 in 10 is spam", k:90, n:180, yes:"are spam", no:"aren’t", c:.9 }, { lab:"Emails that say FREE, if 5 in 10 are spam", k:450, n:500, yes:"are spam", no:"aren’t", c:.9 }] },
    { id:"c10", l:"c", s:"say", t:"People in hats are more likely than the rest to have a balloon. So people with balloons are more likely than the rest to have a hat.", v:"v", y:"If they go together one way round, they go together the other way round. Say 6 of 10 people in hats have a balloon, and 2 of the other 10: the bars show who has a hat.", h:"Try it: 10 people in hats, and 10 without. Give out some balloons.", R:[{ lab:"The 8 people with a balloon", k:6, n:8, yes:"have a hat", no:"don’t" }, { lab:"The 12 people without one", k:4, n:12, yes:"have a hat", no:"don’t" }] },
    { id:"c11", l:"c", s:"say", t:"The chance of a win is 1 in 100. Even if I have 100 goes, I could win nothing at all.", v:"v", y:"It’s quite likely, too: about 37% of people would win nothing.", h:"Is there any go that has to win?", R:[{ lab:"1,000 people who have 100 goes each", k:366, n:1000, ab:1, yes:"win nothing", no:"win at least once" }] },
    { id:"c12", l:"c", s:"news", t:"Easiest stall at the fair! Five of the first six players won, so most people will.", v:"c", y:"Six players are too few. A stall where half of the players win does this about 1 time in 9.", h:"How many players have we seen?", R:[{ lab:"After 1,000 players, it could be this", k:800, n:1000, yes:"win", no:"don’t win", c:.5, cl:"half" }, { lab:"Or this", k:400, n:1000, yes:"win", no:"don’t win", c:.5, cl:"half" }] },
    { id:"c13", l:"c", s:"news", t:"7 out of 10 winners came back for another go. So winning makes people come back!", v:"c", y:"How many of the people who didn’t win came back? If that’s 7 out of 10 too, winning makes no difference.", h:"What do we know about the people who didn’t win?", R:[{ lab:"1,000 people who didn’t win. It could be this", k:700, n:1000, yes:"came back", no:"didn’t", c:.7, cl:"winners" }, { lab:"Or this", k:200, n:1000, yes:"came back", no:"didn’t", c:.7, cl:"winners" }] }
  ];
  const deckOf = l => DECK.filter(c => c.l === l), clmOf = id => DECK.find(c => c.id === id);


  /* ================= the questions: a few to start with, and as many more as we like ================= */
  /* tab 1: th a coin, a spinner, a bag where you put them back, or a bag where you keep them · r reds and b blues · k the same in a row · say what somebody says about it */
  const L1 = {
    a:[{ th:"coin", r:1, b:1, k:3, say:"due" }, { th:"keep", r:4, b:4, k:3, say:"due" }, { th:"spin", r:2, b:2, k:4, say:"due" }],
    b:[{ th:"spin", r:3, b:3, k:5, say:"due" }, { th:"keep", r:6, b:4, k:3, say:"same" }, { th:"spin", r:2, b:1, k:3, say:"hot" }, { th:"put", r:3, b:2, k:3, say:"due" }],
    c:[{ th:"keep", r:8, b:4, k:5, say:"hot" }, { th:"coin", r:1, b:1, k:6, say:"due" }, { th:"spin", r:3, b:1, k:4, say:"due" }]
  };
  const LCM = (a, b) => a / gcd(a, b) * b;
  /* the crowd for tab 1: how many people it takes for everybody to come out whole, and how many are left after each go */
  function crowd1(q){
    const n = q.r + q.b, keep = q.th === "keep", f = []; let a = 1, d = 1; for(let i = 0; i < q.k; i++){ a *= keep ? q.r - i : q.r; d *= keep ? n - i : n; const g = gcd(a, d); a /= g; d /= g; f.push([a, d]); }
    const nx = keep ? n - q.k : n, bl = q.b, z = gcd(a * bl, d * nx), last = [a * bl / z, d * nx / z]; let N = f.concat([last]).reduce((m, x) => LCM(m, x[1]), 1); const m = N * a / d, s = Math.max(1, Math.ceil((q.k > 4 ? 10 : 12) / m)); N *= s; const c = f.map(x => N * x[0] / x[1]), B = N * last[0] / last[1]; return { N, c:[N].concat(c), blue:B, red:c[q.k - 1] - B };
  }
  /* tab 2: two strips of flips. 0 is heads and 1 is tails; the one that was made up changes too often */
  const FL = t => [...t].map(c => c === "T" ? 1 : 0);
  const L2 = {
    a:[{ A:"HHTHTTTTTHHTHHHTTHTT", B:"HTHTTHTHHTHTHTTHTHHT", made:"B" }, { A:"THTHHTHTTHTHTHHTHTHT", B:"TTHHHHHTHTTTHHTHHHHT", made:"A" }, { A:"HTTTTHHTHHHHTTHTTTHH", B:"THTHTHHTHTTHTHTHHTHT", made:"B" }],
    b:[{ A:"HTHHTHTTHTHTTHHTHTHT", B:"HHHTTHTTTTHTHHHTTTHT", made:"A" }, { A:"TTTHTHHHHTTHHTHTTTHH", B:"THHTHTTHTHTHHTTHTHTH", made:"B" }, { A:"HTTHTHTHHTHTTHTHHTTH", B:"TTHTTTTTHHTHHHTTHTHH", made:"A" }],
    c:[{ A:"HTTHTHHTHTTHTHTHHTTHTHTTHTHHTH", B:"HHTHTTTTHHTTHTHHHHHTTHTTTHTHHT", made:"A" }, { A:"TTHTHHHHTTHTTTTTHHTHHTTHHHTHTT", B:"THTTHTHHTHTHTTHHTHTHTTHTHTHHTH", made:"B" }]
  };
  const NF = { a:20, b:20, c:30 }, PM = { a:.78, b:.7, c:.7 };   /* how many flips, and how often somebody who is making it up changes */
  const mkFair = n => [...Array(n)].map(() => luck() < .5 ? 0 : 1), mkMade = (n, p) => { const S0 = [luck() < .5 ? 0 : 1]; while(S0.length < n) S0.push(luck() < p ? 1 - S0[S0.length - 1] : S0[S0.length - 1]); return S0; }, HTs = S0 => S0.map(v => v ? "T" : "H").join("");
  /* tab 3: what we do, the results somebody has in mind, and the result we want */
  const L3 = {
    a:[{ kd:"c2", w:"one" }, { kd:"raf", n:20, m:1 }, { kd:"sp3", p:[4, 3, 1], w:2 }, { kd:"die", w:"even" }],
    b:[{ kd:"c3", w:"same" }, { kd:"d2", w:"even" }, { kd:"c2", w:"match" }, { kd:"d2", w:"seven" }, { kd:"sp3", p:[4, 2, 2], w:0 }],
    c:[{ kd:"c4", w:"two" }, { kd:"d2", w:"diff1" }, { kd:"c3", w:"more" }, { kd:"d2", w:"dbl" }]
  };
  /* tab 4: which headline, and the crowd behind it: [won with one, won without, didn’t win with one, didn’t win without] */
  const L4 = {
    a:[{ x:"cap", n:[8, 2, 24, 6] }, { x:"bus", n:[6, 4, 9, 21] }, { x:"sock", n:[8, 2, 12, 28] }],
    b:[{ x:"app", n:[18, 6, 54, 18] }, { x:"helm", n:[14, 6, 126, 14] }, { x:"cap", n:[24, 6, 36, 54] }],
    c:[{ x:"helm", n:[35, 15, 665, 85] }, { x:"sock", n:[80, 20, 320, 580] }, { x:"raf", n:[18, 12, 582, 388] }]
  };
  const L5 = { a:[{ c:["a1", "a4", "a3"] }, { c:["a9", "a5", "a6"] }, { c:["a10", "a7", "a11"] }], b:[{ c:["b3", "b7", "b1"] }, { c:["b5", "b4", "b11"] }, { c:["b2", "b6", "b9"] }], c:[{ c:["c4", "c1", "c3"] }, { c:["c7", "c9", "c5"] }, { c:["c6", "c12", "c10"] }] };

  /* ---------------- making more ---------------- */
  function mk1(l){
    for(let i = 0; i < 4000; i++){ const th = pick(l === "a" ? ["coin", "spin", "keep", "keep"] : l === "b" ? ["coin", "spin", "put", "keep", "keep"] : ["coin", "spin", "put", "keep", "keep"]), keep = th === "keep", k = l === "a" ? rnd(3, 4) : l === "b" ? rnd(3, 5) : rnd(4, 6); let r = 1, b = 1; if(th === "spin"){ if(l === "a") r = b = rnd(1, 4); else { r = rnd(1, 4); b = rnd(1, 4); if(r + b < 2) continue; } } else if(th !== "coin"){ r = rnd(keep ? k + 1 : 2, l === "a" ? 6 : l === "b" ? 8 : 10); b = l === "a" && !keep ? r : rnd(2, l === "a" ? 6 : 8); }
      const q = { th, r, b, k, say:pick(["due", "due", "hot", "same"]) }, C = crowd1(q); if(C.N > (l === "a" ? 700 : 1500) || C.blue < 1 || C.red < 1 || !isInt(C.blue) || r + b > 16) continue; if(keep && Math.abs(b / (r + b - k) - b / (r + b)) < .12) continue; return q; }
    return L1[l][0];
  }
  /* an honest pair where the made-up strip shows it: more changes, and no longer run */
  function mk2(l){ const n = NF[l]; for(let i = 0; i < 4000; i++){ const F = mkFair(n), M = mkMade(n, PM[l]); if(chgs(M) - chgs(F) < (l === "a" ? 4 : 3) || maxRun(F) <= maxRun(M) || maxRun(F) < 4 || maxRun(M) > 3) continue; const a = Math.random() < .5; return { A:HTs(a ? M : F), B:HTs(a ? F : M), made:a ? "A" : "B" }; } return L2[l][0]; }
  const W3 = { a:[["c2", "one"], ["c2", "match"], ["die", "even"], ["die", "six"], ["die", "low"], ["raf"], ["sp3"]], b:[["c3", "same"], ["c3", "more"], ["d2", "even"], ["d2", "seven"], ["d2", "dbl"], ["sp3"], ["c2", "one"], ["c2", "match"]], c:[["c4", "two"], ["c4", "same"], ["d2", "diff1"], ["d2", "dbl"], ["d2", "twelve"], ["d2", "seven"], ["c3", "one"], ["c3", "more"]] };
  function mk3(l){ const [kd, w] = pick(W3[l]); if(kd === "raf"){ const n = pick([10, 20, 25, 40, 50]); return { kd, n, m:pick([1, 1, 2]) }; } if(kd === "sp3"){ for(let i = 0; i < 500; i++){ const n = pick([6, 8, 10, 12]), a = rnd(1, n - 2), b = rnd(1, n - a - 1), p = [a, b, n - a - b], j = rnd(0, 2); if(p[j] * 3 === n && Math.random() < .5) continue; if(p.every(v => v === p[0]) && Math.random() < .5) continue; return { kd, p, w:j }; } return { kd, p:[4, 3, 1], w:2 }; } return { kd, w }; }
  function mk4(l){
    const X4 = Object.keys(CTX4); for(let i = 0; i < 9000; i++){ const x = pick(X4), dir = x === "helm" ? "down" : x === "raf" ? pick(["same", "same", "up"]) : pick(["up", "same", "same", "down"]), wn = l === "a" ? 10 : l === "b" ? pick([20, 30, 40]) : pick([50, 100, 200]), f = pick([6, 7, 8, 9]), a = wn * f / 10, b = wn - a, un = l === "a" ? 1 : l === "b" ? 2 : 5, N = l === "a" ? pick([30, 40, 50, 60]) : l === "b" ? pick([80, 100, 120, 150, 160, 200]) : pick([400, 500, 800, 1000]), L = N - wn, c = rnd(1, Math.floor(L / un) - 1) * un, d = L - c; if(d < 1 || x === "raf" && dir === "up" && f > 7) continue;
      const p = rat(a, a + c), z = rat(b, b + d), D = p.v - z.v; if(dir === "same" ? Math.abs(D) > 1e-9 : dir === "up" ? D < (l === "c" ? .06 : .12) : D > (l === "c" ? -.06 : -.1)) continue; if(p.d > (l === "a" ? 12 : 25) || z.d > (l === "a" ? 12 : 25)) continue; return { x, n:[a, b, c, d] }; }
    return L4[l][0];
  }
  function mk5(l){ const D = deckOf(l), g = v => pick(D.filter(c => c.v === v)).id, V = shuffle(["v", "n", "c"]).map(g); return { c:V }; }
  function gen(t, l){ return Object.assign({ tab:t, l }, { 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 }[t](l)); }
  const LISTS = { 1:L1, 2:L2, 3:L3, 4:L4, 5:L5 };
  const listOf = (t, l) => LISTS[t][l].map(w => () => Object.assign({ tab:t, l }, w));

  /* ================= small things every tab uses ================= */
  const idC = k => k < 1 && ST[1] ? ST[1].id : idAt(k), only = t => `<b class="c3">${t}</b>`;
  /* a chance as counted, and its shorter name if it has one: 6/10 = 3/5 */
  const cU2 = (n, d) => { const c = rat(n, d), a = S.set.form === "f" || !ends10(c) ? FR(kn(n), kn(d)) : cH(c); return n === 0 ? "0" : `${a}${S.set.form === "f" && c.d < d ? ` = ${cH(c)}` : ""}`; };
  const TEAM = ["Team Star", "Team Moon"], TMK = ["★", "☾"], tmT = P => `<div class="tiles">${tile(`${TMK[0]} Star`, vs(P[0]), "tm0")}${tile(`${TMK[1]} Moon`, vs(P[1]), "tm1")}</div>`;
  /* the value of a choice (a fraction, a decimal or a percentage), and a question whose choices are all different in value: 6/12 and 1/2 are never both there */
  const valH = h => { const t = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fd">(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "").replace(/,(?=\d{3})/g, "").split("=")[0].trim(); let m = t.match(/^([\d.]+)(%?)\/([\d.]+)%?$/); if(m) return +m[1] / +m[3]; m = t.match(/^([\d.]+)(%?)$/); return m ? +m[1] / (m[2] ? 100 : 1) : null; };
  const askF = (q, L, o) => { const V = []; return askD(q, L.filter(z => { if(!z) return false; const v = valH(z[0]); if(v == null) return true; if(!isFinite(v) || V.some(w => Math.abs(w - v) < 1e-9)) return false; V.push(v); return true; }), o); };
  const Yep = t => `Yes. ${t}`, VW = { v:"Valid", n:"Not valid", c:"Can’t tell" }, VNOTE = "Valid: the maths backs it. Not valid: the maths says no. Can’t tell: we’d need to know more.";
  const SYM = (a, b, v, o) => S.set.sym ? LINE(`P(${a} | ${b}) = ${v}`, o) : null, big = b => b.w > b.h * 1.2 && b.w > G.u * 27;
  const tx = (sp, key, x, y, t, k, c, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:ft(k), c:c || COL.ink, fix:true, own:true, halo:false }, o || {})));
  const fitX = (t, w, k) => Math.min(ft(k), w / Math.max(1e-6, txW(t, 1, "ui")));

  /* ================= tab 1: is it due? ================= */
  /* the words for a coin, a spinner and a bag. A is the one that keeps coming up, and B is the other one */
  const gets = (n, c) => `${kn(n)} get${n === 1 ? "s" : ""} ${c}`;
  const W1 = q => { const c = q.th === "coin", s = q.th === "spin"; return { A:c ? "heads" : "red", As:c ? "heads" : "reds", B:c ? "tails" : "blue", Bs:c ? "tails" : "blues", a1:c ? "a head" : "a red", it:c ? "the coin" : s ? "the spinner" : "the bag", It:c ? "A coin" : s ? "A spinner" : "A bag", go:c ? "flip" : s ? "spin" : "counter", gos:c ? "flips" : s ? "spins" : "counters", did:c ? "flipped" : s ? "spun" : "taken", C:[c ? ["#facc15", "#a16207", "#fef3c7"] : CL.R, c ? ["#94a3b8", "#475569", "#e2e8f0"] : CL.B] }; };
  function claim1(q){
    const w = W1(q), run = `${uw(wN(q.k))} ${w.As} in a row`, K = q.th === "keep", P = q.th === "put"; if(K) return { s:"say", t:{ due:`We’ve kept ${wN(q.k)} ${w.As} from this bag. So ${w.B} is more likely now!`, hot:`We’ve kept ${wN(q.k)} ${w.As} from this bag. ${uw(w.A)} is on a roll, so it’s more likely now!`, same:`We’ve kept ${wN(q.k)} ${w.As} from this bag. That makes no difference to the next one.` }[q.say] };
    const e = P ? `${run}, and they all went back.` : `${run}!`; return { s:"say", t:{ due:`${e} ${uw(w.B)} ${q.th === "coin" ? "is" : "is"} due.`, hot:`${e} ${uw(w.A)} is on a roll, so ${w.A === "heads" ? "heads is" : "it’s"} more likely now.`, same:`${e} That makes no difference to the next one.` }[q.say] };
  }
  function derive1(q){
    const w = W1(q), n = q.r + q.b, keep = q.th === "keep", n1 = keep ? n - q.k : n, C = crowd1(q), up = q.b / n1 > q.b / n + 1e-9 ? "a" : "c", ok = q.own ? null : (keep ? "due" : "same") === q.say, items = bagOf(q.r, q.b);
    /* the parts of a spinner: the colours take turns as far as they can */
    const ord = []; { let a = q.r, b = q.b, e = 0; for(let i = 0; i < n; i++){ e += q.b / n; if(e >= .999 && b > 0 || a === 0){ ord.push("B"); b--; e -= 1; } else { ord.push("R"); a--; } } }
    return { q, w, n, n1, r1:keep ? q.r - q.k : q.r, keep, C, up, ok, cl:q.own ? { s:"say", t:`${keep ? `We’ve kept ${wN(q.k)} ${w.As} from this bag.` : `${uw(wN(q.k))} ${w.As} in a row!`} So what has happened to the chance of ${w.B}?` } : claim1(q), items, ord, p0:rat(q.b, n), p1:rat(q.b, n1), many:`${wN(q.k)} ${w.As} in a row` };
  }
  const pw = (b, k) => { const s = ["", "", "²", "³", "⁴", "⁵", "⁶", "⁷"]; return b + s[k]; };
  function steps1(add0, q, R){
    const add = mixAdd(add0, q), w = R.w, C = R.C, k = q.k, m = C.c[k], K = R.keep, X = { a:"more likely", b:"less likely", c:"just the same" }, bag = q.th === "keep" || q.th === "put", what = bag ? "next one" : `next ${w.go}`;
    add("call", uw(R.many), K ? "And nobody put them back." : q.th === "put" ? `Each ${w.go} went back in the bag.` : `${w.It} has just done this.`, { dur:900, ask:{ q:`Is ${w.B} more likely ${bag ? "next" : `on the ${what}`} than it was at the start?`, opts:[["a", "More likely"], ["b", "Less likely"], ["c", "Just the same"]], ok:R.up, hold:true, keep:true, words:X } });
    add("st", "At the start", bag ? `The full bag: ${q.r} ${q.r === 1 ? w.A : w.As} and ${q.b} ${q.b === 1 ? w.B : w.Bs}.` : q.th === "coin" ? "Before the first flip." : `Before the first spin. The spinner has ${R.n} equal parts.`, { dur:500, ask:askF(`What was the chance of ${w.B} at the start?`, [[cU2(q.b, R.n), Yes(q.th === "coin" ? "one of the two sides." : `${q.b} of the ${R.n} ${bag ? "counters" : "parts"}.`)], [cU2(q.r, R.n), `That is the chance of ${w.A}.`], q.th === "coin" ? [cU2(1, 3), "There are two sides, and they are just as likely as each other."] : q.b < q.r ? [FR(q.b, q.r), `That compares ${w.Bs} with ${w.As}. A chance compares them with everything.`] : null, [cU2(1, R.n), q.th === "coin" ? "Count the sides." : `Count the ${w.B} ones: there ${q.b === 1 ? "is only 1" : `are ${q.b}`}.`], q.th === "coin" ? [cU2(1, 4), "There are only two sides."] : [cU2(q.b, R.n + 1), "Count them again."], q.th === "coin" ? null : [cU2(q.b, R.n + 2), "Count them again."]]), w:[SENT(`The chance of ${w.B} at the start:`, { gate:"st" }), LINE(cU2(q.b, R.n), { gate:"st" })] });
    add("chg", "What has changed?", K ? `Look in the bag: ${wN(k)} ${w.As} have gone.` : `Look at ${w.it}.`, { dur:900, ask:askD(`What is different about ${w.it} now?`, K ? [[`There are fewer ${w.As} in it`, Yes(`${R.r1} ${R.r1 === 1 ? w.a1.slice(2) : w.As} and ${q.b} ${q.b === 1 ? w.B : w.Bs} are left.`)], ["Nothing has changed", `Somebody kept ${wN(k)} counters. Look in the bag.`], [`It owes us a ${w.B}`, "A bag can’t owe anybody anything. Look at what is left in it."]] : [["Nothing has changed", Yes(`${w.it} doesn’t remember.`)], [q.th === "coin" ? `It owes us a ${w.B.slice(0, -1)}` : `It owes us a ${w.B}`, `${uw(w.it)} can’t owe anybody anything. Is it any different?`], [`${uw(w.A)} is being used up`, q.th === "put" ? "Every counter went back." : q.th === "coin" ? "The coin still has one side of each." : `Every part is still there.`]]), w:[SENT(K ? `Now there are ${R.r1} ${R.r1 === 1 ? w.a1.slice(2) : w.As} and ${q.b} ${q.b === 1 ? w.B : w.Bs}: ${R.n1} counters.` : `${uw(w.it)} is just as it was before.`, { gate:"chg" })] });
    add("now", "The chance now", K ? "Count what is left." : "The same as ever?", { dur:500, back:calledBack("call", X, R.up), tipNow:() => told("now") ? `${{ a:"More likely.", c:"Just the same." }[R.up]}${verdict("call", X, R.up)}` : K ? "Count what is left." : `${uw(w.it)} hasn’t changed.`, tip:`Just the same. You said ${X.a}. Look again.`, ask:askF(`What is the chance of ${w.B} now, ${only("given")} ${R.many}?`, [[cU2(q.b, R.n1), Yes(K ? `${q.b} of the ${R.n1} that are left.` : "it’s what it was at the start.")], K ? [cU2(q.b, R.n), "That was at the start, with a full bag."] : [cU2(q.b + R.n, R.n * 2), `That would be more than at the start. ${uw(w.it)} hasn’t changed.`], K ? [cU2(R.r1, R.n1), `That is the chance of ${w.A}.`] : [cU2(q.b, R.n * 2), `That would be less than at the start. ${uw(w.it)} hasn’t changed.`], K ? [cU2(q.b, R.n1 + 1), `Count what is left: ${R.r1} ${R.r1 === 1 ? "red" : "reds"} and ${q.b} blues.`] : null]), w:[SENT(`The chance of ${w.B}, ${only("given")} ${R.many}:`, { gate:"now" }), LINE(cU2(q.b, R.n1), { gate:"now" }), SYM(w.B, `${wN(k)} ${w.As}`, cU2(q.b, R.n1), { gate:"now" })].filter(Boolean) });
    const pr = []; for(let i = 0; i < k; i++) pr.push(K ? cH(rat(q.r - i, R.n - i)) : cH(rat(q.r, R.n)));
    add("fun", "Test it with a crowd", `Picture ${kn(C.N)} people. ${K ? `Each has a bag like this, and keeps ${wN(k + 1)} counters` : `Each has ${wN(k + 1)} ${bag ? "goes, and puts each counter back" : w.gos}`}.`, { dur:900 + 260 * k, ask:askZ(`How many of them would we expect to start with ${R.many}?`, [[m, Yes(K ? "the share is a little smaller each time." : `the same share is still in after every ${bag ? "go" : w.go}.`)], [C.c[k - 1], `That is after ${wN(k - 1)}. There is one more to go.`], [C.c[1], `That is after just one ${w.go}.`], [Math.round(C.N / k), "Take the share of the people who are still in, again and again."], [m * 2, "Take the share of the people who are still in, again and again."], [Math.round(m / 2), "Work it out one go at a time."]], v => kn(v), { ms:900 }), w:[SENT(`Still in after ${wN(k)}:`, { gate:"fun" }), LINE(`${kn(C.N)} × ${k > 4 || !K && k > 3 ? pr[0] + (K ? ` × ${pr[1]} × … × ${pr[k - 1]}` : ` × ${pr[0]} × … × ${pr[0]}`) : pr.join(" × ")} = ${kn(m)}`, { gate:"fun" })] });
    const wr = K ? [[Math.round(m * q.b / R.n), `That uses the chance at the start. ${uw(wN(k))} ${w.As} have gone.`], [C.red, `That is how many would get ${w.A}.`]] : [[Math.min(m - 1, Math.round(m * (q.b / R.n + 1) / 2)), `That’s what ‘due’ would look like. But ${w.it} is the same for them as for everybody else.`], [Math.max(1, Math.round(m * q.b / R.n / 2)), `Less than at the start? ${uw(w.it)} is the same for them as for everybody else.`]];
    add("split", "Now the next one", `Only these ${kn(m)} people count now: they all have ${R.many}.`, { dur:1100, ask:askZ(`How many of the ${kn(m)} would we expect to get ${w.B} next?`, [[C.blue, Yes(`${cH(rat(q.b, R.n1))} of ${kn(m)}.`)], ...wr, [m, `Everybody? ${uw(w.A)} can still happen.`]], v => kn(v), { ms:1200 }), w:[SENT(`${uw(only("Only these"))} ${kn(m)} count: ${gets(C.blue, w.B)} and ${gets(C.red, w.A)}.`, { gate:"split" })] });
    if(q.l !== "a" && !K){ const a = Math.pow(q.r, k + 1), b = Math.pow(R.n, k + 1), P = rat(a, b); add("rare", "But isn’t it rare?", `${uw(wN(k + 1))} ${w.As} in a row: before the first ${w.go}, that has a chance of ${cT(P, "f").replace("/", " in ")}.`, { dur:500, ask:askF(`We already have ${wN(k)}. What is the chance that the next one is ${w.A} too?`, [[cU2(q.r, R.n), Yes(`the first ${wN(k)} have already happened. Only one ${w.go} is left.`)], [cH(P, "f"), `That is the chance of all ${wN(k + 1)}, before the first ${w.go}. ${uw(wN(k))} of them have happened.`], [cH(rat(Math.pow(q.r, k), Math.pow(R.n, k)), "f"), `That is the chance of the ${wN(k)} that we already have.`]]), w:[SENT(`Rare at the start: ${cH(P, "f")}. ${uw(only("Given"))} the first ${wN(k)}: ${cH(rat(q.r, R.n))}.`, { gate:"rare" })] }); }
    add("dep", "Does it remember?", K ? "Each counter that is kept changes the bag." : `Every ${bag ? "go" : w.go} starts afresh.`, { dur:500, ask:askD(`So one ${bag ? "counter" : w.go} and the next are…`, K ? [["Dependent: it remembers", Yes("what came out changes the chance of what comes next.")], ["Independent: it doesn’t remember", "The chance changed. Look at what is left in the bag."], ["Mutually exclusive: they can’t both happen", `They can. We got ${wN(k)} ${w.As}, one after another.`]] : [["Independent: it doesn’t remember", Yes("knowing what came before doesn’t change the chance.")], ["Dependent: it remembers", `The chance of ${w.B} is ${cH(R.p0)} at the start, and ${cH(R.p1)} now.`], ["Mutually exclusive: they can’t both happen", `They can: ${w.a1}, and then another one.`]]), w:[SENT(K ? `${only("Dependent")}: the chance goes from ${cH(R.p0)} to ${cH(R.p1)}.` : `${only("Independent")}: the chance of ${w.B} is ${cH(R.p1)}, whatever came before.`, { gate:"dep", ans:!!q.own })] });
    if(!q.own) add("so", "So, is the claim valid?", `‘${R.cl.t}’`, { dur:500, ask:askD("Which reply is right?", R.ok ? [[`Valid. ${K ? `There are fewer ${w.As} left` : `${uw(w.it)} doesn’t remember`}`, Yes(K ? `${w.B} has gone up from ${cH(R.p0)} to ${cH(R.p1)}.` : `the chance of ${w.B} is still ${cH(R.p1)}.`)], [K ? `Not valid. Bags don’t remember` : `Not valid. ${uw(w.B)} has to come soon`, K ? "This one does, because nobody put the counters back." : `It might, or it might not. The chance on each ${w.go} is ${cH(R.p1)}.`], [`Can’t tell. We’d need more goes`, `We know what is ${K ? "in the bag" : q.th === "coin" ? "on the coin" : q.th === "spin" ? "on the spinner" : "in the bag"}, so we can work it out.`]] : [[`Not valid. ${K ? `The bag has changed` : `${uw(w.it)} doesn’t remember`}`, Yes(K ? `there are fewer ${w.As}, so ${w.B} is more likely: ${cH(R.p1)}, up from ${cH(R.p0)}.` : `the chance of ${w.B} is still ${cH(R.p1)}, and the chance of ${w.A} is still ${cH(rat(R.r1, R.n1))}.`)], [`Valid. ${q.say === "due" ? `${uw(w.B)} has to come soon` : q.say === "hot" ? `${uw(w.A)} keeps coming up` : "Every go is the same"}`, K ? "Look in the bag. Is it the same as at the start?" : `Look at ${w.it}. Has it changed?`], [`Can’t tell. We’d need more goes`, `We know what is ${q.th === "coin" ? "on the coin" : q.th === "spin" ? "on the spinner" : "in the bag"}, so we can work it out.`]]), w:[SENT(R.ok ? "The claim is valid." : "The claim is not valid.", { gate:"so", ans:true })] });
    add("live", "Explore", "A new bag each time. What is more likely next?", liveD());
  }
  /* ---------------- which is more likely next? ---------------- */
  const newB1 = () => { const l = S.set.lvl, r = rnd(4, l === "a" ? 6 : 8), b = l === "a" ? r : rnd(4, 8); return { r, b, r0:r, b0:b, out:[], call:null, was:null }; };
  const live1 = () => ({ P:{}, md:"a", keep:true, bg:newB1(), n:0, ok:0, k:3, tr:null }), best1 = g => g.r === g.b ? "c" : g.r > g.b ? "a" : "b";
  const over1 = g => g.out.length >= 8 || g.r === 0 || g.b === 0;
  function live1Card(){
    const L = needLive(), g = L.bg, sg = `<div class="seg2 tw">${[["a", "What’s next?"], ["b", "Test the claim"]].map(([v, t]) => `<button type="button" class="ovChip${L.md === v ? " on" : ""}" data-act="md1" data-v="${v}" aria-pressed="${L.md === v}">${t}</button>`).join("")}</div>`, kp = `<div class="seg2 tw">${[[1, "Keep them"], [0, "Put them back"]].map(([v, t]) => `<button type="button" class="ovChip${+L.keep === v ? " on" : ""}" data-act="kp1" data-v="${v}" aria-pressed="${+L.keep === v}">${t}</button>`).join("")}</div>`;
    if(L.md === "b"){ const t = L.tr; return `${sg}${kp}${stepr("k1", "Reds in a row", L.k, L.k <= 1, L.k >= 4)}${t ? vsay(t.m ? `${kn(t.m)} of the ${kn(t.N)} people got ${wN(t.k)} red${t.k === 1 ? "" : "s in a row"}. ${kn(t.b)} of those got blue next: ${p1c(rat(t.b, t.m))}.` : `Nobody got ${wN(t.k)} reds in a row. Try again.`) : vsay(`The bag has ${g.r0} reds and ${g.b0} blues. After ${wN(L.k)} red${L.k === 1 ? "" : "s"}, is blue more likely?`)}<div class="ovBtns">${chip("tr1", 1000, "1,000 people", " go")}${chip("nb1", 1, "New bag")}</div>`; }
    const T = `<div class="tiles">${tile("Better calls", `${L.ok} of ${L.n}`)}${tile("Out so far", g.out.length)}</div>`;
    if(g.call != null){ const z = g.was, B = best1(z), nm = { a:"red", b:"blue", c:"no difference" }, say = B === "c" ? `${z.r} reds and ${z.b} blues: they were just as likely.` : `${z.r} red${z.r === 1 ? "" : "s"} and ${z.b} blue${z.b === 1 ? "" : "s"}: ${nm[B]} was more likely.`; return `${sg}${kp}${T}${vsay(`It’s ${g.out[g.out.length - 1] ? "blue" : "red"}. ${say} ${g.call === B ? "Good call." : `You said ${nm[g.call]}.`}`, g.call === B ? "good" : "bad")}<div class="ovBtns">${over1(g) ? chip("nb1", 1, "New bag", " go") : chip("nx1", 1, "Next one", " go")}</div>`; }
    return `${sg}${kp}${T}${vsay(g.out.length ? `${L.keep ? "They were kept" : "They all went back"}. Which is more likely next?` : `${g.r0} reds and ${g.b0} blues. Which is more likely?`)}<div class="seg2">${chip("cl1", "a", "Red")}${chip("cl1", "b", "Blue")}${chip("cl1", "c", "Neither")}</div>`;
  }
  const ACT1 = {
    md1:(L, v) => { L.md = v; L.tr = null; }, kp1:(L, v) => { if(+L.keep === +v) return; L.keep = !!+v; L.tr = null; const g = L.bg; Object.assign(g, { r:g.r0, b:g.b0, out:[], call:null, was:null }); }, k1:(L, d) => { L.k = clamp(L.k + +d, 1, 4); L.tr = null; },
    cl1:(L, v) => { const g = L.bg; if(g.call != null || over1(g)) return; g.call = v; g.was = { r:g.r, b:g.b }; L.n++; if(best1(g) === v) L.ok++; const c = luck() * (g.r + g.b) < g.r ? 0 : 1; g.out.push(c); if(L.keep){ if(c) g.b--; else g.r--; } goRun("dr1", 0, 1, { one:900 }); },
    nx1:L => { L.bg.call = null; }, nb1:L => { L.bg = newB1(); L.tr = null; },
    tr1:L => { const g = L.bg, N = 1000; let m = 0, b = 0, f = 0; for(let i = 0; i < N; i++){ let r = g.r0, z = g.b0, ok = true; for(let j = 0; j < L.k; j++){ const red = luck() * (r + z) < r; if(j === 0 && !red) f++; if(!red){ ok = false; break; } if(L.keep) r--; } if(!ok) continue; m++; if(luck() * (r + z) >= r) b++; } L.tr = { N, m, b, k:L.k, f }; goRun("tr1", 0, 1, { one:1300 }); }
  };
  const HAND1 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  /* the coin, the spinner or the bag, as big as it can be. gone: how many reds have been kept, t from 0 to 1 while they go */
  function thing1(sp, key, b, R, o){
    const u = G.u, q = R.q, s = Math.min(b.w, b.h), x = b.x + b.w / 2, y = b.y + b.h / 2; o = o || {}; if(q.th === "coin"){ const r = Math.min(s * .36, u * 4.6), d = Math.min(r * 1.12, b.w / 4.2); sp.push(rawS(key, coinH(x - d, y, Math.min(r, d * .94), "H") + coinH(x + d, y, Math.min(r, d * .94), "T"), { z:1 })); return; }
    if(q.th === "spin"){ const r = Math.min(s * .48, u * 7); sp.push(rawS(key, spinH(x, y, r, R.ord.map(c => c), R.ord.map(c => c === "R" ? "#fca5a5" : "#93c5fd"), null) + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .09)}" fill="#0f172a"/>`, { z:1 })); return; }
    const h = Math.min(b.h, b.w * 1.05, u * 16), w = Math.min(b.w, h * 1.05); bagS(sp, key, { x:x - w / 2, y:y - h / 2, w, h }, R.items.map((t, i) => o.gone && i < o.gone ? (o.t == null || o.t >= 1 ? Object.assign({ out:true }, t) : Object.assign({}, t, { o:1 - o.t * .85 })) : t), "bag", { n:R.items.length });
  }
  function bag1(sp, key, b, g){ const u = G.u, h = Math.min(b.h, b.w * 1.05, u * 15), w = Math.min(b.w, h * 1.05), L = [...Array(g.r0).keys()].map(i => i < g.r0 - g.r ? { c:"R", out:true } : { c:"R" }).concat([...Array(g.b0).keys()].map(i => i < g.b0 - g.b ? { c:"B", out:true } : { c:"B" })); bagS(sp, key, { x:b.x + (b.w - w) / 2, y:b.y + (b.h - h) / 2, w, h }, L, "bag", {}); }
  function scene1(k){
    const sp = [], u = G.u, R = S.R, q = S.q, w = R.w; if(G.card){ const n = q.k + 1, p = Math.min(G.W * .9 / n, G.H * .62, 62), x0 = G.W / 2 - (n - 1) / 2 * p, y = G.H / 2; let s = ""; for(let i = 0; i < q.k; i++) s += faceR(q.th === "coin" ? "coin" : "red", x0 + i * p, y, p * .86, 0); s += `<circle cx="${f1(x0 + q.k * p)}" cy="${f1(y)}" r="${f1(p * .41)}" fill="#fff" stroke="#7c3aed" stroke-width="3" stroke-dasharray="6 5"/>${oneText(x0 + q.k * p, y + p * .2, "?", p * .56, "middle", "ui", "#7c3aed", 1, false)}`; sp.push(rawS("m", s, { z:1 })); return sp; }
    const b = roomK(k), id = idC(k), L = needLive();
    if(id === "live"){
      const H = bubH(b), fb = { x:b.x, y:b.y + H + u * .4, w:b.w, h:b.h - H - u * .5 }, g = L.bg, run = k === S.step ? runOf("dr1") : null, t1 = run ? clamp(run.t / run.len, 0, 1) : 1, z = t1 < 1 ? Object.assign({}, g, g.was) : g;
      if(L.md === "b"){ const t = L.tr, r2 = k === S.step ? runOf("tr1") : null, e = r2 ? clamp(r2.t / r2.len, 0, 1) : 1; bubS(sp, "b", b, t ? `Was blue due, after ${wN(t.k)} red${t.k === 1 ? "" : "s"}?` : "Is blue due? Let’s find out."); if(!t){ bag1(sp, "g", fb, Object.assign({}, g, { r:g.r0, b:g.b0 })); return sp; } const bl = ["#93c5fd", "#1e40af"], P = rowsP(fb, [{ lab:`The first counter: ${kn(t.N)} people`, k:t.N - t.f, n:t.N, yes:"get blue", no:"get red", f:bl, g:"#fee2e2" }, { lab:`After ${wN(t.k)} red${t.k === 1 ? "" : "s"}: only these ${kn(t.m)} people`, k:t.b, n:Math.max(1, t.m), yes:"get blue", no:"get red", f:bl, g:"#fee2e2" }]); rowsS(sp, "r", P, { t:e }); return sp; }
      bubS(sp, "b", b, "Which is more likely next: red, or blue?"); const wd = big(fb), hg = Math.min(fb.h * .68, u * 16), a = wd ? { x:fb.x, y:fb.y, w:fb.w * .44, h:fb.h } : { x:fb.x, y:fb.y, w:fb.w, h:hg }, c = wd ? { x:fb.x + fb.w * .48, y:fb.y, w:fb.w * .5, h:fb.h } : { x:fb.x, y:fb.y + hg + u * .4, w:fb.w, h:fb.h - hg - u * .6 }; bag1(sp, "g", a, z); const F = stripP(c, 8, { max:4 }); let s = ""; for(let i = g.out.length; i < 8; i++){ const [x, y] = F.at(i); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(F.p * .4)}" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="4 4"/>`; } sp.push(rawS("e", s, { z:0 })); stripS(sp, "s", F, g.out, { kind:"red", n:t1 < 1 ? g.out.length - 1 + t1 : g.out.length }); return sp;
    }
    const P = clmP(b, R.cl), fb = clmB(b, P), g = i => got(k, i); clmS(sp, "cl", P, q.own ? {} : { st:g("so") > 0 ? { v:R.ok ? "v" : "n", t:g("so") } : null });
    if(id === "fun" || id === "split" || id === "rare" || id === "dep" || id === "so"){
      const F = funP(fb, q.k), C = R.C, tt = id === "fun" ? g("fun") * (q.k + .001) : 1e3, z = id === "fun" ? 0 : id === "split" ? seg(G.e, .15, .95) : 1, s = id === "fun" ? 0 : id === "split" ? g("split") : 1; if(id === "fun") sp.push(rawS("f0", `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w)}" height="${f1(F.h - 3)}" fill="#fff" stroke="#475569" stroke-width="2"/>`, { z:0, o:1 })); if(id === "fun" && tt < .02) tx(sp, "f1", F.x + F.w / 2, F.y + F.h / 2 + ft(1.05) * .3, `${kn(C.N)} people`, 1.05, COL.ink);
      const sh = F.l < u * 5, nm = i => sh ? ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th"][i] : `${["1st", "2nd", "3rd", "4th", "5th", "6th", "7th"][i]} ${q.th === "coin" ? "flip" : q.th === "spin" ? "spin" : "go"}`; funS(sp, "f", F, { N:C.c, last:[C.red, C.blue], t:tt, z, s, w:[`${C.red === 1 ? "gets" : "get"} ${w.A}`, `${C.blue === 1 ? "gets" : "get"} ${w.B}`], c:R.w.C, lab:nm, nx:nm(q.k) }); return sp;
    }
    const H = chH(), up = fb.w < u * 26, wd = big(fb) || fb.w > (fb.h - H) * 1.5, top = up ? u * 1.7 : u * .4, a = { x:fb.x, y:fb.y, w:fb.w, h:fb.h - H - top }, hA = Math.min(a.h * .66, u * 15), hB = Math.min(a.h - hA, u * 6.2), A = wd ? { x:a.x, y:a.y, w:a.w * .42, h:a.h } : { x:a.x, y:a.y, w:a.w, h:hA }, B = wd ? { x:a.x + a.w * .45, y:a.y, w:a.w * .54, h:a.h } : { x:a.x, y:a.y + hA, w:a.w, h:hB }, lb = { x:fb.x, y:wd ? fb.y + fb.h - H : Math.min(fb.y + fb.h - H, B.y + B.h + top), w:fb.w, h:H };
    thing1(sp, "g", A, R, R.keep && id !== "st" ? { gone:q.k, t:id === "chg" ? 1 : id === "call" ? G.e : 1 } : {});
    const n = q.k + 1, F = stripP({ x:B.x, y:B.y + u * .4, w:B.w, h:B.h - u * 1.2 }, n, { max:4.6 }), on = id === "st" ? 0 : id === "call" ? clamp(G.e * q.k * 1.15, 0, q.k) : id === "chg" ? clamp(seg(G.e, 0, .6) * q.k, 0, q.k) : q.k, [qx0, qy] = F.at(id === "st" ? 0 : q.k); stripS(sp, "s", F, Array(q.k).fill(0), { kind:q.th === "coin" ? "coin" : "red", n:on }); const qo = id === "st" ? 1 : seg(on, q.k - .3, q.k); if(qo > 0) sp.push(rawS("q", `<circle cx="${f1(qx0)}" cy="${f1(qy)}" r="${f1(F.p * .42)}" fill="#fff" stroke="#7c3aed" stroke-width="3" stroke-dasharray="6 5"/>${oneText(qx0, qy + F.p * .2, "?", F.p * .56, "middle", "ui", "#7c3aed", 1, false)}`, { z:1, o:qo })); if(R.keep && id !== "st" && F.rows === 1) tx(sp, "kp", F.x + F.p * q.k / 2, F.y + F.h + ft(1) * .7, "kept", 1, COL.muted);
    const M = [], v0 = { n:q.b, d:R.n, v:R.p0.v }; if(id === "st") M.push(Object.assign({ o:g("st") }, v0)); else if(id === "call") M.length = 0; else if(id === "chg") M.push(Object.assign({ o:1 }, v0)); else { const e = g("now"); M.push(Object.assign({ o:1, old:1, k:"o" }, v0), { n:q.b, d:R.n1, v:lerp(R.p0.v, R.p1.v, e), o:e > 0 ? 1 : 0, vo:seg(e, .7, 1) }); }
    if(id !== "call") chLine(sp, "ch", lb, `Chance of ${w.B}`, M, up); return sp;
  }

  /* ================= tab 2: made up? ================= */
  const abc2 = n => n - 1, half2 = n => { const a = (n - 1) / 2; return isInt(a) ? String(a) : `${Math.floor(a)} or ${Math.ceil(a)}`; };
  const pCh = (n, s) => atLeast(n - 1, .5, s);   /* the chance that a real strip of n flips changes s times or more */
  const farP = p => p >= .1 ? `About ${Math.round(p * 100)} in 100` : p >= .01 ? `Only about ${Math.round(p * 100)} in 100` : "Fewer than 1 in 100";
  function derive2(q){
    const A = FL(q.A), B = FL(q.B), n = A.length, z = S0 => ({ S:S0, r:maxRun(S0), c:chgs(S0) }), a = z(A), b = z(B), M = q.made === "A" ? a : b, F = q.made === "A" ? b : a, look = a.c > b.c ? "A" : "B", D = []; for(let m = 1; m <= n; m++) D.push(runLe(n, m) - runLe(n, m - 1)); const g4 = 1 - runLe(n, 3);
    return { q, n, a, b, M, F, look, D, g4, pM:pCh(n, Math.max(a.c, b.c)), top:Math.max(a.c, b.c), low:Math.min(a.c, b.c), oth:look === "A" ? "B" : "A" };
  }
  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { a, b, n } = R, X = { a:"strip A", b:"strip B" }, ok = R.look === "A" ? "a" : "b", own = !!q.own, N4 = Math.round(R.g4 * 1000), rd = v => Math.round(v / 10) * 10;
    add("call", "Spot the made-up one", own ? "Strip A is yours. A coin made strip B. Would you be caught?" : `One of these is ${n} real flips. Somebody made the other one up.`, { dur:1100, ask:{ q:own ? "If you didn’t know, which one would you say was made up?" : "Which one was made up?", opts:[["a", "Strip A"], ["b", "Strip B"]], ok, hold:true, keep:true, words:X } });
    const o1 = (x, y) => `A: ${x}, and B: ${y}`; add("run", "The longest run", "A run is the same result, again and again.", { dur:500, ask:askD("How long is the longest run in each strip?", [[o1(a.r, b.r), Yes("count the most in a row.")], a.r === b.r ? [o1(a.r + 1, b.r), "Count A again."] : [o1(b.r, a.r), "It’s the other way round. Look again."], [o1(a.r + 1, b.r + 1), "Count the biggest group in each one."], [o1(Math.max(1, a.r - 1), b.r), "Look for a longer one in A."]]), w:[SENT(`Longest run: ${a.r} in A, and ${b.r} in B.`, { gate:"run" })] });
    add("sw", "How often does it change?", `${n} flips have ${n - 1} places where the result could change.`, { dur:500, ask:askD("About how many changes would you expect from a real coin?", [[half2(n), Yes(`half of ${n - 1}. The next flip is just as likely to be the same as to be different.`)], [String(n - 1), "That would be H T H T H T, all the way along."], [String(Math.round((n - 1) / 4)), `The next flip is different half of the time. That’s half of ${n - 1}.`], [String(n / 2 * 1.5), "That would be more than half of the time."]]), w:[SENT(`A real coin changes about half of the time: about ${half2(n)} of the ${n - 1}.`, { gate:"sw" }), SENT(`Changes: ${a.c} in A, and ${b.c} in B.`, { gate:"sw" })] });
    add("thou", "1,000 real strips", "Real coins have longer runs than most people expect.", { dur:700, ask:askZ(`1,000 people flip a real coin ${n} times. How many of them would you expect to get a run of 4 or more?`, [[rd(N4), Yes(`about ${Math.round(R.g4 * 100)}% of real strips have one.`)], [rd(N4 / 3), "It’s more than that. Runs of 4 aren’t rare."], [rd(N4 / 20) || 10, "It’s far more than that. Runs of 4 aren’t rare."]], v => `About ${kn(v)}`, { ms:1800 }), w:[SENT(`A run of 4 or more: about ${kn(rd(N4))} of 1,000 real strips.`, { gate:"thou" })] });
    add("who", "So which one was made up?", `Look at the changes: ${a.c} in A, and ${b.c} in B.`, { dur:500, back:calledBack("call", X, ok), tipNow:() => `Changes: ${a.c} in A, and ${b.c} in B.${verdict("call", X, ok)}`, tip:`Changes: ${a.c} in A, and ${b.c} in B. You said strip A. Look again.`, ask:askD("Which strip looks made up?", [[`Strip ${R.look}: it changes too often`, Yes(`${R.top} changes. ${farP(R.pM)} real strips change that often.`)], [`Strip ${R.oth}: ${(R.oth === "A" ? a : b).r >= 4 ? `no real coin has a run of ${(R.oth === "A" ? a : b).r}` : "it changes too little"}`, (R.oth === "A" ? a : b).r >= 4 ? "Most real strips have a run of 4 or more." : `${R.low} changes. That is close to the ${half2(n)} we expect.`], ["Neither: they look the same", "Compare the two numbers of changes."]]), w:[SENT(`${own ? "The better call" : "Made up"}: strip ${R.look}. ${farP(R.pM)} real strips change ${R.top} times or more.`, { gate:"who" }), own ? SENT(R.look === "A" ? "Strip A was yours: it would have been caught." : "Strip A was yours. You would have got away with it!", { gate:"who" }) : null].filter(Boolean) });
    add("sure", "Are we certain?", own ? "What do the numbers tell us?" : "What if we didn’t know?", { dur:500, ask:askD(`Could a real coin have made strip ${R.look}?`, [["Yes, but it would be unusual", Yes("the numbers make one more likely. They don’t prove it.")], ["No, that proves it was made up", `${farP(R.pM)} real strips change that often. That isn’t none.`], ["Yes, and every strip looks just as real", `Most real strips don’t change ${R.top} times.`]]), w:[SENT("We can say what is more likely. We can’t be certain.", { gate:"sure", ans:q.l === "a" || own })] });
    if(q.l !== "a" && !own) add("same", "One exact strip", "HHHHHH, or HTTHTH? In exactly that order.", { dur:500, ask:askD("Six flips. Which of these is more likely?", [["Neither: they have the same chance", Yes(`each one is 1 exact order of the 64, so 1 in 64.`)], ["HTTHTH: it looks more like a real coin", "Lots of mixed-up strips look like that. But only one is exactly H T T H T H."], ["HHHHHH: heads is on a roll", "The coin doesn’t remember."]]), w:[SENT(`Any exact order of six flips: ${cH(rat(1, 64), "f")}. There are just more orders that look mixed up.`, { gate:"same", ans:true })] });
    add("live", "Explore", "Spot more of them, or make one up yourself.", liveD());
  }
  /* ---------------- spot it, or make one up ---------------- */
  const nw2 = l => { for(let i = 0; i < 300; i++){ const n = 20, F = mkFair(n), M = mkMade(n, PM[l]), a = luck() < .5; if(chgs(F) !== chgs(M)) return { A:a ? M : F, B:a ? F : M, made:a ? "A" : "B" }; } return { A:FL(L2.a[0].A), B:FL(L2.a[0].B), made:"B" }; };
  const live2 = () => ({ P:{}, md:"a", g:nw2(S.set.lvl), call:null, n:0, bt:0, ok:0, my:[], tst:false });
  const better2 = g => chgs(g.A) > chgs(g.B) ? "A" : "B";
  function live2Card(){
    const L = needLive(), sg = `<div class="seg2 tw">${[["a", "Spot it"], ["b", "Make one up"]].map(([v, t]) => `<button type="button" class="ovChip${L.md === v ? " on" : ""}" data-act="md2" data-v="${v}" aria-pressed="${L.md === v}">${t}</button>`).join("")}</div>`;
    if(L.md === "a"){ const g = L.g, T = `<div class="tiles">${tile("Better calls", `${L.bt} of ${L.n}`)}${tile("Right", L.ok)}</div>`; if(L.call == null) return `${sg}${T}${vsay("One is real, and one was made up. Which one was made up?")}<div class="two2">${chip("cl2", "A", "Strip A", " go")}${chip("cl2", "B", "Strip B", " go")}</div>`; const B = better2(g), ok = L.call === g.made; return `${sg}${T}${vsay(`It was strip ${g.made}. Changes: ${chgs(g.A)} in A, and ${chgs(g.B)} in B. ${L.call === B ? ok ? "The better call, and it was right." : "That was the better call. This time the real one changed more." : ok ? "Lucky! The other one changes more." : `Strip ${B} changes more, so that was the better call.`}`, L.call === B ? "good" : "bad")}<div class="ovBtns">${chip("nx2", 1, "Two more", " go")}</div>`; }
    const n = L.my.length; if(n < 20 || !L.tst) return `${sg}${vsay(n ? `${n} of 20. ${n < 20 ? "Keep going, as if you were flipping a coin." : "Now test it."}` : "Don’t flip a coin: make it up. Press H or T, 20 times.")}<div class="mk20">${chip("hd2", 0, "H", " go", n >= 20)}${chip("hd2", 1, "T", " go", n >= 20)}</div><div class="ovBtns">${chip("un2", 1, "Undo", "", !n)}${chip("ts2", 1, "Test it", " go", n < 20)}</div>`;
    const r = maxRun(L.my), c = chgs(L.my), pc = pCh(20, c), pr = runLe(20, r), hi = c > 9.5; return `${sg}${vsay(`You changed ${c} times. A real coin changes 9 or 10 times, on average. ${hi ? `${farP(pc)} real strips change that often.` : `${farP(1 - pCh(20, c + 1))} real strips change that seldom.`}`, hi && pc < .1 || !hi && 1 - pCh(20, c + 1) < .1 ? "bad" : "good")}${vsay(`Your longest run: ${r}. ${farP(pr)} real strips have nothing longer.`, pr < .1 ? "bad" : "good")}<div class="ovBtns">${chip("cr2", 1, "Make another one", " go")}</div>`;
  }
  const ACT2 = { md2:(L, v) => { L.md = v; }, cl2:(L, v) => { if(L.call != null) return; L.call = v; L.n++; if(better2(L.g) === v) L.bt++; if(L.g.made === v) L.ok++; goRun("rv2", 0, 1, { one:900 }); }, nx2:L => { L.g = nw2(S.set.lvl); L.call = null; goRun("in2", 0, 1, { one:900 }); }, hd2:(L, v) => { if(L.my.length < 20){ L.my.push(+v); L.tst = false; } }, un2:L => { L.my.pop(); L.tst = false; }, ts2:L => { if(L.my.length < 20) return; L.tst = true; goRun("rv2", 0, 1, { one:900 }); }, cr2:L => { L.my = []; L.tst = false; } };
  const HAND2 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  /* one strip with its name, and what we found in it. r: the longest run, c: the changes, both from 0 to 1 */
  function row2(sp, key, b, nm, Z, o){
    const u = G.u, l = u * 2.6, inf = u * 2, F = stripP({ x:b.x + l, y:b.y + u * .1, w:b.w - l - u * .4, h:b.h - inf - u * .1 }, o.n || Z.S.length, { max:3.2 }), my = F.y + F.h / 2; sp.push(rawS(key + "n", `<circle cx="${f1(b.x + u * 1.1)}" cy="${f1(my)}" r="${f1(u * 1.05)}" fill="${o.on ? "#fee2e2" : "#ede9fe"}" stroke="${o.on ? "#b91c1c" : "#7c3aed"}" stroke-width="2.6"/>${oneText(b.x + u * 1.1, my + u * .42, nm, u * 1.2, "middle", "ui", o.on ? "#991b1b" : "#5b21b6", 1, false)}`, { z:1 })); stripS(sp, key, F, Z.S, { run:o.r || 0, chg:o.c || 0, n:o.sh });
    const T = [o.r > 0 ? `Longest run: ${Z.r}` : "", o.c > 0 ? `Changes: ${Z.c}` : ""], x = F.x, y = F.y + F.h + u * 1.3, fs = Math.min(ft(1.08), (F.w - u * 1.4) / Math.max(1e-6, txW(`Longest run: ${Z.r}     Changes: ${Z.c}`, 1, "ui"))); if(T[0]) sp.push(txS(key + "i0", x, y, T[0], { a:"start", cls:"ui", fs, c:"#6d28d9", fix:true, own:true, halo:false, o:o.r })); if(T[1]) sp.push(txS(key + "i1", x + (T[0] ? txW(T[0], fs, "ui") + u * 1.4 : 0), y, T[1], { a:"start", cls:"ui", fs, c:"#c2410c", fix:true, own:true, halo:false, o:o.c })); if(o.on || o.tag) sp.push(txS(key + "w", F.x + F.w, y, o.tag, { a:"end", cls:"ui", fs, c:o.on ? "#b91c1c" : "#15803d", fix:true, own:true, halo:false, o:o.to == null ? 1 : o.to }));
  }
  const rows2 = b => { const g = G.u * .8, h = Math.min((b.h - g) / 2, G.u * 13), y = b.y + (b.h - 2 * h - g) * midY(); return [{ x:b.x, y, w:b.w, h }, { x:b.x, y:y + h + g, w:b.w, h }]; };
  function scene2(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ const n = 10, p = Math.min(G.W * .86 / n, G.H * .42, 46), x0 = G.W / 2 - (n - 1) / 2 * p + p * .5; let s = ""; [R.a.S, R.b.S].forEach((Z, j) => { const y = G.H / 2 + (j - .5) * p * 1.35; s += oneText(x0 - p * 1.15, y + p * .22, "AB"[j], p * .62, "middle", "ui", "#6d28d9", 1, false); for(let i = 0; i < n; i++) s += faceR("coin", x0 + i * p, y, p * .88, Z[i]); }); sp.push(rawS("m", s, { z:1 })); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), H = bubH(b), fb = { x:b.x, y:b.y + H + u * .3, w:b.w, h:b.h - H - u * .3 }, g = i => got(k, i), z = S0 => ({ S:S0, r:maxRun(S0), c:chgs(S0) });
    if(id === "live"){
      const r1 = k === S.step ? runOf("rv2") : null, e = r1 ? clamp(r1.t / r1.len, 0, 1) : 1, r2 = k === S.step ? runOf("in2") : null, e2 = r2 ? clamp(r2.t / r2.len, 0, 1) : 1;
      if(L.md === "a"){ const D = L.g, done = L.call != null, q2 = done ? e : 0; bubS(sp, "b", b, done ? `Strip ${D.made} was made up.` : "Which one was made up?"); rows2(fb).forEach((r, i) => { const nm = "AB"[i]; row2(sp, "s" + i, r, nm, z(D[nm]), { r:q2, c:q2, n:20, sh:e2 < 1 ? e2 * 20 : null, on:done && D.made === nm, tag:done ? D.made === nm ? "made up" : "a real coin" : null, to:q2 }); }); return sp; }
      const n = L.my.length, t = L.tst ? e : 0; bubS(sp, "b", b, L.tst ? "Would you have been caught?" : "Make up 20 flips. Don’t use a coin!"); const hs = L.tst ? fb.h * .5 : fb.h, r = { x:fb.x, y:fb.y, w:fb.w, h:Math.min(hs, u * 13) }; const F = stripP({ x:r.x + u * 2.6, y:r.y + u * .1, w:r.w - u * 3, h:r.h - u * 2 }, 20, { max:3.2 }); let s = ""; for(let i = n; i < 20; i++){ const [x, y] = F.at(i); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(F.p * .4)}" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="4 4"/>`; } sp.push(rawS("e", s, { z:0 })); if(n) row2(sp, "m", r, "?", z(L.my), { r:t, c:t, n:20 }); if(L.tst) hist2(sp, { x:fb.x, y:fb.y + hs + u * .4, w:fb.w, h:fb.h - hs - u * .4 }, chD(20), [["You", chgs(L.my), "#b91c1c"]], t, "Changes in 1,000 real strips", 0); return sp;
    }
    const say = { call:q.own ? "Your strip, and a real one." : "One real coin, and one made up.", run:"Find the longest run in each strip.", sw:"How often should a real coin change?", thou:"What do 1,000 real strips look like?", who:"Which one looks made up?", sure:`Could a real coin have made strip ${R.look}?`, same:"HHHHHH, or HTTHTH?" }[id]; bubS(sp, "b", b, say);
    if(id === "thou"){ hist2(sp, fb, R.D.map(v => v * 1000), g("thou") > 0 ? [["A", R.a.r, "#6d28d9"], ["B", R.b.r, "#6d28d9"]] : [], g("thou"), `Longest run in ${R.n} flips: 1,000 real strips`, 1, 4); return sp; }
    if(id === "same"){ const e = g("same"), w = Math.min(fb.w, u * 34), x = fb.x + (fb.w - w) / 2, h = Math.min(fb.h / 2 - u, u * 6.4), y0 = fb.y + (fb.h - 2 * h) * midY() * .8; ["HHHHHH", "HTTHTH"].forEach((s, i) => { const wd = w > u * 26, F = stripP({ x, y:y0 + i * h, w:wd ? w * .66 : w, h:wd ? h : h * .66 }, 6, { max:3.6 }); stripS(sp, "x" + i, F, FL(s), {}); if(e > 0){ const tq = "1 way in 64"; if(wd) sp.push(txS("w" + i, x + w * .7, F.y + F.h / 2 + ft(1.4) * .35, tq, { a:"start", cls:"ui", fs:ft(1.4), c:"#6d28d9", fix:true, own:true, halo:false, o:e })); else tx(sp, "w" + i, F.x + F.w / 2, F.y + F.h + u * 1.1, tq, 1.25, "#6d28d9", { o:e }); } }); return sp; }
    const rr = id === "call" ? 0 : id === "run" ? g("run") : 1, cc = id === "call" || id === "run" ? 0 : id === "sw" ? g("sw") : 1, wh = id === "who" ? g("who") : id === "sure" ? 1 : 0; rows2(fb).forEach((r, i) => { const nm = "AB"[i], md = q.own ? nm === "A" : q.made === nm; row2(sp, "s" + i, r, nm, i ? R.b : R.a, { r:rr, c:cc, n:R.n, sh:id === "call" ? clamp(G.e * R.n * 1.1, 0, R.n) : null, on:wh > 0 && md, tag:wh > 0 ? q.own ? md ? "yours" : "a real coin" : md ? "made up" : "a real coin" : null, to:wh }); }); return sp;
  }
  /* how many of 1,000 real strips give each number, with arrows for the ones we have. from: the first number that is picked out */
  const chD = n => binP(n - 1, .5).map(v => v * 1000);
  function hist2(sp, b, D, M, t, xl, lo, from){
    const u = G.u; let i0 = 0, i1 = D.length - 1; while(D[i0] < 1 && i0 < i1) i0++; while(D[i1] < 1 && i1 > i0) i1--; M.forEach(m => { i0 = Math.min(i0, m[1] - lo); i1 = Math.max(i1, m[1] - lo); }); i0 = Math.max(0, i0); const bh = Math.min(b.h, u * 21), b0 = b; b = { x:b0.x, y:b0.y + (b0.h - bh) * midY(), w:b0.w, h:bh }; const bb = { x:b.x + u * .6, y:b.y + u * 2.6, w:b.w - u * 1.2, h:b.h - u * 2.8 }, top = Math.max(...D), F = barsF(bb, i0 + lo, i1 + lo, top * 1.06), C = new Map(); for(let i = i0; i <= i1; i++) C.set(i + lo, D[i]); barsS2(sp, "h", F, C, { t:from == null ? 1 : .001 + t, on:v => from != null && v >= from, xl, nf:Math.max(u * .84, 10.6), onC:"#ddd6fe", onE:"#6d28d9", m:t });
    const at = new Map(); M.forEach(m => { const x = F.X(m[1]), j = at.get(m[1]) || 0; at.set(m[1], j + 1); const h = F.H(D[m[1] - lo] || 0) * (from == null ? 1 : t), y = Math.max(b.y + u * 1.5, F.y - h - u * 1.25); const nm = M.filter(z => z[1] === m[1]).map(z => z[0]).join(" and "); if(j) return; sp.push(rawS("pt" + m[0], `<path d="M${f1(x)} ${f1(y + u * 1.05)}l${f1(-u * .45)} ${f1(-u * .75)}h${f1(u * .9)}z" fill="${m[2]}"/>${oneText(x, y, nm, ft(1.1), "middle", "ui", m[2], 1, false)}`, { z:4, o:t })); });
  }

  /* ================= tab 3: fifty-fifty? ================= */
  const CW3 = n => [...Array(1 << n).keys()].map(i => [...Array(n).keys()].map(j => i >> (n - 1 - j) & 1)), HD = w => w.filter(v => !v).length, D36 = [...Array(36).keys()].map(i => [Math.floor(i / 6) + 1, i % 6 + 1]), COL3 = ["red", "blue", "green"], F3 = ["#fca5a5", "#93c5fd", "#86efac"];
  /* gv what a way does (“2 ways give one of each”), one the same for one way, of the chance of it, get what a person gets, rs how many results somebody is counting, f does this way do it? */
  const K3 = {
    c2:{ one:{ t:"Two coins land as two heads, two tails or one of each. So one of each has a 1 in 3 chance.", said:[1, 3], rs:3, gv:"give one of each", one:"gives one of each", of:"one of each", get:"get one of each", no:"don’t", f:w => w[0] !== w[1], why:"One of each can happen in two ways: HT and TH." }, match:{ t:"Flip two coins: they’re just as likely to match as not. It’s 50-50.", said:[1, 2], rs:2, gv:"match", one:"matches", of:"a match", get:"get a match", no:"don’t", f:w => w[0] === w[1], why:"HH and TT match. HT and TH don’t. Two ways each." } },
    c3:{ same:{ t:"Three coins are all the same, or they aren’t. So it’s 50-50.", said:[1, 2], rs:2, gv:"are all the same", one:"is all the same", of:"all the same", get:"get three the same", no:"don’t", f:w => HD(w) % 3 === 0, why:"Only HHH and TTT are all the same. The other 6 ways aren’t." }, more:{ t:"Flip three coins: more heads is just as likely as more tails. It’s 50-50.", said:[1, 2], rs:2, gv:"have more heads", one:"has more heads", of:"more heads", get:"get more heads", no:"get more tails", f:w => HD(w) > 1, why:"For every way with more heads, swap the coins over, and there’s one with more tails." }, one:{ t:"Three coins give 0, 1, 2 or 3 heads. So exactly 1 head has a 1 in 4 chance.", said:[1, 4], rs:4, gv:"have exactly 1 head", one:"has exactly 1 head", of:"exactly 1 head", get:"get exactly 1 head", no:"don’t", f:w => HD(w) === 1, why:"One head can be on the first, the second or the third coin." } },
    c4:{ two:{ t:"Four coins give 0, 1, 2, 3 or 4 heads. So exactly 2 heads has a 1 in 5 chance.", said:[1, 5], rs:5, gv:"have exactly 2 heads", one:"has exactly 2 heads", of:"exactly 2 heads", get:"get exactly 2 heads", no:"don’t", f:w => HD(w) === 2, why:"There are 6 ways to have 2 heads, and only 1 way to have 4." }, same:{ t:"Four coins are all the same, or they aren’t. So it’s 50-50.", said:[1, 2], rs:2, gv:"are all the same", one:"is all the same", of:"all the same", get:"get four the same", no:"don’t", f:w => HD(w) % 4 === 0, why:"Only HHHH and TTTT are all the same. The other 14 ways aren’t." } },
    d2:{ even:{ t:"Roll two dice: an even total is just as likely as an odd one. It’s 50-50.", said:[1, 2], rs:2, gv:"have an even total", one:"has an even total", of:"an even total", get:"get an even total", no:"get an odd total", f:w => (w[0] + w[1]) % 2 === 0, why:"In every row, 3 totals are even and 3 are odd." }, seven:{ t:"Two dice give any total from 2 to 12. That’s 11 totals, so a 7 has a 1 in 11 chance.", said:[1, 11], rs:11, gv:"have a total of 7", one:"has a total of 7", of:"a total of 7", get:"get a total of 7", no:"don’t", f:w => w[0] + w[1] === 7, why:"There are 6 ways to make 7, and only 1 way to make 12." }, twelve:{ t:"Two dice give any total from 2 to 12. That’s 11 totals, so a 12 has a 1 in 11 chance.", said:[1, 11], rs:11, gv:"have a total of 12", one:"has a total of 12", of:"a total of 12", get:"get a total of 12", no:"don’t", f:w => w[0] + w[1] === 12, why:"Only 6 and 6 makes 12. There are 6 ways to make 7." }, dbl:{ t:"Two dice are a double, or they aren’t. So it’s 50-50.", said:[1, 2], rs:2, gv:"are doubles", one:"is a double", of:"a double", get:"get a double", no:"don’t", f:w => w[0] === w[1], why:"Each row has only 1 double. The other 5 aren’t." }, diff1:{ t:"Two dice are 0, 1, 2, 3, 4 or 5 apart. So being 1 apart has a 1 in 6 chance.", said:[1, 6], rs:6, gv:"are 1 apart", one:"is 1 apart", of:"being 1 apart", get:"get dice 1 apart", no:"don’t", f:w => Math.abs(w[0] - w[1]) === 1, why:"There are 10 ways to be 1 apart, and only 2 ways to be 5 apart." } },
    die:{ even:{ t:"Roll a die: even is just as likely as odd. It’s 50-50.", said:[1, 2], rs:2, gv:"are even", one:"is even", of:"an even number", get:"get an even number", no:"get an odd one", f:w => w % 2 === 0, why:"2, 4 and 6 are even. 1, 3 and 5 are odd. Three ways each." }, six:{ t:"You roll a six, or you don’t. So it’s 50-50.", said:[1, 2], rs:2, gv:"are a six", one:"is a six", of:"a six", get:"get a six", no:"don’t", f:w => w === 6, why:"There is 1 way to get a six, and 5 ways not to." }, low:{ t:"A die lands on 1 or 2, or on something higher. So it’s 50-50.", said:[1, 2], rs:2, gv:"are a 1 or a 2", one:"is a 1 or a 2", of:"a 1 or a 2", get:"get a 1 or a 2", no:"get something higher", f:w => w < 3, why:"There are 2 ways to get a 1 or a 2, and 4 ways to get something higher." } }
  };
  function def3(q){
    if(q.kd === "raf") return { t:`There are ${q.n} tickets in the raffle, and I have ${wN(q.m)}. I win or I don’t, so it’s 50-50.`, said:[1, 2], rs:2, gv:"are mine", one:"is mine", of:"a win", get:"win", no:"don’t win", f:w => w <= q.m, why:`${q.n - q.m} of the ${q.n} tickets aren’t mine.` };
    if(q.kd === "sp3"){ const c = COL3[q.w], n = q.p.reduce((a, v) => a + v, 0), v = q.p[q.w]; return { t:v * 3 === n || (q.p[0] + q.w) % 2 ? `Look at this spinner: ${c} has a 1 in 3 chance.` : `This spinner has three colours. So ${c} has a 1 in 3 chance.`, said:[1, 3], rs:3, gv:`are ${c}`, one:`is ${c}`, of:c, get:`get ${c}`, no:"don’t", f:w => w === q.w, why:v * 3 === n ? `${v} of the ${n} parts ${v === 1 ? "is" : "are"} ${c}: exactly a third of them.` : `${v} of the ${n} equal parts ${v === 1 ? "is" : "are"} ${c}, not a third of them.` }; }
    return K3[q.kd][q.w];
  }
  /* the parts of the spinner, so that a colour isn’t always in one block */
  const spin3 = p => { const n = p.reduce((a, v) => a + v, 0), e = [0, 0, 0], O3 = []; for(let i = 0; i < n; i++){ let b = 0; for(let j = 0; j < 3; j++){ e[j] += p[j]; if(e[j] > e[b] + 1e-9) b = j; } e[b] -= n; O3.push(b); } return O3; };
  const ways3 = q => q.kd === "d2" ? D36 : q.kd === "die" ? [1, 2, 3, 4, 5, 6] : q.kd === "raf" ? [...Array(q.n).keys()].map(i => i + 1) : q.kd === "sp3" ? spin3(q.p) : CW3(+q.kd[1]);
  function derive3(q){ const D = def3(q), W = ways3(q), n = W.length, m = W.filter(D.f).length, p = rat(m, n), s = rat(...D.said), ok = p.n === s.n && p.d === s.d; return { q, D, W, n, m, p, s, ok, half:D.said[1] === 2, N:n === 36 || n === 6 ? 1200 : 1000, unit:q.kd === "raf" ? "tickets" : q.kd === "sp3" ? "parts" : "ways", go:{ c2:"flip two coins", c3:"flip three coins", c4:"flip four coins", d2:"roll two dice", die:"roll a die", raf:"", sp3:"spin it" }[q.kd] }; }
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { D, n, m, p } = R, un = R.unit, X = VW, ok = R.ok ? "v" : "n", sd = `${D.said[0]} in ${D.said[1]}`, ex = Math.round(R.N * p.v), sx = Math.round(R.N * R.s.v), said = R.half ? "50-50" : sd, tw = q.kd === "raf" ? "tickets that could win" : q.kd === "sp3" ? "equal parts" : "ways";
    add("call", "Somebody says…", VNOTE, { dur:700, ask:{ q:"Valid, not valid, or can’t you tell?", opts:[["v", VW.v], ["n", VW.n], ["c", VW.c]], ok, hold:true, keep:true, words:X } });
    add("ways", "Count the ways", q.kd === "raf" ? "Any ticket could be the one that wins." : q.kd === "sp3" ? "The parts of this spinner are all the same size." : "Not the results: the ways, each one as likely as the rest.", { dur:700, ask:askZ(q.kd === "raf" ? "How many tickets could win?" : q.kd === "sp3" ? "How many equal parts are there?" : `${uw(R.go)}. How many different ways can ${q.kd === "die" ? "it" : "they"} land, all just as likely?`, [[n, Yes(q.kd === "d2" ? "6 for the first die, and 6 for the second: 6 × 6." : q.kd[0] === "c" ? `${[...Array(+q.kd[1])].map(() => 2).join(" × ")}. HT and TH are different ways.` : `count them all: ${n}.`)], [D.rs, q.kd === "raf" ? "That is winning or not winning. Count the tickets." : q.kd === "sp3" ? "That is the colours. Count the parts." : `Those are the results. ${q.kd[0] === "c" && q.kd !== "c2" || q.kd === "d2" ? "Some of them can happen in more ways than others." : q.kd === "c2" ? "HT and TH are different ways." : "Count the sides of the die."}`], q.kd === "d2" ? [12, "That is 6 + 6. Every number on the first die can go with every number on the second."] : q.kd[0] === "c" ? [+q.kd[1] * 2 === n ? n - 1 : +q.kd[1] * 2, +q.kd[1] * 2 === n ? "HT and TH are different ways." : "Every coin doubles the number of ways."] : [n + 1, "Count them again."], [n - 1, "Count them again."], [n * 2, "That counts some of them twice."]], kn, { ms:1500 }), w:[SENT(`${kn(n)} ${tw}, all as likely as each other.`, { gate:"ways" })] });
    add("pick", "Which ones count?", "Look at each one.", { dur:500, ask:askZ(`How many of the ${n} ${un} ${D.gv}?`, [[m, Yes(m === 1 ? `only 1 ${D.one}.` : `${m} of them.`)], m === 1 ? [2, "Look again."] : [1, "There is more than one."], [n - m, `Those are the ones that don’t.`], [m + 1, "Count them again."], m > 2 ? [m - 1, "Count them again."] : null], kn, { ms:1500 }), w:[SENT(`${m} of them ${m === 1 ? D.one : D.gv}.`, { gate:"pick" })] });
    add("ch", "So what is the chance?", `The claim: ${said}.`, { dur:500, back:calledBack("call", X, ok), tipNow:() => told("ch") ? `The claim is ${R.ok ? "valid" : "not valid"}.${verdict("call", X, ok)}` : `The claim: ${said}.`, tip:`The claim is not valid. You said ${X.c}. Look again.`, ask:askF(`What is the chance of ${D.of}?`, [[cU2(m, n), Yes(`${m} of the ${n} ${un}${R.ok ? `, and that is ${said}` : ""}.`)], R.ok ? null : [cU2(...D.said), `That is what they said. ${q.kd === "sp3" ? "Are the three colours the same size?" : "Are the results all as likely as each other?"}`], [cU2(n - m, n), "That is the chance that it doesn’t happen."], [cU2(1, n), `That is the chance of just one of the ${un}.`], [cU2(m, n - m || 1), "That compares it with the others. A chance compares it with everything."], [cU2(m + 1, n), "Count them again."]]), w:[SENT(`The chance of ${D.of}:`, { gate:"ch" }), LINE(`${cU2(m, n)}${S.set.form !== "f" ? "" : ` ${p1e(p)}`}`, { gate:"ch" })] });
    add("try", `Test it with ${kn(R.N)} ${q.kd === "raf" ? "raffles" : "people"}`, q.kd === "raf" ? `Picture ${kn(R.N)} raffles like this one.` : `Picture ${kn(R.N)} people who ${R.go}.`, { dur:700, ask:askZ(`About how many of them would we expect to ${D.get}?`, [[ex, Yes(`${cH(p, "f")} of ${kn(R.N)}.`)], R.ok ? [Math.round(R.N / 4), `${cH(p, "f")} of ${kn(R.N)} is more than that.`] : [sx, "That is what the claim would give."], [R.N - ex, "That is how many wouldn’t."], [Math.round(ex / 2), `Work out ${cH(p, "f")} of ${kn(R.N)}.`], [Math.min(R.N, ex * 2), `Work out ${cH(p, "f")} of ${kn(R.N)}.`]], v => kn(v), { ms:1500 }), w:[SENT(`${cH(p, "f")} of ${kn(R.N)} is ${isInt(R.N * p.n / p.d) ? "" : "about "}${kn(ex)}${R.ok ? ", just as they said" : `. The claim would give ${kn(sx)}`}.`, { gate:"try" })] });
    const nm = q.kd === "raf" ? ["winning and not winning are", "tickets"] : q.kd === "sp3" ? ["the three colours are", "parts"] : ["the results are", "ways"];
    add("why", R.ok ? "Why does it work here?" : "What went wrong?", D.why, { dur:500, ask:askD(R.ok ? `Why is it right to say ${said}?` : "What is wrong with the reasoning?", R.ok ? [[`There are ${R.half ? "as many ways for it as against it" : "as many parts of each colour"}`, Yes(R.half ? `${m} for, and ${n - m} against.` : `${cH(p, "f")} of the parts.`)], [`There are ${wN(D.rs)} results, and that is all you need`, `Not always. A six and not a six are two results too, and that isn’t 50-50.`], ["It’s always 50-50 when you don’t know", "Not knowing isn’t the same as being equally likely."]] : [[`It counts results, but ${nm[0]} not equally likely`, Yes(`count the ${nm[1]}.`)], [`It should be 50-50`, R.half ? "That is what they said. Look at the numbers." : "Look at the numbers."], [`We can’t tell without more goes`, `We can count the ${nm[1]}, so we can work it out.`]]), w:[SENT(R.ok ? `Equally likely, so counting works.` : `Two results don’t make it 50-50, and three don’t make it 1 in 3. Count the ways.`, { gate:"why", ans:true })] });
    add("live", "Explore", "Make a game that really is 50-50.", liveD());
  }
  /* ---------------- make it 50-50 ---------------- */
  const E3 = { c3:{ t:"Three coins", q:{ kd:"c3" }, g:[0, 1, 2, 3], of:HD, lab:v => v === 1 ? "1 head" : `${v} heads`, sh:"heads" }, c4:{ t:"Four coins", q:{ kd:"c4" }, g:[0, 1, 2, 3, 4], of:HD, lab:v => v === 1 ? "1 head" : `${v} heads`, sh:"heads" }, dt:{ t:"Two dice: total", q:{ kd:"d2" }, g:[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], of:w => w[0] + w[1], lab:v => String(v), sh:"totals" }, dd:{ t:"Two dice: how far apart", q:{ kd:"d2", w:"diff1" }, g:[0, 1, 2, 3, 4, 5], of:w => Math.abs(w[0] - w[1]), lab:v => String(v), sh:"apart" } };
  const live3 = () => ({ P:{}, ex:S.q.kd === "c4" ? "c4" : S.q.kd === "d2" ? S.q.w === "diff1" ? "dd" : "dt" : "c3", on:[], fd:[], tr:null }), cnt3 = L => ways3(E3[L.ex].q).filter(w => L.on.includes(E3[L.ex].of(w))).length, n3 = L => ways3(E3[L.ex].q).length;
  const all3 = L => { const E = E3[L.ex], W = ways3(E.q), c = E.g.map(v => W.filter(w => E.of(w) === v).length); let k = 0; for(let i = 0; i < 1 << c.length; i++) if(c.reduce((a, v, j) => a + (i >> j & 1 ? v : 0), 0) * 2 === W.length) k++; return k; };
  const log3 = L => { L.tr = null; if(cnt3(L) * 2 !== n3(L)) return; const s = L.on.slice().sort((a, b) => a - b).join(","); if(!L.fd.includes(s)) L.fd.push(s); };
  function live3Card(){
    const L = needLive(), E = E3[L.ex], c = cnt3(L), n = n3(L), hit = c * 2 === n, A = all3(L);
    return `<div class="seg2 tw">${Object.keys(E3).map(z => `<button type="button" class="ovChip${L.ex === z ? " on" : ""}" data-act="ex3" data-v="${z}" aria-pressed="${L.ex === z}">${E3[z].t}</button>`).join("")}</div><div class="vHead">You win with these ${L.ex === "dt" ? "totals" : L.ex === "dd" ? "gaps" : "results"}</div><div class="ovBtns">${E.g.map(v => `<button type="button" class="ovChip${L.on.includes(v) ? " on" : ""}" data-act="tg3" data-v="${v}" aria-pressed="${L.on.includes(v)}">${E.lab(v)}</button>`).join("")}</div>${vsay(L.on.length ? `${c} of the ${n} ways win${hit ? ": exactly half. It really is 50-50!" : `: ${p1c(rat(c, n))}.`}` : "Choose which results win. Can you make it exactly 50-50?", hit ? "good" : "")}${L.fd.length ? vsay(`Fair games found: <b>${L.fd.length}</b>${A < 13 ? ` of ${A}` : ""}.`) : ""}${L.tr ? vsay(`100 goes: ${L.tr} won.`) : ""}<div class="ovBtns">${chip("tr3", 1, "Try 100 goes", "", !L.on.length)}${chip("cl3", 1, "Clear", "", !L.on.length)}</div>`;
  }
  const ACT3 = { ex3:(L, v) => { if(L.ex === v) return; L.ex = v; L.on = []; L.fd = []; L.tr = null; }, tg3:(L, v) => { v = +v; L.on = L.on.includes(v) ? L.on.filter(z => z !== v) : L.on.concat([v]); log3(L); }, tr3:L => { if(L.on.length) L.tr = tally(100, cnt3(L) / n3(L)); }, cl3:L => { L.on = []; L.tr = null; } };
  const HAND3 = { at:p => { const V = G.vw; if(!V || !V.W || curId() !== "live") return null; const i = V.W.hit(p); return i < 0 ? null : { i }; }, down:(z, L) => { const E = E3[L.ex], v = E.of(ways3(E.q)[z.i]); ACT3.tg3(L, v); topSig = ""; return false; }, move:() => {}, up:() => {} };

  /* ---------------- every way on the board ---------------- */
  function wayP(b, q, n){
    const u = G.u; if(q.kd === "sp3"){ const r = Math.min(b.w, b.h) * .48, R3 = Math.min(r, u * 9), cx = b.x + b.w / 2, cy = b.y + b.h * midY() + (midY() < .5 ? R3 * .6 : 0); return { sp:1, cx, cy, r:R3, hit:() => -1 }; }
    if(q.kd === "d2"){ const hd = u * 2, w = Math.min((b.w - hd - 4) / 6, u * 5.4), h = Math.min((b.h - hd - 4) / 6, w * .8, u * 3.2), W = hd + 6 * w, H = hd + 6 * h, x = b.x + (b.w - W) / 2 + hd, y = b.y + (b.h - H) * midY() + hd, at = i => ({ x:x + (i % 6) * w, y:y + Math.floor(i / 6) * h, w, h }); return { d2:1, x, y, w, h, hd, at, hit:p => { const i = Math.floor((p[1] - y) / h), j = Math.floor((p[0] - x) / w); return i < 0 || i > 5 || j < 0 || j > 5 ? -1 : i * 6 + j; } }; }
    const k = q.kd === "die" || q.kd === "raf" ? 1 : +q.kd[1], asp = k === 1 ? 1 : k * .86; let best = null; for(let c = 1; c <= n; c++){ if(k > 1 && n % c) continue; if(k === 1 && n === 6 && n % c) continue; const r = Math.ceil(n / c), w = Math.min(b.w / c, b.h / r * asp * 1.02, u * (k === 1 ? 4.4 : k * 3)), h = Math.min(w / asp, b.h / r); if(!best || w > best.w + .5) best = { c, r, w, h }; }
    const W = best.c * best.w, H = best.r * best.h, x = b.x + (b.w - W) / 2, y = b.y + (b.h - H) * midY(), at = i => ({ x:x + (i % best.c) * best.w, y:y + Math.floor(i / best.c) * best.h, w:best.w, h:best.h }); return { k, at, hit:p => { for(let i = 0; i < n; i++){ const r = at(i); if(p[0] >= r.x && p[0] < r.x + r.w && p[1] >= r.y && p[1] < r.y + r.h) return i; } return -1; } };
  }
  /* on(way) is it one we count? g from 0 to 1 how strongly it shows, t how many are there */
  function wayS(sp, key, F, q, W, o){
    const u = G.u, g = o.g == null ? 1 : o.g, t = o.t == null ? 1 : o.t; if(F.sp){ const n = W.length; let s = spinH(F.cx, F.cy, F.r, W.map((c, i) => t > .5 && n <= 16 ? String(i + 1) : ""), W.map(c => F3[c]), null); W.forEach((c, i) => { if(!o.on(c) || g <= 0) return; const a = (i / n * 2 - .5) * Math.PI, z = ((i + 1) / n * 2 - .5) * Math.PI; s += `<path d="M${f1(F.cx)} ${f1(F.cy)}L${f1(F.cx + F.r * Math.cos(a))} ${f1(F.cy + F.r * Math.sin(a))}A${f1(F.r)} ${f1(F.r)} 0 0 1 ${f1(F.cx + F.r * Math.cos(z))} ${f1(F.cy + F.r * Math.sin(z))}Z" fill="none" stroke="#0f172a" stroke-width="${f1(Math.max(3, F.r * .035))}" stroke-linejoin="round" opacity="${g.toFixed(2)}"/>`; }); s += `<circle cx="${f1(F.cx)}" cy="${f1(F.cy)}" r="${f1(F.r * .08)}" fill="#0f172a"/>`; sp.push(rawS(key, s, { z:1, o:o.o })); return; }
    let s = "", h = ""; const win = i => o.on(W[i]) ? g : 0; if(F.d2){ const ds = Math.min(F.h * .8, u * 1.7, F.hd * .86); for(let i = 1; i <= 6; i++) h += dieH(F.x - F.hd * .52, F.y + (i - .5) * F.h, ds, i, "#1d4ed8") + dieH(F.x + (i - .5) * F.w, F.y - F.hd * .52, ds, i, "#c2410c"); sp.push(rawS(key + "h", h, { z:1, o:o.o })); }
    W.forEach((w, i) => { const e = clamp(t * (W.length + 6) / 6 - i / 6, 0, 1); if(e <= 0) return; const r = F.at(i), m = win(i), p = F.d2 ? 1.2 : u * .16, cx = r.x + r.w / 2, cy = r.y + r.h / 2; s += `<g${e < 1 ? ` opacity="${e.toFixed(2)}"` : ""}><rect x="${f1(r.x + p)}" y="${f1(r.y + p)}" width="${f1(r.w - 2 * p)}" height="${f1(r.h - 2 * p)}" rx="${f1(Math.min(u * .5, r.h * .16))}" fill="${mixC("#ffffff", "#bbf7d0", m)}" stroke="${mixC("#94a3b8", "#15803d", m)}" stroke-width="${m > .5 ? 2.6 : 1.5}"/>`;
      if(F.d2){ const v = q.w === "diff1" ? Math.abs(w[0] - w[1]) : q.w === "dbl" ? `${w[0]}, ${w[1]}` : w[0] + w[1], fs = Math.min(r.h * .56, r.w * (String(v).length > 2 ? .34 : .5), u * 1.5); s += oneText(cx, cy + fs * .36, String(v), fs, "middle", "ui", m > .5 ? "#14532d" : COL.ink, 1, false); }
      else if(q.kd === "die") s += dieH(cx, cy, Math.min(r.w, r.h) * .62, w, m > .5 ? "#15803d" : inkS); else if(q.kd === "raf"){ const fs = Math.min(r.h * .42, r.w * .4); s += `<path d="M${f1(r.x + r.w * .16)} ${f1(r.y + r.h * .24)}H${f1(r.x + r.w * .84)}V${f1(r.y + r.h * .4)}a${f1(r.h * .1)} ${f1(r.h * .1)} 0 0 0 0 ${f1(r.h * .2)}V${f1(r.y + r.h * .76)}H${f1(r.x + r.w * .16)}V${f1(r.y + r.h * .6)}a${f1(r.h * .1)} ${f1(r.h * .1)} 0 0 0 0 ${f1(-r.h * .2)}Z" fill="${m > .5 ? "#86efac" : "#fef3c7"}" stroke="${m > .5 ? "#15803d" : "#d97706"}" stroke-width="1.4"/>${oneText(cx, cy + fs * .36, String(w), fs, "middle", "ui", m > .5 ? "#14532d" : "#92400e", 1, false)}`; }
      else { const k = w.length, c = Math.min((r.w - 2 * p) / (k + .25), (r.h - 2 * p) * .86); s += w.map((v, j) => coinH(cx + (j - (k - 1) / 2) * c, cy, c * .45, v ? "T" : "H")).join(""); } s += "</g>"; });
    sp.push(rawS(key, s, { z:1, o:o.o }));
  }
  function scene3(k){
    const sp = [], u = G.u, R = S.R, q = S.q, D = R.D; if(G.card){ const b = { x:6, y:4, w:G.W - 12, h:G.H - 8 }; if(q.kd === "sp3" || q.kd === "die" || q.kd === "raf"){ const F = wayP(b, q, R.n); wayS(sp, "m", F, q, R.W, { on:() => false, g:0, t:.2 }); if(q.kd !== "sp3"){ sp.length = 0; if(q.kd === "die") sp.push(rawS("m", dieH(G.W / 2, G.H / 2, Math.min(G.H * .7, 90), 6), { z:1 })); else wayS(sp, "m", F, q, R.W, { on:D.f, g:1 }); } return sp; } const n = q.kd === "d2" ? 2 : +q.kd[1], p = Math.min(G.W * .8 / n, G.H * .66, 84); sp.push(rawS("m", [...Array(n).keys()].map(i => { const x = G.W / 2 + (i - (n - 1) / 2) * p * 1.12; return q.kd === "d2" ? dieH(x, G.H / 2, p * .86, i ? 4 : 3, i ? "#c2410c" : "#1d4ed8") : coinH(x, G.H / 2, p * .46, i % 2 ? "T" : "H"); }).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), g = i => got(k, i);
    if(id === "live"){ const E = E3[L.ex], W = ways3(E.q), H = bubH(b), fb = { x:b.x, y:b.y + H + u * .5, w:b.w, h:b.h - H - u * .6 }, c = cnt3(L), F = wayP(fb, E.q, W.length); if(k === S.step && liveOn()) G.vw = { W:F }; bubS(sp, "b", b, c * 2 === W.length ? "Half of the ways win: 50-50!" : "Which results should win, to make it 50-50?"); wayS(sp, "w" + L.ex, F, E.q, W, { on:w => L.on.includes(E.of(w)) }); return sp; }
    const P = clmP(b, { s:"say", t:D.t }), fb = clmB(b, P), dn = IDX.ch != null && k > IDX.ch ? 1 : g("ch"); clmS(sp, "cl", P, { st:dn > 0 ? { v:R.ok ? "v" : "n", t:dn } : null });
    if(id === "try" || id === "why"){ const e = id === "try" ? g("try") : 1, F = rowsP(fb, [{ lab:q.kd === "raf" ? `${kn(R.N)} raffles` : `${kn(R.N)} people ${R.go}`, k:Math.round(R.N * R.p.v), n:R.N, yes:D.get === "win" ? "wins" : D.get, no:D.no, c:R.s.v }], { max:9 }); rowsS(sp, "r", F, { t:e, tc:1 }); return sp; }
    const F = wayP(fb, q, R.n), t = id === "call" ? 0 : id === "ways" ? g("ways") : 1; if(t < 1 && !F.sp){ const n = q.kd === "raf" ? 0 : q.kd === "die" ? 1 : q.kd === "d2" ? 2 : +q.kd[1], p = Math.min(fb.w * .8 / Math.max(1, n), fb.h * .5, u * 6), y = fb.y + fb.h * (G.wide ? .45 : .3); if(q.kd === "raf") wayS(sp, "w", F, q, R.W, { on:D.f, g:1 }); else sp.push(rawS("m0", [...Array(n).keys()].map(i => { const x = fb.x + fb.w / 2 + (i - (n - 1) / 2) * p * 1.12; return q.kd === "d2" || q.kd === "die" ? dieH(x, y, p * .86, i ? 4 : q.kd === "die" ? 6 : 3, q.kd === "die" ? inkS : i ? "#c2410c" : "#1d4ed8") : coinH(x, y, p * .46, i % 2 ? "T" : "H"); }).join(""), { z:1, o:1 - seg(t, 0, .25) })); }
    if(F.sp || q.kd !== "raf" && t > .15 || q.kd === "raf" && t >= 1) wayS(sp, "w", F, q, R.W, { on:D.f, g:id === "pick" ? g("pick") : id === "ch" ? 1 : q.kd === "raf" ? 1 : 0, t:F.sp ? t : q.kd === "raf" ? 1 : seg(t, .15, 1) }); return sp;
  }

  /* ================= tab 4: what’s missing? ================= */
  const CTX4 = {
    cap:{ nm:"A cap, at the ring toss", s:"ad", t:f => `${f} winners at the ring toss wore a Lucky Duck cap. Wear one and win!`, c:["Won", "Didn’t win"], r:["Cap", "No cap"], pp:"players", v:"won", v1:"won", ch:"winning", act:"win", g1:"a cap", g0:"no cap", p1:"in a cap", p0:"without a cap", ger:"Wearing a cap", ask:"How many of the players who didn’t win wore a cap?", num:"How many winners were there?", bad:"What does a cap cost?", all:"players", of1:"winners", w1:"wore a cap", mk:"Does the cap make you win?", alt:"Maybe the best players like caps", cost:n => `A cap costs $${n}.` },
    bus:{ nm:"The bus, and being late", s:"news", t:f => `The bus makes you late! ${f} late students came by bus.`, c:["Late", "On time"], r:["Bus", "No bus"], pp:"students", v:"were late", v1:"was late", ch:"being late", act:"be late", g1:"the bus", g0:"no bus", p1:"on the bus", p0:"not on the bus", ger:"Coming by bus", ask:"How many of the students who were on time came by bus?", num:"How many students were late?", bad:"What colour is the bus?", all:"students", of1:"late students", w1:"came by bus", mk:"Does the bus make you late?", alt:"Maybe those students live further away", cost:() => "The bus is green and white." },
    sock:{ nm:"Socks, at the fun run", s:"ad", t:f => `${f} ribbon winners at the fun run wore Possum socks. Get a pair, and get a ribbon!`, c:["Ribbon", "No ribbon"], r:["Possum socks", "Other socks"], pp:"runners", v:"won a ribbon", v1:"won a ribbon", ch:"winning a ribbon", act:"win a ribbon", g1:"Possum socks", g0:"other socks", p1:"in Possum socks", p0:"in other socks", ger:"Wearing Possum socks", ask:"How many of the runners with no ribbon wore them?", num:"How many ribbons were there?", bad:"What do the socks cost?", all:"runners", of1:"ribbon winners", w1:"wore Possum socks", mk:"Do the socks make you faster?", alt:"Maybe the keenest runners buy them", cost:n => `A pair costs $${n}.` },
    app:{ nm:"An app, and getting an A", s:"ad", t:f => `${f} students who got an A used Brainy Bilby. Get the app, and get an A!`, c:["Got an A", "No A"], r:["App", "No app"], pp:"students", v:"got an A", v1:"got an A", ch:"getting an A", act:"get an A", g1:"the app", g0:"no app", p1:"with the app", p0:"without the app", ger:"Using the app", ask:"How many of the students without an A used it too?", num:"How many students got an A?", bad:"What does the app cost?", all:"students", of1:"students with an A", w1:"used the app", mk:"Does the app get you an A?", alt:"Maybe keen students are the ones who get it", cost:n => `The app costs $${n}.` },
    helm:{ nm:"Helmets, at the skate park", s:"news", t:f => `Helmets are dangerous! ${f} people hurt at the skate park wore one.`, c:["Hurt", "Not hurt"], r:["Helmet", "No helmet"], pp:"people", v:"were hurt", v1:"was hurt", ch:"being hurt", act:"be hurt", g1:"a helmet", g0:"no helmet", p1:"in a helmet", p0:"without a helmet", ger:"Wearing a helmet", ask:"How many of the people who weren’t hurt wore one?", num:"How many people were hurt?", bad:"What do the helmets cost?", all:"people", of1:"people who were hurt", w1:"wore a helmet", mk:"", alt:"", cost:n => `A helmet costs $${n + 30}.` },
    raf:{ nm:"Front seats, at a raffle", s:"news", t:f => `Sit at the front and win! ${f} raffle winners were in the front rows.`, c:["Won a prize", "Won nothing"], r:["Front rows", "Back rows"], pp:"people", v:"won a prize", v1:"won a prize", ch:"winning a prize", act:"win a prize", g1:"a front seat", g0:"a back seat", p1:"in the front rows", p0:"in the back rows", ger:"Sitting at the front", ask:"How many of the people who won nothing sat at the front?", num:"How many prizes were there?", bad:"What were the prizes?", all:"people", of1:"raffle winners", w1:"sat at the front", mk:"Does a front seat make you win?", alt:"It could be luck: a raffle can’t see where you sit", cost:() => "The top prize was a kite." }
  };
  const share4 = (a, w, c) => { const p = 100 * a / w; return c && isInt(r6(p)) ? `${vs(p)}% of` : w % 10 === 0 && isInt(r6(p / 10)) ? `${vs(p / 10)} out of 10` : `${kn(a)} out of ${kn(w)}`; };
  const pctH = (a, n) => { const p = 100 * a / n; return isInt(r6(p)) ? `${vs(p)}%` : `about ${p < 10 ? vs(p, 1) : Math.round(p)}%`; }, noAb = s => s.replace("about ", "");
  function derive4(q){
    const X = CTX4[q.x], [a, b, c, d] = q.n, A = a + c, B = b + d, W = a + b, N = A + B, D = a * B - b * A, dir = D > 0 ? "a" : D < 0 ? "c" : "b", close = q.own && dir !== "b" && Math.abs(a / A - b / B) < .1, f = share4(a, W, q.l === "c" || W > 40); return { q, X, a, b, c, d, A, B, W, N, dir, close, f, cl:{ s:X.s, t:X.t(f) }, D:{ id:"q4", L:null, n:[A, B], h:[a, b], t:[X.r[0], X.r[1]], w:[X.v1, X.v], t2:null, w2:null } };
  }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { X, a, b, c, d, A, B, W, N, dir } = R, X3 = { a:`more likely to ${X.act}`, b:"no difference", c:`less likely to ${X.act}` }, H = (n, m) => cU2(n, m), fN = R.f.replace(" of", "");
    add("call", X.s === "ad" ? "An advertisement" : "A headline", VNOTE, { dur:700, ask:{ q:"Valid, not valid, or can’t you tell?", opts:[["v", VW.v], ["n", VW.n], ["c", VW.c]], ok:"c", hold:true, keep:true, words:VW } });
    add("ask", "What’s missing?", "We can’t tell yet.", { dur:500, back:calledBack("call", VW, "c"), tipNow:() => `We can’t tell yet.${verdict("call", VW, "c")}`, tip:"We can’t tell yet. You said Not valid. Look again.", ask:askD("You may ask one question. Which one would help the most?", [[X.ask, Yes("then we have something to compare with.")], [X.num, `That is only about the ${X.of1}. We need something to compare them with.`], [X.bad, `That won’t tell us anything about ${X.ch}.`]]), w:[SENT(`We only know about the ${X.of1}. What about everyone else?`, { gate:"ask" })] });
    add("with", `Given ${X.g1}`, "Here are the missing numbers.", { dur:1100, ask:askF(`${hiQ4(`What is the chance of ${X.ch}, given ${X.g1}?`)}`, [[H(a, A), Yes(`${kn(a)} of the ${kn(A)} ${X.pp} ${X.p1}.`)], [H(a, W), `That is the headline: the share of the ${X.of1}. Look along the top row.`], [H(a, N), `That is out of everyone. Only ${kn(A)} are ${X.p1}.`], [H(c, A), `That is the chance that it doesn’t happen.`], [H(b, B), "That is the other row."]]), w:[SENT(`${only("Given")} ${X.g1}: ${H(a, A)}`, { gate:"with" }), SYM(X.v, X.g1, H(a, A), { gate:"with" })].filter(Boolean) });
    add("wout", `Given ${X.g0}`, "Now the other row.", { dur:500, ask:askF(`${hiQ4(`What is the chance of ${X.ch}, given ${X.g0}?`)}`, [[H(b, B), Yes(`${kn(b)} of the ${kn(B)} ${X.pp} ${X.p0}.`)], [H(b, W), `That is a share of the ${X.of1}. Look along the second row.`], [H(b, N), `That is out of everyone. Only ${kn(B)} are ${X.p0}.`], [H(d, B), "That is the chance that it doesn’t happen."], [H(a, A), "That is the other row."]]), w:[SENT(`${only("Given")} ${X.g0}: ${H(b, B)}`, { gate:"wout" }), SYM(X.v, X.g0, H(b, B), { gate:"wout" })].filter(Boolean) });
    const S3 = { a:`More likely to ${X.act}`, b:"No difference", c:`Less likely to ${X.act}` };
    add("so", "Compare them", `${pctH(a, A).replace("about", "About")} ${X.p1}, and ${pctH(b, B)} ${X.p0}.`, { dur:700, ask:Object.assign({ q:`So what can we say about ${X.pp} ${X.p1}?`, keep:true, ms:1200 }, { opts:[["a", S3.a], ["b", S3.b], ["c", S3.c]], ok:dir, why:{ a:dir === "a" ? Yes(`${pctH(a, A)}, against ${pctH(b, B)}.${R.close ? " But they are close." : ""}`) : `Compare the two bars: ${pctH(a, A)} and ${pctH(b, B)}.`, b:dir === "b" ? Yes(`it’s ${cH(rat(a, A))} either way.`) : `Compare the two bars: ${pctH(a, A)} and ${pctH(b, B)}.`, c:dir === "c" ? Yes(`${pctH(a, A)}, against ${pctH(b, B)}.${R.close ? " But they are close." : ""}`) : `Compare the two bars: ${pctH(a, A)} and ${pctH(b, B)}.` } }), w:[SENT({ a:`${uw(X.pp)} ${X.p1} were more likely to ${X.act}.`, b:`${uw(X.pp)} ${X.p1} were just as likely to ${X.act} as the rest.`, c:`${uw(X.pp)} ${X.p1} were less likely to ${X.act}.` }[dir], { gate:"so" })] });
    add("turn", "What did it tell us?", `‘${R.f} ${X.of1}’ is true. But what is it the chance of?`, { dur:700, ask:askD(`The headline says ${fN}. That is the chance of…`, [[`${lcF(X.ger)}, given that they ${X.v}`, Yes(`it only looks at the ${X.of1}.`)], [`${X.ch}, given ${X.g1}`, `That is ${H(a, A)}. The headline only looks at the ${X.of1}.`], [`${lcF(X.ger)}, and ${X.ch}`, `That is out of everyone: ${kn(a)} of ${kn(N)}.`]]), w:[SENT(`Out of the ${X.of1}: ${kn(a)} of ${kn(W)}. Out of the ${X.pp} ${X.p1}: ${kn(a)} of ${kn(A)}.`, { gate:"turn" })] });
    if(dir === "a" && X.mk) add("cau", X.mk, "They go together. But why?", { dur:500, ask:askD(X.mk, [[`We can’t tell. ${X.alt}`, Yes("going together doesn’t tell us why.")], [`Yes: ${X.pp} ${X.p1} did it more often`, "They did. But something else could be the reason."], ["No: it was only luck", "It might be luck. But we can’t be sure of that either."]]), w:[SENT("Going together doesn’t tell us why.", { gate:"cau", ans:true })] });
    else add("hon", "An honest headline", "Which one tells the whole story?", { dur:500, ask:askD("Which headline is honest?", [[`${uw(pctH(a, A))} of ${X.pp} ${X.p1} ${X.v}, and ${pctH(b, B)} of the rest`, Yes("it compares the two groups.")], [`${R.f} ${X.of1} ${X.w1}`, "It’s true, but it leaves out everyone else."], [`Nobody ${dir === "c" ? X.p1 : X.p0} ${X.v1}`, `${kn(dir === "c" ? a : b)} of them ${/^was/.test(X.v1) ? "were" : "did"}.`]]), w:[SENT("An honest headline compares the two groups.", { gate:"hon", ans:true })] });
    add("live", "Explore", "New headlines. You may ask one question about each.", liveD());
  }
  const hiQ4 = t => t.replace(/given ([^?]*)/, (m, z) => `<b class="c3">given</b> ${z}`);
  /* ---------------- one question each ---------------- */
  const nw4 = last => { for(let i = 0; i < 400; i++){ const x = pick(Object.keys(CTX4).filter(z => z !== last)), pc = S.set.lvl === "c", st = pc ? .05 : .1, k = Math.round(1 / st), f = rnd(Math.round(k * .5), k - 1), d = pick([-1, 0, 1, 1]), e = d ? f + d * rnd(pc ? 3 : 2, pc ? 7 : 4) : f; if(e < 1 || e >= k || x === "helm" && d <= 0 || x === "raf" && d > 0) continue; return { x, f:r6(f * st), e:r6(e * st), pc, w:pick([12, 20, 30, 40, 60]), c:pick([5, 8, 12, 15, 20]), asked:null, call:null }; } return { x:"cap", f:.8, e:.8, pc:false, w:20, c:12, asked:null, call:null }; };
  const live4 = () => ({ P:{}, g:nw4(S.q.x), n:0, ok:0, st:0 }), dir4 = g => g.f > g.e + 1e-9 ? "a" : g.f < g.e - 1e-9 ? "c" : "b", sh4 = (g, v) => g.pc ? `${vs(v * 100)}%` : `${vs(v * 10)} in 10`;
  const hl4 = g => CTX4[g.x].t(g.pc ? `${vs(g.f * 100)}% of` : `${vs(g.f * 10)} out of 10`);
  function live4Card(){
    const L = needLive(), g = L.g, X = CTX4[g.x], T = `<div class="tiles">${tile("Right calls", `${L.ok} of ${L.n}`)}${tile("Good questions", L.st)}</div>`, S3 = [["a", `More likely to ${X.act}`], ["b", "No difference"], ["c", `Less likely to ${X.act}`]], w = `${uw(X.pp)} ${X.p1}`;
    if(g.call != null){ const D = dir4(g), Z = { a:`more of the ${X.of1} than of everyone. So they were more likely to ${X.act}.`, b:"just the same as everyone. So it made no difference.", c:`fewer of the ${X.of1} than of everyone. So they were less likely to ${X.act}.` }[D]; return `${T}${vsay(`${uw(sh4(g, g.f))} of the ${X.of1}, and ${sh4(g, g.e)} of everyone: ${Z} ${g.call === D ? g.asked === "all" ? "Right!" : "Right, but that was a guess." : "Look again."}`, g.call === D ? "good" : "bad")}<div class="ovBtns">${chip("nx4", 1, "Next headline", " go")}</div>`; }
    if(!g.asked) return `${T}<div class="vHead">You may ask one question</div><div class="ovBtns">${shufBy(S.q, [["all", `How many of everyone ${X.w1}?`], ["num", X.num], ["bad", X.bad]], g.x + g.f + g.w).map(z => chip("as4", z[0], z[1])).join("")}</div>`;
    const an = g.asked === "all" ? `${uw(sh4(g, g.e))} of everyone ${X.w1}.` : g.asked === "num" ? `${g.w}.` : X.cost(g.c); return `${T}${vsay(an)}<div class="vHead">${w} were…</div><div class="ovBtns">${S3.map(z => chip("cl4", z[0], z[1])).join("")}</div>`;
  }
  const ACT4 = { as4:(L, v) => { const g = L.g; if(g.asked || g.call != null) return; g.asked = v; if(v === "all"){ L.st++; goRun("rv4", 0, 1, { one:1000 }); } }, cl4:(L, v) => { const g = L.g; if(!g.asked || g.call != null) return; g.call = v; L.n++; if(dir4(g) === v) L.ok++; if(g.asked !== "all") goRun("rv4", 0, 1, { one:1000 }); }, nx4:L => { L.g = nw4(L.g.x); } };
  const HAND4 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  function scene4(k){
    const sp = [], u = G.u, R = S.R, q = S.q, X = R.X; if(G.card){ const P = clmP({ x:4, y:0, w:G.W - 8, h:G.H }, R.cl, { fs:1.25, max:3 }); P.y = Math.max(2, (G.H - P.h) / 2); clmS(sp, "m", P, {}); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), g = i => got(k, i);
    if(id === "live"){ const z = L.g, Y = CTX4[z.x], P = clmP(b, { s:Y.s, t:hl4(z) }), fb = clmB(b, P), run = k === S.step ? runOf("rv4") : null, e = run ? clamp(run.t / run.len, 0, 1) : 1, kn2 = z.asked === "all" || z.call != null, nn = 100, F = rowsP(fb, [{ lab:`Of every 100 ${Y.of1}`, k:Math.round(z.f * nn), n:nn, yes:Y.w1, no:"didn’t" }, kn2 ? { lab:`Of every 100 ${Y.pp}`, k:Math.round(z.e * nn), n:nn, yes:Y.w1, no:"didn’t" } : { lab:`Of every 100 ${Y.pp}`, q:1, k:0, n:1, yes:"" }]); clmS(sp, "cl", P, {}); rowsS(sp, "r", F, { t:1, tn:[1, kn2 ? e : 1] }); return sp; }
    const P = clmP(b, R.cl), fb = clmB(b, P); clmS(sp, "cl", P, { st:id !== "call" ? { v:"c", t:id === "ask" ? 1 : 1 } : null });
    if(id === "so" || id === "cau" || id === "hon"){ const D = R.D, h = Math.min(fb.h, u * 13), F = panF({ x:fb.x, y:fb.y + (fb.h - h) * midY(), w:fb.w, h }, D); panS(sp, "p", F, D, { o:id === "so" ? seg(G.e, .2, .9) : 1 }); return sp; }
    const T = tabP(fb, { R:X.r, C:X.c, big:9 }), v = [[R.a, R.c, R.A], [R.b, R.d, R.B], [R.W, R.c + R.d, R.N]], kwn = id === "call" || id === "ask" ? 0 : id === "with" ? seg(G.e, .1, .9) : 1, row = id === "with" ? 0 : id === "wout" ? 1 : -1, gp = row < 0 ? 0 : g(id), tu = id === "turn" ? g("turn") : 0, ty = row >= 0 ? seg(G.e, .5, 1) : 0;
    tabS(sp, "t", T, { val:(i, j) => { const kwd = j === 0 || kwn > 0; if(!kwd) return { h:"?", c:"#7c3aed" }; const o = j === 0 ? 1 : kwn; let f = null; if(i === row && ty > .5) f = j === 0 && gp > .5 ? GVC.p : GVC.w; if(tu > .5 && j === 0) f = i === 0 ? GVC.p : GVC.w; return { h:v[i][j], c:COL.ink, f, o }; } }); return sp;
  }

  /* ================= tab 5: says who? ================= */
  const PT5 = [[1, 0], [2, -2], [3, -6]], SW5 = ["Not sure", "Fairly sure", "Certain"], sg5 = v => v > 0 ? `+${v}` : v < 0 ? `${MINUS}${-v}` : "0", PQ5 = { a:{ n:10, r:5, w:"half of the time" }, b:{ n:20, r:15, w:"3 times in 4" }, c:{ n:10, r:9, w:"9 times in 10" } };
  const OWN5 = [];   /* claims that this class has written: they join the game until the page is closed */
  const val5 = (z, s) => z.r * PT5[s][0] + (z.n - z.r) * PT5[s][1];
  function derive5(q){ return { q, C:q.own ? [q.cl] : q.c.map(clmOf), P:PQ5[q.own ? "a" : q.l] }; }
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), n = R.C.length;
    R.C.forEach((c, i) => add(`k${i}`, q.own ? "Your claim" : `Claim ${i + 1} of ${n}`, VNOTE, { dur:700, ask:{ q:"Valid, not valid, or can’t you tell?", opts:[["v", VW.v], ["n", VW.n], ["c", VW.c]], ok:c.v, keep:true, ms:1400, why:["v", "n", "c"].reduce((m, z) => { m[z] = z === c.v ? Yep(c.y) : c.h; return m; }, {}) }, w:[SENT(`${VW[c.v]}. ${c.y}`, { gate:`k${i}`, ans:q.own })] }));
    if(!q.own){ const z = R.P, V = [0, 1, 2].map(s => val5(z, s)), b = V.indexOf(Math.max(...V)); add("pts", "How sure are you?", "In the team game, you also say how sure you are: 1, 2 or 3.", { dur:700, ask:{ q:`Say you’re right ${z.w}. Over ${z.n} claims, which one gets you the most points?`, opts:[0, 1, 2].map(s => ["abc"[s], `Always say ${s + 1}`]), ok:"abc"[b], keep:true, ms:1600, why:[0, 1, 2].reduce((m, s) => { m["abc"[s]] = s === b ? Yes(`${z.r} × ${PT5[s][0]}${PT5[s][1] ? ` ${MINUS} ${z.n - z.r} × ${-PT5[s][1]}` : ""} = ${vs(V[s])} points.`) : s > b ? `When you’re wrong, that costs ${-PT5[s][1]} points a time. You’d be wrong ${z.n - z.r} times.` : `You’d get only ${PT5[s][0]} point${s ? "s" : ""} each time you’re right.`; return m; }, {}) }, w:[SENT(`Right ${z.r} times and wrong ${z.n - z.r}: ${[0, 1, 2].map(s => `say ${s + 1}, ${vs(V[s])}`).join("; ")}.`, { gate:"pts" }), SENT("The points reward teams that know how sure to be.", { gate:"pts", ans:true })] }); }
    add("live", "Explore", "Two teams, six claims. Hold up your calls together.", liveD());
  }
  /* ---------------- the team game ---------------- */
  const newG5 = () => { const D = shuffle(deckOf(S.set.lvl)), O5 = OWN5.slice(-6), need = 6 - O5.length, K = []; ["v", "n", "c"].forEach(v => { if(K.length < need){ const c = D.find(z => z.v === v); if(c) K.push(c); } }); D.forEach(c => { if(K.length < need && !K.includes(c)) K.push(c); }); return { D:O5.concat(shuffle(K)), i:0, pk:[{ v:null, s:null }, { v:null, s:null }], sh:false, pts:[0, 0], cal:[[0, 0], [0, 0], [0, 0]] }; };
  const live5 = () => ({ P:{}, g:newG5() }), end5 = g => g.i >= g.D.length, set5 = p => p.v != null && p.s != null, sc5 = (g, t) => { const p = g.pk[t]; return set5(p) ? PT5[p.s][p.v === g.D[g.i].v ? 0 : 1] : 0; };
  function live5Card(){
    const L = needLive(), g = L.g; if(end5(g)){ const d = g.pts[0] - g.pts[1], C = g.cal.map((z, i) => z[1] ? `<tr><td>${i + 1}: ${lcF(SW5[i])}</td><td>${z[0]} of ${z[1]}</td></tr>` : "").join(""); return `${tmT(g.pts)}${vsay(d ? `${TEAM[d > 0 ? 0 : 1]} wins.` : "A draw.", "good")}${C ? `<table class="pts"><tr><th>When you said</th><th>You were right</th></tr>${C}</table>` : ""}<div class="ovBtns">${chip("ng5", 1, "Play again", " go")}</div>`; }
    const c = g.D[g.i], hd = `<div class="vHead">Claim ${g.i + 1} of ${g.D.length}</div>`;
    if(g.sh){ const ln = t => { const p = g.pk[t]; if(!set5(p)) return ""; const ok = p.v === c.v, z = sc5(g, t); return `<div class="vRow"><span><b class="tm${t}">${TMK[t]}</b> ${VW[p.v]}, ${lcF(SW5[p.s])}</span><b style="color:${ok ? "#15803d" : "#b91c1c"}">${sg5(z)}</b></div>`; }; return `${tmT(g.pts)}${hd}${ln(0)}${ln(1)}${vsay(`<b>${VW[c.v]}.</b> ${c.y}`, "good")}<div class="ovBtns">${chip("nx5", 1, g.i < g.D.length - 1 ? "Next claim" : "Who won?", " go")}</div>`; }
    const row = t => { const p = g.pk[t], b = (a, v, h, on) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${a}" data-v="${t}${v}" aria-pressed="${on}">${h}</button>`; return `<div class="tmR"><b class="tm${t}">${TMK[t]}</b><div class="r">${["v", "n", "c"].map(v => b("vd5", v, VW[v], p.v === v)).join("")}</div><div class="r2"><span>How sure?</span>${[0, 1, 2].map(s => b("sr5", s, String(s + 1), p.s === s)).join("")}</div></div>`; };
    return `${tmT(g.pts)}${hd}${row(0)}${row(1)}<div class="ovBtns">${chip("sh5", 1, "Show it", " go", !(set5(g.pk[0]) || set5(g.pk[1])))}</div>`;
  }
  const ACT5 = {
    vd5:(L, v) => { const g = L.g; if(end5(g) || g.sh) return; g.pk[+v[0]].v = v[1]; }, sr5:(L, v) => { const g = L.g; if(end5(g) || g.sh) return; g.pk[+v[0]].s = +v[1]; },
    sh5:L => { const g = L.g; if(end5(g) || g.sh || !(set5(g.pk[0]) || set5(g.pk[1]))) return; [0, 1].forEach(t => { const p = g.pk[t]; if(!set5(p)) return; g.pts[t] += sc5(g, t); g.cal[p.s][1]++; if(p.v === g.D[g.i].v) g.cal[p.s][0]++; }); g.sh = true; goRun("sh5", 0, 1, { one:1700 }); },
    nx5:L => { const g = L.g; if(!g.sh || end5(g)) return; g.i++; g.pk = [{ v:null, s:null }, { v:null, s:null }]; g.sh = false; }, ng5:L => { L.g = newG5(); }
  };
  const HAND5 = { at:() => null, down:() => false, move:() => {}, up:() => {} };
  /* what each call is worth. z: { n, r } right r times out of n, and t from 0 to 1 how much of the sum is there; best: the one to pick out */
  function ptsS(sp, key, b, o){
    const u = G.u, w = Math.min(b.w, u * 42), g = u * .7, cw = (w - 2 * g) / 3, z = o.z, h = Math.min(b.h, u * (z ? 11 : 6.4)), x0 = b.x + (b.w - w) / 2, y = b.y + (b.h - h) * midY(); [0, 1, 2].forEach(s => { const x = x0 + s * (cw + g), on = z && o.best === s && o.t > .7, cx = x + cw / 2, fx = (t, k) => Math.min(ft(k), (cw - u * .8) / Math.max(1e-6, txW(t, 1, "ui"))), L = [[String(s + 1), 1.7, "#6d28d9"], [SW5[s], 1.05, COL.ink], [`Right: ${sg5(PT5[s][0])}`, 1.1, "#15803d"], [`Wrong: ${sg5(PT5[s][1])}`, 1.1, "#b91c1c"]]; let q = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="${on ? "#dcfce7" : "#fff"}" stroke="${on ? "#15803d" : "#a78bfa"}" stroke-width="${on ? 4 : 2.2}"/>`; const st = z ? 1.55 : (h / u - 2.5) / 3; L.forEach(([t, k, c], i) => { q += oneText(cx, y + u * (1.75 + i * st), t, fx(t, k), "middle", "ui", c, 1, false); }); sp.push(rawS(key + s, q, { z:1 }));
      if(z && o.t > 0){ const v = val5(z, s), T = [`${z.r} right: ${sg5(z.r * PT5[s][0])}`, `${z.n - z.r} wrong: ${sg5((z.n - z.r) * PT5[s][1])}`, `${sg5(v)} points`]; sp.push(rawS(key + "r" + s, `<path d="M${f1(x + u * .6)} ${f1(y + u * 7.1)}H${f1(x + cw - u * .6)}" stroke="#cbd5e1" stroke-width="1.6"/>` + T.map((t, i) => oneText(cx, y + u * (8.2 + i * 1.15 + (i > 1 ? .15 : 0)), t, fx(t, i > 1 ? 1.2 : .98), "middle", "ui", i > 1 ? COL.ink : COL.line, 1, false)).join(""), { z:2, o:o.t })); } });
  }
  function scene5(k){
    const sp = [], u = G.u, R = S.R, q = S.q; if(G.card){ const P = clmP({ x:4, y:0, w:G.W - 8, h:G.H }, R.C[0], { fs:1.25, max:3 }); P.y = Math.max(2, (G.H - P.h) / 2); clmS(sp, "m", P, {}); return sp; }
    const b = roomK(k), id = idC(k), L = needLive(), g = i => got(k, i), big5 = { fs:1.7, max:b.w > u * 26 ? 3 : 4, mh:b.h * .42 };
    if(id === "pts"){ bubS(sp, "b", b, `If you’re right ${R.P.w}, how sure should you say you are?`); const H = bubH(b), z = R.P, V = [0, 1, 2].map(s => val5(z, s)); ptsS(sp, "p", { x:b.x, y:b.y + H + u * .6, w:b.w, h:b.h - H - u * .8 }, { z, t:g("pts"), best:V.indexOf(Math.max(...V)) }); return sp; }
    if(id === "live"){
      const z = L.g; if(end5(z)){ bubS(sp, "b", b, "That’s all the claims. Who won?"); const H = bubH(b), h = Math.min(b.h - H - u * 2, u * 12), y0 = b.y + H + u + (b.h - H - u * 2 - h) * midY(), w = Math.min((b.w - u) / 2, u * 14); [0, 1].forEach(t => { const x = b.x + b.w / 2 + (t ? u * .5 : -u * .5 - w), win = z.pts[t] >= z.pts[1 - t]; sp.push(rawS("e" + t, `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u)}" fill="${win ? "#fef9c3" : "#f8fafc"}" stroke="${win ? "#ca8a04" : "#cbd5e1"}" stroke-width="${win ? 4 : 2}"/>${oneText(x + w / 2, y0 + h * .3, TMK[t], u * 2.6, "middle", "ui", t ? "#0f766e" : "#6d28d9", 1, false)}${oneText(x + w / 2, y0 + h * .5, TEAM[t], Math.min(ft(1.3), w * .86 / txW(TEAM[t], 1, "ui")), "middle", "ui", COL.ink, 1, false)}${oneText(x + w / 2, y0 + h * .82, sg5(z.pts[t]).replace("+", ""), u * 2.8, "middle", "ui", COL.ink, 1, false)}`, { z:1 })); }); return sp; }
      const c = z.D[z.i], P = clmP(b, c, big5), fb = clmB(b, P), run = k === S.step ? runOf("sh5") : null, e = run ? clamp(run.t / run.len, 0, 1) : 1; clmS(sp, "c" + z.i, P, { st:z.sh ? { v:c.v, t:seg(e, 0, .35) } : null }); if(z.sh){ if(c.R) rowsS(sp, "r" + z.i, rowsP(fb, c.R), { t:seg(e, .3, 1), tc:seg(e, .85, 1) }); } else ptsS(sp, "p", fb, {}); return sp;
    }
    const i = +id[1] || 0, c = R.C[i], P = clmP(b, c, big5), fb = clmB(b, P), e = g(id); clmS(sp, "c" + i, P, { st:e > 0 ? { v:c.v, t:seg(e, 0, .35) } : null }); if(c.R && e > .3) rowsS(sp, "r" + i, rowsP(fb, c.R), { t:seg(e, .3, 1), tc:seg(e, .85, 1) }); return sp;
  }

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEAL = ["st", "now", "fun", "split", "so", "run", "sw", "thou", "who", "same", "ways", "pick", "ch", "try", "with", "wout", "turn", "k0", "k1", "k2", "pts"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 }, CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 2:HAND2, 3:HAND3, 4:HAND4, 5:HAND5 }, LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ if(k === S.step && !G.card) G.vw = null; return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ const l = set.lvl; return Math.random() < .3 ? pick(listOf(t, l))() : gen(t, l); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.l, q.th, q.r, q.b, q.k, q.say, q.A, q.B, q.made, q.kd, q.w, q.n, q.m, q.p, q.x, q.c, q.cl]); }

  /* ---------------- the question card ---------------- */
  const CP = {
    1:(q, R) => ({ t:"Is it due?", s:R.keep ? "A bag, and you keep them" : { coin:"A fair coin", spin:"A fair spinner", put:"A bag, and you put them back" }[q.th], ic:"due", slot:q.own ? `${uw(R.many)}.<br>Is ${R.w.B} more likely now?` : `‘${R.cl.t}’<br>Is that right?`, note:"" }),
    2:(q, R) => ({ t:"Made up?", s:"What does luck look like?", ic:"made", slot:q.own ? "Strip A is yours. A coin made strip B.<br>Would you be caught?" : `Two strips of ${R.n} coin flips.<br>One is real, and somebody made the other one up. Which one?`, note:"" }),
    3:(q, R) => ({ t:"Fifty-fifty?", s:"Count the ways", ic:"half", slot:`‘${R.D.t}’<br>Is that right?`, note:"" }),
    4:(q, R) => ({ t:"What’s missing?", s:R.X.s === "ad" ? "A made-up advertisement" : "A made-up headline", ic:"miss", slot:"Is it valid, or not?<br>Can you tell?", note:"", H:150 }),
    5:(q, R) => ({ t:"Says who?", s:q.own ? "Your own claim" : "Three claims, and a team game", ic:"says", slot:"Valid, not valid, or can’t you tell?", note:q.own ? "" : "All of the claims are made up.", H:150 })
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

  /* ---------------- your own: counts from your class, or your own emails ---------------- */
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
      get BXT(){ return BXT; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CL(){ return CL; },
      get CLC(){ return CLC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COL3(){ return COL3; },
      get CP(){ return CP; },
      get CTX4(){ return CTX4; },
      get CW3(){ return CW3; },
      get D36(){ return D36; },
      get DECK(){ return DECK; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E3(){ return E3; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get F3(){ return F3; },
      get FAIR(){ return FAIR; },
      get FL(){ return FL; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GN(){ return GN; },
      get GR(){ return GR; },
      get GRP(){ return GRP; },
      get GVC(){ return GVC; },
      get GW(){ return GW; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND2(){ return HAND2; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HAND5(){ return HAND5; },
      get HANDS(){ return HANDS; },
      get HANDS_UP(){ return HANDS_UP; },
      get HC(){ return HC; },
      get HD(){ return HD; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOLD_(){ return HOLD_; },
      get HTs(){ return HTs; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get K3(){ return K3; },
      get KEPT(){ return KEPT; },
      get L1(){ return L1; },
      get L2(){ return L2; },
      get L3(){ return L3; },
      get L4(){ return L4; },
      get L5(){ return L5; },
      get LASTR(){ return LASTR; },
      get LCM(){ return LCM; },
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
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NF(){ return NF; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORDG(){ return ORDG; },
      get OVS(){ return OVS; },
      get OWN5(){ return OWN5; },
      get PANC(){ return PANC; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PLC(){ return PLC; },
      get PM(){ return PM; },
      get PN(){ return PN; },
      get PQ5(){ return PQ5; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get PT5(){ return PT5; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RN(){ return RN; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SETN(){ return SETN; },
      get SNT(){ return SNT; },
      get SQ(){ return SQ; },
      get SRC(){ return SRC; },
      get ST(){ return ST; },
      get STAMP(){ return STAMP; },
      get STFC(){ return STFC; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SURV(){ return SURV; },
      get SW5(){ return SW5; },
      get SYM(){ return SYM; },
      get TABC(){ return TABC; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARGET(){ return TARGET; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get THING(){ return THING; },
      get TIXF(){ return TIXF; },
      get TMK(){ return TMK; },
      get TW(){ return TW; },
      get TWC(){ return TWC; },
      get TWP(){ return TWP; },
      get VC(){ return VC; },
      get VF(){ return VF; },
      get VFIT(){ return VFIT; },
      get VNOTE(){ return VNOTE; },
      get VW(){ return VW; },
      get W1(){ return W1; },
      get W3(){ return W3; },
      get WL(){ return WL; },
      get Yep(){ return Yep; },
      get Yes(){ return Yes; },
      get abc2(){ return abc2; },
      get absR(){ return absR; },
      get all3(){ return all3; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askF(){ return askF; },
      get askN(){ return askN; },
      get askZ(){ return askZ; },
      get atLeast(){ return atLeast; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get axisS(){ return axisS; },
      get bA(){ return bA; },
      get bB(){ return bB; },
      get bag1(){ return bag1; },
      get bagF(){ return bagF; },
      get bagOf(){ return bagOf; },
      get bagS(){ return bagS; },
      get ballH(){ return ballH; },
      get barP(){ return barP; },
      get barsF(){ return barsF; },
      get barsS2(){ return barsS2; },
      get best1(){ return best1; },
      get better2(){ return better2; },
      get big(){ return big; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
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
      get cT(){ return cT; },
      get cU(){ return cU; },
      get cU2(){ return cU2; },
      get callB(){ return callB; },
      get callT(){ return callT; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardWrap(){ return cardWrap; },
      get cellOf(){ return cellOf; },
      get chD(){ return chD; },
      get chH(){ return chH; },
      get chLine(){ return chLine; },
      get chV(){ return chV; },
      get chalB(){ return chalB; },
      get chgs(){ return chgs; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clA(){ return clA; },
      get claim1(){ return claim1; },
      get clamp(){ return clamp; },
      get clmB(){ return clmB; },
      get clmOf(){ return clmOf; },
      get clmP(){ return clmP; },
      get clmS(){ return clmS; },
      get clrV(){ return clrV; },
      get cmpH(){ return cmpH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt3(){ return cnt3; },
      get cntG(){ return cntG; },
      get cntS(){ return cntS; },
      get cntW(){ return cntW; },
      get codeAt(){ return codeAt; },
      get codeC(){ return codeC; },
      get codeP(){ return codeP; },
      get codeT(){ return codeT; },
      get codeXY(){ return codeXY; },
      get coinH(){ return coinH; },
      get countM(){ return countM; },
      get counterH(){ return counterH; },
      get crowd1(){ return crowd1; },
      get crowdR(){ return crowdR; },
      get crowdS(){ return crowdS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get deckOf(){ return deckOf; },
      get declutter(){ return declutter; },
      get def3(){ return def3; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get derive5(){ return derive5; },
      get dieH(){ return dieH; },
      get diffG(){ return diffG; },
      get dir4(){ return dir4; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get end5(){ return end5; },
      get ends10(){ return ends10; },
      get envH(){ return envH; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqv4(){ return eqv4; },
      get esc(){ return esc; },
      get evB(){ return evB; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get faceR(){ return faceR; },
      get facs(){ return facs; },
      get farP(){ return farP; },
      get farW(){ return farW; },
      get fieldS(){ return fieldS; },
      get figH(){ return figH; },
      get fitV(){ return fitV; },
      get fitW(){ return fitW; },
      get fitX(){ return fitX; },
      get fitsR(){ return fitsR; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get funP(){ return funP; },
      get funS(){ return funS; },
      get gBtn(){ return gBtn; },
      get gO(){ return gO; },
      get gcd(){ return gcd; },
      get gen(){ return gen; },
      get gets(){ return gets; },
      get giv(){ return giv; },
      get goIn(){ return goIn; },
      get goRun(){ return goRun; },
      get goesW(){ return goesW; },
      get goneH(){ return goneH; },
      get gosW(){ return gosW; },
      get got(){ return got; },
      get grB(){ return grB; },
      get gridF(){ return gridF; },
      get grows(){ return grows; },
      get grpAt(){ return grpAt; },
      get half2(){ return half2; },
      get halves(){ return halves; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiG(){ return hiG; },
      get hiGH(){ return hiGH; },
      get hiH(){ return hiH; },
      get hiQ4(){ return hiQ4; },
      get hiS(){ return hiS; },
      get hist2(){ return hist2; },
      get hitB(){ return hitB; },
      get hitG(){ return hitG; },
      get hitTab(){ return hitTab; },
      get hl4(){ return hl4; },
      get hoopH(){ return hoopH; },
      get idAt(){ return idAt; },
      get idAtT(){ return idAtT; },
      get idC(){ return idC; },
      get in100(){ return in100; },
      get inC(){ return inC; },
      get inG(){ return inG; },
      get inP(){ return inP; },
      get inR(){ return inR; },
      get inRR(){ return inRR; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isF(){ return isF; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kOf(){ return kOf; },
      get kept(){ return kept; },
      get kn(){ return kn; },
      get labF(){ return labF; },
      get labH(){ return labH; },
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
      get log3(){ return log3; },
      get lollyH(){ return lollyH; },
      get look(){ return look; },
      get lookC(){ return lookC; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get mailF(){ return mailF; },
      get mailS(){ return mailS; },
      get makeQ(){ return makeQ; },
      get manH(){ return manH; },
      get manT(){ return manT; },
      get maxRun(){ return maxRun; },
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
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get mkC(){ return mkC; },
      get mkFair(){ return mkFair; },
      get mkMade(){ return mkMade; },
      get mlN(){ return mlN; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n3(){ return n3; },
      get neat4(){ return neat4; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newB1(){ return newB1; },
      get newG5(){ return newG5; },
      get nextCh(){ return nextCh; },
      get niceT(){ return niceT; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noAb(){ return noAb; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numAt(){ return numAt; },
      get numS(){ return numS; },
      get numV(){ return numV; },
      get numsOf(){ return numsOf; },
      get nw2(){ return nw2; },
      get nw4(){ return nw4; },
      get ofN(){ return ofN; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get only(){ return only; },
      get onlyP(){ return onlyP; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get over1(){ return over1; },
      get p0n(){ return p0n; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1n(){ return p1n; },
      get pCh(){ return pCh; },
      get pN(){ return pN; },
      get packV(){ return packV; },
      get pairF(){ return pairF; },
      get pairG(){ return pairG; },
      get pairH(){ return pairH; },
      get panF(){ return panF; },
      get panO(){ return panO; },
      get panS(){ return panS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctH(){ return pctH; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get pillV(){ return pillV; },
      get pillsM(){ return pillsM; },
      get pinS2(){ return pinS2; },
      get plG(){ return plG; },
      get plS(){ return plS; },
      get placeP(){ return placeP; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pplS(){ return pplS; },
      get primeQ(){ return primeQ; },
      get ptsS(){ return ptsS; },
      get pw(){ return pw; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get regD(){ return regD; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get row2(){ return row2; },
      get rows2(){ return rows2; },
      get rowsP(){ return rowsP; },
      get rowsS(){ return rowsS; },
      get rrH(){ return rrH; },
      get runAt(){ return runAt; },
      get runLe(){ return runLe; },
      get runOf(){ return runOf; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get runsOf(){ return runsOf; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get sameG(){ return sameG; },
      get save(){ return save; },
      get sayB(){ return sayB; },
      get sayG(){ return sayG; },
      get sayIt(){ return sayIt; },
      get sayN(){ return sayN; },
      get sc5(){ return sc5; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get set5(){ return set5; },
      get setB(){ return setB; },
      get setChips(){ return setChips; },
      get setH(){ return setH; },
      get setTab(){ return setTab; },
      get sg5(){ return sg5; },
      get sh4(){ return sh4; },
      get shapeV(){ return shapeV; },
      get shapesP(){ return shapesP; },
      get share4(){ return share4; },
      get shareB(){ return shareB; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get slotV(){ return slotV; },
      get slotsOf(){ return slotsOf; },
      get sntG(){ return sntG; },
      get sockH(){ return sockH; },
      get spin3(){ return spin3; },
      get spinH(){ return spinH; },
      get sqrQ(){ return sqrQ; },
      get squareG(){ return squareG; },
      get stF(){ return stF; },
      get stPplS(){ return stPplS; },
      get stageS(){ return stageS; },
      get stallH(){ return stallH; },
      get standT(){ return standT; },
      get stepF(){ return stepF; },
      get stepS(){ return stepS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stepsFor(){ return stepsFor; },
      get stmpS(){ return stmpS; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get stripP(){ return stripP; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get sumT(){ return sumT; },
      get tabP(){ return tabP; },
      get tabPic(){ return tabPic; },
      get tabS(){ return tabS; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get thing1(){ return thing1; },
      get thingH(){ return thingH; },
      get tickH(){ return tickH; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tit2(){ return tit2; },
      get tix(){ return tix; },
      get tixF(){ return tixF; },
      get tmT(){ return tmT; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get treeS(){ return treeS; },
      get tsp(){ return tsp; },
      get twoO(){ return twoO; },
      get twoP(){ return twoP; },
      get twoS(){ return twoS; },
      get tx(){ return tx; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get under(){ return under; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get upN(){ return upN; },
      get uw(){ return uw; },
      get val5(){ return val5; },
      get valH(){ return valH; },
      get valS(){ return valS; },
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
      get wayP(){ return wayP; },
      get wayS(){ return wayS; },
      get ways3(){ return ways3; },
      get wd1(){ return wd1; },
      get wholeS(){ return wholeS; },
      get wrapB(){ return wrapB; },
      get wrapT(){ return wrapT; },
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
   GIVEN THAT (gv) — when we know something, only some people count now.
   The same two things the other way round are a different group. And a
   claim is only as good as the group it is about.
   ===================================================================== */
const { giv, hiGH } = WI, { DECK, clmOf } = SW, claimsOf = l => DECK.filter(c => c.l === l);
const askG = h => { const t = h.replace(/^The chance/, "What is the chance").replace(/, (<b[^>]*>)?then(<\/b>)? the chance/, ", what is the chance").replace(/, the chance/, ", what is the chance").replace("the fraction who", "what fraction"); return t + "?"; };
const givQ = (R, g, x, f) => hiGH(giv(R, g, x, f)).replace("also can ", "can also "), GX = [["A", "B"], ["B", "A"], ["A", "b"], ["B", "a"], ["a", "B"], ["b", "A"]], hitN = (R, g, x) => cntL(R, GRP[g].filter(c => GRP[x].includes(c))), FMS = { sweet:["of", "given"], mild:["given", "if", "pick"], medium:["given", "if", "know", "of"], spicy:["given", "know", "if", "pick"] };
const inW = (R, g) => `the ${PCF(R)(R.V[g])} who ${R.say[g]}`, wiR = (R, o) => wiQ(mqR(R, { tab:2 }), Object.assign({ start:"call", stop:"call", only:["call", "one", "two", "why"], land:"one" }, o));
/* ---------- who is still in? ---------- */
function gvTap(level){
  const R = crw(level), g = pick(level === "sweet" ? ["A", "B"] : ["A", "B", "a", "b"]), T = GRP[g], tab = half(), q = `One ${R.one} was picked in secret. All you know is that they <b>${R.say[g]}</b>. Tap everyone who is <b>still in</b>.`, why = () => `Only ${inW(R, g)} count now: ${NW(sumL(T.map(c => R.n[c])))} = ${R.V[g]}. Whether they ${/[Aa]/.test(g) ? R.say.B : R.say.A} doesn’t matter yet.`, miss = `Some of the ones who ${R.say[g]} ${/[Aa]/.test(g) ? alsoS(R.say.B) : alsoS(R.say.A)}, and some don’t. They all count.`, ex = `Do all of them ${R.say[g]}?`;
  if(tab){ const G = tabPk(tabR(R, null, { noTot:true })), m = G.C.map(c => cOf(c.i, c.j)), sol = m.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0), f = onlyC(T, ["group", "groups"], ex, g === g.toUpperCase() ? miss : ""); return PKQ({ cat:"gv-group", key:"tp" + g + tab, q, why }, { G, sol, what:["box", "boxes"], how:"Tap the boxes.", chk:on => f(on.map(i => m[i])) }); }
  return PKQ({ cat:"gv-group", key:"tp" + g + tab, q, why }, { G:vennPk(vnR(R)), sol:T, what:["region", "regions"], how:"Tap the regions. Outside is a region too.", chk:onlyC(T, ["group", "groups"], ex, g === g.toUpperCase() ? miss : "") });
}
/* ---------- a chance when we know something ---------- */
function gvCh(level){
  const R = level === "spicy" ? crwP() : crw(level), [g, x] = pick(level === "sweet" ? GX.slice(0, 2) : level === "mild" ? GX.slice(0, 4) : GX), k = hitN(R, g, x), d = R.V[g], f = pick(FMS[level]), tab = half(), u = PCF(R);
  return NUMQ({ cat:"gv-ch", key:"ch" + f + tab, q:askG(givQ(R, g, x, f)), pic:tab ? tabQ(tabR(R)) : vennQ(vnR(R)), same:false, ...(g === "B" && x === "A" ? wiR(R, { after:true, start:"one", stop:"one", only:["one", "two", "why"] }) : g === "A" && x === "B" ? wiR(R, { after:true, start:"two", stop:"two", only:["one", "two", "why"], land:"two" }) : {}), calc:R.P, why:() => `Only ${inW(R, g)} count now. Of those, ${u(k)} ${R.say[x]}: ${cntF(k, d)}.` },
    [chF(rat(k, d), "f", [[rat(k, R.N), `That is out of everyone. Now we know that they ${R.say[g]}, so only ${u(d)} are still in.`], [rat(k, R.V[x]), `That is the other way round: it looks at the ones who ${R.say[x]}.`], [rat(R.V[x], R.N), "That is the chance before we know anything."], [rat(d, R.N), `That is the chance that they ${R.say[g]}. We already know that.`], [rat(d - k, d), `That is the chance that they ${R.say[{ A:"a", a:"A", B:"b", b:"B" }[x]]}.`], [rat(R.V[x], d), `Not all ${u(R.V[x])} are in the group that is left.`]])], "@0@");
}
/* ---------- the same words, turned round ---------- */
function gvWay(level){
  const R = crw(level), m = R.m, tab = half(), O = (d, no) => [FR(m, d), no], f = pick(FMS[level]);
  return FORMQ({ cat:"gv-way", key:"way" + tab, q:"The same two things, the other way round. Which chance is which?", pic:tab ? tabQ(tabR(R)) : vennQ(vnR(R)), ...wiR(R, { land:"two" }), why:() => `Both have the same ${m} on top: the ones who ${R.say[3]}. The first looks at ${inW(R, "B")}. The second looks at ${inW(R, "A")}.` },
    [rowPick(givQ(R, "B", "A", f), [O(R.b), O(R.a, `That looks at the ones who ${R.say.A}. Who are we told about?`), O(R.N, "That is out of everyone, before we know anything.")]), rowPick(givQ(R, "A", "B", f), [O(R.a), O(R.b, `That looks at the ones who ${R.say.B}. Who are we told about?`), O(R.N, "That is out of everyone, before we know anything.")])]);
}
/* ---------- which is bigger? ---------- */
function gvBig(level){
  const R = crw(level), big = R.b < R.a ? 0 : 1, [p, q] = [givQ(R, "B", "A", "given"), givQ(R, "A", "B", "given")], small = big ? "A" : "B", bg = big ? "B" : "A";
  return FORMQ({ cat:"gv-way", key:"big", q:`${R.N} ${R.ppl}: ${R.a} ${R.say.A}, ${R.b} ${R.say.B}, and ${R.m} said yes to both. Which chance is bigger?`, ...wiR(R, { after:true, only:["one", "two", "why"], start:"one", stop:"one", land:"why" }), why:() => `The same ${R.m} are on top both times. ${FR(R.m, R.V[small])} is bigger than ${FR(R.m, R.V[bg])}, because ${R.m} is a bigger share of a smaller group.` },
    [rowOrd("The bigger one is", [[p, `That is ${FR(R.m, R.b)}. The other one is ${FR(R.m, R.a)}.`], [q, `That is ${FR(R.m, R.a)}. The other one is ${FR(R.m, R.b)}.`]], big), rowPick("Because", [[`the same ${R.m} are a bigger share of a smaller group`], [`more people ${R.say[bg]}`, "That makes the group bigger, so the same people are a smaller share of it."], ["the two chances are really the same", "They look at different groups."]])]);
}
/* ---------- which sentence is about whom? ---------- */
function gvWho(level){
  const R = crw(level), n = level === "sweet" ? 3 : 4, f = shuffle(FMS[level === "sweet" ? "mild" : "medium"]), L = shuffle([["A", givQ(R, "A", "B", f[0]), "A"], ["B", givQ(R, "B", "A", f[1]), "B"], ["N", `The chance that a ${R.one} ${R.say1[3]}`, "N"]].concat(n > 3 ? [half() ? ["A", givQ(R, "A", "B", f[2]), "A"] : ["B", givQ(R, "B", "A", f[2]), "B"]] : [])), W = { A:`The ones who ${R.say.A}`, B:`The ones who ${R.say.B}`, N:"Everyone" };
  return SORTQ({ cat:"gv-group", key:"who", q:"Which people does each sentence <b>look at</b>?", keep:true, nudge:"Find what we already know. ‘Given’, ‘if’, ‘of’ and ‘knowing that’ all point to it.", why:() => "‘Given’, ‘if’, ‘of the’ and ‘knowing that’ come before what we already know. That is the group. With only ‘and’, nobody has been ruled out." }, L.map(z => [z[1], z[0]]), [["A", W.A], ["B", W.B], ["N", W.N]]);
}
/* ---------- say the same thing ---------- */
function gvSame(level){
  const R = crw(level), [g, x] = pick(level === "sweet" ? GX.slice(0, 2) : GX.slice(0, 4)), F2 = shuffle(["of", "given", "if", "know", "pick"]).slice(0, 4), no = { A:"a", a:"A", B:"b", b:"B" };
  return CH({ cat:"gv-way", key:"sm" + F2[0], q:`Which one says the same as this?<span class="sayQ">${givQ(R, g, x, F2[0])}</span>`, why:() => `Both look at the ones who ${R.say[g]}, and count the ones who ${R.say[x]}.` }, [[givQ(R, g, x, F2[1])], [givQ(R, x, g, F2[2]), `That is turned round: it looks at the ones who ${R.say[x]}.`], [`The chance that a ${R.one} ${R.say1[g]} and ${R.say1[x]}`, "‘And’ looks at everyone. Here we already know something."]].concat(level === "sweet" ? [] : [[givQ(R, no[g], x, F2[3]), `That looks at the ones who ${R.say[no[g]]}.`]]), 4);
}
/* ---------- if, then, turned round ---------- */
const IFT = [                                                /* [if, then, true?, turned true?, why, what turning round needs, stage] */
  ["it is a square", "it is a rectangle", 1, 0, "Every square has 4 right angles. But a 2 by 5 rectangle isn’t a square.", 1], ["a number is a multiple of 10", "it is a multiple of 5", 1, 0, "15 is a multiple of 5, but not of 10.", 1], ["a number is even", "it ends in 0, 2, 4, 6 or 8", 1, 1, "They say the same thing, so both ways are true.", 1], ["a triangle has three equal sides", "it has three equal angles", 1, 1, "Each one makes the other happen.", 1], ["it is a Saturday", "it is the weekend", 1, 0, "The weekend could be a Sunday.", 1], ["a ticket won a prize", "it was in the raffle", 1, 0, "Most tickets in the raffle win nothing.", 1],
  ["a number is odd", "it is prime", 0, 0, "9 is odd, and not prime. And 2 is prime, but not odd.", 2], ["a number is a multiple of 6", "it is a multiple of both 2 and 3", 1, 1, "6 = 2 × 3, so each one makes the other happen.", 2], ["two events are complementary", "they are mutually exclusive", 1, 0, "A 1 and a 6 on one die are mutually exclusive, but it could be a 3.", 2], ["a quadrilateral is a rhombus", "it is a kite", 1, 0, "A kite can have two short sides and two long ones.", 2], ["a number is a square number", "it is even", 0, 0, "9 is square, and odd. And 6 is even, but not square.", 2], ["a shape has three sides", "its angles add to 180°", 1, 1, "Triangles do, and no other shape does.", 2],
  [`${"<i class=\"lv\">x</i>"} = 3`, `${"<i class=\"lv\">x</i>"}<sup>2</sup> = 9`, 1, 0, `${"<i class=\"lv\">x</i>"} could also be −3.`, 3], ["a number is less than 1", "its square is less than 1", 0, 0, "−5 is less than 1, and its square is 25. The other way round is true for every number.", 3], ["an even number is a square number", "it is a multiple of 4", 1, 0, "12 is a multiple of 4, but it isn’t a square number.", 3], ["two events that could each happen are mutually exclusive", "they are dependent", 1, 0, "Two reds from a bag are dependent, and they can both happen.", 3]
].map((z, i) => i === 13 ? ["a number’s square is less than 1", "the number is less than 1", 1, 0, "−5 is less than 1, and its square is 25.", 3] : z);
function gvTurn(level){ const s = LVN[level], z = pick(IFT.filter(t => s === 0 ? t[5] === 1 : s === 1 ? t[5] <= 2 : t[5] >= 2)), y = t => t.replace(/^a number is/, "it is"), A = z[0], B = z[1];
  const T = turnW(A, B); return FORMQ({ cat:"gv-turn", key:"if", q:"Is each one <b>always</b> true?", why:() => z[4] }, [rowYN(`If ${A}, then ${B}.`, !!z[2], z[2] ? "Try to break it. Can you find one that doesn’t fit?" : "Try some examples. One that doesn’t fit is enough."), rowYN(`Turned round: if ${T[0]}, then ${T[1]}.`, !!z[3], z[3] ? "Try to break it. Can you find one that doesn’t fit?" : "Turning a sentence round can make it untrue. Look for one that doesn’t fit.")]); void y; }
const TURN = { "it is a rectangle":["it is a rectangle", "it is a square"], "it is a multiple of 5":["a number is a multiple of 5", "it is a multiple of 10"], "it ends in 0, 2, 4, 6 or 8":["a number ends in 0, 2, 4, 6 or 8", "it is even"], "it has three equal angles":["a triangle has three equal angles", "it has three equal sides"], "it is the weekend":["it is the weekend", "it is a Saturday"], "it was in the raffle":["a ticket was in the raffle", "it won a prize"], "it is prime":["a number is prime", "it is odd"], "it is a multiple of both 2 and 3":["a number is a multiple of both 2 and 3", "it is a multiple of 6"], "they are mutually exclusive":["two events are mutually exclusive", "they are complementary"], "it is a kite":["a quadrilateral is a kite", "it is a rhombus"], "it is even":["a number is even", "it is a square number"], "its angles add to 180°":["the angles of a shape add to 180°", "it has three sides"], "the number is less than 1":["a number is less than 1", "its square is less than 1"], "it is a multiple of 4":["an even number is a multiple of 4", "it is a square number"], "they are dependent":["two events that could each happen are dependent", "they are mutually exclusive"] };
const turnW = (A, B) => TURN[B] || [B, A];
/* ---------- does the clue help? ---------- */
function indC(level, yes){
  for(let i = 0; i < 900; i++){ const N = pick(lowL(level) ? [20, 24, 30, 36, 40] : [60, 80, 90, 100, 120]), a = rnd(5, N - 5), b = rnd(5, N - 5), m0 = a * b / N; if(a === b || a > N * .8 || b > N * .8) continue; const d = lowL(level) ? rnd(2, 4) : rnd(4, 12), m = yes ? m0 : Math.round(m0) + (half() ? d : -d); if(!isInt(m) || m < 2 || m > Math.min(a, b) - 2 || N - a - b + m < 2 || a - m === b - m || yes && rat(a, N).d > 10) continue; return crowdR({ th:THS(level), N, a, b, m }); } return crowdR({ th:["hat", "bal"], N:40, a:20, b:16, m:yes ? 8 : 12 }); }
function gvInd(level){
  const yes = half(), R = indC(level, yes), p0 = rat(R.a, R.N), p1 = rat(R.m, R.b), k = yes ? 1 : p1.v > p0.v ? 0 : 2, B0 = R.say.B;
  return FORMQ({ cat:"gv-ind", key:"in" + yes, q:`Somebody is picked. Then you find out that they <b>${B0}</b>. Does that change the chance that they <b>${R.say.A}</b>?`, pic:tabQ(tabR(R)), calc:true, why:() => `Before: ${cntF(R.a, R.N)}. After: ${cntF(R.m, R.b)}. ${yes ? "It is the same share of a smaller group, so the two are independent." : `That is ${k ? "less" : "more"}, so the two are dependent.`}` },
    [rowPick("The chance before", [[FR(R.a, R.N)], [FR(R.a, R.V.a), "Out of everyone, not just the others."], [FR(R.m, R.N), "That is the chance of both."]]), rowPick("The chance after", [[FR(R.m, R.b)], [FR(R.m, R.a), `Now only the ones who ${B0} count. How many is that?`], [FR(R.m, R.N), "Not everyone counts now."]]), rowOrd("So the chance", [["goes up", "Write both as decimals, and compare."], ["stays the same", "Write both as decimals, and compare."], ["goes down", "Write both as decimals, and compare."]], k)]);
}
function gvMk(level){
  const R = indC(level === "spicy" ? "medium" : "mild", true), bx = ["3", "2", "1", "0"], P = tbOv(tabR(R, id => bx.includes(id) ? { box:1 } : undefined), "A two-way table to fill in");
  return OVQ({ cat:"gv-ind", key:"mk", q:`Fill in the table so that knowing whether they ${R.say.B} <b>makes no difference</b> to the chance that they ${R.say.A}.`, calc:true, why:() => `Of everyone, ${cntF(R.a, R.N)} ${R.say.A}. So it has to be the same share of the ${R.b} who ${R.say.B}: ${R.m}. Then the rows and columns give the rest.` }, bx.map(id => Fn(R.V[id], { al:R.say[id], w:"sm" }, id === "3" ? [[R.a - R.b, ""], [Math.min(R.a, R.b), `Then everyone in the smaller group would ${/^can/.test(R.say.A) ? R.say.A : "be in both"}.`]].filter(z => z[1]) : [])), P, bx.map(id => [P.g.X(RCI[id][1]), P.g.Y(RCI[id][0])]));
}
/* ---------- a small share of a big group ---------- */
const SPX = {
  spam:{ all:"emails", A:"Spam", nA:"Not spam", B:"Says FREE", nB:"Doesn’t", s:v => `${v}% of them are spam`, f:v => `${v}% of the spam says FREE`, g:v => `${v}% of the other emails say FREE too`, q:"An email says FREE. What is the chance that it is spam?", rev:"That is the other way round: how much of the spam says FREE.", mq:"FREE" },
  toy:{ all:"toys", A:"Faulty", nA:"Works", B:"Light flashes", nB:"No light", s:v => `${v}% of them are faulty`, f:v => `the checking machine flashes for ${v}% of the faulty ones`, g:v => `it also flashes for ${v}% of the ones that work`, q:"The machine flashes for a toy. What is the chance that the toy is faulty?", rev:"That is the other way round: how often it flashes for a faulty toy." },
  rain:{ all:"days", A:"Rain", nA:"Dry", B:"Siren", nB:"No siren", s:v => `it rains on ${v}% of them`, f:v => `the rain siren goes off on ${v}% of the wet days`, g:v => `it also goes off on ${v}% of the dry days`, q:"The siren goes off. What is the chance that it is a wet day?", rev:"That is the other way round: how often it goes off on a wet day." }
};
function spm(level){ for(let i = 0; i < 300; i++){ const N = level === "sweet" || level === "mild" ? 100 : 1000, s = pick(N === 100 ? [10, 20, 30, 40] : [5, 10, 20, 30]), f = pick([50, 60, 70, 80, 90]), g = pick(N === 100 ? [10, 20] : [5, 10, 20]), S = N * s / 100, x = S * f / 100, y = (N - S) * g / 100; if(![S, x, y].every(isInt) || x === y || x < 2 || y < 2) continue; return { N, s, f, g, S, x, y, k:pick(Object.keys(SPX)) }; } return { N:1000, s:10, f:90, g:20, S:100, x:90, y:180, k:"spam" }; }
const spT = (z, f) => { const c = SPX[z.k], V = { 0:{ 0:z.x, 1:z.y, 2:z.x + z.y }, 1:{ 0:z.S - z.x, 1:z.N - z.S - z.y, 2:z.N - z.x - z.y }, 2:{ 0:z.S, 1:z.N - z.S, 2:z.N } }; return { R:[c.B, c.nB], C:[c.A, c.nA], v:(i, j) => { const r = f ? f(i, j) : undefined; return r === undefined ? vs(V[i][j]) : r; }, V }; }, spW = z => { const c = SPX[z.k]; return `Out of ${vs(z.N)} ${c.all}, ${c.s(z.s)}. ${cap(c.f(z.f))}, and ${c.g(z.g)}.`; }, spMq = (z, o) => z.k === "spam" ? wiQ({ tab:5, s:z.s, f:z.f, g:z.g, f2:Math.max(10, z.f - 30), g2:Math.max(1, Math.round(z.g / 5)), N:z.N, w:"FREE", w2:"WINNER" }, o) : {};
function gvSpT(level){
  const z = spm(level), low = lowL(level), bx = low ? [[0, 0], [0, 1], [0, 2]] : [[2, 0], [0, 0], [0, 1], [0, 2]], T = spT(z, (i, j) => bx.some(b => b[0] === i && b[1] === j) ? { box:1 } : i === 1 ? null : undefined), P = tbOv(T, "A two-way table to fill in"), c = SPX[z.k];
  return OVQ({ cat:"gv-base", key:"st" + z.k, q:`${spW(z)} Fill in the boxes.`, calc:true, why:() => `${z.s}% of ${vs(z.N)} is ${z.S}. ${z.f}% of ${z.S} is ${z.x}. ${z.g}% of the other ${vs(z.N - z.S)} is ${z.y}. That is ${z.x + z.y} altogether, and most of them ${z.x > z.y ? "are" : "aren’t"} ‘${c.A}’.` }, bx.map(([i, j]) => Fn(T.V[i][j], { al:`${i < 2 ? T.R[i] : "Total"}, ${j < 2 ? T.C[j] : "Total"}`, w:"sm" }, i === 0 && j === 0 ? [[z.N * z.f / 100, `Take ${z.f}% of the ${z.S}, not of everything.`]] : i === 0 && j === 1 ? [[z.N * z.g / 100, `Take ${z.g}% of the other ${vs(z.N - z.S)}, not of everything.`], [z.S * z.g / 100, `Take ${z.g}% of the other ${vs(z.N - z.S)}.`]] : [])), P, bx.map(([i, j]) => [P.g.X(j), P.g.Y(i)]));
}
function gvSpC(level){
  const z = spm(level), c = SPX[z.k], t = z.x + z.y, given = level !== "spicy";
  return NUMQ({ cat:"gv-base", key:"sc" + z.k, q:`${given ? `Here are ${vs(z.N)} ${c.all}. ` : `${spW(z)} `}${c.q}`, pic:given ? tabQ(spT(z)) : "", ...spMq(z, given ? { start:"cnt", stop:"cnt", only:["cnt", "given", "why"], land:"given" } : { after:true, start:"cnt", only:["cnt", "given", "why"], land:"given" }), calc:!lowL(level), why:() => `Only ${t} count now: ${z.x} + ${z.y}. Of those, ${z.x} are ‘${c.A}’: ${cntF(z.x, t)}, ${abtP(z.x / t)}.` },
    [chF(rat(z.x, t), "f", [[rat(z.x, z.S), c.rev], [rat(z.x, z.N), "Not everything counts now. We already know something."], [rat(z.S, z.N), "That is the chance before we know anything."], [rat(z.y, t), `That is the chance that it is ‘${c.nA}’.`], [rat(z.x, z.y), "Out of all the ones that are left, not just the others."]])], "@0@");
}
/* ---------- the second branches of a tree ---------- */
function gvTree(level){
  const R = crw(level === "spicy" ? "medium" : level), v = [[R.n[3], R.a], [R.n[1], R.a], [R.n[2], R.V.a], [R.n[0], R.V.a]], bx = level === "mild" ? [0, 2] : [0, 1, 2], z = i => bx.includes(i) ? { box:1 } : FN(...v[i]), sA = R.A.sh, sB = R.B.sh, ND = (k, i) => k ? [i % 2 ? `No` : sB, i % 2 ? KGRY : KB] : [i ? "No" : sA, i ? KGRY : KA], P = trOv({ br:[2, 2], node:ND, ch:[[FN(R.a, R.N), FN(R.V.a, R.N)], [z(0), z(1), z(2), z(3)]], W:520, endW:46, gap:86, top:-14, pw:54, fc:17, fs:15, sm:{ gap:134, top:-26, pw:36, endW:24, fs:12 }, md:{ gap:96, top:-16 } }, "A tree diagram"), g = P.g;
  return OVQ({ cat:"gv-tree", key:"tr", q:`The first branches ask <b>${R.A.lab.toLowerCase()}?</b> The second branches ask <b>${R.B.lab.toLowerCase()}?</b> Use the table to fill in the tree.`, pic:tabQ(tabR(R)), sideBy:true, calc:false, why:() => `Each second branch is a chance given the first. Of the ${R.a} who ${R.say.A}, ${R.n[3]} ${R.say.B}: ${FR(R.n[3], R.a)}. Of the ${R.V.a} who ${R.say.a}, ${R.n[2]} ${R.say.B}: ${FR(R.n[2], R.V.a)}.` },
    bx.map(i => Fq(rat(...v[i]), { noW:true, ch:true, al:`${i < 2 ? R.say.A : R.say.a}, then ${i % 2 ? R.say.b : R.say.B}`, slips:[[rat(v[i][0], R.N), `Not out of everyone. Only the ${v[i][1]} on this branch count now.`], [rat(v[i][0], i % 2 ? R.V.b : R.b), "That is the other way round. Which group is on this branch?"], [rat(v[i ^ 1][0], v[i][1]), "That is the other branch from the same place."]] })), P, bx.map(i => g.mid(1, i, .74)));
}
/* ---------- from chances alone ---------- */
function gvPct(level){
  for(let i = 0; i < 300; i++){ const a = pick([20, 25, 30, 40, 50, 60, 75, 80]), c = pick([20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), m = a * c / 100; if(!isInt(m) || m < 5 || c === a) continue; const as = pick(["p", "d"]), P1 = v => pp1(v, as), th = THS(level), A = PR[th[0]], B = PR[th[1]], s = sayG(A, B), rev = level === "mild" || half();
    return NUMQ({ cat:"gv-pct", key:"pc" + rev, q:rev ? `${as === "d" ? `The chance that someone ${sayG(A, B, 1).A} is ${P1(a)}` : `${P1(a)} of a crowd ${s.A}`}. ${as === "d" ? `If they ${s.A}, the chance that they ${s.B} is ${P1(c)}` : `Of those, ${P1(c)} ${s.B}`}. ${as === "d" ? "What is the chance of <b>both</b>?" : "What percentage of the whole crowd said yes to <b>both</b>?"}` : `One person is picked from a crowd. The chance that they ${s.A} is ${P1(a)}. The chance of both that and that they ${s.B} is ${P1(m)}. What is the chance that they ${s.B}, <b>given that</b> they ${s.A}?`, calc:true, why:() => rev ? `Take a share of a share: ${NW(`${P1(c)} of ${P1(a)}`)} is ${NW(`${vs(c / 100)} × ${vs(a / 100)}`)} = ${as === "p" ? `${vs(m / 100)} = ${P1(m)}` : P1(m)}.` : `Only ${P1(a)} of the crowd is still in, and ${P1(m)} is both. ${NW(`${P1(m)} ÷ ${P1(a)}`)} = ${as === "p" ? `${vs(c / 100)} = ${P1(c)}` : P1(c)}. Try it with 100 people: ${m} of ${a}.` },
      [chF(rat(rev ? m : c, 100), as, rev ? [[c / 100, `That is out of the ones who ${s.A}, not out of everyone.`], [(a + c) / 100 <= 1 ? (a + c) / 100 : -1, "That adds. Take a share of a share."], [Math.abs(a - c) / 100, "That subtracts. Take a share of a share."]].filter(z => z[0] >= 0) : [[m / 100, "That is out of everyone. How many are still in?"], [a * m / 1e4, "That multiplies. How much of the group that is left said yes to both?"], [(a - m) / 100, "That is how many said yes to the first only."], [(100 - c) / 100, "That is the chance that they didn’t."]])], "@0@"); }
  return null;
}
const abtP = v => `${isInt(r6(v * 100)) ? "" : "about "}${abP(v, 0)}`, pp1 = (v, as) => as === "p" ? `${vs(v)}%` : `${vs(r6(v / 100))}`;
/* ---------- how many? ---------- */
function gvNum(level){
  const R = crw(level), p = rat(R.m, R.b), as2 = level === "medium"; for(let i = 0; i < 200; i++){ const d = pick([2, 3, 4, 5]), n = rnd(1, d - 1), g = rnd(3, 12) * d, k = g * n / d, th = THS(level), s = sayG(PR[th[0]], PR[th[1]]); if(rat(n, d).d !== d || k < 2) continue; void R; void p; void as2;
    return NUMQ({ cat:"gv-pct", key:"nm", q:`${g} people ${s.A}. If someone ${s.A.startsWith("can") ? s.A : sayG(PR[th[0]], PR[th[1]], 1).A}, the chance that they ${s.B} is ${FR(n, d)}. How many people said yes to <b>both</b>?`, calc:false, why:() => `The chance is about those ${g} people only. ${NW(`${FR(n, d)} of ${g}`)} is ${k}.` }, [Fn(k, {}, [[g - k, "That is how many said yes to the first only."], [g * d / n, "That divides. Take a share of the group."], [g / d, n > 1 ? `That is ${FR(1, d)} of them.` : ""]].filter(z => z[1]))], "@0@"); } return null;
}
/* ---------- what else do we need to know? ---------- */
const MISS = [
  ["“8 of the 10 winners wore a Lucky Duck cap!”", "How many of everyone wore one", [["How many caps are in the shop", "That says nothing about who won."], ["How big the prizes were", "That doesn’t compare the two groups."]], "If 8 in 10 of everyone wore a cap, the cap made no difference."],
  ["“6 out of 10 late students came by bus.”", "How many of the students who were on time came by bus", [["How long the bus trip takes", "We can’t compare the two groups with that."], ["How many buses there are", "We can’t compare the two groups with that."]], "If 6 in 10 of the others came by bus too, the bus made no difference."],
  ["“7 out of 10 people hurt at the skate park wore a helmet.”", "How many of the people who weren’t hurt wore a helmet", [["What the helmets cost", "That says nothing about who was hurt."], ["How many ramps there are", "That says nothing about helmets."]], "If 9 in 10 of the others wore one, helmets go with fewer injuries."],
  ["“9 out of 10 people who passed the quiz had used the Zip app.”", "How many of the people who didn’t pass had used it", [["How many questions were in the quiz", "Everyone had the same quiz."], ["Who made the app", "That doesn’t compare the two groups."]], "If 9 in 10 of the others used it too, the app made no difference."],
  ["“Most of the people who found the hidden key were wearing blue.”", "How many of everyone were wearing blue", [["Where the key was hidden", "That doesn’t compare blue with the rest."], ["What the key opens", "That says nothing about what people wore."]], "If most of the crowd wore blue, most finders would too."],
  ["“Half of the balloons that popped were red.”", "How many of all the balloons were red", [["How loud the pop was", "That doesn’t compare red with the rest."], ["Who was holding them", "Compare red balloons with the other colours first."]], "If half of all the balloons were red, red ones popped no more than the rest."],
  ["“5 of the 6 people who got wet had an umbrella.”", "How many of the people who stayed dry had one", [["What time the rain started", "It rained on everyone."], ["What colour the umbrellas were", "That doesn’t compare the two groups."]], "If nearly everyone had an umbrella, that is no surprise."]
];
function gvMiss(level){ const z = pick(MISS); void level; return CH({ cat:"gv-claim", key:"ms", q:`${z[0].replace(/^“/, '<span class="claim">“') + "</span>"}What do you need to know before you can compare?`, why:() => z[3] }, [[z[1]]].concat(z[2]), 3); }
/* ---------- valid, not valid, or can’t tell ---------- */
const VDL = [["v", "Valid"], ["n", "Not valid"], ["c", "Can’t tell"]], bitsOf = l => ({ sweet:["a"], mild:["a", "b"], medium:["b", "c"], spicy:["c", "b"] })[l];
function gvSort(level){
  const D = bitsOf(level).flatMap(claimsOf), L = []; shuffle(D).forEach(c => { if(L.length < 3 && L.filter(z => z.v === c.v).length < 2) L.push(c); });
  return SORTQ({ cat:"gv-claim", key:"cl", q:"Is each claim <b>valid</b>, <b>not valid</b>, or do we need to know more?", keep:true, nudge:"Say why out loud before you change your answer.", why:() => whyN(L.map(c => c.y)) }, L.map(c => [`“${c.t}”`, c.v]), VDL);
}
/* the reason that settles it, and two that don’t */
const WHYC = {
  a1:["the coin doesn’t remember", ["tails is due after three heads", "Does the coin know what it did last time?"], ["three heads in a row can’t happen", "They can. It has a chance of ⅛."]], a2:["only 1 of the 100 tickets is mine", ["there are two results, so each is a half", "Count the tickets, not the results."], ["we don’t know who else has a ticket", "It doesn’t matter: there are 100 tickets, and 1 is mine."]], a3:["all six sides have the same chance", ["a 6 is the highest, so it is harder to get", "The die doesn’t know which number is the highest."], ["we don’t know what was rolled before", "It doesn’t matter. A die has no memory."]],
  a4:["we don’t know how many of everyone wore a cap", ["8 out of 10 is a lot of people", "It is a lot of the winners. What about the rest?"], ["caps can’t be lucky", "That may be so, but the numbers alone don’t show it."]], a6:["we don’t know how many of each colour there are", ["there are two colours, so each is a half", "There could be 1 red and 9 blues."], ["red and blue counters are the same size", "What matters is how many there are."]], a7:["people in that queue already like the big wheel", ["nine out of ten is nearly everyone", "Nearly everyone they asked. Who did they ask?"], ["nobody can love a big wheel", "Plenty of people do."]], a9:["every winner has a ticket, but not every ticket wins", ["everyone with a ticket has the same chance", "That is true, but it doesn’t make a win certain."], ["we don’t know who has the winning tickets", "It says ‘sure to win’. Is that right for all 1,000?"]], a10:["both dips could be empty", ["half and half make a whole", "That adds the chances. Somebody could get none in both."], ["the second dip is always better", "The chance is the same each time."]], a11:["the three parts are the same size", ["there are three colours", "What if one part were bigger?"], ["the spinner hasn’t been spun yet", "The chance doesn’t need a spin."]], a12:["the spinner hasn’t changed", ["red is on a lucky run", "Has anything about the spinner changed?"], ["blue is due", "The spinner doesn’t remember."]],
  b1:["1 red and 4 blues are left in the bag", ["there were as many reds as blues", "There were. What is left now?"], ["reds always come out first", "Any counter could come out first."]], b2:["you could miss every time", ["six rolls have six chances of 1 in 6, and that adds to 1", "Adding counts the people with two sixes twice."], ["a six is harder to get than the rest", "All six sides have the same chance."]], b3:["one of each can happen in two ways", ["there are three results", "They aren’t all equally likely."], ["two heads is the most likely", "It is as likely as two tails."]], b5:["it should stay dry on about 3 days in every 10", ["70% means it will rain", "It means it is more likely than not."], ["forecasts are always wrong", "One day can’t show that."]], b6:["we don’t know what the chance was before", ["double is always more than a half", "Double 1% is only 2%."], ["gold tickets cost more", "That doesn’t change the chance."]], b8:["4 is even, and it isn’t a multiple of 10", ["every multiple of 10 is even", "That is true. Now read the second half."], ["we would have to check every number", "One number that doesn’t fit is enough."]], b9:["you get a prize or you don’t", ["30 and 70 look right together", "Why do they have to add to 100%?"], ["the stall wants to keep its prizes", "That isn’t a reason about the chances."]], b10:["the people who get both in were counted twice", ["each shot is a new chance, so add them", "Try it with three shots: 120%?"], ["the second shot is harder", "We’re told it has the same chance."]], b11:["they only asked 4 people", ["3 out of 4 is more than half", "Of the people they asked. How many is that?"], ["nobody drinks Fizzy Frog", "Some people chose it."]],
  c1:["we don’t know how many of everyone wore a helmet", ["7 out of 10 is more than half", "It is more than half of the people who were hurt. What about the rest?"], ["helmets never stop you being hurt", "We can’t see that from these numbers."]], c2:["each exact order is 1 of 64", ["six heads looks too neat to be luck", "Each order is just as likely, neat or not."], ["heads and tails should even out", "They often do, but not in one special order."]], c4:["the first six has already happened", ["two sixes is always 1 in 36", "That is before the first roll."], ["a six can’t come up twice", "It can. The die doesn’t remember."]], c5:["about 48% of people get no six, and that is less than half", ["four rolls are 4 chances in 6", "Adding counts some people twice."], ["a six always comes in the first six rolls", "It doesn’t have to."]], c6:["50% of 10% is 5%", ["10 + 50 = 60", "50% of what?"], ["chances can’t go up", "They can, if the stall changes."]], c9:["we don’t know how many other emails say FREE", ["90% is nearly all of them", "It is nearly all of the spam."], ["spam always says FREE", "10% of it doesn’t."]], c11:["no single go has to win", ["1 in 100 means one win in every 100 goes", "On average. It isn’t a promise."], ["100 goes add up to a chance of 1", "Adding counts the people who win twice."]], c12:["six players are too few to tell", ["5 out of 6 is most people", "It is most of six people."], ["the stall must be broken", "It could just be luck."]]
};
function gvWhy(level){
  const D = bitsOf(level).flatMap(claimsOf).filter(c => WHYC[c.id]), c = pick(D), [ok, n1, n2] = WHYC[c.id], k = ["v", "n", "c"].indexOf(c.v);
  return FORMQ({ cat:"gv-claim", key:"wy", q:`<span class="claim">“${c.t}”</span>`, why:() => c.y }, [rowOrd("The claim is", [["valid", c.h], ["not valid", c.h], ["we can’t tell", c.h]], k), rowPick("Because", [[ok], n1, n2])]);
}
/* ---------- make a crowd ---------- */
const MKP = [[[1, 2], [1, 3], [3, 3, 6, 4]], [[1, 2], [1, 4], [2, 2, 6, 5]], [[2, 3], [1, 2], [4, 2, 4, 3]], [[1, 3], [1, 2], [3, 6, 3, 2]], [[3, 4], [1, 2], [3, 1, 3, 5]], [[2, 5], [2, 3], [4, 6, 2, 3]], [[3, 5], [1, 4], [3, 2, 9, 4]]];
function gvMake(level){
  const [p, q, S] = pick(MKP), R = crowdR({ th:THS("sweet"), N:S.reduce((a, b) => a + b, 0), a:S[0] + S[2], b:S[0] + S[1], m:S[0] }), bx = ["3", "2", "1", "0"], P = tbOv(tabR(R, id => ({ box:1 }), { noTot:true }), "A two-way table to fill in"); void level;
  const it = OVQ({ cat:"gv-make", key:"mk", q:`Make up a crowd. Of the ones who <b>${R.say.B}</b>, ${FR(...p)} ${R.say.A}. Of the ones who <b>${R.say.A}</b>, ${FR(...q)} ${R.say.B}. Fill in the table.`, calc:false, why:() => `One way: ${S[0]} in both. ${S[0]} of ${S[0] + S[1]} is ${FR(...p)}, and ${S[0]} of ${S[0] + S[2]} is ${FR(...q)}. The last box can be any number.` }, bx.map((id, i) => Fn(S[i], { al:R.say[id], w:"sm" })), P, bx.map(id => [P.g.X(RCI[id][1]), P.g.Y(RCI[id][0])]));
  it.steps[0].chk = V => { const [m, b2, a1] = V.map(z => z.x); if(V.some(z => !Number.isInteger(z.x) || z.x < 0)) return "These are people, so use whole numbers, 0 or more."; if(!m) return "Somebody has to be in both, or the chances would be 0."; if(m * p[1] !== p[0] * (m + b2)) return `Of the ${m + b2} who ${R.say.B}, ${m} ${R.say.A}. That is ${cntF(m, m + b2)}, not ${FR(...p)}.`; return m * q[1] === q[0] * (m + a1) ? true : `Of the ${m + a1} who ${R.say.A}, ${m} ${R.say.B}. That is ${cntF(m, m + a1)}, not ${FR(...q)}.`; }; return it;
}
/* ---------- what went wrong? ---------- */
const GVM = {
  all:l => { const R = crw(l); return { q:`“${R.m} of the ${R.N} ${R.say[3]}. So if someone ${R.say1.B}, the chance that they ${R.say.A} is ${FR(R.m, R.N)}.”`, pic:tabQ(tabR(R)), L:[[`Only the ${R.b} who ${R.say.B} count now`], [`Only the ${R.a} who ${R.say.A} count now`, `We are told that they ${R.say.B}.`], ["The top number should be a total", `The top is right: ${R.m} ${R.say[3]}.`]], w:`The chance is ${cntF(R.m, R.b)}.` }; },
  turn:l => { const R = crw(l); return { q:`“${FR(R.m, R.a)} of the ones who ${R.say.A} ${alsoS(R.say.B)}. So ${FR(R.m, R.a)} of the ones who ${R.say.B} ${alsoS(R.say.A)}.”`, pic:vennQ(vnR(R)), L:[["It has been turned round, and the other group is a different size"], ["Both should be out of everyone", "‘Of the ones who’ says which group to look at."], ["The top number should change", `The same ${R.m} are in both.`]], w:`The other way round it is ${cntF(R.m, R.b)}.` }; },
  spam:l => { const z = Object.assign(spm("medium"), { k:"spam" }); return { q:`“${z.f}% of spam says FREE. This email says FREE, so there is a ${z.f}% chance that it is spam.”`, pic:tabQ(spT(z)), L:[["Lots of emails that aren’t spam say FREE too"], ["The chance should be 100%", "Some emails that say FREE aren’t spam."], [`It should be ${z.s}%`, "That is the chance before we read it."]], w:`${z.x + z.y} emails say FREE, and ${z.x} of them are spam. That is ${abtP(z.x / (z.x + z.y))}.` }; },
  first:l => { const n = pick([3, 4, 5]); return { q:`“I’ve flipped ${wordN(n)} heads in a row. ${cap(wordN(n + 1))} in a row has a chance of ${FR(1, 2 ** (n + 1))}, so that’s my chance of a head now.”`, L:[["The first heads have already happened"], ["The coin should even out", "The coin doesn’t remember."], [`It should be ${FR(1, 2 ** n)}`, `That was the chance of the first ${wordN(n)}, before they happened.`]], w:`Given that there are already ${wordN(n)} heads, only one flip is left: ${FR(1, 2)}.` }; },
  comp:l => { const R = crw(l); return { q:`“Given that they ${R.say.B}, the chance that they ${R.say.A} is ${FR(R.m, R.b)}. So given that they ${R.say.b}, it is ${FR(R.b - R.m, R.b)}.”`, pic:tabQ(tabR(R)), L:[["That is a different group of people, so count them again"], ["The two chances should be the same", "Only when knowing makes no difference."], ["They should be multiplied", "Each one is a share of its own group."]], w:`Of the ${R.V.b} who ${R.say.b}, ${R.n[1]} ${R.say.A}: ${cntF(R.n[1], R.V.b)}. The two don’t have to add to 1.` }; }
};
const gvMis = misQ("gv-mis", GVM, { sweet:["all", "first"], mild:["all", "turn", "first"], medium:["turn", "spam", "comp", "first"], spicy:["spam", "comp", "turn"] });
const GVA = [
  ["The chance of A, given B, is the same as the chance of B, given A.", "s", "Only when the two groups are the same size, or nobody is in both."], ["The chance of A, given B, is at least as big as the chance of A and B.", "a", "The same people on top, out of a smaller group."], ["When we find out something, the chance goes up.", "s", "It can go up, go down or stay the same."], ["If A and B are independent, knowing B doesn’t change the chance of A.", "a", "That is what independent means."], ["If A and B are mutually exclusive, the chance of A, given B, is 0.", "a", "If B happened, A can’t have."],
  ["Given that A has happened, the chance of ‘not A’ is more than 0.", "n", "A has happened, so ‘not A’ is out. Its chance is 0."], ["If two events could each happen, and are mutually exclusive, knowing one tells you nothing about the other.", "n", "It tells you that the other one didn’t happen."], ["The chance of A, given B, is more than 1.", "n", "It is still part of a group."], ["If most winners wore a cap, most people who wore a cap won.", "s", "It depends on how many people wore one."], ["If a sentence is true, it is still true when you turn it round.", "s", "Every square is a rectangle, but not the other way round."], ["The chance of A, given B, and the chance of ‘not A’, given B, add to 1.", "a", "Everyone in B is in one of them."]
];
const gvAsn = level => asnQ({ cat:"gv-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Draw a small table, and try it." }, GVA, 3);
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
