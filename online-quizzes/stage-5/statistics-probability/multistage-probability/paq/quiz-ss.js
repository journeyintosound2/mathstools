/* =====================================================================
   PROBABILITY A — STUDENT QUIZZES (2026-12-27)   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/probability-a-quiz/parts/*.js, the card, the marking and
   the page of the Fractions and Decimals family (tools/fractions-quiz,
   which has them from tools/linear-quiz), the shared calculator
   (tools/quiz-frame/calc), and the engines of the teaching tools Two
   Shots (ENG.tw), Does It Remember? (ENG.dr), At Least One (ENG.al) and
   Stand-In (ENG.sn), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/chance or tools/relate), then re-run
   tools/probability-a-quiz/build.py.

   Five pages, one engine (window.PAQ.scope): Every Outcome (eo) · A Share
   of a Share (ss) · At Least One (al) · Simulations (sm) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions. Stage 5 Core: MA5-PRO-C-01.

   Some answers are MADE: outcomes are tapped on a grid or at the ends of a
   tree, the faces of a stand-in are painted, a tree is filled in where its
   numbers go. Any right answer is right: the answer is tested, never
   compared with ours.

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
const CFG = Object.assign({ scope:"mix", tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed", short:"Mixed", mastery:"multistage-probability-mixed" }, window.PAQ || {});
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
ENG.tw = (function(HOOK){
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
  const STORE = "mmt.twoShots.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Two shots", 2:"Price battle", 3:"Every outcome", 4:"Three in a row", 5:"Our class" };
  const SET0 = { tab:1, lvl:"a", ctx:"mix", form:"f", foe:"team" };
  /* the stalls: it = one go; y and n = it came off, or it didn't */
  const CX = {
    hoop:{ n:"Hoops", it:"shot", its:"shots", y:"in", x:"out", verb:"shoots" },
    bin:{ n:"Bin toss", it:"throw", its:"throws", y:"in", x:"out", verb:"throws" },
    ring:{ n:"Ring toss", it:"ring", its:"rings", y:"on", x:"off", verb:"throws" }
  };
  const IC = { hoop:`<path d="M5 3h14v9H5zM9.500 12.500h5M9.700 12.500l.900 6h2.800l.900-6"/><path d="M12 12v0"/>`, bin:`<path d="M6 8h12l-1.600 12H7.600zM6 8c0-1.300 12-1.300 12 0M10 11l.500 6M14 11l-.500 6"/><circle cx="12" cy="3.600" r="1.600"/>`, ring:`<path d="M10.500 3h3v5c2 1 2.500 2 2.500 4v8H8v-8c0-2 .500-3 2.500-4z"/><ellipse cx="12" cy="8.500" rx="6" ry="2.200"/>` };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA5-PRO-C-01", "Solves problems involving probabilities in multistage chance experiments and simulations", false];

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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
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


  /* ---------------- tab 1: two shots, and where the crowd goes ---------------- */
  /* [first, second, prize, across, down]: across × down people, so that every group is a whole number of people */
  const Q1 = {
    a:[[[2, 5], [2, 5], 50, 10, 10], [[1, 2], [1, 2], 20, 10, 10], [[3, 5], [3, 5], 25, 10, 10], [[4, 5], [4, 5], 25, 10, 10], [[3, 10], [3, 10], 100, 10, 10], [[1, 5], [1, 5], 100, 10, 10], [[1, 10], [1, 10], 200, 10, 10]],
    b:[[[3, 5], [1, 2], 30, 10, 10], [[4, 5], [1, 2], 20, 10, 10], [[7, 10], [2, 5], 25, 10, 10], [[9, 10], [1, 5], 50, 10, 10], [[1, 2], [3, 10], 40, 10, 10], [[3, 5], [3, 10], 50, 10, 10], [[2, 5], [1, 2], 20, 10, 10], [[7, 10], [1, 2], 20, 10, 10], [[4, 5], [3, 10], 25, 10, 10]],
    c:[[[2, 3], [3, 4], 12, 12, 8], [[1, 4], [2, 3], 30, 12, 9], [[4, 5], [1, 5], 50, 10, 10, "back"], [[1, 3], [1, 4], 60, 12, 8], [[1, 2], [7, 10], 20, 10, 10, "back"], [[5, 6], [3, 5], 10, 12, 10], [[3, 5], [1, 10], 100, 10, 10, "back"], [[3, 4], [2, 3], 10, 12, 9], [[1, 6], [3, 4], 40, 12, 8], [[2, 5], [1, 5], 50, 10, 10, "back"]]
  };
  const mk1 = (z, l, cx) => ({ tab:1, l, cx, a:z[0], b:z[1], prize:z[2], C:z[3], D:z[4], k:z[5] || "two" });
  const ctxOf = set => set.ctx === "mix" ? pick(Object.keys(CX)) : set.ctx;
  function derive1(q){
    const a = Qr(q.a), b = Qr(q.b), N = q.C * q.D, na = qn(a), nb = qn(b), p = [qx(a, b), qx(a, nb), qx(na, b), qx(na, nb)], n = p.map(z => Math.round(z.v * N)), n1 = n[0] + n[1];
    return { a, b, na, nb, N, p, n, n1, n0:N - n1, one:qp(p[1], p[2]), any:qn(p[3]), be:r6(p[0].v * q.prize), pay:n[0] * q.prize, two:q.a[0] !== q.b[0] || q.a[1] !== q.b[1] };
  }
  const the = (n, w) => `${vs(n)} ${w}`, ppl = n => n === 1 ? "person" : "people";
  /* the chance of each go, said in words */
  const chW = (q, R) => { const c = CX[q.cx]; return R.two ? `The chance of the first ${c.it} going ${c.y} is ${cH(R.a)}. For the second it is ${cH(R.b)}.` : `The chance of each ${c.it} going ${c.y} is ${cH(R.a)}.`; };
  const T1 = q => { const c = CX[q.cx]; return { c, f:`first ${c.it}`, s:`second ${c.it}`, bothY:`both ${c.y}`, oneY:`exactly one ${c.y}`, noY:`none ${c.y}` }; };
  /* a crowd that splits badly, to compare with: does everybody stay whole? */
  const whole1 = (R, M) => [M * R.a.v, M * R.p[0].v, M * R.p[2].v].every(isInt);

  function steps1(add0, q, R, set){
    const add = mixAdd(add0, q), W = T1(q), c = W.c, N = R.N, A = cH(R.a), B = cH(R.b), back = q.k === "back", half = Math.round(R.n1 / 2), V = id => S.votes[id];
    if(!back && N !== 100){
      const bad = [100, 60, 90, 50, 80, 70].filter(M => !whole1(R, M)), why = M => isInt(M * R.a.v) ? `${cH(R.a)} of ${M} is ${M * R.a.v}, but ${cH(R.b)} of ${M * R.a.v} isn’t a whole number.` : `${cH(R.a)} of ${M} isn’t a whole number. You can’t send part of a person.`;
      add("send", "Choose the crowd", "Every group has to be a whole number of people.", { dur:900, ask:askN("How many people should we send, so that every group is a whole number?", [[N, Yes(`${cH(R.a)} of ${N} is ${R.n1}, and ${cH(R.b)} of ${R.n1} is ${R.n[0]}.`)], [bad[0], why(bad[0])], [bad[1], why(bad[1])]]) });
    }
    if(!back){
      const call = askN(`${N} people each have two ${c.its}. About how many get ${W.bothY}?`, [[R.n[0]], [R.n1], R.n1 + Math.round(N * R.b.v) < N ? [R.n1 + Math.round(N * R.b.v)] : [Math.round((R.n1 + N * R.b.v) / 2)], [half], [Math.round(N / 3)], [N]], null, { n:4, hold:true });
      R.call = call; add("call", "Call it", "Choose the number you expect. We’ll come back to it.", { dur:900, ask:call });
      add("play", "Try it", `Play for one person, then for ten more at a time. Left half: the ${W.f}. Right half: the second.`, { dur:900, side:playCard, sideKey:"play", hands:true, w:[SENT(() => { const t = playT(); return t.n ? `Our ${t.n} ${ppl(t.n)}: <b class="cG">${t.b} both</b>, ${t.o} exactly one, ${t.z} none.` : "We didn’t try it ourselves."; }, { live:true })] });
    }
    add("first", `The ${W.f}`, back ? `${N} people go through. Blue means the ${W.f} went ${c.y}.` : `Now the crowd you would expect. Blue means the ${W.f} went ${c.y}.`, { dur:3600, say:`${A} of ${N} people is ${R.n1}. The other ${R.n0} miss.`, w:[LINE(`${A} of ${N} = ${NUM(R.n1)}`)] });
    if(back) add("back", "Work backwards", `Look only at the ${R.n1} who got the ${W.f} ${c.y}.`, { dur:3200, ask:askD(`${R.n[0]} people get ${W.bothY}. What is the chance of the ${W.s} going ${c.y}?`, [[cH(R.b), Yes(`${R.n[0]} out of the ${R.n1} people is ${cH(R.b)}.`)], [cH(R.p[0]), `That is ${R.n[0]} of all ${N}. Only ${R.n1} people are on this branch.`], [cH(rat(R.n[0], R.n[1])), `That compares ${R.n[0]} with the ${R.n[1]} who missed. Compare it with all ${R.n1}.`], [cH(qn(R.b)), `That is the chance of missing the ${W.s}.`]]), w:[LINE(`${R.n[0]} out of ${R.n1} = ${B}`, { gate:"back" })] });
    else add("second", `The ${W.s}`, "", { dur:900, back:calledBack("call", R.call.words, R.call.ok), tipNow:() => `Look only at the ${R.n1} who got the first one ${c.y}.${V("second") != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`Look only at the ${R.n1} who got the first one ${c.y}. You said 100. Look again.`,
      ask:askN(`These ${R.n1} people have their ${W.s}. How many get it ${c.y}?`, [[R.n[0], Yes(`${B} of ${R.n1} is ${R.n[0]}. It is a share of a share.`)], [Math.round(N * R.b.v), `That is ${B} of all ${N}. Only ${R.n1} people are on this branch.`], [R.n[1], `Those are the ones who miss.`], [half, `Take ${B} of the ${R.n1} people.`], [R.n1, "Then nobody would miss."], [R.n1 + R.n[0], `Only ${R.n1} people are on this branch.`]]), w:[LINE(`${B} of ${R.n1} = ${NUM(R.n[0])} get ${W.bothY}`, { gate:"second", ans:true })] });
    const back1 = back ? `The ${R.n0} who missed have the same chance: ${B} of them get it ${c.y}.` : `The other ${R.n0} have a second go too. ${B} of them get it ${c.y}.`;
    add("rest", "Everyone else", back1, { dur:3400, ask:askN(`How many people get ${W.oneY}?`, [[R.n[1] + R.n[2], Yes(`there are two ways, so put the groups together: ${R.n[1]} + ${R.n[2]}.`)], [R.n[1], `That is only one way. You can also miss, then get one ${c.y}.`], [R.n[2], `That is only one way. You can also get one ${c.y}, then miss.`], [R.n[0] + R.n[1] + R.n[2], `That is at least one: it counts the ${R.n[0]} with ${W.bothY} too.`], [R.n[3], "Those people got none."]], null, { n:3 }),
      w:[LINE(`${R.n[1]} + ${R.n[2]} = ${NUM(R.n[1] + R.n[2])} get ${W.oneY}`, { gate:"rest" }), LINE(`${R.n[3]} get ${W.noY}`, { gate:"rest" })] });
    const eq = z => cEq(z) ? ` = ${cEq(z)}` : "";
    add("chances", "Say it with chances", "A share of the crowd is the same as the chance for one person.", { dur:1500, ask:askD(`What is the chance that one person gets ${W.bothY}?`, [[EQ(`${A} × ${B} <wbr>= ${cH(R.p[0])}`), Yes(`${B} of ${A}. For a share of a share, multiply.`)], [EQ(`${A} + ${B} <wbr>= ${cH(qp(R.a, R.b))}`), qp(R.a, R.b).v > 1 ? "That is more than 1, so it can’t be a chance." : qp(R.a, R.b).v === 1 ? "That says everybody gets both. Look at the tree." : `That is ${vs(qp(R.a, R.b).v * N)} of ${N}. Only ${R.n[0]} got both.`], [cH(R.a), `That is the ${W.f} only.`]]),
      w:[LINE(`P(both) = ${A} × ${B} = ${cH(R.p[0])}${eq(R.p[0])}`, { gate:"chances", ans:true }), LINE(`P(exactly one) = ${cH(R.p[1])} + ${cH(R.p[2])} = ${cH(R.one)}`, { gate:"chances" }), LINE(`P(none) = ${cH(R.na)} × ${cH(R.nb)} = ${cH(R.p[3])}`, { gate:"chances" })] });
    add("square", "Why we multiply", `Across for the ${W.f}, down for the second. The same ${N} people.`, { dur:3800, say:`${A} of the way across and ${B} of the way down: ${R.n[0]} of the ${N} people. Part of a part is an area, so we multiply.` });
    if(!back) add("price", "Set a fair price", "Break even: the tickets pay for the prizes, with nothing left over.", { dur:2600, ask:askN(`${N} people buy a go. ${R.n[0]} of them win ${money(q.prize)}. What price breaks even?`, [[R.be, Yes(`${money(R.pay)} in prizes, shared by ${N} tickets.`)], [r6(R.a.v * q.prize), `That is fair for one ${c.it}. With two, fewer people win.`], [q.prize, `Then ${N} tickets bring in ${money(q.prize * N)}, far more than the prizes.`], [R.n[0], `${R.n[0]} is a number of people, not a price.`], [r6(R.be / 2), `That brings in ${money(R.pay / 2)}: only half of the prizes.`]], money),
      w:[LINE(`${R.n[0]} × ${money(q.prize)} = ${money(R.pay)} in prizes`), LINE(`${money(R.pay)} ÷ ${N} = ${NUM(money(R.be))} a go`, { gate:"price", ans:true })] });
    add("live", "Explore", "Drag the two cuts, or use − and +. Watch the chances change.", liveD());
  }

  /* ---------------- trying it: real random goes ---------------- */
  const MAXP = 100;
  function needLive(){ const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey, play:[] }, firstLive()); }
  function firstLive(){ const t = S.q.tab, R = S.R; return t === 1 ? { i:R.n1 / S.q.D, j:Math.round(R.b.v * S.q.D), hi:"both", ch:null, test:null } : t === 2 ? live2() : t === 3 ? live3() : t === 4 ? live4() : live5(); }
  const isPlay = () => S.run && S.run.kind === "play";
  function playT(){ const P = S.live && S.live.key === qKey ? S.live.play : [], n = isPlay() ? S.run.shown : P.length, o = { n, b:0, o:0, z:0 }; for(let i = 0; i < n; i++){ const s = (P[i][0] === 1) + (P[i][1] === 1); if(s === 2) o.b++; else if(s) o.o++; else o.z++; } return o; }
  function playFor(m){
    const L = needLive(), R = S.R, from = L.play.length; m = Math.min(m, MAXP - from); if(m <= 0) return;
    for(let i = 0; i < m; i++) L.play.push([luck() < R.a.v ? 1 : 2, luck() < R.b.v ? 1 : 2]);
    if(reduceMotion){ draw(); return; }
    const one = m === 1, gap = one ? 0 : 190, len = one ? 2500 : 1050; S.run = { kind:"play", t:0, from, m, one, gap, len, shown:from, f(dt){ this.t += dt; const g = this; g.shown = from + (one ? (g.t >= len ? 1 : 0) : clamp(Math.floor((g.t - len) / gap) + 1, 0, m)); return g.t < len + gap * (m - 1); } }; wake();
  }
  function playCard(){
    const t = playT(), full = needLive().play.length >= MAXP, c = T1(S.q);
    return `<div class="vHead">${t.n} ${ppl(t.n)} so far</div>${tiles([tile("both", t.b, "cG"), tile("exactly one", t.o), tile("none", t.z)])}<div class="ovBtns">${chip("play", 1, "One person", " go", full)}${chip("play", 10, "Ten more", "", full)}${chip("play0", 1, "Start again", "", !t.n)}</div>${vsay(full ? "That is 100 people. What do you notice?" : `Is it going the way you called it?`, "ask")}`;
  }

  /* ---------------- the pictures ---------------- */
  /* a ball on its way from p to the target, then in or away: t from 0 (thrown) to 1 (there) to 1.4 */
  function flyH(kind, p, T, r, ok, t, j){
    const m = goIn[kind], w = m[2] * T.s * (ok ? 0 : kind === "bin" ? .62 : .5) * (j % 2 ? 1 : -1), e = [T.x + w, T.y + m[1] * T.s], up = Math.max(T.s * .55, Math.abs(p[0] - e[0]) * .22);
    if(t <= 1){ const x = lerp(p[0], e[0], t), y = lerp(p[1], e[1], t) - 4 * up * t * (1 - t); return ballH(kind, x, y, r, kind === "ring" ? Math.sin(t * 9) * 12 : t * 540); }
    const z = clamp((t - 1) / .4, 0, 1); if(ok) return kind === "ring" ? ballH(kind, T.x, lerp(e[1], T.y + T.s * .3, ease(z)), r, 0) : z < 1 ? `<g opacity="${(1 - z * z).toFixed(2)}">${ballH(kind, T.x, e[1] + z * T.s * .34, r * (1 - .15 * z), 540 + z * 90)}</g>` : "";
    return `<g opacity="${(1 - seg(z, .6, 1)).toFixed(2)}">${ballH(kind, e[0] + w * z * 1.1, lerp(e[1], T.y + T.s * .9, z * z), r, 540 + z * 200)}</g>`;
  }
  const TARG = (q, x, y, s) => TARGET[q.cx](x, y, s);
  /* the deal, on the question card: first go, second go, prize */
  function deal1(sp, b, q, R){
    const u = G.u, w = b.w / 3, S0 = standT(q.cx, 0, b.y + b.h - u * 2.1, Math.min(b.h * .74, w * .8) * (q.cx === "hoop" ? 1 : .74)), s = S0.s, cy = S0.y, back = q.k === "back", c = CX[q.cx]; let g = "";
    [0, 1].forEach(j => { const x = b.x + w * (j + .5) + w * .1, T = { x, y:cy, s }, m = goIn[q.cx], p = [x - w * .46, b.y + b.h - u * 3.4], e = [x, cy + m[1] * s], up = Math.min(b.h * .34, Math.max(u, (e[1] - b.y) * .8)); g += TARG(q, x, cy, s); let d = ""; for(let i = 0; i <= 20; i++){ const t = i / 20 * .8; d += (i ? "L" : "M") + f1(lerp(p[0], e[0], t)) + " " + f1(lerp(p[1], e[1], t) - 4 * up * t * (1 - t)); } g += `<path d="${d}" fill="none" stroke="${PC[j]}" stroke-width="2.6" stroke-dasharray="2 7" stroke-linecap="round"/>` + ballH(q.cx, lerp(p[0], e[0], .8), lerp(p[1], e[1], .8) - 4 * up * .16, u * .62, 30); });
    sp.push(rawS("deal", g, { z:1 }));
    [0, 1].forEach(j => { const x = b.x + w * (j + .5) + w * .02, y = b.y + b.h - u * 1.1, t = `${j ? "second" : "first"} ${c.it}`; sp.push(txS("dl" + j, x, y + u * .3, t, { cls:"ui", fs:ft(.9), c:PTX[j], fix:true, own:true })); if(j && back) sp.push(txS("dq", x + txW(t, ft(.9), "ui") / 2 + u * 1.2, y + u * .36, "?", { fs:u * 1.5, c:COL.unk, fix:true, own:true })); else cS(sp, "dc" + j, x + txW(t, ft(.9), "ui") / 2 + u * 1.2, y, j ? R.b : R.a, { fs:u * 1.05, c:PTX[j], bg:"none" }); });
    const x = b.x + w * 2.5, h = b.h * .5, y0 = b.y + b.h * .12, ww = Math.min(w * .78, u * 8.6); sp.push(rawS("sign", `<rect x="${f1(x - ww / 2)}" y="${f1(y0)}" width="${f1(ww)}" height="${f1(h)}" rx="${f1(u * .7)}" fill="#f0fdf4" stroke="${COL.ans}" stroke-width="2.6"/><path d="M${f1(x)} ${f1(y0 + h)}V${f1(b.y + b.h * .92)}" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>`, { z:1 }));
    sp.push(txS("sg1", x, y0 + h * .36, back ? "both " + c.y : `both ${c.y} wins`, { cls:"ui", fs:ft(.92), c:COL.muted, fix:true, own:true, halo:false }), txS("sg2", x, y0 + h * .8, back ? `${R.n[0]} of ${R.N}` : money(q.prize), { fs:u * (back ? 1.3 : 1.9), c:COL.ans, fix:true, own:true, halo:false }));
  }
  /* each person: which group (0 both, 1 first only, 2 second only, 3 none), their place in it, their place in the queue and beside the first number */
  function crowd1(){
    const R = S.R; if(R.ppl) return R.ppl; const o = []; R.n.forEach((n, g) => { for(let j = 0; j < n; j++) o.push({ g, j }); });
    const s = kept(S.q, "q", R.N), w0 = kept(S.q, "in", R.n1), w1 = kept(S.q, "out", R.n0); let a = 0, b = 0; o.forEach((p, i) => { p.s = s[i]; p.w = p.g < 2 ? w0[a++] : w1[b++]; }); return R.ppl = o;
  }
  /* the target, beside the queue */
  function queueT(sp, b, q){ const T = standT(q.cx, b.x + b.w * .2, b.y + b.h * .8, Math.min(b.h * .66, b.w * (q.cx === "hoop" ? .56 : .42))); sp.push(rawS("tgt", TARG(q, T.x, T.y, T.s), { z:1 })); }
  const V1 = [[1, 1], [1, 2], [2, 1], [2, 2]];
  /* how far the answer to question id has moved in: a question that was passed over plays as the next step starts */
  const got = (k, id) => { const i = IDX[id]; return i == null || k < i ? 0 : k === i ? rv(k, id) : k === i + 1 && S.votes[id] == null ? ease(seg(G.e, 0, .4)) : 1; };
  const LAB1 = ["both", "first only", "second only", "none"], CL1 = [COL.ans, COL.ink, COL.ink, COL.muted];

  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R;
    if(G.card){ deal1(sp, { x:0, y:0, w:G.W, h:G.H }, q, R); return sp; }
    const b = roomK(k), id = idAt(k), c = CX[q.cx], back = q.k === "back";
    if(id === "play"){ playS(sp, b); return sp; }
    if(id === "price"){ priceS(sp, b, k); return sp; }
    if(id === "live"){ live1S(sp, b); return sp; }
    const PP = crowd1(), N = R.N, qb = { x:b.x + b.w * .4, y:b.y + u * 2, w:b.w * .6, h:b.h - u * 2.6 }, Q0 = blockIn(qb, N, { cols:q.C, max:u * 2.1 });
    if(!atS(k, "first")){
      queueT(sp, b, q);
      const dimC = IDX.send != null && got(k, "send") < 1 ? .35 + .65 * got(k, "send") : 1; crowdS(sp, "crowd", PP.map(p => Object.assign(seat(Q0, p.s), { L:[LK0, LK0], o:dimC })), { keep:{ x0:Q0.x, x1:Q0.x + Q0.w, y0:Q0.y, y1:Q0.y + Q0.h } });
      const hid = IDX.send != null && got(k, "send") < .5; sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, hid ? "How many people?" : `${N} people`, { fs:u * 1.15, c:hid ? COL.unk : COL.line, fix:true, own:true, cnt:true })); return sp;
    }
    const lab = (txW("second only", ft(.8), "ui") + u * 1.1 + Math.max(u * 1.6, formOf(R.one) === "f" ? 0 : txW(cT(R.one), u) + u * .3)) / u, T = treeG(b, [[N], [R.n1, R.n0], R.n], { lab, pw:3.5, gap:clamp((b.w / u - lab - 15) / 2, 1.7, 3.6), minH:G.wide ? 2.6 : 3.1 }), W0 = waitB(T, T.node[1][0], T.right), W1 = waitB(T, T.node[1][1], T.right), F = [W0, W1];
    const e1 = isS(k, "first") ? G.e : 1, sid = back ? "back" : "second", g2 = back ? (isS(k, "back") ? G.e : atS(k, "back") ? 1 : 0) : got(k, sid), gB = got(k, "back"), g3 = isS(k, "rest") ? G.e : atS(k, "rest") ? 1 : 0, sq = isS(k, "square") ? G.e : 0;
    if(sq > 0){ squareS(sp, b, k, sq, T, PP); if(sq >= 1) return sp; }
    const fade = sq > 0 ? 1 - seg(sq, 0, .22) : 1;
    if(fade > 0){
      const tp = seg(e1, .42, .6), rt = T.node[0][0], n1 = T.node[1];
      pillS(sp, "p0", rt, vs(N), { o:tp * fade }); [0, 1].forEach(i => { const tc = i ? COL.muted : PTX[0]; branchS(sp, "br" + i, rt, n1[i], ease(seg(e1, .45, .75)), { c:i ? COL.soft : PC[0], sw:i ? 2.4 : 3.4, o:fade }); pillS(sp, "p1" + i, n1[i], `${i ? R.n0 : R.n1} ${i ? c.x : c.y}`, { c:tc, f:i ? "#f8fafc" : "#eff6ff", o:seg(e1, .5, .8) * fade }); });
      const show = [seg(g2, .3, .8), seg(g2, .3, .8), seg(g3, .3, .7), seg(g3, .3, .7)], grow = [show[0], show[1], seg(g3, .35, .75), seg(g3, .35, .75)];
      const ch = atS(k, "chances"), cr = got(k, "chances"), ce = isS(k, "chances") ? seg(G.e, .3, 1) : ch ? 1 : 0;
      T.leaf.forEach((l, i) => {
        const nd = n1[i >> 1], inn = i % 2 === 0; branchS(sp, "bs" + i, nd, l, ease(grow[i]), { c:inn ? PC[1] : COL.soft, sw:inn ? 3.4 : 2.4, o:fade });
        const o = show[i] * fade, x = T.xLab, fr = formOf(R.p[i]) === "f" && R.p[i].d !== 1; if(o > 0){
          if(cr < 1) sp.push(txS("lc" + i, x, l.cy + u * .12, vs(R.n[i]), { a:"start", fs:u * 1.3, c:CL1[i], fix:true, own:true, o:o * (1 - cr) }));
          if(cr > 0) cS(sp, "lp" + i, x + (fr ? fracW(R.p[i].n, R.p[i].d, u * .9) : txW(cT(R.p[i]), u * 1.08) + u * .3) / 2, l.cy - u * .38, R.p[i], { fs:u * 1.04, c:CL1[i], o:o * cr, bg:"none" });
          sp.push(txS("lw" + i, x, l.cy + u * .12 + (ft(.8) + u * .18) * (1 - cr) + (ft(.8) + u * .52) * cr, LAB1[i], { a:"start", cls:"ui", fs:ft(.8), c:i === 0 ? COL.ans : COL.muted, fix:true, own:true, o }));
        }
      });
      if(ce > 0){ const at = .5, L = [[rt, n1[0], R.a, 0], [rt, n1[1], R.na, 2], [n1[0], T.leaf[0], R.b, 1], [n1[0], T.leaf[1], R.nb, 2], [n1[1], T.leaf[2], R.b, 1], [n1[1], T.leaf[3], R.nb, 2]]; const tight = j => Math.abs(T.leaf[2 * j].cy - T.leaf[2 * j + 1].cy) * .56 < u * 2.2; L.forEach(([a, z, v, j], i) => { const p = midB(a, z, i < 2 ? .5 : tight(i > 3 ? 1 : 0) ? (i % 2 ? .76 : .34) : .56); cS(sp, "bc" + i, p[0], p[1], v, { fs:ft(.98), c:[COL.start, COL.step, COL.muted][j], o:ce * fade }); }); }
      if(back && isS(k, "back")){ const p = midB(n1[0], T.leaf[0], .5); if(gB < 1) sp.push(txS("bcq", p[0], p[1] + u * .5, "?", { fs:u * 1.7, c:COL.unk, fix:true, own:true, o:seg(G.e, .8, 1) * (1 - gB) })); if(gB > 0) cS(sp, "bcb", p[0], p[1], R.b, { fs:u * 1.1, c:COL.step, o:gB }); }
      const ones = atS(k, "rest") ? isS(k, "rest") ? rv(k, "rest") : 1 : 0; if(ones > 0){ const x = T.xLab + txW("second only", ft(.8), "ui") + u * .2, y0 = T.leaf[1].cy - u * .9, y1 = T.leaf[2].cy + u * 1.2, z = ones * fade; sp.push(rawS("onb", `<path d="M${f1(x)} ${f1(y0)}h${f1(u * .4)}V${f1(y1)}h${f1(-u * .4)}" fill="none" stroke="${COL.times}" stroke-width="2.4" stroke-linejoin="round"/>`, { o:z, z:1 })); if(cr < 1) sp.push(txS("ont", x + u * .75, (y0 + y1) / 2 + u * .4, String(R.n[1] + R.n[2]), { a:"start", fs:u * 1.2, c:COL.times, fix:true, own:true, o:z * (1 - cr) })); if(cr > 0) cS(sp, "onc", x + u * .7 + (formOf(R.one) === "f" && R.one.d !== 1 ? fracW(R.one.n, R.one.d, u * .9) : txW(cT(R.one), u) + u * .3) / 2, (y0 + y1) / 2, R.one, { fs:u, c:COL.times, o:z * cr, bg:"none" }); }
    }
    if(!sq){
      crowdS(sp, "crowd", PP.map((p, i) => {
        const v = V1[p.g], A0 = seat(Q0, p.s), A1 = seat(F[p.g < 2 ? 0 : 1], p.w), A2 = seat(T.leaf[p.g], p.j), top = p.g < 2, m = top ? g2 : g3, w1 = late(seg(e1, .42, 1), p.w, top ? R.n1 : R.n0, .35), w2 = late(top ? seg(m, .32, 1) : seg(m, .42, 1), p.w, top ? R.n1 : R.n0, .35), P = m > 0 ? walk(A1, A2, w2) : walk(A0, A1, w1);
        P.L = [look(v[0], 0, isS(k, "first") ? seg(e1, .16, .36) : 1), look(v[1], 1, top ? seg(m, 0, .28) : seg(m, .12, .38))]; return P;
      }), { fi:[0, .14] });
      if(isS(k, "first") && e1 < .5) sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, o:1 - seg(e1, .36, .48) }));
    }
    return sp;
  }

  /* the square, with the crowd walking in from the tree (T) when sq < 1 */
  function squareS(sp, b, k, t, T, PP){
    const u = G.u, q = S.q, R = S.R, Z = squareG(b, q.C, q.D), c1 = Math.round(R.a.v * q.C), r1 = Math.round(R.b.v * q.D), o = seg(t, .5, .85);
    frameS(sp, Z, c1, r1, R.a, R.b, o, { grid:[R.a.d, R.b.d], win:1 });
    const cols = [c1, c1, q.C - c1, q.C - c1]; crowdS(sp, "crowd", PP.map(p => { const cc = cols[p.g], x = (p.g < 2 ? 0 : c1) + p.j % cc, y = (p.g % 2 ? r1 : 0) + Math.floor(p.j / cc), B = { x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86 }, P = walk(seat(T.leaf[p.g], p.j), B, late(seg(t, .08, .8), p.g * 20 + p.j, R.N + 60, .3)); P.L = [look(V1[p.g][0], 0, 1), look(V1[p.g][1], 1, 1)]; return P; }));
  }
  /* the square's tint, cuts and labels. c1 columns and r1 rows came off */
  function frameS(sp, Z, c1, r1, a, b, o, z){
    if(o <= 0) return; const u = G.u, X = Z.x + c1 * Z.p, Y = Z.y + r1 * Z.p, x1 = Z.x + Z.w, y1 = Z.y + Z.h, c = CX[S.q.cx]; let s = `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h)}" fill="#fff"/><rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(Z.h)}" fill="#dbeafe" opacity=".75"/><rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(r1 * Z.p)}" fill="#ffedd5" opacity=".75"/>`;
    if(z.win) s += `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(r1 * Z.p)}" fill="#dcfce7"/>`;
    if(z.grid) [z.grid[0], z.grid[1]].forEach((d, i) => { for(let j = 1; j < d; j++){ const v = i ? Z.y + Z.h * j / d : Z.x + Z.w * j / d; s += i ? `<line x1="${f1(Z.x)}" y1="${f1(v)}" x2="${f1(x1)}" y2="${f1(v)}"/>` : `<line x1="${f1(v)}" y1="${f1(Z.y)}" x2="${f1(v)}" y2="${f1(y1)}"/>`; } });
    sp.push(rawS("sqf", `<g stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 4">${s.replace(/<rect /g, `<rect stroke="none" `)}</g>`, { z:0, o }));
    sp.push(rawS("sqe", `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>${c1 > 0 && c1 < Z.C ? `<line x1="${f1(X)}" y1="${f1(Z.y - u * .3)}" x2="${f1(X)}" y2="${f1(y1)}" stroke="${COL.start}" stroke-width="3.2"/>` : ""}${r1 > 0 && r1 < Z.R ? `<line x1="${f1(Z.x - u * .3)}" y1="${f1(Y)}" x2="${f1(x1)}" y2="${f1(Y)}" stroke="${COL.step}" stroke-width="3.2"/>` : ""}${z.win && c1 && r1 ? `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(c1 * Z.p)}" height="${f1(r1 * Z.p)}" fill="none" stroke="${COL.ans}" stroke-width="4" stroke-linejoin="round"/>` : ""}`, { z:3, o }));
    [[Z.x, X, a, `1st ${c.y}`, PTX[0], 0], [X, x1, qn(a), `1st ${c.x}`, COL.muted, 1]].forEach(([p, r, v, w, cl, i]) => { if(r - p < 2) return; const m = (p + r) / 2, ww = txW(w, ft(.82), "ui"), fw = formOf(v) === "f" && v.d !== 1 ? fracW(v.n, v.d, ft(.9) * .9) : txW(cT(v), ft(.9)) + u * .2, tot = ww + u * .35 + fw, x0 = clamp(m - tot / 2, i ? Math.max(Z.x + u, Math.min(X - (r - p < tot ? u * .3 : 0), (G.wide ? Math.min(Z.x + Z.w + u * 2.5, Z.rt) : G.W - 8) - tot)) : 2, Math.max(2, (G.wide ? Math.min(Z.x + Z.w + u * 2.5, Z.rt) : G.W - 8) - tot)); braceS(sp, "sbt" + i, "t", Z.y - u * .38, p, r, { c:cl, o }); sp.push(txS("swt" + i, x0, Z.y - u * 1.5, w, { a:"start", cls:"ui", fs:ft(.82), c:cl, fix:true, own:true, o })); cS(sp, "sct" + i, x0 + ww + u * .35 + fw / 2, Z.y - u * 1.78, v, { fs:ft(.9), c:cl, bg:"none", o }); });
    [[Z.y, Y, b, `2nd ${c.y}`, PTX[1], 0], [Y, y1, qn(b), `2nd ${c.x}`, COL.muted, 1]].forEach(([p, r, v, w, cl, i]) => { if(r - p < 2) return; const m = clamp((p + r) / 2, Z.y + (i ? u * 2.4 : u * .5), y1 - u * .9), x = Z.x - u * 1; braceS(sp, "sbl" + i, "l", Z.x - u * .38, p, r, { c:cl, o }); sp.push(txS("swl" + i, x, m - u * .75, w, { a:"end", cls:"ui", fs:ft(.82), c:cl, fix:true, own:true, o })); cS(sp, "scl" + i, x - u * 1, m + u * .42, v, { fs:ft(.9), c:cl, bg:"none", o }); });
    return { X, Y, x1, y1 };
  }

  /* trying it: someone has two goes, then goes to the tray for what happened */
  function trays(b, caps, words, cols){ const u = G.u, g = u * .7, w = (b.w - g * (caps.length - 1)) / caps.length; return caps.map((n, i) => { const F = { x:b.x + i * (w + g), y:b.y, w, h:b.h, i, word:words[i], c:cols[i] }, B = blockIn({ x:F.x + u * .3, y:F.y + u * .3, w:w - u * .6, h:b.h - u * .6 }, n, { max:u * 1.7 }); F.p = B.p; F.cols = Math.max(1, Math.floor((w - u * .6) / B.p)); F.x0 = F.x + (w - F.cols * F.p) / 2; F.yb = F.y + F.h - u * .3; return F; }); }
  const inTray = (F, i) => ({ x:F.x0 + (i % F.cols + .5) * F.p, y:F.yb - (Math.floor(i / F.cols) + .5) * F.p, h:F.p * .9 });
  function traysS(sp, F, n, o){ const u = G.u; F.forEach((f, i) => { sp.push(rawS("tr" + i, `<path d="M${f1(f.x)} ${f1(f.y)}V${f1(f.y + f.h - 6)}a6 6 0 0 0 6 6H${f1(f.x + f.w - 6)}a6 6 0 0 0 6 -6V${f1(f.y)}" fill="${["#f0fdf4", "#f8fafc", "#f8fafc", "#f8fafc"][f.win === false ? 1 : i]}" stroke="${f.c}" stroke-width="2.4" stroke-linecap="round"/>`, { z:0, o })); sp.push(txS("tw" + i, f.x + f.w / 2, f.y + f.h + u * 1.15, f.word, { cls:"ui", fs:ft(.86), c:f.c, fix:true, own:true, o }), txS("tn" + i, f.x + f.w / 2, f.y - u * .4, vs(n[i]), { fs:u * 1.2, c:f.c, fix:true, own:true, cnt:true, o })); }); }
  function playS(sp, b){
    const u = G.u, q = S.q, R = S.R, L = needLive(), W = T1(q), r = isPlay() ? S.run : null, P = L.play, zh = b.h * .44, mx = Math.max(R.n[0], R.n[1] + R.n[2], R.n[3]) / R.N * MAXP, cap = Math.min(MAXP, Math.ceil(mx * 1.18 + 7));
    const F = trays({ x:b.x, y:b.y + zh + u * 1.7, w:b.w, h:b.h - zh - u * 3.2 }, [cap, cap, cap], [cap3(W.bothY), cap3(W.oneY), cap3(W.noY)], [COL.ans, COL.line, COL.muted]), t = playT();
    traysS(sp, F, [t.b, t.o, t.z]);
    const gy = b.y + zh * .97, T = standT(q.cx, b.x + b.w * .74, gy, zh * (q.cx === "hoop" ? .95 : .62)), s = T.s, hh = Math.min(zh * .52, u * 5.5), me = { x:b.x + b.w * .2, y:gy - hh * .5, h:hh }, hand = [me.x + hh * .28, me.y - hh * .25], rb = Math.max(6, zh * .068), tr = v => { const n = (v[0] === 1) + (v[1] === 1); return n === 2 ? 0 : n ? 1 : 2; }; let bg = `<line x1="${f1(b.x)}" y1="${f1(gy)}" x2="${f1(b.x + b.w)}" y2="${f1(gy)}" stroke="${COL.faint}" stroke-width="2.4" stroke-linecap="round"/>` + TARG(q, T.x, T.y, s), front = "";
    const cnt = [0, 0, 0], PP = []; for(let i = 0; i < P.length; i++){ const z = tr(P[i]), at = inTray(F[z], cnt[z]++), lk = [look(P[i][0], 0, 1), look(P[i][1], 1, 1)];
      if(!r || i < r.from){ PP.push(Object.assign(at, { L:lk })); continue; }
      const tt = r.t - (i - r.from) * r.gap; if(tt < 0) continue;
      if(r.one){ const a = seg(tt, 0, 800), j1 = tt < 1120 ? tt / 760 : 9, j2 = (tt - 950) / 760; if(j1 <= 1.4) front += flyH(q.cx, hand, T, rb, P[i][0] === 1, j1, 0); if(j2 >= 0 && j2 <= 1.4) front += flyH(q.cx, hand, T, rb, P[i][1] === 1, j2, 1); const w = walk(me, at, ease(seg(tt, 1950, 2500))); w.L = [look(P[i][0], 0, seg(tt, 760, 900)), look(P[i][1], 1, seg(tt, 1710, 1850))]; PP.push(w); }
      else { const j1 = tt / 330, j2 = (tt - 150) / 330; if(j1 <= 1.4) front += flyH(q.cx, hand, T, rb * .8, P[i][0] === 1, j1, 0); if(j2 >= 0 && j2 <= 1.4) front += flyH(q.cx, hand, T, rb * .8, P[i][1] === 1, j2, 1); const w = walk(me, at, ease(seg(tt, 560, 1050))); w.L = [look(P[i][0], 0, seg(tt, 320, 380)), look(P[i][1], 1, seg(tt, 460, 520))]; w.o = seg(tt, 0, 120); PP.push(w); }
    }
    if(!r || !r.one && r.t > r.gap * r.m + 300) front += figH(me.x, me.y, me.h, [LK0, LK0]);
    sp.push(rawS("pbg", bg, { z:0 })); crowdS(sp, "pp", PP); sp.push(rawS("pfr", front, { z:4 }));
  }
  const cap3 = s => cap(s);

  /* what the stall pays out, and what it takes */
  function priceS(sp, b, k){
    const u = G.u, q = S.q, R = S.R, e = isS(k, "price") ? G.e : 1, g = got(k, "price"), n = R.n[0], w = b.w - u * 1.2, x = b.x + u * .6, h = u * 2.6, y1 = b.y + b.h * .36, y2 = b.y + b.h * .7, bw = w / n, L = w * (g > 0 ? 1 : 1);
    const rows = n > 48 ? 3 : n > 20 ? 2 : 1, pc = Math.ceil(n / rows), pw = Math.min(w / pc * 1.05, u * 2.6, (y1 - b.y - u * 2.4) / rows); crowdS(sp, "win", [...Array(n).keys()].map(i => ({ x:x + (i % pc + .5) * w / pc, y:y1 - u * .45 - (rows - Math.floor(i / pc) - .5) * pw, h:pw * .9, L:[LK1[0], LK1[1]], o:seg(e, .1 + i / n * .3, .2 + i / n * .3) })));
    sp.push(txS("prw", x, b.y + u * 1.1, `${n} winners`, { a:"start", cls:"ui", fs:ft(.95), c:COL.ans, fix:true, own:true }));
    let s = ""; for(let i = 0; i < n; i++){ const o = seg(e, .3 + i / n * .4, .4 + i / n * .4); s += `<rect x="${f1(x + i * bw + .7)}" y="${f1(y1)}" width="${f1(Math.max(.6, bw - 1.4))}" height="${f1(h)}" rx="${f1(Math.min(5, bw * .2))}" fill="#bbf7d0" stroke="${COL.ans}" stroke-width="${bw < 8 ? .8 : 1.6}" opacity="${o.toFixed(2)}"/>`; }
    sp.push(rawS("prb", s, { z:1 })); const lab = money(q.prize), fs = Math.min(u * .95, h * .5); if(bw > txW(lab, fs) + 4) for(let i = 0; i < n; i++) sp.push(txS("prl" + i, x + (i + .5) * bw, y1 + h * .5 + fs * .35, lab, { fs, c:"#166534", fix:true, own:true, halo:false, o:seg(e, .4 + i / n * .4, .5 + i / n * .4) }));
    sp.push(txS("pr1", x, y1 + h + u * 1.35, `Prizes: ${n} × ${money(q.prize)} = ${money(R.pay)}`, { a:"start", cls:"ui", fs:u, c:COL.ans, fix:true, own:true, o:seg(e, .6, .9) }));
    const N = R.N, tw = w / N; let v = ""; for(let i = 0; i < N; i++){ const o = seg(g, i / N * .7, i / N * .7 + .2); if(o > 0) v += `<rect x="${f1(x + i * tw + .5)}" y="${f1(y2)}" width="${f1(Math.max(.6, tw - 1))}" height="${f1(h)}" rx="1.5" fill="#fed7aa" stroke="#ea580c" stroke-width=".8" opacity="${o.toFixed(2)}"/>`; }
    sp.push(rawS("tkf", `<rect x="${f1(x)}" y="${f1(y2)}" width="${f1(w)}" height="${f1(h)}" rx="5" fill="#fff" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="6 5"/>`, { z:0, o:seg(e, .6, 1) }), rawS("tkb", v, { z:1 }));
    sp.push(txS("tk1", x, y2 + h + u * 1.35, g > .5 ? `Tickets: ${N} × ${money(R.be)} = ${money(R.pay)}` : `Tickets: ${N} × ?`, { a:"start", cls:"ui", fs:u, c:COL.step, fix:true, own:true, cnt:true, o:seg(e, .6, 1) }));
  }

  /* ---------------- Explore: two cuts ---------------- */
  const HI1 = { both:"Both", one:"Exactly one", any:"At least one", none:"None" };
  const in1 = (hi, x, y) => hi === "both" ? x && y : hi === "one" ? x !== y : hi === "any" ? x || y : !x && !y;
  function cnt1(L, hi){ const C = S.q.C, D = S.q.D, i = L.i, j = L.j; return hi === "both" ? i * j : hi === "one" ? i * (D - j) + (C - i) * j : hi === "any" ? C * D - (C - i) * (D - j) : (C - i) * (D - j); }
  function live1S(sp, b){
    const u = G.u, q = S.q, L = needLive(), Z = squareG(b, q.C, q.D), W = frameS(sp, Z, L.i, L.j, rat(L.i, q.C), rat(L.j, q.D), 1, {}), P = []; G.sqL = Z;
    for(let y = 0; y < q.D; y++) for(let x = 0; x < q.C; x++){ const a = x < L.i, d = y < L.j, on = in1(L.hi, a, d); P.push({ x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86, L:[look(a ? 1 : 2, 0, 1), look(d ? 1 : 2, 1, 1)], o:on ? 1 : .2 }); }
    crowdS(sp, "crowd", P); sp.push(hdlS("hx", [Z.x + L.i * Z.p, Z.y + Z.h], COL.start, u * .62), hdlS("hy", [Z.x + Z.w, Z.y + L.j * Z.p], COL.step, u * .62));
  }
  const CH1 = [
    L => ({ h:"Make P(both) exactly 1/4.", ok:Z => cnt1(Z, "both") * 4 === S.R.N }), L => ({ h:"Make P(at least one) exactly 3/4.", ok:Z => cnt1(Z, "any") * 4 === S.R.N * 3 }),
    L => ({ h:"Make both and none equally likely.", ok:Z => cnt1(Z, "both") === cnt1(Z, "none") }), L => ({ h:"Make P(exactly one) exactly 1/2.", ok:Z => cnt1(Z, "one") * 2 === S.R.N }),
    L => ({ h:`Make each ${CX[S.q.cx].it} better than 1/2, but P(both) less than 1/2.`, ok:Z => Z.i * 2 > S.q.C && Z.j * 2 > S.q.D && cnt1(Z, "both") * 2 < S.R.N }),
    L => ({ h:"Make P(both) exactly 3/10.", ok:Z => cnt1(Z, "both") * 10 === S.R.N * 3 }), L => ({ h:"Make P(none) exactly 1/10.", ok:Z => cnt1(Z, "none") * 10 === S.R.N })
  ];
  const can1 = c => { for(let i = 1; i < S.q.C; i++) for(let j = 1; j < S.q.D; j++) if(c.ok({ i, j })) return true; return false; };
  function chal1(L){ const was = L.ch ? L.ch.h : ""; for(let t = 0; t < 60; t++){ const c = pick(CH1)(L); if(c.h !== was && !c.ok(L) && can1(c)) return c; } return null; }
  function live1Card(){
    const L = needLive(), q = S.q, R = S.R, c = CX[q.cx], N = R.N, a = rat(L.i, q.C), b = rat(L.j, q.D), n = cnt1(L, L.hi), p = rat(n, N), ch = L.ch, done = ch && ch.ok(L);
    const how = { both:`${cH(a)} × ${cH(b)}`, one:`${cH(qx(a, qn(b)))} + ${cH(qx(qn(a), b))}`, any:`1 − ${cH(qx(qn(a), qn(b)))}`, none:`${cH(qn(a))} × ${cH(qn(b))}` }[L.hi], t = L.test;
    return `${stepr("ci", `1st ${c.it} ${c.y}`, cH(a), L.i <= 1, L.i >= q.C - 1)}${stepr("cj", `2nd ${c.it} ${c.y}`, cH(b), L.j <= 1, L.j >= q.D - 1)}<div class="ovBtns">${Object.keys(HI1).map(h => chip("hi", h, HI1[h], L.hi === h ? " on" : "")).join("")}</div><div class="bigN sm pq">${EQ(`${how} <wbr>= ${cH(p)}`)}</div><div class="vSay tst">${t ? `Of ${vs(t.n)} people, <b>${vs(t.k)}</b> did. Expected: ${vs(p.v * t.n, 0)}.` : `That is ${n} of ${N} people.`} ${chip("test", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, ch && ch.h, done)}`;
  }

  /* ---------------- tab 2: the price battle ---------------- */
  /* [first, second, what wins, prize, across, down] */
  const Q2 = {
    a:[[[3, 5], [3, 5], "both", 25, 10, 10], [[1, 2], [1, 2], "both", 20, 10, 10], [[1, 2], [1, 2], "any", 8, 10, 10], [[2, 5], [2, 5], "both", 50, 10, 10], [[1, 2], [1, 2], "one", 12, 10, 10], [[3, 10], [3, 10], "both", 100, 10, 10], [[4, 5], [4, 5], "both", 25, 10, 10], [[1, 5], [1, 5], "both", 100, 10, 10]],
    b:[[[3, 5], [1, 2], "both", 30, 10, 10], [[1, 2], [1, 5], "any", 10, 10, 10], [[7, 10], [2, 5], "both", 25, 10, 10], [[3, 5], [1, 2], "one", 16, 10, 10], [[1, 5], [1, 5], "any", 25, 10, 10], [[1, 2], [2, 5], "one", 18, 10, 10], [[4, 5], [1, 2], "both", 20, 10, 10], [[7, 10], [1, 2], "one", 16, 10, 10]],
    c:[[[2, 3], [1, 4], "any", 12, 12, 8], [[1, 3], [1, 4], "both", 60, 12, 8], [[9, 10], [1, 10], "one", 10, 10, 10], [[5, 6], [3, 5], "both", 18, 12, 10], [[1, 4], [1, 2], "one", 20, 12, 8], [[1, 10], [1, 10], "any", 50, 10, 10], [[2, 3], [3, 4], "both", 20, 12, 8], [[3, 4], [1, 3], "one", 24, 12, 9]]
  };
  const WIN2 = { both:c => `both ${c.y}`, one:c => `exactly one ${c.y}`, any:c => `at least one ${c.y}` };
  /* how the computer thinks. Each one is a real way to work it out, right or wrong */
  const CPU = {
    right:["It worked it out the same way as us.", (q, R) => R.p2.v], first:["It used the chance of the first one only.", (q, R) => R.a.v], add:["It added the two chances.", (q, R) => qp(R.a, R.b).v],
    half:["It took the number halfway between the two chances and halved it.", (q, R) => qp(R.a, R.b).v / 4], both:["It only counted the people with both.", (q, R) => R.p[0].v], way:["It only counted one of the two ways.", (q, R) => R.p[1].v], any:["It counted the people with both as well.", (q, R) => R.any.v]
  };
  const CPUL = { both:["right", "right", "first", "add", "half"], any:["right", "right", "add", "first", "both"], one:["right", "right", "way", "any", "both"] };
  const cpuOf = q => { const R = derive2(q), L = CPUL[q.win].filter(k => { const v = CPU[k][1](q, R) * q.prize; return k === "right" || Math.abs(v - R.be) > .4 && v < q.prize && v > .6; }); return pick(L); };
  const mk2 = (z, l, cx) => { const q = { tab:2, l, cx, a:z[0], b:z[1], win:z[2], prize:z[3], C:z[4], D:z[5] }; q.cpu = cpuOf(q); return q; };
  function derive2(q){ const R = derive1(q), p2 = q.win === "both" ? R.p[0] : q.win === "any" ? R.any : R.one; return Object.assign(R, { p2, w:p2.v * R.N, be:r6(p2.v * q.prize), pay:r6(p2.v * R.N * q.prize) }); }
  const cpuPrice = () => { const R = S.R, v = CPU[S.q.cpu][1](S.q, R) * S.q.prize; return clamp(Math.floor(v * 2 + 1e-9) / 2 + (S.q.cpu === "right" ? .5 : .5), .5, S.q.prize); };
  const isCpu = () => S.set.foe === "cpu", foeN = () => isCpu() ? "Computer" : "Orange";
  const live2 = () => ({ pr:[Math.round(S.q.prize / 2), isCpu() ? cpuPrice() : Math.round(S.q.prize / 2)], hide:[false, isCpu()], day:null, days:null });
  const TC = [[COL.start, "#dbeafe", "#2563eb"], [COL.step, "#ffedd5", "#f97316"]];
  /* who goes where: the cheaper stall gets everyone, and the same price shares them */
  const custs = L => { const N = S.R.N; return L.pr[0] === L.pr[1] ? [Math.ceil(N / 2), Math.floor(N / 2)] : L.pr[0] < L.pr[1] ? [N, 0] : [0, N]; };
  /* one real day, and 100 more. New ones are only drawn when a price has changed */
  function dayOf(){ const L = needLive(), key = L.pr.join("|"); if(!L.day || L.day.key !== key){ const R = S.R, c = custs(L), P = [...Array(R.N)].map(() => [luck() < R.a.v ? 1 : 2, luck() < R.b.v ? 1 : 2]), won = P.map(v => wins2(v)), w = [won.slice(0, c[0]).filter(Boolean).length, won.slice(c[0]).filter(Boolean).length], pf = [0, 1].map(i => r6(c[i] * L.pr[i] - w[i] * S.q.prize)); L.day = { key, c, P, won, w, pf, days:[0, 1].map(i => c[i] ? [...Array(100)].map(() => r6(c[i] * L.pr[i] - tally(c[i], R.p2.v) * S.q.prize)) : []) }; } return L.day; }
  const wins2 = v => { const s = (v[0] === 1) + (v[1] === 1), w = S.q.win; return w === "both" ? s === 2 : w === "one" ? s === 1 : s > 0; };
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, longR = L => custs(L).map((c, i) => r6(c * (L.pr[i] - S.R.be)));
  const dol = v => money(Math.round(v)), dolC = v => v < 0 ? `<b class="cM">${dol(v)}</b>` : `<b class="${v > 0 ? "cG" : ""}">${dol(v)}</b>`;
  /* the scores: one line for each round played since the page was opened */
  const SCORE = new Map(); function bank(){ const L = needLive(); SCORE.set(qKey, { r:longR(L), pr:L.pr.slice() }); }
  /* the round on the board counts once its scores are reached; until then it is worked out, not kept */
  const totals = () => { const now = longR(needLive()); return [0, 1].map(i => [...SCORE.entries()].reduce((a, [k, r]) => a + (k === qKey ? 0 : r.r[i]), now[i])); }, rounds = () => SCORE.size + (SCORE.has(qKey) ? 0 : 1);
  function onDraw(){ if(S.q.tab === 2 && curId() === "score" && atRest()) bank(); }

  function steps2(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], w = WIN2[q.win](c), N = R.N, A = cH(R.a), B = cH(R.b), W = isInt(R.w) ? vs(R.w) : `about ${vs(R.w, 1)}`, V = id => S.votes[id], pr = money(q.prize);
    add("bid", "Set your prices", isCpu() ? "Work out a price that beats the other stall and still makes money." : "Work it out on paper first. Take turns to set your price, and hide it from the other team.", { dur:900, side:bidCard, sideKey:"bid", hands:true });
    add("day", "Open for one day", `The cheaper stall gets all ${N} people. The same price shares them.`, { dur:5200, side:tillCard, sideKey:"till", w:[SENT(() => { const d = dayOf(); return `One day: Blue <span class="nw">${dol(d.pf[0])}</span>, ${foeN()} <span class="nw">${dol(d.pf[1])}</span>.`; }, { live:true })] });
    add("days", "Open for 100 days", "Each dot is one day. One day can be lucky. The average tells you about the price.", { dur:4200, side:daysCard, sideKey:"days", w:[SENT(() => { const d = dayOf(); return `100 days, on average: Blue <span class="nw">${dol(mean(d.days[0]))}</span>, ${foeN()} <span class="nw">${dol(mean(d.days[1]))}</span>.`; }, { live:true })] });
    const add2 = r6(qp(R.a, R.b).v * N), both = q.win === "both", any = q.win === "any";
    const how = both ? `${A} × ${B} = ${cH(R.p2)}` : any ? `1 − ${cH(R.na)} × ${cH(R.nb)} = ${cH(R.p2)}` : `${cH(R.p[1])} + ${cH(R.p[2])} = ${cH(R.p2)}`;
    add("win", "How many win?", `The winners are the people with ${w}.`, { dur:1600, ask:askN(`On an average day, how many of the ${N} people win?`, [[R.w, Yes(`${how} of ${N}.`)], both ? [add2 <= N ? add2 : r6(R.a.v * N), add2 <= N ? "That adds the two chances. You need both, so it must be fewer." : `That is the first ${c.it} only.`] : any ? [add2 <= N ? add2 : 0, `That adds the two groups, so it counts the ${R.n[0]} people with both twice.`] : [R.n[1], "That is only one of the two ways."], both ? [r6(R.a.v * N), `That is the first ${c.it} only.`] : any ? [R.n[0], "Those people got both. One is enough to win here."] : [r6(R.any.v * N), `That counts the ${R.n[0]} people with both. They don’t win here.`], [R.n[3], "Those people got none."]], v => isInt(v) ? vs(v) : `about ${vs(v, 1)}`), w:[LINE(`P(win) = ${how}`, { gate:"win" }), LINE(`${cH(R.p2)} of ${N} = ${NUM(W)} winners`, { gate:"win" })] });
    add("even", "What price breaks even?", "", { dur:1800, tipNow:() => told("even") && isCpu() ? `The computer charged ${money(cpuPrice())}. ${CPU[q.cpu][0]}` : "Below this price the stall loses money. Above it, the stall makes money.", tip:"The computer charged $00.00. It took the number halfway between the two chances and halved it.",
      ask:askN(`${cap(W)} winners at ${pr} each. What price breaks even?`, [[R.be, Yes(`${pr} × ${cH(R.p2)}. Each ticket pays for its share of the prizes.`)], [r6(R.a.v * q.prize), `That uses the first ${c.it} only.`], [q.prize, "Then nobody would play: you pay as much as you can win."], [r6(R.be / 2), "That pays for only half of the prizes."], [r6(R.be * 2), "That is twice what the prizes cost."]], money), w:[LINE(`${pr} × ${cH(R.p2)} = ${NUM(money(R.be))} breaks even`, { gate:"even", ans:true })] });
    add("score", "The scores", "Points are for the price, not the luck: the profit on an average day. Press New question for the next round.", { dur:1400, side:scoreCard, sideKey:"score", w:[SENT(() => { const r = longR(needLive()); return `An average day: Blue <span class="nw">${dol(r[0])}</span>, ${foeN()} <span class="nw">${dol(r[1])}</span>.`; }, { live:true })] });
  }

  /* ---------------- the cards ---------------- */
  const PSTEP = [.5, 1, 5, -.5, -1, -5];
  function bidRow(i, L){
    const v = L.pr[i], h = L.hide[i], n = i ? foeN() : "Blue", c = i ? "c2" : "c1"; if(i && isCpu()) return `<div class="bid o"><div class="bh"><b class="${c}">Computer</b><span class="bv">$ ?</span></div><small>It has set its price. You will see it when the stalls open.</small></div>`;
    return `<div class="bid ${i ? "o" : "b"}"><div class="bh"><b class="${c}">${n}</b><span class="bv">${h ? "$ ?" : v.toFixed(2).replace(/^/, "$")}</span>${isCpu() ? "" : `<button type="button" class="ovChip" data-act="hide" data-v="${i}" aria-pressed="${h}">${h ? "Show" : "Hide"}</button>`}</div><div class="bb">${PSTEP.map(s => `<button type="button" data-act="bid${i}" data-v="${s}"${h || s < 0 && v <= .5 || s > 0 && v >= S.q.prize ? " disabled" : ""} aria-label="${n}: ${s < 0 ? "down" : "up"} ${money(Math.abs(s))}">${s < 0 ? MINUS : "+"}${Math.abs(s) < 1 ? "50c" : "$" + Math.abs(s)}</button>`).join("")}</div></div>`;
  }
  const bidCard = () => { const L = needLive(); return `${bidRow(0, L)}${bidRow(1, L)}${vsay("A price has to beat the other stall, but it still has to pay for the prizes.", "ask")}`; };
  const tillRow = (i, d, e, L) => { const q = S.q, c = d.c[i], on = e == null ? 1 : seg(e, .55, .9), w = Math.round(d.w[i] * on), inn = r6(c * L.pr[i]), out = w * q.prize; return `<div class="till"><b class="${i ? "c2" : "c1"}">${i ? foeN() : "Blue"} at ${money(L.pr[i])}</b>${c ? `<table><tr><td>${c} tickets</td><td>${money(inn)}</td></tr><tr><td>${w} winner${w === 1 ? "" : "s"}</td><td>${MINUS}${money(out)}</td></tr><tr class="t"><td>Profit</td><td>${on >= 1 ? dolC(d.pf[i]) : "…"}</td></tr></table>` : `<div class="no">Nobody came. Profit $0.</div>`}</div>`; };
  const tillCard = (k, e) => { const d = dayOf(), L = needLive(); return tillRow(0, d, e, L) + tillRow(1, d, e, L); };
  function daysCard(){ const d = dayOf(), L = needLive(), m = d.days.map(mean), bad = d.days.map(x => x.filter(v => v < 0).length); return `<div class="vHead">Average profit a day</div>${tiles([tile("Blue at " + money(L.pr[0]), dolC(m[0])), tile(`${foeN()} at ${money(L.pr[1])}`, dolC(m[1]))])}${[0, 1].map(i => d.c[i] ? `<div class="vRow"><span>${i ? foeN() : "Blue"}: days that lost money</span><span>${bad[i]} of 100</span></div>` : "").join("")}${vsay(m.every((v, i) => !d.c[i] || v < 0) ? "On average, this loses money. How would you change the price?" : bad.some((v, i) => d.c[i] && v > 0) ? "Even a good price can have bad days. Which price would you keep?" : "No day lost money. Could the price be lower and still work?", "ask")}`; }
  function scoreCard(){ const L = needLive(), r = longR(L), T = totals(), n = rounds(), lead = T[0] === T[1] ? "It is a tie." : `${T[0] > T[1] ? "Blue" : foeN()} is in front.`, best = Math.floor(S.R.be * 2 + 1e-9) / 2 + .5; return `<div class="vHead">${n === 1 ? "After 1 round" : `After ${n} rounds`}</div>${tiles([tile("Blue", dolC(T[0])), tile(foeN(), dolC(T[1]))])}<div class="vRow wr"><span>This round</span><span>${dol(r[0])} and ${dol(r[1])}</span></div>${vsay(`${lead} The lowest price that makes money here is ${money(best)}.`, "good")}<div class="ovBtns">${chip("wipe", 1, "Start the scores again")}</div>`; }

  /* ---------------- the pictures ---------------- */
  function deal2(sp, b, q, R){
    const u = G.u, h = b.h * .8, w = Math.min(b.w * .36, h * 1.5), y = b.y + b.h * .06; [0, 1].forEach(i => { const x = i ? b.x + b.w - w - b.w * .03 : b.x + b.w * .03; sp.push(rawS("st" + i, stallH(x, y, w, h, TC[i][2], TC[i][1]), { z:1 }), txS("sp" + i, x + w / 2, y + h * .58, "$ ?", { fs:u * 2.2, c:TC[i][0], fix:true, own:true }), txS("sn" + i, x + w / 2, y + h * .9, i ? foeN() : "Blue", { cls:"ui", fs:u, c:TC[i][0], fix:true, own:true, halo:false })); });
    sp.push(txS("vs", b.x + b.w / 2, y + h * .58, "or", { cls:"ui", fs:u * 1.2, c:COL.muted, fix:true, own:true }));
  }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ deal2(sp, { x:0, y:0, w:G.W, h:G.H }, q, R); return sp; }
    const b = roomK(k), id = idAt(k), N = R.N, L = needLive();
    if(id === "days"){ days2(sp, b, G.e); return sp; }
    if(id === "win"){ const Z = squareG(b, q.C, q.D), c1 = R.n1 / q.D, r1 = Math.round(R.b.v * q.D), g = got(k, "win"), P = []; frameS(sp, Z, c1, r1, R.a, R.b, 1, {}); for(let y = 0; y < q.D; y++) for(let x = 0; x < q.C; x++){ const v = [x < c1 ? 1 : 2, y < r1 ? 1 : 2]; P.push({ x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .86, L:[look(v[0], 0, 1), look(v[1], 1, 1)], o:wins2(v) ? 1 : 1 - .82 * g }); } crowdS(sp, "sqc", P); return sp; }
    if(id === "even"){ even2(sp, b, got(k, "even")); return sp; }
    /* the stalls */
    const sc = id === "score", sh = b.h * (sc ? .62 : .5), sw = Math.min(b.w * .44, sh * 1.35), y = b.y + u * 1.9 + (sc ? b.h * .05 : 0), X = [b.x + b.w * .25 - sw / 2, b.x + b.w * .75 - sw / 2], dy = id === "day", e = dy ? G.e : sc ? 1 : 0, T = sc ? longR(L) : null, tt = sc ? totals() : null;
    const c = CX[q.cx], f2 = u * .92, L1 = [["t", `${cap(WIN2[q.win](c))} wins ${money(q.prize)}`, COL.ans]]; sp.push(txS("dh", b.x + b.w / 2, b.y + u * .95, `${cap(WIN2[q.win](c))} wins ${money(q.prize)}`, { cls:"ui", fs:u * 1.05, c:COL.ans, fix:true, own:true }));
    [0, 1].forEach(i => { const hid = L.hide[i] && k < IDX.day || L.hide[i] && dy && G.e < .12, big = sc ? dol(T[i]) : hid ? "$ ?" : money(L.pr[i]); sp.push(rawS("st" + i, stallH(X[i], y, sw, sh, TC[i][2], TC[i][1]), { z:1 }), txS("sp" + i, X[i] + sw / 2, y + sh * .56, big, { fs:Math.min(sh * .2, u * 2.6), c:sc && T[i] < 0 ? COL.red : TC[i][0], fix:true, own:true }), txS("sn" + i, X[i] + sw / 2, y + sh * .9, sc ? "an average day" : i ? foeN() : "Blue", { cls:"ui", fs:Math.min(u * .95, sh * .1), c:TC[i][0], fix:true, own:true, halo:false })); if(sc) sp.push(txS("sq" + i, X[i] + sw / 2, y + sh + u * 2, `${i ? foeN() : "Blue"}: ${dol(tt[i])} in all`, { cls:"ui", fs:u * 1.05, c:TC[i][0], fix:true, own:true })); });
    if(sc){ const w = T[0] === T[1] ? -1 : T[0] > T[1] ? 0 : 1; if(w >= 0) sp.push(rawS("ros", `<path d="M${f1(X[w] + sw * .9)} ${f1(y + sh * .04)}l${f1(-u * .7)} ${f1(u * 2.6)}l${f1(u * .7)} ${f1(-u * .5)}l${f1(u * .7)} ${f1(u * .5)}z" fill="#facc15"/><circle cx="${f1(X[w] + sw * .9)}" cy="${f1(y)}" r="${f1(u * 1.15)}" fill="#fde047" stroke="#a16207" stroke-width="2.4"/><path d="M${f1(X[w] + sw * .9 - u * .45)} ${f1(y)}l${f1(u * .35)} ${f1(u * .4)}l${f1(u * .6)} ${f1(-u * .8)}" fill="none" stroke="#a16207" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, { z:3 })); return sp; }
    /* the crowd waits in the middle, then goes to the cheaper stall */
    const by = y + sh + u * .8, bh = b.y + b.h - by, mid = blockIn({ x:b.x + b.w * .12, y:by, w:b.w * .76, h:bh }, N, { max:u * 1.5 }); if(!dy){ crowdS(sp, "bcr", [...Array(N).keys()].map(i => Object.assign(seat(mid, i), { L:[LK0, LK0] }))); return sp; }
    const D = dayOf(), F = [0, 1].map(i => D.c[i] ? blockIn({ x:X[i] - b.w * .02, y:by, w:sw + b.w * .04, h:bh }, D.c[i], { max:u * 1.5, top:true }) : null), sd = kept(q, "day", N); let n = [0, 0]; crowdS(sp, "bcr", [...Array(N).keys()].map(i => { const s = i < D.c[0] ? 0 : 1, P = walk(seat(mid, sd[i]), seat(F[s], n[s]++), late(seg(e, .06, .46), sd[i], N, .4)), a = seg(e, .5 + sd[i] / N * .22, .56 + sd[i] / N * .22); P.L = [look(D.P[i][0], 0, a), look(D.P[i][1], 1, seg(a, .3, 1))]; P.o = D.won[i] ? 1 : 1 - .6 * seg(e, .82, 1); return P; }));
    return sp;
  }
  function days2(sp, b, e){
    const u = G.u, L = needLive(), D = dayOf(), h = b.h / 2, at = [0, 1].map(i => D.c[i] * L.pr[i]), F = dotsF({ x:b.x + u * .8, w:b.w - u * 1.6 }, D.days, { h:h - u * 6, lo:0, hi:0, step:S.q.prize, at });
    [0, 1].forEach(i => { const y = b.y + h * i + h - u * 2.3, X0 = F.X(0); sp.push(txS("dt" + i, b.x + u * .4, b.y + h * i + u * 1.15, `${i ? foeN() : "Blue"} at ${money(L.pr[i])}`, { a:"start", cls:"ui", fs:u, c:TC[i][0], fix:true, own:true })); sp.push(rawS("dz" + i, `<rect x="${f1(b.x + u * .8)}" y="${f1(y - h + u * 4.2)}" width="${f1(Math.max(0, X0 - b.x - u * .8))}" height="${f1(h - u * 4.2)}" fill="#fef2f2"/><line x1="${f1(X0)}" y1="${f1(y - h + u * 4.2)}" x2="${f1(X0)}" y2="${f1(y)}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="5 5"/>`, { z:0 })); axisS(sp, "dx" + i, F, y, { lab:v => dol(v) });
      if(!D.c[i]){ sp.push(txS("dn" + i, b.x + b.w / 2, y - h * .3, "Nobody came: $0 every day", { cls:"ui", fs:u, c:COL.muted, fix:true, own:true })); return; } dotsS(sp, "dd" + i, F, D.days[i], { y, at:at[i], t:seg(e, .05, .85), c:TC[i][2] }); const m = mean(D.days[i]), x = F.X(m), o = seg(e, .86, 1); sp.push(rawS("da" + i, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(y - h + u * 3.8)}" stroke="${COL.ink}" stroke-width="3"/>`, { z:3, o }), txS("dl" + i, clamp(x, b.x + u * 1.2 + txW(`${i ? foeN() : "Blue"} at ${money(L.pr[i])}`, u, "ui") + txW(`average ${dol(m)}`, u * 1.05) / 2, b.x + b.w - u * 5), y - h + u * 3.2, `average ${dol(m)}`, { fs:u * 1.05, c:COL.ink, fix:true, own:true, o })); });
  }
  function even2(sp, b, g){
    const u = G.u, q = S.q, R = S.R, L = needLive(), mx = Math.max(q.prize, ...L.pr), F = { X:v => b.x + u * 1.6 + v / mx * (b.w - u * 3.2), lo:0, hi:mx }, y = b.y + b.h * .58, X = F.X(R.be), zw = [["loses money", F.X(0), X, "#991b1b"], ["makes money", X, F.X(mx), "#166534"]]; axisS(sp, "ex", F, y, { lab:v => money(v) });
    if(g > 0) sp.push(rawS("ez", `<rect x="${f1(F.X(0))}" y="${f1(y - u * 1.5)}" width="${f1((X - F.X(0)) * g)}" height="${f1(u * 1.5)}" fill="#fecaca"/><rect x="${f1(X)}" y="${f1(y - u * 1.5)}" width="${f1((F.X(mx) - X) * g)}" height="${f1(u * 1.5)}" fill="#bbf7d0"/><path d="M${f1(X)} ${f1(y + u * 1.9)}l${f1(-u * .5)} ${f1(u * .9)}h${f1(u)}z" fill="${COL.ink}"/><line x1="${f1(X)}" y1="${f1(y - u * 1.5)}" x2="${f1(X)}" y2="${f1(y + u * 1.9)}" stroke="${COL.ink}" stroke-width="2.6"/>`, { z:0 })); if(g > 0) zw.forEach(([t, p, r, c], i) => { if(txW(t, ft(.84), "ui") + u < r - p) sp.push(txS("ezt" + i, (p + r) / 2, y - u * .48, t, { cls:"ui", fs:ft(.84), c, fix:true, own:true, halo:false, o:seg(g, .5, 1) })); }); if(g > 0) sp.push(txS("eb", clamp(X, b.x + u * 5.4, b.x + b.w - u * 5.4), y + u * 4.1, `${money(R.be)} breaks even`, { fs:u * 1.15, c:COL.ink, fix:true, own:true, o:g }));
    const near2 = Math.abs(F.X(L.pr[0]) - F.X(L.pr[1])) < u * 9; [0, 1].forEach(i => { const x = F.X(L.pr[i]), up = near2 && i ? u * 5.4 : u * 2.4, tw = txW(`${i ? foeN() : "Blue"} ${money(L.pr[i])}`, ft(.95), "ui") + u * 1, x0 = clamp(x - (i ? 0 : tw), b.x, b.x + b.w - tw), yt = y - u * 1.5 - up; sp.push(rawS("ef" + i, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(yt - u * .9)}" stroke="${TC[i][2]}" stroke-width="3.4"/><rect x="${f1(x0)}" y="${f1(yt - u * .95)}" width="${f1(tw)}" height="${f1(u * 1.7)}" rx="${f1(u * .4)}" fill="${TC[i][2]}"/>`, { z:2 }), txS("et" + i, x0 + tw / 2, yt + u * .25, `${i ? foeN() : "Blue"} ${money(L.pr[i])}`, { cls:"ui", fs:ft(.95), c:"#ffffff", fix:true, own:true, halo:false, z:4 })); });
  }

  /* ---------------- tab 3: every outcome of two things ---------------- */
  /* A and B: what each can show. res: what counts. order: the runners in the race, name(r) their words, most: the most likely one(s) */
  const D6 = [1, 2, 3, 4, 5, 6], num = v => String(v);
  const KD = {
    coins:{ t:"Two coins", go:"toss", A:["H", "T"], B:["H", "T"], art:["coin", "coin"], one:"coin", res:(a, b) => (a === "H") + (b === "H"), order:[0, 1, 2], what:"How many heads?", name:r => ["no heads", "one head", "two heads"][r], short:r => ["0 heads", "1 head", "2 heads"][r], P:"one head", t0:1, goal:8,
      where:[[2, "HT and TH. They are different outcomes: look at which coin is which."], [1, "HT and TH are different outcomes. Look at the first coin."], [3, "That counts HH too. It has two heads."]], list:[[4, "2 for the first coin, and 2 for each of those."], [3, "HT and TH are different outcomes, so “one head” is two of them."], [2, "Each coin has 2 sides, but there are two coins."]], bad:[[1, 3], "There are 3 results, but they aren’t equally likely. One head can happen in two ways."] },
    spins:{ t:"Two spinners", go:"spin", A:[1, 2, 3], B:[1, 2, 3], art:["spin", "spin"], one:"spinner", res:(a, b) => a + b, order:[2, 3, 4, 5, 6], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 4", t0:4, goal:8, sum:1,
      where:[[3, "1 + 3, 2 + 2 and 3 + 1."], [2, "1 + 3 and 3 + 1 are different outcomes: look at which spinner is which."], [4, "4 is the total. Count the squares that have it."]], list:[[9, "3 for the first spinner, and 3 for each of those."], [6, "That adds 3 and 3. Each of the 3 numbers can go with 3 others."], [5, "There are 5 totals, but some can happen in more than one way."]], bad:[[1, 5], "There are 5 totals, but they aren’t equally likely."] },
    sum:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => a + b, order:[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 7", t0:7, goal:8, sum:1,
      where:[[6, "one in every row: whatever the first die shows, one number on the second makes 7."], [3, "3 + 4 and 4 + 3 are different outcomes: look at which die is which."], [7, "7 is the total. Count the squares that have it."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [11, "There are 11 totals, but most can happen in more than one way."], [21, "That counts 3 + 4 and 4 + 3 as the same. Look at which die is which."]], bad:[[1, 11], "There are 11 totals, but they aren’t equally likely."] },
    diff:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => Math.abs(a - b), order:[0, 1, 2, 3, 4, 5], what:"Take the smaller number from the larger.", name:r => `a difference of ${r}`, short:num, P:"difference of 1", t0:1, goal:8,
      where:[[10, "five pairs of neighbours, and each pair can happen both ways round."], [5, "1 and 2, then 2 and 1: those are different outcomes."], [6, "That is how many doubles there are."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [6, "There are 6 differences, but most can happen in more than one way."]], bad:[[1, 6], "There are 6 differences, but they aren’t equally likely."] },
    prod:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => a * b % 2, cell:(a, b) => a * b, order:[1, 0], what:"Multiply. Is the answer odd or even?", name:r => r ? "an odd product" : "an even product", short:r => r ? "odd" : "even", P:"even product", t0:0, goal:12,
      where:[[27, "the answer is odd only when both numbers are odd: 9 squares."], [18, "Half of the numbers on a die are even, but one even number is enough to make the product even."], [9, "Those are the odd ones."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [2, "There are 2 results, but many ways to get each one."]], bad:[[1, 2], "There are 2 results, but they aren’t equally likely."] },
    max:{ t:"Two dice", go:"roll", A:D6, B:D6, art:["die", "die"], one:"die", res:(a, b) => Math.max(a, b), order:D6, what:"Keep the bigger number. For a double, keep that number.", name:r => `${r} is the bigger number`, short:num, P:"bigger number is 6", t0:6, goal:8,
      where:[[11, "a 6 on the first die, or on the second, or on both: 6 + 6 − 1."], [12, "That counts double 6 twice."], [6, "That is only when the first die shows 6."]], list:[[36, "6 for the first die, and 6 for each of those."], [12, "That adds 6 and 6. Each of the 6 numbers can go with 6 others."], [6, "There are 6 results, but most can happen in more than one way."]], bad:[[1, 6], "There are 6 results, but they aren’t equally likely."] },
    sd:{ t:"A spinner and a die", go:"go", A:[1, 2, 3, 4], B:D6, art:["spin", "die"], one:"spinner", res:(a, b) => a + b, order:[2, 3, 4, 5, 6, 7, 8, 9, 10], what:"Add the two numbers.", name:r => `a total of ${r}`, short:num, P:"total of 7", t0:7, goal:8, sum:1,
      where:[[4, "one in every row: 1 + 6, 2 + 5, 3 + 4 and 4 + 3."], [7, "7 is the total. Count the squares that have it."], [3, "Check every row. Each number on the spinner has one partner."]], list:[[24, "4 for the spinner, and 6 for each of those."], [10, "That adds 4 and 6. Each of the 4 numbers can go with 6 others."], [9, "There are 9 totals, but most can happen in more than one way."]], bad:[[1, 9], "There are 9 totals, but they aren’t equally likely."] }
  };

  /* a sum stays on one line */
  const tie = t => t.replace(/(\d) ([+−]) (\d)/g, "$1\u00a0$2\u00a0$3").replace(/(\d) ([+−]) (\d)/g, "$1\u00a0$2\u00a0$3");
  const mk3 = (kd, l) => ({ tab:3, l, kd });
  function derive3(q){
    const K = KD[q.kd], cells = []; K.A.forEach((a, i) => K.B.forEach((b, j) => cells.push({ i, j, a, b, r:K.res(a, b), v:K.cell ? K.cell(a, b) : K.res(a, b) }))); const n = {}; K.order.forEach(r => { n[r] = cells.filter(c => c.r === r).length; }); const mx = Math.max(...Object.values(n)), best = K.order.filter(r => n[r] === mx); return { K, cells, n, N:cells.length, mx, best, p:rat(n[K.t0], cells.length) };
  }
  const pair3 = (K, c) => K.art[0] === "coin" ? c.a + c.b : `${c.a}, ${c.b}`;
  function steps3(add0, q, R){
    const add = mixAdd(add0, q), K = R.K, others = K.order.filter(r => !R.best.includes(r)).sort((x, y) => R.n[y] - R.n[x]), pickO = [others[0], K.order[0], K.order[K.order.length - 1]].filter((v, i, a) => v != null && !R.best.includes(v) && a.indexOf(v) === i).slice(0, 2), list = R.best.concat(pickO).slice(0, 4).sort((x, y) => K.order.indexOf(x) - K.order.indexOf(y)), ids = "abcde", words = {}, opts = list.map((r, i) => { words[ids[i]] = K.name(r); return [ids[i], cap(K.name(r))]; }); { const t = K.order.length > 2 ? "hey are all the same" : "hey are both the same"; words.z = "t" + t; opts.push(["z", "T" + t]); }
    const right = R.best.map(r => ids[list.indexOf(r)]).filter(Boolean), call = { q:"Which one will win the race most often?", opts, ok:right[0], also:right, hold:true, keep:true, ms:900 }; R.call = { words, right };
    add("call", "Choose your runner", `${K.what} Each result is a runner. The first to ${K.goal} wins.`, { dur:900, ask:call });
    add("race", "Race", "Tap a column to back it: once for blue, twice for orange. Then race.", { dur:900, side:raceCard, sideKey:"race", hands:true, w:[SENT(() => { const L = S.live && S.live.key === qKey ? S.live : null, h = L ? L.hist : []; return h.length ? `Winners so far: ${h.map(r => K.short(r)).join(", ")}.` : "No race finished yet."; }, { live:true })] });
    add("list", "Every outcome", `Each branch is what the first ${K.one} shows. Its row is what the second can show.`, { dur:1600, ask:askN("How many different outcomes are there?", K.list.map(([n, w], i) => [n, i ? tie(w) : Yes(tie(w))])), w:[LINE(`${K.A.length} × ${K.B.length} = ${NUM(R.N)} outcomes`, { gate:"list" })] });
    add("where", "Which ones count?", "", { dur:1200, back:long => { const v = S.votes.call, C = S.R.call; return long ? " Your call: a difference of 1." : v == null ? "" : C.right.includes(v) ? " You called it." : ` Your call: ${C.words[v]}.`; }, tipNow:() => `Now each square shows ${K.cell ? "the product" : K.sum ? "the total" : q.kd === "coins" ? "what the two coins did" : "the result"}.${verdict3()}`, tip:"Now each square shows what the two coins did. You said a difference of 1. Look again.", ask:askN(`How many of the ${R.N} squares give ${K.name(K.t0)}?`.replace(`give ${K.t0} is the bigger number`, `have ${K.t0} as the bigger number`), K.where.map(([n, w], i) => [n, i ? tie(w) : Yes(tie(w))])), w:[LINE(`${R.n[K.t0]} of the ${R.N} outcomes`, { gate:"where" })] });
    add("stack", "Line them up", `The same ${R.N} squares, sorted by result. This is the shape of the race.`, { dur:4200, say:R.best.length === K.order.length ? "Every result has the same number of squares." : `${cap(listAnd(R.best.map(r => K.short(r))))} ${R.best.length > 1 ? "are" : "is"} the most likely: ${R.mx} of the ${R.N} outcomes${R.best.length > 1 ? " each" : ""}.` });
    const half = K.bad; add("chance", "The chance", "Count outcomes that are equally likely: the squares, not the columns.", { dur:900, ask:askD(`What is the chance of ${K.name(K.t0)}?`.replace(`of ${K.t0} is the bigger number`, `that ${K.t0} is the bigger number`), [[EQ(`${FR(R.n[K.t0], R.N)}${R.p.d !== R.N ? ` = ${cH(R.p)}` : ""}`), Yes(`${R.n[K.t0]} of ${R.N} equally likely outcomes.`)], [EQ(cH(Qr(half[0]))), half[1]], R.N - R.n[K.t0] !== R.n[K.t0] ? [EQ(FR(R.n[K.t0], R.N - R.n[K.t0])), "That compares it with the other squares. Compare it with all of them."] : [EQ(FR(1, R.N)), "That is the chance of one square."]]), w:[LINE(`P(${K.P}) = ${FR(R.n[K.t0], R.N)}${R.p.d !== R.N ? ` = ${cH(R.p)}` : ""}`, { gate:"chance", ans:true })] });
    add("live", "Explore", "Choose a rule, or tap squares to make your own event.", liveD());
  }
  function verdict3(){ const v = S.votes.call, C = S.R.call; if(v == null || !told("where")) return ""; return ` You said ${C.words[v]}. ${C.right.includes(v) ? "Yes." : "Look again."}`; }

  /* the race: a go puts a counter in the column for its result */
  const live3 = () => ({ goes:[], hist:[], back:{}, rule:RUL(S.R.K)[0].id, t:S.R.K.sum ? S.R.K.t0 : 6, paint:null, ch:null });
  const rolling = () => S.run && S.run.kind === "race";
  function raceN(L, m){ const o = {}; S.R.K.order.forEach(r => { o[r] = 0; }); L.goes.slice(0, m == null ? L.goes.length : m).forEach(c => { o[S.R.cells[c].r]++; }); return o; }
  function raceGo(m){
    const L = needLive(), R = S.R, K = R.K, from = L.goes.length; let n = raceN(L), won = K.order.find(r => n[r] >= K.goal), k = 0; if(won != null) return;
    while(won == null && k < m){ const c = Math.floor(luck() * R.N); L.goes.push(c); k++; if(++n[R.cells[c].r] >= K.goal) won = R.cells[c].r; }
    if(won != null) L.hist = L.hist.concat(won).slice(-12); if(reduceMotion){ draw(); return; }
    const gap = m === 1 ? 0 : clamp(2600 / k, 55, 260), len = m === 1 ? 1300 : 620; S.run = { kind:"race", t:0, from, m:k, gap, len, f(dt){ this.t += dt; return this.t < len + gap * (k - 1); } }; wake();
  }
  const raceWon = L => { const n = raceN(L); return S.R.K.order.find(r => n[r] >= S.R.K.goal); };
  function raceCard(){ const L = needLive(), K = S.R.K, busy = rolling(), w = busy ? null : raceWon(L), n = L.goes.length, b = Object.keys(L.back).map(Number), who = w == null ? "" : L.back[w] === 1 ? " Blue backed it!" : L.back[w] === 2 ? " Orange backed it!" : b.length ? " Nobody backed it." : ""; return `<div class="vHead">${w != null ? `${cap(K.name(w))} wins.${who}` : `${busy ? S.run.from : n} goes so far`}</div><div class="ovBtns">${chip("race", 1, "One go", " go", w != null)}${chip("race", 5, "Five more", "", w != null)}${chip("race", 999, "Race!", "", w != null)}${chip("race0", 1, "New race", w != null ? " go" : "", !n)}</div><div class="vSay ask rec">${L.hist.length ? `Winners: ${L.hist.map(r => `<b>${K.short(r)}</b>`).join(", ")}` : "Race a few times. Does the same one always win?"}</div>`; }
  function colsF(b, K, rows, o){ const u = G.u, n = K.order.length, w = Math.min(b.w / n, u * (n < 4 ? 8 : 5)), x = b.x + (b.w - n * w) / 2, h = Math.min((b.h - u * 3.4) / rows, u * (o && o.big ? 3 : 2.1)); return { x, w, h, y:b.y + b.h - u * 1.9, n, top:b.y + b.h - u * 1.9 - rows * h }; }
  const drawS3 = (art, x, y, s, v, col, turn) => art === "coin" ? coinH(x, y, s / 2, v) : art === "die" ? dieH(x, y, s, v, col, turn) : `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .5)}" fill="#fff" stroke="${col}" stroke-width="${f1(Math.max(1.6, s * .07))}"/><text x="${f1(x)}" y="${f1(y + s * .2)}" font-size="${f1(s * .58)}" text-anchor="middle" class="mt" fill="${col}">${v}</text>`;
  const SPC = ["#bfdbfe", "#fed7aa", "#bbf7d0", "#ddd6fe"];
  /* a counter with what happened on it */
  const cellH = (x, y, w, h, t, f, c, o, fs) => `<g${o != null && o < 1 ? ` opacity="${o.toFixed(2)}"` : ""}><rect x="${f1(x - w / 2 + .8)}" y="${f1(y - h / 2 + .8)}" width="${f1(Math.max(1, w - 1.6))}" height="${f1(Math.max(1, h - 1.6))}" rx="${f1(Math.min(6, h * .2))}" fill="${f}" stroke="${c}" stroke-width="1.3"/>${t === "" || fs && fs < 8.4 ? "" : `<text x="${f1(x)}" y="${f1(y + (fs || h * .5) * .35)}" font-size="${f1(fs || h * .5)}" text-anchor="middle" class="mt" fill="${c}">${t}</text>`}</g>`;
  function race3(sp, b){
    const u = G.u, L = needLive(), R = S.R, K = R.K, r = rolling() ? S.run : null, th = u * 4.6, C = colsF({ x:b.x, y:b.y + th, w:b.w, h:b.h - th }, K, K.goal), n = {}, now = r ? r.t : 0; K.order.forEach(k => { n[k] = 0; }); const fs = Math.min(C.h * .6, C.w * .27, u); let s = "", cur = null;
    L.goes.forEach((ci, i) => { const c = R.cells[ci], j = K.order.indexOf(c.r), X = C.x + (j + .5) * C.w, Y = C.y - (n[c.r]++ + .5) * C.h, bk = L.back[c.r]; let x = X, y = Y, o = 1; if(r && i >= r.from){ const tt = now - (i - r.from) * r.gap; if(tt < 0) return; cur = c; const z = ease(seg(tt, r.m === 1 ? 700 : 120, r.len)); x = lerp(b.x + b.w / 2, X, z); y = lerp(b.y + th * .55, Y, z); o = seg(tt, r.m === 1 ? 560 : 60, r.m === 1 ? 720 : 160); } else cur = c; s += cellH(x, y, Math.min(C.w * .94, C.h * 2.6), C.h, pair3(K, c), bk ? TC[bk - 1][1] : "#f8fafc", bk ? TC[bk - 1][0] : COL.line, o, fs); });
    let g = `<line x1="${f1(C.x)}" y1="${f1(C.y)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.y)}" stroke="${COL.line}" stroke-width="2.6"/><line x1="${f1(C.x)}" y1="${f1(C.top)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.top)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="8 6"/>`; for(let i = 0; i <= C.n; i++) g += `<line x1="${f1(C.x + i * C.w)}" y1="${f1(C.top)}" x2="${f1(C.x + i * C.w)}" y2="${f1(C.y)}" stroke="${COL.grid}" stroke-width="1.4"/>`;
    K.order.forEach((k, j) => { const bk = L.back[k]; if(bk) g += `<rect x="${f1(C.x + j * C.w + 1)}" y="${f1(C.top)}" width="${f1(C.w - 2)}" height="${f1(C.y - C.top)}" fill="${TC[bk - 1][1]}" opacity=".45"/>`; }); sp.push(rawS("rg", g, { z:0 }), rawS("rc", s, { z:2 }));
    K.order.forEach((k, j) => { const bk = L.back[k]; sp.push(txS("rl" + j, C.x + (j + .5) * C.w, C.y + u * 1.3, K.short(k), { cls:K.short(k).length > 2 ? "ui" : "mt", fs:u * (K.short(k).length > 2 ? .95 : 1.2), c:bk ? TC[bk - 1][0] : COL.ink, fix:true, own:true })); });
    sp.push(txS("fin", C.x + C.w * C.n, C.top - u * .4, `first to ${K.goal}`, { a:"end", cls:"ui", fs:ft(.8), c:COL.ans, fix:true, own:true })); G.col3 = { C, K };
    /* what was thrown last */
    const sz = u * 3, spin = r && r.m === 1 && now < 700, X = b.x + b.w * .5, y = b.y + th * .42; if(cur || !L.goes.length){ const c = cur || { a:K.A[0], b:K.B[0] }, f = spin ? Math.floor(now / 80) : 0, a = spin ? K.A[f % K.A.length] : c.a, d = spin ? K.B[(f * 5 + 2) % K.B.length] : c.b, tn = spin ? Math.sin(now / 60) * 12 : 0; if(!r || r.m === 1 || cur) sp.push(rawS("now", drawS3(K.art[0], X - sz * .75, y, sz, a, COL.start, tn) + drawS3(K.art[1], X + sz * .75, y, sz, d, COL.step, -tn), { z:3, o:cur || spin ? 1 : .35 })); if(cur && !spin) sp.push(txS("nowt", X + sz * 1.6, y + u * .4, K.art[0] === "coin" ? K.short(cur.r) : K.cell ? `${cur.a} × ${cur.b} = ${cur.v}` : K.sum ? `${cur.a} + ${cur.b} = ${cur.r}` : `→ ${cur.r}`, { a:"start", fs:u * 1.2, c:COL.ink, fix:true, own:true, cnt:true })); }
  }
  /* the grid: the first thing down the side (each with its branch), the second along the top */
  function gridF(b, K){ const u = G.u, l = u * 6.6, t = u * 2.7, nA = K.A.length, nB = K.B.length, h = Math.min((b.h - t - u * .3) / nA, u * (nA < 4 ? 5.8 : 4.4)), w = Math.min((b.w - l - u * .3) / nB, h * 1.55, u * (nA < 4 ? 7.4 : 5.6)), W = l + w * nB, H = t + h * nA, x = b.x + (b.w - W) / 2, y = b.y + (b.h - H) / 2; return { x:x + l, y:y + t, w, h, l, t, x0:x, nA, nB, X:j => x + l + (j + .5) * w, Y:i => y + t + (i + .5) * h }; }
  function gridS(sp, F, K, rows, o){
    const u = G.u, sz = Math.min(F.h * .78, u * 2.1), sx = F.x - u * 1.7, ry = F.y + F.h * F.nA / 2, rx = F.x0 + u * .3; let s = ""; for(let i = 0; i < F.nA; i++){ const y = F.Y(i); s += `<path d="M${f1(rx)} ${f1(ry)}L${f1(sx - sz * .6)} ${f1(y)}" stroke="${COL.soft}" stroke-width="2.4" stroke-linecap="round" fill="none"/>${drawS3(K.art[0], sx, y, sz, K.A[i], COL.start)}`; } s += `<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(u * .3)}" fill="${COL.line}"/>`;
    const st = Math.min(F.w * .7, u * 2); for(let j = 0; j < F.nB; j++) s += drawS3(K.art[1], F.X(j), F.y - u * 1.35, st, K.B[j], COL.step); sp.push(rawS("gr", s, { z:1, o }));
  }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R, K = R.K;
    if(G.card){ const s = G.H * .56, x = G.W / 2, y = G.H * .46; sp.push(rawS("c3", [0, 1].map(j => { const X = x + (j ? 1 : -1) * s * .9; return K.art[j] === "spin" ? spinH(X, y, s * .62, (j ? K.B : K.A).map(String), SPC, j ? 200 : 75) : drawS3(K.art[j], X, y, s, K.art[j] === "coin" ? (j ? "T" : "H") : j ? 3 : 4, j ? COL.step : COL.start, K.art[j] === "die" ? (j ? 9 : -7) : 0); }).join(""), { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "card" || id === "call" || id === "race"){ race3(sp, b); return sp; }
    const F = gridF(b, K), W = Math.min(F.w, 1e3), h = F.h, L = id === "live" ? needLive() : null;
    if(id === "live"){ gridS(sp, F, K, 1, 1); const on = event3(L); let s = ""; R.cells.forEach((c, i) => { s += cellH(F.X(c.j), F.Y(c.i), W, h, K.art[0] === "coin" ? pair3(K, c) : showV(L, c), on[i] ? "#bbf7d0" : "#fff", on[i] ? "#166534" : PEDGE, 1, Math.min(h * .5, W * .34, u * 1.2)); }); sp.push(rawS("ce", s, { z:2 })); G.grid3 = F; return sp; }
    const e = isS(k, "list") ? G.e : 1, gl = got(k, "list"), gw = got(k, "where"), wh = isS(k, "where") ? G.e : atS(k, "where") ? 1 : 0, st = isS(k, "stack") ? G.e : atS(k, "stack") ? 1 : 0, sub = R.mx > 12 ? 4 : 1, C = colsF(b, K, Math.ceil(R.mx / sub), { big:true }), cn = {}; K.order.forEach(r => { cn[r] = 0; });
    if(st < 1) gridS(sp, F, K, 1, seg(e, .1, .5) * (1 - seg(st, 0, .25))); let s = ""; const cw = Math.min(C.w * .94 / sub, C.h * 2.6), fc = Math.min(h * .5, W * .34, u * 1.2);
    R.cells.forEach((c, i) => {
      const op = c.i === 0 ? seg(e, .35 + c.j * .06, .55 + c.j * .06) : seg(gl, (c.i - 1) / F.nA * .7 + c.j * .02, (c.i - 1) / F.nA * .7 + .25 + c.j * .02), j = K.order.indexOf(c.r), row = cn[c.r]++, hit = c.r === K.t0, z = late(seg(st, .15, 1), i, R.N, .45), x = lerp(F.X(c.j), C.x + (j + .5) * C.w + (row % sub - (sub - 1) / 2) * cw, z), y = lerp(F.Y(c.i), C.y - (Math.floor(row / sub) + .5) * C.h, z), ww = lerp(W, cw, z), hh = lerp(h, C.h, z), lit = hit ? gw : 0; if(op <= 0) return;
      const f = mixC("#ffffff", "#bbf7d0", lit), cc = mixC("#475569", "#166534", lit), fs = lerp(fc, Math.min(C.h * .6, cw * .3, u), z), res = K.art[0] === "coin" ? 0 : wh * (1 - seg(st, 0, .2)), t = res > .5 ? String(c.v) : pair3(K, c); s += cellH(x, y, ww, hh, t, f, cc, op * (hit ? 1 : 1 - .45 * gw * (1 - st)), res > .5 ? fs * 1.05 : fs * .92);
    });
    sp.push(rawS("ce", s, { z:2 })); if(st > 0){ sp.push(rawS("sb", `<line x1="${f1(C.x)}" y1="${f1(C.y)}" x2="${f1(C.x + C.w * C.n)}" y2="${f1(C.y)}" stroke="${COL.line}" stroke-width="2.6"/>`, { z:1, o:seg(st, .2, .5) })); K.order.forEach((r, j) => sp.push(txS("rl" + j, C.x + (j + .5) * C.w, C.y + u * 1.3, K.short(r), { cls:K.short(r).length > 2 ? "ui" : "mt", fs:u * (K.short(r).length > 2 ? .95 : 1.2), c:r === K.t0 ? COL.ans : COL.ink, fix:true, own:true, o:seg(st, .2, .5) }), txS("rn" + j, C.x + (j + .5) * C.w, C.y - Math.ceil(R.n[r] / sub) * C.h - u * .45, vs(R.n[r]), { fs:u, c:r === K.t0 ? COL.ans : COL.muted, fix:true, own:true, o:seg(st, .85, 1) }))); }
    return sp;
  }

  /* ---------------- Explore: rules and your own event ---------------- */
  const RUL = K => K.art[0] === "coin" ? [{ id:"one", w:"exactly one head", f:c => c.r === 1 }, { id:"any", w:"at least one head", f:c => c.r >= 1 }, { id:"same", w:"both the same", f:c => c.a === c.b }]
    : [{ id:"tot", w:"the total is", lo:K.A[0] + K.B[0], hi:K.A[K.A.length - 1] + K.B[K.B.length - 1], f:(c, t) => c.a + c.b === t }, { id:"atl", w:"the total is at least", lo:K.A[0] + K.B[0], hi:K.A[K.A.length - 1] + K.B[K.B.length - 1], f:(c, t) => c.a + c.b >= t }, { id:"any", w:"at least one is a", lo:1, hi:K.A.length, f:(c, t) => c.a === t || c.b === t }, { id:"same", w:"both the same", f:c => c.a === c.b }, { id:"dif", w:"the difference is", lo:0, hi:K.B.length - 1, f:(c, t) => Math.abs(c.a - c.b) === t }];
  const ruleOf = L => RUL(S.R.K).find(r => r.id === L.rule), rT = (r, t) => r.lo == null ? null : clamp(t, r.lo, r.hi);
  const event3 = L => L.paint || S.R.cells.map(c => { const r = ruleOf(L); return r.f(c, rT(r, L.t)); });
  const showV = (L, c) => { const r = L.paint ? null : L.rule; return r === "tot" || r === "atl" ? String(c.a + c.b) : r === "dif" ? String(Math.abs(c.a - c.b)) : `${c.a}, ${c.b}`; };
  function chal3(L){ const R = S.R, K = R.K, was = L.ch ? L.ch.h : "", have = new Set(); RUL(K).forEach(r => { for(let t = r.lo == null ? 0 : r.lo; t <= (r.lo == null ? 0 : r.hi); t++) have.add(R.cells.filter(c => r.f(c, t)).length); }); const now = L.paint ? -1 : event3(L).filter(Boolean).length, a = shuffle([...have].filter(n => n > 0 && n < R.N && n !== now)); for(const n of a){ const h = `Find a rule with a chance of ${cT(rat(n, R.N), "f")}.`; if(h !== was) return { h, ok:Z => !Z.paint && event3(Z).filter(Boolean).length === n }; } return null; }
  function live3Card(){
    const L = needLive(), R = S.R, K = R.K, r = ruleOf(L), t = rT(r, L.t), n = event3(L).filter(Boolean).length, p = rat(n, R.N), c = L.ch, done = c && c.ok(L), W = { tot:"Total is", atl:"Total at least", any:K.art[0] === "coin" ? "At least one head" : "At least one", same:"Both the same", dif:"Difference", one:"One head" };
    return `<div class="ovBtns" style="margin-top:0">${RUL(K).map(z => chip("rule", z.id, W[z.id], !L.paint && L.rule === z.id ? " on" : "")).join("")}</div>${K.art[0] === "coin" ? `<div class="hd4">${L.paint ? "Your own event" : cap(r.w)}</div>` : stepr("rt", L.paint ? "Your own event" : cap(r.w), L.paint || t == null ? "–" : t, L.paint || t == null || t <= r.lo, L.paint || t == null || t >= r.hi)}<div class="bigN sm pq">${EQ(`${FR(n, R.N)}${p.d !== R.N ? ` = ${cH(p)}` : ""}`)}</div>${vsay(`${n} of the ${R.N} outcomes${L.paint ? ". Say your event in words." : ""}`, "ask")}${chalB(L, c && c.h, done)}`;
  }

  /* ---------------- tab 4: three in a row ---------------- */
  /* [the three chances, people] */
  const Q4 = {
    a:[[[[1, 2], [1, 2], [1, 2]], 80], [[[3, 5], [3, 5], [3, 5]], 125], [[[2, 5], [2, 5], [2, 5]], 125], [[[3, 4], [3, 4], [3, 4]], 64]],
    b:[[[[4, 5], [4, 5], [4, 5]], 125], [[[1, 3], [1, 3], [1, 3]], 108], [[[2, 3], [2, 3], [2, 3]], 81], [[[1, 5], [1, 5], [1, 5]], 125], [[[1, 4], [1, 4], [1, 4]], 64]],
    c:[[[[1, 2], [2, 3], [3, 4]], 96], [[[4, 5], [1, 2], [1, 4]], 80], [[[3, 5], [1, 2], [1, 3]], 90], [[[3, 4], [2, 3], [1, 2]], 96], [[[5, 6], [3, 5], [1, 2]], 60], [[[1, 2], [1, 2], [4, 5]], 80]]
  };
  const mk4 = (z, l, cx) => ({ tab:4, l, cx, ps:z[0], N:z[1] });
  const PAT = [...Array(8).keys()].map(i => [i & 4 ? 2 : 1, i & 2 ? 2 : 1, i & 1 ? 2 : 1]), NIN = PAT.map(p => p.filter(v => v === 1).length);
  function derive4(q){ const p = q.ps.map(Qr), pr = PAT.map(P => P.reduce((a, v, j) => qx(a, v === 1 ? p[j] : qn(p[j])), rat(1, 1))), n = pr.map(z => Math.round(z.v * q.N)), k = [0, 1, 2, 3].map(j => n.reduce((a, v, i) => a + (NIN[i] === j ? v : 0), 0)), pk = [0, 1, 2, 3].map(j => pr.reduce((a, v, i) => NIN[i] === j ? qp(a, v) : a, rat(0, 1))), mx = Math.max(...k); return { p, pr, n, N:q.N, k, pk, mx, best:[0, 1, 2, 3].filter(j => k[j] === mx), g1:n[0] + n[1] + n[2] + n[3], g2:n[0] + n[1], eq:q.ps.every(z => z[0] === q.ps[0][0] && z[1] === q.ps[0][1]) }; }
  function steps4(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], N = R.N, P = R.p.map(z => cH(z)), th = c.it, prod = P.join(" × "), all = R.n[0];
    const call = askN(`${N} people have three ${c.its} each. About how many get all three ${c.y}?`, [[all], [R.g1], [R.g2], [Math.round(R.g1 / 3)], [Math.round(N / 3)]], null, { n:4, hold:true }); R.call = call;
    add("call", "Call it", "Choose the number you expect. We’ll come back to it.", { dur:900, ask:call });
    add("go1", `The first ${th}`, `Blue means the first ${th} went ${c.y}.`, { dur:3200, say:`${P[0]} of ${N} people is ${R.g1}.`, w:[LINE(`${P[0]} of ${N} = ${NUM(R.g1)}`)] });
    add("go2", `The second ${th}`, "Follow the people who have got every one so far. The others wait.", { dur:3000, say:`${P[1]} of those ${R.g1} people is ${R.g2}.`, w:[LINE(`${P[1]} of ${R.g1} = ${NUM(R.g2)}`)] });
    add("go3", `The third ${th}`, "", { dur:900, back:calledBack("call", R.call.words, R.call.ok), tipNow:() => `Only ${R.g2} people can still get all three.${S.votes.go3 != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`Only ${R.g2} people can still get all three. You said 100. Look again.`, ask:askN(`These ${R.g2} people have their third ${th}. How many get it ${c.y}?`, [[all, Yes(`${P[2]} of ${R.g2} is ${all}. A share, of a share, of a share.`)], [R.n[1], "Those are the ones who miss."], [Math.round(R.p[2].v * N), `That is ${P[2]} of all ${N}. Only ${R.g2} people are left.`], [Math.round(R.p[2].v * R.g1), `That is ${P[2]} of ${R.g1}. Only ${R.g2} people got the first two.`], [R.g2, "Then nobody would miss."]]), w:[LINE(`${P[2]} of ${R.g2} = ${NUM(all)} get all three`, { gate:"go3", ans:true })] });
    const sum = R.p.reduce((a, z) => qp(a, z), rat(0, 1)), third = rat(R.p[0].n, R.p[0].d * 3); add("all3", "The chance of all three", "Go along the branches. At each one, take a share of the people who are left.", { dur:1500, ask:askD("What is the chance that one person gets all three?", [[EQ(`${prod} <wbr>= ${cH(R.pr[0])}`), Yes("multiply along the branches.")], [EQ(`${P.join(" + ")} <wbr>= ${cH(sum)}`), sum.v > 1 ? "That is more than 1, so it can’t be a chance." : sum.v > .9999 ? "That says everybody gets all three. Look at the tree." : `That is ${vs(sum.v * N, 0)} of ${N}. Only ${all} got all three.`], [EQ(R.eq ? `${P[0]} ÷ 3 = ${cH(third)}` : `${P[0]} × ${P[1]} = ${cH(qx(R.p[0], R.p[1]))}`), R.eq ? "Nobody shares the chance three ways. Each time, take a share of the people who are left." : `That is only the first two ${c.its}.`]]), w:[LINE(`P(all three) = ${prod} = ${cH(R.pr[0])}`, { gate:"all3", ans:true })] });
    const tw = [1, 2, 4].map(i => R.n[i]); add("two", "Exactly two", "Now everyone has three goes. There are 8 groups.", { dur:4200, ask:askN(`How many people get exactly two ${c.y}?`, [[R.k[2], Yes(`there are three ways. Put the groups together: ${tw.join(" + ")}.`)], [tw[0], "That is one way. The miss can be first, second or third."], [R.k[2] + all, `That is at least two: it counts the ${all} people with all three.`], [tw[0] + tw[1], "That is two of the ways. The miss can be first, second or third."]]), w:[LINE(`${tw.join(" + ")} = ${NUM(R.k[2])} get exactly two`, { gate:"two" })] });
    const oth = [0, 1, 2, 3].filter(j => !R.best.includes(j)), ids = "abcd"; add("shape", "0, 1, 2 or 3?", `Everyone stands with the people who got the same number ${c.y}.`, { dur:900, ask:{ q:`What is the most likely number ${c.y}?`, opts:[0, 1, 2, 3].map(j => [ids[j], String(j)]), ok:ids[R.best[0]], also:R.best.map(j => ids[j]), keep:true, ms:3200, why:[0, 1, 2, 3].reduce((m, j) => { m[ids[j]] = R.best.includes(j) ? Yes(`${R.k[j]} of the ${N} people.${R.best.length > 1 ? ` ${R.best.join(" and ")} are equally likely.` : ""}`) : `That is ${R.k[j]} people. ${R.k[R.best[0]]} people got ${R.best[0]}.`; return m; }, {}) }, w:[LINE(tabX([0, 1, 2, 3].map(j => [String(j), `${R.k[j]} of ${N}`]), [`number ${c.y}`, "people"]), { gate:"shape", tab:true })] });
    add("live", "Explore", "Change the chance, or the number of goes. Tap a column to see its chance.", liveD());
  }
  const P4 = () => { const R = S.R; if(R.ppl) return R.ppl; const o = []; R.n.forEach((n, g) => { for(let j = 0; j < n; j++) o.push({ g, j }); }); const q = S.q, ix = (f, salt) => { const L = o.filter(f), s = kept(q, salt, L.length); L.forEach((p, i) => { p[salt] = s[i]; }); }; ix(() => true, "s"); [0, 1].forEach(a => ix(p => p.g >> 2 === a, "w1")); [0, 1, 2, 3].forEach(a => ix(p => p.g >> 1 === a, "w2")); const c = [0, 0, 0, 0]; o.forEach(p => { p.c = c[NIN[p.g]]++; }); return R.ppl = o; };
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX[q.cx];
    if(G.card){ const w = G.W / 3.4, T0 = standT(q.cx, 0, G.H - 4, G.H * (q.cx === "hoop" ? .92 : .7)), s = T0.s; let g = ""; [0, 1, 2].forEach(j => { const x = G.W / 2 + (j - 1) * w; g += TARG(q, x, T0.y, s) + ballH(q.cx, x - w * .3, G.H * .2, u * .62, 20); }); sp.push(rawS("c4", g, { z:1 })); [0, 1, 2].forEach(j => cS(sp, "c4c" + j, G.W / 2 + (j - 1) * w - w * .3, G.H * .62, R.p[j], { fs:u * 1.15, c:PTX[j], bg:"none" })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live4S(sp, b); return sp; }
    const PP = P4(), N = R.N, q0 = blockIn({ x:b.x + b.w * .4, y:b.y + u * 2, w:b.w * .6, h:b.h - u * 2.6 }, N, { max:u * 1.9 });
    if(!atS(k, "go1")){ queueT(sp, b, q); crowdS(sp, "crowd", PP.map(p => Object.assign(seat(q0, p.s), { L:[LK0, LK0, LK0] }))); sp.push(txS("cap0", q0.x + q0.w / 2, q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true })); return sp; }
    const Z = [[N], [R.g1, N - R.g1], [R.g2, R.g1 - R.g2, R.n[4] + R.n[5], R.n[6] + R.n[7]], R.n], T = treeG(b, Z, { lab:2.5, pw:2.7, gap:2.7, minH:1.35, g1:.3, g2:.62, max:1.5 }), gp = id => isS(k, id) ? G.e : atS(k, id) ? 1 : 0, e1 = gp("go1"), e2 = gp("go2"), g3 = got(k, "go3"), eT = gp("two"), col = got(k, "shape"), fade = 1 - seg(col, 0, .2);
    const W1 = T.node[1].map(n => waitB(T, n, T.right)), W2 = T.node[2].map(n => waitB(T, n, T.right)); const pill = (l, i, o) => { const nd = T.node[l][i], inn = i % 2 === 0; if(o * fade > 0) pillS(sp, `p${l}${i}`, Object.assign({}, nd, { h:u * (l === 2 ? 1.45 : 1.6) }), vs(nd.n), { c:l === 0 ? COL.line : inn ? PTX[l - 1] : COL.muted, f:l === 0 || !inn ? "#fff" : l === 1 ? "#eff6ff" : "#fff7ed", o:o * fade, fs:ft(.98) }); }, br = (l, i, t) => { const a = T.node[l][i >> 1], z = l === 2 ? T.leaf[i] : T.node[l + 1][i], inn = i % 2 === 0; if(t > 0 && fade > 0) branchS(sp, `b${l}${i}`, a, z, ease(t), { c:inn ? PC[l] : COL.soft, sw:inn ? 3.2 : 2.2, o:fade }); };
    pill(0, 0, seg(e1, .4, .55)); [0, 1].forEach(i => { br(0, i, seg(e1, .42, .7)); pill(1, i, seg(e1, .5, .8)); }); [0, 1].forEach(i => { br(1, i, seg(e2, .2, .5)); pill(2, i, seg(e2, .3, .6)); br(2, i, seg(g3, .3, .7)); }); [2, 3].forEach(i => { br(1, i, seg(eT, .02, .2)); pill(2, i, seg(eT, .06, .24)); }); for(let i = 2; i < 8; i++) br(2, i, seg(eT, .4, .6));
    const oL = i => i < 2 ? seg(g3, .4, .9) : seg(eT, .55, .9), hl = atS(k, "two") ? (isS(k, "two") ? rv(k, "two") : 1) : 0; T.leaf.forEach((l, i) => { const o = oL(i) * fade; if(o > 0) sp.push(txS("lc" + i, T.xLab, l.cy + u * .38, vs(R.n[i]), { a:"start", fs:u * 1.12, c:hl > .5 && NIN[i] === 2 ? COL.times : i === 0 ? COL.ans : COL.muted, fix:true, own:true, o })); if(hl > 0 && NIN[i] === 2) sp.push(rawS("hl" + i, `<rect x="${f1(l.x - u * .3)}" y="${f1(l.top - u * .06)}" width="${f1(T.right - l.x + u * .3)}" height="${f1(l.h + u * .12)}" rx="${f1(u * .4)}" fill="#f5f3ff" stroke="${COL.times}" stroke-width="2"/>`, { z:0, o:hl * fade })); });
    if(atS(k, "all3")){ const o = (isS(k, "all3") ? seg(G.e, .2, .9) : 1) * fade * (1 - seg(eT, 0, .2)); if(o > 0) [[T.node[0][0], T.node[1][0]], [T.node[1][0], T.node[2][0]], [T.node[2][0], T.leaf[0]]].forEach(([a, z], j) => { const p = midB(a, z, .5); cS(sp, "ac" + j, p[0], p[1], R.p[j], { fs:u, c:PTX[j], o }); }); }
    const cb = { x:b.x + u, y:b.y + u * 1.8, w:b.w - u * 2, h:b.h - u * 4 }, cw = cb.w / 4, cF = [0, 1, 2, 3].map(j => ({ j })), pC = (() => { let lo = 4, hi = u * 1.7; for(let t = 0; t < 20; t++){ const m = (lo + hi) / 2, cs = Math.max(1, Math.floor(cw * .86 / m)); if(Math.ceil(R.mx / cs) * m > cb.h) hi = m; else lo = m; } return lo; })(), cc = Math.max(1, Math.floor(cw * .86 / pC)), cSeat = p => { const j = NIN[p.g], X = cb.x + (j + .5) * cw - cc * pC / 2; return { x:X + (p.c % cc + .5) * pC, y:cb.y + cb.h - (Math.floor(p.c / cc) + .5) * pC, h:pC * .9 }; };
    if(col > 0){ sp.push(rawS("cl", `<line x1="${f1(cb.x)}" y1="${f1(cb.y + cb.h)}" x2="${f1(cb.x + cb.w)}" y2="${f1(cb.y + cb.h)}" stroke="${COL.line}" stroke-width="2.6"/>`, { z:0, o:seg(col, .1, .4) })); [0, 1, 2, 3].forEach(j => { const h = Math.ceil(R.k[j] / cc) * pC; sp.push(txS("cx" + j, cb.x + (j + .5) * cw, cb.y + cb.h + u * 1.5, `${j} ${c.y}`, { cls:"ui", fs:u, c:R.best.includes(j) ? COL.ans : COL.line, fix:true, own:true, o:seg(col, .1, .4) }), txS("cn" + j, cb.x + (j + .5) * cw, cb.y + cb.h - h - u * .4, vs(R.k[j]), { fs:u * 1.2, c:R.best.includes(j) ? COL.ans : COL.line, fix:true, own:true, o:seg(col, .85, 1) })); }); }
    crowdS(sp, "crowd", PP.map((p, i) => {
      const v = PAT[p.g], a = p.g >> 2, d = p.g >> 1, A0 = seat(q0, p.s), A1 = seat(W1[a], p.w1), A2 = seat(W2[d], p.w2), A3 = seat(T.leaf[p.g], p.j), n1 = a ? N - R.g1 : R.g1, L = [look(v[0], 0, isS(k, "go1") ? seg(e1, .14, .34) : 1), LK0, LK0]; let P;
      if(a === 0){ L[1] = look(v[1], 1, isS(k, "go2") ? seg(e2, 0, .2) : e2 ? 1 : 0); if(d === 0){ L[2] = look(v[2], 2, seg(g3, 0, .28)); P = g3 > 0 ? walk(A2, A3, late(seg(g3, .32, 1), p.w2, R.g2, .35)) : e2 > 0 ? walk(A1, A2, late(seg(e2, .26, 1), p.w1, n1, .35)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); } else { L[2] = look(v[2], 2, seg(eT, .4, .5)); P = eT > 0 ? walk(A2, A3, late(seg(eT, .5, 1), p.w2, R.g1 - R.g2, .35)) : e2 > 0 ? walk(A1, A2, late(seg(e2, .26, 1), p.w1, n1, .35)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); } }
      else { L[1] = look(v[1], 1, seg(eT, 0, .1)); L[2] = look(v[2], 2, seg(eT, .4, .5)); P = eT > .46 ? walk(A2, A3, late(seg(eT, .5, 1), p.w2, 40, .3)) : eT > 0 ? walk(A1, A2, late(seg(eT, .08, .46), p.w1, n1, .3)) : walk(A0, A1, late(seg(e1, .4, 1), p.s, N, .4)); }
      if(col > 0) P = walk(A3, cSeat(p), late(seg(col, .12, .9), i, N, .4)); if(P.o == null) P.o = hl > 0 && !col && NIN[p.g] !== 2 ? 1 - .65 * hl : 1; P.L = L; return P;
    }), { fi:[0, .14] });
    if(isS(k, "go1") && e1 < .5) sp.push(txS("cap0", q0.x + q0.w / 2, q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, o:1 - seg(e1, .34, .46) }));
    return sp;
  }
  /* ---------------- Explore: the chance, and how many goes ---------------- */
  const live4 = () => ({ i:clamp(Math.round(S.R.p[0].v * 10), 1, 9), m:3, hi:3, any:false, test:null, ch:null });
  const cho = (n, k) => { let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); }, pows = (n, d, k) => rat(Math.pow(n, k), Math.pow(d, k));
  const dist4 = L => { const o = []; for(let k = 0; k <= L.m; k++) o.push(cho(L.m, k) * Math.pow(L.i, k) * Math.pow(10 - L.i, L.m - k) / Math.pow(10, L.m)); return o; };
  function live4S(sp, b){
    const u = G.u, L = needLive(), D = dist4(L), n = D.length, mx = Math.max(...D), w = Math.min(b.w / n, u * 6), x0 = b.x + (b.w - n * w) / 2, y = b.y + b.h - u * 2.2, h = b.h - u * 5, c = CX[S.q.cx]; let s = `<line x1="${f1(x0)}" y1="${f1(y)}" x2="${f1(x0 + n * w)}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.6"/>`; G.bars4 = { x0, w, n, y, h };
    D.forEach((p, k) => { const H = p / Math.max(mx, .3) * h, on = L.any ? k > 0 : k === L.hi, X = x0 + k * w; s += `<rect x="${f1(X + w * .1)}" y="${f1(y - H)}" width="${f1(w * .8)}" height="${f1(Math.max(1.5, H))}" rx="4" fill="${on ? "#86efac" : "#dbeafe"}" stroke="${on ? COL.ans : COL.start}" stroke-width="2"/>`; sp.push(txS("bn" + k, X + w / 2, y - H - u * .45, p < .001 ? "<0.1%" : vs(p * 100, p < .1 ? 1 : 0) + "%", { fs:u * 1.05, c:on ? COL.ans : COL.line, fix:true, own:true }), txS("bx" + k, X + w / 2, y + u * 1.45, String(k), { fs:u * 1.2, c:on ? COL.ans : COL.ink, fix:true, own:true })); }); sp.push(rawS("bars", s, { z:1 })); sp.push(txS("bt", b.x + b.w / 2, b.y + u * 1.05, `How many of the ${L.m} go ${c.y}?`, { cls:"ui", fs:u * 1.05, c:COL.muted, fix:true, own:true }));
  }
  const topK = L => { const D = dist4(L), m = Math.max(...D); return D.map((v, i) => Math.abs(v - m) < 1e-9 ? i : -1).filter(i => i >= 0); };
  const CH4 = [
    { h:"Three goes. Make all three better than 1/2.", ok:L => L.m === 3 && Math.pow(L.i / 10, 3) > .5 }, { h:"A chance of 1/2 each time. How many goes until “all of them” is under 5%?", ok:L => L.i === 5 && L.m === 5 }, { h:"Make 2 the only most likely number.", ok:L => { const t = topK(L); return t.length === 1 && t[0] === 2; } },
    { h:"Make two numbers equally likely to be the most common.", ok:L => topK(L).length === 2 }, { h:"A chance of 2/10 each time. Make “at least one” better than 1/2.", ok:L => L.i === 2 && 1 - Math.pow(.8, L.m) > .5 }, { h:"Make “none” the most likely number, with 4 goes.", ok:L => L.m === 4 && topK(L)[0] === 0 }
  ];
  function chal4(L){ const was = L.ch ? L.ch.h : "", a = shuffle(CH4).filter(c => c.h !== was && !c.ok(L)); return a[0] || null; }
  function live4Card(){
    const L = needLive(), c = CX[S.q.cx], p = rat(L.i, 10), D = dist4(L), v = L.any ? 1 - D[0] : D[L.hi], P = cH(p), Q = cH(qn(p)), pw = (z, k) => k === 1 ? z : k === 0 ? "" : `${/fr"/.test(z) ? `(${z})` : z}<sup>${k}</sup>`, w = cho(L.m, L.hi), pct = x => vs(x * 100, 1) + "%";
    const how = L.any ? `1 − ${pw(Q, L.m)}` : L.hi === L.m ? pw(P, L.m) : L.hi === 0 ? pw(Q, L.m) : `${w} × ${pw(P, L.hi)} × ${pw(Q, L.m - L.hi)}`, ex = Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6, t = L.test, name = L.any ? "At least one" : L.hi === L.m ? L.m === 1 ? "The only one" : `All ${L.m}` : L.hi === 0 ? "None" : `Exactly ${L.hi}`;
    return `${stepr("fi", `Chance of each going ${c.y}`, P, L.i <= 1, L.i >= 9)}${stepr("fm", "Number of goes", L.m, L.m <= 1, L.m >= 6)}<div class="ovBtns">${chip("fh", "all", "All", !L.any && L.hi === L.m ? " on" : "")}${chip("fh", "none", "None", !L.any && L.hi === 0 ? " on" : "")}${chip("fh", "any", "At least one", L.any ? " on" : "")}</div><div class="hd4">${name}</div><div class="bigN sm pq">${EQ(`${how} ${ex ? "=" : "≈"} ${pct(v)}`)}</div><div class="vSay tst">${t ? `Of 1,000 people, <b>${vs(t.k)}</b> did.` : !L.any && L.hi > 0 && L.hi < L.m ? `${w} different orders.` : "Is it what you expected?"} ${chip("test4", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, L.ch && L.ch.h, L.ch && L.ch.ok(L))}`;
  }

  /* ---------------- tab 5: our class ---------------- */
  /* n = [both, first only, second only, none]. The class's own numbers are kept on this computer: counts only, no names */
  const OURS = "mmt.ourShots.v1", MIN5 = 10;
  const EX5 = { a:[[5, 7, 7, 11], [8, 8, 6, 8], [6, 9, 8, 7]], b:[[5, 7, 8, 8], [10, 7, 6, 3], [3, 9, 6, 10]], c:[[9, 3, 2, 14], [2, 11, 12, 5], [11, 9, 9, 7]] };
  const ours = () => { try { const o = JSON.parse(NOMEM.getItem(OURS) || "null"); return o && Array.isArray(o.n) && o.n.length === 4 && o.n.every(v => Number.isInteger(v) && v >= 0 && v < 1000) ? o : null; } catch(e){ return null; } };
  const keepOurs = q => { try { if(q.n.some(v => v)) NOMEM.setItem(OURS, JSON.stringify({ n:q.n, cx:q.cx })); else NOMEM.removeItem(OURS); } catch(e){} };
  const mk5 = (n, l, cx, src) => ({ tab:5, l, cx, n:n.slice(), src });
  const def5 = () => { const o = ours(); return o ? mk5(o.n, S.set.lvl, CX[o.cx] ? o.cx : "bin", "ours") : mk5([0, 0, 0, 0], S.set.lvl, S.set.ctx === "mix" ? "bin" : S.set.ctx, "ours"); };
  /* the exact chance of k from N, and of being at least this far from the middle */
  function binP(N, p){ const o = [Math.pow(1 - p, N)]; for(let k = 1; k <= N; k++) o.push(p >= 1 ? 0 : o[k - 1] * (N - k + 1) / k * p / (1 - p)); return o; }
  function derive5(q){
    const N = q.n.reduce((a, v) => a + v, 0), made = 2 * q.n[0] + q.n[1] + q.n[2], p = N ? rat(made, 2 * N) : rat(0, 1), ex = N ? [p.v * p.v * N, p.v * (1 - p.v) * N, p.v * (1 - p.v) * N, (1 - p.v) * (1 - p.v) * N] : [0, 0, 0, 0], B = N ? binP(N, p.v * p.v) : [1], d = Math.abs(q.n[0] - ex[0]) - 1e-9, far = B.reduce((a, v, k) => a + (Math.abs(k - ex[0]) >= d ? v : 0), 0);
    return { N, made, p, ex, far, ok:N >= MIN5 && made > 0 && made < 2 * N, pc:Math.round(far * 100) };
  }
  const n1d = v => vs(v, 1);
  function steps5(add0, q, R){
    const add = mixAdd(add0, q), c = CX[q.cx], N = R.N, p = cH(R.p), P = `${n1d(R.p.v * 100)}%`, src = q.src === "ours" ? "Our class" : "The example class";
    add("enter", "Do it, and count", R.ok ? `${src}: ${N} people, two ${c.its} each. Press Next when everyone is counted.` : `Two ${c.its} each. Hands up for each group, then count. You need at least ${MIN5} people.`, { dur:900, side:enterCard, sideKey:"enter", hands:true, w:R.ok ? [SENT(`${src}: ${q.n[0]} both, ${q.n[1]} first only, ${q.n[2]} second only, ${q.n[3]} none.`)] : [] });
    if(!R.ok) return;
    add("rate", `One ${c.it}`, `Put every ${c.it} together, first and second.`, { dur:1200, ask:askD(`${N} people had two ${c.its} each. ${R.made} went ${c.y}. What is the best estimate of the chance of one ${c.it} going ${c.y}?`, [[EQ(`${FR(R.made, 2 * N)}${R.p.d !== 2 * N ? ` = ${FR(R.p.n, R.p.d)}` : ""}`), Yes(`${N} people had ${2 * N} ${c.its}. That is about ${P}.`)], [EQ(FR(R.made, N)), `There were ${2 * N} ${c.its}, not ${N}: two for each person.`], [EQ(FR(q.n[0], N)), `That is the share of people with both.`]]), w:[LINE(`${R.made} of ${2 * N} ${c.its}: about ${NUM(P)}`, { gate:"rate" })] });
    const e0 = R.ex[0]; add("expect", "What the maths expects", "", { dur:1500, tipNow:() => told("expect") ? "The line across each tray is what we expect if one shot doesn’t change the next.".replace(/shot/, c.it) : `Suppose one ${c.it} doesn’t change the next one.`, tip:"The line across each tray is what we expect if one throw doesn’t change the next.", ask:askN(`Then how many of the ${N} people would we expect to get both?`, [[e0, Yes(`${P} of ${P} of ${N}. It doesn’t have to be a whole number: it is an average.`)], [R.p.v * N, `That is one ${c.it}. Take ${P} of those people again.`], [2 * R.p.v * N < N ? 2 * R.p.v * N : N / 2, 2 * R.p.v * N < N ? "That adds the two chances. For a share of a share, multiply." : "Half would need a much better chance."], [e0 / 2, "Take the share twice, once for each go."]], v => n1d(v)), w:[LINE(`${P} of ${P} of ${N} = ${NUM(n1d(e0))} expected`, { gate:"expect" }), LINE(`${q.src === "ours" ? "we" : "they"} got ${NUM(q.n[0])}`, { gate:"expect" })] });
    const usual = R.far >= .05, often = R.far >= .2, far = R.pc >= 95 ? "Nearly all of the pretend classes are" : R.pc < 1 ? "Fewer than 1 in 100 pretend classes are" : `About ${R.pc} in 100 pretend classes are`; add("luck", "Could that be luck?", `1,000 pretend classes of ${N}, all with a chance of ${P}. Each dot is 4 classes.`, { dur:4600, ask:askD(`${far} at least this far from ${n1d(e0)}. What does that say?`, [often ? ["Luck alone often does this.", Yes("the results fit the maths. They don’t prove that one go never changes the next.")] : usual ? ["Luck alone sometimes does this.", Yes("it could be luck, but it is not common. More people would tell us more.")] : ["Luck alone rarely does this.", Yes("maybe one go does change the next, or some people have a better chance than others.")], usual ? ["The maths must be wrong.", "A class is a small crowd, so its results jump around. Look at how wide the dots are."] : ["It is nothing special.", "Look where the class is: very few dots are out there."], ["Our count must be wrong.", "It could be, but these results can happen without a mistake. Look at the dots."]]), w:[SENT(`${far} at least this far from ${n1d(e0)}.`)] });
    add("live", "Explore", "What if more people took part? Watch how wide the dots spread.", liveD());
  }
  const TW5 = ["Both", "First only", "Second only", "None"], TC5 = [COL.ans, COL.start, COL.step, COL.muted];
  function enterCard(){
    const q = S.q, R = S.R; return `<div class="vHead">${R.N} ${ppl(R.N)}</div>${q.n.map((v, i) => `<div class="stepr en"><span style="color:${TC5[i]}">${TW5[i]}</span><button type="button" data-act="cnt" data-v="-${i + 1}" aria-label="${TW5[i]}: one fewer"${v ? "" : " disabled"}>−</button><b>${v}</b><button type="button" data-act="cnt" data-v="${i + 1}" aria-label="${TW5[i]}: one more"${v >= 200 ? " disabled" : ""}>+</button><button type="button" class="five" data-act="cnt5" data-v="${i + 1}" aria-label="${TW5[i]}: five more"${v >= 196 ? " disabled" : ""}>+5</button></div>`).join("")}<div class="ovBtns">${chip("exam", 1, "Example class")}${q.src === "ex" ? chip("mine", 1, "Our class", " go") : chip("clear5", 1, "Clear", "", !R.N)}</div>${vsay("Counts only, no names. They stay on this computer.", "ask")}`;
  }
  const live5 = () => ({ m:S.R.N, sim:null });
  /* 250 dots, each one standing for 4 of the 1,000 pretend classes, evenly through the order they came */
  const SIMN = 250; function simOf(N, p){ return [...Array(1000)].map(() => tally(N, p)).filter((v, i) => i % 4 === 0); }
  const sim5 = () => { const R = S.R; if(!R.sim) R.sim = simOf(R.N, R.p.v * R.p.v); return R.sim; };
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX[q.cx];
    if(G.card){ const T0 = standT(q.cx, G.W * .76, G.H * .92, G.H * (q.cx === "hoop" ? .88 : .62)); let g = TARG(q, T0.x, T0.y, T0.s) + ballH(q.cx, G.W * .58, G.H * .2, u * .62, 20); [[1, 1], [1, 2], [2, 1], [2, 2], [1, 1]].forEach((v, i) => { g += figH(G.W * (.1 + i * .085), G.H * .6, G.H * .4, [look(v[0], 0, 1), look(v[1], 1, 1)]); }); sp.push(rawS("c5", g, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k);
    if(id === "luck" || id === "live"){ const lv = id === "live" ? needLive() : null; luck5(sp, b, lv, id === "luck" ? G.e : 1); return sp; }
    const ex = got(k, "expect"), top = u * 1.9, mx = Math.max(12, ...q.n.map((v, i) => Math.ceil(v * 1.12)), ...R.ex.map(v => Math.ceil(v * 1.15))), F = trays({ x:b.x, y:b.y + top, w:b.w, h:b.h - top - u * 1.8 }, [mx, mx, mx, mx], TW5, TC5), P = []; F.forEach((f, i) => { if(i) f.win = false; }); traysS(sp, F, q.n);
    q.n.forEach((v, i) => { for(let j = 0; j < v; j++) P.push(Object.assign(inTray(F[i], j), { L:[look(V1[i][0], 0, 1), look(V1[i][1], 1, 1)] })); }); crowdS(sp, "ours", P);
    if(ex > 0) F.forEach((f, i) => { const y = f.yb - R.ex[i] / f.cols * f.p, t = n1d(R.ex[i]), w = txW(`expect ${t}`, ft(.85), "ui") + u * .6; sp.push(rawS("el" + i, `<line x1="${f1(f.x + 3)}" y1="${f1(y)}" x2="${f1(f.x + 3 + (f.w - 6) * ex)}" y2="${f1(y)}" stroke="${COL.unk}" stroke-width="3.4" stroke-dasharray="9 5"/><rect x="${f1(f.x + f.w / 2 - w / 2)}" y="${f1(f.y + u * .4)}" width="${f1(w)}" height="${f1(u * 1.32)}" rx="${f1(u * .4)}" fill="#fdf2f8" stroke="#f9a8d4" stroke-width="1.5"/>`, { z:3, o:seg(ex, 0, .3) }), txS("et" + i, f.x + f.w / 2, f.y + u * 1.36, `expect ${t}`, { cls:"ui", fs:ft(.85), c:COL.unk, fix:true, own:true, halo:false, z:4, o:seg(ex, .2, .8) })); });
    return sp;
  }
  function luck5(sp, b, L, e){
    const u = G.u, R = S.R, q = S.q, pb = R.p.v * R.p.v, N = L ? L.m : R.N; if(L && !L.sim) L.sim = simOf(N, pb); const V = (L ? L.sim : sim5()).map(v => v / N * 100), me = q.n[0] / R.N * 100, big = binP(R.N, pb); let lo = 0, hi = 0, a = 0; for(let k = 0; k <= R.N; k++){ a += big[k]; if(a < .999) hi = k + 1; } hi = Math.min(100, Math.max(hi / R.N * 100, me, 10) + 2);
    const y = b.y + b.h - u * 3.4, stepP = 100 / N, bw = b.w - u * 2.4, F = dotsF({ x:b.x + u * 1.2, w:bw }, [V], { lo:-stepP * .6, hi:Math.max(hi, 5), fixed:true, step:stepP, h:b.h - u * 7.8 });
    axisS(sp, "lx", F, y, { lab:v => v + "%" }); sp.push(txS("lxw", b.x + b.w / 2, y + u * 2.75, "people in the class with both", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("lt", b.x + b.w / 2, b.y + u * 1.05, `Pretend classes of ${vs(N)}`, { cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true })); dotsS(sp, "ld", F, V, { y, t:seg(e, .04, .8), c:"#60a5fa" });
    /* the two lines carry their labels like flags, one to each side; stacked instead when there is no room for that */
    const M = [["le", pb * 100, `expected ${n1d(pb * 100)}%`, COL.unk, seg(e, .1, .3), 2.5], ["lm", me, `${q.src === "ours" ? "our class" : "this class"} ${n1d(me)}%`, COL.ink, seg(e, .82, 1), 4]].map(m => ({ k:m[0], x:F.X(m[1]), t:m[2], c:m[3], o:m[4], up:m[5], w:txW(m[2], ft(.95), "ui") })), li = me < pb * 100 ? 1 : 0, Lf = M[li], Rt = M[1 - li], flag = Lf.x - Lf.w - u * .5 > b.x + 2 && Rt.x + Rt.w + u * .5 < b.x + b.w - 2;
    M.forEach((m, i) => { const up = b.y + u * (flag ? 3.1 : m.up); sp.push(rawS(m.k, `<line x1="${f1(m.x)}" y1="${f1(y)}" x2="${f1(m.x)}" y2="${f1(up + (flag ? -u * .85 : u * .4))}" stroke="${m.c}" stroke-width="3"${i ? "" : ` stroke-dasharray="7 5"`}/>`, { z:3, o:m.o }), txS(m.k + "t", flag ? m.x + (i === li ? -u * .5 : u * .5) : clamp(m.x, b.x + m.w / 2 + 4, b.x + b.w - m.w / 2 - 4), up, m.t, { a:flag ? (i === li ? "end" : "start") : "middle", cls:"ui", fs:ft(.95), c:m.c, fix:true, own:true, o:m.o })); });
  }
  const SZ5 = [30, 60, 120, 240, 500, 1000];
  function live5Card(){ const L = needLive(), R = S.R, N = L.m, V = L.sim || [], s = V.slice().sort((a, b) => a - b), n = s.length, lo = n ? s[Math.floor(n * .05)] : 0, hi = n ? s[Math.ceil(n * .95) - 1] : 0, C = [R.N].concat(SZ5.filter(v => v !== R.N)).sort((a, b) => a - b); return `<div class="vHead">How many people?</div><div class="ovBtns" style="margin-top:0">${C.map(v => chip("size", v, vs(v), v === N ? " on" : "")).join("")}</div><div class="tiles" style="margin-top:.6em;grid-template-columns:1fr">${tile("9 in 10 pretend classes are between", n ? `${n1d(lo / N * 100)}% and ${n1d(hi / N * 100)}%` : "…")}</div><div class="ovBtns">${chip("resim", 1, "Try 1,000 more")}</div>${vsay("More people, less luck: the dots squeeze in around what we expect. That is why one class can’t settle it.", "ask")}`; }

  /* ---------------- which tab ---------------- */
  const REVEAL = ["send", "second", "back", "rest", "chances", "price", "win", "even", "list", "where", "go3", "two", "shape", "expect"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 };
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ return SCN[S.q.tab](k); }
  function liveCard(){ return { 1:live1Card, 3:live3Card, 4:live4Card, 5:live5Card }[S.q.tab](); }
  const listOf = (t, l) => t === 1 ? Q1[l].map(z => cx => mk1(z, l, cx)) : t === 2 ? Q2[l].map(z => cx => mk2(z, l, cx)) : t === 3 ? KD3[l].map(z => () => mk3(z, l)) : t === 4 ? Q4[l].map(z => cx => mk4(z, l, cx)) : EX5[l].map(z => cx => mk5(z, l, cx, "ex"));
  const KD3 = { a:["coins", "spins"], b:["sum", "diff", "prod"], c:["max", "sd", "sum"] };
  function makeQ(t, set){ return pick(listOf(t, set.lvl))(ctxOf(set)); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => t === 5 ? def5() : listOf(t, S.set.lvl)[0](S.set.ctx === "mix" ? "hoop" : S.set.ctx); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.cx, q.a, q.b, q.win, q.prize, q.k, q.kd, q.ps, q.N, q.src, q.tab === 5 ? q.n : 0]); }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){
    const q = S.q, R = S.R, c = CX[q.cx], H = 150, W = 520, fig = cardFig(W, H, 17); let t, s = c ? c.n : "", slot, note = "";
    if(q.tab === 1){ t = "Two shots".replace("shots", c.its); slot = q.k === "back" ? `The first ${c.it} goes ${c.y} with a chance of ${cH(R.a)}. Out of ${R.N} people, ${R.n[0]} get both ${c.y}. What is the chance for the second ${c.it}?` : `Get both ${c.y} and win ${money(q.prize)}.<br>What should a go cost?`; note = q.k === "back" ? "" : `${chW(q, R)} One ${c.it} doesn’t change the next.`; }
    else if(q.tab === 2){ t = "The price battle"; s = `${c.n} · round ${rounds()}`; slot = `${cap(WIN2[q.win](c))} wins ${money(q.prize)}.<br>Which stall sets the better price?`; note = `${chW(q, R)} ${R.N} people come, and they all go to the cheaper stall.`; }
    else if(q.tab === 3){ t = R.K.t; s = "Every outcome"; slot = `${R.K.what}<br>Which result will win the race?`; note = "Pick a runner first. Then find out if it was a good choice."; }
    else if(q.tab === 4){ t = "Three in a row"; slot = `${R.N} people have three ${c.its} each.<br>How many get all three ${c.y}?`; note = R.eq ? `The chance of each ${c.it} going ${c.y} is ${cH(R.p[0])}, whatever happened before.` : `The chances are ${cH(R.p[0])}, then ${cH(R.p[1])}, then ${cH(R.p[2])}.`; }
    else { t = "Our class"; slot = `Everyone has two ${c.its}.<br>How close will the maths get to our results?`; note = R.N && q.src === "ours" ? `Your last results are here: ${R.N} people.` : q.src === "ex" ? "This is an example class. You can count your own instead." : "Use a real bin and paper balls, or anything safe to throw."; }
    return { t, s, slot, fig, note:`${note}${lvlH()}`, ic:q.tab === 3 ? "" : IC[q.cx] };
  }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- things that move by themselves ---------------- */
  { const rs0 = runStep; runStep = dt => { const r = S.run; return r && r.f ? r.f(dt) : rs0(dt); }; }

  /* ---------------- buttons and hands ---------------- */
  const stopRun = () => { if(S.run && S.run.f) S.run = null; };
  function onAct(act, v){
    if(!atRest()) return; const q = S.q, L = needLive(), d = +v; if(!(S.run && S.run.rv)) stopRun();
    if(act === "play") playFor(d); else if(act === "play0") L.play = [];
    else if(act === "ci"){ L.i = clamp(L.i + d, 1, q.C - 1); L.test = null; } else if(act === "cj"){ L.j = clamp(L.j + d, 1, q.D - 1); L.test = null; } else if(act === "hi"){ L.hi = v; L.test = null; }
    else if(act === "test") L.test = { n:1000, k:tally(1000, cnt1(L, L.hi) / S.R.N) };
    else if(act === "chal"){ L.ch = q.tab === 1 ? chal1(L) : q.tab === 3 ? chal3(L) : chal4(L); }
    else if(act === "bid0" || act === "bid1"){ const i = act === "bid1" ? 1 : 0; L.pr[i] = clamp(r6(L.pr[i] + d), .5, q.prize); } else if(act === "hide") L.hide[d] = !L.hide[d];
    else if(act === "wipe"){ SCORE.clear(); }
    else if(act === "race"){ if(L.goes.length && raceWon(L) != null) return; raceGo(d); } else if(act === "race0"){ L.goes = []; }
    else if(act === "rule"){ L.rule = v; L.paint = null; } else if(act === "rt"){ const r = ruleOf(L); L.t = clamp(rT(r, L.t) + d, r.lo, r.hi); L.paint = null; }
    else if(act === "fi"){ L.i = clamp(L.i + d, 1, 9); L.test = null; } else if(act === "fm"){ const all = L.hi === L.m; L.m = clamp(L.m + d, 1, 6); L.hi = all ? L.m : Math.min(L.hi, L.m); L.test = null; }
    else if(act === "fh"){ L.any = v === "any"; if(v === "all") L.hi = L.m; else if(v === "none") L.hi = 0; L.test = null; } else if(act === "test4") L.test = { k:tally(1000, L.any ? 1 - dist4(L)[0] : dist4(L)[L.hi]) };
    else if(act === "size"){ L.m = d; L.sim = simOf(d, S.R.p.v * S.R.p.v); } else if(act === "resim") L.sim = simOf(L.m, S.R.p.v * S.R.p.v);
    else if(act === "cnt" || act === "cnt5"){ const i = Math.abs(d) - 1; q.n[i] = clamp(q.n[i] + (act === "cnt5" ? 5 : Math.sign(d)), 0, 200); recount(); return; }
    else if(act === "exam"){ const was = q.n.join(); let n; do n = pick(EX5[S.set.lvl]); while(n.join() === was); q.n = n.slice(); q.src = "ex"; recount(true); return; }
    else if(act === "mine"){ const o = ours(); q.n = o ? o.n : [0, 0, 0, 0]; q.src = "ours"; recount(true); return; } else if(act === "clear5"){ q.n = [0, 0, 0, 0]; recount(); return; }
    REST.clear(); draw();
  }
  /* the numbers of a class have changed: the steps are written again with them */
  function recount(look){ const q = S.q; if(q.src === "ours" && !look) keepOurs(q); S.R = derive(q); rework(); }
  function hit3(p){ const F = G.grid3; if(!F) return null; const j = Math.floor((p[0] - F.x) / F.w), i = Math.floor((p[1] - F.y) / F.h); return i >= 0 && j >= 0 && i < F.nA && j < F.nB ? i * F.nB + j : null; }
  function hitCol(p){ const C = G.col3 && G.col3.C; if(!C) return null; const j = Math.floor((p[0] - C.x) / C.w); return j >= 0 && j < C.n && p[1] > C.top - G.u && p[1] < C.y + G.u * 2 ? j : null; }
  function hitBar(p){ const B = G.bars4; if(!B) return null; const j = Math.floor((p[0] - B.x0) / B.w); return j >= 0 && j < B.n && p[1] < B.y + G.u * 2 && p[1] > B.y - B.h - G.u * 2 ? j : null; }
  function handDown(p){
    if(!liveOn()) return false; const t = S.q.tab, id = curId(), L = needLive(); stopRun();
    if(t === 1 && id === "live"){ const Z = G.sqL, x = Z.x + L.i * Z.p, y = Z.y + L.j * Z.p, inY = p[1] > Z.y - G.u * 3 && p[1] < Z.y + Z.h + G.u, inX = p[0] > Z.x - G.u * 4 && p[0] < Z.x + Z.w + G.u, dx = inY ? Math.abs(p[0] - x) : 1e9, dy = inX ? Math.abs(p[1] - y) : 1e9, r = Math.max(20, G.u * 1.1), h = hitHandle(p), k = h ? (h.k === "hx" ? "x" : "y") : Math.min(dx, dy) > r ? "" : dx <= dy ? "x" : "y"; if(!k) return false; S.drag = { k }; return true; }
    if(t === 3 && id === "race"){ const j = hitCol(p); if(j == null) return false; const r = S.R.K.order[j], v = ((L.back[r] || 0) + 1) % 3; if(v) L.back[r] = v; else delete L.back[r]; draw(); return false; }
    if(t === 3 && id === "live"){ const i = hit3(p); if(i == null) return false; const on = event3(L).slice(); on[i] = !on[i]; L.paint = on; S.drag = { k:"paint", v:on[i], seen:new Set([i]) }; return true; }
    if(t === 4 && id === "live"){ const j = hitBar(p); if(j == null) return false; L.hi = j; L.any = false; L.test = null; draw(); return false; }
    return false;
  }
  function handMove(p){ const D = S.drag, L = needLive(); if(!D) return; if(D.k === "paint"){ const i = hit3(p); if(i != null && !D.seen.has(i)){ D.seen.add(i); L.paint[i] = D.v; } return; } const Z = G.sqL; if(D.k === "x") L.i = clamp(Math.round((p[0] - Z.x) / Z.p), 1, S.q.C - 1); else L.j = clamp(Math.round((p[1] - Z.y) / Z.p), 1, S.q.D - 1); L.test = null; }
  function handUp(){}
  function handOver(p){ if(!liveOn()) return ""; const t = S.q.tab, id = curId(); if(t === 1 && id === "live"){ const Z = G.sqL, L = needLive(); if(!Z) return ""; const r = Math.max(20, G.u * 1.1); return hitHandle(p) || p[1] > Z.y - G.u && p[1] < Z.y + Z.h + G.u && Math.abs(p[0] - Z.x - L.i * Z.p) < r || p[0] > Z.x - G.u && p[0] < Z.x + Z.w + G.u && Math.abs(p[1] - Z.y - L.j * Z.p) < r ? "grab" : ""; } return t === 3 && id === "race" && hitCol(p) != null || t === 3 && id === "live" && hit3(p) != null || t === 4 && id === "live" && hitBar(p) != null ? "pointer" : ""; }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH4(){ return CH4; },
      get CL1(){ return CL1; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CPU(){ return CPU; },
      get CPUL(){ return CPUL; },
      get CX(){ return CX; },
      get D6(){ return D6; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EX5(){ return EX5; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HI1(){ return HI1; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get KD(){ return KD; },
      get KD3(){ return KD3; },
      get KEPT(){ return KEPT; },
      get LAB1(){ return LAB1; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get MAXP(){ return MAXP; },
      get MC(){ return MC; },
      get MIN5(){ return MIN5; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NIN(){ return NIN; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OURS(){ return OURS; },
      get OVS(){ return OVS; },
      get P4(){ return P4; },
      get PAT(){ return PAT; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PN(){ return PN; },
      get PSTEP(){ return PSTEP; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get Q4(){ return Q4; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RUL(){ return RUL; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SCORE(){ return SCORE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIMN(){ return SIMN; },
      get SPC(){ return SPC; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SZ5(){ return SZ5; },
      get T1(){ return T1; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARG(){ return TARG; },
      get TARGET(){ return TARGET; },
      get TC(){ return TC; },
      get TC5(){ return TC5; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get TW5(){ return TW5; },
      get V1(){ return V1; },
      get VF(){ return VF; },
      get WIN2(){ return WIN2; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axisS(){ return axisS; },
      get ballH(){ return ballH; },
      get barP(){ return barP; },
      get bidCard(){ return bidCard; },
      get bidRow(){ return bidRow; },
      get binH(){ return binH; },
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
      get cS(){ return cS; },
      get cT(){ return cT; },
      get calledBack(){ return calledBack; },
      get can1(){ return can1; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap3(){ return cap3; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get cellH(){ return cellH; },
      get chW(){ return chW; },
      get chal1(){ return chal1; },
      get chal3(){ return chal3; },
      get chal4(){ return chal4; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cho(){ return cho; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt1(){ return cnt1; },
      get coinH(){ return coinH; },
      get colsF(){ return colsF; },
      get cpuOf(){ return cpuOf; },
      get cpuPrice(){ return cpuPrice; },
      get crowd1(){ return crowd1; },
      get crowdS(){ return crowdS; },
      get ctxOf(){ return ctxOf; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get custs(){ return custs; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dayOf(){ return dayOf; },
      get days2(){ return days2; },
      get daysCard(){ return daysCard; },
      get deal1(){ return deal1; },
      get deal2(){ return deal2; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get def5(){ return def5; },
      get derive(){ return derive; },
      get derive1(){ return derive1; },
      get derive2(){ return derive2; },
      get derive3(){ return derive3; },
      get derive4(){ return derive4; },
      get derive5(){ return derive5; },
      get dieH(){ return dieH; },
      get dist(){ return dist; },
      get dist4(){ return dist4; },
      get dol(){ return dol; },
      get dolC(){ return dolC; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get drawS3(){ return drawS3; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get enterCard(){ return enterCard; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get even2(){ return even2; },
      get event3(){ return event3; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get figH(){ return figH; },
      get firstLive(){ return firstLive; },
      get flyH(){ return flyH; },
      get foeN(){ return foeN; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get frameS(){ return frameS; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get goIn(){ return goIn; },
      get got(){ return got; },
      get gridF(){ return gridF; },
      get gridS(){ return gridS; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hit3(){ return hit3; },
      get hitB(){ return hitB; },
      get hitBar(){ return hitBar; },
      get hitCol(){ return hitCol; },
      get hoopH(){ return hoopH; },
      get idAt(){ return idAt; },
      get in1(){ return in1; },
      get inTray(){ return inTray; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isCpu(){ return isCpu; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isPlay(){ return isPlay; },
      get isS(){ return isS; },
      get keepOurs(){ return keepOurs; },
      get kept(){ return kept; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get live1Card(){ return live1Card; },
      get live1S(){ return live1S; },
      get live2(){ return live2; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live4S(){ return live4S; },
      get live5(){ return live5; },
      get live5Card(){ return live5Card; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get longR(){ return longR; },
      get look(){ return look; },
      get luck(){ return luck; },
      get luck5(){ return luck5; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mean(){ return mean; },
      get met(){ return met; },
      get midB(){ return midB; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n1d(){ return n1d; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get niceT(){ return niceT; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get num(){ return num; },
      get numV(){ return numV; },
      get ofN(){ return ofN; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get ours(){ return ours; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get pair3(){ return pair3; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get playCard(){ return playCard; },
      get playFor(){ return playFor; },
      get playS(){ return playS; },
      get playT(){ return playT; },
      get plotAt(){ return plotAt; },
      get pows(){ return pows; },
      get ppl(){ return ppl; },
      get priceS(){ return priceS; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get queueT(){ return queueT; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rT(){ return rT; },
      get race3(){ return race3; },
      get raceCard(){ return raceCard; },
      get raceGo(){ return raceGo; },
      get raceN(){ return raceN; },
      get raceWon(){ return raceWon; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get recount(){ return recount; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get rolling(){ return rolling; },
      get roomK(){ return roomK; },
      get rounds(){ return rounds; },
      get ruleOf(){ return ruleOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scoreCard(){ return scoreCard; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showV(){ return showV; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sim5(){ return sim5; },
      get spinH(){ return spinH; },
      get squareG(){ return squareG; },
      get squareS(){ return squareS; },
      get stallH(){ return stallH; },
      get standT(){ return standT; },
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
      get tabX(){ return tabX; },
      get tally(){ return tally; },
      get the(){ return the; },
      get tie(){ return tie; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tillCard(){ return tillCard; },
      get tillRow(){ return tillRow; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topK(){ return topK; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totals(){ return totals; },
      get trays(){ return trays; },
      get traysS(){ return traysS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get verdict3(){ return verdict3; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get whole1(){ return whole1; },
      get wholeS(){ return wholeS; },
      get wins2(){ return wins2; }
  };
})(HOOK);
ENG.dr = (function(HOOK){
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
  const STORE = "mmt.doesItRemember.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Match or not?", 2:"Follow the crowd", 3:"Fair bag", 4:"First or last?", 5:"Does it remember?" };
  const SET0 = { tab:1, lvl:"a", form:"f", foe:"team" };
  const IC = {
    bag:`<path d="M9 6c-4 2-5.500 6.500-4.500 11 .500 2.300 2.300 3.500 7.500 3.500s7-1.200 7.500-3.500C20.500 12.500 19 8 15 6z"/><path d="M8 3.500c2.500 1.200 5.500 1.200 8 0M9 6h6"/><circle cx="9.500" cy="14.500" r="1.800"/><circle cx="14.500" cy="14.500" r="1.800"/>`,
    line:`<circle cx="5" cy="7" r="2.200"/><circle cx="12" cy="7" r="2.200"/><circle cx="19" cy="7" r="2.200"/><path d="M2 18c0-3.500 1.200-6 3-6s3 2.500 3 6M9 18c0-3.500 1.200-6 3-6s3 2.500 3 6M16 18c0-3.500 1.200-6 3-6s3 2.500 3 6"/>`,
    ask:`<path d="M9.300 9a2.800 2.800 0 1 1 4 2.600c-1 .450-1.300 1.100-1.300 2.200"/><path d="M12 17v.010"/><circle cx="12" cy="12" r="9.500"/>`
  };
  const LVW = { a:"Getting started", b:"Core", c:"Going further" };
  const outcomeOf = () => ["MA5-PRO-C-01", "Solves problems involving probabilities in multistage chance experiments and simulations", false];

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
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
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


  /* ---------------- small helpers ---------------- */
  /* a chance as it is counted, 4/6 and not 2/3, when chances are written as fractions */
  const cU = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? FR(n, d) : cH(rat(n, d)), eqU = (n, d) => { const p = rat(n, d); return S.set.form === "f" || !ends10(p) ? `${FR(n, d)}${p.d !== d ? ` = ${cH(p)}` : ""}` : cH(p); };
  const pct = p => { const v = p.v * 100; return `${isInt(v) ? "" : "about "}${vs(Math.round(v))}%`; }, pcs = (a, b) => a.v !== b.v && Math.round(a.v * 100) === Math.round(b.v * 100) ? [`${vs(a.v * 100, 1)}%`, `${vs(b.v * 100, 1)}%`] : [pct(a), pct(b)];
  const needLive = () => { const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey, play:[] }, LIVE0[S.q.tab]()); };
  const plural = (n, w) => `${vs(n)} ${w}${n === 1 ? "" : "s"}`;

  /* ---------------- tab 1: one bag, two games ---------------- */
  /* [reds, blues, what wins: m they match, d they are different] */
  const Q1 = {
    a:[[3, 3, "m"], [2, 2, "m"], [3, 3, "d"], [4, 4, "m"], [2, 2, "d"], [4, 4, "d"]],
    b:[[4, 2, "m"], [3, 2, "m"], [4, 2, "d"], [5, 3, "m"], [4, 3, "d"], [5, 2, "m"], [3, 5, "d"], [2, 4, "m"]],
    c:[[3, 1, "m"], [6, 3, "m"], [6, 2, "d"], [5, 1, "m"], [6, 4, "d"], [4, 1, "d"], [7, 2, "m"], [3, 6, "d"]]
  };
  const mk1 = (z, l) => ({ tab:1, l, r:z[0], b:z[1], win:z[2] });
  const winsC = (w, a, b) => w === "m" ? a === b : a !== b;
  function cnt1(r, b, w){ const n = r + b, nb = w === "m" ? r * r + b * b : 2 * r * b, nk = w === "m" ? r * (r - 1) + b * (b - 1) : 2 * r * b; return { n, N:n * n, K:n * (n - 1), nb, nk, pb:rat(nb, n * n), pk:rat(nk, n * (n - 1)) }; }
  function derive1(q){ return Object.assign(cnt1(q.r, q.b, q.win), { T:bagOf(q.r, q.b) }); }
  const WW1 = { m:"they match", d:"they are different" }, WN1 = { m:"a match", d:"two different colours" };

  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { n, N, K, nb, nk } = R, r = q.r, b = q.b, m = q.win === "m", x2 = 2 * r * b, words = { b:"put it back", k:"keep it", z:"it makes no difference" }, ok = R.pb.v > R.pk.v ? "b" : "k";
    add("call", "Call it", "Commit before you play. We’ll come back to it.", { dur:900, ask:{ q:`Take two counters. You win if ${WW1[q.win]}. When are you more likely to win?`, opts:[["b", "Put the first one back"], ["k", "Keep the first one"], ["z", "It makes no difference"]], ok, hold:true, keep:true } });
    add("play", "Try it", "Play both games together: once, then ten more at a time.", { dur:900, side:playCard1, sideKey:"play", hands:true, w:[SENT(() => { const t = playT1(); return t.n ? `We won ${t.b} of ${t.n} when we put it back, and ${t.k} of ${t.n} when we kept it.` : "We didn’t try it ourselves."; }, { live:true })] });
    add("back", "Put it back", "Each row is one first counter. The bag is full again for the second.", { dur:1700, ask:askN("You put the first counter back. How many outcomes are there?", [[N, Yes(`${n} for the first counter, and ${n} for each of those.`)], [K, "That leaves out the same counter twice. You put it back, so that can happen."], [2 * n, `That adds ${n} and ${n}. Each first counter can go with any of the ${n}.`], [n, "That counts only the first counter."]]), w:[LINE(`${n} × ${n} = ${NUM(N)} outcomes`, { gate:"back" })] });
    add("same", "Which ones win?", `You win if ${WW1[q.win]}. Look at one row at a time.`, { dur:900, ask:askN(`How many of the ${N} squares win?`, m ? [[nb, Yes(`${r * r} with two reds and ${b * b} with two blues.`)], [n, "Those are the same counter twice. Two different reds match too."], [r * r, "That is two reds. Two blues match too."], [x2, "Those are the squares that don’t match."], [nb + n, `Count one row at a time. A red row has ${plural(r, "match").replace("matchs", "matches")}.`]] : [[nb, Yes(`${r * b} with red then blue, and ${r * b} with blue then red.`)], [r * b, "That is red, then blue. Blue, then red is a different outcome."], [N - nb, "Those are the squares that match."], [K, "Those are two different counters, but some of them are the same colour."]]), w:[LINE(`Put back: P(win) = ${eqU(nb, N)}`, { gate:"same" })] });
    add("keep", "Keep it", "Now the first counter stays in your hand.", { dur:900, ask:askD("Which squares can’t happen any more?", [["The same counter twice", Yes(`counter 1 is in your hand, so it can’t come out again. That is ${n} squares.`)], ["Two counters of the same colour", "You can still take counter 1, then a different counter of that colour."], ["None of them", "Counter 1 is in your hand. Can it come out of the bag again?"]], { ms:2300 }), w:[LINE(`${N} − ${n} = ${NUM(K)} outcomes`, { gate:"keep" })] });
    const [p1, p2] = pcs(R.pb, R.pk);
    add("count", "Which ones win now?", "", { dur:900, back:calledBack("call", words, ok), tipNow:() => told("count") ? `Put it back wins ${p1} of the time. Keep it wins ${p2}.${verdict("call", words, ok)}` : `The ${n} squares that went were all matches.`, tip:"Put it back wins about 50% of the time. Keep it wins about 40%. You said it makes no difference. Look again.",
      ask:askN(`How many of the ${K} squares win?`, m ? [[nk, Yes(`every square that went was a winner. ${EQ(`${nb} − ${n} = ${nk}`)}.`)], [nb, `${n} of those were the same counter twice. They are gone.`], [x2, "Those are the squares that don’t match."], [nb - Math.ceil(n / 2), `All ${n} squares that went were winners, not just some of them.`]] : [[nk, Yes("none of the squares that went were winners, so there are as many as before.")], [nb - n, `The ${n} squares that went were matches. They never won.`], [r * b, "That is red, then blue. Blue, then red wins too."], [K - nk, "Those are the squares that match."], [K, "That is every square that is left. Some of them match."]]), w:[LINE(`Kept: P(win) = ${eqU(nk, K)}`, { gate:"count", ans:true })] });
    add("bag", "Why it changed", "Look in the bag. The empty place is the counter in your hand.", { dur:1900, ask:askD("You took a red and kept it. What is the chance that the next one is red?", [[cU(r - 1, n - 1), Yes(`${plural(r - 1, "red")} left, and ${n - 1} counters.`)], [cU(r, n), "That is the chance with a full bag. One red is in your hand."], [cU(r, n - 1), "There is one red fewer too: it is in your hand."], [cU(r - 1, n), `There are only ${n - 1} counters left in the bag.`]]),
      w:[LINE(`After a red: P(red) = ${cU(r - 1, n - 1)}`, { gate:"bag" }), LINE(`After a blue: P(red) = ${cU(r, n - 1)}`, { gate:"bag" }), SENT("Kept (<b>without replacement</b>): the second chance depends on the first. These are <b>dependent</b> events.", { gate:"bag" }), SENT(`Put back (<b>with replacement</b>): it is ${cU(r, n)} every time. Those are <b>independent</b> events.`, { gate:"bag" })] });
    add("live", "Explore", "Change the bag and the game. Watch which squares win.", liveD());
  }

  /* ---------------- trying it ---------------- */
  const MAXG = 100;
  const live1 = () => ({ r:S.q.r, b:S.q.b, mode:"keep", win:S.q.win, test:null, ch:null });
  function playT1(){ const P = S.live && S.live.key === qKey ? S.live.play : [], run = runOf("p1"), n = run ? run.shown : P.length, T = S.R.T, w = S.q.win, o = { n, b:0, k:0 }; for(let i = 0; i < n; i++){ const z = P[i]; if(winsC(w, T[z[0]].c, T[z[1]].c)) o.b++; if(winsC(w, T[z[2]].c, T[z[3]].c)) o.k++; } return o; }
  function play1(m){ const L = needLive(), n = S.R.n, from = L.play.length, R1 = k => Math.floor(luck() * k); m = Math.min(m, MAXG - from); if(m <= 0) return; for(let i = 0; i < m; i++){ const p = R1(n), z = R1(n - 1); L.play.push([R1(n), R1(n), p, z < p ? z : z + 1]); } goRun("p1", from, m, { one:2900, gap:130, len:620, all:3000 }); }
  function playCard1(){ const t = playT1(), full = needLive().play.length >= MAXG; return `<div class="vHead">${t.n} ${t.n === 1 ? "go" : "goes"} at each game</div>${tiles([tile("put back: wins", t.b), tile("kept: wins", t.k)])}<div class="ovBtns">${chip("play", 1, "One go", " go", full)}${chip("play", 10, "Ten more", "", full)}${chip("play0", 1, "Start again", "", !t.n)}</div>${vsay(full ? "That is 100 goes at each. What do you notice?" : t.n >= 20 ? "Is one game winning more often? Could that be luck?" : `You win if ${WW1[S.q.win]}.`, "ask")}`; }
  const tokH = (kind, p, a, b, win, o) => { const h = p.h, w = h * 2.06; return `<g${gO(o)}><rect x="${f1(p.x - w / 2)}" y="${f1(p.y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .28)}" fill="${win ? "#bbf7d0" : "#fff"}" stroke="${win ? "#15803d" : "#cbd5e1"}" stroke-width="1.2"/>${pairH(kind, p.x, p.y, h * .82, a, b, null, h > 20)}</g>`; };
  function play1S(sp, b){
    const u = G.u, q = S.q, R = S.R, T = R.T, L = needLive(), r = runOf("p1"), P = L.play, gap = u * 1.4, w = (b.w - gap) / 2, zh = b.h * .44, mx = Math.max(R.pb.v, 1 - R.pb.v, R.pk.v, 1 - R.pk.v), cap = Math.min(MAXG, Math.ceil(mx * MAXG * 1.1 + 6)); let front = "", back = ""; const W = q.win === "m" ? ["match", "different"] : ["different", "match"], t = playT1();
    [0, 1].forEach(h => {
      const x = b.x + h * (w + gap), F = trayP({ x, y:b.y + zh + u * 1.8, w, h:b.h - zh - u * 3.3 }, [cap, cap], ["win", "lose"], [COL.ans, COL.muted], { k:2.12, max:u * 1.5, g:.5 }), wins = h ? t.k : t.b, bh = zh - u * 1.5, bw = Math.min(bh * .92, w * .46), B = { x:x + u * .2, y:b.y + u * 1.5, w:bw, h:bh }, kd = "bag";
      trayS(sp, "t" + h, F, [wins, t.n - wins], { f:["#f0fdf4", "#f8fafc"] }); sp.push(txS("ph" + h, x + w / 2, b.y + u * .95, h ? "Keep it" : "Put it back", { cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true }));
      const pi = h * 2, now = r && r.one ? P[r.from] : null, tt = r ? r.t : 0, out = now && (h ? tt > 100 : tt > 100 && tt < 1150) ? [now[pi]] : [], out2 = now && tt > 1500 ? now[pi + 1] : -1, F0 = bagS(sp, "b" + h, B, T.map((z, i) => Object.assign({}, z, { out:out.includes(i) || i === out2 && tt < 2300 })), kd, { num:true });
      const s = Math.min(u * 2.6, (w - bw) * .34, bh * .4), ax = x + bw + (w - bw) * .5 - s * .56, ay = B.y + bh * .5, A = [ax, ay], C = [ax + s * 1.12, ay];
      if(now){ const a = T[now[pi]], c = T[now[pi + 1]], pa = F0.at(now[pi]), pc = F0.at(now[pi + 1]), win = winsC(q.win, a.c, c.c), e1 = ease(seg(tt, 100, 600)), eb = h ? 0 : ease(seg(tt, 800, 1150)), e2 = ease(seg(tt, 1500, 2000)), fr = seg(tt, 2050, 2250), go = ease(seg(tt, 2350, 2900)); if(go <= 0){
          if(fr > 0) front += `<rect x="${f1(A[0] - s * .62)}" y="${f1(ay - s * .62)}" width="${f1(s * 2.36)}" height="${f1(s * 1.24)}" rx="${f1(s * .3)}" fill="${win ? "#dcfce7" : "#f1f5f9"}" stroke="${win ? "#15803d" : "#94a3b8"}" stroke-width="2.4" opacity="${fr.toFixed(2)}"/>`;
          const p1 = lerp2([pa.x, pa.y], A, e1), s1 = lerp(pa.s, s, e1); if(e1 > 0) front += counterH(p1[0], p1[1], s1, a.c, a.t, eb > 0 ? lerp(1, .4, eb) + .6 * fr : 1); if(eb > 0 && eb < 1){ const pb = lerp2(A, [pa.x, pa.y], eb); front += counterH(pb[0], pb[1], lerp(s, pa.s, eb), a.c, a.t); }
          if(e2 > 0){ const p2 = lerp2([pc.x, pc.y], C, e2); front += counterH(p2[0], p2[1], lerp(pc.s, s, e2), c.c, c.t); }
        }
        const word = tt < 800 ? "first" : h ? tt < 1500 ? "keep it" : "" : tt < 1300 ? "back it goes" : ""; if(word) sp.push(txS("pw" + h, ax + s * .56, ay - s * .95, word, { cls:"ui", fs:ft(.85), c:COL.muted, fix:true, own:true, cnt:true }));
      } else if(!P.length || !r) { const z = P[P.length - 1]; if(z){ const a = T[z[pi]], c = T[z[pi + 1]]; front += tokH(kd, { x:ax + s * .56, y:ay, h:s * 1.1 }, a, c, winsC(q.win, a.c, c.c), .45); } }
      const cn = [0, 0]; P.forEach((z, i) => { const a = T[z[pi]], c = T[z[pi + 1]], win = winsC(q.win, a.c, c.c), at = inP(F[win ? 0 : 1], cn[win ? 0 : 1]++); if(!r || i < r.from){ back += tokH(kd, at, a, c, win); return; } if(r.one){ const go = ease(seg(tt, 2350, 2900)); if(go > 0){ const p = lerp2([ax + s * .56, ay], [at.x, at.y], go); back += tokH(kd, { x:p[0], y:p[1], h:lerp(s * 1.1, at.h, go) }, a, c, win); } return; }
        const g = tt - (i - r.from) * r.gap; if(g < 0) return; const e = ease(seg(g, 60, r.len)), p = lerp2([B.x + bw * .5, B.y + bh * .12], [at.x, at.y], e); back += tokH(kd, { x:p[0], y:p[1] - Math.sin(e * Math.PI) * u * 1.4, h:lerp(at.h * 1.3, at.h, e) }, a, c, win, seg(g, 0, 90)); });
    });
    sp.push(rawS("pt", back, { z:2 }), rawS("pf", front, { z:4 })); void W;
  }

  /* ---------------- the pictures ---------------- */
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R, T = R.T, kd = "bag";
    if(G.card){ const h = G.H * .92, w = h * .95, B = { x:G.W * .07, y:G.H * .04, w, h }; bagS(sp, "cb", B, T, kd, { num:true }); const s = G.H * .3, x = G.W * .52; [[0, "Put it back"], [1, "Keep it"]].forEach(([i, t]) => { const y = G.H * (i ? .72 : .27); sp.push(rawS("ca" + i, i ? counterH(x, y, s, "R", 1) + `<path d="M${f1(x - s * .72)} ${f1(y + s * .5)}q${f1(s * .72)} ${f1(s * .42)} ${f1(s * 1.44)} 0" fill="none" stroke="#b45309" stroke-width="4" stroke-linecap="round"/>` : counterH(x, y, s, "R", 1) + `<path d="M${f1(x - s * .7)} ${f1(y + s * .1)}q${f1(-s * .55)} ${f1(-s * .1)} ${f1(-s * .62)} ${f1(s * .52)}m${f1(-s * .2)} ${f1(-s * .24)}l${f1(s * .2)} ${f1(s * .26)}l${f1(s * .24)} ${f1(-s * .2)}" fill="none" stroke="${COL.times}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, { z:1 }), txS("ct" + i, x + s * .85, y + u * .35, t, { a:"start", cls:"ui", fs:u * 1.1, c:COL.line, fix:true, own:true })); }); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "call" || id === "play"){ play1S(sp, b); return sp; }
    if(id === "live"){ const L = needLive(), t = bagOf(L.r, L.b), F = pairF(b, t.length, {}); pairG(sp, "g", F, t, { kind:kd, win:(i, j) => winsC(L.win, t[i].c, t[j].c), s:1, d:L.mode === "keep" ? 1 : 0 }); return sp; }
    const F = pairF(b, R.n), bg = isS(k, "bag") ? G.e : 0, d = got(k, "keep"), win = (i, j) => winsC(q.win, T[i].c, T[j].c), rows = [0, q.r];
    if(bg < 1) pairG(sp, "g", F, T, { kind:kd, win, g:got(k, "back"), s:got(k, "same"), d, ho:1 - seg(bg, 0, .3), dim:bg > 0 ? (i, j) => rows.includes(i) ? 0 : 1 - seg(bg, 0, .35) : null });
    if(bg > 0) why1(sp, b, F, bg, rv(k, "bag"));
    return sp;
  }
  /* two rows of the grid come out: what is left in the bag after a red, and after a blue */
  function why1(sp, b, F0, e, g){
    const u = G.u, q = S.q, R = S.R, T = R.T, n = R.n, rows = [0, q.r], hh = b.h / 2, bw = Math.min(b.w * .27, hh * .74), x1 = b.x + bw + u * 1.6, cw = Math.min((b.x + b.w - x1) / (n - 1), u * 5), ch = Math.min(cw / 1.5, hh * .3, u * 3); let c = "";
    rows.forEach((i0, z) => {
      const y0 = b.y + z * hh, o = seg(e, .45, .85), B = { x:b.x + u * .2, y:y0 + u * 1.7, w:bw, h:Math.min(hh - u * 2.3, bw * 1.15) }, a = T[i0], cy = Math.min(B.y + B.h * .62, y0 + hh - ch * .5 - u * 2.75), show = z ? g : 1; sp.push(txS("wh" + z, b.x + u * .2, y0 + u * 1.05, `First: ${CL[a.c][3]}, kept`, { a:"start", cls:"ui", fs:u, c:CL[a.c][1], fix:true, own:true, o }));
      bagS(sp, "wb" + z, B, T.map((t, i) => Object.assign({}, t, { out:i === i0 })), "bag", { num:true, o }); let m = 0;
      T.forEach((t, j) => { if(j === i0) return; const w = winsC(q.win, a.c, t.c), p = lerp2([F0.X(j), F0.Y(i0)], [x1 + (m++ + .5) * cw, cy], ease(e)), w1 = lerp(F0.w, cw, e), h1 = lerp(F0.h, ch, e), s = Math.min(h1 * .74, w1 * .43); c += `<rect x="${f1(p[0] - w1 / 2 + 1)}" y="${f1(p[1] - h1 / 2 + 1)}" width="${f1(w1 - 2)}" height="${f1(h1 - 2)}" rx="${f1(Math.min(6, h1 * .2))}" fill="${w ? "#bbf7d0" : "#fff"}" stroke="${w ? "#15803d" : "#94a3b8"}" stroke-width="1.4"/>${pairH("bag", p[0], p[1], s, a, t, null, s >= 13)}`; });
      sp.push(txS("wr" + z, x1, cy - ch * .5 - u * .5, z ? "a blue row of the grid" : "a red row of the grid", { a:"start", cls:"ui", fs:ft(.82), c:COL.muted, fix:true, own:true, o }));
      if(show > 0){ const t = "next one red:", tw = txW(t, ft(.92), "ui"), v = rat(z ? q.r : q.r - 1, n - 1), y = cy + ch * .5 + u * 1.5; sp.push(txS("wt" + z, x1, y + u * .3, t, { a:"start", cls:"ui", fs:ft(.92), c:CL.R[1], fix:true, own:true, o:o * show * g })); fracOr(sp, "wf" + z, x1 + tw + u * 1.2, y, z ? q.r : q.r - 1, n - 1, { fs:u * 1.1, c:CL.R[1], o:o * show * g }); void v; }
    });
    sp.push(rawS("wc", c, { z:2 }));
  }
  /* a chance on the board as it is counted (4/6), or as a decimal or percentage */
  function fracOr(sp, key, x, y, n, d, o){ if(S.set.form === "f" || !ends10(rat(n, d))) fracS(sp, key, x, y, n, d, { fs:o.fs * .9, c:o.c, o:o.o, halo:false }); else cS(sp, key, x + txW(cT(rat(n, d)), o.fs) * .3, y, rat(n, d), { fs:o.fs, c:o.c, o:o.o, bg:"none" }); }

  /* ---------------- Explore ---------------- */
  const CH1 = [
    { h:"Keep the first counter. Make a match exactly as likely as not.", ok:L => L.mode === "keep" && L.win === "m" && cnt1(L.r, L.b, "m").pk.v === .5 },
    { h:"Keep the first counter. Make a match exactly 1/3 likely.", ok:L => L.mode === "keep" && L.win === "m" && 3 * cnt1(L.r, L.b, "m").nk === cnt1(L.r, L.b, "m").K },
    { h:"Put it back. Make a match as unlikely as you can.", ok:L => L.mode === "back" && L.win === "m" && L.r === L.b },
    { h:"Keep the first counter. Make two different colours certain.", ok:L => L.mode === "keep" && L.win === "d" && L.r === 1 && L.b === 1 },
    { h:"Find a bag where the two games are less than 3 percentage points apart.", ok:L => { const z = cnt1(L.r, L.b, L.win); return Math.abs(z.pb.v - z.pk.v) < .03; } },
    { h:"Keep the first counter. Make a match more likely than not, with more blues than reds.", ok:L => L.mode === "keep" && L.win === "m" && L.b > L.r && cnt1(L.r, L.b, "m").pk.v > .5 }
  ];
  function live1Card(){
    const L = needLive(), z = cnt1(L.r, L.b, L.win), kp = L.mode === "keep", a = kp ? z.nk : z.nb, d = kp ? z.K : z.N, p = rat(a, d), c = L.ch, done = c && c.ok(L), t = L.test;
    return `${stepr("lr", "Reds", L.r, L.r <= 1, L.r >= 9 || L.r + L.b >= 10)}${stepr("lb", "Blues", L.b, L.b <= 1, L.b >= 9 || L.r + L.b >= 10)}<div class="ovBtns">${chip("mode", "back", "Put it back", kp ? "" : " on")}${chip("mode", "keep", "Keep it", kp ? " on" : "")}</div><div class="ovBtns">${chip("win", "m", "They match", L.win === "m" ? " on" : "")}${chip("win", "d", "Different", L.win === "d" ? " on" : "")}</div><div class="bigN sm pq">${EQ(`P(win) = ${eqU(a, d)}`)}</div><div class="vSay tst">${t ? `Of 1,000 goes, <b>${vs(t.k)}</b> won. Expected: ${vs(p.v * 1000, 0)}.` : `${a} of the ${d} squares win: ${pct(p)}.`} ${chip("test", 1, t ? "Another 1,000" : "Try 1,000 goes")}</div>${chalB(L, c && c.h, done)}`;
  }

  const ACT1 = {
    play:(L, v) => play1(+v), play0:L => { L.play = []; }, test:L => { const z = cnt1(L.r, L.b, L.win), p = L.mode === "keep" ? z.pk : z.pb; L.test = { k:tally(1000, p.v) }; },
    lr:(L, v) => { L.r = clamp(L.r + +v, 1, Math.min(9, 10 - L.b)); L.test = null; }, lb:(L, v) => { L.b = clamp(L.b + +v, 1, Math.min(9, 10 - L.r)); L.test = null; }, mode:(L, v) => { L.mode = v; L.test = null; }, win:(L, v) => { L.win = v; L.test = null; }, chal:L => nextCh(L, CH1)
  };
  function nextCh(L, C){ const was = L.ch ? L.ch.h : "", a = shuffle(C).filter(c => c.h !== was && !c.ok(L) && (!c.lvl || c.lvl.includes(S.set.lvl))); L.ch = a[0] || null; }

  /* ---------------- tab 2: the crowd splits, and the second share is not the same in every group ---------------- */
  /* [reds, blues, how many wide and high the crowd stands (as many people as wide × high), what we want, where they come from, find the bag from the results] */
  const Q2 = {
    a:[[3, 3, 6, 5, "rr", "bag"], [4, 2, 6, 5, "rr", "lolly"], [2, 3, 10, 4, "rr", "sock"], [2, 2, 8, 6, "rr", "bag"], [3, 2, 10, 4, "rr", "lolly"]],
    b:[[4, 3, 7, 6, "bb", "bag"], [2, 4, 6, 5, "pair", "sock"], [5, 3, 8, 7, "one", "lolly"], [3, 5, 8, 7, "bb", "bag"], [3, 4, 7, 6, "pair", "sock"], [6, 2, 8, 7, "rr", "lolly"], [3, 2, 10, 4, "one", "bag"]],
    c:[[4, 2, 6, 5, "rr", "bag", 1], [6, 4, 10, 9, "one", "lolly"], [3, 7, 10, 9, "pair", "sock"], [4, 3, 7, 6, "rr", "lolly", 1], [6, 3, 9, 8, "one", "bag"], [5, 3, 8, 7, "rr", "bag", 1]]
  };
  const CX2 = {
    bag:{ n:"Counters in a bag", it:"counter", its:"counters", at:"bag", all:"Everyone has a bag like this one." }, lolly:{ n:"Lollies in a jar", it:"lolly", its:"lollies", at:"jar", all:"Everyone has a jar like this one." }, sock:{ n:"Socks in the dark", it:"sock", its:"socks", at:"drawer", all:"Everyone has a drawer like this one." }
  };
  const mk2 = (z, l) => ({ tab:2, l, r:z[0], b:z[1], C:z[2], D:z[3], tg:z[4], cx:z[5], find:z[6] || 0 });
  const TG2 = { rr:["two reds", [0]], bb:["two blues", [3]], one:["exactly one red", [1, 2]], pair:["a matching pair", [0, 3]] }, LB2 = ["two reds", "red, then blue", "blue, then red", "two blues"], PR2 = [["R", "R"], ["R", "B"], ["B", "R"], ["B", "B"]];
  function derive2(q){
    const { r, b, C, D } = q, n = r + b, N = C * D, n1 = N * r / n, n0 = N - n1, rr = n1 * (r - 1) / (n - 1), br = n0 * r / (n - 1), g = [rr, n1 - rr, br, n0 - br], K = n * (n - 1), sq = [r * (r - 1), r * b, b * r, b * (b - 1)], w = TG2[q.tg][1];
    return { n, N, n1, n0, g, K, sq, p:sq.map(v => rat(v, K)), w, k:w.reduce((a, i) => a + g[i], 0), kq:w.reduce((a, i) => a + sq[i], 0), t1:[r, n], tR:[r - 1, n - 1], tB:[r, n - 1], c1:C * r / n };
  }
  /* a share of a number of people, as it is counted: 2/5 of 15 */
  const fU = (a, b) => cU(a, b);

  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { n, N, n1, n0, g } = R, { r, b } = q, c = CX2[q.cx], W = TG2[q.tg][0], bb = q.tg === "bb", two = R.w.length === 2, gone = `One ${bb ? "blue" : "red"} is gone after the first.`;
    if(q.find){
      add("call", "Call it", `${R.k} of the ${N} people got ${W}. Commit to a number before we work it out.`, { dur:900, ask:R.call = askN(`There are ${n} ${c.its} in the ${c.at}. How many do you think are red?`, [[r], [r - 1], [r + 1], r - 2 > 1 ? [r - 2] : [r + 2]].filter(z => z[0] < n + 1), null, { n:4, hold:true }) });
      add("rule", "Say it with a letter", `Call the number of reds ${LV("r")}. After one red, there are ${LV("r")} − 1 left.`, { dur:900, ask:askD(`What is the chance of ${W}?`, [[EQ(`${FR(LV("r"), n)} × ${FR(`${LV("r")} − 1`, n - 1)}`), Yes(`one red fewer, and one ${c.it} fewer.`)], [EQ(`${FR(LV("r"), n)} × ${FR(LV("r"), n - 1)}`), "One red is gone too, not just one place."], [EQ(`${FR(LV("r"), n)} × ${FR(LV("r"), n)}`), "That puts the first one back."]]), w:[LINE(`P(two reds) = ${FR(LV("r"), n)} × ${FR(`${LV("r")} − 1`, n - 1)}`, { gate:"rule" })] });
      add("which", "Find the number", "Look for a number and the one below it.", { dur:900, ask:askN(EQ(`${FR(`${LV("r")}(${LV("r")} − 1)`, R.K)} = ${FR(R.k, N)}`) + `<br>So how many are red?`, [[r, Yes(`${r} × ${r - 1} = ${r * (r - 1)}.`)], [r - 1, `${r - 1} × ${r - 2} = ${(r - 1) * (r - 2)}. We need ${r * (r - 1)}.`], [r + 1, `${r + 1} × ${r} = ${(r + 1) * r}. We need ${r * (r - 1)}.`]]), w:[LINE(`${LV("r")}(${LV("r")} − 1) = ${R.k}`, { gate:"which" }), LINE(`${LV("r")} = ${NUM(r)} reds`, { gate:"which", ans:true })] });
    } else add("call", "Call it", "Choose the number you expect. We’ll come back to it.", { dur:900, ask:R.call = callN(R, `${N} people each take two ${c.its} and keep them. About how many get ${W}?`) });
    add("first", `The first ${c.it}`, q.find ? "Check it with the crowd. A person’s left half shows their first one. You said 5. Look again." : "A person’s left half shows their first one. They keep it.", { dur:3600, tipNow:q.find ? () => `Check it with the crowd. A person’s left half shows their first one.${verdict("call", R.call.words, R.call.ok)}` : null, say:`${ofS(r, n, N)} is ${n1}. The other ${n0} get a blue.`, w:[LINE(`${fU(r, n)} of ${N} = ${NUM(n1)} get a red first`)] });
    if(!q.find) add("bag", `Look in the ${c.at}`, `The empty place is the ${c.it} they kept.`, { dur:2000, ask:askD("Do the two groups have the same chance of a red next?", [["No: less after a red", Yes(`after a red, ${r - 1} of the ${n - 1} left ${r - 1 === 1 ? "is" : "are"} red. After a blue, ${r} of the ${n - 1}.`)], ["No: more after a red", "They took a red away. That leaves fewer reds, not more."], [`Yes: it is the same ${c.at}`, `It was the same ${c.at}. What is missing now?`]]), w:[LINE(`After a red: P(red) = ${fU(r - 1, n - 1)}`, { gate:"bag" }), LINE(`After a blue: P(red) = ${fU(r, n - 1)}`, { gate:"bag" })] });
    add("second", "The red group", "", { dur:900, back:q.tg === "rr" && !q.find ? calledBack("call", R.call.words, R.call.ok) : null, tipNow:() => `Look only at the ${n1} who took a red first.${q.tg === "rr" && !q.find && V2("second") != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`Look only at the ${n1} who took a red first. You said 100. Look again.`,
      ask:askN(`These ${n1} people take their second ${c.it}. How many get another red?`, [[g[0], Yes(`${fU(r - 1, n - 1)} of ${n1} is ${g[0]}.`)], isInt(n1 * r / (n - 1)) ? [n1 * r / (n - 1), `That is ${fU(r, n - 1)}. They kept a red, so only ${r - 1} of the ${n - 1} ${r - 1 === 1 ? "is" : "are"} red.`] : 0, isInt(n1 * r / n) ? [n1 * r / n, `That is ${fU(r, n)}, with the red back in the ${c.at}. They kept it.`] : 0, [g[1], "Those are the ones who get a blue."], [n1, "Then nobody in this group would get a blue."], [N * (r - 1) / (n - 1), `Take ${fU(r - 1, n - 1)} of the ${n1}, not of all ${N}.`]].filter(Boolean)), w:[LINE(`${fU(r - 1, n - 1)} of ${n1} = ${NUM(g[0])} get two reds`, { gate:"second", ans:q.tg === "rr" && !q.find })] });
    add("other", "The blue group", "", { dur:900, back:q.tg !== "rr" ? calledBack("call", R.call.words, R.call.ok) : null, tipNow:() => `This group kept a blue, so all ${r} reds are still there.${q.tg !== "rr" && V2("other") != null ? verdict("call", R.call.words, R.call.ok) : ""}`, tip:`This group kept a blue, so all ${r} reds are still there. You said 100. Look again.`,
      ask:askN(bb ? `These ${n0} people take their second ${c.it}. How many get another blue?` : `These ${n0} people take their second ${c.it}. How many get a red?`, bb ? [[g[3], Yes(`${fU(b - 1, n - 1)} of ${n0} is ${g[3]}.`)], [g[2], "Those are the ones who get a red."], isInt(n0 * b / (n - 1)) ? [n0 * b / (n - 1), `They kept a blue, so ${b - 1} of the ${n - 1} left are blue, not ${b}.`] : 0, [n0, "Then nobody in this group would get a red."]].filter(Boolean) : [[g[2], Yes(`${fU(r, n - 1)} of ${n0} is ${g[2]}.`)], isInt(n0 * (r - 1) / (n - 1)) ? [n0 * (r - 1) / (n - 1), `That is the share for the red group. This group still has ${r} reds.`] : 0, [g[3], "Those are the ones who get another blue."], [n0, "Then nobody in this group would get a blue."], [N * r / (n - 1), `Take ${fU(r, n - 1)} of the ${n0}, not of all ${N}.`]].filter(Boolean)),
      w:[LINE(bb ? `${fU(b - 1, n - 1)} of ${n0} = ${NUM(g[3])} get two blues` : `${fU(r, n - 1)} of ${n0} = ${NUM(g[2])} get a red second`, { gate:"other", ans:bb })].concat(two ? [LINE(`${g[R.w[0]]} + ${g[R.w[1]]} = ${NUM(R.k)} get ${W}`, { gate:"other", ans:true })] : []) });
    if(!q.find) chance2(add, q, R, c, W, gone);
    add("square", "The square has a step", `Across for the first ${c.it}, down for the second. The same ${N} people.`, { dur:3800, ask:askD("Why isn’t the cut across straight?", [["The second chance depends on the first", Yes(`it is ${fU(r - 1, n - 1)} on the red side, and ${fU(r, n - 1)} on the blue side.`)], ["More people took a red first", "That moves the cut down the middle, not the step."], ["It is just luck", `No. This is the crowd we expect, with ${r - 1} of ${n - 1} reds left or ${r} of ${n - 1}.`]]), w:[SENT("Kept, or <b>without replacement</b>: a step. The second chance depends on the first, so the events are <b>dependent</b>.", { gate:"square" })] });
    add("flat", "What if they put it back?", `Now everyone puts the first ${c.it} back before the second.`, { dur:900, ask:askD("What happens to the step?", [["It goes flat", Yes(`the ${c.at} is full again, so it is ${fU(r, n)} on both sides.`)], ["It stays", `The ${c.at} is full again. Is anything missing now?`], ["It gets bigger", "A step comes from the two sides having different chances. Do they now?"]], { ms:1900 }), w:[SENT("Put back, or <b>with replacement</b>: a straight cut. The first doesn’t change the second, so the events are <b>independent</b>.", { gate:"flat" })] });
    add("live", "Explore", `Change what is in the ${c.at}. When is the step big? When does it nearly go?`, liveD());
  }
  const V2 = id => S.votes[id], ofS = (a, b, N) => `${fU(a, b)} of ${N}`;
  /* four numbers of people to choose from for a prediction */
  function callN(R, words){ const { N, k, n1 } = R, L = [[k]], far = v => v > 0 && L.every(z => Math.abs(z[0] - v) >= Math.max(3, N * .07)); [n1, Math.round(N / 2), Math.round(N / 4), Math.round(N * .75), Math.round(N / 3), Math.round(N * .1), Math.round(N * .6), Math.round(N * .9)].forEach(v => { if(L.length < 4 && far(v)) L.push([v]); }); return askN(words, L, null, { n:4, hold:true }); }
  function chance2(add, q, R, c, W, gone){
    const { n, N, K, sq, g } = R, { r, b } = q, bb = q.tg === "bb", s = (v, d) => { const p = rat(v, d); return S.set.form === "f" || !ends10(p) ? `${FR(v, d)}${p.d !== d ? ` = ${cH(p)}` : ""}` : cH(p); };
    if(R.w.length === 1){
      const x = bb ? b : r, A = fU(x, n), B = fU(x - 1, n - 1), a1 = rat(x * (n - 1) + (x - 1) * n, K);
      add("chances", "Say it with chances", "Multiply along the branches: a share of a share. The second share is of what is left.", { dur:1500, ask:askD(`What is the chance that one person gets ${W}?`, [[EQ(`${A} × ${B} <wbr>= ${fU(x * (x - 1), K)}`), Yes(`${B} of ${A}: a share of a share.`)], [EQ(`${A} × ${A} <wbr>= ${fU(x * x, n * n)}`), `That puts the first ${c.it} back. ${gone}`], [EQ(`${A} + ${B} <wbr>= ${fU(a1.n, a1.d)}`), a1.v > 1 ? "That is more than 1, so it can’t be a chance." : a1.v === 1 ? `That says everybody gets ${W}. Look at the tree.` : `That is far more than ${R.k} of ${N}. Look at the tree.`]]), w:[LINE(`P(${W}) = ${A} × ${B} = ${s(x * (x - 1), K)}`, { gate:"chances", ans:true })] });
    } else {
      const [i, j] = R.w, P = k => [[r, r - 1], [r, b], [b, r], [b, b - 1]][k], H = k => { const z = P(k); return `${fU(z[0], n)} × ${fU(z[1], n - 1)}`; }, a = rat(sq[i], K), z = rat(sq[j], K), m = qx(a, z);
      add("chances", "Say it with chances", "Multiply along each branch. Then put the groups together, so add.", { dur:1500, ask:askD(`${cap(W)} is on two branches: ${LB2[i]}, and ${LB2[j]}. What is the chance?`, [[EQ(`${fU(sq[i], K)} + ${fU(sq[j], K)} <wbr>= ${fU(sq[i] + sq[j], K)}`), Yes(`${g[i]} + ${g[j]} of the ${N} people.`)], [EQ(`${fU(sq[i], K)} × ${fU(sq[j], K)} <wbr>= ${fU(m.n, m.d)}`), "One person can’t be on both branches. Put the two groups together, so add."], [EQ(fU(sq[i], K)), `That is ${LB2[i]} only. What about ${LB2[j]}?`]]),
        w:[LINE(`P(${LB2[i]}) = ${H(i)} = ${fU(sq[i], K)}`, { gate:"chances" }), LINE(`P(${LB2[j]}) = ${H(j)} = ${fU(sq[j], K)}`, { gate:"chances" }), LINE(`P(${W.replace(/^a /, "")}) = ${s(sq[i] + sq[j], K)}`, { gate:"chances", ans:true })] });
    }
  }

  /* ---------------- the pictures ---------------- */
  function crowd2(){ const R = S.R; if(R.ppl) return R.ppl; const o = []; R.g.forEach((n, g) => { for(let j = 0; j < n; j++) o.push({ g, j }); }); const s = kept(S.q, "q", R.N), w0 = kept(S.q, "in", R.n1), w1 = kept(S.q, "out", R.n0); let a = 0, b = 0; o.forEach((p, i) => { p.s = s[i]; p.w = p.g < 2 ? w0[a++] : w1[b++]; }); return R.ppl = o; }
  const items = (r, b, out) => bagOf(r, b).map((t, i) => i === out ? Object.assign(t, { out:true }) : t);
  /* a chance on its white plate, as it is counted (2/4 and not 1/2) */
  function plateF(sp, key, x, y, n, d, o){ const p = rat(n, d), fr = S.set.form === "f" || !ends10(p), fs = o.fs, w = fr ? fracW(n, d, fs * .9) : txW(cT(p), fs) + fs * .3, h = fr ? fs * 2 : fs * 1.2; sp.push(rawS(key + "p", `<rect x="${f1(x - w / 2 - fs * .12)}" y="${f1(y - h / 2)}" width="${f1(w + fs * .24)}" height="${f1(h)}" rx="${f1(fs * .3)}" fill="#fff"/>`, { z:2, o:o.o })); if(fr) fracS(sp, key, x, y, n, d, { fs:fs * .9, c:o.c, o:o.o, halo:false, z:3 }); else sp.push(txS(key + "t", x, y + fs * .35, cT(p), { fs, c:o.c, o:o.o, fix:true, own:true, halo:false, z:3 })); return w; }
  const L2 = (g, t1, t2) => [lookC(PR2[g][0], t1), lookC(PR2[g][1], t2)];
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX2[q.cx], { r, b:nb } = q, { n, N } = R;
    if(G.card){ const h = G.H * .92, B = { x:G.W * .02, y:G.H * .04, w:h * (q.cx === "bag" ? .95 : 1.02), h }, hid = q.find; bagS(sp, "cb", B, hid ? [...Array(n)].map(() => ({ c:"L" })) : bagOf(r, nb), q.cx, {}); const x0 = B.x + B.w + u * 2, w = G.W - x0 - 4, F = blockIn({ x:x0, y:u * .8, w, h:G.H - u * 1.4 }, N, { max:u * 1.9 }), P = crowd2(); crowdS(sp, "cc", P.map(p => Object.assign(seat(F, q.find ? (R.w.includes(p.g) ? p.j : R.k + (p.g === 1 ? p.j : p.g === 2 ? R.g[1] + p.j : R.g[1] + R.g[2] + p.j)) : p.s), { L:q.find && R.w.includes(p.g) ? L2(p.g) : [LK0, LK0] }))); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live2S(sp, b); return sp; }
    const PP = crowd2(), qb = { x:b.x + b.w * .4, y:b.y + u * 2, w:b.w * .6, h:b.h - u * 2.6 }, Q0 = blockIn(qb, N, { cols:q.C, max:u * 2.1 }), bh = Math.min(b.h * .6, b.w * .34), B0 = { x:b.x + u * .2, y:b.y + (b.h - bh) / 2, w:bh * (q.cx === "bag" ? .92 : .96), h:bh };
    if(!atS(k, "first")){
      const f = q.find, gw = f ? got(k, "which") : 1; bagS(sp, "b0", B0, f ? bagOf(r, nb).map(t => ({ c:gw > .5 ? t.c : "L" })) : bagOf(r, nb), q.cx, {}); if(f && gw < .5) sp.push(txS("bq", B0.x + B0.w / 2, B0.y - u * .5, "how many red?", { cls:"ui", fs:ft(.95), c:COL.unk, fix:true, own:true, o:1 - gw * 2 })); else sp.push(txS("bn", B0.x + B0.w / 2, B0.y - u * .5, `${r} red, ${nb} blue`, { cls:"ui", fs:ft(.95), c:COL.muted, fix:true, own:true, o:f ? gw * 2 - 1 : 1 }));
      if(f){ const F = trayP({ x:qb.x, y:b.y + u * 1.8, w:qb.w, h:b.h - u * 3.4 }, [R.k, N - R.k], ["two reds", "not two reds"], [COL.ans, COL.muted], { max:u * 1.9 }); trayS(sp, "t", F, [R.k, N - R.k], { f:["#f0fdf4", "#f8fafc"] }); const m = [0, 0]; crowdS(sp, "crowd", PP.map(p => { const i = p.g ? 1 : 0; return Object.assign(inP(F[i], m[i]++), { L:i ? [LK0, LK0] : L2(0) }); })); return sp; }
      crowdS(sp, "crowd", PP.map(p => Object.assign(seat(Q0, p.s), { L:[LK0, LK0] })), { keep:{ x0:Q0.x, x1:Q0.x + Q0.w, y0:Q0.y, y1:Q0.y + Q0.h } }); sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, cnt:true })); return sp;
    }
    const lw2 = txW("blue, then red", ft(.8), "ui"), two = R.w.length === 2, pw = 4.3, lab = (lw2 + u * .7 + (two ? u * 1.9 : 0)) / u, T = treeG(b, [[N], [R.n1, R.n0], R.g], { lab, pw, gap:clamp((b.w / u - lab - 16.5) / 2, 1.7, 3.4), minH:G.wide ? 2.6 : 3.1 }), n1 = T.node[1], W0 = waitB(T, n1[0], T.right), W1 = waitB(T, n1[1], T.right), F = [W0, W1];
    /* each number and its bag stand together, in the middle of their own half of the tree */
    const mh = Math.min(u * 5.2, b.h * .27), mw = Math.min(mh * (q.cx === "bag" ? .95 : 1), u * pw * 1.15), hu = mh + u * .35 + n1[0].h; n1.forEach((nd, i) => { const mid = b.y + b.h / 2, top = clamp((nd.top + nd.bot - hu) / 2, i ? mid + u * .3 : b.y + 1, i ? b.y + b.h - hu - 1 : mid - hu - u * .3); nd.by = i ? top + nd.h + u * .35 : top; nd.cy = i ? top + nd.h / 2 : top + hu - nd.h / 2; });
    const e1 = isS(k, "first") ? G.e : 1, g2 = got(k, "second"), g3 = got(k, "other"), sq = isS(k, "square") ? G.e : atS(k, "square") ? 1 : 0;
    if(sq > 0){ square2(sp, b, k, sq, T, PP); if(sq >= 1) return sp; }
    const fade = sq > 0 ? 1 - seg(sq, 0, .22) : 1;
    /* what is left in each group's bag */
    const bt = q.find ? isS(k, "first") ? seg(e1, .8, 1) : 1 : isS(k, "bag") ? seg(G.e, 0, .45) : atS(k, "bag") ? 1 : 0, bo = q.find ? isS(k, "first") ? seg(e1, .92, 1) : 1 : isS(k, "bag") ? seg(G.e, .55, .95) : 1;
    if(fade > 0){
      const tp = seg(e1, .42, .6), rt = T.node[0][0]; pillS(sp, "p0", rt, vs(N), { o:tp * fade });
      [0, 1].forEach(i => { const z = CL[i ? "B" : "R"]; branchS(sp, "br" + i, rt, n1[i], ease(seg(e1, .45, .75)), { c:z[0], sw:3.4, o:fade }); pillS(sp, "p1" + i, n1[i], `${i ? R.n0 : R.n1} ${z[3]}`, { c:z[1], f:z[2], o:seg(e1, .5, .8) * fade }); });
      if(bt > 0) [0, 1].forEach(i => { const nd = n1[i], B = { x:nd.x + nd.w / 2 - mw / 2, y:nd.by, w:mw, h:mh }; const L = items(r, nb).map((t, j) => { const m = j === (i ? r : 0); return m ? bo >= 1 ? Object.assign(t, { out:true }) : Object.assign(t, { o:1 - bo }) : t; }); bagS(sp, "mb" + i, B, L, q.cx, { o:bt * fade }); });
      const gg = [g2, g2, g3, g3], cr = got(k, "chances"), ce = isS(k, "chances") ? seg(G.e, .3, 1) : atS(k, "chances") ? 1 : 0;
      T.leaf.forEach((l, i) => {
        const nd = n1[i >> 1], z = CL[PR2[i][1]], win = R.w.includes(i), o = seg(gg[i], .3, .8) * fade; branchS(sp, "bs" + i, nd, l, ease(seg(gg[i], .3, .7)), { c:z[0], sw:3, o:fade }); if(o <= 0) return; const x = T.xLab, cl = win ? COL.ans : COL.ink, fr = formOf(R.p[i]) === "f" && R.p[i].d !== 1;
        if(cr < 1) sp.push(txS("lc" + i, x, l.cy + u * .12, vs(R.g[i]), { a:"start", fs:u * 1.3, c:cl, fix:true, own:true, o:o * (1 - cr) }));
        if(cr > 0) cS(sp, "lp" + i, x + (fr ? fracW(R.p[i].n, R.p[i].d, u * .9) : txW(cT(R.p[i]), u * 1.08) + u * .3) / 2, l.cy - u * .38, R.p[i], { fs:u * 1.04, c:cl, o:o * cr, bg:"none" });
        sp.push(txS("lw" + i, x, l.cy + u * .12 + (ft(.8) + u * .18) * (1 - cr) + (ft(.8) + u * .52) * cr, LB2[i], { a:"start", cls:"ui", fs:ft(.8), c:win ? COL.ans : COL.muted, fix:true, own:true, o }));
      });
      /* the chances on the branches: the red ones as soon as they are found, the rest when we say it with chances */
      const fsC = ft(1), tight = j => Math.abs(T.leaf[2 * j].cy - T.leaf[2 * j + 1].cy) * .56 < u * 2.2, at = i => { const p = midB(n1[i >> 1], T.leaf[i], tight(i >> 1) ? (i % 2 ? .78 : .36) : .56); return p; };
      const bb = q.tg === "bb", V = [[r - 1, seg(g2, .5, .9)], [nb, ce], [r, bb ? Math.max(ce, seg(g3, .5, .9)) : seg(g3, .5, .9)], [nb - 1, bb ? seg(g3, .5, .9) : ce]]; V.forEach(([v, o], i) => { if(o > 0 && v > 0){ const p = at(i); plateF(sp, "bc" + i, p[0], p[1], v, n - 1, { fs:fsC, c:CL[PR2[i][1]][1], o:o * fade }); } });
      const o1 = seg(e1, .7, 1); [[n1[0], r, "R"], [n1[1], nb, "B"]].forEach(([z, v, cc], i) => { const p = midB(rt, z, Math.abs(n1[0].cy - n1[1].cy) * .5 < fsC * 2.15 ? .74 : .5); plateF(sp, "ba" + i, p[0], p[1], v, n, { fs:fsC, c:CL[cc][1], o:o1 * fade }); });
      if(two){ const on = got(k, "other"), z = seg(on, .8, 1) * fade; if(z > 0){ const x = T.xLab + lw2 + u * .25, i = R.w[0], j = R.w[1], y0 = T.leaf[i].cy, y1 = T.leaf[j].cy; sp.push(rawS("onb", `<path d="M${f1(x)} ${f1(y0)}h${f1(u * .4)}V${f1(y1)}h${f1(-u * .4)}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-linejoin="round"/>`, { o:z, z:1 })); const ym = (y0 + y1) / 2, pt = rat(R.kq, R.K); if(cr < 1) sp.push(txS("ont", x + u * .65, ym + u * .4, vs(R.k), { a:"start", fs:u * 1.2, c:COL.ans, fix:true, own:true, o:z * (1 - cr) })); if(cr > 0) cS(sp, "onc", x + u * .6 + (formOf(pt) === "f" && pt.d !== 1 ? fracW(pt.n, pt.d, u * .86) : txW(cT(pt), u * .95) + u * .3) / 2, ym, pt, { fs:u * .95, c:COL.ans, o:z * cr, bg:"none" }); } }
    }
    if(!sq){
      crowdS(sp, "crowd", PP.map(p => {
        const top = p.g < 2, m = top ? g2 : g3, A0 = q.find ? null : seat(Q0, p.s), A1 = seat(F[top ? 0 : 1], p.w), A2 = seat(T.leaf[p.g], p.j), w1 = late(seg(e1, .42, 1), p.w, top ? R.n1 : R.n0, .35), w2 = late(seg(m, .32, 1), p.w, top ? R.n1 : R.n0, .35), P = m > 0 ? walk(A1, A2, w2) : walk(A0 || seat(Q0, p.s), A1, w1);
        P.L = L2(p.g, isS(k, "first") ? seg(e1, .16, .36) : 1, seg(m, 0, .28)); return P;
      }), { fi:[0, .14] });
      if(isS(k, "first") && e1 < .5) sp.push(txS("cap0", Q0.x + Q0.w / 2, Q0.y - u * .55, `${N} people`, { fs:u * 1.15, c:COL.line, fix:true, own:true, o:1 - seg(e1, .36, .48) }));
    }
    return sp;
  }
  /* the same people in a square; at the end the step goes flat */
  const words2 = q => { const c = CX2[q.cx]; return ["first red", "first blue", "next red"]; };
  function square2(sp, b, k, t, T, PP){
    const u = G.u, q = S.q, R = S.R, Z = stepF(b, q.C, q.D), fl = got(k, "flat"), a = rat(q.r, R.n), y1 = lerp((q.r - 1) / (R.n - 1), a.v, fl), y2 = lerp(q.r / (R.n - 1), a.v, fl), o = seg(t, .5, .85), lo = fl <= 0 ? 1 : fl < .5 ? 1 - seg(fl, 0, .25) : seg(fl, .75, 1);
    stepS(sp, Z, a.v, y1, y2, { q:[[q.r, R.n], fl < .5 ? [q.r - 1, R.n - 1] : [q.r, R.n], fl < .5 ? [q.r, R.n - 1] : [q.r, R.n]], c:["R", "B"], words:words2(q), o, so:lo });
    const po = 1 - seg(fl, 0, .3); if(po > 0){ const c1 = R.c1, r1 = q.D * (q.r - 1) / (R.n - 1), r2 = q.D * q.r / (R.n - 1), cols = [c1, c1, q.C - c1, q.C - c1], x0 = [0, 0, c1, c1], y0 = [0, r1, 0, r2]; crowdS(sp, "crowd", PP.map(p => { const cc = cols[p.g], B = { x:Z.x + (x0[p.g] + p.j % cc + .5) * Z.p, y:Z.y + (y0[p.g] + Math.floor(p.j / cc) + .5) * Z.p, h:Z.p * .86 }, P = walk(seat(T.leaf[p.g], p.j), B, late(seg(t, .08, .8), p.g * 20 + p.j, R.N + 60, .3)); P.L = L2(p.g); P.o = po; return P; })); }
  }

  /* ---------------- Explore ---------------- */
  const live2 = () => ({ r:S.q.r, b:S.q.b, m:1, mode:"keep", test:null, ch:null });
  function of2(L){ const r = L.r * L.m, n = (L.r + L.b) * L.m, kp = L.mode === "keep"; return { r, n, a:[r, n], R:kp ? [r - 1, n - 1] : [r, n], B:kp ? [r, n - 1] : [r, n], p2:kp ? rat(r * (r - 1), n * (n - 1)) : rat(r * r, n * n), gap:kp ? 1 / (n - 1) : 0 }; }
  function live2S(sp, b){ const u = G.u, L = needLive(), z = of2(L), Z = stepF(b, 10, G.wide ? 8 : 9); stepS(sp, Z, z.r / z.n, z.R[0] / z.R[1], z.B[0] / z.B[1], { q:[z.a, z.R, z.B], c:["R", "B"], words:words2(S.q) }); const X = Z.x + Z.w * z.r / z.n, Y = Z.y + Z.h * z.R[0] / z.R[1]; if(Y - Z.y > 2) sp.push(rawS("lw", `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(X - Z.x)}" height="${f1(Y - Z.y)}" fill="#bbf7d0" fill-opacity=".8" stroke="${COL.ans}" stroke-width="3.4"/>`, { z:2 })); if(X - Z.x > u * 4.4 && Y - Z.y > u * 1.5) sp.push(txS("lwt", (X + Z.x) / 2, (Y + Z.y) / 2 + u * .35, "two reds", { cls:"ui", fs:ft(.95), c:COL.ans, fix:true, own:true })); }
  const near2 = (p, v) => Math.abs(p.v - v) < 1e-9;
  const CH2 = [
    { h:"Make the step as tall as the whole square.", ok:L => { const z = of2(L); return z.gap === 1; } },
    { h:"Keep the first one, but make the step less than 1 percentage point.", ok:L => L.mode === "keep" && of2(L).gap < .01 },
    { h:"Make two reds impossible, with at least one red to take.", ok:L => near2(of2(L).p2, 0) },
    { h:"Keep the first one. Make two reds exactly 1/2.", ok:L => L.mode === "keep" && near2(of2(L).p2, .5) },
    { h:"Keep the first one. Make two reds exactly 1/3, with more than 5 to choose from.", ok:L => L.mode === "keep" && L.r + L.b > 5 && near2(of2(L).p2, 1 / 3), lvl:["b", "c"] },
    { h:"Make two reds exactly 1/4.", ok:L => near2(of2(L).p2, .25) }
  ];
  function live2Card(){
    const L = needLive(), z = of2(L), kp = L.mode === "keep", c = L.ch, done = c && c.ok(L), t = L.test, g = z.gap * 100;
    return `${stepr("lr", "Reds", L.r, L.r <= 1, L.r >= 9 || L.r + L.b >= 10)}${stepr("lb", "Blues", L.b, L.b <= 1, L.b >= 9 || L.r + L.b >= 10)}<div class="ovBtns">${chip("mode", "keep", "Keep it", kp ? " on" : "")}${chip("mode", "back", "Put it back", kp ? "" : " on")}</div><div class="ovBtns">${[1, 10, 100].map(m => chip("size", m, m === 1 ? "This size" : `${m} times`, L.m === m ? " on" : "")).join("")}</div><div class="bigN sm pq">${EQ(`P(two reds) = ${cU(z.p2.n, z.p2.d)}`)}</div><div class="vSay tst">${t ? `Of 1,000 people, <b>${vs(t.k)}</b> got two reds. Expected: ${vs(z.p2.v * 1000, 0)}.` : kp ? `${vs(z.r)} reds in ${vs(z.n)}. The step is ${isInt(g) ? "" : "about "}${g >= 1 ? vs(g, 0) : vs(g, 1)} percentage point${g >= 1 && Math.round(g) === 1 ? "" : "s"}.` : `No step: the ${CX2[S.q.cx].at} is full again each time.`} ${chip("test", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT2 = {
    lr:(L, v) => { L.r = clamp(L.r + +v, 1, Math.min(9, 10 - L.b)); L.test = null; }, lb:(L, v) => { L.b = clamp(L.b + +v, 1, Math.min(9, 10 - L.r)); L.test = null; }, mode:(L, v) => { L.mode = v; L.test = null; }, size:(L, v) => { L.m = +v; L.test = null; }, test:L => { L.test = { k:tally(1000, of2(L).p2.v) }; }, chal:L => nextCh(L, CH2)
  };

  /* ---------------- tab 3: two teams each build a bag, and the fairer one wins the round ---------------- */
  const T3 = { a:[9, 6, 7], b:[12, 8, 16, 11], c:[25, 15, 20, 16] };
  const TEAM = [["Purple", "#7c3aed", "#f5f3ff", "#ddd6fe"], ["Teal", "#0f766e", "#f0fdfa", "#99f6e4"]];
  const isCpu = () => S.set.foe === "cpu", teamN = i => i && isCpu() ? "The computer" : TEAM[i][0];
  let ID3 = 0;
  const mk3 = (T, l) => ({ tab:3, l, T, pk:[1, isCpu() ? cpu3(T) : 1], hide:[false, isCpu()], id:++ID3 });
  const match3 = (T, r) => r * (r - 1) + (T - r) * (T - r - 1), pm3 = (T, r) => rat(match3(T, r), T * (T - 1)), off3 = (T, r) => Math.abs(2 * match3(T, r) - T * (T - 1)) / (2 * T * (T - 1));
  const best3 = T => { let m = 1; for(let r = 1; r <= T / 2; r++) if(off3(T, r) < off3(T, m) - 1e-12) m = r; return m; };
  /* the computer often thinks that equal numbers must be fair */
  function cpu3(T){ const h = Math.floor(T / 2), z = best3(T), a = Math.random(); return a < .45 ? h : a < .75 ? z : clamp(z + (a < .88 ? 1 : -1), 1, T - 1); }
  function derive3(q){ const T = q.T, K = T * (T - 1), M = q.pk.map(r => match3(T, r)), off = q.pk.map(r => off3(T, r)), z = best3(T); return { T, K, M, off, p:q.pk.map(r => pm3(T, r)), best:z, win:Math.abs(off[0] - off[1]) < 1e-12 ? -1 : off[0] < off[1] ? 0 : 1 }; }
  const bagW = (r, b) => `${r} red, ${b} blue`, pts = v => { const x = v * 100, t = vs(x, 1); return `${t} percentage point${t === "1" ? "" : "s"}`; }, p1c = p => { const v = p.v * 100; return `${isInt(v * 10) ? "" : "about "}${vs(v, 1)}%`; };
  const SCORE = new Map(), rounds3 = () => SCORE.size + (SCORE.has(S.q.id) ? 0 : 1);
  function bank3(){ const w = S.R.win; SCORE.set(S.q.id, w < 0 ? [1, 1] : w ? [0, 1] : [1, 0]); }
  const totals3 = () => { const now = S.R.win < 0 ? [1, 1] : S.R.win ? [0, 1] : [1, 0]; return [0, 1].map(i => [...SCORE.entries()].reduce((a, [k, v]) => a + (k === S.q.id ? 0 : v[i]), now[i])); };

  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { T, K, M } = R, [r1, r2] = q.pk, b1 = T - r1, b2 = T - r2, z = R.best, zb = T - z, eqR = Math.floor(T / 2), exact = off3(T, z) === 0, m0 = T === 25 ? 3 : 2, TR = m => `${m * (m - 1) / 2} and ${m * (m + 1) / 2}`, L4 = TR(m0 + 3), hi = (m0 + 3) * (m0 + 4) / 2, lo = hi - m0 - 3;
    add("set", "Build your bag", `Use ${T} counters. A fair game wins half the time, so aim for a match 1 time in 2.`, { dur:900, side:setCard3, sideKey:"set", hands:true });
    add("open", "Open the stalls", "100 people play each game. They take two counters and keep them.", { dur:3800, say:() => { const d = day3(); return `Matches: ${d[0].k} of 100 for ${TEAM[0][0]}, and ${d[1].k} of 100 for ${teamN(1) === TEAM[1][0] ? TEAM[1][0] : "the computer"}. That is partly luck, so now find the exact chance.`; } });
    const w3 = i => { const p = R.p[i]; return LINE(`${TEAM[i][0]}: P(match) = ${cU(M[i], K)}${ends10(p) && S.set.form !== "f" ? "" : ` ${isInt(p.v * 1000) ? "=" : "≈"} ${vs(p.v * 100, 1)}%`}`, { gate:"exact" }); };
    add("exact", "The exact chance", `${TEAM[0][0]}’s bag has ${plural(r1, "red")} and ${plural(b1, "blue")}: ${T} × ${T - 1} = ${vs(K)} outcomes.`, { dur:1200, ask:askN(`How many of the ${vs(K)} outcomes are a match?`, [[M[0], Yes(`${EQ(`${r1} × ${r1 - 1} + ${b1} × ${b1 - 1} <wbr>= ${M[0]}`)}: two reds, or two blues.`)], [r1 * r1 + b1 * b1, "That counts the same counter twice. They keep the first one."], [2 * r1 * b1, "Those are the ones that don’t match."], [Math.max(r1 * (r1 - 1), b1 * (b1 - 1)), `That is only one colour. Two ${b1 >= r1 ? "reds" : "blues"} match too.`], [K / 2, "That is half of them. Count the matches in this bag."]]), w:[w3(0), w3(1)] });
    const nb = [eqR, z > 1 ? z - 1 : z + 1, z + 1, z - 2].filter((v, i, a) => v > 0 && v < T && v !== z && v !== T - z && a.indexOf(v) === i && Math.abs(off3(T, v) - off3(T, z)) > 1e-9).slice(0, 2);
    add("curve", "Every bag", `Each dot is one bag of ${T}. The line across is a fair game.`, { dur:1900, ask:askD(`Which bag of ${T} is the fairest?`, [[`${z} and ${zb}`, Yes(`it matches ${p1c(pm3(T, z))} of the time${exact ? ": exactly fair." : ", the closest you can get."}`)]].concat(nb.map(v => [`${v} and ${T - v}`, v === eqR ? `Equal numbers look fair, but a match is only ${p1c(pm3(T, v))}. You keep one, so its colour is one short.` : `That bag matches ${p1c(pm3(T, v))} of the time. Look for the dot nearest the line.`]))), w:[LINE(`Fairest: ${z} and ${zb}, ${p1c(pm3(T, z))}`, { gate:"curve", ans:true })] });
    add("score", "Who is nearer?", "", { dur:1200, tipNow:() => S.R.win < 0 ? "The two bags are the same distance from fair, so both teams get a point." : `${cap(teamN(S.R.win))} ${S.R.win && isCpu() ? "is" : "is"} nearer to a half, so ${S.R.win && isCpu() ? "it" : TEAM[S.R.win][0]} gets the point.`, tip:"The two bags are the same distance from fair, so both teams get a point.", side:score3, sideKey:"score", w:[SENT(R.win < 0 ? "A tie: a point each." : `${TEAM[R.win][0]} was nearer to a half.`)] });
    add("pattern", "Bags that are exactly fair", "Only some totals can be exactly fair. Look at the reds, then at the blues.", { dur:2200, ask:askD(`${TR(m0)}, then ${TR(m0 + 1)}, then ${TR(m0 + 2)}. What comes next?`, [[L4, Yes(`the blues go up by ${m0 + 1}, then ${m0 + 2}, then ${m0 + 3}. These are the triangular numbers.`)], [`${lo} and ${hi - 1}`, `The blues went up by ${m0 + 1}, then by ${m0 + 2}. How much comes next?`], [`${lo - 1} and ${hi - 2}`, "The blues of one bag are the reds of the next one."]]), w:[SENT("A bag can only be exactly fair when its total is a square number: 4, 9, 16, 25 and so on.", { gate:"pattern" })] });
    if(q.l === "c") add("why", "Why a square number?", `A fair bag has as many matches as differences. That works out as (${LV("b")} − ${LV("r")})² = ${LV("r")} + ${LV("b")}.`, { dur:900, ask:askD("Which bag fits this rule?", T === 25 ? [["21 and 28", Yes("the difference is 7, and 7² = 49 = 21 + 28.")], ["20 and 29", "The difference is 9, and 9² = 81. The total is 49."], ["24 and 25", "The difference is 1, and 1² = 1. The total is 49."]] : [["15 and 21", Yes("the difference is 6, and 6² = 36 = 15 + 21.")], ["12 and 24", "The difference is 12, and 12² = 144. The total is 36."], ["18 and 18", "The difference is 0, and 0² = 0. The total is 36."]]), w:[LINE(`${LV("r")}(${LV("r")} − 1) + ${LV("b")}(${LV("b")} − 1) = 2${LV("r")}${LV("b")}`, { gate:"why" }), LINE(`(${LV("b")} − ${LV("r")})² = ${LV("r")} + ${LV("b")}`, { gate:"why", ans:true })] });
    add("live", "Explore", "Change the bag. Click a dot, or use − and +.", liveD());
  }

  /* ---------------- the cards ---------------- */
  function setCard3(){
    const q = S.q; return [0, 1].map(i => { const cpu = i && isCpu(), h = q.hide[i], r = q.pk[i]; return `<div class="bid t${i}"><div class="bh"><b style="color:${TEAM[i][1]}">${cap(teamN(i))}</b>${cpu ? "" : `<button type="button" class="ovChip" data-act="hide" data-v="${i}">${h ? "Show" : "Hide"}</button>`}</div>${cpu ? `<small>Its bag is ready, and hidden.</small>` : h ? `<small>Ready, and hidden.</small>` : `${stepr("red" + i, "Reds", r, r <= 1, r >= q.T - 1)}<small>${q.T - r} blue${q.T - r === 1 ? "" : "s"} to make ${q.T}</small>`}</div>`; }).join("") + vsay("The fairer game wins the point, even if the other one gets lucky.", "ask");
  }
  function score3(){ const t = totals3(), n = rounds3(), lead = t[0] === t[1] ? "It is level." : `${cap(teamN(t[0] > t[1] ? 0 : 1))} is in front.`; return `<div class="vHead">${n === 1 ? "After 1 round" : `After ${n} rounds`}</div>${tiles([tile(TEAM[0][0], `<span style="color:${TEAM[0][1]}">${t[0]}</span>`), tile(isCpu() ? "Computer" : TEAM[1][0], `<span style="color:${TEAM[1][1]}">${t[1]}</span>`)])}<div class="ovBtns">${chip("again3", 1, "Next round", " go")}${chip("wipe", 1, "Start the scores again")}</div>${vsay(lead, "ask")}`; }
  /* what happened to 100 people at each stall, once for these two bags */
  function day3(){ const R = S.R; if(!R.day) R.day = S.q.pk.map(r => { const T = S.q.T, P = [...Array(100)].map(() => { const a = Math.floor(luck() * T); let b = Math.floor(luck() * (T - 1)); if(b >= a) b++; return [a < r ? "R" : "B", b < r ? "R" : "B"]; }); return { P, k:P.filter(z => z[0] === z[1]).length }; }); return R.day; }

  /* ---------------- the pictures ---------------- */
  const pileOf = (T, r) => bagOf(r, T - r), blankOf = T => [...Array(T)].map(() => ({ c:"L" }));
  function teamHead(sp, i, x, w, y, o){ sp.push(txS("th" + i, x + w / 2, y, cap(teamN(i)), { cls:"ui", fs:G.u * 1.1, c:TEAM[i][1], fix:true, own:true, o })); }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R, T = q.T;
    if(G.card){ [0, 1].forEach(i => { const h = G.H * .84, w = h * .95, B = { x:G.W * (i ? .7 : .3) - w / 2, y:G.H * .02, w, h }; bagS(sp, "cb" + i, B, blankOf(T), "bag", {}); sp.push(txS("cn" + i, B.x + w / 2, G.H * .99, cap(teamN(i)), { cls:"ui", fs:u, c:TEAM[i][1], fix:true, own:true })); }); sp.push(txS("cv", G.W / 2, G.H * .52, "or", { cls:"ui", fs:u, c:COL.muted, fix:true, own:true })); return sp; }
    const b = roomK(k), id = idAt(k), gap = u * 1.6, w = (b.w - gap) / 2, X = i => b.x + i * (w + gap);
    if(id === "set"){ [0, 1].forEach(i => { const h = Math.min(b.h - u * 4.4, w * .95), B = { x:X(i) + (w - h * .95) / 2, y:b.y + u * 2 + (b.h - u * 4.4 - h) / 2, w:h * .95, h }, hid = q.hide[i]; teamHead(sp, i, X(i), w, B.y - u * .8); bagS(sp, "sb" + i, B, hid ? blankOf(T) : pileOf(T, q.pk[i]), "bag", {}); sp.push(txS("sn" + i, X(i) + w / 2, B.y + h + u * 1.5, hid ? "hidden" : bagW(q.pk[i], T - q.pk[i]), { cls:"ui", fs:ft(1), c:COL.muted, fix:true, own:true, cnt:true })); }); return sp; }
    if(id === "open"){ open3S(sp, b, X, w, G.e); return sp; }
    if(id === "curve" || id === "live"){ curve3S(sp, b, k, id === "live"); return sp; }
    if(id === "pattern" || id === "why"){ pat3S(sp, b, k, id); return sp; }
    bars3S(sp, b, k); return sp;
  }
  function open3S(sp, b, X, w, e){
    const u = G.u, q = S.q, T = q.T, D = day3(), zh = b.h * .44, cap_ = Math.min(100, Math.max(70, ...D.map(d => Math.max(d.k, 100 - d.k)))); let g = "";
    [0, 1].forEach(i => {
      const x = X(i), F = trayP({ x, y:b.y + zh + u * 1.8, w, h:b.h - zh - u * 3.3 }, [cap_, cap_], ["match", "different"], [COL.ans, COL.muted], { k:2.12, max:u * 1.5, g:.5 }), bw = Math.min((zh - u * 1.5) * .95, w * .5), bh = Math.min(zh - u * 1.5, bw * 1.2), B = { x:x + u * .2, y:b.y + u * 1.4 + (zh - u * 1.5 - bh) / 2, w:bw, h:bh }, r = q.pk[i], cn = [0, 0], n = [0, 0]; sp.push(txS("oh" + i, x + w / 2, b.y + u * .9, cap(teamN(i)), { cls:"ui", fs:u * 1.05, c:TEAM[i][1], fix:true, own:true })); bagS(sp, "ob" + i, B, pileOf(T, r), "bag", {});
      sp.push(txS("ow" + i, x + bw + (w - bw) / 2 + u * .2, B.y + bh * .52, `${r} red`, { cls:"ui", fs:ft(1), c:CL.R[1], fix:true, own:true }), txS("ov" + i, x + bw + (w - bw) / 2 + u * .2, B.y + bh * .52 + u * 1.5, `${T - r} blue`, { cls:"ui", fs:ft(1), c:CL.B[1], fix:true, own:true }));
      D[i].P.forEach((z, j) => { const m = z[0] === z[1] ? 0 : 1, at = inP(F[m], cn[m]++), t = seg(e, j / 100 * .8, j / 100 * .8 + .18); if(t <= 0) return; if(t >= 1) n[m]++; const s = ease(t), p = lerp2([B.x + bw * .5, B.y + bh * .1], [at.x, at.y], s); g += tokH("bag", { x:p[0], y:p[1] - Math.sin(s * Math.PI) * u * 1.4, h:at.h }, { c:z[0] }, { c:z[1] }, !m); }); trayS(sp, "ot" + i, F, n, { f:["#f0fdf4", "#f8fafc"] });
    });
    sp.push(rawS("op", g, { z:3 }));
  }
  /* each bag as a bar of all its outcomes: matches from the left, with the half marked */
  function bars3S(sp, b, k){
    const u = G.u, q = S.q, R = S.R, T = q.T, g = got(k, "exact"), sc = isS(k, "score") ? G.e : atS(k, "score") ? 1 : 0, rh = b.h / 2, bh = Math.min(u * 3, rh * .3), bs = Math.min(rh * .62, b.w * .2);
    [0, 1].forEach(i => {
      const y0 = b.y + i * rh, B = { x:b.x + u * .2, y:y0 + u * 1.9, w:bs * .95, h:bs }, x = b.x + bs + u * 1.6, w = b.w - bs - u * 2.2, y = B.y + bs * .5 - bh * .35, r = q.pk[i], M = R.M[i], f = M / R.K, X = x + w * f, on = ease(g), h = x + w / 2; sp.push(txS("bh" + i, b.x + u * .2, y0 + u * 1.15, `${cap(teamN(i))}: ${bagW(r, T - r)}`, { a:"start", cls:"ui", fs:ft(1), c:TEAM[i][1], fix:true, own:true })); bagS(sp, "bb" + i, B, pileOf(T, r), "bag", {});
      sp.push(rawS("br" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(bh)}" rx="5" fill="#fff" stroke="${COL.line}" stroke-width="2.2"/>${on > 0 ? `<rect x="${f1(x + 1.2)}" y="${f1(y + 1.2)}" width="${f1(Math.max(0, w * f * on - 1.2))}" height="${f1(bh - 2.4)}" fill="#86efac"/><line x1="${f1(x + w * f * on)}" y1="${f1(y)}" x2="${f1(x + w * f * on)}" y2="${f1(y + bh)}" stroke="${COL.ans}" stroke-width="3"/>` : ""}<line x1="${f1(h)}" y1="${f1(y - u * .7)}" x2="${f1(h)}" y2="${f1(y + bh + u * .45)}" stroke="${COL.unk}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:1 })); sp.push(txS("bf" + i, h, y - u * .95, "fair: a half", { cls:"ui", fs:ft(.85), c:COL.unk, fix:true, own:true }));
      const o = seg(g, .6, 1); if(o > 0){ const t1 = `${vs(M)} match`, t2 = `${vs(R.K - M)} different`, y1 = y + bh / 2 + u * .35; if(txW(t1, ft(.95), "ui") < Math.min(w * f, w / 2) - u * .6) sp.push(txS("b1" + i, x + Math.min(w * f, w / 2) / 2, y1, t1, { cls:"ui", fs:ft(.95), c:"#14532d", fix:true, own:true, halo:false, o })); if(txW(t2, ft(.95), "ui") < w * (1 - f) - u) sp.push(txS("b2" + i, X + (x + w - X) / 2, y1, t2, { cls:"ui", fs:ft(.95), c:COL.muted, fix:true, own:true, halo:false, o })); }
      if(sc > 0){ const gx = Math.abs(X - h), y2 = y + bh + u * .95, os = seg(sc, .2, .7), tx = R.off[i] === 0 ? "exactly fair" : `${pts(R.off[i])} away`, win = R.win < 0 || R.win === i; if(gx > 1) sp.push(rawS("bg" + i, `<path d="M${f1(Math.min(X, h))} ${f1(y2 - 6)}v6H${f1(Math.max(X, h))}v-6" fill="none" stroke="${win ? COL.ans : COL.ink}" stroke-width="2.6"/>`, { z:2, o:os })); const tw = txW(tx, ft(.95), "ui"), cx = clamp((X + h) / 2, x + tw / 2, x + w - tw / 2); sp.push(txS("bt" + i, cx, y2 + u * 1.25, tx, { cls:"ui", fs:ft(.95), c:win ? COL.ans : COL.ink, fix:true, own:true, o:os })); if(win) sp.push(rawS("bw" + i, `<g transform="translate(${f1(x + w - u * .9)} ${f1(y - u * 1.15)})"><circle r="${f1(u * .85)}" fill="${COL.ans}"/><path d="M${f1(-u * .38)} 0l${f1(u * .28)} ${f1(u * .3)}l${f1(u * .5)} ${f1(-u * .56)}" fill="none" stroke="#fff" stroke-width="${f1(u * .2)}" stroke-linecap="round" stroke-linejoin="round"/></g>`, { z:3, o:seg(sc, .7, 1) })); }
    });
  }
  /* the chance of a match for every number of reds */
  function curveF(b, T){ const u = G.u, x = b.x + u * 3.6, w = b.w - u * 4.6, y = b.y + b.h - u * 3, h = b.h - u * 4.6; return { T, x, w, y, h, X:r => x + w * r / T, Y:p => y - h * p }; }
  function axes3(sp, F){ const u = G.u; let s = "", L = [], M = []; [0, .25, .5, .75, 1].forEach(v => { s += `<line x1="${f1(F.x)}" y1="${f1(F.Y(v))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(v))}" stroke="${v === .5 ? COL.unk : "#e2e8f0"}" stroke-width="${v === .5 ? 3 : 1.4}"${v === .5 ? ` stroke-dasharray="8 5"` : ""}/>`; L.push({ x:F.x - u * .5, y:F.Y(v) + u * .3, h:S.set.form === "d" ? vs(v) : `${v * 100}%`, a:"end" }); }); const st = F.T > 24 ? 5 : F.T > 12 ? 2 : 1; for(let r = 0; r <= F.T; r += st) M.push({ x:F.X(r), y:F.y + u * 1.25, h:String(r), a:"middle" }); s += `<path d="M${f1(F.x)} ${f1(F.y - F.h)}V${f1(F.y)}H${f1(F.x + F.w)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>`; sp.push(rawS("ax", s, { z:0 }), { t:"nums", k:"axl", list:L, fs:u * .82, o:1, z:1 }, { t:"nums", k:"axm", list:M, fs:u * .82, o:1, z:1 }, txS("axr", F.x + F.w / 2, F.y + u * 2.65, `reds in a bag of ${F.T}`, { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("axy", F.x, F.y - F.h - u * .7, "chance of a match", { a:"start", cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true })); }
  function curve3S(sp, b, k, lv){
    const u = G.u, q = S.q, R = S.R, L = lv ? needLive() : null, T = lv ? L.T : q.T, F = curveF(b, T), back = lv && L.mode === "back", P = r => back ? (r * r + (T - r) * (T - r)) / (T * T) : pm3(T, r).v, e = isS(k, "curve") ? G.e : 1, g = lv ? 0 : got(k, "curve"), rr = Math.min(u * .42, F.w / T * .3); axes3(sp, F); if(lv) G.cur3 = F; let s = "", d = ""; for(let r = 0; r <= T; r++){ d += `${r ? "L" : "M"}${f1(F.X(r))} ${f1(F.Y(P(r)))}`; const o = seg(e, r / T * .7, r / T * .7 + .2); if(o > 0) s += `<circle cx="${f1(F.X(r))}" cy="${f1(F.Y(P(r)))}" r="${f1(rr * (o < 1 ? 1.4 - .4 * o : 1))}" fill="#475569" opacity="${o.toFixed(2)}"/>`; }
    sp.push(rawS("cd", `<path d="${d}" fill="none" stroke="#cbd5e1" stroke-width="2" opacity="${seg(e, .5, 1).toFixed(2)}"/>${s}`, { z:1 }));
    const mark = (key, r, c, t, o, up) => { const x = F.X(r), y = F.Y(P(r)), tw = txW(t, ft(.92), "ui"), high = up && y - u * 1.9 < F.y - F.h; if(high) up = false; const cx = clamp(high ? r < T / 2 ? x + tw / 2 + u * .6 : x - tw / 2 - u * .6 : x, F.x + tw / 2 + 3, F.x + F.w - tw / 2 - 2); sp.push(rawS(key, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr + u * .3)}" fill="none" stroke="${c}" stroke-width="3.6"/>`, { z:3, o }), txS(key + "t", cx, y + (high ? u * .35 : up ? -u * 1.1 : u * 1.75), t, { cls:"ui", fs:ft(.92), c, fix:true, own:true, o, cnt:true })); };
    if(lv){ const p = P(L.r); mark("me", L.r, COL.start, bagW(L.r, T - L.r), 1, p > .5 || back); return; }
    const o = seg(e, .8, 1), same = q.pk[0] === q.pk[1], [y1, y2] = q.pk.map(P); if(same) mark("m0", q.pk[0], COL.line, "both teams", o * (1 - seg(g, 0, .4) * (q.pk[0] === R.best || q.pk[0] === T - R.best ? 1 : 0)), y1 > .5);
    else { const near = Math.abs(F.X(q.pk[0]) - F.X(q.pk[1])) < u * 5; [0, 1].forEach(i => { const up = near ? (q.pk[i] < q.pk[1 - i] ? [y1, y2][i] >= [y1, y2][1 - i] : [y1, y2][i] > [y1, y2][1 - i]) : [y1, y2][i] > .5; mark("m" + i, q.pk[i], TEAM[i][1], i && isCpu() ? "computer" : TEAM[i][0], o, up); }); }
    if(g > 0){ let s2 = ""; [R.best, T - R.best].forEach(r => { s2 += `<circle cx="${f1(F.X(r))}" cy="${f1(F.Y(P(r)))}" r="${f1((rr + u * .05) * g)}" fill="#22c55e" stroke="${COL.ans}" stroke-width="2.6"/>`; }); sp.push(rawS("bst", s2, { z:4 })); }
  }
  /* a red triangle and a blue one, one row bigger, make a square */
  function pat3S(sp, b, k, id){
    const u = G.u, g = got(k, "pattern"), e = isS(k, "pattern") ? G.e : 1, n = S.q.T === 25 ? [3, 4, 5, 6] : [2, 3, 4, 5], tot = n.reduce((a, v) => a + v, 0) + 3 * 1.6 + 1.6, big = n[3], p = Math.min(b.w / tot, (b.h - u * 6) / big), W = tot * p, y1 = b.y + (b.h - big * p - u * 3.4) / 2 + big * p + u * .4; let x = b.x + (b.w - W) / 2 + p, s = "";
    n.forEach((m, i) => { const hid = i === 3 ? 1 - g : 0, o = seg(e, i * .2, i * .2 + .4), R_ = m * (m - 1) / 2; if(o > 0) for(let r = 0; r < m; r++) for(let c = 0; c < m; c++){ const red = c > r, cx = x + (c + .5) * p, cy = y1 - m * p + (r + .5) * p; s += hid > .5 ? counterH(cx, cy, p * .94, "L", null, o * .75) : counterH(cx, cy, p * .94, red ? "R" : "B", null, o); }
      const cx = x + m * p / 2; sp.push(txS("pn" + i, cx, y1 + u * 1.5, hid > .5 ? "? and ?" : `${R_} and ${m * m - R_}`, { cls:"ui", fs:Math.min(ft(1.05), (m + 1.2) * p / 5.4), c:hid > .5 ? COL.unk : COL.ink, fix:true, own:true, o })); if(g > 0 || id === "why") sp.push(txS("pt" + i, cx, y1 + u * 2.95, `${m} × ${m} = ${m * m}`, { fs:Math.min(ft(1.05), (m + 1.2) * p / 5), c:COL.times, fix:true, own:true, o:id === "why" ? 1 : seg(g, .5, 1) })); x += (m + 1.6) * p; });
    sp.push(rawS("ps", s, { z:1 }));
  }

  /* ---------------- Explore ---------------- */
  const live3 = () => ({ T:S.q.T, r:Math.floor(S.q.T / 2), mode:"keep", ch:null });
  const p3L = L => L.mode === "back" ? rat(L.r * L.r + (L.T - L.r) * (L.T - L.r), L.T * L.T) : pm3(L.T, L.r), kp3 = L => L.mode === "keep";
  const CH3 = [
    { h:"Keep the first one. Find an exactly fair bag with 36 counters.", ok:L => kp3(L) && L.T === 36 && p3L(L).v === .5 },
    { h:"Put the first one back. Find an exactly fair bag.", ok:L => !kp3(L) && p3L(L).v === .5 },
    { h:"Keep the first one. Make a match exactly 1/3 likely.", ok:L => kp3(L) && Math.abs(p3L(L).v - 1 / 3) < 1e-9 },
    { h:"Put the first one back. Try to make a match less likely than 1/2. How low can you go?", ok:L => !kp3(L) && p3L(L).v === .5 && L.T > 9 },
    { h:"Keep the first one. Find a bag of 30 to 40 counters within 1 percentage point of fair, but not exact.", ok:L => kp3(L) && L.T >= 30 && p3L(L).v !== .5 && Math.abs(p3L(L).v - .5) <= .01 },
    { h:"Keep the first one. Find an exactly fair bag with fewer than 9 counters.", ok:L => kp3(L) && L.T < 9 && p3L(L).v === .5 }
  ];
  function live3Card(){
    const L = needLive(), p = p3L(L), d = kp3(L) ? L.T * (L.T - 1) : L.T * L.T, n = Math.round(p.v * d), c = L.ch, done = c && c.ok(L), off = Math.abs(p.v - .5);
    return `${stepr("lT", "Counters", L.T, L.T <= 2, L.T >= 40)}${stepr("lr", "Reds", L.r, L.r <= 0, L.r >= L.T)}<div class="ovBtns">${chip("mode", "keep", "Keep it", kp3(L) ? " on" : "")}${chip("mode", "back", "Put it back", kp3(L) ? "" : " on")}</div><div class="bigN sm pq">${EQ(`P(match) = ${cU(n, d)}`)}</div><div class="vSay">${off === 0 ? "Exactly fair." : `${cap(p1c(p))}: ${pts(off)} from fair.`}</div>${chalB(L, c && c.h, done)}`;
  }
  const again3 = f => (L, v) => { f(S.q, +v); return "again"; };
  const ACT3 = {
    red0:again3((q, d) => { q.pk[0] = clamp(q.pk[0] + d, 1, q.T - 1); }), red1:again3((q, d) => { q.pk[1] = clamp(q.pk[1] + d, 1, q.T - 1); }), hide:again3((q, i) => { q.hide[i] = !q.hide[i]; }),
    again3:() => { newQ(); return "new"; }, wipe:() => { SCORE.clear(); }, lT:(L, v) => { L.T = clamp(L.T + +v, 2, 40); L.r = Math.min(L.r, L.T); }, lr:(L, v) => { L.r = clamp(L.r + +v, 0, L.T); }, mode:(L, v) => { L.mode = v; }, chal:L => nextCh(L, CH3)
  };
  const HAND3 = { at:p => { const F = G.cur3; if(curId() !== "live" || !F) return null; const r = Math.round((p[0] - F.x) / F.w * F.T); return r >= 0 && r <= F.T && p[1] > F.y - F.h - G.u && p[1] < F.y + G.u * 1.8 && p[0] > F.x - G.u && p[0] < F.x + F.w + G.u ? { r, drag:false } : null; }, down:(z, L) => { L.r = z.r; return true; }, move:(p, D, L) => { const F = G.cur3; if(F) L.r = clamp(Math.round((p[0] - F.x) / F.w * F.T), 0, F.T); } };

  /* ---------------- tab 4: does your place in the line matter? ---------------- */
  /* one prize: [envelopes, 1, how many lines of people] · more than one: [envelopes, prizes, how many lines across and down the square] */
  const Q4 = {
    a:[[5, 1, 100], [4, 1, 80], [6, 1, 120], [3, 1, 60]],
    b:[[4, 2, 8, 6], [5, 1, 100], [6, 2, 6, 5], [5, 2, 10, 4], [10, 1, 100], [6, 3, 6, 5]],
    c:[[5, 2, 10, 4], [6, 3, 6, 5], [8, 2, 8, 7], [5, 3, 10, 4], [10, 3, 10, 9]]
  };
  const mk4 = (z, l) => ({ tab:4, l, n:z[0], w:z[1], C:z[2], D:z[3] || 0 });
  const ORD4 = i => i < 20 ? ["1st", "2nd", "3rd"][i] || `${i + 1}th` : `${i + 1}`, PL4 = i => ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"][i];
  function derive4(q){
    const { n, w, C, D } = q, one = w === 1, N = one ? C : C * D, each = N * w / n, r0 = N - each, a = one ? 0 : each * (w - 1) / (n - 1), b = r0 * w / (n - 1); return { n, w, one, N, each, miss:r0, a, b, K:n * (n - 1), p:rat(w, n) };
  }
  const lines = n => `${vs(n)} line${n === 1 ? "" : "s"}`;

  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { n, w, N, each, miss, a, b, K } = R, pz = w === 1 ? "a prize" : `${w} prizes`, P = cU(w, n), words = { f:"the first place", l:"the last place", z:"it doesn’t matter" };
    add("call", "Call it", `${n} people, ${n} envelopes, ${w === 1 ? "1 prize" : `${w} prizes`}. Nobody looks until everyone has one.`, { dur:900, ask:{ q:"You want to win. Which place in the line is best?", opts:[["f", "First"], ["l", "Last"], ["z", "It doesn’t matter"]], ok:"z", hold:true, keep:true } });
    add("play", "Try it", "Hand them out once, then ten more lines at a time.", { dur:900, side:playCard4, sideKey:"play", hands:true, w:[SENT(() => { const t = tallyL4(); return t.n ? `Out of ${lines(t.n)}: 1st won ${t.c[0]}, 2nd won ${t.c[1]}, last won ${t.c[n - 1]}.` : "We didn’t try it ourselves."; }, { live:true })] });
    if(R.one){
      add("first", "The first person", `Now ${N} lines, as we would expect. Green: the first person wins.`, { dur:2400, say:`${P} of ${N} is ${each}. In the other ${miss} lines, the prize is still there.`, w:[LINE(`${P} of ${N} = ${NUM(each)}`)] });
      add("second", "The second person", `Look only at the ${miss} lines where the prize is still there.`, { dur:900, ask:askN(`In these ${miss} lines, ${n - 1} envelopes are left. In how many does the second person win?`, [[each, Yes(`${cU(1, n - 1)} of ${miss} is ${each}. A bigger share, of fewer lines.`)], isInt(miss / n) ? [miss / n, `That is ${P} of ${miss}. Only ${n - 1} envelopes are left.`] : 0, isInt(N / (n - 1)) ? [N / (n - 1), `That is ${cU(1, n - 1)} of all ${N}. Take it of the ${miss} lines.`] : 0, [miss / 2, `That would be a chance of 1/2. There are ${n - 1} envelopes left.`], [miss - each, "Those are the lines where the second person doesn’t win."], [miss, "Then the second person would always win. Some of these envelopes are empty."]].filter(z => z && isInt(z[0]))), w:[LINE(`${cU(1, n - 1)} of ${miss} = ${NUM(each)}`, { gate:"second", ans:true })] });
      add("rest", "The rest of the line", "The share gets bigger while the number of lines gets smaller.", { dur:3600, back:calledBack("call", words, "z"), tipNow:() => `The share gets bigger while the number of lines gets smaller.${told("rest") ? verdict("call", words, "z") : ""}`, tip:"The share gets bigger while the number of lines gets smaller. You said the first place. Look again.", ask:askD("In how many lines does the last person win?", [[`${each}, like everyone else`, Yes(`in ${each} lines nobody has won yet, and the last envelope must be the prize.`)], [`Fewer than ${each}`, "By then the prize has often gone. But when it hasn’t, the last person is certain to win."], [`More than ${each}`, `They are certain to win, but only in the ${each} lines that are left.`]]), w:[LINE(`${n > 3 ? `${cU(1, n - 2)} of ${N - 2 * each} = ${NUM(each)}, and so on` : `1 of 1, in ${NUM(each)} lines`}`, { gate:"rest" })] });
      add("chances", "Say it with chances", "The second person can only win if the first person doesn’t.", { dur:900, ask:askD("Nobody has looked yet. What is the chance that the second person wins?", [[EQ(`${cU(n - 1, n)} × ${cU(1, n - 1)} <wbr>= ${P}`), Yes("the first person misses, then the second wins: a share of a share.")], [EQ(cU(1, n - 1)), `That is only in the lines where the first person missed. That happens ${cU(n - 1, n)} of the time.`], [EQ(`${P} × ${cU(1, n - 1)} <wbr>= ${cU(1, K)}`), "That needs the first person to win too. There is only one prize."]]), w:[LINE(`P(1st) = ${P}`, { gate:"chances" }), LINE(`P(2nd) = ${cU(n - 1, n)} × ${cU(1, n - 1)} = ${P}`, { gate:"chances", ans:true })].concat(n > 3 ? [LINE(`P(3rd) = ${cU(n - 1, n)} × ${cU(n - 2, n - 1)} × ${cU(1, n - 2)} = ${P}`, { gate:"chances" })] : []) });
    } else {
      add("first", "The first person", `Now ${N} lines, as we would expect. The left half of each square is the first person.`, { dur:2400, say:`${P} of ${N} is ${each}. In those lines the first person wins.`, w:[LINE(`${P} of ${N} = ${NUM(each)} lines`)] });
      add("second", "After a win", `One prize has gone: ${w - 1} left in ${n - 1} envelopes.`, { dur:900, ask:askN(`In these ${each} lines the first person won. In how many does the second person win too?`, [[a, Yes(`${cU(w - 1, n - 1)} of ${each} is ${a}.`)], isInt(each * w / (n - 1)) ? [each * w / (n - 1), `That is ${cU(w, n - 1)}. The first person has one of the prizes.`] : 0, [each - a, "Those are the lines where the second person doesn’t win."], [each, "Then the second person would always win after the first."], isInt(each * w / n) ? [each * w / n, `One envelope and one prize have gone, so it is ${cU(w - 1, n - 1)}.`] : 0].filter(Boolean)), w:[LINE(`${cU(w - 1, n - 1)} of ${each} = ${NUM(a)}`, { gate:"second" })] });
      add("other", "After no win", w === n - 1 ? "Every envelope left has a prize." : `${w === 2 ? "Both" : `All ${w}`} prizes are still there, in ${n - 1} envelopes.`, { dur:900, ask:askN(`In the other ${miss} lines the first person didn’t win. In how many does the second person win?`, [[b, Yes(`${cU(w, n - 1)} of ${miss} is ${b}.`)], isInt(miss * (w - 1) / (n - 1)) ? [miss * (w - 1) / (n - 1), `That is the share after a win. Here ${w === 2 ? "both" : `all ${w}`} prizes are left.`] : 0, [miss - b, "Those are the lines where the second person doesn’t win."], [miss, "Then the second person would always win."], [a, "That was after a win. There are more prizes left here."]].filter(Boolean)), w:[LINE(`${cU(w, n - 1)} of ${miss} = ${NUM(b)}`, { gate:"other" })] });
      add("level", "Put the groups together", "", { dur:900, back:calledBack("call", words, "z"), tipNow:() => told("level") ? `The step levels out at ${P}, the same as the first person.${verdict("call", words, "z")}` : "Count every line where the second person wins.", tip:"The step levels out at 3/10, the same as the first person. You said the first place. Look again.", ask:askN(`In how many of the ${N} lines does the second person win?`, [[each, Yes(`${a} + ${b} = ${each}, the same as the first person.`)], [b, `That misses the ${a} lines where they both win.`], [a, `That misses the ${b} lines where only the second person wins.`], [each + a, "Count each line once."]], null, { ms:2600 }), w:[LINE(`${a} + ${b} = ${NUM(each)}`, { gate:"level", ans:true })] });
      add("chances", "Say it with chances", "Multiply along each way to win. Then add the two ways.", { dur:900, ask:askD("Nobody has looked yet. What is the chance that the second person wins?", [[EQ(`${cU(w * (w - 1), K)} + ${cU((n - w) * w, K)} <wbr>= ${cU(w * (n - 1), K)}`), Yes(`both win, or only the second wins. That is ${P}.`)], [EQ(cU((n - w) * w, K)), "That misses the lines where they both win."], [EQ(cU(w, n - 1)), "That is only when the first person didn’t win."]]), w:[LINE(`both: ${cU(w, n)} × ${cU(w - 1, n - 1)} = ${cU(w * (w - 1), K)}`, { gate:"chances" }), LINE(`only 2nd: ${cU(n - w, n)} × ${cU(w, n - 1)} = ${cU((n - w) * w, K)}`, { gate:"chances" }), LINE(`P(2nd wins) = ${cU(w * (n - 1), K)} = ${P}`, { gate:"chances", ans:true })] });
    }
    add("peek", "What if they look?", "Now the first person opens theirs before anyone else. It is empty.", { dur:1500, ask:askD("What is the second person’s chance now?", [[cU(w, n - 1), Yes(`${w === 1 ? "the prize is" : `${w === 2 ? "both" : `all ${w}`} prizes are`} still there, in ${n - 1} envelopes. Now we know something.`)], [P, "That was before anyone looked. One empty envelope has gone."], [cU(w, n - 1 - 1 || 1), `Only one envelope has gone. ${n - 1} are left.`]].filter((z, i, L) => L.findIndex(y => y[0] === z[0]) === i)), w:[SENT(`Before anyone looks, every place has the same chance: ${P}.`, { gate:"peek" }), SENT("Once we know the first result, the next chance changes. The events are <b>dependent</b>.", { gate:"peek" })] });
    add("live", "Explore", "Click a person to open their envelope. Watch everyone else’s chance.", liveD());
  }

  /* ---------------- trying it ---------------- */
  const deal4 = (n, w) => shuffle([...Array(n).keys()].map(i => i < w ? 1 : 0));
  function tallyL4(){ const n = S.q.n, P = S.live && S.live.key === qKey ? S.live.play : [], r = runOf("p4"), m = r ? r.shown : P.length, c = Array(n).fill(0); for(let i = 0; i < m; i++) P[i].forEach((v, j) => { c[j] += v; }); return { n:m, c }; }
  function play4(m){ const L = needLive(), from = L.play.length; m = Math.min(m, MAXG - from); if(m <= 0) return; for(let i = 0; i < m; i++) L.play.push(deal4(S.q.n, S.q.w)); goRun("p4", from, m, { one:2700, gap:120, len:560, all:3000 }); }
  function playCard4(){ const t = tallyL4(), full = needLive().play.length >= MAXG; return `<div class="vHead">${lines(t.n)} so far</div>${tiles([tile("1st wins", t.c[0]), tile("last wins", t.c[S.q.n - 1])])}<div class="ovBtns">${chip("play", 1, "One line", " go", full)}${chip("play", 10, "Ten more", "", full)}${chip("play0", 1, "Start again", "", !t.n)}</div>${vsay(full ? "That is 100 lines. Is any place really better?" : t.n >= 20 ? "Is one place winning more? Could that be luck?" : "Everyone keeps their envelope closed until the last one is handed out.", "ask")}`; }

  /* ---------------- the pictures ---------------- */
  /* an envelope: t from 0 (closed) to 1 (open), then what is inside */
  function envH(x, y, s, v, t, o){
    const w = s, h = s * .66, X = x - w / 2, Y = y - h / 2, f = v ? "#dcfce7" : "#f1f5f9", c = t >= 1 ? v ? COL.ans : "#94a3b8" : "#b45309", b = t >= 1 ? f : "#fef3c7"; let g = `<rect x="${f1(X)}" y="${f1(Y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(s * .07)}" fill="${b}" stroke="${c}" stroke-width="${f1(Math.max(1.2, s * .05))}"/>`;
    if(t < 1) g += `<path d="M${f1(X + 1)} ${f1(Y + 1)}L${f1(x)} ${f1(Y + h * (.58 - 1.1 * t))}L${f1(X + w - 1)} ${f1(Y + 1)}" fill="none" stroke="${c}" stroke-width="${f1(Math.max(1.2, s * .05))}" stroke-linejoin="round"/>`; else g += v ? starH(x, y, s * .27) : `<path d="M${f1(x - s * .14)} ${f1(y)}h${f1(s * .28)}" stroke="#94a3b8" stroke-width="${f1(Math.max(1.6, s * .07))}" stroke-linecap="round"/>`;
    return `<g${gO(o)}>${g}</g>`;
  }
  const starH = (x, y, r) => { let d = ""; for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += `${i ? "L" : "M"}${f1(x + q * Math.cos(a))} ${f1(y + q * Math.sin(a))}`; } return `<path d="${d}Z" fill="#facc15" stroke="#a16207" stroke-width="${f1(Math.max(.8, r * .14))}" stroke-linejoin="round"/>`; };
  /* the line of people. st(i) = { t how far open, v prize, e the envelope has arrived } */
  function lineF(b, n){ const u = G.u, w = Math.min(b.w / n, u * 5.4), h = Math.min(b.h - u * 1.4, w * 1.35, u * 5.6); return { n, w, h, x:b.x + (b.w - w * n) / 2, y:b.y, X(i){ return this.x + (i + .5) * w; }, s:Math.min(w * .78, h * .62) }; }
  function lineS(sp, key, F, st, o){
    o = o || {}; const u = G.u; let g = ""; for(let i = 0; i < F.n; i++){ const z = st(i), fh = F.h * .58; g += figH(F.X(i), F.y + fh / 2, fh, [z.on ? ["#22c55e", COL.ans] : z.off ? ["#ffffff", PEDGE] : o.hi === i ? ["#93c5fd", COL.start] : LK0], z.o); if(z.e > 0){ const p = lerp2(o.from || [F.X(i), F.y + F.h * .8], [F.X(i), F.y + F.h * .8], ease(z.e)); g += envH(p[0], p[1], F.s, z.v, z.t, 1); } }
    sp.push(rawS(key, g, { z:2 })); if(o.names !== false) for(let i = 0; i < F.n; i++) sp.push(txS(key + "n" + i, F.X(i), F.y + F.h + u * 1.15, ORD4(i), { cls:"ui", fs:Math.min(ft(.86), F.w * .42), c:o.hi === i ? COL.start : COL.muted, fix:true, own:true }));
  }
  const sqH = (x, y, s, f, c, o) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .2)}" fill="${f}" stroke="${c}" stroke-width="${f1(Math.max(.7, s * .08))}"${gO(o)}/>`;
  function scene4(k){
    const sp = [], q = S.q, R = S.R, { n } = q;
    if(G.card){ const F = lineF({ x:G.W * .06, y:G.H * .06, w:G.W * .88, h:G.H * .92 }, n); lineS(sp, "cl", F, () => ({ e:1, t:0, v:0 })); return sp; }
    const b = roomK(k), id = idAt(k);
    if(id === "call" || id === "play"){ play4S(sp, b); return sp; }
    if(id === "peek" || id === "live"){ look4S(sp, b, k, id === "live"); return sp; }
    if(R.one) stairs4(sp, b, k); else square4(sp, b, k); return sp;
  }
  function play4S(sp, b){
    const u = G.u, q = S.q, { n } = q, L = needLive(), r = runOf("p4"), P = L.play, lh = Math.min(b.h * .42, u * 7.4), F = lineF({ x:b.x, y:b.y, w:b.w, h:lh }, n), t = tallyL4(), one = r && r.one, tt = r ? r.t : 0, top = Math.max(24, Math.ceil(MAXG * q.w / n * 1.35)), T = trayP({ x:F.x, y:b.y + F.h + u * 3.4, w:F.w * n, h:b.h - F.h - u * 4 }, Array(n).fill(top), Array(n).fill(""), Array(n).fill(COL.ans), { max:u * 1.1, g:.35 }), cn = Array(n).fill(0); let g = "";
    const Z = one ? P[r.from] : P.length ? P[Math.min(P.length, t.n || 1) - 1] : null, step = 900 / n, open = one ? seg(tt, 1150, 1450) : Z ? 1 : 0, shut = Z ? 0 : 1; lineS(sp, "ln", F, i => { const e = one ? seg(tt, i * step, i * step + 330) : 1, v = Z ? Z[i] : 0; return { e, t:shut ? 0 : open >= 1 ? 1 : open, v, on:open >= 1 && v && !shut, o:1 }; }, { from:[F.X(0) - F.w * .2, F.y + F.h * .8] });
    P.forEach((z, i) => z.forEach((v, j) => { if(!v) return; const at = inP([T[j]][0], cn[j]++); if(!r || i < r.from){ g += sqH(at.x, at.y, at.h, "#86efac", COL.ans); return; } const e = one ? ease(seg(tt, 1900, 2650)) : ease(seg(tt - (i - r.from) * r.gap, 60, r.len)); if(one ? tt < 1900 : tt < (i - r.from) * r.gap) return; const p = lerp2([F.X(j), F.y + F.h * .8], [at.x, at.y], e); g += sqH(p[0], p[1], lerp(at.h * 1.6, at.h, e), "#86efac", COL.ans); }));
    trayS(sp, "tr", T, t.c, { f:Array(n).fill("#f0fdf4") }); sp.push(rawS("tk", g, { z:3 }));
  }
  /* one prize: the lines where it is still there move on to the next person */
  function stairs4(sp, b, k){
    const u = G.u, q = S.q, R = S.R, { n } = q, { N, each } = R, e1 = isS(k, "first") ? G.e : 1, g2 = got(k, "second"), g3 = got(k, "rest"), gp = n >= 8 ? .9 : 1.5, cols = n >= 8 && b.w / (n * 5 + (n - 1) * gp) < 6 ? 4 : 5, rows = Math.ceil(N / cols), tot = n * cols + (n - 1) * gp, p = Math.min(b.w / tot, (b.h - u * 6.2) / rows), W = tot * p, x0 = b.x + (b.w - W) / 2, y1 = b.y + (b.h - rows * p - u * 6.2) / 2 + u * 2 + rows * p, X = i => x0 + i * (cols + gp) * p, at = (i, j) => [X(i) + (j % cols + .5) * p, y1 - (Math.floor(j / cols) + .5) * p]; let s = "";
    /* line m (0 to N − 1): won by person floor(m / each); in column i it is number m − i × each */
    const prog = i => i <= 0 ? 1 : i === 1 ? g2 : seg(g3, (i - 2) / Math.max(1, n - 2) * .86, (i - 2) / Math.max(1, n - 2) * .86 + .3), reach = Math.max(...[...Array(n).keys()].filter(i => prog(i) > 0));
    for(let i = 0; i <= reach; i++){
      const t = prog(i), left = N - i * each; for(let j = 0; j < left; j++){ const win = j < each, a = at(i, j); if(i === 0){ const o = seg(e1, j / N * .4, j / N * .4 + .15), gr = seg(e1, .62, .82); if(o > 0) s += sqH(a[0], a[1], p * .88, win ? mixC("#e2e8f0", "#4ade80", gr) : "#e2e8f0", win ? mixC("#94a3b8", COL.ans, gr) : "#94a3b8", o); continue; }
        const m = clamp(t * 1.5 - j / left * .25, 0, 1), mv = ease(seg(m, 0, .7)), gr = seg(t, .72, 1), f = at(i - 1, j + each), P = lerp2(f, a, mv); if(m <= 0) continue; s += sqH(P[0], P[1], p * .88, win ? mixC("#e2e8f0", "#4ade80", gr) : "#e2e8f0", win ? mixC("#94a3b8", COL.ans, gr) : "#94a3b8"); }
    }
    sp.push(rawS("st", s, { z:2 }));
    for(let i = 0; i < n; i++){ const t = i === 0 ? seg(e1, .62, .9) : prog(i), o = i === 0 ? seg(e1, 0, .2) : seg(t, .1, .5), xm = X(i) + cols * p / 2, left = N - i * each, yt = y1 - Math.ceil(left / cols) * p; sp.push(txS("pn" + i, xm, y1 + u * 1.3, ORD4(i), { cls:"ui", fs:Math.min(ft(.95), cols * p * .5), c:i <= reach ? COL.ink : COL.soft, fix:true, own:true })); if(o > 0){ sp.push(txS("pl" + i, xm, yt - u * .45, vs(left), { fs:Math.min(u, cols * p * .5), c:COL.muted, fix:true, own:true, o })); const ow = i === 0 ? seg(e1, .8, 1) : seg(t, .8, 1); if(ow > 0) sp.push(txS("pw" + i, xm, y1 + u * 2.75, vs(each), { fs:Math.min(u * 1.25, cols * p * .62), c:COL.ans, fix:true, own:true, o:ow })); } }
    if(e1 >= 1 || isS(k, "first")) sp.push(txS("plt", b.x + b.w / 2, y1 + u * 4.1, "lines each person wins, out of " + N, { cls:"ui", fs:ft(.88), c:COL.ans, fix:true, own:true, o:seg(e1, .8, 1) }));
  }
  /* more than one prize: a square of lines, then the step levels out */
  function square4(sp, b, k){
    const u = G.u, q = S.q, R = S.R, { n, w, C, D } = q, Z = stepF(b, C, D), e1 = isS(k, "first") ? G.e : 1, g2 = got(k, "second"), g3 = got(k, "other"), lv = got(k, "level"), c1 = C * w / n, r1 = D * (w - 1) / (n - 1), r2 = D * w / (n - 1), side = seg(g3, .6, 1); let s = "";
    const f = w / n, fall = seg(lv, .25, .85), y1 = lerp((w - 1) / (n - 1), f, ease(fall)), y2 = lerp(w / (n - 1), f, ease(fall));
    if(side > 0) stepS(sp, Z, f, y1, y2, { q:[[w, n], fall >= .5 ? [w, n] : [w - 1, n - 1], fall >= .5 ? [w, n] : [w, n - 1]], c:["W", "L"], words:["1st wins", "1st doesn’t", "2nd wins"], o:side, so:fall <= 0 || fall >= 1 ? 1 : Math.abs(fall - .5) * 2 });
    else if(e1 > .6){ const X = Z.x + Z.w * f, o = seg(e1, .65, 1), F1 = (x0, x1, t, v, c, i) => { braceS(sp, "fb" + i, "t", Z.y - u * .38, x0, x1, { c, o }); sp.push(txS("ft" + i, (x0 + x1) / 2, Z.y - u * 1.25, `${v} ${t}`, { cls:"ui", fs:Math.min(ft(.9), (x1 - x0 + u * 1.4) / txW(`${v} ${t}`, 1, "ui")), c, fix:true, own:true, o })); }; F1(Z.x, X, "win", R.each, COL.ans, 0); F1(X, Z.x + Z.w, "don’t", R.miss, COL.muted, 1); }
    const po = 1 - seg(lv, 0, .25); if(po > 0){ const h = Z.p * .84; for(let y = 0; y < D; y++) for(let x = 0; x < C; x++){ const a = x < c1, d = y < (a ? r1 : r2), i = y * C + x, o = seg(e1, i / (C * D) * .4, i / (C * D) * .4 + .15) * po, ga = seg(e1, .5, .75), gd = seg(a ? g2 : g3, .1, .5), X = Z.x + (x + .5) * Z.p, Y = Z.y + (y + .5) * Z.p; if(o > 0) s += duoH(X, Y, h, ga > 0 ? a ? 1 : 2 : 0, ga, gd > 0 ? d ? 1 : 2 : 0, gd, o); } sp.push(rawS("dg", s, { z:2 })); }
    if(!side && e1 >= 1){ /* the counts beside each block while they are being found */ const X = Z.x + Z.w * f; [[Z.x, X, g2, R.a, "wins too"], [X, Z.x + Z.w, g3, R.b, "2nd wins"]].forEach(([x0, x1, g, v], i) => { if(g > 0) sp.push(rawS("bk" + i, `<rect x="${f1(x0 + 1)}" y="${f1(Z.y + 1)}" width="${f1(x1 - x0 - 2)}" height="${f1((i ? r2 : r1) * Z.p - 2)}" fill="none" stroke="${COL.ans}" stroke-width="3.6" rx="4"/>`, { z:3, o:seg(g, .5, 1) }), txS("bt" + i, i ? x1 + u * .5 : x0 - u * .5, Z.y + u * 1.4, vs(v), { a:i ? "start" : "end", fs:u * 1.4, c:COL.ans, fix:true, own:true, o:seg(g, .5, 1) })); }); }
    if(fall >= 1) sp.push(rawS("lvb", `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h * f)}" fill="none" stroke="${COL.ans}" stroke-width="4"/>`, { z:4, o:seg(lv, .85, 1) }), txS("lvt", Z.x + Z.w / 2, Z.y + Z.h * f / 2 + u * .35, `2nd wins: ${R.each} of ${R.N}`, { cls:"ui", fs:ft(1.05), c:"#14532d", fix:true, own:true, o:seg(lv, .85, 1) }));
  }
  /* one line of people as a square: the left half is the first person, the right half the second */
  function duoH(x, y, s, a, ta, b, tb, o){ const F = (v, t) => v ? [mixC("#e2e8f0", v === 1 ? "#4ade80" : "#ffffff", t)] : ["#e2e8f0"], h = s / 2, r = s * .16; return `<g${gO(o)}><path d="M${f1(x)} ${f1(y - h)}H${f1(x - h + r)}a${f1(r)} ${f1(r)} 0 0 0 ${f1(-r)} ${f1(r)}V${f1(y + h - r)}a${f1(r)} ${f1(r)} 0 0 0 ${f1(r)} ${f1(r)}H${f1(x)}Z" fill="${F(a, ta)[0]}"/><path d="M${f1(x)} ${f1(y - h)}H${f1(x + h - r)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(r)}V${f1(y + h - r)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(-r)} ${f1(r)}H${f1(x)}Z" fill="${F(b, tb)[0]}"/><rect x="${f1(x - h)}" y="${f1(y - h)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(r)}" fill="none" stroke="#64748b" stroke-width="${f1(Math.max(.8, s * .05))}"/><path d="M${f1(x)} ${f1(y - h)}V${f1(y + h)}" stroke="#94a3b8" stroke-width="${f1(Math.max(.6, s * .03))}"/></g>`; }
  /* somebody looks */
  function look4S(sp, b, k, lv){
    const u = G.u, q = S.q, L = lv ? needLive() : null, n = lv ? L.n : q.n, w = lv ? L.w : q.w, F = lineF({ x:b.x, y:b.y + b.h * .2, w:b.w, h:b.h * .5 }, n), e = isS(k, "peek") ? G.e : 1, g = lv ? 1 : got(k, "peek"), op = lv ? L.open : [0], pr = lv ? L.pr : Array(n).fill(0), left = n - op.length, win = w - op.filter(i => pr[i]).length; if(lv) G.ln4 = F;
    lineS(sp, "lk", F, i => { const o = op.includes(i), t = o ? lv ? 1 : seg(e, .2, .8) : 0; return { e:1, t, v:pr[i], on:o && pr[i] && t >= 1, off:o && !pr[i] && t >= 1 }; }, { hi:lv ? -1 : 1 });
    for(let i = 0; i < n; i++){ const o = op.includes(i), y = F.y + F.h + u * 3.6; if(o){ sp.push(txS("kd" + i, F.X(i), y + u * .3, pr[i] ? "won" : "empty", { cls:"ui", fs:Math.min(ft(.9), F.w * .3), c:pr[i] ? COL.ans : COL.muted, fix:true, own:true, o:lv ? 1 : seg(e, .8, 1) })); continue; } if(g < 1) sp.push(txS("kq" + i, F.X(i), y + u * .4, "?", { fs:u * 1.4, c:COL.unk, fix:true, own:true, o:(1 - g) * (lv ? 1 : seg(e, .8, 1)) })); if(g > 0) cntS(sp, "kc" + i, F.X(i), y, [win, left], { fs:Math.min(ft(1.15), F.w * .5), c:win ? COL.start : COL.muted, o:g }); }
    sp.push(txS("kt", b.x + b.w / 2, b.y + u * 1.3, lv ? left ? `${left} closed, ${plural(win, "prize")} left` : "All open" : "The first person looks", { cls:"ui", fs:ft(1.05), c:COL.line, fix:true, own:true, cnt:true }));
  }

  /* ---------------- Explore ---------------- */
  const live4 = () => ({ n:S.q.n, w:S.q.w, pr:deal4(S.q.n, S.q.w), open:[], ch:null });
  const now4 = L => { const left = L.n - L.open.length; return left ? rat(L.w - L.open.filter(i => L.pr[i]).length, left) : null; }, fresh4 = L => { L.pr = deal4(L.n, L.w); L.open = []; };
  const CH4 = [
    { h:"Open envelopes until everyone left has a chance of 1/2.", ok:L => L.open.length && now4(L) && now4(L).v === .5 },
    { h:"Give everyone a chance of 1/3 before anyone looks.", ok:L => !L.open.length && Math.abs(L.w / L.n - 1 / 3) < 1e-9 },
    { h:"Get somebody to a chance of 1 before they open theirs.", ok:L => L.open.length && now4(L) && now4(L).v === 1 },
    { h:"Get somebody to a chance of 0 before they open theirs.", ok:L => L.open.length && now4(L) && now4(L).v === 0 },
    { h:"Open one envelope that makes everyone else’s chance go up.", ok:L => L.open.length === 1 && now4(L) && now4(L).v > L.w / L.n }
  ];
  function open4(L, i){ if(L.open.includes(i)) return; L.open.push(i); }
  function live4Card(){
    const L = needLive(), z = now4(L), c = L.ch, done = c && c.ok(L), s = L.w / L.n; return `${stepr("ln", "People", L.n, L.n <= 2, L.n >= 10)}${stepr("lw", "Prizes", L.w, L.w <= 1, L.w >= L.n - 1)}<div class="ovBtns">${chip("nxt", 1, "Open the next one", " go", !z)}${chip("deal", 1, "Hand out again")}</div><div class="vSay">${!L.open.length ? `Nobody has looked. Everyone’s chance is ${cU(L.w, L.n)}.` : !z ? "Everyone has looked." : `Everyone started at ${cU(L.w, L.n)}. ${z.v > s ? "Now it is higher" : z.v < s ? "Now it is lower" : "It is the same again"}: ${z.v === 0 ? "0" : z.v === 1 ? "1, certain" : cU(L.w - L.open.filter(i => L.pr[i]).length, L.n - L.open.length)}.`}</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT4 = {
    play:(L, v) => play4(+v), play0:L => { L.play = []; }, ln:(L, v) => { L.n = clamp(L.n + +v, 2, 10); L.w = Math.min(L.w, L.n - 1); fresh4(L); }, lw:(L, v) => { L.w = clamp(L.w + +v, 1, L.n - 1); fresh4(L); }, nxt:L => { const i = [...Array(L.n).keys()].find(j => !L.open.includes(j)); if(i != null) open4(L, i); }, deal:L => fresh4(L), chal:L => nextCh(L, CH4)
  };
  const HAND4 = { at:p => { const F = G.ln4, L = needLive(); if(curId() !== "live" || !F) return null; const i = Math.floor((p[0] - F.x) / F.w); return i >= 0 && i < F.n && p[1] > F.y - G.u && p[1] < F.y + F.h + G.u * 5 && !L.open.includes(i) ? { i } : null; }, down:(z, L) => { open4(L, z.i); return false; }, move:() => {} };

  /* ---------------- tab 5: sort it by thinking, then test it with results ---------------- */
  /* n it doesn’t remember · y it remembers · d only data can say. why: the reason, and what to say to each wrong answer */
  const RMB = {
    die:["n", "Roll a die, then roll it again.", "die, die", "A die can’t know what it rolled last time.", { y:"How would the die know its last number? It is 1 in 6 for each number, every time." }],
    heads:["n", "A coin lands on heads five times in a row. You flip it again.", "heads × 5, flip", "It is still 1 in 2. A coin isn’t “due” for a tail.", { y:"It feels as if a tail is due. But the coin has no way to count, so it is still 1 in 2." }],
    spin:["n", "Roll a die, then spin a spinner.", "die, spinner", "The spinner turns the same way whatever the die shows.", { y:"Could the die change how the spinner turns?" }],
    back:["n", "Take a counter, put it back, then take another.", "take, put back", "The bag is full again, so nothing has changed.", { y:"What is in the bag the second time? Exactly what was there the first time." }],
    quiz:["n", "Guess a true-or-false question, then guess the next one.", "guess, guess", "A guess is right 1 time in 2, whatever happened to the last one.", { y:"If you are only guessing, the first answer can’t help you with the second." }],
    lolly:["y", "Take a lolly and eat it, then take another.", "lolly, lolly", "The lolly you ate is gone, so the jar has changed.", { n:"One lolly is gone. Is the jar still the same?" }],
    sock:["y", "Take two socks from a drawer in the dark.", "sock, sock", "The first sock isn’t in the drawer any more.", { n:"The first sock is in your hand. Is the drawer still the same?" }],
    raffle:["y", "Draw first prize in a raffle, then second prize from the tickets left.", "1st prize, 2nd", "The winning ticket is out, so every other ticket has a better chance.", { n:"One ticket is out of the barrel. How many are left?" }],
    captain:["y", "Pick a captain from the team, then a vice-captain.", "captain, vice", "The captain can’t be picked again, so there is one fewer to choose from.", { n:"Can the captain be picked as vice-captain too?" }],
    bus:["y", "You miss the bus. Are you late for school?", "miss bus, late", "Missing the bus makes being late more likely.", { n:"Is being late just as likely when you catch the bus?" }],
    shot:["d", "Someone gets a shot in, then has another shot.", "shot in, shot", "Confidence could help, or tiredness could hurt. You have to count.", { y:"It might. But how could you know without counting?", n:"It might not. But how could you know without counting?" }],
    rain:["d", "It rains today. Does it rain tomorrow?", "rain, tomorrow", "Compare what happened after wet days with what happened after dry days.", { y:"It might, because weather can last. Records would show how much.", n:"Weather can last for days. Records would show if it does." }]
  };
  const Q5 = { a:["die lolly heads back raffle", "sock spin captain heads quiz"], b:["heads captain back bus quiz", "raffle die sock spin bus"], c:["heads captain shot bus back rain", "quiz rain raffle spin shot sock"] };
  /* example classes: [both, first only, second only, none] */
  const EX5 = { a:[[7, 8, 6, 9], [6, 9, 8, 7], [9, 6, 5, 10]], b:[[9, 6, 6, 9], [5, 10, 9, 6], [8, 7, 6, 9]], c:[[11, 4, 5, 10], [12, 3, 3, 12], [7, 8, 7, 8]] };
  const OURS = "mmt.ourShots.v1", MIN5 = 10, ours = () => { try { const o = JSON.parse(NOMEM.getItem(OURS) || "null"); return o && Array.isArray(o.n) && o.n.length === 4 && o.n.every(v => Number.isInteger(v) && v >= 0 && v < 1000) ? o : null; } catch(e){ return null; } };
  const keepOurs = q => { try { const o = ours(); if(q.cn.some(v => v)) NOMEM.setItem(OURS, JSON.stringify({ n:q.cn, cx:o && o.cx || "bin" })); else NOMEM.removeItem(OURS); } catch(e){} };
  const enough = n => n.reduce((a, v) => a + v, 0) >= MIN5 && n[0] + n[1] > 0 && n[2] + n[3] > 0;
  const mk5 = (z, l) => { const o = ours(), my = !!(o && enough(o.n)); return { tab:5, l, set:z.split(" "), cn:my ? o.n.slice() : pick(EX5[l]).slice(), src:my ? "ours" : "ex" }; };
  function hyp(N, A, M){ /* how likely each number of second goes among those who got the first, if the M successes were dealt out at random */ const lf = [0]; for(let i = 1; i <= N; i++) lf[i] = lf[i - 1] + Math.log(i); const C = (n, k) => lf[n] - lf[k] - lf[n - k], o = []; for(let x = Math.max(0, M - (N - A)); x <= Math.min(A, M); x++) o.push([x, Math.exp(C(A, x) + C(N - A, M - x) - C(N, M))]); return o; }
  function derive5(q){
    const [a, f, b, z] = q.cn, A = a + f, B = b + z, N = A + B, M = a + b, ok = enough(q.cn); if(!ok) return { N, A, B, ok }; const s1 = a / A, s0 = b / B, gap = s1 - s0, gp = x => x / A - (M - x) / B, far = hyp(N, A, M).reduce((t, [x, p]) => t + (Math.abs(gp(x)) >= Math.abs(gap) - 1e-9 ? p : 0), 0); return { N, A, B, M, ok, s1, s0, gap, gp, far, step:(1 / A + 1 / B) * 100, lo:-M / B * 100 };
  }
  const WD5 = { n:"It doesn’t remember", y:"It remembers", d:"We need results" }, WS5 = { n:"doesn’t remember", y:"remembers", d:"needs results" };

  function steps5(add0, q, R){
    const add = mixAdd(add0, q), three = q.l === "c", src = q.src === "ours" ? "Our class" : "The example class", P = v => `${vs(Math.round(v * 100))}%`, ap = v => isInt(v * 100) ? "=" : "≈";
    q.set.forEach((id, i) => { const z = RMB[id], ks = three ? ["y", "n", "d"] : ["y", "n"], why = Object.assign({ [z[0]]:Yes(z[3].charAt(0).toLowerCase() + z[3].slice(1)) }, z[4]); if(!why.d) why.d = "You can work this one out by thinking. What does the first one leave behind?"; add0("s" + i, `Sort ${i + 1} of ${q.set.length}`, i ? "Does the first thing change the chance of the second?" : "Things that remember are dependent. Things that don’t are independent.", { dur:900, ask:{ q:z[1], opts:ks.map(k => [k, WD5[k]]), ok:z[0], why, ms:1500 }, w:i === q.set.length - 1 ? [SENT("<b>Independent</b>: the first doesn’t change the chance of the second.", { gate:"s" + i }), SENT("<b>Dependent</b>: it does.", { gate:"s" + i })] : [] }); });
    add("test", "How could we test it?", "Do people remember? Someone has two shots. Does getting the first one in change the second?", { dur:900, ask:askD("What should we compare?", [["The second shots of people who got the first in, and of people who missed", Yes("if one shot doesn’t change the next, the two groups should do about as well as each other.")], ["How many got the first in, and how many got the second in", "That compares the two goes, not what one does to the other."], ["How many got both in, and how many got none in", "That tells you if the shots are easy, not if they are linked."]]) });
    add("count", "Do it, and count", R.ok ? `${src}: ${R.N} people, two shots each. Change the numbers, or press Next.` : `Two shots each, then hands up for each group. You need at least ${MIN5} people, some in and some out.`, { dur:900, side:countCard5, sideKey:"count", hands:true, w:R.ok ? [SENT(`${src}: ${q.cn[0]} both in, ${q.cn[1]} first only, ${q.cn[2]} second only, ${q.cn[3]} none.`)] : [] });
    if(!R.ok) return;
    const [a, , b] = q.cn, ab = v => isInt(v * 100) ? P(v) : `about ${P(v)}`, CW = `${a} of ${R.A} is ${ab(R.s1)}. ${b} of ${R.B} is ${ab(R.s0)}.`, d = Math.abs(R.gap) < 1e-9 ? "z" : R.gap > 0 ? "h" : "m", gp = vs(Math.abs(R.gap) * 100, 0), CMP = [["h", "People who got the first in"], ["m", "People who missed"], ["z", "They are exactly the same"]];
    add("share", "Compare the shares", "Across for the first shot, down for the second. Is there a step?", { dur:1800, ask:{ q:`After a hit, ${a} of ${R.A} got the second in. After a miss, it was ${b} of ${R.B}. Who did better with their second shot?`, opts:CMP, ok:d, keep:true, ms:1500, why:Object.assign({ h:CW, m:CW, z:CW }, { [d]:Yes(d === "z" ? `both are ${P(R.s1)}. There is no step at all.` : `${P(R.s1)} after a hit, and ${P(R.s0)} after a miss: a gap of about ${gp} points.`) }) }, w:[LINE(`After a hit: ${FR(a, R.A)} ${ap(R.s1)} ${P(R.s1)}`, { gate:"share" }), LINE(`After a miss: ${FR(b, R.B)} ${ap(R.s0)} ${P(R.s0)}`, { gate:"share" })] });
    const f = R.far, w = farW(f), says = `${in100(f)} a gap at least this big.`; add("luck", "Could that be luck?", "The same shots, dealt out at random in 1,000 pretend classes. Each dot is 4 of them.", { dur:4600, ask:askD(`${says} What does that say?`, [f >= .2 ? ["Luck alone often does this", Yes("so we have no good reason to say that people remember. We haven’t shown that they don’t.")] : f >= .05 ? ["Luck alone sometimes does this", Yes("it could be luck. A bigger class would tell us more.")] : ["Luck alone rarely does this", Yes("so something links the two shots. People may remember, or some people may just be better shots.")], f >= .05 ? ["This proves that people remember", "Look at the dots. Luck makes gaps like this too."] : ["This is just what we expect from luck", "Very few dots are out that far."], f >= .2 ? ["This proves that people don’t remember", "A small class can’t prove that. A real effect could be hiding in the luck."] : ["This proves it, one way or the other", "One class is never proof. It is a clue about what to test next."]]), w:[SENT(says)] });
    add("live", "Explore", "Suppose people really do remember. Would a class this size notice?", liveD());
  }
  const TW5 = ["Both in", "First only", "Second only", "None"], TC5 = [COL.ans, COL.start, COL.step, COL.muted];
  function countCard5(){ const q = S.q, R = S.R; return `<div class="vHead">${R.N} ${ppl(R.N)}</div>${q.cn.map((v, i) => `<div class="stepr en"><span style="color:${TC5[i]}">${TW5[i]}</span><button type="button" data-act="cnt" data-v="-${i + 1}" aria-label="${TW5[i]}: one fewer"${v ? "" : " disabled"}>−</button><b>${v}</b><button type="button" data-act="cnt" data-v="${i + 1}" aria-label="${TW5[i]}: one more"${v >= 200 ? " disabled" : ""}>+</button><button type="button" class="five" data-act="cnt5" data-v="${i + 1}" aria-label="${TW5[i]}: five more"${v >= 196 ? " disabled" : ""}>+5</button></div>`).join("")}<div class="ovBtns">${chip("exam", 1, "Example class")}${q.src === "ex" ? chip("mine", 1, "Our class", " go") : chip("clear5", 1, "Clear", "", !R.N)}</div>${vsay("Counts only, no names. They stay on this computer, and Two Shots uses them too.", "ask")}`; }

  /* ---------------- the pictures ---------------- */
  /* a card for each thing to sort: what happens first, then what happens second */
  function pairPic(id, x, y, s){
    const d = s * .62, a = x - d, b = x + d, r = s * .4, arr = `<path d="M${f1(x - s * .13)} ${f1(y)}h${f1(s * .24)}m${f1(-s * .1)} ${f1(-s * .09)}l${f1(s * .1)} ${f1(s * .09)}l${f1(-s * .1)} ${f1(s * .09)}" fill="none" stroke="${COL.muted}" stroke-width="${f1(Math.max(1.4, s * .045))}" stroke-linecap="round" stroke-linejoin="round"/>`, q = (px, t) => `<text x="${f1(px)}" y="${f1(y + s * .17)}" font-size="${f1(s * .5)}" text-anchor="middle" class="ui" fill="${COL.unk}">${t || "?"}</text>`;
    const tick = (px, n) => `<g transform="translate(${f1(px)} ${f1(y)})"><rect x="${f1(-s * .42)}" y="${f1(-s * .25)}" width="${f1(s * .84)}" height="${f1(s * .5)}" rx="${f1(s * .06)}" fill="#fef3c7" stroke="#b45309" stroke-width="${f1(Math.max(1.3, s * .035))}"/><path d="M${f1(-s * .22)} ${f1(-s * .25)}v${f1(s * .5)}" stroke="#b45309" stroke-width="1.4" stroke-dasharray="3 3"/><text x="${f1(s * .1)}" y="${f1(s * .11)}" font-size="${f1(s * .3)}" text-anchor="middle" class="ui" fill="#7c2d12">${n}</text></g>`;
    const shirt = (px, t, c) => figH(px, y, s * .86, [[c, COL.line]]) + `<circle cx="${f1(px)}" cy="${f1(y + s * .22)}" r="${f1(s * .16)}" fill="#fff"/><text x="${f1(px)}" y="${f1(y + s * .3)}" font-size="${f1(s * .22)}" text-anchor="middle" class="ui" fill="${COL.line}">${t}</text>`;
    const cloud = (px, wet) => `<g transform="translate(${f1(px)} ${f1(y - s * .08)}) scale(${(s / 100).toFixed(3)})"><path d="M-28 16a17 17 0 0 1 3 -33a22 22 0 0 1 42 -4a18 18 0 0 1 10 37z" fill="#e2e8f0" stroke="#475569" stroke-width="5" stroke-linejoin="round"/>${wet ? `<path d="M-18 26l-5 13M0 26l-5 13M18 26l-5 13" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>` : ""}</g>`;
    const paper = px => `<g transform="translate(${f1(px)} ${f1(y)}) scale(${(s / 100).toFixed(3)})"><rect x="-32" y="-40" width="64" height="80" rx="7" fill="#fff" stroke="#475569" stroke-width="4.500"/><text y="-6" font-size="26" text-anchor="middle" class="ui" fill="${COL.ans}">T</text><text y="28" font-size="26" text-anchor="middle" class="ui" fill="${COL.red}">F</text></g>`;
    const busP = px => `<g transform="translate(${f1(px)} ${f1(y)}) scale(${(s / 100).toFixed(3)})"><rect x="-42" y="-26" width="84" height="46" rx="9" fill="#fde047" stroke="#475569" stroke-width="4.500"/><path d="M-32 -15h15v14h-15zM-8 -15h15v14h-15zM16 -15h15v14h-15z" fill="#e0f2fe" stroke="#475569" stroke-width="2.500"/><circle cx="-22" cy="22" r="9" fill="#334155"/><circle cx="22" cy="22" r="9" fill="#334155"/></g>`;
    const clock = px => `<g transform="translate(${f1(px)} ${f1(y)}) scale(${(s / 100).toFixed(3)})"><circle r="33" fill="#fff" stroke="#475569" stroke-width="5"/><path d="M0 -20V0L15 9" fill="none" stroke="${COL.red}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const five = () => { let g = ""; for(let i = 0; i < 5; i++) g += coinH(a - s * .3 + i * s * .15, y - s * .1 + (i % 2) * s * .2, s * .17, "H"); return g; };
    const bag = (px, back) => `<g>${HOLD_.bag.h({ x:px - s * .4, y:y - s * .46, w:s * .8, h:s * .92 })}${counterH(px - s * .14, y + s * .12, s * .24, "R") + counterH(px + s * .14, y + s * .12, s * .24, "B")}</g>`;
    const G2 = { die:() => dieH(a, y, s * .66, 6) + dieH(b, y, s * .66, 3, null, 12), heads:() => five() + coinH(b, y, r * .85, "T").replace(/<text[\s\S]*?<\/text>/, "") + q(b), spin:() => dieH(a, y, s * .66, 5) + spinH(b, y, r * .95, ["1", "2", "3"], ["#bfdbfe", "#fed7aa", "#bbf7d0"], 25), back:() => bag(a) + bag(b), quiz:() => paper(a) + paper(b), lolly:() => lollyH(a, y, s * .84, "R", null, .4) + lollyH(b, y, s * .84, "B"), sock:() => sockH(a, y, s * .8, "R") + sockH(b, y, s * .8, "B"), raffle:() => tick(a, "1st") + tick(b, "2nd"), captain:() => shirt(a, "C", "#fca5a5") + shirt(b, "VC", "#93c5fd"), bus:() => busP(a) + clock(b), shot:() => { const S_ = s * .72; return hoopH(a, y - s * .04, S_) + ballH("hoop", a, y + s * .04, s * .13, 20) + hoopH(b, y - s * .04, S_); }, rain:() => cloud(a, 1) + cloud(b) + q(b) };
    return (G2[id] ? G2[id]() : "") + arr;
  }
  function sortCard(id, x, y, w, h, o){ return `<g${gO(o)}><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(w, h) * .09)}" fill="#fff" stroke="#94a3b8" stroke-width="2"/>${pairPic(id, x, y, Math.min(w / 2.35, h * .86))}</g>`; }
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R;
    if(G.card){ const n = 3, w = G.W * .3, h = G.H * .74; q.set.slice(0, n).forEach((id, i) => sp.push(rawS("c5" + i, sortCard(id, G.W * (.18 + i * .32), G.H * .5, w, h), { z:1 }))); return sp; }
    const b = roomK(k), id = idAt(k); if(/^s\d$/.test(id) || id === "test"){ sort5(sp, b, k, id); return sp; }
    if(id === "luck" || id === "live"){ if(id === "luck") luck5(sp, b, G.e); else live5S(sp, b); return sp; }
    if(id === "count" || !R.ok){ count5(sp, b); return sp; } share5(sp, b, k); return sp;
  }
  function sort5(sp, b, k, id){
    const u = G.u, q = S.q, three = q.l === "c", ks = three ? ["y", "n", "d"] : ["y", "n"], n = q.set.length, last = id === "test", at = last ? n : +id.slice(1), g = last ? 1 : got(k, id), nT = ks.length, gp = u * .9, tw = (b.w - gp * (nT - 1)) / nT, topH = b.h * .47, th = b.h - topH - u * 2.6, y0 = b.y + topH + u * .6, cap3 = Math.max(...ks.map(t => q.set.filter(z => RMB[z][0] === t).length), 1), [cw, cols] = [1, 2, 3].map(c => [Math.min((tw - u * .7) / c, (th - u * .7) / Math.ceil(cap3 / c) * 1.6), c]).sort((p, r) => r[0] - p[0])[0], ch = cw / 1.6, CK = { y:["#fef2f2", COL.red], n:["#eff6ff", COL.start], d:["#faf5ff", COL.times] };
    ks.forEach((t, i) => { const x = b.x + i * (tw + gp); sp.push(rawS("tb" + t, `<rect x="${f1(x)}" y="${f1(y0)}" width="${f1(tw)}" height="${f1(th)}" rx="9" fill="${CK[t][0]}" stroke="${CK[t][1]}" stroke-width="2.4"/>`, { z:0 }), txS("tw" + t, x + tw / 2, y0 + th + u * 1.4, WS5[t], { cls:"ui", fs:Math.min(ft(1), tw / txW(WS5[t], 1, "ui")), c:CK[t][1], fix:true, own:true })); });
    const cn = {}, seatOf = i => { const t = RMB[q.set[i]][0], j = cn[t] = (cn[t] == null ? 0 : cn[t] + 1), I = ks.indexOf(t), x = b.x + I * (tw + gp); return [x + (tw - cols * cw) / 2 + (j % cols + .5) * cw, y0 + u * .35 + (Math.floor(j / cols) + .5) * ch]; };
    for(let i = 0; i < n; i++){ const p = seatOf(i), cid = q.set[i]; if(i < at) sp.push(rawS("sc" + i, sortCard(cid, p[0], p[1], cw * .93, ch * .92), { z:2 })); else if(i === at){ const H = Math.min(topH - u * .4, u * 8.6), W = Math.min(H * 1.75, b.w * .8), e = ease(seg(g, .15, 1)), c0 = [b.x + b.w / 2, b.y + topH / 2 - u * .1], P = lerp2(c0, p, e); sp.push(rawS("sc" + i, sortCard(cid, P[0], P[1] - Math.sin(e * Math.PI) * u, lerp(W, cw * .93, e), lerp(H, ch * .92, e), isS(k, id) ? seg(G.e, 0, .3) : 1), { z:4 })); } }
    if(last){ const H = Math.min(topH - u * .4, u * 8.6), W = Math.min(H * 1.75, b.w * .8); sp.push(rawS("sct", sortCard("shot", b.x + b.w / 2, b.y + topH / 2 - u * .1, W, H, seg(G.e, 0, .3) || (isS(k, id) ? .001 : 1)), { z:4 })); }
  }
  const PW5 = [[1, 1], [1, 2], [2, 1], [2, 2]];
  function count5(sp, b){ const u = G.u, q = S.q, mx = Math.max(12, ...q.cn.map(v => Math.ceil(v * 1.12))), F = trayP({ x:b.x, y:b.y + u * 1.9, w:b.w, h:b.h - u * 3.7 }, [mx, mx, mx, mx], TW5, TC5, { max:u * 2 }), P = []; trayS(sp, "t5", F, q.cn, { f:["#f0fdf4", "#f8fafc", "#f8fafc", "#f8fafc"] }); q.cn.forEach((v, i) => { for(let j = 0; j < v; j++) P.push(Object.assign(inP(F[i], j), { L:PW5[i].map((z, s) => look(z, s, 1)) })); }); crowdS(sp, "ours", P); }
  /* the class as a square: how wide each group is, and how far down its second shots reach */
  function share5(sp, b, k){
    const u = G.u, q = S.q, R = S.R, e = isS(k, "share") ? G.e : 1, g = got(k, "share"), side = u * 4.6, W = Math.min(b.w - side * 2, u * 17), H = Math.min(b.h - u * 4.2, W * .95), x = b.x + (b.w - W) / 2, y = b.y + u * 3 + (b.h - u * 4.2 - H) / 2, X = x + W * R.A / R.N, t = seg(e, .2, .9), y1 = y + H * R.s1 * t, y2 = y + H * R.s0 * t, rc = (a, b1, c, d, f) => `<rect x="${f1(a)}" y="${f1(b1)}" width="${f1(Math.max(0, c - a))}" height="${f1(Math.max(0, d - b1))}" fill="${f}"/>`;
    sp.push(rawS("q5", rc(x, y, x + W, y + H, "#f8fafc") + rc(x, y, X, y1, "#ffedd5") + rc(X, y, x + W, y2, "#ffedd5") + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(H)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/><path d="M${f1(X)} ${f1(y)}V${f1(y + H)}" stroke="${COL.start}" stroke-width="3"/><path d="M${f1(x - u * .3)} ${f1(y1)}H${f1(X)}V${f1(y2)}H${f1(x + W + u * .3)}" fill="none" stroke="${COL.step}" stroke-width="4.6" stroke-linejoin="round"/>`, { z:0 }));
    [[x, X, `${R.A} got the first in`, COL.start], [X, x + W, `${R.B} missed`, COL.muted]].forEach(([a, c, w, cl], i) => { braceS(sp, "b5" + i, "t", y - u * .4, a, c, { c:cl }); const tw = txW(w, ft(.9), "ui"), fs = ft(.9) * Math.min(1, (i ? x + W + side - a : c - x + side) / tw), wd = tw * fs / ft(.9); sp.push(txS("b5t" + i, clamp((a + c) / 2, i ? Math.max(a + wd / 2, b.x + wd / 2) : b.x + wd / 2, i ? b.x + b.w - wd / 2 : Math.min(b.x + b.w - wd / 2, Math.max(X - wd / 2 - 3, b.x + wd / 2))), y - u * 1.35, w, { cls:"ui", fs, c:cl, fix:true, own:true })); });
    /* the people, as evenly spread as they can be in their own part */
    const P = [], put = (a, bb, c, d, n, v) => { if(!n) return; const F = blockIn({ x:a + 2, y:bb + 2, w:Math.max(4, c - a - 4), h:Math.max(4, d - bb - 4) }, n, { max:u * 2 }); for(let j = 0; j < n; j++) P.push(Object.assign(seat(F, j), { L:v.map((z, s) => look(z, s, 1)), o:seg(e, .5, .9) })); }; put(x, y, X, y1, q.cn[0], [1, 1]); put(x, y1, X, y + H, q.cn[1], [1, 2]); put(X, y, x + W, y2, q.cn[2], [2, 1]); put(X, y2, x + W, y + H, q.cn[3], [2, 2]); if(e > .5) crowdS(sp, "p5", P);
    [[x, y1, q.cn[0], R.A, R.s1, -1], [x + W, y2, q.cn[2], R.B, R.s0, 1]].forEach(([x0, yy, a, A, s, d], i) => { const cx = x0 + d * side * .58, m = clamp((y + yy) / 2, y + u * 1.6, y + H - u * 2.6), o = seg(e, .7, 1); if(yy - y > 4) braceV(sp, "v5" + i, x0 + d * u * .4, y, yy, d, COL.step, o); sp.push(txS("v5w" + i, cx, m - u * .9, "second in", { cls:"ui", fs:Math.min(ft(.84), (side - u * .9) / txW("second in", 1, "ui")), c:COL.step, fix:true, own:true, o })); fracS(sp, "v5f" + i, cx, m + u * .5, a, A, { fs:ft(.95), c:COL.step, o, halo:false }); if(g > 0) sp.push(txS("v5p" + i, cx, m + u * 2.7, `${Math.round(s * 100)}%`, { fs:ft(1.1), c:COL.ink, fix:true, own:true, o:g })); });
  }
  function braceV(sp, key, x, a, b, d, c, o){ const r = Math.min(G.u * .42, (b - a) / 2); sp.push(rawS(key, `<path d="M${f1(x)} ${f1(a + 1)}h${f1(d * r)}V${f1(b - 1)}h${f1(-d * r)}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/>`, { z:1, o })); }
  const gapT = v => `${v > .5 ? "+" : ""}${vs(v, 0)}`;
  function sim5(){ const R = S.R; if(R.sim) return R.sim; const V = []; for(let i = 0; i < 1000; i++){ let x = 0, left = R.M; for(let j = 0; j < R.A; j++) if(luck() * (R.N - j) < left){ x++; left--; } if(i % 4 === 0) V.push(R.gp(x) * 100); } return R.sim = V; }
  /* the two sides of the line: who did better the second time */
  function sides5(sp, b, F, y){ const u = G.u, x = F.X(0), a = "better after a miss", c = "better after a hit", fs = Math.min(ft(.88), (Math.min(x - b.x, b.x + b.w - x) - u) / txW(a, 1, "ui")); sp.push(txS("sd0", x - u * .5, y, a, { a:"end", cls:"ui", fs, c:COL.muted, fix:true, own:true }), txS("sd1", x + u * .5, y, c, { a:"start", cls:"ui", fs, c:COL.muted, fix:true, own:true })); }
  function luck5(sp, b, e){
    const u = G.u, R = S.R, V = sim5(), me = R.gap * 100, m = Math.min(100, Math.max(Math.abs(me), ...V.map(Math.abs)) + R.step), y = b.y + b.h - u * 3.6, F = dotsF({ x:b.x + u * 1.2, w:b.w - u * 2.4 }, [V], { lo:-m, hi:m, fixed:true, step:R.step, at:[R.lo], h:b.h - u * 9.4 });
    axisS(sp, "lx", F, y, { lab:v => gapT(v) }); sp.push(txS("lxw", b.x + b.w / 2, y + u * 2.75, "gap in percentage points", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("lt", b.x + b.w / 2, b.y + u * 1.05, "Pretend classes: shots don’t remember", { cls:"ui", fs:Math.min(u * 1.05, b.w / txW("Pretend classes: shots don’t remember", 1.05, "ui")), c:COL.line, fix:true, own:true })); sides5(sp, b, F, b.y + u * 2.75);
    dotsS(sp, "ld", F, V, { y, t:seg(e, .04, .8), c:"#60a5fa", at:R.lo }); const o = seg(e, .82, 1), x = F.X(me), t = `${S.q.src === "ours" ? "our class" : "this class"}: ${gapT(me)}`, w = txW(t, ft(.98), "ui"); sp.push(rawS("lm", `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(b.y + u * 4.95)}" stroke="${COL.ink}" stroke-width="3.2"/>`, { z:3, o }), txS("lmt", clamp(x, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), b.y + u * 4.55, t, { cls:"ui", fs:ft(.98), c:COL.ink, fix:true, own:true, o }));
  }

  /* ---------------- Explore: how many people would we need? ---------------- */
  const SZ5 = [30, 60, 120, 240, 1000], EF5 = [0, 10, 20, 30];
  const live5 = () => ({ m:30, ef:20, sim:null, ch:null });
  /* luck alone keeps 19 classes in 20 inside this gap (from the exact chances, both groups the same size) */
  const BD = new Map(); function band5(m){ let v = BD.get(m); if(v == null){ const h = m / 2, P = binP(h, .5), D = Array(h + 1).fill(0); for(let i = 0; i <= h; i++) if(P[i] > 1e-9) for(let j = 0; j <= h; j++) D[Math.abs(i - j)] += P[i] * P[j]; let t = 0, k = 0; while(k <= h && t + D[k] < .95) t += D[k++]; v = k / h * 100; BD.set(m, v); } return v; }
  function goS5(L){ const h = L.m / 2, a = .5 + L.ef / 200, c = .5 - L.ef / 200, V = [...Array(1000)].map(() => (tally(h, a) - tally(h, c)) / h * 100), z = band5(L.m); L.out = V.filter(v => Math.abs(v) > z + 1e-9).length; L.sim = V.filter((v, i) => i % 4 === 0); }
  function live5S(sp, b){
    const u = G.u, L = needLive(); if(!L.sim) goS5(L); const z = band5(L.m), V = L.sim, m = 85, y = b.y + b.h - u * 3.6, st = 200 / L.m, F = dotsF({ x:b.x + u * 1.2, w:b.w - u * 2.4 }, [V], { lo:-m, hi:m, fixed:true, step:st, h:b.h - u * 8.6 }), x0 = F.X(-z), x1 = F.X(z), top = b.y + u * 4;
    sp.push(rawS("bd", `<rect x="${f1(x0)}" y="${f1(top)}" width="${f1(x1 - x0)}" height="${f1(y - top)}" fill="#e2e8f0" opacity=".75"/>`, { z:0 })); axisS(sp, "vx", F, y, { lab:v => gapT(v) }); sp.push(txS("vxw", b.x + b.w / 2, y + u * 2.75, "gap in percentage points", { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("vt", b.x + b.w / 2, b.y + u * 1.05, `Pretend classes of ${vs(L.m)}`, { cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true, cnt:true }), txS("vb", b.x + b.w / 2, top - u * .55, "grey: luck does this 19 times in 20", { cls:"ui", fs:ft(.88), c:COL.muted, fix:true, own:true }));
    const inn = V.filter(v => Math.abs(v) <= z + 1e-9), out = V.filter(v => Math.abs(v) > z + 1e-9); dotsS(sp, "v0", F, inn, { y, c:"#64748b" }); dotsS(sp, "v1", F, out, { y, c:"#f97316" });
  }
  const pow5 = L => L.out / 1000;
  const CH5 = [
    { h:"Find a class size that notices a 20 point effect most of the time.", ok:L => L.ef === 20 && L.sim && pow5(L) > .5 }, { h:"Find a real effect that a class of 30 usually misses.", ok:L => L.ef > 0 && L.m === 30 && L.sim && pow5(L) < .5 },
    { h:"Make the dots so tight that a 10 point effect is hard to miss.", ok:L => L.ef === 10 && L.sim && pow5(L) > .8 }, { h:"No real effect. How often does luck fool us?", ok:L => L.ef === 0 && L.sim }
  ];
  function live5Card(){
    const L = needLive(); if(!L.sim) goS5(L); const p = L.out / 10, c = L.ch, done = c && c.ok(L); return `<div class="vHead">People in each class</div><div class="ovBtns" style="margin-top:0">${SZ5.map(v => chip("size", v, vs(v), v === L.m ? " on" : "")).join("")}</div><div class="vHead" style="margin-top:.6em">Real effect of a hit</div><div class="ovBtns" style="margin-top:0">${EF5.map(v => chip("eff", v, v ? `+${v}` : "none", v === L.ef ? " on" : "")).join("")}</div><div class="vSay">${L.ef ? `<b>${vs(p, 0)} in 100</b> classes land outside the grey and notice it.` : `Nothing is going on, but luck fools <b>${vs(p, 0)} in 100</b> classes.`}</div>${chalB(L, c && c.h, done, chip("resim", 1, "Again"))}`;
  }
  const again5 = f => (L, v) => { const q = S.q; f(q, +v); if(q.src === "ours") keepOurs(q); return "again"; };
  const ACT5 = {
    cnt:again5((q, d) => { const i = Math.abs(d) - 1; if(q.src === "ex") q.src = "ours"; q.cn[i] = clamp(q.cn[i] + Math.sign(d), 0, 200); }), cnt5:again5((q, d) => { if(q.src === "ex") q.src = "ours"; q.cn[d - 1] = clamp(q.cn[d - 1] + 5, 0, 200); }), clear5:again5(q => { q.cn = [0, 0, 0, 0]; }),
    exam:(L, v) => { const q = S.q, was = q.cn.join(); let n; do n = pick(EX5[q.l] || EX5.b); while(n.join() === was); q.cn = n.slice(); q.src = "ex"; return "again"; }, mine:() => { const o = ours(); S.q.cn = o ? o.n.slice() : [0, 0, 0, 0]; S.q.src = "ours"; return "again"; },
    size:(L, v) => { L.m = +v; goS5(L); }, eff:(L, v) => { L.ef = +v; goS5(L); }, resim:L => goS5(L), chal:L => nextCh(L, CH5)
  };

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEALS = ["back", "same", "keep", "count", "bag", "rule", "which", "second", "other", "chances", "flat", "exact", "curve", "pattern", "why", "rest", "level", "peek", "s0", "s1", "s2", "s3", "s4", "s5", "share"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 };
  const CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 3:HAND3, 4:HAND4 }, LISTS = { 1:Q1, 2:Q2, 3:T3, 4:Q4, 5:Q5 }, MK = { 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 };
  const LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 }, THK = { cnt1, of2, pm3, best3, band5, hyp, cpu3, now4, day3, RMB };
  const listOf = (t, l) => LISTS[t][l].map(z => () => MK[t](z, l));
  /* the question card */
  const CP = {
    1:(q, R) => ({ t:"Match or not?", s:"One bag, two games", ic:"bag", slot:`Take two counters. You win if ${WW1[q.win]}.<br>Put the first one back, or keep it: which game is better?`, note:`The bag has ${plural(q.r, "red")} and ${plural(q.b, "blue")}.` }),
    2:(q, R) => { const c = CX2[q.cx], W = TG2[q.tg][0]; return { t:"Follow the crowd", s:c.n, ic:"bag", slot:q.find ? `${R.N} people each take two ${c.its} and keep them.<br>${R.k} of them get ${W}. What is in the ${c.at}?` : `${R.N} people each take two ${c.its} and keep them.<br>How many get ${W}?`, note:q.find ? `There are ${R.n} ${c.its} in the ${c.at}, red and blue.` : `${c.all} It has ${plural(q.r, "red")} and ${plural(q.b, "blue")}.` }; },
    3:(q, R) => ({ t:"Fair bag", s:`Round ${rounds3()}: ${q.T} counters each`, ic:"bag", slot:`A player takes two counters, keeps them, and wins if they match.<br>Who can build the fairer game?`, note:`Fair means a match half the time. Each team mixes reds and blues to make ${q.T}.` }),
    4:(q, R) => ({ t:"First or last?", s:"Prizes in envelopes", ic:"line", slot:`${cap(wN(q.n))} people take an envelope each. ${q.w === 1 ? "One has" : `${cap(wN(q.w))} have`} a prize inside.<br>Is it better to go first or last?`, note:"Nobody opens theirs until everyone has one." }),
    5:(q, R) => ({ t:"Does it remember?", s:"Sort it, then test it", ic:"ask", slot:"Something happens, then something else.<br>Does the first one change the chance of the second?", note:q.src === "ours" ? `Your class’s two shots are here: ${R.N} people.` : "Sort them by thinking. Then use results to test the hard one." })
  };
  /* your own */
  const OWN = { 1:["4", "3", "m"], 2:["4", "3", "rr"], 3:["10"], 4:["6", "2"] };
  const grid = (d, a) => { let b = d; for(let v = d; v <= 12; v += d) if(Math.abs(v - a) < Math.abs(b - a)) b = v; return b; };
  const selW = (id, L, v, w) => `<select id="${id}" aria-label="${w}">${L.map(z => `<option value="${z[0]}"${z[0] === v ? " selected" : ""}>${z[1]}</option>`).join("")}</select>`, LW = t => `<span class="lab">${t}</span>`;
  const OWNF = {
    1:{ form:() => ({ title:"Your own bag", html:LW("Reds") + inW("oR", OWN[1][0], "Reds") + LW("Blues") + inW("oB", OWN[1][1], "Blues") + LW("To win") + selW("oW", [["m", "they match"], ["d", "they are different"]], OWN[1][2], "What wins"), note:"Up to 10 counters in all." }), read:() => { const r = whole("oR"), b = whole("oB"), win = $("oW").value; if(!(r >= 1 && b >= 1)) return { err:"Use at least 1 red and 1 blue, in whole numbers." }; if(r + b > 10) return { err:`That is ${r + b} counters. Use up to 10, so the squares are big enough to read.` }; if(r + b < 3) return { err:"Use at least 3 counters." }; OWN[1] = [String(r), String(b), win]; return { r, b, win }; } },
    2:{ form:() => ({ title:"Your own bag for the crowd", html:LW("Reds") + inW("oR", OWN[2][0], "Reds") + LW("Blues") + inW("oB", OWN[2][1], "Blues") + LW("Follow") + selW("oT", [["rr", "two reds"], ["bb", "two blues"], ["one", "exactly one red"], ["pair", "a matching pair"]], OWN[2][2], "What to follow"), note:"Use at least 2 of each, and up to 10 in all." }), read:() => { const r = whole("oR"), b = whole("oB"), tg = $("oT").value; if(!(r >= 2 && b >= 2)) return { err:"Use at least 2 reds and 2 blues, in whole numbers." }; if(r + b > 10) return { err:`That is ${r + b} counters. Use up to 10, so that the crowd fits.` }; OWN[2] = [String(r), String(b), tg]; const n = r + b; return { r, b, tg, cx:S.q.cx || "bag", find:0, C:grid(n, 8), D:grid(n - 1, 6) }; } },
    3:{ form:() => ({ title:"Your own round", html:LW("Counters") + inW("oN", OWN[3][0], "Counters in each bag"), note:"Each team’s bag: 6 to 36 counters. Is there an exactly fair one?" }), read:() => { const T = whole("oN"); if(!(T >= 6 && T <= 36)) return { err:"Use a whole number from 6 to 36." }; OWN[3] = [String(T)]; return mk3(T, "own"); } },
    4:{ form:() => ({ title:"Your own line", html:LW("People") + inW("oN", OWN[4][0], "People in the line") + LW("Prizes") + inW("oW", OWN[4][1], "Prizes"), note:"Up to 10 people, one envelope each." }), read:() => { const n = whole("oN"), w = whole("oW"); if(!(n >= 3 && n <= 10)) return { err:"Use 3 to 10 people." }; if(!(w >= 1)) return { err:"Use at least 1 prize." }; if(w > n - 1) return { err:"Somebody has to miss out. Use fewer prizes than people." }; OWN[4] = [String(n), String(w)]; return w === 1 ? { n, w, C:n * Math.round((n < 7 ? 20 : 10)), D:0 } : { n, w, C:grid(n, 8), D:grid(n - 1, 6) }; } }
  };


  /* ---------------- which tab ---------------- */
  const REVEAL = REVEALS;
  function derive(q){ return DER[q.tab](q); }
  function stepsFor(add, q, R, set){ STP[q.tab](add, q, R, set); }
  function sceneRaw(k){ return SCN[S.q.tab](k); }
  function liveCard(){ return CARD[S.q.tab](); }
  function makeQ(t, set){ return pick(listOf(t, set.lvl))(); }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => listOf(t, S.set.lvl)[0](); });
  const okQ = () => ({ ok:true });
  function qSig(q){ return JSON.stringify([q.tab, q.r, q.b, q.win, q.cx, q.C, q.D, q.tg, q.k, q.T, q.n, q.w, q.set, q.tab === 5 ? q.cn : 0]); }

  /* ---------------- the question card ---------------- */
  const lvlH = () => `<span class="lvlRow">Level <span class="lvls" role="group" aria-label="Level">${Object.keys(LVW).map(l => `<button type="button" data-lvl="${l}" aria-pressed="${S.set.lvl === l}">${LVW[l]}</button>`).join("")}</span></span>`;
  function cardParts(){ const o = CP[S.q.tab](S.q, S.R); return { t:o.t, s:o.s, slot:o.slot, fig:cardFig(o.W || 520, o.H || 150, 17), note:`${o.note}${lvlH()}`, ic:IC[o.ic] }; }
  HOOK.on("click", e => { const b = e.target.closest("[data-lvl]"); if(!b) return; const el = $("lvlSel"); el.value = b.dataset.lvl; el.dispatchEvent(new Event("change")); const n = document.querySelector(`[data-lvl="${b.dataset.lvl}"]`); if(n) n.focus({ preventScroll:true }); });

  /* ---------------- buttons and hands ---------------- */
  function onAct(act, v){ if(!atRest()) return; const f = ACT[S.q.tab][act]; if(!f) return; if(!(S.run && S.run.rv)) stopRun(); const z = f(needLive(), v); if(z === "new") return; if(z === "again"){ const id = curId(); S.R = derive(S.q); rework(); if(IDX[id] != null && S.step !== IDX[id]){ S.step = IDX[id]; S.pr = 1; REST.clear(); draw(); } return; } REST.clear(); draw(); }
  const HANDS = p => { const h = HAND[S.q.tab]; return h && liveOn() ? h.at(p) : null; };
  function handDown(p){ const z = HANDS(p); if(z == null) return false; stopRun(); if(HAND[S.q.tab].down(z, needLive())){ S.drag = z; return true; } REST.clear(); draw(); return false; }
  function handMove(p){ const D = S.drag; if(D) HAND[S.q.tab].move(p, D, needLive()); }
  function handUp(){}
  function handOver(p){ const z = HANDS(p); return z == null ? "" : z.drag ? "grab" : "pointer"; }
  function dynText(){ return null; }
  function onDraw(){ if(S.q.tab === 3 && curId() === "score" && atRest()) bank3(); }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ACT(){ return ACT; },
      get ACT1(){ return ACT1; },
      get ACT2(){ return ACT2; },
      get ACT3(){ return ACT3; },
      get ACT4(){ return ACT4; },
      get ACT5(){ return ACT5; },
      get BD(){ return BD; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH2(){ return CH2; },
      get CH3(){ return CH3; },
      get CH4(){ return CH4; },
      get CH5(){ return CH5; },
      get CL(){ return CL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CX2(){ return CX2; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EF5(){ return EF5; },
      get EQ(){ return EQ; },
      get EX5(){ return EX5; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND3(){ return HAND3; },
      get HAND4(){ return HAND4; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOLD_(){ return HOLD_; },
      get IC(){ return IC; },
      get ID3(){ return ID3; },
      get IDX(){ return IDX; },
      get KEPT(){ return KEPT; },
      get L2(){ return L2; },
      get LASTR(){ return LASTR; },
      get LB2(){ return LB2; },
      get LINE(){ return LINE; },
      get LISTS(){ return LISTS; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get LW(){ return LW; },
      get MAXG(){ return MAXG; },
      get MC(){ return MC; },
      get MIN5(){ return MIN5; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORD4(){ return ORD4; },
      get OURS(){ return OURS; },
      get OVS(){ return OVS; },
      get OWN(){ return OWN; },
      get OWNF(){ return OWNF; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PL4(){ return PL4; },
      get PN(){ return PN; },
      get PR2(){ return PR2; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PW5(){ return PW5; },
      get PWAIT(){ return PWAIT; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get Q4(){ return Q4; },
      get Q5(){ return Q5; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get REVEALS(){ return REVEALS; },
      get RMB(){ return RMB; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCN(){ return SCN; },
      get SCORE(){ return SCORE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get SZ5(){ return SZ5; },
      get T3(){ return T3; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARGET(){ return TARGET; },
      get TC5(){ return TC5; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TG2(){ return TG2; },
      get THING(){ return THING; },
      get THK(){ return THK; },
      get TW(){ return TW; },
      get TW5(){ return TW5; },
      get V2(){ return V2; },
      get VF(){ return VF; },
      get WD5(){ return WD5; },
      get WL(){ return WL; },
      get WN1(){ return WN1; },
      get WS5(){ return WS5; },
      get WW1(){ return WW1; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get again3(){ return again3; },
      get again5(){ return again5; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axes3(){ return axes3; },
      get axisS(){ return axisS; },
      get bagF(){ return bagF; },
      get bagOf(){ return bagOf; },
      get bagS(){ return bagS; },
      get bagW(){ return bagW; },
      get ballH(){ return ballH; },
      get bank3(){ return bank3; },
      get barP(){ return barP; },
      get bars3S(){ return bars3S; },
      get best3(){ return best3; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blankOf(){ return blankOf; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get braceV(){ return braceV; },
      get branchS(){ return branchS; },
      get buildSteps(){ return buildSteps; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get callN(){ return callN; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chance2(){ return chance2; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt1(){ return cnt1; },
      get cntS(){ return cntS; },
      get cntW(){ return cntW; },
      get coinH(){ return coinH; },
      get count5(){ return count5; },
      get countCard5(){ return countCard5; },
      get counterH(){ return counterH; },
      get cpu3(){ return cpu3; },
      get crowd2(){ return crowd2; },
      get crowdS(){ return crowdS; },
      get curId(){ return curId; },
      get curve3S(){ return curve3S; },
      get curveF(){ return curveF; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get day3(){ return day3; },
      get deal4(){ return deal4; },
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
      get dieH(){ return dieH; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duoH(){ return duoH; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get enough(){ return enough; },
      get envH(){ return envH; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqU(){ return eqU; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fU(){ return fU; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get formOf(){ return formOf; },
      get fracOr(){ return fracOr; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fresh4(){ return fresh4; },
      get ft(){ return ft; },
      get gBtn(){ return gBtn; },
      get gO(){ return gO; },
      get gapT(){ return gapT; },
      get gcd(){ return gcd; },
      get goIn(){ return goIn; },
      get goRun(){ return goRun; },
      get goS5(){ return goS5; },
      get goneH(){ return goneH; },
      get got(){ return got; },
      get grid(){ return grid; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hashS(){ return hashS; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hoopH(){ return hoopH; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get in100(){ return in100; },
      get inP(){ return inP; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isCpu(){ return isCpu; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get items(){ return items; },
      get keepOurs(){ return keepOurs; },
      get kept(){ return kept; },
      get kp3(){ return kp3; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineF(){ return lineF; },
      get lineS(){ return lineS; },
      get lines(){ return lines; },
      get listAnd(){ return listAnd; },
      get listOf(){ return listOf; },
      get live1(){ return live1; },
      get live1Card(){ return live1Card; },
      get live2(){ return live2; },
      get live2Card(){ return live2Card; },
      get live2S(){ return live2S; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live5(){ return live5; },
      get live5Card(){ return live5Card; },
      get live5S(){ return live5S; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get lnS(){ return lnS; },
      get lollyH(){ return lollyH; },
      get look(){ return look; },
      get look4S(){ return look4S; },
      get lookC(){ return lookC; },
      get luck(){ return luck; },
      get luck5(){ return luck5; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get match3(){ return match3; },
      get met(){ return met; },
      get midB(){ return midB; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mk5(){ return mk5; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get near2(){ return near2; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextCh(){ return nextCh; },
      get niceT(){ return niceT; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get now4(){ return now4; },
      get numV(){ return numV; },
      get of2(){ return of2; },
      get ofN(){ return ofN; },
      get ofS(){ return ofS; },
      get off3(){ return off3; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get open3S(){ return open3S; },
      get open4(){ return open4; },
      get optsL(){ return optsL; },
      get ours(){ return ours; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p1c(){ return p1c; },
      get p3L(){ return p3L; },
      get pN(){ return pN; },
      get pairF(){ return pairF; },
      get pairG(){ return pairG; },
      get pairH(){ return pairH; },
      get pairPic(){ return pairPic; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pat3S(){ return pat3S; },
      get pcs(){ return pcs; },
      get pct(){ return pct; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pileOf(){ return pileOf; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plateF(){ return plateF; },
      get play1(){ return play1; },
      get play1S(){ return play1S; },
      get play4(){ return play4; },
      get play4S(){ return play4S; },
      get playCard1(){ return playCard1; },
      get playCard4(){ return playCard4; },
      get playT1(){ return playT1; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get pm3(){ return pm3; },
      get pow5(){ return pow5; },
      get ppl(){ return ppl; },
      get pts(){ return pts; },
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
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rounds3(){ return rounds3; },
      get runOf(){ return runOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scene1(){ return scene1; },
      get scene2(){ return scene2; },
      get scene3(){ return scene3; },
      get scene4(){ return scene4; },
      get scene5(){ return scene5; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get score3(){ return score3; },
      get seat(){ return seat; },
      get seg(){ return seg; },
      get selW(){ return selW; },
      get setCard3(){ return setCard3; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get share5(){ return share5; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sides5(){ return sides5; },
      get signed(){ return signed; },
      get sim5(){ return sim5; },
      get sockH(){ return sockH; },
      get sort5(){ return sort5; },
      get sortCard(){ return sortCard; },
      get spinH(){ return spinH; },
      get sqH(){ return sqH; },
      get square2(){ return square2; },
      get square4(){ return square4; },
      get squareG(){ return squareG; },
      get stairs4(){ return stairs4; },
      get stallH(){ return stallH; },
      get standT(){ return standT; },
      get starH(){ return starH; },
      get stepF(){ return stepF; },
      get stepS(){ return stepS; },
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
      get tabX(){ return tabX; },
      get tally(){ return tally; },
      get tallyL4(){ return tallyL4; },
      get teamHead(){ return teamHead; },
      get teamN(){ return teamN; },
      get thingH(){ return thingH; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get tokH(){ return tokH; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totals3(){ return totals3; },
      get trayP(){ return trayP; },
      get trayS(){ return trayS; },
      get treeG(){ return treeG; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get waitB(){ return waitB; },
      get wake(){ return wake; },
      get walk(){ return walk; },
      get wholeS(){ return wholeS; },
      get why1(){ return why1; },
      get winsC(){ return winsC; },
      get words2(){ return words2; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;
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
  } catch(e){ if(window.__PAQ_DEBUG__) console.error(e); out = ""; }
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
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers of your own." }, o), L.map(z => [z[0], z[1]]), AS_N); };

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
   A SHARE OF A SHARE (ss) — multiply along the branches, then put the
   groups together. The second share is of the people who are left on that
   branch; when the first counter is kept, it isn't the same share.
   ===================================================================== */
const CH1 = {                                                 /* [first, second] */
  sweet:[[[1, 2], [1, 2]], [[2, 5], [2, 5]], [[3, 5], [3, 5]], [[4, 5], [4, 5]], [[1, 5], [1, 5]], [[3, 10], [3, 10]], [[7, 10], [7, 10]], [[9, 10], [9, 10]]],
  mild:[[[3, 5], [1, 2]], [[4, 5], [1, 2]], [[2, 5], [1, 2]], [[7, 10], [1, 2]], [[4, 5], [3, 10]], [[3, 5], [3, 10]], [[9, 10], [2, 5]], [[1, 2], [3, 10]], [[7, 10], [2, 5]]],
  medium:[[[2, 3], [3, 4]], [[1, 4], [2, 3]], [[5, 6], [3, 5]], [[3, 4], [2, 3]], [[1, 3], [3, 4]], [[1, 6], [1, 2]], [[3, 4], [1, 3]], [[5, 6], [1, 4]], [[2, 3], [1, 4]]],
  spicy:[[[5, 8], [2, 5]], [[3, 7], [2, 3]], [[7, 9], [3, 5]], [[4, 9], [3, 8]], [[5, 6], [4, 5]], [[7, 8], [2, 7]], [[3, 8], [4, 9]]]
}, ch2 = (level, ok) => { for(let i = 0; i < 200; i++){ const [a, b] = pick(CH1[level]), z = half() ? [a, b] : [b, a], A = rat(...z[0]), B = rat(...z[1]); if(!ok || ok(A, B)) return [A, B]; } return [rat(1, 2), rat(1, 2)]; };
const cxI = level => pick(level === "sweet" ? ["hoop", "bin", "ring"] : ["hoop", "bin", "ring", "seed", "light"]), TWX = { hoop:"hoop", bin:"bin", ring:"ring" };
/* the first and second chance, said once when they are the same */
const eachW = (c, a, b, as) => sameQ(a, b) ? `${c.each(chT(a, as))}, and one doesn’t change the next.` : `The first ${c.it} ${c.f} with a chance of ${chT(a, as)}, and the second with a chance of ${chT(b, as)}. ${NOCH}`;
/* after a check it lands on the step that answers the question. The price is only for a question about money */
const landO = (d, ids, o) => { o = Object.assign({ land:d }, o); if(!o.only) o.only = o.land === "price" ? ids.concat(["price"]) : ids; return o; };
const modI = (k, a, b, o) => { o = landO("chances", ["first", "second", "rest", "chances", "square"], o); const f = crowdFor(a, b); return f && TWX[k] ? twQ({ tab:1, cx:k, a:[a.n, a.d], b:[b.n, b.d], C:f[0], D:f[1], prize:o.prize || 10 }, o) : {}; };
const allR = r => r === 2 ? "both" : `all ${r}`;
/* ---------- people on a tree: fill in the numbers ---------- */
function ssPeople(level){
  const [a, b] = ch2(level === "sweet" ? "sweet" : "mild"), k = pick(["hoop", "bin", "ring"]), c = INDC[k], N = 100, n1 = N * a.v, n = [n1 * b.v, n1 * (1 - b.v), (N - n1) * b.v, (N - n1) * (1 - b.v)].map(r6); if(![n1, ...n].every(isInt)) return null;
  const mix = level === "sweet" ? [[1, 0], [1, 1], [1, 2]] : [[1, 0], [1, 1], [1, 2], [1, 3]], val = [[n1, N - n1], n], P = trOv({ br:[2, 2], node:NDI(c), ch:[[chN(a), null], [chN(b), null, chN(b), null]], n:[[...val[0]], [...n]].map((R, s) => R.map((v, i) => mix.some(z => z[0] === s && z[1] === i) ? { box:1 } : `${v}`)), root:String(N), W:400, endW:30, gap:78, pw:52, sm:{ gap:86 }, md:{ gap:84 } }, "A tree with the number of people on each branch"), g = P.g;
  const L = [[n[0], "Both", [[N * b.v, `Take ${chT(b)} of the ${n1} people on that branch, not of all ${N}.`], [n[1], "Those are the ones who miss the second."], [n1, "That is everyone on that branch. Now split them."]]],
    [n[1], "First only", [[n[0], "Those are the ones who get both."], [N - n[0], `Only the ${n1} people on that branch can go there.`], [N * (1 - b.v), `Only the ${n1} people on that branch can go there.`]]],
    [n[2], "Second only", [[n[3], "Those are the ones who miss both."], [n[0], "Those are the ones who get both."], [N * b.v, `Take ${chT(b)} of the ${N - n1} people on that branch.`]]],
    [n[3], "Neither", [[n[2], "Those are the ones who get the second."], [n[1], "Those got the first one."]]]].slice(0, mix.length);
  return OVQ({ cat:"ss-people", key:"ppl", q:`${N} people each have two ${c.its}. ${eachW(c, a, b)} How many people do you expect on each branch?`, ...modI(k, a, b, { start:"first", stop:"first", help:null, land:"rest" }), why:() => `${ofS(b, n1)} is ${n[0]}, and ${ofS(b, N - n1)} is ${n[2]}. The rest of each group miss the second.` },
    L.map(([v, al, s]) => Fn(v, { al:`People: ${al}`, w:"sm" }, s)), P, mix.map(([s, i]) => [g.xs[s], g.node[s][i] + 36]));
}
/* ---------- which rectangle? the chance of both is an area ---------- */
function ssRect(level){
  const [a, b] = ch2(level === "sweet" ? "sweet" : "mild"), k = cxI("sweet"), c = INDC[k], A = a.n * 10 / a.d, B = b.n * 10 / b.d; if(!isInt(A) || !isInt(B)) return null; const n = A * B;
  return BDQ({ cat:"ss-area", key:"rect", q:`${eachW(c, a, b)} The big square is 100 people. Go <b>across</b> for the first ${c.it} and <b>down</b> for the second. Drag the corner to show the people when <b>${c.both}</b>.`, ...modI(k, a, b, { start:"second", stop:"second", land:"square" }), why:() => `Go ${A} tenths across and ${B} tenths down: ${NW(`${A} × ${B}`)} = ${n} of the 100 people. A share of a share is an area.` },
    { mode:"rect", da:10, db:10, H:1, V:1, W:360, fr:true, sol:[B, A], ask:"Drag the corner.", chk:(r, q) => r === B && q === A || (r === A && q === B && A !== B ? "Across is for the first one. Swap them round." : q === A ? "The first one is right. Look at the second." : r === B ? "The second one is right. Look at the first." : "Each small square is one tenth across and one tenth down.") });
}
/* ---------- the chance of both ---------- */
function ssBoth(level){
  const as = level === "medium" ? pick(["f", "d", "p"]) : level === "spicy" ? "f" : level === "mild" ? pick(["f", "d"]) : "f", [a, b] = as === "f" ? ch2(level) : [rat(pick([15, 35, 45, 60, 70, 85, 25, 65]), 100), rat(pick([20, 40, 60, 80, 30, 90]), 100)].map((z, i, L) => level === "mild" ? rat(rnd(2, 9), 10) : z), p = rMul(a, b), k = cxI(level), c = INDC[k], low = lowL(level), N = low ? 100 : 0;
  return NUMQ({ cat:"ss-both", key:"both" + as, q:`${c.two(nmI())} ${eachW(c, a, b, as)} What is the chance that <b>${c.both}</b>?`, pic:low && as === "f" ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [chN(b), chN(nQ(b)), chN(b), chN(nQ(b))]], ends:ENDI(c), hot:level === "sweet" ? [0] : [], endW:96, W:430, gap:58 }) : "", ...modI(k, a, b, { start:"first", stop:low ? "second" : "second" }), calc:as !== "f" && !low, why:() => `Multiply: it is a share of a share. ${NW(`${chT(a, as)} × ${chT(b, as)}`)} = ${as === "f" ? cntF(a.n * b.n, a.d * b.d) : chT(p, as)}.${as === "p" ? ` As decimals that is ${NW(`${vs(a.v)} × ${vs(b.v)}`)}.` : ""}` },
    [chF(p, as, [[rAdd(a, b), "That adds the chances. For both, take a share of a share: multiply."], [rat(a.n * b.n, a.d + b.d), "Multiply the tops, and multiply the bottoms."], as !== "f" ? [p.v * 10, "Check the decimal point: a tenth of a tenth is a hundredth."] : 0, as === "p" ? [p.v * 100, "Turn the percentages into decimals first."] : 0, [rMul(nQ(a), nQ(b)), `That is the chance that ${c.none}.`], [rMul(rAdd(a, b), rat(1, 2)), "That is halfway between the two chances. Both has to be less likely than either one."]])], "@0@");
}
/* ---------- which calculation? ---------- */
function ssWay(level){
  const [a, b] = ch2(level === "sweet" ? "mild" : level, (x, y) => !sameQ(x, y) || level === "sweet"), k = cxI(level), c = INDC[k], na = nQ(a), nb = nQ(b), T = z => chT(z), m2 = (x, y) => `${T(x)} × ${T(y)}`, w = pick(level === "sweet" ? ["both", "first", "none"] : level === "mild" ? ["first", "none", "one"] : ["one", "none", "second", "one"]);
  const Z = { both:[c.both, NW(m2(a, b)), "Both: a share of a share."], first:[`the first ${c.it} ${c.f} and the second ${c.nf}`, NW(m2(a, nb)), "Follow one branch, then the next."], second:[`the first ${c.it} ${c.nf} and the second ${c.f}`, NW(m2(na, b)), "Follow one branch, then the next."], none:[c.none, NW(m2(na, nb)), "Take the share that is left each time."], one:[c.one, `${NW(m2(a, nb))} <wbr>+ ${NW(m2(na, b))}`, "There are two ways, so put the two groups together."] }, L = [[Z[w][1]]].concat([[NW(`${T(a)} + ${T(b)}`), "Adding is for putting groups of people together, not for one thing then another."], [Z.both[1], "That is the chance of both."], [Z.first[1], w === "one" ? `That is only one of the two ways. The first can miss and the second ${c.f}.` : `That is the first only.`], [Z.none[1], "That is the chance of neither."], [`${NW(m2(a, nb))} <wbr>× ${NW(m2(na, b))}`, "One person can’t be on both branches. Put the two groups together."]].filter(z => z[0] !== Z[w][1]));
  return CH({ cat:"ss-way", key:"way" + w, q:`${eachW(c, a, b)} Which one gives the chance that <b>${Z[w][0]}</b>?`, pic:lowL(level) ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(na)], [chN(b), chN(nb), chN(b), chN(nb)]], ends:ENDI(c), endW:96, W:430, gap:60 }) : "", ...(lowL(level) ? {} : modI(k, a, b, { after:true, land:"chances" })), why:() => `${Z[w][2]} ${Z[w][1]}.` }, [L[0]].concat(w === "one" ? [L.find(z => (z[1] || "").startsWith("That is only one")), L.find(z => (z[1] || "").startsWith("One person")), L[1]] : shuffle(L.slice(1, -1)).slice(0, 3)).filter(Boolean), 4);
}
/* ---------- exactly one ---------- */
function ssOne(level){
  const as = level === "medium" ? pick(["f", "d"]) : "f", [a, b] = as === "f" ? ch2(level) : [rat(pick([6, 7, 8, 9]), 10), rat(pick([3, 5, 6, 8]), 10)], x = rMul(a, nQ(b)), y = rMul(nQ(a), b), p = rAdd(x, y), k = cxI(level), c = INDC[k], low = lowL(level), D = a.d * b.d;
  return NUMQ({ cat:"ss-one", key:"one" + as, q:`${c.two(nmI())} ${eachW(c, a, b, as)} What is the chance that <b>${c.one}</b>?`, pic:low ? treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [chN(b), chN(nQ(b)), chN(b), chN(nQ(b))]], ends:ENDI(c), endW:96, W:430, gap:56 }) : "", ...modI(k, a, b, { start:"first", stop:"second" }), calc:as !== "f", why:() => `There are two ways. ${cap(c.y)}, then ${c.x}: ${NW(`${chT(a, as)} × ${chT(nQ(b), as)}`)} = ${as === "f" ? FR(a.n * (b.d - b.n), D) : chT(x, as)}. ${cap(c.x)}, then ${c.y}: ${NW(`${chT(nQ(a), as)} × ${chT(b, as)}`)} = ${as === "f" ? FR((a.d - a.n) * b.n, D) : chT(y, as)}. Put them together: ${as === "f" ? cntF(a.n * (b.d - b.n) + (a.d - a.n) * b.n, D) : chT(p, as)}.` },
    [chF(p, as, [[x, `That is one way. The first can miss and the second ${c.f}.`], [y, `That is one way. The first ${c.f} and the second can miss.`], [nQ(rMul(nQ(a), nQ(b))), "That is at least one. It counts the people with both."], [nQ(rMul(a, b)), "That also counts the people with none."], [rMul(x, y), "One person can’t be on both branches. Add the two groups."], [rAdd(a, b), "Follow each branch, then add the two ends that count."]])], "@0@");
}
/* ---------- the second branches when one is kept ---------- */
const TK = [["counter", "counters", "a bag"], ["lolly", "lollies", "a jar"], ["sock", "socks", "a drawer"], ["ticket", "tickets", "a box"]], fN = (n, d) => FN(n, d);
function crowdK(r, b){ const n = r + b; for(const [C, D] of [[6, 5], [10, 4], [8, 6], [7, 6], [8, 7], [10, 9], [9, 8], [12, 11], [6, 10], [12, 5], [10, 6]]){ const N = C * D, n1 = N * r / n; if([C * r / n, n1, n1 * (r - 1) / (n - 1), (N - n1) * r / (n - 1), D * r / (n - 1), D * (r - 1) / (n - 1)].every(isInt)   /* whole people on every branch, and whole rows in the square with a step */) return [C, D]; } return null; }
const modK = (r, b, tg, o) => { o = landO("chances", ["first", "bag", "second", "other", "chances", "square"], o); const f = crowdK(r, b); return f ? drQ({ tab:2, r, b, C:f[0], D:f[1], tg, cx:"bag", find:0 }, o) : {}; };
function bagRB(level){ for(let i = 0; i < 400; i++){ const m = level === "sweet" ? 3 : level === "mild" ? 4 : 6, r = rnd(2, m), b = rnd(2, m), n = r + b; if(level === "sweet" && n > 5 || level !== "spicy" && !crowdK(r, b) || r === b && level !== "sweet") continue; return [r, b]; } return [3, 2]; }
function ssKept(level){
  const [r, b] = bagRB(level), n = r + b, keep = level === "sweet" || level === "medium" || half(), n2 = keep ? n - 1 : n, v = [[r, n], [b, n], [keep ? r - 1 : r, n2], [b, n2], [r, n2], [keep ? b - 1 : b, n2]], bx = level === "sweet" ? [2, 4] : level === "mild" ? [2, 5] : [2, 3, 4, 5], z = i => bx.includes(i) ? { box:1 } : fN(...v[i]);
  const P = trOv({ br:[2, 2], node:NDC(), ch:[[z(0), z(1)], [z(2), z(3), z(4), z(5)]], ends:["RR", "RB", "BR", "BB"], endW:56, W:470, gap:88, top:-18, pw:38, fc:18, sm:{ gap:106, top:-24 }, md:{ gap:96, top:-20 } }, "A tree diagram for two counters"), g = P.g, wR = (i) => i === 2 ? "Red, after a red" : i === 3 ? "Blue, after a red" : i === 4 ? "Red, after a blue" : "Blue, after a blue";
  return OVQ({ cat:"ss-kept", key:"kept" + keep, q:`A bag has ${bagW(r, b)} counters. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. Fill in the tree.`, pic:"", ...(keep ? modK(r, b, "rr", { start:"first", stop:"first", land:"other" }) : {}), why:() => keep ? `${n - 1} counters are left. After a red, ${r - 1} ${r === 2 ? "is" : "are"} red: ${FR(r - 1, n - 1)}. After a blue, ${allR(r)} reds are still there: ${FR(r, n - 1)}. The two branches always add to 1.` : `The bag is full again, so the chances are the same as the first time: ${FR(r, n)} and ${FR(b, n)}.` },
    bx.map(i => Fq(rat(...v[i]), { noW:true, ch:true, al:wR(i), slips:keep ? [[rat(i === 2 || i === 4 ? r : b, n), "That is the chance with a full bag. One counter is in your hand."], [rat(i === 2 || i === 4 ? r - 1 : b - 1, n), `Only ${n - 1} counters are left in the bag.`], i === 2 || i === 5 ? [rat(i === 2 ? r : b, n - 1), `There is one ${i === 2 ? "red" : "blue"} fewer too: it is in your hand.`] : [rat(i === 4 ? r - 1 : b - 1, n - 1), `You kept a ${i === 4 ? "blue" : "red"}, so every ${i === 4 ? "red" : "blue"} is still in the bag.`]] : [[rat(i === 2 || i === 4 ? r - 1 : b - 1, n - 1), "It went back, so the bag is full again."]] })), P, bx.map(i => g.mid(1, i - 2, .74)));
}
/* ---------- does it remember? ---------- */
const DEP = [
  ["Take a sock, put it on, then take another", "d", "The first sock is gone from the drawer."], ["Roll a die twice", "i", "A die has no memory."], ["Flip a coin, then roll a die", "i", "The coin can’t change the die."], ["Eat a lolly from a jar, then take another", "d", "There is one lolly fewer."], ["Take a counter, put it back, shake, then take another", "i", "The bag is full again."], ["Draw two raffle tickets, one after the other, without putting any back", "d", "The first ticket can’t win again."],
  ["Spin a spinner twice", "i", "The spinner is the same each time."], ["Choose a captain, then a vice-captain, from one team", "d", "The captain can’t be chosen again."], ["Choose a player from Team A, then one from Team B", "i", "They come from different teams."], ["Flip five heads in a row, then flip again", "i", "The coin doesn’t know what happened before."], ["Deal two word cards to one person from one pile", "d", "The first card has left the pile."], ["Guess two quiz questions on different topics", "i", "One guess doesn’t change the other."], ["Choose two different students for two jobs", "d", "The first student can’t have both jobs."], ["Plant a seed in each of two pots in different gardens", "i", "One seed doesn’t change the other."]
];
function ssRem(level){ const k = level === "sweet" ? 3 : 4, B = DEP.map(shuffle), G3 = ["d", "i"].map(z => shuffle(DEP.filter(x => x[1] === z))), L = shuffle([G3[0][0], G3[1][0]].concat(shuffle([G3[0][1], G3[1][1]]).slice(0, k - 2))); void B;
  return SORTQ({ cat:"ss-dep", key:"dep", q:level === "sweet" ? "Does the second one <b>depend</b> on the first?" : "Is each pair of events <b>independent</b> or <b>dependent</b>?", keep:true, nudge:"Ask: is anything missing, or changed, the second time?", why:() => L.map(z => `${z[0].split(",")[0]}: ${z[2].charAt(0).toLowerCase()}${z[2].slice(1)}`).join(" ") }, L.map(z => [z[0], z[1]]), level === "sweet" ? [["d", "Yes"], ["i", "No"]] : [["i", "Independent"], ["d", "Dependent"]]); }
/* ---------- two from a bag ---------- */
function ssColour(level){
  const [r, b] = bagRB(level === "sweet" ? "mild" : level), n = r + b, keep = half() || level === "spicy", w = pick(level === "mild" ? ["rr", "bb"] : ["rr", "one", "pair", "one"]), K = keep ? n * (n - 1) : n * n, q1 = keep ? r - 1 : r, q2 = keep ? b - 1 : b, rr = r * q1, bb = b * q2, rb = r * b, d2 = keep ? n - 1 : n, k = { rr, bb, one:2 * rb, pair:rr + bb }[w], W = { rr:"two reds", bb:"two blues", one:"one of each colour", pair:"two of the same colour" }[w], alt = keep ? { rr:r * r, bb:b * b, one:2 * rb, pair:r * r + b * b }[w] : { rr:r * (r - 1), bb:b * (b - 1), one:2 * rb, pair:r * (r - 1) + b * (b - 1) }[w], aK = keep ? n * n : n * (n - 1), p = rat(k, K), [it, its, at] = pick(TK), m = (x, y) => NW(`${FR(x, n)} × ${FR(y, d2)}`);
  return NUMQ({ cat:"ss-bag", key:"col" + w + keep, q:`${cap(at)} has ${bagW(r, b)} ${its}. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. What is the chance of <b>${W}</b>?`, pic:lowL(level) ? bagQ([[r], [b]]) : "", ...(keep ? modK(r, b, w, { start:"first", stop:"second" }) : drQ({ tab:1, r, b, win:w === "one" ? "d" : "m" }, { after:true, only:["back", "same"], land:"same" })), calc:false, why:() => `${w === "rr" ? `${m(r, q1)} = ${cntF(rr, K)}.` : w === "bb" ? `${m(b, q2)} = ${cntF(bb, K)}.` : w === "one" ? `Two ways: ${m(r, b)} + ${m(b, r)} = ${NW(`${FR(rb, K)} + ${FR(rb, K)}`)} = ${cntF(k, K)}.` : `Two ways: ${m(r, q1)} + ${m(b, q2)} = ${NW(`${FR(rr, K)} + ${FR(bb, K)}`)} = ${cntF(k, K)}.`}` },
    [chF(p, "f", [[rat(alt, aK), keep ? "That puts the first one back. Here you keep it." : "That keeps the first one. Here it goes back."], w === "one" ? [rat(rb, K), `It can be red then blue, or blue then red.`] : w === "pair" ? [rat(rr, K), "Two blues are the same colour too."] : [rat(w === "rr" ? 2 * r : 2 * b, n), "That adds. For one then another, multiply."], keep ? [rat(k, n * n), `The second one comes from ${n - 1}, not ${n}.`] : 0, [rat(K - k, K), "That is the chance that it doesn’t happen."]])], "@0@");
}
/* ---------- which tree? ---------- */
function ssTree(level){
  const [r, b] = bagRB("mild"), n = r + b, keep = level === "mild" ? half() : true; if(r === b) return null;
  const T = (a, c, d, e) => ({ svg:treeQ({ br:[2, 2], node:NDC(), ch:[[fN(...a[0]), fN(...a[1])], [fN(...c[0]), fN(...c[1]), fN(...d[0]), fN(...d[1])]], W:270, endW:14, gap:56, pw:30, fs:14, fc:15, at:.76 }, "A tree diagram", "mini"), name:e }), F1 = [[r, n], [b, n]], back = T(F1, F1, F1, "the second chances are the same as the first"), kept = T(F1, [[r - 1, n - 1], [b, n - 1]], [[r, n - 1], [b - 1, n - 1]], "one fewer of the colour that was taken"), half0 = T(F1, [[r - 1, n], [b, n]], [[r, n], [b - 1, n]], "one fewer on the top, but not on the bottom"), swap = T(F1, [[r, n - 1], [b - 1, n - 1]], [[r - 1, n - 1], [b, n - 1]], "one fewer of the other colour"), same = T(F1, [[r - 1, n - 1], [b, n - 1]], [[r - 1, n - 1], [b, n - 1]], "a red gone from both");
  const L = keep ? [[kept], [back, "That is the tree when the first counter goes back."], [swap, "Look at the branch after a red. Which colour is missing from the bag?"], [half(1) ? half0 : same, "Look at both parts of the second fractions."]] : [[back], [kept, "That is the tree when the first counter is kept."], [half0, "The bag is full again, so nothing changes."], [swap, "The bag is full again, so nothing changes."]];
  return MC({ cat:"ss-tree", key:"tree" + keep, q:`A bag has ${bagW(r, b)} counters. You take one, <b>${keep ? "keep it" : "put it back"}</b>, then take another. Which tree fits?`, gph:true, two:true, opts:L.map(z => z[0]), whys:L.map(z => z[1] || null), why:() => keep ? `After a red there are ${n - 1} left, and ${r - 1} ${r === 2 ? "is" : "are"} red. After a blue there are ${n - 1} left, and ${allR(r)} reds are still there.` : `It goes back, so every pair of branches is ${FR(r, n)} and ${FR(b, n)}.` });
}
/* ---------- a missing chance ---------- */
function ssBack(level){
  const [a, b] = ch2(level === "spicy" ? "medium" : "mild"), k = cxI(level), c = INDC[k], p = rMul(a, b), w = level === "spicy" && half(), pn = rMul(a, nQ(b)), g = w ? pn : p;
  return NUMQ({ cat:"ss-back", key:"back" + w, q:`${c.two(nmI())} The first ${c.it} ${c.f} with a chance of ${chT(a)}. The chance that ${w ? `the first ${c.f} and the second ${c.nf}` : c.both} is ${chT(g)}. One doesn’t change the next. What is the chance that the second ${c.it} ${c.f}?`, pic:treeQ({ br:[2, 2], node:NDI(c), ch:[[chN(a), chN(nQ(a))], [{ q:"?" }, null, null, null]], ends:[w ? null : fN(p.n, p.d), w ? fN(pn.n, pn.d) : null, null, null], endW:84, W:430, gap:54 }), ...(crowdFor(a, b) && TWX[k] && !w ? twQ({ tab:1, cx:k, a:[a.n, a.d], b:[b.n, b.d], C:crowdFor(a, b)[0], D:crowdFor(a, b)[1], prize:10, k:"back" }, { start:"first", stop:"first" }) : {}), calc:false, why:() => w ? `${NW(`${chT(a)} × ▢`)} = ${chT(pn)}, so the second misses with a chance of ${NW(`${chT(pn)} ÷ ${chT(a)}`)} = ${chT(nQ(b))}. It ${c.f} with a chance of ${chT(b)}.` : `${NW(`${chT(a)} × ▢`)} = ${chT(p)}, so divide: ${NW(`${chT(p)} ÷ ${chT(a)}`)} = ${chT(b)}. Check: ${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(p)}.` },
    [chF(b, "f", [[rMul(a, g), "Multiplying again makes it smaller. Go back along the branch: divide."], w ? [nQ(b), `That is the chance that the second ${c.nf}.`] : [nQ(b), `That is the chance that the second ${c.nf}.`], g.v < a.v ? [rSub(a, g), "That subtracts. The two chances were multiplied, so divide."] : 0])], "@0@");
}
/* ---------- the price of a go ---------- */
const PRZ = [10, 20, 25, 50, 100];
function ssPrice(level){
  for(let i = 0; i < 300; i++){ const [a, b] = ch2(level === "spicy" ? "medium" : "mild"), w = level === "spicy" ? pick(["one", "both"]) : "both", p = w === "both" ? rMul(a, b) : rAdd(rMul(a, nQ(b)), rMul(nQ(a), b)), z = pick(PRZ), be = p.v * z, N = 100, win = p.v * N; if(!isInt(r6(be * 100)) || be < 1 || be > 40 || !isInt(r6(win)) && level !== "spicy") continue; const k = pick(["hoop", "bin", "ring"]), c = INDC[k];
    return NUMQ({ cat:"ss-price", key:"price" + w, q:`${c.two("At one stall, everyone")} They win $${z} if <b>${c[w]}</b>. ${eachW(c, a, b)} What price for a turn breaks even?`, ...modI(k, a, b, { start:"first", stop:"second", land:w === "both" ? "price" : "chances", prize:z }), calc:true, why:() => `${w === "both" ? `The chance of a win is ${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(p)}` : `Two ways to win: ${NW(`${chT(a)} × ${chT(nQ(b))}`)} + ${NW(`${chT(nQ(a))} × ${chT(b)}`)} = ${chT(p)}`}. On average each turn costs the stall ${NW(`${chT(p)} × $${z}`)} = ${money(r6(be))}.` },
      [Fn(r6(be), { al:"The price in dollars" }, [[z * a.v, `That is for one ${c.it} only.`], [z, "Then you pay as much as you can win."], [z * rAdd(a, b).v, "That adds the chances. Both needs a share of a share."], w === "one" ? [z * rMul(a, nQ(b)).v, "That is only one of the two ways to win."] : 0, [z - be, "That is how much the stall keeps from one prize."]])], "$@0@"); }
  return null;
}
/* ---------- three in a row ---------- */
function ssThree(level){
  const bag = level !== "mild" && half(), pw = (L, x) => L.map(z => FR(...z)).join(" × ");
  if(bag){ const r = rnd(3, 5), b = rnd(2, 4), n = r + b, L = [[r, n], [r - 1, n - 1], [r - 2, n - 2]], N = n * (n - 1) * (n - 2), k = r * (r - 1) * (r - 2), p = rat(k, N);
    return NUMQ({ cat:"ss-three", key:"bag3", q:`A box has ${bagW(r, b)} tickets. Three are taken, one after the other, and <b>none go back</b>. What is the chance that <b>all three are red</b>?`, pic:level === "medium" ? bagQ([[r], [b]]) : "", calc:false, why:() => `One red and one ticket fewer each time: ${NW(pw(L))} = ${cntF(k, N)}.` }, [chF(p, "f", [[rat(r * r * r, n * n * n), "That puts the ticket back each time."], [rat(r * (r - 1), n * (n - 1)), "That is only the first two."], [rat(3 * r, n), "Multiply along the branches. A chance can’t be more than 1."], [rat(k, n * n * n), "There is one ticket fewer each time too."]])], "@0@"); }
  const same = level === "mild", a = same ? rat(...pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3]])) : rat(...pick([[1, 2], [2, 3], [3, 4], [4, 5]])), L = same ? [a, a, a] : shuffle([a, rat(1, 2), rat(...pick([[3, 5], [1, 4], [5, 6]]))]), k = cxI(level), c = INDC[k], p = prodQ(L), N = L.reduce((x, z) => x * z.d, 1), T = L.reduce((x, z) => x * z.n, 1), Q4 = same && TWX[k] ? { 2:80, 3:81, 4:64, 5:125 }[a.d] : 0;
  return NUMQ({ cat:"ss-three", key:"three" + same, q:`${c.thr(nmI())} ${same ? `${c.each(chT(a))}, and one doesn’t change the next.` : `The chances are ${chT(L[0])}, then ${chT(L[1])}, then ${chT(L[2])}. ${NOCH}`} What is the chance that <b>${c.all}</b>?`, ...(Q4 ? twQ({ tab:4, cx:k, ps:L.map(z => [z.n, z.d]), N:Q4 }, { start:"go1", stop:"go2", land:"all3" }) : {}), calc:false, why:() => `A share, of a share, of a share: ${xL(L.map(z => chT(z)))} = ${cntF(T, N)}.` },
    [chF(p, "f", [[sumQ(L), "That adds. Take a share of the people who are left each time."], [rMul(L[0], L[1]), "That is only the first two."], same ? [rat(a.n, a.d * 3), "Multiply the chance by itself three times. Don’t share it into three."] : 0, [rat(T, a.d * 3), "Multiply the bottoms too."]])], "@0@");
}
/* ---------- what went wrong? ---------- */
const SSM = {
  add:l => { const [a, b] = ch2(l === "sweet" ? "sweet" : "mild", (x, y) => rAdd(x, y).v <= 1.4), s = rAdd(a, b); return { q:`“I have two goes, and one doesn’t change the next. The chances are ${chT(a)} and ${chT(b)}. So the chance of both is ${NW(`${chT(a)} + ${chT(b)}`)} = ${chT(s)}.”`, L:[["Both is a share of a share, so multiply"], ["The fractions were added the wrong way", "The adding is right, but it doesn’t answer the question."], ["The second chance should be smaller", "One go doesn’t change the next."]], w:`${NW(`${chT(a)} × ${chT(b)}`)} = ${chT(rMul(a, b))}. Both has to be less likely than either one alone.${s.v > 1 ? " A chance can’t be more than 1." : ""}`, o:modI("hoop", a, b, { after:true, land:"chances" }) }; },
  order:l => { const a = rat(...pick([[2, 5], [3, 5], [4, 5], [1, 4]])), x = rMul(a, nQ(a)); return { q:`“Each shot goes in with a chance of ${chT(a)}. Exactly one goes in: ${NW(`${chT(a)} × ${chT(nQ(a))}`)} = ${chT(x)}.”`, L:[["It can also be out, then in"], ["It should be ${a}".replace("${a}", `${chT(a)} + ${chT(nQ(a))}`), "That is 1: a shot goes in, or it doesn’t."], ["The second chance should change", "One shot doesn’t change the next."]], w:`In then out is ${chT(x)}, and out then in is ${chT(x)} too. Put the two groups together: ${chT(rAdd(x, x))}.`, o:modI("hoop", a, a, { after:true, land:"rest" }) }; },
  back:l => { const [r, b] = bagRB("mild"), n = r + b; return { q:`“A bag has ${bagW(r, b)} counters. I take two and keep them. Two reds: ${NW(`${FR(r, n)} × ${FR(r, n)}`)}.”`, L:[["After a red is kept, there are fewer reds and fewer counters"], ["Two reds is on two branches", "It is on one branch: red, then red."], ["It should be added", "One then another is a share of a share, so multiply."]], w:`The second chance is ${FR(r - 1, n - 1)}: one red is in your hand. So ${NW(`${FR(r, n)} × ${FR(r - 1, n - 1)}`)} = ${cntF(r * (r - 1), n * (n - 1))}.`, o:modK(r, b, "rr", { after:true, land:"chances" }) }; },
  top:l => { const [r, b] = bagRB("mild"), n = r + b; return { q:`“A jar has ${bagW(r, b)} lollies. I eat two. Two reds: ${NW(`${FR(r, n)} × ${FR(r, n - 1)}`)}.”`, L:[["There is one red fewer too"], [`The second bottom number should be ${n}`, "One lolly is gone, so there are fewer in the jar."], ["The first fraction should change", "Nothing has gone before the first one."]], w:`After a red is eaten, there ${r === 2 ? "is 1 red" : `are ${r - 1} reds`} in ${n - 1} lollies. So ${NW(`${FR(r, n)} × ${FR(r - 1, n - 1)}`)} = ${cntF(r * (r - 1), n * (n - 1))}.`, o:modK(r, b, "rr", { after:true, land:"chances" }) }; },
  mult:l => { const [r, b] = bagRB("mild"), n = r + b, K = n * (n - 1), A = FR(r * (r - 1), K), B = FR(b * (b - 1), K); return { q:`“Two reds has a chance of ${A}, and two blues ${B}. So a matching pair is ${NW(`${A} × ${B}`)}.”`, L:[["Nobody can be on both branches, so add"], ["The two chances should be the same", "There are different numbers of red and blue."], ["Two blues isn’t a matching pair", "They are the same colour, so they match."]], w:`Two reds is one group of people, and two blues is another. Put them together: ${NW(`${A} + ${B}`)} = ${cntF(r * (r - 1) + b * (b - 1), K)}.`, o:modK(r, b, "pair", { after:true, land:"chances" }) }; }
};
const ssMis = misQ("ss-mis", SSM, { sweet:["add"], mild:["add", "order", "back"], medium:["back", "top", "mult", "order"], spicy:["top", "mult", "back"] });
/* ---------- make one ---------- */
function ssMake(level){
  const p = pick([rat(3, 10), rat(1, 6), rat(2, 5), rat(1, 4), rat(3, 8), rat(2, 15), rat(1, 10)]), ex = { "3/10":[[3, 5], [1, 2]], "1/6":[[1, 2], [1, 3]], "2/5":[[4, 5], [1, 2]], "1/4":[[1, 2], [1, 2]], "3/8":[[3, 4], [1, 2]], "2/15":[[2, 5], [1, 3]], "1/10":[[1, 5], [1, 2]] }[`${p.n}/${p.d}`];
  return MAKEQ({ cat:"ss-make", key:"make", q:`Make a stall with two goes. The chance that <b>both</b> come off has to be exactly ${chT(p)}, and neither go can be certain. What could the two chances be?`, calc:false, why:() => `One way is ${NW(`${FR(...ex[0])} × ${FR(...ex[1])}`)} = ${chT(p)}. There are many others: choose the first, then divide.` },
    [Fq(rat(...ex[0]), { noW:true, al:"The first chance" }), Fq(rat(...ex[1]), { noW:true, al:"The second chance" })], `<span class="uw">first go</span> @0@ <span class="uw">second go</span> @1@`, ([x, y]) => { if(x.x >= 1 || y.x >= 1) return x.x > 1 || y.x > 1 ? "A chance can’t be more than 1." : { nudge:"A chance of 1 is certain. Choose two that aren’t." }; if(x.x <= 0 || y.x <= 0) return "Then nobody would win."; return Math.abs(x.x * y.x - p.v) < 1e-9 || `Yours multiply to ${chT(rat(Math.round(x.fn * y.fn), Math.round(x.fd * y.fd)))}.`; });
}
function ssFind(level){
  const Z = [[4, 6, 2], [6, 4, 1], [5, 5, 0], [3, 7, 0], [6, 9, 0], [4, 2, 0], [3, 1, 0], [6, 3, 0], [7, 3, 0]], [r, b] = pick(Z), n = r + b, p = rat(r * (r - 1), n * (n - 1));
  return NUMQ({ cat:"ss-back", key:"find", q:`A bag has ${n} counters. Some are red and the rest are blue. You take two and keep them. The chance of <b>two reds</b> is ${chT(p)}. How many counters are red?`, calc:false, ...(crowdK(r, b) ? drQ({ tab:2, r, b, C:crowdK(r, b)[0], D:crowdK(r, b)[1], tg:"rr", cx:"bag", find:1 }, { after:true, only:["rule", "which", "first", "second", "other", "square"], land:"which" }) : {}), why:() => `There are ${NW(`${n} × ${n - 1}`)} = ${n * (n - 1)} outcomes, and ${chT(p)} of them is ${r * (r - 1)}. Which number times the one below it is ${r * (r - 1)}? ${NW(`${r} × ${r - 1}`)}. So ${r} are red.` },
    [Fn(r, { al:"How many reds" }, [[r - 1, `${r - 1} × ${r - 2} = ${(r - 1) * (r - 2)}. You need ${r * (r - 1)}.`], [r + 1, `${r + 1} × ${r} = ${(r + 1) * r}. You need ${r * (r - 1)}.`], [p.v * n, "That uses the chance as if it were for one counter."], [b, "That is the number of blues."]])], "@0@ red");
}
/* ---------- kept or put back: which is better? ---------- */
function ssCmp(level){
  const [r, b] = bagRB("medium"), n = r + b, w = pick(["rr", "one"]), a = w === "rr" ? rat(r * r, n * n) : rat(2 * r * b, n * n), z = w === "rr" ? rat(r * (r - 1), n * (n - 1)) : rat(2 * r * b, n * (n - 1)), W = w === "rr" ? "two reds" : "one of each colour", A = a.v > z.v ? 0 : 1;
  return FORMQ({ cat:"ss-kept", key:"cmp" + w, q:`A bag has ${bagW(r, b)} counters. You take two, and you want <b>${W}</b>. Is it better to put the first one back, or to keep it?`, pic:level === "medium" ? bagQ([[r], [b]]) : "", ...modK(r, b, w, { after:true, land:"chances" }), why:() => `Put back: ${cntF(w === "rr" ? r * r : 2 * r * b, n * n)}, about ${abP(a.v)}. Kept: ${cntF(w === "rr" ? r * (r - 1) : 2 * r * b, n * (n - 1))}, about ${abP(z.v)}.` },
    [rowOrd("It is better to", [["put it back", null], ["keep it", null]].map(x => [x[0], w === "rr" ? "Think about how many reds are left for the second go." : "Think about how many of the other colour are left, out of how many."]), A), rowPick("Because", w === "rr" ? [["keeping a red leaves fewer reds"], ["keeping a red leaves fewer blues", "The blues are all still there."], ["it makes no difference to the bag", "One counter is missing from the bag when you keep it."]] : [["keeping one takes away a counter of the colour you don’t need next"], ["keeping one takes away a counter of the colour you need next", "After a red you need a blue. Which one is in your hand?"], ["there are more counters in the bag", "Keeping one leaves fewer."]])]);
}
const SSA = [
  ["The chance that both of two events happen is more than the chance of either one.", "n", "A share of a share is never more than the first share."], ["For two independent events, the chance of both is the two chances multiplied.", "a", "It is a share of a share."], ["The chances on two branches that start at the same place add to 1.", "a", "Everyone on that branch goes one way or the other."], ["When the first counter is kept, the second chance is smaller.", "s", "After a red, red is less likely, but blue is more likely."], ["Exactly one of two is more likely than both.", "s", "It depends on the chances. At 9 in 10, both is more likely."], ["When a counter is put back, the second chance is the same as the first.", "a", "The bag is the same again."], ["If the chance of both is 0.25, each chance is 0.5.", "s", "They could also be 0.25 and 1, or 0.4 and 0.625."], ["You add the chances of the ends of a tree that you want.", "a", "Nobody can be at two ends, so put the groups together."], ["A bag has some red counters. If the first is red and is kept, the next is more likely to be red.", "n", "There is one red fewer."], ["Two goes at 50% each make it certain that one of them comes off.", "n", "A quarter of the people miss both."]
];
const ssAsn = level => asnQ({ cat:"ss-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try some chances of your own, like 1/2 and 9/10." }, SSA, 3);
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it. Mild: count it.
   Medium: chances only, and what is missing. Spicy: work backwards, make
   one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => level => (half() ? f(level) || g(level) : g(level) || f(level));
const PLANS_Q = {
  eo:typeof eoMiss === "undefined" ? null : {
    sweet:[eoMiss, eoTap, eoCount, eoTree, eoChance, eoSame, eoKept, eoLikely, eoTap, eoChance],
    mild:[eoTap, eoCount, eoMiss, eoChance, eoTree, eoHalf, eoSame, eoKept, eoThree, eoLikely],
    medium:[eoTap, eoKept, eoUneq, eoFair, eoCount, eoSame, eoThree, eoExpect, eoLikely, eoChance],
    spicy:[eoMake, eoKept, eoThree, eoFair, eoUneq, eoAsn, eoTap, eoCount, eoSame, eoMakeB] },
  ss:typeof ssPeople === "undefined" ? null : {
    sweet:[ssPeople, ssBoth, ssRect, ssRem, ssWay, ssKept, ssMis, ssOne, ssPeople, ssBoth],
    mild:[ssPeople, ssBoth, ssRect, ssKept, ssRem, ssOne, ssTree, ssColour, ssMis, or2(ssWay, ssThree)],
    medium:[ssBoth, ssKept, ssOne, ssColour, ssBack, ssPrice, ssWay, ssThree, ssMis, or2(ssCmp, ssRem)],
    spicy:[ssMake, ssColour, ssFind, ssThree, ssBack, ssAsn, ssPrice, ssMis, ssCmp, or2(ssWay, ssOne)] },
  al:typeof alPhr === "undefined" ? null : {
    sweet:[alPhr, alTap, alLeft, alOpp, alCh, alDue, alCoin, alMis, alBack, alNone],
    mild:[alTap, alLeft, alCh, alOpp, alBag, alCmp, alMis, alBack, alCoin, or2(alDue, alPhr)],
    medium:[alWay, alCh, alBag, alFew, alTwo, alCmp, alMis, alFind, alBack, or2(alOpp, alPhr)],
    spicy:[alPlan, alFew, alFind, alTwo, alAsn, alBag, alDiff, alCmp, alMis, or2(alOpp, alPhr)] },
  sm:typeof smFit === "undefined" ? null : {
    sweet:[smFit, smPaint, smGo, smRead, smEst, smTrust, smFits, smLuckQ, smPred, smWrong],
    mild:[smPaint, smRead, smPlan, smFit, smEst, smGo, smWrong, smTrust, smExact, or2(smPred, smLuckQ)],
    medium:[smBuild, smTwo, smRead, smGraph, smAgain, smExact, smWrong, smPool, smMean, or2(smMore, smPaint)],
    spicy:[smBuild, smDep, smBack, smSure, smAsn, smGraph, smWrong, smExact, or2(smMore, smLuckQ), or2(smTwo, smMean)] },
  mx:typeof mxWay === "undefined" ? null : { sweet:[mxWay, mxArea], mild:[mxWay, mxArea], medium:[mxWay, mxAlg, mxMoney, mxArea], spicy:[mxAlg, mxMoney, mxWay] }
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["eo", "ss", "al", "sm", "ss", "eo", "mx", "al", "sm", "ss"], mild:["ss", "eo", "al", "sm", "ss", "mx", "al", "eo", "sm", "ss"], medium:["ss", "al", "sm", "eo", "mx", "ss", "al", "mx", "sm", "ss"], spicy:["al", "ss", "sm", "mx", "eo", "ss", "al", "mx", "sm", "ss"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__PAQ_DEBUG__) console.error(e); } } return last; };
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
  "eo-list":"Listing every outcome", "eo-count":"Counting outcomes", "eo-tap":"Finding an event", "eo-chance":"A chance from every outcome", "eo-kept":"When the first one is kept", "eo-why":"Comparing events", "eo-make":"Making a fair game", "eo-mis":"Explaining what is true and what isn’t",
  "ss-people":"People on a tree", "ss-area":"A share of a share as an area", "ss-both":"The chance of both", "ss-way":"Choosing the calculation", "ss-one":"Exactly one", "ss-kept":"Put back or keep", "ss-dep":"Independent or dependent", "ss-bag":"Two from a bag", "ss-tree":"Which tree fits?", "ss-back":"Finding a missing chance", "ss-price":"A price that breaks even", "ss-three":"Three in a row", "ss-make":"Making chances that fit", "ss-mis":"Explaining mistakes with shares",
  "al-word":"At least, at most and the opposite", "al-left":"Who is left?", "al-ch":"The chance of at least one", "al-due":"Is it due?", "al-back":"Back-ups", "al-bag":"At least one from a bag", "al-cmp":"One better go, or more goes", "al-few":"How many goes?", "al-two":"At least two of three", "al-find":"Finding the chance of one go", "al-make":"Making a plan", "al-mis":"Explaining mistakes with at least one",
  "sm-stand":"Choosing a stand-in", "sm-plan":"Planning a simulation", "sm-run":"Reading the goes", "sm-est":"Estimating and predicting", "sm-luck":"Luck and the number of goes", "sm-wrong":"What is wrong with the plan?", "sm-exact":"Against the exact chance", "sm-mis":"What is always true about simulations",
  "mx-way":"Choosing the way in", "mx-other":"Chance with area, money and algebra"
};
const SUB = {
  eo:"Ten questions on listing every outcome: on a list, a grid or a tree. Then count the ones that win.",
  ss:"Ten questions on one thing, then another. The chance of both is a share of a share.",
  al:"Ten questions on at least one. Find the people with none, and take them from everyone.",
  sm:"Ten questions on planning a simulation, running it, and deciding how far to trust it.",
  mix:"Ten questions from the whole topic: outcomes, trees, at least one, and simulations."
};
const DESC = {
  eo:{ sweet:"Two spinners, two coins and a grid to tap.", mild:"Two dice and three coins. Which outcomes count?", medium:"Counters that are kept, unequal spinners and fair games.", spicy:"Make a game fair, and say what is always true." },
  ss:{ sweet:"100 people walk along a tree. Where do they end up?", mild:"People, then chances. Put the counter back, or keep it.", medium:"Chances only. Find the one that is missing.", spicy:"Work backwards, and make a stall of your own." },
  al:{ sweet:"What does “at least one” mean, and who is left?", mild:"Take the ones with none from 1. Back-ups and bags.", medium:"How many goes do you need? At least two of three.", spicy:"Spend $10 well, and find the chance of one go." },
  sm:{ sweet:"Choose a stand-in, and read a few goes.", mild:"Plan it, run it, and say how much luck there is.", medium:"Numbers 00 to 99, graphs, and plans that go wrong.", spicy:"Events that depend on each other, and working backwards." },
  mix:{ sweet:"Pictures, people and stand-ins from the whole topic.", mild:"Grids, trees, at least one, and simulations.", medium:"Choose the way in. Chances only.", spicy:"Work backwards, and chance with area, money and algebra." }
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
window.__PAQ__ = { FX, markF, bdH, lineB, barB, rectB, lineSpots, chF, treePk, gridPk, rowPk, spinPk, crowdFor, Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
