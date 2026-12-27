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
ENG.al = (function(HOOK){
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
  const STORE = "mmt.atLeastOne.v1";
  const TABS = [1, 2, 3, 4, 5];
  const TAG = { 1:"Who is left?", 2:"Everybody up!", 3:"Best $10", 4:"At least, at most", 5:"Back-ups" };
  const SET0 = { tab:1, lvl:"a", form:"f", foe:"team" };
  const IC = {
    left:`<rect x="3" y="4" width="4.500" height="16" rx="1"/><rect x="9.750" y="8" width="4.500" height="12" rx="1"/><rect x="16.500" y="11.500" width="4.500" height="8.500" rx="1"/>`,
    up:`<circle cx="7" cy="5.500" r="2.500"/><path d="M7 8.500V15M3.500 11h7M7 15l-2.500 6M7 15l2.500 6"/><circle cx="17.500" cy="13" r="2.300"/><path d="M14 21h7M17.500 15.500V21"/>`,
    stall:`<path d="M4 10V20.500h16V10M3 10l2-6.500h14L21 10M3 10c0 1.700 1.300 3 3 3s3-1.300 3-3c0 1.700 1.300 3 3 3s3-1.300 3-3c0 1.700 1.300 3 3 3s3-1.300 3-3"/>`,
    piles:`<path d="M3 20.500h18M6 20.500v-5M10 20.500V6M14 20.500V11M18 20.500v-3"/>`,
    lamp:`<path d="M8.500 15.500c-1.800-1.200-3-3-3-5.200a6.500 6.500 0 0 1 13 0c0 2.200-1.200 4-3 5.200V18h-7zM9.500 21.500h5"/>`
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
  const cU = (n, d) => S.set.form === "f" || !ends10(rat(n, d)) ? FR(n, d) : cH(rat(n, d));
  /* a percentage: exact if it has up to two decimal places, else to one, with ≈ or “about” */
  const exact1 = p => isInt((p.v == null ? p : p.v) * 1e4), p1n = p => `${vs((p.v == null ? p : p.v) * 100, exact1(p) ? 2 : 1)}%`, p1c = p => `${exact1(p) ? "" : "about "}${p1n(p)}`, p1e = p => `${exact1(p) ? "=" : "≈"} ${p1n(p)}`;
  /* a chance and its percentage, once each */
  const cP = p => formOf(p) === "p" ? cH(p) : `${cH(p)} ${p1e(p)}`;
  const needLive = () => { const L = S.live; if(L && L.key === qKey) return L; return S.live = Object.assign({ key:qKey, play:[] }, LIVE0[S.q.tab]()); };
  const plural = (n, w) => `${vs(n)} ${w}${n === 1 ? "" : "s"}`, goesW = n => `${wN(n)} go${n === 1 ? "" : "es"}`, ORDs = ["1st", "2nd", "3rd", "4th"];
  function nextCh(L, C){ const was = L.ch ? L.ch.h : "", a = shuffle(C).filter(c => c.h !== was && !c.ok(L) && (!c.lvl || c.lvl.includes(S.set.lvl))); L.ch = a[0] || null; }
  const powH = (a, n) => n === 1 ? a : /class="fr"/.test(a) ? `<span class="nw pwf"><i class="bp">(</i>${a}<i class="bp">)</i><sup>${n}</sup></span>` : `<span class="nw">${a}<sup>${n}</sup></span>`;

  /* ---------------- tab 1: who is left? ---------------- */
  /* w: a prize wheel, p the chance of each go, N people (cols for the square), rv one go to compare with · b: a bag with r reds of n, and what you take is kept · back: find the chance of one go */
  const Q1 = {
    a:[{ p:[[1, 5], [1, 5]], N:100, rv:[2, 5] }, { p:[[1, 3], [1, 3]], N:81, sq:9, rv:[1, 2] }, { p:[[1, 4], [1, 4]], N:64, sq:8, rv:[1, 2] }, { p:[[1, 2], [1, 2]], N:100, rv:[3, 4] }, { p:[[2, 5], [2, 5]], N:100, rv:[3, 5] }, { p:[[1, 10], [1, 10]], N:100, rv:[1, 5] }, { p:[[1, 6], [1, 6]], N:72, sq:12, rv:[1, 3] }],
    b:[{ p:[[1, 5], [1, 5], [1, 5]], N:125, rv:[1, 2] }, { p:[[1, 4], [1, 4], [1, 4]], N:64, rv:[1, 2] }, { p:[[1, 3], [1, 3], [1, 3]], N:81, rv:[3, 4] }, { p:[[2, 5], [2, 5], [2, 5]], N:125, rv:[4, 5] }, { p:[[1, 2], [1, 2], [1, 2]], N:80, rv:[4, 5] }],
    c:[{ p:[[1, 2], [1, 3], [1, 4]], N:96, rv:[4, 5] }, { bag:[2, 6], g:3, N:90, rv:[3, 4] }, { p:[[1, 5], [1, 5], [1, 5]], N:125, back:1 }, { p:[[1, 5], [1, 4], [1, 3]], N:60, rv:[2, 3] }, { bag:[2, 10], g:3, N:90, rv:[1, 2] }, { p:[[1, 4], [1, 4], [1, 4]], N:64, back:1 }, { bag:[2, 8], g:3, N:84, rv:[3, 5] }]
  };
  const mk1 = (z, l) => ({ tab:1, l, bag:z.bag || null, ps:z.bag ? [...Array(z.g).keys()].map(i => [z.bag[0], z.bag[1] - i]) : z.p, N:z.N, sq:z.sq || 10, rv:z.rv || null, find:z.back || 0 });
  /* left[i] people have no win after i goes; win[i] get their first win on go i */
  function whoLeft(ps, N){ const left = [N], win = [], none = [rat(1, 1)], fresh = []; ps.forEach((a, i) => { const p = Qr(a); win.push(left[i] * a[0] / a[1]); left.push(left[i] - win[i]); fresh.push(qx(none[i], p)); none.push(qx(none[i], qn(p))); }); return { left, win, none, fresh }; }
  function derive1(q){
    const g = q.ps.length, z = whoLeft(q.ps, q.N), P = q.ps.map(Qr), one = P.every(p => p.v === P[0].v) && !q.bag, last = z.left[g], won = q.N - last, pw = qn(z.none[g]), ad = (q.bag ? q.ps.map(() => rat(q.bag[0], q.bag[1])) : P), add = ad.reduce((a, p) => qp(a, p), rat(0, 1)), rv = q.rv ? Qr(q.rv) : null;
    return Object.assign(z, { N:q.N, g, P, one, last, won, pw, pn:z.none[g], ad, add, rv, wins:q.N * add.v, ok:!rv ? "" : Math.abs(rv.v - pw.v) < 1e-9 ? "z" : rv.v > pw.v ? "o" : "m" });
  }
  const many1 = q => q.bag ? `${wN(q.ps.length)} counters` : goesW(q.ps.length), listC = a => a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
  const say1 = (q, R, f) => q.bag ? `${many1(q)} from the bag` : R.one ? `${goesW(R.g)} at ${f(R.P[0])}` : `a go at each of ${listC(R.P.map(f))}`;

  function steps1(add0, q, R){
    const add = mixAdd(add0, q), { g, P, N, left, win, last, won } = R, bag = q.bag, find = q.find, V = id => S.votes[id], it = bag ? "counter" : "go", W3 = win.map((w, i) => LINE(`${cU(q.ps[i][0], q.ps[i][1])} of ${left[i]} = ${NUM(w)} win, so ${left[i + 1]} are left`, { gate:find || i === 0 ? null : ["", "second", "third"][i] }));
    const words = find ? null : { o:`one go at ${cT(R.rv)}`, m:say1(q, R, z => cT(z)), z:"they are the same" };
    if(find){
      add("call", "Call it", `They all had ${goesW(g)}, with the same chance each time.`, { dur:900, ask:R.call = askD(`${last} of the ${N} people have no win. What is the chance of a win on one go?`, [[cH(P[0])], [cH(rat(1, P[0].d + 2))], [cH(rat(1, P[0].d - 2 || 2))]], { hold:true }) });
      add("rule", "Say it with a letter", `Call the chance of <b>no win</b> on one go ${LV("m")}. Everyone who is left missed every time.`, { dur:900, ask:askD("Which one fits?", [[EQ(`${LV("m")} × ${LV("m")} × ${LV("m")} <wbr>= ${FR(last, N)}`), Yes(`miss, miss and miss again: a share of a share of a share.`)], [EQ(`3 × ${LV("m")} <wbr>= ${FR(last, N)}`), "That adds the shares. Each go takes a share of the people who are left."], [EQ(`${LV("m")} × ${LV("m")} × ${LV("m")} <wbr>= ${FR(won, N)}`), `${won} people won at some point. The ones who missed every time are the ${last}.`]]), w:[LINE(`${LV("m")}<sup>3</sup> = ${FR(last, N)}`, { gate:"rule" })] });
      add("which", "Find it", "Think of a fraction that you multiply by itself three times.", { dur:900, ask:askD(`${EQ(`${LV("m")}<sup>3</sup> = ${FR(last, N)}`)}. So what is the chance of a <b>win</b> on one go?`, [[cH(P[0]), Yes(`${FR(P[0].d - P[0].n, P[0].d)} cubed is ${FR(last, N)}, so that is the chance of a miss. A win is the rest.`)], [cH(qn(P[0])), "That is the chance of a miss. What is the chance of a win?"], [cH(rat(won, 3 * N)), `That shares out the ${won} winners as if each go won the same number.`]]), w:[LINE(`${LV("m")} = ${cH(qn(P[0]))}, so P(win) = ${cH(P[0])}`, { gate:"which", ans:true })] });
    } else {
      add("call", "Call it", "Commit before you play. We’ll come back to it.", { dur:900, ask:{ q:"You need at least one win. Which would you rather have?", opts:[["o", `One go at ${cH(R.rv)}`], ["m", bag ? cap(say1(q, R, cH)) : R.one ? `${cap(goesW(g))} at ${cH(P[0])}` : `One go at each of ${listC(P.map(z => cH(z)))}`], ["z", "It makes no difference"]], ok:R.ok, hold:true, keep:true } });
      add("play", "Try it", bag ? "Play both together. A red counter wins, and you keep what you take." : "Play both together: once, then ten more at a time.", { dur:900, side:playCard1, sideKey:"play", hands:true, w:[SENT(() => { const t = playT1(); return t.n ? `Out of ${t.n}: one go won ${t.o} times, and ${many1(q)} won ${t.m}.` : "We didn’t try it ourselves."; }, { live:true })] });
    }
    const chk = find ? `Check it with the crowd: ${N} people, and ${cH(P[0])} each time.` : "", cw = find ? Object.fromEntries(R.call.opts.map(o => [o[0], o[1]])) : null;
    add("first", `The first ${it}`, find ? chk : `Now a crowd of ${N}. You only need one win, so winners can walk away.`, Object.assign(find ? { back:calledBack("call", cw, R.call.ok), tipNow:() => `${chk}${verdict("call", cw, R.call.ok)}` } : {}, { dur:4600, say:`${cU(q.ps[0][0], q.ps[0][1])} of ${N} is ${win[0]}. The other ${left[1]} still have no win.`, w:[W3[0]] }));
    ["second", "third"].slice(0, g - 1).forEach((id, m) => {
      const i = m + 1, pr = q.ps[i], f = cU(pr[0], pr[1]), all = N * pr[0] / pr[1], tip = bag ? `They kept a blue, so ${pr[0]} of the ${pr[1]} counters left are red.` : `Look only at the ${left[i]} people who are left.`;
      if(find){ add(id, `The ${id} ${it}`, `Only the ${left[i]} who are left still need a win.`, { dur:4200, say:`${f} of ${left[i]} is ${win[i]}. ${left[i + 1]} are left${i === g - 1 ? `, and that is the ${last} we started from` : ""}.`, w:[W3[i]] }); return; }
      if(m === 0) add(id, `The ${id} ${it}`, tip, { dur:900, ask:askN(`${left[i]} people have ${bag ? "another counter" : "a second go"}. How many of them win?`, [[win[i], Yes(`${f} of ${left[i]} is ${win[i]}.`)], isInt(all) ? [all, `That is ${f} of all ${N}. Only ${left[i]} are left.`] : 0, bag && isInt(left[i] * bag[0] / bag[1]) ? [left[i] * bag[0] / bag[1], `That is ${cU(bag[0], bag[1])}. One blue is gone, so ${pr[1]} counters are left.`] : 0, [win[0] * 2, `That counts the ${win[0]} who won the first time too.`], [left[i + 1], "Those are the people who still have no win."], [left[i] / 2, `Take ${f} of the ${left[i]} people.`]].filter(z => z && isInt(z[0])), null, { ms:3000 }), w:[W3[i]] });
      else add(id, `The ${id} ${it}`, tip, { dur:900, ask:askN(`${left[i]} people have ${bag ? "a third counter" : "a third go"}. How many are left with no win?`, [[left[i + 1], Yes(`${cU(pr[1] - pr[0], pr[1])} of ${left[i]} is ${left[i + 1]}.`)], [left[i] - win[0], `That takes away ${win[0]} again. Only ${left[i]} people have this go.`], [win[i], "Those are the ones who win this time."], [left[i] - win[i - 1], `That takes away ${win[i - 1]} again. Take ${f} of the ${left[i]} people.`], [left[i] / 2, `Take away ${f} of the ${left[i]} people.`], [left[i], "Then nobody would win this time."], [left[i] / 4, `That takes too many away. ${f} of the ${left[i]} people win.`], [win[0], `That is how many won ${bag ? "with the first counter" : "on the first go"}.`]].filter(z => isInt(z[0]) && z[0] > 0), null, { ms:3000 }), w:[W3[i]] });
    });
    const cmp = find ? "" : `${bag ? "The bag" : cap(goesW(g))}: ${p1c(R.pw)}. One go: ${p1c(R.rv)}.`;
    if(!find) add("won", "At least one win", "", { dur:900, back:calledBack("call", words, R.ok), tipNow:() => told("won") ? `${cmp}${verdict("call", words, R.ok)}` : `${last} people have no win at all.`, tip:`${cmp} You said ${words.m}. Look again.`, ask:askN(`So how many of the ${N} people have at least one win?`, [[won, Yes(`everyone, take away the ${last} with none. That is quicker than adding up the winners.`)], [last, "Those are the people with no win."], [win[g - 1], `That is only the winners on the last ${it}.`], isInt(R.wins) ? [Math.min(R.wins, N), R.wins >= N ? `There are ${last} people left with no win.` : `That is ${cU(q.ps[0][0], q.ps[0][1])} of everyone, ${wN(g)} times. The people who had won didn’t go again.`] : 0, [win[0], `That is only the winners on the first ${it}.`]].filter(Boolean)), w:[LINE(`${N} − ${last} = ${NUM(won)} with at least one win`, { gate:"won" })] });
    const miss = P.map((p, i) => cU(q.ps[i][1] - q.ps[i][0], q.ps[i][1])), all1 = P.reduce((a, p) => qx(a, p), rat(1, 1)), prod = miss.join(" × "), none = cU(R.pn.n, R.pn.d);
    add("chances", "Say it with chances", "The opposite of at least one is none.", { dur:1500, ask:askD("What is the chance that one person gets at least one win?", [[EQ(`1 − ${R.one ? powH(miss[0], g) : prod.replace(/ × /g, " × <wbr>")} <wbr>= ${cH(R.pw)}`), Yes(`miss every time, then take that from 1.`)], [EQ(`${R.ad.map(p => cH(p)).join(" + <wbr>")} <wbr>= ${cH(R.add)}`), R.add.v > 1 ? "That is more than 1, so it can’t be a chance." : R.add.v === 1 ? `That says everyone wins. ${last} people have no win.` : `That is ${vs(R.wins)} of ${N}. We counted ${won}.`], [EQ(`${P.map(p => cH(p)).join(" × <wbr>")} <wbr>= ${cH(all1)}`), `That is a win every single time.`]]),
      w:[LINE(`P(no win) = ${prod} = ${none}`, { gate:"chances" }), LINE(`P(at least one) = 1 − ${none} = ${cP(R.pw)}`, { gate:"chances", ans:true })] });
    const says = `Adding says ${p1n(R.add)}${R.add.v >= 1 ? "" : ""}`, big = R.add.v > 1 ? ", which can’t be right" : R.add.v === 1 ? ", so nobody could miss out" : "", more = isInt(R.wins) ? `it counts ${vs(R.wins)} wins, but there are only ${won} winners.` : "it counts wins, not winners.";
    const ask2 = askD(`${says}${big}. What did it count twice?`, [["People who win more than once", Yes(more)], ["People who have no win", "They aren’t in the total at all. That is why we follow them."], [`Everyone’s first ${it}`, `Each person has one first ${it}, and it is counted once.`]], { ms:2000 }), w2 = [SENT(`Adding counts ${isInt(R.wins) ? `<b>${vs(R.wins)} wins</b>` : "the <b>wins</b>"}. We want the <b>winners</b>: ${won}.`, { gate:"why" })];
    if(g === 2) add("why", "Why not add?", `This time nobody stops: all ${N} people have both goes.`, { dur:3600, ask:ask2, w:w2 }); else add("why", "Why not add?", bag ? "This time nobody stops: everyone takes all three counters." : "This time nobody stops: everyone has every go.", { dur:2200, ask:ask2, w:w2 });
    add("live", "Explore", "Change the chance and the number of goes. When is adding nearly right?", liveD());
  }

  /* ---------------- trying it: one go against several ---------------- */
  const MAXG = 100;
  /* play[i] = [did the one go win, on which go the several won (0: never)] */
  function first1(R){ for(let i = 0; i < R.g; i++) if(luck() < R.P[i].v) return i + 1; return 0; }
  function playT1(){ const P = S.live && S.live.key === qKey ? S.live.play : [], run = runOf("p1"), n = run ? run.shown : P.length, o = { n, o:0, m:0 }; for(let i = 0; i < n; i++){ if(P[i][0]) o.o++; if(P[i][1]) o.m++; } return o; }
  function play1(m){ const L = needLive(), R = S.R, from = L.play.length; m = Math.min(m, MAXG - from); if(m <= 0) return; for(let i = 0; i < m; i++) L.play.push([luck() < R.rv.v ? 1 : 0, first1(R), luck(), luck()]); goRun("p1", from, m, { one:900 * R.g + 800, gap:130, len:620, all:3000 }); }
  function playCard1(){ const t = playT1(), q = S.q, full = needLive().play.length >= MAXG; return `<div class="vHead">${t.n} ${t.n === 1 ? "person" : "people"} at each</div>${tiles([tile("one go: win", t.o), tile(`${q.ps.length} ${q.bag ? "counters" : "goes"}: win`, t.m)])}<div class="ovBtns">${chip("play", 1, "One person", " go", full)}${chip("play", 10, "Ten more", "", full)}${chip("play0", 1, "Start again", "", !t.n)}</div>${vsay(full ? "That is 100 each. Are they too close to call?" : t.n >= 20 ? "Can you tell which one is better yet?" : "At least one win is all you need.", "ask")}`; }
  /* a prize wheel with its winning parts in green; turn in degrees */
  function wheelH(x, y, r, a, turn){
    const [n, d] = a, A = i => (i / d * 2 - .5) * Math.PI + (turn || 0) * Math.PI / 180; let s = `<path d="M${f1(x - r * .34)} ${f1(y + r * 1.42)}L${f1(x)} ${f1(y)}L${f1(x + r * .34)} ${f1(y + r * 1.42)}Z" fill="#cbd5e1" stroke="#64748b" stroke-width="${f1(Math.max(1.2, r * .04))}" stroke-linejoin="round"/>`;
    const st = [...Array(n).keys()].map(i => Math.round(i * d / n)); for(let i = 0; i < d; i++){ const p = A(i), z = A(i + 1), on = st.includes(i); s += `<path d="M${f1(x)} ${f1(y)}L${f1(x + r * Math.cos(p))} ${f1(y + r * Math.sin(p))}A${f1(r)} ${f1(r)} 0 ${d < 2 ? 1 : 0} 1 ${f1(x + r * Math.cos(z))} ${f1(y + r * Math.sin(z))}Z" fill="${on ? "#4ade80" : i % 2 ? "#f1f5f9" : "#ffffff"}" stroke="${COL.line}" stroke-width="${f1(Math.max(1, r * .035))}" stroke-linejoin="round"/>`; if(on && r > 20){ const m = (p + z) / 2, k = Math.min(r * .16, r * .5 * Math.sin(Math.PI / d)); s += starH(x + r * .66 * Math.cos(m), y + r * .66 * Math.sin(m), k); } }
    return `${s}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .11)}" fill="${COL.line}"/><path d="M${f1(x)} ${f1(y - r * .82)}l${f1(-r * .13)} ${f1(-r * .34)}h${f1(r * .26)}z" fill="#dc2626" stroke="#fff" stroke-width="${f1(Math.max(.8, r * .025))}"/>`;
  }
  const starH = (x, y, r) => `<path d="M${[...Array(10).keys()].map(i => { const a = (i / 5 - .5) * Math.PI, k = i % 2 ? r * .45 : r; return `${f1(x + k * Math.cos(a))} ${f1(y + k * Math.sin(a))}`; }).join("L")}Z" fill="#fff" stroke="#15803d" stroke-width="${f1(Math.max(.7, r * .14))}" stroke-linejoin="round"/>`;
  /* the turn that brings a winning part (or not) under the pointer; z, from 0 to 1, chooses which one and where in it */
  function stopAt(a, win, z){ const [n, d] = a, st = [...Array(n).keys()].map(i => Math.round(i * d / n)), L = [...Array(d).keys()].filter(i => st.includes(i) === win), i = L[Math.min(L.length - 1, Math.floor(z * L.length))] || 0, f = .2 + .6 * (z * 7.3 % 1); return -(i + f) / d * 360; }
  const spinT = (a, win, z, t) => { const e = 1 - Math.pow(1 - clamp(t, 0, 1), 2.4); return lerp(0, 720 + stopAt(a, win, z), e); };
  function play1S(sp, b){
    const u = G.u, q = S.q, R = S.R, L = needLive(), r = runOf("p1"), P = L.play, gap = u * 1.4, w = (b.w - gap) / 2, zh = b.h * .5, t = playT1(), mx = Math.max(R.rv.v, 1 - R.rv.v, R.pw.v, 1 - R.pw.v), cap_ = Math.min(MAXG, Math.ceil(mx * MAXG * 1.12 + 6)), three = !R.one && !q.bag; let front = "", back = "";
    [0, 1].forEach(h => {
      const x = b.x + h * (w + gap), F = trayP({ x, y:b.y + zh + u * 1.8, w, h:b.h - zh - u * 3.3 }, [cap_, cap_], ["at least one", "no win"], [COL.ans, COL.muted], { max:u * 1.6, g:.5 }), wins = h ? t.m : t.o, g = h ? R.g : 1, title = h ? q.bag ? `${cap(wN(R.g))} counters, kept` : `${cap(goesW(R.g))}` : "One go"; trayS(sp, "t" + h, F, [wins, t.n - wins], { f:["#f0fdf4", "#f8fafc"] }); sp.push(txS("ph" + h, x + w / 2, b.y + u * .95, title, { cls:"ui", fs:Math.min(u * 1.05, w / txW(title, 1, "ui")), c:COL.line, fix:true, own:true }));
      const now = r && r.one ? P[r.from] : null, tt = r ? r.t : 0, hit = now ? h ? now[1] : now[0] ? 1 : 0 : 0, n = hit || g, at = Math.min(n - 1, Math.floor(tt / 900)), f = clamp((tt - at * 900) / 700, 0, 1), top = b.y + u * 1.6, ph = zh - u * 1.8, L0 = [...Array(g)].map((_, i) => now ? look(i + 1 < hit || !hit && i < n ? 2 : i + 1 === hit ? 1 : 0, i, seg(tt, i * 900 + 640, i * 900 + 800)) : LK0), me = { x:x + w * .86, y:top + ph * .5, h:Math.min(ph * .56, w * .26) };
      const wr = Math.min((ph - u * .4) / 2.62, w * .3), cx = x + w * .36, cy = top + wr * 1.2; let lab = null;
      if(h && q.bag){ const B = { x:x + w * .08, y:top + u * .2, w:Math.min(ph * .92, w * .56), h:ph - u * .4 }, T = bagOf(q.bag[0], q.bag[1] - q.bag[0]), gone = now ? [...Array(n).keys()].filter(i => tt > i * 900 + 200).map(i => i + 1 === hit ? 0 : q.bag[0] + i) : []; bagS(sp, "pb", B, T.map((z, i) => Object.assign(z, { out:gone.includes(i) })), "bag", {}); }
      else if(h && three){ const r3 = Math.min(wr * .66, w * .106, ph / 5.4); q.ps.forEach((a, i) => { const X = x + w * (.14 + i * .235), Y = top + ph * .36, on = now && i <= at && i < n; sp.push(rawS("w3" + i, wheelH(X, Y, r3, a, on ? spinT(a, i + 1 === hit, now[2 + i % 2], i < at ? 1 : f) : 0), { z:1 })); cS(sp, "wc3" + i, X, Y + r3 * 1.42 + u * 1.15, R.P[i], { fs:ft(.92), c:PTX[i], bg:"none" }); }); }
      else { const a = h ? q.ps[0] : q.rv; sp.push(rawS("wh" + h, wheelH(cx, cy, wr, a, now && tt > 0 ? spinT(a, (h ? hit === at + 1 : !!hit), now[2 + at % 2], f) : P.length && !r ? spinT(a, !!(h ? P[P.length - 1][1] : P[P.length - 1][0]), P[P.length - 1][2], 1) : 0), { z:1 })); lab = [cx - wr * 1.1, cy + wr * 1.32, h ? R.P[0] : R.rv]; const p = lab[2]; cS(sp, "wc" + h, Math.max(x + u * .9, lab[0]), lab[1], p, { fs:u * 1.1, c:COL.ans, bg:"none" }); }
      const go = now ? ease(seg(tt, n * 900 + 100, n * 900 + 700)) : 0; if(now ? go <= 0 : true) front += figH(me.x, me.y, me.h, L0);
      const cn = [0, 0]; P.forEach((z, i) => { const v = h ? z[1] : z[0], k = v ? 0 : 1, at2 = inP(F[k], cn[k]++), Lk = h ? [...Array(g)].map((_, j) => look(j + 1 < v || !v ? 2 : j + 1 === v ? 1 : 0, j, 1)) : [look(v ? 1 : 2, 0, 1)]; if(!r || i < r.from){ back += figH(at2.x, at2.y, at2.h, Lk); return; } if(r.one){ if(go > 0){ const p = walk(me, at2, go); back += figH(p.x, p.y, p.h, Lk); } return; } const m = tt - (i - r.from) * r.gap; if(m < 0) return; const p = walk(me, at2, ease(seg(m, 60, r.len))); back += figH(p.x, p.y, p.h, Lk, seg(m, 0, 90)); });
    });
    sp.push(rawS("pt", back, { z:2 }), rawS("pf", front, { z:4 }));
  }

  /* ---------------- the crowd: winners walk away, and the ones who are left close up ---------------- */
  /* each person: the go they first win on (g: never), their place in that tray, and where they stand after each go */
  function crowd1(){
    const R = S.R; if(R.ppl) return R.ppl; const o = kept(S.q, "who", S.q.N).map(s => ({ s })), g = R.g; let m = 0; R.win.concat([R.last]).forEach((n, i) => { for(let j = 0; j < n; j++) Object.assign(o[m++], { g:i, j }); });
    const by = o.slice().sort((a, b) => a.s - b.s); by.forEach(p => { p.at = []; }); for(let i = 0; i <= g; i++){ let c = 0; by.forEach(p => { if(p.g >= i) p.at[i] = c++; }); } R.win.forEach((n, i) => { let c = 0; by.forEach(p => { if(p.g === i) p.j = c++; }); }); return R.ppl = o;
  }
  /* where everything goes: the crowd that is left, and a tray for each go */
  function funnelF(b, N, caps, words, o){
    const u = G.u, wide = b.w > b.h * 1.1, lw = wide ? b.w * .43 : b.w, A = wide ? { x:b.x, y:b.y + u * 2.1, w:lw, h:b.h - u * 3.6 } : { x:b.x, y:b.y + u * 1.9, w:b.w, h:b.h * .5 - u * 2.1 }, B = blockIn(A, N, { max:u * 2.2 }), T = wide ? { x:b.x + lw + u * 1.7, y:b.y + u * 4.6, w:b.w - lw - u * 1.7, h:b.h - u * 6.1 } : { x:b.x, y:b.y + b.h * .5 + u * 3.4, w:b.w, h:b.h * .5 - u * 4.9 };
    if(wide) B.y = b.y + b.h - u * 1.5 - B.h; const F = trayP(T, caps, words, o.c, { max:Math.min(B.p * 1.05, u * 2), g:.8 }); return { wide, B, F, T, seat:i => ({ x:B.x + (i % B.cols + .5) * B.p, y:B.y + B.h - (Math.floor(i / B.cols) + .5) * B.p, h:B.p * .94 }) };
  }
  const looks1 = (p, g, done, t) => [...Array(g)].map((_, j) => j < done ? look(p.g < j ? 0 : p.g === j ? 1 : 2, j, 1) : j === done && t > 0 && p.g >= j ? look(p.g === j ? 1 : 2, j, t) : LK0);
  function scene1(k){
    const sp = [], u = G.u, q = S.q, R = S.R, g = R.g;
    if(G.card){ card1(sp, q, R); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "play" || id === "call" && !q.find){ play1S(sp, b); return sp; } if(id === "live"){ live1S(sp, b); return sp; }
    if(id === "why"){ if(g === 2) square1(sp, b, k); else bars1(sp, b, k); return sp; }
    const N = q.N, PP = crowd1(), pre = q.find && !atS(k, "first"), Z = funnelF(b, N, R.win, ORDs.slice(0, g).map(w => `${w} ${q.bag ? "" : "go"}`.trim()), { c:PTX });
    if(pre){ const F = funnelF(b, N, [R.won], ["at least one win"], { c:[COL.ans] }); trayS(sp, "t", F.F, [R.won], { f:["#f0fdf4"] }); let m = 0; crowdS(sp, "crowd", PP.map(p => p.g < g ? Object.assign(inP(F.F[0], m++), { L:[["#86efac", COL.ans]] }) : Object.assign(F.seat(p.at[g]), { L:[LK2] }))); ghost1(sp, F); sp.push(txS("cap0", F.B.x + F.B.w / 2, F.B.y - u * .6, `${R.last} have no win`, { cls:"ui", fs:ft(1.05), c:COL.line, fix:true, own:true })); return sp; }
    /* how many goes are over, and how far the one on this step has gone */
    const IDS = ["first", "second", "third"].slice(0, g); let done = 0, t = 0; IDS.forEach((s, i) => { const v = i === 0 || q.find ? isS(k, s) ? G.e : atS(k, s) ? 1 : 0 : got(k, s); if(v >= 1) done = i + 1; else if(v > 0){ t = v; done = i; } }); if(t > 0 && t < 1) done = Math.min(done, g - 1);
    const sum = got(k, "won") || (q.find && atS(k, "third") ? 1 : 0), ch = got(k, "chances"), P = [], now = done, left = R.left[now];
    PP.forEach(p => {
      const L = looks1(p, g, now, seg(t, .04, .24)); if(p.g < now){ P.push(Object.assign(inP(Z.F[p.g], p.j), { L })); return; } const A = Z.seat(p.at[now]); if(t <= 0 || now >= g){ P.push(Object.assign(A, { L })); return; }
      if(p.g === now){ const z = walk(A, inP(Z.F[now], p.j), late(seg(t, .26, .72), p.j, R.win[now], .4)); P.push(Object.assign(z, { L })); } else P.push(Object.assign(walk(A, Z.seat(p.at[now + 1]), ease(seg(t, .72, 1))), { L }));
    });
    ghost1(sp, Z); [...Array(g).keys()].forEach(i => { const o = i < now ? 1 : i === now && t > 0 ? seg(t, .1, .3) : .35, f = Z.F[i]; trayS(sp, "t" + i, [f], null, { f:["#f8fafc"], o }); const nv = i < now ? 1 : i === now ? seg(t, .7, .85) : 0; if(nv > 0){ if(ch < 1) sp.push(txS("tn" + i, f.x + f.w / 2, f.y - u * .45, vs(R.win[i]), { fs:u * 1.25, c:PTX[i], fix:true, own:true, o:nv * (1 - ch) })); if(ch > 0) cS(sp, "tc" + i, f.x + f.w / 2, f.y - u * 1, R.fresh[i], { fs:ft(.98), c:PTX[i], o:ch, bg:"none" }); } });
    crowdS(sp, "crowd", P);
    const c0 = Z.B.x + Z.B.w / 2, y0 = Z.wide ? Math.max(b.y + u * 1.2, Z.B.y - u * .7) : Z.B.y - u * .6, n1 = t > .72 ? R.left[now + 1] : left, t0 = now === 0 && t < .72 ? `${n1} people` : `${n1} still have no win`; if(ch < 1) sp.push(txS("cap0", c0, y0, t0, { cls:"ui", fs:Math.min(ft(1.08), (Z.wide ? Z.B.w * 1.25 + u * 2 : b.w) / txW(t0, 1, "ui")), c:COL.line, fix:true, own:true, cnt:true, o:1 - ch }));
    if(ch > 0){ const a = "no win:", w = txW(a, ft(1.08), "ui"), fw = formOf(R.pn) === "f" ? fracW(R.pn.n, R.pn.d, u * 1.1) : txW(cT(R.pn), u * 1.15) + u * .3; sp.push(txS("cn0", c0 - (w + fw + u * .4) / 2, y0, a, { a:"start", cls:"ui", fs:ft(1.08), c:COL.line, fix:true, own:true, o:ch })); cS(sp, "cn1", c0 - (w + fw + u * .4) / 2 + w + u * .4 + fw / 2, y0 - u * .35, R.pn, { fs:u * 1.15, c:COL.line, o:ch, bg:"none" }); }
    if(sum > 0){ const a = Z.F[0], z = Z.F[g - 1], y = a.y - u * (ch > .5 ? 2.35 : 1.75); braceS(sp, "wb", "t", y, a.x, z.x + z.w, { c:COL.ans, o:sum }); const m = (a.x + z.x + z.w) / 2; if(ch < 1) sp.push(txS("wt", m, y - u * .85, `${R.won} at least one win`, { cls:"ui", fs:Math.min(ft(1.08), Z.T.w / txW(`${R.won} at least one win`, 1, "ui")), c:COL.ans, fix:true, own:true, o:sum * (1 - ch) })); if(ch > 0){ const s = `at least one: ${p1n(R.pw)}`; sp.push(txS("wp", m, y - u * .85, s, { cls:"ui", fs:Math.min(ft(1.08), Z.T.w / txW(s, 1, "ui")), c:COL.ans, fix:true, own:true, o:ch })); } }
    return sp;
  }
  function ghost1(sp, Z){ const B = Z.B; sp.push(rawS("gh", `<rect x="${f1(B.x - 3)}" y="${f1(B.y - 3)}" width="${f1(B.w + 6)}" height="${f1(B.h + 6)}" rx="7" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="6 5"/>`, { z:0 })); }
  /* the question card: one go, or several */
  function card1(sp, q, R){
    const u = G.u; if(q.find){ const F = blockIn({ x:G.W * .06, y:G.H * .04, w:G.W * .88, h:G.H * .92 }, q.N, { max:u * 1.7 }); let m = R.last; crowdS(sp, "cc", crowd1().map(p => Object.assign(seat(F, p.g < R.g ? m++ : p.at[R.g]), { L:p.g < R.g ? [["#86efac", COL.ans]] : [LK2] }))); return; }
    const r = Math.min(G.H * .33, G.W * .1), y = G.H * .42, n = R.g; sp.push(rawS("c1", wheelH(G.W * .16, y, r, q.rv), { z:1 })); cS(sp, "c1c", G.W * .16 + r * 1.35, y + r * .95, R.rv, { fs:u * 1.15, c:COL.ans, bg:"none" }); sp.push(txS("cor", G.W * .385, G.H * .54, "or", { cls:"ui", fs:u * 1.1, c:COL.muted, fix:true, own:true }));
    if(q.bag){ const h = G.H * .9; bagS(sp, "cb", { x:G.W * .5, y:G.H * .05, w:h * .95, h }, bagOf(q.bag[0], q.bag[1] - q.bag[0]), "bag", {}); sp.push(txS("cbt", G.W * .5 + h * 1.02, G.H * .56, `take ${wN(n)}`, { a:"start", cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true })); return; }
    q.ps.forEach((a, i) => { const x = G.W * (n === 2 ? .57 + i * .25 : .5 + i * .19), r2 = n === 2 ? r : Math.min(r, G.W * .072), y2 = y + (r - r2) * .6; sp.push(rawS("cw" + i, wheelH(x, y2, r2, a), { z:1 })); if(i === n - 1 || !R.one) cS(sp, "cwc" + i, x + r2 * 1.3, y2 + r2 * 1.02, R.P[i], { fs:u * (n === 2 ? 1.15 : 1), c:COL.ans, bg:"none" }); });
  }

  /* ---------------- why not add? ---------------- */
  /* two goes: everybody has both, so the winners of both are in both strips */
  function square1(sp, b, k){
    const u = G.u, q = S.q, R = S.R, e = isS(k, "why") ? G.e : 1, g = got(k, "why"), C = q.sq, D = q.N / C, Z = squareG(b, C, D, { left:Math.max(4.4, txW(`2nd: ${q.N * R.P[1].v}`, ft(1), "ui") / u + 1.5), top:3 }), c1 = Math.round(R.P[0].v * C), r1 = Math.round(R.P[1].v * D), X = Z.x + c1 * Z.p, Y = Z.y + r1 * Z.p, x1 = Z.x + Z.w, y1 = Z.y + Z.h, o = seg(e, .1, .4), P = [], rc = (x, y, w, h, f, op) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}" opacity="${op}"/>`;
    sp.push(rawS("sq", rc(Z.x, Z.y, Z.w, Z.h, "#fff", 1) + rc(Z.x, Z.y, X - Z.x, Z.h, "#dbeafe", .8) + rc(Z.x, Z.y, Z.w, Y - Z.y, "#ffedd5", .8) + (g > 0 ? rc(Z.x, Z.y, X - Z.x, Y - Z.y, "#fecdd3", g) : "") + `<rect x="${f1(Z.x)}" y="${f1(Z.y)}" width="${f1(Z.w)}" height="${f1(Z.h)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>`, { z:0, o }));
    const f = seg(e, .3, .9); for(let y = 0; y < D; y++) for(let x = 0; x < C; x++){ const a = x < c1, d = y < r1, i = y * C + x, t1 = seg(f, x / C * .4, x / C * .4 + .15), t2 = seg(f, .45 + y / D * .35, .6 + y / D * .35); P.push({ x:Z.x + (x + .5) * Z.p, y:Z.y + (y + .5) * Z.p, h:Z.p * .84, L:[look(a ? 1 : 2, 0, t1), look(d ? 1 : 2, 1, t2)], o:a || d ? 1 : 1 - .55 * g }); void i; } crowdS(sp, "crowd", P);
    sp.push(rawS("sqL", `<path d="M${f1(Z.x)} ${f1(Z.y)}H${f1(x1)}V${f1(Y)}H${f1(X)}V${f1(y1)}H${f1(Z.x)}Z" fill="none" stroke="${COL.ans}" stroke-width="4" stroke-linejoin="round"/>${g > 0 ? `<rect x="${f1(Z.x + 3)}" y="${f1(Z.y + 3)}" width="${f1(X - Z.x - 6)}" height="${f1(Y - Z.y - 6)}" fill="none" stroke="${COL.red}" stroke-width="3" stroke-dasharray="6 4" opacity="${g.toFixed(2)}"/>` : ""}`, { z:3, o:seg(e, .85, 1) }));
    const nv = seg(e, .5, .8), w1 = `1st: ${q.N * R.P[0].v}`, w2 = `2nd: ${q.N * R.P[1].v}`; braceS(sp, "b1", "t", Z.y - u * .4, Z.x, X, { c:PTX[0], o:nv }); sp.push(txS("b1t", Math.max(Z.x - u * .2, (Z.x + X) / 2 - txW(w1, ft(1), "ui") / 2), Z.y - u * 1.35, w1, { a:"start", cls:"ui", fs:ft(1), c:PTX[0], fix:true, own:true, o:nv })); braceS(sp, "b2", "l", Z.x - u * .4, Z.y, Y, { c:PTX[1], o:nv }); sp.push(txS("b2t", Z.x - u * 1.15, (Z.y + Y) / 2 + u * .35, w2, { a:"end", cls:"ui", fs:ft(1), c:PTX[1], fix:true, own:true, o:nv }));
    if(g > 0){ const n2 = Math.round(R.P[0].v * R.P[1].v * q.N), t = `${n2} won both`, tx = `${q.N * R.P[0].v} + ${q.N * R.P[1].v} − ${n2} = ${R.won}`, X0 = (X + x1) / 2, Y0 = (Y + y1) / 2, fs = Math.min(u * 1.15, (x1 - X) * .86 / txW(tx, 1)), w = Math.max(txW(tx, fs), txW(t, ft(.95), "ui")) + u * 1.4; sp.push(rawS("wp", `<rect x="${f1(X0 - w / 2)}" y="${f1(Y0 - u * 1.9)}" width="${f1(w)}" height="${f1(u * 3.7)}" rx="${f1(u * .5)}" fill="#fff" stroke="#fda4af" stroke-width="2"/>`, { z:4, o:g }), txS("wp1", X0, Y0 - u * .45, t, { cls:"ui", fs:ft(.95), c:COL.red, fix:true, own:true, halo:false, z:5, o:g }), txS("wp2", X0, Y0 + u * 1.05, tx, { fs, c:COL.ink, fix:true, own:true, halo:false, z:5, o:g })); }
  }
  /* several goes: the chances laid end to end, and only the first wins laid end to end */
  function bars1(sp, b, k){ const R = S.R; ends3(sp, b, R.ad, R.fresh, R.add.v, R.pw.v, isS(k, "why") ? G.e : 1, got(k, "why")); }
  /* ad: the chance of each go · fresh: the chance that it is the first win · e how much is laid out, h how far the stripes have come in · st: which stall each go is at, for its colour */
  function ends3(sp, b, ad, fresh, sum, pw, e, h, st){
    const u = G.u, g = ad.length, top = Math.max(1, sum), x = b.x + u * .4, w = b.w - u * .8, s = w / top, bh = Math.min(u * 3.4, b.h * .17), y1 = b.y + b.h * .24, y2 = b.y + b.h * .67, T3 = ["#93c5fd", "#fdba74", "#c4b5fd"], F_ = i => st ? SC[st[i]][2] : T3[i % 3], E_ = i => st ? SC[st[i]][0] : PTX[i % 3], L1 = [], L2_ = []; let A = "", B = "", H = "", px = 0, q0 = 0;
    ad.forEach((p, i) => {
      const o = seg(e, i / g * .4, i / g * .4 + .18), n = fresh[i].v; if(o > 0){ A += `<rect x="${f1(x + px * s)}" y="${f1(y1)}" width="${f1(p.v * s * o)}" height="${f1(bh)}" fill="${F_(i)}" stroke="${E_(i)}" stroke-width="1.8"/>`; if(h > 0 && p.v - n > 1e-9) H += `<rect x="${f1(x + (px + n) * s)}" y="${f1(y1)}" width="${f1((p.v - n) * s)}" height="${f1(bh)}" fill="url(#hat1)" stroke="${COL.red}" stroke-width="2"/>`; L1.push([x + (px + p.v / 2) * s, p, i, o, p.v * s]); }
      const o2 = seg(e, .5 + i / g * .3, .5 + i / g * .3 + .15); if(o2 > 0){ B += `<rect x="${f1(x + q0 * s)}" y="${f1(y2)}" width="${f1(n * s * o2)}" height="${f1(bh)}" fill="${F_(i)}" stroke="${E_(i)}" stroke-width="1.8"/>`; L2_.push([x + (q0 + n / 2) * s, fresh[i], i, o2, n * s]); } px += p.v; q0 += n;
    });
    const o3 = seg(e, .9, 1), W1 = x + s; sp.push(rawS("b1", `<defs><pattern id="hat1" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff" fill-opacity=".82"/><rect width="3" height="8" fill="${COL.red}"/></pattern></defs>${A}<g opacity="${h.toFixed(2)}">${H}</g>`, { z:1 }), rawS("b2", `${B}<rect x="${f1(x + q0 * s)}" y="${f1(y2)}" width="${f1((1 - q0) * s)}" height="${f1(bh)}" fill="#f1f5f9" stroke="${COL.soft}" stroke-width="1.8" opacity="${o3.toFixed(2)}"/>`, { z:1 }), rawS("b0", `<line x1="${f1(W1)}" y1="${f1(y1 - u * .9)}" x2="${f1(W1)}" y2="${f1(y2 + bh + u * .5)}" stroke="${COL.line}" stroke-width="2.4" stroke-dasharray="7 5"/>`, { z:2 }));
    const wt = "certain", tw = txW(wt, ft(.86), "ui"); sp.push(txS("bw", Math.min(W1, b.x + b.w - tw / 2 - 1), y1 - u * 1.2, wt, { cls:"ui", fs:ft(.86), c:COL.line, fix:true, own:true }));
    const lab = (key, L, y) => L.forEach(([X, p, i, o, wd]) => { const fs = Math.min(ft(1), bh * .42), nd = formOf(p) === "f" ? fracW(p.n, p.d, fs * .9) : txW(cT(p), fs); if(nd + 6 < wd) cS(sp, key + i, X, y + bh / 2, p, { fs, c:E_(i), bg:key === "bl" && h > .5 ? "#fff" : "none", o }); }); lab("bl", L1, y1); lab("bk", L2_, y2);
    const nt = "no win", nw_ = (1 - q0) * s; if(txW(nt, ft(.9), "ui") < nw_ - 6) sp.push(txS("bn", x + (q0 + (1 - q0) / 2) * s, y2 + bh / 2 + u * .33, nt, { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true, halo:false, o:o3 }));
    const t1 = `Adding: ${p1n(sum)}`, t2 = `First wins only: ${p1n(pw)}`, fs = Math.min(u * 1.08, (w - u * 4.5) / txW(t2, 1, "ui")); sp.push(txS("bt1", x, y1 - u * .55, t1, { a:"start", cls:"ui", fs, c:COL.line, fix:true, own:true, o:seg(e, .3, .5) }), txS("bt2", x, y2 - u * .55, t2, { a:"start", cls:"ui", fs, c:COL.ans, fix:true, own:true, o:seg(e, .75, .95) }));
    if(h > 0){ const t = "striped: they had already won", f = Math.min(ft(.95), w / txW(t, 1, "ui")); sp.push(txS("bh", x, y1 + bh + u * 1.25, t, { a:"start", cls:"ui", fs:f, c:COL.red, fix:true, own:true, o:h })); }
  }

  /* ---------------- a graph: a number of goes across, a chance up the side ---------------- */
  function gridF(b, M, o){ o = o || {}; const u = G.u, l = u * 3.7, x = b.x + l, w = b.w - l - u * .9, y = b.y + b.h - u * 3, h = b.h - u * 4.7; return { M, x, w, y, h, X:n => x + w * n / M, Y:p => y - h * p, N:px => clamp(Math.round((px - x) / w * M), o.lo == null ? 0 : o.lo, M) }; }
  function axesG(sp, F, xl, yl, o){
    o = o || {}; const u = G.u, L = [], X = []; let s = ""; [0, .25, .5, .75, 1].forEach(v => { s += `<line x1="${f1(F.x)}" y1="${f1(F.Y(v))}" x2="${f1(F.x + F.w)}" y2="${f1(F.Y(v))}" stroke="#e2e8f0" stroke-width="1.4"/>`; L.push({ x:F.x - u * .5, y:F.Y(v) + u * .3, h:S.set.form === "d" ? vs(v) : `${v * 100}%`, a:"end" }); });
    const st = F.M > 24 ? 5 : F.M > 12 ? (F.w / F.M < u * .9 ? 5 : 2) : F.w / F.M < u * 1.1 ? 2 : 1; for(let n = 0; n <= F.M; n += st) X.push({ x:F.X(n), y:F.y + u * 1.25, h:String(n), a:"middle" }); s += `<path d="M${f1(F.x)} ${f1(F.y - F.h)}V${f1(F.y)}H${f1(F.x + F.w)}" fill="none" stroke="${COL.line}" stroke-width="2.4"/>`;
    sp.push(rawS("ax", s, { z:0 }), { t:"nums", k:"axl", list:L, fs:u * .82, o:1, z:1 }, { t:"nums", k:"axm", list:X, fs:u * .82, o:1, z:1 }, txS("axr", F.x + F.w / 2, F.y + u * 2.65, xl, { cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }), txS("axy", F.x, F.y - F.h - u * .7, yl, { a:"start", cls:"ui", fs:ft(.9), c:COL.muted, fix:true, own:true }));
  }
  /* a label beside a point that stays on the graph and off its dots */
  function tagG(sp, key, F, x, y, t, c, up){ const u = G.u, fs = ft(.98), w = txW(t, fs, "ui") + u * .9, h = u * 1.65, X = clamp(x, F.x + w / 2 + 4, F.x + F.w - w / 2 - 2); let Y = up ? y - u * 1.7 : y + u * 1.7; Y = clamp(Y, F.y - F.h + h / 2 + 2, F.y - h / 2 - 3); sp.push(rawS(key + "r", `<rect x="${f1(X - w / 2)}" y="${f1(Y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .45)}" fill="#fff" stroke="${c}" stroke-width="2"/>`, { z:4 }), txS(key, X, Y + fs * .35, t, { cls:"ui", fs, c, fix:true, own:true, halo:false, z:5 })); }

  /* ---------------- Explore ---------------- */
  const CH_P = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 10], [1, 20]], M1 = 20;
  const live1 = () => { const p = S.q.ps[0], i = CH_P.findIndex(z => z[0] * p[1] === z[1] * p[0]); return { p:i < 0 ? 3 : i, n:S.R.g, test:null, ch:null }; };
  const at1 = (L, n) => 1 - Math.pow(1 - 1 / CH_P[L.p][1], n == null ? L.n : n), ad1 = (L, n) => (n == null ? L.n : n) / CH_P[L.p][1];
  const least1 = (L, t) => { let n = 1; while(at1(L, n) < t - 1e-12) n++; return n; };
  function live1S(sp, b){
    const u = G.u, L = needLive(), F = gridF(b, M1, { lo:1 }), rr = Math.min(u * .4, F.w / M1 * .3); G.g1 = F; axesG(sp, F, "goes", "chance of at least one win"); let s = "", d = ""; for(let n = 0; n <= M1; n++){ const x = F.X(n), y = F.Y(at1(L, n)); d += `${n ? "L" : "M"}${f1(x)} ${f1(y)}`; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${COL.ans}"/>`; }
    const nc = Math.min(M1, CH_P[L.p][1]), x0 = F.X(nc), y0 = F.Y(ad1(L, nc)), x = F.X(L.n), yt = F.Y(at1(L)), ya = F.Y(Math.min(1, ad1(L))), over = ad1(L) > 1 + 1e-9;
    sp.push(rawS("lc", `<path d="M${f1(F.x)} ${f1(F.y)}L${f1(x0)} ${f1(y0)}" fill="none" stroke="${COL.unk}" stroke-width="3" stroke-dasharray="8 5"/><path d="${d}" fill="none" stroke="#86efac" stroke-width="2.4"/>${s}<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(Math.min(yt, ya))}" stroke="${COL.muted}" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${f1(x)}" cy="${f1(yt)}" r="${f1(rr + u * .3)}" fill="#fff" stroke="${COL.ans}" stroke-width="4"/>${over ? "" : `<circle cx="${f1(x)}" cy="${f1(ya)}" r="${f1(rr + u * .08)}" fill="${COL.unk}"/>`}`, { z:2 }));
    tagG(sp, "lt", F, x + u * 1.4, yt, p1n(at1(L)), COL.ans, false); const ta = `adding: ${p1n(ad1(L))}`; tagG(sp, "la", F, x - u * 1.6, ya, ta, COL.unk, true);
  }
  const HAND1 = { at:p => { const F = G.g1; return curId() !== "live" || !F || p[0] < F.x - 6 || p[0] > F.x + F.w + 14 || p[1] < F.y - F.h - 12 || p[1] > F.y + G.u * 1.7 ? null : { n:F.N(p[0]), drag:false }; }, down:(z, L) => { if(z.n !== L.n){ L.n = z.n; L.test = null; } return true; }, move:(p, D, L) => { const n = G.g1.N(p[0]); if(n !== L.n){ L.n = n; L.test = null; } } };
  const CH1 = [
    { h:"Get past 90% with as few goes as you can.", ok:L => L.n === least1(L, .9) && L.n > 1 },
    { h:"Find a place where adding says exactly 100%.", ok:L => Math.abs(ad1(L) - 1) < 1e-9 },
    { h:"Have more than one go, with adding less than 2 percentage points out.", ok:L => L.n > 1 && ad1(L) - at1(L) < .02 },
    { h:"A 1 in 10 chance each time. Pass a half with as few goes as you can.", ok:L => CH_P[L.p][1] === 10 && L.n === 7 },
    { h:"Make at least one win and no win as close to equal as you can, with more than one go.", ok:L => L.n > 1 && Math.abs(at1(L) - .5) < .025, lvl:["b", "c"] },
    { h:"Make adding wrong by more than a whole 100%.", ok:L => ad1(L) - at1(L) > 1, lvl:["b", "c"] }
  ];
  function live1Card(){
    const L = needLive(), a = CH_P[L.p], c = L.ch, done = c && c.ok(L), t = L.test, v = at1(L), m = qn(Qr(a));
    return `<div class="vHead">Chance on each go</div><div class="ovBtns" style="margin-top:0">${CH_P.map((z, i) => chip("lp", i, `1 in ${z[1]}`, i === L.p ? " on" : "")).join("")}</div>${stepr("ln", "Goes", L.n, L.n <= 1, L.n >= M1)}<div class="bigN sm pq">${EQ(`1 − ${powH(cH(m), L.n)} ${p1e(v)}`)}</div><div class="vSay tst">${t ? `Of 1,000 people, <b>${vs(t.k)}</b> had at least one win. Expected: ${vs(v * 1000, 0)}.` : `Adding would say ${p1n(ad1(L))}.`} ${chip("test", 1, t ? "Another 1,000" : "Try 1,000 people")}</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT1 = { play:(L, v) => play1(+v), play0:L => { L.play = []; }, lp:(L, v) => { L.p = +v; L.test = null; }, ln:(L, v) => { L.n = clamp(L.n + +v, 1, M1); L.test = null; }, test:L => { L.test = { k:tally(1000, at1(L)) }; }, chal:L => nextCh(L, CH1) };

  /* ---------------- tab 2: everybody up! the class stands until it happens ---------------- */
  /* d: 1 chance in d each round · m: how many misses in a row the “is it due?” question talks about */
  const K2 = {
    die:{ d:6, m:10, do:"Roll a die", each:"rolls a die", hit:"a six", it:"die", go:"roll", gos:"rolls", did:"rolled", many:"6 numbers", tw:"Some numbers come up twice, and others not at all." }, coin:{ d:2, m:5, do:"Flip a coin", each:"flips a coin", hit:"heads", it:"coin", go:"flip", gos:"flips", did:"flipped", many:"2 sides", tw:"You can get tails both times." },
    four:{ d:4, m:8, do:"Spin a spinner", each:"spins a spinner with 4 equal parts, one of them green", hit:"green", it:"spinner", go:"spin", gos:"spins", did:"spun", many:"4 parts", tw:"Some parts come up twice, and others not at all." }, ten:{ d:10, m:20, do:"Roll a ten-sided die", each:"rolls a ten-sided die", hit:"a ten", it:"die", go:"roll", gos:"rolls", did:"rolled", many:"10 numbers", tw:"Some numbers come up twice, and others not at all." }
  };
  /* [what they do, how many people, the share that should be sitting] */
  const Q2 = { a:[["die", 30, .5], ["four", 28, .5], ["coin", 32, .9], ["ten", 30, .5]], b:[["die", 30, .75], ["ten", 30, .5], ["four", 28, .75], ["coin", 32, .95]], c:[["die", 30, .9], ["ten", 30, .9], ["four", 28, .95], ["die", 30, .95]] };
  const OURS2 = "mmt.ourStand.v1", MAXR = 40, ours2 = k => { try { const o = JSON.parse(NOMEM.getItem(OURS2) || "null"); return o && o.k === k && Array.isArray(o.st) && o.st.length > 1 && o.st.length <= MAXR + 1 && o.st.every((v, i) => Number.isInteger(v) && v >= 0 && v <= 40 && (!i || v <= o.st[i - 1])) ? o : null; } catch(e){ return null; } };
  const keep2 = q => { try { if(q.st.length > 1) NOMEM.setItem(OURS2, JSON.stringify({ k:q.k, st:q.st })); else NOMEM.removeItem(OURS2); } catch(e){} };
  const mk2 = (z, l) => { const o = ours2(z[0]); return { tab:2, l, k:z[0], N:o ? o.st[0] : z[1], tg:z[2], st:o ? o.st.slice() : [z[1]] }; };
  const leastR = (p, t) => { let n = 1; while(1 - Math.pow(1 - p, n) < t - 1e-12) n++; return n; };
  function derive2(q){ const c = K2[q.k], p = rat(1, c.d), need = leastR(p.v, q.tg), up = n => Math.pow(1 - p.v, n); return { c, p, need, up, adds:Math.ceil(q.tg * c.d - 1e-9), log:Math.log(1 - q.tg) / Math.log(1 - p.v) }; }
  const TG2 = { .5:["half", "half"], .75:["three quarters", "a quarter"], .9:["9 in every 10", "1 in 10"], .95:["19 in every 20", "1 in 20"] }, rds = n => plural(n, "round");

  function steps2(add0, q, R){
    const add = mixAdd(add0, q), { c, p, need, up, adds } = R, d = c.d, [tw, lw] = TG2[q.tg], miss = cU(d - 1, d), pw = n => powH(miss, n), st = n => `${pw(n)} ${p1e(up(n))}`;
    const far = [need, adds, d, need * 2, need + 4, 1].filter((v, i, a) => v > 0 && a.indexOf(v) === i && (i === 0 || Math.abs(v - need) > 0)).slice(0, 4), call = askN(`Every round, everyone who is standing ${c.each}. If it is ${c.hit}, they sit down. After how many rounds should ${tw} of us be sitting?`, far.map(v => [v]), rds, { n:4, hold:true });
    add("call", "Call it", "Everybody up! Commit to a number before the first round.", { dur:900, ask:call });
    add("do", "Do it", `${cap(c.hit)}: sit down. Then count the people still standing.`, { dur:900, side:doCard2, sideKey:"do", hands:true, w:[SENT(() => { const s = S.q.st; return s.length > 1 ? `We had ${s[0]} people. After ${rds(s.length - 1)}, ${s[s.length - 1]} ${s[s.length - 1] === 1 ? "was" : "were"} still standing.` : "We didn’t do it ourselves."; }, { live:true })] });
    add("expect", "What should happen?", "Follow the people who are still standing.", { dur:900, ask:askD("After each round, what share of the people standing should still be standing?", [[cH(rat(d - 1, d)), d === 2 ? Yes(`half of them get ${c.hit} and sit down.`) : Yes(`${cH(p)} of them get ${c.hit} and sit down.`)], d === 2 ? [cH(rat(1, 4)), "Heads and tails are equally likely."] : [cH(p), "That is the share who sit down."], d === 2 ? ["None of them", "Half of the flips are tails."] : [cH(rat(1, 2)), `Sitting and standing aren’t equally likely. Only 1 of the ${c.many} makes you sit.`]], { ms:2200 }), w:[LINE(`After 1 round: ${miss} of ${q.N} ${isInt(q.N * up(1) * 10) ? "=" : "≈"} ${NUM(vs(q.N * up(1), 1))}`, { gate:"expect" }), LINE(`After 2: ${miss} of that ${isInt(q.N * up(2) * 10) ? "=" : "≈"} ${NUM(vs(q.N * up(2), 1))}`, { gate:"expect" })] });
    const opt = [[need, Yes(`${st(need)} of us are still standing, so ${p1c(1 - up(need))} are sitting.`)], [need - 1, `${st(need - 1)} would still be standing. That is more than ${lw}.`]]; if(adds !== need && adds !== need - 1) opt.push([adds, `That takes ${cH(p)} of everyone each time. But only the people who are standing ${c.go}.`]); opt.push([need + 2, `That is later than you need. After ${rds(need)}, ${st(need)} are standing.`]);
    add("half", `How long until ${tw}?`, "", { dur:900, back:calledBack("call", call.words, call.ok), tipNow:() => told("half") ? `Adding would say ${rds(adds)}. It forgets who has already sat down.${verdict("call", call.words, call.ok)}` : `The line is at ${lw} still standing.`, tip:`Adding would say ${rds(adds)}. It forgets who has already sat down. You said 10 rounds. Look again.`, ask:askN(`What is the first round when at least ${tw} should be sitting?`, opt, rds), w:[LINE(`After ${need}: ${st(need)} still standing`, { gate:"half", ans:true })].concat(q.l === "c" ? [SENT(`With logs: log ${vs(1 - q.tg)} ÷ log ${d === 10 ? "0.9" : FR(d - 1, d)} = ${vs(R.log, 1)}, so ${rds(need)}.`, { gate:"half" })] : []) });
    const s1 = up(d), n3 = d === 2 ? "1 in 4" : "1 in 3"; add("sure", `Is it certain in ${d}?`, `${cap(d === 2 ? "two sides, and two flips" : `${c.many}, and ${d} ${c.gos}`)}. Surely everyone gets one?`, { dur:900, ask:askD(`If everyone ${c.go}s ${d === 2 ? "twice" : `${d} times`}, will everyone get ${c.hit}?`, [[`No: about ${n3} won’t`, Yes(`${pw(d)} ${p1e(s1)}. ${c.tw}`)], [`Yes: ${c.many}, ${d} ${c.gos}`, `The ${c.it} doesn’t take turns. It can show the same thing twice.`], [d === 2 ? "No: about half won’t" : `No: about 1 in ${d} won’t`, `That is ${p1n(1 / d)}. Follow the people who are left: ${pw(d)}.`]]), w:[LINE(`${d} ${c.gos}: P(at least one) = 1 − ${pw(d)} ${p1e(1 - s1)}`, { gate:"sure" })] });
    add("due", "Is it due?", `Someone has ${c.did} ${c.m} times without ${c.hit}.`, { dur:900, ask:askD(`What is the chance of ${c.hit} on their next ${c.go}?`, [[`Still ${cH(p)}`, Yes(`the ${c.it} doesn’t remember. Each ${c.go} is independent.`)], [`More: it is due`, `The ${c.it} has no way to know what happened before.`], ["Less: they are unlucky", `Luck isn’t something the ${c.it} can see. Nothing has changed.`]]), w:[SENT(`Before you start, ${c.m} misses in a row is rare. After ${c.m} misses, the next chance is still ${cH(p)}.`, { gate:"due" })] });
    add("live", "Explore: the last one standing", "How long until everybody has sat down?", liveD());
  }

  /* ---------------- doing it: the class counts, or the tool rolls ---------------- */
  function doCard2(){
    const q = S.q, n = q.st.length - 1, last = q.st[n], full = n >= MAXR || !last; return `<div class="vHead">${n ? `After ${rds(n)}` : "Before the first round"}</div>${n ? stepr("s2", "Still standing", last, last <= 0, last >= q.st[n - 1]) : stepr("n2", "People standing", q.N, q.N <= 8, q.N >= 40)}<div class="ovBtns">${chip("roll2", 1, "Do a round for us", " go", full)}${chip("our2", 1, "We did a round", "", full)}${chip("wipe2", 1, "Start again", "", !n)}</div>${vsay(!n ? "Counts only, no names. They stay on this computer." : last ? "Now set how many are still standing, or do another round." : "Everybody is sitting down.", "ask")}`;
  }
  function roll2(L){ const q = S.q, d = K2[q.k].d, n = q.st[q.st.length - 1], v = [...Array(n)].map(() => 1 + Math.floor(luck() * d)); L.was = n; L.v = v; const left = v.filter(z => z !== d).length; q.st.push(left); keep2(q); /* the people who sit are the ones at the end of the standing order, so the values are dealt to match */ v.sort((a, b) => (a === d) - (b === d)); goRun("p2", q.st.length - 1, 1, { one:2300, gap:0, len:0 }); }

  /* ---------------- the pictures ---------------- */
  const badge2 = (k, x, y, s, v) => k === "die" ? dieH(x, y, s, v, v === 6 ? COL.ans : null) : k === "coin" ? coinH(x, y, s * .52, v === 2 ? "H" : "T") : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * .52)}" fill="${k === "four" ? ["#bfdbfe", "#fde68a", "#fecaca", "#4ade80"][v - 1] : "#fff"}" stroke="${v === K2[k].d ? COL.ans : COL.line}" stroke-width="${f1(Math.max(1.2, s * .08))}"/>${k === "ten" ? `<text x="${f1(x)}" y="${f1(y + s * .2)}" font-size="${f1(s * .56)}" text-anchor="middle" class="ui" fill="${v === 10 ? COL.ans : COL.line}">${v}</text>` : ""}`;
  function class2(sp, b){
    const u = G.u, q = S.q, L = needLive(), r = runOf("p2"), n = q.st.length - 1, last = q.st[n], F = blockIn(b, q.N, { max:u * 4.2 }), ord = kept({ tab:2, k:q.k, N:q.N }, "sit", q.N), tt = r ? r.t : 1e9; let g = "", top = "";
    for(let i = 0; i < q.N; i++){
      const at = seat(F, i), rk = ord[i], was = r ? q.st[n - 1] : last, up = rk < last, going = r && rk < was && !up, t = going ? ease(seg(tt, 1500, 1950)) : up ? 0 : 1, h = F.p * lerp(.9, .56, t), y = at.y + (F.p * .9 - h) / 2; g += figH(at.x, y, h, [t >= 1 ? ["#e2e8f0", "#94a3b8"] : t > 0 ? [mixC("#2563eb", "#e2e8f0", t), "#64748b"] : ["#3b82f6", "#1d4ed8"]]);
      if(r && rk < was && tt < 1900){ const v = L.v[rk], spin = tt < 900, s = F.p * .5, sh = spin ? 1 + (Math.floor(tt / 90) + rk * 7) % K2[q.k].d : v; top += `<g opacity="${(tt < 150 ? tt / 150 : tt > 1700 ? (1900 - tt) / 200 : 1).toFixed(2)}">${badge2(q.k, at.x, y + h * .24, s * (v === K2[q.k].d && !spin ? 1.18 : 1), sh)}</g>`; }
    }
    sp.push(rawS("cls", g, { z:1 }), rawS("clt", top, { z:3 })); return F;
  }
  /* the share still standing after each round: our class as bars, and what we expect as dots */
  function graph2(sp, b, o){
    const u = G.u, q = S.q, R = S.R, n = q.st.length - 1, r = runOf("p2"), M = o.M || Math.min(MAXR, Math.max(12, n + 1, Math.ceil((R.need + 2) / 2) * 2)), F = gridF(b, M + .6, {}), bw = F.w / (M + .6) * .62; F.M = M; axesG(sp, F, "rounds", "share still standing"); let s = "";
    const X = i => F.X(i) + bw * .62; q.st.forEach((v, i) => { const t = r && i === n ? ease(seg(r.t, 1900, 2300)) : 1, h = F.h * v / q.N * t; if(h > 0) s += `<rect x="${f1(X(i) - bw / 2)}" y="${f1(F.y - h)}" width="${f1(bw)}" height="${f1(h)}" fill="#93c5fd" stroke="#2563eb" stroke-width="1.2" opacity="${o.dim ? .55 : 1}"/>`; if(i && t >= 1 && !o.ex && bw > txW(vs(v), u * .85) * .8) sp.push(txS("bv" + i, X(i), F.y - h + (h > F.h - u * 1.3 ? u : -u * .35), vs(v), { fs:u * .85, c:COL.start, fix:true, own:true })); }); sp.push(rawS("bars", s, { z:1 }));
    if(o.ex > 0){ const rr = Math.min(u * .4, bw * .5); let d = ""; for(let i = 0; i <= M; i++){ const a = seg(o.ex, i / M * .7, i / M * .7 + .25); if(a > 0) d += `<circle cx="${f1(X(i))}" cy="${f1(F.Y(R.up(i)))}" r="${f1(rr)}" fill="${COL.ans}" stroke="#fff" stroke-width="1.4" opacity="${a.toFixed(2)}"/>`; } sp.push(rawS("exd", d, { z:3 })); }
    return Object.assign(F, { Xb:X, bw });
  }
  function split2(b, f){ const u = G.u; return b.w > b.h * 1.12 ? [{ x:b.x, y:b.y + u * 1.6, w:b.w * f, h:b.h - u * 1.8 }, { x:b.x + b.w * f + u * 1.2, y:b.y, w:b.w * (1 - f) - u * 1.2, h:b.h }] : [{ x:b.x, y:b.y + u * 1.6, w:b.w, h:b.h * .42 - u * 1.8 }, { x:b.x, y:b.y + b.h * .42 + u * .4, w:b.w, h:b.h * .58 - u * .4 }]; }
  function scene2(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = R.c;
    if(G.card){ const s = G.H * .42; let g = ""; for(let i = 0; i < 6; i++){ const x = G.W * (.08 + i * .122), up = i !== 1 && i !== 4; g += figH(x, G.H * (up ? .5 : .62), G.H * (up ? .6 : .36), [up ? ["#3b82f6", "#1d4ed8"] : ["#e2e8f0", "#94a3b8"]]); } g += badge2(q.k, G.W * .87, G.H * .5, s, c.d); sp.push(rawS("c2", g, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live2S(sp, b); return sp; } if(id === "due"){ due2(sp, b, k); return sp; }
    const [A, B] = split2(b, .4), n = q.st.length - 1, ex = got(k, "expect"), hf = got(k, "half"), su = got(k, "sure"), F2 = blockIn(A, q.N, { max:u * 4.2 }); class2(sp, A);
    const r = runOf("p2"), shown = r && r.t < 1950 ? q.st[n - 1] : q.st[n]; sp.push(txS("cs", A.x + A.w / 2, Math.max(b.y + u * .95, F2.y - u * .45), `${shown} standing`, { cls:"ui", fs:ft(1.08), c:COL.start, fix:true, own:true, cnt:true }));
    const F = graph2(sp, B, { ex, dim:ex > 0 }), line = isS(k, "half") || atS(k, "half") && !atS(k, "sure"); if(line){ const v = 1 - q.tg, y = F.Y(v); sp.push(rawS("tl", `<line x1="${f1(F.x)}" y1="${f1(y)}" x2="${f1(F.x + F.w)}" y2="${f1(y)}" stroke="${COL.unk}" stroke-width="3" stroke-dasharray="8 5"/>`, { z:2 })); }
    const mark = (i, o, c2) => { if(o <= 0 || i > F.M) return; const x = F.Xb(i), y = F.Y(R.up(i)); sp.push(rawS("mk" + i, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * .78)}" fill="none" stroke="${c2}" stroke-width="3.4"/>`, { z:3, o })); if(o > .5) { const w = `${rds(i)}: ${p1n(R.up(i))}`, l = w + " standing"; tagG(sp, "mt" + i, F, x + u * 2.6, y, txW(l, ft(.98), "ui") + u * .9 > F.w - 6 ? w : l, c2, true); } };
    if(isS(k, "half")) mark(R.need, hf, COL.ans); if(isS(k, "sure")) mark(c.d, su, COL.times);
    return sp;
  }
  /* one person who has missed every time */
  function due2(sp, b, k){
    const u = G.u, q = S.q, R = S.R, c = R.c, g = got(k, "due"), m = c.m, cols = b.w > b.h ? Math.min(m, 10) : 5, s = Math.min(b.w / (cols + 1), u * 3.2, b.h * .3 / Math.ceil(m / cols)), v = kept(q, "due", 400), rows = Math.ceil(m / cols), y0 = b.y + u * 2.4; let t = "";
    for(let i = 0; i < m; i++){ const x = b.x + b.w / 2 + (i % cols - (Math.min(cols, m - Math.floor(i / cols) * cols) - 1) / 2) * s, y = y0 + (Math.floor(i / cols) + .5) * s; t += badge2(q.k, x, y, s * .72, 1 + v[i] % (c.d - 1)); }
    sp.push(rawS("dm", t, { z:1 }), txS("dt", b.x + b.w / 2, b.y + u * 1.4, `${m} ${c.gos}, and no ${c.hit.replace(/^an? /, "")}`, { cls:"ui", fs:ft(1.05), c:COL.line, fix:true, own:true })); const y1 = y0 + rows * s + u * 1, h = b.y + b.h - y1 - u * .6, ph = Math.min(h, u * 11), cy = y1 + h / 2, sz = Math.min(ph * .5, u * 5.2), x0 = b.x + b.w / 2 - sz * 1.15, x1 = b.x + b.w / 2 + sz * .75; sp.push(rawS("dp", figH(x0, cy, ph * .92, [["#3b82f6", "#1d4ed8"]]), { z:1 }), rawS("dq", badge2(q.k, x1, cy, sz, c.d).replace(/<text[\s\S]*?<\/text>/g, "").replace(/<circle [^>]*fill="(#15803d|#334155)"[^>]*\/>/g, ""), { z:1, o:.55 })); if(g < 1) sp.push(txS("dqt", x1, cy + sz * .24, "?", { cls:"ui", fs:sz * .7, c:COL.unk, fix:true, own:true, halo:false, z:3, o:1 - g })); if(g > 0) cS(sp, "dqc", x1, cy, R.p, { fs:sz * .36, c:COL.ans, o:g });
  }

  /* ---------------- Explore: the round when the last person sits down ---------------- */
  const D2 = [2, 4, 6, 10], N2 = [1, 10, 30, 100, 300], DW2 = { 2:"coin", 4:"4 parts", 6:"die", 10:"ten-sided" };
  const live2 = () => ({ d:S.R.c.d, m:30, sim:null, ch:null });
  /* the first round by which this share of classes of m have all sat down (exact) */
  const by2 = (d, m, s) => { let n = 1; while(Math.pow(1 - Math.pow(1 - 1 / d, n), m) < s - 1e-12) n++; return n; };
  function go2(L){ const q = Math.log(1 - 1 / L.d), one = () => { let u = luck(); while(u <= 0) u = luck(); return Math.max(1, Math.ceil(Math.log(1 - Math.pow(u, 1 / L.m)) / q)); }; L.all = [...Array(1000)].map(one); L.sim = L.all.filter((v, i) => i % 4 === 0); }
  function live2S(sp, b){
    const u = G.u, L = needLive(); if(!L.sim) go2(L); const hi = by2(L.d, 300, .995), V = L.sim.map(v => Math.min(v, hi)), y = b.y + b.h - u * 3.4, F = dotsF({ x:b.x + u * 1.2, w:b.w - u * 2.4 }, [V], { lo:0, hi:hi + 1, fixed:true, step:1, h:b.h - u * 9 }), md = by2(L.d, L.m, .5), x = F.X(md), t = `half of the classes have finished by round ${md}`, w = txW(t, ft(.98), "ui");
    axisS(sp, "lx", F, y, {}); dotsS(sp, "ld", F, V, { y, c:"#60a5fa" }); sp.push(txS("lxw", b.x + b.w / 2, y + u * 2.75, "round when the last person sat down", { cls:"ui", fs:Math.min(ft(.9), b.w / txW("round when the last person sat down", 1, "ui")), c:COL.muted, fix:true, own:true }), txS("lt", b.x + b.w / 2, b.y + u * 1.05, L.m === 1 ? "1,000 people on their own" : `1,000 pretend classes of ${L.m}`, { cls:"ui", fs:u * 1.05, c:COL.line, fix:true, own:true, cnt:true }));
    sp.push(rawS("lm", `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(b.y + u * 3.7)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3 }), txS("lmt", clamp(x, b.x + w / 2 + 2, b.x + b.w - w / 2 - 2), b.y + u * 3.2, L.m === 1 ? t.replace("classes", "people") : t, { cls:"ui", fs:ft(.98), c:COL.ans, fix:true, own:true }));
  }
  const CH2 = [
    { h:"30 people. Get everyone sitting by round 10, at least half the time.", ok:L => L.m === 30 && by2(L.d, 30, .5) <= 10 }, { h:"Find a class where the last person usually stands for more than 50 rounds.", ok:L => by2(L.d, L.m, .5) > 50 },
    { h:"One person and a die. How often do they need more than 6 rolls?", ok:L => L.m === 1 && L.d === 6 }, { h:"Make the last person sit down by round 21, half of the time.", ok:L => by2(L.d, L.m, .5) === 21 }
  ];
  function live2Card(){
    const L = needLive(); if(!L.sim) go2(L); const c = L.ch, done = c && c.ok(L), md = by2(L.d, L.m, .5), i = N2.indexOf(L.m), nx = L.m === 10 ? 100 : L.m === 30 ? 300 : 0, over = L.all.filter(v => v > L.d).length / 10; return `<div class="vHead">What they use</div><div class="ovBtns" style="margin-top:0">${D2.map(v => chip("d2", v, cap(DW2[v]), v === L.d ? " on" : "")).join("")}</div><div class="vHead" style="margin-top:.6em">People in the class</div><div class="ovBtns" style="margin-top:0">${N2.map(v => chip("m2", v, v, v === L.m ? " on" : "")).join("")}</div><div class="vSay">${L.m === 1 ? `<b>${vs(over, 0)} in 100</b> needed more than ${L.d} rounds. Expected: ${vs(Math.pow(1 - 1 / L.d, L.d) * 100, 0)}.` : nx ? `10 times as many people take only about <b>${by2(L.d, nx, .5) - md} more</b> rounds.` : `Everyone is sitting by round ${md} in half of the classes.`}</div>${chalB(L, c && c.h, done, chip("again2", 1, "Again"))}`; void i;
  }
  const redo2 = f => (L, v) => { const z = f(S.q, +v, L); keep2(S.q); return z; };
  const ACT2 = { n2:(L, v) => { const q = S.q; q.N = clamp(q.N + +v, 8, 40); q.st = [q.N]; return "again"; }, s2:redo2((q, v) => { const i = q.st.length - 1; q.st[i] = clamp(q.st[i] + v, 0, q.st[i - 1]); }), our2:redo2(q => { q.st.push(q.st[q.st.length - 1]); }), wipe2:redo2(q => { q.st = [q.N]; }), roll2:L => roll2(L), d2:(L, v) => { L.d = +v; go2(L); }, m2:(L, v) => { L.m = +v; go2(L); }, again2:L => go2(L), chal:L => nextCh(L, CH2) };

  /* ---------------- tab 3: two teams spend $10 at the fair ---------------- */
  /* each stall: [price of a go, chance of a prize] */
  const Q3 = {
    a:[[[5, [1, 2]], [2, [1, 5]]], [[5, [2, 5]], [2, [1, 5]]], [[4, [1, 2]], [2, [1, 4]]], [[5, [1, 2]], [1, [1, 10]]]],
    b:[[[5, [1, 2]], [3, [1, 3]], [2, [1, 5]]], [[7, [1, 2]], [4, [1, 3]], [3, [1, 5]]], [[5, [2, 5]], [4, [1, 4]], [2, [1, 6]]], [[4, [1, 2]], [3, [1, 3]], [2, [3, 10]]]],
    c:[[[6, [1, 2]], [4, [1, 4]], [1, [1, 10]]], [[10, [4, 5]], [5, [1, 2]], [2, [1, 5]]], [[8, [2, 5]], [3, [1, 6]], [2, [1, 10]]], [[5, [2, 5]], [4, [1, 3]], [3, [1, 4]]]]
  };
  const BUD = 10, TEAM = [["Purple", "#7c3aed", "#f5f3ff", "#ddd6fe"], ["Teal", "#0f766e", "#f0fdfa", "#99f6e4"]], SC = [["#dc2626", "#fee2e2", "#fca5a5"], ["#d97706", "#fef3c7", "#fcd34d"], ["#0284c7", "#e0f2fe", "#7dd3fc"]], SN = ["Hoops", "Rings", "Ducks"];
  const isCpu = () => S.set.foe === "cpu", teamN = i => i && isCpu() ? "the computer" : TEAM[i][0];
  const cost3 = (m, k) => k.reduce((a, n, i) => a + n * m[i][0], 0), goes3 = k => k.reduce((a, n) => a + n, 0);
  /* no prize at all, as an exact fraction */
  const none3 = (m, k) => k.reduce((a, n, i) => { for(let j = 0; j < n; j++) a = qx(a, qn(Qr(m[i][1]))); return a; }, rat(1, 1)), any3 = (m, k) => qn(none3(m, k)), sum3 = (m, k) => k.reduce((a, n, i) => a + n * m[i][1][0] / m[i][1][1], 0);
  /* every way to spend it with nothing left that would buy another go */
  function plans3(m){ const o = [], lo = Math.min(...m.map(z => z[0])), go = (i, left, k) => { if(i === m.length){ if(goes3(k) && left < lo) o.push(k); return; } for(let n = Math.floor(left / m[i][0]); n >= 0; n--) go(i + 1, left - n * m[i][0], k.concat(n)); }; go(0, BUD, []); return o.map(k => ({ k, p:any3(m, k), s:sum3(m, k), n:goes3(k) })); }
  const same3 = (a, b) => a.every((v, i) => v === b[i]);
  function best3(m){ const L = plans3(m), b = L.reduce((a, z) => z.p.v > a.p.v + 1e-12 ? z : a), s = L.reduce((a, z) => z.s > a.s + 1e-9 || Math.abs(z.s - a.s) < 1e-9 && z.n > a.n ? z : a); return { L, b, s }; }
  let ID3 = 0;
  /* the computer likes to add, but not always */
  function cpu3(m){ const z = best3(m), a = Math.random(); return (a < .5 ? z.s : a < .8 ? z.b : pick(z.L)).k.slice(); }
  const mk3 = (m, l) => ({ tab:3, l, m, pk:[m.map((_, i) => i ? 0 : 1), isCpu() ? cpu3(m) : m.map((_, i) => i ? 0 : 1)], hide:[false, isCpu()], id:++ID3 });
  function derive3(q){ const z = best3(q.m), p = q.pk.map(k => any3(q.m, k)), d = p[0].v - p[1].v; return Object.assign(z, { p, win:Math.abs(d) < 1e-12 ? -1 : d > 0 ? 0 : 1 }); }
  const planW = (m, k) => { const L = k.map((n, i) => n ? `${n} × ${money(m[i][0])}` : "").filter(Boolean); return L.length ? L.join(" + ") : "no goes"; };
  const SCORE = new Map(), rounds3 = () => SCORE.size + (SCORE.has(S.q.id) ? 0 : 1), pt3 = w => w < 0 ? [1, 1] : w ? [0, 1] : [1, 0];
  function bank3(){ SCORE.set(S.q.id, pt3(S.R.win)); }
  const totals3 = () => { const now = pt3(S.R.win); return [0, 1].map(i => [...SCORE.entries()].reduce((a, [k, v]) => a + (k === S.q.id ? 0 : v[i]), now[i])); };

  function steps3(add0, q, R){
    const add = mixAdd(add0, q), { m } = q, NM = i => cap(teamN(i));
    add("set", "Spend your $10", "The team with the better chance of <b>at least one</b> prize gets the point.", { dur:900, side:setCard3, sideKey:"set", hands:true });
    add("open", "Off to the fair", "100 people try each plan.", { dur:3800, say:() => { const d = day3(); return `At least one prize: ${d[0]} of 100 for ${TEAM[0][0]}, and ${d[1]} of 100 for ${teamN(1)}. That is partly luck, so now find the exact chance.`; } });
    const t = goes3(q.pk[1]) > goes3(q.pk[0]) ? 1 : 0, k = q.pk[t], n = goes3(k), no = none3(m, k), miss = [].concat(...k.map((c, i) => c ? [c === 1 ? cH(qn(Qr(m[i][1]))) : powH(cH(qn(Qr(m[i][1]))), c)] : [])).join(" × "), s = sum3(m, k), one = Math.max(...k.map((c, i) => c ? m[i][1][0] / m[i][1][1] : 0)), L = i => LINE(`${TEAM[i][0]}: 1 − ${[].concat(...q.pk[i].map((c, j) => c ? [c === 1 ? cH(qn(Qr(m[j][1]))) : powH(cH(qn(Qr(m[j][1]))), c)] : [])).join(" × ")} ${p1e(R.p[i])}`, { gate:"exact" });
    const near = [[R.p[t].v, Yes(`they miss every time with a chance of ${EQ(`${miss} ${p1e(no)}`)}. Take that from 100%.`)], [s, s >= 1 ? "That is what adding says. Is a prize really certain?" : "That adds the chances. It counts people who win twice."], [no.v, "That is the chance of no prize at all."], [one, "That is only one of the goes."], [R.p[t].v / 2, "Find the chance of missing every time, then take it from 100%."], [Math.min(.99, R.p[t].v + .12), "Find the chance of missing every time, then take it from 100%."]].filter((z, i, a) => i === 0 || a.findIndex(y => p1n(y[0]) === p1n(z[0])) === i);
    add("exact", "The exact chance", `${NM(t)}: ${planW(m, k)}.`, { dur:1200, ask:askN(`${NM(t)} has ${goesW(n)}. What is the chance of at least one prize?`, near, v => p1n(v)), w:[L(0), L(1)] });
    const B = R.b, A = R.s, alt = R.L.filter(z => z !== B && !same3(z.k, A.k) && z.p.v < B.p.v - 1e-9).sort((a, b) => b.p.v - a.p.v), pw = z => planW(m, z.k), LL = [[pw(B), Yes(`${p1n(B.p)}. Nothing else you can buy beats it.`)]]; if(!same3(A.k, B.k) && A.p.v < B.p.v - 1e-9) LL.push([pw(A), `It looks best when you add: ${p1n(A.s)}. Really it is ${p1n(A.p)}.`]); alt.forEach(z => LL.push([pw(z), `That plan is ${p1n(z.p)}. Compare it with the others.`]));
    add("line", "Every plan", "Each row is one way to spend $10.", { dur:900, ask:askD("Which plan has the best chance of at least one prize?", LL, { ms:2400 }), w:[LINE(`Best: ${pw(B)}, ${p1n(B.p)}`, { gate:"line", ans:true })] });
    add("score", "Who gets the point?", "", { dur:1200, tipNow:() => S.R.win < 0 ? "Both plans have the same chance, so both teams get a point." : `${cap(teamN(S.R.win))} had the better chance, so ${S.R.win && isCpu() ? "it" : TEAM[S.R.win][0]} gets the point.`, tip:"Both plans have the same chance, so both teams get a point.", side:score3, sideKey:"score", w:[SENT(R.win < 0 ? "A tie: a point each." : `${TEAM[R.win][0]} had the better chance.`)] });
    const Z = A.n > 1 ? A : R.L.slice().sort((a, b) => b.n - a.n)[0]; R.Z = Z; add("twice", "Where do the extra goes go?", `Look closely at one plan: ${pw(Z)}.`, { dur:2200, ask:askD(`Adding says ${p1n(Z.s)}. Really it is ${p1n(Z.p)}. Why is it less?`, [["Some goes win a second prize", Yes("a second prize doesn’t help. You only need one.")], ["The stalls don’t keep their promise", "Every go has the chance on its sign. Look at who wins them."], ["The later goes have a worse chance", "Each go has the same chance as before. The goes don’t remember."]], { ms:2000 }), w:[SENT("The more goes you buy, the more of your wins come after you already have a prize.", { gate:"twice" })] });
    add("live", "Explore: set the stalls", "Change a price or a chance. When does adding choose the wrong plan?", liveD());
  }

  /* ---------------- the cards ---------------- */
  function setCard3(){
    const q = S.q, lo = Math.min(...q.m.map(z => z[0])); return [0, 1].map(i => { const cpu = i && isCpu(), h = q.hide[i], k = q.pk[i], left = BUD - cost3(q.m, k); return `<div class="bid t${i}"><div class="bh"><b style="color:${TEAM[i][1]}">${cap(teamN(i))}</b>${cpu ? "" : `<button type="button" class="ovChip" data-act="hide" data-v="${i}">${h ? "Show" : "Hide"}</button>`}</div>${cpu ? `<small>Its plan is ready, and hidden.</small>` : h ? `<small>Ready, and hidden.</small>` : `${q.m.map((z, j) => stepr(`buy${i}${j}`, `${money(z[0])} ${SN[j]}`, k[j], k[j] <= 0 || goes3(k) <= 1, z[0] > left)).join("")}<small>${left ? `${money(left)} left${left >= lo ? "" : ": not enough for another go"}` : "All spent"}</small>`}</div>`; }).join("");
  }
  function score3(){ const t = totals3(), n = rounds3(), lead = t[0] === t[1] ? "It is level." : `${cap(teamN(t[0] > t[1] ? 0 : 1))} is in front.`; return `<div class="vHead">${n === 1 ? "After 1 round" : `After ${n} rounds`}</div>${tiles([tile(TEAM[0][0], `<span style="color:${TEAM[0][1]}">${t[0]}</span>`), tile(isCpu() ? "Computer" : TEAM[1][0], `<span style="color:${TEAM[1][1]}">${t[1]}</span>`)])}<div class="ovBtns">${chip("again3", 1, "Next round", " go")}${chip("wipe", 1, "Start the scores again")}</div>${vsay(lead, "ask")}`; }
  function day3(){ const R = S.R; if(!R.day) R.day = R.p.map(p => tally(100, p.v)); return R.day; }

  /* ---------------- the pictures ---------------- */
  const PRZ = [(x, y, s) => { const T = standT("hoop", x, y + s * .5, s); return hoopH(T.x, T.y, T.s); }, (x, y, s) => { const T = standT("ring", x, y + s * .5, s * .84); return ringsH(T.x, T.y, T.s); }, (x, y, s) => duckH(x, y, s * .8)];
  const duckH = (x, y, s) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})"><path d="M-46 8Q-50 -12 -30 -4Q-14 2 0 -6Q-8 -44 20 -44Q44 -42 38 -14Q34 -4 40 8Q42 40 0 40Q-40 40 -46 8Z" fill="#fde047" stroke="#a16207" stroke-width="5" stroke-linejoin="round"/><path d="M38 -28L56 -22L38 -16Z" fill="#fb923c" stroke="#a16207" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="-29" r="4.500" fill="#1e293b"/><path d="M-22 12Q-4 24 14 10" fill="none" stroke="#a16207" stroke-width="5" stroke-linecap="round"/></g>`;
  /* the stalls side by side: an awning, the game, a price and a chance */
  function stalls3(sp, b, m, o){
    const u = G.u, n = m.length, gp = u * .9, w = Math.min((b.w - gp * (n - 1)) / n, b.h * 1.25), x0 = b.x + (b.w - w * n - gp * (n - 1)) / 2, h = b.h; m.forEach((z, i) => { const x = x0 + i * (w + gp), sh = h * .74, y = b.y; sp.push(rawS("st" + i, stallH(x, y, w, sh, SC[i][0], SC[i][1]) + PRZ[i](x + w / 2, y + sh * .46, sh * .4), { z:1, o:o && o.o })); const fs = Math.min(h * .15, w * .19, u * 1.5), y1 = y + h - fs * .55, t = money(z[0]), p = Qr(z[1]), fr = formOf(p) === "f", pw = fr ? fracW(p.n, p.d, fs * .9) : txW(cT(p), fs), tw = txW(t, fs * 1.1, "ui"), tot = tw + fs * .7 + pw; sp.push(txS("sp" + i, x + w / 2 - tot / 2, y1, t, { a:"start", cls:"ui", fs:fs * 1.1, c:SC[i][0], fix:true, own:true })); cS(sp, "sc" + i, x + w / 2 - tot / 2 + tw + fs * .7 + pw / 2, y1 - fs * .36, p, { fs, c:COL.ans, bg:"none" }); });
  }
  /* a plan as tickets: one for each go, in the colour of its stall */
  function tickets3(k, x, y, w, h, hid, m){ const M = m || S.q.m, FT = 11; const L = [].concat(...k.map((n, i) => Array(n).fill(i))), n = hid ? 3 : L.length, tw = Math.min(h * 1.35, (w - 2) / Math.max(1, n) - 3), x0 = x + (w - n * (tw + 3) + 3) / 2; let s = ""; for(let i = 0; i < n; i++){ const c = hid ? ["#94a3b8", "#f1f5f9"] : SC[L[i]], X = x0 + i * (tw + 3); s += `<rect x="${f1(X)}" y="${f1(y)}" width="${f1(tw)}" height="${f1(h)}" rx="${f1(Math.min(5, tw * .18))}" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/>${hid ? `<text x="${f1(X + tw / 2)}" y="${f1(y + h * .72)}" font-size="${f1(h * .6)}" text-anchor="middle" class="ui" fill="#64748b">?</text>` : (() => { const t = money(M[L[i]][0]), f = Math.min(h * .58, tw / (t.length * .68 + .25)); return f >= FT ? `<text x="${f1(X + tw / 2)}" y="${f1(y + h / 2 + f * .35)}" font-size="${f1(f)}" text-anchor="middle" class="ui" font-weight="800" fill="${c[0]}">${t}</text>` : ""; })() || (tw > 11 ? starH(X + tw / 2, y + h / 2, Math.min(tw, h) * .26).replace("#15803d", c[0]) : "")}`; } return s; }
  function scene3(k){
    const sp = [], u = G.u, q = S.q, R = S.R; if(G.card){ stalls3(sp, { x:G.W * .04, y:G.H * .02, w:G.W * .92, h:G.H * .96 }, q.m); return sp; }
    const b = roomK(k), id = idAt(k);
    if(id === "set"){ const h1 = b.h * .56; stalls3(sp, { x:b.x, y:b.y + u * .3, w:b.w, h:h1 }, q.m); const gp = u * 1.2, w = (b.w - gp) / 2, y = b.y + h1 + u * 2.2, h = Math.min(b.h - h1 - u * 3.8, u * 3.4); [0, 1].forEach(i => { const x = b.x + i * (w + gp), hid = q.hide[i], left = BUD - cost3(q.m, q.pk[i]); sp.push(txS("th" + i, x + w / 2, y - u * .5, cap(teamN(i)), { cls:"ui", fs:ft(1.05), c:TEAM[i][1], fix:true, own:true }), rawS("tk" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="8" fill="${TEAM[i][2]}" stroke="${TEAM[i][3]}" stroke-width="2.4"/>` + tickets3(q.pk[i], x + u * .3, y + h * .2, w - u * .6, h * .6, hid), { z:1 }), txS("tl" + i, x + w / 2, y + h + u * 1.25, hid ? "hidden" : `${money(BUD - left)} spent`, { cls:"ui", fs:ft(.92), c:COL.muted, fix:true, own:true, cnt:true })); }); return sp; }
    if(id === "open"){ open3(sp, b, G.e); return sp; } if(id === "line"){ rows3(sp, b, q.m, R, got(k, "line"), 0); return sp; } if(id === "live"){ const L = needLive(), z = best3(L.m); rows3(sp, b, L.m, z, 1, 1); return sp; }
    if(id === "twice"){ const Z = R.Z, L = [].concat(...Z.k.map((n, i) => Array(n).fill(i))), z = whoLeft(L.map(i => q.m[i][1]), 1); ends3(sp, b, L.map(i => Qr(q.m[i][1])), z.fresh, Z.s, Z.p.v, isS(k, "twice") ? G.e : 1, got(k, "twice"), L); return sp; }
    exact3(sp, b, k); return sp;
  }
  function open3(sp, b, e){
    const u = G.u, q = S.q, D = day3(), gp = u * 1.6, w = (b.w - gp) / 2, cp = Math.max(...D.map(d => Math.max(d, 100 - d)), 60); [0, 1].forEach(i => { const x = b.x + i * (w + gp), F = trayP({ x, y:b.y + u * 7.2, w, h:b.h - u * 8.8 }, [cp, cp], ["a prize", "none"], [COL.ans, COL.muted], { max:u * 1.8, g:.5 }), n = [0, 0], P = [], ord = kept(q, "o" + i, 100), h = u * 2.1; sp.push(txS("oh" + i, x + w / 2, b.y + u * .95, cap(teamN(i)), { cls:"ui", fs:ft(1.05), c:TEAM[i][1], fix:true, own:true }), rawS("ot" + i, tickets3(q.pk[i], x, b.y + u * 1.7, w, h), { z:1 })); const c = [0, 0]; for(let j = 0; j < 100; j++){ const z = ord[j] < D[i] ? 0 : 1, at = inP(F[z], c[z]++), t = seg(e, j / 100 * .8, j / 100 * .8 + .18); if(t <= 0) continue; if(t >= 1) n[z]++; const A = { x:x + w / 2, y:b.y + u * 5, h:at.h * 1.2 }; P.push(Object.assign(walk(A, at, ease(t)), { L:[z ? LK2 : ["#4ade80", COL.ans]], o:seg(t, 0, .15) })); } trayS(sp, "oy" + i, F, n, { f:["#f0fdf4", "#f8fafc"] }); crowdS(sp, "op" + i, P); });
  }
  /* each team’s plan as a bar: at least one prize, or none */
  function exact3(sp, b, k){
    const u = G.u, q = S.q, R = S.R, g = got(k, "exact"), sc = isS(k, "score") ? G.e : atS(k, "score") ? 1 : 0, rh = b.h / 2, bh = Math.min(u * 3.2, rh * .26); [0, 1].forEach(i => {
      const y0 = b.y + i * rh, L = [].concat(...q.pk[i].map((n, j) => Array(n).fill(j))), z = whoLeft(L.map(j => q.m[j][1]), 1), x = b.x + u * .3, w = b.w - u * .6, y = y0 + rh * .5, th = Math.min(u * 2.2, rh * .2); sp.push(txS("eh" + i, x, y0 + u * 1.2, cap(teamN(i)), { a:"start", cls:"ui", fs:ft(1.05), c:TEAM[i][1], fix:true, own:true })); const hw = txW(cap(teamN(i)), ft(1.05), "ui") + u; sp.push(rawS("et" + i, tickets3(q.pk[i], x + hw, y0 + u * .1, Math.min(w - hw, th * 1.4 * Math.max(1, L.length)), th), { z:1 }));
      let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(bh)}" fill="#f1f5f9" stroke="${COL.soft}" stroke-width="2"/>`, p = 0; L.forEach((j, a) => { const f = z.fresh[a].v, o = seg(g, a / L.length * .7, a / L.length * .7 + .3 ); if(o > 0) s += `<rect x="${f1(x + p * w)}" y="${f1(y)}" width="${f1(f * w * o)}" height="${f1(bh)}" fill="${SC[j][2]}" stroke="${SC[j][0]}" stroke-width="1.6"/>`; p += f; }); sp.push(rawS("eb" + i, s, { z:1 }));
      const o = seg(g, .7, 1); if(o > 0){ const X = x + R.p[i].v * w, t = `at least one: ${p1n(R.p[i])}`, tw = txW(t, ft(1), "ui"), n2 = `none: ${p1n(1 - R.p[i].v)}`; sp.push(rawS("em" + i, `<line x1="${f1(X)}" y1="${f1(y - u * .5)}" x2="${f1(X)}" y2="${f1(y + bh + u * .5)}" stroke="${COL.ans}" stroke-width="3.4"/>`, { z:2, o }), txS("ep" + i, clamp(X / 2 + x / 2, x + tw / 2, x + w - tw / 2), y + bh + u * 1.45, t, { cls:"ui", fs:ft(1), c:COL.ans, fix:true, own:true, o })); if(txW(n2, ft(.88), "ui") < w - R.p[i].v * w - u) sp.push(txS("en" + i, (X + x + w) / 2, y + bh / 2 + u * .33, n2, { cls:"ui", fs:ft(.88), c:COL.muted, fix:true, own:true, halo:false, o })); }
      if(sc > 0 && (R.win < 0 || R.win === i)) sp.push(rawS("ew" + i, `<g transform="translate(${f1(x + w - u * .9)} ${f1(y0 + u * 1)})"><circle r="${f1(u * .9)}" fill="${COL.ans}"/><path d="M${f1(-u * .4)} 0l${f1(u * .3)} ${f1(u * .32)}l${f1(u * .52)} ${f1(-u * .6)}" fill="none" stroke="#fff" stroke-width="${f1(u * .22)}" stroke-linecap="round" stroke-linejoin="round"/></g>`, { z:3, o:seg(sc, .4, .9) }));
    });
  }
  /* every plan in a row of its own: its tickets, its real chance as a bar, and what adding says as a mark */
  function rows3(sp, b, m, z, g, lv){
    const u = G.u, L = z.L.slice().sort((a, c) => a.n - c.n || c.p.v - a.p.v), n = L.length, top = Math.max(u * 2.2, 25), rh = Math.min((b.h - top - u * .4) / n, u * 3.6), y0 = b.y + top + Math.max(0, (b.h - top - rh * n) / 2) * .5, lw = Math.min(b.w * .4, u * 11), x = b.x + lw + u * .6, w = b.w - lw - u * 4.6, sm = Math.max(1, ...L.map(p => p.s)); let s = ""; const X = v => x + Math.min(v, 1) * w;
    L.forEach((p, i) => { const y = y0 + i * rh, h = rh * .6, best = Math.abs(p.p.v - z.b.p.v) < 1e-9, a = seg(g, i / n * .5, i / n * .5 + .4), th = Math.min(h, u * 1.7); s += tickets3(p.k, b.x, y + (h - th) / 2, lw, th, 0, m); s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="4" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.4"/>`; if(a > 0) s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(p.p.v * w * a)}" height="${f1(h)}" rx="4" fill="${best ? "#4ade80" : "#cbd5e1"}" stroke="${best ? COL.ans : "#94a3b8"}" stroke-width="${best ? 2.4 : 1.4}"/>`; const xa = X(p.s); s += p.s > 1 + 1e-9 ? `<path d="M${f1(xa - u * .1)} ${f1(y - rh * .06)}l${f1(u * .75)} ${f1(h / 2 + rh * .06)}l${f1(-u * .75)} ${f1(h / 2 + rh * .06)}z" fill="${COL.unk}"/>` : `<line x1="${f1(xa)}" y1="${f1(y - rh * .08)}" x2="${f1(xa)}" y2="${f1(y + h + rh * .08)}" stroke="${COL.unk}" stroke-width="4"/>`; if(a > .6) sp.push(txS("rp" + i, b.x + b.w - 1, y + h / 2 + ft(.95) * .36, p1n(p.p), { a:"end", cls:"ui", fs:Math.min(ft(.95), rh * .5), c:best ? COL.ans : COL.ink, fix:true, own:true, o:seg(a, .6, 1) })); });
    sp.push(rawS("rw", s, { z:1 })); const t = b.w < u * 30 ? "pink: adding" : "pink: what adding says", f = ft(.9); sp.push(rawS("rk", `<line x1="${f1(x + 2)}" y1="${f1(b.y + u * .3)}" x2="${f1(x + 2)}" y2="${f1(b.y + u * 1.4)}" stroke="${COL.unk}" stroke-width="4"/>`, { z:1 }), txS("rkt", x + u * .6, b.y + u * 1.15, t, { a:"start", cls:"ui", fs:f, c:COL.unk, fix:true, own:true }), rawS("rh", tickets3(m.map(() => 1), b.x, b.y, lw, Math.max(u * 1.6, 20), 0, m), { z:1 })); void lv; void sm;
  }

  /* ---------------- Explore ---------------- */
  const CH3P = [[1, 10], [1, 6], [1, 5], [1, 4], [3, 10], [1, 3], [2, 5], [1, 2], [2, 3], [4, 5]];
  const live3 = () => ({ m:S.q.m.map(z => [z[0], z[1].slice()]), i:0, ch:null });
  const CH3 = [
    { h:"Make adding choose a plan that isn’t the best one.", ok:L => { const z = best3(L.m); return z.b.p.v > z.s.p.v + 1e-9; } }, { h:"Make the best plan use two different stalls.", ok:L => best3(L.m).b.k.filter(n => n).length === 2 },
    { h:"Make the best plan five goes or more.", ok:L => best3(L.m).b.n >= 5 }, { h:"Make one single go the best plan.", ok:L => best3(L.m).b.n === 1 }, { h:"Get the best plan past 95%, without a stall better than 1/2.", ok:L => best3(L.m).b.p.v > .95 && L.m.every(z => z[1][0] / z[1][1] <= .5) }
  ];
  function live3Card(){
    const L = needLive(), z = best3(L.m), i = Math.min(L.i, L.m.length - 1), s = L.m[i], j = CH3P.findIndex(p => p[0] * s[1][1] === p[1] * s[1][0]), c = L.ch, done = c && c.ok(L), wrong = z.b.p.v > z.s.p.v + 1e-9; return `<div class="ovBtns" style="margin-top:0">${L.m.map((v, a) => chip("stall", a, `${SN[a]}: ${money(v[0])}, ${cT(Qr(v[1]))}`, a === i ? " on" : "")).join("")}</div>${stepr("price", "Price of a go", money(s[0]), s[0] <= 1, s[0] >= BUD)}${stepr("chance", "Chance", cT(Qr(s[1])), j <= 0, j >= CH3P.length - 1)}<div class="vSay">Best: <b>${planW(L.m, z.b.k)}</b>, ${p1n(z.b.p)}. ${wrong ? `Adding chooses ${planW(L.m, z.s.k)}, which is ${p1n(z.s.p)}.` : "Adding chooses it too."}</div>${chalB(L, c && c.h, done)}`;
  }
  const buyA = {}; [0, 1].forEach(i => [0, 1, 2].forEach(j => { buyA[`buy${i}${j}`] = (L, v) => { const q = S.q, k = q.pk[i].slice(); k[j] = Math.max(0, k[j] + +v); if(!goes3(k) || cost3(q.m, k) > BUD) return; q.pk[i] = k; return "again"; }; }));
  const ACT3 = Object.assign(buyA, {
    hide:(L, v) => { S.q.hide[+v] = !S.q.hide[+v]; }, again3:() => { newQ(); return "new"; }, wipe:() => { SCORE.clear(); newQ(); return "new"; },
    stall:(L, v) => { L.i = +v; }, price:(L, v) => { const z = L.m[L.i]; z[0] = clamp(z[0] + +v, 1, BUD); }, chance:(L, v) => { const z = L.m[L.i], j = CH3P.findIndex(p => p[0] * z[1][1] === p[1] * z[1][0]); z[1] = CH3P[clamp(j + +v, 0, CH3P.length - 1)].slice(); }, chal:L => nextCh(L, CH3)
  });

  /* ---------------- tab 4: at least, at most: which piles does it mean? ---------------- */
  /* p the chance of each go, g goes, N people · ph the phrases to sort · opp the one to turn round · quick the one to count the short way */
  const Q4 = {
    a:[{ p:[1, 2], g:3, N:80, ph:["al1", "am1", "ex2"], opp:"al2", quick:"al1" }, { p:[1, 5], g:2, N:100, ph:["al1", "na", "ex1"], opp:"al1", quick:"al1" }, { p:[1, 3], g:3, N:81, ph:["al2", "am2", "ex0"], opp:"al1", quick:"am2" }, { p:[1, 4], g:3, N:64, ph:["am1", "al1", "ex3"], opp:"am1", quick:"al1" }],
    b:[{ p:[1, 5], g:3, N:125, ph:["al2", "am1", "na"], opp:"al2", quick:"am2", ways:1 }, { p:[1, 4], g:3, N:64, ph:["mt1", "am2", "al1"], opp:"am1", quick:"al1", ways:1 }, { p:[2, 5], g:3, N:125, ph:["ft2", "al2", "na"], opp:"mt1", quick:"am2", ways:1 }, { p:[1, 2], g:4, N:80, ph:["al3", "am1", "mt2"], opp:"al2", quick:"al1", ways:1 }],
    c:[{ p:[1, 2], g:4, N:80, ph:["nm1", "ft3", "na", "nf2"], opp:"mt1", quick:"am3", ways:1 }, { p:[1, 3], g:4, N:81, ph:["mt1", "nm2", "nf1", "ft1"], opp:"nm2", quick:"al1", ways:1 }, { p:[2, 3], g:3, N:81, ph:["nf2", "nm1", "na", "ft3"], opp:"ft2", quick:"al1", ways:1 }]
  };
  const mk4 = (z, l) => ({ tab:4, l, p:z.p, g:z.g, N:z.N, ph:z.ph, opp:z.opp, quick:z.quick, ways:z.ways || 0 });
  const winW = n => `${wN(n)} win${n === 1 ? "" : "s"}`;
  /* a phrase: which numbers of wins it means, and its words */
  function phr(id, g){ const t = id.slice(0, 2), k = +id.slice(2), all = [...Array(g + 1).keys()], T = { al:[v => v >= k, `at least ${winW(k)}`], am:[v => v <= k, `at most ${winW(k)}`], ex:[v => v === k, k === 0 ? "no wins" : k === g ? `a win every time` : `exactly ${winW(k)}`], mt:[v => v > k, `more than ${winW(k)}`], ft:[v => v < k, `fewer than ${winW(k)}`], nm:[v => v <= k, `no more than ${winW(k)}`], nf:[v => v >= k, `no fewer than ${winW(k)}`], na:[v => v < g, "not a win every time"] }[t]; return { id, set:all.filter(T[0]), w:T[1], who:t === "na" ? "Who did <b>not</b> win every time?" : `Who has <b>${T[1]}</b>?` }; }
  const setW = (L, g) => L.length > g ? "everyone" : L.length === 1 ? `${L[0]} win${L[0] === 1 ? "" : "s"}` : `${L.slice(0, -1).join(", ")} or ${L[L.length - 1]} wins`;
  const choose = (n, k) => { let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
  function derive4(q){ const p = Qr(q.p), g = q.g, each = [...Array(g + 1).keys()].map(k => { let a = rat(1, 1); for(let i = 0; i < g; i++) a = qx(a, i < k ? p : qn(p)); return a; }), P = each.map((a, k) => rat(a.n * choose(g, k), a.d)), n = P.map(a => Math.round(a.v * q.N)); return { p, P, n, each:each.map(a => Math.round(a.v * q.N)) }; }
  const cnt4 = (R, L) => L.reduce((a, k) => a + R.n[k], 0), pr4 = (R, L) => { let a = rat(0, 1); L.forEach(k => { a = qp(a, R.P[k]); }); return a; };
  const comp4 = (L, g) => [...Array(g + 1).keys()].filter(k => !L.includes(k)), eq4 = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  /* the piles of a phrase as a row of boxes */
  function strip4(L, g){ const s = 24; let o = ""; for(let k = 0; k <= g; k++){ const on = L.includes(k), x = 2 + k * (s + 3); o += `<rect x="${x}" y="2" width="${s}" height="${s}" rx="5" fill="${on ? "#86efac" : "#fff"}" stroke="${on ? "#15803d" : "#cbd5e1"}" stroke-width="2"/><text x="${x + s / 2}" y="${s / 2 + 7.5}" font-size="15" font-weight="800" text-anchor="middle" fill="${on ? "#14532d" : "#94a3b8"}">${k}</text>`; } return `<svg viewBox="0 0 ${(g + 1) * (s + 3) + 1} ${s + 4}" aria-hidden="true">${o}</svg>`; }
  /* what to say to a wrong set of piles */
  function why4(W, T, w){ const x = W.find(k => !T.includes(k)), y = T.find(k => !W.includes(k)), a = `Someone with ${winW(x != null ? x : y)}`; return w == null ? x != null ? `${a} did win every time.` : `${a} didn’t win every time either.` : x != null ? `${a} doesn’t fit “${w}”.` : `${a} fits “${w}” too.`; }
  /* three sets of piles to choose from: the right one, and what people often mean instead */
  function sets4(id, g){ const T = phr(id, g), t = id.slice(0, 2), k = +id.slice(2), all = [...Array(g + 1).keys()], C = []; const p = L => { if(L.length && L.length <= g && !eq4(L, T.set) && !C.some(z => eq4(z, L))) C.push(L); };
    if(t === "ex"){ p(all.filter(v => v >= k)); p(all.filter(v => v <= k)); p([Math.min(g, k + 1)]); p([Math.max(0, k - 1)]); p(all.filter(v => v !== k)); } else if(t === "na"){ p([0]); p([g]); p(all.filter(v => v > 0)); } else { const up = "al nf mt".includes(t); p(all.filter(v => up ? v > k : v < k)); p(all.filter(v => up ? v >= k : v <= k)); p(all.filter(v => up ? v <= k : v >= k)); p([k]); p([Math.min(g, k + 1)]); p([Math.max(0, k - 1)]); } return { T, C:C.slice(0, 2) }; }

  function steps4(add0, q, R){
    const add = mixAdd(add0, q), { g, N } = q, all = [...Array(g + 1).keys()], { n } = R, set = L => `${setW(L, g)}`;
    add("piles", "Sort the crowd", `${N} people each have ${goesW(g)} at ${cH(R.p)}. How many wins did they get?`, { dur:3600, say:`${n[0]} have no wins, ${n[1]} have one${all.slice(2).map((k, i, a) => `${i === a.length - 1 ? " and" : ","} ${n[k]} ${n[k] === 1 ? "has" : "have"} ${wN(k)}`).join("")}.`, w:[LINE(`${n.join(" + ")} = ${N}`)] });
    if(q.ways){ const e = R.each[1]; add("ways", `Why ${n[1]}?`, `Winning only on the first go happens to ${e} of the ${N} people.`, { dur:900, ask:askN(`How many have <b>exactly one</b> win?`, [[n[1], Yes(`the win could be on any of the ${wN(g)} goes, so there are ${g} groups of ${e}.`)], [e, "That is only a win on the first go. It could come on a later one."], [e * 2, `There are ${wN(g)} goes it could come on, not two.`], [N - n[0], "That is at least one win. Some of them have more."]]), w:[LINE(`${g} × ${e} = ${NUM(n[1])} with exactly one`, { gate:"ways" })] }); }
    q.ph.forEach((id, i) => { const z = sets4(id, g), T = z.T; add("p" + i, `Which piles? ${i + 1} of ${q.ph.length}`, i ? "Try one number of wins at a time. Does it fit?" : "Test each pile: does someone there fit the words?", { dur:900, ask:askD(T.who, [[cap(set(T.set)), Yes(`${T.set.map(k => n[k]).join(" + ")}${T.set.length > 1 ? ` = ${cnt4(R, T.set)}` : ""} ${cnt4(R, T.set) === 1 ? "person" : "people"}.`), strip4(T.set, g)]].concat(z.C.map(L => [cap(set(L)), why4(L, T.set, id.startsWith("na") ? null : T.w), strip4(L, g)]))), w:[LINE(`${cap(T.w)}: ${T.set.map(k => n[k]).join(" + ")}${T.set.length > 1 ? ` = ${NUM(cnt4(R, T.set))}` : ""}`, { gate:"p" + i })] }); });
    const O = phr(q.opp, g), Oc = comp4(O.set, g), lo = Oc[0] === 0, best = lo ? Oc.length === 1 ? phr("ex0", g) : phr("am" + Oc[Oc.length - 1], g) : phr("al" + Oc[0], g), near = [phr("al1", g), phr("am1", g), phr("al2", g), phr("am2", g), phr("ex1", g), phr("ex2", g), phr("ex0", g), phr("na", g)].filter(z => !eq4(z.set, Oc) && !eq4(z.set, O.set)), gap = near.filter(z => all.some(k => !z.set.includes(k) && !O.set.includes(k)) && !z.set.some(k => O.set.includes(k))), lap = near.filter(z => z.set.some(k => O.set.includes(k)));
    const wy = z => { const both = z.set.find(k => O.set.includes(k)), non = all.find(k => !z.set.includes(k) && !O.set.includes(k)); return both != null ? `Someone with ${winW(both)} would be in both. Opposites can’t share anyone.` : `Someone with ${winW(non)} would be in neither. Opposites cover everyone.`; };
    add("opp", "Turn it round", "Opposites (<b>complements</b>) cover everyone, and share no one.", { dur:900, ask:askD(`What is the opposite of <b>${O.w}</b>?`, [[cap(best.w), Yes(`everyone is in one or the other: ${cnt4(R, O.set)} + ${cnt4(R, Oc)} = ${N}.`)]].concat([gap[0], lap[0], lap[1], gap[1]].filter(Boolean).slice(0, 2).map(z => [cap(z.w), wy(z)]))), w:[LINE(`${cnt4(R, O.set)} + ${cnt4(R, Oc)} = ${N}`, { gate:"opp" })] });
    const Q = phr(q.quick, g), Qc = comp4(Q.set, g), a = cnt4(R, Q.set), c = cnt4(R, Qc), pp = pr4(R, Q.set), pc = pr4(R, Qc);
    const bad4 = Q.set.filter(v => n[v] !== c).map(v => [EQ(`${N} − ${n[v]} <wbr>= ${N - n[v]}`), `That takes away the people with ${winW(v)}, and they belong in the group.`]);
    add("quick", "Count the short way", `${cap(Q.w)}: that is ${wN(Q.set.length)} piles to add. Is there a shorter way?`, { dur:900, ask:askD(`Which subtraction counts everyone with <b>${Q.w}</b>?`, [[EQ(`${N} − ${c} <wbr>= ${NUM(a)}`), Yes(`everyone, take away the ${c} with ${phr("ex" + Qc[0], g).w}.`)]].concat(bad4.slice(0, 2), [[EQ(`${N} − ${a} <wbr>= ${NUM(c)}`), `That takes away the people we want. It leaves the ones with ${phr("ex" + Qc[0], g).w}.`]]).filter((o, k, A) => A.findIndex(z => z[0] === o[0]) === k).slice(0, 3)), w:[LINE(`${N} − ${c} = ${NUM(a)}`, { gate:"quick" })] });
    const alt = Q.set.map(v => R.P[v]).filter(p => p.v !== pc.v);
    add("chances", "Say it with chances", "One minus the opposite.", { dur:900, ask:askD(`What is P(${Q.w})?`, [[EQ(`1 − ${cH(pc)} <wbr>= ${cH(pp)}`), Yes(`${a} of the ${N} people.`)], [cH(pc), `That is P(${phr("ex" + Qc[0], g).w}): the opposite.`], [EQ(`1 − ${cH(alt[0])} <wbr>= ${cH(qn(alt[0]))}`), `That takes away the wrong pile. The opposite is ${phr("ex" + Qc[0], g).w}.`]]), w:[LINE(`P(${Q.w}) = 1 − ${cH(pc)} = ${cP(pp)}`, { gate:"chances", ans:true })] });
    add("live", "Explore", "Change the words, the number and the chance.", liveD());
  }

  /* ---------------- the pictures ---------------- */
  const pileC = [COL.muted, "#0e7490", "#7c3aed", "#b45309", "#be123c", "#334155"];
  /* one person with their goes: the wins come first, so a pile is easy to read */
  const look4 = (k, g, t) => [...Array(Math.min(g, 3))].map((_, j) => t >= 1 ? j < k ? ["#4ade80", "#15803d"] : LK2 : t <= 0 ? LK0 : j < k ? [mixC(PWAIT, "#4ade80", t), mixC(PWAIT, "#15803d", t)] : [mixC(PWAIT, "#ffffff", t), PEDGE]);
  function pilesF(b, g, n, top){ const u = G.u; return trayP({ x:b.x, y:b.y + top, w:b.w, h:b.h - top - u * 1.7 }, n, [...Array(g + 1).keys()].map(k => b.w / (g + 1) > u * 5 ? `${k} win${k === 1 ? "" : "s"}` : String(k)), pileC, { max:u * 2, g:.7 }); }
  function scene4(k){
    const sp = [], u = G.u, q = S.q, R = S.R, g = q.g, all = [...Array(g + 1).keys()];
    if(G.card){ const w = G.W * .9 / (g + 1), m = Math.max(...R.n); let s = ""; all.forEach(i => { const h = Math.max(4, G.H * .74 * R.n[i] / m), x = G.W * .05 + i * w; s += `<rect x="${f1(x + w * .14)}" y="${f1(G.H * .8 - h)}" width="${f1(w * .72)}" height="${f1(h)}" rx="4" fill="${i ? "#86efac" : "#e2e8f0"}" stroke="${i ? COL.ans : "#94a3b8"}" stroke-width="2.4"/>`; sp.push(txS("c4" + i, x + w / 2, G.H * .97, `${i} win${i === 1 ? "" : "s"}`, { cls:"ui", fs:Math.min(u, w * .24), c:COL.line, fix:true, own:true })); }); sp.push(rawS("c4", s, { z:1 })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live4S(sp, b); return sp; }
    const F = pilesF(b, g, R.n, u * 4.6), e = isS(k, "piles") ? G.e : 1, P = [], cn = R.n.map(() => 0), N = q.N, Q0 = blockIn({ x:b.x, y:b.y + u * 1.6, w:b.w, h:b.h * .55 }, N, { max:u * 1.9 }), ord = R.ord || (R.ord = kept(q, "o", N));
    /* which piles are lit, and what the board says about them */
    let sel = null, g1 = 0, say = "", o2 = null; const m = /^p(\d)$/.exec(id); if(m){ sel = phr(q.ph[+m[1]], g); g1 = got(k, id); say = sel.w; } else if(id === "opp"){ sel = phr(q.opp, g); g1 = 1; say = sel.w; o2 = got(k, "opp"); } else if(id === "quick" || id === "chances"){ sel = phr(q.quick, g); g1 = got(k, "quick"); say = sel.w; } else if(id === "ways"){ sel = phr("ex1", g); g1 = 1; say = sel.w; }
    const op = i => !sel ? 1 : o2 != null ? 1 : lerp(1, sel.set.includes(i) ? 1 : .22, g1), colr = i => sel && g1 > 0 ? sel.set.includes(i) ? COL.ans : o2 > 0 ? COL.unk : F[i].c : F[i].c;
    all.forEach(i => { const on = sel && sel.set.includes(i), f = Object.assign({}, F[i], { c:g1 > .5 || !sel ? colr(i) : F[i].c }); trayS(sp, "t" + i, [f], e > .8 || !isS(k, "piles") ? [id === "ways" && i === 1 && got(k, "ways") < .5 ? 0 : R.n[i]].map(v => v) : null, { f:[on && g1 > 0 ? mixC("#f8fafc", "#dcfce7", g1) : o2 > 0 && !on ? mixC("#f8fafc", "#fdf2f8", o2) : "#f8fafc"], o:op(i) }); });
    if(id === "ways" && got(k, "ways") < 1) sp.forEach(s => { if(s.k === "t1n0") s.h = "?"; });
    let c = 0; all.forEach(i => { for(let j = 0; j < R.n[i]; j++){ const s = ord[c++], A = seat(Q0, s), B = inP(F[i], cn[i]++), w = e >= 1 ? B : walk(A, B, late(seg(e, .3, .95), s, N, .4)); const L = id === "ways" && i === 1 ? [...Array(Math.min(g, 3))].map((_, z) => z === Math.floor(j / R.each[1]) % 3 ? ["#4ade80", "#15803d"] : LK2) : look4(Math.round(i * Math.min(g, 3) / g), g, seg(e, .05, .28)); P.push(Object.assign(w, { L, o:op(i) })); } }); crowdS(sp, "ppl", P);
    if(isS(k, "piles") && e < .3) sp.push(txS("c0", b.x + b.w / 2, Q0.y - u * .4, `${N} people`, { cls:"ui", fs:ft(1.05), c:COL.line, fix:true, own:true, o:1 - seg(e, .2, .3) }));
    if(sel){ const y = b.y + u * 1.2, wd = (t, f) => Math.min(ft(f), b.w * .98 / txW(t, 1, "ui")); if(o2 == null){ const v = id === "ways" ? got(k, "ways") : id === "quick" || id === "chances" ? g1 : g1, L = sel.set.map(i => R.n[i]), tot = cnt4(R, sel.set), Qc = comp4(sel.set, g), t2 = id === "ways" ? `${g} × ${R.each[1]} = ${R.n[1]}` : id === "quick" || id === "chances" ? `${N} − ${cnt4(R, Qc)} = ${tot}` : L.length > 1 ? `${L.join(" + ")} = ${tot}` : `${tot} ${ppl(tot)}`; sp.push(txS("ph", b.x + b.w / 2, y, cap(say), { cls:"ui", fs:wd(say, 1.15), c:COL.line, fix:true, own:true })); if(v > 0) sp.push(txS("ps", b.x + b.w / 2, y + u * 1.55, t2, { fs:Math.min(u * 1.15, b.w / txW(t2, 1)), c:COL.ans, fix:true, own:true, o:v })); } else { sp.push(txS("ph", b.x + b.w / 2, y, `Green: ${say}`, { cls:"ui", fs:wd(`Green: ${say}`, 1.1), c:COL.ans, fix:true, own:true })); if(o2 > 0) sp.push(txS("ps", b.x + b.w / 2, y + u * 1.5, "Pink: the opposite", { cls:"ui", fs:ft(1.05), c:COL.unk, fix:true, own:true, o:o2 })); } }
    return sp;
  }

  /* ---------------- Explore ---------------- */
  const P4 = [[1, 10], [1, 5], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [4, 5], [9, 10]], MW4 = { al:"at least", am:"at most", ex:"exactly", mt:"more than", ft:"fewer than" };
  const live4 = () => { const i = P4.findIndex(z => z[0] * S.q.p[1] === z[1] * S.q.p[0]); return { p:i < 0 ? 1 : i, g:S.q.g, m:"al", n:1, op:0, ch:null }; };
  function of4(L){ const p = P4[L.p][0] / P4[L.p][1], D = binP(L.g, p), all = [...Array(L.g + 1).keys()], set = phr(L.m + L.n, L.g).set, s = set.reduce((a, k) => a + D[k], 0); return { p, D, set, s, all }; }
  function live4S(sp, b){
    const u = G.u, L = needLive(), z = of4(L), n = L.g + 1, x0 = b.x + u * .3, w = (b.w - u * .6) / n, y = b.y + b.h - u * 1.9, H = b.h - u * 5.4, mx = Math.max(...z.D), sc = Math.min(1 / mx, 2); let s = `<line x1="${f1(x0)}" y1="${f1(y)}" x2="${f1(x0 + w * n)}" y2="${f1(y)}" stroke="${COL.line}" stroke-width="2.6"/>`; G.b4 = { x0, w, n, y, H };
    z.D.forEach((v, k) => { const on = z.set.includes(k), h = H * v * sc, X = x0 + k * w; s += `<rect x="${f1(X + w * .1)}" y="${f1(y - h)}" width="${f1(w * .8)}" height="${f1(Math.max(1.5, h))}" rx="3" fill="${on ? "#86efac" : "#e2e8f0"}" stroke="${on ? COL.ans : "#94a3b8"}" stroke-width="${on ? 2.6 : 1.6}"/>`; const t = v < .001 ? "<0.1%" : p1n(v); sp.push(txS("v" + k, X + w / 2, y - h - u * .4, t, { cls:"ui", fs:Math.min(ft(.92), w * .96 / txW(t, 1, "ui")), c:on ? COL.ans : COL.muted, fix:true, own:true }), txS("k" + k, X + w / 2, y + u * 1.4, w > u * 5 ? `${k} win${k === 1 ? "" : "s"}` : String(k), { cls:"ui", fs:ft(.92), c:on ? COL.ans : COL.muted, fix:true, own:true })); });
    sp.push(rawS("bars", s, { z:1 })); const w1 = phr(L.m + L.n, L.g).w, t = `P(${w1}) ${p1e(z.s)}`; sp.push(txS("lt", b.x + b.w / 2, b.y + u * 1.3, z.set.length ? t : `Nobody can have ${w1}`, { cls:"ui", fs:Math.min(u * 1.2, b.w / txW(t, 1, "ui")), c:COL.ans, fix:true, own:true }));
  }
  const HAND4 = { at:p => { const F = G.b4; if(curId() !== "live" || !F) return null; const i = Math.floor((p[0] - F.x0) / F.w); return i >= 0 && i < F.n && p[1] > F.y - F.H - G.u && p[1] < F.y + G.u * 1.8 ? { i } : null; }, down:(z, L) => { L.n = z.i; return false; }, move:() => {} };
  const CH4 = [
    { h:"Three goes. Make “at most one win” exactly 50%.", ok:L => L.g === 3 && L.m === "am" && L.n === 1 && Math.abs(of4(L).s - .5) < 1e-9 }, { h:"Say “at least two wins” another way.", ok:L => L.m === "mt" && L.n === 1 }, { h:"Choose words that mean everyone.", ok:L => of4(L).set.length === L.g + 1 },
    { h:"Choose words that mean nobody.", ok:L => of4(L).set.length === 0 }, { h:"Make “at least one win” more than 99%.", ok:L => (L.m === "al" && L.n === 1 || L.m === "mt" && L.n === 0) && of4(L).s > .99 }, { h:"Four goes. Make “exactly two wins” as likely as you can.", ok:L => L.g === 4 && L.m === "ex" && L.n === 2 && P4[L.p][1] === 2, lvl:["b", "c"] }
  ];
  function live4Card(){
    const L = needLive(), z = of4(L), c = L.ch, done = c && c.ok(L), a = P4[L.p], cp = comp4(z.set, L.g); return `<div class="ovBtns" style="margin-top:0">${Object.keys(MW4).map(k => chip("mw", k, cap(MW4[k]), k === L.m ? " on" : "")).join("")}</div>${stepr("wn", "Wins", L.n, L.n <= 0, L.n >= L.g)}${stepr("gn", "Goes", L.g, L.g <= 2, L.g >= 6)}${stepr("pn", "Chance each go", cT(Qr(a)), L.p <= 0, L.p >= P4.length - 1)}<div class="vSay">${!z.set.length ? "No pile fits those words." : !cp.length ? "Every pile fits those words." : `The opposite: ${setW(cp, L.g)}, ${p1n(1 - z.s)}.`}</div>${chalB(L, c && c.h, done)}`;
  }
  const ACT4 = { mw:(L, v) => { L.m = v; }, wn:(L, v) => { L.n = clamp(L.n + +v, 0, L.g); }, gn:(L, v) => { L.g = clamp(L.g + +v, 2, 6); L.n = Math.min(L.n, L.g); }, pn:(L, v) => { L.p = clamp(L.p + +v, 0, P4.length - 1); }, chal:L => nextCh(L, CH4) };

  /* ---------------- tab 5: back-ups: when one is enough, and when you need them all ---------------- */
  const CX5 = {
    lamp:{ n:"Lights for the stall", it:"light", its:"lights", u:"night", us:"nights", ok:"lit", bad:"dark", still:"still dark", when:"that are still dark", work:"works", fail:"fails", too:"On how many does it fail too?", on:"is on as well", set:"switched on", want:"You need the stall lit.", board:"power board", out:"the power goes off", off:"power off" },
    alarm:{ n:"Alarms for the fair", it:"alarm", its:"alarms", u:"morning", us:"mornings", ok:"up on time", bad:"slept in", still:"slept in", when:"when nothing has rung yet", work:"rings", fail:"doesn’t ring", too:"On how many does it not ring either?", on:"is set as well", set:"set", want:"You need to be up early.", board:"phone", out:"the phone goes flat", off:"phone flat" }
  };
  /* p: how often each one works · rv: one dearer one to compare with · goal: how many to reach this chance */
  const Q5 = {
    a:[{ cx:"lamp", p:[[4, 5], [4, 5]], N:100, rv:[19, 20] }, { cx:"alarm", p:[[9, 10], [9, 10]], N:100, rv:[19, 20] }, { cx:"lamp", p:[[7, 10], [7, 10]], N:100, rv:[19, 20] }, { cx:"alarm", p:[[3, 4], [3, 4]], N:80, rv:[9, 10] }],
    b:[{ cx:"lamp", p:[[4, 5], [4, 5], [4, 5]], N:125, rv:[49, 50] }, { cx:"alarm", p:[[9, 10], [4, 5]], N:100, rv:[19, 20] }, { cx:"lamp", p:[[1, 2], [1, 2], [1, 2]], N:80, rv:[9, 10] }, { cx:"alarm", p:[[3, 4], [3, 4], [3, 4]], N:128, rv:[19, 20] }],
    c:[{ cx:"lamp", p:[[4, 5], [4, 5], [4, 5]], N:125, rv:[49, 50], goal:.999 }, { cx:"alarm", p:[[9, 10], [4, 5], [1, 2]], N:100, rv:[49, 50] }, { cx:"alarm", p:[[3, 4], [3, 4], [3, 4]], N:128, rv:[99, 100], goal:.99 }, { cx:"lamp", p:[[9, 10], [3, 5], [1, 2]], N:100, rv:[49, 50] }]
  };
  const mk5 = (z, l) => ({ tab:5, l, cx:z.cx, ps:z.p, N:z.N, rv:z.rv, goal:z.goal || 0 });
  function derive5(q){ const f = q.ps.map(a => [a[1] - a[0], a[1]]), z = whoLeft(f.map(a => [a[1] - a[0], a[1]]), q.N), g = f.length, P = q.ps.map(Qr), F = f.map(Qr), pn = F.reduce((a, x) => qx(a, x), rat(1, 1)), all = P.reduce((a, x) => qx(a, x), rat(1, 1)), pw = qn(pn), rv = Qr(q.rv), one = P.every(p => p.v === P[0].v); return Object.assign(z, { g, f, F, P, pn, pw, all, rv, one, last:z.left[g], sum:P.reduce((a, x) => qp(a, x), rat(0, 1)), ok:Math.abs(rv.v - pw.v) < 1e-9 ? "z" : rv.v > pw.v ? "o" : "m", need:q.goal ? leastR(P[0].v, q.goal) : 0 }); }
  const pcW = p => `${vs(p.v * 100, 1)}%`;

  function steps5(add0, q, R){
    const add = mixAdd(add0, q), c = CX5[q.cx], { g, N, left, P, F, f } = Object.assign({ N:q.N }, R), M = wN(g), words = { o:`one ${c.it} at ${pcW(R.rv)}`, m:`${M} ${c.its}`, z:"they are the same" }, each = R.one ? `${M} ${c.its} that each work ${pcW(P[0])} of the time` : `${M} ${c.its} that work ${listC(P.map(pcW))} of the time`;
    add("call", "Call it", `${c.want} Any one ${c.it} is enough.`, { dur:900, ask:{ q:"Which would you choose?", opts:[["o", `One ${c.it} that works ${pcW(R.rv)} of the time`], ["m", cap(each)], ["z", "It makes no difference"]], ok:R.ok, hold:true, keep:true } });
    add("first", `The first ${c.it}`, `${N} ${c.us}, with ${M} ${c.its} ${c.set}.`, { dur:3000, say:`It ${c.fail} on ${cU(f[0][0], f[0][1])} of them. Without a back-up, that is ${left[1]} ${c.us} ${c.bad}.`, w:[LINE(`${cU(f[0][0], f[0][1])} of ${N} = ${NUM(left[1])} ${c.us} ${c.bad}`)] });
    ["second", "third"].slice(0, g - 1).forEach((id, m) => { const i = m + 1, a = left[i], fr = cU(f[i][0], f[i][1]); add(id, `The ${id} ${c.it}`, `Look only at the ${a} ${c.us} ${c.when}.`, { dur:900, ask:askN(`On these ${a} ${c.us}, the ${id} ${c.it} ${c.on}. ${c.too}`, [[left[i + 1], Yes(`${fr} of ${a} is ${left[i + 1]}.`)], [a, `Then the ${id} ${c.it} would never help. It ${c.work} ${pcW(P[i])} of the time.`], [a - left[i + 1], `Those are the ${c.us} when it ${c.work}.`], isInt(N * F[i].v) ? [N * F[i].v, `That is ${fr} of all ${N} ${c.us}. Only ${a} are left.`] : 0, [a / 2, `Take ${fr} of the ${a} ${c.us}.`], [a / 4, `That is too few. Take ${fr} of the ${a} ${c.us}.`]].filter(z => z && isInt(z[0])), null, { ms:2200 }), w:[LINE(`${fr} of ${a} = ${NUM(left[i + 1])} ${c.still}`, { gate:id })] }); });
    const cmp = `${cap(M)} ${c.its}: ${p1n(R.pw)}. One ${c.it}: ${pcW(R.rv)}.`, fl = F.map((x, i) => cU(f[i][0], f[i][1])), pH = R.one && g > 2 ? powH(fl[0], g) : fl.join(" × ");
    add("won", "At least one works", "", { dur:900, back:calledBack("call", words, R.ok), tipNow:() => told("won") ? `${cmp}${verdict("call", words, R.ok)}` : `Nothing ${q.cx === "lamp" ? "worked" : "rang"} on ${plural(R.last, c.u)}.`, tip:`${cmp} You said one ${c.it} at ${pcW(R.rv)}. Look again.`, ask:askD(`What is the chance that at least one ${c.it} ${c.work}?`, [[EQ(`1 − ${pH} <wbr>${p1e(R.pw)}`), Yes(`they would all have to fail together.`)], [EQ(`${P.map(p => pcW(p)).join(" + <wbr>")} <wbr>= ${p1n(R.sum)}`), "That is more than certain. You can’t have that."], [EQ(`${P.map(p => cH(p)).join(" × <wbr>")} <wbr>${p1e(R.all)}`), `That is ${g === 2 ? "both" : `all ${M}`} of them working. You only need one.`]]), w:[LINE(`P(all fail) = ${pH} ${p1e(R.pn)}`, { gate:"won" }), LINE(`P(at least one works) = 1 − ${p1n(R.pn)} ${p1e(R.pw)}`, { gate:"won", ans:true })] });
    if(q.goal){ const gW = `${vs(q.goal * 100, 1)}%`, n = R.need, x = P[0].v; add("goal", "How many are enough?", `Each ${c.it} works ${pcW(P[0])} of the time.`, { dur:900, ask:askN(`How many ${c.its} do you need for at least ${gW}?`, [[n, Yes(`${EQ(`1 − ${powH(fl[0], n)} ${p1e2(1 - Math.pow(1 - x, n))}`)}.`)], [n - 1, `That gives ${p2n(1 - Math.pow(1 - x, n - 1))}. It isn’t quite enough.`], [n * 2, `That is far more than you need. ${cap(wN(n))} already do it.`], [n + 2, `That works, but ${wN(n)} already do it.`]], v => plural(v, c.it)), w:[LINE(`1 − ${powH(fl[0], n)} ${p1e2(1 - Math.pow(1 - x, n))}`, { gate:"goal" })] }); }
    const b5 = rat(9, 10), five = Math.pow(.9, 5); add("both", "When you need them all", "Five rides must all pass their safety check, or the fair can’t open.", { dur:900, ask:askD("Each ride passes 90% of the time. What is the chance that the fair opens?", [[EQ(`${powH(cH(b5), 5)} ${p1e(five)}`), Yes("pass, and pass, and pass again: a share of a share. It gets smaller every time.")], [EQ("100% − 5 × 10% <wbr>= 50%"), "That takes 10% of all the days each time. A ride can’t stop a day that has already been stopped."], ["90%", "That is one ride. All five have to pass."], [EQ(`1 − ${powH(cH(rat(1, 10)), 5)} ≈ 100%`), "That is at least one ride passing. The fair needs them all."]], { ms:2600 }), w:[LINE(`All five pass: ${powH(cH(b5), 5)} ${p1e(five)}`, { gate:"both" }), SENT("<b>At least one</b> gets likelier with more goes. <b>All of them</b> gets less likely.", { gate:"both" })] });
    add("share", "One thing they share", q.cx === "lamp" ? `Someone plugs all the ${c.its} into the same ${c.board}.` : `Someone sets all the ${c.its} on the same ${c.board}.`, { dur:900, ask:askD(`Can we still multiply the chances?`, [[`No: if ${c.out}, they all fail`, Yes("they aren’t independent any more. One failure brings the others with it.")], ["Yes: each one is as good as before", `What happens to all of them when ${c.out}?`], [`Yes: ${M} is still better than one`, `Perhaps, but not by as much. What happens when ${c.out}?`]]), w:[SENT(`We can only multiply like this when the ${c.its} are <b>independent</b>. Good back-ups share nothing.`, { gate:"share" })] });
    add("live", "Explore", "Any one works, or all of them work. Watch the two curves pull apart.", liveD());
  }
  const p2n = v => `${vs(v * 100, 2)}%`, p1e2 = v => `${isInt(v * 1e4) ? "=" : "≈"} ${p2n(v)}`;

  /* ---------------- the pictures ---------------- */
  function lampH(x, y, s, on, t){ const g = on ? "#fde047" : "#e2e8f0", e = on ? "#a16207" : "#64748b"; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})">${on ? `<g stroke="#facc15" stroke-width="6" stroke-linecap="round"><path d="M0 -58V-70M-42 -42L-51 -51M42 -42L51 -51M-58 -6H-70M58 -6H70"/></g>` : ""}<path d="M-17 26C-17 12 -34 4 -34 -16A34 34 0 0 1 34 -16C34 4 17 12 17 26Z" fill="${g}" stroke="${e}" stroke-width="5" stroke-linejoin="round"/><path d="M-15 34H15M-11 43H11" stroke="#475569" stroke-width="6" stroke-linecap="round"/>${on === false ? `<path d="M-13 -26L13 0M13 -26L-13 0" stroke="#dc2626" stroke-width="6.500" stroke-linecap="round"/>` : ""}</g>`; void t; }
  function clockH(x, y, s, on){ const e = on ? "#1d4ed8" : "#64748b"; return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 100).toFixed(4)})">${on ? `<g stroke="#f97316" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-52 -34Q-62 -18 -58 0M52 -34Q62 -18 58 0"/></g>` : ""}<path d="M-34 -34L-22 -44M34 -34L22 -44M-22 34L-30 44M22 34L30 44" stroke="${e}" stroke-width="8" stroke-linecap="round"/><circle r="36" fill="#fff" stroke="${e}" stroke-width="6"/><path d="M0 -20V0L13 9" fill="none" stroke="#334155" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${on === false ? `<path d="M-18 -18L18 18M18 -18L-18 18" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>` : ""}</g>`; }
  const thing5 = (cx, x, y, s, on) => cx === "lamp" ? lampH(x, y, s, on) : clockH(x, y, s, on);
  /* each night: the first one that worked, or nobody (g) */
  function nights5(){ const R = S.R; if(R.nt) return R.nt; const o = kept(S.q, "n", S.q.N), a = Array(S.q.N); let c = 0; R.win.concat([R.last]).forEach((n, i) => { for(let j = 0; j < n; j++) a[o[c++]] = i; }); return R.nt = a; }
  const LIT = [["#fde047", "#a16207"], ["#fdba74", "#c2410c"], ["#d8b4fe", "#7e22ce"]], DRK = ["#1e293b", "#0f172a"];
  function scene5(k){
    const sp = [], u = G.u, q = S.q, R = S.R, c = CX5[q.cx], g = R.g;
    if(G.card){ const s = G.H * .62, y = G.H * .42, n = g; sp.push(rawS("c5", thing5(q.cx, G.W * .17, y, s, true) + [...Array(n).keys()].map(i => thing5(q.cx, G.W * (n === 2 ? .6 + i * .24 : .53 + i * .185), y, s * (n === 2 ? .92 : .74), true)).join(""), { z:1 })); sp.push(txS("c5a", G.W * .17, G.H * .97, pcW(R.rv), { cls:"ui", fs:u * 1.05, c:COL.ans, fix:true, own:true })); sp.push(txS("c5o", G.W * .385, G.H * .5, "or", { cls:"ui", fs:u * 1.1, c:COL.muted, fix:true, own:true })); for(let i = 0; i < n; i++) sp.push(txS("c5b" + i, G.W * (n === 2 ? .6 + i * .24 : .53 + i * .185), G.H * .97, pcW(R.P[i]), { cls:"ui", fs:u, c:COL.ans, fix:true, own:true })); return sp; }
    const b = roomK(k), id = idAt(k); if(id === "live"){ live5S(sp, b); return sp; } if(id === "both"){ rides5(sp, b, isS(k, "both") ? G.e : 1, got(k, "both")); return sp; } if(id === "share"){ share5(sp, b, got(k, "share")); return sp; } if(id === "goal"){ goal5(sp, b, got(k, "goal")); return sp; }
    const wide = b.w > b.h * 1.15, lw = wide ? Math.min(b.w * .2, u * 8) : b.w, top = wide ? 0 : u * 5.6, NB_ = nights5(), B = blockIn({ x:b.x + (wide ? lw + u : 0), y:b.y + top + u * 1.8, w:b.w - (wide ? lw + u : 0), h:b.h - top - u * 3.6 }, q.N, { max:u * 3.4, cols:{ 100:10, 81:9, 80:10, 128:16, 120:15 }[q.N] }), V = i => i === 0 ? isS(k, "first") ? G.e : atS(k, "first") ? 1 : 0 : got(k, ["", "second", "third"][i]); let s = "";
    const T = [...Array(g).keys()].map(V), dn = T.filter(t => t >= 1).length;
    NB_.forEach((z, i) => { const A = seat(B, i), p = B.p, x = A.x - p * .42, y = A.y - p * .42, w = p * .84; let f = "#fff", e = "#cbd5e1"; if(z < g && T[z] > 0 || z > 0 && T[0] > 0){ const m = z < g ? seg(T[z], .1 + (i % 17) / 17 * .5, .4 + (i % 17) / 17 * .5) : 0; const dk = seg(T[0], .1 + (i % 17) / 17 * .5, .4 + (i % 17) / 17 * .5); if(z === 0){ f = mixC("#ffffff", LIT[0][0], m); e = mixC("#cbd5e1", LIT[0][1], m); } else { f = mixC("#ffffff", DRK[0], dk); e = DRK[1]; if(z < g && m > 0){ f = mixC(DRK[0], LIT[z][0], m); e = mixC(DRK[1], LIT[z][1], m); } } } s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(w)}" rx="${f1(w * .16)}" fill="${f}" stroke="${e}" stroke-width="${f1(Math.max(1, w * .05))}"/>${w > 13 ? `<path d="M${f1(A.x)} ${f1(y)}v${f1(w)}M${f1(x)} ${f1(A.y)}h${f1(w)}" stroke="${e}" stroke-width="${f1(Math.max(.7, w * .03))}" opacity=".5"/>` : ""}`; });
    sp.push(rawS("nt", s, { z:1 }));
    const cur = T.findIndex(t => t > 0 && t < 1), at = cur >= 0 && T[cur] > .85 ? cur + 1 : cur >= 0 ? cur : dn, dark = R.left[at], ttl = at === 0 ? `${q.N} ${c.us}` : `${dark} ${c.still}`; sp.push(txS("nc", B.x + B.w / 2, B.y - u * .6, ttl, { cls:"ui", fs:ft(1.1), c:COL.line, fix:true, own:true, cnt:true }));
    if(dn > 0 || cur >= 0){ const wn = got(k, "won"), lit = q.N - dark, t2 = `${lit} of ${q.N} ${c.ok}`; if(wn > 0) sp.push(txS("nl", B.x + B.w / 2, B.y + B.h + u * 1.35, t2, { cls:"ui", fs:ft(1.1), c:COL.ans, fix:true, own:true, o:wn })); }
    /* the lights themselves, with the colour of the nights each one saved */
    const sz = wide ? Math.min(lw * .72, b.h / g * .5) : Math.min(u * 3.6, b.w / g * .36); for(let i = 0; i < g; i++){ const x = wide ? b.x + lw / 2 : b.x + b.w * (i + .5) / g - sz * .7, y = wide ? b.y + b.h * (i + .5) / g - u * .6 : b.y + sz * .62, on = T[i] > 0 || i === 0 && !atS(k, "first") || isS(k, ["first", "second", "third"][i]); sp.push(rawS("lp" + i, thing5(q.cx, x, y, sz, on ? true : null) + (T[i] > .3 ? `<rect x="${f1(wide ? x - sz * .62 : x + sz * .62)}" y="${f1(wide ? y + sz * .62 : y - u * .5)}" width="${f1(u * .9)}" height="${f1(u * .9)}" rx="3" fill="${LIT[i][0]}" stroke="${LIT[i][1]}" stroke-width="1.6"/>` : ""), { z:1, o:on ? 1 : .35 })); const p = R.P[i], tx = pcW(p), X = wide ? x - sz * .62 + u * 1.3 : x + sz * .62 + u * 1.3; sp.push(txS("lt" + i, X, wide ? y + sz * .62 + u * .8 : y + u * .3, tx, { a:"start", cls:"ui", fs:ft(1), c:COL.line, fix:true, own:true, o:on ? 1 : .5 })); if(T[i] > .3) sp.push(txS("lw" + i, X, (wide ? y + sz * .62 + u * .8 : y + u * .3) + u * 1.3, `${R.win[i]} ${c.us}`, { a:"start", cls:"ui", fs:Math.min(ft(.88), ((wide ? b.x + lw + u * .6 : b.x + b.w * (i + 1) / g) - X) / txW(`${R.win[i]} ${c.us}`, 1, "ui")), c:LIT[i][1], fix:true, own:true, o:seg(T[i], .3, .6) })); }
    return sp;
  }
  /* five rides in a row: the bar is what is left after each one passes */
  function rides5(sp, b, e, g){
    const u = G.u, n = 5, w = b.w * .97, x = b.x + (b.w - w) / 2, rh = (b.h - u * 2.4) / n, C = ["#dc2626", "#d97706", "#15803d", "#0284c7", "#7c3aed"]; let s = "";
    for(let i = 0; i < n; i++){ const y = b.y + u * 1.8 + i * rh, h = rh * .56, r = Math.min(h * .48, u * 1.3), o = seg(g, i / n * .75, i / n * .75 + .25), v0 = Math.pow(.9, i), v = Math.pow(.9, i + 1), x0 = x + u * 3.4, W = w - u * 3.4 - u * 3.8; s += `<g transform="translate(${f1(x + u * 1.4)} ${f1(y + h / 2)})"><path d="M${f1(-r * .7)} ${f1(r * 1.2)}L0 0L${f1(r * .7)} ${f1(r * 1.2)}" fill="none" stroke="#64748b" stroke-width="2.4"/><circle r="${f1(r)}" fill="none" stroke="${C[i]}" stroke-width="2.6"/>${[0, 1, 2, 3, 4, 5].map(j => { const a = j / 3 * Math.PI + i * .3; return `<path d="M0 0L${f1(r * Math.cos(a))} ${f1(r * Math.sin(a))}" stroke="${C[i]}" stroke-width="1.4"/><circle cx="${f1(r * Math.cos(a))}" cy="${f1(r * Math.sin(a))}" r="${f1(r * .2)}" fill="${C[i]}"/>`; }).join("")}</g><rect x="${f1(x0)}" y="${f1(y)}" width="${f1(W)}" height="${f1(h)}" rx="4" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.4"/>`; if(o > 0) s += `<rect x="${f1(x0 + v * W)}" y="${f1(y)}" width="${f1((v0 - v) * W)}" height="${f1(h)}" fill="#fecaca" stroke="${COL.red}" stroke-width="1.4" opacity="${o.toFixed(2)}"/><rect x="${f1(x0)}" y="${f1(y)}" width="${f1(v * W)}" height="${f1(h)}" rx="4" fill="#86efac" stroke="${COL.ans}" stroke-width="2" opacity="${o.toFixed(2)}"/>`; if(o > .4) sp.push(txS("rv" + i, x + w, y + h / 2 + ft(1) * .36, p1n(v), { a:"end", cls:"ui", fs:ft(1), c:i === n - 1 ? COL.ans : COL.ink, fix:true, own:true, o:seg(o, .4, 1) })); }
    sp.push(rawS("rd", s, { z:1, o:seg(e, 0, .4) }), txS("rt", b.x + b.w / 2, b.y + u * 1.05, "days when every ride so far has passed", { cls:"ui", fs:Math.min(ft(1), b.w / txW("days when every ride so far has passed", 1, "ui")), c:COL.muted, fix:true, own:true }));
  }
  /* they all hang from the same thing */
  function share5(sp, b, g){
    const u = G.u, q = S.q, R = S.R, c = CX5[q.cx], n = R.g, s = Math.min(b.w / n * .5, b.h * .36), y = b.y + b.h * .3, yb = b.y + b.h * .74, bw = Math.min(b.w * .8, s * n * 1.7), bh = Math.min(b.h * .17, u * 3.6), cx = b.x + b.w / 2, off = g > .45; let w = ""; for(let i = 0; i < n; i++){ const x = cx + (i - (n - 1) / 2) * bw / n; w += `<path d="M${f1(x)} ${f1(y + s * .46)}V${f1(yb)}" stroke="${off ? "#94a3b8" : "#334155"}" stroke-width="3.4"/>` + thing5(q.cx, x, y, s, off ? false : true); }
    sp.push(rawS("sh", w + `<rect x="${f1(cx - bw / 2)}" y="${f1(yb)}" width="${f1(bw)}" height="${f1(bh)}" rx="${f1(bh * .28)}" fill="${off ? "#f1f5f9" : "#fff"}" stroke="${off ? COL.red : COL.line}" stroke-width="3"/>${[...Array(n).keys()].map(i => { const x = cx + (i - (n - 1) / 2) * bw / n; return `<circle cx="${f1(x)}" cy="${f1(yb)}" r="${f1(u * .34)}" fill="${off ? "#94a3b8" : "#334155"}"/>`; }).join("")}`, { z:1 }), txS("sht", cx, yb + bh * .5 + u * .36, off ? c.off : `the same ${c.board}`, { cls:"ui", fs:ft(1.02), c:off ? COL.red : COL.line, fix:true, own:true, halo:false }));
  }
  /* how the chance climbs with each extra one */
  function goal5(sp, b, g){
    const u = G.u, q = S.q, R = S.R, x = R.P[0].v, M = R.need + 2, rh = (b.h - u * 2) / M, w = b.w - u * 9; let s = ""; for(let i = 0; i < M; i++){ const n = i + 1, y = b.y + u * 1.4 + i * rh, h = rh * .56, v = 1 - Math.pow(1 - x, n), o = seg(g, i / M * .7, i / M * .7 + .3), ok = v >= q.goal - 1e-12, x0 = b.x + u * 3.2; s += `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="4" fill="#1e293b"/>`; if(o > 0) s += `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(w * v * o)}" height="${f1(h)}" rx="4" fill="${ok ? "#86efac" : "#fde047"}" stroke="${ok ? COL.ans : "#a16207"}" stroke-width="1.6"/>`; sp.push(txS("gn" + i, b.x + u * 2.2, y + h / 2 + ft(1.05) * .36, String(n), { a:"end", fs:ft(1.1), c:COL.line, fix:true, own:true })); if(o > .5) sp.push(txS("gv" + i, b.x + b.w - 1, y + h / 2 + ft(1) * .36, v > .99995 ? ">99.99%" : p2n(v), { a:"end", cls:"ui", fs:ft(1), c:ok ? COL.ans : COL.ink, fix:true, own:true, o:seg(o, .5, 1) })); } sp.push(rawS("gl", s, { z:1 }));
  }

  /* ---------------- Explore ---------------- */
  const P5 = [[1, 2], [3, 5], [7, 10], [4, 5], [9, 10], [19, 20], [99, 100]], M5 = 10;
  const live5 = () => { const a = S.q.ps[0], i = P5.findIndex(z => z[0] * a[1] === z[1] * a[0]); return { p:i < 0 ? 3 : i, n:S.R.g, ch:null }; };
  const any5 = (L, n) => 1 - Math.pow(1 - P5[L.p][0] / P5[L.p][1], n == null ? L.n : n), all5 = (L, n) => Math.pow(P5[L.p][0] / P5[L.p][1], n == null ? L.n : n);
  function live5S(sp, b){
    const u = G.u, L = needLive(), F = gridF(b, M5, { lo:1 }), rr = Math.min(u * .42, F.w / M5 * .3), x = F.X(L.n); G.g5 = F; axesG(sp, F, `how many ${CX5[S.q.cx].its}`, "chance"); let a = "", z = "", d1 = "", d2 = ""; for(let n = 1; n <= M5; n++){ const X = F.X(n), y1 = F.Y(any5(L, n)), y2 = F.Y(all5(L, n)); a += `<circle cx="${f1(X)}" cy="${f1(y1)}" r="${f1(rr)}" fill="${COL.ans}"/>`; z += `<circle cx="${f1(X)}" cy="${f1(y2)}" r="${f1(rr)}" fill="${COL.times}"/>`; d1 += `${n > 1 ? "L" : "M"}${f1(X)} ${f1(y1)}`; d2 += `${n > 1 ? "L" : "M"}${f1(X)} ${f1(y2)}`; }
    const ya = F.Y(any5(L)), yb = F.Y(all5(L)); sp.push(rawS("l5", `<path d="${d1}" fill="none" stroke="#86efac" stroke-width="2.4"/><path d="${d2}" fill="none" stroke="#c4b5fd" stroke-width="2.4"/><line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(Math.min(ya, yb))}" stroke="${COL.muted}" stroke-width="2" stroke-dasharray="4 4"/>${a}${z}<circle cx="${f1(x)}" cy="${f1(ya)}" r="${f1(rr + u * .3)}" fill="#fff" stroke="${COL.ans}" stroke-width="4"/><circle cx="${f1(x)}" cy="${f1(yb)}" r="${f1(rr + u * .3)}" fill="#fff" stroke="${COL.times}" stroke-width="4"/>`, { z:2 }));
    const near = Math.abs(ya - yb) < u * 3.6; tagG(sp, "la", F, x + (near ? u * 3 : 0), near ? ya - u * .4 : ya, `any one: ${p2x(any5(L))}`, COL.ans, near || ya > F.y - F.h * .5); tagG(sp, "lz", F, x + (near ? u * 3 : 0), near ? yb + u * .6 : yb, `all: ${p2x(all5(L))}`, COL.times, !near && yb > F.y - F.h * .3);
  }
  const p2x = v => v > .9999 && v < 1 ? ">99.99%" : v > .995 ? p2n(v) : v < .001 ? "<0.1%" : p1n(v);
  const HAND5 = { at:p => { const F = G.g5; return curId() !== "live" || !F || p[0] < F.X(1) - 14 || p[0] > F.x + F.w + 14 || p[1] < F.y - F.h - 12 || p[1] > F.y + G.u * 1.7 ? null : { n:F.N(p[0]), drag:false }; }, down:(z, L) => { L.n = z.n; return true; }, move:(p, D, L) => { L.n = G.g5.N(p[0]); } };
  const CH5 = [
    { h:"Each one works half the time. Get past 99% with as few as you can.", ok:L => L.p === 0 && L.n === 7 }, { h:"You need all ten to work. Keep the chance above 50%.", ok:L => L.n === 10 && all5(L) > .5 }, { h:"Get “any one” above 95% and “all” below 5%.", ok:L => any5(L) > .95 && all5(L) < .05 },
    { h:"Reach 99.9% with three.", ok:L => L.n === 3 && any5(L) > .9989 }, { h:"Make the two curves the same.", ok:L => L.n === 1 }
  ];
  function live5Card(){ const L = needLive(), c = L.ch, done = c && c.ok(L), a = Qr(P5[L.p]), w = CX5[S.q.cx]; return `<div class="vHead">How often each one works</div><div class="ovBtns" style="margin-top:0">${P5.map((z, i) => chip("rp", i, pcW(Qr(z)), i === L.p ? " on" : "")).join("")}</div>${stepr("rn", cap(w.its), L.n, L.n <= 1, L.n >= M5)}<div class="bigN sm pq c1" style="color:${COL.ans}">${EQ(`1 − ${powH(cH(qn(a)), L.n)} ${p1e2(any5(L))}`)}</div><div class="bigN sm pq" style="color:${COL.times}">${EQ(`${powH(cH(a), L.n)} ${p1e2(all5(L))}`)}</div>${chalB(L, c && c.h, done)}`; }
  const ACT5 = { rp:(L, v) => { L.p = +v; }, rn:(L, v) => { L.n = clamp(L.n + +v, 1, M5); }, chal:L => nextCh(L, CH5) };

  /* ---------------- the five tabs, side by side ---------------- */
  const REVEALS = ["second", "third", "won", "chances", "why", "rule", "which", "expect", "half", "sure", "due", "exact", "line", "twice", "p0", "p1", "p2", "p3", "ways", "opp", "quick", "both", "share", "goal"];
  const DER = { 1:derive1, 2:derive2, 3:derive3, 4:derive4, 5:derive5 }, STP = { 1:steps1, 2:steps2, 3:steps3, 4:steps4, 5:steps5 }, SCN = { 1:scene1, 2:scene2, 3:scene3, 4:scene4, 5:scene5 };
  const CARD = { 1:live1Card, 2:live2Card, 3:live3Card, 4:live4Card, 5:live5Card }, ACT = { 1:ACT1, 2:ACT2, 3:ACT3, 4:ACT4, 5:ACT5 }, HAND = { 1:HAND1, 4:HAND4, 5:HAND5 }, LISTS = { 1:Q1, 2:Q2, 3:Q3, 4:Q4, 5:Q5 }, MK = { 1:mk1, 2:mk2, 3:mk3, 4:mk4, 5:mk5 };
  const LIVE0 = { 1:live1, 2:live2, 3:live3, 4:live4, 5:live5 }, THK = { whoLeft, at1, ad1, least1, leastR, by2, best3, any3, phr, of4, any5, all5, K2, CHS:{ 1:CH1, 2:CH2, 3:CH3, 4:CH4, 5:CH5 } };
  const listOf = (t, l) => LISTS[t][l].map(z => () => MK[t](z, l));
  /* the question card */
  const CP = {
    1:(q, R) => q.find ? { t:"Who is left?", s:"Work backwards", ic:"left", slot:`${q.N} people each had ${goesW(R.g)}, all with the same chance.<br>${R.last} of them never won. What was the chance of one go?`, note:"Green: at least one win. White: none." } : { t:"Who is left?", s:"You only need one win", ic:"left", slot:`One go at ${cH(R.rv)}, or ${q.bag ? `${wN(R.g)} counters from the bag` : R.one ? `${goesW(R.g)} at ${cH(R.P[0])}` : `one go at each of ${listC(R.P.map(z => cH(z)))}`}?<br>You need at least one win.`, note:q.bag ? `The bag has ${plural(q.bag[0], "red")} and ${plural(q.bag[1] - q.bag[0], "blue")}. A red wins. You keep what you take.` : "Every go has the same chance, whatever happened before." },
    2:(q, R) => ({ t:"Everybody up!", s:"The whole class", ic:"up", slot:`Everybody up! ${R.c.do} each round. If you get ${R.c.hit}, sit down.<br>How many rounds until ${TG2[q.tg][0]} of us are sitting?`, note:q.st.length > 1 ? `Your class’s count is here: ${q.st[0]} people, ${rds(q.st.length - 1)}.` : "Do it for real, or let the tool do the rounds for a class like yours." }),
    3:(q, R) => ({ t:"Best $10", s:`Round ${rounds3()}: $10 each`, ic:"stall", slot:`Each team spends $10 at the fair.<br>Who can buy the best chance of <b>at least one</b> prize?`, note:"Play money. The better plan gets the point, not the luckier one." }),
    4:(q, R) => ({ t:"At least, at most", s:"Which piles?", ic:"piles", slot:`${q.N} people had ${goesW(q.g)} each, at ${cH(R.p)}.<br>Who do the words mean?`, note:"One pile for each number of wins." }),
    5:(q, R) => { const c = CX5[q.cx]; return { t:"Back-ups", s:c.n, ic:"lamp", slot:`One ${c.it} that works ${pcW(R.rv)} of the time, or ${wN(R.g)} that ${R.one ? `each work ${pcW(R.P[0])}` : `work ${listC(R.P.map(pcW))}`}?<br>Any one is enough.`, note:c.want }; }
  };
  /* your own */
  const OWN = { 1:["6", "3", "2"], 2:["die", "30", ".5"], 3:["6", "3", "1", "1/2", "1/4", "1/10"], 4:["3", "3"], 5:["3/4", "3", "95"] };
  const selW = (id, L, v, w) => `<select id="${id}" aria-label="${w}">${L.map(z => `<option value="${z[0]}"${String(z[0]) === String(v) ? " selected" : ""}>${z[1]}</option>`).join("")}</select>`, LW = t => `<span class="lab">${t}</span>`;
  const CHL = CH3P.map(p => [`${p[0]}/${p[1]}`, `${p[0]}/${p[1]}`]), W5L = [["1/2", "50%"], ["3/5", "60%"], ["2/3", "2 in 3"], ["7/10", "70%"], ["3/4", "75%"], ["4/5", "80%"], ["9/10", "90%"]];
  const OWNF = {
    1:{ form:() => ({ title:"Your own chances", html:LW("1 in") + inW("oD", OWN[1][0], "The chance of a win on each go is 1 in") + LW("Goes") + selW("oG", [["2", "two"], ["3", "three"]], OWN[1][1], "Goes") + LW("against one go at 1 in") + inW("oR", OWN[1][2], "One go to compare with, 1 in"), note:"Two goes: 1 in 2 to 1 in 12. Three goes: 1 in 2 to 1 in 6." }), read:() => { const d = whole("oD"), g = +$("oG").value, r = whole("oR"), mx = g === 3 ? 6 : 12; if(!(d >= 2 && d <= mx)) return { err:`For ${goesW(g)}, ${mx === 3 ? "use 2 or 3" : `use a whole number from 2 to ${mx}`}, so that the crowd fits.` }; if(!(r >= 1 && r <= 20)) return { err:"For the one go, use a whole number from 1 to 20." }; OWN[1] = [String(d), String(g), String(r)]; const j = g === 2 ? Math.max(1, Math.floor(10 / d)) : 1, N = g === 2 ? d * j * d * j : d * d * d * Math.max(1, Math.floor(125 / (d * d * d))); return { bag:null, ps:Array(g).fill(0).map(() => [1, d]), N, sq:d * j, rv:[1, r], find:0 }; } },
    2:{ form:() => ({ title:"Your own class", html:LW("Use") + selW("oK", [["coin", "a coin"], ["four", "a spinner with 4 parts"], ["die", "a die"], ["ten", "a ten-sided die"]], OWN[2][0], "What you use") + LW("People") + inW("oN", OWN[2][1], "People") + LW("Until") + selW("oT", [[".5", "half"], [".75", "three quarters"], [".9", "9 in 10"], [".95", "19 in 20"]], OWN[2][2], "Until this many are sitting"), note:"8 to 40 people." }), read:() => { const k = $("oK").value, N = whole("oN"), tg = +$("oT").value; if(!(N >= 8 && N <= 40)) return { err:"Use 8 to 40 people." }; if(k === "coin" && tg === .5) return { err:"With a coin, half should sit down after one round. Choose a bigger share." }; OWN[2] = [k, String(N), String(tg).replace("0.", ".")]; return { k, N, tg, st:[N] }; } },
    3:{ form:() => ({ title:"Your own stalls", html:[0, 1, 2].map(i => LW(`${SN[i]} $`) + inW("oP" + i, OWN[3][i], `Price of a go at ${SN[i]}`) + selW("oC" + i, CHL, OWN[3][i + 3], `Chance at ${SN[i]}`)).join(""), note:"$10 to spend. Prices from $1 to $10." }), read:() => { const P = [0, 1, 2].map(i => whole("oP" + i)), C = [0, 1, 2].map(i => $("oC" + i).value); if(!P.every(p => p >= 1 && p <= 10)) return { err:"Use whole dollars from $1 to $10." }; if(new Set(P).size < 3) return { err:"Use three different prices, so that you can tell the goes apart." }; const m = P.map((p, i) => [p, C[i].split("/").map(Number)]), n = plans3(m).length; if(n > 10) return { err:`There are ${n} ways to spend $10 at those prices. Make a go dearer, so that there are 10 or fewer.` }; if(n < 3) return { err:`There ${n < 2 ? "is only one way" : "are only two ways"} to spend $10 at those prices. Make a go cheaper.` }; if(plans3(m).filter((z, i, L) => Math.max(...L.map(y => y.p.v)) - z.p.v < 1e-9).length > 1) return { err:"Two plans tie for the best chance. Change a price or a chance, so that one plan wins." }; OWN[3] = P.map(String).concat(C); return mk3(m, "own"); } },
    4:{ form:() => ({ title:"Your own goes", html:LW("Goes") + selW("oG", [["2", "two"], ["3", "three"], ["4", "four"]], OWN[4][0], "Goes") + LW("Chance: 1 in") + inW("oD", OWN[4][1], "The chance of a win on each go is 1 in"), note:"Two goes: up to 1 in 10. Three: up to 1 in 5. Four: up to 1 in 3." }), read:() => { const g = +$("oG").value, d = whole("oD"), mx = { 2:10, 3:5, 4:3 }[g]; if(!(d >= 2 && d <= mx)) return { err:`For ${goesW(g)}, ${mx === 3 ? "use 2 or 3" : `use a whole number from 2 to ${mx}`}, so that the crowd fits.` }; OWN[4] = [String(g), String(d)]; const c = Math.pow(d, g); return { p:[1, d], g, N:c * Math.max(1, Math.floor(110 / c)), ph:g === 2 ? ["al1", "am1", "ex1"] : ["al2", "am1", "na"], opp:g === 2 ? "al1" : "al2", quick:"al1", ways:1 }; } },
    5:{ form:() => ({ title:"Your own back-ups", html:LW("Each works") + selW("oP", W5L, OWN[5][0], "How often each one works") + LW("How many") + selW("oN", [["2", "two"], ["3", "three"]], OWN[5][1], "How many") + LW("against one at") + inW("oR", OWN[5][2], "One that works this percentage of the time") + LW("%"), note:"Any one of them is enough." }), read:() => { const a = $("oP").value.split("/").map(Number), g = +$("oN").value, r = whole("oR"), c = Math.pow(a[1], g); if(!(r >= 1 && r <= 99)) return { err:"For the one, use a whole number from 1 to 99." }; if(c > 200) return { err:"Three of those need 1,000 nights to come out whole. Use two, or 50%, 60%, 75% or 80%." }; OWN[5] = [$("oP").value, String(g), String(r)]; const z = rat(r, 100); return { cx:S.q.cx || "lamp", ps:Array(g).fill(0).map(() => a.slice()), N:c * Math.max(1, Math.floor(130 / c)), rv:[z.n, z.d], goal:0 }; } }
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
  function qSig(q){ return JSON.stringify([q.tab, q.ps, q.p, q.k, q.N, q.bag, q.find, q.g, q.m, q.tg, q.ph, q.cx, q.rv, q.goal]); }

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
      get BUD(){ return BUD; },
      get CARD(){ return CARD; },
      get CC(){ return CC; },
      get CH1(){ return CH1; },
      get CH2(){ return CH2; },
      get CH3(){ return CH3; },
      get CH3P(){ return CH3P; },
      get CH4(){ return CH4; },
      get CH5(){ return CH5; },
      get CHL(){ return CHL; },
      get CH_P(){ return CH_P; },
      get CL(){ return CL; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CX5(){ return CX5; },
      get D2(){ return D2; },
      get DEFQ(){ return DEFQ; },
      get DER(){ return DER; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRK(){ return DRK; },
      get DW2(){ return DW2; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HAND(){ return HAND; },
      get HAND1(){ return HAND1; },
      get HAND4(){ return HAND4; },
      get HAND5(){ return HAND5; },
      get HANDS(){ return HANDS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HOLD_(){ return HOLD_; },
      get IC(){ return IC; },
      get ID3(){ return ID3; },
      get IDX(){ return IDX; },
      get K2(){ return K2; },
      get KEPT(){ return KEPT; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LISTS(){ return LISTS; },
      get LIT(){ return LIT; },
      get LIVE0(){ return LIVE0; },
      get LK0(){ return LK0; },
      get LK1(){ return LK1; },
      get LK2(){ return LK2; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get LVW(){ return LVW; },
      get LW(){ return LW; },
      get M1(){ return M1; },
      get M5(){ return M5; },
      get MAXG(){ return MAXG; },
      get MAXR(){ return MAXR; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MW4(){ return MW4; },
      get N2(){ return N2; },
      get NB(){ return NB; },
      get NOMEM(){ return NOMEM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get ORDs(){ return ORDs; },
      get OURS2(){ return OURS2; },
      get OVS(){ return OVS; },
      get OWN(){ return OWN; },
      get OWNF(){ return OWNF; },
      get P4(){ return P4; },
      get P5(){ return P5; },
      get PC(){ return PC; },
      get PCN(){ return PCN; },
      get PEDGE(){ return PEDGE; },
      get PIP(){ return PIP; },
      get PN(){ return PN; },
      get PRZ(){ return PRZ; },
      get PT(){ return PT; },
      get PTX(){ return PTX; },
      get PU(){ return PU; },
      get PWAIT(){ return PWAIT; },
      get Q1(){ return Q1; },
      get Q2(){ return Q2; },
      get Q3(){ return Q3; },
      get Q4(){ return Q4; },
      get Q5(){ return Q5; },
      get Qr(){ return Qr; },
      get RAD(){ return RAD; },
      get REACH(){ return REACH; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get REVEALS(){ return REVEALS; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SCN(){ return SCN; },
      get SCORE(){ return SCORE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SN(){ return SN; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STP(){ return STP; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TARGET(){ return TARGET; },
      get TEAM(){ return TEAM; },
      get TENS(){ return TENS; },
      get TG2(){ return TG2; },
      get THING(){ return THING; },
      get THK(){ return THK; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W5L(){ return W5L; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get ad1(){ return ad1; },
      get all5(){ return all5; },
      get an(){ return an; },
      get any3(){ return any3; },
      get any5(){ return any5; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get at1(){ return at1; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axesG(){ return axesG; },
      get axisS(){ return axisS; },
      get badge2(){ return badge2; },
      get bagF(){ return bagF; },
      get bagOf(){ return bagOf; },
      get bagS(){ return bagS; },
      get ballH(){ return ballH; },
      get bank3(){ return bank3; },
      get barP(){ return barP; },
      get bars1(){ return bars1; },
      get best3(){ return best3; },
      get binH(){ return binH; },
      get binP(){ return binP; },
      get blend(){ return blend; },
      get blockIn(){ return blockIn; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get braceS(){ return braceS; },
      get branchS(){ return branchS; },
      get buildSteps(){ return buildSteps; },
      get buyA(){ return buyA; },
      get by2(){ return by2; },
      get cEq(){ return cEq; },
      get cH(){ return cH; },
      get cP(){ return cP; },
      get cS(){ return cS; },
      get cT(){ return cT; },
      get cU(){ return cU; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get card1(){ return card1; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get choose(){ return choose; },
      get clamp(){ return clamp; },
      get class2(){ return class2; },
      get clockH(){ return clockH; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cnt4(){ return cnt4; },
      get cntS(){ return cntS; },
      get cntW(){ return cntW; },
      get coinH(){ return coinH; },
      get comp4(){ return comp4; },
      get cost3(){ return cost3; },
      get counterH(){ return counterH; },
      get cpu3(){ return cpu3; },
      get crowd1(){ return crowd1; },
      get crowdS(){ return crowdS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get day3(){ return day3; },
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
      get doCard2(){ return doCard2; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dotsF(){ return dotsF; },
      get dotsS(){ return dotsS; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get duckH(){ return duckH; },
      get due2(){ return due2; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get ends10(){ return ends10; },
      get ends3(){ return ends3; },
      get eq4(){ return eq4; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exact(){ return exact; },
      get exact1(){ return exact1; },
      get exact3(){ return exact3; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get farW(){ return farW; },
      get figH(){ return figH; },
      get first1(){ return first1; },
      get formOf(){ return formOf; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get ft(){ return ft; },
      get funnelF(){ return funnelF; },
      get gBtn(){ return gBtn; },
      get gO(){ return gO; },
      get gcd(){ return gcd; },
      get ghost1(){ return ghost1; },
      get go2(){ return go2; },
      get goIn(){ return goIn; },
      get goRun(){ return goRun; },
      get goal5(){ return goal5; },
      get goes3(){ return goes3; },
      get goesW(){ return goesW; },
      get goneH(){ return goneH; },
      get got(){ return got; },
      get graph2(){ return graph2; },
      get gridF(){ return gridF; },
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
      get idAt(){ return idAt; },
      get in100(){ return in100; },
      get inP(){ return inP; },
      get inkS(){ return inkS; },
      get inp(){ return inp; },
      get isCpu(){ return isCpu; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keep2(){ return keep2; },
      get kept(){ return kept; },
      get lampH(){ return lampH; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get late(){ return late; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get least1(){ return least1; },
      get leastR(){ return leastR; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get listC(){ return listC; },
      get listOf(){ return listOf; },
      get live1(){ return live1; },
      get live1Card(){ return live1Card; },
      get live1S(){ return live1S; },
      get live2(){ return live2; },
      get live2Card(){ return live2Card; },
      get live2S(){ return live2S; },
      get live3(){ return live3; },
      get live3Card(){ return live3Card; },
      get live4(){ return live4; },
      get live4Card(){ return live4Card; },
      get live4S(){ return live4S; },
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
      get look4(){ return look4; },
      get lookC(){ return lookC; },
      get looks1(){ return looks1; },
      get luck(){ return luck; },
      get lvlH(){ return lvlH; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get many1(){ return many1; },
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
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get nextCh(){ return nextCh; },
      get niceT(){ return niceT; },
      get nights5(){ return nights5; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get none3(){ return none3; },
      get numV(){ return numV; },
      get of4(){ return of4; },
      get ofN(){ return ofN; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get open3(){ return open3; },
      get optsL(){ return optsL; },
      get ours2(){ return ours2; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p1c(){ return p1c; },
      get p1e(){ return p1e; },
      get p1e2(){ return p1e2; },
      get p1n(){ return p1n; },
      get p2n(){ return p2n; },
      get p2x(){ return p2x; },
      get pN(){ return pN; },
      get pairF(){ return pairF; },
      get pairG(){ return pairG; },
      get pairH(){ return pairH; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcW(){ return pcW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get phr(){ return phr; },
      get pick(){ return pick; },
      get pileC(){ return pileC; },
      get pilesF(){ return pilesF; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planW(){ return planW; },
      get plans3(){ return plans3; },
      get play1(){ return play1; },
      get play1S(){ return play1S; },
      get playCard1(){ return playCard1; },
      get playT1(){ return playT1; },
      get plotAt(){ return plotAt; },
      get plural(){ return plural; },
      get powH(){ return powH; },
      get ppl(){ return ppl; },
      get pr4(){ return pr4; },
      get pt3(){ return pt3; },
      get qSig(){ return qSig; },
      get qn(){ return qn; },
      get qp(){ return qp; },
      get qx(){ return qx; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rds(){ return rds; },
      get readNum(){ return readNum; },
      get redo2(){ return redo2; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rides5(){ return rides5; },
      get rightA(){ return rightA; },
      get ringsH(){ return ringsH; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roll2(){ return roll2; },
      get roomK(){ return roomK; },
      get rounds3(){ return rounds3; },
      get rows3(){ return rows3; },
      get runOf(){ return runOf; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sRng(){ return sRng; },
      get same3(){ return same3; },
      get save(){ return save; },
      get say1(){ return say1; },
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
      get setW(){ return setW; },
      get sets4(){ return sets4; },
      get share5(){ return share5; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sockH(){ return sockH; },
      get spinH(){ return spinH; },
      get spinT(){ return spinT; },
      get split2(){ return split2; },
      get square1(){ return square1; },
      get squareG(){ return squareG; },
      get stallH(){ return stallH; },
      get stalls3(){ return stalls3; },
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
      get stopAt(){ return stopAt; },
      get stopLive(){ return stopLive; },
      get stopRun(){ return stopRun; },
      get strip4(){ return strip4; },
      get sum3(){ return sum3; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get tagG(){ return tagG; },
      get tally(){ return tally; },
      get teamN(){ return teamN; },
      get thing5(){ return thing5; },
      get thingH(){ return thingH; },
      get tickets3(){ return tickets3; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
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
      get wheelH(){ return wheelH; },
      get whoLeft(){ return whoLeft; },
      get wholeS(){ return wholeS; },
      get why4(){ return why4; },
      get winW(){ return winW; }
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
   AT LEAST ONE (al) — the people with none are in one pile, so find that
   pile and take it from 1. Adding the chances counts some people twice.
   ===================================================================== */
const winN = n => `${wordN(n)} win${n === 1 ? "" : "s"}`, chooseN = (n, k) => { let r = 1; for(let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
/* the chance of exactly k wins in g goes, each with a chance of p */
const binQ = (g, k, p) => { const a = rMul(powQ(p, k), powQ(nQ(p), g - k)); return rat(a.n * chooseN(g, k), a.d); }, sumB = (g, S, p) => S.reduce((a, k) => rAdd(a, binQ(g, k, p)), rat(0, 1));
/* what a phrase means: which numbers of wins */
const phrQ = (id, g) => { const t = id.slice(0, 2), k = +id.slice(2), all = upTo(g + 1), T = { al:[v => v >= k, `at least ${winN(k)}`], am:[v => v <= k, `at most ${winN(k)}`], ex:[v => v === k, k ? `exactly ${winN(k)}` : "no wins"], mt:[v => v > k, `more than ${winN(k)}`], ft:[v => v < k, `fewer than ${winN(k)}`], nm:[v => v <= k, `no more than ${winN(k)}`], nf:[v => v >= k, `no fewer than ${winN(k)}`], na:[v => v < g, "not a win every time"] }[t]; return { set:all.filter(T[0]), w:T[1], who:t === "na" ? "Who did <b>not</b> win every time?" : `Who has <b>${T[1]}</b>?`, bit:t === "al" || t === "nf" ? `${cap(wordN(k))} and every bigger number count.` : t === "am" || t === "nm" ? `${cap(wordN(k))} counts, and every smaller number, right down to 0.` : t === "ex" ? "Only that number counts." : t === "mt" ? `${cap(wordN(k))} itself doesn’t count.` : t === "ft" ? `${cap(wordN(k))} itself doesn’t count.` : "Only a win every time is left out." }; };
const STALL = [["the ring toss", "goes"], ["the lucky dip", "goes"], ["the hoop stall", "shots"], ["the prize wheel", "spins"], ["the bottle stall", "throws"]], stl = () => pick(STALL);
const manyW = (g, u) => `${wordN(g)} ${u}`, al1Q = (ps, o, rv) => { const D = ps.reduce((a, p) => a * p.d, 1), N = { 25:100, 9:81, 16:64, 4:100, 100:100, 36:72, 125:125, 64:64, 27:81, 8:80 }[D] || (D <= 60 ? D * Math.max(1, Math.floor(100 / D)) : D <= 125 ? D : 0); return N && ps.length < 4 ? alQ({ tab:1, bag:null, ps:ps.map(p => [p.n, p.d]), N, sq:{ 81:9, 64:8, 72:12 }[N] || 10, rv:rv || [ps[0].n, ps[0].d], find:0 }, o) : {}; };

/* ---------- which numbers does it mean? ---------- */
const PHL = { sweet:["al1", "al2", "ex1", "am1"], mild:["am2", "mt1", "nm1", "al2", "ft2"], medium:["nf2", "ft3", "nm2", "na", "am1"], spicy:["nf2", "ft3", "nm2", "na", "mt1"] };
function alPhr(level){
  const g = lowL(level) ? 3 : 4, f = phrQ(pick(PHL[level]), g), S = new Set(f.set), [n, u] = stl();
  return SORTQ({ cat:"al-word", key:"phr" + f.w, q:`People have ${wordN(g)} ${u} at ${n}. ${f.who}`, keep:true, nudge:"Say it out loud with each number in turn.", why:() => `${cap(f.w)} means ${listOr(f.set.map(String))}. ${f.bit}` }, upTo(g + 1).map(k => [`Someone with ${k === 1 ? "1 win" : `${k} wins`}`, S.has(k) ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]);
}
/* ---------- tap the ends ---------- */
function alTap(level){
  const m = level === "sweet" ? 2 : 3, L = 1 << m, k = pick(["hoop", "bin", "ring"]), c = INDC[k], W = upTo(L).map(i => upTo(m).map(j => (i >> (m - 1 - j)) & 1 ? 0 : 1)), H = W.map(z => z.reduce((a, b) => a + b, 0));
  const Z = m === 2 ? [["at least one", h => h >= 1], ["at most one", h => h <= 1], ["exactly one", h => h === 1]] : [["at least two", h => h >= 2], ["at most one", h => h <= 1], ["at least one", h => h >= 1], ["fewer than three", h => h < 3], ["exactly two", h => h === 2]], [w, f] = pick(Z), sol = upTo(L).filter(i => f(H[i]));
  return PKQ({ cat:"al-word", key:"tap" + w, q:`${c[m === 2 ? "two" : "thr"](nmI())} Tap every end of the tree with <b>${w} ${c.y}</b>.`, why:() => `Follow each path. How many are ${c.y}? ${cap(w)} means ${listOr([...new Set(sol.map(i => H[i]))].sort().map(String))}, so ${sol.length} of the ${L} ends count.` }, { G:treePk({ br:upTo(m).map(() => 2), node:NDI(c), ends:W.map(z => z.map(v => v ? c.y : c.x).join(", ")), endW:m === 3 ? 122 : 100, gap:m === 3 ? 40 : 56, W:m === 3 ? 470 : 400, pw:m === 3 ? 42 : 48 }), sol, chk:onlyC(sol, ["end", "ends"], "", w.startsWith("at least") ? "All of them counts too." : /^at most|^fewer/.test(w) ? "None at all counts too." : "They can come in any order."), what:["end", "ends"] });
}
/* ---------- the opposite ---------- */
const OPPZ = {
  sweet:[["at least one head", "no heads", ["at most one head", "One head is in both of those."], ["exactly one head", "That is part of it, not the opposite."], ["all heads", "All heads has at least one head."]], ["no rain all weekend", "rain on at least one day", ["rain on both days", "It could rain on just one of the days."], ["rain on exactly one day", "It could rain on both days."], ["no rain on Sunday", "That can be true at the same time."]], ["at least one win", "no wins", ["exactly one win", "That is part of it, not the opposite."], ["at least one loss", "You can have a win and a loss."], ["a win every time", "That has at least one win."]]],
  mild:[["both go in", "at least one misses", ["both miss", "What if just one goes in?"], ["exactly one goes in", "What if neither goes in?"], ["the first one misses", "What if only the second one misses?"]], ["at least one 6 in four rolls", "no 6s in four rolls", ["exactly one 6 in four rolls", "That is part of it, not the opposite."], ["four 6s in four rolls", "That has at least one 6."], ["at most one 6 in four rolls", "One 6 is in both of those."]], ["every light is green", "at least one light is red", ["every light is red", "Some could be green and some red."], ["exactly one light is red", "There could be more than one."], ["no light is red", "That says the same thing."]]],
  medium:[["at least two wins in five goes", "at most one win in five goes", ["at most two wins in five goes", "Two wins is in both of those."], ["exactly one win in five goes", "What about no wins at all?"], ["no wins in five goes", "What about exactly one win?"]], ["not all three are the same colour", "all three are the same colour", ["all three are different colours", "Two could match and one not."], ["at least two are the same colour", "That can be true at the same time."], ["exactly two are the same colour", "That is part of it, not the opposite."]], ["at most one seed fails", "at least two seeds fail", ["no seed fails", "That is part of it, not the opposite."], ["at least one seed fails", "One failing is in both of those."], ["exactly two seeds fail", "There could be more than two."]]],
  spicy:[["at least two wins in five goes", "at most one win in five goes", ["at most two wins in five goes", "Two wins is in both of those."], ["exactly one win in five goes", "What about no wins at all?"], ["no wins in five goes", "What about exactly one win?"]], ["more than two wins in six goes", "fewer than three wins in six goes", ["fewer than two wins in six goes", "What about exactly two?"], ["at least two wins in six goes", "Three wins is in both of those."], ["exactly two wins in six goes", "What about one win, or none?"]]]
};
function alOpp(level){ const [a, b, ...L] = pick(OPPZ[level]); return CH({ cat:"al-word", key:"opp" + a.slice(0, 14), q:`What is the opposite of “<b>${a}</b>”?`, why:() => `Exactly one of the two has to be true, whatever happens: ${a}, or ${b}. So the two chances add to 1.` }, [[cap(b)]].concat(shuffle(L).map(z => [cap(z[0]), z[1]])), 4); }
/* ---------- who is left? ---------- */
function alLeft(level){
  const Z = { sweet:[[1, 5, 100, 2], [1, 4, 64, 2], [1, 2, 80, 3], [1, 10, 100, 2], [1, 3, 81, 2], [2, 5, 100, 2]], mild:[[1, 5, 125, 3], [1, 4, 64, 3], [1, 3, 81, 3], [2, 5, 125, 3], [1, 2, 80, 4]], medium:[[1, 5, 625, 4], [1, 3, 81, 4], [2, 5, 625, 3], [1, 10, 1000, 3]] }, [a, d, N, g] = pick(Z[level] || Z.medium), [n, u] = stl(), L = [N]; upTo(g).forEach(i => L.push(L[i] - L[i] * a / d)); if(!L.every(isInt)) return null; const win = N - L[g], ask = level === "sweet" ? half() : false, p = rat(a, d);
  return NUMQ({ cat:"al-left", key:"left" + ask, q:`${N} people each have ${wordN(g)} ${u} at ${n}. Each go wins with a chance of ${chT(p)}. How many do you expect to win <b>${ask ? "at least once" : "nothing at all"}</b>?`, pic:level === "sweet" ? crowdQ([[win > 0 ? L[0] - L[1] : 0, FG.on(0), "win on go 1"], [L[1], FG.off, "no win yet"]], { p:L[0] > 90 ? 13 : 15 }) : "", ...(g < 4 && N <= 128 ? al1Q(upTo(g).map(() => p), { start:"first", stop:"first", land:g > 2 ? "third" : "second" }) : {}), calc:!lowL(level), why:() => `${chT(nQ(p))} of the people who are left miss each time: ${NW(L.join(" → "))}. ${ask ? `So ${win} of them win at least once.` : `So ${L[g]} have no win.`}` },
    [Fn(ask ? win : L[g], { al:"How many people" }, [[N - N * a / d * g, `The second go is only for the people who are left. Take ${chT(p)} of ${L[1]}, not of ${N}.`], [ask ? N * a / d * g : N * a / d * g, ask ? `Someone who has won already isn’t a new winner. Take ${chT(p)} of the people who are left.` : "That adds the winners. Some people win more than once."], [ask ? L[g] : win, ask ? "Those are the people with no win." : "Those are the people with at least one win."], [L[g - 1], "There is one more go."], [L[1], "That is after one go."]])], "@0@ people");
}
/* ---------- the chance of at least one ---------- */
const PWS = { sweet:[[1, 2, 2], [1, 3, 2], [1, 4, 2], [1, 5, 2], [1, 2, 3]], mild:[[1, 3, 3], [1, 4, 3], [1, 5, 3], [2, 5, 2], [2, 3, 2], [1, 6, 2], [3, 10, 2], [1, 2, 4]], medium:[[1, 6, 4], [1, 5, 4], [1, 3, 5], [1, 10, 5], [3, 10, 3], [1, 4, 5], [2, 5, 4]] };
function alCh(level){
  const med = !lowL(level), [a, d, g] = pick(PWS[level] || PWS.medium), p = rat(a, d), m = nQ(p), no = powQ(m, g), yes = nQ(no), [n, u] = stl(), as = med ? "p" : "f", add = p.v * g;
  return NUMQ({ cat:"al-ch", key:"ch" + g, q:`Each go at ${n} wins with a chance of ${chT(p)}. You have ${wordN(g)} ${u}. What is the chance of <b>at least one win</b>?${med ? " Give a percentage to 1 decimal place." : ""}`, pic:level === "sweet" && g === 2 ? treeQ({ br:[2, 2], node:(k, i) => i % 2 ? ["no", KGRY] : ["win", KS[k]], ch:[[chN(p), chN(m)], [chN(p), chN(m), chN(p), chN(m)]], hot:[0, 1, 2], W:340, endW:20, gap:52 }) : "", ...al1Q(upTo(g).map(() => p), { start:"first", stop:"second", land:"won" }), calc:med, why:() => `No win: ${xL(upTo(g).map(() => chT(m)))} = ${med ? `${vs(rd(no.v, 4), 4)}` : chT(no)}. At least one is everyone else: 1 − ${med ? vs(rd(no.v, 4), 4) : chT(no)} ${med ? `= ${vs(rd(yes.v, 4), 4)}, which is ${abD(yes.v)}` : `= ${chT(yes)}`}.` },
    [chF(yes, as, [[add, add >= 1 ? "Adding makes it certain, or more. Some people win twice, so adding counts them twice." : "Adding counts the people who win twice, two times. Find the ones with no win."], [no, "That is the chance of no win. At least one is the opposite."], [powQ(p, g), "That is a win every time."], [binQ(g, 1, p), "That is exactly one win. More than one counts too."], [m, "That is a miss on one go."], [p, "That is a win on one go."]], med ? { dp:1 } : {})], "@0@");
}
/* ---------- three or four coins ---------- */
function alCoin(level){
  const Z = [["coins are flipped", "at least one head", 2, 1, "no heads", "heads"], ["dice are rolled", "at least one 6", 6, 1, "no 6s", "6s"], ["dice are rolled", "at least one even number", 2, 1, "no even numbers", "even numbers"], ["dice are rolled", "at least one number more than 4", 3, 1, "no 5s or 6s", "5s and 6s"]], [w, ev, d, a, no] = pick(level === "sweet" ? [Z[0], Z[2]] : Z), g = d === 6 ? 2 : d === 3 ? pick([2, 3]) : level === "sweet" ? pick([2, 3]) : pick([3, 4]), p = rat(a, d), q0 = powQ(nQ(p), g), y = nQ(q0);
  return NUMQ({ cat:"al-ch", key:"coin" + ev, q:`${cap(wordN(g))} ${w}. What is the chance of <b>${ev}</b>?`, calc:false, why:() => `${cap(no)}: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(q0)}. So ${ev} has a chance of 1 − ${chT(q0)} = ${chT(y)}.` },
    [chF(y, "f", [[p.v * g, "Adding counts some outcomes twice."], [q0, `That is the chance of ${no}.`], [powQ(p, g), "That is every one of them."], [binQ(g, 1, p), "That is exactly one. More than one counts too."], [p, "That is for one of them."]])], "@0@");
}
/* ---------- what went wrong? ---------- */
const ALM = {
  add:l => { const [a, d, g] = pick([[1, 2, 2], [1, 5, 3], [1, 4, 3], [1, 3, 2], [3, 10, 3]]), p = rat(a, d), s = rat(a * g, d), y = nQ(powQ(nQ(p), g)); return { q:`“Each go wins with a chance of ${chT(p)}. So ${wordN(g)} goes give me ${NW(`${g} × ${chT(p)}`)} = ${chT(s)}.”`, L:[["It counts people who win twice as two people"], ["The chance changes on each go", "Each go has the same chance."], [`It should be ${NW(upTo(g).map(() => chT(p)).join(" × "))}`, "That is a win every time."]], w:`No win: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(powQ(nQ(p), g))}. So at least one win has a chance of ${chT(y)}.${s.v >= 1 ? " Even now it isn’t certain." : ""}`, o:al1Q(upTo(g).map(() => p), { after:true, land:"why" }) }; },
  due:() => ({ q:"“The coin has landed on tails four times in a row, so heads is more likely now.”", L:[["The coin doesn’t know what happened before"], ["Tails is more likely, because it is on a run", "A run doesn’t change the coin."], ["You need five tails before heads is due", "It is never due. Each flip is new."]], w:`Every flip is half and half, whatever came before. Of all the people with four tails in a row, half get heads next.`, o:alQ({ tab:2, k:"coin", N:32, tg:.9, st:[32] }, { after:true, only:["due"] }) }),
  one:() => { const p = rat(...pick([[1, 4], [1, 5], [1, 3]])), g = 2, y = binQ(g, 1, p), r = nQ(powQ(nQ(p), 2)); return { q:`“At least one win in two goes: win then lose, or lose then win. That is ${NW(`${chT(rMul(p, nQ(p)))} + ${chT(rMul(p, nQ(p)))}`)} = ${chT(y)}.”`, L:[["Two wins is at least one win as well"], ["Lose then win is the same as win then lose", "They are different branches, so both count."], ["The chances should be multiplied", "Nobody can be on both branches, so adding them is right."]], w:`Add two wins as well: ${chT(powQ(p, 2))} more makes ${chT(r)}. It is quicker to take no wins from 1: ${NW(`1 − ${chT(powQ(nQ(p), 2))}`)}.`, o:al1Q([p, p], { after:true, land:"won" }) }; },
  opp:() => ({ q:"“The opposite of at least one 6 is at least one that isn’t a 6.”", L:[["The opposite is no 6s at all"], ["The opposite is exactly one 6", "Exactly one 6 has at least one 6."], ["There is no opposite", "Either there is a 6, or there isn’t."]], w:"With a 6 and a 2, both of those are true. An opposite can’t be true at the same time. At least one 6, or none: exactly one of those happens.", o:{} }),
  none:() => { const p = rat(...pick([[1, 6], [1, 5], [1, 4]])), g = 3; return { q:`“Each go wins with a chance of ${chT(p)}. No win in three goes: ${NW(`1 − ${chT(p)}`)} = ${chT(nQ(p))}.”`, L:[["That is for one go, not three"], [`It should be ${NW(`3 × ${chT(nQ(p))}`)}`, "That is more than 1. Miss, then miss again, then again: multiply."], [`It should be ${NW(`${chT(p)} × ${chT(p)} × ${chT(p)}`)}`, "That is three wins."]], w:`Miss, then miss again, then miss again: ${xL(upTo(g).map(() => chT(nQ(p))))} = ${chT(powQ(nQ(p), g))}.`, o:al1Q([p, p, p], { after:true, land:"third" }) }; }
};
const alMis = misQ("al-mis", ALM, { sweet:["add"], mild:["add", "none"], medium:["one", "none", "due", "opp"], spicy:["one", "opp", "none"] });
/* ---------- is it due? ---------- */
function alDue(level){
  const Z = [["A coin has landed on tails five times in a row.", "it lands on heads next", rat(1, 2), "coin"], ["A die has not shown a 6 in the last ten rolls.", "the next roll is a 6", rat(1, 6), "die"], ["A spinner has 4 equal parts, and one is green. It hasn’t stopped on green for eight spins.", "it stops on green next", rat(1, 4), "four"], ["A ten-sided die has not shown a 10 in the last twenty rolls.", "the next roll is a 10", rat(1, 10), "ten"]], [a, b, p, k] = pick(level === "sweet" ? Z.slice(0, 3) : Z);
  return MC({ cat:"al-due", key:"due" + k, q:`${a} What is the chance that <b>${b}</b>?`, opts:[`${chT(p)}`, `More than ${chT(p)}, because it is due`, `Less than ${chT(p)}, because of the run`].concat(level === "sweet" ? [] : ["You can’t tell"]), whys:[null, "It doesn’t keep count. Nothing about it has changed.", "The run doesn’t change it. Nothing about it is different."].concat(level === "sweet" ? [] : ["Nothing has changed, so you can."]), ...alQ({ tab:2, k, N:30, tg:.5, st:[30] }, { after:true, only:["due"] }), why:() => `It has no memory. The chance is ${chT(p)} every time, whatever happened before.` });
}
/* ---------- back-ups ---------- */
const BKU = [["You set two alarms.", "alarm", "rings", "at least one rings", "neither rings"], ["The stall has two lights.", "light", "works", "at least one works", "both fail"], ["Two friends each bring a tent, in case.", "friend", "remembers", "at least one tent turns up", "neither turns up"]];
function alBack(level){
  const [a, it, w, y, no] = pick(BKU), P = level === "sweet" ? pick([[80, 80], [90, 90], [70, 70], [50, 50]]) : level === "mild" ? pick([[90, 80], [80, 70], [90, 60], [60, 60]]) : pick([[95, 80], [85, 85], [92, 75], [75, 60]]), p = P.map(v => rat(v, 100)), n0 = rMul(nQ(p[0]), nQ(p[1])), r = nQ(n0);
  return NUMQ({ cat:"al-back", key:"back" + P[0], q:`${a} ${P[0] === P[1] ? `Each ${it} ${w} ${P[0]}% of the time` : `One ${it} ${w} ${P[0]}% of the time, and the other ${P[1]}%`}. ${NOCH} What is the chance that <b>${y}</b>?`, ...(it !== "friend" && P[0] % 10 === 0 && P[1] % 10 === 0 ? alQ({ tab:5, cx:it === "alarm" ? "alarm" : "lamp", ps:p.map(z => [z.n, z.d]), N:100, rv:[p[0].n, p[0].d], goal:0 }, { start:"first", stop:"second", land:"won" }) : {}), calc:!lowL(level), why:() => `${cap(no)}: ${NW(`${vs(nQ(p[0]).v)} × ${vs(nQ(p[1]).v)}`)} = ${vs(n0.v, 4)}, or ${pcT(n0)}. So ${y} ${pcT(r)} of the time.` },
    [chF(r, "p", [[rMul(p[0], p[1]), `That is both of them. Only one is needed.`], [n0, `That is the chance that ${no}.`], [rat(P[0] + P[1], 200), "That is halfway between. A back-up makes it better than either one."], [rAdd(p[0], p[1]), "A chance can’t be more than 100%."], [nQ(rat(200 - P[0] - P[1], 100)), "Both have to fail together. Multiply those two chances."]])], "@0@");
}
/* ---------- from a bag, and kept ---------- */
function alBag(level){
  const g = level === "spicy" ? 3 : 2, r = level === "mild" ? rnd(1, 3) : rnd(2, 4), b = rnd(3, level === "mild" ? 4 : 6), n = r + b, no = prodQ(upTo(g).map(i => rat(b - i, n - i))), y = nQ(no), pp = upTo(g).map(i => FR(b - i, n - i)), N = upTo(g).reduce((a, i) => a * (n - i), 1), K = upTo(g).reduce((a, i) => a * (b - i), 1); if(y.d > 130) return null;
  return NUMQ({ cat:"al-bag", key:"bag" + g, q:`A bag has ${bagW(r, b)} counters. You take ${wordN(g)}, and keep them. What is the chance of <b>at least one red</b>?`, pic:level === "mild" ? bagQ([[r], [b]]) : "", calc:false, why:() => `No reds: ${xL(pp)} = ${cntF(K, N)}. So at least one red has a chance of 1 − ${chT(no)} = ${chT(y)}.` },
    [chF(y, "f", [[no, "That is no reds. At least one red is the opposite."], [nQ(powQ(rat(b, n), g)), `That puts the counter back. There is one counter fewer each time.`], [rat(r * g, n), "Adding counts the draws with two reds twice."], r >= g ? [prodQ(upTo(g).map(i => rat(r - i, n - i))), "That is every one red."] : 0, g === 2 ? [rat(2 * r * b, n * (n - 1)), "That is exactly one red. Two reds counts too."] : 0, [rat(r, n), "That is for one counter."]])], "@0@");
}
/* ---------- one better go, or more goes? ---------- */
function alCmp(level){
  const Z = lowL(level) ? [[[1, 2], 1, [1, 5], 3], [[1, 2], 1, [1, 4], 2], [[3, 5], 1, [2, 5], 2], [[3, 4], 1, [1, 2], 2], [[2, 5], 1, [1, 5], 2], [[1, 2], 1, [1, 3], 2], [[7, 10], 1, [2, 5], 3]] : [[[1, 2], 2, [1, 4], 4], [[1, 2], 1, [1, 6], 4], [[3, 5], 1, [1, 5], 4], [[2, 5], 2, [1, 5], 5], [[3, 10], 2, [1, 6], 4], [[3, 4], 1, [3, 10], 4]], [pa, ga, pb, gb] = pick(Z), A = rat(...pa), B = rat(...pb), a = nQ(powQ(nQ(A), ga)), b = nQ(powQ(nQ(B), gb)), eq = Math.abs(a.v - b.v) < 1e-9, G = (n, p) => `${n === 1 ? "one go" : `${wordN(n)} goes`} at ${chT(p)}`, ok = eq ? 2 : a.v > b.v ? 0 : 1, low = lowL(level), as = low ? "f" : "p";
  return FORMQ({ cat:"al-cmp", key:"cmp" + ok, q:`You can have ${G(ga, A)}, or ${G(gb, B)}. Which gives the better chance of <b>at least one win</b>?${low ? "" : " Give percentages to 1 decimal place where you need to."}`, calc:!low, ...al1Q(upTo(gb).map(() => B), { after:true, land:"won" }, ga === 1 ? pa : null), why:() => `${cap(G(ga, A))}: ${ga === 1 ? low ? chT(a) : `${chT(a)}, or ${pcT(a)}` : `${NW(`1 − ${vs(rd(powQ(nQ(A), ga).v, 4), 4)}`)} ${eqP(a.v)}`}. ${cap(G(gb, B))}: ${low ? `${NW(`1 − ${chT(powQ(nQ(B), gb))}`)} = ${chT(b)}, about ${abP(b.v)}` : `${NW(`1 − ${vs(rd(powQ(nQ(B), gb).v, 4), 4)}`)} ${eqP(b.v)}`}.` },
    [rowCh(`At least one win in ${wordN(gb)} goes at ${chT(B)}`, b, as, [[B.v * gb, "That adds them. Find the chance of no win first."], [powQ(nQ(B), gb), "That is no win."], [powQ(B, gb), "That is a win every time."]], low ? {} : { dp:1 }), rowOrd("The better chance is", [[cap(G(ga, A)), "Work out both chances of at least one win."], [cap(G(gb, B)), "Work out both chances of at least one win."], ["They are the same", "Work out both chances of at least one win."]], ok)]);
}
/* ---------- how many goes? ---------- */
function alFew(level){
  const [p, w] = pick([[rat(1, 6), "a 6 when you roll a die"], [rat(1, 2), "a head when you flip a coin"], [rat(1, 5), "a win on a wheel that wins 1 time in 5"], [rat(1, 4), "green on a spinner with 4 equal parts, one of them green"], [rat(1, 10), "a 10 when you roll a ten-sided die"], [rat(3, 10), "a win at a stall that 3 people in 10 win"]]), t = pick(level === "spicy" ? [80, 90, 95, 99] : [50, 75, 80, 90]), m = 1 - p.v; let n = 1; while(1 - Math.pow(m, n) < t / 100 - 1e-12) n++; if(n < 3 || n > 30 || Math.abs(1 - Math.pow(m, n - 1) - t / 100) < .004) return null;
  const mW = isInt(m * 1000) || isInt(r6(m * 1000)) ? vs(r6(m), 3) : `(${p.d - p.n} ÷ ${p.d})`, k = { "1/2":"coin", "1/6":"die", "1/4":"four", "1/10":"ten" }[`${p.n}/${p.d}`], st = n * 1;
  return NUMQ({ cat:"al-few", key:"few" + t, q:`You want ${w}. What is the smallest number of goes that gives you <b>at least ${t === 80 ? "an" : "a"} ${t}% chance</b> of one?`, calc:true, ...(k && n * 1 <= 32 && [50, 75, 90, 95].includes(t) ? alQ({ tab:2, k, N:Math.max(28, st), tg:t / 100, st:[Math.max(28, st)] }, { after:true, only:["expect", "half", "sure"], land:"half" }) : {}), why:() => `${n - 1} goes: ${NW(`1 − ${mW}<sup>${n - 1}</sup>`)} ≈ ${abD(1 - Math.pow(m, n - 1))}, which isn’t enough. ${n} goes: ${NW(`1 − ${mW}<sup>${n}</sup>`)} ≈ ${abD(1 - Math.pow(m, n))}.` },
    [Fn(n, { al:"How many goes" }, [[Math.ceil(t / 100 / p.v - 1e-9), `That comes from adding. ${Math.ceil(t / 100 / p.v - 1e-9)} goes give about ${abP(1 - Math.pow(m, Math.ceil(t / 100 / p.v - 1e-9)))}.`], [n - 1, `Nearly: ${n - 1} goes give about ${abP(1 - Math.pow(m, n - 1))}, which is just under.`], [n + 1, `That works, but ${n} is enough.`], [Math.round(1 / p.v), `${Math.round(1 / p.v)} goes give about ${abP(1 - Math.pow(m, Math.round(1 / p.v)))}.`]])], "@0@ goes");
}
/* ---------- at least two of three ---------- */
function alTwo(level){
  const p = rat(...pick(level === "spicy" ? [[2, 5], [3, 4], [1, 4], [3, 5], [1, 5], [3, 10]] : [[1, 2], [2, 3], [1, 3], [3, 5], [2, 5]])), k = pick(["hoop", "bin", "ring"]), c = INDC[k], x = binQ(3, 2, p), z = powQ(p, 3), r = rAdd(x, z), one = rMul(powQ(p, 2), nQ(p));
  return NUMQ({ cat:"al-two", key:"two", q:`${c.thr(nmI())} ${c.each(chT(p))}, and one doesn’t change the next. What is the chance that <b>at least two</b> are ${c.y}?`, calc:false, why:() => `All three: ${chT(z)}. Exactly two can happen in 3 orders, each with a chance of ${xL([chT(p), chT(p), chT(nQ(p))])} = ${chT(one)}, so ${NW(`3 × ${chT(one)}`)} = ${chT(x)}. Together that is ${chT(r)}.` },
    [chF(r, "f", [[x, "That is exactly two. All three is at least two as well."], [rAdd(one, z), `Exactly two can happen in 3 different orders. The ${c.it} that misses can be the first, second or third.`], [powQ(p, 2), "That is the first two. The third one matters too."], [z, "That is all three."], [nQ(r), "That is the opposite: fewer than two."], [nQ(powQ(nQ(p), 3)), "That is at least one."]])], "@0@");
}
/* ---------- find the chance of one go ---------- */
function alFind(level){
  const [a, d, g] = pick(level === "medium" ? [[2, 5, 2], [1, 5, 2], [3, 10, 2], [1, 10, 2], [1, 2, 3], [2, 5, 2]] : [[1, 5, 3], [2, 5, 3], [1, 4, 3], [1, 3, 3], [3, 10, 2], [1, 10, 3], [2, 3, 3]]), p = rat(a, d), no = powQ(nQ(p), g), y = nQ(no), as = d % 3 && d !== 4 ? "d" : "f", ask = level === "spicy";
  return NUMQ({ cat:"al-find", key:"find" + g, q:`Every go at a stall has the same chance of a win, whatever happened before. The chance of <b>${ask ? "at least one win" : "no win"}</b> in ${wordN(g)} goes is ${chT(ask ? y : no, as)}. What is the chance of a win on one go?`, calc:true, ...(g === 3 ? { ...al1Q([p, p, p], { after:true, land:"won" }) } : {}), why:() => `${ask ? `No win has a chance of 1 − ${chT(y, as)} = ${chT(no, as)}. ` : ""}What number, times itself${g === 3 ? " and itself again" : ""}, is ${chT(no, as)}? ${chT(nQ(p), as)}. So a miss is ${chT(nQ(p), as)}, and a win is ${chT(p, as)}.` },
    [chF(p, as, [[nQ(p), "That is the chance of a miss on one go."], [nQ(no).v / g, g === 2 ? "Halving undoes adding. The chances were multiplied, so take a square root." : "Sharing by 3 undoes adding. The chances were multiplied, so take a cube root."], [ask ? Math.pow(y.v, 1 / g) : 1 - Math.sqrt(y.v), ask ? "That is for a win every time. Find the chance of no win first." : "Start with the chance of no win."], [no.v / g, "The chances were multiplied, so undo it with a root."]])], "@0@");
}
/* ---------- 1 − , or directly? ---------- */
function alWay(level){
  const A = [["At least one 6 in five rolls", "o"], ["At least one win in four goes", "o"], ["At least one red in three draws", "o"], ["Not all of the ten seeds grow", "o"], ["At most five heads in six flips", "o"], ["Fewer than four wins in four goes", "o"]], B = [["No 6s in five rolls", "d"], ["A win on every one of four goes", "d"], ["All ten seeds grow", "d"], ["Heads on every one of six flips", "d"], ["No reds in three draws", "d"]], L = shuffle(A).slice(0, 2).concat(shuffle(B).slice(0, 2));
  return SORTQ({ cat:"al-word", key:"way", q:"Which is quicker each time: find it straight away, or find the opposite and take it from 1?", nudge:"How many different ways can it happen? How many ways can the opposite happen?", why:() => `Look for the one with a single way to happen. ${L.filter(z => z[1] === "o").map((z, i) => i ? z[0].charAt(0).toLowerCase() + z[0].slice(1) : z[0]).join(", and ")}: the opposite of each has just one way.` }, L, [["d", "Straight away"], ["o", "1 − the opposite"]]);
}
/* ---------- spend it well ---------- */
function alPlan(level){
  const [A, B, m, t] = pick([[[4, [1, 2]], [1, [1, 5]], 10, 80], [[3, [2, 5]], [2, [3, 10]], 10, 80], [[5, [3, 5]], [1, [1, 10]], 12, 85], [[3, [1, 2]], [2, [1, 4]], 10, 85], [[4, [3, 5]], [2, [3, 10]], 10, 85]]), pa = rat(...A[1]), pb = rat(...B[1]), ch = (x, y) => 1 - Math.pow(1 - pa.v, x) * Math.pow(1 - pb.v, y), all = []; for(let x = 0; x * A[0] <= m; x++) for(let y = 0; x * A[0] + y * B[0] <= m; y++) all.push([x, y, ch(x, y)]); all.sort((a, b) => b[2] - a[2]); const ok = all.filter(z => z[2] >= t / 100 - 1e-9); if(!ok.length || ok.length > all.length * .5) return null; const b = ok.find(z => z[0] && z[1]) || all[0];
  return MAKEQ({ cat:"al-make", key:"plan", q:`You have $${m}. A go at the hoops costs $${A[0]} and wins with a chance of ${chT(pa)}. A go at the rings costs $${B[0]} and wins with a chance of ${chT(pb)}. Plan your goes so that the chance of <b>at least one win</b> is ${t}% or more.`, calc:true, why:() => `One plan is ${b[0]} at the hoops and ${b[1]} at the rings. That costs $${b[0] * A[0] + b[1] * B[0]}, and ${NW(`1 − ${vs(nQ(pa).v)}<sup>${b[0]}</sup> × ${vs(nQ(pb).v)}<sup>${b[1]}</sup>`)} ≈ ${abP(b[2])}.` },
    [Fn(b[0], { al:"Goes at the hoops" }), Fn(b[1], { al:"Goes at the rings" })], "@0@ at the hoops and @1@ at the rings", ([x, y]) => { x = x.x; y = y.x; if(!isInt(x) || !isInt(y) || x < 0 || y < 0) return { nudge:"Use whole numbers of goes. 0 is allowed." }; const c = x * A[0] + y * B[0]; if(c > m) return `That costs $${c}, and you have $${m}.`; const v = ch(x, y); return v >= t / 100 - 1e-9 || `That gives a chance of about ${abP(v)}.`; });
}
/* ---------- three different chances ---------- */
function alDiff(level){
  const L = shuffle(pick([[[1, 2], [1, 3], [1, 4]], [[1, 2], [2, 5], [1, 3]], [[1, 5], [1, 4], [1, 3]], [[3, 4], [1, 2], [2, 3]], [[1, 2], [3, 5], [1, 4]]])).map(z => rat(...z)), no = prodQ(L.map(nQ)), y = nQ(no);
  return NUMQ({ cat:"al-ch", key:"diff", q:`You have one go at each of three stalls. The chances of a win are ${chT(L[0])}, ${chT(L[1])} and ${chT(L[2])}. One doesn’t change the next. What is the chance that you win <b>at least once</b>?`, calc:false, ...al1Q(L, { after:true, land:"won" }), why:() => `No win at all: ${xL(L.map(z => chT(nQ(z))))} = ${chT(no)}. So at least one has a chance of ${chT(y)}.` },
    [chF(y, "f", [[sumQ(L), "Adding counts the people who win twice, two times. Find the chance of no win."], [no, "That is no win at all."], [prodQ(L), "That is a win every time."], [nQ(prodQ(L)), "That is not winning every time."]])], "@0@");
}
const ALA = [
  ["At least one is the opposite of none.", "a", "One of the two always happens, and never both."], ["If each go wins 1 time in 4, more goes give a better chance of at least one win.", "a", "Each extra go wins for some of the people who are left."], ["Ten goes at a chance of 1 in 10 make a win certain.", "n", "It is about 65%. Some people miss every time."], ["At most one win is the opposite of at least one win.", "n", "One win is in both of them."], ["Two goes double the chance of at least one win.", "n", "People who win twice were counted once already, so it is always a bit less than double."], ["Three goes at a small chance are better than one go at a big one.", "s", "It depends on the chances."], ["At least two wins is more likely than at least one win.", "n", "Everyone with two wins has at least one."], ["At least one win is more likely than no wins.", "s", "It depends on the chance and the number of goes."], ["If a fair coin has just landed on tails, heads is more likely next.", "n", "It has no memory."], ["The chance of at least one win is 1 take away the chance of no win.", "a", "Everyone is in one pile or the other."], ["In three goes, exactly one win is less likely than at least one win.", "a", "At least one has the people with more wins as well."], ["A separate back-up that works half of the time makes the lights fail half as often.", "a", "Half of the time when the first fails, the second fails too."]
];
const alAsn = level => asnQ({ cat:"al-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Try it with some chances of your own." }, ALA, 3);
/* ---------- the chance of none, and of all: the quick ones ---------- */
function alNone(level){
  const p = rat(...pick([[1, 2], [2, 3], [3, 4], [4, 5], [2, 5], [3, 5]])), c = INDC[pick(["hoop", "bin", "ring", "seed"])];
  return FORMQ({ cat:"al-ch", key:"none", q:`${c.two(nmI())} ${c.each(chT(p))}, and one doesn’t change the next.`, calc:false, ...al1Q([p, p], { start:"first", stop:"second", land:"won" }), why:() => `${cap(c.none)}: ${NW(`${chT(nQ(p))} × ${chT(nQ(p))}`)} = ${chT(rMul(nQ(p), nQ(p)))}. Everyone else has at least one: 1 − ${chT(rMul(nQ(p), nQ(p)))} = ${chT(nQ(rMul(nQ(p), nQ(p))))}.` },
    [rowCh(`Chance that ${c.none}`, rMul(nQ(p), nQ(p)), "f", [[rMul(p, p), `That is the chance that ${c.both}.`], [nQ(p), `That is for one ${c.it}.`], [rAdd(nQ(p), nQ(p)), "Miss, then miss again: multiply."]]), rowCh(`Chance that ${c.any}`, nQ(rMul(nQ(p), nQ(p))), "f", [[rAdd(p, p), "Adding counts some people twice. Take the first answer from 1."], [rMul(p, p), `That is the chance that ${c.both}.`], [p, `That is for one ${c.it}.`], [rMul(nQ(p), nQ(p)), "That is the first answer again. This is the opposite."]])]);
}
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
